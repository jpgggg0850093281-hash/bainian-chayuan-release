const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{PNG}=require('pngjs');
const scene=PNG.sync.read(fs.readFileSync(path.join(__dirname,'game/mulch-idle-tan-twigs-v1.png'))),scope={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../garden-leaf-state.js'),'utf8'),scope);
const leaves=scope.window.createChapterTwoLeafState(scene),image={data:new Uint8ClampedArray(scene.data)};
leaves.apply(image,0);
// RGBA digest from the exact wilted-leaf preview approved by the user.
assert.equal(crypto.createHash('sha256').update(image.data).digest('hex'),'38209b27d92396858239b4f86f28c39ad5de849361d7384ffb026e57119044b5');
const weak=new Uint8ClampedArray(image.data);let outside=0;
leaves.apply(image,.5);
for(let k=0;k<image.data.length;k+=4){
 assert.equal(image.data[k+3],scene.data[k+3]);
 for(let c=0;c<3;c++){
  assert(image.data[k+c]>=Math.min(weak[k+c],scene.data[k+c])&&image.data[k+c]<=Math.max(weak[k+c],scene.data[k+c]));
  if(weak[k+c]===scene.data[k+c]&&image.data[k+c]!==scene.data[k+c])outside++;
 }
}
assert.equal(outside,0);leaves.apply(image,1);assert.deepEqual(Buffer.from(image.data),scene.data);
console.log(JSON.stringify({approvedPreviewMatched:true,leafPixels:leaves.leafPixels,outsideChanges:outside,healthyEndpointExact:true}));
