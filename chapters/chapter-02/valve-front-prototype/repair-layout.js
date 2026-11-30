/* Fill the viewport with an undistorted scene. Focus controls on narrow screens. */
(() => {
 const scene=document.querySelector('.wide-scene'),popup=document.querySelector('#flange-popup');
 function fit(){
  const scale=Math.max(innerWidth/480,innerHeight/270),w=480*scale,h=270*scale;
  const clamp=x=>Math.max(innerWidth-w,Math.min(0,x));
  let left;
  if(239*scale<=innerWidth)left=clamp(innerWidth/2-157.5*scale);
  else{const step=document.body.dataset.repairStep;const wheel=!step||step==='close'||step==='test';left=clamp(innerWidth/2-(wheel?100.8:246)*scale);}
  scene.style.width=`${w}px`;scene.style.height=`${h}px`;scene.style.left=`${left}px`;scene.style.top=`${(innerHeight-h)/2}px`;scene.style.transform='none';
  if(innerHeight<600){const vw=innerWidth<440?320:400;popup.style.setProperty('--lock-scale',Math.max(.3,Math.min(1,(innerHeight-200)/352,(innerWidth-48)/vw)));}
  else popup.style.removeProperty('--lock-scale');
 }
 addEventListener('resize',fit);new MutationObserver(fit).observe(popup,{attributes:true,attributeFilter:['open']});new MutationObserver(fit).observe(document.body,{attributes:true,attributeFilter:['data-repair-step']});fit();
})();
