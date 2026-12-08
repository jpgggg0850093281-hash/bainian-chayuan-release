(() => {
  "use strict";
  const S = window.CraftStory;
  const $ = selector => document.querySelector(selector);
  const completionKey = "bainian-chapter-03";
  const checkpointKey = "bainian-chapter-03-story-v2";
  let state = S.initial(), storageAvailable = true, viewingClue = null, weather = "morning", sceneImages;
  const panel = $("#chapter-panel"), content = $("#chapter-content"), actions = $("#chapter-actions");
  const planDialog = $("#plan-dialog"), bookDialog = $("#book-dialog"), rewardDialog = $("#reward-dialog");
  function storageWarning() { $("#save-status").textContent = "目前無法儲存進度。仍可繼續遊玩，關閉頁面後進度可能不會保留。"; }
  try {
    const earned = localStorage.getItem(completionKey) === "done";
    let raw;
    try { raw = JSON.parse(localStorage.getItem(checkpointKey)); } catch { raw = null; }
    state = S.normalize(raw, earned);
    // The new entrance starts a fresh visit; the old v1 checkpoint is retained.
  } catch { storageAvailable = false; storageWarning(); }
  function save() {
    try { localStorage.setItem(checkpointKey, JSON.stringify(state)); storageAvailable = true; $("#save-status").textContent = ""; }
    catch { storageAvailable = false; storageWarning(); }
    $("#coin-total").textContent = state.earned ? "1／1" : "0／1";
  }
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function action(label, run, primary = false) {
    const button = node("button", label); button.type = "button";
    if (primary) button.className = "primary";
    button.addEventListener("click", run); actions.append(button); return button;
  }
  function show(speaker, line, progress = "") {
    $("#chapter-speaker").textContent = speaker; $("#chapter-progress").textContent = progress;
    content.replaceChildren(); if (line) content.append(node("p", line));
    actions.replaceChildren(); panel.hidden = false; panel.scrollTop = 0;
    $("#quest-hint").hidden = true; $("#current-quest").setAttribute("aria-expanded", "true");
  }
  function setPhase(phase) { state.phase = phase; state.index = 0; viewingClue = null; save(); render(); }
  function render() {
    save();
    $("#game").dataset.place = state.phase === "arrival" ? "courtyard" : "workshop";
    resize(); drawScene(); renderTargets();
    if (state.phase === "arrival") {
      show("目前任務", "茶寮旁的製茶工坊亮著燈。去找阿仁伯，看看今天有沒有能幫上忙的事。", "第三章・留得住的手藝");
      action("前往製茶工坊", () => setPhase("meet"), true);
      return;
    }
    if (state.phase === "meet") {
      show("目前任務", "阿仁伯正在工坊前整理茶葉，看起來有些心事。點選他，聽聽他想說什麼。", "製茶工坊前");
      action("與阿仁伯交談", () => setPhase("intro"), true);
      action("返回茶鄉石路", () => setPhase("arrival"));
      return;
    }
    if (state.phase === "intro" || state.phase === "ending") {
      const lines = state.phase === "intro" ? S.intro : S.ending(state.selected);
      const [speaker, line] = lines[state.index];
      show(speaker, line, `${state.phase === "intro" ? "留得住的手藝" : "一份留人的計畫"}　${state.index + 1}／${lines.length}`);
      if (state.index > 0) action("上一句", () => { state.index--; render(); });
      if (state.phase === "intro" && state.index === 0) action("返回工坊前", () => setPhase("meet"));
      action(state.index === lines.length - 1 ? (state.phase === "intro" ? "去看看茶寮的資料" : "接下傳承的心意") : "繼續", () => {
        if (state.index < lines.length - 1) { state.index++; render(); }
        else setPhase(state.phase === "intro" ? "explore" : "reward");
      }, true); return;
    }
    if (state.phase === "explore") { showExplore(); return; }
    if (state.phase === "planning") {
      show("茶園振興計畫", "資料都讀完了。用手上的預算，替茶園安排下一步。", "選擇方案 → 觀察取捨 → 和阿仁伯討論");
      action("再看一次資料", openClueBook); action("打開計畫", openPlan, true); return;
    }
    if (state.phase === "reward") {
      show("阿仁伯", "這枚「傳藝人」紀念幣送給妳。提醒咱們：教會一雙手，也是在替茶鄉留住下一段故事。", "第三章・留得住的手藝");
      action("領取紀念幣", claimReward, true); return;
    }
    show("留得住的手藝・完成", "茶園裡多了一份新的打算。手藝的下一段故事，從願意一起做的人開始。");
    const selected = S.totals(state.selected).chosen;
    if (selected.length) content.append(node("p", "這次的計畫：" + selected.map(plan => plan.title).join("、"), "metric-inline"));
    action("查看傳藝人紀念幣", showReward); action("重讀故事", confirmReplay);
    const home = node("a", "返回茶鄉"); home.href = "../../index.html"; actions.append(home);
  }
  function showExplore() {
    viewingClue = null;
    show("茶寮裡的三份資料", "每份資料都藏著一個問題。先聽懂需要，再決定把資源用在哪裡。", `已讀 ${state.read.length}／${S.clues.length}`);
    const list = node("div", undefined, "clue-list");
    for (const clue of S.clues) {
      const button = node("button"); button.type = "button";
      button.append(node("span", clue.title), node("small", state.read.includes(clue.id) ? "已讀 ✓" : clue.place));
      button.addEventListener("click", () => openClue(clue.id)); list.append(button);
    }
    content.append(list);
    if (state.read.length === S.clues.length) action("回阿仁伯身邊，一起做計畫", () => setPhase("planning"), true);
  }
  function openClue(id, index = 0) {
    const clue = S.clues.find(entry => entry.id === id);
    if (!clue || !["explore", "planning"].includes(state.phase)) return;
    viewingClue = { id, index };
    const [speaker, line] = clue.lines[index]; show(speaker, line, `${clue.title}　${index + 1}／${clue.lines.length}`);
    action("返回資料", () => { viewingClue = null; render(); });
    action(index < clue.lines.length - 1 ? "繼續讀" : "記下這個發現", () => {
      if (index < clue.lines.length - 1) openClue(id, index + 1);
      else { if (!state.read.includes(id)) state.read.push(id); viewingClue = null; save(); render(); }
    }, true);
  }
  function renderTargets() {
    const targets = $("#scene-targets"); targets.replaceChildren();
    targets.hidden = !["arrival", "meet", "explore"].includes(state.phase);
    targets.classList.toggle("place-targets", state.phase !== "explore");
    if (state.phase === "arrival" || state.phase === "meet") {
      const button = node("button", state.phase === "arrival" ? "製茶工坊" : "阿仁伯");
      button.type = "button"; button.className = "place-target";
      button.dataset.point = state.phase === "arrival" ? "workshop" : "uncle";
      button.addEventListener("click", () => setPhase(state.phase === "arrival" ? "meet" : "intro"));
      targets.append(button); positionTargets();
    } else if (!targets.hidden) for (const clue of S.clues) {
      const button = node("button", clue.title); button.type = "button"; button.dataset.read = String(state.read.includes(clue.id));
      button.addEventListener("click", () => openClue(clue.id)); targets.append(button);
    }
  }
  function openPlan() {
    if (state.phase !== "planning") return;
    updatePlan(); $("#plan-message").textContent = "";
    if (!planDialog.open) planDialog.showModal(); $("#plan-title").focus();
  }
  function updatePlan() {
    const totals = S.totals(state.selected), activeId = document.activeElement?.dataset.plan;
    const options = $("#plan-options"); options.replaceChildren();
    for (const plan of S.plans) {
      const selected = state.selected.includes(plan.id), button = node("button", undefined, "plan-option");
      button.type = "button"; button.dataset.plan = plan.id; button.setAttribute("aria-pressed", String(selected));
      button.append(node("strong", plan.title), node("span", `花費 ${plan.cost}`, "cost"), node("span", plan.summary, "description"), node("span", selected ? "✓ 已選擇・點擊取消" : totals.remaining < plan.cost ? "預算不足・可先取消其他方案" : "＋ 加入計畫", "check"));
      button.addEventListener("click", () => {
        if (!S.toggle(state, plan.id)) $("#plan-message").textContent = "預算不夠了。先取消一項方案，或保留目前的組合。";
        else { $("#plan-message").textContent = ""; save(); }
        updatePlan();
      }); options.append(button);
    }
    $("#remaining").textContent = totals.remaining;
    $("#selected-summary").textContent = totals.chosen.length ? `已選 ${totals.chosen.length} 項・花費 ${totals.cost}` : "尚未選擇方案";
    $("#confirm-plan").disabled = !totals.chosen.length;
    const metrics = $("#metrics"); metrics.replaceChildren();
    ["人力效率", "技藝傳承", "地方共好"].forEach((title, i) => {
      const row = node("div", undefined, "metric"), label = node("label", title); label.htmlFor = `metric-${i}`;
      label.append(node("span", `${[40, 30, 40][i]} → ${totals.metrics[i]}`));
      const meter = document.createElement("meter"); meter.id = `metric-${i}`; meter.min = 0; meter.max = 100; meter.value = totals.metrics[i]; meter.textContent = String(totals.metrics[i]);
      row.append(label, meter); metrics.append(row);
    });
    if (activeId) options.querySelector(`[data-plan="${activeId}"]`)?.focus({ preventScroll: true });
  }
  $("#confirm-plan").addEventListener("click", () => {
    if (state.phase !== "planning" || !state.selected.length || S.totals(state.selected).cost > S.budget) return;
    planDialog.close(); setPhase("ending");
  });
  $("#close-plan").addEventListener("click", () => planDialog.close());
  function openBook(title) { $("#book-title").textContent = title; $("#book-content").replaceChildren(); if (!bookDialog.open) bookDialog.showModal(); }
  function openClueBook() {
    openBook("茶寮資料紀錄"); const body = $("#book-content");
    for (const clue of S.clues) {
      body.append(node("h3", clue.title));
      if (!state.read.includes(clue.id)) body.append(node("p", "尚未閱讀。"));
      else for (const [speaker, line] of clue.lines) body.append(node("p", `${speaker}：${line}`));
    }
  }
  $("#story-book").addEventListener("click", () => {
    openBook("留得住的手藝・故事紀錄"); const body = $("#book-content");
    const reached = ["arrival", "meet"].includes(state.phase) ? 0 : state.phase === "intro" ? state.index + 1 : S.intro.length;
    if (!reached) body.append(node("p", "先前往製茶工坊，和阿仁伯交談，展開這一章的故事。"));
    S.intro.slice(0, reached).forEach(([speaker, line]) => body.append(node("p", `${speaker}：${line}`)));
    for (const clue of S.clues.filter(clue => state.read.includes(clue.id))) { body.append(node("h3", clue.title)); clue.lines.forEach(([speaker, line]) => body.append(node("p", `${speaker}：${line}`))); }
    if (["ending", "reward", "complete"].includes(state.phase) && state.selected.length) {
      body.append(node("h3", "一份留人的計畫"));
      const lines = S.ending(state.selected), reachedEnding = state.phase === "ending" ? state.index + 1 : lines.length;
      lines.slice(0, reachedEnding).forEach(([speaker, line]) => body.append(node("p", `${speaker}：${line}`)));
    }
  });
  $("#close-book").addEventListener("click", () => bookDialog.close());
  function showReward() { if (state.earned && !rewardDialog.open) rewardDialog.showModal(); }
  function claimReward() {
    if (state.phase !== "reward") return;
    state.earned = true; let completedSaved = false;
    try { localStorage.setItem(completionKey, "done"); completedSaved = true; } catch { storageAvailable = false; }
    state.phase = "complete"; state.index = 0; save();
    $("#reward-save-status").textContent = completedSaved && storageAvailable ? "已收進紀念幣收藏。" : "已在本次遊玩領取；瀏覽器無法保存收藏，請保持頁面開啟。";
    render(); showReward();
  }
  $("#accept-reward").addEventListener("click", () => rewardDialog.close());
  $("#coin-book").addEventListener("click", () => {
    if (state.earned) showReward();
    else { openBook("傳藝人紀念幣"); $("#book-content").append(node("p", "讀完茶寮資料，和阿仁伯一起完成振興計畫，再親手領取這枚紀念幣。")); }
  });
  function confirmReplay() {
    openBook("重讀第三章"); const body = $("#book-content");
    body.append(node("p", "重新閱讀故事並嘗試另一份計畫。已獲得的紀念幣會保留。"));
    const button = node("button", "開始重讀"); button.type = "button";
    button.addEventListener("click", () => { const earned = state.earned; state = S.initial(); state.earned = earned; bookDialog.close(); save(); render(); }); body.append(button);
  }
  $("#close-panel").addEventListener("click", () => {
    panel.hidden = true; $("#current-quest").setAttribute("aria-expanded", "false");
    const hint = $("#quest-hint"); hint.textContent = "點「目前任務」繼續故事，進度會保留。"; hint.hidden = false;
  });
  $("#current-quest").addEventListener("click", () => { if (viewingClue) openClue(viewingClue.id, viewingClue.index); else render(); });
  document.querySelectorAll("[data-weather]").forEach(button => button.addEventListener("click", () => {
    weather = button.dataset.weather; document.querySelectorAll("[data-weather]").forEach(item => item.setAttribute("aria-pressed", String(item === button))); drawScene();
  }));
  // Approved 480×270 grid, 32×48 sprites, fixed feet anchors on y=208.
  function drawScene() {
    if (!sceneImages) return;
    const canvas = $("#scene"), ctx = canvas.getContext("2d"), [background, player, uncle] = sceneImages;
    ctx.imageSmoothingEnabled = false;
    const shift = state.phase === "arrival" ? 0 : -36;
    // One shared foot baseline; moving between locations is a static scene cut.
    ctx.clearRect(0, 0, 480, 270); ctx.drawImage(background, 0, 0);
    ctx.fillStyle = "#101e1880";
    for (const x of [186 + shift, 232 + shift]) { ctx.beginPath(); ctx.ellipse(x, 208, 10, 2, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.drawImage(player, 186 + shift - 16, 208 - 47, 32, 48); ctx.drawImage(uncle, 232 + shift - 16, 208 - 47, 32, 48);
    if (weather !== "morning") { ctx.fillStyle = weather === "dusk" ? "#3d285746" : "#19394340"; ctx.fillRect(0, 0, 480, 270); }
  }
  function resize() {
    const game = $("#game"), canvas = $("#scene");
    const p = S.projection(game.clientWidth, game.clientHeight, state.phase === "arrival" ? "courtyard" : "workshop");
    Object.assign(canvas.style, { width: `${p.width}px`, height: `${p.height}px`, left: `${p.left}px`, top: `${p.top}px` });
    positionTargets();
  }
  function positionTargets() {
    const game = $("#game");
    const p = S.projection(game.clientWidth, game.clientHeight, state.phase === "arrival" ? "courtyard" : "workshop");
    document.querySelectorAll(".place-target").forEach(button => {
      const point = button.dataset.point === "workshop" ? [165, 145] : [196, 145];
      const edge = Math.min(90, game.clientWidth / 3);
      button.style.left = `${Math.max(edge, Math.min(game.clientWidth - edge, p.left + point[0] * p.scale))}px`;
      button.style.top = `${Math.max(180, Math.min(game.clientHeight - 170, p.top + point[1] * p.scale))}px`;
    });
  }
  async function startScene() {
    try {
      sceneImages = await Promise.all(["courtyard", "qinghe", "uncle-ren"].map(async name => { const image = new Image(); image.src = `assets/${name}.png`; await image.decode(); return image; }));
      resize(); drawScene(); $("#loading").hidden = true; render();
    } catch { $("#loading").textContent = "場景未能載入。可以繼續閱讀故事，或重新整理再試。"; render(); }
  }
  function fitToolbar() {
    $("#game").style.setProperty("--toolbar-height", `${Math.ceil($(".scene-controls").getBoundingClientRect().height)}px`);
  }
  new ResizeObserver(fitToolbar).observe($(".scene-controls"));
  addEventListener("resize", resize); fitToolbar(); void startScene();
})();
