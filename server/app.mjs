import {createServer as createHttpServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname, join, resolve} from 'node:path';

const here=dirname(fileURLToPath(import.meta.url));
const indexPath=join(here,'..','public','index.html');

function releaseFromEnv(env=process.env){
  return env.SOURCE_COMMIT||env.RELEASE_SHA||env.GIT_COMMIT||'';
}

function setCommonHeaders(res,release){
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  if(release)res.setHeader('X-Sedition-Release',release);
}

function sendJson(res,status,body,release){
  setCommonHeaders(res,release);
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}

export function createSeditionServer({
  release=releaseFromEnv(),databaseUrl=process.env.DATABASE_URL,checkDatabase,readinessTimeoutMs=5000,
}={}){
  let poolPromise;
  let readinessCheck;
  const databaseCheck=checkDatabase||(async()=>{
    if(!databaseUrl)return false;
    poolPromise??=import('pg').then(({Pool})=>{
      const pool=new Pool({
        connectionString:databaseUrl,max:2,
        connectionTimeoutMillis:readinessTimeoutMs,query_timeout:readinessTimeoutMs,
      });
      // pg removes a failed idle client so the next check can acquire another one.
      pool.on('error',()=>{});
      return pool;
    });
    const pool=await poolPromise;
    await pool.query('SELECT 1');
    return true;
  });

  function checkReadiness(){
    if(readinessCheck)return readinessCheck;
    let timer;
    const deadline=new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('readiness_timeout')),readinessTimeoutMs);
    });
    const pending=Promise.resolve().then(databaseCheck);
    readinessCheck=Promise.race([pending,deadline]).finally(()=>clearTimeout(timer));
    // Keep the single-flight lock until the underlying operation settles,
    // even when the HTTP readiness deadline has already expired.
    const release=()=>{readinessCheck=undefined;};
    pending.then(release,release);
    return readinessCheck;
  }

  return createHttpServer(async(req,res)=>{
    const method=req.method||'GET';
    const pathname=new URL(req.url||'/','http://127.0.0.1').pathname;
    if(method!=='GET'&&method!=='HEAD'){
      return sendJson(res,405,{error:'method_not_allowed'},release);
    }
    if(pathname==='/health/live')return sendJson(res,200,{status:'ok'},release);
    if(pathname==='/health/version')return sendJson(res,200,{release:release||null},release);
    if(pathname==='/health/ready'){
      try{
        const ready=(await checkReadiness())===true;
        return sendJson(res,ready?200:503,{status:ready?'ready':'not_ready',database:ready?'ok':databaseUrl?'unavailable':'not_configured'},release);
      }catch{
        return sendJson(res,503,{status:'not_ready',database:'unavailable'},release);
      }
    }
    if(pathname==='/'||pathname==='/index.html'){
      try{
        const html=await readFile(indexPath);
        setCommonHeaders(res,release);
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
        if(method==='HEAD')return res.end();
        return res.end(html);
      }catch{
        return sendJson(res,500,{error:'page_unavailable'},release);
      }
    }
    return sendJson(res,404,{error:'not_found'},release);
  });
}

export async function startSeditionServer({port=Number(process.env.PORT||8080),host=process.env.HOST||'0.0.0.0'}={}){
  if(!Number.isInteger(port)||port<1||port>65535)throw new TypeError('invalid_port');
  const server=createSeditionServer();
  await new Promise((resolveListen,reject)=>{server.once('error',reject);server.listen(port,host,resolveListen);});
  return server;
}

const invoked=process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url);
if(invoked){
  startSeditionServer().then(server=>{
    const addr=server.address();
    console.log(`SEDITION listening on ${typeof addr==='object'&&addr?addr.port:'unknown'}`);
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
