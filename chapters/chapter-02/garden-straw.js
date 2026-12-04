window.createChapterTwoStrawParticles=()=>{
    // Shared approved fine straw: same positions, seed, palette and one-pixel stalks.
  const inFertilizerBed=(x,y)=>{
    const edge=Math.max(0,22-x,x-458)/22;
    return y>=124+Math.sin(x*.16)*2+edge*10&&y<=178+Math.sin(x*.23)*1.5-edge*10;
  };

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
};

// Rebuild only the baked-in straw material using the approved field renderer.
// The original canopy, wood, root shadows and irrigation hardware stay on top.
window.createChapterTwoPruneStrawPlate=(original,soilSource)=>{
  const plate=document.createElement('canvas');plate.width=480;plate.height=290;
  const c=plate.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(original,0,0);
  const wood=document.createElement('canvas');wood.width=480;wood.height=270;
  const wc=wood.getContext('2d');
  const root=[[-18,135],[17,135],[15,171],[21,183],[36,192],[46,205],[42,211],[29,207],[22,202],[28,216],[25,222],[17,219],[12,213],[11,225],[6,231],[0,227],[-7,214],[-13,222],[-20,222],[-22,216],[-17,205],[-30,210],[-43,210],[-46,206],[-39,198],[-27,191],[-18,176]];
  wc.fillStyle='#fff';
  for(const [cx,offset] of [[-31,0],[104,0],[239,-5],[374,-2],[510,0]]){
    wc.beginPath();root.forEach(([x,y],i)=>i?wc.lineTo(cx+x,y+offset):wc.moveTo(cx+x,y+offset));wc.closePath();wc.fill();
  }
  const mask=wc.getImageData(0,0,480,270).data,source=c.getImageData(0,0,480,290),before=new Uint8ClampedArray(source.data);
  // These indexed colors belong to the old straw, not the sampled wood.
  // Remove them even in the small soil gaps inside a root/hardware contour.
  const oldStrawColors=new Set(['253,206,101','248,179,83','252,189,85','227,151,63','248,174,70','254,195,86','241,163,67','254,199,96','254,213,112','255,216,114','255,211,104','230,153,64','247,177,77','255,203,97','251,198,98','235,158,65','246,194,98','225,143,55','252,223,122','253,212,112','254,216,121','244,231,137']);
  const soil=document.createElement('canvas');soil.width=480;soil.height=270;
  const sc=soil.getContext('2d');sc.drawImage(soilSource,0,0,480,270);const earth=sc.getImageData(0,0,480,270).data;
  const hardware=(x,y)=>(y>=254&&y<=260)||[105,238,373].some(cx=>Math.abs(x-cx)<=6&&y>=241&&y<=267);
  const material=new Uint8Array(480*290);
  for(let y=140;y<290;y++)for(let x=0;x<480;x++){
    const k=(y*480+x)*4,r=before[k],g=before[k+1],b=before[k+2];
    const oldStraw=oldStrawColors.has(r+','+g+','+b);
    if(y<270&&((mask[k+3]&&!oldStraw)||(hardware(x,y)&&(!oldStraw||y>=254&&y<=260))))continue;
    const straw=y>=270||oldStraw||(r>120&&r>g&&g>b&&g/r>.66&&b/g>.35);
    if(!straw)continue;
    // Keep the original leaves where the canopy overlaps the straw bed.
    if(y<270&&g>=r)continue;
    material[y*480+x]=1;
    const t=((196+(y-140)%24)*480+200+x%32)*4;
    const warm=earth[t]>earth[t+1]&&earth[t+1]>earth[t+2];
    const rgb=warm?[earth[t]*.61,earth[t+1]*.52,earth[t+2]*.45]:[92,49,25];
    source.data.set([...rgb.map(Math.round),255],k);
  }
  c.putImageData(source,0,0);
  const fine=document.createElement('canvas');fine.width=480;fine.height=290;
  const fc=fine.getContext('2d');
  const line=(x0,y0,x1,y1,color)=>{
    x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx+dy;fc.fillStyle=color;
    for(;;){if(x0>=0&&x0<480&&y0>=140&&y0<249&&material[y0*480+x0])fc.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e=err*2;if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}}
  };
  for(let band=0;band<2;band++)for(const p of window.createChapterTwoStrawParticles()){
    const x=(p.x+band*29)%480,y=143+band*53+(p.y-124);
    line(x,y,x+p.dx,y+p.dy,p.color);
  }
  c.drawImage(fine,0,0);
  return plate;
};
