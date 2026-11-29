import seed from '../data/attendee.json';
import {defaultPlan,type Tables} from './analytics';
import {database} from './database';
import type {InStatement} from '@libsql/client';

export const db = database;

export async function put(id:string,kind:string,payload:any) {
  await db().execute({sql:'INSERT INTO documents(id,kind,payload,updated) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated=excluded.updated',
    args:[id,kind,JSON.stringify(payload),new Date().toISOString()]});
}

export async function get(id:string) {
  const result = await db().execute({sql:'SELECT payload FROM documents WHERE id=?',args:[id]});
  return result.rows.length ? JSON.parse(String(result.rows[0].payload)) : null;
}

export async function list(kind:string) {
  const result = await db().execute({sql:'SELECT id,payload FROM documents WHERE kind=? ORDER BY updated ASC, rowid ASC',args:[kind]});
  return result.rows.map(row=>({...JSON.parse(String(row.payload)),id:String(row.id)}));
}

let initialized: Promise<void> | undefined;
export async function bootstrap() {
  initialized ??= initialize().catch(error=>{initialized=undefined;throw error;});
  return initialized;
}

async function initialize() {
  await db().batch([
    'CREATE TABLE IF NOT EXISTS documents (id TEXT PRIMARY KEY NOT NULL,kind TEXT NOT NULL,payload TEXT NOT NULL,updated TEXT NOT NULL)',
    'CREATE INDEX IF NOT EXISTS documents_kind ON documents(kind)',
  ],'write');
  if (await get('initialized')) return;
  const statements: InStatement[] = [];
  const now = new Date().toISOString();
  for (const [table,rows] of Object.entries(seed)) {
    for (let i=0;i<rows.length;i+=500) {
      statements.push({sql:'INSERT OR IGNORE INTO documents VALUES(?,?,?,?)',
        args:['source:'+table+':'+i,'source',JSON.stringify({table,rows:rows.slice(i,i+500)}),now]});
    }
  }
  // Bound request sizes. Retry is safe: existing chunks and saved edits are retained.
  for (let i=0;i<statements.length;i+=10) await db().batch(statements.slice(i,i+10),'write');
  await db().batch([
    {sql:'INSERT OR IGNORE INTO documents VALUES(?,?,?,?)',args:['plan','plan',JSON.stringify(defaultPlan),now]},
    {sql:'INSERT OR IGNORE INTO documents VALUES(?,?,?,?)',args:['initialized','meta','true',now]},
  ],'write');
}

export async function tables():Promise<Tables> {
  await bootstrap();
  const chunks = await list('source');
  const data: Tables = {};
  for (const chunk of chunks) (data[chunk.table]??=[]).push(...chunk.rows);
  for (const rows of Object.values(data)) rows.sort((a,b)=>a._row-b._row);
  return data;
}

export async function audit(action:string,details:any) {
  await put('audit:'+crypto.randomUUID(),'audit',{action,details,at:new Date().toISOString()});
}

export function validOrigin(req:Request) {
  const origin = req.headers.get('origin');
  const url = new URL(req.url);
  // Next's internal URL can differ from the public host behind Vercel's proxy.
  const publicHost = req.headers.get('host') || url.host;
  if (origin && origin !== url.origin && origin !== url.protocol+'//'+publicHost) throw Error('Cross-origin writes are not allowed');
}

