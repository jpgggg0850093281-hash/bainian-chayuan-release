(() => {
  "use strict";
  const root = new URL("../../", document.currentScript.src);
  const queue = [];
  const waterScenery = new Image();
  waterScenery.src = new URL("assets/repair-integration/flange-specks-cleanup/wide-sideview-supported-clean.png", root).href;
  const chapterNumbers = "一二三四五六七";
  const timing = { open: 250, fly: 720, spin: 1100, settle: 260, close: 230 };
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = false;
  let dialog;

  function createDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "badge-award";
    dialog.setAttribute("aria-labelledby", "badge-award-title");
    dialog.innerHTML = `
      <section class="badge-award__card">
        <h2 id="badge-award-title">獲得紀念幣</h2>
        <p class="badge-award__subtitle"></p>
        <div class="badge-award__space" aria-hidden="true"><canvas class="badge-award__scene" width="480" height="270"></canvas><div class="badge-award__halo"></div><i></i><i></i><i></i><i></i><div class="badge-award__glow"></div><div class="badge-award__shadow"></div></div>
        <div class="badge-award__details" aria-live="polite">
          <p class="badge-award__chapter"></p>
          <p class="badge-award__name"></p>
          <p class="badge-award__description"></p>
        </div>
        <button class="badge-award__accept" type="button" hidden>繼續</button>
      </section>
      <canvas class="badge-award__effects" aria-hidden="true"></canvas>`;
    dialog.addEventListener("cancel", event => event.preventDefault());
    document.body.append(dialog);
    return dialog;
  }

  const easeOut = value => 1 - (1 - value) ** 3;
  const clamp = value => Math.max(0, Math.min(1, value));

  const nearestFrame = angle => Math.round(angle / 60) % 6;
  const easeSpin = time => .55 * time + .45 * (1 - (1 - time) ** 2);

  function paintLight(ctx, x, y, size, time) {
    for (let i = 0; i < 5; i += 1) {
      const angle = i * 2.4;
      const radius = size * (.43 + (i % 2) * .07);
      const intensity = (1 + Math.sin(time / 260 + i * 2.1)) / 2;
      if (intensity < .32) continue;
      const px = Math.round(x + Math.cos(angle) * radius);
      const py = Math.round(y + Math.sin(angle) * radius);
      ctx.fillStyle = "#ffe2a3";
      ctx.fillRect(px - 3, py, 7, 1);
      ctx.fillRect(px, py - 3, 1, 7);
    }
  }

  function paintTrail(ctx, x, y, progress, size) {
    const length = Math.round(size * .48 * (1 - progress));
    for (let i = 0; i < 3; i += 1) {
      const px = Math.round(x - size * .24 - i * 8);
      const py = Math.round(y + (i - 1) * 12);
      ctx.fillStyle = ["#ffd684", "#d29a48", "#90632d"][i];
      ctx.fillRect(px - length, py, length, 2);
    }
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i % 2 ? "#d49a47" : "#ffe6a8";
      ctx.fillRect(Math.round(x - size * .27 - length * (i + 1) / 5),
        Math.round(y + (i * 13 % 41) - 20), i % 2 + 2, i % 2 + 2);
    }
  }

  function play(badge, image, options) {
    const view = dialog ?? createDialog();
    const canvas = view.querySelector(".badge-award__effects");
    const ctx = canvas.getContext("2d");
    const space = view.querySelector(".badge-award__space");
    const title = view.querySelector("h2");
    const details = view.querySelector(".badge-award__details");
    const name = view.querySelector(".badge-award__name");
    const accept = view.querySelector("button");
    const ready = Boolean(image);
    const reduced = motion.matches;
    title.textContent = ready ? "獲得紀念幣" : "尚未完成";
    view.querySelector(".badge-award__subtitle").textContent = badge.name;
    const scenery = view.querySelector(".badge-award__scene");
    const sceneryCtx = scenery.getContext("2d");
    sceneryCtx.imageSmoothingEnabled = false;
    const paintScenery = () => {
      sceneryCtx.clearRect(0, 0, scenery.width, scenery.height);
      sceneryCtx.drawImage(waterScenery, 0, 0, scenery.width, scenery.height);
      scenery.dataset.theme = "water-pipe";
    };
    if (waterScenery.complete && waterScenery.naturalWidth) paintScenery();
    else waterScenery.addEventListener("load", paintScenery, { once: true });
    view.querySelector(".badge-award__chapter").textContent =
      `第${chapterNumbers[badge.chapter - 1]}章・${badge.chapterTitle}`;
    name.textContent = badge.name;
    view.querySelector(".badge-award__description").textContent =
      ready ? badge.description : "這一章的徽章素材尚未完成。";
    view.classList.toggle("badge-award--reduced", reduced);
    view.classList.remove("badge-award--revealed", "badge-award--closing");
    accept.hidden = true;

    let start;
    let revealAt;
    let closedAt;
    let frameId;
    let geometry;
    const resize = () => {
      const bounds = space.getBoundingClientRect();
      canvas.width = view.clientWidth;
      canvas.height = view.clientHeight;
      ctx.imageSmoothingEnabled = false;
      const maxSize = Math.min(bounds.width * .94, bounds.height * .85);
      const ratio = maxSize / Math.max(badge.frameWidth, badge.frameHeight);
      geometry = {
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
        w: badge.frameWidth * ratio,
        h: badge.frameHeight * ratio
      };
    };

    function reveal(now) {
      if (revealAt !== undefined) return;
      revealAt = now;
      view.classList.add("badge-award--revealed");
    }

    function finish() {
      cancelAnimationFrame(frameId);
      removeEventListener("resize", resize);
      view.onclick = null;
      accept.onclick = null;
      view.close();
      active = false;
      try {
        options.onClose?.();
      } finally {
        next();
      }
    }

    function draw(now) {
      start ??= now;
      const elapsed = now - start;
      const flying = elapsed - timing.open;
      const spinning = flying - timing.fly;
      const landing = spinning - timing.spin;
      const { x: centerX, y: centerY, w, h } = geometry;
      let x = centerX;
      let y = centerY;
      let scale = 1;
      let angle = 0;
      let opacity = 1;
      let trail;
      if (!ready) {
        view.dataset.phase = "unavailable";
        reveal(now);
      } else if (reduced) {
        view.dataset.phase = "reduced";
        opacity = revealAt === undefined ? clamp(flying / 250) : 1;
        if (flying >= 250) reveal(now);
      } else if (revealAt === undefined) {
        if (flying < 0) {
          view.dataset.phase = "opening";
          opacity = 0;
        } else if (spinning < 0) {
          view.dataset.phase = "flying";
          const p = easeOut(clamp(flying / timing.fly));
          x = -w / 2 + (centerX + w / 2) * p;
          y += (1 - p) * h * .4 - Math.sin(p * Math.PI) * h * .12;
          scale = .45 + .55 * p;
          angle = 720 * easeSpin(clamp(flying / timing.fly));
          trail = p;
        } else if (landing < 0) {
          view.dataset.phase = "spinning";
          angle = 360 * easeSpin(clamp(spinning / timing.spin));
        } else if (landing < timing.settle) {
          view.dataset.phase = "settling";
          scale += .06 * Math.sin(Math.PI * landing / timing.settle);
        } else {
          view.dataset.phase = "revealed";
          reveal(now);
        }
      }

      if (closedAt !== undefined) {
        const p = clamp((now - closedAt) / timing.close);
        opacity = 1 - p;
        scale *= reduced ? 1 : 1 - .45 * easeOut(p);
        if (p === 1) {
          finish();
          return;
        }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (ready && opacity > 0) {
        ctx.globalAlpha = opacity;
        if (revealAt !== undefined && !reduced) paintLight(ctx, x, y, h, now - revealAt);
        if (trail !== undefined) paintTrail(ctx, x, y, trail, h);
        const frame = nearestFrame(angle);
        view.dataset.frame = String(frame);
        const width = Math.round(w * scale);
        const height = Math.round(h * scale);
        ctx.drawImage(image, frame * badge.frameWidth, 0, badge.frameWidth, badge.frameHeight,
          Math.round(x - width / 2), Math.round(y - height / 2), width, height);
        ctx.globalAlpha = 1;
      }
      if (revealAt !== undefined && closedAt === undefined && accept.hidden &&
          now - revealAt >= (reduced || !ready ? 0 : 420)) {
        accept.hidden = false;
        accept.focus({ preventScroll: true });
      }
      frameId = requestAnimationFrame(draw);
    }

    // Touches during the entrance do not skip its flight or rotation.
    view.onclick = null;
    accept.onclick = () => {
      if (closedAt !== undefined) return;
      closedAt = performance.now();
      view.classList.add("badge-award--closing");
    };
    view.showModal();
    resize();
    addEventListener("resize", resize);
    frameId = requestAnimationFrame(draw);
  }

  function next() {
    if (active || !queue.length) return;
    active = true;
    const { badge, options } = queue.shift();
    if (badge.status !== "ready") {
      play(badge, null, options);
      return;
    }
    const image = new Image();
    image.onload = () => play(badge, image, options);
    image.onerror = () => play(badge, null, options);
    image.src = new URL(badge.sprite, root).href;
  }

  window.showBadgeAward = (chapter, options = {}) => {
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > 7) return;
    const badge = window.BAINIAN_BADGES?.find(entry => entry.chapter === chapter);
    if (!badge) return;
    queue.push({ badge, options });
    next();
  };
})();
