import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash,createHmac,randomUUID} from 'node:crypto';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {fileURLToPath} from 'node:url';
import * as retro from './stage/retrospectiva-event.js';
import {economyAction,ensureEconomy,catalog} from './stage/economy-official.js';
import {createMpIntegration} from './stage/mercadopago.mjs';
import worker from './stage/worker.js';

const ROOT=new URL('./stage/',import.meta.url),configPath=new URL('./retrospectiva-2026/config.json',ROOT);
const original=readFileSync(configPath,'utf8'),config={...JSON.parse(original),enabled:true};
const START=Date.parse(config.starts_at),END=Date.parse(config.ends_at_exclusive),AT=START+15*86400000,ID=retro.RETROSPECTIVA_ID;
const RealDate=Date;let clock=AT;
const time=ms=>new RealDate(ms).toISOString();
const reports=[];
const sha=v=>createHash('sha256').update(v).digest('hex');
function wrap(sql){return {sql,prepare(q){let args=[];return {bind(...v){args=v;return this},async first(key){const row=sql.prepare(q).get(...args);return key?row?.[key]:row||null},async all(){return {results:sql.prepare(q).all(...args)}},async run(){const r=sql.prepare(q).run(...args);return {meta:{changes:r.changes,last_row_id:Number(r.lastInsertRowid)}}}}},async batch(statements){return Promise.all(statements.map(s=>s.run()))}}}
function fixture(file=':memory:'){
 const sql=new DatabaseSync(file);sql.exec('PRAGMA busy_timeout=10000;');sql.exec(readFileSync(new URL('./schema.sql',ROOT),'utf8'));sql.exec(readFileSync(new URL('./economy-schema.sql',ROOT),'utf8'));
 const db=wrap(sql);for(const [user,role]of[['alice','driver'],['bob','driver'],['biduzao','owner']]){
  sql.prepare('INSERT INTO accounts(user,role,created_at,updated_at) VALUES(?,?,?,?)').run(user,role,time(START),time(START));
  sql.prepare('INSERT INTO profiles(user,updated_at) VALUES(?,?)').run(user,time(START));
  sql.prepare('INSERT INTO eco_wallets(user,gold_units,updated_at) VALUES(?,?,?)').run(user,10000000,time(START));
  sql.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(sha(user+'-token'),user,time(START-86400000),time(END+86400000));
 }sql.prepare('INSERT OR REPLACE INTO eco_config VALUES(?,?)').run('public_enabled','1');return db;
}
function acquire(db,user='alice',at=START){const id=randomUUID();db.sql.prepare('INSERT INTO eco_orders(id,user,product_id,title,status,amount_centavos,currency,price_units,created_at,updated_at,fulfilled_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(id,user,ID,config.title,'fulfilled',0,'gold',2500000,time(at),time(at),time(at));db.sql.prepare('INSERT INTO eco_entitlements VALUES(?,?,?,?,?,?)').run(user,ID,config.title,'event',time(at),id)}
function delivery(db,month,{user='alice',at=START+month*1000,id,source='Cidade real A',destination='Cidade real B',distance=.5,rawExtra={},cargoOverride}={}){
 const cargoId=cargoOverride??config.stages[month-1].cargo_ids[0];
 const raw={mission:{cargo_id:cargoId,source_city_id:'real_a',destination_city_id:'real_b',state:'active'},...rawExtra};
 return Number(db.sql.prepare('INSERT INTO deliveries(user,source,destination,cargo,weight_kg,distance_km,delivered_at,raw_json) VALUES(?,?,?,?,?,?,?,?)').run(user,source,destination,config.stages[month-1].cargo,1000,distance,time(at),JSON.stringify(raw)).lastInsertRowid);
}
const balance=db=>db.sql.prepare("SELECT gold_units FROM eco_wallets WHERE user='alice'").get().gold_units;
const state=(db,at=AT)=>retro.retrospectivaState(db,'alice',at,config);
async function test(name,fn){try{await fn();reports.push({name,status:'PASS'});console.log('PASS '+name)}catch(e){reports.push({name,status:'FAIL',error:e.stack});console.error('FAIL '+name+' '+e.stack);throw e}}

if(!isMainThread){
 const sql=new DatabaseSync(workerData.file);sql.exec('PRAGMA busy_timeout=10000;');const db=wrap(sql);
 for(let i=0;i<10;i++)retro.retrospectivaState(db,'alice',AT,config);
 sql.close();parentPort.postMessage('ok');
}else{
 mkdirSync(new URL('./test-data/',import.meta.url),{recursive:true});writeFileSync(configPath,JSON.stringify(config,null,2));
 globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}};
 try{
 await test('Configuracao corrompida falha fechada sem quebrar a loja existente',()=>{writeFileSync(configPath,'{invalid');try{assert.equal(retro.retrospectivaConfig().purchase_available,false);assert.deepEqual(retro.retrospectivaProducts().map(p=>p.active),[false]);const db=fixture();assert(catalog(db).some(p=>p.id!==ID));db.sql.close();for(const stages of [null,{},[null]])assert(retro.validateRetrospectivaConfig({...config,stages}).length>0)}finally{writeFileSync(configPath,JSON.stringify(config))}});
 await test('12 IDs oficiais e substituicao autorizada por Leite de soja',()=>{
  assert.deepEqual(retro.validateRetrospectivaConfig(config),[]);
  const dir=new URL('./cargo-library/catalog-groups/',ROOT);const names=['drinks','food','custom','dairy','furniture','refrigerated','vehicles','tractor','electronics'];
  const ids=new Set(names.flatMap(n=>JSON.parse(readFileSync(new URL(n+'.json',dir),'utf8')).entries.flatMap(e=>e.cargo_ids)));
  for(const s of config.stages)for(const id of s.cargo_ids)assert(ids.has(id),id);
  assert.deepEqual(config.stages[5].cargo_ids,['soy_milk','soy_milk_t']);
 });
 await test('Ambas variantes oficiais Leite de soja concluem junho sem aceitar outra carga',()=>{for(const id of ['soy_milk','soy_milk_t']){const db=fixture();acquire(db);for(let month=1;month<=6;month++)delivery(db,month,month===6?{cargoOverride:id}:{});assert.equal(state(db).progress.count,6);assert.equal(state(db).progress.stages[5].completed,true);assert.equal(db.sql.prepare('SELECT cargo_id FROM retrospectiva_2026_stages WHERE month=6').get().cargo_id,id);db.sql.close()}});
 await test('Vigencia com limites exatos, compras bloqueadas antes e apos',()=>{
  for(const t of [START-1,END,END+1])assert.equal(retro.retrospectivaConfig(t,config).purchase_available,false);
  assert.equal(retro.retrospectivaConfig(START,config).purchase_available,true);assert.equal(retro.retrospectivaConfig(END-1,config).purchase_available,true);
  assert.throws(()=>retro.assertRetrospectivaPurchase({id:ID},START-1,config),/not_started/);assert.throws(()=>retro.assertRetrospectivaPurchase({id:ID},END,config),/closed/);
  assert.equal(retro.retrospectivaConfig(AT,{...config,enabled:false}).purchase_available,false);
 });
 await test('12 etapas, 12000 Gold e uma conquista; cidades reais, qualquer rota, 0.5 km',()=>{
  const db=fixture();acquire(db);for(let i=1;i<=12;i++)delivery(db,i);const before=balance(db),s=state(db);assert.equal(s.progress.count,12);assert.equal(balance(db)-before,1200000);assert.equal(s.progress.reward_gold,12000);assert.equal(s.progress.stages[0].source_city,'Cidade real A');assert.equal(s.progress.stages[0].destination_city_id,'real_b');assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM meta WHERE key LIKE ?').get('%lenda_das_estradas_2026').n,1);assert.equal(db.sql.prepare('SELECT xp FROM profiles WHERE user=?').get('alice').xp,0);db.sql.close();
 });
 await test('Ordem cronologica: carga adiantada nao conta retroativamente',()=>{
  const db=fixture();acquire(db);delivery(db,2,{at:START+1000});delivery(db,1,{at:START+2000});assert.equal(state(db).progress.count,1);assert.equal(state(db).progress.count,1);delivery(db,2,{at:START+3000});assert.equal(state(db).progress.count,2);db.sql.close();
 });
 await test('Antes da compra, antes do inicio, apos fim, futuro, rejeitadas e ID falso nao contam',()=>{
  const db=fixture();acquire(db,'alice',START+1000);
  delivery(db,1,{at:START-1});delivery(db,1,{at:START+999});delivery(db,1,{at:END});delivery(db,1,{at:AT+1});delivery(db,1,{at:START+1500,cargoOverride:'wrong_id'});delivery(db,1,{at:START+1600,rawExtra:{status:'cancelled'}});delivery(db,1,{at:START+1700,rawExtra:{audit:{admin_test_mode:true}}});
  assert.equal(state(db).progress.count,0);delivery(db,1,{at:START+1800});assert.equal(state(db).progress.count,1);db.sql.close();
 });
 await test('Limite inicial inclusivo e final exclusivo; recibos sem cidade invalidos',()=>{
  const db=fixture();acquire(db);delivery(db,1,{at:START,source:''});assert.equal(state(db).progress.count,0);delivery(db,1,{at:START});assert.equal(state(db,START).progress.count,1);delivery(db,2,{at:END-1});assert.equal(state(db,END+1000).progress.count,2);delivery(db,3,{at:END});assert.equal(state(db,END+2000).progress.count,2);db.sql.close();
 });
 await test('Historico longo sem limite de 100; desempate por ID',()=>{
  const db=fixture();acquire(db);for(let i=0;i<250;i++)delivery(db,1,{at:START+i,cargoOverride:'unrelated'});for(let i=1;i<=12;i++)delivery(db,i,{at:START+1000});assert.equal(state(db).progress.count,12);db.sql.close();
 });
 await test('Repeticao e reinicio nao duplicam etapas, ledger ou conquista',()=>{
  const file=fileURLToPath(new URL('./test-data/restart-'+randomUUID()+'.sqlite',import.meta.url));let db=fixture(file);acquire(db);for(let i=1;i<=12;i++){delivery(db,i);delivery(db,i)}state(db);const before=balance(db);for(let i=0;i<10;i++)state(db);assert.equal(balance(db),before);db.sql.close();db=wrap(new DatabaseSync(file));state(db);assert.equal(balance(db),before);assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM retrospectiva_2026_stages').get().n,12);assert.equal(db.sql.prepare("SELECT COUNT(*) n FROM eco_ledger WHERE kind='retrospectiva_stage_reward'").get().n,12);db.sql.close();
 });
 await test('Falha no ledger reverte credito, etapa e conquista atomicamente',()=>{
  const db=fixture();acquire(db);delivery(db,1);retro.ensureRetrospectivaSchema(db);const before=balance(db);db.sql.exec("CREATE TRIGGER test_fail BEFORE INSERT ON eco_ledger WHEN NEW.kind='retrospectiva_stage_reward' BEGIN SELECT RAISE(ABORT,'injected ledger failure');END;");assert.throws(()=>state(db),/injected/);assert.equal(balance(db),before);assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM retrospectiva_2026_stages').get().n,0);db.sql.exec('DROP TRIGGER test_fail');assert.equal(state(db).progress.count,1);assert.equal(balance(db),before+100000);db.sql.close();
 });
 await test('Transacao externa preservada; nenhuma entrega ou ranking alterado',()=>{
  const db=fixture();acquire(db);delivery(db,1);const deliveries=db.sql.prepare('SELECT * FROM deliveries').all(),profiles=db.sql.prepare('SELECT * FROM profiles').all();retro.ensureRetrospectivaSchema(db);const before=balance(db);db.sql.exec('BEGIN IMMEDIATE');state(db);db.sql.exec('ROLLBACK');assert.equal(balance(db),before);assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM retrospectiva_2026_stages').get().n,0);state(db);assert.deepEqual(db.sql.prepare('SELECT * FROM deliveries').all(),deliveries);assert.deepEqual(db.sql.prepare('SELECT * FROM profiles').all(),profiles);db.sql.close();
 });
 await test('Concorrencia SQLite: quatro conexoes, 40 consultas, somente 12000 Gold',async()=>{
  const file=fileURLToPath(new URL('./test-data/concurrent-'+randomUUID()+'.sqlite',import.meta.url));const db=fixture(file);acquire(db);for(let i=1;i<=12;i++)delivery(db,i);retro.ensureRetrospectivaSchema(db);const before=balance(db);await Promise.all(Array.from({length:4},()=>new Promise((resolve,reject)=>{const w=new Worker(new URL(import.meta.url),{workerData:{file}});w.once('error',reject);w.once('exit',code=>code?reject(Error('worker exit '+code)):resolve())})));assert.equal(balance(db)-before,1200000);assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM retrospectiva_2026_stages').get().n,12);db.sql.close();
 });
 await test('Sem distancia minima somente para proprietario e proxima carga; nao altera Natal/Islandia',()=>{
  const db=fixture();acquire(db);assert.equal(retro.retrospectivaDistanceExempt(db,'alice','bottle_water',AT,config),true);assert.equal(retro.retrospectivaDistanceExempt(db,'bob','bottle_water',AT,config),false);assert.equal(retro.retrospectivaDistanceExempt(db,'alice','beverages',AT,config),false);assert.equal(retro.retrospectivaDistanceExempt(db,'alice','bottle_water',END,config),false);assert.equal(retro.retrospectivaDistanceExempt(db,'alice','tractors',AT,config),false);db.sql.close();
 });
 await test('Compra Gold real do modulo, preco fixo, saldo insuficiente, replay e sem concessao automatica',()=>{
  clock=AT;const db=fixture();ensureEconomy(db);assert(!db.sql.prepare('SELECT 1 FROM eco_entitlements WHERE user=? AND product_id=?').get('biduzao',ID));const p=catalog(db).find(p=>p.id===ID);assert.equal(p.gold_units,2500000);assert.equal(p.cash_centavos,1000);const b={product_id:ID,currency:'gold',terms_accepted:true,op_id:randomUUID(),quoted_units:2500000},s={user:'alice',role:'driver'};const before=balance(db),a=economyAction(db,s,'purchase',b);assert(a.ok);assert.equal(balance(db),before-2500000);economyAction(db,s,'purchase',b);assert.equal(balance(db),before-2500000);assert.throws(()=>economyAction(db,s,'purchase',{...b,op_id:randomUUID()}),/already_owned/);db.sql.prepare("UPDATE eco_wallets SET gold_units=0 WHERE user='bob'").run();assert.throws(()=>economyAction(db,{user:'bob',role:'driver'},'purchase',{...b,op_id:randomUUID()}),/insufficient_balance/);assert(!db.sql.prepare('SELECT 1 FROM eco_entitlements WHERE user=? AND product_id=?').get('bob',ID));db.sql.close();
 });
 await test('Compra desabilitada antes da vigencia e apos encerramento pelo fluxo Gold',()=>{
  const db=fixture();for(const t of [START-1,END]){clock=t;assert(!catalog(db).some(p=>p.id===ID));assert.throws(()=>economyAction(db,{user:'alice',role:'driver'},'purchase',{product_id:ID,currency:'gold',terms_accepted:true,op_id:randomUUID()}),/product_not_found|not_started|closed/)}clock=AT;db.sql.close();
 });
 await test('Endpoints: sessao obrigatoria, usuario do token, cliente nao informa progresso',async()=>{
  clock=AT;const db=fixture();acquire(db);delivery(db,1);const env={DB:db},url='https://api.bidulog.com.br/api/eventos/retrospectiva/';const request=body=>new Request(url+'state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await worker.fetch(request({}),env,{})).status,401);assert.equal((await worker.fetch(request({token:'invalid'}),env,{})).status,401);
  let response=await worker.fetch(request({token:'alice-token',user:'bob',progress:{count:12},stages:config.stages}),env,{});assert.equal(response.status,200);let data=await response.json();assert.equal(data.progress.count,1);assert.equal(data.owned,true);
  response=await worker.fetch(request({token:'bob-token',user:'alice'}),env,{});data=await response.json();assert.equal(data.owned,false);assert.equal(data.progress.count,0);
  response=await worker.fetch(new Request(url+'config'),env,{});assert.equal(response.status,200);data=await response.json();assert.equal(data.event.id,ID);assert.equal(data.event.min_km,0);assert.equal(data.event.stages[5].cargo,'Leite de soja');assert.equal((await worker.fetch(new Request(url+'simulate'),env,{})).status,404);db.sql.close();
 });
 await test('Pix oficial simulado: preco R$10, somente Pix, assinatura, replay, compra e recibo validos',async()=>{
  clock=AT;const db=fixture(),c={enabled:true,mode:'production',accessToken:'TEST_TOKEN_ONLY_NOT_REAL_123456789',webhookSecret:'TEST_SECRET_ONLY_123456789',collectorId:'123'};let oid,pref;
  const fetchImpl=async(url,options={})=>{if(url.endsWith('/checkout/preferences')){const b=JSON.parse(options.body);assert.equal(b.items[0].unit_price,10);assert(b.payment_methods.excluded_payment_types.some(x=>x.id==='credit_card'));oid=b.external_reference;pref='pref-'+oid;return Response.json({id:pref,collector_id:123,init_point:'https://www.mercadopago.com.br/checkout/v1/redirect?pref_id='+pref})}if(url.endsWith('/v1/payments/101'))return Response.json({id:101,status:'approved',live_mode:true,collector_id:123,currency_id:'BRL',external_reference:oid,transaction_amount:10,date_approved:time(AT),payment_method_id:'pix',order:{id:'900'}});if(url.endsWith('/merchant_orders/900'))return Response.json({preference_id:pref,external_reference:oid,payments:[{id:101}]});throw Error('Unexpected provider request')};
  const handle=createMpIntegration(db,{exclusive:fn=>fn(),getConfig:()=>c,fetchImpl});const buy=method=>new Request('https://api.bidulog.com.br/api/mp/purchase',{method:'POST',headers:{Authorization:'Bearer alice-token','Content-Type':'application/json'},body:JSON.stringify({product_id:ID,payment_method:method,terms_accepted:true,op_id:randomUUID(),quoted_cash_centavos:1000})});
  assert.equal((await handle(buy('card'))).status,400);const before=balance(db),r=await handle(buy('pix'));assert.equal(r.status,200);assert((await r.json()).checkout_url);assert(!db.sql.prepare('SELECT 1 FROM eco_entitlements WHERE user=? AND product_id=?').get('alice',ID));
  const ts=String(Math.floor(AT/1000)),rid='test-request',v1=createHmac('sha256',c.webhookSecret).update('id:101;request-id:'+rid+';ts:'+ts+';').digest('hex');const webhook=(sig=v1)=>new Request('https://api.bidulog.com.br/webhooks/mercadopago?data.id=101',{method:'POST',headers:{'x-signature':'ts='+ts+',v1='+sig,'x-request-id':rid,'Content-Type':'application/json'},body:JSON.stringify({type:'payment',data:{id:'101'}})});
  assert.equal((await handle(webhook('0'.repeat(64)))).status,401);let out=await (await handle(webhook())).json();assert.equal(out.fulfilled,true);out=await (await handle(webhook())).json();assert.equal(out.duplicate,true);assert.equal(balance(db),before);assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM eco_entitlements WHERE product_id=?').get(ID).n,1);assert.equal(retro.retrospectivaState(db,'alice',AT,config).owned,true);assert.equal(retro.retrospectivaPaymentReason({id:ID},time(END),'pix',config),'retrospectiva_payment_outside_period');assert.equal(retro.retrospectivaPaymentReason({id:ID},time(AT),'credit_card',config),'retrospectiva_pix_required');db.sql.close();
 });
 }finally{
  globalThis.Date=RealDate;writeFileSync(configPath,original);
  const result={tested_at:new RealDate().toISOString(),passed:reports.filter(r=>r.status==='PASS').length,failed:reports.filter(r=>r.status==='FAIL').length,tests:reports};writeFileSync(new URL('./tests-result.json',import.meta.url),JSON.stringify(result,null,2));
 }
}

