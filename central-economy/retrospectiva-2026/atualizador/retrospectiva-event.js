import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';

export const RETROSPECTIVA_ID='event_retrospectiva_2026';
export const RETROSPECTIVA_ACHIEVEMENT='lenda_das_estradas_2026';
const parse=v=>{try{return typeof v==='object'&&v?v:JSON.parse(v||'{}')}catch{return {}}};
const fail=(status,code)=>{throw Object.assign(Error(code),{status})};
const iso=v=>typeof v==='string'&&/(Z|[+-]\d\d:\d\d)$/.test(v)&&Number.isFinite(Date.parse(v));
export function readRetrospectivaConfig(){
 try{const c=JSON.parse(readFileSync(new URL('./retrospectiva-2026/config.json',import.meta.url),'utf8').replace(/^\uFEFF/,''));if(c&&typeof c==='object'&&!Array.isArray(c))return c}catch{}
 // A missing/corrupt seasonal configuration must never break the existing shop
 // or normal telemetry. Fail closed for this event alone.
 return {id:RETROSPECTIVA_ID,title:'Retrospectiva BiduLog 2026',enabled:false,starts_at:'2026-12-01T03:00:00Z',ends_at_exclusive:'2027-01-01T03:00:00Z',gold_units:2500000,cash_centavos:1000,reward_gold_units:100000,goal:12,sequential:true,stages:[],configuration_error:'unreadable_config'};
}
export function validateRetrospectivaConfig(c){
 const errors=[];
 if(c?.id!==RETROSPECTIVA_ID)errors.push('invalid_event_id');
 if(!iso(c?.starts_at)||c.starts_at!=='2026-12-01T03:00:00Z')errors.push('invalid_start');
 if(!iso(c?.ends_at_exclusive)||c.ends_at_exclusive!=='2027-01-01T03:00:00Z')errors.push('invalid_end');
 if(c?.gold_units!==2500000||c?.cash_centavos!==1000||c?.reward_gold_units!==100000||c?.goal!==12||c?.sequential!==true)errors.push('invalid_rules');
 if(!Array.isArray(c?.stages)||c.stages.length!==12)errors.push('invalid_stages');
 const ids=new Set();
 for(const [i,s]of(Array.isArray(c?.stages)?c.stages:[]).entries()){
  if(!s||typeof s!=='object'){errors.push('invalid_stage_'+(i+1));continue}
  if(s.month!==i+1||!s.cargo||!Array.isArray(s.cargo_ids)||!s.cargo_ids.length)errors.push('invalid_stage_'+(i+1));
  for(const id of Array.isArray(s.cargo_ids)?s.cargo_ids:[]){if(typeof id!=='string'||!/^[a-z0-9_]+$/.test(id)||ids.has(id))errors.push('invalid_or_repeated_cargo_id_'+id);ids.add(id)}
 }
 return errors;
}
export function retrospectivaConfig(at=Date.now(),c=readRetrospectivaConfig()){
 const errors=validateRetrospectivaConfig(c),ready=c.enabled===true&&errors.length===0;
 const phase=!ready?'disabled':at<Date.parse(c.starts_at)?'upcoming':at<Date.parse(c.ends_at_exclusive)?'active':'closed';
 return {...c,active:ready,integration_ready:ready,phase,purchase_available:phase==='active',min_km:0,price_gold:25000,price_brl:10,total_reward_gold:12000,achievement:{id:RETROSPECTIVA_ACHIEVEMENT,title:'Lenda das Estradas 2026'},server_time:new Date(at).toISOString(),validation_errors:errors};
}
export function retrospectivaProducts(at=Date.now(),c=readRetrospectivaConfig()){
 const event=retrospectivaConfig(at,c);
 return [{id:RETROSPECTIVA_ID,kind:'event',title:c.title,description:'12 cargas em ordem cronológica, sem distância mínima e sem restrição de cidades. 1.000 Gold por etapa; 12.000 Gold no total. Válido de 01/12/2026 a 31/12/2026 (Brasília).',gold_units:2500000,cash_centavos:1000,bcoin_units:0,active:event.purchase_available,starts_at:c.starts_at,ends_at:c.ends_at_exclusive}];
}
export function assertRetrospectivaPurchase(product,at=Date.now(),c=readRetrospectivaConfig()){
 if(product?.id!==RETROSPECTIVA_ID)return;
 const event=retrospectivaConfig(at,c);
 if(!event.active)fail(409,'retrospectiva_disabled');
 if(event.phase==='upcoming')fail(409,'retrospectiva_not_started');
 if(event.phase==='closed')fail(409,'retrospectiva_closed');
}
export function retrospectivaPaymentReason(product,approvedAt,method,c=readRetrospectivaConfig()){
 if(product?.id!==RETROSPECTIVA_ID)return null;
 const t=Date.parse(approvedAt||'');
 if(!Number.isFinite(t))return 'retrospectiva_approval_time_missing';
 if(!retrospectivaConfig(t,c).purchase_available)return 'retrospectiva_payment_outside_period';
 return method==='pix'?null:'retrospectiva_pix_required';
}
export function ensureRetrospectivaSchema(db){db.sql.exec(`
 CREATE TABLE IF NOT EXISTS retrospectiva_2026_stages(
 event_id TEXT NOT NULL,user TEXT NOT NULL,month INTEGER NOT NULL CHECK(month BETWEEN 1 AND 12),
 delivery_id INTEGER NOT NULL,completed_at TEXT NOT NULL,source_city TEXT NOT NULL,destination_city TEXT NOT NULL,
 source_city_id TEXT NOT NULL DEFAULT '',destination_city_id TEXT NOT NULL DEFAULT '',cargo_id TEXT NOT NULL,
 reward_gold_units INTEGER NOT NULL CHECK(reward_gold_units=100000),
 PRIMARY KEY(event_id,user,month),UNIQUE(event_id,user,delivery_id));
 CREATE INDEX IF NOT EXISTS retrospectiva_2026_user ON retrospectiva_2026_stages(user,event_id,month);
 `)}
