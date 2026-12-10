#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Inicia UniShort QR para APE 007 - Backend API + Frontend Dev (Vite)
    Backend: http://localhost:8000 (FastAPI + Uvicorn)
    Frontend: http://localhost:5173 (Vite Dev Server con HMR)
    
    El frontend se conecta al backend via VITE_API_BASE_URL=http://localhost:8000
#>

param()

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$venvPython = Join-Path $repoRoot ".venv\Scripts\python.exe"
$frontendDir = Join-Path $repoRoot "frontend"

# Verificar venv
if (-not (Test-Path $venvPython)) {
    Write-Error "No existe .venv. Ejecuta primero:"
    Write-Error "  py -3.13 -m venv .venv"
    Write-Error "  .\.venv\Scripts\python.exe -m pip install -r requirements-dev.lock"
    exit 1
}

# Verificar node_modules en frontend
if (-not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    Write-Host "Instalando dependencias frontend..." -ForegroundColor Yellow
    Push-Location $frontendDir
    npm install
    Pop-Location
}

# Configurar variables de entorno para el backend
$demoDir = Join-Path ([IO.Path]::GetTempPath()) ("unishort-ape7-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $demoDir | Out-Null

# SQLite en Windows: usar el archivo unishort.db original del repo para evitar problemas de paths con espacios
$dbPath = (Join-Path $repoRoot "unishort.db").Replace('\', '/')
$env:UNISHORT_DATABASE_URL = "sqlite:///$dbPath"
$env:UNISHORT_BASE_URL = "http://localhost:8000"
$env:UNISHORT_CORS_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"
$env:UNISHORT_ADMIN_API_KEY = "ape7-admin-key-123"

# Configurar variable para el frontend (Vite la lee como import.meta.env.VITE_API_BASE_URL)
$env:VITE_API_BASE_URL = "http://localhost:8000"

Write-Host "=== APE 007 - UniShort QR ===" -ForegroundColor Green
Write-Host "Backend DB:  $env:UNISHORT_DATABASE_URL" -ForegroundColor Gray
Write-Host "Backend URL: $env:UNISHORT_BASE_URL" -ForegroundColor Gray
Write-Host "Frontend:    http://localhost:5173 (Vite Dev)" -ForegroundColor Gray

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

Write-Host "=== Iniciando Frontend Dev Server (puerto 5173) ===" -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    param($frontendDir)
    Set-Location $frontendDir
    # Vite usa process.env.VITE_API_BASE_URL que configuramos arriba
    # Usar npx vite directamente para evitar problemas con npm run dev y argumentos
    npx vite --host 127.0.0.1 --port 5173
} -ArgumentList $frontendDir

Start-Sleep 3

# Abrir navegador
Write-Host "Abriendo http://localhost:5173 ..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host @"
╔════════════════════════════════════════════════════════════════════╗
║  APE 007 - UniShort QR LISTO                                   ║
╠════════════════════════════════════════════════════════════════════╣
║  Frontend Dev: http://localhost:5173   (Vite + HMR + React)      ║
║  Backend API:  http://localhost:8000   (FastAPI + Swagger)       ║
║  Swagger UI:   http://localhost:8000/docs                        ║
║  Health Check: http://localhost:8000/health                      ║
║  Admin API Key: ape7-admin-key-123                               ║
╚════════════════════════════════════════════════════════════════════╝

✨ Flujo F01: Crear enlace corto + QR
   1. Ingresa URL (ej. https://unl.edu.ec/algo/largo)
   2. Opcional: Fecha expiración
   3. Click 'Crear enlace corto y QR'
   4. Ver resultado: URL corta, botón copiar, código QR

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
    # No borramos el unishort.db original del repo
    Remove-Item -Path $demoDir -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item Env:UNISHORT_DATABASE_URL, Env:UNISHORT_BASE_URL, Env:UNISHORT_CORS_ORIGINS, Env:UNISHORT_ADMIN_API_KEY, Env:VITE_API_BASE_URL -ErrorAction SilentlyContinue
    Write-Host "Limpieza completada." -ForegroundColor Green
}