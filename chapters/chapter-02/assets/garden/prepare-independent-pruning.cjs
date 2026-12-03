/* Register the supplied clean still and supplied shoots on the game grid. */
const fs=require('node:fs'),path=require('node:path'),{PNG}=require('pngjs');
const root=__dirname,manifestPath=path.join(root,'sizes.json');
const names=['prune-clean-background.png','prune-shoot-a.png','prune-shoot-b.png','prune-shoot-c.png'];
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8').replace(/^\uFEFF/,''));
for(const name of names)manifest[name]={size:[480,270],colors:128,dither:false};
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
const cleanStill=path.join(root,'prune-v2-reference-last.png'),cleanRaw=path.join(root,'raw',names[0]);
if(fs.existsSync(cleanStill))fs.copyFileSync(cleanStill,cleanRaw);
else if(!fs.existsSync(cleanRaw))throw Error('Missing approved clean background');
const sheet=PNG.sync.read(fs.readFileSync(process.argv[2]||path.join(root,'pruning','approved-shoots-source.png')));
const shoots=[{range:[0,429],anchor:[310,375],place:[91,54],scale:.1},{range:[429,829],anchor:[600,395],place:[227,49],scale:.105},{range:[829,1338],anchor:[858,395],place:[375,59],scale:.09}];
shoots.forEach((s,i)=>{
  const out=new PNG({width:480,height:270});
  for(let y=0;y<270;y++)for(let x=0;x<480;x++){
    const sx=Math.round((x-s.place[0])/s.scale+s.anchor[0]),sy=Math.round((y-s.place[1])/s.scale+s.anchor[1]);
    if(sx<s.range[0]||sx>=s.range[1]||sy<0||sy>=399)continue;
    const k=(sy*sheet.width+sx)*4,[r,g,b,a]=sheet.data.subarray(k,k+4);
    if(a<128||(r>g*1.25&&b>g*1.25))continue;
    out.data.set([r,g,b,255],(y*480+x)*4);
  }
  fs.writeFileSync(path.join(root,'raw',names[i+1]),PNG.sync.write(out));
});
console.log('Registered clean background and three independent shoots, 480x270 / 128 colors.');
