import fs from 'node:fs';
import cp from 'node:child_process';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs',runner=new URL('./.water-channel-runner.mjs',import.meta.url);
const previous=cp.execFileSync('git',['show','41389016986a5db2760a91c19f7b53ac908d84cd:chapters/chapter-02/chapter-water-motion.js'],{encoding:'utf8'});
fs.mkdirSync(new URL('./water-channel-review/frames/',import.meta.url),{recursive:true});
const checks=String.raw`{
 const assert=(v,m)=>{if(!v)throw Error(m);};
 for(let n=0;n<180&&!await ev('!!window.chapterTwoMotionReview');n++)await sleep(60);
 await ev('window.chapterTwoMotionReview.at(0)');
 const setup=await ev('(async()=>{const load=async src=>{const i=new Image();i.src=src;await i.decode();return i;};const [backdrop,repairPipe,wheelAtlas]=await Promise.all([load("../../assets/scene-sluice-wide-gate.png"),load("assets/repair-integration/scene-pipe-redesign/scene-pipe-grounded.png"),load("assets/repair-integration/waterwheel-integrated/scene-patch-atlas.png")]);const masks=[[[426,103],[434,105],[426,124],[425,145],[426,161],[412,162],[413,123],[419,111]],[[400,113],[408,113],[403,117],[397,122],[390,127],[380,129],[382,125],[389,122],[392,116]],[[371,144],[379,146],[390,146],[395,155],[410,158],[437,164],[443,170],[432,170],[411,165],[392,163],[375,157]],[[424,187],[445,187],[452,191],[459,194],[470,201],[479,207],[479,222],[455,215],[451,207],[442,199],[431,193]],[[420,168],[446,169],[448,190],[421,191]]];const oldFactory=new Function("window","document",'+JSON.stringify(previous)+'+";return window.createChapterTwoWaterMotion;")({},document),args={backdrop,repairPipe,wheelAtlas,masks},old=oldFactory(args),current=window.createChapterTwoWaterMotion(args),make=(w=480,h=270)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;},a=make(),b=make(),motion=make(),underlay=make();underlay.getContext("2d").imageSmoothingEnabled=false;underlay.getContext("2d").drawImage(backdrop,0,0,480,270);underlay.getContext("2d").drawImage(repairPipe,0,0);const paint=(c,renderer,t)=>{const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(underlay,0,0);renderer.paint(motion.getContext("2d"),t);x.drawImage(motion,0,0);};window.channelReview={old,current,a,b,paint,zoom:make(684,564),underlay};return {paths:current.paths,gatePixelCount:current.gatePixelCount};})()');
 const continuous=setup.paths.find(p=>p.points.some(([x,y])=>x===432&&y===177));
 assert(continuous&&continuous.points[0][1]<160&&continuous.points.at(-1)[1]>210,'Water path breaks at gate');
 let nonWaterDifferences=0,warmCrossbarPixels=0,changedGate=0;
 for(let frame=0;frame<90;frame++){
  const r=await ev('(()=>{const s=window.channelReview,t='+frame+'/30;s.paint(s.a,s.old,t);s.paint(s.b,s.current,t);const p=s.a.getContext("2d").getImageData(0,0,480,270).data,q=s.b.getContext("2d").getImageData(0,0,480,270).data;let nonWater=0,warm=0,gate=0;for(let y=0;y<270;y++)for(let x=0;x<480;x++){const k=(y*480+x)*4;let diff=false;for(let c=0;c<4;c++)if(p[k+c]!==q[k+c])diff=true;if(diff){if(x>=414&&x<453&&y>=158&&y<194)gate++;else if(!s.old.mask[y*480+x]&&!s.current.mask[y*480+x])nonWater++;}if(x>=425&&x<=442&&y>=169&&y<=174&&q[k]>q[k+1]*1.3&&q[k]>q[k+2]*1.3)warm++;}const z=s.zoom.getContext("2d");z.imageSmoothingEnabled=false;z.drawImage(s.b,366,134,114,94,0,0,684,564);return {nonWater,warm,gate,image:s.zoom.toDataURL().split(",")[1]};})()');
  nonWaterDifferences+=r.nonWater;warmCrossbarPixels+=r.warm;changedGate+=r.gate;
  fs.writeFileSync('water-channel-review/frames/frame-'+String(frame).padStart(3,'0')+'.png',Buffer.from(r.image,'base64'));
 }
 assert(nonWaterDifferences===0,'Bank, pipe or wheel changed');assert(warmCrossbarPixels===0,'Old wood returned');assert(changedGate>1000,'No gate restoration');
 const path=continuous.points,segments=[];let distance=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,start:distance,len});distance+=len;}
 const at=d=>{const e=segments.find(e=>d<=e.start+e.len)||segments.at(-1),t=(d-e.start)/e.len;return [e.a[0]+(e.b[0]-e.a[0])*t,e.a[1]+(e.b[1]-e.a[1])*t];};let maxStep=0;for(let d=1;d<distance;d+=.5){const a=at(d-.5),b=at(d);maxStep=Math.max(maxStep,Math.hypot(a[0]-b[0],a[1]-b[1]));}assert(maxStep<=.501,'Flow jumps at join');
 assert(!logs.length,logs.join(';'));const result={frames:90,nonWaterDifferences,warmCrossbarPixels,changedGate,continuousPath:continuous,speed:continuous.speed,maxHalfPixelStep:maxStep,consoleErrors:logs};fs.writeFileSync('water-channel-review/check.json',JSON.stringify(result,null,2));console.log(JSON.stringify({frames:90,nonWaterDifferences,warmCrossbarPixels,maxHalfPixelStep:maxStep}));
}
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\nconst previous='+JSON.stringify(previous)+';\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
