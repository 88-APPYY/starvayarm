@echo off
echo ========================================
echo 星际漫游者 - 局域网控制系统
echo ========================================
echo.
echo 正在启动服务器...
echo.

REM 启动WebSocket服务器
start "WebSocket服务器" cmd /k "node server.js"

REM 等待1秒
timeout /t 1 /nobreak >nul

REM 启动HTTP服务器
start "HTTP服务器" cmd /k "node http-server.js"

echo.
echo 服务器已启动！
echo.
echo 请查看打开的窗口获取访问地址
echo.
pause
