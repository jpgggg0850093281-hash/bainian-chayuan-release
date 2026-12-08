const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { PNG } = require('pngjs');
const S = require('./story.js');
let count = 0;
function check(name, run) { run(); count++; console.log('PASS ' + name); }
const allRead = S.clues.map(clue => clue.id);
check('a new visit starts at the workshop entrance, before talking', () => {
  assert.equal(S.initial().phase, 'arrival');
  assert.equal(S.normalize({phase:'meet'}).phase, 'meet');
});
for (const [width,height] of [[853,844],[1280,900],[390,844],[320,568],[844,390]]) {
  check(`full-screen coverage and shared ground at ${width}x${height}`, () => {
    for (const place of ['courtyard','workshop']) {
      const p = S.projection(width,height,place);
      assert.ok(Number.isInteger(p.scale));
      assert.ok(p.left <= 0 && p.top <= 0);
      assert.ok(p.left+p.width >= width && p.top+p.height >= height);
      const shift = place === 'workshop' ? -36 : 0;
      for (const x of [186+shift,232+shift]) assert.ok(p.left+x*p.scale > 0 && p.left+x*p.scale < width);
    }
  });
}
check('a checkpoint cannot grant an unearned coin', () => {
  assert.equal(S.normalize({ earned: true }).earned, false);
  assert.equal(S.normalize({ phase: 'complete', read: allRead, selected: ['training'] }).phase, 'reward');
});
check('incomplete investigation cannot skip to the decision or reward', () => {
  for (const phase of ['planning', 'ending', 'reward', 'complete']) assert.equal(S.normalize({ phase, selected: ['training'], read: ['notice'] }).phase, 'explore');
});
check('corrupt, duplicate and oversized checkpoint values are repaired', () => {
  const state = S.normalize({ phase: 'ending', read: [...allRead, 'notice', 'unknown'], selected: ['youth', 'youth', 'training', 'equipment', 'cooperation', 'unknown'], index: 10000 });
  assert.deepEqual(state.read, allRead);
  assert.equal(new Set(state.selected).size, state.selected.length);
  assert.ok(S.totals(state.selected).remaining >= 0);
  assert.equal(state.index, S.ending(state.selected).length - 1);
});
check('the opening and an in-progress ending resume at their saved line', () => {
  assert.equal(S.normalize({ phase: 'intro', index: 3 }).index, 3);
  assert.equal(S.normalize({ phase: 'ending', index: 2, read: allRead, selected: ['youth', 'training'] }).index, 2);
});
check('an empty plan cannot resume into the ending', () => assert.equal(S.normalize({ phase: 'ending', read: allRead }).phase, 'planning'));
check('planning is required before changing investments', () => assert.equal(S.toggle(S.initial(), 'youth'), false));
check('legacy completed demos stay completed after later reloads', () => {
  const restored = S.normalize({ phase: 'complete', read: [], selected: [] }, true);
  assert.equal(restored.phase, 'complete'); assert.equal(restored.earned, true);
});
check('reject overspending without losing previous choices; allow cancellation', () => {
  const state = { ...S.initial(), phase: 'planning' };
  assert.ok(S.toggle(state, 'youth')); assert.ok(S.toggle(state, 'training'));
  assert.equal(S.totals(state.selected).remaining, 30);
  assert.equal(S.toggle(state, 'equipment'), false);
  assert.deepEqual(state.selected, ['youth', 'training']);
  assert.ok(S.toggle(state, 'training')); assert.ok(S.toggle(state, 'equipment'));
  assert.equal(S.totals(state.selected).remaining, 20);
});
check('exact budget is allowed and replays retain an earned collection', () => {
  const state = { ...S.initial(), phase: 'planning' };
  for (const id of ['youth', 'training', 'cooperation']) assert.ok(S.toggle(state, id));
  assert.equal(S.totals(state.selected).remaining, 0);
  assert.equal(S.normalize({ ...S.initial() }, true).earned, true);
});
for (let mask = 1; mask < 16; mask++) {
  const selected = S.plans.filter((_, index) => mask & (1 << index)).map(plan => plan.id);
  if (S.totals(selected).cost > S.budget) continue;
  check('valid combination and branch: ' + selected.join('+'), () => {
    const result = S.totals(selected), ending = S.ending(selected);
    assert.ok(result.metrics.every(value => value >= 0 && value <= 100));
    for (const plan of result.chosen) assert.ok(ending.some(([, line]) => line === plan.response));
    const restored = S.normalize({ phase: 'planning', read: allRead, selected });
    assert.deepEqual(restored.selected.sort(), [...selected].sort());
  });
}
const root = path.resolve(__dirname, '../..');
const copies = [
  ['courtyard.png', 'assets/game/scene-sluice.png', 480, 270],
  ['qinghe.png', 'assets/characters/player/base.png', 32, 48],
  ['uncle-ren.png', 'chapters/chapter-02/assets/uncle-ren/base.png', 32, 48],
  ['craft-heir.png', 'assets/badges/ch03-craft-heir/front.png', 444, 444],
];
for (const [file, source, width, height] of copies) check('approved image preserved: ' + file, () => {
  const bytes = fs.readFileSync(path.join(__dirname, 'assets', file));
  const hash = value => crypto.createHash('sha256').update(value).digest('hex');
  assert.equal(hash(bytes), hash(fs.readFileSync(path.join(root, source))));
  const png = PNG.sync.read(bytes); assert.equal(png.width, width); assert.equal(png.height, height);
  if (file === 'courtyard.png') {
    const colors = new Set();
    for (let i = 0; i < png.data.length; i += 4) { colors.add(png.data.readUIntBE(i, 3)); assert.ok([0, 255].includes(png.data[i + 3])); }
    assert.ok(colors.size <= 128);
  }
});
console.log(`${count} chapter story/rules/art preservation checks passed.`);
