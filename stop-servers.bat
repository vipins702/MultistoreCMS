@echo off
echo ========================================
echo MetaStore - Stopping All Servers
echo ========================================
echo.

REM Kill Node.js processes (this will stop Next.js dev server)
echo Stopping Next.js Development Server...
taskkill /F /IM node.exe /T >nul 2>&1

REM Kill Prisma Studio processes
echo Stopping Prisma Studio...
taskkill /F /IM prisma.exe /T >nul 2>&1

timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo All Servers Stopped!
echo ========================================
echo.
pause
