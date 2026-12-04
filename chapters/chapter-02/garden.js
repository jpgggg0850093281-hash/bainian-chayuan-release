/* Water, mulch, observed recovery, prune, then organic fertilizer. */
(() => {
  const canvas=document.querySelector('#garden-scene');
  const toggle=document.querySelector('#irrigation-toggle');
  const pruneStart=document.querySelector('#prune-start');
  const complete=document.querySelector('#garden-complete');
  const fertilizerStart=document.querySelector('#fertilizer-start'),recoveryTime=document.querySelector('#recovery-time');
  const status=document.querySelector('#garden-status'),line=document.querySelector('#garden-line');
  const phoneView=matchMedia('(max-width:600px) and (orientation:portrait)');
  let loaded=false,mode='field',pruneLoaded=false,fieldFailed=false;
  const prune=window.createChapterTwoPruneBefore({canvas,status,line,onComplete(){fertilizerStart.hidden=false;}});
  const field=window.createChapterTwoField({canvas,status,line,onPhase(phase){
    document.body.dataset.recovering=String(phase==='recovery-wait');
    const watering=['irrigation-ready','irrigating'].includes(phase);
    toggle.hidden=!watering;toggle.disabled=false;
    toggle.setAttribute('aria-pressed',String(phase==='irrigating'));
    toggle.textContent=phase==='irrigating'?'關閉滴灌':'啟動滴灌';
    pruneStart.hidden=phase!=='pruning-ready';pruneStart.disabled=!pruneLoaded;
    fertilizerStart.hidden=true;complete.hidden=phase!=='care-complete';
    recoveryTime.hidden=phase!=='pruning-ready';
    canvas.setAttribute('aria-label',phase.startsWith('fertiliz')?'修剪後的茶園，點閃爍的黃色範圍施加有機肥料':phase.startsWith('mulch')?'已補水的茶園，點閃爍黃色範圍鋪設稻草':phase==='recovery-wait'?'已補水並鋪草的茶園，等待持續觀察':phase==='pruning-ready'?'茶樹狀況好轉，準備評估修剪枯枝':phase==='care-complete'?'茶園照顧已完成，稻草與濕土保留':'灌溉管線沿樹根供水，觀察土壤逐漸濕潤');
  }});
  function fit(){
    if(mode==='pruning'){prune.fit(phoneView.matches);return;}
    const width=phoneView.matches?352:480;canvas.width=width;canvas.height=phoneView.matches?252:270;
    canvas.dataset.view=phoneView.matches?'three-trees':'five-trees';
    if(loaded)field.fit(phoneView.matches?112:0,phoneView.matches?288:480);
  }
  toggle.addEventListener('click',()=>field.toggleWater());
  function enterPruning(){
    if(!pruneLoaded)return;
    mode='pruning';document.body.dataset.gardenMode='pruning';field.leave();toggle.hidden=true;pruneStart.hidden=true;fertilizerStart.hidden=true;complete.hidden=true;recoveryTime.hidden=true;
    prune.enter(phoneView.matches);
  }
  pruneStart.addEventListener('click',enterPruning);
  fertilizerStart.addEventListener('click',()=>{
    if(mode!=='pruning'||canvas.dataset.phase!=='prune-complete')return;
    prune.leave();mode='field';document.body.dataset.gardenMode='field';fit();
    field.resumeFertilizer(phoneView.matches?112:0,phoneView.matches?288:480);
  });
  complete.addEventListener('click',()=>{
    if(canvas.dataset.phase!=='care-complete')return;
    if(parent!==window)parent.postMessage({type:'chapter02-garden-complete'},location.origin);
    else location.href='./?preview=quiz';
  });
  prune.ready.then(()=>{pruneLoaded=true;pruneStart.disabled=fieldFailed||canvas.dataset.phase!=='pruning-ready';}).catch(()=>{
    pruneStart.textContent='修剪圖片載入失敗，請重新整理';pruneStart.disabled=true;
  });
  phoneView.addEventListener('change',fit);
  field.ready.then(async()=>{loaded=true;fit();field.enter(phoneView.matches?112:0,phoneView.matches?288:480);
    if(!field.hasVisibleFrame())throw Error('Garden frame is empty');
    if(new URLSearchParams(location.search).get('review')==='prune-before'){
      await prune.ready;pruneLoaded=true;enterPruning();
    }
    document.body.dataset.ready='true';if(parent!==window)parent.postMessage({type:'chapter02-garden-ready'},location.origin);})
    .catch(()=>{loaded=false;fieldFailed=true;field.leave();for(const b of [toggle,pruneStart,fertilizerStart,complete]){b.hidden=true;b.disabled=true;}line.textContent='茶園畫面還沒載入完成。';status.textContent='茶園畫面未能載入，請重新整理。';if(parent!==window)parent.postMessage({type:'chapter02-garden-ready'},location.origin);});
})();
