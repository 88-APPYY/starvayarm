@echo off
echo ========================================
echo 删除防火墙规则 - 星际漫游者
echo ========================================
echo.
echo 此脚本将删除游戏服务器的防火墙规则
echo 需要管理员权限
echo.
pause

echo.
echo 正在删除防火墙规则...
echo.

REM 删除HTTP服务器规则
netsh advfirewall firewall delete rule name="Star Voyager HTTP"
if %errorlevel% equ 0 (
    echo [成功] HTTP服务器规则已删除
) else (
    echo [提示] HTTP服务器规则不存在或无法删除
)

echo.

REM 删除WebSocket服务器规则
netsh advfirewall firewall delete rule name="Star Voyager WebSocket"
if %errorlevel% equ 0 (
    echo [成功] WebSocket服务器规则已删除
) else (
    echo [提示] WebSocket服务器规则不存在或无法删除
)

echo.
echo ========================================
echo 防火墙规则删除完成！
echo ========================================
echo.
pause
