import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivacyHandler} from '../server/privacy-handler.mjs';
test('adapter requires configuration and trusted identity; rejects CSRF and forged fields',async()=>{
 let writes=0;const options={enabled:true,origin:'https://example.invalid',authenticate:async()=>({verified:true,tenant:'a',subject:'one',csrf:'token'}),rateLimit:async()=>true,audit:async()=>{},notify:async()=>{throw Error('smtp offline')},registry:{submit:async()=>{writes++;return {id:'fixture',status:'received'}},get:async()=>null}};
 const req={method:'POST',origin:options.origin,csrf:'token',body:{type:'access'}};
 assert.equal((await createPrivacyHandler()(req)).status,503);
 assert.equal((await createPrivacyHandler({...options,authenticate:async()=>null})(req)).status,401);
 const handle=createPrivacyHandler(options);
 assert.equal((await handle({...req,csrf:'wrong'})).status,403);
 assert.equal((await handle({...req,body:{type:'access',tenant:'b'}})).status,400);
 assert.equal((await handle(req)).status,201);
 assert.equal(writes,1);
 assert.equal((await handle({method:'GET',id:'missing'})).status,404);
});
