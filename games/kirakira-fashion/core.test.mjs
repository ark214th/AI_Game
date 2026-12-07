import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, ITEM, THEMES, THEME_KEYS, STAGES, START_ITEMS, TAGS, COLORS, SLOT_INFO, RIVALS } from './data.mjs';
import * as C from './core.mjs';

const KANJI = /[一-鿿]/;
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('がめんに でる ことばに かんじが ない', () => {
  const words = [
    ...ITEMS.map(it => it.name), ...Object.values(THEMES).flatMap(t => [t.name, t.hint]),
    ...STAGES.map(s => s.name), ...Object.values(TAGS).map(t => t.word), ...Object.values(COLORS).map(c => c.name),
    ...Object.values(SLOT_INFO).map(s => s.name), ...RIVALS.map(r => r.name),
  ];
  for (const w of words) assert.ok(!KANJI.test(w), w);
});

test('ワンピースを きると うえと したが ぬげ、うえを きると もどる', () => {
  let o = C.newOutfit();
  o = C.wear(o, 'princess', 'pink');
  assert.equal(o.dress.id, 'princess'); assert.equal(o.top, null); assert.equal(o.bottom, null);
  o = C.wear(o, 'sweater');
  assert.equal(o.dress, null); assert.ok(o.top && o.bottom);
  o = C.recolor(o, 'top', 'red'); assert.equal(o.top.c, 'red');
  o = C.recolor(o, 'top', 'ないいろ'); assert.equal(o.top.c, 'red');
  o = C.wear(o, 'nekomimi'); o = C.takeOff(o, 'head'); assert.equal(o.head, null);
});

test('はでな ふくは あう おだいで たかく、あわない おだいで ひくい', () => {
  // たかい ふくでも、むじょうけんに つよい わけでは ない
  const cases = [['princess', 'hime', 'natsu'], ['swimsuit', 'natsu', 'fuyu'], ['kigurumi', 'okashi', 'cool'], ['santa', 'xmas', 'natsu'], ['witch', 'yume', 'genki']];
  for (const [id, good, bad] of cases) {
    assert.ok(C.fitOf(id, good) >= 8, `${id} は ${good} で たかい (${C.fitOf(id, good)})`);
    assert.ok(C.fitOf(id, bad) < 0, `${id} は ${bad} で ひくい (${C.fitOf(id, bad)})`);
  }
});

test('どの たかい ふくも、どこかの おだいでは マイナス', () => {
  for (const it of ITEMS.filter(i => i.price >= 400)) {
    const vals = THEME_KEYS.map(k => C.fitOf(it.id, k));
    assert.ok(Math.min(...vals) < 0, it.id);
    assert.ok(Math.max(...vals) >= 6, it.id);
  }
});

test('ねこ せんせいの ふだは 1〜10、コメントに かんじが ない', () => {
  for (const k of THEME_KEYS) {
    const t = C.themeScore(C.newOutfit(), k);
    assert.ok(t.card >= 1 && t.card <= 10);
    assert.ok(!KANJI.test(C.catComment(t, k)));
  }
  let o = C.newOutfit();
  for (const id of ['santa', 'boots', 'santahat', 'present']) o = C.wear(o, id);
  const t = C.themeScore(o, 'xmas');
  assert.ok(t.card >= 9, String(t.card));
  assert.ok(C.themeScore(o, 'natsu').card <= 2);
});

test('うさぎ せんせい：おだいの いろで そろえると たかい', () => {
  let o = C.newOutfit();
  const th = THEMES.hime, c = th.colors[0];
  o = C.wear(o, 'blouse', c); o = C.wear(o, 'pleats', c); o = C.wear(o, 'pumps', c);
  let bad = C.newOutfit();
  bad = C.wear(bad, 'tee', 'black'); bad = C.wear(bad, 'skirt', 'green'); bad = C.wear(bad, 'flats', 'orange');
  assert.ok(C.colorScore(o, 'hime').card > C.colorScore(bad, 'hime').card);
  assert.ok(!KANJI.test(C.rabbitComment(C.colorScore(o, 'hime'))));
});

test('おだいは まいかい ランダムで、つづけて おなじに ならない', () => {
  for (let i = 0; i < 50; i++) assert.notEqual(C.pickTheme('yume'), 'yume');
  const seen = new Set(Array.from({ length: 300 }, () => C.pickTheme(null)));
  assert.equal(seen.size, THEME_KEYS.length);
});

test('ステージが あがるほど ライバルが つよい', () => {
  const mid = i => C.rivalTotals(i, () => 0.5);
  for (let i = 1; i < STAGES.length; i++) assert.ok(mid(i)[0] > mid(i - 1)[0]);
  assert.equal(C.rankOf(20, [20, 18, 10]), 1, 'おなじ てんなら あなたが うえ');
  assert.equal(C.rankOf(5, [20, 18, 10]), 4);
  const cards = C.splitScore(17, seq(0.1, 0.5, 0.9));
  assert.equal(cards.reduce((a, b) => a + b), 17);
});

