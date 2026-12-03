const fs=require('fs'),path=require('path'),{PNG}=require('pngjs');
const src=PNG.sync.read(fs.readFileSync(process.argv[2]));
const pivot=[311,340],angles=[Math.atan2(155,175),Math.atan2(245,-21)],scale=.28;
const images=Array.from({length:3},()=>new PNG({width:480,height:270}));
for(let y=0;y<270;y++)for(let x=0;x<480;x++){
  const sx=Math.round((x-240)/scale+pivot[0]),sy=Math.round((y-100)/scale+pivot[1]);
  if(sx<0||sx>=710||sy<0||sy>=src.height)continue;
  const k=(sy*src.width+sx)*4;if(src.data[k+3]<180)continue;
  const dx=sx-pivot[0],dy=sy-pivot[1],radius=Math.hypot(dx,dy);
  const distances=angles.map(a=>Math.abs(dx*Math.sin(a)-dy*Math.cos(a)));
  if(Math.min(...distances)>65)continue;
  const arm=distances[0]<distances[1]?0:1;
  if(radius>21)images[arm].data.set([src.data[k],src.data[k+1],src.data[k+2],255],(y*480+x)*4);
  else images[2].data.set([src.data[k],src.data[k+1],src.data[k+2],255],(y*480+x)*4);
}
for(const [i,name] of ['pixel-shears-arm-a.png','pixel-shears-arm-b.png','pixel-shears-pivot.png'].entries())fs.writeFileSync(path.join(__dirname,'raw',name),PNG.sync.write(images[i]));
