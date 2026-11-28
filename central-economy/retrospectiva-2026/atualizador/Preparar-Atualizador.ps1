param([string]$Destino=(Join-Path $PSScriptRoot 'preparado'))
$ErrorActionPreference='Stop'
$central='C:\ProgramData\GAT-LOG Server\central'
$data='C:\Users\bidu5\AppData\Local\GAT-LOG\Central\central.sqlite'
$node=Join-Path $central 'node.exe'
if(Test-Path -LiteralPath $Destino){throw 'Escolha uma pasta nova para preservar preparacoes e backups anteriores.'}
$Destino=[IO.Path]::GetFullPath($Destino)
New-Item -ItemType Directory -Path $Destino | Out-Null
function RunNode([string[]]$Arguments){
 $old=$ErrorActionPreference
 try{$ErrorActionPreference='Continue'; & $node @Arguments; $code=$LASTEXITCODE}finally{$ErrorActionPreference=$old}
 if($code -ne 0){throw ('Falha na validacao Node: '+$Arguments[0])}
}
foreach($dir in @('live','stage')){
 $root=Join-Path $Destino $dir;New-Item -ItemType Directory -Path $root|Out-Null
 Get-ChildItem -LiteralPath $central -File | Where-Object {$_.Extension -in @('.js','.mjs','.json','.sql') -and $_.Name -notmatch '\.bak|backup-'} | Copy-Item -Destination $root
 Copy-Item -LiteralPath (Join-Path $central 'cargo-library') -Destination $root -Recurse
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'retrospectiva-event.js') -Destination (Join-Path $Destino 'stage')
$configDir=Join-Path $Destino 'stage\retrospectiva-2026';New-Item -ItemType Directory -Path $configDir|Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot '..\config.json') -Destination $configDir
foreach($name in @('tests.mjs','regression.mjs','http-smoke.mjs','preserve.mjs','test-map.cjs','test-site.cjs','site-app.js','cities.js','map-config.js','Aplicar-Retrospectiva.ps1','Instalar-Retrospectiva.cmd')){Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $Destino}
RunNode -Arguments @((Join-Path $PSScriptRoot 'patch.cjs'),(Join-Path $Destino 'stage'))
foreach($test in @('tests.mjs','regression.mjs','http-smoke.mjs','test-map.cjs','test-site.cjs')){RunNode -Arguments @((Join-Path $Destino $test))}
$manifest=@();foreach($name in @('worker.js','economy-official.js','mercadopago.mjs','retrospectiva-event.js','retrospectiva-2026/config.json')){
 $before=Join-Path $Destino ('live\'+$name)
 $manifest+=@{name=$name;before=$(if(Test-Path -LiteralPath $before){(Get-FileHash -LiteralPath $before -Algorithm SHA256).Hash}else{$null});after=(Get-FileHash -LiteralPath (Join-Path $Destino ('stage\'+$name)) -Algorithm SHA256).Hash}
}
[IO.File]::WriteAllText((Join-Path $Destino 'manifest.json'),(ConvertTo-Json -InputObject $manifest -Depth 10),[Text.UTF8Encoding]::new($false))
RunNode -Arguments @((Join-Path $Destino 'preserve.mjs'),'backup',$data,(Join-Path $Destino 'preflight-backup'))
$testCopy=Join-Path $Destino 'test-data\live-copy.sqlite'
Copy-Item -LiteralPath (Join-Path $Destino 'preflight-backup\central.sqlite') -Destination $testCopy
RunNode -Arguments @((Join-Path $Destino 'preserve.mjs'),'migrate',$testCopy,(Join-Path $Destino 'teste-preservacao.json'))
# The original database and its full backup are never replaced or removed.
Remove-Item -LiteralPath $testCopy
foreach($suffix in @('-wal','-shm')){Remove-Item -LiteralPath ($testCopy+$suffix) -ErrorAction SilentlyContinue}
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Destino 'Aplicar-Retrospectiva.ps1') -ValidateOnly
if($LASTEXITCODE){throw 'Pacote nao passou na validacao final.'}
Write-Output ('Pacote pronto. Execute como administrador: '+(Join-Path $Destino 'Instalar-Retrospectiva.cmd'))

