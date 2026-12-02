/* Step 1: return to the garden; step 2: player-controlled moving water. */
(() => {
  const canvas=document.querySelector('#garden-scene'),ctx=canvas.getContext('2d');
  const toggle=document.querySelector('#irrigation-toggle'),status=document.querySelector('#garden-status');
  const image=new Image();
  const heads=[.142,.342,.540,.736,.935].map(x=>[x*480,.787*270]);
  const roots=[.113,.307,.505,.698,.897].map(x=>x*480);
  const phoneView=matchMedia('(max-width:600px) and (orientation:portrait)');
  let cropX=0,cropWidth=480;
  let running=false,frame=0;
  const soil=document.createElement('canvas');soil.width=480;soil.height=270;
  const soilContext=soil.getContext('2d');
  let dryPixels,wetPixels,soilPixels=[],moisture=0,lastTick;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
  function prepareSoil(){
    soilContext.imageSmoothingEnabled=false;soilContext.drawImage(image,0,0,480,270);
    dryPixels=soilContext.getImageData(0,0,480,270);
    wetPixels=soilContext.getImageData(0,0,480,270);
    // Wet the soil around each root as well as the emitter's landing area.
    for(let y=211;y<248;y++)for(let x=0;x<480;x++){
      const k=(y*480+x)*4,[r,g,b]=dryPixels.data.subarray(k,k+3);
      if(r<70||r<=g||g<=b)continue;
      // Keep the exposed woody root flare and the original pipe untouched.
      if(y>=223&&y<=226&&r<160)continue;
      if(y<=224&&roots.some(root=>Math.abs(x-root)<3+Math.max(0,y-213)*.65))continue;
      let strength=0,radial=1;
      const patches=[...heads.map(([headX])=>[headX,231,26,9]),...roots.map(root=>[root,224,30,13])];
      for(const [cx,cy,rx,ry] of patches){
        const d=Math.hypot((x-cx)/rx,(y-cy)/ry);
        const grain=1+Math.sin(x*1.7+y*2.3)*.035;
        const edge=1-smooth((d*grain-.60)/.40);
        if(edge>strength){strength=edge;radial=d;}
      }
      if(strength>0)soilPixels.push({k,strength,delay:clamp(radial)*.22,target:[r*.61,g*.52,b*.45]});
    }
  }
  function paintSoil(){
    for(const {k,strength,delay,target} of soilPixels){
      const alpha=strength*smooth((moisture-delay)/.78);
      for(let c=0;c<3;c++)wetPixels.data[k+c]=Math.round(dryPixels.data[k+c]+(target[c]-dryPixels.data[k+c])*alpha);
    }
    soilContext.putImageData(wetPixels,0,0);
  }
  function fitView(){
    cropX=phoneView.matches?96:0;cropWidth=phoneView.matches?288:480;
    canvas.width=cropWidth;canvas.height=270;
    canvas.dataset.view=phoneView.matches?'three-trees':'five-trees';
    if(image.complete&&image.naturalWidth)paint(performance.now());
  }
  function paint(time=0){
    if(!dryPixels)return;
    paintSoil();
    ctx.imageSmoothingEnabled=false;ctx.drawImage(soil,cropX,0,cropWidth,270,0,0,cropWidth,270);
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
  function tick(time){
    frame=0;
    if(lastTick!==undefined)moisture=Math.min(1,moisture+Math.min(.1,(time-lastTick)/1000)/6);
    lastTick=time;canvas.dataset.moisture=moisture.toFixed(3);
    if(moisture===1&&status.dataset.complete!=='true'){
      status.dataset.complete='true';status.textContent='根部旁的土已逐漸濕潤，可以關閉灌溉了。';
    }
    paint(time);if(running&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function schedule(){if(running&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
  toggle.addEventListener('click',()=>{
    running=!running;toggle.setAttribute('aria-pressed',String(running));
    lastTick=undefined;
    toggle.textContent=running?'關閉灌溉':'開啟灌溉';
    status.dataset.complete='false';
    status.textContent=running?'灌溉已開啟，土壤會慢慢變深。':moisture>0?'灌溉已關閉，土壤保留濕潤的顏色。':'灌溉已關閉。';
    canvas.setAttribute('aria-label',running?'噴頭持續出水，水滴落在茶樹根部旁':'茶園根部與貼地管線，灌溉已關閉');
    if(running)schedule();else{cancelAnimationFrame(frame);frame=0;paint();}
  });
  document.addEventListener('visibilitychange',()=>{lastTick=undefined;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();});
  addEventListener('pagehide',()=>cancelAnimationFrame(frame));
  phoneView.addEventListener('change',fitView);
  image.onload=()=>{prepareSoil();fitView();toggle.disabled=false;status.textContent='點「開啟灌溉」開始供水。';document.body.dataset.ready='true';};
  image.onerror=()=>{status.textContent='茶園圖片載入失敗，請重新整理。';};
  image.src='assets/garden/game/garden-idle.png?v=1';
})();
