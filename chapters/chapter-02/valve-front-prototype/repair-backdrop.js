/* Full repair dialog: mosaic samples keep the background's viewport coordinates. */
(() => {
  const popup=document.querySelector('#flange-popup');
  const canvas=document.querySelector('#flange-backdrop'), context=canvas.getContext('2d');
  const scene=document.querySelector('.scene-image');
  // A shared scene layer covers the open-dialog viewport. Sampling an inline,
  // short landscape image left the lower half of a portrait dialog empty.
  const shared=document.createElement('canvas');shared.id='valve-scene-backdrop';
  shared.hidden=true;shared.setAttribute('aria-hidden','true');document.body.prepend(shared);
  const sharedContext=shared.getContext('2d');
  const sample=document.createElement('canvas'), source=sample.getContext('2d');
  let request=0,last=-Infinity,lastStamp='',lastStage;
  function paint(time) {
    request=0;
    if(!popup.open)return;
    if(scene.complete&&scene.naturalWidth&&time-last>=1000/30){
      const stage=[...popup.querySelectorAll('.locking-stage')].find(e=>!e.hidden);
      if(!stage)return;
      const stamp=[innerWidth,innerHeight,popup.scrollTop,popup.style.cssText,scene.style.cssText,scene.currentSrc,document.querySelector('#leak').dataset.waterRevision,popup.querySelector('.popup-copy').textContent,stage.dataset.phase].join('|');
      if(stamp===lastStamp&&stage===lastStage){request=requestAnimationFrame(paint);return;}
      const bounds=stage.getBoundingClientRect();const outer=popup.getBoundingClientRect();
      canvas.style.inset='auto';canvas.style.left=(bounds.left-outer.left-popup.clientLeft)+'px';canvas.style.top=(bounds.top-outer.top-popup.clientTop)+'px';canvas.style.width=bounds.width+'px';canvas.style.height=bounds.height+'px';
      const r=scene.getBoundingClientRect();
      const image={left:r.left,top:r.top,width:r.width,height:r.height};
      if(bounds.width&&bounds.height){
        if(shared.width!==innerWidth||shared.height!==innerHeight){shared.width=innerWidth;shared.height=innerHeight;}
        sharedContext.imageSmoothingEnabled=false;
        sharedContext.clearRect(0,0,shared.width,shared.height);sharedContext.fillStyle="#050d0b";sharedContext.fillRect(0,0,shared.width,shared.height);
        sharedContext.drawImage(scene,image.left,image.top,image.width,image.height);
        for(const id of ['puddle','leak'])sharedContext.drawImage(document.getElementById(id),image.left,image.top,image.width,image.height);
        shared.dataset.projection=JSON.stringify([image.left,image.top,image.width,image.height]);
        const block=Math.max(4,Math.round(image.width/480*4));
        const sw=Math.ceil(innerWidth/block),sh=Math.ceil(innerHeight/block);
        if(sample.width!==sw||sample.height!==sh){sample.width=sw;sample.height=sh;}
        source.imageSmoothingEnabled=false;
        source.clearRect(0,0,sw,sh);
        source.drawImage(shared,0,0,shared.width/block,shared.height/block);
        const w=Math.max(1,Math.round(bounds.width)),h=Math.max(1,Math.round(bounds.height));
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
        context.imageSmoothingEnabled=false;
        context.clearRect(0,0,w,h);
        context.drawImage(sample,bounds.left/block,bounds.top/block,bounds.width/block,bounds.height/block,0,0,w,h);
        context.fillStyle='rgba(10,41,26,.60)';context.fillRect(0,0,w,h);
        canvas.dataset.sourceRect=JSON.stringify({scene:[image.left,image.top,image.width,image.height],dialog:[bounds.left,bounds.top,bounds.width,bounds.height],block});
        canvas.dataset.ready='true';last=time;lastStamp=stamp;lastStage=stage;
      }
    }
    request=requestAnimationFrame(paint);
  }
  function start(){shared.hidden=!popup.open;if(popup.open&&!request){last=-Infinity;lastStamp='';request=requestAnimationFrame(paint);}}
  new MutationObserver(start).observe(popup,{attributes:true,attributeFilter:['open']});
  addEventListener('resize',()=>{last=-Infinity;start();});
  addEventListener('scroll',()=>{last=-Infinity;start();},{passive:true});
  addEventListener('pagehide',()=>cancelAnimationFrame(request));
  start();
})();
