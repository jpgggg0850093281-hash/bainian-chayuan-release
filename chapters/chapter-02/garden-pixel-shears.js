/* Replace only the source shears; track the authored red shafts to retain their motion. */
window.createChapterTwoPixelShears=()=>{
  const arms=['pixel-shears-arm-a.png','pixel-shears-arm-b.png','pixel-shears-pivot.png'].map(name=>{const i=new Image();i.src='assets/garden/game/'+name+'?v=1';return i;});
  const ready=Promise.all(arms.map(i=>i.decode()));
  const scan=document.createElement('canvas');scan.width=960;scan.height=540;
  const sc=scan.getContext('2d',{willReadFrequently:true});sc.imageSmoothingEnabled=false;
  const out=document.createElement('canvas');out.width=480;out.height=270;
  const oc=out.getContext('2d',{willReadFrequently:true});oc.imageSmoothingEnabled=false;
  let before,after,largeAfter,cached=-1,previous;
  function capture(video){oc.drawImage(video,0,0,480,270);return oc.getImageData(0,0,480,270).data;}
  function axis(points){
    const cx=points.reduce((n,p)=>n+p[0],0)/points.length,cy=points.reduce((n,p)=>n+p[1],0)/points.length;
    let xx=0,yy=0,xy=0;for(const [x,y] of points){xx+=(x-cx)**2;yy+=(y-cy)**2;xy+=(x-cx)*(y-cy);}
    const a=.5*Math.atan2(2*xy,xx-yy);return {x:cx,y:cy,dx:Math.cos(a),dy:Math.sin(a)};
  }
  function pose(data){
    const mask=new Uint8Array(960*540),components=[];
    for(let p=0;p<mask.length;p++){
      const k=p*4,r=data[k],g=data[k+1],b=data[k+2];
      if(r>130&&r>g*1.8&&r>b*2&&g<120&&Math.max(Math.abs(r-largeAfter[k]),Math.abs(g-largeAfter[k+1]),Math.abs(b-largeAfter[k+2]))>22)mask[p]=1;
    }
    for(let p=0;p<mask.length;p++)if(mask[p]){
      const todo=[p],points=[];mask[p]=0;
      for(let n=0;n<todo.length;n++){
        const q=todo[n],x=q%960,y=Math.floor(q/960);points.push([x,y]);
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,k=ny*960+nx;if(nx>=0&&nx<960&&ny>=0&&ny<540&&mask[k]){mask[k]=0;todo.push(k);}}
      }
      if(points.length>=12)components.push(points);
    }
    components.sort((a,b)=>b.length-a.length);
    const axes=components.map(axis),pairs=[],used=new Set(),poses=[];
    for(let i=0;i<axes.length;i++)for(let j=i+1;j<axes.length;j++){
      const a=axes[i],b=axes[j],distance=Math.hypot(a.x-b.x,a.y-b.y),det=a.dx*b.dy-a.dy*b.dx;
      if(distance>160||Math.abs(det)<.08)continue;
      const t=((b.x-a.x)*b.dy-(b.y-a.y)*b.dx)/det,pivot=[a.x+a.dx*t,a.y+a.dy*t];
      const handles=[a,b].map(q=>({angle:Math.atan2(q.y-pivot[1],q.x-pivot[0]),radius:Math.hypot(q.x-pivot[0],q.y-pivot[1])})).sort((a,b)=>a.angle-b.angle);
      if(handles.some(h=>h.radius<8||h.radius>140))continue;
      pairs.push({i,j,distance,pivot,handles,mean:[(a.x+b.x)/2,(a.y+b.y)/2],area:components[i].length+components[j].length});
    }
    pairs.sort((a,b)=>a.distance-b.distance);
    for(const pair of pairs)if(!used.has(pair.i)&&!used.has(pair.j)){used.add(pair.i);used.add(pair.j);poses.push(pair);}
    for(let i=0;i<axes.length;i++)if(!used.has(i)){
      const a=axes[i],candidates=(previous||[]).map(p=>({p,d:Math.hypot(a.x-p.mean[0],a.y-p.mean[1])})).sort((a,b)=>a.d-b.d);
      if(candidates[0]?.d<100){const p=candidates[0].p,dx=a.x-p.mean[0],dy=a.y-p.mean[1];poses.push({...p,pivot:[p.pivot[0]+dx,p.pivot[1]+dy],mean:[a.x,a.y]});}
    }
    previous=poses;return poses;
  }
  function render(video){
    const frame=Math.floor(video.currentTime*24+.001);if(frame===cached)return;
    if(frame<cached)previous=null;cached=frame;
    oc.drawImage(video,0,0,480,270);sc.drawImage(video,0,0,960,540);
    const source=sc.getImageData(0,0,960,540).data,poses=pose(source);
    if(!poses.length)return;
    const raw=oc.getImageData(0,0,480,270),changed=new Set();

    const x0=0,x1=960,y0=0,y1=540;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const k=(y*960+x)*4,r=source[k],g=source[k+1],b=source[k+2];
      const neutral=b>=r*.65&&b>=g*.6&&r>=g*.55&&g>=r*.55,red=r>110&&r>g*1.5&&r>b*1.5&&g-b<40;
      if(!neutral&&!red)continue;

      const nx=Math.floor(x/2),ny=Math.floor(y/2),n=(ny*480+nx)*4;
      const cut=nx<170?1.48:nx<310?2.83:4.12,plate=video.currentTime>=cut?after:before;
      if(Math.max(Math.abs(raw.data[n]-plate[n]),Math.abs(raw.data[n+1]-plate[n+1]),Math.abs(raw.data[n+2]-plate[n+2]))>18)changed.add(n);
    }
    for(const n of changed){const x=(n/4)%480,cut=x<170?1.48:x<310?2.83:4.12,plate=video.currentTime>=cut?after:before;raw.data.set(plate.subarray(n,n+4),n);}
    oc.putImageData(raw,0,0);for(const p of poses){oc.save();oc.translate(p.pivot[0]/2,p.pivot[1]/2);
    const baseAngles=[Math.atan2(155,175),Math.atan2(245,-21)],baseRadius=[Math.hypot(175,155)*.28,Math.hypot(-21,245)*.28];
    for(let i=0;i<2;i++){
      const h=p.handles[i],scale=h.radius/2/baseRadius[i];oc.save();oc.rotate(h.angle-baseAngles[i]);oc.scale(scale,scale);oc.drawImage(arms[i],-240,-100);oc.restore();
    }
    const scale=(p.handles[0].radius/baseRadius[0]+p.handles[1].radius/baseRadius[1])/4;
    oc.rotate(p.handles[0].angle-baseAngles[0]);oc.scale(scale,scale);oc.drawImage(arms[2],-240,-100);oc.restore();}
  }
  return {ready,captureAfter(video){after=capture(video);sc.drawImage(video,0,0,960,540);largeAfter=sc.getImageData(0,0,960,540).data;},captureBefore(video){before=capture(video);cached=-1;},draw(ctx,video,cropX,width){render(video);ctx.drawImage(out,cropX,0,width,270,0,0,width,270);}};
};

