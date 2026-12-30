using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly: AssemblyTitle("Kho Nhà Yashiro")]
[assembly: AssemblyDescription("Kho lưu trữ link game & hình ảnh cá nhân")]
[assembly: AssemblyProduct("Kho Nhà Yashiro")]
[assembly: AssemblyVersion("1.0.0.0")]

namespace GameVaultLauncher
{
    internal static class Program
    {
        private const int DefaultPort = 41880;
        private const string MutexName = "Local\\GameVault_SingleInstance_41880";

        private static readonly Dictionary<string, string> MimeTypes =
            new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                { ".html", "text/html; charset=utf-8" },
                { ".htm", "text/html; charset=utf-8" },
                { ".css", "text/css; charset=utf-8" },
                { ".js", "application/javascript; charset=utf-8" },
                { ".json", "application/json; charset=utf-8" },
                { ".svg", "image/svg+xml" },
                { ".png", "image/png" },
                { ".jpg", "image/jpeg" },
                { ".jpeg", "image/jpeg" },
                { ".webp", "image/webp" },
                { ".gif", "image/gif" },
                { ".bmp", "image/bmp" },
                { ".avif", "image/avif" },
                { ".ico", "image/x-icon" },
                { ".mp4", "video/mp4" },
                { ".webm", "video/webm" },
                { ".ogg", "video/ogg" },
                { ".ogv", "video/ogg" },
                { ".mov", "video/quicktime" },
                { ".m4v", "video/x-m4v" }
            };

        private static HttpListener _listener;
        private static NotifyIcon _trayIcon;
        private static string _rootDir;
        private static string _dataDir;
        private static string _mediaDir;
        private static string _gamesDir;
        private static string _galleryDir;
        private static string _settingsDir;
        private static string _backupsDir;
        private static string _authPath;
        private static string _databaseJsonPath;
        private static string _localPathsJsonPath;
        private static string _appUrl;
        private static volatile bool _running = true;

        private static readonly object _vaultLock = new object();
        private static readonly object _authLock = new object();
        private static readonly Dictionary<string, DateTime> _adminSessions = new Dictionary<string, DateTime>(StringComparer.Ordinal);
        private static int _failedLoginCount = 0;
        private static DateTime _loginBlockedUntilUtc = DateTime.MinValue;
        private const string AdminCookieName = "gv_admin_token";
        private const int Pbkdf2Iterations = 60000;

