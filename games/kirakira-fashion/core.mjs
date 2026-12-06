// ルール（がめんに かんけい ない ところ）。テストで たしかめられるように ここに まとめる。
import {
  ITEM, ITEMS, CLASH, SETS, SET_BONUS, SHOWS, GIFTS, BONUS_ITEMS, START_ITEMS,
  DEFAULT_OUTFIT, TIME_CHOICES, COLORS, HAIR_COLORS, SKINS, THEMES, RIVALS,
} from './data.mjs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = o => JSON.parse(JSON.stringify(o));

export const newOutfit = () => clone(DEFAULT_OUTFIT);

// えらべる いろ
export function colorsOf(item) {
  if (!item || item.slot === 'hair') return [];
  if (item.fixed) return [item.col];
  return item.colors || Object.keys(COLORS);
}

// ふくを きる。おなじ ものを もういちど おすと、はずせる ばしょは はずす。
export function wear(outfit, id, color) {
  const it = ITEM[id];
  const o = clone(outfit);
  if (!it) return o;
  if (it.slot === 'hair') { o.hair = id; return o; }
  const cur = o[it.slot];
  const c = color && colorsOf(it).includes(color) ? color : (cur && cur.id === id ? cur.c : it.col);
  if (cur && cur.id === id && !color && (it.slot === 'head' || it.slot === 'hand')) { o[it.slot] = null; return o; }
  o[it.slot] = { id, c };
  if (it.slot === 'dress') { o.top = null; o.bottom = null; }
  if (it.slot === 'top' || it.slot === 'bottom') {
    o.dress = null;
    if (!o.top) o.top = clone(DEFAULT_OUTFIT.top);
    if (!o.bottom) o.bottom = clone(DEFAULT_OUTFIT.bottom);
  }
  return o;
}

export function recolor(outfit, slot, color) {
  const o = clone(outfit);
  if (slot === 'hair') { if (HAIR_COLORS[color]) o.hairColor = color; return o; }
  const cur = o[slot];
  if (cur && colorsOf(ITEM[cur.id]).includes(color)) cur.c = color;
  return o;
}

export function takeOff(outfit, slot) {
  const o = clone(outfit);
  if (slot === 'head' || slot === 'hand') o[slot] = null;
  return o;
}

// きている ふく（かみがた いがい）
export function worn(outfit) {
  return ['top', 'bottom', 'dress', 'shoes', 'head', 'hand'].map(s => outfit[s]).filter(Boolean);
}

// その ふくが おだいに あうか：1 ぴったり / -1 ちぐはぐ / 0 ふつう
export function matchOf(id, theme) {
  const it = ITEM[id];
  if (!it || !theme) return 0;
  if (it.themes.includes(theme)) return 1;
  if ((CLASH[theme] || []).some(t => it.themes.includes(t))) return -1;
  return 0;
}

// ワンピースは うえと したの ぶん（2つ）
const weightOf = id => (ITEM[id].slot === 'dress' ? 2 : 1);
export const THEME_MAX = 5;

// ねこ せんせい：おだいに あっているか
export function themeScore(outfit, theme) {
  let pts = 0;
  const matches = [], clashes = [];
  for (const w of worn(outfit)) {
    const m = matchOf(w.id, theme);
    if (m > 0) { pts += weightOf(w.id); matches.push(w.id); }
    if (m < 0) { pts -= 1; clashes.push(w.id); }
  }
  pts = clamp(pts, 0, THEME_MAX);
  return { pts, card: Math.max(1, pts * 2), matches, clashes };
}

// うさぎ せんせい：いろを そろえているか
export function colorScore(outfit) {
  const list = worn(outfit).map(w => w.c);
  const count = {};
  for (const c of list) count[c] = (count[c] || 0) + 1;
  const fams = Object.keys(count).sort((a, b) => count[b] - count[a]);
  const top = fams[0] || null, maxSame = top ? count[top] : 0;
  const two = fams.length === 2 && list.length >= 4 && count[fams[1]] >= 2;
  const card = clamp(Math.max(2 + maxSame * 2, two ? 8 : 0), 1, 10);
  return { card, maxSame, top, two, n: list.length, second: two ? fams[1] : null };
}

