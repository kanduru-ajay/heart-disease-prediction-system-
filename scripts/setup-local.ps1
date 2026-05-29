# Local setup script for Windows
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$env:PYTHONPATH = $Root
$env:USE_SQLITE = "true"

Write-Host "Setting up backend..."
Set-Location "$Root\server"
python -m venv venv
.\venv\Scripts\pip install -r requirements.txt
.\venv\Scripts\python manage.py migrate
Write-Host "Superuser: run .\venv\Scripts\python manage.py createsuperuser"

Write-Host "Setting up frontend..."
Set-Location "$Root\client"
npm install
Copy-Item .env.example .env -ErrorAction SilentlyContinue

Write-Host "Done! Start backend: cd server; `$env:PYTHONPATH='$Root'; .\venv\Scripts\python manage.py runserver"
Write-Host "Start frontend: cd client; npm run dev"
