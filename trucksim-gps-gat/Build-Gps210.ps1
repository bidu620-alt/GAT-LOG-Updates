param([Parameter(Mandatory=$true)][string]$OutputRoot,[string]$MSBuild='msbuild')
$ErrorActionPreference='Stop'
$output=[IO.Path]::GetFullPath($OutputRoot)
if(Test-Path -LiteralPath $output){throw "Output must be a new staging directory: $output"}
New-Item -ItemType Directory -Path $output | Out-Null
$archive=Join-Path $output 'official-2.1.0.zip'
Invoke-WebRequest 'https://codeload.github.com/TruckSim-GPS/trucksim-gps-server/zip/refs/tags/2.1.0' -OutFile $archive
if((Get-FileHash $archive).Hash.ToLowerInvariant() -ne '4a9837a7ea8a0d0c9bf1b25ec3ed9be4fa1340e5054742031da3d30f718e72d4'){throw 'Official source hash mismatch'}
Expand-Archive -LiteralPath $archive -DestinationPath (Join-Path $output 'source')
$source=Join-Path $output 'source/trucksim-gps-server-2.1.0'
$data=Join-Path $source 'source/Funbit.Ets.Telemetry.Server/Data'
function Replace-Checked($file,$old,$new){
 $text=[IO.File]::ReadAllText($file)
 if(!$text.Contains($old)){throw "Upstream patch context changed: $old"}
 [IO.File]::WriteAllText($file,$text.Replace($old,$new),(New-Object Text.UTF8Encoding($false)))
}
foreach($field in @('Engine','Transmission','Cabin','Chassis','Wheels')){
 $sdk=if($field -eq 'Wheels'){'WheelsAvg'}else{$field}
 Replace-Checked (Join-Path $data 'TelemetryV1.cs') "public float Wear$field" "public float? Wear$field"
 Replace-Checked (Join-Path $data 'ScsTelemetryDataReader.cs') "Wear$field = curr?.DamageValues?.$sdk ?? 0f," "Wear$field = scs?.SdkActive == true ? curr?.DamageValues?.$sdk : (float?)null,"
}
# Apply Microsoft's patch for GHSA-86xp-94pg-8r6r in the upstream dependency.
Replace-Checked (Join-Path $source 'source/Funbit.Ets.Telemetry.Server/Funbit.Ets.Telemetry.Server.csproj') 'Version="8.0.31"' 'Version="8.0.32"'
$notice=@'
TruckSim GPS PC Telemetry 2.1.0 - BiduLog damage compatibility
Official source: https://github.com/TruckSim-GPS/trucksim-gps-server/tree/2.1.0
License: GPL-3.0 (see LICENSE). Modified by BiduLog on 2026-12-10.
WearEngine, WearTransmission, WearCabin, WearChassis, WearWheels are nullable:
inactive/missing SDK yields null; real zero is preserved. Device protocol unchanged.
SignalR Client/MessagePack 8.0.32 fixes GHSA-86xp-94pg-8r6r from upstream 8.0.31.
Corresponding source: TruckSimGPS_2.1.0_BiduLog_Danos_FONTES.zip
Build: MSBuild source/Funbit.Ets.Telemetry.Server/Funbit.Ets.Telemetry.Server.csproj /restore /t:Rebuild /p:Configuration=Release
Mobile app must be 1.5.0 or newer. Close ETS2/ATS before updating the plugin.
'@
[IO.File]::WriteAllText((Join-Path $source 'BIDULOG-CHANGES.txt'),$notice)
$sourceZip=Join-Path $output 'TruckSimGPS_2.1.0_BiduLog_Danos_FONTES.zip'
Compress-Archive -Path "$source/*" -DestinationPath $sourceZip
& $MSBuild (Join-Path $source 'source/Funbit.Ets.Telemetry.Server/Funbit.Ets.Telemetry.Server.csproj') /restore /t:Rebuild /p:Configuration=Release /p:UseSharedCompilation=false /verbosity:minimal
if($LASTEXITCODE -ne 0){throw 'GPS 2.1.0 compilation failed'}
$compiled=Join-Path $source 'source/Funbit.Ets.Telemetry.Server/bin/Release'
$tests=Join-Path $PSScriptRoot '../RoadBETS2-Telemetria/tests/Damage'
& (Join-Path $tests 'Test-GpsDamage.ps1') -Root $compiled
if(!$?){throw 'GPS damage regression failed'}
& (Join-Path $tests 'Test-GpsProtocol.ps1') -Root $compiled
if(!$?){throw 'GPS device protocol regression failed'}
$package=Join-Path $output 'package'
New-Item -ItemType Directory -Path $package | Out-Null
Copy-Item "$compiled/*" $package -Recurse
Copy-Item (Join-Path $source 'LICENSE') $package
[IO.File]::WriteAllText((Join-Path $package 'BIDULOG-CHANGES.txt'),$notice)
$root=(Resolve-Path $package).Path
Get-ChildItem $root -Recurse -File | Sort-Object FullName | ForEach-Object{(Get-FileHash $_.FullName).Hash.ToLowerInvariant()+'  '+$_.FullName.Substring($root.Length+1).Replace('\','/')} | Set-Content (Join-Path $root 'SHA256SUMS.txt') -Encoding ascii
Compress-Archive -Path "$package/*" -DestinationPath (Join-Path $output 'TruckSimGPS_2.1.0_BiduLog_Danos_VERIFICADO.zip')
Write-Output "GPS 2.1.0 built and verified at $output"
