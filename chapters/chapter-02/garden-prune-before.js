/* Original authored footage supplies the knife, shoots and timing. */
window.createChapterTwoPruneBefore=({canvas,status,line})=>{
  const ctx=canvas.getContext('2d'),stage=canvas.parentElement,video=document.createElement('video');
  video.muted=true;video.playsInline=true;video.preload='auto';
  const pixelShears=window.createChapterTwoPixelShears();
  const targets=document.createElement('div');targets.className='prune-targets';targets.hidden=true;
  const button=document.createElement('button');button.type='button';button.id='prune-target';button.className='prune-target';targets.append(button);stage.append(targets);
  const steps=[
    {end:1.92,box:[66,12,38,47],point:[82,38],paths:[[[92,54],[90,46],[84,38],[79,32]],[[85,38],[73,34]]]},
    {end:3.25,box:[207,6,45,49],point:[230,31],paths:[[[227,49],[231,36],[230,29],[229,23]],[[231,35],[243,28]]]},
    {end:5.92,box:[365,19,49,47],point:[391,44],paths:[[[375,59],[383,52],[391,48],[396,41]],[[392,47],[399,30]]]},
  ];
  let entered=false,cropX=0,width=480,index=0,phase='prune-before',raf=0,finishing=false;
  let loaded=false;
  function setPhase(next){
    phase=next;Object.assign(canvas.dataset,{mode:'pruning',phase:next,pruning:next==='prune-complete'?'after':'before',camera:'reference-video',sourceVersion:'v2',pruneCompleted:String(index),pruneRemaining:String(steps.length-index)});
    button.hidden=next!=='prune-before';button.disabled=next!=='prune-before';button.setAttribute('aria-label',`修剪第${index+1}處閃爍黃光枝條`);
    if(next==='prune-before'){line.textContent='點黃色閃爍範圍裡的枝條，讓剪刀夾剪。';status.textContent=`跟著閃爍紅箭頭，修剪第 ${index+1}／${steps.length} 處。`;}
    else if(next==='prune-cutting'){line.textContent='剪刀正在夾住枝條，稍等一下。';status.textContent='修剪中…';}
    else if(next==='prune-complete'){line.textContent='這幾處枝條修剪好了。';status.textContent='修剪完成，灌溉保持關閉，稻草與濕土保留。';}
    placeTarget();
  }
  function placeTarget(){
    if(!entered||index>=steps.length)return;
    const r=canvas.getBoundingClientRect(),box=stage.getBoundingClientRect(),scale=Math.min(r.width/width,r.height/270);
    const left=r.left-box.left+(r.width-width*scale)/2,top=r.top-box.top+(r.height-270*scale)/2;
    const [x,y,w,h]=steps[index].box,hitWidth=Math.max(44,w*scale),hitHeight=Math.max(44,h*scale);
    Object.assign(button.style,{left:(left+(x-cropX+w/2)*scale-hitWidth/2)+'px',top:(top+(y+h/2)*scale-hitHeight/2)+'px',width:hitWidth+'px',height:hitHeight+'px'});
  }
  function fit(phone){
    if(!entered)return;cropX=phone?64:0;width=phone?352:480;canvas.width=width;canvas.height=270;
    canvas.dataset.view=phone?'three-trees':'five-trees';canvas.dataset.treeCount=phone?'3':'5';
    canvas.setAttribute('aria-label','依參考影片修剪茶樹，閃爍黃色螢光與箭頭標示待剪枝條');draw(performance.now());placeTarget();
  }
  function hint(time){
    if(phase!=='prune-before'||index>=steps.length)return;
    const s=steps[index],pulse=.35+.65*(.5+.5*Math.sin(time*Math.PI*2/1100));canvas.dataset.hintPulse=pulse.toFixed(2);
    ctx.save();ctx.translate(-cropX,0);ctx.globalAlpha=pulse;ctx.strokeStyle='#f4ff38';ctx.fillStyle='#f4ff38';ctx.shadowColor='#efff00';ctx.shadowBlur=7;
    for(const path of s.paths){ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=3;ctx.globalAlpha=pulse*.27;ctx.stroke();ctx.lineWidth=.8;ctx.globalAlpha=pulse;ctx.stroke();}
    // Surround the entire shoot, including its small leaves, with a pulsing halo.
    const [bx,by,bw,bh]=s.box;
    ctx.beginPath();ctx.ellipse(bx+bw/2,by+bh/2,bw/2-1,bh/2-1,0,0,Math.PI*2);
    ctx.lineWidth=5;ctx.globalAlpha=pulse*.22;ctx.stroke();
    ctx.lineWidth=1.5;ctx.globalAlpha=pulse;ctx.stroke();
    // A broad red arrow remains distinct against the yellow-green canopy.
    const [x,y]=s.point,side=index===steps.length-1?-1:1;
    const tip=[x+side*8,y-5],tail=[x+side*34,y-25];
    const dx=tip[0]-tail[0],dy=tip[1]-tail[1],length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length,nx=-uy,ny=ux;
    const neck=[tip[0]-ux*11,tip[1]-uy*11];
    const arrow=[[tail[0]+nx*2,tail[1]+ny*2],[neck[0]+nx*2,neck[1]+ny*2],[neck[0]+nx*6,neck[1]+ny*6],tip,[neck[0]-nx*6,neck[1]-ny*6],[neck[0]-nx*2,neck[1]-ny*2],[tail[0]-nx*2,tail[1]-ny*2]];
    ctx.shadowColor='#ff3333';ctx.shadowBlur=4;ctx.fillStyle='#ff3030';ctx.strokeStyle='#641e16';ctx.lineWidth=1.2;
    ctx.beginPath();arrow.forEach(([ax,ay],i)=>i?ctx.lineTo(ax,ay):ctx.moveTo(ax,ay));ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
  }
  function draw(time){
    if(!entered||!loaded)return;ctx.imageSmoothingEnabled=false;ctx.fillStyle='#0a2118';ctx.fillRect(0,0,width,270);
    pixelShears.draw(ctx,video,cropX,width);hint(time);canvas.dataset.sourceTime=video.currentTime.toFixed(3);
  }
  async function seek(time){
    const target=Math.min(time,video.duration-.035);if(Math.abs(video.currentTime-target)<.003&&video.readyState>=2)return;
    await new Promise((resolve,reject)=>{const done=()=>{video.removeEventListener('error',failed);resolve();};const failed=()=>{video.removeEventListener('seeked',done);reject(Error('修剪影片讀取失敗'));};video.addEventListener('seeked',done,{once:true});video.addEventListener('error',failed,{once:true});video.currentTime=target;});
  }
  function schedule(){if(entered&&!document.hidden&&!raf&&phase!=='prune-complete'&&phase!=='prune-error')raf=requestAnimationFrame(tick);}
  async function finishStep(){
    if(finishing)return;finishing=true;video.pause();await seek(steps[index].end);index++;finishing=false;
    setPhase(index===steps.length?'prune-complete':'prune-before');draw(performance.now());schedule();
  }
  function tick(time){raf=0;if(!entered||document.hidden)return;draw(time);if(phase==='prune-cutting'&&video.currentTime>=steps[index].end-.02){finishStep().catch(fail);return;}schedule();}
  function fail(){video.pause();setPhase('prune-error');status.textContent='修剪影片播放失敗，請重新整理後再試。';}
  button.addEventListener('click',async()=>{if(phase!=='prune-before'||finishing)return;setPhase('prune-cutting');try{await video.play();schedule();}catch{fail();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){video.pause();cancelAnimationFrame(raf);raf=0;}else if(entered){if(phase==='prune-cutting')video.play().catch(fail);schedule();}});
  addEventListener('pagehide',()=>{video.pause();cancelAnimationFrame(raf);});new ResizeObserver(placeTarget).observe(stage);
  const mediaReady=new Promise((resolve,reject)=>{
    video.onloadeddata=resolve;video.onerror=()=>reject(Error('修剪 v2 影片載入失敗'));
  });
  // Load the small file fully so pause/seek works even on hosts without byte ranges.
  const ready=fetch('assets/garden/pruning/prune-v2-original.mp4').then(response=>{
    if(!response.ok)throw Error('修剪 v2 影片載入失敗');return response.blob();
  }).then(async blob=>{video.src=URL.createObjectURL(blob);await Promise.all([mediaReady,pixelShears.ready]);await seek(video.duration-.05);pixelShears.captureAfter(video);await seek(.05);pixelShears.captureBefore(video);loaded=true;});
  return {ready,fit,enter(phone){entered=true;targets.hidden=false;fit(phone);setPhase('prune-before');draw(performance.now());schedule();}};
};