test('さいしょの ふくだけでも、さいしょの ステージは 1いを ねらえる', () => {
  // どの おだいでも、もちものだけで ねこ＋うさぎ＋くま(10) が 1いの ライバル より うえに なれる
  const top = STAGES[0].rival[0] + 2;
  for (const k of THEME_KEYS) {
    let bestT = 0;
    for (const id of START_ITEMS) bestT = Math.max(bestT, C.fitOf(id, k));
    // ベストな くみあわせを ざっくり：スロットごとに いちばん よい もの
    let o = C.newOutfit();
    for (const slot of ['hair', 'top', 'bottom', 'dress', 'shoes', 'head', 'hand']) {
      const l = START_ITEMS.filter(id => ITEM[id].slot === slot).sort((a, b) => C.fitOf(b, k) - C.fitOf(a, k));
      if (l.length && (slot === 'hair' || C.fitOf(l[0], k) > 0 || slot === 'shoes')) o = C.wear(o, l[0], THEMES[k].colors[0]);
    }
    const sc = C.scoreShow(o, k, ['perfect', 'perfect', 'perfect']);
    assert.ok(sc.total >= top - 2, `${k}: ${sc.total} / ${top}`);
  }
});

test('コインと おみせ', () => {
  const s = C.newSave();
  assert.ok(C.coinsFor(1, 20, 0) > C.coinsFor(4, 20, 0));
  assert.ok(C.coinsFor(1, 25, 0) > C.coinsFor(1, 10, 0), 'コーデが よいと コインも ふえる');
  assert.ok(C.coinsFor(1, 20, 5) > C.coinsFor(1, 20, 0), 'うえの ステージは コインが おおい');
  assert.equal(C.buy(s, 'sweater'), false, 'コインが ないと かえない');
  s.coins = 1000;
  assert.equal(C.buy(s, 'sweater'), true);
  assert.ok(s.owned.includes('sweater')); assert.equal(s.coins, 1000 - ITEM.sweater.price);
  assert.equal(C.buy(s, 'sweater'), false, 'おなじ ものは 2かい かえない');
  assert.equal(C.buy(s, 'queen'), false, 'かんむりは うって いない');
});

test('1いで つぎの ステージ、さいごの 1いで かんむり', () => {
  const s = C.newSave();
  let r = C.applyResult(s, 0, 2, 15);
  assert.equal(r.newStage, false); assert.equal(s.stage, 0); assert.ok(r.coins > 0); assert.equal(s.best.s1, 2);
  r = C.applyResult(s, 0, 1, 20);
  assert.equal(r.newStage, true); assert.equal(s.stage, 1); assert.equal(s.best.s1, 1);
  r = C.applyResult(s, 0, 1, 20);
  assert.equal(r.newStage, false, 'まえの ステージで 1いでも すすまない');
  s.stage = STAGES.length - 1;
  r = C.applyResult(s, STAGES.length - 1, 1, 28);
  assert.equal(r.crown, true); assert.ok(s.owned.includes('queen'));
  assert.equal(C.applyResult(s, STAGES.length - 1, 1, 28).crown, false);
});

test('まえの ほぞん（v1）を ひきつぐ', () => {
  const old = { v: 1, unlocked: ['tee', 'princess', 'tiara', 'nonexistent'], cleared: 3, sound: false, time: 90, skin: 1, outfit: { hair: 'bun', hairColor: 'pink', dress: { id: 'princess', c: 'pink' }, shoes: { id: 'flats', c: 'pink' } } };
  const s = C.migrateV1(old);
  assert.ok(s.owned.includes('princess') && s.owned.includes('tiara'));
  assert.ok(!s.owned.includes('nonexistent'));
  assert.equal(s.coins, 350); assert.equal(s.stage, 0);
  assert.equal(s.sound, false); assert.equal(s.time, 90); assert.equal(s.outfit.dress.id, 'princess');
});

test('こわれた ほぞんでも うごく', () => {
  const s = C.normalize({ owned: 'x', coins: -5, stage: 99, outfit: { dress: { id: 'princess', c: 'pink' } }, lastTheme: 'zzz' });
  assert.equal(s.coins, 0); assert.equal(s.stage, STAGES.length - 1); assert.equal(s.lastTheme, null);
  assert.equal(s.outfit.dress, null, 'もっていない ふくは ぬぐ');
  for (const id of START_ITEMS) assert.ok(s.owned.includes(id));
  assert.deepEqual(C.normalize(null), C.newSave());
});

test('ライバルの ふくは おだいに あう もの', () => {
  for (const k of THEME_KEYS) {
    for (const seed of [1, 42, 77, 1234]) {
      const t = C.themeScore(C.rivalOutfit(k, seed), k);
      assert.ok(t.parts.filter(p => ITEM[p.id].slot !== 'hair').every(p => p.v >= 0), `${k}: ${t.parts.map(p => p.id + p.v)}`);
    }
  }
});
