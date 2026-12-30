param(
  [int]$Port = 8080,
  [string]$Root = $PSScriptRoot
)

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Kho Nha Yashiro dang chay tai $prefix (Nhan Ctrl+C de dung)" -ForegroundColor Cyan

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".webp" = "image/webp"
}

function Send-JsonResponse {
  param($Response, [int]$StatusCode, $Payload)
  $json = $Payload | ConvertTo-Json -Compress
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers.Add("Cache-Control", "no-store")
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $absPath = $context.Request.Url.AbsolutePath
    $response = $context.Response

    if ($absPath -eq "/api/ping") {
      Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $true; mode = "powershell" }
      $response.OutputStream.Close()
      continue
    }

    if ($absPath -eq "/api/inspect-url") {
      try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        $reader = New-Object System.IO.StreamReader($context.Request.InputStream, [System.Text.Encoding]::UTF8)
        $body = $reader.ReadToEnd()
        $reader.Dispose()
        $data = $body | ConvertFrom-Json
        $targetUrl = ([string]$data.url).Trim()
        if ($targetUrl -and $targetUrl -notmatch '^https?://') { $targetUrl = "https://$targetUrl" }
        $uriObj = $null
        if (-not [Uri]::TryCreate($targetUrl, [UriKind]::Absolute, [ref]$uriObj) -or ($uriObj.Scheme -notin @("http", "https"))) {
          Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $false; error = "URL không hợp lệ." }
          $response.OutputStream.Close()
          continue
        }
        $fetchUrl = $uriObj.AbsoluteUri
        if ($fetchUrl -match 'drive\.google\.com/(?:file/d/|open\?id=|uc\?.*?id=)([A-Za-z0-9_-]+)') {
          $fetchUrl = "https://drive.google.com/file/d/$($Matches[1])/view"
        } elseif ($fetchUrl -match 'drive\.google\.com/drive/(?:u/\d+/)?folders/([A-Za-z0-9_-]+)') {
          $fetchUrl = "https://drive.google.com/drive/folders/$($Matches[1])"
        }
        $remoteName = ""
        $source = ""
        $statusCode = 0
        $finalUrl = $fetchUrl
        $req = [System.Net.HttpWebRequest]::Create($fetchUrl)
        $req.Method = "GET"
        $req.UserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        $req.AllowAutoRedirect = $true
        $req.Timeout = 8000
        $res = $req.GetResponse()
        $statusCode = [int]$res.StatusCode
        if ($res.ResponseUri) { $finalUrl = $res.ResponseUri.AbsoluteUri }
        $cd = [string]$res.Headers["Content-Disposition"]
        if ($cd -match 'filename="?([^";\r\n]+)"?') { $remoteName = $Matches[1].Trim(); $source = "header" }
        if (-not $remoteName) {
          $sr = New-Object System.IO.StreamReader($res.GetResponseStream(), [System.Text.Encoding]::UTF8)
          $buf = New-Object char[] 131072
          $readLen = $sr.Read($buf, 0, $buf.Length)
          $html = -join $buf[0..([Math]::Max(0, $readLen - 1))]
          $sr.Dispose()
          if ($html -match '<meta[^>]+(?:property|name)=["''](?:og:title|twitter:title)["''][^>]+content=["'']([^"'']+)["'']') {
            $remoteName = [System.Net.WebUtility]::HtmlDecode($Matches[1]).Trim()
            $source = "meta"
          } elseif ($html -match '(?is)<title[^>]*>(.*?)</title>') {
            $remoteName = [System.Net.WebUtility]::HtmlDecode($Matches[1]).Trim()
            $source = "title"
          }
          $remoteName = ($remoteName -replace '\s*-\s*Google Drive\s*$', '' -replace '\s*-\s*Fshare\s*$', '').Trim()
        }
        $res.Close()
        if (-not $remoteName) {
          Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = ($statusCode -ge 200 -and $statusCode -lt 400); statusCode = $statusCode; finalUrl = $finalUrl; remoteName = ""; unreadable = $true }
        } else {
          Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $true; statusCode = $statusCode; finalUrl = $finalUrl; remoteName = $remoteName; source = $source }
        }
      } catch {
        Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $false; statusCode = 0; finalUrl = ""; remoteName = ""; unreadable = $true; error = $_.Exception.Message }
      }
      $response.OutputStream.Close()
      continue
    }

    if ($absPath -eq "/api/pick-exe") {
      $picked = ""
      $ps = [PowerShell]::Create()
      $rs = [System.Management.Automation.Runspaces.RunspaceFactory]::CreateRunspace()
      $rs.ApartmentState = [System.Threading.ApartmentState]::STA
      $rs.Open()
      $ps.Runspace = $rs
      [void]$ps.AddScript({
        Add-Type -AssemblyName System.Windows.Forms
        Add-Type -AssemblyName System.Drawing
        $owner = New-Object System.Windows.Forms.Form
        $owner.ShowInTaskbar = $false
        $owner.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedToolWindow
        $owner.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
        $owner.Location = New-Object System.Drawing.Point(-32000, -32000)
        $owner.Size = New-Object System.Drawing.Size(1, 1)
        $owner.TopMost = $true
        $owner.Show()
        $owner.Activate()
        $dlg = New-Object System.Windows.Forms.OpenFileDialog
        $dlg.Title = "Chon file .exe cua game"
        $dlg.Filter = "Game Executable (*.exe)|*.exe"
        $dlg.CheckFileExists = $true
        $result = ""
        if ($dlg.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) {
          $result = $dlg.FileName
        }
        $dlg.Dispose()
        $owner.Dispose()
        return $result
      })
      try {
        $res = $ps.Invoke()
        if ($res -and $res.Count -gt 0) { $picked = [string]$res[0] }
      } catch {}
      $ps.Dispose()
      $rs.Close()
      $rs.Dispose()
      if ([string]::IsNullOrWhiteSpace($picked)) {
        Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $false; cancelled = $true }
      } else {
        Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $true; path = $picked }
      }
      $response.OutputStream.Close()
      continue
    }

    if ($absPath -eq "/api/launch-exe") {
      if ($context.Request.HttpMethod -ne "POST") {
        Send-JsonResponse -Response $response -StatusCode 405 -Payload @{ ok = $false; error = "Method Not Allowed" }
        $response.OutputStream.Close()
        continue
      }
      try {
        $reader = New-Object System.IO.StreamReader($context.Request.InputStream, [System.Text.Encoding]::UTF8)
        $body = $reader.ReadToEnd()
        $reader.Dispose()
        $data = $body | ConvertFrom-Json
        $exePath = ([string]$data.path).Trim().Trim('"', "'")
        if ([string]::IsNullOrWhiteSpace($exePath)) {
          Send-JsonResponse -Response $response -StatusCode 400 -Payload @{ ok = $false; error = "Chưa nhập đường dẫn file .exe." }
        } elseif (-not ([System.IO.Path]::IsPathRooted($exePath)) -or -not $exePath.EndsWith(".exe", [System.StringComparison]::OrdinalIgnoreCase)) {
          Send-JsonResponse -Response $response -StatusCode 400 -Payload @{ ok = $false; error = "Đường dẫn phải trỏ trực tiếp tới tệp .exe hợp lệ." }
        } elseif (-not (Test-Path -LiteralPath $exePath -PathType Leaf)) {
          Send-JsonResponse -Response $response -StatusCode 404 -Payload @{ ok = $false; error = "Không tìm thấy file .exe tại đường dẫn đã lưu." }
        } else {
          $workDir = [System.IO.Path]::GetDirectoryName($exePath)
          Start-Process -FilePath $exePath -WorkingDirectory $workDir
          Send-JsonResponse -Response $response -StatusCode 200 -Payload @{ ok = $true; launched = $exePath }
        }
      } catch {
        Send-JsonResponse -Response $response -StatusCode 500 -Payload @{ ok = $false; error = $_.Exception.Message }
      }
      $response.OutputStream.Close()
      continue
    }

    $reqPath = $absPath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($reqPath)) { $reqPath = "index.html" }

    $safeRel = $reqPath -replace '/', '\'
    $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $safeRel))
    $rootFull = [System.IO.Path]::GetFullPath($Root)

    if ($fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $fullPath -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $response.Headers.Add("Cache-Control", "no-store, no-cache, must-revalidate")
      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $response.ContentLength64 = $bytes.Length
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $response.StatusCode = 404
      $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $response.OutputStream.Write($msg, 0, $msg.Length)
    }
    $response.OutputStream.Close()
  }
} finally {
  $listener.Stop()
}
