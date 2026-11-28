const fs=require('fs'),path=require('path'),root=path.resolve(process.argv[2]||path.join(__dirname,'stage'))+path.sep;const edit=(file,fn)=>{const p=root+file,s=fs.readFileSync(p,'utf8'),n=fn(s);if(n===s)throw Error('No changes: '+file);fs.writeFileSync(p,n)};const replace=(s,a,b)=>{if(!s.includes(a))throw Error('Missing anchor: '+a.slice(0,70));return s.replace(a,b)};
edit('worker.js',s=>{
s="import {retrospectivaConfig,retrospectivaState,retrospectivaDistanceExempt} from './retrospectiva-event.js';\n"+s;
s=replace(s,'const minKm=natalExempt?0:missionMinimumKm(m,f);',"let retrospectivaExempt=false;try{retrospectivaExempt=retrospectivaDistanceExempt(env.DB,user,f.cargo_id||m.cargo_id,Date.parse(t))}catch(e){console.error('Retrospectiva distance check failed:',e.message)}\n const minKm=natalExempt||retrospectivaExempt?0:missionMinimumKm(m,f);");
s=replace(s,'event_only_distance:natalExempt&&planned<missionMinimumKm(m,f)',"retrospectiva_event_id:retrospectivaExempt?'event_retrospectiva_2026':null,event_only_distance:(natalExempt||retrospectivaExempt)&&planned<missionMinimumKm(m,f)");
s=replace(s,'natalState(env.DB,user,undefined,t);',"natalState(env.DB,user,undefined,t);\n try{retrospectivaState(env.DB,user,Date.parse(t))}catch(e){console.error('Retrospectiva result failed:',e.message)}");
s=replace(s," if(p==='/api/eventos/natal/config'", " if(p==='/api/eventos/retrospectiva/config'&&m==='GET')return json(req,{ok:true,event:retrospectivaConfig()});\n if(p==='/api/eventos/retrospectiva/state'&&m==='POST'){const b=await body(req),s=await requireSession(req,env,b);ensureEconomy(env.DB);return json(req,retrospectivaState(env.DB,s.user))}\n if(p==='/api/eventos/natal/config'");return s});
edit('economy-official.js',s=>{
s="import {RETROSPECTIVA_ID,retrospectivaProducts,assertRetrospectivaPurchase} from './retrospectiva-event.js';\n"+s;
s=replace(s,"for(const p of catalog(db)){if(p.kind==='brand')","for(const p of catalog(db)){if(p.id===RETROSPECTIVA_ID)continue;if(p.kind==='brand')");
s=replace(s,'...icelandProducts(),...natalProducts(),','...icelandProducts(),...natalProducts(),...retrospectivaProducts(),');
s=replace(s,"].map(p=>p.id==='event_natal_feliz_2026'?", "].map(p=>p.id===RETROSPECTIVA_ID?{...pricedProduct(db,p),gold_units:2500000,cash_centavos:1000,active:p.active}:p.id==='event_natal_feliz_2026'?");
s=replace(s,'assertMonthlyPassPurchase(p);','assertMonthlyPassPurchase(p);assertRetrospectivaPurchase(p);');
s=replace(s,"else sql(db).prepare('INSERT INTO eco_entitlements VALUES(?,?,?,?,?,?)').run(order.user,p.id,p.title,p.kind,now(),order.id);", "else sql(db).prepare('INSERT INTO eco_entitlements VALUES(?,?,?,?,?,?)').run(order.user,p.id,p.title,p.kind,p.id===RETROSPECTIVA_ID&&order.retrospectiva_acquired_at?new Date(order.retrospectiva_acquired_at).toISOString():now(),order.id);");return s});
edit('mercadopago.mjs',s=>{
s="import {RETROSPECTIVA_ID,assertRetrospectivaPurchase,retrospectivaPaymentReason} from './retrospectiva-event.js';\n"+s;
s=replace(s,'assertMonthlyPassPurchase(mpProduct(db,o.product_id,true));','assertMonthlyPassPurchase(mpProduct(db,o.product_id,true));assertRetrospectivaPurchase(mpProduct(db,o.product_id,true));');
s=replace(s,'const passReason=monthlyPassPaymentReason(pr,p.date_approved);','const passReason=monthlyPassPaymentReason(pr,p.date_approved)||retrospectivaPaymentReason(pr,p.date_approved,p.payment_method_id);');
s=replace(s,'mpFulfil(db,o,pr);write(null);',"mpFulfil(db,pr.id===RETROSPECTIVA_ID?{...o,retrospectiva_acquired_at:p.date_approved}:o,pr);write(null);");
s=replace(s,'const pr=mpProduct(db,b.product_id);assertMonthlyPassPurchase(pr);',"const pr=mpProduct(db,b.product_id);assertMonthlyPassPurchase(pr);assertRetrospectivaPurchase(pr);if(pr.id===RETROSPECTIVA_ID&&b.payment_method!=='pix')error(400,'retrospectiva_pix_required');");return s});
console.log('Patched worker/economy/Pix with bounded retrospective hooks');

