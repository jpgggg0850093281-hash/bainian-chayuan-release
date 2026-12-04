import fs from 'node:fs';
import cp from 'node:child_process';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.gate-cleanup-runner.mjs',import.meta.url);
const previous=cp.execFileSync('git',['show','41389016986a5db2760a91c19f7b53ac908d84cd:chapters/chapter-02/chapter-water-motion.js'],{encoding:'utf8'});
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);};
 for(let n=0;n<180&&!await ev('!!window.chapterTwoMotionReview');n++)await sleep(60);
 await ev('window.chapterTwoMotionReview.at(0)');
 const stats=await ev('(async()=>{const load=async src=>{const i=new Image();i.src=src;await i.decode();return i;};const [backdrop,repairPipe,wheelAtlas]=await Promise.all([load("../../assets/scene-sluice-wide-gate.png"),load("assets/repair-integration/scene-pipe-redesign/scene-pipe-grounded.png"),load("assets/repair-integration/waterwheel-integrated/scene-patch-atlas.png")]);const masks=[[[426,103],[434,105],[426,124],[425,145],[426,161],[412,162],[413,123],[419,111]],[[400,113],[408,113],[403,117],[397,122],[390,127],[380,129],[382,125],[389,122],[392,116]],[[371,144],[379,146],[390,146],[395,155],[410,158],[437,164],[443,170],[432,170],[411,165],[392,163],[375,157]],[[424,187],[445,187],[452,191],[459,194],[470,201],[479,207],[479,222],[455,215],[451,207],[442,199],[431,193]],[[420,168],[446,169],[448,190],[421,191]]];const oldFactory=new Function("window","document",'+JSON.stringify(previous)+'+";return window.createChapterTwoWaterMotion;")({},document),before=oldFactory({backdrop,repairPipe,wheelAtlas,masks}),after=window.createChapterTwoWaterMotion({backdrop,repairPipe,wheelAtlas,masks});const make=()=>{const c=document.createElement("canvas");c.width=480;c.height=270;return c;},base=make(),a=make(),b=make(),motion=make(),paint=(c,renderer,time)=>{const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(backdrop,0,0,480,270);x.drawImage(repairPipe,0,0);renderer.paint(motion.getContext("2d"),time);x.drawImage(motion,0,0);};let outside=0,changed=0,crossbarWarmPixels=0;for(let f=0;f<90;f++){paint(a,before,f/30);paint(b,after,f/30);const p=a.getContext("2d").getImageData(0,0,480,270).data,q=b.getContext("2d").getImageData(0,0,480,270).data;for(let y=0;y<270;y++)for(let x=0;x<480;x++){const k=(y*480+x)*4;let d=false;for(let c=0;c<4;c++)if(p[k+c]!==q[k+c])d=true;if(x>=425&&x<=442&&y>=169&&y<=174&&q[k]>q[k+1]*1.3&&q[k]>q[k+2]*1.3)crossbarWarmPixels++;if(d){changed++;if((x<414||x>=453||y<158||y>=194)&&!before.mask[y*480+x]&&!after.mask[y*480+x])outside++;}}}paint(a,before,0);paint(b,after,0);window.gateBefore=a;window.gateAfter=b;const zoom=(c)=>{const z=document.createElement("canvas");z.width=480;z.height=432;const x=z.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(c,402,150,60,54,0,0,480,432);return z;};window.gateZoomBefore=zoom(a);window.gateZoomAfter=zoom(b);return {outside,changed,crossbarWarmPixels,frames:90};})()');
 for(const [key,file] of [['gateBefore','gate-before-native.png'],['gateAfter','gate-after-native.png'],['gateZoomBefore','gate-before-zoom.png'],['gateZoomAfter','gate-after-zoom.png']]){const data=await ev('window.'+key+'.toDataURL().split(",")[1]');fs.writeFileSync(file,Buffer.from(data,'base64'));}
 assert(stats.outside===0,'Non-water outside gate changed '+JSON.stringify(stats));
 assert(stats.crossbarWarmPixels===0&&stats.changed>1000,'Wooden crossbar residue '+JSON.stringify(stats));
 const story=[];
 for(const [width,height] of [[1280,900],[390,844]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await ev('document.querySelector("#story-book").click()');
  const text=await ev('document.querySelector("#chapter-line").textContent');assert(/滴灌.*鋪稻草.*好轉後.*修剪枯枝.*有機肥料.*五題問答.*紀念幣/.test(text),'Story outdated');
  assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'Story overflows');
  const shot=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync('story-updated-'+width+'.png',Buffer.from(shot.data,'base64'));story.push({width,height,text});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('gate-cleanup-check.json',JSON.stringify({stats,story,consoleErrors:logs},null,2));console.log(JSON.stringify(stats));
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\nconst previous='+JSON.stringify(previous)+';\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
