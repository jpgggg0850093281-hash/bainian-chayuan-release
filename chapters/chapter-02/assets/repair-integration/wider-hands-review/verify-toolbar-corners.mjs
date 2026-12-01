import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.toolbar-corners-runner.mjs',import.meta.url);
const checks=String.raw`{
 const wait=async expr=>{let t=Date.now();while(!await ev(expr)){if(Date.now()-t>20000)throw Error('Timeout '+expr);await sleep(50);}};
 await wait('!document.querySelector("main").classList.contains("loading")');await ev('document.fonts.ready.then(()=>true)');
 const results=[],label=process.env.TOOLBAR_CHAPTER||'second';
 const measure=async()=>await ev('(()=>{const e=document.querySelector(".scene-controls"),s=getComputedStyle(e),rect=n=>{const r=n.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom];};return {viewport:[innerWidth,innerHeight],outer:rect(e),border:s.borderTopWidth,background:s.backgroundColor,groups:[...e.children].map(g=>{const r=g.getBoundingClientRect(),style=getComputedStyle(g);return {box:rect(g),border:style.borderTopWidth,scroll:[g.scrollWidth,g.clientWidth],buttons:[...g.querySelectorAll("button")].map(b=>({text:b.textContent,box:rect(b)}))};})};})()');
 for(const width of [320,360,390,480,600,680,690,700,720,784,820,844,1024,1280]){
  await S('Emulation.setDeviceMetricsOverride',{width,height:757,deviceScaleFactor:1,mobile:width<600});await sleep(50);await ev('document.querySelector(".scene-utilities").scrollLeft=0');
  const box=await measure();results.push(box);const [left,right]=box.groups;
  if(box.border!=='0px'||box.background!=='rgba(0, 0, 0, 0)')throw Error('Combined frame remains');
  if(left.border!=='2px'||right.border!=='2px'||Math.abs(left.box[0]-box.outer[0])>1||Math.abs(right.box[2]-box.outer[2])>1||left.box[2]+7>right.box[0]||Math.abs(left.box[3]-right.box[3])>1)throw Error('Corner frames misplaced '+JSON.stringify(box));
  for(const group of box.groups){const centers=group.buttons.map(b=>(b.box[1]+b.box[3])/2);if(Math.max(...centers)-Math.min(...centers)>1)throw Error('Wrapped group '+width);if(group.buttons.some(b=>b.box[1]<group.box[1]+2||b.box[3]>group.box[3]-2))throw Error('Vertical overflow '+width);}
  if(width>=600&&right.buttons.some(b=>b.box[0]<right.box[0]+2||b.box[2]>right.box[2]-2))throw Error('Clipped controls '+width);
  await ev('(()=>{const e=document.querySelector(".scene-utilities");e.scrollLeft=e.scrollWidth;})()');await sleep(30);const end=await measure();if(end.groups[1].buttons.at(-1).box[2]>end.groups[1].box[2]-2)throw Error('Pause inaccessible '+width);await ev('document.querySelector(".scene-utilities").scrollLeft=0');
  if([390,700,844].includes(width)){const {data}=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(label+'-corners-'+width+'.png',Buffer.from(data,'base64'));}
 }
 fs.writeFileSync(label+'-corners-check.json',JSON.stringify({results,passed:true,console_errors:logs},null,2));
 if(logs.length)throw Error(logs.join(';'));console.log(label+': two independent bottom corner frames passed at 14 widths.');
}
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
