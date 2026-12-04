import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.care-order-v3-runner.mjs',import.meta.url);
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);};
 const wait=async(s,label)=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(60);}throw Error(label+' '+logs);};
 const phase=()=>ev('document.querySelector("canvas").dataset.phase');
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name,Buffer.from(r.data,'base64'));};
 const layout=()=>ev('(()=>{const c=document.querySelector("canvas"),r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height),f=document.querySelector("footer").getBoundingClientRect();return {x:r.x+(r.width-c.width*s)/2,y:r.y+(r.height-c.height*s)/2,w:c.width*s,h:c.height*s,footerY:f.y,canvasW:c.width,canvasH:c.height}})()');
 const click=async selector=>{const p=await ev('(()=>{const b=document.querySelector('+JSON.stringify(selector)+'),r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,ok:!b.hidden&&!b.disabled&&r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}})()');assert(p.ok,'Unavailable '+selector);for(const type of ['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:'left',clickCount:1});};
 const results=[];
 for(const [width,height,trees] of [[1280,900,5],[390,844,3],[390,667,3],[390,568,3]]){
   await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});await S('Page.navigate',{url});
   await wait('document.body.dataset.ready==="true"','scene');assert(await phase()==='irrigation-ready','Wrong start');
   const baseline=await layout(),layouts=[];
   const checkLayout=async label=>{const r=await layout();if(width<600){assert(r.canvasW===352&&r.canvasH===252,'Different mobile canvas '+label);for(const k of ['x','y','w','h','footerY'])assert(Math.abs(r[k]-baseline[k])<1,'Layout jumped '+label+' '+k);}layouts.push({phase:label,...r});};
   await checkLayout('irrigation-ready');
   if(width<600){
     const dialog=await ev('(()=>{const d=document.querySelector(".garden-dialog"),r=d.getBoundingClientRect();return {height:r.height,scrollable:d.scrollHeight>d.clientHeight};})()');
     assert(dialog.height<=104,'Dialogue still oversized');assert(baseline.w>=width*1.1,'Game scene not enlarged');
     await shot('mobile-larger-scene-'+width+'x'+height+'.png');
   }
   await ev('window.wetTestDry=document.querySelector("canvas").getContext("2d").getImageData(0,0,document.querySelector("canvas").width,document.querySelector("canvas").height).data');
   assert(await ev('document.querySelector("canvas").dataset.treeCount')===String(trees),'Wrong crop');
   await click('#irrigation-toggle');await sleep(950);
   const middle=await ev('Number(document.querySelector("canvas").dataset.moisture)');assert(middle>.25&&middle<.85,'Wet soil skipped transition');
   await wait('document.querySelector("canvas").dataset.moisture==="1"','watering');await click('#irrigation-toggle');
   const wetPixels=await ev('(()=>{const c=document.querySelector("canvas"),w=c.width,wet=c.getContext("2d").getImageData(0,0,w,c.height).data,dry=window.wetTestDry,zoom=w===352?352/288:1,crop=w===352?112:0,at=(x,y)=>((Math.floor(y*zoom)*w)+Math.floor((x-crop)*zoom))*4;let soil=0,wetSoil=0,protectedDifferences=0;for(const [x,y] of [[210,140],[210,154],[210,170],[210,193],[305,140],[305,156],[305,170],[305,193]]){const k=at(x,y);if(dry[k]>80&&dry[k]>dry[k+1]&&dry[k+1]>dry[k+2]){soil++;if(wet[k]+wet[k+1]+wet[k+2]<(dry[k]+dry[k+1]+dry[k+2])*.8)wetSoil++;}}for(const [x,y] of [[157,132],[257,133],[355,135],[220,184],[310,184]]){const k=at(x,y);for(let j=0;j<4;j++)if(dry[k+j]!==wet[k+j])protectedDifferences++;}return {soil,wetSoil,protectedDifferences};})()');
   assert(wetPixels.soil>=4&&wetPixels.wetSoil===wetPixels.soil,'Dry gaps remain '+JSON.stringify(wetPixels));assert(wetPixels.protectedDifferences===0,'Wood or pipe color changed');
   await checkLayout('mulch-ready');await shot('wet-bed-'+width+'x'+height+'.png');
   assert(await phase()==='mulch-ready','Must mulch directly after watering');
   assert(await ev('document.querySelector("canvas").dataset.fertilizer==="0"&&document.querySelector("canvas").dataset.straw==="0"'),'Early fertilizer or straw');
   assert(await ev('document.querySelector("#fertilizer-start").hidden&&document.querySelector("#garden-complete").hidden'),'Later controls too early');
   await shot('order3-mulch-ready-'+width+'.png');await sleep(300);assert(await phase()==='mulch-ready','Mulch auto-started');
   await click('#field-action');await sleep(250);assert(await phase()==='mulching','No straw action');
   await checkLayout('mulching');
   await wait('document.querySelector("canvas").dataset.phase==="recovery-wait"','mulch then recovery');const recoveryStarted=Date.now();
   assert(await ev('document.querySelector("canvas").dataset.straw==="1"&&document.querySelector("canvas").dataset.fertilizer==="0"&&document.querySelector("canvas").dataset.moisture==="1"'),'Wrong recovery layers');
   assert(await ev('document.querySelector("#garden-line").textContent==="恢復中…"&&document.body.dataset.recovering==="true"'),'Missing recovery');
   await checkLayout('recovery-wait');
   const countStraw=()=>ev('(()=>{const c=document.querySelector("canvas"),p=c.getContext("2d").getImageData(0,0,c.width,c.height).data,z=c.width===352?352/288:1;let n=0;for(let y=Math.ceil(127*z);y<Math.floor(177*z);y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4,r=p[k],g=p[k+1],b=p[k+2];if(r>160&&g>120&&b>45&&r>g&&g>b*1.25)n++;}return n;})()');
   const freshStrawPixels=await countStraw();
   assert(await ev('document.querySelector("canvas").dataset.strawCoverage==="1"'),'Fresh straw thinned too early');
   await ev('window.recoveryGround=document.querySelector("canvas").getContext("2d").getImageData(0,0,document.querySelector("canvas").width,document.querySelector("canvas").height).data');await shot('order3-recovery-'+width+'.png');
   // Screenshot encoding can outlast a short animation. The dedicated
   // verify-leaf-recovery check samples timing and intermediate colors in-page.
   await wait('document.querySelector("canvas").dataset.phase==="pruning-ready"','recovery');const recoveryMs=Date.now()-recoveryStarted;
   assert(await ev('(()=>{const c=document.querySelector("canvas"),p=c.getContext("2d").getImageData(0,0,c.width,c.height).data,a=window.recoveryGround,z=c.width===352?352/288:1;for(let y=Math.ceil(125*z);y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4;for(let j=0;j<4;j++)if(p[k+j]!==a[k+j])return false;}return c.dataset.leafVigor==="1";})()'),'Recovery changed wet soil/straw or did not finish leaves');
   assert(await ev('!document.querySelector("#recovery-time").hidden&&document.querySelector("#garden-line").textContent.includes("狀況好轉")'),'Missing improved-condition story');
   await checkLayout('pruning-ready');
   await shot('order3-improved-'+width+'.png');await click('#prune-start');await wait('document.querySelector("canvas").dataset.phase==="prune-before"','pruning');
   assert(await ev('document.querySelector("#garden-complete").hidden&&document.querySelector("#fertilizer-start").hidden'),'Can skip pruning');
   await checkLayout('prune-before');await shot('fixed-prune-'+width+'x'+height+'.png');
   for(let cut=0;cut<3;cut++){
     await click('#prune-target');assert(await ev('document.querySelector("#prune-target").disabled'),'Duplicate cut allowed');
     await wait('Number(document.querySelector("canvas").dataset.pruneCompleted)==='+String(cut+1),'cut');
   }
   assert(await phase()==='prune-complete','Pruning unfinished');
   await checkLayout('prune-complete');
   assert(await ev('document.querySelector("#garden-complete").hidden&&!document.querySelector("#fertilizer-start").hidden'),'Must fertilize after pruning');
   await shot('order3-pruned-'+width+'.png');await click('#fertilizer-start');assert(await phase()==='fertilizer-ready','No return to fertilizer');
   await checkLayout('fertilizer-ready');
   const agedStrawPixels=await countStraw();
   assert(await ev('document.querySelector("canvas").dataset.strawCoverage==="0.4"'),'Later straw did not thin');
   assert(agedStrawPixels<freshStrawPixels*.85,'Straw still looks dense '+freshStrawPixels+' / '+agedStrawPixels);
   assert(await ev('document.querySelector("canvas").dataset.straw==="1"&&document.querySelector("canvas").dataset.moisture==="1"&&document.querySelector("canvas").dataset.fertilizer==="0"'),'Return lost layers');
   assert(await ev('document.querySelector("canvas").dataset.treeCount')===String(trees),'Return crop changed');
   await shot('order3-fertilizer-ready-'+width+'.png');await sleep(250);assert(await phase()==='fertilizer-ready','Auto fertilizer');
   await click('#field-action');await sleep(400);assert(await phase()==='fertilizing','Missing final fertilizer');await shot('order3-fertilizing-'+width+'.png');
   await checkLayout('fertilizing');
   await wait('document.querySelector("canvas").dataset.phase==="care-complete"','care complete');
   await checkLayout('care-complete');await shot('fixed-complete-'+width+'x'+height+'.png');
   assert(await ev('document.querySelector("canvas").dataset.fertilizer==="1"&&document.querySelector("canvas").dataset.straw==="1"&&document.querySelector("canvas").dataset.moisture==="1"'),'Final layers lost');
   assert(await ev('document.querySelector("#field-action").hidden&&document.querySelector("#prune-target").hidden'),'Finished controls visible');
   await shot('order3-complete-'+width+'.png');await click('#garden-complete');await wait('document.querySelector("#chapter-panel")?.classList.contains("quiz-invitation")','quiz invitation');
   await ev('document.querySelector("#chapter-actions button").click()');
   for(let q=1;q<=5;q++){
     await wait('document.querySelector("#chapter-panel").dataset.quizQuestion==="'+q+'"','quiz question');
     if(q===5){assert(await ev('document.querySelector("#chapter-line").textContent.includes("流程")'),'Old order question');assert(await ev('document.querySelector("[data-quiz-choice=correct]").textContent.includes("好轉後剪枯枝，再施有機肥")'),'Wrong order answer');await shot('order3-quiz-'+width+'.png');}
     await ev('document.querySelector("[data-quiz-choice=correct]").click()');if(q<5)await ev('document.querySelector(".quiz-next").click()');
   }
   assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'Overflow');
   results.push({width,height,trees,order:['irrigation','straw','recovery','pruning','organic-fertilizer','quiz'],recoveryMs,wetPixels,layouts,freshStrawPixels,agedStrawPixels,wetSoilAndStrawPreserved:true,noEarlyFertilizer:true,noQuizBeforeFertilizer:true});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('care-order-v3-check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Water -> straw -> recovery -> pruning -> organic fertilizer -> quiz passed on desktop and phone.');
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
