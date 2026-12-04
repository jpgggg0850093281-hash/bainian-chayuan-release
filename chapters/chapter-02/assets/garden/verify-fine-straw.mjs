import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.fine-straw-runner.mjs',import.meta.url);
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 const wait=async s=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(60);}throw Error(s+' '+logs);};
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name,Buffer.from(r.data,'base64'));};
 const page=new URL(url);page.searchParams.set('review','prune-before');
 for(const [width,height] of [[1280,900],[390,667]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});await S('Page.navigate',{url:page.href});
  await wait('document.body.dataset.ready==="true"&&document.querySelector("canvas").dataset.phase==="prune-before"');
  await shot('fine-straw-prune-'+width+'.png');
  const material=await ev('(async()=>{const a=new Image(),b=new Image();a.src="assets/garden/game/prune-clean-background.png";b.src="assets/garden/game/mulch-idle-tan-twigs-v1.png";await Promise.all([a.decode(),b.decode()]);const plate=window.createChapterTwoPruneStrawPlate(a,b),old=document.createElement("canvas");old.width=480;old.height=290;old.getContext("2d").drawImage(a,0,0);const p=plate.getContext("2d").getImageData(0,0,480,290).data,o=old.getContext("2d").getImageData(0,0,480,290).data;let canopyDifferences=0,hardwareDifferences=0,woodDifferences=0,changed=0;for(let y=0;y<270;y++)for(let x=0;x<480;x++){const k=(y*480+x)*4;let diff=false;for(let c=0;c<4;c++)if(p[k+c]!==o[k+c])diff=true;if(diff){changed++;if(y<140)canopyDifferences++;if(y>=254&&y<=260||[105,238,373].some(cx=>Math.abs(x-cx)<=6&&y>=241&&y<=267)&&(o[k]<140||o[k]>o[k+1]*1.7))hardwareDifferences++;}}for(const [x,y] of [[104,155],[103,180],[106,205],[106,222],[78,205],[128,205],[239,151],[238,175],[240,204],[236,217],[213,207],[265,199],[374,150],[374,179],[374,206],[365,218],[398,206]])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=((y+dy)*480+x+dx)*4;for(let c=0;c<4;c++)if(p[k+c]!==o[k+c])woodDifferences++;}window.fineStrawPlate=plate;return {canopyDifferences,hardwareDifferences,woodDifferences,changed};})()');
  assert(material.canopyDifferences===0&&material.hardwareDifferences===0,'Canopy or hardware changed '+JSON.stringify(material));
  assert(material.woodDifferences===0,'Wood changed '+JSON.stringify(material));assert(material.changed>12000,'Old straw not replaced');
  if(width===1280){const data=await ev('window.fineStrawPlate.toDataURL().split(",")[1]');fs.writeFileSync('fine-straw-plate.png',Buffer.from(data,'base64'));}
  for(let n=1;n<=3;n++){
   const p=await ev('(()=>{const b=document.querySelector("#prune-target"),r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,ok:!b.disabled&&r.left>=0&&r.right<=innerWidth};})()');assert(p.ok,'Prune target clipped');
   for(const type of ['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:'left',clickCount:1});
   await wait('Number(document.querySelector("canvas").dataset.pruneCompleted)==='+n);
  }
  await shot('fine-straw-complete-'+width+'.png');
  assert(await ev('!document.querySelector("#fertilizer-start").hidden'),'Next step missing');
  await ev('document.querySelector("#fertilizer-start").click()');assert(await ev('document.querySelector("canvas").dataset.strawCoverage==="0.4"'),'Later straw state lost');
  results.push({width,height,material,cuts:3,returnToFertilizer:true});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('fine-straw-check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Fine straw, original canopy/wood/hardware, three cuts and fertilizer return checked.');
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
