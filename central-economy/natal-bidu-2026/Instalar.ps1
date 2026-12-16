#Requires -RunAsAdministrator
$ErrorActionPreference='Stop'
$central='C:\ProgramData\GAT-LOG Server\central'
$data=Join-Path $env:LOCALAPPDATA 'GAT-LOG\Central'
$node=Join-Path $central 'node.exe'
if(!(Test-Path -LiteralPath $node)){throw 'Central BiduLog não encontrada.'}
Set-Location $PSScriptRoot
$names=@('economy-official.js','mercadopago.mjs','host.mjs','worker.js')
if((Get-Content -LiteralPath (Join-Path $central 'host.mjs') -Raw).Contains('biduHandle')){
 Write-Host 'O novo evento já está instalado. O marco de início foi preservado.'
 Read-Host 'Pressione Enter para fechar'; exit 0
}
& $node (Join-Path $PSScriptRoot 'patch-natal-bidu.mjs') $central --dry-run
if($LASTEXITCODE -ne 0){throw 'A versão da Central mudou. Nenhum arquivo foi alterado.'}
$backup=Join-Path $central ('backup-natal-bidu-instalador-'+(Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backup | Out-Null
foreach($name in $names){Copy-Item -LiteralPath (Join-Path $central $name) -Destination (Join-Path $backup $name)}
$config=Join-Path $central 'natal-bidu-event.json'
if(Test-Path -LiteralPath $config){Copy-Item -LiteralPath $config -Destination (Join-Path $backup 'natal-bidu-event.json')}
try{
 & $node (Join-Path $PSScriptRoot 'patch-natal-bidu.mjs') $central --activate
 if($LASTEXITCODE -ne 0){throw 'Falha ao aplicar atualização.'}
 foreach($name in ($names+@('natal-bidu-event.js'))){& $node --check (Join-Path $central $name);if($LASTEXITCODE -ne 0){throw ('Arquivo inválido: '+$name)}}
 $status=Get-Content -LiteralPath (Join-Path $data 'status.json') -Raw | ConvertFrom-Json
 $process=Get-CimInstance Win32_Process -Filter ('ProcessId='+[int]$status.pid)
 if(!$process -or $process.ExecutablePath -ne $node -or $process.CommandLine -notmatch 'host\.mjs'){throw 'Não foi possível identificar com segurança o processo da Central.'}
 Stop-Process -Id $status.pid -Force
 Start-Sleep -Seconds 2
 try{$health=Invoke-RestMethod 'http://127.0.0.1:5056/health' -TimeoutSec 2}catch{$health=$null}
 if(!$health.ok){Start-Process -FilePath $node -ArgumentList 'host.mjs' -WorkingDirectory $central -WindowStyle Hidden -RedirectStandardOutput (Join-Path $central 'natal-bidu-start.out.log') -RedirectStandardError (Join-Path $central 'natal-bidu-start.err.log')}
 $ready=$false
 for($attempt=0;$attempt -lt 20;$attempt++){
  Start-Sleep -Seconds 2
  try{$event=Invoke-RestMethod 'http://127.0.0.1:5056/api/eventos/natal-bidu/config' -TimeoutSec 3;if($event.ok -and $event.event.active -and $event.event.goal -eq 10 -and $event.event.min_km -eq 0){$ready=$true;break}}catch{}
 }
 if(!$ready){throw 'A Central não confirmou o novo evento após o reinício.'}
 Write-Host 'Natal Feliz do Bidu ativado: 10 cargas, R$ 10,00, sem distância mínima.' -ForegroundColor Green
 Write-Host ('Início: '+$event.event.start)
 Start-Process 'https://bidulog.com.br/eventos/natal-feliz-do-bidu/'
}catch{
 foreach($name in $names){Copy-Item -LiteralPath (Join-Path $backup $name) -Destination (Join-Path $central $name) -Force}
 if(Test-Path -LiteralPath (Join-Path $backup 'natal-bidu-event.json')){Copy-Item -LiteralPath (Join-Path $backup 'natal-bidu-event.json') -Destination $config -Force}
 Write-Host ('Não foi possível concluir: '+$_.Exception.Message) -ForegroundColor Red
 Write-Host ('Arquivos anteriores preservados em '+$backup)
 throw
}finally{Read-Host 'Pressione Enter para fechar'}

