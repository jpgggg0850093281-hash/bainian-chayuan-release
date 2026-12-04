import fs from 'node:fs';
import cp from 'node:child_process';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs',runner=new URL('./.cold-base-runner.mjs',import.meta.url);
const legacyRef='d76766873d5e6a791ad663f9ac29e104607413b8',repo=new URL('../../../../',import.meta.url);
const legacy=Object.fromEntries(['garden-field.js','garden.js'].map(name=>[name,cp.execFileSync('git',['show',legacyRef+':chapters/chapter-02/'+name],{cwd:repo,encoding:'utf8'})]));
fs.mkdirSync(new URL('./verified-base/',import.meta.url),{recursive:true});
const checks=`{const legacy=${JSON.stringify(legacy)},legacyRef=${JSON.stringify(legacyRef)};`+String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 const wait=async s=>{for(let i=0;i<400;i++){if(await ev(s))return;await sleep(50);}throw Error(s+' '+logs);};
 const shot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('verified-base/'+name+'.png',Buffer.from(r.data,'base64'));};
 let legacyMode=true;
 subs.push(m=>{if(m.method!=='Fetch.requestPaused')return;const name=new URL(m.params.request.url).pathname.split('/').at(-1);if(legacyMode&&legacy[name])void S('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript'}],body:Buffer.from(legacy[name]).toString('base64')});else void S('Fetch.continueRequest',{requestId:m.params.requestId});});
 await S('Fetch.enable',{patterns:[{urlPattern:'*garden-field.js*',requestStage:'Request'},{urlPattern:'*garden.js*',requestStage:'Request'}]});
 await S('Page.addScriptToEvaluateOnNewDocument',{source:'(()=>{const original=CanvasRenderingContext2D.prototype.drawImage;window.suppressedBaseReads=0;CanvasRenderingContext2D.prototype.drawImage=function(source,...args){if(source instanceof HTMLImageElement&&source.src.includes("mulch-idle-tan-twigs-v1.png")){window.suppressedBaseReads++;return;}return original.call(this,source,...args);};})()'});
 const pixels=()=>ev('(()=>{const c=document.querySelector("#garden-scene"),p=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let opaque=0,green=0;for(let i=0;i<p.length;i+=4){if(p[i+3]===255)opaque++;if(p[i+1]>p[i]*1.1&&p[i+3])green++}return {opaque,total:p.length/4,green,suppressed:window.suppressedBaseReads,phase:c.dataset.phase,visible:c.dataset.baseVisible,status:document.querySelector("#garden-status").textContent,ready:document.body.dataset.ready}})()');
 await S('Emulation.setDeviceMetricsOverride',{width:390,height:667,deviceScaleFactor:1,mobile:true});await S('Page.navigate',{url});await wait('document.body.dataset.ready==="true"');
 const before=await pixels();assert(before.opaque===0&&before.suppressed>0,'Legacy symptom not reproduced');assert(await ev('!document.querySelector("#irrigation-toggle").disabled'),'Legacy no longer exposes button');
 await ev('document.querySelector("#irrigation-toggle").click()');await sleep(500);const withWater=await pixels();assert(withWater.opaque<withWater.total*.01&&withWater.phase==='irrigating','Legacy no longer matches water-only failure');await shot('legacy-water-only');
 results.push({legacyRef,reproduced:{before,withWater}});legacyMode=false;
 for(const [width,height]of [[1280,900],[390,844],[390,667],[320,568]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});const p=new URL(url);p.search='?verify-cold='+width+'x'+height;await S('Page.navigate',{url:p.href});await wait('document.body.dataset.ready==="true"');
  const initial=await pixels();assert(initial.opaque===initial.total&&initial.visible==='true'&&initial.green>500,'New cold base is missing');await shot('initial-'+width+'x'+height);
  await ev('document.querySelector("#irrigation-toggle").click()');await wait('document.querySelector("canvas").dataset.moisture==="1"');const wet=await pixels();assert(wet.opaque===wet.total,'Base disappeared after watering');await ev('document.querySelector("#irrigation-toggle").click()');await ev('document.querySelector("#field-action").click()');await wait('document.querySelector("canvas").dataset.phase==="pruning-ready"');
  const recovered=await pixels();assert(recovered.opaque===recovered.total&&recovered.visible==='true','Base disappeared during recovery');await shot('recovered-'+width+'x'+height);
  results.push({width,height,initial,wet,recovered,originalImageReadbackSuppressed:true});
 }
 // A genuinely failed paint must not be advertised as a playable empty scene.
 await S('Page.addScriptToEvaluateOnNewDocument',{source:'CanvasRenderingContext2D.prototype.putImageData=function(){};'});
 const fail=new URL(url);fail.search='?verify-paint-failure';await S('Page.navigate',{url:fail.href});await wait('document.querySelector("#garden-status").textContent.includes("未能載入")');
 assert(await ev('document.body.dataset.ready!=="true"&&[...document.querySelectorAll("footer button")].every(b=>b.hidden&&b.disabled)'),'Empty scene still playable');
 await shot('paint-failure-blocked');
 assert(!logs.length,logs.join(';'));fs.writeFileSync('verified-base/check.json',JSON.stringify({results,emptySceneBlocked:true,consoleErrors:logs},null,2));console.log('Old water-only cold-load failure reproduced; verified pixels retain the scene at four sizes; empty paint blocks gameplay.');
}`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('awaitPromise: true, returnByValue: true','awaitPromise: true, returnByValue: true, timeout: 15000').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
