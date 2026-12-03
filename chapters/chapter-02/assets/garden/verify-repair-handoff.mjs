import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.repair-handoff-runner.mjs',import.meta.url);
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);};
 const wait=async s=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(60);}throw Error('Timeout '+s+' '+logs);};
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name,Buffer.from(r.data,'base64'));};
 const results=[];
 for(const [width,height] of [[1280,900],[390,844]]){
   await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
   const p=new URL(url);p.pathname=p.pathname.replace(/garden\.html$/,'');p.search='?preview=repair-handoff';await S('Page.navigate',{url:p.href});
   await wait('!!document.querySelector("#repair-demo-frame")?.contentDocument?.querySelector("#repair-complete")');
   await sleep(500);
   const before=await ev('(()=>{const f=document.querySelector("#repair-demo-frame"),d=f.contentDocument,b=d.querySelector("#repair-complete"),r=b.getBoundingClientRect(),fr=f.getBoundingClientRect();return {src:f.src,text:b.textContent,message:d.querySelector(".repair-success__message").textContent,ok:r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,x:fr.x+r.x+r.width/2,y:fr.y+r.y+r.height/2}})()');
   assert(before.text==='前往茶園'&&before.message.includes('幫茶樹補水'),'Missing handoff dialogue');assert(before.ok,'Button outside viewport');
   await shot('handoff-before-'+width+'.png');await sleep(300);assert(await ev('document.querySelector("#repair-demo-frame").src')===before.src,'Auto-advanced before click');
   await ev('(()=>{window.handoffFrames=[];const started=performance.now();function probe(){const f=document.querySelector("#repair-demo-frame"),o=document.querySelector("#garden-transition");window.handoffFrames.push({t:performance.now()-started,opacity:Number(getComputedStyle(o).opacity),hidden:o.hidden,garden:f.src.includes("garden.html")});if(performance.now()-started<2500&&!(!o.hidden===false&&f.src.includes("garden.html")))requestAnimationFrame(probe)}requestAnimationFrame(probe)})()');
   for(const type of ['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:before.x,y:before.y,button:'left',clickCount:1});
   await wait('document.querySelector("#repair-demo-frame").src.includes("garden.html")');
   await wait('document.querySelector("#garden-transition").hidden&&document.querySelector("#repair-demo-frame").contentDocument?.body.dataset.ready==="true"');
   const frames=await ev('window.handoffFrames'),firstGarden=frames.find(f=>f.garden);
   assert(frames.some(f=>!f.garden&&f.opacity>.1&&f.opacity<.9),'Missing fade-out');
   assert(firstGarden?.opacity>.95,'Changed scene before covered');
   assert(frames.some(f=>f.garden&&!f.hidden&&f.opacity>.1&&f.opacity<.9),'Missing fade-in');
   assert(await ev('document.querySelector("#repair-demo-frame").contentDocument.querySelector("canvas").dataset.phase')==='irrigation-ready','Irrigation started automatically');
   assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'Page overflow');await shot('handoff-garden-'+width+'.png');
   results.push({width,height,button:'前往茶園',waitsForClick:true,coveredBeforeSceneChange:true,fadeOut:true,fadeIn:true,readyBeforeReveal:true});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('repair-handoff-check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Repair dialogue, explicit garden button, covered handoff and ready scene passed on desktop and phone.');
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
