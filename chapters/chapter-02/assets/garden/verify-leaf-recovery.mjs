import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs',runner=new URL('./.leaf-recovery-runner.mjs',import.meta.url);
fs.mkdirSync(new URL('./leaf-recovery/',import.meta.url),{recursive:true});
const checks=String.raw`{
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 const wait=async s=>{for(let i=0;i<200;i++){if(await ev(s))return;await sleep(50);}throw Error(s+' '+logs);};
 for(const [width,height]of [[1280,900],[390,667]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});await S('Page.navigate',{url});
  await wait('document.body.dataset.ready==="true"');
  assert(await ev('document.querySelector("canvas").dataset.leafVigor==="0"'),'Starts healthy');
  const shot=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('leaf-recovery/before-'+width+'.png',Buffer.from(shot.data,'base64'));
  await ev('document.querySelector("#irrigation-toggle").click()');await wait('document.querySelector("canvas").dataset.moisture==="1"');
  assert(await ev('document.querySelector("canvas").dataset.leafVigor==="0"'),'Watering turned leaves green too early');
  await ev('document.querySelector("#irrigation-toggle").click()');
  const captured=await ev('(async()=>{const c=document.querySelector("canvas"),out=document.createElement("canvas");out.width=c.width*2;out.height=c.height*2;const x=out.getContext("2d");x.imageSmoothingEnabled=false;const mime=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"].find(m=>MediaRecorder.isTypeSupported(m)),stream=out.captureStream(30),recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4000000}),chunks=[],samples=[],stills=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};let started,lastSample=-200,ground,baseline,raf,midSaved=false,nonLeafChanges=0,layoutChange=0;const rect=()=>{const r=c.getBoundingClientRect();return [r.x,r.y,r.width,r.height];},read=()=>c.getContext("2d").getImageData(0,0,c.width,c.height).data,lower=Math.ceil(125*c.width/(c.width===352?288:480)),metric=p=>{let sum=0,n=0;for(let y=0;y<Math.min(c.height,90*c.width/(c.width===352?288:480));y++)for(let i=0;i<c.width;i++){const k=(y*c.width+i)*4;sum+=p[k+1]-p[k];n++;}return sum/n;};const done=new Promise(resolve=>{function step(t){x.drawImage(c,0,0,out.width,out.height);const phase=c.dataset.phase,vigor=Number(c.dataset.leafVigor);if(phase==="recovery-wait"&&started===undefined){started=t;ground=read();baseline=rect();recorder.start(100);stills.push(c.toDataURL());}if(started!==undefined){const elapsed=t-started;if(elapsed-lastSample>=90||phase==="pruning-ready"){lastSample=elapsed;const p=read(),r=rect();for(let y=lower;y<c.height;y++)for(let i=0;i<c.width;i++){const k=(y*c.width+i)*4;for(let a=0;a<4;a++)if(p[k+a]!==ground[k+a])nonLeafChanges++;}for(let i=0;i<4;i++)layoutChange=Math.max(layoutChange,Math.abs(r[i]-baseline[i]));samples.push({ms:elapsed,vigor,green:metric(p)});if(!midSaved&&vigor>=.45&&vigor<=.75){midSaved=true;stills.push(c.toDataURL());}if(phase==="pruning-ready"){stills.push(c.toDataURL());resolve();return;}}}raf=requestAnimationFrame(step)}raf=requestAnimationFrame(step)});document.querySelector("#field-action").click();await done;await new Promise(r=>setTimeout(r,150));await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop()});cancelAnimationFrame(raf);stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:mime}),data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(blob)});return {mime,data,samples,stills,nonLeafChanges,layoutChange};})()');
  const s=captured.samples;assert(s.length>=20&&s[0].vigor<.02&&s.at(-1).vigor===1,'Missing smooth endpoints');
  assert(s.at(-1).ms>=2800&&s.at(-1).ms<4500,'Wrong recovery duration');
  let maxStep=0;for(let i=1;i<s.length;i++){assert(s[i].vigor>=s[i-1].vigor&&s[i].green>=s[i-1].green-.03,'Color reversed');maxStep=Math.max(maxStep,s[i].vigor-s[i-1].vigor);}
  assert(maxStep<.16&&captured.stills.length===3,'Color jumps');assert(captured.nonLeafChanges===0&&captured.layoutChange<1,'Soil/straw/frame changed');
  const ext=captured.mime.startsWith('video/mp4')?'mp4':'webm';fs.writeFileSync('leaf-recovery/transition-'+width+'.'+ext,Buffer.from(captured.data.split(',')[1],'base64'));
  for(let i=0;i<3;i++)fs.writeFileSync('leaf-recovery/state-'+width+'-'+i+'.png',Buffer.from(captured.stills[i].split(',')[1],'base64'));
  delete captured.data;delete captured.stills;results.push({width,height,maxSampleVigorStep:maxStep,...captured});
  const after=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('leaf-recovery/after-'+width+'.png',Buffer.from(after.data,'base64'));
  await ev('document.querySelector("#prune-start").click()');await wait('document.querySelector("canvas").dataset.phase==="prune-before"');
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('leaf-recovery/check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log(JSON.stringify(results.map(r=>({width:r.width,height:r.height,samples:r.samples.length,maxStep:r.maxSampleVigorStep,nonLeafChanges:r.nonLeafChanges,layoutChange:r.layoutChange,mime:r.mime}))));
}`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
