const {chromium}=require('C:/Users/tsai2/.codex/visualizations/2026/12/02/01a23526-97f8-7433-b2b8-43d0c789bdd3/webkit-check/node_modules/playwright');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});try{
 const page=await browser.newPage();const results=[];await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.evaluate(()=>{localStorage.setItem('bainian-chapter05-interviews-v1',JSON.stringify({visited:[0,1,2,3,4],answers:{0:0,1:0,2:0,3:0,4:0},plan:1,reasons:[0,2],submitted:true,claimed:false}));localStorage.setItem('bainian-bgm-preference','off')});await page.reload();await page.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[1280,900],[1280,720],[1024,650],[785,757]]){
  await page.setViewportSize({width,height});await page.locator('#reset').click();
  const geometry=await page.evaluate(()=>{const r=document.querySelector('main').getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight}});
  assert(geometry.left>=-1&&geometry.top>=-1&&geometry.right<=width+1&&geometry.bottom<=height+1,JSON.stringify(geometry));assert(geometry.docWidth<=width&&geometry.docHeight<=height,JSON.stringify(geometry));await page.mouse.wheel(0,600);assert.equal(await page.evaluate(()=>scrollY),0);
  await page.locator('[data-person="0"]').click();await page.locator('#travel').click();assert(await page.locator('.reply').isVisible());await page.locator('#save-card').click();await page.locator('#back-map').click();await page.locator('#coin').click();
  const content=await page.evaluate(()=>{const r=document.querySelector('#play-stage').getBoundingClientRect(),last=document.querySelector('.result-note').getBoundingClientRect();return {overflow:document.querySelector('#play-stage').scrollHeight-document.querySelector('#play-stage').clientHeight,contentBottom:last.bottom,panelBottom:r.bottom}});assert.equal(content.overflow,0);assert(content.contentBottom<content.panelBottom);
  if(width===1280&&height===720)await page.screenshot({path:path.join(__dirname,'viewport-1280x720.png')});
  results.push({width,height,geometry,content});
 }
 await page.locator('#claim-reward').click();assert(await page.locator('#reward-dialog').isVisible());await page.locator('#accept-reward').click();fs.writeFileSync(path.join(__dirname,'viewport-verification.json'),JSON.stringify(results,null,2));console.log('PASS: whole game fits 4 viewport sizes without page scrolling; scaled interviews, results and manual badge claim work.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
