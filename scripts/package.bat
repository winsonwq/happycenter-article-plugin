@echo off
REM Chrome 插件打包脚本 (Windows)
REM 使用方法: scripts\package.bat 或从项目根目录运行

setlocal enabledelayedexpansion

REM 获取项目根目录（脚本所在目录的父目录）
set SCRIPT_DIR=%~dp0
set PROJECT_ROOT=%SCRIPT_DIR%..
cd /d "%PROJECT_ROOT%"

set PLUGIN_NAME=happycenter-article-plugin
for /f "tokens=4 delims=:^"" " %%a in ('findstr /c:"version" manifest.json') do set VERSION=%%a
set VERSION=%VERSION: =%
set OUTPUT_DIR=%PROJECT_ROOT%\output
set OUTPUT_FILE=%OUTPUT_DIR%\%PLUGIN_NAME%-v%VERSION%.zip

REM 创建输出目录
if not exist "%OUTPUT_DIR%" mkdir "%OUTPUT_DIR%"

echo 开始打包 Chrome 插件...
echo 版本: %VERSION%
echo 输出文件: %OUTPUT_FILE%

REM 创建临时目录
set TEMP_DIR=%TEMP%\%RANDOM%
mkdir "%TEMP_DIR%"
set PLUGIN_DIR=%TEMP_DIR%\%PLUGIN_NAME%
mkdir "%PLUGIN_DIR%"

REM 复制必需的文件
echo 复制文件...
copy manifest.json "%PLUGIN_DIR%\" >nul
copy popup.html "%PLUGIN_DIR%\" >nul
copy popup.js "%PLUGIN_DIR%\" >nul
copy content.js "%PLUGIN_DIR%\" >nul
copy background.js "%PLUGIN_DIR%\" >nul
if exist icons xcopy /E /I /Y icons "%PLUGIN_DIR%\icons\" >nul

REM 打包（需要安装 7-Zip 或使用 PowerShell）
echo 正在打包...
cd /d "%PLUGIN_DIR%"
cd ..

REM 使用 PowerShell 压缩到临时位置
set TEMP_ZIP=%TEMP_DIR%\%PLUGIN_NAME%-v%VERSION%.zip
powershell -Command "Compress-Archive -Path '%PLUGIN_NAME%' -DestinationPath '%TEMP_ZIP%' -Force"

REM 移动打包文件到输出目录
move "%TEMP_ZIP%" "%OUTPUT_FILE%" >nul

REM 清理临时目录
rd /s /q "%TEMP_DIR%"

echo 打包完成！
echo 插件文件: %OUTPUT_FILE%
echo.
echo 安装方法：
echo 1. 打开 Chrome 浏览器，进入 chrome://extensions/
echo 2. 启用'开发者模式'
echo 3. 点击'加载已解压的扩展程序'，选择解压后的文件夹
echo    或者点击'打包扩展程序'，选择 output\%PLUGIN_NAME%-v%VERSION%.zip

pause

