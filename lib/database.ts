import {createClient, type Client} from '@libsql/client';
import {mkdirSync} from 'node:fs';

let client: Client | undefined;

export function databaseConfig(values: Record<string,string|undefined>) {
  const hosted = Boolean(values.VERCEL);
  const url = values.TURSO_DATABASE_URL?.trim() || (hosted ? '' : 'file:.local/campusfest.db');
  const local = url.startsWith('file:');
  if (!url || (hosted && local)) {
    throw Error('Configure TURSO_DATABASE_URL with a hosted database before deploying on Vercel. Local files cannot preserve deployment data.');
  }
  if (!local && !/^https:\/\/|^libsql:\/\//.test(url)) throw Error('Unsupported database URL.');
  const authToken = values.TURSO_AUTH_TOKEN?.trim();
  if (!local && !authToken) throw Error('Configure the server-side TURSO_AUTH_TOKEN for the hosted database.');
  return {url,authToken};
}

export function database() {
  if (!client) {
    const config = databaseConfig(process.env);
    if (config.url === 'file:.local/campusfest.db') mkdirSync('.local',{recursive:true});
    client = createClient(config);
  }
  return client;
}

export function storageError(error: unknown) {
  // Database errors can contain connection details. Never send those to clients.
  if (error && typeof error === 'object' && 'code' in error) return 'The database request failed. Check the server-side database connection and retry.';
  return error instanceof Error ? error.message : 'The request could not be completed.';
}

