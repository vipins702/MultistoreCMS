@echo off
echo ========================================
echo MetaStore CMS - Server Startup Script
echo ========================================
echo.

REM Change to project directory
cd /d "%~dp0"

REM Check if node_modules exists
if not exist "node_modules\" (
    echo [ERROR] node_modules not found!
    echo Please run: npm install
    echo.
    pause
    exit /b 1
)

REM Start Next.js Development Server
echo [1/2] Starting Next.js Development Server...
start "MetaStore - Next.js Dev Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

REM Start Prisma Studio (Database UI)
echo [2/2] Starting Prisma Studio (Database Manager)...
start "MetaStore - Prisma Studio" cmd /k "npx prisma studio"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo All Servers Started Successfully!
echo ========================================
echo.
echo Services Running:
echo   - Next.js Dev:    http://localhost:3000
echo   - Prisma Studio:  http://localhost:5555
echo.
echo Press any key to open the application in browser...
pause >nul

REM Open application in default browser
start http://localhost:3000

echo.
echo To stop servers, close their respective command windows.
echo.
pause
