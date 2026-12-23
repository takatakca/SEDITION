import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivacyHandler} from '../server/privacy-handler.mjs';
// Fictitious data only. Malformed or hostile requests must never reach the registry and never leak details.
const session={verified:true,tenant:'t1',subject:'s1',csrf:'csrf-token'};
function make(overrides={}){
  const calls=[];
  const registry={submit:async(a,t)=>{calls.push(['submit',t]);return {id:'r1',status:'received'};},get:async()=>null};
  const handle=createPrivacyHandler({enabled:true,authenticate:async()=>session,registry,origin:'https://x.example',rateLimit:async()=>true,...overrides});
  return {handle,calls};
}
const base={method:'POST',origin:'https://x.example',csrf:'csrf-token'};
test('hostile bodies are rejected with 400 and never reach the registry',async()=>{
  const {handle,calls}=make();
  const bodies=[null,undefined,0,'access',['access'],[],{},{type:'ACCESS'},{type:' access'},{type:['access']},{type:{toString:()=>'access'}},{type:'access',extra:1},{type:'constructor'},{type:'__proto__'},JSON.parse('{"__proto__":{"type":"access"}}'),Object.create({type:'access'}),{type:'access\u0000'},{type:'a'.repeat(1e6)}];
  for(const body of bodies){const r=await handle({...base,body});assert.equal(r.status,400,JSON.stringify(body)?.slice(0,60));assert.deepEqual(r.body,{error:'invalid_request'});}
  assert.equal(calls.length,0);
});
test('csrf and origin variants are refused with 403 and identical bodies',async()=>{
  const {handle,calls}=make();
  const variants=[{origin:'https://evil.example'},{origin:'https://x.example/'},{origin:undefined},{csrf:undefined},{csrf:''},{csrf:'csrf-tokeN'},{csrf:'csrf-token '},{csrf:['csrf-token']},{csrf:'c'.repeat(1e5)}];
  for(const v of variants){const r=await handle({...base,body:{type:'access'},...v});assert.equal(r.status,403);assert.deepEqual(r.body,{error:'forbidden'});}
  assert.equal(calls.length,0);
});
test('methods other than GET and POST get 405; unverified or incomplete sessions get 401',async()=>{
  for(const m of ['PUT','DELETE','PATCH','OPTIONS','HEAD','post','get',undefined]){const {handle}=make();const r=await handle({...base,method:m,body:{type:'access'}});assert.equal(r.status,405,String(m));}
  for(const s of [null,{},{...session,verified:'true'},{...session,verified:1},{...session,tenant:''},{...session,subject:null}]){const {handle}=make({authenticate:async()=>s});const r=await handle({...base,body:{type:'access'}});assert.equal(r.status,401);}
});
test('registry and authenticate failures become an opaque 503 with no-store',async()=>{
  const boom=new Error('db password=hunter2 host=10.0.0.5');
  for(const o of [{authenticate:async()=>{throw boom;}},{rateLimit:async()=>{throw boom;}},{registry:{submit:async()=>{throw boom;},get:async()=>{throw boom;}}}]){
    const {handle}=make(o);for(const req of [{...base,body:{type:'access'}},{method:'GET',id:'x'}]){const r=await handle(req);assert.equal(r.status,503);assert.equal(r.headers['Cache-Control'],'no-store');assert.ok(!JSON.stringify(r).includes('hunter2'));}
  }
  const {handle}=make({rateLimit:async()=>false});assert.equal((await handle({...base,body:{type:'access'}})).status,429);
});
test('disabled or misconfigured handler fails closed',async()=>{
  for(const o of [{enabled:false},{origin:''},{origin:undefined},{registry:null},{authenticate:null},{rateLimit:'yes'}]){const {handle,calls}=make(o);const r=await handle({...base,body:{type:'access'}});assert.equal(r.status,503);assert.equal(calls.length,0);}
});
