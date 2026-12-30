$ErrorActionPreference = "Stop"

$launcherDir = $PSScriptRoot
$rootDir = Split-Path -Parent $launcherDir
$icoPath = Join-Path $launcherDir "gamevault.ico"
$csPath  = Join-Path $launcherDir "GameVault.cs"
$exePath = Join-Path $rootDir "KhoNhaYashiro.exe"
$logoPngPath = Join-Path $rootDir "logo-yashiro.png"

Add-Type -AssemblyName System.Drawing

function New-MultiSizeIcoFromPng {
  param(
    [string]$PngPath,
    [string]$OutPath
  )

  $srcImg = [System.Drawing.Image]::FromFile($PngPath)
  try {
    $sizes = @(256, 64, 48, 32, 16)
    $entries = New-Object System.Collections.Generic.List[object]

    foreach ($sz in $sizes) {
      $bmp = New-Object System.Drawing.Bitmap($sz, $sz, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.Clear([System.Drawing.Color]::Transparent)
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

      $pad = [Math]::Max(1, [int][Math]::Round($sz * 0.04))
      $avail = $sz - ($pad * 2)
      $scale = [Math]::Min($avail / [double]$srcImg.Width, $avail / [double]$srcImg.Height)
      $drawW = [int][Math]::Round($srcImg.Width * $scale)
      $drawH = [int][Math]::Round($srcImg.Height * $scale)
      $drawX = [int][Math]::Floor(($sz - $drawW) / 2.0)
      $drawY = [int][Math]::Floor(($sz - $drawH) / 2.0)

      $g.DrawImage($srcImg, $drawX, $drawY, $drawW, $drawH)
      $g.Dispose()

      $ms = New-Object System.IO.MemoryStream
      $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
      $bytes = $ms.ToArray()
      $ms.Dispose()
      $bmp.Dispose()

      $entries.Add([PSCustomObject]@{ Size = $sz; Bytes = $bytes })
    }

    $fs = [System.IO.File]::Create($OutPath)
    $bw = New-Object System.IO.BinaryWriter($fs)
    try {
      # ICONDIR: reserved(0), type(1=icon), count
      $bw.Write([uint16]0)
      $bw.Write([uint16]1)
      $bw.Write([uint16]$entries.Count)

      $offset = 6 + (16 * $entries.Count)
      foreach ($e in $entries) {
        $dimByte = if ($e.Size -ge 256) { [byte]0 } else { [byte]$e.Size }
        $bw.Write($dimByte)
        $bw.Write($dimByte)
        $bw.Write([byte]0)
        $bw.Write([byte]0)
        $bw.Write([uint16]1)
        $bw.Write([uint16]32)
        $bw.Write([uint32]$e.Bytes.Length)
        $bw.Write([uint32]$offset)
        $offset += $e.Bytes.Length
      }

      foreach ($e in $entries) {
        $bw.Write($e.Bytes)
      }
      $bw.Flush()
    } finally {
      $bw.Dispose()
      $fs.Dispose()
    }
  } finally {
    $srcImg.Dispose()
  }
}

function New-GameVaultIcon {
  param([string]$OutPath)

  $size = 256
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

  # Rounded background square with indigo -> cyan gradient
  $rect = New-Object System.Drawing.Rectangle(8, 8, 240, 240)
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $r = 56
  $path.AddArc($rect.X, $rect.Y, $r, $r, 180, 90)
  $path.AddArc($rect.Right - $r, $rect.Y, $r, $r, 270, 90)
  $path.AddArc($rect.Right - $r, $rect.Bottom - $r, $r, $r, 0, 90)
  $path.AddArc($rect.X, $rect.Bottom - $r, $r, $r, 90, 90)
  $path.CloseFigure()

  $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point(0, 0)),
    (New-Object System.Drawing.Point(256, 256)),
    [System.Drawing.Color]::FromArgb(255, 99, 102, 241),
    [System.Drawing.Color]::FromArgb(255, 34, 211, 238)
  )
  $g.FillPath($grad, $path)

  # Inner dark badge
  $innerRect = New-Object System.Drawing.Rectangle(24, 24, 208, 208)
  $innerPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $ir = 44
  $innerPath.AddArc($innerRect.X, $innerRect.Y, $ir, $ir, 180, 90)
  $innerPath.AddArc($innerRect.Right - $ir, $innerRect.Y, $ir, $ir, 270, 90)
  $innerPath.AddArc($innerRect.Right - $ir, $innerRect.Bottom - $ir, $ir, $ir, 0, 90)
  $innerPath.AddArc($innerRect.X, $innerRect.Bottom - $ir, $ir, $ir, 90, 90)
  $innerPath.CloseFigure()
  $darkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(235, 15, 23, 42))
  $g.FillPath($darkBrush, $innerPath)

  # Gamepad silhouette
  $padBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point(56, 76)),
    (New-Object System.Drawing.Point(200, 180)),
    [System.Drawing.Color]::FromArgb(255, 129, 140, 248),
    [System.Drawing.Color]::FromArgb(255, 34, 211, 238)
  )
  # Simple gamepad body using rounded pill + grips
  $g.FillEllipse($padBrush, 52, 92, 62, 76)
  $g.FillEllipse($padBrush, 142, 92, 62, 76)
  $g.FillRectangle($padBrush, 80, 92, 96, 54)

  # D-pad (dark cutout)
  $cutBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
  $g.FillRectangle($cutBrush, 72, 115, 28, 10)
  $g.FillRectangle($cutBrush, 81, 106, 10, 28)

  # Buttons (dark cutout)
  $g.FillEllipse($cutBrush, 162, 106, 12, 12)
  $g.FillEllipse($cutBrush, 176, 118, 12, 12)

  $g.Dispose()

  # Write Vista+ PNG-compressed ICO
  $msPng = New-Object System.IO.MemoryStream
  $bmp.Save($msPng, [System.Drawing.Imaging.ImageFormat]::Png)
  $pngBytes = $msPng.ToArray()
  $bmp.Dispose()
  $msPng.Dispose()

  $fs = [System.IO.File]::Create($OutPath)
  $bw = New-Object System.IO.BinaryWriter($fs)
  # ICONDIR: reserved(0), type(1=icon), count(1)
  $bw.Write([uint16]0)
  $bw.Write([uint16]1)
  $bw.Write([uint16]1)
  # ICONDIRENTRY: width(0=256), height(0=256), colorCount(0), reserved(0), planes(1), bitCount(32), bytesInRes, imageOffset(22)
  $bw.Write([byte]0)
  $bw.Write([byte]0)
  $bw.Write([byte]0)
  $bw.Write([byte]0)
  $bw.Write([uint16]1)
  $bw.Write([uint16]32)
  $bw.Write([uint32]$pngBytes.Length)
  $bw.Write([uint32]22)
  $bw.Write($pngBytes)
  $bw.Flush()
  $bw.Dispose()
  $fs.Dispose()
}

Write-Host "Generating icon..."
if (Test-Path $logoPngPath) {
  Write-Host "Using web logo: $logoPngPath"
  New-MultiSizeIcoFromPng -PngPath $logoPngPath -OutPath $icoPath
} else {
  New-GameVaultIcon -OutPath $icoPath
}

$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) {
  throw "Khong tim thay csc.exe tai $csc"
}

Write-Host "Compiling KhoNhaYashiro.exe..."
& $csc /nologo /target:winexe /optimize+ /utf8output `
  "/win32icon:$icoPath" `
  "/out:$exePath" `
  /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll `
  "$csPath"

if ($LASTEXITCODE -ne 0) {
  throw "Compile that bai voi ma loi $LASTEXITCODE"
}

Write-Host "Thanh cong: $exePath" -ForegroundColor Green
