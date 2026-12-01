/* Front popup and approved water flow; locking stage lives in locking.js. */
(() => {
  const popup = document.querySelector('#flange-popup');
  const wheel = document.querySelector('#close-valve');
  const flange = document.querySelector('#flange-hit');
  const status = document.querySelector('#status');
  const instruction = document.querySelector('#instruction');
  const canvas = document.querySelector('#leak');
  const context = canvas.getContext('2d');
  const puddleContext = document.querySelector('#puddle').getContext('2d');
  context.imageSmoothingEnabled = false;
  puddleContext.imageSmoothingEnabled = false;
  const waterRoot = '../assets/closeup/water-clean-sides-review/';
  const waterAssets = Object.fromEntries(['jet-12', 'jet-flow-105', 'splash-12', 'splash-quantity-105', 'puddle', 'drop', 'ripple-12'].map(name => {
    const image = new Image(); image.src = waterRoot + name + '.png'; return [name, image];
  }));
  let waterPlan;
  let waterReady = false;
  Promise.all([
    ...Object.values(waterAssets).map(image => image.decode()),
    fetch(waterRoot + 'timeline.json').then(response => { if (!response.ok) throw new Error('Water timeline unavailable'); return response.json(); }).then(plan => { waterPlan = plan; }),
  ]).then(() => { waterReady = true; }).catch(() => { instruction.textContent = '水面暫時無法載入，請重新整理。'; });
  let closed = false;
  let closingAt = null;
  let lastPaint = -1;
  let animation;
  let lastWaterState='',lastPuddleState=null,waterRevision=0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function update() {
    wheel.disabled = closed;
    wheel.querySelector('span').textContent = closed ? '總閥已關閉' : '關閉總閥';
    flange.disabled = !closed;
    flange.classList.toggle('ready', closed);
    status.textContent = closed ? '總閥已關閉' : '接合處漏水';
    instruction.textContent = closed ? '點發光的法蘭，查看接合處正面。' : '先關閉左側總閥，再查看法蘭。';
    document.body.dataset.valveClosed = String(closed);
  }
  function closeValve(immediate = false) {
    if (closed) return;
    closed = true;
    closingAt = performance.now() - (immediate ? 10000 : 0);
    update();
  }
  function openPopup() {
    if (!closed || popup.open) return;
    popup.showModal();
    document.querySelector('#close-popup').focus();
  }
  function returnWide() { popup.close(); }
  window.repairWater={closeValve,openPopup};
  flange.addEventListener('click', openPopup);
  document.querySelector('#close-popup').addEventListener('click', returnWide);
  document.querySelector('#return-wide').addEventListener('click', returnWide);
  popup.addEventListener('close', () => flange.focus());
  document.querySelector('#restart').addEventListener('click', () => {
    popup.close(); closed = false; closingAt = null; update(); wheel.focus();
  });
  function paint(time) {
    if (waterReady && time - lastPaint >= 1000 / 30 - 1) {
      const phase = reducedMotion ? 0 : Math.floor(time / (1000 / 15)) % 12;
      const frame = Math.max(0, Math.min(waterPlan.after_close_frames.length - 1, Math.floor((time - closingAt) / 1000 * 30)));
      let event = closed ? waterPlan.after_close_frames[frame] : {
        stage: 'open',
        jet: {phase, x: 165, y: 154, w: 120, h: 68, alpha: 1},
        splash: {phase, x: 165, y: 222, w: 120, h: 20, alpha: 1},
      };
      if (document.body.dataset.repaired === 'true') event = {stage: 'settled'};
      const waterState=JSON.stringify([event.stage,event.jet,event.splash,event.drop]);
      const puddleState=JSON.stringify(event.ripple||null);
      if(document.body.dataset.leakStage!==event.stage)document.body.dataset.leakStage = event.stage;
      if(waterState!==lastWaterState){
      context.clearRect(0, 0, 480, 270);
      for (const [key, asset, tileHeight] of [['jet', 'jet-12', 68], ['splash', 'splash-12', 20]]) {
        const e = event[key]; if (!e) continue;
        context.globalAlpha = e.alpha;
        if (e.atlas === 'jet-flow-105') {
          context.drawImage(waterAssets['jet-flow-105'], (e.phase % 12) * 120, Math.floor(e.phase / 12) * 68, 120, 68, e.x, e.y, 120, 68);
        } else if (e.atlas === 'splash-quantity-105') {
          context.drawImage(waterAssets['splash-quantity-105'], (e.phase % 12) * 120, Math.floor(e.phase / 12) * 20, 120, 20, e.x, e.y, 120, 20);
        } else {
          context.drawImage(waterAssets[asset], e.phase * 120, 0, 120, tileHeight, e.x, e.y, e.w, e.h);
        }
      }
      context.globalAlpha = 1;
      if (event.drop) context.drawImage(waterAssets.drop, event.drop.x, event.drop.y);
      lastWaterState=waterState;canvas.dataset.waterRevision=String(++waterRevision);
      }
      if(puddleState!==lastPuddleState){
      puddleContext.clearRect(0, 0, 480, 270);
      // Keep the same puddle pixels; repaint only when a ripple changes.
      puddleContext.drawImage(waterAssets.puddle, 0, 0);
      if (event.ripple) {
        const e = event.ripple;
        puddleContext.globalAlpha = e.alpha;
        puddleContext.drawImage(waterAssets['ripple-12'], e.phase * 32, 0, 32, 12, e.x, e.y, 32, 12);
        puddleContext.globalAlpha = 1;
      }
      lastPuddleState=puddleState;canvas.dataset.waterRevision=String(++waterRevision);
      }
      lastPaint = time;
    }
    animation = requestAnimationFrame(paint);
  }
  window.addEventListener('pagehide', () => cancelAnimationFrame(animation));
  update();
  animation = requestAnimationFrame(paint);
  // Screenshot entry points run the same state transitions as the controls.
  const review = new URLSearchParams(location.search).get('review');
  if (review === 'closed' || review === 'popup' || review === 'tighten') closeValve(true);
  if (review === 'popup' || review === 'tighten') openPopup();
})();