// くま せんせい：ランウェイの ポーズ（3かい）
export const POSE_PTS = { perfect: 3, good: 2, miss: 1 };
export function poseScore(results) {
  const sum = results.reduce((s, r) => s + (POSE_PTS[r] || 1), 0);
  return clamp(1 + sum, 1, 10);
}

// タップの タイミング（dt = タップした とき − ちょうどの とき、びょう）
export const WINDOW = { perfect: 0.14, good: 0.32 };
export function judgeTap(dt) {
  const a = Math.abs(dt);
  if (a <= WINDOW.perfect) return 'perfect';
  if (a <= WINDOW.good) return 'good';
  return null;
}

export function setOf(outfit, theme) {
  const ids = new Set(worn(outfit).map(w => w.id));
  return SETS.find(s => (!theme || s.theme === theme) && s.items.every(i => ids.has(i))) || null;
}

export function scoreShow(outfit, theme, poses) {
  const t = themeScore(outfit, theme), c = colorScore(outfit), p = poseScore(poses);
  const set = setOf(outfit, theme);
  const bonus = set ? SET_BONUS : 0;
  return { theme: t, color: c, pose: p, set, bonus, total: t.card + c.card + p + bonus };
}

// ライバルの てんを 3まいの ふだに わける（ぜんぶ たすと total）
export function splitScore(total, rnd = Math.random) {
  const cards = [1, 1, 1];
  let left = clamp(total, 3, 30) - 3;
  while (left > 0) {
    const i = Math.floor(rnd() * 3) % 3;
    if (cards[i] < 10) { cards[i]++; left--; }
    else if (cards.every(v => v >= 10)) break;
  }
  return cards;
}

// じゅんい（おなじ てんなら あなたが うえ）
export function rankOf(total, rivalTotals) {
  return 1 + rivalTotals.filter(r => r > total).length;
}

// ショーごとに ライバルの てん（つよい じゅんばんは まわりもちに する）
export function rivalLineup(showIndex) {
  const sh = SHOWS[showIndex];
  return RIVALS.map((r, i) => ({ ...r, total: sh.rivals[(i + showIndex) % 3] }));
}

// ライバルの ふく（おだいの ふくから えらぶ）
export function rivalOutfit(theme, seed) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const fit = slot => ITEMS.filter(it => it.slot === slot && it.themes.includes(theme) && it.id !== 'queen');
  const cols = Object.keys(COLORS);
  const base = pick(cols);
  const colFor = it => { const cs = colorsOf(it); return cs.includes(base) && rnd() < 0.7 ? base : pick(cs); };
  let o = newOutfit();
  const dresses = fit('dress');
  if (dresses.length && (rnd() < 0.6 || !fit('top').length)) { const d = pick(dresses); o = wear(o, d.id, colFor(d)); }
  else {
    for (const slot of ['top', 'bottom']) { const l = fit(slot); if (l.length) { const it = pick(l); o = wear(o, it.id, colFor(it)); } }
  }
  for (const slot of ['shoes', 'head', 'hand']) {
    const l = fit(slot);
    if (l.length && rnd() < 0.85) { const it = pick(l); o = wear(o, it.id, colFor(it)); }
  }
  return o;
}

// ---------- ほぞん ----------
export function newSave() {
  return {
    v: 1, unlocked: [...START_ITEMS], cleared: 0, best: {}, album: [],
    sound: true, time: 60, skin: 0, memo: {}, outfit: newOutfit(), seenHelp: {}, crowned: false,
  };
}

