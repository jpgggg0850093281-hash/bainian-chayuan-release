/* Step 1: return to the garden; step 2: player-controlled moving water. */
(() => {
  const canvas=document.querySelector('#garden-scene'),ctx=canvas.getContext('2d');
  const toggle=document.querySelector('#irrigation-toggle'),status=document.querySelector('#garden-status');
  const image=new Image();
  const heads=[.142,.342,.540,.736,.935].map(x=>[x*480,.787*270]);
  const phoneView=matchMedia('(max-width:600px) and (orientation:portrait)');
  let cropX=0,cropWidth=480;
  let running=false,frame=0;
  function fitView(){
    cropX=phoneView.matches?96:0;cropWidth=phoneView.matches?288:480;
    canvas.width=cropWidth;canvas.height=270;
    canvas.dataset.view=phoneView.matches?'three-trees':'five-trees';
    if(image.complete&&image.naturalWidth)paint(performance.now());
  }
  function paint(time=0){
    ctx.imageSmoothingEnabled=false;ctx.drawImage(image,cropX/480*image.naturalWidth,0,cropWidth/480*image.naturalWidth,image.naturalHeight,0,0,cropWidth,270);
    if(running){
      const seconds=time/1000;
      for(const [x,y] of heads)for(const side of [-1,1])for(const reach of [12,18,23]){
        for(let dot=0;dot<6;dot++){
          const t=(seconds*1.05+dot/6+reach*.013)%1;
          const px=Math.round(x-cropX+side*reach*t),py=Math.round(y-24*t*(1-t)+13*t*t);
          ctx.fillStyle=dot%2?'#d8f5f8':'#8ed6e7';ctx.fillRect(px,py,1,1);
        }
      }
    }
  }
  function tick(time){frame=0;paint(time);if(running&&!document.hidden)frame=requestAnimationFrame(tick);}
  function schedule(){if(running&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
  toggle.addEventListener('click',()=>{
    running=!running;toggle.setAttribute('aria-pressed',String(running));
    toggle.textContent=running?'關閉灌溉':'開啟灌溉';
    status.textContent=running?'灌溉已開啟，觀察噴頭的出水。':'灌溉已關閉。';
    canvas.setAttribute('aria-label',running?'噴頭持續出水，水滴落在茶樹根部旁':'茶園根部與貼地管線，灌溉已關閉');
    if(running)schedule();else{cancelAnimationFrame(frame);frame=0;paint();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();});
  addEventListener('pagehide',()=>cancelAnimationFrame(frame));
  phoneView.addEventListener('change',fitView);
  image.onload=()=>{fitView();toggle.disabled=false;status.textContent='點「開啟灌溉」開始供水。';document.body.dataset.ready='true';};
  image.onerror=()=>{status.textContent='茶園圖片載入失敗，請重新整理。';};
  image.src='assets/garden/game/garden-idle.png?v=1';
})();
