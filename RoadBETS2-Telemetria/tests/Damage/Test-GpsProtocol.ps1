param([Parameter(Mandatory=$true)][string]$Root)
$ErrorActionPreference='Stop'
[void][Reflection.Assembly]::LoadFrom("$Root/dependencies/Newtonsoft.Json.dll")
[void][Reflection.Assembly]::LoadFrom("$Root/dependencies/log4net.dll")
$asm=[Reflection.Assembly]::LoadFrom("$Root/TruckSimGPS_Server.exe")
$settingsType=$asm.GetType('Funbit.Ets.Telemetry.Server.Helpers.Settings',$true)
$settings=[Activator]::CreateInstance($settingsType)
$settings.PcId='00000000000000000000000000000000'
$settingsType.GetProperty('FilePath').GetSetMethod($true).Invoke($settings,[object[]]@([string](Join-Path $Root 'protocol-test-settings.json'))) | Out-Null
$storeType=$asm.GetType('Funbit.Ets.Telemetry.Server.Services.LinkedDeviceStore',$true)
$devices=[Activator]::CreateInstance($storeType,@($settings))
$type=$asm.GetType('Funbit.Ets.Telemetry.Server.MinimalHttpServer',$true)
$server=[Activator]::CreateInstance($type,[object[]]@([int]31377,$null,$devices,$null,$null))
$requestType=$type.GetNestedType('HttpRequest',[Reflection.BindingFlags]'NonPublic')
$route=$type.GetMethod('RouteRequest',[Reflection.BindingFlags]'NonPublic,Instance')
function Request($headers) {
 $request=[Activator]::CreateInstance($requestType,$true)
 $request.Method='GET';$request.Path='/api/game/state?game=ets2';$request.RemoteEndpoint='127.0.0.1:50000';$request.Headers=[string[]]$headers
 return $route.Invoke($server,@($request))
}
$absent=Request @('Host: 127.0.0.1:31377')
if($absent.StatusCode -ne 403 -or $absent.Body -notmatch 'device_required'){throw 'Device requirement was weakened'}
$allowed=Request @('Host: 127.0.0.1:31377','X-TSGPS-Device: 1234567890abcdef1234567890abcdef','X-TSGPS-Device-Name: BiduLog Telemetria')
if($allowed.StatusCode -ne 200){throw "Local device request failed: $($allowed.StatusCode) $($allowed.Body)"}
Remove-Item -LiteralPath (Join-Path $Root 'protocol-test-settings.json') -ErrorAction SilentlyContinue
Write-Output 'PASS: official 2.1.0 rejects missing device, accepts identified local game-state request'
