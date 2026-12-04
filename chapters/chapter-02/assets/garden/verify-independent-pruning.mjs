import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.independent-prune-runner.mjs',import.meta.url);
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);};
 const wait=async s=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(60);}throw Error('Timeout '+s+' '+logs);};
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name,Buffer.from(r.data,'base64'));};
 const click=async selector=>{const p=await ev('(()=>{const b=document.querySelector('+JSON.stringify(selector)+'),r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,ok:!b.hidden&&!b.disabled&&r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}})()');assert(p.ok,'Button unavailable '+selector);for(const type of ['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:'left',clickCount:1});};
 const results=[];
 for(const [width,height] of [[1280,900],[390,844]]){
   await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
   const p=new URL(url);p.searchParams.set('review','prune-before');await S('Page.navigate',{url:p.href});
   await wait('document.body.dataset.ready==="true"&&document.querySelector("canvas").dataset.phase==="prune-before"');
   assert(await ev('document.querySelector("canvas").dataset.camera==="independent-pixel"'),'Wrong renderer');
   assert(await ev('!document.querySelector("video")&&!performance.getEntriesByType("resource").some(r=>/\.mp4|garden-pixel-shears\.js|garden-prune-before\.js/.test(r.name))'),'Old source video is still used');
   const first=await ev('document.querySelector("canvas").toDataURL()');await sleep(260);assert(await ev('document.querySelector("canvas").toDataURL()')!==first,'Hint does not blink');
   await shot('pruning/independent-before-'+width+'.png');
   for(let cut=0;cut<3;cut++){
     await click('#prune-target');
     const capture=await ev('(async()=>{const c=document.querySelector("canvas"),marks=[180,440,690,830,1100,1500],frames=[];return await new Promise(resolve=>{function sample(){const d={...c.dataset};if(frames.length<marks.length&&Number(d.cutElapsed)>=marks[frames.length]&&d.phase==="prune-cutting")frames.push({elapsed:Number(d.cutElapsed),opening:Number(d.shearsOpening),detached:d.shootDetached==="true",image:c.toDataURL()});if(d.phase!=="prune-cutting"){resolve({frames,done:Number(d.pruneCompleted)});return;}requestAnimationFrame(sample)}sample()})})()');
     assert(capture.done===cut+1,'Cut did not finish');assert(capture.frames.length===6,'Missing animation samples');
     assert(capture.frames[0].opening>35&&!capture.frames[0].detached,'Approach is not open');
     assert(capture.frames[2].opening===0&&!capture.frames[2].detached,'Branch falls before full closure');
     assert(capture.frames[3].opening===0&&capture.frames[3].detached,'No falling shoot after closure');
     assert(await ev('document.querySelector("canvas").dataset.shearsOpacity')==='0','Shears retained after cut');
     if(cut===0)for(let f=0;f<capture.frames.length;f++)fs.writeFileSync('pruning/independent-frame-'+width+'-'+f+'.png',Buffer.from(capture.frames[f].image.split(',')[1],'base64'));
     await sleep(220);assert(await ev('Number(document.querySelector("canvas").dataset.pruneCompleted)')===cut+1,'Next cut auto-started');
   }
   const equal=await ev('(async()=>{const c=document.querySelector("canvas"),p=c.getContext("2d").getImageData(0,0,c.width,c.height).data,i=new Image();i.src="assets/garden/game/prune-clean-background.png";await i.decode();const soil=new Image();soil.src="assets/garden/game/mulch-idle-tan-twigs-v1.png";await soil.decode();const plate=window.createChapterTwoPruneStrawPlate(i,soil);const b=document.createElement("canvas");b.width=c.width;b.height=c.height;const x=b.getContext("2d");x.imageSmoothingEnabled=false;if(c.width===352){x.scale(.88,.88);x.translate(-40,0);}x.drawImage(plate,0,0);const q=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<p.length;k++)if(p[k]!==q[k])n++;return n;})()');
   assert(equal===0,'Final image has residue: '+equal);await shot('pruning/independent-complete-'+width+'.png');
   assert(await ev('!document.querySelector("#fertilizer-start").hidden&&document.querySelector("#garden-complete").hidden'),'Fertilizer must follow pruning');
   await click('#fertilizer-start');await wait('document.querySelector("canvas").dataset.phase==="fertilizer-ready"','fertilizer view');
   await click('#field-action');await wait('document.querySelector("canvas").dataset.phase==="care-complete"','fertilizer complete');
   await click('#garden-complete');await wait('document.querySelector("#chapter-panel")?.classList.contains("quiz-invitation")');
   await ev('document.querySelector("#chapter-actions button").click()');
   await wait('document.querySelector("#chapter-panel").dataset.quizQuestion==="1"');
   assert(await ev('document.querySelector("#chapter-panel").classList.contains("irrigation-quiz")&&!document.querySelector("#quiz-host").hidden'),'Quiz layout or uncle portrait lost');
   const topics=['滴灌','乾旱','鋪稻草','鋪稻草','照顧茶樹'];
   for(let q=1;q<=5;q++){
     assert(await ev('document.querySelector("#chapter-line").textContent.includes('+JSON.stringify(topics[q-1])+')'),'Old quiz question '+q);
     await shot('pruning/care-quiz-'+width+'-'+q+'.png');
     await ev('document.querySelector("[data-quiz-choice=correct]").click()');
     if(q<5)await ev('document.querySelector(".quiz-next").click()');
   }
   assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'Horizontal overflow');
   results.push({width,height,cuts:3,noSourceVideo:true,fullyClosedBeforeDetach:true,finalPixelDifferences:equal,newQuizQuestions:5});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('pruning/independent-check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Independent pixel shears, clean final frames and five care questions passed.');
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
