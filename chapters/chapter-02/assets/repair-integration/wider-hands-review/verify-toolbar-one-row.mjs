import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.toolbar-row-runner.mjs',import.meta.url);
const checks=String.raw`{
 const wait=async expr=>{let t=Date.now();while(!await ev(expr)){if(Date.now()-t>20000)throw Error('Timeout '+expr);await sleep(50);}};
 await wait('!document.querySelector("main").classList.contains("loading")');await ev('document.fonts.ready.then(()=>true)');
 const results=[],label=process.env.TOOLBAR_CHAPTER||'second';
 const measure=async()=>await ev('(()=>{const e=document.querySelector(".scene-controls"),r=e.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],outer:[r.left,r.top,r.right,r.bottom],scroll:[e.scrollWidth,e.clientWidth],buttons:[...e.querySelectorAll("button")].map(b=>{const q=b.getBoundingClientRect();return {text:b.textContent,box:[q.left,q.top,q.right,q.bottom]};})};})()');
 for(const width of [320,360,375,390,480,600,680,681,690,700,710,720,740,760,784,800,819,820,821,844,900,1024,1280]){
  await S('Emulation.setDeviceMetricsOverride',{width,height:757,deviceScaleFactor:1,mobile:width<600});await sleep(50);await ev('document.querySelector(".scene-controls").scrollLeft=0');
  const box=await measure();results.push(box);const centers=box.buttons.map(b=>(b.box[1]+b.box[3])/2);
  if(Math.max(...centers)-Math.min(...centers)>1)throw Error('Wrapped controls '+width);
  if(box.outer[0]<0||box.outer[2]>width)throw Error('Frame outside screen '+width);
  if(width>=600&&box.buttons.some(b=>b.box[0]<box.outer[0]+2||b.box[2]>box.outer[2]-2))throw Error('Controls outside frame '+width);
  if(width<600){await ev('(()=>{const e=document.querySelector(".scene-controls");e.scrollLeft=e.scrollWidth;})()');await sleep(30);const end=await measure();if(end.buttons.at(-1).box[2]>end.outer[2]-2)throw Error('Pause unreachable '+width);await ev('document.querySelector(".scene-controls").scrollLeft=0');}
  if([390,700,844].includes(width)){const {data}=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(label+'-one-row-'+width+'.png',Buffer.from(data,'base64'));}
 }
 fs.writeFileSync(label+'-one-row-check.json',JSON.stringify({results,passed:true,console_errors:logs},null,2));
 if(logs.length)throw Error(logs.join(';'));console.log(label+': all 23 widths remain one row; 600px and wider show every control; narrow phones can scroll to pause.');
}
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
