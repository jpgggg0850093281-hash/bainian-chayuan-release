import fs from 'node:fs';
const source='C:/Users/tsai2/.codex/plugins/cache/taste-skill/taste-skill/2.5.1/skills/taste-skill/scripts/shoot.mjs';
const runner=new URL('./.game-runner-'+(process.env.CH02_SAVED_CASE||'0')+'.mjs',import.meta.url);
const checks=String.raw`{
 const priorSaved=process.env.CH02_SAVED_CASE==='1';const holeChecks=[];const endingFrames=[];let recording=false;
 const captureDirectory=priorSaved?'ending-captures-saved':'ending-captures-fresh';fs.mkdirSync(captureDirectory,{recursive:true});
 subs.push(m=>{if(m.method==='Page.screencastFrame'){S('Page.screencastFrameAck',{sessionId:m.params.sessionId}).catch(()=>{});if(recording){const index=endingFrames.length;fs.writeFileSync(captureDirectory+'/frame-'+String(index).padStart(4,'0')+'.jpg',Buffer.from(m.params.data,'base64'));endingFrames.push({index,time:m.params.metadata.timestamp});}}});
 const results=[];const iframeDoc="document.querySelector('#repair-demo-frame').contentDocument";
 const waitFor=async(expression,label,ms=20000)=>{const start=Date.now();while(Date.now()-start<ms){if(await ev(expression)){results.push(label);return;}await sleep(100);}throw Error('Timed out: '+label+'; '+await ev('document.querySelector("#chapter-line")?.textContent'));};
 const snapshot=async name=>{const {data}=await S('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name+'.png',Buffer.from(data,'base64'));};
 const clickText=async text=>{const ok=await ev('(()=>{const b=[...document.querySelectorAll("button")].find(b=>b.textContent.trim()==='+JSON.stringify(text)+'&&!b.disabled&&!b.hidden);if(!b)return false;b.click();return true;})()');if(!ok)throw Error('Missing control: '+text);};
 await waitFor('!document.querySelector("main").classList.contains("loading")','scene loaded');
 if(priorSaved){await ev('localStorage.setItem("bainian-chapter-02","done")');await S('Page.reload');await waitFor('!document.querySelector("main").classList.contains("loading")','existing-save loaded');}
 else if(await ev('localStorage.getItem("bainian-chapter-02")==="done"'))throw Error('Use a fresh browser profile');
 const toolbarFits=await ev('(()=>{const outer=document.querySelector(".scene-controls").getBoundingClientRect();return [...document.querySelectorAll(".scene-controls button")].every(e=>{const b=e.getBoundingClientRect();return b.left>=outer.left&&b.right<=outer.right&&b.top>=outer.top&&b.bottom<=outer.bottom;});})()');if(!toolbarFits)throw Error('Toolbar overflow');
 const wheel=await ev('window.chapterTwoMotionReview.at(0)');if(wheel.wheelSeconds!==3||!wheel.gateRemoved||wheel.gatePixelCount<100)throw Error('Old wheel/gate still active');
 await sleep(3000);if(await ev('document.querySelector("#repair-demo").open'))throw Error('Auto-started repair');await snapshot('chapter-start');await ev('window.chapterTwoMotionReview.at(.6)');await snapshot('chapter-wheel-turn');await ev('document.querySelector("#motion").click()');
 await clickText('前往阿仁伯');
 await waitFor('[...document.querySelectorAll("button")].some(b=>b.textContent==="去修水管")','uncle introduction');
 await clickText('去修水管');await clickText('前往修水管');
 await waitFor('document.querySelector("#repair-demo").open&&'+iframeDoc+'?.querySelector("#close-valve")','repair opened');
 await waitFor('!!document.querySelector("#repair-demo-frame").contentWindow.repairBolts&&!!document.querySelector("#repair-demo-frame").contentWindow.gasketMotion','approved repair assets loaded');
 await snapshot('repair-side');
 await ev(iframeDoc+'.querySelector("#close-valve").click()');
 await waitFor(iframeDoc+'.body.dataset.repairStep==="remove"','closing wheel video finished');
 await ev(iframeDoc+'.querySelector("#flange-hit").click()');
 await waitFor(iframeDoc+'.querySelector("#flange-popup").open','front flange opened');
 const layouts=[];
 for(const [w,h] of [[1280,900],[785,757],[390,844],[844,390]]){
  await S('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<900});await sleep(150);
  const box=await ev('(()=>{const d='+iframeDoc+',p=d.querySelector("#flange-popup"),b=p.getBoundingClientRect(),stage=[...p.querySelectorAll(".locking-stage")].find(e=>!e.hidden);return {viewport:[innerWidth,innerHeight],box:[b.left,b.top,b.right,b.bottom],canvas:[stage.querySelector("canvas").width,stage.querySelector("canvas").height],footer:[...p.querySelectorAll("footer button")].filter(e=>!e.hidden).map(e=>{const q=e.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom]})};})()');
  if(box.box[0]<0||box.box[1]<0||box.box[2]>w+1||box.box[3]>h+1||box.canvas[0]!==800||box.canvas[1]!==704||box.footer.some(b=>b[0]<box.box[0]||b[2]>box.box[2]||b[3]>box.box[3]))throw Error('Wide dialog clipped '+JSON.stringify(box));layouts.push(box);await snapshot('wide-front-'+w+'x'+h);
 }
 await S('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});await sleep(100);
 await snapshot('repair-front');
 for(let i=0;i<4;i++){
  const expected=[1,3,2,4][i];
  if(i===0){const disabled=await ev(iframeDoc+'.querySelectorAll(".lock-hit")[1].disabled');if(!disabled)throw Error('Wrong bolt enabled');}
  await ev('(()=>{const d='+iframeDoc+';const b=[...d.querySelectorAll(".lock-hit")].find(b=>!b.disabled&&!b.closest(".locking-stage").hidden);b.click();})()');
  if(i<2){await sleep(700);await snapshot(i===0?'left-hand-active':'right-hand-active');}
  await waitFor(iframeDoc+'.querySelector("#flange-popup").dataset.lockedCount==="'+(i+1)+'"','removed bolt '+expected);
  const hole=await ev('(()=>{const w=document.querySelector("#repair-demo-frame").contentWindow,c=w.repairBolts.stage.querySelector("canvas").getContext("2d"),p='+JSON.stringify(expected)+',xy={1:[322,274],2:[478,274],3:[478,430],4:[322,430]}[p];return {bolt:p,rgba:[...c.getImageData(...xy,1,1).data]};})()');
  if(hole.rgba[0]>60||hole.rgba[1]>70||hole.rgba[2]>60||hole.rgba[3]!==255)throw Error('Bolt residue '+JSON.stringify(hole));holeChecks.push(hole);
  if(i===0)await snapshot('one-bolt-hole');

 }
 await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(100);
 await sleep(3000);if(await ev(iframeDoc+'.body.dataset.repairStep')!=='remove-done')throw Error('Auto-switched after removal');await ev(iframeDoc+'.querySelector("#gasket-next").click()');await waitFor('!'+iframeDoc+'.querySelector("#gasket-next").hidden&&!'+iframeDoc+'.querySelector("#gasket-next").disabled&&'+iframeDoc+'.body.dataset.repairStep==="pry"','pry ready');
 await ev(iframeDoc+'.querySelector("#gasket-next").click()');
 await waitFor(iframeDoc+'.body.dataset.repairStep==="old-gasket"&&!'+iframeDoc+'.querySelector("#gasket-next").disabled','flange held open');await snapshot('repair-pry');
 await ev(iframeDoc+'.querySelector("#gasket-next").click()');
 await waitFor(iframeDoc+'.body.dataset.repairStep==="new-gasket"&&!'+iframeDoc+'.querySelector("#gasket-next").disabled','old gasket removed');
 await ev(iframeDoc+'.querySelector("#gasket-next").click()');
 await waitFor(iframeDoc+'.body.dataset.repairStep==="close-flange"&&!'+iframeDoc+'.querySelector("#gasket-next").disabled','new gasket inserted');
 await ev(iframeDoc+'.querySelector("#gasket-next").click()');
 await waitFor(iframeDoc+'.body.dataset.repairStep==="tighten"','flange closed');
 for(let i=0;i<4;i++){
  await ev('(()=>{const d='+iframeDoc+';const b=[...d.querySelectorAll(".lock-hit")].find(b=>!b.disabled&&!b.closest(".locking-stage").hidden);b.click();})()');
  await waitFor(iframeDoc+'.querySelector("#flange-popup").dataset.lockedCount==="'+(i+1)+'"','tightened bolt '+[1,3,2,4][i]);
 }
 await sleep(3000);if(await ev(iframeDoc+'.body.dataset.repairStep')!=='tighten-done'||!await ev(iframeDoc+'.querySelector("#flange-popup").open'))throw Error('Auto-closed after tightening');await ev(iframeDoc+'.querySelector("#return-wide").click()');await waitFor(iframeDoc+'.body.dataset.repairStep==="test"','ready to test water');
 if(!priorSaved){recording=true;await S('Page.startScreencast',{format:'jpeg',quality:95,maxWidth:390,maxHeight:844,everyNthFrame:1});}

 await ev(iframeDoc+'.querySelector("#close-valve").click()');
 await waitFor(iframeDoc+'.body.dataset.repairStep==="complete"','opening wheel video and leak test finished');
 if(!priorSaved&&await ev('localStorage.getItem("bainian-chapter-02")==="done"'))throw Error('Award saved before reporting');
 await waitFor(iframeDoc+'.querySelector(".repair-success h2")?.textContent==="水管修好了！"','clear success feedback');
 const successBox=await ev('(()=>{const w=document.querySelector("#repair-demo-frame").contentWindow,b=w.document.querySelector(".repair-success").getBoundingClientRect();return {left:b.left,top:b.top,right:b.right,bottom:b.bottom,w:w.innerWidth,h:w.innerHeight};})()');
 if(successBox.left<0||successBox.top<0||successBox.right>successBox.w+1||successBox.bottom>successBox.h+1)throw Error('Success card clipped');
 await sleep(450);await snapshot('repair-test-success');
 await sleep(3200);if(!await ev('document.querySelector("#repair-demo").open'))throw Error('Auto-returned after success');await ev(iframeDoc+'.querySelector("#repair-complete").click()');
 await waitFor('!document.querySelector("#repair-demo").open','returned from repair');
 await sleep(3000);if(await ev('document.querySelector("#chapter-panel").classList.contains("irrigation-quiz")'))throw Error('Auto-walked to uncle');await clickText('前往阿仁伯');await waitFor('document.querySelector("#chapter-panel").classList.contains("irrigation-quiz")&&document.querySelector("#chapter-panel").dataset.quizQuestion==="1"','report quiz question 1');
 if(await ev('!!document.querySelector(".badge-award")?.open'))throw Error('Badge before quiz');
 await clickText('把閘門開得更大');await waitFor('document.querySelector("#chapter-panel").dataset.quizFeedback==="retry"','wrong answer can retry');await snapshot('quiz-retry');
 if(await ev('!!document.querySelector(".badge-award")?.open'))throw Error('Wrong answer awarded badge');
 await clickText('先關閘止水，再修好接縫');await clickText('下一題');
 await waitFor('document.querySelector("#chapter-panel").dataset.quizQuestion==="2"','report quiz question 2');await snapshot('quiz-second');
 await clickText('下過雨就再也不用灌溉');await waitFor('document.querySelector("#chapter-panel").dataset.quizFeedback==="retry"','second wrong answer can retry');
 await clickText('依土壤乾濕和茶樹需水量補水');await sleep(3000);if(await ev('!!document.querySelector(".badge-award")?.open'))throw Error('Auto-awarded badge');await clickText('領取紀念幣');
 await waitFor('document.querySelector(".badge-award")?.open&&!document.querySelector(".badge-award__accept").hidden','badge award revealed');
 if(await ev('document.querySelector(".badge-award h2").textContent')!=='獲得紀念幣')throw Error('Badge fallback shown');
 if(await ev('document.querySelector(".badge-award__name").textContent')!=='守水人')throw Error('Wrong badge');
 if(await ev('localStorage.getItem("bainian-chapter-02")')!=='done')throw Error('Completion not persisted');
 await snapshot('badge-awarded');await ev('document.querySelector(".badge-award__accept").click()');
 await waitFor('!document.querySelector(".badge-award").open','badge accepted');
 await waitFor('!document.querySelector("#chapter-panel").hidden&&document.querySelector("#chapter-speaker").textContent==="第二章完成・守水人"','ending after badge accepted');
 const endingFit=await ev('(()=>{const p=document.querySelector("#chapter-panel"),b=p.getBoundingClientRect(),a=[...p.querySelectorAll("#chapter-actions button")].map(e=>{const q=e.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom]});return {panel:[b.left,b.top,b.right,b.bottom],actions:a,gapText:document.querySelector("#chapter-line").textContent.includes(String.fromCharCode(10,10)),justify:getComputedStyle(document.querySelector("#chapter-actions")).justifyContent};})()');
 if(endingFit.gapText||!['flex-end','flow-end'].includes(endingFit.justify)||endingFit.actions.some(a=>a[2]>endingFit.panel[2]||a[3]>endingFit.panel[3]))throw Error('Ending alignment '+JSON.stringify(endingFit));
 await snapshot('chapter-ending');await sleep(1000);
 if(recording){recording=false;await S('Page.stopScreencast');fs.writeFileSync('ending-timing-fresh.json',JSON.stringify(endingFrames));}
 const runtimeBeforeRestart=await ev('(()=>{const collect=w=>w.performance.getEntriesByType("resource").map(e=>e.name);return [location.href,...collect(window),...collect(document.querySelector("#repair-demo-frame").contentWindow)];})()');
 await clickText('再玩一次');await waitFor('document.querySelector("#chapter-speaker").textContent==="目前任務"&&!document.querySelector("#repair-demo-frame").getAttribute("src")','replay resets repair');
 if(await ev('document.querySelector("#coin-total").textContent')!=='1／1')throw Error('Replay lost badge');

 await ev('document.querySelector("#coin-book").click()');await clickText('查看守水人徽章');
 await waitFor('document.querySelector(".badge-award").open&&!document.querySelector(".badge-award__accept").hidden','badge collection replay');
 await ev('document.querySelector(".badge-award__accept").click()');await waitFor('!document.querySelector(".badge-award").open','replay closed');
 const beforeReload=await ev('(()=>{const collect=w=>w.performance.getEntriesByType("resource").map(e=>e.name);return [location.href,...collect(window),...collect(document.querySelector("#repair-demo-frame").contentWindow)];})()');
 await S('Page.reload');await waitFor('!document.querySelector("main").classList.contains("loading")','reload loaded');
 await waitFor('document.querySelector("#coin-total").textContent==="1／1"','badge persisted after reload');
 if(await ev('!!document.querySelector(".badge-award")?.open'))throw Error('Automatic duplicate award');
 await ev('document.querySelector("#coin-book").click()');await clickText('查看守水人徽章');
 await waitFor('document.querySelector(".badge-award").open&&!document.querySelector(".badge-award__accept").hidden','saved badge available');
 const urls=await ev('(()=>{const collect=w=>w.performance.getEntriesByType("resource").map(e=>e.name);return [...new Set([location.href,...collect(window),...collect(document.querySelector("#repair-demo-frame").contentWindow)])];})()');
 fs.writeFileSync('runtime-urls.json',JSON.stringify([...new Set([...runtimeBeforeRestart,...beforeReload,...urls])],null,2));
 if(logs.length)throw Error(logs.join(';'));
 fs.writeFileSync('flow-check-'+(priorSaved?'saved':'fresh')+'.json',JSON.stringify({checks:results,holeChecks,successBox,layouts,toolbarFits,endingFit,existing_save:priorSaved,console_errors:logs,completed:true},null,2));
 console.log('Full chapter passed: '+results.length+' checkpoints, actual repair controls, badge and persistence.');
}
`;
fs.writeFileSync(runner,fs.readFileSync(source,'utf8').replace('  await sleep(600);','  await sleep(600);\n'+checks));
try{await import(runner.href);}finally{fs.unlinkSync(runner);}
