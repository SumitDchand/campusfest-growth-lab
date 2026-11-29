import {storageError} from '../../../lib/database';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
import {tables,get,list} from '../../../lib/store';
import {snapshot,forecast,queryRecords} from '../../../lib/analytics';
import {aiConfig} from '../../../lib/ai-config';
export async function GET(req:Request){try{const q=new URL(req.url).searchParams,date=q.get('date')||'2025-04-20',t=await tables();if(q.has('table'))return Response.json(queryRecords(t,{table:q.get('table')!,field:q.get('field')||undefined,value:q.get('value')||undefined,limit:50},date)); const plan=await get('plan'),config=aiConfig(process.env);return Response.json({snapshot:snapshot(t,date),plan,forecast:forecast(plan),tasks:await list('task'),campaignSettings:await list('campaign'),messages:(await list('message')).slice(-40),proposals:(await list('proposal')).filter(p=>p.status==='pending'),audit:(await list('audit')).slice(-15).reverse(),aiReady:Boolean(config.apiKey),aiProvider:config.provider,aiModel:config.model,schema:Object.fromEntries(Object.entries(t).map(([k,v])=>[k,{rows:v.length,fields:Object.keys(v[0]||{})}]))});}catch(e){return Response.json({error:storageError(e)},{status:400});}}
