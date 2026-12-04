/* Approved leaf-color preview; only foliage RGB changes, never geometry/alpha. */
window.createChapterTwoLeafState=source=>{
  const healthy=new Uint8ClampedArray(source.data),weak=new Uint8ClampedArray(source.data),offsets=[];
  const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
  const hash=(x,y)=>{let n=Math.imul(x+19,374761393)^Math.imul(y+71,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
  const noise=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),a=smooth(x-ix),b=smooth(y-iy),top=hash(ix,iy)*(1-a)+hash(ix+1,iy)*a,bottom=hash(ix,iy+1)*(1-a)+hash(ix+1,iy+1)*a;return top*(1-b)+bottom*b;};
  const grayGreen=[[24,37,25],[69,91,62],[139,156,113],[172,181,136]],yellowBrown=[[39,36,24],[99,90,58],[174,159,108],[199,185,135]];
  const tone=(palette,t)=>{const f=clamp(t)*3,i=Math.min(2,Math.floor(f)),v=f-i;return palette[i].map((n,c)=>n+(palette[i+1][c]-n)*v);};
  for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++){
    const k=(y*source.width+x)*4,r=healthy[k],g=healthy[k+1],b=healthy[k+2];
    if(!healthy[k+3]||y>124||g<25||g<r*.95||g<b*1.12)continue;
    offsets.push(k);
    const lum=(r*.2126+g*.7152+b*.0722)/255,mix=smooth((noise(x/18,y/12)-.36)/.28),green=tone(grayGreen,lum),yellow=tone(yellowBrown,lum);
    for(let c=0;c<3;c++)weak[k+c]=Math.round(green[c]*(1-mix)+yellow[c]*mix);
  }
  return {leafPixels:offsets.length,apply(target,vigor){
    const amount=clamp(vigor);
    for(const k of offsets)for(let c=0;c<3;c++)target.data[k+c]=Math.round(weak[k+c]+(healthy[k+c]-weak[k+c])*amount);
  }};
};
