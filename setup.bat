@echo off
echo ==============================================
echo   BarakahPOS - Dependencies Installation
echo ==============================================
echo.
echo [1/2] Installing Backend Dependencies (server)...
cd server && call npm install
cd ..

echo.
echo [2/2] Installing Frontend Dependencies (client)...
cd client && call npm install
cd ..

echo.
echo ==============================================
echo   Setup Complete!
echo   Run start-dev.bat to start the application.
echo ==============================================
pause
