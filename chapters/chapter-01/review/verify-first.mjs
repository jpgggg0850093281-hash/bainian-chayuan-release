import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.first-runner.mjs',import.meta.url);
const checks=String.raw`{
 const wait=async(expression)=>{let start=Date.now();while(!await ev(expression)){if(Date.now()-start>20000)throw Error('Timeout '+expression);await sleep(50);}};
 const shot=async name=>{const {data}=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name+'.png',Buffer.from(data,'base64'));};
 await wait('!document.querySelector("main").classList.contains("loading")');
 await sleep(400);await shot('first-main-new-background');
 const resources=await ev('performance.getEntriesByType("resource").map(e=>e.name)');
 if(!resources.some(u=>u.includes('scene-patch-atlas.png'))||!resources.some(u=>u.includes('scene-pipe-grounded.png')))throw Error('Missing approved scene art');
 await S('Page.navigate',{url:new URL('?dev=1&scene=tea-garden&step=pick',process.argv[process.argv.indexOf('--url')+1]).href});
 await wait('document.querySelector("#harvest-view")?.open');
 const hands=[];
 for(const [object,selector] of [['shoot-a','#harvest-left-hand'],['shoot-e','#harvest-hand']]){
   await ev('document.querySelector("[data-object='+object+']").click()');
   await wait('document.querySelector('+JSON.stringify(selector)+').src.includes("harvest-grip-wrist-fixed.png")');
   hands.push(await ev('(()=>{const i=document.querySelector('+JSON.stringify(selector)+');return {src:i.src,w:i.naturalWidth,h:i.naturalHeight,transform:i.style.transform};})()'));
   await shot(object+'-grip');await sleep(1100);
 }
 if(hands.some(h=>h.w!==640||h.h!==180))throw Error('Hand resized');
 if(logs.length)throw Error(logs.join(';'));
 fs.writeFileSync('first-check.json',JSON.stringify({approved_background_loaded:true,both_hands:hands,console_errors:logs,passed:true},null,2));
 console.log('First chapter background and both picking hands passed.');
}
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}

