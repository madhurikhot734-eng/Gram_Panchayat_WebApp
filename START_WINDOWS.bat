@echo off
echo ======================================
echo  Gram Panchayat - Quick Start
echo ======================================
echo.

echo Starting Backend Server...
cd backend
start "Backend Server" cmd /k "node server.js"
timeout /t 3 /nobreak >nul

echo.
echo Starting Frontend...
cd ../frontend
start "Frontend Server" cmd /k "yarn start"

echo.
echo ======================================
echo  Servers Starting...
echo ======================================
echo  Backend:  http://localhost:8001
echo  Frontend: http://localhost:3000
echo ======================================
echo.
echo Press any key to close this window...
pause >nul
