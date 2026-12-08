const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const {readFile}=require('node:fs/promises');
const {join}=require('node:path');
(async()=>{
const html=await readFile(join(__dirname,'../public/index.html'));
const server=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html)});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
const address=server.address();
const browser=await chromium.launch({headless:true});
try{
for(const viewport of [{width:1280,height:800},{width:320,height:640},{width:390,height:844}]){
const context=await browser.newContext({viewport,locale:'fr-CA',acceptDownloads:true});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(`http://127.0.0.1:${address.port}/`);
assert.equal(await page.locator('html').getAttribute('lang'),'fr');
assert.equal(await page.locator('#language').isVisible(),true);
assert.deepEqual(errors,[]);await page.selectOption('#language','es');assert.equal(await page.evaluate(()=>localStorage.getItem('sedition.language')),'es');assert.equal(await page.locator('html').getAttribute('lang'),'es');await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'es');
assert.equal(await page.locator('#panel').evaluate(e=>e.open),false);
assert.equal(await page.evaluate(()=>localStorage.getItem('sedition.consent.v1')),null);
assert.equal(await page.evaluate(()=>document.cookie),'');
await page.click('#privacy');assert.match(await page.locator('#panelText').innerText(),/Pierre Lévesque/);await page.click('#close');
await page.selectOption('#language','en');await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'en');
await page.click('#privacy');assert.match(await page.locator('#panelText').innerText(),/Privacy officer: Pierre Lévesque/);await page.click('#close');
await page.evaluate(()=>localStorage.setItem('sedition.registered','true'));await page.reload();assert.equal(await page.locator('#panel').evaluate(e=>e.open),false);
await page.selectOption('#language','fr');await page.click('#help');assert.equal(await page.locator('#panel').evaluate(e=>e.open),true);await page.click('#close');
await page.click('#privacy');assert.match(await page.locator('#panelText').innerText(),/Pierre Lévesque/);await page.click('#close');
await page.click('#cookies');await page.click('#accept');assert.equal(await page.evaluate(()=>localStorage.getItem('sedition.consent.v1')),'granted');await page.click('#reject');assert.equal(await page.evaluate(()=>localStorage.getItem('sedition.consent.v1')),'denied');await page.click('#close');
await page.click('#rights');const download=page.waitForEvent('download');await page.click('#export');assert.equal((await download).suggestedFilename(),'sedition-preferences.json');await page.click('#erase');assert.equal(await page.evaluate(()=>localStorage.getItem('sedition.consent.v1')),null);await page.click('#close');
for(const id of ['privacy','cookies','rights']){await page.locator('#'+id).scrollIntoViewIfNeeded();const a=await page.locator('#'+id).boundingBox(),b=await page.locator('#help').boundingBox();assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y);}
assert.deepEqual(errors,[]);await context.close();const autoContext=await browser.newContext({viewport,locale:'es-ES'});const autoPage=await autoContext.newPage();const autoErrors=[];autoPage.on('pageerror',e=>autoErrors.push(e.message));await autoPage.goto(`http://127.0.0.1:${address.port}/`);assert.equal(await autoPage.locator('html').getAttribute('lang'),'es');assert.equal(await autoPage.evaluate(()=>localStorage.getItem('sedition.language')),null);assert.deepEqual(autoErrors,[]);await autoContext.close();console.log('PASS',viewport);
}
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
