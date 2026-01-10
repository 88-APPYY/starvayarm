@echo off
echo ========================================
echo 添加防火墙规则 - 星际漫游者
echo ========================================
echo.
echo 此脚本将为游戏服务器添加防火墙规则
echo 需要管理员权限
echo.
pause

echo.
echo 正在添加防火墙规则...
echo.

REM 添加HTTP服务器规则（端口3000）
netsh advfirewall firewall add rule name="Star Voyager HTTP" dir=in action=allow protocol=TCP localport=3000
if %errorlevel% equ 0 (
    echo [成功] HTTP服务器规则已添加 (端口3000)
) else (
    echo [失败] 无法添加HTTP服务器规则，请以管理员身份运行
)

echo.

REM 添加WebSocket服务器规则（端口8081）
netsh advfirewall firewall add rule name="Star Voyager WebSocket" dir=in action=allow protocol=TCP localport=8081
if %errorlevel% equ 0 (
    echo [成功] WebSocket服务器规则已添加 (端口8081)
) else (
    echo [失败] 无法添加WebSocket服务器规则，请以管理员身份运行
)

echo.
echo ========================================
echo 防火墙规则添加完成！
echo ========================================
echo.
echo 现在手机应该可以访问服务器了
echo.
pause
