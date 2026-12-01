/* User reference: upper-edge pry, no side bolts/nuts, downward gasket removal. */
(() => {
  const popup=document.querySelector('#flange-popup'),old=popup.querySelector('.flange-art');
  const root='../assets/closeup/side-pry-gasket-scale-review/';
  popup.classList.add('locking-active','gasket-storyboard');old.hidden=true;popup.querySelector('.structure-note').hidden=true;
  const stage=document.createElement('div');stage.className='locking-stage';stage.style.setProperty('--flange-zoom',2);
  stage.dataset.canvasWidth='800';stage.dataset.canvasHeight='704';stage.style.setProperty('--canvas-width','800px');stage.style.setProperty('--canvas-height','704px');
  const canvas=document.createElement('canvas');canvas.width=800;canvas.height=704;stage.append(canvas);old.after(stage);stage.hidden=true;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const labels=[];
  for(const [i,[x,y]] of [[122,98],[278,98],[278,254],[122,254]].entries()){
    const b=document.createElement('button');b.type='button';b.disabled=true;b.className='lock-hit'+(i===0?' expected':'');
    b.style.left=`calc((${x+200}px - var(--lock-offset)) * var(--lock-scale))`;b.style.top=`calc((${y+176}px - var(--view-offset-y,0px)) * var(--lock-scale))`;
    const label=document.createElement('span');label.textContent=i+1;b.append(label);stage.append(b);labels.push(b);
  }
  const replay=document.createElement('button');replay.type='button';replay.textContent='重播';
  const footer=popup.querySelector('footer');replay.hidden=true;
  let images,request=0,start=0,current=0;
  const duration=6.6,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
  const captions=[
    ['拆卸完成','四組螺栓與螺帽已全部取下。'],
    ['切換側面','在同一視窗內查看法蘭縫隙。'],
    ['插入撬棒','從上方將撬棒插入法蘭外緣的縫隙。'],
    ['撬開法蘭','以上緣為支點壓下撬棒，撐開兩片法蘭。'],
    ['取出舊墊片','撬棒留在縫中撐住，向下抽出舊墊片。'],
    ['放入新墊片','保持撬棒不動，將新墊片沿原路徑放回。'],
    ['法蘭合回','新墊片就位後抽走撬棒，再讓法蘭合回。'],
    ['準備鎖緊','回到正面，依 1→3→2→4 鎖緊螺栓。']
  ];
  function joint(gap,kind='old',drop=0){
    if(kind)ctx.drawImage(images[kind],197+Math.round(gap*.7),104+Math.round(drop));
    ctx.drawImage(images.left,0,0);ctx.drawImage(images.right,Math.round(gap*2),0);
  }
  function bar(index,dy=0,alpha=1,dx=0){
    ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(images.bar,Math.max(0,Math.min(22,index))*400,0,400,352,Math.round(dx),Math.round(dy),400,352);ctx.restore();
  }
  function bareFront(){
    if(window.repairBolts?.paintBareFront)window.repairBolts.paintBareFront(ctx);
    else ctx.drawImage(images.front,0,0); // Hidden initial render may precede bolt-atlas loading.
  }
  function renderAt(seconds){
    if(!images)return;current=Math.max(0,Math.min(duration,seconds));const t=current;
    ctx.clearRect(0,0,800,704);ctx.save();ctx.translate(200,176);ctx.beginPath();ctx.rect(0,0,400,352);ctx.clip();let phase=0,gap=0,drop=0,tool=null;
    if(t<.35)bareFront();
    else if(t<.65){phase=1;const p=ease((t-.35)/.3);ctx.save();ctx.globalAlpha=1-p;bareFront();ctx.restore();ctx.save();ctx.globalAlpha=p;joint(0);ctx.restore();}
    else if(t<1.25){phase=2;joint(0);const p=ease((t-.65)/.6);bar(0,-24*(1-p));tool=-90;}
    else if(t<2.15){phase=3;const p=ease((t-1.25)/.9);gap=3*p;joint(gap);tool=-90+Math.round(22*p);bar(tool+90,0,1,gap);}
    else if(t<2.45){phase=3;gap=3;joint(gap);bar(22,0,1,3);tool=-68;}
    else if(t<3.35){phase=4;gap=3;drop=260*ease((t-2.45)/.9);joint(gap,'old',drop);bar(22,0,1,3);tool=-68;}
    else if(t<3.65){phase=4;gap=3;joint(gap,null);bar(22,0,1,3);tool=-68;}
    else if(t<4.55){phase=5;gap=3;drop=260*(1-ease((t-3.65)/.9));joint(gap,'new',drop);bar(22,0,1,3);tool=-68;}
    else if(t<4.85){phase=6;gap=3;joint(gap,'new');const p=ease((t-4.55)/.3);bar(22,-24*p,1-p,3);tool=-68;}
    else if(t<5.3){phase=6;gap=3*(1-ease((t-4.85)/.45));joint(gap,'new');}
    else if(t<5.7){phase=7;const p=ease((t-5.3)/.4);ctx.save();ctx.globalAlpha=1-p;joint(0,'new');ctx.restore();ctx.save();ctx.globalAlpha=p;bareFront();ctx.restore();}
    else {phase=7;const p=ease((t-5.7)/.35);bareFront();ctx.save();ctx.globalAlpha=p;ctx.drawImage(images.ready,0,0);ctx.restore();}
    ctx.restore();labels.forEach(b=>{if(b.hidden!==(t<6.05))b.hidden=t<6.05;});
    const title=document.querySelector('#popup-title'),description=document.querySelector('#popup-description'),foot=footer.querySelector('span');
    if(title.textContent!==captions[phase][0])title.textContent=captions[phase][0];
    if(description.textContent!==captions[phase][1])description.textContent=captions[phase][1];
    const footerText=t>=6.05?'準備鎖緊':'修理中';if(foot.textContent!==footerText)foot.textContent=footerText;
    const label=captions[phase].join('：');if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label);
    if(stage.dataset.phase!==String(phase))stage.dataset.phase=phase;stage.dataset.time=t.toFixed(3);
    return {time:t,phase,gap_native:gap,gasket_drop:drop,tool_angle:tool,tool_held:t>=2.15&&t<4.55,tool_visible:tool!==null,side_has_bolts:false};
  }
  function pause(){cancelAnimationFrame(request);request=0;}
  function play(){pause();start=performance.now();function tick(time){renderAt((time-start)/1000);if(current<duration)request=requestAnimationFrame(tick);}request=requestAnimationFrame(tick);}
  replay.addEventListener('click',play);popup.addEventListener('close',pause);addEventListener('pagehide',pause);
  const files={left:'left-pipe.png',right:'right-pipe.png',old:'old-gasket-edge-thick.png',new:'new-gasket-edge-thick.png',bar:'prybar-angles-wide.png',front:'frame-0.png',ready:'frame-7.png'};
  Promise.all(Object.entries(files).map(async([key,file])=>{const im=new Image();im.src=root+file;await im.decode();return [key,im];})).then(entries=>{
    images=Object.fromEntries(entries);window.gasketMotion={renderAt,pause,play,duration,canvas};
    document.documentElement.dataset.ready='true';pause();stage.hidden=true;window.gasketMotion.stage=stage;window.gasketMotion.hideLabels=()=>labels.forEach(b=>{if(!b.hidden)b.hidden=true;});
  }).catch(()=>{document.querySelector('#popup-description').textContent='動畫素材載入失敗，請重新整理。';});
})();
