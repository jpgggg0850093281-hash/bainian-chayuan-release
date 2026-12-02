/* Fill the viewport with an undistorted scene. Focus controls on narrow screens. */
(() => {
 const scene=document.querySelector('.wide-scene'),popup=document.querySelector('#flange-popup');
 function fit(){
  // Wide windows: never crop the top (the handwheel sits there); crop at most 5% from the bottom (keeps the leak splash on the floor),
  // beyond that show the whole scene with dark side margins.
  const cover=Math.max(innerWidth/480,innerHeight/270),fitHeight=innerHeight/270;
  const scale=innerWidth/480>fitHeight?Math.min(cover,fitHeight/.95):cover,w=480*scale,h=270*scale;
  const clamp=x=>w<=innerWidth?(innerWidth-w)/2:Math.max(innerWidth-w,Math.min(0,x));
  let left;
  if(239*scale<=innerWidth)left=clamp(innerWidth/2-157.5*scale);
  else{const step=document.body.dataset.repairStep;const wheel=!step||step==='close'||step==='test';left=clamp(innerWidth/2-(wheel?100.8:246)*scale);}
  scene.style.width=`${w}px`;scene.style.height=`${h}px`;scene.style.left=`${left}px`;scene.style.top=`${h>innerHeight?0:(innerHeight-h)/2}px`;scene.style.transform='none';
  const stage=[...popup.querySelectorAll('.locking-stage')].find(e=>!e.hidden);
  const cw=Number(stage?.dataset.canvasWidth||400),ch=Number(stage?.dataset.canvasHeight||352);
  // Keep the approved 352 px vertical crop and its original display scale.
  // Reveal additional source pixels only at the left/right edges.
  const css=getComputedStyle(popup),px=parseFloat(css.paddingLeft)+parseFloat(css.paddingRight)+4;
  const py=parseFloat(css.paddingTop)+parseFloat(css.paddingBottom)+4;
  const chrome=(popup.querySelector('.popup-copy')?.offsetHeight||100)+(popup.querySelector('footer')?.offsetHeight||52)+py;
  const originalScale=innerWidth>880&&innerHeight>860?2:1;
  const availableW=Math.min(1600,innerWidth-24)-px;
  const availableH=Math.max(100,innerHeight-24-chrome);
  const s=Math.min(originalScale,availableH/352,innerHeight<600?Math.max(.3,(innerHeight-200)/352):2);
  const viewH=352,view=Math.min(cw,availableW/s);
  const offsetY=(ch-viewH)/2;
  popup.style.width=(view*s+px)+'px';
  popup.style.setProperty('--lock-scale',String(s));popup.style.setProperty('--lock-view-width',view+'px');
  popup.style.setProperty('--view-height',viewH+'px');popup.style.setProperty('--lock-offset',((cw-view)/2)+'px');popup.style.setProperty('--view-offset-y',offsetY+'px');
  popup.dataset.handView=JSON.stringify({canvas:[cw,ch],view:[view,viewH],offsetY,scale:s});
 }
 addEventListener('resize',fit);new MutationObserver(fit).observe(popup,{attributes:true,attributeFilter:['open','hidden','data-active-bolt'],subtree:true});new MutationObserver(fit).observe(document.body,{attributes:true,attributeFilter:['data-repair-step']});fit();
})();
