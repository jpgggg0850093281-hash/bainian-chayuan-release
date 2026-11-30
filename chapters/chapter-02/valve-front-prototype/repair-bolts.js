/* Isolated locking review. No disassembly or gasket stages are bypassed in the game. */
(() => {

  const popup = document.querySelector('#flange-popup');
  const description = document.querySelector('#popup-description');
  const oldArt = popup.querySelector('.flange-art');
  const root = '../assets/closeup/front-flange-plain-review/';
  const width = 400, height = 352;
  const zoom = 2, center = {x:200,y:176};
  const zoomPoint = (value,axis) => center[axis] + (value-center[axis])*zoom;
  const stage = document.createElement('div'); stage.className = 'locking-stage';
  stage.style.setProperty('--flange-zoom',zoom);
  stage.dataset.flangeZoom=String(zoom);
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  canvas.setAttribute('aria-label', '法蘭正面，依照 1、3、2、4 對角鎖緊');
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
    const expected = plan.order[complete.length];
    buttons.forEach((button, i) => {
      button.disabled = busy || expected !== i + 1;
      button.classList.toggle('expected', !busy && expected === i + 1);
      button.classList.toggle('done', complete.includes(i + 1));
      button.setAttribute('aria-label', `螺栓 ${i + 1}${complete.includes(i + 1) ? ' 已鎖緊' : ''}`);
    });
    controls.forEach(button => { button.disabled = busy; });
    popup.dataset.lockedCount = complete.length;
    popup.querySelector('footer span').textContent = `${mode === "remove" ? "已拆下" : "已鎖緊"} ${complete.length} / 4`;
  }
  function draw(frame = null) {
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(center.x,center.y); context.scale(zoom,zoom); context.translate(-center.x,-center.y);
    context.drawImage(images.base,0,0);
    plan.bolt_centers.forEach(([x,y], i) => {
      if(mode === "remove" && complete.includes(i+1)) return;
      const angle = active === i + 1 && frame ? frame.angle : complete.includes(i + 1) ? 180 : 0;
      context.drawImage(images.heads, angle / 20 * 32, i * 32, 32, 32, x - 16, y - 16, 32, 32);
    });
    if (frame && active) {
      context.globalAlpha = frame.hand_alpha ?? 1;
      context.drawImage(images.hand, frame.pose * width, (active - 1) * height, width, height, frame.dx, frame.dy, width, height);
      context.globalAlpha = 1;
    }
    context.restore();
  }
  function select(bolt) {
    if (busy || complete.includes(bolt) || complete.length === 4) return;
    if (bolt !== plan.order[complete.length]) return;
    busy = true; active = bolt; update();
    description.textContent = `正在${mode === "remove" ? "擰下" : "鎖緊"}第 ${bolt} 顆螺栓…`;
    const token = ++generation; let start;
    const sourceFrames = plan.frames_by_bolt[String(bolt)];
    const frames = mode === "remove" ? [...sourceFrames].reverse() : sourceFrames;
    function tick(time) {
      if (token !== generation) return;
      start ??= time;
      const index = Math.floor((time - start) / 1000 * plan.fps);
      if (index < frames.length) { draw(frames[index]); requestAnimationFrame(tick); return; }
      complete.push(bolt); active = null; busy = false; draw(); update();
      if (complete.length < 4) {
        description.textContent = `第 ${bolt} 顆已完成，接著點第 ${plan.order[complete.length]} 顆。`;
        buttons[plan.order[complete.length] - 1].focus({preventScroll:true});
      } else {
        description.textContent = mode === 'remove' ? '四顆螺栓已取下。' : '四顆螺栓已對角鎖緊。';
        window.dispatchEvent(new CustomEvent('repair-bolts-complete',{detail:{mode}}));
        document.querySelector('#return-wide').focus({preventScroll:true});
      }
    }
    requestAnimationFrame(tick);
  }
  popup.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  document.querySelector('#restart').addEventListener('click', () => {
    generation++; complete = []; active = null; busy = false;
    if (plan) { draw(); update(); description.textContent = '依 1 → 3 → 2 → 4 點螺栓，對角鎖緊。'; }
  });
  async function image(name) { const value = new Image(); value.src = root + name; await value.decode(); return value; }
  Promise.all([
    fetch(root + 'locking.json').then(r => { if (!r.ok) throw Error('timeline'); return r.json(); }),
    image('plain-base.png'), image('bolt-angles.png'), image('../../hands/front-flange-clearance-review/both-hand-poses.png'),
  ]).then(([data, base, heads, hand]) => {
    // Binary native-pixel mask: no softened edge or change to the flange texture.
    const clearBase=document.createElement('canvas');clearBase.width=width;clearBase.height=height;
    const clearContext=clearBase.getContext('2d');clearContext.drawImage(base,0,0);
    const pixels=clearContext.getImageData(0,0,width,height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if((x+.5-200)**2+(y+.5-176)**2>68.5**2)pixels.data.fill(0,(y*width+x)*4,(y*width+x)*4+4);
    }
    clearContext.putImageData(pixels,0,0);
    plan = data; images = {base:clearBase, heads, hand};
    plan.bolt_centers.forEach(([x,y], i) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'lock-hit';
      button.style.left = `calc((${zoomPoint(x,'x')}px - var(--lock-offset)) * var(--lock-scale))`; button.style.top = `calc(${zoomPoint(y,'y')}px * var(--lock-scale))`;
      const label = document.createElement('span'); label.textContent = i + 1; button.append(label);
      button.addEventListener('click', () => select(i + 1)); stage.append(button); buttons.push(button);
    });
    window.repairBolts={stage,start(nextMode){mode=nextMode;generation++;complete=[];active=null;busy=false;stage.hidden=false;document.querySelector('#popup-title').textContent=mode==='remove'?'拆下四顆螺栓':'對角鎖緊螺栓';description.textContent=mode==='remove'?'依提示點螺栓，逐一擰下。':'依 1 → 3 → 2 → 4 點螺栓，對角鎖緊。';draw();update();}};
    window.repairBolts.start('remove');
  }).catch(() => { description.textContent = '鎖螺栓素材載入失敗，請重新整理。'; });
})();
