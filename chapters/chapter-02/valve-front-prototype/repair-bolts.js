/* Isolated locking review. No disassembly or gasket stages are bypassed in the game. */
(() => {

  const popup = document.querySelector('#flange-popup');
  const description = document.querySelector('#popup-description');
  const oldArt = popup.querySelector('.flange-art');
  const root = '../assets/closeup/front-flange-plain-review/';
  const width = 400, height = 352;
  const zoom = 2, center = {x:200,y:176};
  const padding = {x:200,y:176};
  const zoomPoint = (value,axis) => center[axis] + (value-center[axis])*zoom;
  const stage = document.createElement('div'); stage.className = 'locking-stage';
  stage.classList.add('bolt-stage');stage.dataset.canvasWidth='800';stage.dataset.canvasHeight='704';
  stage.style.setProperty('--canvas-width','800px');stage.style.setProperty('--canvas-height','704px');
  stage.style.setProperty('--flange-zoom',zoom);
  stage.dataset.flangeZoom=String(zoom);
  const canvas = document.createElement('canvas'); canvas.width = 800; canvas.height = 704;
  canvas.setAttribute('aria-label', '法蘭正面，左右各一顆螺栓，依 1、2 操作');
  stage.append(canvas); oldArt.hidden = true; oldArt.after(stage);
  popup.classList.add('locking-active');
  popup.querySelector('.structure-note').hidden = true;
  document.querySelector('#popup-title').textContent = '拆下螺栓';
  description.setAttribute('role', 'status'); description.setAttribute('aria-live', 'polite');
  description.textContent = '載入已確認的手與扳手…';
  const context = canvas.getContext('2d'); context.imageSmoothingEnabled = false;
  const controls = ['#close-popup', '#return-wide', '#restart'].map(s => document.querySelector(s));
  let mode="remove";
  let plan, images, buttons = [], complete = [], active = null, busy = false, generation = 0;
  function update() {
    stage.dataset.activeBolt=active?String(active):'';
    const expected = plan.order[complete.length];
    buttons.forEach((button, i) => {
      button.disabled = busy || expected !== i + 1;
      button.classList.toggle('expected', !busy && expected === i + 1);
      button.classList.toggle('done', complete.includes(i + 1));
      button.setAttribute('aria-label', `螺栓 ${i + 1}${complete.includes(i + 1) ? (mode==='remove'?' 已拆下，空螺絲孔':' 已鎖緊') : ''}`);
    });
    controls.forEach(button => { button.disabled = busy; });
    popup.dataset.lockedCount = complete.length;
    popup.querySelector('footer span').textContent = `${mode === "remove" ? "已拆下" : "已鎖緊"} ${complete.length} / ${plan.order.length}`;
  }
  function draw(frame = null) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.translate(padding.x,padding.y);
    context.translate(center.x,center.y); context.scale(zoom,zoom); context.translate(-center.x,-center.y);
    context.drawImage(images.base,0,0);
    plan.bolt_centers.forEach(([x,y], i) => {
      if(mode === "remove" && complete.includes(i+1)) return;
      const angle = active === i + 1 && frame ? frame.angle : complete.includes(i + 1) ? 180 : 0;
      context.drawImage(images.heads, angle / 20 * 32, plan.source_rows[i] * 32, 32, 32, x - 16, y - 16, 32, 32);
    });
    if (frame && active) {
      context.globalAlpha = frame.hand_alpha ?? 1;
      context.drawImage(images.hand, frame.pose * width, plan.source_rows[active - 1] * height, width, height, frame.dx, frame.dy, width, height);
      context.globalAlpha = 1;
    }
    context.restore();
  }
  function select(bolt) {
    if (busy || complete.includes(bolt) || complete.length === plan.order.length) return;
    if (bolt !== plan.order[complete.length]) return;
    busy = true; active = bolt; update();
    description.textContent = `正在${mode === "remove" ? "擰下" : "鎖緊"}第 ${bolt} 顆螺栓…`;
    const token = ++generation; let start,lastDrawn=-1;
    const sourceFrames = plan.frames_by_bolt[String(bolt)];
    // Reuse two approved tightening strokes; preserve the removal timeline.
    const turnStarts = sourceFrames.reduce((starts, frame, i) => {
      if (frame.phase === 'turn' && sourceFrames[i - 1]?.phase !== 'turn') starts.push(i);
      return starts;
    }, []);
    const tighteningFrames = turnStarts.length === 3
      ? [...sourceFrames.slice(0, turnStarts[1]), ...sourceFrames.slice(turnStarts[2])]
      : sourceFrames;
    const frames = mode === "remove" ? [...sourceFrames].reverse() : tighteningFrames;
    function tick(time) {
      if (token !== generation) return;
      start ??= time;
      const index = Math.floor((time - start) / 1000 * plan.fps);
      if (index < frames.length) { if(index!==lastDrawn){draw(frames[index]);lastDrawn=index;} requestAnimationFrame(tick); return; }
      complete.push(bolt); active = null; busy = false; draw(); update();
      if (complete.length < plan.order.length) {
        description.textContent = `第 ${bolt} 顆已完成，接著點第 ${plan.order[complete.length]} 顆。`;
        buttons[plan.order[complete.length] - 1].focus({preventScroll:true});
      } else {
        description.textContent = mode === 'remove' ? '左右兩顆螺栓已取下。' : '左右兩顆螺栓已鎖緊。';
        window.dispatchEvent(new CustomEvent('repair-bolts-complete',{detail:{mode}}));
        document.querySelector('#return-wide').focus({preventScroll:true});
      }
    }
    requestAnimationFrame(tick);
  }
  popup.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  document.querySelector('#restart').addEventListener('click', () => {
    generation++; complete = []; active = null; busy = false;
    if (plan) { draw(); update(); description.textContent = '依 1 → 2 點左右兩顆螺栓。'; }
  });
  async function image(name) { const value = new Image(); value.src = root + name; await value.decode(); return value; }
  Promise.all([
    fetch(root + 'locking.json').then(r => { if (!r.ok) throw Error('timeline'); return r.json(); }),
    image('plain-base.png'), image('bolt-angles.png'), image('../../hands/front-flange-clearance-review/both-hand-poses.png'),
  ]).then(([data, base, heads, hand]) => {
    // Reuse the approved upper-left and lower-right poses without moving or
    // rescaling the tool, grip, bolt, or rotation pivot. Display them as 1 and 2.
    const sourceRows=[0,2];
    plan={...data,source_rows:sourceRows,order:[1,2],
      bolt_centers:sourceRows.map(i=>data.bolt_centers[i]),
      frames_by_bolt:Object.fromEntries(sourceRows.map((i,n)=>[String(n+1),data.frames_by_bolt[String(i+1)]]))};
    // Binary native-pixel mask: no softened edge or change to the flange texture.
    const clearBase=document.createElement('canvas');clearBase.width=width;clearBase.height=height;
    const clearContext=clearBase.getContext('2d');clearContext.drawImage(base,0,0);
    const pixels=clearContext.getImageData(0,0,width,height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if((x+.5-200)**2+(y+.5-176)**2>68.5**2)pixels.data.fill(0,(y*width+x)*4,(y*width+x)*4+4);
    }
    clearContext.putImageData(pixels,0,0);
    // The old base contained its original hex heads under the animated heads.
    // Heal all four original head footprints, but bore holes only at the two
    // retained positions. Completed bolts reveal this clean base directly.
    const clean=clearContext.getImageData(0,0,width,height),source=new Uint8ClampedArray(clean.data);
    const palette=[];const seen=new Set();
    for(let i=0;i<source.length;i+=4)if(source[i+3]){const key=source.slice(i,i+3).join(',');if(!seen.has(key)){seen.add(key);palette.push([...source.slice(i,i+3)]);}}
    const color=rgb=>palette.reduce((a,b)=>b.reduce((s,c,i)=>s+(c-rgb[i])**2,0)<a.reduce((s,c,i)=>s+(c-rgb[i])**2,0)?b:a);
    const rim=color([84,48,27]),light=color([160,104,56]),wall=color([36,43,39]),dark=color([5,13,10]);
    for(const [originalIndex,[cx,cy]] of data.bolt_centers.entries()){
      for(let y=cy-13;y<=cy+13;y++)for(let x=cx-13;x<=cx+13;x++){
        const dx=x+.5-cx,dy=y+.5-cy,d=Math.hypot(dx,dy);if(d>12.5)continue;
        const k=(y*width+x)*4;if(!source[k+3])continue;
        const px=x+.5-200,py=y+.5-176,co=Math.cos(.38),si=Math.sin(.38);
        const sx=Math.round(200+px*co-py*si),sy=Math.round(176+px*si+py*co),sample=(sy*width+sx)*4;
        let rgb=[...source.slice(source[sample+3]?sample:k,(source[sample+3]?sample:k)+3)];
        if(sourceRows.includes(originalIndex)&&d<8)rgb=d>6.5?(dx+dy<-2?light:rim):d>4.5?(dy<0?dark:wall):dark;
        clean.data.set(rgb,k);clean.data[k+3]=255;
      }
    }
    clearContext.putImageData(clean,0,0);
    images = {base:clearBase, heads, hand};
    plan.bolt_centers.forEach(([x,y], i) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'lock-hit';
      button.style.left = `calc((${zoomPoint(x,'x')+padding.x}px - var(--lock-offset)) * var(--lock-scale))`; button.style.top = `calc((${zoomPoint(y,'y')+padding.y}px - var(--view-offset-y,0px)) * var(--lock-scale))`;
      const label = document.createElement('span'); label.textContent = i + 1; button.append(label);
      button.addEventListener('click', () => select(i + 1)); stage.append(button); buttons.push(button);
    });
    function paintFront(target,withHeads=false){
      target.save();target.translate(center.x,center.y);target.scale(zoom,zoom);target.translate(-center.x,-center.y);target.drawImage(images.base,0,0);
      if(withHeads)plan.bolt_centers.forEach(([x,y],i)=>target.drawImage(images.heads,0,plan.source_rows[i]*32,32,32,x-16,y-16,32,32));
      target.restore();
    }
    window.repairBolts={stage,paintBareFront:target=>paintFront(target),paintReadyFront:target=>paintFront(target,true),start(nextMode){mode=nextMode;generation++;complete=[];active=null;busy=false;stage.hidden=false;document.querySelector('#popup-title').textContent=mode==='remove'?'拆下左右兩顆螺栓':'鎖緊左右兩顆螺栓';description.textContent=mode==='remove'?'依 1 → 2 點左右螺栓，逐一擰下。':'依 1 → 2 點左右螺栓，裝回鎖緊。';draw();update();}};
    window.repairBolts.start('remove');
  }).catch(() => { description.textContent = '鎖螺栓素材載入失敗，請重新整理。'; });
})();
