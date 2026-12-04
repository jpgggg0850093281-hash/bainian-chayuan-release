import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.action-hints-runner.mjs',import.meta.url);
fs.mkdirSync(new URL('./action-hints/',import.meta.url),{recursive:true});
const checks=String.raw`{
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 const wait=async s=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(50);}throw Error(s+' '+logs);};
 const navigate=async(file,search='')=>{const p=new URL(file,url);p.search=search;await S('Page.navigate',{url:p.href});};
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('action-hints/'+name+'.png',Buffer.from(r.data,'base64'));};
 const pulse=async selector=>{
  const samples=await ev('(async()=>{const e=document.querySelector('+JSON.stringify(selector)+');const list=[];const start=performance.now();await new Promise(resolve=>{function tick(t){const r=e.getBoundingClientRect(),s=getComputedStyle(e),canvas=document.querySelector("canvas"),c=canvas.getBoundingClientRect();list.push({box:[r.x,r.y,r.width,r.height],scene:[c.x,c.y,c.width,c.height],shadow:s.boxShadow,opacity:s.opacity,animation:s.animationName,available:!e.hidden&&!e.disabled,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,text:e.textContent});if(t-start<1300)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick)});return list;})()');
  assert(samples.every(s=>s.available&&s.inside),'Unavailable '+selector);
  assert(new Set(samples.map(s=>s.shadow)).size>5,'No visible glow '+selector);
  assert(samples.every(s=>JSON.stringify(s.box)===JSON.stringify(samples[0].box)&&JSON.stringify(s.scene)===JSON.stringify(samples[0].scene)),'Layout moved '+selector);
  assert(samples.every(s=>s.opacity==='1'&&s.text===samples[0].text),'Text flickered '+selector);
  return {selector,frames:samples.length,stableGeometry:true,animatedShadow:true};
 };
 for(const [width,height]of [[1280,900],[390,667]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await navigate('index.html','?preview=task-guide');await wait('!!document.querySelector(".task-alert")');
  await ev('document.fonts.ready');await sleep(200);
  const guide=await ev('(()=>{const g=document.querySelector("#garden-guide"),r=g.getBoundingClientRect();return {text:g.textContent,hidden:g.hidden,inside:r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight};})()');
  assert(!guide.hidden&&guide.inside&&guide.text.startsWith('!目前任務：水管修好了'),'Task guide missing');
  await pulse('#garden-guide');await shot('task-guide-'+width);
  await ev('document.querySelector("#current-quest").click()');assert(await ev('getComputedStyle(document.querySelector("#garden-guide")).display==="none"'),'Guide overlaps dialogue');
  await ev('document.querySelector("#close-chapter").click()');assert(await ev('!document.querySelector("#garden-guide").hidden'),'Guide did not return');
  await navigate('garden.html');await wait('document.body.dataset.ready==="true"');await ev('document.fonts.ready');
  const buttons=[];buttons.push(await pulse('#irrigation-toggle'));
  await navigate('garden.html','?review=recovery');await wait('document.querySelector("canvas")?.dataset.phase==="pruning-ready"');await wait('!document.querySelector("#prune-start").disabled');
  buttons.push(await pulse('#prune-start'));await shot('prune-start-'+width);
  await ev('document.querySelector("#prune-start").click()');await wait('document.querySelector("canvas").dataset.phase==="prune-before"');
  for(let cut=0;cut<3;cut++){await ev('document.querySelector("#prune-target").click()');await wait('Number(document.querySelector("canvas").dataset.pruneCompleted)==='+String(cut+1));}
  buttons.push(await pulse('#fertilizer-start'));await ev('document.querySelector("#fertilizer-start").click()');
  await wait('document.querySelector("canvas").dataset.phase==="fertilizer-ready"');await ev('document.querySelector("#field-action").click()');await wait('document.querySelector("canvas").dataset.phase==="care-complete"');
  buttons.push(await pulse('#garden-complete'));
  await S('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert(await ev('getComputedStyle(document.querySelector("#garden-complete")).animationName==="none"'),'Reduced motion ignored');
  await S('Emulation.setEmulatedMedia',{features:[]});
  assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'Page overflows');
  results.push({width,height,guide,buttons,reducedMotion:true});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('action-hints/check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Task guide and four garden buttons pulse without text flicker or layout movement on desktop and phone.');
}`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
