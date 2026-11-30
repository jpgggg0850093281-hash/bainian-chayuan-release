/* Chapter-local integration of approved review assets. */
(() => {
 const popup=document.querySelector('#flange-popup'),wheel=document.querySelector('#close-valve'),desc=document.querySelector('#popup-description');
 const wheelView=document.querySelector('#wheel-view');
 const wheelPlayer=window.createChapterTwoWheelPlayer(document.querySelector('#wheel-animation'));
 window.repairWheelPlayer=wheelPlayer;
 const next=document.createElement('button');next.id='gasket-next';next.type='button';next.hidden=true;
 popup.querySelector('footer').insertBefore(next,document.querySelector('#return-wide'));
 let state='close',busy=false;
 const setState=s=>{state=s;document.body.dataset.repairStep=s;};setState('close');
 async function turnWheel(open){
  if(busy)return;busy=true;wheel.disabled=true;
  document.querySelector('#wheel-heading').textContent=open?'逆時針開閘試水':'順時針關閉總閥';
  if(!await wheelPlayer.ready){busy=false;wheel.disabled=false;document.querySelector('#instruction').textContent='手輪動畫載入失敗，請重新整理後再試。';return;}
  wheelView.showModal();
  try{await wheelPlayer.play(open);}catch{wheelView.close();busy=false;wheel.disabled=false;document.querySelector('#instruction').textContent='手輪動畫播放失敗，請再試一次。';return;}
  wheelView.close();busy=false;if(!open){window.repairWater.closeValve();setState('remove');}else{
   document.querySelector('#status').textContent='試水成功';document.querySelector('#instruction').textContent='接合處沒有漏水，積水仍留在地面。';setState('complete');wheel.disabled=true;
   const done=document.createElement('button');done.textContent='修理完成，返回石路';done.id='repair-complete';done.onclick=()=>parent.postMessage({type:'chapter02-repair-complete'},location.origin);document.querySelector('.dialogue-strip').append(done);
  }
 }
 wheel.addEventListener('click',()=>{if(state==='close')turnWheel(false);else if(state==='test')turnWheel(true);});
 wheelView.addEventListener('cancel',e=>e.preventDefault());
 async function segment(from,to){busy=true;next.disabled=true;document.querySelector('#close-popup').disabled=true;document.querySelector('#return-wide').disabled=true;
  const started=performance.now();await new Promise(resolve=>{function tick(now){const t=Math.min(to,from+(now-started)/1000);window.gasketMotion.renderAt(t);window.gasketMotion.hideLabels();if(t<to)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});
  busy=false;next.disabled=false;document.querySelector('#close-popup').disabled=false;document.querySelector('#return-wide').disabled=false;
 }
 function button(text,run){next.textContent=text;next.hidden=false;next.onclick=run;}
 window.addEventListener('repair-bolts-complete',async e=>{
  if(e.detail.mode==='remove'){
   setState('pry');window.repairBolts.stage.hidden=true;window.gasketMotion.stage.hidden=false;
   await segment(0,.65);button('插入撬棒並下壓',async()=>{await segment(.65,2.45);setState('old-gasket');button('取出舊墊片',async()=>{await segment(2.45,3.65);setState('new-gasket');button('放入新墊片',async()=>{await segment(3.65,4.55);setState('close-flange');button('抽走撬棒，合回法蘭',async()=>{await segment(4.55,6.05);next.hidden=true;window.gasketMotion.stage.hidden=true;window.repairBolts.start('tighten');setState('tighten');});});});});
  }else{setState('test');document.body.dataset.repaired='true';next.hidden=true;popup.close();wheel.disabled=false;wheel.querySelector('span').textContent='開閘試水';document.querySelector('#status').textContent='修理完成，等待試水';document.querySelector('#instruction').textContent='點手輪開閘，確認接合處不再漏水。';document.querySelector('#flange-hit').disabled=true;}
 });
 popup.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 document.querySelector('#restart').addEventListener('click',()=>location.reload());
})();
