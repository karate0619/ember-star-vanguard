# Ember Star Vanguard - local web server (Windows PowerShell, no install needed)
# Serves this folder at http://localhost:8060 and opens the browser.
# Close this window to stop the server.
$ErrorActionPreference = "Stop"
$root = (Split-Path -Parent $MyInvocation.MyCommand.Path)
$port = 8060
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
try { $listener.Start() } catch {
    Write-Host "Port $port is busy. Maybe the game server is already running."
    Start-Process "http://localhost:$port/index.html"
    Read-Host "Press Enter to exit"
    exit
}
$mime = @{
    ".html" = "text/html; charset=utf-8"; ".js" = "application/javascript"; ".wasm" = "application/wasm";
    ".pck" = "application/octet-stream"; ".png" = "image/png"; ".ico" = "image/x-icon"; ".json" = "application/json"
}
Write-Host "Ember Star Vanguard web server: http://localhost:$port/"
Write-Host "Keep this window open while playing. Close it to stop."
Start-Process "http://localhost:$port/index.html"
$rootFull = [System.IO.Path]::GetFullPath($root)
while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $res = $ctx.Response
    try {
        $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
        if ($rel -eq "") { $rel = "index.html" }
        $file = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
        if ($file.StartsWith($rootFull) -and (Test-Path -LiteralPath $file -PathType Leaf)) {
            $ext = [System.IO.Path]::GetExtension($file).ToLower()
            $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
            $res.AddHeader("Cache-Control", "no-cache")
            $bytes = [System.IO.File]::ReadAllBytes($file)
            $res.ContentLength64 = $bytes.Length
            $res.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $res.StatusCode = 404
        }
    } catch {
        Write-Host $_
    } finally {
        $res.OutputStream.Close()
    }
}
