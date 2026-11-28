# WPScout by 1sLabs — Single-Command Local Launcher (Windows PowerShell)
Write-Host "Starting WPScout by 1sLabs (Backend API on :8005 + Frontend UI on :5175)..." -ForegroundColor Cyan

$BackendPath = Join-Path $PSScriptRoot "backend"
$FrontendPath = Join-Path $PSScriptRoot "frontend"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$BackendPath'; python -m uvicorn app.main:app --host 127.0.0.1 --port 8005 --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$FrontendPath'; npm run dev"

Write-Host "WPScout Backend running at: http://127.0.0.1:8005" -ForegroundColor Green
Write-Host "WPScout Frontend running at: http://localhost:5175" -ForegroundColor Green

