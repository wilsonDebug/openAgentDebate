@echo off
setlocal

:: ==========================================
:: Agent Debate Demo - Startup Script
:: ==========================================

echo Starting Agent Debate Demo Environment...

:: 1. Setup and Start Backend Server
echo [1/3] Setting up Backend Server...
cd server
if not exist node_modules (
    echo Installing server dependencies...
    call npm install
)
echo Starting Backend Server in new window...
start "Agent Debate Backend" cmd /k "node index.js"
cd ..

:: 2. Setup and Start Frontend
echo [2/3] Setting up Frontend...
cd frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
)
echo Starting Frontend in new window...
start "Agent Debate Frontend" cmd /k "npm run dev"
cd ..

:: 3. Run Automated Tests
echo [3/3] Preparing Automated Tests...
cd test_scripts
if not exist node_modules (
    echo Installing test dependencies...
    call npm install
)

echo.
echo ==================================================
echo Services are starting in background windows.
echo Waiting 10 seconds for server to initialize...
echo ==================================================
timeout /t 10 /nobreak >nul

echo.
echo Running Full System Test...
node full_system_test.js

echo.
echo ==================================================
echo Test execution completed.
echo You can now access the application at:
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3000
echo ==================================================
pause
