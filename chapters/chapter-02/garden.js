/* Shared whole-area actions, preserving fertilizer and straw through irrigation. */
(() => {
  const canvas=document.querySelector('#garden-scene');
  const toggle=document.querySelector('#irrigation-toggle');
  const pruneStart=document.querySelector('#prune-start');
  const status=document.querySelector('#garden-status'),line=document.querySelector('#garden-line');
  const phoneView=matchMedia('(max-width:600px) and (orientation:portrait)');
  let loaded=false,mode='field',pruneLoaded=false;
  const prune=window.createChapterTwoPruneBefore({canvas,status,line});
  const field=window.createChapterTwoField({canvas,status,line,onPhase(phase){
    const watering=['irrigation-ready','irrigating','irrigation-complete'].includes(phase);
    toggle.hidden=!watering;toggle.disabled=false;
    toggle.setAttribute('aria-pressed',String(phase==='irrigating'));
    toggle.textContent=phase==='irrigating'?'關閉滴灌':'啟動滴灌';
    pruneStart.hidden=phase!=='irrigation-complete';pruneStart.disabled=!pruneLoaded;
    canvas.setAttribute('aria-label',phase.startsWith('fertiliz')?'茶樹根部整區，點閃爍的黃色範圍施肥':phase.startsWith('mulch')?'已施肥的茶園，點相同的閃爍黃色範圍鋪草':'肥料與稻草已保留，灌溉管線沿樹根供水');
  }});
  function fit(){
    if(mode==='pruning'){prune.fit(phoneView.matches);return;}
    const width=phoneView.matches?288:480;canvas.width=width;canvas.height=270;
    canvas.dataset.view=phoneView.matches?'three-trees':'five-trees';
    if(loaded)field.fit(phoneView.matches?112:0,width);
  }
  toggle.addEventListener('click',()=>field.toggleWater());
  function enterPruning(){
    if(!pruneLoaded)return;
    mode='pruning';document.body.dataset.gardenMode='pruning';field.leave();toggle.hidden=true;pruneStart.hidden=true;
    prune.enter(phoneView.matches);
  }
  pruneStart.addEventListener('click',enterPruning);
  prune.ready.then(()=>{pruneLoaded=true;pruneStart.disabled=false;}).catch(()=>{
    pruneStart.textContent='修剪圖片載入失敗，請重新整理';pruneStart.disabled=true;
  });
  phoneView.addEventListener('change',fit);
  field.ready.then(async()=>{loaded=true;fit();field.enter(phoneView.matches?112:0,canvas.width);
    if(new URLSearchParams(location.search).get('review')==='prune-before'){
      await prune.ready;pruneLoaded=true;enterPruning();
    }
    document.body.dataset.ready='true';})
    .catch(()=>{status.textContent='茶園圖片載入失敗，請重新整理。';});
})();
