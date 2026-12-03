import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.wet-bed-runner.mjs',import.meta.url);
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 for(const [width,height] of [[1280,900],[390,844]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});await S('Page.navigate',{url});
  for(let n=0;n<150&&!await ev('document.body.dataset.ready==="true"');n++)await sleep(60);
  await ev('window.dryBed=document.querySelector("canvas").getContext("2d").getImageData(0,0,document.querySelector("canvas").width,document.querySelector("canvas").height).data;document.querySelector("#irrigation-toggle").click()');
  for(let n=0;n<150&&!await ev('document.querySelector("canvas").dataset.moisture==="1"');n++)await sleep(60);
  await ev('document.querySelector("#irrigation-toggle").click()');
  const r=await ev('(()=>{const c=document.querySelector("canvas"),wet=c.getContext("2d").getImageData(0,0,c.width,c.height).data,dry=window.dryBed,z=c.width===352?352/288:1,crop=c.width===352?112:0,at=(x,y)=>(Math.floor(y*z)*c.width+Math.floor((x-crop)*z))*4;let soil=0,wetSoil=0,protectedDifferences=0,outsideDifferences=0;for(const x of [210,305])for(const y of [110,125,140,154,170,193]){const k=at(x,y);if(dry[k]>80&&dry[k]>dry[k+1]&&dry[k+1]>dry[k+2]){soil++;if(wet[k]+wet[k+1]+wet[k+2]<(dry[k]+dry[k+1]+dry[k+2])*.8)wetSoil++;}}for(const [x,y] of [[157,110],[257,110],[355,110],[157,132],[257,133],[355,135],[220,184],[310,184]]){const k=at(x,y);for(let j=0;j<4;j++)if(dry[k+j]!==wet[k+j])protectedDifferences++;}for(let y=0;y<90*z;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4;for(let j=0;j<4;j++)if(dry[k+j]!==wet[k+j])outsideDifferences++;}return {soil,wetSoil,protectedDifferences,outsideDifferences};})()');
  assert(r.soil>=8&&r.soil===r.wetSoil,'Dry gap '+JSON.stringify(r));assert(r.protectedDifferences===0,'Wood or pipe changed');assert(r.outsideDifferences===0,'Canopy changed');
  const shot=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('wet-bed-final-'+width+'.png',Buffer.from(shot.data,'base64'));results.push({width,height,...r});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('wet-bed-check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Upper/lower root soil and pipe band wet; wood, pipe and canopy unchanged.');
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
