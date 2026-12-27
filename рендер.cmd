@echo off
chcp 65001 >nul
cd /d "%~dp0"
set /p N=Папка ролика (например metall): 
node tools\render.js %N%
pause
