# EnderCut - lokaler Webserver fuer Windows (nur localhost), falls kein Python installiert ist.
# Gleiches Verhalten wie serve.py: richtige Dateitypen, Cross-Origin-Isolation (COOP/COEP), Port 8765.
param([int]$Port = 8765, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
if (-not $root.EndsWith([IO.Path]::DirectorySeparatorChar)) { $root += [IO.Path]::DirectorySeparatorChar }
$types = @{
  '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8'
  '.json'='application/json; charset=utf-8'; '.wasm'='application/wasm'; '.txt'='text/plain; charset=utf-8'
  '.onnx'='application/octet-stream'; '.tflite'='application/octet-stream'; '.binarypb'='application/octet-stream'
  '.png'='image/png'; '.svg'='image/svg+xml'
}
$listener = $null; $used = 0
foreach ($p in $Port..($Port + 10)) {
  try { $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$p/"); $l.Start(); $listener = $l; $used = $p; break } catch { }
}
if (-not $listener) { Write-Host "Kein freier Port gefunden ($Port-$($Port + 10))."; Read-Host 'Enter zum Beenden'; exit 1 }
$url = "http://localhost:$used/index.html"
Write-Host "EnderCut laeuft auf $url"
Write-Host 'Dieses Fenster offen lassen, solange du schneidest. Zum Beenden schliessen.'
if ($used -ne $Port) { Write-Host 'Hinweis: anderer Port als sonst - Projekte werden pro Port getrennt gespeichert.' }
if (-not $NoBrowser) { try { Start-Process $url } catch { } }
while ($listener.IsListening) {
  $ctx = $null
  try {
    $ctx = $listener.GetContext()
    $res = $ctx.Response
    $res.Headers.Add('Cross-Origin-Opener-Policy', 'same-origin')
    $res.Headers.Add('Cross-Origin-Embedder-Policy', 'credentialless')
    $res.Headers.Add('Cache-Control', 'no-cache')
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
    $file = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
    if ($file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($file)) {
      $ext = [IO.Path]::GetExtension($file).ToLower()
      $ct = $types[$ext]; if (-not $ct) { $ct = 'application/octet-stream' }
      $res.ContentType = $ct
      $res.ContentLength64 = (New-Object IO.FileInfo $file).Length
      if ($ctx.Request.HttpMethod -ne 'HEAD') {
        $fs = [IO.File]::OpenRead($file)
        try { $fs.CopyTo($res.OutputStream) } finally { $fs.Close() }
      }
    } else { $res.StatusCode = 404 }
    $res.Close()
  } catch {
    if ($ctx) { try { $ctx.Response.Abort() } catch { } }
  }
}
