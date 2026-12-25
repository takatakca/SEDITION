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

test('concurrent readiness observers share one pending database check',{timeout:2000},async t=>{
  let finishCheck;
  let currentCheck=new Promise(resolve=>{finishCheck=resolve;});
  let checks=0;
  const server=createSeditionServer({
    release:'safe-sha',
    databaseUrl:'postgresql://configured',
    checkDatabase:()=>{
      checks++;
      return currentCheck;
    },
  });
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);

  let requests=0;
  const bothRequests=new Promise(resolve=>{
    server.on('request',()=>{
      if(++requests===2)resolve();
    });
  });
  const observations=Promise.all([
    fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(1000)}),
    fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(1000)}),
  ]);
  await bothRequests;
  finishCheck(true);
  const [first,second]=await observations;
  assert.equal(first.status,200);
  assert.equal(second.status,200);
  assert.deepEqual(await first.json(),{status:'ready',database:'ok'});
  assert.deepEqual(await second.json(),{status:'ready',database:'ok'});
  assert.equal(checks,1);

  currentCheck=Promise.resolve(false);
  const next=await fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(1000)});
  assert.equal(next.status,503);
  assert.deepEqual(await next.json(),{status:'not_ready',database:'unavailable'});
  assert.equal(checks,2);
});

test('readiness times out a paused database check and can recover on the next request',{timeout:2000},async t=>{
  let finishFirstCheck;
  let signalFirstCheck;
  const firstCheckStarted=new Promise(resolve=>{signalFirstCheck=resolve;});
  const pendingCheck=new Promise(resolve=>{finishFirstCheck=resolve;});
  let checks=0;
  const server=createSeditionServer({
    release:'safe-sha',
    databaseUrl:'postgresql://configured',
    readinessTimeoutMs:75,
    checkDatabase:()=>{
      checks++;
      if(checks!==1)return true;
      signalFirstCheck();
      return pendingCheck;
    },
  });
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);
  const firstRequest=fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(1000)});
  firstRequest.catch(()=>{});
  await firstCheckStarted;
  const live=await fetch(`${base}/health/live`,{signal:AbortSignal.timeout(1000)});
  assert.equal(live.status,200);
  assert.deepEqual(await live.json(),{status:'ok'});

  const timedOut=await firstRequest;
  assert.equal(timedOut.status,503);
  assert.equal(timedOut.headers.get('cache-control'),'no-store');
  assert.equal(timedOut.headers.get('x-sedition-release'),'safe-sha');
  assert.deepEqual(await timedOut.json(),{status:'not_ready',database:'unavailable'});

  const stillPending=await fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(1000)});
  assert.equal(stillPending.status,503);
  assert.deepEqual(await stillPending.json(),{status:'not_ready',database:'unavailable'});
  assert.equal(checks,1,'timeout must not release the pending database check');

  finishFirstCheck(true);
  const recovered=await fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(1000)});
  assert.equal(recovered.status,200);
  assert.deepEqual(await recovered.json(),{status:'ready',database:'ok'});
  assert.equal(checks,2);
});

test('unsupported methods fail closed and privacy handlers stay unmounted',async t=>{
  const server=createSeditionServer({release:'safe-sha',databaseUrl:''});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);

  const health=await fetch(`${base}/health/live`,{method:'POST'});
  assert.equal(health.status,405);
  assert.deepEqual(await health.json(),{error:'method_not_allowed'});
  assert.equal(health.headers.get('cache-control'),'no-store');

  for (const path of ['/privacy/requests', '/api/privacy/requests']) {
    const privacy=await fetch(`${base}${path}`,{
      method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({type:'access'}),
    });
    assert.equal(privacy.status,405,`POST ${path}`);
    assert.equal(privacy.headers.get('cache-control'),'no-store');
    assert.deepEqual(await privacy.json(),{error:'method_not_allowed'});
  }

  for (const path of ['/privacy/requests', '/api/privacy/requests', '/api/privacy/requests/fixture-id']) {
    const get=await fetch(`${base}${path}`);
    assert.equal(get.status,404,`GET ${path}`);
    assert.equal(get.headers.get('cache-control'),'no-store');
    assert.deepEqual(await get.json(),{error:'not_found'});

    const head=await fetch(`${base}${path}`,{method:'HEAD'});
    assert.equal(head.status,404,`HEAD ${path}`);
    assert.equal(head.headers.get('cache-control'),'no-store');
    assert.equal(await head.text(),'');
  }
});

test('readiness requires explicit confirmation from the database probe',async t=>{
  let result='false';
  const server=createSeditionServer({
    databaseUrl:'postgresql://configured',checkDatabase:async()=>result,
  });
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);
  for(const value of ['false',{ready:false},1]){
    result=value;
    const response=await fetch(`${base}/health/ready`);
    assert.equal(response.status,503);
    assert.deepEqual(await response.json(),{status:'not_ready',database:'unavailable'});
  }
  result=true;
  assert.equal((await fetch(`${base}/health/ready`)).status,200);
});

test('late database rejection releases the readiness lock without leaking errors', {timeout:3000}, async t=>{
  let failCheck;
  const pending=new Promise((_,reject)=>{failCheck=reject;});
  let calls=0;
  const server=createSeditionServer({
    databaseUrl:'postgresql://configured',
    checkDatabase:()=>++calls===1?pending:true,
    readinessTimeoutMs:50,
  });
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=await listen(server);
  const probe=()=>fetch(base+'/health/ready',{signal:AbortSignal.timeout(1000)});
  const first=await probe();
  assert.equal(first.status,503);
  const retry=await probe();
  assert.equal(retry.status,503);
  assert.deepEqual(await retry.json(),{status:'not_ready',database:'unavailable'});
  assert.equal(calls,1);
  failCheck(new Error('fixture-only database failure'));
  await new Promise(resolve=>setImmediate(resolve));
  const next=await probe();
  assert.equal(next.status,200);
  assert.deepEqual(await next.json(),{status:'ready',database:'ok'});
  assert.equal(calls,2);
});