function owned(db,user){
 return db.sql.prepare(`SELECT e.acquired_at FROM eco_entitlements e JOIN eco_orders o ON o.id=e.source
 WHERE e.user=? AND e.product_id=? AND o.user=e.user AND o.product_id=e.product_id
 AND o.status='fulfilled' AND (o.currency='gold' OR (o.currency='mercadopago' AND o.payment_id LIKE 'mp:%'))`).get(user,RETROSPECTIVA_ID);
}
function atomic(db,fn){
 const outer=db.sql.isTransaction;db.sql.exec(outer?'SAVEPOINT retrospectiva_2026':'BEGIN IMMEDIATE');
 try{const result=fn();db.sql.exec(outer?'RELEASE retrospectiva_2026':'COMMIT');return result}
 catch(e){db.sql.exec(outer?'ROLLBACK TO retrospectiva_2026; RELEASE retrospectiva_2026':'ROLLBACK');throw e}
}
export function retrospectivaCargoId(row){
 const r=parse(row?.raw_json);return String(r.cargo_identity?.cargo_id_raw||r.cargo_identity?.cargo_id||r.mission?.cargo_id||r.cargo_id||'').trim().toLowerCase().replace(/^cargo\./,'');
}
function eligible(row,c,acquired,at){
 const t=Date.parse(row.delivered_at),raw=parse(row.raw_json),m=raw.mission||{};
 if(!Number.isSafeInteger(row.id)||row.id<1||!Number.isFinite(t)||t<Date.parse(c.starts_at)||t>=Date.parse(c.ends_at_exclusive)||t<Date.parse(acquired)||t>at)return false;
 if(!String(row.source||'').trim()||!String(row.destination||'').trim()||['—','-'].includes(row.source)||['—','-'].includes(row.destination))return false;
 if(row.distance_km===null||!Number.isFinite(Number(row.distance_km))||Number(row.distance_km)<0)return false;
 if(raw.audit?.admin_test_mode===true||m.job_kind==='bus_job'||[raw.completed,raw.delivered,row.completed,row.delivered].some(v=>v===false||v===0))return false;
 if([raw.state,raw.status,m.state,row.state,row.status].some(v=>['cancelled','canceled','rejected','failed','pending','assigned'].includes(String(v||'').toLowerCase())))return false;
 return true;
}
function saved(db,user){return db.sql.prepare('SELECT * FROM retrospectiva_2026_stages WHERE event_id=? AND user=? ORDER BY month').all(RETROSPECTIVA_ID,user)}
function grantStage(db,user,month,at){
 const reference=RETROSPECTIVA_ID+':stage:'+month;
 if(db.sql.prepare("SELECT 1 FROM eco_ledger WHERE user=? AND kind='retrospectiva_stage_reward' AND reference=?").get(user,reference))throw Error('retrospectiva_ledger_without_stage');
 db.sql.prepare('INSERT OR IGNORE INTO eco_wallets(user,updated_at) VALUES(?,?)').run(user,at);
 const w=db.sql.prepare('SELECT gold_units FROM eco_wallets WHERE user=?').get(user),balance=w.gold_units+100000;
 if(!Number.isSafeInteger(balance)||balance<0)throw Error('retrospectiva_balance_invalid');
 db.sql.prepare('UPDATE eco_wallets SET gold_units=?,updated_at=? WHERE user=?').run(balance,at,user);
 db.sql.prepare('INSERT INTO eco_ledger VALUES(?,?,?,?,?,?,?,?,?)').run(randomUUID(),user,'retrospectiva_stage_reward','gold',100000,balance,reference,at,JSON.stringify({event_id:RETROSPECTIVA_ID,month}));
}
function achievement(db,user,rows){
 if(rows.length!==12)return;
 const t=rows[11].completed_at;
 db.sql.prepare('INSERT OR IGNORE INTO meta(key,value) VALUES(?,?)').run('achievement:'+user+':'+RETROSPECTIVA_ACHIEVEMENT,JSON.stringify({id:RETROSPECTIVA_ACHIEVEMENT,eventId:RETROSPECTIVA_ID,title:'Lenda das Estradas 2026',description:'Concluiu as 12 etapas da Retrospectiva BiduLog 2026.',kind:'event',medal:'🏆',xp:0,gold:0,progress:12,goal:12,completedAt:Date.parse(t),unlocked:true,unlocked_at:t}));
}
export function retrospectivaState(db,user,at=Date.now(),c=readRetrospectivaConfig()){
 const event=retrospectivaConfig(at,c);ensureRetrospectivaSchema(db);
 const e=owned(db,user);
 if(e&&event.active&&Number.isFinite(Date.parse(e.acquired_at))&&at>=Date.parse(c.starts_at))atomic(db,()=>{
  let rows=saved(db,user);
  if(rows.some((r,i)=>r.month!==i+1))throw Error('retrospectiva_noncontiguous_progress');
  let count=rows.length,last=rows.at(-1);
  const deliveries=db.sql.prepare(`SELECT id,source,destination,distance_km,delivered_at,raw_json FROM deliveries
   WHERE user=? AND julianday(delivered_at)>=julianday(?) AND julianday(delivered_at)>=julianday(?)
   AND julianday(delivered_at)<julianday(?) AND julianday(delivered_at)<=julianday(?)
   ORDER BY julianday(delivered_at),id`).all(user,c.starts_at,e.acquired_at,c.ends_at_exclusive,new Date(at).toISOString());
  for(const row of deliveries){
   if(count===12)break;
   if(last&&(Date.parse(row.delivered_at)<Date.parse(last.completed_at)||(Date.parse(row.delivered_at)===Date.parse(last.completed_at)&&row.id<=last.delivery_id)))continue;
   if(!eligible(row,c,e.acquired_at,at))continue;
   const id=retrospectivaCargoId(row);if(!c.stages[count].cargo_ids.includes(id))continue;
   const raw=parse(row.raw_json),m=raw.mission||{},month=count+1;
   const inserted=db.sql.prepare('INSERT OR IGNORE INTO retrospectiva_2026_stages VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(RETROSPECTIVA_ID,user,month,row.id,row.delivered_at,row.source,row.destination,String(m.source_city_id||''),String(m.destination_city_id||''),id,100000).changes;
   if(!inserted)throw Error('retrospectiva_stage_conflict');
   grantStage(db,user,month,new Date(at).toISOString());
   count++;last={completed_at:row.delivered_at,delivery_id:row.id};
  }
  achievement(db,user,saved(db,user));
 });
 const rows=saved(db,user),stages=c.stages.map(s=>{const r=rows.find(r=>r.month===s.month);return {...s,completed:!!r,delivery_id:r?.delivery_id||null,completed_at:r?.completed_at||null,source_city:r?.source_city||null,destination_city:r?.destination_city||null,source_city_id:r?.source_city_id||null,destination_city_id:r?.destination_city_id||null,reward_gold:r?1000:0}});
 return {ok:true,event,owned:!!e,acquired_at:e?.acquired_at||null,progress:{count:rows.length,goal:12,completed:rows.length===12,reward_gold:rows.length*1000,stages}};
}
export function retrospectivaDistanceExempt(db,user,cargoId,at=Date.now(),c=readRetrospectivaConfig()){
 const event=retrospectivaConfig(at,c);if(event.phase!=='active')return false;
 const e=owned(db,user);if(!e||Date.parse(e.acquired_at)>at)return false;
 ensureRetrospectivaSchema(db);const count=saved(db,user).length;
 return count<12&&c.stages[count].cargo_ids.includes(String(cargoId||'').trim().toLowerCase().replace(/^cargo\./,''));
}
