@echo off
echo ========================================
echo    LMS Platform - Quick Start
echo ========================================
echo.

echo [1/3] Starting Frontend Server...
cd /d %~dp0
start "LMS Frontend" cmd /k "npx --yes http-server -p 8000"
timeout /t 2 >nul

echo [2/3] Starting Backend Server...
cd backend
if exist .env (
    echo     Using existing .env file...
) else(
    echo    Creating .env from .env.example...
    copy .env.example .env
    echo     Please edit backend\.env with your credentials
)

start "LMS Backend" cmd /k "npm run dev"
timeout /t 2 >nul

echo [3/3] Opening Browser...
timeout /t 3 >nul
start http://localhost:8000

echo.
echo ========================================
echo    Servers Started Successfully!
echo ========================================
echo.
echo Frontend: http://localhost:8000
echo Backend: http://localhost:5000
echo Admin:    http://localhost:8000/admin.html
echo.
echo Login Credentials:
echo   Student: student@lms.com / password123
echo   Admin: admin@lms.com / password123
echo.
echo Press any key to exit this window...
pause >nul
