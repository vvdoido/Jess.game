@echo off
title Cyber Classica: Neon Front - Comercial 3D 4K
color 0B
echo.
echo  ===================================================
echo   CYBER CLASSICA: NEON FRONT - COMERCIAL 3D 4K
echo  ===================================================
echo.
echo  Iniciando servidor local para WebGL 3D 4K e exportacao de video...
echo.

cd /d "%~dp0"

start "" /B node "scripts\serve_commercial.mjs"
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:8765/commercial_3d_4k.html"

echo  Comercial 3D 4K aberto em: http://127.0.0.1:8765/commercial_3d_4k.html
echo  Mantenha esta janela aberta enquanto assiste ou exporta o video 4K.
echo  Pressione qualquer tecla para encerrar o servidor...
pause >nul
taskkill /F /IM node.exe /FI "WINDOWTITLE eq Cyber Classica*" >nul 2>&1
exit
