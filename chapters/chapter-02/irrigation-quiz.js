/* Chapter-local quiz content and progress. No score or automatic advance. */
(() => {
  const questions = [
    {
      question: '最近幾年雨越來越「任性」，對茶園有什麼影響？',
      correct: '乾的時候很久不下雨，一下又是大雨，茶樹很難穩定喝到水',
      wrong: ['雨變少了，茶樹就不用喝水了', '茶樹會自己長腳去找水'],
      explanation: '天氣越來越難捉摸，所以每一滴水都要好好用，水路不能漏。',
      hint: '哈哈，茶樹可沒那麼厲害。想想看，最近是不是常常好久不下雨，一下又下得很大？',
      reveal: '答案是：乾的時候很久不下雨，一下又是大雨。天氣越來越難捉摸，所以每一滴水都要好好用，水路不能漏。',
    },
    {
      question: '水閥一直漏水，對茶園會怎樣？',
      correct: '水送不到茶園，茶樹缺水、嫩芽長不好',
      wrong: ['漏出來的水剛好幫路邊的花澆水，沒差', '茶葉會變成鹹的'],
      explanation: '漏掉的水，就是茶樹少喝的水。',
      hint: '再想想，水管裡的水本來是要送去哪裡的？',
      reveal: '答案是：水送不到茶園，茶樹缺水、嫩芽長不好。漏掉的水，就是茶樹少喝的水。',
    },
    {
      question: '修水管之前，第一件事要做什麼？',
      correct: '先把閘門關掉',
      wrong: ['直接拆螺絲，順便洗個澡', '先拍照打卡'],
      explanation: '不先關閘，螺絲一鬆，水就往你臉上噴。',
      hint: '回想一下，你剛剛修水管之前，先轉了哪個東西？',
      reveal: '答案是：先把閘門關掉。不先關閘，螺絲一鬆，水就往你臉上噴。',
    },
    {
      question: '換墊片時，哪一種大小才對？',
      correct: '外圈剛好到螺絲內側、中間的孔跟管子一樣大',
      wrong: ['越大越好，多包一點比較安心', '越小越好，省材料'],
      explanation: '太小蓋不滿會漏，太大擋到螺絲孔合不起來，剛剛好才是真功夫。',
      hint: '不對喔～墊片太大、太小都不行。想想看，剛剛換上去的那片有多大？',
      reveal: '答案是：外圈剛好到螺絲內側、中間的孔跟管子一樣大。太小蓋不滿會漏，太大擋到螺絲孔合不起來，剛剛好才是真功夫。',
    },
    {
      question: '四顆螺絲要怎麼鎖，才不會漏？',
      correct: '對角輪流鎖：1→3→2→4',
      wrong: ['一顆鎖到底，再換下一顆', '用力鎖，鎖到扳手斷掉為止'],
      explanation: '對角輪流鎖，壓力才平均，墊片才會壓得服服貼貼。',
      hint: '這樣鎖會歪一邊喔。想想看，剛剛鎖螺絲的順序是 1、3、2、4，有發現什麼規律嗎？',
      reveal: '答案是：對角輪流鎖，1→3→2→4。壓力才平均，墊片才會壓得服服貼貼。',
    },
  ];

  class IrrigationQuiz {
    constructor(random = Math.random) {
      this.random = random;
      this.index = 0;
      this.allFirstTry = true;
      this.finished = false;
      this.beginQuestion();
    }
    beginQuestion() {
      const q = questions[this.index];
      this.choices = [{id: 'correct', text: q.correct, correct: true},
        ...q.wrong.map((text, i) => ({id: `wrong-${i}`, text, correct: false}))];
      for (let i = this.choices.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [this.choices[i], this.choices[j]] = [this.choices[j], this.choices[i]];
      }
      this.wrongIds = new Set();
      this.status = 'asking';
    }
    get resolved() { return this.status === 'correct' || this.status === 'revealed'; }
    get state() {
      const q = questions[this.index];
      let feedback = this.status === 'correct' ? `答對了！\n${q.explanation}` :
        this.status === 'retry' ? q.hint : this.status === 'revealed' ? q.reveal : '';
      if (this.index === questions.length - 1 && this.resolved && this.allFirstTry) {
        feedback += '\n\n你比我年輕時還厲害！';
      }
      return {number: this.index + 1, total: questions.length, question: q.question,
        choices: this.choices.map(c => ({...c, disabled: this.resolved || this.wrongIds.has(c.id),
          discarded: this.wrongIds.has(c.id), markedCorrect: this.resolved && c.correct})),
        status: this.status, feedback, resolved: this.resolved,
        last: this.index === questions.length - 1, allFirstTry: this.allFirstTry, finished: this.finished};
    }
    answer(id) {
      const choice = this.choices.find(c => c.id === id);
      if (!choice || this.finished || this.resolved || this.wrongIds.has(id)) return false;
      if (choice.correct) this.status = 'correct';
      else {
        this.allFirstTry = false;
        this.wrongIds.add(id);
        this.status = this.wrongIds.size === 1 ? 'retry' : 'revealed';
      }
      return true;
    }
    advance() {
      if (!this.resolved || this.finished) return false;
      if (this.index === questions.length - 1) this.finished = true;
      else { this.index++; this.beginQuestion(); }
      return true;
    }
  }
  window.ChapterTwoIrrigationQuiz = IrrigationQuiz;
})();
