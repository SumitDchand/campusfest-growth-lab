import test from 'node:test';
import assert from 'node:assert/strict';
import {databaseConfig,storageError} from '../lib/database.ts';
import {hasAccess} from '../lib/access.ts';

test('Vercel rejects missing or ephemeral file storage',()=>{
  assert.throws(()=>databaseConfig({VERCEL:'1'}),/hosted database/);
  assert.throws(()=>databaseConfig({VERCEL:'1',TURSO_DATABASE_URL:'file:/tmp/demo.db'}),/hosted database/);
  assert.throws(()=>databaseConfig({VERCEL:'1',TURSO_DATABASE_URL:'libsql://example.turso.io'}),/TURSO_AUTH_TOKEN/);
});
test('local development can persist to a file; hosted DB uses explicit secrets',()=>{
  assert.equal(databaseConfig({}).url,'file:.local/campusfest.db');
  assert.deepEqual(databaseConfig({VERCEL:'1',TURSO_DATABASE_URL:'libsql://example.turso.io',TURSO_AUTH_TOKEN:'test-token'}),{url:'libsql://example.turso.io',authToken:'test-token'});
});
test('reviewer access checks both identity and password; missing credentials fail closed',()=>{
  const basic=value=>'Basic '+Buffer.from(value).toString('base64');
  assert.equal(hasAccess(basic('reviewer:correct-password'),'correct-password'),true);
  assert.equal(hasAccess(basic('reviewer:wrong-password'),'correct-password'),false);
  assert.equal(hasAccess(basic('owner:correct-password'),'correct-password'),false);
  assert.equal(hasAccess(null,'correct-password'),false);
  assert.equal(hasAccess('Basic !!!','correct-password'),false);
});
test('database failures do not expose connection tokens',()=>{
  const error=Object.assign(Error('libsql://private.example?authToken=secret'),{code:'AUTH_FAILED'});
  assert.equal(storageError(error).includes('secret'),false);
});
