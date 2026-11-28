@echo off
echo ==============================================
echo   BarakahPOS - Starting Local Development
echo ==============================================
echo.
echo [1/2] Starting Backend Server on http://localhost:5000...
start "BarakahPOS Backend Server" cmd /k "cd server && npm run dev"

echo.
echo [2/2] Starting Frontend Client on http://localhost:5173...
start "BarakahPOS Frontend Client" cmd /k "cd client && npm run dev"

echo.
echo ==============================================
echo   Both services are launching in separate windows!
echo   Frontend URL : http://localhost:5173
echo   Backend API  : http://localhost:5000/api
echo ==============================================
timeout /t 5
