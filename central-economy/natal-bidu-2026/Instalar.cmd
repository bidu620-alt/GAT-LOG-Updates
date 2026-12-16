@echo off
set "BIDU_INSTALL_SCRIPT=%~dp0Instalar.ps1"
powershell.exe -NoProfile -Command "Start-Process powershell.exe -Verb RunAs -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File ""' + $env:BIDU_INSTALL_SCRIPT + '""')"

