import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.record-prune-runner.mjs',import.meta.url);
const record=String.raw`
 await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 const previewURL=new URL(url);previewURL.searchParams.set('review','prune-before');
 await S('Page.navigate',{url:previewURL.href});
 for(let i=0;i<200;i++){if(await ev('document.body.dataset.ready==="true"&&document.querySelector("canvas").dataset.phase==="prune-before"'))break;await sleep(80);}
 const captured=await ev('(async()=>{'+
 'const wait=ms=>new Promise(r=>setTimeout(r,ms)),source=document.querySelector("#garden-scene");'+
 'if(source.dataset.phase!=="prune-before")throw Error("Scene not ready");'+
 'const out=document.createElement("canvas");out.width=source.width*2;out.height=source.height*2;const x=out.getContext("2d");x.imageSmoothingEnabled=false;let raf;'+
 'function copy(){x.drawImage(source,0,0,out.width,out.height);raf=requestAnimationFrame(copy)}copy();'+
 'const mime=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"].find(m=>MediaRecorder.isTypeSupported(m));'+
 'const stream=out.captureStream(24),recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4000000}),chunks=[];'+
 'recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.start(100);const started=performance.now();'+
 'await wait(1100);for(let i=0;i<3;i++){document.querySelector("#prune-target").click();for(let t=0;t<150;t++){await wait(50);if(Number(source.dataset.pruneCompleted)===i+1)break;}if(Number(source.dataset.pruneCompleted)!==i+1)throw Error("Cut did not complete");if(i<2)await wait(650);}await wait(1100);'+
 'await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop()});cancelAnimationFrame(raf);stream.getTracks().forEach(t=>t.stop());'+
 'const blob=new Blob(chunks,{type:mime}),data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(blob)});'+
 'const v=document.createElement("video");v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(blob);await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=reject});'+
 'const sheet=document.createElement("canvas");sheet.width=source.width*3;sheet.height=source.height*2;const c=sheet.getContext("2d");let frame=0;'+
 'await new Promise(async(resolve,reject)=>{v.onended=resolve;v.onerror=reject;function step(now,meta){if(frame<6&&meta.mediaTime>=frame*((Number.isFinite(v.duration)?v.duration:9)/6)){const px=frame%3*source.width,py=Math.floor(frame/3)*source.height;c.drawImage(v,px,py,source.width,source.height);frame++}if(!v.ended)v.requestVideoFrameCallback(step)}v.requestVideoFrameCallback(step);await v.play()});'+
 'return {data,mime,width:out.width,height:out.height,elapsed:(performance.now()-started)/1000,frames:frame,sheet:sheet.toDataURL(),completed:source.dataset.pruneCompleted};})()');
 const extension=captured.mime.startsWith('video/mp4')?'mp4':'webm';
 const prefix=process.env.CH02_PRUNE_PREVIEW_NAME||'mobile-pruning-preview';
 fs.writeFileSync('pruning/'+prefix+'.'+extension,Buffer.from(captured.data.split(',')[1],'base64'));
 fs.writeFileSync('pruning/'+prefix+'-check.png',Buffer.from(captured.sheet.split(',')[1],'base64'));
 delete captured.data;delete captured.sheet;captured.extension=extension;
 fs.writeFileSync('pruning/'+prefix+'-check.json',JSON.stringify(captured,null,2));console.log(JSON.stringify(captured));
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+record));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
