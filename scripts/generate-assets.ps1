# Genera los iconos PNG y la imagen Open Graph de Repo Size.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/generate-assets.ps1
Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'
$public = (Resolve-Path (Join-Path $PSScriptRoot '..\public')).Path

function New-RoundedPath {
  param(
    [float]$X,
    [float]$Y,
    [float]$Width,
    [float]$Height,
    [float]$Radius
  )

  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $diameter = $Radius * 2

  $path.AddArc($X, $Y, $diameter, $diameter, 180, 90)
  $path.AddArc($X + $Width - $diameter, $Y, $diameter, $diameter, 270, 90)
  $path.AddArc($X + $Width - $diameter, $Y + $Height - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($X, $Y + $Height - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()

  return $path
}

function New-AppIcon {
  param(
    [int]$Size,
    [string]$OutPath,
    [switch]$Bleed
  )

  $bitmap = New-Object System.Drawing.Bitmap $Size, $Size
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.Clear([System.Drawing.Color]::Transparent)

  $padding = [float]($Size * 0.045)
  $side = [float]($Size - ($padding * 2))
  $rect = New-Object System.Drawing.Rectangle 0, 0, $Size, $Size
  $path = New-RoundedPath -X $padding -Y $padding -Width $side -Height $side -Radius ([float]($Size * 0.22))
  $indigo = [System.Drawing.Color]::FromArgb(99, 102, 241)
  $sky = [System.Drawing.Color]::FromArgb(14, 165, 233)
  $gradient = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList $rect, $indigo, $sky, ([single]45)

  if ($Bleed) {
    $graphics.FillRectangle($gradient, $rect)
  } else {
    $graphics.FillPath($gradient, $path)
  }

  $white = [System.Drawing.Color]::White
  $lineWidth = [float]($Size * 0.062)
  $pen = New-Object System.Drawing.Pen -ArgumentList $white, $lineWidth
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  $left = [float]($Size * 0.30)
  $right = [float]($Size * 0.70)
  $graphics.DrawLine($pen, $left, [float]($Size * 0.34), $right, [float]($Size * 0.34))
  $graphics.DrawLine($pen, $left, [float]($Size * 0.50), $right, [float]($Size * 0.50))
  $graphics.DrawLine($pen, $left, [float]($Size * 0.66), [float]($Size * 0.58), [float]($Size * 0.66))

  $circlePen = New-Object System.Drawing.Pen -ArgumentList $white, ([float]($Size * 0.060))
  $circlePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $circlePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $cx = [float]($Size * 0.70)
  $cy = [float]($Size * 0.70)
  $radius = [float]($Size * 0.095)
  $graphics.DrawEllipse($circlePen, ($cx - $radius), ($cy - $radius), ($radius * 2), ($radius * 2))
  $graphics.DrawLine($circlePen, ($cx + $radius * 0.70), ($cy + $radius * 0.70), ($cx + $radius * 1.55), ($cy + $radius * 1.55))

  $bitmap.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)

  $graphics.Dispose()
  $gradient.Dispose()
  $path.Dispose()
  $pen.Dispose()
  $circlePen.Dispose()
  $bitmap.Dispose()
}

function New-OpenGraphImage {
  param(
    [string]$OutPath,
    [string]$Locale = 'en'
  )

  if ($Locale -eq 'es') {
    # Acentos por codigo para no depender de la codificacion del archivo .ps1.
    $nTilde = [char]0x00F1
    $oAcute = [char]0x00F3
    $uAcute = [char]0x00FA
    $badge = 'REPO SIZE  /  HERRAMIENTA GITHUB'
    $titleLines = @("Tama${nTilde}o de repositorios", 'de GitHub')
    $subtitleLines = @(
      "Consulta cualquier repositorio p${uAcute}blico en KB, MB y GB.",
      "Tama${nTilde}o, estrellas, forks, lenguaje y ${uAcute}ltimo push."
    )
    $author = 'Creado por Diego Ivan Perea Montealegre'
  } else {
    $badge = 'REPO SIZE  /  GITHUB TOOL'
    $titleLines = @('GitHub Repository Size', 'Checker')
    $subtitleLines = @(
      'Check any public repository in KB, MB and GB - instantly.',
      'Size, stars, forks, language and last push.'
    )
    $author = 'Created by Diego Ivan Perea Montealegre'
  }

  $width = 1200
  $height = 630
  $bitmap = New-Object System.Drawing.Bitmap $width, $height
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  $rect = New-Object System.Drawing.Rectangle 0, 0, $width, $height
  $navy = [System.Drawing.Color]::FromArgb(15, 23, 42)
  $indigoDark = [System.Drawing.Color]::FromArgb(49, 46, 129)
  $background = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList $rect, $navy, $indigoDark, ([single]20)
  $graphics.FillRectangle($background, $rect)

  $glow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(42, 99, 102, 241))
  $graphics.FillEllipse($glow, -200, -260, 760, 760)
  $glow2 = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(36, 14, 165, 233))
  $graphics.FillEllipse($glow2, 840, 400, 620, 620)

  # Etiqueta superior
  $badgeFont = New-Object System.Drawing.Font -ArgumentList 'Segoe UI Semibold', 22, ([System.Drawing.FontStyle]::Bold)
  $badgeBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(165, 180, 252))
  $graphics.DrawString($badge, $badgeFont, $badgeBrush, [float]80, [float]86)

  # Titulo
  $titleFont = New-Object System.Drawing.Font -ArgumentList 'Segoe UI', 62, ([System.Drawing.FontStyle]::Bold)
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
  $graphics.DrawString($titleLines[0], $titleFont, $white, [float]80, [float]142)
  $graphics.DrawString($titleLines[1], $titleFont, $white, [float]80, [float]216)

  # Subtitulo
  $subFont = New-Object System.Drawing.Font -ArgumentList 'Segoe UI', 27, ([System.Drawing.FontStyle]::Regular)
  $subBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(203, 213, 225))
  $graphics.DrawString($subtitleLines[0], $subFont, $subBrush, [float]80, [float]318)
  $graphics.DrawString($subtitleLines[1], $subFont, $subBrush, [float]80, [float]364)

  # URL y autor
  $urlFont = New-Object System.Drawing.Font -ArgumentList 'Segoe UI Semibold', 24, ([System.Drawing.FontStyle]::Bold)
  $urlBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(129, 140, 248))
  $graphics.DrawString('github-repository-size.vercel.app', $urlFont, $urlBrush, [float]80, [float]492)

  $authorFont = New-Object System.Drawing.Font -ArgumentList 'Segoe UI', 19, ([System.Drawing.FontStyle]::Regular)
  $authorBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(148, 163, 184))
  $graphics.DrawString($author, $authorFont, $authorBrush, [float]80, [float]542)

  # Lupa decorativa (abajo a la derecha para no tapar el titulo)
  $pen = New-Object System.Drawing.Pen -ArgumentList ([System.Drawing.Color]::FromArgb(99, 102, 241)), ([float]11)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $graphics.DrawEllipse($pen, 1016, 414, 108, 108)
  $graphics.DrawLine($pen, 1104, 502, 1138, 536)

  $bitmap.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)

  $graphics.Dispose()
  $background.Dispose()
  $glow.Dispose()
  $glow2.Dispose()
  $badgeFont.Dispose()
  $badgeBrush.Dispose()
  $titleFont.Dispose()
  $white.Dispose()
  $subFont.Dispose()
  $subBrush.Dispose()
  $urlFont.Dispose()
  $urlBrush.Dispose()
  $authorFont.Dispose()
  $authorBrush.Dispose()
  $pen.Dispose()
  $bitmap.Dispose()
}

