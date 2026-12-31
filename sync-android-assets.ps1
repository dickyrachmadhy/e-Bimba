# Sinkronisasi file web e-BimBa ke dalam assets Android APK
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dest = Join-Path $root "android\app\src\main\assets\www"

if (Test-Path $dest) {
    Remove-Item -Recurse -Force $dest
}
New-Item -ItemType Directory -Force -Path $dest | Out-Null

foreach ($item in @("index.html", "manifest.json", "sw.js", "css", "js", "assets")) {
    $src = Join-Path $root $item
    if (Test-Path $src) {
        Copy-Item -Recurse -Force $src -Destination (Join-Path $dest $item)
    }
}

Write-Host "Berhasil menyalin aset e-BimBa ke $dest" -ForegroundColor Green
