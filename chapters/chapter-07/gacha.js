(() => {
  "use strict";

  const ASSETS = "assets/gacha/";
  const PRIZES = [
    { id: "red", name: "獎品一", description: "紅色扭蛋裡的祭典紀念品。", image: ASSETS + "prize.png", weight: 1, shell: "red" },
    { id: "blue", name: "獎品二", description: "藍色扭蛋裡的祭典紀念品。", image: ASSETS + "prize.png", weight: 1, shell: "blue" },
    { id: "green", name: "獎品三", description: "綠色扭蛋裡的祭典紀念品。", image: ASSETS + "prize.png", weight: 1, shell: "green" }
  ];
  const chapters = [
    ["雨後的第一壺茶", "茶寮新手"], ["乾日的水路", "守水人"], ["留得住的手藝", "傳藝人"],
    ["水車下的訪客", "溪畔觀察員"], ["湖岸的約定", "護岸人"], ["茶箱裡的兩封信", "山湖信使"],
    ["同桌的茶", "百年茶緣"]
  ];
  const get = id => document.getElementById(id);
  const canvas = get("scene");
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = false;
  const status = get("status");
  const action = get("action");
  const handle = get("handle");
  const coinSlot = get("coin-slot");
  const capsuleOpen = get("capsule-open");
  const announcement = get("announcement");
  const award = get("award");
  const params = new URLSearchParams(location.search);
  const competitionDemo = document.documentElement.dataset.gachaDemo === "true";
  const dev = competitionDemo || params.get("dev") === "1";
  const storageKey = "bainian-gacha-result";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const W = 390;
  const CX = W / 2;
  let H = 590;
  let sceneWidth = W;
  let landscape = false;
  const sceneLeft = () => -Math.floor((sceneWidth - W) / 2);
  const machineY = () => Math.max(90, Math.round((H - 364) / 2 - 24));
  const capsuleY = () => landscape ? Math.round(H / 2) : Math.max(Math.round(H / 2), machineY() + 261);
  const angles = [0, 60, 120, 180, 240, 300];
  const image = url => Object.assign(new Image(), { src: url });
  const shellColours = ["red", "blue", "green"];
  const art = {
    background: image(ASSETS + "festival.png"),
    wideBackground: image(ASSETS + "festival-bg-landscape.png"),
    machine: image(ASSETS + "machine-body.png"),
    glass: image(ASSETS + "machine-glass.png"),
    reflection: image(ASSETS + "machine.png"),
    flap: image(ASSETS + "outlet-flap.png"),
    shells: shellColours.map(colour => image(ASSETS + `capsule-${colour}.png`)),
    placeholders: image(ASSETS + "badge-placeholders.png"),
    coin: angles.map(angle => image(ASSETS + "coin/" + String(angle).padStart(3, "0") + ".png"))
  };
  const sprites = [];
  const badgeBounds = [[43,367], [47,352], [135,275], [47,352], [87,312], [47,352], [168,218]];
  const prizeImages = new Map(PRIZES.map(item => [item.image, image(item.image)]));
  const prizeShell = () => art.shells[Math.max(0, shellColours.indexOf(prize.shell))];
  const coinEdges = new Map();
  let shellDepths;
  let effectFrame;
  let phase = "loading";
  let prize;
  let skip;
  let render = () => {};
  let audio;

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function writeResult(id) {
    try {
      localStorage.setItem(storageKey, id);
      return true;
    } catch {
      return false;
    }
  }

  function rollPrize() {
    let ticket = Math.random() * PRIZES.reduce((sum, item) => sum + item.weight, 0);
    return PRIZES.find(item => (ticket -= item.weight) < 0) ?? PRIZES[0];
  }

  function loadBadges() {
    function applyBadges() {
      for (const badge of (competitionDemo ? window.BAINIAN_GACHA_DEMO_BADGES : window.BAINIAN_BADGES) ?? []) {
        const index = badge.chapter - 1;
        chapters[index] = [badge.chapterTitle, badge.name];
        if (badge.sprite) {
          const sprite = image(new URL(badge.sprite, competitionDemo ? location.href : new URL("../../", location.href)).href);
          sprite.addEventListener("load", () => render());
          sprites[index] = { ...badge, sprite };
        }
      }
    }
    if (competitionDemo || window.BAINIAN_BADGES) return applyBadges();
    const script = document.createElement("script");
    script.src = "../../assets/badges/badges.js";
    script.addEventListener("load", applyBadges);
    document.head.append(script);
  }

  function resize() {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    landscape = innerWidth > innerHeight;
    H = landscape ? 600 : Math.max(400, Math.round(height * W / width));
    sceneWidth = landscape ? Math.round(width * H / height) : W;
    canvas.width = sceneWidth;
    canvas.height = H;
    ctx.setTransform(1, 0, 0, 1, -sceneLeft(), 0);
    ctx.imageSmoothingEnabled = false;
    positionTargets();
    render();
  }

  function positionTargets() {
    const pixels = canvas.getBoundingClientRect().width / sceneWidth;
    for (const [button, x, y, size] of [
      [coinSlot, CX + 63, machineY() + 234, 43],
      [handle, CX, machineY() + 248, 52]
    ]) {
      button.style.left = `${(x - sceneLeft()) / sceneWidth * 100}%`;
      button.style.setProperty("--target-top", `${y / H * 100}%`);
      button.style.setProperty("--target-width", `${Math.max(48, Math.round(size * pixels))}px`);
    }
    capsuleOpen.style.left = `${(CX + 26 - sceneLeft()) / sceneWidth * 100}%`;
    capsuleOpen.style.top = `${(capsuleY() - 101) / H * 100}%`;
  }

  const promptOpacity = time => reduced.matches ? 1 : (time % .72 < .43 ? 1 : .08);

  function promptAt(x, y, rx, ry, time) {
    // Clear on/off cue at 1.4 flashes per second. Reduced motion stays lit.
    const pulse = promptOpacity(time);
    ctx.save();
    // Reference uses a tight bright rectangular outline with a broad yellow halo.
    // All layers retain the same fixed target bounds as brightness changes.
    ctx.globalAlpha = pulse;
    for (let spread = 15; spread >= 1; spread--) {
      ctx.strokeStyle = `rgba(255, 220, 48, ${.012 + (16 - spread) * .002})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(x - rx - spread), Math.round(y - ry - spread),
        rx * 2 + spread * 2, ry * 2 + spread * 2);
    }
    ctx.shadowColor = "#ffe747";
    ctx.shadowBlur = 24;
    ctx.strokeStyle = "#ffe600";
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.round(x - rx), Math.round(y - ry), rx * 2, ry * 2);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#fffbc9";
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x - rx) + .5, Math.round(y - ry) + .5, rx * 2 - 1, ry * 2 - 1);
    const tip = Math.round(y - ry - 8);
    const shaft = Math.round(x - 3);
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#ffff00";
    ctx.fillStyle = "#ffe600";
    ctx.fillRect(shaft, tip - 23, 7, 16);
    // Stair-stepped arrow head follows the scene's pixel grid.
    for (let row = 0; row < 9; row++) {
      ctx.fillRect(Math.round(x - 9 + row), tip - 8 + row, 19 - row * 2, 1);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffb0";
    ctx.fillRect(shaft + 1, tip - 22, 2, 13);
    ctx.restore();
  }

  function waitForMachineInput(nextPhase) {
    phase = nextPhase;
    const start = performance.now();
    hold(() => {
      machine();
      const t = (performance.now() - start) / 1000;
      if (phase === "coin-ready") {
        coin(48, machineY() + 323, 78);
        promptAt(CX + 63, machineY() + 234, 25, 21, t);
      } else {
        promptAt(CX, machineY() + 248, 29, 29, t);
      }
    });
    show(nextPhase === "coin-ready" ? "點擊發黃光的投幣孔投幣" : "點擊發黃光的把手轉動");
    const target = nextPhase === "coin-ready" ? coinSlot : handle;
    target.focus({ preventScroll: true });
    if (!reduced.matches) {
      const glow = () => {
        if (phase !== nextPhase) return;
        render();
        requestAnimationFrame(glow);
      };
      requestAnimationFrame(glow);
    }
  }

  function paint(img, ...coordinates) {
    if (img instanceof HTMLCanvasElement || (img.complete && img.naturalWidth > 0)) {
      ctx.drawImage(img, ...coordinates.map(Math.round));
    }
  }

  function rect(x, y, w, h, colour) {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function oval(x, y, rx, ry, colour) {
    for (let row = -ry; row <= ry; row++) {
      const half = Math.floor(rx * Math.sqrt(1 - (row / ry) ** 2));
      rect(x - half, y + row, half * 2 + 1, 1, colour);
    }
  }

  function beam(context, x, y, direction, from, to, width, colour) {
    context.fillStyle = colour;
    for (let r = from; r < to; r += Math.max(2, Math.floor(width / 3))) {
      context.fillRect(Math.round(x + Math.cos(direction) * r - width / 2),
        Math.round(y + Math.sin(direction) * r - width / 2), width, width);
    }
  }

  function cross(context, x, y, size, colour) {
    context.fillStyle = colour;
    context.fillRect(Math.round(x - size), Math.round(y - 1), size * 2 + 1, 3);
    context.fillRect(Math.round(x - 1), Math.round(y - size), 3, size * 2 + 1);
  }

  function rays(context, x, y, radius, time) {
    const halo = context.createRadialGradient(x, y, 2, x, y, radius);
    halo.addColorStop(0, "#fff4d5a6");
    halo.addColorStop(.46, "#ffce7254");
    halo.addColorStop(.74, "#edac3928");
    halo.addColorStop(1, "#eba94400");
    context.fillStyle = halo;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    for (let i = 0; i < 12; i++) {
      const angle = i * tau / 12 + time * .23;
      const length = radius * (i % 2 ? .83 : 1.05);
      const thickness = i % 2 ? 7 : 12;
      for (let r = 0; r < length; r += 2) {
        const t = r / length;
        const width = Math.max(2, 2 * Math.round(thickness * (1 - t) / 2));
        context.fillStyle = t < .39 ? "#fff8de" : t < .69 ? "#ffe7aa" : "#e9bd6e";
        context.fillRect(Math.round((x + Math.cos(angle) * r - width / 2) / 2) * 2,
          Math.round((y + Math.sin(angle) * r - width / 2) / 2) * 2, width, width);
      }
    }
    for (let i = 0; i < 9; i++) {
      const angle = i * tau / 9 + .17;
      const size = 1 + Math.round(4 * (.5 + .5 * Math.sin(time * 5 + i * 1.7)));
      cross(context, x + Math.cos(angle) * radius * 1.13, y + Math.sin(angle) * radius * 1.13, size, "#fff4bf");
    }
  }

  function particles(x, y, progress) {
    for (let i = 0; i < 38; i++) {
      const angle = i * tau / 38;
      const distance = 13 + progress * (44 + i % 9 * 10);
      rect(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, i % 4 + 2, i % 4 + 2,
        i % 3 ? "#e9b866" : "#fff3b6");
    }
  }

  function background(shift = 0) {
    const source = landscape ? art.wideBackground : art.background;
    fillScene("#12271e");
    if (!source.naturalWidth) return;
    const cover = Math.max(sceneWidth / source.naturalWidth, H / source.naturalHeight);
    const width = source.naturalWidth * cover;
    const height = source.naturalHeight * cover;
    paint(source, sceneLeft() + (sceneWidth - width) / 2 + shift, (H - height) / 2, width, height);
  }

  function fillScene(colour) {
    rect(sceneLeft(), 0, sceneWidth, H, colour);
  }

  function capsule(x, y, radius, shell, half = "both", angle = 0) {
    const size = radius * 2;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (angle) ctx.rotate(angle);
    if (half === "top") paint(shell, 0, 0, 137, 69, -radius, -radius, size, radius);
    else if (half === "bottom") paint(shell, 0, 68, 137, 69, -radius, 0, size, radius);
    else paint(shell, -radius, -radius, size, size);
    ctx.restore();
  }

  const balls = [
    [73,84,12,-.6],[102,67,13,2.7],[126,79,12,1.2],[152,84,13,-.75],
    [51,103,14,2.9],[77,106,15,.54],[102,97,15,-1.1],[131,101,15,.23],[163,113,15,2.77],
    [43,127,14,.85],[65,132,15,-.41],[91,126,17,2.71],[123,126,17,-.64],[151,127,16,.39],[175,134,12,-1.1],
    [57,152,14,-.81],[81,153,15,.39],[107,150,18,-.20],[136,151,16,2.77],[160,151,15,.70]
  ];

  function darkenedShells(shade) {
    return art.shells.map(source => {
      const sprite = document.createElement("canvas");
      sprite.width = source.naturalWidth;
      sprite.height = source.naturalHeight;
      const shading = sprite.getContext("2d");
      shading.drawImage(source, 0, 0);
      shading.globalCompositeOperation = "source-atop";
      shading.fillStyle = shade;
      shading.fillRect(0, 0, sprite.width, sprite.height);
      return sprite;
    });
  }

  function machineReflection(x, y) {
    const floor = y + 358;
    ctx.save();
    for (let offset = 2; offset < 99; offset += 3) {
      if (offset % 13 < 2 || offset % 7 === 0) continue;
      const sourceY = Math.max(0, 358 - Math.round(offset * 3.5));
      const spread = Math.round(offset * .36);
      ctx.globalAlpha = (.38 - offset * .0028) * (offset % 4 === 0 ? .48 : 1);
      paint(art.reflection, 0, sourceY, 216, 5, x + Math.round(5 * Math.sin(offset * .63)) - spread,
        floor + offset, 216 + 2 * spread, offset % 5 === 0 ? 1 : 2);
    }
    ctx.restore();
    oval(x + 108, floor - 3, 105, 13, "#171c24cc");
    oval(x + 106, floor - 5, 85, 6, "#14171bd2");
  }

  function machine(turn = 0, shutter = false, slotLight = 0, movingThroughOutlet = false) {
    background();
    const x = CX - 108 + Math.round(Math.sin(turn * tau * 3) * Math.sin(turn * Math.PI) * 6);
    const y = machineY();
    machineReflection(x, y);
    paint(art.machine, x, y);
    const tumble = Math.sin(turn * Math.PI);
    shellDepths ??= [darkenedShells("#14223d52"), darkenedShells("#14223d22"), art.shells];
    balls.forEach(([bx, by, radius, angle], i) => {
      const dx = Math.sin(turn * tau * 2 + i) * 8 * tumble;
      const dy = Math.abs(Math.sin(turn * tau * 2 + i * .9)) * -17 * tumble;
      const layer = shellDepths[i < 9 ? 0 : i < 15 ? 1 : 2];
      capsule(x + bx + dx, y + by + dy, radius, layer[i % layer.length], "both", angle + dx * .11);
    });
    paint(art.glass, x, y);
    if (!movingThroughOutlet) paint(art.flap, x + 82, y + 285);
    if (slotLight > 0) {
      rect(x + 154, y + 222, 34, 24, "#ffce74");
      rect(x + 169, y + 225, 5, 17, "#fff7c9");
      cross(ctx, x + 182, y + 215, 8, "#fff0ae");
    }
    oval(x + 108, y + 248, 24, 24, "#382932");
    oval(x + 108, y + 248, 23, 23, "#858d90");
    oval(x + 106, y + 246, 20, 20, "#eee0c2");
    oval(x + 108, y + 249, 18, 18, "#65747d");
    oval(x + 107, y + 247, 16, 15, "#bec6c1");
    ctx.save();
    ctx.translate(x + 108, y + 248);
    ctx.rotate(turn * tau);
    rect(-7, -20, 15, 41, "#4e515c");
    rect(-6, -19, 13, 38, "#a4b1b2");
    rect(-5, -18, 7, 35, "#f6efdb");
    rect(3, -16, 2, 32, "#c6cac0");
    rect(-4, 13, 8, 3, "#818b95");
    ctx.restore();
    if (shutter) {
      rect(x, y + 20, 216, 312, "#492233");
      for (let i = 0; i < 9; i++) {
        rect(x + 1 + i * 24, y + 22, 22, 301, i % 2 ? "#783d4b" : "#8c4953");
        rect(x + 1 + i * 24, y + 22, 2, 301, "#b7625c");
      }
      rect(x, y + 20, 216, 5, "#dcaf71");
      rect(x + 82, y + 144, 52, 42, "#4b2634");
      rect(x + 92, y + 154, 32, 24, "#a57056");
      rect(x + 102, y + 151, 11, 16, "#4b2634");
    }
  }

  const frameAt = angle => Math.round(angle / 60) % 6;
  const ease = p => 1 - (1 - p) ** 3;
  const clamp = p => Math.max(0, Math.min(1, p));
  const mix = (a, b, p) => a + (b - a) * p;

  function coin(x, y, size, angle = 0, width = size, depth = 0) {
    const frame = frameAt(angle);
    const source = art.coin[frame];
    if (depth > 0 && frame !== 0 && frame !== 3) {
      if (!coinEdges.has(frame)) {
        const edge = document.createElement("canvas");
        edge.width = source.naturalWidth;
        edge.height = source.naturalHeight;
        const metal = edge.getContext("2d");
        metal.drawImage(source, 0, 0);
        metal.globalCompositeOperation = "source-in";
        metal.fillStyle = "#bc8239";
        metal.fillRect(0, 0, edge.width, edge.height);
        coinEdges.set(frame, edge);
      }
      const direction = frame === 1 || frame === 4 ? 1 : -1;
      for (let d = Math.round(depth); d > 0; d--) {
        paint(coinEdges.get(frame), x - width / 2 + d * direction, y - size / 2, width, size);
      }
    }
    paint(source, x - width / 2, y - size / 2, width, size);
  }

  function badge(index, x, y, size, angle) {
    const frame = frameAt(angle);
    const entry = sprites[index];
    if (entry?.sprite.naturalWidth === entry?.frameWidth * 6 && entry.sprite.naturalHeight === entry.frameHeight) {
      const [top, height] = entry.frameHeight === 444 ? badgeBounds[index] : [0, entry.frameHeight];
      const shownWidth = size * entry.frameWidth / height;
      paint(entry.sprite, frame * entry.frameWidth, top, entry.frameWidth, height,
        x - shownWidth / 2, y - size / 2, shownWidth, size);
    } else {
      paint(art.placeholders, frame * 32, index * 32, 32, 32, x - size * .59, y - size * .59, size * 1.18, size * 1.18);
    }
  }

  function show(text, buttonText, next) {
    status.textContent = text;
    action.hidden = !buttonText;
    action.textContent = buttonText ?? "";
    action.onclick = next ?? null;
    handle.hidden = phase !== "handle";
    coinSlot.hidden = phase !== "coin-ready";
    capsuleOpen.hidden = phase !== "capsule";
  }

  function hold(draw) {
    render = draw;
    render();
  }

  function animate(duration, draw, done) {
    render = () => {};
    const origin = performance.now();
    const quiet = reduced.matches;
    let frame;
    function finish() {
      if (skip !== finish) return;
      if (performance.now() - origin < (quiet ? 180 : duration) - 40) stopSounds();
      cancelAnimationFrame(frame);
      skip = null;
      draw(1);
      done();
    }
    function tick(now) {
      const p = clamp((now - origin) / (quiet ? 180 : duration));
      if (p >= 1) return finish();
      if (quiet) {
        draw(1);
        ctx.globalAlpha = 1 - p;
        fillScene("#12271e");
        ctx.globalAlpha = 1;
      } else {
        draw(p);
      }
      frame = requestAnimationFrame(tick);
    }
    skip = finish;
    frame = requestAnimationFrame(tick);
  }

  function ring(p, fusing = false) {
    background();
    const cy = Math.round(H / 2);
    if (fusing && p > .87) {
      const burst = (p - .87) / .13;
      const shakePhase = clamp(burst * 260 / 200);
      const shake = Math.round(Math.sin(shakePhase * tau * 3) * (1 - shakePhase) * 5);
      background(shake);
      particles(CX + shake, cy, burst);
      ctx.globalAlpha = 1 - burst;
      for (let i = 0; i < 12; i++) {
        beam(ctx, CX + shake, cy, i * tau / 12, 0, 38 + burst * (70 + i % 3 * 16), 18, "#fff8dc");
      }
      cross(ctx, CX + shake, cy, 36, "#ffffff");
      ctx.globalAlpha = 1;
      return;
    }
    const count = fusing ? 7 : Math.min(7, Math.floor(p * 7) + 1);
    const t = fusing ? p / .87 : 0;
    for (let i = 0; i < count; i++) {
      const theta = i * tau / 7 - Math.PI / 2 + t * t * tau * 2.5;
      const r = W * .30 * (1 - t);
      const x = CX + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;
      if (fusing) {
        for (let trail = 22; trail >= 1; trail--) {
          const behind = theta - trail * .028 * (.35 + t);
          const spread = r + trail * t;
          rect(CX + Math.cos(behind) * spread, cy + Math.sin(behind) * spread,
            3 + Math.floor((22 - trail) / 4), 3 + Math.floor((22 - trail) / 5),
            trail < 8 ? "#ffe094" : trail < 16 ? "#dba154" : "#986443");
        }
      }
      const pop = fusing ? 1 - .28 * t : .45 + .55 * ease(clamp((p * 7 - i) * 2));
      const size = W * .17 * pop;
      oval(x, y + size / 2 + 7, Math.round(size * .145), Math.max(1, Math.round(size * .055)), "#071823b8");
      badge(i, x, y, size, t * 1440);
    }
  }

  function intro() {
    phase = "intro";
    let last = -1;
    show("", "略過動畫", () => skip?.());
    animate(3400, p => {
      const arrival = Math.min(1, p * 3400 / 2800);
      ring(arrival);
      const index = Math.min(6, Math.floor(arrival * 7));
      if (index !== last) {
        status.textContent = chapters[index].join("・");
        sfx("badge-pop", { rate: 2 ** ([0, 2, 4, 5, 7, 9, 11][index] / 12), volume: .7 });
        last = index;
      }
    }, fusion);
  }

  function fusion() {
    phase = "fusion";
    show("七枚徽章正在融合", "略過動畫", () => skip?.());
    sfx("merge", { volume: .7 });
    let flash = false;
    animate(2000, p => {
      if (!flash && p >= .87) {
        flash = true;
        sfx("coin-shine", { volume: .6 });
      }
      ring(p, true);
    }, () => {
      if (!flash) sfx("coin-shine", { volume: .6 });
      revealCoin();
    });
  }

  function revealCoin() {
    phase = "coin";
    show("七枚徽章化為一枚扭蛋硬幣", "略過動畫", () => skip?.());
    function draw(p, time = 0) {
      background();
      fillScene("#12222b86");
      const cy = Math.round(H / 2);
      rays(ctx, CX, cy, 142, time);
      const spin = clamp(p / .84);
      const bounce = p > .84 ? Math.sin((p - .84) / .16 * Math.PI) * .06 : 0;
      coin(CX, cy, 195 * (.18 + .82 * ease(spin) + bounce), 720 * ease(spin));
    }
    animate(1400, p => draw(p, reduced.matches ? 0 : p * 1.4), () => {
      waitForMachineInput("coin-ready");
    });
  }

  function prepareAudio() {
    try {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      audio ??= new Audio();
      audio.resume().catch(() => {});
    } catch {
      // Visual slot feedback also works without an audio device.
    }
  }

  // Gacha sound effects, played on animation events. Buffers are decoded ahead of time so the first
  // badge pop is not late; when fetch is unavailable (file://) plain <audio> elements are used instead.
  // Muted together with the site music switch (bainian-bgm-preference = "off").
  const SFX = ["badge-pop", "merge", "coin-shine", "coin-insert", "crank", "rattle",
    "capsule-drop", "capsule-open", "prize", "button"];
  const sfxUrl = name => `assets/sfx/gacha-${name}.mp3`;
  const sfxBuffers = new Map();
  const sfxFallback = new Map();
  const sfxPlaying = new Set();

  function preloadSounds() {
    const Offline = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
    for (const name of SFX) {
      const fallback = () => {
        const element = new Audio(sfxUrl(name));
        element.preload = "auto";
        sfxFallback.set(name, element);
      };
      if (!Offline || location.protocol === "file:") {
        fallback();
        continue;
      }
      fetch(sfxUrl(name))
        .then(response => response.ok ? response.arrayBuffer() : Promise.reject())
        .then(data => new Promise((resolve, reject) => new Offline(1, 1, 44100).decodeAudioData(data, resolve, reject)))
        .then(buffer => sfxBuffers.set(name, buffer))
        .catch(fallback);
    }
  }

  function sfx(name, { rate = 1, volume = .8, length } = {}) {
    if (read("bainian-bgm-preference") === "off") return;
    const buffer = sfxBuffers.get(name);
    if (buffer && audio && audio.state !== "closed") {
      if (audio.state !== "running") {
        audio.resume().then(() => sfx(name, { rate, volume, length })).catch(() => {});
        return;
      }
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      const t = audio.currentTime;
      source.buffer = buffer;
      source.playbackRate.value = rate;
      gain.gain.setValueAtTime(volume, t);
      source.connect(gain).connect(audio.destination);
      source.addEventListener("ended", () => sfxPlaying.delete(source));
      sfxPlaying.add(source);
      source.start(t);
      if (length) {
        gain.gain.setValueAtTime(volume, t + length - .08);
        gain.gain.linearRampToValueAtTime(0, t + length);
        source.stop(t + length + .01);
      }
      return;
    }
    const template = sfxFallback.get(name);
    if (!template) return;
    const element = template.cloneNode();
    element.volume = volume;
    element.preservesPitch = element.mozPreservesPitch = element.webkitPreservesPitch = false;
    element.playbackRate = rate;
    const stop = { stop: () => { element.pause(); sfxPlaying.delete(stop); } };
    element.addEventListener("ended", () => sfxPlaying.delete(stop));
    if (length) setTimeout(stop.stop, length * 1000);
    sfxPlaying.add(stop);
    element.play().catch(() => sfxPlaying.delete(stop));
  }

  function stopSounds() {
    for (const source of sfxPlaying) {
      try { source.stop(); } catch { /* already stopped */ }
    }
    sfxPlaying.clear();
  }

  function duckMusic(seconds) {
    const music = document.getElementById("game-background-music");
    if (!music || music.paused) return;
    const volume = music.volume;
    music.volume = volume * .4;
    setTimeout(() => { music.volume = volume; }, seconds * 1000);
  }

  function insert() {
    if (phase !== "coin-ready" && !(dev && params.get("step") === "insert")) return;
    phase = "insert";
    show("硬幣正在滑入投幣口", "略過動畫", () => skip?.());
    let clink = false;
    animate(2100, p => {
      const elapsed = p * 2100;
      const insertion = clamp((elapsed - 600) / 1500);
      if (!clink && insertion >= .87) {
        clink = true;
        sfx("coin-insert", { volume: .8 });
      }
      machine(0, false, insertion >= .87 && insertion < .98);
      const slotX = CX + 63;
      const slotY = machineY() + 234;
      // Start at the exact position, size and facing used by the waiting coin.
      // This endpoint also matches the first frame of the reference sequence.
      if (elapsed < 600) {
        const travel = ease(clamp(elapsed / 600));
        coin(mix(48, slotX + 48, travel),
          mix(machineY() + 323, slotY, travel) - 65 * Math.sin(travel * Math.PI),
          mix(78, 32, travel));
        return;
      }
      const approach = ease(clamp(insertion / .34));
      const turn = ease(clamp((insertion - .34) / .25));
      const slide = clamp((insertion - .59) / .27);
      if (insertion < .86) {
        ctx.save();
        if (slide > 0) {
          ctx.beginPath();
          ctx.rect(slotX - 1, 0, sceneWidth, H);
          ctx.clip();
        }
        const size = mix(32, 21, approach);
        coin(mix(slotX + 48, slotX + 2, approach) - slide * 13, slotY,
          size, 60 * turn, mix(size, 4, turn), turn > .1 ? 1 : 0);
        ctx.restore();
      }
    }, () => {
      if (!clink) sfx("coin-insert", { volume: .8 });
      waitForMachineInput("handle");
    });
  }

  function turn() {
    if (phase !== "handle") return;
    phase = "turn";
    show("扭蛋正在翻滾", "略過動畫", () => skip?.());
    sfx("crank", { volume: .85 });
    let tumble = false;
    animate(900, p => {
      if (!tumble && p >= .5) {
        tumble = true;
        sfx("rattle", { volume: .45, length: .45 });
      }
      machine(ease(p));
    }, drop);
  }

  function drop() {
    if (!dev) {
      const stored = read(storageKey);
      if (stored) return finishStored(stored);
    }
    const selected = rollPrize();
    const storageAvailable = dev || writeResult(selected.id);
    if (!storageAvailable) {
      phase = "error";
      hold(machine);
      show("無法儲存抽獎進度，請開啟瀏覽器的本機儲存功能。");
      return;
    }
    prize = selected;
    phase = "drop";
    show("扭蛋從機器滾出來了", "略過動畫", () => skip?.());
    let landed = false;
    const duration = 1690;
    const draw = p => {
      const ms = p * duration;
      if (!landed && ms >= 280) {
        landed = true;
        sfx("capsule-drop", { volume: .8 });
      }
      const roll = ease(clamp(ms / 430));
      const flight = clamp((ms - 830) / (duration - 830));
      const travel = ease(flight);
      const outlet = machineY() + 319;
      machine(0, false, 0, ms < 300);
      if (flight > 0) fillScene(`rgba(2, 5, 10, ${Math.min(.64, flight * 2)})`);
      ctx.save();
      if (ms < 300) {
        ctx.beginPath();
        ctx.rect(CX - 23, outlet - 35, 46, 36);
        ctx.clip();
      }
      const x = CX + 9 * roll * (1 - travel) + 38 * Math.sin(flight * Math.PI);
      const y = mix(outlet - 43 + roll * 24, capsuleY(), travel) - 41 * Math.sin(flight * Math.PI);
      const radius = Math.round(mix(16 + 3 * roll, 68, travel));
      if (ms >= 300 && flight === 0) oval(x, outlet - 1, 16, 3, "#221c26a9");
      capsule(x, y, radius, prizeShell(), "both", (roll - travel) * .85);
      ctx.restore();
      if (ms < 300) paint(art.flap, CX - 26, machineY() + 285 - Math.round(5 * roll));
    };
    animate(duration, draw, () => {
      if (!landed) sfx("capsule-drop", { volume: .8 });
      landed = true;
      phase = "capsule";
      const start = performance.now();
      hold(() => {
        draw(1);
        capsuleOpen.style.opacity = promptOpacity((performance.now() - start) / 1000);
      });
      show("扭蛋已經掉出來了", "點一下打開", openCapsule);
      positionTargets();
      if (!reduced.matches) {
        const blink = () => {
          if (phase !== "capsule") return;
          render();
          requestAnimationFrame(blink);
        };
        requestAnimationFrame(blink);
      }
      action.focus({ preventScroll: true });
    });
  }

  function openCapsule() {
    if (phase !== "capsule") return;
    phase = "opening";
    show("打開扭蛋", "略過動畫", () => skip?.());
    let popped = false;
    animate(1650, p => {
      if (!popped && p >= .26) {
        popped = true;
        sfx("capsule-open", { volume: .8 });
      }
      machine();
      fillScene("rgba(2, 5, 10, .64)");
      const cy = capsuleY();
      if (p < .26) {
        const shake = Math.sin(p / .26 * tau * 2);
        capsule(CX + 8 * shake, cy, 68, prizeShell(), "both", shake * .09);
        return;
      }
      const t = (p - .26) / .74;
      const rise = ease(t);
      const py = cy - 16 - rise * 101;
      rays(ctx, CX, py, 38 + 71 * rise, t * 2);
      particles(CX, cy - 12, rise);
      const x = CX + t * 230;
      const y = cy - 245 * Math.sin(t * Math.PI) + (H - cy + 100) * t ** 3;
      capsule(x, y, 68, prizeShell(), "top", t * 5);
      ctx.globalAlpha = 1 - clamp((t - .12) / .59);
      capsule(CX - t * 12, cy + t * t * 177, 68, prizeShell(), "bottom", -.18 * t);
      ctx.globalAlpha = 1;
      const size = 20 + rise * 122;
      paint(prizeImages.get(prize.image), CX - size / 2, py - size / 2, size, size);
    }, () => {
      if (!popped) sfx("capsule-open", { volume: .8 });
      showPrize();
    });
  }

  function showPrize() {
    phase = "prize";
    get("prize-image").src = prize.image;
    get("prize-name").textContent = "獲得" + prize.name;
    get("prize-description").textContent = prize.description;
    show("祭典扭蛋已開啟");
    award.showModal();
    sfx("prize", { volume: .75 });
    duckMusic(2);
    const effects = get("prize-effects");
    const fx = effects.getContext("2d");
    const origin = performance.now();
    function confetti(now) {
      if (!award.open) return;
      const t = reduced.matches ? 0 : (now - origin) / 1000;
      fx.clearRect(0, 0, effects.width, effects.height);
      rays(fx, 110, 85, 66, t);
      const paper = ["#f3bf67", "#ee8d79", "#8dbda5", "#9bc5dc", "#ffe0a0"];
      for (let i = 0; i < 31; i++) {
        const y = (i * 47 + t * (34 + i % 5 * 7)) % 170;
        const x = (i * 73 + 13 + Math.sin(t * 2 + i) * 9) % 220;
        fx.fillStyle = paper[i % paper.length];
        fx.fillRect(Math.round(x), Math.round(y), 3 + i % 4, 3 + i % 3);
      }
      if (!reduced.matches) effectFrame = requestAnimationFrame(confetti);
    }
    cancelAnimationFrame(effectFrame);
    confetti(origin);
    get("accept").focus({ preventScroll: true });
  }

  function finishStored(id) {
    phase = "done";
    hold(machine);
    const recorded = PRIZES.find(item => item.id === id);
    show(recorded ? "已獲得" + recorded.name : "本次祭典已抽獎", recorded ? "查看獎品" : null, () => {
      prize = recorded;
      showPrize();
    });
  }

  for (const dialog of [announcement, award]) dialog.addEventListener("cancel", event => event.preventDefault());
  canvas.addEventListener("click", () => phase === "capsule" ? openCapsule() : skip?.());
  handle.addEventListener("click", turn);
  capsuleOpen.addEventListener("click", openCapsule);
  coinSlot.addEventListener("click", () => {
    prepareAudio();
    insert();
  });
  action.addEventListener("click", () => sfx("button", { volume: .5 }));
  get("start").addEventListener("click", () => {
    prepareAudio();
    sfx("button", { volume: .5 });
    announcement.close();
    intro();
  });
  get("accept").addEventListener("click", () => {
    sfx("button", { volume: .5 });
    award.close();
    finishStored(prize.id);
  });
  addEventListener("resize", resize);
  resize();
  loadBadges();
  preloadSounds();

  const jumps = { fusion, coin: revealCoin, insert, capsule: drop, prize: () => { prize = rollPrize(); showPrize(); } };
  Promise.all([art.background, art.wideBackground, art.machine, art.glass, art.reflection, art.flap, art.placeholders,
    ...art.coin, ...art.shells, ...prizeImages.values(),
    ...(competitionDemo ? sprites.map(entry => entry.sprite) : [])].map(img => img.decode())).then(() => {
    const completed = chapters.filter((_, i) => read(`bainian-chapter-0${i + 1}`) === "done").length;
    const stored = read(storageKey);
    hold(() => machine(0, !dev && completed !== 7));
    if (!dev && completed !== 7) show(`已收集 ${completed}／7 枚徽章，集齊後開放扭蛋機。`);
    else if (!dev && stored) finishStored(stored);
    else if (dev && Object.hasOwn(jumps, params.get("step"))) jumps[params.get("step")]();
    else {
      show("已收集 7／7 枚徽章");
      announcement.showModal();
    }
  }).catch(() => show("扭蛋素材載入失敗，請重新開啟本頁。"));
})();