New-AppIcon -Size 16 -OutPath (Join-Path $public 'favicon-16.png')
New-AppIcon -Size 32 -OutPath (Join-Path $public 'favicon-32.png')
New-AppIcon -Size 180 -OutPath (Join-Path $public 'apple-touch-icon.png')
New-AppIcon -Size 192 -OutPath (Join-Path $public 'icon-192.png')
New-AppIcon -Size 512 -OutPath (Join-Path $public 'icon-512.png')
New-AppIcon -Size 512 -OutPath (Join-Path $public 'icon-maskable-512.png') -Bleed

# favicon.ico con PNG 32x32 embebido (compatible con navegadores antiguos).
$pngBytes = [System.IO.File]::ReadAllBytes((Join-Path $public 'favicon-32.png'))
$icoStream = New-Object System.IO.MemoryStream
$icoWriter = New-Object System.IO.BinaryWriter($icoStream)
$icoWriter.Write([UInt16]0)
$icoWriter.Write([UInt16]1)
$icoWriter.Write([UInt16]1)
$icoWriter.Write([Byte]32)
$icoWriter.Write([Byte]32)
$icoWriter.Write([Byte]0)
$icoWriter.Write([Byte]0)
$icoWriter.Write([UInt16]1)
$icoWriter.Write([UInt16]32)
$icoWriter.Write([UInt32]$pngBytes.Length)
$icoWriter.Write([UInt32]22)
$icoWriter.Write($pngBytes)
$icoWriter.Flush()
[System.IO.File]::WriteAllBytes((Join-Path $public 'favicon.ico'), $icoStream.ToArray())
$icoWriter.Dispose()
$icoStream.Dispose()

New-OpenGraphImage -OutPath (Join-Path $public 'og-image.png')
New-OpenGraphImage -OutPath (Join-Path $public 'og-image-es.png') -Locale 'es'

Write-Host 'Assets generated in public/'
