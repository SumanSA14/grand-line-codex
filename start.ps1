# Grand Line Codex — launch backend + frontend together (Windows).
# Usage:  right-click > Run with PowerShell, or:  powershell -ExecutionPolicy Bypass -File start.ps1
$root = $PSScriptRoot

Write-Host "⚓ Starting Grand Line Codex..." -ForegroundColor Cyan

# Backend (FastAPI on :8000)
Start-Process powershell -ArgumentList @(
  "-NoExit", "-Command",
  "cd '$root\backend'; if (-not (Test-Path venv)) { python -m venv venv; .\venv\Scripts\python.exe -m pip install -r requirements.txt; .\venv\Scripts\python.exe -m app.seed }; .\venv\Scripts\python.exe -m uvicorn app.main:app --port 8000"
)

# Frontend (Vite on :5175)
Start-Process powershell -ArgumentList @(
  "-NoExit", "-Command",
  "cd '$root\frontend'; if (-not (Test-Path node_modules)) { npm install }; npm run dev"
)

Write-Host "Backend → http://127.0.0.1:8000/docs" -ForegroundColor Green
Write-Host "Frontend → http://localhost:5175" -ForegroundColor Green
