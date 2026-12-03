/* Chapter-local quiz content and progress. No score or automatic advance. */
(() => {
  const questions = [
    {
      question: '滴灌把水慢慢送到哪裡，能減少蒸發與流失？',
      correct: '茶樹根部附近的土壤',
      wrong: ['只噴在最上面的茶葉上', '讓水一直流到茶園外面'],
      explanation: '滴灌讓水緩慢送到根部附近，減少地表蒸發與水分流失。',
      hint: '想想看，茶樹主要靠哪個部位從土壤吸水？',
      reveal: '答案是：茶樹根部附近的土壤。讓水慢慢送到需要的地方，能減少蒸發與流失。',
    },
    {
      question: '茶樹還在乾旱缺水時，有機肥料應該怎麼施？',
      correct: '先暫緩施用，優先照顧水分',
      wrong: ['馬上多施一點肥，代替澆水', '土越乾，就施越多肥'],
      explanation: '有機肥料也要看時機。乾旱時先補水，等土壤水分恢復後再適量施用。',
      hint: '有機肥料不能代替水，缺水時先照顧水分。',
      reveal: '答案是：先暫緩施用，優先照顧水分。有機肥料也應等土壤水分恢復後再適量施用。',
    },
    {
      question: '在茶樹行間鋪稻草，主要有什麼幫助？',
      correct: '減少土壤水分蒸發，也減少雜草',
      wrong: ['讓土壤更快曬乾', '鋪好後永遠不用再觀察水分'],
      explanation: '稻草能遮住部分陽光，減少土壤水分蒸發，也抑制雜草生長。',
      hint: '稻草就像幫土壤遮陽，水分會比較容易留下來。',
      reveal: '答案是：減少土壤水分蒸發，也減少雜草。鋪草後仍要持續觀察土壤水分。',
    },
    {
      question: '鋪稻草時，靠近樹幹的地方應該怎麼鋪？',
      correct: '留些空隙，避免緊貼根頸和樹幹',
      wrong: ['把樹幹包緊，堆得越高越好', '把稻草塞進枝條之間'],
      explanation: '根頸是樹幹接近土面的地方。稻草別緊貼，避免過度潮濕與病害。',
      hint: '保水也要留意通風，別讓樹幹附近一直悶濕。',
      reveal: '答案是：留些空隙，避免緊貼根頸和樹幹。保水不等於把枝幹包住。',
    },
    {
      question: '什麼時候再評估修剪枯枝與施加有機肥料？',
      correct: '水分恢復、樹況穩定後，再適量處理',
      wrong: ['茶樹越缺水，就剪越多、施越多', '剛澆完一次水，就立刻大量修剪施肥'],
      explanation: '先確認水分與樹況，再評估修剪；有機肥料用量也要依生長與土壤狀況調整。',
      hint: '澆過一次水，不代表茶樹馬上完全恢復；要先觀察。',
      reveal: '答案是：水分恢復、樹況穩定後，再適量處理。避免不必要的修剪，有機肥也不是越多越好。',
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
