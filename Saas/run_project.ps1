# =========================================
# Trading SaaS - Project Startup Script
# Windows / PowerShell
# =========================================

Write-Host "========================================="
Write-Host "Trading SaaS - project start"
Write-Host "========================================="

# Docker
Write-Host "`nChecking Docker..."
docker --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker not found"
    exit 1
}

# Docker Compose
Write-Host "`nChecking Docker Compose..."
docker compose version
if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker Compose not found"
    exit 1
}

# Docker up
Write-Host "`nStarting Docker containers..."
docker compose up --build -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker compose failed"
    exit 1
}

# Containers status
Write-Host "`nContainers status:"
docker compose ps

# Backend check
Write-Host "`nChecking backend (http://localhost:8000)..."
$backendOk = $false
for ($i=1; $i -le 10; $i++) {
    try {
        $r = Invoke-WebRequest http://localhost:8000 -TimeoutSec 5
        if ($r.StatusCode -eq 200) {
            $backendOk = $true
            break
        }
    } catch {
        Write-Host "Attempt $i/10 - backend not ready"
        Start-Sleep 3
    }
}
if ($backendOk) {
    Write-Host "Backend is available"
} else {
    Write-Host "Backend is NOT responding"
}

# Postgres
Write-Host "`nChecking Postgres (5432)..."
$pg = Test-NetConnection localhost -Port 5432 -InformationLevel Quiet
if ($pg) {
    Write-Host "Postgres is available"
} else {
    Write-Host "Postgres is NOT available"
}

# Redis
Write-Host "`nChecking Redis (6379)..."
$redis = Test-NetConnection localhost -Port 6379 -InformationLevel Quiet
if ($redis) {
    Write-Host "Redis is available"
} else {
    Write-Host "Redis is NOT available"
}

# Python venv
Write-Host "`nChecking virtualenv..."
if (-not (Test-Path ".\venv")) {
    Write-Host "Creating venv..."
    python -m venv venv
}

Write-Host "Activating venv..."
. .\venv\Scripts\Activate.ps1

# Requirements
Write-Host "`nInstalling Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

Write-Host "`n========================================="
Write-Host "PROJECT READY"
Write-Host "Backend:  http://localhost:8000"
Write-Host "Postgres: localhost:5432"
Write-Host "Redis:    localhost:6379"
Write-Host "========================================="

Write-Host "`nLocal backend start:"
Write-Host "uvicorn app.main:app --reload"
