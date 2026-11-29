import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createClient} from '@libsql/client';

if(fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3000';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw Error('This mutating test requires a local test server.');
const headers={Authorization:'Basic '+Buffer.from('reviewer:'+process.env.APP_ACCESS_PASSWORD).toString('base64')};
const checks=[];
async function read(path='/api/state?date=2025-04-20') {
  const response=await fetch(base+path,{headers});
  assert.equal(response.status,200);
  return response.json();
}
async function post(body,extra={}) {
  const r=await fetch(base+'/api/mutate',{method:'POST',headers:{...headers,'Content-Type':'application/json',...extra},body:JSON.stringify(body)});
  return {status:r.status,data:await r.json()};
}

assert.equal((await fetch(base+'/api/state')).status,401);
assert.equal((await fetch(base+'/source/Attendee-Dataset.xlsx')).status,401);
checks.push('Unauthenticated API and source download blocked');
let s=await read();
assert.equal(s.snapshot.visitors,2050);assert.equal(s.snapshot.spend,274000);
assert.equal(s.forecast.base,3000);assert.equal(s.forecast.stretch,3600);
checks.push('Original counts, budget and forecast reconcile');
const pre=await read('/api/state?date=2025-04-11');assert.equal(pre.snapshot.visitors,0);assert.equal(pre.snapshot.cpva,null);
const person=await read('/api/state?date=2025-04-20&table=People&field=person_id&value=E0010');
assert.equal(person.rows[0].person_name,'Pallavi Joshi');assert.equal(person.rows[0]._row,11);
checks.push('Date snapshots and original workbook row provenance');

const query=await read('/api/state?date=2025-04-20&table=Daily%20Marketing&field=activity_id&value=AD-C01-0125');
const row=query.rows[0];
const change={type:'record',table:'Daily Marketing',row:row._row,recordId:row.activity_id,field:'marketing_spend_inr',value:row.marketing_spend_inr+1000};
try {
  assert.equal((await post(change)).status,200);
  s=await read();assert.equal(s.snapshot.spend,275000);assert.equal(s.snapshot.campaigns.find(c=>c.campaign_id==='C01').cpva,43000/390);
} finally {assert.equal((await post({...change,value:row.marketing_spend_inr})).status,200);}
checks.push('Persistent source edit recalculates metrics; original spend restored');

const id='proposal:vercel-qa-'+Date.now();
const db=createClient({url:process.env.TURSO_DATABASE_URL||'file:.local/campusfest.db'});
const task={title:'[QA] Verify Next.js persistence',campaignId:'C02',owner:'QA reviewer',due:'2026-12-07',status:'todo'};
await db.execute({sql:'INSERT INTO documents VALUES(?,?,?,?)',args:[id,'proposal',JSON.stringify({task,reason:'Local confirmation-path fixture, not a model-generated proposal.',status:'pending',date:'2025-04-20'}),new Date().toISOString()]});
const before=(await read()).tasks.length;
assert.equal((await post({type:'confirm',id,confirm:false})).status,400);
assert.equal((await read()).tasks.length,before);
assert.equal((await post({type:'confirm',id,confirm:true})).status,200);
assert.equal((await read()).tasks.length,before+1);
assert.equal((await post({type:'confirm',id,confirm:true})).status,400);
assert.equal((await read()).tasks.length,before+1);
assert.equal((await post({type:'task',id:'task:'+id,task:{...task,status:'done'}})).status,200);
checks.push('Confirmation creates exactly one durable task; duplicate rejected; QA task completed');

assert.equal((await post({...change,field:'person_id',value:'forbidden'})).status,400);
assert.equal((await post({type:'task',task},{Origin:'https://untrusted.example'})).status,400);
const unknown=await fetch(base+'/api/state?date=2025-04-20&table=People&field=age&value=20',{headers});assert.equal(unknown.status,400);
checks.push('Forbidden edits, cross-origin writes and missing fields rejected');

// A second connection reads the database independently of the web server.
assert.equal(JSON.parse((await db.execute({sql:'SELECT payload FROM documents WHERE id=?',args:['task:'+id]})).rows[0].payload).status,'done');
db.close();
checks.push('Separate database connection reads saved state');
fs.mkdirSync('.review',{recursive:true});
fs.writeFileSync('.review/integration.json',JSON.stringify({status:'passed',checks,taskId:'task:'+id},null,2));
console.log(JSON.stringify({status:'passed',checks},null,2));
