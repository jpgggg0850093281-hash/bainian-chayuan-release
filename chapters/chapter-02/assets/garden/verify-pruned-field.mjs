import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs',runner=new URL('./.pruned-field-runner.mjs',import.meta.url);
fs.mkdirSync(new URL('./pruned-field/',import.meta.url),{recursive:true});
const checks=String.raw`{
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 const wait=async s=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(50);}throw Error(s+' '+logs);};
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('pruned-field/'+name+'.png',Buffer.from(r.data,'base64'));};
 const canopy=()=>ev('(async()=>{const c=document.querySelector("canvas"),p=c.getContext("2d").getImageData(0,0,c.width,c.height).data,base=new Image();base.src="assets/garden/game/mulch-idle-tan-twigs-v1.png";await base.decode();const b=document.createElement("canvas");b.width=c.width;b.height=c.height;const x=b.getContext("2d"),scale=c.width===352?352/288:1,crop=c.width===352?112:0;x.imageSmoothingEnabled=false;x.scale(scale,scale);x.drawImage(base,crop,0,c.width===352?288:480,270,0,0,c.width===352?288:480,270);const q=x.getImageData(0,0,b.width,b.height).data;let changed=0,outside=0,branchBefore=0,branchAfter=0;for(let y=0;y<Math.floor(70*scale);y++)for(let i=0;i<c.width;i++){const k=(y*c.width+i)*4,sx=i/scale+crop,sy=y/scale;if(p[k]!==q[k]||p[k+1]!==q[k+1]||p[k+2]!==q[k+2]||p[k+3]!==q[k+3]){changed++;if(sx<438||sx>474||sy<17||sy>66)outside++;}if(sx>=451&&sx<=466&&sy>=30&&sy<=63){if(q[k]>50&&q[k]>q[k+1]*1.16&&q[k+1]>q[k+2]*1.1)branchBefore++;if(p[k]>50&&p[k]>p[k+1]*1.16&&p[k+1]>p[k+2]*1.1)branchAfter++;}}return {changed,outside,branchBefore,branchAfter,pruning:c.dataset.pruning,phase:c.dataset.phase};})()');
 for(const [width,height]of [[1280,900],[390,844]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  const p=new URL('garden.html',url);p.search='?review=recovery';await S('Page.navigate',{url:p.href});
  await wait('document.querySelector("canvas")?.dataset.phase==="pruning-ready"');
  assert((await canopy()).changed===0,'Changed canopy before pruning');
  await ev('document.querySelector("#prune-start").click()');await wait('document.querySelector("canvas").dataset.phase==="prune-before"');
  for(let cut=0;cut<3;cut++){await ev('document.querySelector("#prune-target").click()');await wait('Number(document.querySelector("canvas").dataset.pruneCompleted)==='+String(cut+1));}
  await ev('document.querySelector("#fertilizer-start").click()');await wait('document.querySelector("canvas").dataset.phase==="fertilizer-ready"');
  const ready=await canopy();assert(ready.pruning==='after'&&ready.outside===0,'Pruned state leaked outside canopy patch');
  if(width>600)assert(ready.changed>500&&ready.branchBefore>100&&ready.branchAfter===0,'Twig reappeared');
  else assert(ready.changed===0,'Invisible right twig changed mobile crop');
  await ev('window.fixedCanopy=(()=>{const c=document.querySelector("canvas");return c.getContext("2d").getImageData(0,0,c.width,Math.floor(70*(c.width===352?352/288:1))).data;})()');
  await shot('fertilizer-ready-'+width);await ev('document.querySelector("#field-action").click()');
  await wait('document.querySelector("canvas").dataset.phase==="care-complete"');
  const complete=await canopy();assert(complete.pruning==='after'&&complete.branchAfter===0,'Twig returned after fertilizing');
  assert(await ev('(()=>{const c=document.querySelector("canvas"),p=c.getContext("2d").getImageData(0,0,c.width,Math.floor(70*(c.width===352?352/288:1))).data;return p.every((v,i)=>v===window.fixedCanopy[i])})()'),'Canopy changed during fertilizer animation');
  assert(await ev('document.querySelector("canvas").dataset.moisture==="1"&&document.querySelector("canvas").dataset.strawCoverage==="0.4"'),'Lost wet soil or retained straw');
  await shot('complete-'+width);results.push({width,height,ready,complete,canopyStableDuringFertilizer:true,wetSoilAndStrawPreserved:true});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('pruned-field/check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Pruning -> fertilizer -> completed: no twig regrowth, no changes outside the small canopy patch, phone crop and retained ground intact.');
}`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
