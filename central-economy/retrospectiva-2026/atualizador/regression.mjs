import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,writeFileSync} from 'node:fs';
import before from './live/worker.js';
import after from './stage/worker.js';
import {catalog as beforeCatalog} from './live/economy-official.js';
import {catalog as afterCatalog} from './stage/economy-official.js';
const roots=['live','stage'];
function fixture(root){const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('./'+root+'/schema.sql',import.meta.url),'utf8'));sql.exec(readFileSync(new URL('./'+root+'/economy-schema.sql',import.meta.url),'utf8'));sql.exec("INSERT INTO accounts(user,role,created_at,updated_at) VALUES('regression','driver','2026-01-01','2026-01-01'); INSERT INTO profiles(user,updated_at) VALUES('regression','2026-01-01');");return {sql,prepare(query){let values;return {bind(...v){values=v;return this},async first(){return sql.prepare(query).get(...values)},async all(){return {results:sql.prepare(query).all(...values)}},async run(){return {meta:{changes:sql.prepare(query).run(...values).changes}}}}}}}
const base=fixture('live'),staged=fixture('stage');
for(const path of ['/health','/api/public/version','/api/eventos/natal/config','/api/eventos/islandia/config']){
 const a=await (await before.fetch(new Request('https://api.bidulog.com.br'+path),{DB:base},{})).json();
 const b=await (await after.fetch(new Request('https://api.bidulog.com.br'+path),{DB:staged},{})).json();delete a.time;delete b.time;assert.deepEqual(b,a);console.log('PASS resposta preservada '+path);
}
assert.deepEqual(afterCatalog(staged).filter(p=>p.id!=='event_retrospectiva_2026'),beforeCatalog(base));console.log('PASS catalogo existente e precos preservados');
const oldSource=readFileSync(new URL('./live/worker.js',import.meta.url),'utf8'),newSource=readFileSync(new URL('./stage/worker.js',import.meta.url),'utf8');assert(oldSource.includes('const MIN_KM=200;')&&newSource.includes('const MIN_KM=200;'));assert(newSource.includes('(natalExempt||retrospectivaExempt)&&planned<missionMinimumKm(m,f)'));console.log('PASS minimo global preservado e excecao da retrospectiva isolada');base.sql.close();staged.sql.close();
