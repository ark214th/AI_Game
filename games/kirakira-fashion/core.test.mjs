import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from './core.mjs';
import { ITEMS, ITEM, SHOWS, GIFTS, START_ITEMS, BONUS_ITEMS, SETS, THEMES, COLORS, SLOTS } from './data.mjs';

const seq = vals => { let i = 0; return () => vals[i++ % vals.length]; };
const dress = (...pairs) => pairs.reduce((o, [id, c]) => C.wear(o, id, c), C.newOutfit());

test('ワンピースを きると うえと したが ぬげ、うえを きると ワンピースが ぬげる', () => {
  let o = dress(['apron']);
  assert.equal(o.top, null); assert.equal(o.bottom, null); assert.equal(o.dress.id, 'apron');
  o = C.wear(o, 'border');
  assert.equal(o.dress, null); assert.equal(o.top.id, 'border'); assert.equal(o.bottom.id, 'skirt');
});

test('いろは えらべる いろだけ。きまった いろの ふくは かわらない', () => {
  let o = dress(['loafers', 'pink']);
  assert.equal(o.shoes.c, 'pink');
  o = C.recolor(o, 'shoes', 'green');
  assert.equal(o.shoes.c, 'pink');
  o = dress(['glass', 'red']);
  assert.equal(o.shoes.c, 'white');
  o = C.recolor(o, 'hair', 'pink'); assert.equal(o.hairColor, 'pink');
});

test('どの おだいも、ぴったりの ふくを そろえると ★5つ・セットに なる', () => {
  for (const set of SETS) {
    const o = set.items.reduce((a, id) => C.wear(a, id), C.newOutfit());
    const t = C.themeScore(o, set.theme);
    assert.equal(t.pts, C.THEME_MAX, set.theme);
    assert.equal(t.card, 10);
    assert.ok(C.setOf(o, set.theme), set.theme);
  }
});

test('はじめの ふくは おだいの てんが ひくく、さむい おだいに みずぎは ちぐはぐ', () => {
  const o = C.newOutfit();
  for (const th of Object.keys(THEMES)) assert.equal(C.themeScore(o, th).card, 1);
  const sw = dress(['swimsuit'], ['sandals']);
  const t = C.themeScore(sw, 'yuki');
  assert.equal(t.pts, 0); assert.deepEqual(t.clashes, ['swimsuit', 'sandals']);
  assert.equal(C.catComment(t, 'yuki'), 'さむそう！');
});

test('いろを そろえると うさぎ せんせいの てんが あがる', () => {
  assert.equal(C.colorScore(C.newOutfit()).card, 4);
  const pink = dress(['tee', 'pink'], ['skirt', 'pink'], ['flats', 'pink'], ['ribbon', 'pink']);
  assert.equal(C.colorScore(pink).card, 10);
  const two = dress(['tee', 'pink'], ['skirt', 'white'], ['flats', 'pink'], ['ribbon', 'white']);
  assert.equal(C.colorScore(two).card, 8);
  assert.ok(C.colorScore(two).two);
});

test('タップの タイミングと ポーズの てん', () => {
  assert.equal(C.judgeTap(0.05), 'perfect');
  assert.equal(C.judgeTap(-0.25), 'good');
  assert.equal(C.judgeTap(0.6), null);
  assert.equal(C.poseScore(['perfect', 'perfect', 'perfect']), 10);
  assert.equal(C.poseScore(['miss', 'miss', 'miss']), 4);
});

test('はじめの ふくの ままでは 1いに なれず、すこし がんばれば なれる', () => {
  const lineup = C.rivalLineup(0).map(r => r.total);
  const lazy = C.scoreShow(C.newOutfit(), 'picnic', ['perfect', 'perfect', 'perfect']);
  assert.ok(C.rankOf(lazy.total, lineup) > 1);
  const some = dress(['border', 'yellow'], ['shorts', 'blue'], ['flowercrown', 'yellow']);
  const s = C.scoreShow(some, 'picnic', ['good', 'good', 'perfect']);
  assert.equal(C.rankOf(s.total, lineup), 1);
});

