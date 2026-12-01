const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const sandbox = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../irrigation-quiz.js'), 'utf8'), sandbox);
const Quiz = sandbox.window.ChapterTwoIrrigationQuiz;
const results = [];
function finish(mode) {
  const q = new Quiz();
  assert.equal(q.advance(), false);
  for (let n = 1; n <= 5; n++) {
    assert.equal(q.state.number, n);
    assert.equal(q.state.total, 5);
    const order = q.state.choices.map(c => c.id).join();
    if (mode !== 'perfect') {
      const wrong = q.state.choices.filter(c => !c.correct);
      q.answer(wrong[0].id);
      assert.equal(q.state.status, 'retry');
      assert.equal(q.state.choices.find(c => c.id === wrong[0].id).discarded, true);
      assert.equal(q.answer(wrong[0].id), false, 'same disabled choice cannot count twice');
      assert.equal(q.state.status, 'retry');
      assert.equal(q.state.choices.map(c => c.id).join(), order, 'retry does not reshuffle');
      assert.equal(q.advance(), false, 'one wrong answer still allows retry');
      if (mode === 'reveal') {
        q.answer(wrong[1].id);
        assert.equal(q.state.status, 'revealed');
        assert(q.state.feedback.startsWith('答案是：'));
      }
    }
    if (mode !== 'reveal') {
      q.answer('correct');
      assert.equal(q.state.status, 'correct');
      assert(q.state.feedback.startsWith('答對了！'));
    }
    assert.equal(q.state.choices.filter(c => c.markedCorrect).length, 1);
    assert.equal(q.state.choices.every(c => c.disabled), true);
    assert.equal(q.answer('correct'), false, 'resolved answers cannot change');
    if (n === 5) assert.equal(q.state.feedback.includes('你比我年輕時還厲害！'), mode === 'perfect');
    assert.equal(q.advance(), true);
  }
  assert.equal(q.finished, true);
  assert.equal(q.advance(), false);
  results.push(mode + ': all five questions finish without score or blocking');
}
finish('perfect');
finish('retry');
finish('reveal');
const permutations = new Set(), positions = new Set();
let seed = 1729;
const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < 120; i++) {
  const q = new Quiz(random);
  for (let n = 0; n < 5; n++) {
    permutations.add(q.state.choices.map(c => c.id).join());
    positions.add(q.state.choices.findIndex(c => c.correct));
    assert.equal(new Set(q.state.choices.map(c => c.text)).size, 3);
    q.answer('correct'); q.advance();
  }
}
assert.equal(permutations.size, 6);
assert.equal(positions.size, 3);
results.push('all six option orders and all three correct-answer positions observed');
const report = {passed: true, results, shuffledQuestionSamples: 600};
fs.writeFileSync(path.join(__dirname, 'quiz-test.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
