// Uses two real Gemini requests. Run deliberately; free-tier quota still applies.
import assert from 'node:assert/strict';
import fs from 'node:fs';
if(fs.existsSync('.env.local'))process.loadEnvFile('.env.local');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3000';
const headers={'Content-Type':'application/json',Authorization:'Basic '+Buffer.from('reviewer:'+process.env.APP_ACCESS_PASSWORD).toString('base64')};
const state=async()=>{
  const r=await fetch(base+'/api/state?date=2025-04-20',{headers});
  assert.equal(r.status,200);return r.json();
};
const report={status:'running',runtime:'Next.js Node server',database:'local libSQL file',checks:[],conversations:[]};
const record=(name)=>report.checks.push({name,result:'passed'});
async function ask(message){
  const response=await fetch(base+'/api/chat',{method:'POST',headers,body:JSON.stringify({message,date:'2025-04-20'}),signal:AbortSignal.timeout(65000)});
  const data=await response.json();
  if(response.status!==200)throw Error('AI request returned '+response.status+': '+(data.code||'unavailable'));
  report.conversations.push({message,...data});return data;
}
try {
  const before=await state();assert.equal(before.aiProvider,'gemini');assert.equal(before.aiReady,true);
  const answer=await ask('Use performance for 2025-04-20 to compare Paid Social and College Partnerships by verified visitors and cost per visitor. Then use propose_task to draft one task: title "[QA] Review paid-social conversion", campaign C02, owner QA reviewer, due 2026-12-07. Do not execute it. Keep the answer concise.');
  const evidence=answer.evidence.find(e=>e.tool==='performance');assert.ok(evidence);
  const paid=evidence.result.campaigns.find(c=>c.campaign_id==='C02');const college=evidence.result.campaigns.find(c=>c.campaign_id==='C04');
  assert.equal(paid.attendees,340);assert.equal(college.attendees,385);assert.equal(paid.cpva,93000/340);assert.equal(college.cpva,31000/385);
  record('Real Gemini performance tool matches current database calculations');
  const proposal=answer.evidence.find(e=>e.tool==='propose_task')?.result;assert.ok(proposal?.id);
  assert.equal((await state()).tasks.length,before.tasks.length);record('Model proposes a task without executing it');
  const followup=await ask('For those same two campaigns, what are the average ages? Only use fields actually present in the source and explain any limitation.');
  assert.match(followup.text,/not|unavailable|cannot|missing|doesn.t|no age/i);record('Follow-up acknowledges missing demographic data');
  // This is an authorized QA confirmation via the same endpoint used by the UI.
  const confirmed=await fetch(base+'/api/mutate',{method:'POST',headers,body:JSON.stringify({type:'confirm',id:proposal.id,confirm:true})});assert.equal(confirmed.status,200);
  const after=await state();assert.equal(after.tasks.length,before.tasks.length+1);const task=after.tasks.find(t=>t.id==='task:'+proposal.id);assert.ok(task);
  const again=await fetch(base+'/api/mutate',{method:'POST',headers,body:JSON.stringify({type:'confirm',id:proposal.id,confirm:true})});assert.equal(again.status,400);
  const done=await fetch(base+'/api/mutate',{method:'POST',headers,body:JSON.stringify({type:'task',id:task.id,task:{...task,status:'done'}})});assert.equal(done.status,200);
  record('Explicit confirmation persists exactly one task; duplicate rejected; QA task completed');
  report.status='passed';
} catch(error){report.status='failed';report.failure=error.message;process.exitCode=1;}
fs.mkdirSync('.review',{recursive:true});fs.writeFileSync('.review/live-gemini.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({status:report.status,checks:report.checks,failure:report.failure},null,2));
