import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.toolbar-boundary-runner.mjs',import.meta.url);
const checks=String.raw`{
 const wait=async expr=>{let t=Date.now();while(!await ev(expr)){if(Date.now()-t>20000)throw Error('Timeout '+expr);await sleep(50);}};
 await wait('!document.querySelector("main").classList.contains("loading")');await ev('document.fonts.ready.then(()=>true)');
 const results=[],before=[],label=process.env.TOOLBAR_CHAPTER||'second';
 const measure=async()=>await ev('(()=>{const e=document.querySelector(".scene-controls"),r=e.getBoundingClientRect(),pad=2;return {viewport:[innerWidth,innerHeight],outer:[r.left,r.top,r.right,r.bottom],buttons:[...e.querySelectorAll("button")].map(b=>{const q=b.getBoundingClientRect();return {text:b.textContent,box:[q.left,q.top,q.right,q.bottom],inside:q.left>=r.left+pad-.1&&q.right<=r.right-pad+.1&&q.top>=r.top+pad-.1&&q.bottom<=r.bottom-pad+.1};})};})()');
 await ev('document.querySelector("link[href*=toolbar-frame]").disabled=true');
 for(const width of [690,700,710,720,740]){await S('Emulation.setDeviceMetricsOverride',{width,height:757,deviceScaleFactor:1,mobile:false});await sleep(30);before.push(await measure());}
 await ev('document.querySelector("link[href*=toolbar-frame]").disabled=false');await sleep(100);
 for(const width of [320,360,375,390,480,600,680,681,690,700,710,720,740,760,784,800,819,820,821,844,900,1024,1280]){
  await S('Emulation.setDeviceMetricsOverride',{width,height:757,deviceScaleFactor:1,mobile:width<600});await sleep(30);
  const box=await measure();results.push(box);
  if(box.outer[0]<0||box.outer[2]>width||box.buttons.some(b=>!b.inside))throw Error('Toolbar overflow: '+JSON.stringify(box));
  if([390,700,844].includes(width)){const {data}=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(label+'-toolbar-'+width+'.png',Buffer.from(data,'base64'));}
 }
 fs.writeFileSync(label+'-toolbar-boundaries.json',JSON.stringify({before,results,passed:true,console_errors:logs},null,2));
 if(logs.length)throw Error(logs.join(';'));console.log(label+': 23 widths passed; previous overflow reproduced at '+before.filter(v=>v.buttons.some(b=>!b.inside)).map(v=>v.viewport[0]).join(','));
}
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
