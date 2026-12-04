const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict'),{PNG}=require('pngjs');
const repo=path.resolve(__dirname,'../../../..'),manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'base-pixels.json'))),sourceFile=path.resolve(__dirname,manifest.source),source=PNG.sync.read(fs.readFileSync(sourceFile));
assert.deepEqual([source.width,source.height],manifest.size);const palette=[],lookup=new Map(),indices=Buffer.alloc(source.width*source.height);
for(let i=0;i<indices.length;i++){const k=i*4,color=source.data.readUInt32LE(k);assert.equal(source.data[k+3],255);if(!lookup.has(color)){lookup.set(color,palette.length);palette.push([...source.data.subarray(k,k+4)])}indices[i]=lookup.get(color)}
assert(palette.length<=manifest.colors);
const pipeline=path.resolve(process.argv[3]||'');
if(pipeline.toLowerCase()===repo.toLowerCase()||repo.toLowerCase().startsWith(pipeline.toLowerCase()+path.sep))throw Error('Use a dedicated pipeline directory, not the repository or its parent');
if(process.argv[2]==='prepare'){
 if(!process.argv[3])throw Error('Provide a dedicated pipeline directory');
 for(const d of ['tools','assets/raw','assets/game','src/assets'])fs.mkdirSync(path.join(pipeline,d),{recursive:true});
 fs.copyFileSync(path.join(repo,'tools/pixel-art.js'),path.join(pipeline,'tools/pixel-art.js'));fs.copyFileSync(path.join(repo,'src/assets/palette.json'),path.join(pipeline,'src/assets/palette.json'));
 fs.copyFileSync(sourceFile,path.join(pipeline,'assets/raw/garden-base.png'));
 fs.writeFileSync(path.join(pipeline,'assets/sizes.json'),JSON.stringify({'garden-base.png':{size:manifest.size,colors:manifest.colors,dither:false}},null,2));
 fs.writeFileSync(path.join(pipeline,'package.json'),JSON.stringify({private:true,scripts:{'art:pixelize':'node tools/pixel-art.js pixelize','art:check':'node tools/pixel-art.js check'}},null,2));
 console.log('Registered 480x270, <=128 colors; pipeline prepared at '+pipeline);process.exit();
}
if(process.argv[2]!=='build'||!process.argv[3])throw Error('Use prepare|build with the pipeline directory');
const checked=PNG.sync.read(fs.readFileSync(path.join(pipeline,'assets/game/garden-base.png')));assert.deepEqual(checked.data,source.data,'Pixel pipeline changed approved art');
const code=`/* Generated from the approved 480x270 / 128-color source; pixel-for-pixel lossless. */\nwindow.createChapterTwoBasePixels=context=>{\n const palette=${JSON.stringify(palette)},indices=atob('${indices.toString('base64')}');\n if(indices.length!==129600||palette.length>128)throw Error('Invalid garden pixels');\n const pixels=context.createImageData(480,270);\n for(let i=0;i<indices.length;i++){const color=palette[indices.charCodeAt(i)];if(!color)throw Error('Invalid garden palette');pixels.data.set(color,i*4);}\n return pixels;\n};\n`;
const scope={window:{},atob:s=>Buffer.from(s,'base64').toString('binary')};vm.runInNewContext(code,scope);const restored=scope.window.createChapterTwoBasePixels({createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)})});assert.deepEqual(Buffer.from(restored.data),source.data);
fs.writeFileSync(path.resolve(__dirname,manifest.output),code);
const report={width:source.width,height:source.height,colors:palette.length,pixels:indices.length,opaque:indices.length,sourcePngSha256:crypto.createHash('sha256').update(fs.readFileSync(sourceFile)).digest('hex'),rgbaSha256:crypto.createHash('sha256').update(source.data).digest('hex'),pipelinePixelsExact:true,roundTripPixelsExact:true};
fs.writeFileSync(path.join(__dirname,'base-pixels-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
