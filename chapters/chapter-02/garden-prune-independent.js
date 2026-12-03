/* Clean static plate + independent shoots + rigid pixel shears. No video frames. */
window.createChapterTwoPruneBefore=({canvas,status,line,onComplete})=>{
  const ctx=canvas.getContext('2d'),stage=canvas.parentElement,pixelShears=window.createChapterTwoPixelShears();
  const images=['prune-clean-background.png','prune-shoot-a.png','prune-shoot-b.png','prune-shoot-c.png'].map(name=>{const i=new Image();i.src='assets/garden/game/'+name+'?v=1';return i;});
  const targets=document.createElement('div');targets.className='prune-targets';targets.hidden=true;
  const button=document.createElement('button');button.type='button';button.id='prune-target';button.className='prune-target';targets.append(button);stage.append(targets);
  const steps=[
    {box:[66,15,38,43],point:[82,38],anchor:[91,54],paths:[[[91,54],[88,42],[79,31]],[[85,39],[73,34]]]},
    {box:[209,7,45,46],point:[230,31],anchor:[227,49],paths:[[[227,49],[231,36],[230,23]],[[231,35],[243,28]]]},
    {box:[372,22,44,40],point:[391,44],anchor:[375,59],paths:[[[375,59],[385,49],[398,40]],[[392,47],[399,30]]]},
  ];
  const duration=1650,closedAt=650,detachAt=760,angle=-2.1;
  let entered=false,loaded=false,cropX=0,width=480,sceneScale=1,index=0,phase='prune-before',raf=0,lastTime,elapsed=0;
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
  function setPhase(next){
    phase=next;Object.assign(canvas.dataset,{mode:'pruning',phase:next,pruning:next==='prune-complete'?'after':'before',camera:'independent-pixel',sourceVersion:'independent-1',pruneCompleted:String(index),pruneRemaining:String(steps.length-index)});
    button.hidden=next!=='prune-before';button.disabled=next!=='prune-before';button.setAttribute('aria-label',`修剪第${index+1}處閃爍黃光枝條`);
    if(next==='prune-before'){line.textContent='點黃色閃爍範圍裡的枝條，讓剪刀夾剪。';status.textContent=`跟著閃爍紅箭頭，修剪第 ${index+1}／${steps.length} 處。`;}
    else if(next==='prune-cutting'){line.textContent='剪刀閉合剪斷後，枝葉才會掉落。';status.textContent='修剪中…';}
    else if(next==='prune-complete'){line.textContent='枯枝整理好了，接著再適量施加有機肥料。';status.textContent='修剪完成，點「施加有機肥料」繼續。';onComplete?.();}
    placeTarget();
  }
  function placeTarget(){
    if(!entered||index>=steps.length)return;
    const r=canvas.getBoundingClientRect(),box=stage.getBoundingClientRect(),frameScale=Math.min(r.width/width,r.height/canvas.height),scale=frameScale*sceneScale;
    const left=r.left-box.left+(r.width-width*frameScale)/2,top=r.top-box.top+(r.height-canvas.height*frameScale)/2;
    const [x,y,w,h]=steps[index].box,hitWidth=Math.max(44,w*scale),hitHeight=Math.max(44,h*scale);
    Object.assign(button.style,{left:Math.max(0,Math.min(box.width-hitWidth,left+(x-cropX+w/2)*scale-hitWidth/2))+'px',top:Math.max(0,Math.min(box.height-hitHeight,top+(y+h/2)*scale-hitHeight/2))+'px',width:hitWidth+'px',height:hitHeight+'px'});
  }
  function fit(phone){
    if(!entered)return;cropX=phone?40:0;width=phone?352:480;sceneScale=phone ? .88 : 1;canvas.width=width;canvas.height=phone?252:270;
    canvas.dataset.view=phone?'three-trees':'five-trees';canvas.dataset.treeCount=phone?'3':'5';
    canvas.setAttribute('aria-label','像素剪刀修剪茶樹，閃爍黃光與紅箭頭標示待剪枝條');draw(performance.now());placeTarget();
  }
  function hint(time){
    if(phase!=='prune-before'||index>=steps.length)return;
    const s=steps[index],pulse=.35+.65*(.5+.5*Math.sin(time*Math.PI*2/1100));canvas.dataset.hintPulse=pulse.toFixed(2);
    ctx.save();ctx.globalAlpha=pulse;ctx.strokeStyle='#f4ff38';ctx.fillStyle='#f4ff38';ctx.shadowColor='#efff00';ctx.shadowBlur=7;
    for(const path of s.paths){ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=3;ctx.globalAlpha=pulse*.27;ctx.stroke();ctx.lineWidth=.8;ctx.globalAlpha=pulse;ctx.stroke();}
    const [bx,by,bw,bh]=s.box;ctx.beginPath();ctx.ellipse(bx+bw/2,by+bh/2,bw/2-1,bh/2-1,0,0,Math.PI*2);ctx.lineWidth=5;ctx.globalAlpha=pulse*.22;ctx.stroke();ctx.lineWidth=1.5;ctx.globalAlpha=pulse;ctx.stroke();
    const [x,y]=s.point,side=index===steps.length-1?-1:1,tip=[x+side*8,y-5],tail=[x+side*34,y-25];
    const dx=tip[0]-tail[0],dy=tip[1]-tail[1],length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length,nx=-uy,ny=ux,neck=[tip[0]-ux*11,tip[1]-uy*11];
    const arrow=[[tail[0]+nx*2,tail[1]+ny*2],[neck[0]+nx*2,neck[1]+ny*2],[neck[0]+nx*6,neck[1]+ny*6],tip,[neck[0]-nx*6,neck[1]-ny*6],[neck[0]-nx*2,neck[1]-ny*2],[tail[0]-nx*2,tail[1]-ny*2]];
    ctx.shadowColor='#ff3333';ctx.shadowBlur=4;ctx.fillStyle='#ff3030';ctx.strokeStyle='#641e16';ctx.lineWidth=1.2;ctx.beginPath();arrow.forEach(([ax,ay],i)=>i?ctx.lineTo(ax,ay):ctx.moveTo(ax,ay));ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
  }
  function shoot(i){
    if(i<index)return;
    const active=phase==='prune-cutting'&&i===index;
    ctx.save();
    if(active&&elapsed>=detachAt){
      const t=clamp((elapsed-detachAt)/690),[x,y]=steps[i].anchor;
      ctx.globalAlpha=1-smooth((t-.7)/.3);ctx.translate(x+(i===1?-1:1)*12*t,y+62*t*t);ctx.rotate((i===1?-1:1)*.5*t);ctx.translate(-x,-y);
    }
    ctx.drawImage(images[i+1],0,0);ctx.restore();
  }
  function tool(){
    const [x,y]=steps[index].anchor,approach=1-smooth(elapsed/260),exit=smooth((elapsed-900)/650);
    const opening=52*Math.PI/180*(1-smooth((elapsed-260)/(closedAt-260)));
    const hinge={x:x-Math.cos(angle)*14+16*approach+35*exit,y:y-Math.sin(angle)*14+20*approach+28*exit};
    const opacity=1-smooth((elapsed-1350)/250);
    pixelShears.draw(ctx,{...hinge,angle,opening,opacity});
    Object.assign(canvas.dataset,{shearsOpening:(opening*180/Math.PI).toFixed(2),shearsOpacity:opacity.toFixed(2),shootDetached:String(elapsed>=detachAt),cutElapsed:String(Math.round(elapsed))});
  }
  function draw(time){
    if(!entered||!loaded)return;
    ctx.clearRect(0,0,width,canvas.height);ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(sceneScale,sceneScale);ctx.translate(-cropX,0);ctx.drawImage(images[0],0,0);
    // Match mobile tree spacing and pipe height to the field camera. Extend only
    // the existing bottom straw texture into the small newly visible foreground.
    if(sceneScale<1)for(let y=270;y<290;y+=5)ctx.drawImage(images[0],0,265,480,5,0,y,480,5);
    for(let i=0;i<steps.length;i++)shoot(i);
    if(phase==='prune-cutting')tool();else Object.assign(canvas.dataset,{shearsOpacity:'0',shearsOpening:'0',shootDetached:'false'});
    hint(time);ctx.restore();
  }
  function schedule(){if(entered&&!document.hidden&&!raf&&phase!=='prune-complete')raf=requestAnimationFrame(tick);}
  function tick(time){
    raf=0;if(!entered||document.hidden)return;
    const delta=lastTime===undefined?0:Math.min(80,time-lastTime);lastTime=time;
    if(phase==='prune-cutting'){
      elapsed+=delta;if(elapsed>=duration){index++;setPhase(index===steps.length?'prune-complete':'prune-before');}
    }
    draw(time);schedule();
  }
  button.addEventListener('click',()=>{if(phase!=='prune-before')return;elapsed=0;lastTime=undefined;setPhase('prune-cutting');draw(performance.now());schedule();});
  document.addEventListener('visibilitychange',()=>{lastTime=undefined;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();});
  addEventListener('pagehide',()=>{entered=false;cancelAnimationFrame(raf);});new ResizeObserver(placeTarget).observe(stage);
  const ready=Promise.all([...images.map(i=>i.decode()),pixelShears.ready]).then(()=>{loaded=true;});
  return {ready,fit,leave(){entered=false;targets.hidden=true;cancelAnimationFrame(raf);raf=0;},enter(phone){entered=true;targets.hidden=false;fit(phone);setPhase('prune-before');draw(performance.now());schedule();}};
};
