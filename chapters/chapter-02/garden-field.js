/* Irrigation -> three-second recovery -> fertilizer -> straw -> pruning. Other stages wait for player input. */
window.createChapterTwoField=({canvas,status,line,onPhase})=>{
  const ctx=canvas.getContext('2d'),stage=canvas.parentElement,image=new Image();
  const foreground=document.createElement('canvas');foreground.width=480;foreground.height=270;
  const foregroundContext=foreground.getContext('2d');
  const ground=document.createElement('canvas');ground.width=480;ground.height=270;
  const groundContext=ground.getContext('2d');
  const targets=document.createElement('div');targets.className='mulch-targets';
  const action=document.createElement('button');action.type='button';action.id='field-action';action.className='field-action';
  targets.append(action);stage.append(targets);targets.hidden=true;
  let phase='loading',entered=false,cropX=0,cropWidth=480,raf=0,lastTime,elapsed=0;
  const review=new URLSearchParams(location.search).get('review'),fertilizerOnly=review==='fertilizer';
  let fertilizerProgress=0,strawProgress=0,moisture=0,dryPixels,wetPixels;
  let seed=891;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
  // Keep the original soft wet patches around roots and water landing points.
  const wetPatches=[
    ...[53,147,241,335,429].map(x=>[x,190,26,9]),
    ...[57,157,257,355,442].map(x=>[x,179,30,13]),
  ];
  const inFertilizerBed=(x,y)=>{
    const edge=Math.max(0,22-x,x-458)/22;
    return y>=124+Math.sin(x*.16)*2+edge*10&&y<=178+Math.sin(x*.23)*1.5-edge*10;
  };
  function particles(count,kind){
    return Array.from({length:count},()=>{
      const isFertilizer=kind==='fertilizer';
      let x,y;do{x=5+random()*470;y=124+random()*56;}while(!inFertilizerBed(x,y));
      const tilt=random()*Math.PI*2,length=5+random()*6;
      return {x,y,order:random(),dx:Math.round(Math.cos(tilt)*length),dy:Math.round(Math.sin(tilt)*length*.62),
        size:isFertilizer?((r)=>r<.15?1:r>.85?3:2)(random()):random()>.55?2:1,color:kind==='fertilizer'?
          ['#35281f','#493827','#59412d','#725638','#8a6a45'][Math.floor(random()*5)]:
          ['#e6c377','#f1d993','#bd914c','#d9b361','#f4d78a'][Math.floor(random()*5)]};
    }).sort((a,b)=>a.order-b.order);
  }
  const fertilizer=particles(8500,'fertilizer');
  function approvedStraw(){
    // Reuse the original approved straw, including its seed, palette and stalks.
    const roots=[.118,.327,.533,.740,.920].map(x=>[x*480,154]);
    let strawSeed=733;
    const strawRandom=()=>{strawSeed=(strawSeed*1664525+1013904223)>>>0;return strawSeed/4294967296;};
    return roots.map(([cx,cy],tree)=>Array.from({length:1600},()=>{
      const left=tree?(roots[tree-1][0]+cx)/2:0;
      const right=tree<roots.length-1?(roots[tree+1][0]+cx)/2:480;
      const x=left-3+strawRandom()*(right-left+6);
      const top=126+Math.sin(x*.18)*3,bottom=210+Math.sin(x*.27)*4;
      const y=top+strawRandom()*(bottom-top);
      const tilt=strawRandom()*Math.PI*2,length=5+strawRandom()*6;
      return {x,y,order:(Math.atan2((y-cy)/.65,x-cx)+Math.PI*2)%(Math.PI*2),
        dx:Math.round(Math.cos(tilt)*length),dy:Math.round(Math.sin(tilt)*length*.62),
        color:['#e6c377','#f1d993','#bd914c','#d9b361','#f4d78a'][Math.floor(strawRandom()*5)]};
    }).sort((a,b)=>a.order-b.order)).flat().filter(p=>inFertilizerBed(p.x,p.y));
  }
  const straw=approvedStraw();
  const readyToClick=()=>phase==='fertilizer-ready'||(phase==='mulch-ready'&&!fertilizerOnly);
  function setPhase(next){
    if(next==='recovery-wait'){elapsed=0;lastTime=undefined;}
    phase=next;canvas.dataset.phase=phase;canvas.dataset.mode='field';
    canvas.dataset.fertilizer=String(fertilizerProgress);canvas.dataset.straw=String(strawProgress);
    canvas.dataset.moisture=String(moisture);canvas.dataset.treeCount=cropWidth===288?'3':'5';
    action.hidden=!readyToClick();action.disabled=!readyToClick();
    action.setAttribute('aria-label',phase==='fertilizer-ready'?'點擊黃色範圍，施加有機肥料':'點擊黃色範圍，一鍵鋪草保水');
    const copy={
      'fertilizer-ready':['水分與樹況恢復後，再適量施加有機肥料。點黃色範圍吧。','點擊黃色範圍，施加有機肥料。'],
      fertilizing:['有機肥料正撒到茶樹周圍的土上。','正在施加有機肥料…'],
      'mulch-ready':['有機肥料已撒好。再點同一個黃色範圍，鋪上稻草保水。','有機肥料已施好，點同一範圍鋪草。'],
      mulching:['稻草正鋪在施過肥的土壤上，下面的有機肥料會保留。','正在鋪草保水…'],
      'irrigation-ready':['水管修好了，先把水慢慢送到根部附近，幫缺水的茶樹補水。','點「啟動滴灌」開始供水。'],
      irrigating:['水正送到根部，觀察土壤慢慢變深。','滴灌進行中…'],
      'recovery-wait':['恢復中…','補水完成，接著持續照顧與觀察茶樹。'],
      'recovery-observe':['持續觀察後，土壤水分已恢復，茶樹狀況也穩定了。現在再適量施加有機肥料。','確認水分與茶樹狀況恢復後，再繼續照顧。'],
      'pruning-ready':['稻草能減少水分蒸發。接著看看茶樹，只整理需要修剪的枝條。','有機肥料、稻草和濕土保留，準備前往修剪。'],
    }[phase];
    if(copy){line.textContent=copy[0];status.textContent=copy[1];}
    if(fertilizerOnly&&phase==='mulch-ready'){
      line.textContent='有機肥料已撒在樹根周圍的土壤上。';status.textContent='有機肥料施加完成。';
    }
    onPhase?.(phase);placeTarget();
  }
  function placeTarget(){
    if(!entered)return;
    const r=canvas.getBoundingClientRect(),box=stage.getBoundingClientRect();
    const scale=Math.min(r.width/cropWidth,r.height/270);
    action.style.left=(r.left-box.left+(r.width-cropWidth*scale)/2+8*scale)+'px';
    action.style.top=(r.top-box.top+(r.height-270*scale)/2+121*scale)+'px';
    action.style.width=((cropWidth-16)*scale)+'px';action.style.height=(62*scale)+'px';
  }
  function pixelLine(x0,y0,x1,y1,color,clipToBed=false){
    x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;
    let error=dx+dy;ctx.fillStyle=color;
    for(;;){if(!clipToBed||inFertilizerBed(x0+cropX,y0))ctx.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e=2*error;if(e>=dy){error+=dy;x0+=sx;}if(e<=dx){error+=dx;y0+=sy;}}
  }
  function makeForeground(){
    // Each contour follows its own root silhouette; no shared star or dilation.
    const outlines=[
      [[48,122],[67,122],[68,133],[70,139],[81,144],[90,149],[88,153],[81,153],[87,159],[81,161],[68,155],[64,153],[60,160],[53,163],[52,158],[54,151],[49,151],[44,154],[40,154],[41,151],[25,154],[19,155],[20,151],[26,145],[40,139],[46,132]],
      [[148,121],[166,121],[166,134],[170,142],[186,149],[194,157],[189,158],[179,154],[168,151],[164,155],[159,156],[155,164],[150,166],[150,160],[148,154],[144,155],[144,151],[139,153],[135,153],[133,150],[137,146],[145,138]],
      [[248,121],[266,121],[266,132],[271,140],[282,149],[287,153],[286,157],[278,158],[282,162],[280,165],[267,159],[262,165],[255,167],[254,162],[247,155],[244,157],[241,154],[236,157],[230,156],[232,151],[239,146],[245,138]],
      [[346,120],[363,120],[363,135],[367,141],[375,149],[378,155],[372,158],[364,154],[362,160],[357,161],[354,155],[343,154],[332,155],[314,157],[309,156],[312,152],[327,147],[339,142],[346,134]],
      [[433,120],[451,120],[451,133],[456,142],[466,148],[471,154],[466,156],[458,155],[460,161],[458,164],[450,162],[447,160],[443,165],[436,166],[435,162],[434,156],[426,154],[424,151],[415,156],[408,156],[406,153],[410,148],[422,142],[430,136]],
    ];
    foregroundContext.imageSmoothingEnabled=false;
    for(const outline of outlines){
      foregroundContext.save();foregroundContext.beginPath();
      outline.forEach(([x,y],i)=>i?foregroundContext.lineTo(x,y):foregroundContext.moveTo(x,y));
      foregroundContext.closePath();foregroundContext.clip();foregroundContext.drawImage(image,0,0,480,270);foregroundContext.restore();
    }
    // Straw covers the ground on both sides of the existing pipe; hardware stays visible.
    foregroundContext.save();foregroundContext.beginPath();foregroundContext.rect(0,182,480,6);
    for(const x of [53,147,241,335,429])foregroundContext.rect(x-5,172,10,16);
    foregroundContext.clip();foregroundContext.drawImage(image,0,0,480,270);foregroundContext.restore();
  }

  function prepareGround(){
    groundContext.imageSmoothingEnabled=false;groundContext.drawImage(image,0,0,480,270);
    dryPixels=groundContext.getImageData(0,0,480,270);wetPixels=groundContext.getImageData(0,0,480,270);
  }
  function drawGround(){
    for(let y=123;y<215;y++)for(let x=0;x<480;x++){
      const k=(y*480+x)*4,r=dryPixels.data[k],g=dryPixels.data[k+1],b=dryPixels.data[k+2];
      if(r<70||r<=g||g<=b)continue;
      let strength=0,radial=1;
      for(const [cx,cy,rx,ry] of wetPatches){
        const d=Math.hypot((x-cx)/rx,(y-cy)/ry);
        const grain=1+Math.sin(x*1.7+y*2.3)*.035;
        const edge=1-smooth((d*grain-.60)/.40);
        if(edge>strength){strength=edge;radial=d;}
      }
      // Join the soil just below the pipe, with a broad fade into dry ground.
      const band=smooth((y-174)/5)*(1-smooth((y-190)/13));
      if(band>strength){strength=band;radial=clamp((y-182)/21);}
      const alpha=strength*smooth((moisture-clamp(radial)*.22)/.78);
      const target=[r*.61,g*.52,b*.45];
      for(let c=0;c<3;c++)wetPixels.data[k+c]=Math.round(dryPixels.data[k+c]+(target[c]-dryPixels.data[k+c])*alpha);
    }
    groundContext.putImageData(wetPixels,0,0);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(ground,cropX,0,cropWidth,270,0,0,cropWidth,270);
  }
  function drawParticles(items,progress,kind){
    const count=Math.floor(progress*items.length),moving=phase===(kind==='fertilizer'?'fertilizing':'mulching');
    for(let i=0;i<count;i++){
      const p=items[i],age=elapsed-i/items.length*1340;
      const drop=moving?Math.max(0,1-age/160)*24:0;
      if(kind==='fertilizer'){
        ctx.fillStyle=p.color;ctx.fillRect(Math.round(p.x-cropX),Math.round(p.y-drop),p.size,p.size);
        if(p.size===3){
          ctx.fillStyle='#8a6a45';ctx.fillRect(Math.round(p.x-cropX),Math.round(p.y-drop),1,1);
          ctx.fillStyle='#30251d';ctx.fillRect(Math.round(p.x-cropX),Math.round(p.y-drop)+2,3,1);
        }
      }else pixelLine(p.x-cropX,p.y-drop,p.x-cropX+p.dx,p.y-drop+p.dy,p.color,drop===0);
    }
  }
  function drawHighlight(time){
    if(!readyToClick())return;
    const left=8,right=cropWidth-8,bottom=181;
    ctx.save();ctx.globalAlpha=.35+.65*(.5+.5*Math.sin(time/240));
    ctx.beginPath();ctx.moveTo(left+18,122);ctx.lineTo(right-18,122);
    ctx.quadraticCurveTo(right,122,right,140);ctx.lineTo(right,bottom-18);
    ctx.quadraticCurveTo(right,bottom,right-18,bottom);ctx.lineTo(left+18,bottom);
    ctx.quadraticCurveTo(left,bottom,left,bottom-18);ctx.lineTo(left,140);ctx.quadraticCurveTo(left,122,left+18,122);
    ctx.strokeStyle='#eaff45';ctx.lineWidth=3;ctx.globalAlpha*=.22;ctx.stroke();ctx.globalAlpha/=.22;
    ctx.lineWidth=1;ctx.strokeStyle='#f5ff68';ctx.stroke();ctx.restore();
  }
  function drawWater(time){
    if(phase!=='irrigating')return;
    for(const x of [53,147,241,335,429])for(const side of [-1,1])for(const reach of [12,18,23])for(let dot=0;dot<6;dot++){
      const t=(time/1000*1.05+dot/6+reach*.013)%1;
      ctx.fillStyle=dot%2?'#d8f5f8':'#8ed6e7';
      ctx.fillRect(Math.round(x-cropX+side*reach*t),Math.round(176-24*t*(1-t)+20*t*t),1,1);
    }
  }
  function draw(time=performance.now()){
    if(!entered||!dryPixels)return;
    drawGround();drawParticles(fertilizer,fertilizerProgress,'fertilizer');
    drawParticles(straw,strawProgress,'straw');drawHighlight(time);
    ctx.drawImage(foreground,cropX,0,cropWidth,270,0,0,cropWidth,270);
    drawWater(time);
  }
  function schedule(){if(entered&&!document.hidden&&!raf&&(readyToClick()||phase==='fertilizing'||phase==='mulching'||phase==='irrigating'||phase==='recovery-wait'))raf=requestAnimationFrame(tick);}
  function tick(time){
    raf=0;if(document.hidden)return;
    const delta=lastTime===undefined?0:Math.min(80,time-lastTime);lastTime=time;
    if(phase==='fertilizing'||phase==='mulching'){
      elapsed+=delta;
      if(phase==='fertilizing')fertilizerProgress=Math.min(1,elapsed/1340);else strawProgress=Math.min(1,elapsed/1340);
      if(elapsed>=1500)setPhase(phase==='fertilizing'?'mulch-ready':'pruning-ready');
    }else if(phase==='recovery-wait'){
      elapsed+=delta;if(elapsed>=3000)setPhase('recovery-observe');
    }else if(phase==='irrigating'){
      moisture=Math.min(1,moisture+delta/2000);canvas.dataset.moisture=String(moisture);
      if(moisture===1)status.textContent='土壤已逐漸濕潤，可以關閉滴灌了。';
    }
    canvas.dataset.fertilizer=String(fertilizerProgress);canvas.dataset.straw=String(strawProgress);
    draw(time);schedule();
  }
  action.addEventListener('click',()=>{
    if(!readyToClick())return;elapsed=0;lastTime=undefined;
    setPhase(phase==='fertilizer-ready'?'fertilizing':'mulching');schedule();
  });
  document.addEventListener('visibilitychange',()=>{lastTime=undefined;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();});
  addEventListener('pagehide',()=>cancelAnimationFrame(raf));new ResizeObserver(placeTarget).observe(stage);
  const ready=new Promise((resolve,reject)=>{image.onload=()=>{makeForeground();prepareGround();resolve();};image.onerror=()=>reject(Error('茶園圖片載入失敗'));});
  image.src='assets/garden/game/mulch-idle-tan-twigs-v1.png?v=1';
  return {ready,enter(x,width){entered=true;targets.hidden=false;if(fertilizerOnly||review==='recovery')moisture=1;this.fit(x,width);setPhase(fertilizerOnly?'fertilizer-ready':review==='recovery'?'recovery-wait':'irrigation-ready');draw();schedule();},
    leave(){entered=false;targets.hidden=true;cancelAnimationFrame(raf);raf=0;},
    fit(x,width){cropX=width===288?112:x;cropWidth=width;if(entered){canvas.dataset.treeCount=width===288?'3':'5';placeTarget();draw();}},
    toggleWater(){
      if(!['irrigation-ready','irrigating'].includes(phase))return;
      lastTime=undefined;setPhase(phase==='irrigating'?(moisture===1?'recovery-wait':'irrigation-ready'):'irrigating');draw();schedule();
    },advanceRecovery(){
      if(phase!=='recovery-observe')return;
      setPhase('fertilizer-ready');draw();schedule();
    }};
};
