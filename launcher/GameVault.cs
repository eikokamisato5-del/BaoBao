using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("GameVault")]
[assembly: AssemblyDescription("Kho lưu trữ link game & hình ảnh cá nhân")]
[assembly: AssemblyProduct("GameVault")]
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
                { ".ico", "image/x-icon" }
            };

        private static HttpListener _listener;
        private static NotifyIcon _trayIcon;
        private static string _rootDir;
        private static string _appUrl;
        private static volatile bool _running = true;

        [STAThread]
        private static void Main(string[] args)
        {
            bool isHeadlessCheck = false;
            foreach (string arg in args)
            {
                if (string.Equals(arg, "--no-browser", StringComparison.OrdinalIgnoreCase))
                {
                    isHeadlessCheck = true;
                }
            }

            bool createdNew;
            using (Mutex mutex = new Mutex(true, MutexName, out createdNew))
            {
                if (!createdNew)
                {
                    // Đã có instance đang chạy -> chỉ cần mở lại trình duyệt
                    OpenBrowser(string.Format("http://localhost:{0}/", DefaultPort));
                    return;
                }

                _rootDir = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory);
                if (!File.Exists(Path.Combine(_rootDir, "index.html")))
                {
                    MessageBox.Show(
                        "Không tìm thấy tệp index.html trong thư mục:\n" + _rootDir +
                        "\n\nHãy đặt GameVault.exe cùng thư mục với index.html.",
                        "GameVault",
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
                        "GameVault",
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
                    OpenBrowser(_appUrl);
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

                if (string.Equals(absPath, "/api/pick-exe", StringComparison.OrdinalIgnoreCase))
                {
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
                    string targetUrl = "";
                    if (string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        string body = "";
                        using (StreamReader reader = new StreamReader(ctx.Request.InputStream, ctx.Request.ContentEncoding ?? Encoding.UTF8))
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
                    string targetUrl = "";
                    string refererUrl = "";
                    if (string.Equals(ctx.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase))
                    {
                        string body = "";
                        using (StreamReader reader = new StreamReader(ctx.Request.InputStream, ctx.Request.ContentEncoding ?? Encoding.UTF8))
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

                byte[] bytes = File.ReadAllBytes(fullPath);
                response.StatusCode = 200;
                response.ContentType = mime;
                response.Headers.Add("Cache-Control", "no-cache");
                response.ContentLength64 = bytes.Length;
                response.OutputStream.Write(bytes, 0, bytes.Length);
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

        private const int MaxRemoteImageBytes = 28 * 1024 * 1024;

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
                req.Timeout = 9000;
                req.ReadWriteTimeout = 9000;

                using (HttpWebResponse res = (HttpWebResponse)req.GetResponse())
                {
                    statusCode = (int)res.StatusCode;
                    if (res.ResponseUri != null) finalUrl = res.ResponseUri.AbsoluteUri;
                    contentType = (res.ContentType ?? "").Split(';')[0].Trim().ToLowerInvariant();
                    if (res.ContentLength > MaxRemoteImageBytes)
                    {
                        errMsg = "Ảnh vượt quá giới hạn 28MB.";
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
                                    errMsg = "Ảnh vượt quá giới hạn 28MB.";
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

            ToolStripMenuItem openItem = new ToolStripMenuItem("Mở GameVault (" + _appUrl + ")");
            openItem.Font = new Font(openItem.Font, FontStyle.Bold);
            openItem.Click += delegate { OpenBrowser(_appUrl); };

            ToolStripMenuItem folderItem = new ToolStripMenuItem("Mở thư mục chứa web");
            folderItem.Click += delegate
            {
                Process.Start(new ProcessStartInfo("explorer.exe", _rootDir) { UseShellExecute = true });
            };

            ToolStripMenuItem exitItem = new ToolStripMenuItem("Thoát GameVault");
            exitItem.Click += delegate { Application.Exit(); };

            menu.Items.Add(openItem);
            menu.Items.Add(folderItem);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(exitItem);

            Icon exeIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            _trayIcon = new NotifyIcon
            {
                Icon = exeIcon ?? SystemIcons.Application,
                Text = "GameVault — Đang chạy tại " + _appUrl,
                ContextMenuStrip = menu,
                Visible = true
            };
            _trayIcon.DoubleClick += delegate { OpenBrowser(_appUrl); };
            _trayIcon.ShowBalloonTip(
                2200,
                "GameVault đã sẵn sàng",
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
                MessageBox.Show("Không thể mở trình duyệt tự động. Hãy truy cập: " + url, "GameVault");
            }
        }
    }
}
