import {timingSafeEqual} from 'node:crypto';
const kinds=new Set(['access','correction','withdrawal','deletion']);
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||!a||!b)return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export function createPrivacyHandler({enabled=false,authenticate,registry,origin,rateLimit,audit,notify}={}){
 return async function handle(req){
 const reply=(status,body)=>({status,body,headers:{'Cache-Control':'no-store'}});
 if(!enabled||![authenticate,rateLimit,audit,notify].every(x=>typeof x==='function')||!registry||!origin)return reply(503,{error:'unavailable'});
 try{
 const session=await authenticate(req);
 if(!session||session.verified!==true||!session.tenant||!session.subject)return reply(401,{error:'unauthorized'});
 const actor={verified:true,tenant:session.tenant,subject:session.subject};
 if(!await rateLimit(actor))return reply(429,{error:'rate_limited'});
 if(req.method==='POST'){
 if(req.origin!==origin||!equal(req.csrf,session.csrf))return reply(403,{error:'forbidden'});
 if(!req.body||Object.keys(req.body).length!==1||!kinds.has(req.body.type))return reply(400,{error:'invalid_request'});
 const row=await registry.submit(actor,req.body.type);
 await audit({event:'privacy_received',id:row.id,tenant:actor.tenant});
 try{await notify({id:row.id})}catch{/* request remains stored; notification retry infrastructure required */}
 return reply(201,{id:row.id,status:row.status});
 }
 if(req.method==='GET'){const row=await registry.get(actor,req.id);return row?reply(200,row):reply(404,{error:'not_found'});}
 return reply(405,{error:'method_not_allowed'});
 }catch{return reply(503,{error:'unavailable'});}
 };
}
