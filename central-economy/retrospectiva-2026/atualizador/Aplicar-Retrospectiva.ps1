param([switch]$ValidateOnly)
$ErrorActionPreference='Stop'
$package=Split-Path -Parent $MyInvocation.MyCommand.Path
$target=[IO.Path]::GetFullPath('C:\ProgramData\GAT-LOG Server\central')
$data='C:\Users\bidu5\AppData\Local\GAT-LOG\Central'
$node=Join-Path $target 'node.exe'
$manifest=Get-Content (Join-Path $package 'manifest.json') -Raw | ConvertFrom-Json
function TargetPath([string]$name){
 $path=[IO.Path]::GetFullPath((Join-Path $target $name))
 if(!$path.StartsWith($target+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Caminho fora da Central.'}
 return $path
}
function SaveJson($value,[string]$path){[IO.File]::WriteAllText($path,($value|ConvertTo-Json -Depth 20),[Text.UTF8Encoding]::new($false))}
function HttpStatus([string]$url,[string]$method='GET',[string]$body=''){
 try{if($method -eq 'POST'){return [int](Invoke-WebRequest -UseBasicParsing $url -Method POST -Body $body -ContentType 'application/json' -TimeoutSec 10).StatusCode}else{return [int](Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 10).StatusCode}}
 catch{if($_.Exception.Response){return [int]$_.Exception.Response.StatusCode};throw}
}
function ReadEvent([string]$origin='http://127.0.0.1:5056'){return (Invoke-RestMethod ($origin+'/api/eventos/retrospectiva/config') -TimeoutSec 15).event}
function StartCentral {
 Start-Process -FilePath $node -ArgumentList 'host.mjs' -WorkingDirectory $target -WindowStyle Hidden -RedirectStandardOutput (Join-Path $script:backup 'start.out.log') -RedirectStandardError (Join-Path $script:backup 'start.err.log')
 for($attempt=0;$attempt -lt 30;$attempt++){Start-Sleep -Milliseconds 500;try{$e=ReadEvent;if($e.id -eq 'event_retrospectiva_2026'){return}}catch{}}
 throw 'A Central nao confirmou os novos endpoints.'
}
$transcript=Join-Path $package 'instalacao.log'
Start-Transcript -Path $transcript -Append | Out-Null
$stopped=$false;$changed=$false;$backup=$null
try{
 $result=Get-Content (Join-Path $package 'tests-result.json') -Raw | ConvertFrom-Json
 if($result.failed -ne 0 -or $result.passed -lt 16){throw 'Relatorio de testes incompleto.'}
 foreach($file in $manifest){
  $dest=TargetPath $file.name
  $src=[IO.Path]::GetFullPath((Join-Path (Join-Path $package 'stage') $file.name))
  if(!$src.StartsWith([IO.Path]::GetFullPath((Join-Path $package 'stage'))+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Caminho de pacote invalido.'}
  if((Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash -ne $file.after){throw ('Pacote alterado apos os testes: '+$file.name)}
  if($file.before){if((Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash -ne $file.before){throw ('A Central mudou desde a preparacao: '+$file.name)}}
  elseif(Test-Path -LiteralPath $dest){throw ('Modulo ja existe. Nao sobrescrever a temporada instalada: '+$file.name)}
  if($file.name.EndsWith('.js') -or $file.name.EndsWith('.mjs')){& $node --check $src;if($LASTEXITCODE){throw 'Sintaxe invalida.'}}
 }
 $preservation=Get-Content (Join-Path $package 'teste-preservacao.json') -Raw | ConvertFrom-Json
 if(!$preservation.ok -or !$preservation.existing_rows_unchanged -or $preservation.preserved_tables -lt 10){throw 'Teste sobre copia do banco ainda nao foi concluido.'}
 $verified=Join-Path $package 'preflight-backup'
 if(!(Test-Path -LiteralPath (Join-Path $verified 'database-before.json')) -or !(Test-Path -LiteralPath (Join-Path $verified 'central.sqlite'))){throw 'Backup integral validado nao encontrado.'}
 if($ValidateOnly){Write-Output 'VALIDADO: hashes, Node, testes funcionais e preservacao integral no backup. Nada foi instalado.';return}
 $principal=[Security.Principal.WindowsPrincipal]::new([Security.Principal.WindowsIdentity]::GetCurrent())
 if(!$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'Execute Instalar-Retrospectiva.cmd como administrador na conta bidu5. Nada foi instalado.'}
 if([IO.Path]::GetFullPath($env:LOCALAPPDATA) -ne 'C:\Users\bidu5\AppData\Local'){throw 'Use a conta bidu5, preservando o diretorio do banco.'}
 $status=Get-Content (Join-Path $data 'status.json') -Raw | ConvertFrom-Json
 $process=Get-Process -Id ([int]$status.pid) -ErrorAction Stop
 if($process.Path -ne $node){throw 'Processo da Central nao confirmado.'}
 $backup=Join-Path $package ('aplicacao-'+(Get-Date -Format yyyyMMdd-HHmmss))
 New-Item -ItemType Directory -Path (Join-Path $backup 'codigo-anterior') -Force | Out-Null
 foreach($file in $manifest){if($file.before){$dest=Join-Path (Join-Path $backup 'codigo-anterior') $file.name;New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dest)|Out-Null;Copy-Item -LiteralPath (TargetPath $file.name) -Destination $dest}}
 Write-Output ('Backup integral validado e preservado: '+$verified)
 Stop-Process -Id $process.Id -ErrorAction Stop
 $stopped=$true
 Wait-Process -Id $process.Id -Timeout 15 -ErrorAction SilentlyContinue
 $changed=$true
 foreach($file in $manifest){$dest=TargetPath $file.name;New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dest)|Out-Null;Copy-Item -LiteralPath (Join-Path (Join-Path $package 'stage') $file.name) -Destination $dest -Force}
 & $node (Join-Path $package 'preserve.mjs') migrate-critical (Join-Path $data 'central.sqlite') (Join-Path $backup 'preservacao-aplicacao.json')
 if($LASTEXITCODE){throw 'A migracao nao preservou as tabelas existentes.'}
 StartCentral
 $e=ReadEvent
 if($e.active -or $e.purchase_available){throw 'A compra foi liberada antes da validacao.'}
 if($e.validation_errors.Count -ne 0 -or $e.stages.Count -ne 12 -or $e.stages[5].cargo -ne 'Leite de soja'){throw 'Configuracao instalada invalida.'}
 $health=Invoke-RestMethod 'http://127.0.0.1:5056/health' -TimeoutSec 10
 if(!$health.ok -or $health.mission_min_km -ne 200){throw 'O funcionamento geral da Central mudou.'}
 if((HttpStatus 'http://127.0.0.1:5056/api/eventos/retrospectiva/state' POST '{}') -ne 401){throw 'O endpoint de progresso nao exigiu sessao.'}
 if((HttpStatus 'http://127.0.0.1:5056/api/eventos/retrospectiva/simulate') -ne 404){throw 'Rota de simulacao inesperada.'}
 $mp=Invoke-RestMethod 'http://127.0.0.1:5056/api/mp/status' -TimeoutSec 10
 if(!$mp.enabled){throw 'Pix oficial nao esta pronto. O passe permanece desabilitado.'}
 $public=ReadEvent 'https://api.bidulog.com.br'
 if($public.id -ne $e.id -or $public.stages.Count -ne 12){throw 'A comunicacao publica com o site falhou.'}
 # Only this flag changes after every local and public validation succeeds.
 $config=Get-Content (TargetPath 'retrospectiva-2026/config.json') -Raw -Encoding UTF8 | ConvertFrom-Json
 $config.enabled=$true
 $temp=TargetPath 'retrospectiva-2026/config.json.tmp'
 SaveJson $config $temp
 Move-Item -LiteralPath $temp -Destination (TargetPath 'retrospectiva-2026/config.json') -Force
 $final=ReadEvent
 $now=[DateTimeOffset]::UtcNow
 $inPeriod=$now -ge [DateTimeOffset]::Parse($config.starts_at) -and $now -lt [DateTimeOffset]::Parse($config.ends_at_exclusive)
 if(!$final.active -or $final.purchase_available -ne $inPeriod){throw 'Agenda de compra invalida.'}
 $products=Invoke-RestMethod 'http://127.0.0.1:5056/api/economy/catalog' -TimeoutSec 10
 $product=@($products.catalog | Where-Object id -eq 'event_retrospectiva_2026')
 if($inPeriod){if($product.Count -ne 1 -or $product[0].gold_units -ne 2500000 -or $product[0].cash_centavos -ne 1000){throw 'Preco na loja invalido.'}}
 elseif($product.Count -ne 0){throw 'Compra apareceu fora do periodo.'}
 $public=ReadEvent 'https://api.bidulog.com.br'
 if(!$public.active -or $public.purchase_available -ne $inPeriod){throw 'A configuracao publica nao confirmou a agenda.'}
 SaveJson ([ordered]@{ok=$true;installed_at=[DateTimeOffset]::Now.ToString('o');phase=$public.phase;purchase_available=$public.purchase_available;starts_at=$public.starts_at;ends_at_exclusive=$public.ends_at_exclusive;backup=$verified;code_backup=$backup;database_replaced=$false;local_http=$true;public_http=$true;mp_ready=$mp.enabled;existing_tables_unchanged=$true}) (Join-Path $package 'resultado-atualizacao.json')
 Write-Output ('ATUALIZADO: Retrospectiva 2026. Fase: '+$public.phase+'. Compra disponivel: '+$public.purchase_available)
 Write-Output 'Nenhum banco foi substituido. Contas, entregas, rankings, Gold e XP existentes preservados.'
}catch{
 $failure=$_
 if($stopped){
  try{$s=Get-Content (Join-Path $data 'status.json') -Raw | ConvertFrom-Json;$p=Get-Process -Id ([int]$s.pid) -ErrorAction SilentlyContinue;if($p -and $p.Path -eq $node){Stop-Process -Id $p.Id -ErrorAction Stop}}catch{}
  if($changed){foreach($file in $manifest){$dest=TargetPath $file.name;if($file.before){Copy-Item -LiteralPath (Join-Path (Join-Path $backup 'codigo-anterior') $file.name) -Destination $dest -Force}else{Remove-Item -LiteralPath $dest -ErrorAction SilentlyContinue}}}
  Start-Process -FilePath $node -ArgumentList 'host.mjs' -WorkingDirectory $target -WindowStyle Hidden
 }
 SaveJson ([ordered]@{ok=$false;error=$failure.Exception.Message;at=[DateTimeOffset]::Now.ToString('o');code_rollback=$changed;database_replaced=$false}) (Join-Path $package 'resultado-atualizacao.json')
 Write-Error $failure
 exit 1
}finally{Stop-Transcript | Out-Null}

