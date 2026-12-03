/* Two rigid approved pixel arms rotate around one hinge. No video or tracking. */
window.createChapterTwoPixelShears=()=>{
  const arms=['pixel-shears-arm-a.png','pixel-shears-arm-b.png','pixel-shears-pivot.png'].map(name=>{const i=new Image();i.src='assets/garden/game/'+name+'?v=1';return i;});
  const bladeVectors=[[-255,-225],[-40,-312]],axes=bladeVectors.map(([x,y])=>Math.atan2(y,x));
  const scales=bladeVectors.map(([x,y])=>24/(Math.hypot(x,y)*.28));
  return {ready:Promise.all(arms.map(i=>i.decode())),draw(ctx,{x,y,angle=-2.1,opening=0,opacity=1}){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=opacity;ctx.imageSmoothingEnabled=false;
    // Opening is between blade axes: zero means fully closed.
    for(let i=0;i<2;i++){
      ctx.save();ctx.rotate(angle+(i===0?-1:1)*opening/2-axes[i]);ctx.scale(scales[i],scales[i]);ctx.drawImage(arms[i],-240,-100);ctx.restore();
    }
    const hingeScale=(scales[0]+scales[1])/2;
    ctx.scale(hingeScale,hingeScale);ctx.drawImage(arms[2],-240,-100);ctx.restore();
  }};
};