export function normalize(s) {
  const n = newSave();
  if (!s || typeof s !== 'object') return n;
  const okIds = arr => (Array.isArray(arr) ? arr.filter(id => ITEM[id]) : []);
  n.unlocked = [...new Set([...START_ITEMS, ...okIds(s.unlocked)])];
  n.cleared = clamp(Math.floor(+s.cleared || 0), 0, SHOWS.length);
  if (s.best && typeof s.best === 'object') for (const sh of SHOWS) if (s.best[sh.id]) n.best[sh.id] = clamp(+s.best[sh.id] | 0, 1, 4);
  if (Array.isArray(s.album)) n.album = s.album.filter(a => a && a.outfit).slice(-ALBUM_MAX).map(a => ({ ...a, outfit: fixOutfit(a.outfit, null) }));
  n.sound = s.sound !== false;
  n.time = TIME_CHOICES.includes(s.time) ? s.time : 60;
  n.skin = SKINS[s.skin] ? s.skin : 0;
  if (s.memo && typeof s.memo === 'object') for (const [k, v] of Object.entries(s.memo)) if (ITEM[k] && colorsOf(ITEM[k]).includes(v)) n.memo[k] = v;
  n.outfit = fixOutfit(s.outfit, n.unlocked);
  if (s.seenHelp && typeof s.seenHelp === 'object') n.seenHelp = { ...s.seenHelp };
  n.crowned = !!s.crowned;
  return n;
}
export const ALBUM_MAX = 30;

// こわれた ふくの データを なおす（もっていない ふくは ぬぐ）
export function fixOutfit(o, unlocked) {
  const d = newOutfit();
  if (!o || typeof o !== 'object') return d;
  const has = id => ITEM[id] && (!unlocked || unlocked.includes(id));
  if (has(o.hair) && ITEM[o.hair].slot === 'hair') d.hair = o.hair;
  if (HAIR_COLORS[o.hairColor]) d.hairColor = o.hairColor;
  let r = d;
  if (o.dress && has(o.dress.id)) r = wear(r, o.dress.id, o.dress.c);
  else for (const s of ['top', 'bottom']) if (o[s] && has(o[s].id) && ITEM[o[s].id].slot === s) r = wear(r, o[s].id, o[s].c);
  for (const s of ['shoes', 'head', 'hand']) if (o[s] && has(o[s].id) && ITEM[o[s].id].slot === s) r = wear(r, o[s].id, o[s].c);
  return r;
}

// ショーの あとの ごほうび。あたらしく もらえた ふくの id を かえす。
export function applyResult(save, showIndex, rank, rnd = Math.random) {
  const got = [];
  const give = id => { if (ITEM[id] && !save.unlocked.includes(id)) { save.unlocked.push(id); got.push(id); } };
  const sh = SHOWS[showIndex];
  const prev = save.best[sh.id];
  if (!prev || rank < prev) save.best[sh.id] = rank;
  if (rank === 1) {
    (GIFTS[showIndex] || []).forEach(give);
    if (save.cleared < showIndex + 1) save.cleared = showIndex + 1;
  }
  if (rank !== 1 || got.length === 0) {
    const left = BONUS_ITEMS.filter(id => !save.unlocked.includes(id));
    if (left.length) give(left[Math.floor(rnd() * left.length)]);
  }
  return got;
}

export function addAlbum(save, entry) {
  save.album.push(entry);
  if (save.album.length > ALBUM_MAX) save.album.splice(0, save.album.length - ALBUM_MAX);
}

// おだいの ことば（ねこ せんせい）
export function catComment(t, theme) {
  if (t.clashes.length) return theme === 'yuki' ? 'さむそう！' : theme === 'umi' ? 'あつそう！' : 'あれれ？';
  if (t.pts >= 5) return `${THEMES[theme].name} ぴったり！`;
  if (t.pts >= 3) return 'おだいに あってるね';
  if (t.pts >= 1) return 'もうすこし おだいの ふくを！';
  return 'おだいの ふくを きてみてね';
}
export function rabbitComment(c) {
  if (c.two) return 'ふたいろで おしゃれ！';
  if (c.maxSame >= 3) return `${COLORS[c.top].name}で そろえて すてき！`;
  if (c.maxSame === 2) return 'いろが あってるね';
  return 'いろを そろえると もっと すてき！';
}
export function bearComment(p) {
  if (p >= 10) return 'ポーズ ばっちり！';
  if (p >= 7) return 'ポーズ きまってた！';
  return 'ほしに あわせて タップしてね';
}