test('どの ショーも、そこまでに もらえる ふくで 1いに なれる', () => {
  const save = C.newSave();
  SHOWS.forEach((sh, i) => {
    const th = sh.theme;
    let o = C.newOutfit();
    // もっている ふくで おだいに あう ものを きる（いろは ピンクに そろえる）
    for (const slot of ['dress', 'top', 'bottom', 'shoes', 'head', 'hand']) {
      const it = ITEMS.find(x => x.slot === slot && save.unlocked.includes(x.id) && x.themes.includes(th) && !(slot !== 'dress' && (slot === 'top' || slot === 'bottom') && o.dress));
      if (it) o = C.wear(o, it.id, C.colorsOf(it).includes('pink') ? 'pink' : undefined);
    }
    const s = C.scoreShow(o, th, ['good', 'perfect', 'good']);
    const rank = C.rankOf(s.total, C.rivalLineup(i).map(r => r.total));
    assert.equal(rank, 1, `${sh.id}: ${s.total}`);
    C.applyResult(save, i, rank, () => 0);
  });
  assert.equal(save.cleared, SHOWS.length);
});

test('ごほうび：1いで つぎの ふく、それいがいは おまけ。おなじ ものは 2かい もらえない', () => {
  const save = C.newSave();
  let got = C.applyResult(save, 0, 2, seq([0]));
  assert.equal(got.length, 1); assert.ok(BONUS_ITEMS.includes(got[0]));
  assert.equal(save.cleared, 0); assert.equal(save.best.park, 2);
  got = C.applyResult(save, 0, 1);
  assert.deepEqual(got, GIFTS[0]); assert.equal(save.cleared, 1); assert.equal(save.best.park, 1);
  C.applyResult(save, 0, 3);
  assert.equal(save.best.park, 1);
});

test('ライバルの ふだは たすと ごうけいに なり、1〜10の あいだ', () => {
  for (const total of [9, 16, 27]) {
    const cards = C.splitScore(total, seq([0.1, 0.5, 0.9, 0.3]));
    assert.equal(cards.reduce((a, b) => a + b, 0), total);
    assert.ok(cards.every(v => v >= 1 && v <= 10));
  }
  const o = C.rivalOutfit('umi', 5);
  assert.ok(C.themeScore(o, 'umi').pts >= 2);
});

test('ほぞんの データが こわれていても あそべる', () => {
  const n = C.normalize({ unlocked: ['zzz', 'sailor'], cleared: 99, time: 7, skin: 9, outfit: { hair: 'nope', top: { id: 'sailor', c: 'purple' }, head: { id: 'tiara', c: 'red' } }, album: [{ outfit: null }, { outfit: {} }] });
  assert.ok(n.unlocked.includes('sailor')); assert.ok(!n.unlocked.includes('zzz'));
  assert.equal(n.cleared, SHOWS.length); assert.equal(n.time, 60); assert.equal(n.skin, 0);
  assert.equal(n.outfit.top.id, 'sailor'); assert.equal(n.outfit.head, null);
  assert.equal(n.album.length, 1);
  assert.deepEqual(C.normalize(null).unlocked, START_ITEMS);
});

test('がめんに でる ことばに かんじが ない', () => {
  const kanji = /[一-鿿]/;
  for (const it of ITEMS) assert.ok(!kanji.test(it.name), it.name);
  for (const sh of SHOWS) assert.ok(!kanji.test(sh.name), sh.name);
  for (const th of Object.values(THEMES)) assert.ok(!kanji.test(th.name));
  for (const c of Object.values(COLORS)) assert.ok(!kanji.test(c.name));
  assert.equal(new Set(ITEMS.map(i => i.id)).size, ITEMS.length);
  for (const it of ITEMS) assert.ok(SLOTS.includes(it.slot));
});
