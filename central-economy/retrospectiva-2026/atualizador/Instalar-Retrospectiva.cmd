@echo off
title Atualizador Retrospectiva BiduLog 2026
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Aplicar-Retrospectiva.ps1"
set "retro_result=%errorlevel%"
echo.
echo O resultado completo esta em instalacao.log e resultado-atualizacao.json.
echo Esta janela permanece aberta para conferir o resultado.
pause
exit /b %retro_result%
