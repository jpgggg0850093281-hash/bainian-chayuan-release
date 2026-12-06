/* Chapter-local narrative and rules; also loadable in Node for verification. */
((root, factory) => {
  const story = factory();
  if (typeof module === "object" && module.exports) module.exports = story;
  else root.CraftStory = story;
})(globalThis, () => {
  "use strict";
  const budget = 100;
  const plans = [
    { id: "youth", title: "青年招募", cost: 30, summary: "邀請青年返鄉，安排有報酬的學習與工作。", effect: [20, 5, 10], response: "有人願意回來，是個開始。接下來，還要讓他看見能在這裡生活的可能，不能只靠一份熱情。", action: "把工作內容、待遇與學習安排寫進招募公告" },
    { id: "training", title: "人才培訓", cost: 40, summary: "安排師徒共作，把看茶、聞香的判斷傳下去。", effect: [5, 30, 5], response: "你把時間留給了學習。老師傅願意教，也得有人替他分擔工作，才有餘裕慢慢帶。", action: "排出師徒共作時段，整理每次製茶的觀察紀錄" },
    { id: "equipment", title: "設備導入", cost: 50, summary: "改善搬運與製茶設備，減輕重複勞動。", effect: [30, 0, 0], response: "機器能替我們省些力氣，這很好。不過，什麼時候該停、茶葉狀態對不對，仍要有人學著判斷。", action: "先盤點最吃力的工序，再安排設備操作教學" },
    { id: "cooperation", title: "地方合作", cost: 30, summary: "串聯鄰近茶農與茶行，共享人力及學習機會。", effect: [10, 10, 25], response: "一家茶園做不到的事，可以一起做。但誰出人、誰帶學徒，都得先說好，合作才走得久。", action: "邀鄰近茶農與茶行，討論共享人力和帶學徒的安排" },
  ];
  const intro = [
    ["青禾", "水路恢復了，茶樹也有精神了。阿仁伯，今天怎麼只有您一個人在整理茶？"],
    ["阿仁伯", "以前這個時候，工坊裡總有好幾雙手。現在大家年紀大了，年輕人也多半到外地工作。"],
    ["青禾", "那我們多找幾個人，或添一台機器，是不是就能幫上忙？"],
    ["阿仁伯", "能幫忙。但我擔心的，還有那些來不及教出去的手藝。茶葉會變，天氣會變，光記下步驟，還不夠。"],
    ["阿仁伯", "妳先看看茶寮留下的三份資料。聽聽想回來的人怎麼想，也看看工坊真正缺什麼，再來一起做打算。"],
  ];
  const clues = [
    { id: "notice", title: "招工紙條", place: "茶寮門邊", lines: [
      ["紙條上的留言", "我想回家學做茶，但完全沒有經驗。這裡有人能帶我嗎？學習期間，也能有穩定的工作嗎？"],
      ["青禾", "原來不是沒有人想回來。除了招募，我們還得想清楚，要怎麼教、怎麼讓人留下。"],
    ] },
    { id: "workshop", title: "工坊紀錄", place: "工坊桌邊", lines: [
      ["阿仁伯的工作簿", "搬運、整理器具、顧茶葉狀態……人手少的時候，光把今天的工作做完，就快沒有時間帶新人了。"],
      ["阿仁伯", "添設備能省力，鄰居願意來幫忙也很好。省下來的時間，要記得留一點給學徒。"],
    ] },
    { id: "notebook", title: "舊茶冊", place: "茶寮書架", lines: [
      ["青禾", "這裡也整理了新井耕吉郎與魚池紅茶的故事。原來茶鄉的手藝，也是在不同地方、不同世代的交流裡延續的。"],
      ["阿仁伯", "手藝不是藏起來就留得住。有人願意教、有人有機會學，學了再和別人交流，下一代才能接著做下去。"],
    ] },
  ];
  function totals(selected) {
    const chosen = plans.filter(plan => selected.includes(plan.id));
    const cost = chosen.reduce((sum, plan) => sum + plan.cost, 0);
    const metrics = [40, 30, 40].map((base, i) => Math.min(100, base + chosen.reduce((sum, plan) => sum + plan.effect[i], 0)));
    return { cost, remaining: budget - cost, metrics, chosen };
  }
  function initial() { return { phase: "intro", index: 0, read: [], selected: [], earned: false }; }
  function ending(selected) {
    const chosen = totals(selected).chosen;
    return [
      ["青禾", "我想先做這些事：" + chosen.map(plan => plan.title).join("、") + "。"],
      ...chosen.map(plan => ["阿仁伯", plan.response]),
      ["青禾", "那第一步，我會" + (chosen[0]?.action ?? "把想法整理給大家看") + "。我們再一起看看，有沒有真的幫到大家。"],
      ["阿仁伯", "這份計畫沒有一下解決所有問題，也不必今天就把錢花完。願意聽、願意一起試，再把做過的事回頭看看，茶園才走得下去。"],
      ["阿仁伯", "留得住的手藝，不只在我的手裡，也在願意接下去的人手裡。青禾，謝謝妳替下一個人留了位置。"],
    ];
  }
  function normalize(raw, earned = false) {
    const state = initial();
    if (!raw || typeof raw !== "object") { state.earned = earned; return state; }
    state.earned = earned;
    state.read = clues.map(clue => clue.id).filter(id => Array.isArray(raw.read) && raw.read.includes(id));
    for (const plan of plans) if (Array.isArray(raw.selected) && raw.selected.includes(plan.id) && totals([...state.selected, plan.id]).cost <= budget) state.selected.push(plan.id);
    state.phase = ["intro", "explore", "planning", "ending", "reward", "complete"].includes(raw.phase) ? raw.phase : "intro";
    // Older chapter demos saved a completion flag without investigation data.
    if (earned && state.phase === "complete") return state;
    if (["planning", "ending", "reward", "complete"].includes(state.phase) && state.read.length !== clues.length) state.phase = "explore";
    if (["ending", "reward", "complete"].includes(state.phase) && !state.selected.length) state.phase = "planning";
    if (state.phase === "complete" && !earned) state.phase = "reward";
    const length = state.phase === "intro" ? intro.length : state.phase === "ending" ? ending(state.selected).length : 1;
    state.index = Number.isInteger(raw.index) ? Math.max(0, Math.min(raw.index, length - 1)) : 0;
    return state;
  }
  function toggle(state, id) {
    if (state.phase !== "planning" || !plans.some(plan => plan.id === id)) return false;
    const next = state.selected.includes(id) ? state.selected.filter(value => value !== id) : [...state.selected, id];
    if (totals(next).cost > budget) return false;
    state.selected = next; return true;
  }
  return { budget, plans, intro, clues, totals, initial, normalize, toggle, ending };
});
