import {DatabaseSync,backup} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {ensureRetrospectivaSchema} from './stage/retrospectiva-event.js';

const quote=s=>'"'+String(s).replaceAll('"','""')+'"';
function snapshot(sql,only=null){
 const result={};
 for(const {name}of sql.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()){
  if(only&&!only.includes(name))continue;
  const columns=sql.prepare('PRAGMA table_info('+quote(name)+')').all();
  const order=columns.filter(c=>c.pk).sort((a,b)=>a.pk-b.pk).map(c=>c.name);if(!order.length)order.push(...columns.map(c=>c.name));
  const hash=createHash('sha256');let count=0;
  for(const row of sql.prepare('SELECT * FROM '+quote(name)+' ORDER BY '+order.map(quote).join(',')).iterate()){
   hash.update(JSON.stringify(row,(_,v)=>typeof v==='bigint'?v.toString():v)+'\n');count++;
  }result[name]={rows:count,sha256:hash.digest('hex')};
 }return result;
}
const [action,dbPath,dest]=process.argv.slice(2);
if(action==='backup'){
 mkdirSync(dest,{recursive:true});const source=new DatabaseSync(dbPath,{readOnly:true});source.exec('PRAGMA busy_timeout=10000;');
 // Hold a read snapshot in WAL mode: telemetry on other connections must not
 // continually restart the online backup of this large production database.
 source.exec('BEGIN');source.prepare('SELECT COUNT(*) n FROM sqlite_master').get();
 let last=0;
 await backup(source,join(dest,'central.sqlite'),{rate:8192,progress:({remainingPages,totalPages})=>{
  if(Date.now()-last>5000){console.log(JSON.stringify({backup_percent:Math.round((totalPages-remainingPages)/totalPages*100)}));last=Date.now()}
 }});source.exec('ROLLBACK');source.close();
 console.log('Backup copiado; verificando integridade SQLite e tabelas.');
 const copy=new DatabaseSync(join(dest,'central.sqlite'),{readOnly:true});
 const quick=copy.prepare('PRAGMA quick_check').all();if(quick.some(r=>r.quick_check!=='ok'))throw Error('SQLite backup integrity check failed');
 const tables=snapshot(copy);copy.close();writeFileSync(join(dest,'database-before.json'),JSON.stringify(tables,null,2));
 console.log(JSON.stringify({ok:true,backup:join(dest,'central.sqlite'),quick_check:'ok',tables:Object.keys(tables).length}));
}else if(action==='migrate'||action==='migrate-critical'){
 const sql=new DatabaseSync(dbPath);sql.exec('PRAGMA busy_timeout=10000; BEGIN IMMEDIATE;');
 const only=action==='migrate-critical'?['accounts','profiles','deliveries','eco_wallets','eco_ledger','work_completed','routes_completed','eco_entitlements','eco_orders','meta','audit']:null;
 try{const before=snapshot(sql,only);ensureRetrospectivaSchema({sql});const after=snapshot(sql,only);
  for(const name of Object.keys(before))if(JSON.stringify(before[name])!==JSON.stringify(after[name]))throw Error('Existing table changed: '+name);
  sql.exec('COMMIT');const result={ok:true,preserved_tables:Object.keys(before).length,new_tables:Object.keys(after).filter(n=>!Object.hasOwn(before,n)),existing_rows_unchanged:true,before,after};
  if(dest)writeFileSync(dest,JSON.stringify(result,null,2));console.log(JSON.stringify({ok:true,preserved_tables:result.preserved_tables,new_tables:result.new_tables,existing_rows_unchanged:true}));
 }catch(e){sql.exec('ROLLBACK');throw e}finally{sql.close()}
}else throw Error('Expected backup or migrate action');
