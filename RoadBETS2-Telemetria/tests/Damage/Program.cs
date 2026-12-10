using System;
using Newtonsoft.Json.Linq;
using GatTelemetry;
namespace GatTelemetry { internal static class ClientStore { public static string DataDir => System.IO.Path.GetTempPath(); public static void Log(string value) {} } }
class DamageCheck
{
    static void Check(bool ok, string message) { if (!ok) throw new Exception(message); }
    static void Main()
    {
        var raw = JObject.Parse("{\"game\":{\"connected\":true},\"truck\":{\"wearEngine\":0.01,\"wearTransmission\":0.02,\"wearCabin\":0.03,\"wearChassis\":0.04,\"wearWheels\":0.05},\"trailers\":[{\"attached\":false,\"cargoDamage\":0.9},{\"attached\":true,\"cargoDamage\":0.006,\"wearBody\":0.007,\"wearChassis\":0.008,\"wearWheels\":0.009}]}");
        TelemetryEngine.Normalize(raw);
        string[] names = {"engine","transmission","cabin","chassis","wheels"};
        for(int i=0;i<5;i++) Check(Math.Abs(raw["truck_"+names[i]+"_damage_pct"].Value<double>()-(i+1))<0.00001,names[i]);
        Check(raw["truck_damage_pct"].Value<double>()==5,"truck maximum");
        Check(Math.Abs(raw["cargo_damage_pct"].Value<double>()-0.6)<0.00001,"attached cargo");
        Check(Math.Abs(raw["trailer_damage_pct"].Value<double>()-0.9)<0.00001,"attached trailer");
        var display=TelemetryEngine.BuildDisplay(raw);
        Check(display.EngineDamage=="1.0%" && display.WheelsDamage=="5.0%","display percentages");
        var absent=JObject.Parse("{\"truck\":{\"wearEngine\":null,\"wearTransmission\":null,\"wearCabin\":null,\"wearChassis\":null,\"wearWheels\":null}}");
        TelemetryEngine.Normalize(absent);
        Check(absent["truck_damage_pct"]==null,"absent data became zero");
        Check(TelemetryEngine.BuildDisplay(absent).EngineDamage=="—","missing damage must be visible");
        var zero=JObject.Parse("{\"truck\":{\"wearEngine\":0,\"wearTransmission\":0,\"wearCabin\":0,\"wearChassis\":0,\"wearWheels\":0}}");
        TelemetryEngine.Normalize(zero);
        Check(zero["truck_damage_pct"].Value<double>()==0,"real zero missing");
        Check(TelemetryEngine.BuildDisplay(zero).EngineDamage=="0.0%","zero display");
        using(var handler=new GpsRequestCheck())
        using(var http=new System.Net.Http.HttpClient(handler)) {
            TelemetryEngine.ReadGpsAsync(http,"http://127.0.0.1:31377/api/ets2/telemetry").GetAwaiter().GetResult();
            TelemetryEngine.ReadGpsAsync(http,"http://127.0.0.1:31377/api/game/state?game=ets2").GetAwaiter().GetResult();
            Check(handler.Calls==2,"both local endpoints use device protocol");
            bool blocked=false;
            try { TelemetryEngine.ReadGpsAsync(http,"https://example.com/api/ets2/telemetry").GetAwaiter().GetResult(); }
            catch(ArgumentException) { blocked=true; }
            Check(blocked&&handler.Calls==2,"device identity must not leave local GPS");
        }
        Console.WriteLine("Damage and GPS protocol checks passed: components, null/zero, stable local device ID and remote endpoint rejection.");
    }
}
class GpsRequestCheck : System.Net.Http.HttpMessageHandler {
    public int Calls; private string device;
    protected override System.Threading.Tasks.Task<System.Net.Http.HttpResponseMessage> SendAsync(System.Net.Http.HttpRequestMessage request,System.Threading.CancellationToken token) {
        var id=System.Linq.Enumerable.Single(request.Headers.GetValues("X-TSGPS-Device"));
        if(!System.Text.RegularExpressions.Regex.IsMatch(id,"^[a-f0-9]{32}$"))throw new Exception("Invalid device identifier");
        if(device!=null&&device!=id)throw new Exception("Device identifier changed between polls");
        device=id;Calls++;
        if(System.Linq.Enumerable.Single(request.Headers.GetValues("X-TSGPS-Device-Name"))!="BiduLog Telemetria")throw new Exception("Device label missing");
        return System.Threading.Tasks.Task.FromResult(new System.Net.Http.HttpResponseMessage(System.Net.HttpStatusCode.OK){Content=new System.Net.Http.StringContent("{}")});
    }
}
