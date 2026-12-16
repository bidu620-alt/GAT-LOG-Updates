import {readFileSync,writeFileSync,copyFileSync,existsSync,mkdirSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
export function patchSources(files){
 const out={...files};
 function edit(name,from,to){if(!out[name].includes(from))throw Error('Âncora ausente: '+name+' '+from.slice(0,75));out[name]=out[name].replace(from,to)}
 const imp="import {BIDU_PRODUCT,biduProducts,biduFulfil,biduSchema,biduRecipient,biduOrderRecipient,biduRememberRecipient} from './natal-bidu-event.js';\n";
 for(const name of ['economy-official.js','mercadopago.mjs']){if(out[name].includes('biduRememberRecipient'))throw Error('Patch já instalado');out[name]=imp+out[name]}
 edit('economy-official.js','function fulfil(db,order,p){','function fulfil(db,order,p){\n if(biduFulfil(db,order,p))return;');
 const start=out['economy-official.js'].indexOf('function catalog('),end=out['economy-official.js'].indexOf('\nfunction product(',start);
 let cat=out['economy-official.js'].slice(start,end);cat=cat.replace('return [','return [...biduProducts(),');
 if(cat.includes('pricedProduct(db,p)'))cat=cat.replace('.filter(p=>includeInactive',".map(p=>p.id===BIDU_PRODUCT?{...p,cash_centavos:1000,gold_units:0,bcoin_units:0}:p).filter(p=>includeInactive");
 out['economy-official.js']=out['economy-official.js'].slice(0,start)+cat+out['economy-official.js'].slice(end);
 edit('mercadopago.mjs','ensureEconomy(db);','ensureEconomy(db);biduSchema(db);');
 edit('mercadopago.mjs',"const prior=db.sql.prepare('SELECT c.*,o.product_id", "const recipient=biduRecipient(db,b,s.user);\n    const prior=db.sql.prepare('SELECT c.*,o.product_id");
 edit('mercadopago.mjs',"if(prior.product_id!==b.product_id)","if(prior.product_id!==b.product_id||biduOrderRecipient(db,{id:prior.order_id,product_id:prior.product_id,user:s.user})!==recipient)");
 edit('mercadopago.mjs','if(mpAlreadyOwned(db,s.user,pr))','if(mpAlreadyOwned(db,recipient,pr))');
 edit('mercadopago.mjs','if(mpAlreadyOwned(db,o.user,pr))','if(mpAlreadyOwned(db,biduOrderRecipient(db,o),pr))');
 edit('mercadopago.mjs',"AND c.collector_id=?\").get(s.user,pr.id,String(c.collectorId))", "AND c.collector_id=? AND COALESCE((SELECT recipient FROM natal_bidu_order_recipients g WHERE g.order_id=o.id),o.user)=?\").get(s.user,pr.id,String(c.collectorId),recipient)");
 edit('mercadopago.mjs',".run(oid,s.user,pr.id,pr.title,'pending_payment',pr.cash_centavos,'mercadopago',0,now,now);", ".run(oid,s.user,pr.id,pr.title,'pending_payment',pr.cash_centavos,'mercadopago',0,now,now);biduRememberRecipient(db,oid,pr.id,recipient);");
 out['host.mjs']="import {biduHandle} from './natal-bidu-event.js';\n"+out['host.mjs'];
 edit('host.mjs','const result=await worker.fetch(request,','const result=await biduHandle(request,db)||await worker.fetch(request,');
 if(out['worker.js'].includes('const natalExempt=')){
  out['worker.js']="import {biduDistanceExempt} from './natal-bidu-event.js';\n"+out['worker.js'];
  edit('worker.js','const minKm=natalExempt||retrospectivaExempt?0:', 'const biduExempt=biduDistanceExempt(env.DB,user,f.cargo_id||m.cargo_id,f.cargo_name||m.cargo,t);\n const minKm=biduExempt||natalExempt||retrospectivaExempt?0:');
  edit('worker.js','event_only_distance:(natalExempt||retrospectivaExempt)', 'event_only_distance:(biduExempt||natalExempt||retrospectivaExempt)');
 }
 return out;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const target=process.argv[2];if(!target)throw Error('Informe o diretório da Central');
 const names=['economy-official.js','mercadopago.mjs','host.mjs','worker.js'];
 const files=Object.fromEntries(names.map(n=>[n,readFileSync(join(target,n),'utf8')]));const patched=patchSources(files);
 if(process.argv.includes('--dry-run')){console.log('Estrutura compatível: quatro integrações verificadas.');process.exit(0)}
 const backup=join(target,'backup-natal-bidu-'+Date.now());mkdirSync(backup);
 for(const n of names)copyFileSync(join(target,n),join(backup,n));
 const config=join(target,'natal-bidu-event.json');if(existsSync(config))copyFileSync(config,join(backup,'natal-bidu-event.json'));
 try{for(const n of names)writeFileSync(join(target,n),patched[n]);
 const here=dirname(fileURLToPath(import.meta.url));copyFileSync(join(here,'natal-bidu-event.js'),join(target,'natal-bidu-event.js'));
 let c={active:false,start:null};if(existsSync(config))c=JSON.parse(readFileSync(config,'utf8').replace(/^\uFEFF/,''));
 if(process.argv.includes('--activate')&&!(c.active===true&&Number.isFinite(Date.parse(c.start))))c={active:true,start:new Date().toISOString()};
 writeFileSync(config,JSON.stringify(c));
 }catch(error){for(const n of names)copyFileSync(join(backup,n),join(target,n));if(existsSync(join(backup,'natal-bidu-event.json')))copyFileSync(join(backup,'natal-bidu-event.json'),config);throw error}
 console.log(JSON.stringify({ok:true,backup,config}));
}

