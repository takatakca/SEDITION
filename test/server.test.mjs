import test from 'node:test';
import assert from 'node:assert/strict';
import {createSeditionServer} from '../server/app.mjs';

async function listen(server){
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const {port}=server.address();
  return `http://127.0.0.1:${port}`;
}

test('serves landing and health with release proof',async t=>{
  let databaseReady=true;
  const server=createSeditionServer({release:'test-sha',databaseUrl:'postgresql://configured',checkDatabase:async()=>databaseReady});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);

  let response=await fetch(`${base}/health/live`);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('x-sedition-release'),'test-sha');
  assert.deepEqual(await response.json(),{status:'ok'});

  response=await fetch(`${base}/health/version`);
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{release:'test-sha'});

  response=await fetch(`${base}/health/ready`);
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{status:'ready',database:'ok'});

  databaseReady=false;
  response=await fetch(`${base}/health/ready`);
  assert.equal(response.status,503);
  assert.deepEqual(await response.json(),{status:'not_ready',database:'unavailable'});

  response=await fetch(`${base}/`);
  assert.equal(response.status,200);
  assert.match(await response.text(),/SEDITION/);
  assert.match(response.headers.get('content-security-policy'),/connect-src 'none'/);

  response=await fetch(`${base}/privacy/requests`);
  assert.equal(response.status,404);
});

test('readiness is closed when PostgreSQL is not configured',async t=>{
  const server=createSeditionServer({release:'test-sha',databaseUrl:''});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);
  const response=await fetch(`${base}/health/ready`);
  assert.equal(response.status,503);
  assert.deepEqual(await response.json(),{status:'not_ready',database:'not_configured'});
});
