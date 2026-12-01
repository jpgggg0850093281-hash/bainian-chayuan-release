/* Approved v8 whole-assembly motion, cleaned edges, original video aspect. */
(() => {
 const root=new URL('./',document.currentScript.src);
 window.createChapterTwoWheelPlayer=video=>{
  const player={lastPlayback:null};let active=false;
  const urls={close:new URL('wheel-v8-clean-edges.mp4',root).href,open:new URL('wheel-v8-clean-edges-open.mp4',root).href};
  video.muted=true;video.playsInline=true;video.preload='auto';
  async function load(src){
   if(video.currentSrc===src&&video.readyState>=2)return;
   await new Promise((resolve,reject)=>{
    const cleanup=()=>{video.removeEventListener('loadeddata',ready);video.removeEventListener('error',error);};
    const ready=()=>{cleanup();resolve();};const error=()=>{cleanup();reject(Error('Wheel movie unavailable'));};
    video.addEventListener('loadeddata',ready,{once:true});video.addEventListener('error',error,{once:true});video.src=src;video.load();
   });
   if(video.videoWidth!==822||video.videoHeight!==414)throw Error('Wheel movie dimensions changed');
  }
  player.ready=load(urls.close).then(()=>{video.dataset.ready='true';return true;}).catch(()=>false);
  player.play=async open=>{
   if(active)throw Error('Wheel already playing');active=true;
   try{
    await load(open?urls.open:urls.close);video.currentTime=0;
    player.lastPlayback={direction:open?'counterclockwise':'clockwise',source:video.currentSrc,size:[822,414],fps:24,all_parts_one_movie:true};
    await new Promise((resolve,reject)=>{
     const clear=()=>{video.removeEventListener('ended',done);video.removeEventListener('error',error);};
     const done=()=>{clear();resolve();};const error=()=>{clear();reject(Error('Wheel movie playback failed'));};
     video.addEventListener('ended',done,{once:true});video.addEventListener('error',error,{once:true});
     video.play().catch(error=>{clear();reject(error);});
    });
   }finally{active=false;}
  };
  return player;
 };
})();
