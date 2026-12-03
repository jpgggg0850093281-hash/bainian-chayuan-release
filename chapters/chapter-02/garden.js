/* Player-driven care order: water, observe recovery, fertilize, mulch, prune. */
(() => {
  const canvas=document.querySelector('#garden-scene');
  const toggle=document.querySelector('#irrigation-toggle');
  const pruneStart=document.querySelector('#prune-start');
  const complete=document.querySelector('#garden-complete');
  const recoveryNext=document.querySelector('#recovery-next'),recoveryTime=document.querySelector('#recovery-time');
  const status=document.querySelector('#garden-status'),line=document.querySelector('#garden-line');
  const phoneView=matchMedia('(max-width:600px) and (orientation:portrait)');
  let loaded=false,mode='field',pruneLoaded=false;
  const prune=window.createChapterTwoPruneBefore({canvas,status,line,onComplete(){complete.hidden=false;}});
  const field=window.createChapterTwoField({canvas,status,line,onPhase(phase){
    document.body.dataset.recovering=String(phase==='recovery-wait');
    const watering=['irrigation-ready','irrigating'].includes(phase);
    toggle.hidden=!watering;toggle.disabled=false;
    toggle.setAttribute('aria-pressed',String(phase==='irrigating'));
    toggle.textContent=phase==='irrigating'?'關閉滴灌':'啟動滴灌';
    pruneStart.hidden=phase!=='pruning-ready';pruneStart.disabled=!pruneLoaded;
    recoveryNext.hidden=phase!=='recovery-observe';
    recoveryNext.textContent='施加有機肥料';
    recoveryTime.hidden=phase!=='recovery-observe';
    canvas.setAttribute('aria-label',phase.startsWith('fertiliz')?'茶樹根部整區，點閃爍的黃色範圍施加有機肥料':phase.startsWith('mulch')?'已施有機肥料的茶園，點相同的閃爍黃色範圍鋪草':phase.startsWith('recovery')?'補水後的茶園，濕土保留，等待持續觀察':phase==='pruning-ready'?'已施有機肥料並鋪草的茶園，準備前往修剪':'灌溉管線沿樹根供水，觀察土壤逐漸濕潤');
  }});
  function fit(){
    if(mode==='pruning'){prune.fit(phoneView.matches);return;}
    const width=phoneView.matches?288:480;canvas.width=width;canvas.height=270;
    canvas.dataset.view=phoneView.matches?'three-trees':'five-trees';
    if(loaded)field.fit(phoneView.matches?112:0,width);
  }
  toggle.addEventListener('click',()=>field.toggleWater());
  recoveryNext.addEventListener('click',()=>field.advanceRecovery());
  function enterPruning(){
    if(!pruneLoaded)return;
    mode='pruning';document.body.dataset.gardenMode='pruning';field.leave();toggle.hidden=true;pruneStart.hidden=true;recoveryNext.hidden=true;recoveryTime.hidden=true;
    prune.enter(phoneView.matches);
  }
  pruneStart.addEventListener('click',enterPruning);
  complete.addEventListener('click',()=>{
    if(canvas.dataset.phase!=='prune-complete')return;
    if(parent!==window)parent.postMessage({type:'chapter02-garden-complete'},location.origin);
    else location.href='./?preview=quiz';
  });
  prune.ready.then(()=>{pruneLoaded=true;pruneStart.disabled=false;}).catch(()=>{
    pruneStart.textContent='修剪圖片載入失敗，請重新整理';pruneStart.disabled=true;
  });
  phoneView.addEventListener('change',fit);
  field.ready.then(async()=>{loaded=true;fit();field.enter(phoneView.matches?112:0,canvas.width);
    if(new URLSearchParams(location.search).get('review')==='prune-before'){
      await prune.ready;pruneLoaded=true;enterPruning();
    }
    document.body.dataset.ready='true';if(parent!==window)parent.postMessage({type:'chapter02-garden-ready'},location.origin);})
    .catch(()=>{status.textContent='茶園圖片載入失敗，請重新整理。';if(parent!==window)parent.postMessage({type:'chapter02-garden-ready'},location.origin);});
})();
