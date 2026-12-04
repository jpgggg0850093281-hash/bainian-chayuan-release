import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs',runner=new URL('./.mobile-hints-layout-runner.mjs',import.meta.url);
fs.mkdirSync(new URL('./mobile-hints-layout/',import.meta.url),{recursive:true});
const checks=String.raw`{
 const assert=(v,m)=>{if(!v)throw Error(m);},results={guide:[],repair:[],garden:[]};
 const wait=async s=>{for(let i=0;i<800;i++){if(await ev(s))return;await sleep(50);}const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('mobile-hints-layout/failure.png',Buffer.from(r.data,'base64'));throw Error(s+' '+JSON.stringify(await ev('({url:location.href,text:document.body.innerText.slice(0,700),scripts:[...document.scripts].map(s=>s.src)})'))+' '+logs);};
 const child=s=>ev('document.querySelector("#repair-demo-frame").contentWindow.eval('+JSON.stringify(s)+')');
 const wc=s=>wait('document.querySelector("#repair-demo-frame")?.contentWindow.eval('+JSON.stringify(s)+')');
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('mobile-hints-layout/'+name+'.png',Buffer.from(r.data,'base64'));};
 for(const [width,height]of [[320,568],[375,667],[390,844],[1280,900]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});const p=new URL(url);p.search='?preview=task-guide';await S('Page.navigate',{url:p.href});
  await wait('!!document.querySelector(".task-reminder-copy")');await ev('document.fonts.ready');
  const samples=await ev('(()=>{const g=document.querySelector("#garden-guide"),copy=g.querySelector(".task-reminder-copy"),text=copy.textContent,out=[];for(const t of ["去石路找阿仁伯，了解水管漏水的情況。","到水管旁，關閘並修好漏水的接合處。","水管修好了，前往茶園照顧土壤與茶樹。","茶園照顧完成，回阿仁伯身邊複習照顧茶樹的方法。"]){copy.textContent="目前任務："+t;dispatchEvent(new Event("resize"));const r=g.getBoundingClientRect(),c=copy.getBoundingClientRect(),s=getComputedStyle(copy);out.push({text:copy.textContent,height:r.height,font:parseFloat(s.fontSize),singleLine:c.height<=parseFloat(s.lineHeight)+1,fits:copy.scrollWidth<=copy.clientWidth+1&&r.left>=0&&r.right<=innerWidth})}copy.textContent=text;dispatchEvent(new Event("resize"));return out})()');
  assert(samples.every(s=>s.fits),'Task reminder clipped at '+width);
  if(width<=680)assert(samples.every(s=>s.singleLine&&s.height<=32),'Task reminder still large or wraps');
  else assert(samples.every(s=>s.font===16),'Desktop reminder changed');
  await shot('task-guide-'+width);results.guide.push({width,height,samples});
 }
 await S('Emulation.setDeviceMetricsOverride',{width:390,height:667,deviceScaleFactor:1,mobile:true});
 await ev('(()=>{const d=document.querySelector("#repair-demo"),f=document.querySelector("#repair-demo-frame");f.src="valve-front-prototype/repair.html?v=wheel-hints-1";d.showModal()})()');
 await wc('!!window.repairBolts&&!!window.gasketMotion&&document.querySelector("#wheel-animation").dataset.ready==="true"');
 const pulse=async(selector,pseudo='')=>{
  const expression='(async()=>{const e=document.querySelector('+JSON.stringify(selector)+'),a=[],start=performance.now();await new Promise(resolve=>{function tick(t){const s=getComputedStyle(e,'+JSON.stringify(pseudo)+'),r=e.getBoundingClientRect();a.push({opacity:s.opacity,shadow:s.boxShadow,animation:s.animationName,content:s.content,box:[r.x,r.y,r.width,r.height]});if(t-start<1250)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});return a})()';
  const s=await child(expression);assert(s.every(x=>JSON.stringify(x.box)===JSON.stringify(s[0].box)),'Hint moves geometry');assert(new Set(s.map(x=>x.opacity+' '+x.shadow)).size>5,'Hint does not pulse');return {selector,pseudo,samples:s.length,geometryStable:true};
 };
 results.repair.push(await pulse('#close-valve','::before'));results.repair.push(await pulse('#close-valve','::after'));await shot('wheel-390');
 await child('document.querySelector("#close-valve").click()');
 assert(await child('getComputedStyle(document.querySelector("#close-valve"),"::after").content')==='none','Arrow remains during animation');
 await wc('document.body.dataset.repairStep==="remove"');await child('document.querySelector("#flange-hit").click()');
 for(let i=0;i<2;i++){await wc('!window.repairBolts.stage.querySelectorAll(".lock-hit")['+i+'].disabled');await child('window.repairBolts.stage.querySelectorAll(".lock-hit")['+i+'].click()');await wc('document.querySelector("#flange-popup").dataset.lockedCount==="'+(i+1)+'"');}
 for(const label of ['查看側面法蘭','插入撬棒並下壓','取出舊墊片','放入新墊片','抽走撬棒，合回法蘭']){
  await wc('document.querySelector("#gasket-next").textContent==='+JSON.stringify(label)+'&&!document.querySelector("#gasket-next").disabled');
  const state=await child('(()=>{const p=document.querySelector("#flange-popup"),buttons=[...p.querySelectorAll("footer button")].filter(b=>!b.hidden&&!b.disabled);return buttons.map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent,pulse:getComputedStyle(b).animationName,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}})})()');
  assert(state.every(s=>s.pulse==='repair-action-pulse'&&s.inside),'Gasket footer not highlighted or clipped '+label);results.repair.push({step:label,buttons:state});
  if(label==='取出舊墊片'){await pulse('#gasket-next');await shot('gasket-390');}
  await child('document.querySelector("#gasket-next").click()');
  assert(await child('getComputedStyle(document.querySelector("#gasket-next")).animationName')==='none','Disabled gasket action keeps pulsing');
 }
 await wc('document.body.dataset.repairStep==="tighten"');
 for(let i=0;i<2;i++){await wc('!window.repairBolts.stage.querySelectorAll(".lock-hit")['+i+'].disabled');await child('window.repairBolts.stage.querySelectorAll(".lock-hit")['+i+'].click()');await wc('document.querySelector("#flange-popup").dataset.lockedCount==="'+(i+1)+'"');}
 assert(await child('getComputedStyle(document.querySelector("#return-wide")).animationName')==='repair-action-pulse','Return-wide not pulsing');await child('document.querySelector("#return-wide").click()');await wc('document.body.dataset.repairStep==="test"');
 assert(await child('getComputedStyle(document.querySelector("#close-valve"),"::after").animationName')==='wheel-hint-pulse','Test-water hint missing');
 await child('document.querySelector("#close-valve").click()');await wc('document.body.dataset.repairStep==="complete"');
 for(const [width,height]of [[390,844],[390,667],[320,568]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});const entry='garden.html?v=mobile-canvas-layout-1&case='+width+'x'+height;await ev('document.querySelector("#repair-demo-frame").src='+JSON.stringify(entry));await wc('location.search.includes("case='+width+'x'+height+'")&&document.body.dataset.ready==="true"');
  await wait('!!document.querySelector("#repair-demo > .game-music-control")');
  const r=await ev('(()=>{const f=document.querySelector("#repair-demo-frame"),fr=f.getBoundingClientRect(),music=document.querySelector("#repair-demo > .game-music-control").getBoundingClientRect(),dialog=f.contentDocument.querySelector(".garden-dialog").getBoundingClientRect();return {gap:fr.y+dialog.y-music.bottom,music:[music.x,music.y,music.width,music.height],dialog:[dialog.x,dialog.y,dialog.width,dialog.height]}})()');assert(r.gap>=7,'Music overlaps dialogue '+JSON.stringify(r));
  const stress=await child('(async()=>{const old=CanvasRenderingContext2D.prototype.drawImage;let suppressed=0;CanvasRenderingContext2D.prototype.drawImage=function(source,...args){if(source instanceof HTMLCanvasElement){suppressed++;return}return old.call(this,source,...args)};try{document.querySelector("#irrigation-toggle").click();await new Promise(resolve=>setTimeout(resolve,500));const c=document.querySelector("#garden-scene"),p=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let opaque=0,green=0;for(let k=0;k<p.length;k+=4){if(p[k+3]===255)opaque++;if(p[k+1]>p[k]*1.1)green++}return {suppressed,opaque,total:p.length/4,green};}finally{CanvasRenderingContext2D.prototype.drawImage=old}})()');
  assert(stress.suppressed>0&&stress.opaque===stress.total&&stress.green>500,'Base scene disappears with failed intermediate surface');await shot('garden-'+width+'x'+height);results.garden.push({width,height,...r,stress});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('mobile-hints-layout/check.json',JSON.stringify({...results,consoleErrors:logs},null,2));console.log('Compact task reminders, wheel/arrow pulses, full two-bolt gasket sequence, music separation and base-scene resilience passed.');
}`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('awaitPromise: true, returnByValue: true','awaitPromise: true, returnByValue: true, timeout: 15000').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
