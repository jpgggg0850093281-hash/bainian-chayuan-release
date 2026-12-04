const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {webkit,devices}=require(process.env.CHAPTER02_PLAYWRIGHT_PATH||'playwright');
const root=path.resolve(__dirname,'../../../..'),out=path.join(__dirname,'verified-base');fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.json':'application/json','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res)}catch{res.writeHead(404);res.end()}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port,browser=await webkit.launch({headless:true}),results=[];
 try{
  for(const [kind,width,height]of [['public',390,844],['local',390,844],['local',375,667],['local',320,568]]){
   const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   const url=kind==='public'?'https://jpgggg0850093281-hash.github.io/bainian-chayuan-release/chapters/chapter-02/garden.html?v=webkit-check-6e4dcfe':`http://127.0.0.1:${port}/chapters/chapter-02/garden.html?v=webkit-verified-pixels`;
   await page.goto(url,{waitUntil:'load'});await page.waitForFunction(()=>document.body.dataset.ready==='true'||document.querySelector('#garden-status').textContent.includes('未能載入'),null,{timeout:30000});
   const pixels=()=>page.evaluate(()=>{const c=document.querySelector('#garden-scene'),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let opaque=0,green=0;for(let i=0;i<p.length;i+=4){if(p[i+3]===255)opaque++;if(p[i+3]&&p[i+1]>p[i]*1.1)green++;}const r=c.getBoundingClientRect();return {opaque,total:p.length/4,green,visible:c.dataset.baseVisible,phase:c.dataset.phase,frame:[r.x,r.y,r.width,r.height],status:document.querySelector('#garden-status').textContent}});
   const initial=await pixels();await page.screenshot({path:path.join(out,`webkit-${kind}-${width}-initial.png`)});
   if(kind==='local'){
    assert.equal(initial.opaque,initial.total);assert.equal(initial.visible,'true');assert(initial.green>500);
    await page.locator('#irrigation-toggle').click();await page.waitForFunction(()=>document.querySelector('canvas').dataset.moisture==='1');await page.locator('#irrigation-toggle').click();await page.locator('#field-action').click();await page.waitForFunction(()=>document.querySelector('canvas').dataset.phase==='pruning-ready');
    const recovered=await pixels();assert.equal(recovered.opaque,recovered.total);assert.deepEqual(recovered.frame,initial.frame);await page.screenshot({path:path.join(out,`webkit-local-${width}-recovered.png`)});
    await page.locator('#prune-start').click();
    for(let cut=0;cut<3;cut++){await page.locator('#prune-target').click();await page.waitForFunction(n=>Number(document.querySelector('canvas').dataset.pruneCompleted)===n,cut+1);}
    await page.locator('#fertilizer-start').click();await page.locator('#field-action').click();await page.waitForFunction(()=>document.querySelector('canvas').dataset.phase==='care-complete');
    const complete=await pixels();assert.equal(complete.opaque,complete.total);assert.deepEqual(complete.frame,initial.frame);assert.equal(errors.length,0);results.push({engine:'Playwright WebKit',kind,width,height,initial,recovered,complete,errors});
   }else results.push({engine:'Playwright WebKit',kind,width,height,initial,errors});
   await context.close();
  }
  fs.writeFileSync(path.join(out,'webkit-check.json'),JSON.stringify({actualIPhone:false,results},null,2));console.log(JSON.stringify(results.map(r=>({kind:r.kind,width:r.width,height:r.height,opaque:r.initial.opaque,total:r.initial.total,errors:r.errors}))));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
