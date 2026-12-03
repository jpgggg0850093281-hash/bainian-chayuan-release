import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.wrong-flash-runner.mjs',import.meta.url);
const checks=String.raw`
 const assert=(v,m)=>{if(!v)throw Error(m);},results=[];
 const wait=async s=>{for(let i=0;i<180;i++){if(await ev(s))return;await sleep(60);}throw Error(s);};
 const quizFlashShot=async name=>{const r=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name,Buffer.from(r.data,'base64'));};
 for(const [width,height] of [[1280,900],[390,844]]){
  await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  const page=new URL(url);page.searchParams.set('preview','quiz');await S('Page.navigate',{url:page.href});
  await wait('document.querySelector("#chapter-panel")?.classList.contains("quiz-invitation")');
  await ev('document.querySelector("#chapter-actions button").click()');
  await wait('document.querySelector("[data-quiz-choice=wrong-0]")');
  const base=await ev('getComputedStyle(document.querySelector("[data-quiz-choice=correct]")).backgroundColor');
  await ev('document.querySelector("[data-quiz-choice=wrong-0]").click()');await sleep(80);
  const red=await ev('(()=>{const b=document.querySelector("[data-quiz-choice=wrong-0]"),s=getComputedStyle(b);return {color:s.backgroundColor,opacity:s.opacity,disabled:b.disabled,animations:b.getAnimations().filter(a=>a.playState==="running").length};})()');
  assert(red.disabled&&red.animations===1&&red.color==='rgb(124, 41, 41)'&&red.opacity==='1','No visible red flash '+JSON.stringify(red));
  await quizFlashShot('wrong-red-'+width+'.png');await sleep(650);
  const dim=await ev('(()=>{const b=document.querySelector("[data-quiz-choice=wrong-0]"),s=getComputedStyle(b);return {color:s.backgroundColor,opacity:s.opacity,disabled:b.disabled,running:b.getAnimations().filter(a=>a.playState==="running").length};})()');
  assert(dim.disabled&&dim.color==='rgb(41, 48, 45)'&&dim.running===0,'Did not settle to dim '+JSON.stringify(dim));
  await quizFlashShot('wrong-dim-'+width+'.png');
  assert(await ev('getComputedStyle(document.querySelector("[data-quiz-choice=correct]")).backgroundColor')===base,'Other answer changed');
  await ev('document.querySelector("[data-quiz-choice=wrong-1]").click()');await sleep(70);
  assert(await ev('document.querySelector("[data-quiz-choice=wrong-1]").getAnimations().some(a=>a.playState==="running")'),'Second wrong lacks flash');
  assert(await ev('document.querySelector("[data-quiz-choice=wrong-0]").getAnimations().length===0'),'Old wrong flashes again');
  await sleep(650);await ev('document.querySelector(".quiz-next").click();document.querySelector("[data-quiz-choice=correct]").click()');
  assert(await ev('document.querySelector(".quiz-wrong-flash")===null'),'Correct answer flashes red');
  const nextStyle=()=>ev('(()=>{const b=document.querySelector(".quiz-next"),s=getComputedStyle(b),r=b.getBoundingClientRect();return {shadow:s.boxShadow,border:s.borderColor,x:r.x,y:r.y,w:r.width,h:r.height,running:b.getAnimations().some(a=>a.playState==="running")};})()');
  const nextLow=await nextStyle();await sleep(500);const nextHigh=await nextStyle();
  assert(nextLow.running&&nextHigh.running&&nextLow.shadow!==nextHigh.shadow,'Next button does not pulse');
  for(const k of ['x','y','w','h'])assert(nextLow[k]===nextHigh[k],'Next button moves '+k);
  assert(nextHigh.x>=0&&nextHigh.x+nextHigh.w<=width&&nextHigh.y>=0&&nextHigh.y+nextHigh.h<=height,'Next button clipped');
  await quizFlashShot('next-yellow-'+width+'.png');
  await ev('document.querySelector(".quiz-next").click()');
  assert(await ev('document.querySelector("#chapter-panel").dataset.quizQuestion==="3"&&!document.querySelector(".quiz-next")'),'Next click failed');
  for(let q=3;q<=5;q++){
   if(q===5&&width<600){await ev('document.querySelector("[data-quiz-choice=wrong-0]").click()');assert(await ev('document.querySelector("#chapter-panel").dataset.quizFeedback==="retry"'),'Final retry skipped');await ev('document.querySelector("[data-quiz-choice=wrong-1]").click()');}
   else await ev('document.querySelector("[data-quiz-choice=correct]").click()');
   if(q<5)await ev('document.querySelector(".quiz-next").click()');
  }
  assert(await ev('document.querySelector("#chapter-panel").classList.contains("quiz-completion")&&document.querySelector("#quiz-host").hidden&&!document.querySelector(".quiz-choice")&&document.querySelector(".quiz-reward").textContent==="領取紀念幣"'),'Completion still shows old quiz');
  const completion=await ev('(()=>{const p=document.querySelector("#chapter-panel").getBoundingClientRect(),b=document.querySelector(".quiz-reward"),r=b.getBoundingClientRect(),t=document.querySelector(".quiz-completion-ending>span").getBoundingClientRect();return {panel:{x:p.x,y:p.y,w:p.width,h:p.height},button:{x:r.x,y:r.y,w:r.width,h:r.height},ending:{x:t.x,y:t.y,w:t.width,h:t.height},pulse:b.getAnimations().some(a=>a.playState==="running"),overflow:document.documentElement.scrollWidth>innerWidth};})()');
  assert(!completion.overflow&&completion.pulse,'Completion clipped or lacks pulse');
  assert(await ev('getComputedStyle(document.querySelector("#chapter-speaker")).outlineStyle==="none"'),'Unapproved header focus frame');
  assert(completion.button.x>=completion.panel.x&&completion.button.x+completion.button.w<=completion.panel.x+completion.panel.w,'Reward outside frame');
  if(width>560){assert(Math.abs(completion.button.y+completion.button.h/2-completion.ending.y-completion.ending.h/2)<3,'Desktop reward not beside sentence');assert(Math.abs(completion.button.x-completion.ending.x-completion.ending.w-12)<2,'Wrong desktop gap');assert(completion.panel.h<175,'Extra desktop green area');}
  else{assert(completion.button.y>=completion.ending.y+completion.ending.h,'Mobile reward not below text');assert(completion.panel.h<185,'Mobile frame grew');}
  await quizFlashShot('completion-'+width+'.png');await sleep(650);
  assert(await ev('document.querySelector("#chapter-panel").classList.contains("quiz-completion")'),'Auto claimed reward');
  await ev('document.querySelector(".quiz-reward").click()');
  assert(await ev('document.querySelector("#coin-total").textContent==="1／1"'),'Reward click failed');
  results.push({width,height,nextLow,nextHigh,nextPulse:true,nextClickWorks:true,completion,rewardClickWorks:true});
  results.push({width,height,red,dim,secondWrongFlashes:true,oldWrongStaysDim:true,correctHasNoRedFlash:true});
 }
 assert(!logs.length,logs.join(';'));fs.writeFileSync('wrong-flash-check.json',JSON.stringify({results,consoleErrors:logs},null,2));console.log('Wrong choice flashes red, then dims and remains disabled on desktop and mobile.');
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
