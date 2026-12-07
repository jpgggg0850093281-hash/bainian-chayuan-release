/* One shared track, first-interaction playback, remembered mute and tab-local position. */
(() => {
  if(window.top!==window.self||document.getElementById('game-background-music'))return;
  const script=document.currentScript,root=new URL('./',script.src);
  const preferenceKey='bainian-bgm-preference',positionKey='bainian-bgm-position';
  const read=(storage,key)=>{try{return window[storage].getItem(key);}catch{return null;}};
  const write=(storage,key,value)=>{try{window[storage].setItem(key,value);}catch{/* Storage is optional. */}};
  let enabled=read('localStorage',preferenceKey)!=='off',interacted=false,pending=false,resume=false,lastSaved=0;
  const audio=document.createElement('audio');audio.id='game-background-music';audio.preload='none';audio.loop=true;audio.volume=.2;audio.setAttribute('aria-hidden','true');
  const button=document.createElement('button');button.type='button';button.className='game-music-control';button.dataset.gameMusic='';button.hidden=true;
  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('background-music.css?v=1',root).href;
  sheet.addEventListener('load',()=>{button.hidden=false;place();});document.head.append(sheet);
  document.body.append(audio,button);
  function update(){
    const playing=!audio.paused&&!audio.ended;
    const label=playing?'音樂：開':enabled?'播放音樂':'音樂：關';
    button.textContent=button.classList.contains('game-music-control--inline')?(playing?'♪':'♪×'):label;
    button.setAttribute('aria-label',playing?'背景音樂播放中，點擊靜音':'背景音樂已停止，點擊播放');button.title=button.getAttribute('aria-label');button.setAttribute('aria-pressed',String(playing));
  }
  function savePosition(){if(audio.src&&Number.isFinite(audio.currentTime))write('sessionStorage',positionKey,String(audio.currentTime));}
  async function play(){
    if(!enabled||!interacted||pending||!audio.paused||document.hidden)return;
    if(!audio.src)audio.src=new URL('tea-house-soft.mp3',root).href;
    pending=true;
    try{await audio.play();}catch{/* A blocked or failed play remains available on the button. */}
    finally{pending=false;update();}
  }
  audio.addEventListener('loadedmetadata',()=>{
    const position=Number(read('sessionStorage',positionKey));
    if(position>0&&Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=position%audio.duration;
  });
  for(const name of ['play','pause','ended','error'])audio.addEventListener(name,update);
  audio.addEventListener('timeupdate',()=>{if(performance.now()-lastSaved>4000){savePosition();lastSaved=performance.now();}});
  function firstInteraction(event){
    if(!event.isTrusted||event.target.closest?.('[data-game-music]')||event.ctrlKey||event.metaKey||event.altKey)return;
    interacted=true;play();
  }
  document.addEventListener('pointerdown',firstInteraction,{capture:true,passive:true});
  document.addEventListener('keydown',event=>{if(['Enter',' ','ArrowLeft','ArrowRight'].includes(event.key))firstInteraction(event);},{capture:true});
  button.addEventListener('click',()=>{
    interacted=true;
    if(!audio.paused){enabled=false;audio.pause();savePosition();}
    else{enabled=true;play();}
    write('localStorage',preferenceKey,enabled?'on':'off');update();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=!audio.paused;audio.pause();savePosition();}else if(resume&&enabled){resume=false;play();}});
  addEventListener('pagehide',()=>{resume=!audio.paused;savePosition();audio.pause();});
  addEventListener('pageshow',event=>{if(event.persisted&&resume&&enabled)play();});
  addEventListener('storage',event=>{if(event.key===preferenceKey){enabled=event.newValue!=='off';if(!enabled)audio.pause();update();}});

  // Keep the switch outside existing toolbar frames; move it into a modal's header when needed.
  let queued=false;
  function place(){
    queued=false;
    const dialogs=[...document.querySelectorAll('dialog[open]')],modal=dialogs.at(-1);
    const header=modal?.querySelector(':scope > header');
    const parent=header||modal||document.body;
    button.classList.toggle('game-music-control--inline',Boolean(header));
    if(button.parentElement!==parent){
      const close=header?.querySelector('button');if(close)header.insertBefore(button,close);else parent.append(button);
    }
    let top=12;
    if(!modal){
      const width=button.getBoundingClientRect().width||96;
      for(const element of document.querySelectorAll('.scene-heading,#garden-guide,body > header,main > header,main > h1:first-child')){
        if(element.hidden)continue;
        const r=element.getBoundingClientRect();
        if(r.width&&r.height&&r.left<12+width&&r.right>12&&r.top<top+44&&r.bottom>top)top=r.bottom+8;
      }
    }
    button.style.setProperty('--game-music-top',top+'px');update();
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(place);}}
  new MutationObserver(records=>{
    if(records.some(r=>(r.type==='attributes'&&(r.target.tagName==='DIALOG'||r.target.id==='garden-guide'))||
      (r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.tagName==='DIALOG'||n.querySelector?.('dialog'))))))queue();
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']});
  addEventListener('resize',queue);new ResizeObserver(queue).observe(document.documentElement);
  document.fonts?.ready.then(queue);place();
})();
