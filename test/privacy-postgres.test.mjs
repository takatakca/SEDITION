import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {createRegistry} from '../server/privacy-registry.mjs';
test('real PostgreSQL migration and registry isolation',async()=>{
 const url=process.env.SEDITION_TEST_DATABASE_URL;
 assert.ok(url,'Dedicated test database required');
 const parsed=new URL(url);
 assert.equal(parsed.hostname,'127.0.0.1');
 assert.equal(parsed.pathname,'/sedition_test');
 const db=new pg.Client({connectionString:url});
 await db.connect();
 try{
 await db.query('BEGIN');
 await db.query('CREATE TEMP TABLE privacy_test_guard (id int)');
 await db.query('CREATE SCHEMA privacy_integration');
 await db.query('SET LOCAL search_path TO privacy_integration');
 await db.query(await readFile(new URL('../server/migrations/001_privacy.sql',import.meta.url),'utf8'));
 await db.query(await readFile(new URL('../server/migrations/002_privacy_audit.sql',import.meta.url),'utf8'));
 const a={verified:true,tenant:'a',subject:'one'};
 const r=createRegistry(db,{enabled:true});
 await assert.rejects(createRegistry(db).submit(a,'access'),/disabled/);
 await assert.rejects(r.submit({...a,verified:false},'access'),/unauthorized/);
 await assert.rejects(r.submit(a,'invalid'),/invalid_type/);
 for(const kind of ['access','correction','withdrawal','deletion']){
 const row=await r.submit(a,kind);
 assert.equal(row.kind,kind);
 assert.equal(row.status,'received');
 assert.equal((await r.get(a,row.id)).id,row.id);
 assert.equal(await r.get({...a,tenant:'b'},row.id),null);
 assert.equal(await r.get({...a,subject:'two'},row.id),null);
 assert.equal(row.due_at-row.received_at,30*86400000);
 }
 assert.equal(Number((await db.query('SELECT count(*) FROM privacy_requests')).rows[0].count),4);
 for(const table of ['privacy_audit','privacy_outbox']) assert.equal(Number((await db.query('SELECT count(*) FROM '+table)).rows[0].count),4);
 await db.query('SAVEPOINT failure_test');
 await db.query("ALTER TABLE privacy_audit ADD CONSTRAINT reject_new CHECK (event <> 'privacy_received') NOT VALID");
 await assert.rejects(r.submit(a,'access'));
 await db.query('ROLLBACK TO SAVEPOINT failure_test');
 assert.equal(Number((await db.query('SELECT count(*) FROM privacy_requests')).rows[0].count),4);
 }finally{try{await db.query('ROLLBACK')}finally{await db.end()}}
});
