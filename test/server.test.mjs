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

test('readiness hides database failures and never returns exception details',async t=>{
  const server=createSeditionServer({
    release:'safe-sha',
    databaseUrl:'postgresql://configured',
    checkDatabase:async()=>{throw new Error('password=do-not-expose');},
  });
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);
  const response=await fetch(`${base}/health/ready`);
  const body=await response.text();
  assert.equal(response.status,503);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  assert.equal(body,JSON.stringify({status:'not_ready',database:'unavailable'}));
  assert.doesNotMatch(body,/password|do-not-expose/);
});

test('unsupported methods fail closed and privacy handlers stay unmounted',async t=>{
  const server=createSeditionServer({release:'safe-sha',databaseUrl:''});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);

  const health=await fetch(`${base}/health/live`,{method:'POST'});
  assert.equal(health.status,405);
  assert.deepEqual(await health.json(),{error:'method_not_allowed'});
  assert.equal(health.headers.get('cache-control'),'no-store');

  const privacy=await fetch(`${base}/privacy/requests`,{
    method:'POST',
    headers:{'content-type':'application/json'},
    body:JSON.stringify({type:'access'}),
  });
  assert.equal(privacy.status,404);
  assert.deepEqual(await privacy.json(),{error:'not_found'});
  assert.equal(privacy.headers.get('cache-control'),'no-store');
});
