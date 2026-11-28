import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {LocalDatabase} from './stage/database.mjs';
import {createCentral} from './stage/host.mjs';
const root=new URL('./stage/',import.meta.url),configPath=new URL('./retrospectiva-2026/config.json',root),original=readFileSync(configPath,'utf8');
writeFileSync(configPath,JSON.stringify({...JSON.parse(original),enabled:true}));
try{
 const db=new LocalDatabase(':memory:');db.sql.exec(readFileSync(new URL('./schema.sql',root),'utf8'));db.sql.exec(readFileSync(new URL('./economy-schema.sql',root),'utf8'));
 db.sql.prepare('INSERT INTO accounts(user,role,created_at,updated_at) VALUES(?,?,?,?)').run('testdriver','driver','2026-01-01','2026-01-01');
 db.sql.prepare('INSERT INTO profiles(user,updated_at) VALUES(?,?)').run('testdriver','2026-01-01');
 db.sql.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(createHash('sha256').update('http-test-token').digest('hex'),'testdriver','2026-01-01','2027-02-01');
 for(let restart=0;restart<2;restart++){
  const {server}=createCentral(db);await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  try{const base='http://127.0.0.1:'+server.address().port;
   const health=await(await fetch(base+'/health')).json();assert(health.ok);assert.equal(health.mission_min_km,200);
   const cfg=await(await fetch(base+'/api/eventos/retrospectiva/config')).json();assert.equal(cfg.event.active,true);assert.equal(cfg.event.min_km,0);assert.equal(cfg.event.phase,'upcoming');assert.equal(cfg.event.purchase_available,false);
   assert.equal((await fetch(base+'/api/eventos/retrospectiva/state',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,401);
   const response=await fetch(base+'/api/eventos/retrospectiva/state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:'http-test-token',user:'biduzao',progress:{count:12}})});assert.equal(response.status,200);const state=await response.json();assert.equal(state.owned,false);assert.equal(state.progress.count,0);assert.equal(state.progress.stages.length,12);
   console.log('PASS HTTP real, autenticacao e endpoints apos inicializacao '+restart);
  }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
 }db.close();
}finally{writeFileSync(configPath,original)}
