#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Inicia UniShort QR completo (Backend + Frontend) en un solo comando.
    Abre el navegador automáticamente en http://localhost:5500
#>

param()

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$venvPython = Join-Path $repoRoot ".venv\Scripts\python.exe"
$demoDir = Join-Path ([IO.Path]::GetTempPath()) ("unishort-demo-" + [guid]::NewGuid().ToString("N"))

# Verificar venv
if (-not (Test-Path $venvPython)) {
    Write-Error "No existe .venv. Ejecuta primero: py -3.13 -m venv .venv ; .\.venv\Scripts\python.exe -m pip install -r requirements-dev.lock"
    exit 1
}

# Verificar frontend/dist (build previo)
$distDir = Join-Path $repoRoot "frontend\dist"
if (-not (Test-Path (Join-Path $distDir "index.html"))) {
    Write-Host "Compilando frontend..." -ForegroundColor Yellow
    Push-Location (Join-Path $repoRoot "frontend")
    npm run build
    Pop-Location
}

# Crear BD temporal
New-Item -ItemType Directory -Path $demoDir | Out-Null
$env:UNISHORT_DATABASE_URL = "sqlite:///$($demoDir.Replace('\', '/'))/demo.db"
$env:UNISHORT_BASE_URL = "http://localhost:8000"
$env:UNISHORT_CORS_ORIGINS = "http://localhost:5500,http://127.0.0.1:5500"
$env:UNISHORT_ADMIN_API_KEY = "demo-admin-key-123"  # clave fija para demo

Write-Host "=== Iniciando Backend (puerto 8000) ===" -ForegroundColor Green
$backendJob = Start-Job -ScriptBlock {
    param($python, $repoRoot, $envVars)
    foreach ($v in $envVars.GetEnumerator()) { Set-Item -Path "Env:$($v.Key)" -Value $v.Value }
    Set-Location $repoRoot
    & $python -m alembic upgrade head
    & $python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --no-access-log
} -ArgumentList $venvPython, $repoRoot, (Get-Item Env:UNISHORT_*).Name.ForEach({@{Name=$_; Value=(Get-Item "Env:$_").Value}})

# Esperar a que backend responda
Write-Host "Esperando backend..." -NoNewline
for ($i=0; $i -lt 30; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8000/health" -TimeoutSec 2 -ErrorAction Stop
        if ($resp.StatusCode -eq 200) { Write-Host " OK" -ForegroundColor Green; break }
    } catch { Write-Host "." -NoNewline; Start-Sleep 1 }
}

Write-Host "=== Iniciando Frontend (puerto 5500) ===" -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    param($python, $distDir)
    $script = @"
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args): pass
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Accept, X-Admin-API-Key')
        super().end_headers()
    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()
handler = partial(QuietHandler, directory=r'$distDir')
with ThreadingHTTPServer(('127.0.0.1', 5500), handler) as server:
    print('Frontend en http://127.0.0.1:5500', flush=True)
    server.serve_forever()
"@
    & $python -c $script
} -ArgumentList $venvPython, $distDir

Start-Sleep 2

# Abrir navegador
Write-Host "Abriendo http://localhost:5500 ..." -ForegroundColor Cyan
Start-Process "http://localhost:5500"

Write-Host @"
╔══════════════════════════════════════════════════════════════╗
║  UniShort QR LISTO                                          ║
╠══════════════════════════════════════════════════════════════╣
║  Frontend:  http://localhost:5500      (crear enlaces + QR)  ║
║  Backend:   http://localhost:8000/docs   (Swagger API)       ║
║  Health:    http://localhost:8000/health                     ║
║  Admin key: demo-admin-key-123                               ║
╚══════════════════════════════════════════════════════════════╝

Presiona Ctrl+C para detener ambos servidores.
"@ -ForegroundColor Yellow

# Mantener vivo y limpiar al salir
try {
    while ($true) { Start-Sleep 10 }
}
finally {
    Write-Host "`nDeteniendo servidores..." -ForegroundColor Red
    $backendJob | Stop-Job | Remove-Job -Force
    $frontendJob | Stop-Job | Remove-Job -Force
    Remove-Item -Path $demoDir -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item Env:UNISHORT_DATABASE_URL, Env:UNISHORT_BASE_URL, Env:UNISHORT_CORS_ORIGINS, Env:UNISHORT_ADMIN_API_KEY -ErrorAction SilentlyContinue
    Write-Host "Limpieza completada." -ForegroundColor Green
}