        [STAThread]
        private static void Main(string[] args)
        {
            bool isHeadlessCheck = false;
            bool openAdminPage = false;
            foreach (string arg in args)
            {
                if (string.Equals(arg, "--no-browser", StringComparison.OrdinalIgnoreCase))
                {
                    isHeadlessCheck = true;
                }
                else if (string.Equals(arg, "--admin", StringComparison.OrdinalIgnoreCase))
                {
                    openAdminPage = true;
                }
            }

            bool createdNew;
            using (Mutex mutex = new Mutex(true, MutexName, out createdNew))
            {
                if (!createdNew)
                {
                    // Đã có instance đang chạy -> chỉ cần mở lại trình duyệt
                    OpenBrowser(string.Format("http://localhost:{0}/{1}", DefaultPort, openAdminPage ? "admin.html" : ""));
                    return;
                }

                _rootDir = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory);
                _dataDir = Path.Combine(_rootDir, "data");
                _mediaDir = Path.Combine(_rootDir, "media");
                _gamesDir = Path.Combine(_dataDir, "games");
                _galleryDir = Path.Combine(_dataDir, "gallery");
                _settingsDir = Path.Combine(_dataDir, "settings");
                _backupsDir = Path.Combine(_dataDir, "backups");
                _authPath = Path.Combine(_dataDir, "admin-auth.json");
                _databaseJsonPath = Path.Combine(_dataDir, "database.json");
                _localPathsJsonPath = Path.Combine(_dataDir, "local-paths.json");
                EnsureDataDirectories();
                EnsureDatabaseInitialized();
                if (!File.Exists(Path.Combine(_rootDir, "index.html")))
                {
                    MessageBox.Show(
                        "Không tìm thấy tệp index.html trong thư mục:\n" + _rootDir +
                        "\n\nHãy đặt KhoNhaYashiro.exe cùng thư mục với index.html.",
                        "Kho Nhà Yashiro",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return;
                }

                int port = StartServer(DefaultPort);
                if (port < 0)
                {
                    MessageBox.Show(
                        "Không thể khởi chạy máy chủ cục bộ trên cổng 41880-41890.",
                        "Kho Nhà Yashiro",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return;
                }

                _appUrl = string.Format("http://localhost:{0}/", port);

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                SetupTrayIcon();

                if (!isHeadlessCheck)
                {
                    OpenBrowser(openAdminPage ? (_appUrl + "admin.html") : _appUrl);
                }

                Application.Run();
                StopServer();
            }
        }

        private static int StartServer(int startPort)
        {
            for (int port = startPort; port < startPort + 10; port++)
            {
                HttpListener candidate = new HttpListener();
                string prefix = string.Format("http://localhost:{0}/", port);
                candidate.Prefixes.Add(prefix);
                try
                {
                    candidate.Start();
                    _listener = candidate;
                    Thread acceptThread = new Thread(AcceptLoop);
                    acceptThread.IsBackground = true;
                    acceptThread.Start();
                    return port;
                }
                catch
                {
                    try { candidate.Close(); } catch { }
                }
            }
            return -1;
        }

        private static void AcceptLoop()
        {
            while (_running && _listener != null && _listener.IsListening)
            {
                try
                {
                    HttpListenerContext ctx = _listener.GetContext();
                    ThreadPool.QueueUserWorkItem(HandleRequest, ctx);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void HandleRequest(object state)
        {
            HttpListenerContext ctx = (HttpListenerContext)state;
            HttpListenerResponse response = ctx.Response;
            try
            {
                string absPath = ctx.Request.Url.AbsolutePath ?? "/";

                if (string.Equals(absPath, "/api/ping", StringComparison.OrdinalIgnoreCase))
                {
                    SendJson(response, 200, "{\"ok\":true,\"mode\":\"desktop\"}");
                    return;
                }

                if (string.Equals(absPath, "/api/auth/status", StringComparison.OrdinalIgnoreCase))
                {
                    bool isLocal = IsLocalRequest(ctx);
                    bool configured = IsAdminConfigured();
                    bool authed = isLocal && IsAdminAuthenticated(ctx);
                    int blockedSec = GetLoginBlockedSeconds();
                    SendJson(
                        response,
                        200,
                        "{\"ok\":true,\"isLocal\":" + (isLocal ? "true" : "false") +
                        ",\"configured\":" + (configured ? "true" : "false") +
                        ",\"authenticated\":" + (authed ? "true" : "false") +
                        ",\"blockedSeconds\":" + blockedSec + "}"
                    );
                    return;
                }

                if (string.Equals(absPath, "/api/auth/setup", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!IsLocalRequest(ctx))
                    {
                        SendJson(response, 403, "{\"ok\":false,\"error\":\"Chỉ cho phép thiết lập Admin từ máy nội bộ (localhost).\"}");
                        return;
                    }
                    HandleAuthSetup(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/auth/login", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!IsLocalRequest(ctx))
                    {
                        SendJson(response, 403, "{\"ok\":false,\"error\":\"Chỉ cho phép đăng nhập Admin từ máy nội bộ (localhost).\"}");
                        return;
                    }
                    HandleAuthLogin(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/auth/logout", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    HandleAuthLogout(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/auth/change-password", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    HandleAuthChangePassword(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/vault", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "GET", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    HandleGetVault(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/vault/games", StringComparison.OrdinalIgnoreCase))
                {
                    if (!RequireAdmin(ctx, response)) return;
                    if (string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase) ||
                        string.Equals(ctx.Request.HttpMethod, "PUT", StringComparison.OrdinalIgnoreCase))
                    {
                        HandleSaveVaultGame(ctx, response);
                    }
                    else if (string.Equals(ctx.Request.HttpMethod, "DELETE", StringComparison.OrdinalIgnoreCase))
                    {
                        string id = ExtractQueryParam(ctx.Request.Url.Query, "id");
                        HandleDeleteVaultListItem(response, "games", id, true);
                    }
                    else
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                    }
                    return;
                }

                if (string.Equals(absPath, "/api/vault/games/delete", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    string body = ReadRequestBodyUtf8(ctx.Request);
                    string id = ExtractJsonStringField(body, "id");
                    HandleDeleteVaultListItem(response, "games", id, true);
                    return;
                }

                if (string.Equals(absPath, "/api/vault/gallery", StringComparison.OrdinalIgnoreCase))
                {
                    if (!RequireAdmin(ctx, response)) return;
                    if (string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase) ||
                        string.Equals(ctx.Request.HttpMethod, "PUT", StringComparison.OrdinalIgnoreCase))
                    {
                        HandleSaveVaultGallery(ctx, response);
                    }
                    else if (string.Equals(ctx.Request.HttpMethod, "DELETE", StringComparison.OrdinalIgnoreCase))
                    {
                        string id = ExtractQueryParam(ctx.Request.Url.Query, "id");
                        HandleDeleteVaultListItem(response, "gallery", id, false);
                    }
                    else
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                    }
                    return;
                }

                if (string.Equals(absPath, "/api/vault/gallery/delete", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    string body = ReadRequestBodyUtf8(ctx.Request);
                    string id = ExtractJsonStringField(body, "id");
                    HandleDeleteVaultListItem(response, "gallery", id, false);
                    return;
                }

                if (string.Equals(absPath, "/api/vault/settings", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    HandleSaveVaultSetting(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/vault/upload-media", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    HandleUploadMedia(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/vault/clear", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    HandleClearVault(response);
                    return;
                }

                if (string.Equals(absPath, "/api/git/status", StringComparison.OrdinalIgnoreCase))
                {
                    if (!RequireAdmin(ctx, response)) return;
                    HandleGitStatus(response);
                    return;
                }

                if (string.Equals(absPath, "/api/git/push", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;
                    HandleGitPush(ctx, response);
                    return;
                }

                if (string.Equals(absPath, "/api/pick-exe", StringComparison.OrdinalIgnoreCase))
                {
                    if (!RequireAdmin(ctx, response)) return;
                    string picked = PickExeDialogOnStaThread();
                    if (string.IsNullOrEmpty(picked))
                    {
                        SendJson(response, 200, "{\"ok\":false,\"cancelled\":true}");
                    }
                    else
                    {
                        SendJson(response, 200, "{\"ok\":true,\"path\":\"" + JsonEscape(picked) + "\"}");
                    }
                    return;
                }

                if (string.Equals(absPath, "/api/launch-exe", StringComparison.OrdinalIgnoreCase))
                {
                    if (!string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }
                    if (!RequireAdmin(ctx, response)) return;

                    string body = "";
                    using (StreamReader reader = new StreamReader(ctx.Request.InputStream, ctx.Request.ContentEncoding ?? Encoding.UTF8))
                    {
                        body = reader.ReadToEnd();
                    }

                    string rawExePath = ExtractJsonStringField(body, "path");
                    string exePath = NormalizeExePath(rawExePath);

                    if (string.IsNullOrEmpty(exePath))
                    {
                        SendJson(response, 400, "{\"ok\":false,\"error\":\"Chưa nhập đường dẫn file .exe.\"}");
                        return;
                    }
                    if (!Path.IsPathRooted(exePath) || !exePath.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
                    {
                        SendJson(response, 400, "{\"ok\":false,\"error\":\"Đường dẫn phải trỏ trực tiếp tới tệp .exe hợp lệ.\"}");
                        return;
                    }
                    if (!File.Exists(exePath))
                    {
                        SendJson(response, 404, "{\"ok\":false,\"error\":\"Không tìm thấy file .exe tại đường dẫn đã lưu.\"}");
                        return;
                    }

                    ProcessStartInfo psi = new ProcessStartInfo
                    {
                        FileName = exePath,
                        WorkingDirectory = Path.GetDirectoryName(exePath) ?? "",
                        UseShellExecute = true
                    };
                    Process.Start(psi);
                    SendJson(response, 200, "{\"ok\":true,\"launched\":\"" + JsonEscape(exePath) + "\"}");
                    return;
                }

                if (string.Equals(absPath, "/api/inspect-url", StringComparison.OrdinalIgnoreCase))
                {
                    if (!RequireAdmin(ctx, response)) return;
                    string targetUrl = "";
                    if (string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        string body = "";
                        using (StreamReader reader = new StreamReader(ctx.Request.InputStream, Encoding.UTF8))
                        {
                            body = reader.ReadToEnd();
                        }
                        targetUrl = ExtractJsonStringField(body, "url");
                    }
                    else if (string.Equals(ctx.Request.HttpMethod, "GET", StringComparison.OrdinalIgnoreCase))
                    {
                        targetUrl = ExtractQueryParam(ctx.Request.Url.Query, "url");
                    }
                    else
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }

                    string resultJson = InspectRemoteUrlJson(targetUrl);
                    SendJson(response, 200, resultJson);
                    return;
                }

                if (string.Equals(absPath, "/api/fetch-image", StringComparison.OrdinalIgnoreCase))
                {
                    if (!RequireAdmin(ctx, response)) return;
                    string targetUrl = "";
                    string refererUrl = "";
                    if (string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        string body = "";
                        using (StreamReader reader = new StreamReader(ctx.Request.InputStream, Encoding.UTF8))
                        {
                            body = reader.ReadToEnd();
                        }
                        targetUrl = ExtractJsonStringField(body, "url");
                        refererUrl = ExtractJsonStringField(body, "referer");
                    }
                    else if (string.Equals(ctx.Request.HttpMethod, "GET", StringComparison.OrdinalIgnoreCase))
                    {
                        targetUrl = ExtractQueryParam(ctx.Request.Url.Query, "url");
                        refererUrl = ExtractQueryParam(ctx.Request.Url.Query, "referer");
                    }
                    else
                    {
                        SendJson(response, 405, "{\"ok\":false,\"error\":\"Method Not Allowed\"}");
                        return;
                    }

                    HandleFetchImage(response, targetUrl, refererUrl);
                    return;
                }

                string rawPath = absPath.TrimStart('/');
                if (string.IsNullOrWhiteSpace(rawPath))
                {
                    rawPath = "index.html";
                }

                if (rawPath.Equals("data", StringComparison.OrdinalIgnoreCase) ||
                    rawPath.StartsWith("data/", StringComparison.OrdinalIgnoreCase) ||
                    rawPath.StartsWith("data\\", StringComparison.OrdinalIgnoreCase) ||
                    rawPath.Equals("launcher", StringComparison.OrdinalIgnoreCase) ||
                    rawPath.StartsWith("launcher/", StringComparison.OrdinalIgnoreCase) ||
                    rawPath.StartsWith("launcher\\", StringComparison.OrdinalIgnoreCase))
                {
                    SendJson(response, 403, "{\"ok\":false,\"error\":\"Forbidden\"}");
                    return;
                }

                if (string.Equals(rawPath, "admin.html", StringComparison.OrdinalIgnoreCase) && !IsLocalRequest(ctx))
                {
                    byte[] denied = Encoding.UTF8.GetBytes("<!DOCTYPE html><html lang=\"vi\"><meta charset=\"utf-8\"><title>403 Forbidden</title><body style=\"font-family:sans-serif;padding:40px;background:#0f172a;color:#f8fafc;\"><h2>403 — Chỉ cho phép Admin Local</h2><p>Trang quản trị chỉ được phép mở trực tiếp trên máy chủ cục bộ (localhost).</p><p><a href=\"/\" style=\"color:#38bdf8;\">← Quay lại trang Xem</a></p></body></html>");
                    response.StatusCode = 403;
                    response.ContentType = "text/html; charset=utf-8";
                    response.Headers.Add("Cache-Control", "no-store");
                    response.ContentLength64 = denied.Length;
                    response.OutputStream.Write(denied, 0, denied.Length);
                    return;
                }

                string relPath = Uri.UnescapeDataString(rawPath).Replace('/', Path.DirectorySeparatorChar);
                string fullPath = Path.GetFullPath(Path.Combine(_rootDir, relPath));

                if (!fullPath.StartsWith(_rootDir, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
                {
                    response.StatusCode = 404;
                    byte[] notFound = Encoding.UTF8.GetBytes("404 Not Found");
                    response.ContentLength64 = notFound.Length;
                    response.OutputStream.Write(notFound, 0, notFound.Length);
                    return;
                }

                string ext = Path.GetExtension(fullPath);
                string mime;
                if (!MimeTypes.TryGetValue(ext, out mime))
                {
                    mime = "application/octet-stream";
                }

                response.StatusCode = 200;
                response.ContentType = mime;
                bool isMediaAsset = rawPath.StartsWith("media/", StringComparison.OrdinalIgnoreCase);
                response.Headers.Add("Cache-Control", isMediaAsset ? "public, max-age=31536000, immutable" : "no-cache");
                using (FileStream fs = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read))
                {
                    response.ContentLength64 = fs.Length;
                    fs.CopyTo(response.OutputStream);
                }
            }
            catch (Exception ex)
            {
                try
                {
                    SendJson(response, 500, "{\"ok\":false,\"error\":\"" + JsonEscape(ex.Message) + "\"}");
                }
                catch { }
            }
            finally
            {
                try { response.OutputStream.Close(); } catch { }
            }
        }

        private static string PickExeDialogOnStaThread()
        {
            string selected = "";
            Thread staThread = new Thread(delegate ()
            {
                try
                {
                    using (Form owner = new Form())
                    {
                        owner.ShowInTaskbar = false;
                        owner.FormBorderStyle = FormBorderStyle.FixedToolWindow;
                        owner.StartPosition = FormStartPosition.Manual;
                        owner.Location = new Point(-32000, -32000);
                        owner.Size = new Size(1, 1);
                        owner.TopMost = true;
                        owner.Show();
                        owner.Activate();

                        using (OpenFileDialog dlg = new OpenFileDialog())
                        {
                            dlg.Title = "Chọn file .exe của game";
                            dlg.Filter = "Game Executable (*.exe)|*.exe";
                            dlg.CheckFileExists = true;
                            dlg.Multiselect = false;
                            if (dlg.ShowDialog(owner) == DialogResult.OK)
                            {
                                selected = dlg.FileName ?? "";
                            }
                        }
                    }
                }
                catch
                {
                    selected = "";
                }
            });
            staThread.SetApartmentState(ApartmentState.STA);
            staThread.Start();
            staThread.Join();
            return selected;
        }

        private static string NormalizeExePath(string raw)
        {
            if (string.IsNullOrWhiteSpace(raw)) return "";
            return raw.Trim().Trim('"', '\'');
        }

        private static string ExtractQueryParam(string query, string name)
        {
            if (string.IsNullOrEmpty(query) || string.IsNullOrEmpty(name)) return "";
            string trimmed = query.TrimStart('?');
            foreach (string part in trimmed.Split('&'))
            {
                int eq = part.IndexOf('=');
                if (eq <= 0) continue;
                string key = Uri.UnescapeDataString(part.Substring(0, eq).Replace('+', ' '));
                if (string.Equals(key, name, StringComparison.OrdinalIgnoreCase))
                {
                    return Uri.UnescapeDataString(part.Substring(eq + 1).Replace('+', ' '));
                }
            }
            return "";
        }

        private static string DecodeHtmlEntities(string text)
        {
            if (string.IsNullOrEmpty(text)) return "";
            string decoded = WebUtility.HtmlDecode(text);
            return Regex.Replace(decoded, "\\s+", " ").Trim();
        }

        private static string ExtractFilenameFromUrlPath(Uri uri)
        {
            if (uri == null) return "";
            string host = (uri.Host ?? "").ToLowerInvariant();
            string path = uri.AbsolutePath ?? "";
            string[] segments = path.Split(new[] { '/' }, StringSplitOptions.RemoveEmptyEntries);
            if (segments.Length == 0) return "";

            // MediaFire URL: /file/<id>/<filename>/file
            if (host.Contains("mediafire.com"))
            {
                for (int i = 0; i < segments.Length - 1; i++)
                {
                    if (string.Equals(segments[i], "file", StringComparison.OrdinalIgnoreCase) && i + 2 < segments.Length)
                    {
                        string candidate = Uri.UnescapeDataString(segments[i + 2]).Replace('_', ' ').Trim();
                        if (!string.Equals(candidate, "file", StringComparison.OrdinalIgnoreCase) && candidate.Length > 2)
                            return candidate;
                    }
                }
            }

            string last = Uri.UnescapeDataString(segments[segments.Length - 1]).Trim();
            if (Regex.IsMatch(last, "\\.(zip|rar|7z|exe|apk|iso|tar|gz|xz|msi|dmg)$", RegexOptions.IgnoreCase))
            {
                return last;
            }
            if (host.Contains("steampowered.com") && segments.Length >= 3 && string.Equals(segments[0], "app", StringComparison.OrdinalIgnoreCase))
            {
                return Uri.UnescapeDataString(segments[2]).Replace('_', ' ').Trim();
            }
            return "";
        }

        private static string ExtractFilenameFromContentDisposition(string cd)
        {
            if (string.IsNullOrWhiteSpace(cd)) return "";
            Match mStar = Regex.Match(cd, "filename\\*=(?:UTF-8''|utf-8'')([^;\\r\\n]+)", RegexOptions.IgnoreCase);
            if (mStar.Success)
            {
                try { return Uri.UnescapeDataString(mStar.Groups[1].Value.Trim().Trim('"')); } catch { }
            }
            Match mPlain = Regex.Match(cd, "filename=\"?([^\";\\r\\n]+)\"?", RegexOptions.IgnoreCase);
            if (mPlain.Success)
            {
                return mPlain.Groups[1].Value.Trim();
            }
            return "";
        }

        private static string CleanRemoteTitle(string rawTitle, string host)
        {
            if (string.IsNullOrWhiteSpace(rawTitle)) return "";
            string t = DecodeHtmlEntities(rawTitle);
            string h = (host ?? "").ToLowerInvariant();

            string[] genericNames = new[]
            {
                "google drive", "sign in - google accounts", "meet google drive",
                "gofile", "gofile - cloud storage made simple", "mega", "terabox",
                "mediafire", "just a moment...", "attention required! | cloudflare",
                "access denied", "403 forbidden", "404 not found", "error", "loading..."
            };
            string lower = t.ToLowerInvariant();
            foreach (string g in genericNames)
            {
                if (lower == g || lower.StartsWith("just a moment") || lower.StartsWith("attention required"))
                    return "";
            }

            if (h.Contains("drive.google.com"))
                t = Regex.Replace(t, "\\s*-\\s*Google Drive\\s*$", "", RegexOptions.IgnoreCase);
            else if (h.Contains("fshare.vn"))
                t = Regex.Replace(t, "\\s*-\\s*Fshare\\s*$", "", RegexOptions.IgnoreCase);
            else if (h.Contains("pixeldrain.com"))
                t = Regex.Replace(t, "\\s*[|\\-]\\s*pixeldrain\\s*$", "", RegexOptions.IgnoreCase);
            else if (h.Contains("steampowered.com"))
            {
                t = Regex.Replace(t, "^Save\\s+\\d+%\\s+on\\s+", "", RegexOptions.IgnoreCase);
                t = Regex.Replace(t, "\\s+on Steam\\s*$", "", RegexOptions.IgnoreCase);
            }
            else if (h.Contains("itch.io"))
            {
                t = Regex.Replace(t, "\\s+by\\s+[^-|]+$", "", RegexOptions.IgnoreCase);
            }

            return t.Trim();
        }

        private static string FetchUrlInspectInternal(string fetchUrl, out int statusCode, out string finalUrl, out string contentDisposition, out string bodySnippet, out string errMsg)
        {
            statusCode = 0;
            finalUrl = fetchUrl;
            contentDisposition = "";
            bodySnippet = "";
            errMsg = "";
            try
            {
                ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072 | SecurityProtocolType.Tls;
                ServicePointManager.DefaultConnectionLimit = 24;
                ServicePointManager.Expect100Continue = false;
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(fetchUrl);
                req.Method = "GET";
                req.UserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
                req.Accept = "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8";
                req.Headers.Add("Accept-Language", "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7");
                req.AllowAutoRedirect = true;
                req.MaximumAutomaticRedirections = 5;
                req.Timeout = 6500;
                req.ReadWriteTimeout = 6500;

                using (HttpWebResponse res = (HttpWebResponse)req.GetResponse())
                {
                    statusCode = (int)res.StatusCode;
                    if (res.ResponseUri != null) finalUrl = res.ResponseUri.AbsoluteUri;
                    contentDisposition = res.Headers["Content-Disposition"] ?? "";
                    string contentType = (res.ContentType ?? "").ToLowerInvariant();
                    if (string.IsNullOrEmpty(contentType) || contentType.Contains("text/html") || contentType.Contains("application/json") || contentType.Contains("text/plain"))
                    {
                        using (Stream stream = res.GetResponseStream())
                        {
                            if (stream != null)
                            {
                                byte[] buffer = new byte[131072];
                                int total = 0;
                                while (total < buffer.Length)
                                {
                                    int n = stream.Read(buffer, total, buffer.Length - total);
                                    if (n <= 0) break;
                                    total += n;
                                    if (total >= 8192)
                                    {
                                        string curHeadCheck = Encoding.UTF8.GetString(buffer, 0, total);
                                        if (curHeadCheck.IndexOf("</head>", StringComparison.OrdinalIgnoreCase) >= 0)
                                        {
                                            bodySnippet = curHeadCheck;
                                            break;
                                        }
                                    }
                                }
                                if (string.IsNullOrEmpty(bodySnippet))
                                {
                                    bodySnippet = Encoding.UTF8.GetString(buffer, 0, total);
                                }
                            }
                        }
                    }
                    return contentType;
                }
            }
            catch (WebException wex)
            {
                HttpWebResponse errRes = wex.Response as HttpWebResponse;
                if (errRes != null)
                {
                    using (errRes)
                    {
                        statusCode = (int)errRes.StatusCode;
                        if (errRes.ResponseUri != null) finalUrl = errRes.ResponseUri.AbsoluteUri;
                    }
                }
                errMsg = wex.Message;
                return "";
            }
            catch (Exception ex)
            {
                errMsg = ex.Message;
                return "";
            }
        }

        private static string InspectRemoteUrlJson(string rawUrl)
        {
            string url = (rawUrl ?? "").Trim();
            if (!string.IsNullOrEmpty(url) && !Regex.IsMatch(url, "^https?://", RegexOptions.IgnoreCase))
            {
                url = "https://" + url;
            }
            Uri uri;
            if (!Uri.TryCreate(url, UriKind.Absolute, out uri) ||
                (!string.Equals(uri.Scheme, "http", StringComparison.OrdinalIgnoreCase) &&
                 !string.Equals(uri.Scheme, "https", StringComparison.OrdinalIgnoreCase)))
            {
                return "{\"ok\":false,\"error\":\"URL không hợp lệ.\"}";
            }

            string host = (uri.Host ?? "").ToLowerInvariant();
            string urlFallbackName = ExtractFilenameFromUrlPath(uri);
            string fetchTarget = uri.AbsoluteUri;

            // Pixeldrain JSON API shortcut
            Match pdMatch = Regex.Match(uri.AbsoluteUri, "pixeldrain\\.com/(?:u|api/file)/([A-Za-z0-9_-]+)", RegexOptions.IgnoreCase);
            if (pdMatch.Success)
            {
                string pdApi = "https://pixeldrain.com/api/file/" + pdMatch.Groups[1].Value + "/info";
                int pdStatus;
                string pdFinal, pdCd, pdBody, pdErr;
                FetchUrlInspectInternal(pdApi, out pdStatus, out pdFinal, out pdCd, out pdBody, out pdErr);
                string pdName = ExtractJsonStringField(pdBody, "name");
                if (!string.IsNullOrEmpty(pdName))
                {
                    return "{\"ok\":true,\"statusCode\":" + pdStatus + ",\"finalUrl\":\"" + JsonEscape(uri.AbsoluteUri) +
                           "\",\"remoteName\":\"" + JsonEscape(pdName) + "\",\"source\":\"api\"}";
                }
            }

            // Google Drive normalized file / folder view page
            Match gdMatch = Regex.Match(uri.AbsoluteUri, "drive\\.google\\.com/(?:file/d/|open\\?id=|uc\\?.*?id=)([A-Za-z0-9_-]+)", RegexOptions.IgnoreCase);
            if (gdMatch.Success)
            {
                fetchTarget = "https://drive.google.com/file/d/" + gdMatch.Groups[1].Value + "/view";
            }
            else
            {
                Match gdFolderMatch = Regex.Match(uri.AbsoluteUri, "drive\\.google\\.com/drive/(?:u/\\d+/)?folders/([A-Za-z0-9_-]+)", RegexOptions.IgnoreCase);
                if (gdFolderMatch.Success)
                {
                    fetchTarget = "https://drive.google.com/drive/folders/" + gdFolderMatch.Groups[1].Value;
                }
            }

            int statusCode;
            string finalUrl, contentDisposition, bodySnippet, errMsg;
            FetchUrlInspectInternal(fetchTarget, out statusCode, out finalUrl, out contentDisposition, out bodySnippet, out errMsg);

            string remoteName = ExtractFilenameFromContentDisposition(contentDisposition);
            string source = "header";

            if (string.IsNullOrEmpty(remoteName) && !string.IsNullOrEmpty(bodySnippet))
            {
                Match mOg = Regex.Match(bodySnippet, "<meta[^>]+(?:property|name)=[\"'](?:og:title|twitter:title)[\"'][^>]+content=[\"']([^\"']+)[\"']", RegexOptions.IgnoreCase);
                if (!mOg.Success)
                    mOg = Regex.Match(bodySnippet, "<meta[^>]+content=[\"']([^\"']+)[\"'][^>]+(?:property|name)=[\"'](?:og:title|twitter:title)[\"']", RegexOptions.IgnoreCase);
                if (mOg.Success)
                {
                    remoteName = CleanRemoteTitle(mOg.Groups[1].Value, host);
                    source = "meta";
                }
                if (string.IsNullOrEmpty(remoteName))
                {
                    Match mTitle = Regex.Match(bodySnippet, "<title[^>]*>(.*?)</title>", RegexOptions.IgnoreCase | RegexOptions.Singleline);
                    if (mTitle.Success)
                    {
                        remoteName = CleanRemoteTitle(mTitle.Groups[1].Value, host);
                        source = "title";
                    }
                }
            }

            if (string.IsNullOrEmpty(remoteName))
            {
                Uri finalUriObj;
                if (Uri.TryCreate(finalUrl, UriKind.Absolute, out finalUriObj))
                {
                    remoteName = ExtractFilenameFromUrlPath(finalUriObj);
                }
                if (string.IsNullOrEmpty(remoteName)) remoteName = urlFallbackName;
                if (!string.IsNullOrEmpty(remoteName)) source = "url";
            }

            if (string.IsNullOrEmpty(remoteName))
            {
                bool reachable = statusCode >= 200 && statusCode < 400;
                return "{\"ok\":" + (reachable ? "true" : "false") +
                       ",\"statusCode\":" + statusCode +
                       ",\"finalUrl\":\"" + JsonEscape(finalUrl) + "\"" +
                       ",\"remoteName\":\"\"" +
                       ",\"unreadable\":true" +
                       ",\"error\":\"" + JsonEscape(errMsg) + "\"}";
            }

            return "{\"ok\":true,\"statusCode\":" + statusCode +
                   ",\"finalUrl\":\"" + JsonEscape(finalUrl) + "\"" +
                   ",\"remoteName\":\"" + JsonEscape(remoteName) + "\"" +
                   ",\"source\":\"" + JsonEscape(source) + "\"}";
        }

        private static void EnsureDataDirectories()
        {
            Directory.CreateDirectory(_dataDir);
            Directory.CreateDirectory(_mediaDir);
            Directory.CreateDirectory(_gamesDir);
            Directory.CreateDirectory(_galleryDir);
            Directory.CreateDirectory(_settingsDir);
            Directory.CreateDirectory(_backupsDir);
        }

        private static string ReadRequestBodyUtf8(HttpListenerRequest req)
        {
            using (StreamReader reader = new StreamReader(req.InputStream, Encoding.UTF8))
            {
                return reader.ReadToEnd();
            }
        }

        private static bool IsSafeEntityId(string id)
        {
            if (string.IsNullOrEmpty(id)) return false;
            return Regex.IsMatch(id, "^[A-Za-z0-9_-]{2,96}$");
        }

        private static bool IsLocalRequest(HttpListenerContext ctx)
        {
            try
            {
                if (ctx == null || ctx.Request == null) return false;
                IPEndPoint ep = ctx.Request.RemoteEndPoint;
                if (ep == null || ep.Address == null || !IPAddress.IsLoopback(ep.Address))
                {
                    return false;
                }

                // Reject requests arriving through reverse proxies / tunnels (ngrok, cloudflared, etc.)
                string[] proxyHeaders = new string[]
                {
                    "CF-Connecting-IP", "True-Client-IP", "Forwarded", "X-Forwarded-Host", "X-Original-Host"
                };
                foreach (string h in proxyHeaders)
                {
                    if (!string.IsNullOrWhiteSpace(ctx.Request.Headers[h]))
                    {
                        return false;
                    }
                }
                string[] ipProxyHeaders = new string[] { "X-Forwarded-For", "X-Real-IP" };
                foreach (string h in ipProxyHeaders)
                {
                    string val = ctx.Request.Headers[h];
                    if (!string.IsNullOrWhiteSpace(val))
                    {
                        string firstIp = val.Split(',')[0].Trim();
                        IPAddress parsed;
                        if (!IPAddress.TryParse(firstIp, out parsed) || !IPAddress.IsLoopback(parsed))
                        {
                            return false;
                        }
                    }
                }

                string hostHeader = (ctx.Request.Headers["Host"] ?? "").Trim();
                if (!string.IsNullOrEmpty(hostHeader))
                {
                    string hostOnly = hostHeader;
                    if (hostOnly.StartsWith("["))
                    {
                        int closeIdx = hostOnly.IndexOf(']');
                        if (closeIdx > 0) hostOnly = hostOnly.Substring(0, closeIdx + 1);
                    }
                    else
                    {
                        int colonIdx = hostOnly.IndexOf(':');
                        if (colonIdx > 0) hostOnly = hostOnly.Substring(0, colonIdx);
                    }
                    hostOnly = hostOnly.ToLowerInvariant();
                    if (hostOnly != "localhost" && hostOnly != "127.0.0.1" && hostOnly != "[::1]" && hostOnly != "::1")
                    {
                        return false;
                    }
                }

                return true;
            }
            catch
            {
                return false;
            }
        }

        private static string GetAdminTokenFromRequest(HttpListenerContext ctx)
        {
            if (ctx == null || ctx.Request == null) return "";
            string headerToken = (ctx.Request.Headers["X-Admin-Token"] ?? "").Trim();
            if (!string.IsNullOrEmpty(headerToken)) return headerToken;
            Cookie cookie = ctx.Request.Cookies[AdminCookieName];
            if (cookie != null && !string.IsNullOrEmpty(cookie.Value))
            {
                return cookie.Value.Trim();
            }
            return "";
        }

        private static bool IsAdminConfigured()
        {
            lock (_authLock)
            {
                return File.Exists(_authPath);
            }
        }

        private static bool IsAdminAuthenticated(HttpListenerContext ctx)
        {
            if (!IsLocalRequest(ctx) || !IsAdminConfigured()) return false;
            string token = GetAdminTokenFromRequest(ctx);
            if (string.IsNullOrEmpty(token)) return false;
            DateTime now = DateTime.UtcNow;
            lock (_authLock)
            {
                DateTime expires;
                if (_adminSessions.TryGetValue(token, out expires))
                {
                    if (expires > now)
                    {
                        _adminSessions[token] = now.AddHours(24);
                        return true;
                    }
                    _adminSessions.Remove(token);
                }
            }
            return false;
        }

        private static bool RequireAdmin(HttpListenerContext ctx, HttpListenerResponse response)
        {
            if (!IsLocalRequest(ctx))
            {
                SendJson(response, 403, "{\"ok\":false,\"error\":\"Chỉ cho phép thao tác Admin trên máy nội bộ (localhost).\"}");
                return false;
            }
            if (!IsAdminAuthenticated(ctx))
            {
                SendJson(response, 401, "{\"ok\":false,\"error\":\"Cần đăng nhập Admin Local để chỉnh sửa hoặc xóa dữ liệu.\"}");
                return false;
            }
            return true;
        }

        private static int GetLoginBlockedSeconds()
        {
            lock (_authLock)
            {
                if (_loginBlockedUntilUtc <= DateTime.UtcNow) return 0;
                return Math.Max(1, (int)Math.Ceiling((_loginBlockedUntilUtc - DateTime.UtcNow).TotalSeconds));
            }
        }

        private static bool SlowEquals(byte[] a, byte[] b)
        {
            if (a == null || b == null || a.Length != b.Length) return false;
            int diff = 0;
            for (int i = 0; i < a.Length; i++)
            {
                diff |= a[i] ^ b[i];
            }
            return diff == 0;
        }

        private static void SaveAdminPasswordRecord(string password)
        {
            byte[] salt = new byte[16];
            using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
            {
                rng.GetBytes(salt);
            }
            byte[] hash;
            using (Rfc2898DeriveBytes kdf = new Rfc2898DeriveBytes(password, salt, Pbkdf2Iterations))
            {
                hash = kdf.GetBytes(32);
            }
            string json = "{\"salt\":\"" + Convert.ToBase64String(salt) +
                          "\",\"hash\":\"" + Convert.ToBase64String(hash) +
                          "\",\"iterations\":" + Pbkdf2Iterations +
                          ",\"updatedAt\":" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() + "}";
            string tmp = _authPath + ".tmp";
            File.WriteAllText(tmp, json, Encoding.UTF8);
            if (File.Exists(_authPath)) File.Delete(_authPath);
            File.Move(tmp, _authPath);
        }

        private static bool VerifyAdminPasswordRecord(string password)
        {
            if (!File.Exists(_authPath) || string.IsNullOrEmpty(password)) return false;
            string json = File.ReadAllText(_authPath, Encoding.UTF8);
            string saltB64 = ExtractJsonStringField(json, "salt");
            string hashB64 = ExtractJsonStringField(json, "hash");
            if (string.IsNullOrEmpty(saltB64) || string.IsNullOrEmpty(hashB64)) return false;
            int iters = Pbkdf2Iterations;
            Match mIter = Regex.Match(json, "\"iterations\"\\s*:\\s*(\\d+)");
            if (mIter.Success)
            {
                int parsedIter;
                if (int.TryParse(mIter.Groups[1].Value, out parsedIter) && parsedIter >= 10000) iters = parsedIter;
            }
            byte[] salt = Convert.FromBase64String(saltB64);
            byte[] expectedHash = Convert.FromBase64String(hashB64);
            using (Rfc2898DeriveBytes kdf = new Rfc2898DeriveBytes(password, salt, iters))
            {
                byte[] actualHash = kdf.GetBytes(expectedHash.Length);
                return SlowEquals(actualHash, expectedHash);
            }
        }

        private static string IssueAdminSessionCookie(HttpListenerResponse response)
        {
            byte[] raw = new byte[32];
            using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
            {
                rng.GetBytes(raw);
            }
            StringBuilder sb = new StringBuilder(64);
            foreach (byte b in raw) sb.AppendFormat("{0:x2}", b);
            string token = sb.ToString();
            DateTime now = DateTime.UtcNow;
            lock (_authLock)
            {
                List<string> expiredKeys = new List<string>();
                foreach (KeyValuePair<string, DateTime> kv in _adminSessions)
                {
                    if (kv.Value <= now) expiredKeys.Add(kv.Key);
                }
                foreach (string k in expiredKeys) _adminSessions.Remove(k);
                _adminSessions[token] = now.AddHours(24);
            }
            response.Headers.Add("Set-Cookie", AdminCookieName + "=" + token + "; Path=/; HttpOnly; SameSite=Strict");
            return token;
        }

        private static void HandleAuthSetup(HttpListenerContext ctx, HttpListenerResponse response)
        {
            string body = ReadRequestBodyUtf8(ctx.Request);
            string password = ExtractJsonStringField(body, "password");
            if (string.IsNullOrEmpty(password) || password.Length < 4)
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Mật khẩu Admin phải có ít nhất 4 ký tự.\"}");
                return;
            }
            lock (_authLock)
            {
                if (File.Exists(_authPath))
                {
                    SendJson(response, 409, "{\"ok\":false,\"error\":\"Mật khẩu Admin đã được thiết lập từ trước.\"}");
                    return;
                }
                SaveAdminPasswordRecord(password);
                _failedLoginCount = 0;
                _loginBlockedUntilUtc = DateTime.MinValue;
            }
            IssueAdminSessionCookie(response);
            SendJson(response, 200, "{\"ok\":true,\"authenticated\":true}");
        }

        private static void HandleAuthLogin(HttpListenerContext ctx, HttpListenerResponse response)
        {
            int blockedSec = GetLoginBlockedSeconds();
            if (blockedSec > 0)
            {
                SendJson(response, 429, "{\"ok\":false,\"blockedSeconds\":" + blockedSec + ",\"error\":\"Nhập sai quá nhiều lần. Vui lòng thử lại sau " + blockedSec + " giây.\"}");
                return;
            }

            string body = ReadRequestBodyUtf8(ctx.Request);
            string password = ExtractJsonStringField(body, "password");
            bool valid = false;
            lock (_authLock)
            {
                if (!File.Exists(_authPath))
                {
                    SendJson(response, 400, "{\"ok\":false,\"needsSetup\":true,\"error\":\"Chưa thiết lập mật khẩu Admin.\"}");
                    return;
                }
                valid = VerifyAdminPasswordRecord(password);
                if (!valid)
                {
                    _failedLoginCount++;
                    if (_failedLoginCount >= 5)
                    {
                        _loginBlockedUntilUtc = DateTime.UtcNow.AddSeconds(30);
                        _failedLoginCount = 0;
                    }
                }
                else
                {
                    _failedLoginCount = 0;
                    _loginBlockedUntilUtc = DateTime.MinValue;
                }
            }

            if (!valid)
            {
                int nowBlocked = GetLoginBlockedSeconds();
                SendJson(response, 401, "{\"ok\":false,\"blockedSeconds\":" + nowBlocked + ",\"error\":\"Mật khẩu Admin không đúng.\"}");
                return;
            }

            IssueAdminSessionCookie(response);
            SendJson(response, 200, "{\"ok\":true,\"authenticated\":true}");
        }

        private static void HandleAuthLogout(HttpListenerContext ctx, HttpListenerResponse response)
        {
            string token = GetAdminTokenFromRequest(ctx);
            if (!string.IsNullOrEmpty(token))
            {
                lock (_authLock)
                {
                    _adminSessions.Remove(token);
                }
            }
            response.Headers.Add("Set-Cookie", AdminCookieName + "=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict");
            SendJson(response, 200, "{\"ok\":true,\"authenticated\":false}");
        }

        private static void HandleAuthChangePassword(HttpListenerContext ctx, HttpListenerResponse response)
        {
            string body = ReadRequestBodyUtf8(ctx.Request);
            string currentPassword = ExtractJsonStringField(body, "currentPassword");
            string newPassword = ExtractJsonStringField(body, "newPassword");
            if (string.IsNullOrEmpty(newPassword) || newPassword.Length < 4)
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Mật khẩu mới phải có ít nhất 4 ký tự.\"}");
                return;
            }
            lock (_authLock)
            {
                if (!VerifyAdminPasswordRecord(currentPassword))
                {
                    SendJson(response, 401, "{\"ok\":false,\"error\":\"Mật khẩu hiện tại không đúng.\"}");
                    return;
                }
                SaveAdminPasswordRecord(newPassword);
            }
            SendJson(response, 200, "{\"ok\":true}");
        }

        private static JavaScriptSerializer CreateJsonSerializer()
        {
            return new JavaScriptSerializer
            {
                MaxJsonLength = int.MaxValue,
                RecursionLimit = 256
            };
        }

        private static List<object> AsObjectList(object val)
        {
            List<object> list = new List<object>();
            if (val == null) return list;
            IEnumerable seq = val as IEnumerable;
            if (seq == null || val is string || val is IDictionary) return list;
            foreach (object item in seq) list.Add(item);
            return list;
        }

        private static Dictionary<string, object> LoadDatabaseDictLocked()
        {
            JavaScriptSerializer ser = CreateJsonSerializer();
            if (File.Exists(_databaseJsonPath))
            {
                try
                {
                    string raw = File.ReadAllText(_databaseJsonPath, Encoding.UTF8);
                    Dictionary<string, object> parsed = ser.DeserializeObject(raw) as Dictionary<string, object>;
                    if (parsed != null)
                    {
                        parsed["version"] = 2;
                        parsed["games"] = AsObjectList(parsed.ContainsKey("games") ? parsed["games"] : null);
                        parsed["gallery"] = AsObjectList(parsed.ContainsKey("gallery") ? parsed["gallery"] : null);
                        parsed["settingsEntries"] = AsObjectList(parsed.ContainsKey("settingsEntries") ? parsed["settingsEntries"] : null);
                        return parsed;
                    }
                }
                catch { }
            }
            return new Dictionary<string, object>(StringComparer.Ordinal)
            {
                { "version", 2 },
                { "updatedAt", DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() },
                { "games", new List<object>() },
                { "gallery", new List<object>() },
                { "settingsEntries", new List<object>() }
            };
        }

        private static Dictionary<string, string> LoadLocalExePathsLocked()
        {
            Dictionary<string, string> map = new Dictionary<string, string>(StringComparer.Ordinal);
            if (!File.Exists(_localPathsJsonPath)) return map;
            try
            {
                JavaScriptSerializer ser = CreateJsonSerializer();
                string raw = File.ReadAllText(_localPathsJsonPath, Encoding.UTF8);
                Dictionary<string, object> parsed = ser.DeserializeObject(raw) as Dictionary<string, object>;
                if (parsed != null)
                {
                    foreach (KeyValuePair<string, object> kv in parsed)
                    {
                        string val = kv.Value as string;
                        if (!string.IsNullOrWhiteSpace(val)) map[kv.Key] = val;
                    }
                }
            }
            catch { }
            return map;
        }

        private static void SaveJsonFileAtomic(string filePath, object obj)
        {
            JavaScriptSerializer ser = CreateJsonSerializer();
            string json = ser.Serialize(obj);
            string tmpPath = filePath + ".tmp";
            File.WriteAllText(tmpPath, json, Encoding.UTF8);
            if (File.Exists(filePath)) File.Delete(filePath);
            File.Move(tmpPath, filePath);
        }

        private static void SaveDatabaseDictLocked(Dictionary<string, object> db)
        {
            db["version"] = 2;
            db["updatedAt"] = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            SaveJsonFileAtomic(_databaseJsonPath, db);
        }

        private static void SaveLocalExePathsLocked(Dictionary<string, string> map)
        {
            SaveJsonFileAtomic(_localPathsJsonPath, map);
        }

        private static void ImportLegacyPerFileStoreIntoDbLocked(Dictionary<string, object> db, Dictionary<string, string> exePaths)
        {
            JavaScriptSerializer ser = CreateJsonSerializer();
            List<object> games = AsObjectList(db["games"]);
            List<object> gallery = AsObjectList(db["gallery"]);
            List<object> settingsEntries = AsObjectList(db["settingsEntries"]);
            bool changed = false;

            HashSet<string> existingGameIds = new HashSet<string>(StringComparer.Ordinal);
            foreach (object obj in games)
            {
                Dictionary<string, object> d = obj as Dictionary<string, object>;
                string id = d != null && d.ContainsKey("id") ? (d["id"] as string) : null;
                if (!string.IsNullOrEmpty(id)) existingGameIds.Add(id);
            }
            if (Directory.Exists(_gamesDir))
            {
                foreach (string file in Directory.GetFiles(_gamesDir, "*.json"))
                {
                    try
                    {
                        Dictionary<string, object> g = ser.DeserializeObject(File.ReadAllText(file, Encoding.UTF8)) as Dictionary<string, object>;
                        if (g == null) continue;
                        string id = g.ContainsKey("id") ? (g["id"] as string) : "";
                        if (string.IsNullOrEmpty(id) || existingGameIds.Contains(id)) continue;
                        string exe = g.ContainsKey("exePath") ? (g["exePath"] as string) : "";
                        if (!string.IsNullOrWhiteSpace(exe))
                        {
                            exePaths[id] = exe.Trim();
                        }
                        g.Remove("exePath");
                        games.Add(g);
                        existingGameIds.Add(id);
                        changed = true;
                    }
                    catch { }
                }
            }

            HashSet<string> existingPhotoIds = new HashSet<string>(StringComparer.Ordinal);
            foreach (object obj in gallery)
            {
                Dictionary<string, object> d = obj as Dictionary<string, object>;
                string id = d != null && d.ContainsKey("id") ? (d["id"] as string) : null;
                if (!string.IsNullOrEmpty(id)) existingPhotoIds.Add(id);
            }
            if (Directory.Exists(_galleryDir))
            {
                foreach (string file in Directory.GetFiles(_galleryDir, "*.json"))
                {
                    try
                    {
                        Dictionary<string, object> p = ser.DeserializeObject(File.ReadAllText(file, Encoding.UTF8)) as Dictionary<string, object>;
                        if (p == null) continue;
                        string id = p.ContainsKey("id") ? (p["id"] as string) : "";
                        if (string.IsNullOrEmpty(id) || existingPhotoIds.Contains(id)) continue;
                        gallery.Add(p);
                        existingPhotoIds.Add(id);
                        changed = true;
                    }
                    catch { }
                }
            }

            HashSet<string> existingKeys = new HashSet<string>(StringComparer.Ordinal);
            foreach (object obj in settingsEntries)
            {
                Dictionary<string, object> d = obj as Dictionary<string, object>;
                string key = d != null && d.ContainsKey("key") ? (d["key"] as string) : null;
                if (!string.IsNullOrEmpty(key)) existingKeys.Add(key);
            }
            if (Directory.Exists(_settingsDir))
            {
                foreach (string file in Directory.GetFiles(_settingsDir, "*.json"))
                {
                    try
                    {
                        Dictionary<string, object> s = ser.DeserializeObject(File.ReadAllText(file, Encoding.UTF8)) as Dictionary<string, object>;
                        if (s == null) continue;
                        string key = s.ContainsKey("key") ? (s["key"] as string) : "";
                        if (string.IsNullOrEmpty(key) || existingKeys.Contains(key)) continue;
                        settingsEntries.Add(s);
                        existingKeys.Add(key);
                        changed = true;
                    }
                    catch { }
                }
            }

            db["games"] = games;
            db["gallery"] = gallery;
            db["settingsEntries"] = settingsEntries;
            if (changed || !File.Exists(_databaseJsonPath))
            {
                SaveDatabaseDictLocked(db);
                if (exePaths.Count > 0) SaveLocalExePathsLocked(exePaths);
            }
        }

        private static string MapDataUriSubtypeToExt(string mediaKind, string subtype)
        {
            string s = (subtype ?? "").Trim().ToLowerInvariant();
            if (mediaKind == "image")
            {
                if (s == "jpeg" || s == "jpg") return ".jpg";
                if (s == "png") return ".png";
                if (s == "webp") return ".webp";
                if (s == "gif") return ".gif";
                if (s == "svg+xml" || s == "svg") return ".svg";
                if (s == "bmp") return ".bmp";
                if (s == "avif") return ".avif";
                if (s == "x-icon" || s == "vnd.microsoft.icon") return ".ico";
                return null;
            }
            if (mediaKind == "video")
            {
                if (s == "mp4") return ".mp4";
                if (s == "webm") return ".webm";
                if (s == "ogg" || s == "ogv") return ".ogg";
                if (s == "quicktime" || s == "mov") return ".mov";
                if (s == "x-m4v" || s == "m4v") return ".m4v";
                return null;
            }
            return null;
        }

        private static string TryExternalizeDataUrlLocked(string rawValue)
        {
            if (string.IsNullOrEmpty(rawValue)) return rawValue;
            if (!rawValue.StartsWith("data:", StringComparison.OrdinalIgnoreCase)) return rawValue;

            int commaIdx = rawValue.IndexOf(',');
            if (commaIdx <= 5 || commaIdx >= rawValue.Length - 1) return rawValue;

            string header = rawValue.Substring(5, commaIdx - 5).Trim();
            if (!header.EndsWith(";base64", StringComparison.OrdinalIgnoreCase)) return rawValue;

            string mimePart = header.Substring(0, header.Length - 7).Trim().ToLowerInvariant();
            int slashIdx = mimePart.IndexOf('/');
            if (slashIdx <= 0 || slashIdx >= mimePart.Length - 1) return rawValue;

            string kind = mimePart.Substring(0, slashIdx);
            string subtype = mimePart.Substring(slashIdx + 1);
            string ext = MapDataUriSubtypeToExt(kind, subtype);
            if (string.IsNullOrEmpty(ext)) return rawValue;

            string base64Payload = rawValue.Substring(commaIdx + 1).Trim();
            if (base64Payload.Length < 128) return rawValue;

            byte[] decoded;
            try
            {
                decoded = Convert.FromBase64String(base64Payload);
            }
            catch
            {
                return rawValue;
            }
            if (decoded == null || decoded.Length == 0) return rawValue;

            string hashHex;
            using (SHA256 sha = SHA256.Create())
            {
                byte[] hash = sha.ComputeHash(decoded);
                StringBuilder hex = new StringBuilder(32);
                for (int i = 0; i < 16 && i < hash.Length; i++)
                {
                    hex.Append(hash[i].ToString("x2"));
                }
                hashHex = hex.ToString();
            }

            string fileName = hashHex + ext;
            string destPath = Path.Combine(_mediaDir, fileName);
            if (!File.Exists(destPath))
            {
                string tmpPath = destPath + ".tmp";
                File.WriteAllBytes(tmpPath, decoded);
                if (!File.Exists(destPath)) File.Move(tmpPath, destPath);
                else try { File.Delete(tmpPath); } catch { }
            }
            return "media/" + fileName;
        }

        private static bool ExternalizeMediaInNodeLocked(object node)
        {
            if (node == null) return false;
            bool changed = false;

            Dictionary<string, object> dict = node as Dictionary<string, object>;
            if (dict != null)
            {
                List<string> keys = new List<string>(dict.Keys);
                foreach (string k in keys)
                {
                    object v = dict[k];
                    string str = v as string;
                    if (str != null)
                    {
                        string next = TryExternalizeDataUrlLocked(str);
                        if (!object.ReferenceEquals(next, str) && !string.Equals(next, str, StringComparison.Ordinal))
                        {
                            dict[k] = next;
                            changed = true;
                        }
                    }
                    else if (v != null && !(v is ValueType))
                    {
                        if (ExternalizeMediaInNodeLocked(v)) changed = true;
                    }
                }
                return changed;
            }

            IList list = node as IList;
            if (list != null)
            {
                for (int i = 0; i < list.Count; i++)
                {
                    object item = list[i];
                    string str = item as string;
                    if (str != null)
                    {
                        string next = TryExternalizeDataUrlLocked(str);
                        if (!object.ReferenceEquals(next, str) && !string.Equals(next, str, StringComparison.Ordinal))
                        {
                            list[i] = next;
                            changed = true;
                        }
                    }
                    else if (item != null && !(item is ValueType))
                    {
                        if (ExternalizeMediaInNodeLocked(item)) changed = true;
                    }
                }
            }
            return changed;
        }

        private static readonly Encoding StrictWin1252 = Encoding.GetEncoding(1252, EncoderFallback.ExceptionFallback, DecoderFallback.ExceptionFallback);
        private static readonly Encoding StrictUtf8 = new UTF8Encoding(false, true);

        private static string TryRepairMojibakeString(string value)
        {
            if (string.IsNullOrEmpty(value)) return value;
            if (value.StartsWith("data:", StringComparison.OrdinalIgnoreCase) ||
                value.StartsWith("media/", StringComparison.OrdinalIgnoreCase))
            {
                return value;
            }
            bool hasHighByte = false;
            for (int i = 0; i < value.Length; i++)
            {
                if (value[i] >= 128)
                {
                    hasHighByte = true;
                    break;
                }
            }
            if (!hasHighByte) return value;
            try
            {
                byte[] raw = StrictWin1252.GetBytes(value);
                string decoded = StrictUtf8.GetString(raw);
                if (!string.Equals(decoded, value, StringComparison.Ordinal))
                {
                    return decoded;
                }
            }
            catch { }
            return value;
        }

        private static bool RepairMojibakeInNodeLocked(object node)
        {
            if (node == null) return false;
            bool changed = false;
            Dictionary<string, object> dict = node as Dictionary<string, object>;
            if (dict != null)
            {
                List<string> keys = new List<string>(dict.Keys);
                foreach (string k in keys)
                {
                    object v = dict[k];
                    string str = v as string;
                    if (str != null)
                    {
                        string next = TryRepairMojibakeString(str);
                        if (!object.ReferenceEquals(next, str) && !string.Equals(next, str, StringComparison.Ordinal))
                        {
                            dict[k] = next;
                            changed = true;
                        }
                    }
                    else if (v != null && !(v is ValueType))
                    {
                        if (RepairMojibakeInNodeLocked(v)) changed = true;
                    }
                }
                return changed;
            }
            IList list = node as IList;
            if (list != null)
            {
                for (int i = 0; i < list.Count; i++)
                {
                    object item = list[i];
                    string str = item as string;
                    if (str != null)
                    {
                        string next = TryRepairMojibakeString(str);
                        if (!object.ReferenceEquals(next, str) && !string.Equals(next, str, StringComparison.Ordinal))
                        {
                            list[i] = next;
                            changed = true;
                        }
                    }
                    else if (item != null && !(item is ValueType))
                    {
                        if (RepairMojibakeInNodeLocked(item)) changed = true;
                    }
                }
            }
            return changed;
        }

        private static void EnsureDatabaseInitialized()
        {
            lock (_vaultLock)
            {
                EnsureDataDirectories();
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                Dictionary<string, string> exePaths = LoadLocalExePathsLocked();
                ImportLegacyPerFileStoreIntoDbLocked(db, exePaths);
                bool mediaChanged = ExternalizeMediaInNodeLocked(db);
                bool textRepaired = RepairMojibakeInNodeLocked(db);
                if (mediaChanged || textRepaired)
                {
                    try
                    {
                        if (File.Exists(_databaseJsonPath))
                        {
                            FileInfo fi = new FileInfo(_databaseJsonPath);
                            if (fi.Length > 2 * 1024 * 1024)
                            {
                                string backupName = "auto-before-media-extract-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".json";
                                string backupPath = Path.Combine(_backupsDir, backupName);
                                if (!File.Exists(backupPath))
                                {
                                    File.Copy(_databaseJsonPath, backupPath, false);
                                }
                            }
                        }
                    }
                    catch { }
                    SaveDatabaseDictLocked(db);
                }
            }
        }

        private static void HandleGetVault(HttpListenerContext ctx, HttpListenerResponse response)
        {
            bool isLocal = IsLocalRequest(ctx);
            bool isAdmin = isLocal && IsAdminAuthenticated(ctx);
            byte[] payload;
            lock (_vaultLock)
            {
                EnsureDataDirectories();
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                Dictionary<string, string> exePaths = LoadLocalExePathsLocked();
                ImportLegacyPerFileStoreIntoDbLocked(db, exePaths);

                List<object> gamesOut = new List<object>();
                foreach (object item in AsObjectList(db["games"]))
                {
                    Dictionary<string, object> g = item as Dictionary<string, object>;
                    if (g == null) continue;
                    Dictionary<string, object> copy = new Dictionary<string, object>(g, StringComparer.Ordinal);
                    string id = copy.ContainsKey("id") ? (copy["id"] as string) : "";
                    if (isAdmin)
                    {
                        string localExe;
                        if (!string.IsNullOrEmpty(id) && exePaths.TryGetValue(id, out localExe) && !string.IsNullOrWhiteSpace(localExe))
                        {
                            copy["exePath"] = localExe;
                        }
                    }
                    else
                    {
                        copy.Remove("exePath");
                    }
                    gamesOut.Add(copy);
                }

                Dictionary<string, object> resObj = new Dictionary<string, object>(StringComparer.Ordinal)
                {
                    { "ok", true },
                    { "isLocal", isLocal },
                    { "isAdmin", isAdmin },
                    { "games", gamesOut },
                    { "gallery", db["gallery"] },
                    { "settingsEntries", db["settingsEntries"] }
                };
                payload = Encoding.UTF8.GetBytes(CreateJsonSerializer().Serialize(resObj));
            }
            response.StatusCode = 200;
            response.ContentType = "application/json; charset=utf-8";
            response.Headers.Add("Cache-Control", "no-store");
            response.ContentLength64 = payload.Length;
            response.OutputStream.Write(payload, 0, payload.Length);
        }

        private static void HandleSaveVaultGame(HttpListenerContext ctx, HttpListenerResponse response)
        {
            string body = ReadRequestBodyUtf8(ctx.Request).Trim();
            Dictionary<string, object> gameObj = null;
            try
            {
                gameObj = CreateJsonSerializer().DeserializeObject(body) as Dictionary<string, object>;
            }
            catch { }
            if (gameObj == null)
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Dữ liệu JSON không hợp lệ.\"}");
                return;
            }
            string id = gameObj.ContainsKey("id") ? (gameObj["id"] as string) : "";
            if (!IsSafeEntityId(id))
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"ID bản ghi không hợp lệ.\"}");
                return;
            }

            string exePath = gameObj.ContainsKey("exePath") ? (gameObj["exePath"] as string) : "";
            gameObj.Remove("exePath");

            lock (_vaultLock)
            {
                EnsureDataDirectories();
                ExternalizeMediaInNodeLocked(gameObj);
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                Dictionary<string, string> exePaths = LoadLocalExePathsLocked();
                if (!string.IsNullOrWhiteSpace(exePath))
                {
                    exePaths[id] = exePath.Trim();
                }
                else
                {
                    exePaths.Remove(id);
                }
                SaveLocalExePathsLocked(exePaths);

                List<object> games = AsObjectList(db["games"]);
                int foundIdx = -1;
                for (int i = 0; i < games.Count; i++)
                {
                    Dictionary<string, object> existing = games[i] as Dictionary<string, object>;
                    if (existing != null && existing.ContainsKey("id") && string.Equals(existing["id"] as string, id, StringComparison.Ordinal))
                    {
                        foundIdx = i;
                        break;
                    }
                }
                if (foundIdx >= 0) games[foundIdx] = gameObj;
                else games.Insert(0, gameObj);

                db["games"] = games;
                SaveDatabaseDictLocked(db);
            }
            SendJson(response, 200, "{\"ok\":true,\"id\":\"" + JsonEscape(id) + "\"}");
        }

