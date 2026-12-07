// ルール（がめんに かんけい ない ところ）。テストで たしかめられるように ここに まとめる。
import {
  ITEM, ITEMS, THEMES, THEME_KEYS, TAGS, STAGES, RANK_COINS, SCORE_COIN, START_ITEMS,
  DEFAULT_OUTFIT, TIME_CHOICES, COLORS, HAIR_COLORS, SKINS, RIVALS,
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

// ふくを きる
export function wear(outfit, id, color) {
  const it = ITEM[id];
  const o = clone(outfit);
  if (!it) return o;
  if (it.slot === 'hair') { o.hair = id; return o; }
  const cur = o[it.slot];
  const c = color && colorsOf(it).includes(color) ? color : (cur && cur.id === id ? cur.c : it.col);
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

// ---------- てんすう ----------
// 1つの ふくが その おだいで どれだけ よいか（ふんいき × おだいの すき きらい）
export function fitOf(id, themeKey) {
  const it = ITEM[id], th = THEMES[themeKey];
  if (!it || !th) return 0;
  let v = 0;
  for (const [t, w] of Object.entries(th.likes)) v += w * (it.vibe[t] || 0);
  return v;
}

// ねこ せんせい：おだいの ふんいきに あっているか
export const THEME_DIV = 2.4;
export function themeScore(outfit, themeKey) {
  const ids = [outfit.hair, ...worn(outfit).map(w => w.id)].filter(id => ITEM[id]);
  const parts = ids.map(id => ({ id, v: fitOf(id, themeKey) }));
  const raw = parts.reduce((s, p) => s + p.v, 0);
  const card = clamp(Math.round(raw / THEME_DIV), 1, 10);
  const clothes = parts.filter(p => ITEM[p.id].slot !== 'hair');
  const best = clothes.slice().sort((a, b) => b.v - a.v)[0] || null;
  const worst = clothes.slice().sort((a, b) => a.v - b.v)[0] || null;
  return { raw, card, parts, best: best && best.v > 0 ? best.id : null, worst: worst && worst.v < 0 ? worst.id : null, worstV: worst ? worst.v : 0 };
}

// うさぎ せんせい：おだいに あう いろか ＋ いろの まとまり
export function colorScore(outfit, themeKey) {
  const list = worn(outfit).map(w => w.c);
  const count = {};
  for (const c of list) count[c] = (count[c] || 0) + 1;
  const fams = Object.keys(count).sort((a, b) => count[b] - count[a]);
  const top = fams[0] || null, maxSame = top ? count[top] : 0;
  const two = fams.length === 2 && list.length >= 4 && count[fams[1]] >= 2;
  const liked = THEMES[themeKey] ? THEMES[themeKey].colors : [];
  const fit = list.filter(c => liked.includes(c)).length;
  const harmony = two || maxSame >= 3 ? 2 : maxSame === 2 ? 1 : 0;
  const card = clamp(1 + Math.round(fit * 1.4) + harmony, 1, 10);
  const missing = liked.find(c => !list.includes(c)) || liked[0] || null;
  return { card, fit, maxSame, top, two, harmony, n: list.length, missing };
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

export function scoreShow(outfit, themeKey, poses) {
  const t = themeScore(outfit, themeKey), c = colorScore(outfit, themeKey), p = poseScore(poses);
  return { theme: t, color: c, pose: p, total: t.card + c.card + p };
}

// ---------- おだい・ライバル ----------
export function pickTheme(last, rnd = Math.random) {
  const list = THEME_KEYS.filter(k => k !== last);
  return list[Math.floor(rnd() * list.length) % list.length];
}

// ライバル3にんの てん（ステージの めやす ±2）
export function rivalTotals(stageIdx, rnd = Math.random) {
  const st = STAGES[stageIdx];
  return st.rival.map(v => clamp(v + Math.round(rnd() * 4) - 2, 3, 30));
}

// ライバルの ふだ（たすと total）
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

// ライバルの ふく：おだいに あう ふくから えらぶ
// maxPrice：はじめの ステージでは ライバルも ふつうの ふく
export function rivalOutfit(themeKey, seed, maxPrice = Infinity) {
  let s = (seed >>> 0) || 1;
  const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const good = slot => ITEMS.filter(it => it.slot === slot && it.shop !== false && it.price <= maxPrice).map(it => ({ it, v: fitOf(it.id, themeKey) }))
    .filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 4).map(x => x.it);
  const liked = THEMES[themeKey] ? THEMES[themeKey].colors : Object.keys(COLORS);
  const colFor = it => { const cs = colorsOf(it).filter(c => liked.includes(c)); return cs.length ? pick(cs) : colorsOf(it)[0]; };
  let o = newOutfit();
  const dresses = good('dress');
  if (dresses.length && rnd() < 0.5) { const d = pick(dresses); o = wear(o, d.id, colFor(d)); }
  else for (const slot of ['top', 'bottom']) { const l = good(slot); if (l.length) { const it = pick(l); o = wear(o, it.id, colFor(it)); } }
  for (const slot of ['shoes', 'head', 'hand']) { const l = good(slot); if (l.length && rnd() < 0.85) { const it = pick(l); o = wear(o, it.id, colFor(it)); } }
  return o;
}

// ---------- コイン・おみせ ----------
export function coinsFor(rank, total, stageIdx) {
  const st = STAGES[stageIdx] || STAGES[0];
  return Math.round((RANK_COINS[rank - 1] + total * SCORE_COIN) * st.mult / 5) * 5;
}

export function canBuy(save, id) {
  const it = ITEM[id];
  return !!it && it.shop !== false && !save.owned.includes(id) && save.coins >= it.price;
}
export function buy(save, id) {
  if (!canBuy(save, id)) return false;
  save.coins -= ITEM[id].price; save.owned.push(id);
  return true;
}

// ショーの あと：コイン、ステージ、ごほうび
export function applyResult(save, stageIdx, rank, total) {
  const coins = coinsFor(rank, total, stageIdx);
  save.coins += coins;
  const st = STAGES[stageIdx];
  const prev = save.best[st.id];
  if (!prev || rank < prev) save.best[st.id] = rank;
  let newStage = false, crown = false;
  if (rank === 1 && stageIdx === save.stage && save.stage < STAGES.length - 1) { save.stage++; newStage = true; }
  if (rank === 1 && stageIdx === STAGES.length - 1 && !save.owned.includes('queen')) { save.owned.push('queen'); crown = true; }
  return { coins, newStage, crown };
}

// ---------- ほぞん ----------
export const ALBUM_MAX = 30;
export function newSave() {
  return {
    v: 2, owned: [...START_ITEMS], coins: 0, stage: 0, best: {}, album: [],
    sound: true, time: 60, skin: 0, memo: {}, outfit: newOutfit(), seenHelp: {}, lastTheme: null,
  };
}

// まえの はん（v1）から ひきつぐ：もっていた ふくは そのまま、おわびの コイン つき
export function migrateV1(old) {
  if (!old || typeof old !== 'object') return null;
  const n = normalize({});
  n.owned = [...new Set([...START_ITEMS, ...(Array.isArray(old.unlocked) ? old.unlocked.filter(id => ITEM[id]) : [])])];
  n.coins = 200 + 50 * clamp(+old.cleared || 0, 0, 7);
  for (const k of ['sound', 'time', 'skin', 'memo', 'album', 'outfit']) if (old[k] != null) n[k] = old[k];
  return normalize(n);
}

export function normalize(s) {
  const n = newSave();
  if (!s || typeof s !== 'object') return n;
  const okIds = arr => (Array.isArray(arr) ? arr.filter(id => ITEM[id]) : []);
  n.owned = [...new Set([...START_ITEMS, ...okIds(s.owned)])];
  n.coins = clamp(Math.floor(+s.coins || 0), 0, 9999999);
  n.stage = clamp(Math.floor(+s.stage || 0), 0, STAGES.length - 1);
  if (s.best && typeof s.best === 'object') for (const st of STAGES) if (s.best[st.id]) n.best[st.id] = clamp(+s.best[st.id] | 0, 1, 4);
  if (Array.isArray(s.album)) n.album = s.album.filter(a => a && a.outfit && typeof a.outfit === 'object').slice(-ALBUM_MAX).map(a => ({ ...a, outfit: fixOutfit(a.outfit, null) }));
  n.sound = s.sound !== false;
  n.time = TIME_CHOICES.includes(s.time) ? s.time : 60;
  n.skin = SKINS[s.skin] ? s.skin : 0;
  if (s.memo && typeof s.memo === 'object') for (const [k, v] of Object.entries(s.memo)) if (ITEM[k] && colorsOf(ITEM[k]).includes(v)) n.memo[k] = v;
  n.outfit = fixOutfit(s.outfit, n.owned);
  if (s.seenHelp && typeof s.seenHelp === 'object') n.seenHelp = { ...s.seenHelp };
  n.lastTheme = THEMES[s.lastTheme] ? s.lastTheme : null;
  return n;
}

// こわれた ふくの データを なおす（もっていない ふくは ぬぐ）
export function fixOutfit(o, owned) {
  const d = newOutfit();
  if (!o || typeof o !== 'object') return d;
  const has = id => ITEM[id] && (!owned || owned.includes(id));
  if (has(o.hair) && ITEM[o.hair].slot === 'hair') d.hair = o.hair;
  if (HAIR_COLORS[o.hairColor]) d.hairColor = o.hairColor;
  let r = d;
  if (o.dress && has(o.dress.id) && ITEM[o.dress.id].slot === 'dress') r = wear(r, o.dress.id, o.dress.c);
  else for (const s of ['top', 'bottom']) if (o[s] && has(o[s].id) && ITEM[o[s].id].slot === s) r = wear(r, o[s].id, o[s].c);
  for (const s of ['shoes', 'head', 'hand']) if (o[s] && has(o[s].id) && ITEM[o[s].id].slot === s) r = wear(r, o[s].id, o[s].c);
  return r;
}

export function addAlbum(save, entry) {
  save.album.push(entry);
  if (save.album.length > ALBUM_MAX) save.album.splice(0, save.album.length - ALBUM_MAX);
}

// ---------- しんさいんの ことば ----------
// こたえは いわず、「どれが よかったか」「どんな ふんいきが ほしいか」を つたえる。
function topTag(themeKey) {
  const likes = THEMES[themeKey].likes;
  return Object.keys(likes).sort((a, b) => likes[b] - likes[a])[0];
}
export function catComment(t, themeKey) {
  const nm = id => ITEM[id].name;
  if (t.card >= 9) return t.best ? `${nm(t.best)}が ぴったり！` : 'ぴったり！';
  if (t.worst && t.worstV <= -2) return `${nm(t.worst)}は ちがうかも？`;
  if (t.card >= 6 && t.best) return `${nm(t.best)}が いいね！`;
  return `もっと ${TAGS[topTag(themeKey)].word} ふくが いいな`;
}
export function rabbitComment(c) {
  if (c.fit >= 3 && c.harmony >= 2) return `${COLORS[c.top].name}が すてき！`;
  if (c.fit >= 3) return 'いろが おだいに あってる！';
  if (c.harmony >= 2) return 'いろが そろってるね';
  return c.missing ? `${COLORS[c.missing].name}も にあいそう` : 'いろを そろえてみて';
}
export function bearComment(p) {
  if (p >= 10) return 'ポーズ ばっちり！';
  if (p >= 7) return 'ポーズ きまってた！';
  return 'ほしに あわせて タップしてね';
}
