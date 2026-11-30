/* Continuous downstream foam transport; rigid complete wheel. Chapter-local only. */
window.createChapterTwoWaterMotion=({backdrop,repairPipe,wheelAtlas,masks})=>{
 const native=document.createElement('canvas');native.width=480;native.height=270;
 const sample=native.getContext('2d');sample.imageSmoothingEnabled=false;sample.drawImage(backdrop,0,0,480,270);sample.drawImage(repairPipe,0,0);
 const pixels=sample.getImageData(0,0,480,270).data;
 const inside=(x,y,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;};
 const blue=(x,y)=>{if(x<0||x>=480||y<0||y>=270)return false;const k=(y*480+x)*4,r=pixels[k],g=pixels[k+1],b=pixels[k+2];return g>r*1.08&&b>r*1.1;};
 const mask=new Uint8Array(480*270);
 for(let y=90;y<224;y++)for(let x=360;x<480;x++){
  if(!masks.some(poly=>inside(x+.5,y+.5,poly)))continue;
  const k=(y*480+x)*4,r=pixels[k],g=pixels[k+1],b=pixels[k+2];
  const foam=r>155&&g>r*.94&&b>r*.90&&[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>blue(x+u,y+v));
  if(blue(x,y)||foam)mask[y*480+x]=1;
 }
 const definitions=[
  {points:[[430,96],[425,101],[423,106]],width:3,speed:21,count:5},
  {points:[[397,112],[392,119],[385,125],[378,129]],width:8,speed:15,count:11},
  {points:[[371,148],[381,153],[397,157],[418,162],[438,168]],width:12,speed:13,count:23},
  {points:[[425,188],[437,193],[449,200],[457,208],[470,217],[479,221]],width:12,speed:16,count:20}
 ];
 const paths=definitions.map(p=>{let length=0;const segments=[];for(let i=1;i<p.points.length;i++){const a=p.points[i-1],b=p.points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,start:length,len});length+=len;}return {...p,segments,length};});
 function at(p,s,offset){s=Math.max(0,Math.min(p.length-.001,s));const e=p.segments.find(e=>s<e.start+e.len)||p.segments.at(-1),t=(s-e.start)/e.len,dx=(e.b[0]-e.a[0])/e.len,dy=(e.b[1]-e.a[1])/e.len;return [Math.round(e.a[0]+(e.b[0]-e.a[0])*t-dy*offset),Math.round(e.a[1]+(e.b[1]-e.a[1])*t+dx*offset)];}
 function paint(ctx,time){
  const frame=Math.floor(time*30)%90;ctx.clearRect(0,0,480,270);ctx.imageSmoothingEnabled=false;
  // Approved complete wheel, fixed mill foreground and water share one frame.
  // Grid uses native scene pixels; no old wheel or wet-pixel overlay remains.
  ctx.drawImage(wheelAtlas,(frame%10)*80,Math.floor(frame/10)*90,80,90,400,85,80,90);
  ctx.globalAlpha=1;
  for(const [j,p] of paths.entries())if(j>0)for(let i=0;i<p.count;i++){
   const s=(time*p.speed+i*p.length/p.count)%p.length;
   const offset=(((i*0.61803398875+j*.19)%1)-.5)*p.width;
   const fade=Math.min(1,s/4,(p.length-s)/4),trail=2+(i%4);
   const colors=['#60a8bf','#8cc5d7','#bde5ee','#e1f4f6'];ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=fade*(i%4===3?.68:.42);
   for(let n=0;n<trail;n++){const [x,y]=at(p,s-n*.7,offset);if(x>=0&&x<480&&y>=0&&y<270&&mask[y*480+x])ctx.fillRect(x,y,1,1);}
  }
  ctx.globalAlpha=1;
 }
 return {paint,mask,paths:paths.map(p=>({points:p.points,speed:p.speed})),wheelSeconds:3};
};