        private static void HandleSaveVaultGallery(HttpListenerContext ctx, HttpListenerResponse response)
        {
            string body = ReadRequestBodyUtf8(ctx.Request).Trim();
            Dictionary<string, object> photoObj = null;
            try
            {
                photoObj = CreateJsonSerializer().DeserializeObject(body) as Dictionary<string, object>;
            }
            catch { }
            if (photoObj == null)
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Dữ liệu JSON không hợp lệ.\"}");
                return;
            }
            string id = photoObj.ContainsKey("id") ? (photoObj["id"] as string) : "";
            if (!IsSafeEntityId(id))
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"ID ảnh không hợp lệ.\"}");
                return;
            }

            lock (_vaultLock)
            {
                EnsureDataDirectories();
                ExternalizeMediaInNodeLocked(photoObj);
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                List<object> gallery = AsObjectList(db["gallery"]);
                int foundIdx = -1;
                for (int i = 0; i < gallery.Count; i++)
                {
                    Dictionary<string, object> existing = gallery[i] as Dictionary<string, object>;
                    if (existing != null && existing.ContainsKey("id") && string.Equals(existing["id"] as string, id, StringComparison.Ordinal))
                    {
                        foundIdx = i;
                        break;
                    }
                }
                if (foundIdx >= 0) gallery[foundIdx] = photoObj;
                else gallery.Insert(0, photoObj);

                db["gallery"] = gallery;
                SaveDatabaseDictLocked(db);
            }
            SendJson(response, 200, "{\"ok\":true,\"id\":\"" + JsonEscape(id) + "\"}");
        }

        private static void HandleDeleteVaultListItem(HttpListenerResponse response, string listKey, string id, bool removeExePath)
        {
            if (!IsSafeEntityId(id))
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"ID cần xóa không hợp lệ.\"}");
                return;
            }
            lock (_vaultLock)
            {
                EnsureDataDirectories();
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                List<object> items = AsObjectList(db[listKey]);
                List<object> next = new List<object>();
                foreach (object obj in items)
                {
                    Dictionary<string, object> d = obj as Dictionary<string, object>;
                    string itemId = d != null && d.ContainsKey("id") ? (d["id"] as string) : "";
                    if (!string.Equals(itemId, id, StringComparison.Ordinal))
                    {
                        next.Add(obj);
                    }
                }
                db[listKey] = next;
                SaveDatabaseDictLocked(db);

                if (removeExePath)
                {
                    Dictionary<string, string> exePaths = LoadLocalExePathsLocked();
                    if (exePaths.Remove(id))
                    {
                        SaveLocalExePathsLocked(exePaths);
                    }
                }
            }
            SendJson(response, 200, "{\"ok\":true}");
        }

        private static void HandleSaveVaultSetting(HttpListenerContext ctx, HttpListenerResponse response)
        {
            string body = ReadRequestBodyUtf8(ctx.Request).Trim();
            Dictionary<string, object> settingObj = null;
            try
            {
                settingObj = CreateJsonSerializer().DeserializeObject(body) as Dictionary<string, object>;
            }
            catch { }
            if (settingObj == null)
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Dữ liệu cài đặt JSON không hợp lệ.\"}");
                return;
            }
            string key = settingObj.ContainsKey("key") ? (settingObj["key"] as string) : "";
            if (!IsSafeEntityId(key))
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Khóa cài đặt không hợp lệ.\"}");
                return;
            }

            lock (_vaultLock)
            {
                EnsureDataDirectories();
                ExternalizeMediaInNodeLocked(settingObj);
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                List<object> entries = AsObjectList(db["settingsEntries"]);
                int foundIdx = -1;
                for (int i = 0; i < entries.Count; i++)
                {
                    Dictionary<string, object> existing = entries[i] as Dictionary<string, object>;
                    if (existing != null && existing.ContainsKey("key") && string.Equals(existing["key"] as string, key, StringComparison.Ordinal))
                    {
                        foundIdx = i;
                        break;
                    }
                }
                if (foundIdx >= 0) entries[foundIdx] = settingObj;
                else entries.Add(settingObj);

                db["settingsEntries"] = entries;
                SaveDatabaseDictLocked(db);
            }
            SendJson(response, 200, "{\"ok\":true,\"key\":\"" + JsonEscape(key) + "\"}");
        }

        private static void HandleClearVault(HttpListenerResponse response)
        {
            lock (_vaultLock)
            {
                EnsureDataDirectories();
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                List<object> games = AsObjectList(db["games"]);
                List<object> gallery = AsObjectList(db["gallery"]);
                if (games.Count > 0 || gallery.Count > 0)
                {
                    string snapName = "auto-before-clear-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".json";
                    string snapPath = Path.Combine(_backupsDir, snapName);
                    if (File.Exists(_databaseJsonPath))
                    {
                        File.Copy(_databaseJsonPath, snapPath, true);
                    }
                    else
                    {
                        SaveJsonFileAtomic(snapPath, db);
                    }
                    string[] snaps = Directory.GetFiles(_backupsDir, "auto-before-clear-*.json");
                    if (snaps.Length > 5)
                    {
                        Array.Sort(snaps, StringComparer.OrdinalIgnoreCase);
                        for (int i = 0; i < snaps.Length - 5; i++)
                        {
                            try { File.Delete(snaps[i]); } catch { }
                        }
                    }
                }
                db["games"] = new List<object>();
                db["gallery"] = new List<object>();
                SaveDatabaseDictLocked(db);
                SaveLocalExePathsLocked(new Dictionary<string, string>(StringComparer.Ordinal));

                foreach (string f in Directory.GetFiles(_gamesDir, "*.json")) { try { File.Delete(f); } catch { } }
                foreach (string f in Directory.GetFiles(_galleryDir, "*.json")) { try { File.Delete(f); } catch { } }
            }
            SendJson(response, 200, "{\"ok\":true}");
        }

        private static void EnsureGitIgnoreFile()
        {
            string gitIgnorePath = Path.Combine(_rootDir, ".gitignore");
            string[] requiredLines = new string[]
            {
                "data/admin-auth.json",
                "data/local-paths.json",
                "data/backups/",
                "data/games/",
                "data/gallery/",
                "data/settings/",
                "*.tmp"
            };
            if (!File.Exists(gitIgnorePath))
            {
                File.WriteAllText(gitIgnorePath, string.Join("\r\n", requiredLines) + "\r\n", Encoding.UTF8);
                return;
            }
            string existing = File.ReadAllText(gitIgnorePath, Encoding.UTF8);
            StringBuilder sb = new StringBuilder(existing);
            bool appended = false;
            foreach (string line in requiredLines)
            {
                if (existing.IndexOf(line, StringComparison.OrdinalIgnoreCase) < 0)
                {
                    if (sb.Length > 0 && sb[sb.Length - 1] != '\n') sb.AppendLine();
                    sb.AppendLine(line);
                    appended = true;
                }
            }
            if (appended)
            {
                File.WriteAllText(gitIgnorePath, sb.ToString(), Encoding.UTF8);
            }
        }

        private static string FindGitExecutable()
        {
            string[] candidates = new string[]
            {
                @"C:\Program Files\Git\cmd\git.exe",
                @"C:\Program Files (x86)\Git\cmd\git.exe",
                @"C:\Program Files\Git\bin\git.exe",
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\Git\cmd\git.exe")
            };
            foreach (string c in candidates)
            {
                if (!string.IsNullOrEmpty(c) && File.Exists(c)) return c;
            }
            return "git";
        }

        private static bool RunGitCommand(string gitExe, string arguments, int timeoutMs, out int exitCode, out string stdout, out string stderr)
        {
            exitCode = -1;
            stdout = "";
            stderr = "";
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo
                {
                    FileName = gitExe,
                    Arguments = arguments,
                    WorkingDirectory = _rootDir,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    StandardOutputEncoding = Encoding.UTF8,
                    StandardErrorEncoding = Encoding.UTF8
                };
                using (Process proc = Process.Start(psi))
                {
                    if (proc == null)
                    {
                        stderr = "Không thể khởi chạy tiến trình git.";
                        return false;
                    }
                    string errBuf = "";
                    Thread errThread = new Thread(delegate ()
                    {
                        try { errBuf = proc.StandardError.ReadToEnd(); } catch { }
                    });
                    errThread.IsBackground = true;
                    errThread.Start();
                    stdout = proc.StandardOutput.ReadToEnd();
                    if (!proc.WaitForExit(timeoutMs))
                    {
                        try { proc.Kill(); } catch { }
                        stderr = "Quá thời gian thực thi lệnh git.";
                        return false;
                    }
                    errThread.Join(1000);
                    stderr = errBuf ?? "";
                    exitCode = proc.ExitCode;
                    return true;
                }
            }
            catch (Exception ex)
            {
                stderr = ex.Message;
                return false;
            }
        }

        private static void HandleGitStatus(HttpListenerResponse response)
        {
            if (!Directory.Exists(Path.Combine(_rootDir, ".git")))
            {
                SendJson(response, 200, "{\"ok\":false,\"isRepo\":false,\"error\":\"Thư mục hiện tại chưa khởi tạo Git repository (.git).\"}");
                return;
            }
            string gitExe = FindGitExecutable();
            int code;
            string stdout, stderr;
            if (!RunGitCommand(gitExe, "status --porcelain", 8000, out code, out stdout, out stderr) || code != 0)
            {
                SendJson(response, 200, "{\"ok\":false,\"isRepo\":true,\"error\":\"" + JsonEscape(string.IsNullOrEmpty(stderr) ? "Không chạy được lệnh git." : stderr.Trim()) + "\"}");
                return;
            }
            List<string> changes = new List<string>();
            foreach (string line in stdout.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries))
            {
                if (!string.IsNullOrWhiteSpace(line)) changes.Add(line.TrimEnd());
            }
            string branch = "";
            int bCode;
            string bOut, bErr;
            if (RunGitCommand(gitExe, "rev-parse --abbrev-ref HEAD", 5000, out bCode, out bOut, out bErr) && bCode == 0)
            {
                branch = bOut.Trim();
            }
            string remoteUrl = "";
            int rCode;
            string rOut, rErr;
            if (RunGitCommand(gitExe, "remote get-url origin", 5000, out rCode, out rOut, out rErr) && rCode == 0)
            {
                remoteUrl = rOut.Trim();
            }
            Dictionary<string, object> payload = new Dictionary<string, object>(StringComparer.Ordinal)
            {
                { "ok", true },
                { "isRepo", true },
                { "branch", branch },
                { "remoteUrl", remoteUrl },
                { "changedCount", changes.Count },
                { "changes", changes }
            };
            SendJson(response, 200, CreateJsonSerializer().Serialize(payload));
        }

        private static void HandleGitPush(HttpListenerContext ctx, HttpListenerResponse response)
        {
            if (!Directory.Exists(Path.Combine(_rootDir, ".git")))
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"Thư mục chưa khởi tạo Git (.git).\"}");
                return;
            }

            string body = ReadRequestBodyUtf8(ctx.Request);
            string customMsg = ExtractJsonStringField(body, "message").Trim();
            if (string.IsNullOrEmpty(customMsg))
            {
                customMsg = "Update Kho Nhà Yashiro database (" + DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + ")";
            }
            string safeCommitMsg = customMsg.Replace("\"", "'").Replace("\r", " ").Replace("\n", " ");

            lock (_vaultLock)
            {
                EnsureDataDirectories();
                EnsureGitIgnoreFile();
                Dictionary<string, object> db = LoadDatabaseDictLocked();
                Dictionary<string, string> exePaths = LoadLocalExePathsLocked();
                ImportLegacyPerFileStoreIntoDbLocked(db, exePaths);
                if (!File.Exists(_databaseJsonPath))
                {
                    SaveDatabaseDictLocked(db);
                }
            }

            string gitExe = FindGitExecutable();
            int code;
            string stdout, stderr;

            if (!RunGitCommand(gitExe, "add -A", 120000, out code, out stdout, out stderr) || code != 0)
            {
                SendJson(response, 500, "{\"ok\":false,\"error\":\"" + JsonEscape("git add thất bại: " + (stderr + " " + stdout).Trim()) + "\"}");
                return;
            }

            string statusOut = "";
            RunGitCommand(gitExe, "status --porcelain", 15000, out code, out statusOut, out stderr);
            bool hasChangesToCommit = !string.IsNullOrWhiteSpace(statusOut);

            if (hasChangesToCommit)
            {
                if (!RunGitCommand(gitExe, "commit -m \"" + safeCommitMsg + "\"", 60000, out code, out stdout, out stderr) || code != 0)
                {
                    string errDetail = (stderr + "\n" + stdout).Trim();
                    SendJson(response, 500, "{\"ok\":false,\"error\":\"" + JsonEscape("git commit thất bại: " + errDetail) + "\"}");
                    return;
                }
            }

            string branch = "main";
            int bCode;
            string bOut, bErr;
            if (RunGitCommand(gitExe, "rev-parse --abbrev-ref HEAD", 5000, out bCode, out bOut, out bErr) && bCode == 0 && !string.IsNullOrWhiteSpace(bOut))
            {
                branch = bOut.Trim();
            }

            int uCode;
            string uOut, uErr;
            bool hasUpstream = RunGitCommand(gitExe, "rev-parse --abbrev-ref --symbolic-full-name @{u}", 5000, out uCode, out uOut, out uErr) && uCode == 0;

            if (!hasChangesToCommit && hasUpstream)
            {
                int aCode;
                string aOut, aErr;
                if (RunGitCommand(gitExe, "rev-list --count @{u}..HEAD", 5000, out aCode, out aOut, out aErr) && aCode == 0 && aOut.Trim() == "0")
                {
                    SendJson(response, 200, "{\"ok\":true,\"nothingToPush\":true,\"branch\":\"" + JsonEscape(branch) + "\",\"message\":\"Không có thay đổi mới nào cần đẩy lên GitHub.\"}");
                    return;
                }
            }

            string pushArgs = hasUpstream ? "push" : ("push -u origin " + branch);
            if (!RunGitCommand(gitExe, pushArgs, 300000, out code, out stdout, out stderr) || code != 0)
            {
                string pushErr = (stderr + "\n" + stdout).Trim();
                SendJson(response, 502, "{\"ok\":false,\"error\":\"" + JsonEscape("git push thất bại: " + pushErr) + "\"}");
                return;
            }

            string pushOutput = (stdout + "\n" + stderr).Trim();
            SendJson(
                response,
                200,
                "{\"ok\":true,\"nothingToPush\":false,\"committed\":" + (hasChangesToCommit ? "true" : "false") +
                ",\"branch\":\"" + JsonEscape(branch) + "\"" +
                ",\"commitMessage\":\"" + JsonEscape(safeCommitMsg) + "\"" +
                ",\"output\":\"" + JsonEscape(pushOutput) + "\"}"
            );
        }

        private const int MaxRemoteImageBytes = 150 * 1024 * 1024;
        private const long MaxUploadMediaBytes = 250L * 1024L * 1024L;

        private static string ResolveMediaExtForUpload(byte[] data, string mimeHeader, string filenameHeader)
        {
            string detectedMime = DetectImageMimeFromBytes(data);
            if (!string.IsNullOrEmpty(detectedMime))
            {
                int sIdx = detectedMime.IndexOf('/');
                if (sIdx > 0 && sIdx < detectedMime.Length - 1)
                {
                    string mapped = MapDataUriSubtypeToExt(detectedMime.Substring(0, sIdx), detectedMime.Substring(sIdx + 1));
                    if (!string.IsNullOrEmpty(mapped)) return mapped;
                }
            }

            string cleanMime = (mimeHeader ?? "").Split(';')[0].Trim().ToLowerInvariant();
            int mSlash = cleanMime.IndexOf('/');
            if (mSlash > 0 && mSlash < cleanMime.Length - 1)
            {
                string kind = cleanMime.Substring(0, mSlash);
                string subtype = cleanMime.Substring(mSlash + 1);
                string mapped = MapDataUriSubtypeToExt(kind, subtype);
                if (!string.IsNullOrEmpty(mapped)) return mapped;
            }

            if (!string.IsNullOrWhiteSpace(filenameHeader))
            {
                string decodedName = filenameHeader.Trim();
                try { decodedName = Uri.UnescapeDataString(decodedName); } catch { }
                string ext = (Path.GetExtension(decodedName) ?? "").Trim().ToLowerInvariant();
                if (ext == ".jpeg") ext = ".jpg";
                if (ext == ".png" || ext == ".jpg" || ext == ".webp" || ext == ".gif" || ext == ".bmp" || ext == ".avif" || ext == ".svg" || ext == ".ico" ||
                    ext == ".mp4" || ext == ".webm" || ext == ".ogg" || ext == ".ogv" || ext == ".mov" || ext == ".m4v")
                {
                    return ext == ".ogv" ? ".ogg" : ext;
                }
            }
            return "";
        }

        private static void HandleUploadMedia(HttpListenerContext ctx, HttpListenerResponse response)
        {
            if (ctx.Request.ContentLength64 > MaxUploadMediaBytes)
            {
                SendJson(response, 413, "{\"ok\":false,\"error\":\"Ảnh hoặc tệp media vượt quá giới hạn 250MB.\"}");
                return;
            }

            string tmpUploadPath = "";
            long totalBytes = 0;
            byte[] headBuf = new byte[512];
            int headLen = 0;
            string hashHex = "";

            lock (_vaultLock)
            {
                EnsureDataDirectories();
            }

            tmpUploadPath = Path.Combine(_mediaDir, "upload-" + Guid.NewGuid().ToString("N") + ".tmp");
            try
            {
                using (SHA256 sha = SHA256.Create())
                using (FileStream fs = new FileStream(tmpUploadPath, FileMode.Create, FileAccess.Write, FileShare.None, 65536))
                {
                    byte[] buf = new byte[65536];
                    int read;
                    while ((read = ctx.Request.InputStream.Read(buf, 0, buf.Length)) > 0)
                    {
                        totalBytes += read;
                        if (totalBytes > MaxUploadMediaBytes)
                        {
                            SendJson(response, 413, "{\"ok\":false,\"error\":\"Ảnh hoặc tệp media vượt quá giới hạn 250MB.\"}");
                            return;
                        }
                        if (headLen < headBuf.Length)
                        {
                            int copyLen = Math.Min(headBuf.Length - headLen, read);
                            Buffer.BlockCopy(buf, 0, headBuf, headLen, copyLen);
                            headLen += copyLen;
                        }
                        sha.TransformBlock(buf, 0, read, null, 0);
                        fs.Write(buf, 0, read);
                    }
                    sha.TransformFinalBlock(new byte[0], 0, 0);
                    byte[] hash = sha.Hash;
                    StringBuilder hex = new StringBuilder(32);
                    for (int i = 0; i < 16 && hash != null && i < hash.Length; i++)
                    {
                        hex.Append(hash[i].ToString("x2"));
                    }
                    hashHex = hex.ToString();
                }

                if (totalBytes == 0)
                {
                    SendJson(response, 400, "{\"ok\":false,\"error\":\"Dữ liệu tệp tải lên trống.\"}");
                    return;
                }

                byte[] headExact = new byte[headLen];
                if (headLen > 0) Buffer.BlockCopy(headBuf, 0, headExact, 0, headLen);

                string mimeHeader = ctx.Request.Headers["X-Media-Mime"];
                if (string.IsNullOrWhiteSpace(mimeHeader)) mimeHeader = ctx.Request.ContentType;
                string filenameHeader = ctx.Request.Headers["X-Media-Filename"];
                string ext = ResolveMediaExtForUpload(headExact, mimeHeader, filenameHeader);
                if (string.IsNullOrEmpty(ext))
                {
                    SendJson(response, 415, "{\"ok\":false,\"error\":\"Định dạng ảnh hoặc video không được hỗ trợ.\"}");
                    return;
                }

                string fileName = hashHex + ext;
                lock (_vaultLock)
                {
                    EnsureDataDirectories();
                    string destPath = Path.Combine(_mediaDir, fileName);
                    if (!File.Exists(destPath))
                    {
                        File.Move(tmpUploadPath, destPath);
                        tmpUploadPath = "";
                    }
                }

                SendJson(
                    response,
                    200,
                    "{\"ok\":true,\"path\":\"media/" + JsonEscape(fileName) + "\",\"bytes\":" + totalBytes + "}"
                );
            }
            finally
            {
                if (!string.IsNullOrEmpty(tmpUploadPath) && File.Exists(tmpUploadPath))
                {
                    try { File.Delete(tmpUploadPath); } catch { }
                }
            }
        }

        private static bool IsPrivateOrLoopbackIp(IPAddress ip)
        {
            if (ip == null) return true;
            if (IPAddress.IsLoopback(ip) || IPAddress.Any.Equals(ip) || IPAddress.IPv6Any.Equals(ip)) return true;
            if (ip.AddressFamily == System.Net.Sockets.AddressFamily.InterNetworkV6)
            {
                if (ip.IsIPv6LinkLocal || ip.IsIPv6Multicast || ip.IsIPv6SiteLocal) return true;
                byte[] b6 = ip.GetAddressBytes();
                if ((b6[0] & 0xfe) == 0xfc) return true; // fc00::/7 unique local
                if (ip.IsIPv4MappedToIPv6)
                {
                    ip = ip.MapToIPv4();
                }
                else
                {
                    return false;
                }
            }
            byte[] b = ip.GetAddressBytes();
            if (b.Length == 4)
            {
                if (b[0] == 10 || b[0] == 127 || b[0] == 0) return true;
                if (b[0] == 169 && b[1] == 254) return true;
                if (b[0] == 172 && b[1] >= 16 && b[1] <= 31) return true;
                if (b[0] == 192 && b[1] == 168) return true;
                if (b[0] >= 224) return true;
            }
            return false;
        }

        private static bool ValidatePublicHttpUri(string rawUrl, out Uri uri, out string errMsg)
        {
            uri = null;
            errMsg = "";
            string url = (rawUrl ?? "").Trim();
            if (string.IsNullOrEmpty(url))
            {
                errMsg = "URL trống.";
                return false;
            }
            if (!Uri.TryCreate(url, UriKind.Absolute, out uri) ||
                (!string.Equals(uri.Scheme, "http", StringComparison.OrdinalIgnoreCase) &&
                 !string.Equals(uri.Scheme, "https", StringComparison.OrdinalIgnoreCase)))
            {
                errMsg = "Chỉ hỗ trợ URL HTTP/HTTPS hợp lệ.";
                return false;
            }
            string host = (uri.DnsSafeHost ?? "").Trim().ToLowerInvariant();
            if (string.IsNullOrEmpty(host) || host == "localhost" || host.EndsWith(".localhost") || host.EndsWith(".local"))
            {
                errMsg = "Không cho phép truy cập địa chỉ nội bộ.";
                return false;
            }
            IPAddress parsedIp;
            if (IPAddress.TryParse(host, out parsedIp))
            {
                if (IsPrivateOrLoopbackIp(parsedIp))
                {
                    errMsg = "Không cho phép truy cập IP nội bộ.";
                    return false;
                }
                return true;
            }
            try
            {
                IPAddress[] addrs = Dns.GetHostAddresses(host);
                if (addrs == null || addrs.Length == 0)
                {
                    errMsg = "Không phân giải được tên miền.";
                    return false;
                }
                foreach (IPAddress addr in addrs)
                {
                    if (IsPrivateOrLoopbackIp(addr))
                    {
                        errMsg = "Tên miền trỏ về IP nội bộ.";
                        return false;
                    }
                }
            }
            catch
            {
                errMsg = "Không phân giải được tên miền.";
                return false;
            }
            return true;
        }

        private static string DetectImageMimeFromBytes(byte[] data)
        {
            if (data == null || data.Length < 4) return "";
            if (data.Length >= 8 && data[0] == 0x89 && data[1] == 0x50 && data[2] == 0x4E && data[3] == 0x47) return "image/png";
            if (data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF) return "image/jpeg";
            if (data.Length >= 6 && data[0] == 0x47 && data[1] == 0x49 && data[2] == 0x46 && data[3] == 0x38) return "image/gif";
            if (data.Length >= 12 && data[0] == 0x52 && data[1] == 0x49 && data[2] == 0x46 && data[3] == 0x46 &&
                data[8] == 0x57 && data[9] == 0x45 && data[10] == 0x42 && data[11] == 0x50) return "image/webp";
            if (data[0] == 0x42 && data[1] == 0x4D) return "image/bmp";
            if (data.Length >= 12 && data[4] == 0x66 && data[5] == 0x74 && data[6] == 0x79 && data[7] == 0x70 &&
                data[8] == 0x61 && data[9] == 0x76 && data[10] == 0x69 && data[11] == 0x66) return "image/avif";
            int checkLen = Math.Min(data.Length, 256);
            string head = Encoding.UTF8.GetString(data, 0, checkLen).TrimStart();
            if (head.StartsWith("<svg", StringComparison.OrdinalIgnoreCase) ||
                (head.StartsWith("<?xml", StringComparison.OrdinalIgnoreCase) && head.IndexOf("<svg", StringComparison.OrdinalIgnoreCase) >= 0))
            {
                return "image/svg+xml";
            }
            return "";
        }

        private static bool TryDownloadRemoteBytes(string url, string referer, out byte[] data, out string contentType, out string finalUrl, out int statusCode, out string errMsg)
        {
            data = null;
            contentType = "";
            finalUrl = url;
            statusCode = 0;
            errMsg = "";
            try
            {
                ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072 | SecurityProtocolType.Tls;
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Method = "GET";
                req.UserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
                req.Accept = "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8";
                req.Headers.Add("Accept-Language", "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7");
                if (!string.IsNullOrEmpty(referer))
                {
                    req.Referer = referer;
                }
                req.AllowAutoRedirect = true;
                req.MaximumAutomaticRedirections = 5;
                req.Timeout = 20000;
                req.ReadWriteTimeout = 30000;

                using (HttpWebResponse res = (HttpWebResponse)req.GetResponse())
                {
                    statusCode = (int)res.StatusCode;
                    if (res.ResponseUri != null) finalUrl = res.ResponseUri.AbsoluteUri;
                    contentType = (res.ContentType ?? "").Split(';')[0].Trim().ToLowerInvariant();
                    if (res.ContentLength > MaxRemoteImageBytes)
                    {
                        errMsg = "Ảnh vượt quá giới hạn 150MB.";
                        return false;
                    }
                    using (Stream stream = res.GetResponseStream())
                    {
                        if (stream == null)
                        {
                            errMsg = "Không đọc được luồng dữ liệu ảnh.";
                            return false;
                        }
                        using (MemoryStream ms = new MemoryStream())
                        {
                            byte[] buf = new byte[16384];
                            int total = 0;
                            int read;
                            while ((read = stream.Read(buf, 0, buf.Length)) > 0)
                            {
                                total += read;
                                if (total > MaxRemoteImageBytes)
                                {
                                    errMsg = "Ảnh vượt quá giới hạn 150MB.";
                                    return false;
                                }
                                ms.Write(buf, 0, read);
                            }
                            data = ms.ToArray();
                        }
                    }
                    return true;
                }
            }
            catch (WebException wex)
            {
                HttpWebResponse errRes = wex.Response as HttpWebResponse;
                if (errRes != null)
                {
                    using (errRes)
                    {
                        statusCode = (int)errRes.StatusCode;
                        if (errRes.ResponseUri != null) finalUrl = errRes.ResponseUri.AbsoluteUri;
                    }
                }
                errMsg = wex.Message;
                return false;
            }
            catch (Exception ex)
            {
                errMsg = ex.Message;
                return false;
            }
        }

        private static string ExtractOgImageUrl(string html, string baseUrl)
        {
            if (string.IsNullOrEmpty(html)) return "";
            Match m = Regex.Match(html, "<meta[^>]+(?:property|name)=[\"'](?:og:image|twitter:image|og:image:url)[\"'][^>]+content=[\"']([^\"']+)[\"']", RegexOptions.IgnoreCase);
            if (!m.Success)
            {
                m = Regex.Match(html, "<meta[^>]+content=[\"']([^\"']+)[\"'][^>]+(?:property|name)=[\"'](?:og:image|twitter:image|og:image:url)[\"']", RegexOptions.IgnoreCase);
            }
            if (!m.Success) return "";
            string raw = WebUtility.HtmlDecode(m.Groups[1].Value.Trim());
            Uri baseUri;
            Uri resolved;
            if (Uri.TryCreate(baseUrl, UriKind.Absolute, out baseUri) && Uri.TryCreate(baseUri, raw, out resolved))
            {
                return resolved.AbsoluteUri;
            }
            return raw;
        }

        private static void HandleFetchImage(HttpListenerResponse response, string targetUrl, string refererUrl)
        {
            Uri uri;
            string validationErr;
            if (!ValidatePublicHttpUri(targetUrl, out uri, out validationErr))
            {
                SendJson(response, 400, "{\"ok\":false,\"error\":\"" + JsonEscape(validationErr) + "\"}");
                return;
            }

            List<string> referers = new List<string>();
            Uri refUri;
            if (!string.IsNullOrWhiteSpace(refererUrl) && Uri.TryCreate(refererUrl.Trim(), UriKind.Absolute, out refUri) &&
                (string.Equals(refUri.Scheme, "http", StringComparison.OrdinalIgnoreCase) || string.Equals(refUri.Scheme, "https", StringComparison.OrdinalIgnoreCase)))
            {
                referers.Add(refUri.AbsoluteUri);
            }
            string originRef = uri.Scheme + "://" + uri.Authority + "/";
            if (!referers.Contains(originRef)) referers.Add(originRef);
            referers.Add("");

            byte[] data = null;
            string contentType = "";
            string finalUrl = uri.AbsoluteUri;
            int statusCode = 0;
            string errMsg = "";
            bool ok = false;

            foreach (string r in referers)
            {
                ok = TryDownloadRemoteBytes(uri.AbsoluteUri, r, out data, out contentType, out finalUrl, out statusCode, out errMsg);
                if (ok && data != null && data.Length > 0) break;
                if (statusCode != 403 && statusCode != 401 && statusCode != 400) break;
            }

            if (ok && data != null && data.Length > 0 && contentType.Contains("text/html"))
            {
                string html = Encoding.UTF8.GetString(data, 0, Math.Min(data.Length, 262144));
                string ogImg = ExtractOgImageUrl(html, finalUrl);
                Uri ogUri;
                string ogErr;
                if (!string.IsNullOrEmpty(ogImg) && ValidatePublicHttpUri(ogImg, out ogUri, out ogErr))
                {
                    string ogRef = uri.AbsoluteUri;
                    ok = TryDownloadRemoteBytes(ogUri.AbsoluteUri, ogRef, out data, out contentType, out finalUrl, out statusCode, out errMsg);
                    if (!ok || data == null || data.Length == 0)
                    {
                        ok = TryDownloadRemoteBytes(ogUri.AbsoluteUri, "", out data, out contentType, out finalUrl, out statusCode, out errMsg);
                    }
                }
            }

            if (!ok || data == null || data.Length == 0)
            {
                SendJson(response, 502, "{\"ok\":false,\"statusCode\":" + statusCode + ",\"error\":\"" + JsonEscape(string.IsNullOrEmpty(errMsg) ? "Không tải được ảnh từ URL." : errMsg) + "\"}");
                return;
            }

            string detectedMime = DetectImageMimeFromBytes(data);
            string finalMime = "";
            if (!string.IsNullOrEmpty(detectedMime))
            {
                finalMime = detectedMime;
            }
            else if (contentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
            {
                finalMime = contentType;
            }

            if (string.IsNullOrEmpty(finalMime))
            {
                SendJson(response, 415, "{\"ok\":false,\"error\":\"URL không trả về dữ liệu hình ảnh hợp lệ.\"}");
                return;
            }

            response.StatusCode = 200;
            response.ContentType = finalMime;
            response.Headers.Add("Cache-Control", "no-store");
            response.Headers.Add("X-Final-Url", finalUrl);
            response.ContentLength64 = data.Length;
            response.OutputStream.Write(data, 0, data.Length);
        }

        private static void SendJson(HttpListenerResponse response, int statusCode, string json)
        {
            byte[] data = Encoding.UTF8.GetBytes(json);
            response.StatusCode = statusCode;
            response.ContentType = "application/json; charset=utf-8";
            response.Headers.Add("Cache-Control", "no-store");
            response.ContentLength64 = data.Length;
            response.OutputStream.Write(data, 0, data.Length);
        }

        private static string JsonEscape(string text)
        {
            if (string.IsNullOrEmpty(text)) return "";
            StringBuilder sb = new StringBuilder(text.Length + 8);
            foreach (char c in text)
            {
                if (c == '\\') sb.Append("\\\\");
                else if (c == '"') sb.Append("\\\"");
                else if (c == '\n') sb.Append("\\n");
                else if (c == '\r') sb.Append("\\r");
                else if (c == '\t') sb.Append("\\t");
                else if (c < 32) sb.AppendFormat("\\u{0:x4}", (int)c);
                else sb.Append(c);
            }
            return sb.ToString();
        }

        private static string ExtractJsonStringField(string json, string fieldName)
        {
            if (string.IsNullOrEmpty(json) || string.IsNullOrEmpty(fieldName)) return "";
            string keyToken = "\"" + fieldName + "\"";
            int keyIdx = json.IndexOf(keyToken, StringComparison.Ordinal);
            if (keyIdx < 0) return "";
            int colonIdx = json.IndexOf(':', keyIdx + keyToken.Length);
            if (colonIdx < 0) return "";
            int startQuote = json.IndexOf('"', colonIdx + 1);
            if (startQuote < 0) return "";

            StringBuilder sb = new StringBuilder();
            for (int i = startQuote + 1; i < json.Length; i++)
            {
                char c = json[i];
                if (c == '"') return sb.ToString();
                if (c == '\\' && i + 1 < json.Length)
                {
                    char next = json[++i];
                    if (next == '\\') sb.Append('\\');
                    else if (next == '"') sb.Append('"');
                    else if (next == '/') sb.Append('/');
                    else if (next == 'n') sb.Append('\n');
                    else if (next == 'r') sb.Append('\r');
                    else if (next == 't') sb.Append('\t');
                    else if (next == 'u' && i + 4 < json.Length)
                    {
                        string hex = json.Substring(i + 1, 4);
                        int code;
                        if (int.TryParse(hex, System.Globalization.NumberStyles.HexNumber, null, out code))
                        {
                            sb.Append((char)code);
                            i += 4;
                        }
                    }
                    else sb.Append(next);
                }
                else
                {
                    sb.Append(c);
                }
            }
            return sb.ToString();
        }

        private static void StopServer()
        {
            _running = false;
            try
            {
                if (_listener != null)
                {
                    _listener.Stop();
                    _listener.Close();
                }
            }
            catch { }

            if (_trayIcon != null)
            {
                _trayIcon.Visible = false;
                _trayIcon.Dispose();
            }
        }

        private static void SetupTrayIcon()
        {
            ContextMenuStrip menu = new ContextMenuStrip();

            ToolStripMenuItem openItem = new ToolStripMenuItem("Mở trang Xem (" + _appUrl + ")");
            openItem.Font = new Font(openItem.Font, FontStyle.Bold);
            openItem.Click += delegate { OpenBrowser(_appUrl); };

            ToolStripMenuItem adminItem = new ToolStripMenuItem("Mở Admin Local (" + _appUrl + "admin.html)");
            adminItem.Click += delegate { OpenBrowser(_appUrl + "admin.html"); };

            ToolStripMenuItem dataFolderItem = new ToolStripMenuItem("Mở thư mục dữ liệu (data/)");
            dataFolderItem.Click += delegate
            {
                EnsureDataDirectories();
                Process.Start(new ProcessStartInfo("explorer.exe", _dataDir) { UseShellExecute = true });
            };

            ToolStripMenuItem folderItem = new ToolStripMenuItem("Mở thư mục chứa web");
            folderItem.Click += delegate
            {
                Process.Start(new ProcessStartInfo("explorer.exe", _rootDir) { UseShellExecute = true });
            };

            ToolStripMenuItem exitItem = new ToolStripMenuItem("Thoát Kho Nhà Yashiro");
            exitItem.Click += delegate { Application.Exit(); };

            menu.Items.Add(openItem);
            menu.Items.Add(adminItem);
            menu.Items.Add(dataFolderItem);
            menu.Items.Add(folderItem);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(exitItem);

            Icon exeIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            _trayIcon = new NotifyIcon
            {
                Icon = exeIcon ?? SystemIcons.Application,
                Text = "Kho Nhà Yashiro — Đang chạy tại " + _appUrl,
                ContextMenuStrip = menu,
                Visible = true
            };
            _trayIcon.DoubleClick += delegate { OpenBrowser(_appUrl); };
            _trayIcon.ShowBalloonTip(
                2200,
                "Kho Nhà Yashiro đã sẵn sàng",
                "Đang chạy tại " + _appUrl + " (Nhấp đúp biểu tượng ở khay hệ thống để mở lại).",
                ToolTipIcon.Info
            );
        }

        private static void OpenBrowser(string url)
        {
            try
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch
            {
                MessageBox.Show("Không thể mở trình duyệt tự động. Hãy truy cập: " + url, "Kho Nhà Yashiro");
            }
        }
    }
}
