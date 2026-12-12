import {randomUUID} from 'node:crypto';
const types=new Set(['access','correction','withdrawal','deletion']);
export function createRegistry(db,{enabled=false,now=()=>new Date()}={}){
 function identity(actor){if(!enabled)throw new Error('disabled');if(!actor?.verified||typeof actor.tenant!=='string'||!actor.tenant||typeof actor.subject!=='string'||!actor.subject)throw new Error('unauthorized');}
 return {
 async submit(actor,type){identity(actor);if(!types.has(type))throw new Error('invalid_type');const received=now();const due=new Date(received.getTime()+30*86400000);const id=randomUUID();
 const result=await db.query('INSERT INTO privacy_requests (id,tenant,subject,kind,received_at,due_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,kind,status,received_at,due_at',[id,actor.tenant,actor.subject,type,received,due]);return result.rows[0];},
 async get(actor,id){identity(actor);if(typeof id!=='string'||! /^[0-9a-f-]{36}$/i.test(id))return null;const result=await db.query('SELECT id,kind,status,received_at,due_at FROM privacy_requests WHERE id=$1 AND tenant=$2 AND subject=$3',[id,actor.tenant,actor.subject]);return result.rows[0]??null;}
 };
}
