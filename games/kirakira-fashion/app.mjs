import { ITEMS, ITEM, SLOTS, SLOT_INFO, OPTIONAL, COLORS, HAIR_COLORS, HAIR_KEYS, SKINS, THEMES, STAGES, JUDGES, TIME_CHOICES, RIVALS } from './data.mjs';
import * as C from './core.mjs';
import * as D from './draw.mjs';
import { Sound } from './audio.mjs';

const $ = id => document.getElementById(id);
const STORE = 'kirakira-fashion-v2', OLD_STORE = 'kirakira-fashion-v1';
const FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Rounded Mplus 1c",system-ui,sans-serif';

// ---------- ほぞん ----------
let save;
try {
  const raw = localStorage.getItem(STORE);
  if (raw) save = C.normalize(JSON.parse(raw));
  else { const old = localStorage.getItem(OLD_STORE); save = old ? C.migrateV1(JSON.parse(old)) : C.newSave(); }
} catch { save = C.newSave(); }
// ?all=1 で ためす ときは ほぞん しない（ふだんの データを よごさない）
const noSave = new URLSearchParams(location.search).has('all');
const persist = () => { if (noSave) return; try { localStorage.setItem(STORE, JSON.stringify(save)); } catch { /* ほぞん できなくても あそべる */ } };

const sound = new Sound(save.sound);

// ほかの ページへ うつる／がめんが うらに まわる ときは おとを ぜんぶ とめる。もどったら 1かい だけ さいかい する
const leaveSound = () => sound.sleep();
const backSound = () => { if (!document.hidden) sound.wake(); };
document.addEventListener('visibilitychange', () => (document.hidden ? leaveSound() : backSound()));
window.addEventListener('pagehide', leaveSound);
window.addEventListener('pageshow', backSound);
const canvas = $('world'), ctx = canvas.getContext('2d');
let W = 1024, H = 768, DPR = 1;

// ---------- じょうたい ----------
let scene = 'title';            // title / map / intro / dress / runway / results
let mode = 'show';              // show / free / shop
let stageIdx = 0, themeKey = 'yume', attempt = 0;
let outfit = save.outfit;
let tab = 'top';
let trying = null;              // おみせで ためしに きている ふく
let timeLeft = 60, timeTotal = 60, timerOn = false, ended = false, lastSec = -1;
let T = 0, lastNow = performance.now();
let fx = { pose: 'idle', until: 0, mouth: 'smile' };
let blinkAt = 2, blinkUntil = 0;
let parts = [], texts = [];
let run = null, res = null;
let titleLook = 0;
const later = [];
const after = (sec, fn) => later.push({ at: T + sec, fn });
const rand = (a, b) => a + Math.random() * (b - a);
const theme = () => (mode === 'show' ? themeKey : null);
const venue = () => (THEMES[themeKey] ? THEMES[themeKey].venue : 'star');
const owns = id => save.owned.includes(id);

// ---------- がめんの おおきさ ----------
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  if (scene === 'dress') buildGrid();
}
addEventListener('resize', resize);

// ---------- がめんの きりかえ ----------
const GROUPS = ['title', 'map', 'intro', 'dressUI', 'tapLayer', 'resUI', 'reward', 'album', 'settings'];
function show(...ids) { for (const g of GROUPS) $(g).hidden = !ids.includes(g); }

function toast(text, sec = 1.8) {
  const el = $('toast'); el.textContent = text; el.classList.add('show');
  // きがえ ちゅうは ふくの ボタンに かぶらないよう、おんなのこの うえに だす
  const side = scene === 'dress';
  el.classList.toggle('side', side);
  el.style.left = side ? `${girlPos().x}px` : '';
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), sec * 1000);
}
function flash() { const f = $('flash'); f.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on'))); }
function paintCoins() { for (const id of ['coinNum', 'mapCoins']) $(id).textContent = save.coins; }

// ---------- タイトル ----------
const TITLE_LOOKS = [
  [['bun', 'pink'], ['princess', 'pink'], ['glass'], ['tiara', 'blue'], ['wand', 'yellow']],
  [['twin', 'brown'], ['santa', 'red'], ['boots', 'white'], ['santahat'], ['present', 'green']],
  [['fluffy', 'blonde'], ['idoldress', 'purple'], ['longboots', 'white'], ['heartband', 'pink'], ['mic', 'purple']],
  [['long', 'black'], ['witch', 'purple'], ['heels', 'purple'], ['witchhat', 'purple'], ['lantern', 'yellow']],
  [['bob', 'brown'], ['kigurumi', 'brown'], ['slippers', 'white'], ['plush', 'pink']],
].map(list => list.reduce((o, [id, c], i) => (i === 0 ? { ...o, hair: id, hairColor: c } : C.wear(o, id, c)), C.newOutfit()));

function goTitle() { scene = 'title'; show('title'); sound.bgm('dress'); }

// ---------- マップ（ステージ） ----------
const NODE_POS = [[0.12, 0.6], [0.27, 0.33], [0.42, 0.6], [0.57, 0.33], [0.72, 0.6], [0.87, 0.36]];
function goMap() {
  scene = 'map'; mode = 'show';
  show('map'); sound.bgm('dress'); sound.hurry(false);
  outfit = C.fixOutfit(save.outfit, save.owned);
  const box = $('nodes'); box.innerHTML = '';
  STAGES.forEach((st, i) => {
    const b = document.createElement('button');
    const open = i <= save.stage;
    b.className = 'node' + (i === STAGES.length - 1 ? ' final' : '') + (open ? '' : ' lock') + (open && i === save.stage && !save.best[st.id] ? ' now' : '');
    b.style.left = NODE_POS[i][0] * 100 + '%'; b.style.top = NODE_POS[i][1] * 100 + '%';
    const medal = { 1: '🥇', 2: '🥈', 3: '🥉' }[save.best[st.id]] || '';
    b.innerHTML = `<span class="ic">${open ? st.icon : '🔒'}</span><span class="nm">${open ? st.name : '？？？'}</span>${medal ? `<span class="md">${medal}</span>` : ''}`;
    b.onclick = () => {
      if (!open) { sound.play('lock'); toast('まえの ステージで 1いに なると いけるよ'); return; }
      sound.play('tap'); openIntro(i);
    };
    box.appendChild(b);
  });
  $('medalCount').textContent = STAGES.filter(st => save.best[st.id] === 1).length;
  paintCoins();
}

// ---------- おだい はっぴょう（まいかい ランダム） ----------
function openIntro(i) {
  stageIdx = i; scene = 'intro';
  themeKey = C.pickTheme(save.lastTheme); save.lastTheme = themeKey; persist();
  const st = STAGES[i], th = THEMES[themeKey];
  $('introShow').textContent = `${st.icon} ${st.name}`;
  $('introTheme').textContent = `${th.icon} ${th.name}`;
  $('introHint').textContent = `🐱「${th.hint}」`;
  $('introTime').textContent = `⏰ ${save.time}びょうで おきがえ`;
  for (const id of ['introTheme', 'introHint']) { const el = $(id); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
  show('intro');
  sound.play('drumroll');
  after(1.5, () => { if (scene === 'intro') sound.play('nice'); });
}

// ---------- きがえ・おみせ ----------
function startDress(m) {
  mode = m; scene = 'dress'; ended = false; trying = null;
  outfit = C.fixOutfit(save.outfit, save.owned);
  timeTotal = save.time; timeLeft = timeTotal; timerOn = m === 'show'; lastSec = -1;
  fx = { pose: 'idle', until: 0, mouth: 'smile' };
  parts = []; texts = [];
  tab = 'top';
  show('dressUI');
  $('panel').style.pointerEvents = '';
  const th = theme();
  $('themeIcon').textContent = th ? THEMES[th].icon : m === 'shop' ? '🛍️' : '👗';
  $('themeName').textContent = th ? THEMES[th].name : m === 'shop' ? 'おみせ' : 'じゆうに きがえよう';
  $('timer').classList.toggle('free', !th);
  $('timer').classList.remove('hurry');
  $('coinPill').hidden = m !== 'shop';
  $('doneBtn').hidden = !th;
  for (const id of ['walkBtn', 'photoBtn']) $(id).hidden = m !== 'free';
  $('freeBack').hidden = th != null;
  $('buyBtn').hidden = true;
  $('foot').classList.toggle('free', !th);
  paintCoins();
  buildTabs(); buildGrid(); refreshUI();
  sound.bgm('dress'); sound.hurry(false);
  if (th) { sound.play('go'); toast('よーい スタート！', 1.2); }
  if (th && !save.seenHelp.dress2) {
    after(1.6, () => { if (scene === 'dress') toast('おだいに あいそうな ふくを かんがえてね', 2.8); });
    save.seenHelp.dress2 = true; persist();
  }
  if (m === 'shop') toast('ふくを タップすると ためしに きられるよ', 2.6);
}

function buildTabs() {
  const nav = $('tabs'); nav.innerHTML = '';
  for (const s of SLOTS) {
    const b = document.createElement('button');
    b.dataset.slot = s;
    b.innerHTML = `<span class="ic">${SLOT_INFO[s].icon}</span>${SLOT_INFO[s].name}`;
    b.onclick = () => { if (tab !== s) { tab = s; sound.play('tab'); buildGrid(); refreshUI(); } };
    nav.appendChild(b);
  }
}

let cells = [];
function buildGrid() {
  const grid = $('grid'); grid.innerHTML = ''; grid.scrollTop = 0; cells = [];
  if (OPTIONAL.includes(tab)) {
    const n = document.createElement('button'); n.className = 'cell none'; n.textContent = '✕';
    n.onclick = () => { if (outfit[tab]) { outfit = C.takeOff(outfit, tab); sound.play('off'); afterChange(); } };
    grid.appendChild(n); cells.push({ el: n, id: null });
  }
  const shop = mode === 'shop';
  // ふだんは もっている ふくだけ。おみせでは ぜんぶ（やすい じゅん、もっている ものは うしろ）
  let list = ITEMS.filter(it => it.slot === tab && (shop ? (it.shop !== false || owns(it.id)) : owns(it.id)));
  if (shop) list = [...list.filter(it => !owns(it.id)).sort((a, b) => a.price - b.price), ...list.filter(it => owns(it.id))];
  for (const it of list) {
    const b = document.createElement('button');
    b.className = 'cell';
    const cv = document.createElement('canvas'); const sp = document.createElement('span'); sp.textContent = it.name;
    b.append(cv, sp);
    if (shop && !owns(it.id)) { const em = document.createElement('em'); em.className = 'price' + (save.coins >= it.price ? '' : ' short'); em.textContent = `🪙${it.price}`; b.appendChild(em); }
    grid.appendChild(b);
    b.onclick = () => pickItem(it.id);
    cells.push({ el: b, id: it.id, cv });
  }
  requestAnimationFrame(() => cells.forEach(paintCell));
}
function cellColor(id) {
  const it = ITEM[id];
  if (it.slot === 'hair') return null;
  const w = outfit[it.slot];
  if (w && w.id === id) return w.c;
  return save.memo[id] || it.col;
}
function paintCell(c) {
  if (!c.cv) return;
  const r = c.cv.getBoundingClientRect();
  const w = Math.max(20, Math.round(r.width * DPR)), h = Math.max(20, Math.round(r.height * DPR));
  c.cv.width = w; c.cv.height = h;
  const x = c.cv.getContext('2d'); x.clearRect(0, 0, w, h);
  D.drawThumb(x, w, h, c.id, cellColor(c.id), { skin: save.skin, hairColor: outfit.hairColor });
}
function isWorn(id) {
  const it = ITEM[id];
  if (it.slot === 'hair') return outfit.hair === id;
  return !!(outfit[it.slot] && outfit[it.slot].id === id);
}

// きがえの とき、てんすうの ヒントは ださない（しんさいんの ことばで わかる ように する）
function pickItem(id) {
  const it = ITEM[id];
  if (ended) return;
  if (isWorn(id)) { fx = { pose: 'hop', until: T + 0.45, mouth: 'open' }; sound.play('pop'); return; }
  outfit = C.wear(outfit, id, save.memo[id]);
  if (mode === 'shop' && !owns(id)) trying = id;
  const { x, y, s } = girlPos();
  sound.play('wear'); fx = { pose: 'hop', until: T + 0.45, mouth: 'open' };
  burst(x, y - 170 * s, 10, it.slot === 'hair' ? 'heart' : 'spark');
  afterChange();
}

function pickColor(k) {
  if (ended) return;
  if (tab === 'hair') {
    outfit = C.recolor(outfit, 'hair', k);
    cells.forEach(paintCell);
  } else {
    const slot = colorSlot(); if (!slot) return;
    outfit = C.recolor(outfit, slot, k);
    save.memo[outfit[slot].id] = k;
    cells.filter(c => c.id === outfit[slot].id).forEach(paintCell);
  }
  sound.play('color');
  const { x, y, s } = girlPos();
  burst(x, y - 170 * s, 6, 'spark');
  fx = { pose: 'hop', until: T + 0.3, mouth: 'open' };
  keepOutfit();
  refreshUI();
}
function colorSlot() {
  if (tab === 'hair') return 'hair';
  return outfit[tab] ? tab : null;
}
// もっていない ふく（おみせで ためしぎ ちゅう）は ほぞん しない
function keepOutfit() { save.outfit = C.fixOutfit(outfit, save.owned); persist(); }

function afterChange() {
  keepOutfit();
  cells.forEach(paintCell);
  refreshUI();
}

function refreshUI() {
  [...$('tabs').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.slot === tab)));
  cells.forEach(c => { if (c.id) c.el.classList.toggle('on', isWorn(c.id)); else c.el.classList.toggle('on', !outfit[tab]); });
  // いろ
  const box = $('colors'); box.innerHTML = '';
  if (tab === 'hair') {
    for (const k of HAIR_KEYS) {
      const b = document.createElement('button'); b.style.background = HAIR_COLORS[k].c;
      if (outfit.hairColor === k) b.className = 'on';
      b.onclick = () => pickColor(k); box.appendChild(b);
    }
  } else {
    const slot = colorSlot();
    if (!slot) {
      const n = document.createElement('span'); n.className = 'note';
      n.textContent = (tab === 'top' || tab === 'bottom') && outfit.dress ? 'いまは ワンピースを きているよ' : (tab === 'dress' ? 'ワンピースを えらぶと うえと したが かわるよ' : '');
      box.appendChild(n);
    } else {
      const it = ITEM[outfit[slot].id], cs = C.colorsOf(it);
      if (cs.length <= 1) { const n = document.createElement('span'); n.className = 'note'; n.textContent = 'この ふくは いろが きまっているよ'; box.appendChild(n); }
      else for (const k of cs) {
        const b = document.createElement('button'); b.style.background = COLORS[k].c;
        if (outfit[slot].c === k) b.className = 'on';
        b.onclick = () => pickColor(k); box.appendChild(b);
      }
    }
  }
  // おみせ：ためしぎ ちゅうの ふくを かう ボタン
  if (mode === 'shop') {
    const t = trying && isWorn(trying) && !owns(trying) ? ITEM[trying] : null;
    const bb = $('buyBtn');
    bb.hidden = !t;
    if (t) { const ok = save.coins >= t.price; bb.textContent = ok ? `🪙${t.price} で かう` : `🪙${t.price} たりないよ`; bb.classList.toggle('short', !ok); }
  }
}

function buyTrying() {
  const t = trying;
  if (!t || owns(t)) return;
  if (!C.buy(save, t)) { sound.play('lock'); toast('コインが たりないよ　ショーで あつめよう'); return; }
  persist(); paintCoins();
  sound.play('gift'); flash();
  const { x, y, s } = girlPos();
  burst(x, y - 200 * s, 22, 'star');
  fx = { pose: 'cheer', until: T + 1.2, mouth: 'open' };
  toast(`${ITEM[t].name}を かったよ！`);
  trying = null; keepOutfit();
  buildGrid(); refreshUI();
}

function girlPos() {
  if (scene === 'dress') {
    const panelLeft = W - $('panel').offsetWidth - 12;
    const s = Math.min(H * 0.74 / 330, panelLeft * 0.85 / 190);
    return { x: panelLeft / 2, y: H * 0.95, s };
  }
  return { x: W / 2, y: H * 0.9, s: H * 0.6 / 330 };
}

function finishDress() {
  if (scene !== 'dress' || ended) return;
  ended = true; timerOn = false;
  $('panel').style.pointerEvents = 'none';
  sound.hurry(false);
  keepOutfit();
  startRunway(false);
}

// ---------- ランウェイ ----------
function startRunway(free) {
  scene = 'runway';
  show('tapLayer');
  run = {
    t: 0, free, flashes: [], cheer: 0, pose: null, poseT0: 0, msg: null,
    cues: [{ at: 2.6, pose: 'wave', res: null }, { at: 4.9, pose: 'spin', res: null }, { at: 7.3, pose: 'peace', res: null }],
  };
  parts = []; texts = [];
  sound.bgm('run');
  sound.play('cheer');
}
const RING = 1.3;
function runZ(t) { return Math.max(0, Math.min(1, (t - 0.6) / 6.7)); }
function runTap() {
  if (!run) return;
  const c = run.cues.find(q => !q.res && Math.abs(run.t - q.at) < 0.6);
  if (!c) return;
  const j = C.judgeTap(run.t - c.at);
  if (!j) return;
  resolveCue(c, j);
}
function resolveCue(c, j) {
  c.res = j;
  run.pose = c.pose; run.poseT0 = run.t;
  const { x, y, s } = runwayGirl();
  if (j === 'perfect') {
    sound.play('perfect'); run.cheer = 1;
    texts.push({ text: 'すてき！', x, y: y - 360 * s, t0: T, color: '#ff4f8b', big: true });
    burst(x, y - 180 * s, 18, 'star');
    run.flashes = [0, 2, 4, 5]; after(0.15, () => run && (run.flashes = [1, 3, 6])); after(0.3, () => run && (run.flashes = []));
  } else if (j === 'good') {
    sound.play('good'); run.cheer = Math.max(run.cheer, 0.6);
    texts.push({ text: 'いいね！', x, y: y - 360 * s, t0: T, color: '#ff9a3c', big: true });
    burst(x, y - 180 * s, 8, 'spark');
    run.flashes = [1, 4]; after(0.2, () => run && (run.flashes = []));
  } else {
    sound.play('miss');
    texts.push({ text: 'おしい！', x, y: y - 360 * s, t0: T, color: '#8aa0d0' });
  }
}
function runwayGirl() {
  const z = runZ(run.t);
  const base = H * 0.66 / 330;
  return { x: W / 2, y: H * (0.52 + 0.42 * z), s: base * (0.38 + 0.62 * z), z };
}
function updateRun(dt) {
  run.t += dt;
  run.cheer = Math.max(0, run.cheer - dt * 0.6);
  for (const c of run.cues) if (!c.res && run.t > c.at + C.WINDOW.good) resolveCue(c, 'miss');
  if (runZ(run.t) < 1 && Math.floor(run.t * 3.4) !== Math.floor((run.t - dt) * 3.4)) sound.play('step');
  if (run.t > 9.2 && run.cues.every(c => c.res)) {
    const r = run; run = null;
    if (r.free) startDress('free');
    else startResults(r.cues.map(c => c.res));
  }
}
function drawRun() {
  D.drawVenue(ctx, W, H, mode === 'show' ? venue() : 'star', T);
  D.drawRunway(ctx, W, H, T, { cheer: run.cheer, flash: run.flashes, crowd: false });
  // スポットライト
  const g0 = runwayGirl();
  const rg = ctx.createRadialGradient(g0.x, g0.y - 120 * g0.s, 10, g0.x, g0.y - 120 * g0.s, 260 * g0.s);
  rg.addColorStop(0, 'rgba(255,255,230,.35)'); rg.addColorStop(1, 'rgba(255,255,230,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // おんなのこ
  const { x, y, s, z } = g0;
  let pose = z < 1 ? 'walk' : 'hip', sx = null, back = false, wink = false, mouth = 'smile';
  const pt = run.t - run.poseT0;
  if (run.pose && (pt < 0.95 || run.pose === 'peace')) {
    pose = run.pose;
    if (pose === 'spin') { const a = Math.min(1, pt / 0.8) * Math.PI * 2; sx = Math.cos(a); back = sx < 0; sx = Math.max(0.12, Math.abs(sx)) * Math.sign(sx || 1); pose = 'idle'; }
    if (pose === 'peace') { wink = true; mouth = 'open'; }
    if (pose === 'wave') mouth = 'open';
  }
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 4, 50 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(160,60,110,.18)'; ctx.fill();
  ctx.scale(s, s);
  D.drawGirl(ctx, outfit, { pose, t: T, walkPh: run.t * 10.7, skin: save.skin, sx, back, wink, mouth, blink: T < blinkUntil });
  ctx.restore();
  // おきゃくさん（てまえ）
  drawCrowdFront();
  // ほしの あいず
  const cx = W * 0.82, cy = H * 0.42, R = Math.min(W, H) * 0.085;
  for (const c of run.cues) {
    const u = (run.t - (c.at - RING)) / RING;
    if (c.res || u < 0 || run.t > c.at + C.WINDOW.good) continue;
    const ring = R * (1 + 2.2 * Math.max(0, 1 - u));
    ctx.save();
    ctx.globalAlpha = Math.min(1, u * 3);
    D.starPath(ctx, cx, cy, R); ctx.fillStyle = '#ffd84f'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, ring, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = Math.abs(run.t - c.at) < C.WINDOW.good ? '#ff4f8b' : '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(R * 0.42)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(200,60,120,.6)'; ctx.shadowBlur = 8;
    ctx.fillText('タップ！', cx, cy + R * 1.65);
    ctx.restore();
  }
  // ポーズの まる
  ctx.save();
  run.cues.forEach((c, i) => {
    const px = W * 0.82 + (i - 1) * R * 0.9, py = H * 0.42 - R * 2.1;
    D.starPath(ctx, px, py, R * 0.3);
    ctx.fillStyle = c.res === 'perfect' ? '#ffd84f' : c.res === 'good' ? '#ffb36b' : c.res === 'miss' ? '#d8cce0' : 'rgba(255,255,255,.45)';
    ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
  });
  ctx.restore();
}
function drawCrowdFront() {
  // てまえの おきゃくさん（ペンライトを ふる）
  const n = Math.ceil(W / 70);
  for (let i = 0; i < n; i++) {
    const x = i * 70 + 20, k = i * 7;
    if (Math.abs(x - W / 2) < W * 0.2) continue;
    const y = H - 24 - Math.abs(Math.sin(T * (5 + (k % 3)) + k)) * (4 + run.cheer * 12);
    ctx.beginPath(); ctx.ellipse(x, y + 40, 30, 28, 0, Math.PI, Math.PI * 2); ctx.fillStyle = ['#ff8fc0', '#68b8ff', '#ffd84f', '#72d290', '#b791ff'][i % 5]; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.fillStyle = ['#453a4c', '#9b6542', '#f3c75c'][i % 3]; ctx.fill();
    if (i % 2 === 0) {
      const a = Math.sin(T * 6 + i) * 0.5;
      ctx.save(); ctx.translate(x + 22, y - 6); ctx.rotate(a);
      ctx.fillStyle = ['#ff8fc0', '#ffd84f', '#68b8ff'][i % 3]; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
      D.rr(ctx, -4, -34, 8, 30, 4); ctx.fill(); ctx.restore();
    }
    if (run.flashes.includes(i % 7)) D.sparkle(ctx, x, y - 30, 30, 'rgba(255,255,255,.95)');
  }
}

// ---------- けっか はっぴょう ----------
function startResults(poses) {
  scene = 'results'; attempt++;
  const th = themeKey;
  const score = C.scoreShow(outfit, th, poses);
  const totals = C.rivalTotals(stageIdx);
  const rivals = RIVALS.map((r, i) => ({
    ...r, total: totals[i], outfit: { ...C.rivalOutfit(th, stageIdx * 97 + i * 13 + attempt * 7 + Math.floor(Math.random() * 1000), stageIdx >= STAGES.length - 1 ? Infinity : 160 + stageIdx * 170), hair: r.hair, hairColor: r.hairColor },
  }));
  const rank = C.rankOf(score.total, totals);
  const got = C.applyResult(save, stageIdx, rank, score.total);
  C.addAlbum(save, { kind: 'show', outfit: JSON.parse(JSON.stringify(outfit)), theme: th, rank, total: score.total, skin: save.skin });
  persist();
  res = { t: 0, score, rivals, rank, got, judged: 0, total: false, podium: false, ranked: false, done: false, ev: [] };
  const ev = res.ev;
  ev.push({ at: 0.1, fn: () => sound.play('drumroll') });
  for (let i = 0; i < 3; i++) ev.push({ at: 1.8 + i * 1.4, fn: () => { res.judged = i + 1; res['jt' + i] = res.t; sound.play('card'); } });
  let at = 1.8 + 3 * 1.4;
  ev.push({ at, fn: () => { res.total = true; res.totalT = res.t; sound.play('nice'); } });
  at += 1.8;
  ev.push({ at, fn: () => { res.podium = true; res.podT = res.t; sound.play('drumroll'); } });
  at += 1.7;
  ev.push({ at, fn: () => { res.ranked = true; res.rankT = res.t; if (rank === 1) { sound.play('fanfare'); confetti(); } else sound.play('nice'); sound.play('cheer'); } });
  at += 1.8;
  ev.push({ at, fn: () => finishResults() });
  show('resUI');
  $('resBtns').hidden = true; $('skipHint').hidden = false;
  sound.bgm(null);
}
function skipResults() {
  if (!res || res.done) return;
  const next = res.ev.find(e => !e.ran);
  if (next) res.t = Math.max(res.t, next.at);
}
function finishResults() {
  res.done = true; $('skipHint').hidden = true;
  openReward();
}
function openReward() {
  const g = res.got, box = $('rewardItems'); box.innerHTML = '';
  $('rewardTitle').textContent = g.crown ? 'ファッション クイーンに なったよ！' : 'ごほうびの コイン！';
  const add = (html, i) => { const d = document.createElement('div'); d.className = 'gift'; d.style.animationDelay = i * 0.15 + 's'; d.innerHTML = html; box.appendChild(d); return d; };
  add(`<b class="coinBig">🪙 ＋${g.coins}</b><span>${res.rank}い ＋ コーデ ${res.score.total}てん</span>`, 0);
  if (g.newStage) { const st = STAGES[stageIdx + 1]; add(`<b class="stIc">${st.icon}</b><span>${st.name}に いけるよ！</span>`, 1); }
  if (g.crown) {
    const d = add('<canvas></canvas><span>クイーンの かんむり</span>', 2), cv = d.querySelector('canvas');
    requestAnimationFrame(() => { const r = cv.getBoundingClientRect(); cv.width = r.width * DPR; cv.height = r.height * DPR; D.drawThumb(cv.getContext('2d'), cv.width, cv.height, 'queen', null, { skin: save.skin, hairColor: outfit.hairColor }); });
  }
  $('rewardNote').textContent = save.coins >= 100 ? `いま 🪙${save.coins}　おみせで ふくが かえるかも！` : `いま 🪙${save.coins}`;
  show('resUI', 'reward');
  sound.play('gift');
}
function showResButtons() {
  show('resUI');
  $('resBtns').hidden = false; $('skipHint').hidden = true;
  const hasNext = res.rank === 1 && stageIdx + 1 <= save.stage && stageIdx < STAGES.length - 1;
  $('resNext').hidden = !hasNext;
  $('resAgain').className = hasNext ? 'chip' : 'big';
}
function confetti() {
  for (let i = 0; i < 110; i++) parts.push({ x: rand(0, W), y: rand(-H * 0.5, 0), vx: rand(-40, 40), vy: rand(90, 220), life: 0, max: rand(3, 5), kind: 'conf', color: ['#ff8fc0', '#ffd84f', '#68b8ff', '#72d290', '#b791ff', '#fff'][i % 6], size: rand(5, 10), rot: rand(0, 6), vr: rand(-6, 6) });
}
function updateResults(dt) {
  res.t += dt;
  for (const e of res.ev) if (!e.ran && res.t >= e.at) { e.ran = true; e.fn(); }
}
function label(text, x, y, size, color = '#fff', stroke = 'rgba(160,50,110,.85)') {
  ctx.font = `900 ${Math.round(size)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function bubble(text, x, y, size, maxW = Infinity) {
  ctx.font = `900 ${Math.round(size)}px ${FONT}`;
  const tw0 = ctx.measureText(text).width;
  if (tw0 + size * 1.2 > maxW) { size = Math.max(9, size * (maxW / (tw0 + size * 1.2))); ctx.font = `900 ${Math.round(size)}px ${FONT}`; }
  const w = ctx.measureText(text).width + size * 1.2, h = size * 1.7;
  D.rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = '#ffb6d0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#6b4560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
}
function drawResults() {
  D.drawVenue(ctx, W, H, venue(), T);
  D.drawRunway(ctx, W, H, T, { crowd: false });
  ctx.fillStyle = 'rgba(60,20,60,.25)'; ctx.fillRect(0, 0, W, H);
  if (!res.podium) drawJudging(); else drawPodiumView();
}
function drawJudging() {
  const sc = res.score;
  // あなた
  const s = H * 0.66 / 330, gx = W * 0.22, gy = H * 0.94;
  const good = res.total && sc.total >= 20;
  ctx.save(); ctx.translate(gx, gy); ctx.scale(s, s);
  D.drawGirl(ctx, outfit, { pose: res.total ? (good ? 'cheer' : 'hop') : 'idle', t: T, skin: save.skin, mouth: res.total ? 'open' : 'smile', blink: T < blinkUntil, wink: good });
  ctx.restore();
  // つくえ と しんさいん
  const tx = W * 0.44, tw = W * 0.54, ty = H * 0.7;
  const js = Math.min(H / 640, tw / 3 / 150);
  const vals = [sc.theme.card, sc.color.card, sc.pose];
  const comments = [C.catComment(sc.theme, themeKey), C.rabbitComment(sc.color), C.bearComment(sc.pose)];
  JUDGES.forEach((j, i) => {
    const x = tx + tw * (i + 0.5) / 3;
    const card = res.judged > i ? { v: vals[i], t: res.t - res['jt' + i] } : null;
    D.drawJudge(ctx, j.id, x, ty - 40 * js, js, T, card);
  });
  D.rr(ctx, tx, ty, tw, H * 0.2, 18); ctx.fillStyle = '#fff6fa'; ctx.fill(); ctx.strokeStyle = '#ff8fc0'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffd3e6'; ctx.fillRect(tx + 8, ty + 10, tw - 16, 8);
  JUDGES.forEach((j, i) => {
    const x = tx + tw * (i + 0.5) / 3;
    ctx.fillStyle = '#b48aa8'; ctx.font = `900 ${Math.round(H * 0.032)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['🐱 おだい', '🐰 いろ', '🐻 ポーズ'][i], x, ty + H * 0.06);
    if (res.judged > i) {
      bubble(comments[i], x, ty + H * 0.13, H * 0.03, tw / 3 - 10);
    }
  });
  if (res.total) {
    const u = Math.min(1, (res.t - res.totalT) * 4);
    const size = H * 0.1 * (0.6 + 0.4 * u + Math.max(0, 1 - u) * 0.3);
    ctx.save(); ctx.globalAlpha = u;
    D.starPath(ctx, W * 0.71, H * 0.17, H * 0.15, 10, 0.75, T * 0.5); ctx.fillStyle = '#ffd84f'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke();
    label(`${sc.total}てん`, W * 0.71, H * 0.175, size, '#fff', '#e0508c');
    ctx.restore();
  }
}
const PODIUM_X = { 1: 0.42, 2: 0.2, 3: 0.64, 4: 0.84 };
function drawPodiumView() {
  const entries = [{ name: 'あなた', total: res.score.total, outfit, skin: save.skin, me: true }, ...res.rivals.map(r => ({ name: r.name, total: r.total, outfit: r.outfit, skin: r.skin }))];
  // じゅんい（おなじ てんなら あなたが うえ）
  const sorted = entries.slice().sort((a, b) => b.total - a.total || (b.me ? 1 : 0) - (a.me ? 1 : 0));
  const pt = res.t - res.podT;
  sorted.forEach((e, i) => {
    const place = i + 1;
    const x = W * PODIUM_X[place], base = H * 0.68;
    const pw = Math.min(W * 0.17, H * 0.28);
    const shown = res.ranked;
    const ph = shown ? [0, 90, 60, 40, 22][place] * (H / 768) : 22 * (H / 768);
    D.rr(ctx, x - pw / 2, base - ph, pw, ph + H, 10);
    ctx.fillStyle = shown ? ['', '#ffd84f', '#e2e8f2', '#f2b886', '#eadcf2'][place] : '#f4e6ef'; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 3; ctx.stroke();
    if (shown) label(String(place), x, base - ph / 2 + 2, Math.max(18, ph * 0.55), '#fff', 'rgba(0,0,0,.18)');
    const s = H * 0.4 / 330 * (place === 1 && shown ? 1.1 : 1);
    const pose = shown ? (place === 1 ? 'cheer' : e.me ? 'hop' : 'idle') : 'idle';
    ctx.save(); ctx.translate(x, base - ph); ctx.scale(s, s);
    D.drawGirl(ctx, e.outfit, { pose, t: T + i, skin: e.skin, mouth: shown && place === 1 ? 'open' : 'smile', blink: T < blinkUntil && !e.me });
    ctx.restore();
    // なまえ と てん
    const show2 = pt > 0.3 + (3 - Math.min(3, i)) * 0.3;
    const ny = base + H * 0.05;
    ctx.font = `900 ${Math.round(H * 0.034)}px ${FONT}`;
    const nw = ctx.measureText(e.name).width + 24;
    D.rr(ctx, x - nw / 2, ny - H * 0.026, nw, H * 0.052, H * 0.026); ctx.fillStyle = e.me ? '#ff6fa8' : '#fff'; ctx.fill();
    ctx.fillStyle = e.me ? '#fff' : '#6b4560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.name, x, ny + 1);
    if (show2) bubble(`${e.total}てん`, x, ny + H * 0.068, H * 0.034);
  });
  if (res.ranked) {
    const u = Math.min(1, (res.t - res.rankT) * 3);
    const txt = { 1: '1い！ おめでとう！', 2: '2い！ すごい！', 3: '3い！ やったね！', 4: '4い！ つぎは きっと！' }[res.rank];
    ctx.save(); ctx.globalAlpha = u;
    label(txt, W / 2, H * 0.075, H * 0.07 * (0.7 + 0.3 * u), res.rank === 1 ? '#fff6a8' : '#fff');
    ctx.restore();
  } else {
    label('けっか はっぴょう！', W / 2, H * 0.075, H * 0.065);
  }
}

// ---------- つぶつぶ ----------
function burst(x, y, n, kind) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = rand(80, 260);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0, max: rand(0.6, 1.1), kind, color: ['#ffd84f', '#ff8fc0', '#fff', '#b791ff'][i % 4], size: rand(6, 13) });
  }
}
function updateParts(dt) {
  for (const p of parts) {
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'conf') { p.vx += Math.sin(p.life * 3 + p.rot) * 20 * dt; p.rot += p.vr * dt; }
    else { p.vy += 260 * dt; p.vx *= 0.98; }
  }
  parts = parts.filter(p => p.life < p.max && p.y < H + 40);
  texts = texts.filter(t => T - t.t0 < 1.3);
}
function drawParts() {
  for (const p of parts) {
    const a = Math.min(1, (p.max - p.life) * 3);
    ctx.globalAlpha = a;
    if (p.kind === 'star') { D.starPath(ctx, p.x, p.y, p.size); ctx.fillStyle = p.color; ctx.fill(); }
    else if (p.kind === 'heart') { D.heartPath(ctx, p.x, p.y, p.size * 0.8); ctx.fillStyle = '#ff8fc0'; ctx.fill(); }
    else if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore(); }
    else D.sparkle(ctx, p.x, p.y, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  for (const t of texts) {
    const u = (T - t.t0) / 1.3;
    ctx.globalAlpha = Math.min(1, (1 - u) * 3);
    label(t.text, t.x, t.y - u * 40, (t.big ? H * 0.075 : H * 0.055) * (u < 0.15 ? 0.7 + u * 2 : 1), '#fff', t.color);
  }
  ctx.globalAlpha = 1;
}

// ---------- かく ----------
function drawTitle() {
  D.drawVenue(ctx, W, H, 'star', T);
  D.drawRunway(ctx, W, H, T, { crowd: false });
  const k = Math.floor(T / 3) % TITLE_LOOKS.length;
  if (k !== titleLook) { titleLook = k; burst(W * 0.24, H * 0.5, 14, 'star'); }
  const s = H * 0.78 / 330;
  ctx.save(); ctx.translate(W * 0.24, H * 0.96); ctx.scale(s, s);
  const u = (T % 3) / 3;
  D.drawGirl(ctx, TITLE_LOOKS[k], { pose: u < 0.5 ? 'peace' : 'hip', t: T, wink: u < 0.5, mouth: 'open', skin: k % 3, blink: T < blinkUntil });
  ctx.restore();
}
function drawMap() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.6, '#ffe6f2'); g.addColorStop(1, '#ffd0e6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (const [x, y, r] of [[0.12, 0.12, 40], [0.5, 0.08, 52], [0.82, 0.15, 38]]) { const cx = ((x * W + T * 10) % (W + 200)) - 100; ctx.beginPath(); ctx.arc(cx, y * H, r, 0, 7); ctx.arc(cx + r, y * H + 8, r * 0.75, 0, 7); ctx.arc(cx - r, y * H + 10, r * 0.7, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffc6de'; ctx.beginPath(); ctx.ellipse(W * 0.3, H * 1.05, W * 0.5, H * 0.25, 0, 0, 7); ctx.ellipse(W * 0.8, H * 1.08, W * 0.45, H * 0.28, 0, 0, 7); ctx.fill();
  ctx.setLineDash([2, 18]); ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#fff';
  ctx.beginPath(); NODE_POS.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H))); ctx.stroke();
  ctx.setLineDash([]);
  // おんなのこ
  const now = Math.min(save.stage, STAGES.length - 1);
  const [nx, ny] = NODE_POS[now];
  const s = H * 0.3 / 330;
  const gx = nx * W + (now === STAGES.length - 1 ? -H * 0.2 : H * 0.18), gy = ny * H + H * 0.17;
  ctx.save(); ctx.translate(gx, gy); ctx.scale(s, s);
  D.drawGirl(ctx, outfit, { pose: 'hop', t: T * 0.5, skin: save.skin, mouth: 'open', blink: T < blinkUntil });
  ctx.restore();
}
function drawDress() {
  const { x, y, s } = girlPos();
  D.drawRoom(ctx, W, H, T, x, y, s);
  let pose = T < fx.until ? fx.pose : 'idle';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  D.drawGirl(ctx, outfit, { pose, t: T, skin: save.skin, mouth: T < fx.until ? fx.mouth : 'smile', blink: T < blinkUntil });
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now; T += dt;
  for (let i = later.length - 1; i >= 0; i--) if (T >= later[i].at) { const f = later[i].fn; later.splice(i, 1); f(); }
  if (T > blinkAt) { blinkUntil = T + 0.13; blinkAt = T + rand(2.2, 4.5); }
  // じかん
  if (scene === 'dress' && timerOn && !ended) {
    timeLeft -= dt;
    const sec = Math.ceil(Math.max(0, timeLeft));
    if (sec !== lastSec) {
      lastSec = sec; $('timeNum').textContent = sec;
      if (sec <= 10 && sec > 0) { sound.play('tick'); $('timer').classList.add('hurry'); sound.hurry(true); }
    }
    const p = Math.max(0, timeLeft / timeTotal);
    const tm = $('timer'); tm.style.setProperty('--p', p.toFixed(3)); tm.style.setProperty('--c', p > 0.5 ? '#6fd08c' : p > 0.2 ? '#ffc94f' : '#ff7f9e');
    if (timeLeft <= 0) {
      ended = true; timerOn = false; $('panel').style.pointerEvents = 'none';
      sound.play('whistle'); toast('じかん だよ！ ランウェイへ！', 1.6);
      after(1.4, () => { if (scene === 'dress') { keepOutfit(); sound.hurry(false); startRunway(false); } });
    }
  }
  if (scene === 'runway' && run) updateRun(dt);
  if (scene === 'results' && res) updateResults(dt);
  updateParts(dt);

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (scene === 'title') drawTitle();
  else if (scene === 'map') drawMap();
  else if (scene === 'intro') { D.drawVenue(ctx, W, H, venue(), T); D.drawRunway(ctx, W, H, T, { crowd: false }); }
  else if (scene === 'dress') drawDress();
  else if (scene === 'runway' && run) drawRun();
  else if (scene === 'results' && res) drawResults();
  drawParts();
  requestAnimationFrame(frame);
}

// ---------- アルバム・せってい ----------
function openAlbum() {
  const grid = $('albumGrid'); grid.innerHTML = '';
  const list = save.album.slice().reverse();
  $('albumEmpty').hidden = list.length > 0;
  show('map', 'album');
  for (const a of list) {
    const d = document.createElement('div'); d.className = 'photo';
    const cv = document.createElement('canvas'); const sp = document.createElement('span');
    sp.textContent = a.kind === 'photo' ? '📷' : `${THEMES[a.theme] ? THEMES[a.theme].icon : ''} ${{ 1: '🥇', 2: '🥈', 3: '🥉' }[a.rank] || ''} ${a.total}てん`;
    d.append(cv, sp); grid.appendChild(d);
    requestAnimationFrame(() => {
      const r = cv.getBoundingClientRect(); cv.width = r.width * DPR; cv.height = r.height * DPR;
      const x = cv.getContext('2d'); const s = cv.height * 0.9 / 340;
      x.translate(cv.width / 2, cv.height * 0.96); x.scale(s, s);
      D.drawGirl(x, a.outfit, { pose: 'idle', t: 0, skin: a.skin || 0 });
    });
  }
}
function openSettings() {
  const sb = $('soundBtn');
  const paint = () => {
    sb.textContent = save.sound ? '🔊 オン' : '🔈 オフ';
    $('timeBtns').innerHTML = '';
    TIME_CHOICES.forEach((t, i) => {
      const b = document.createElement('button'); b.className = 'chip' + (save.time === t ? ' on' : '');
      b.textContent = ['ふつう', 'ゆっくり', 'たっぷり'][i];
      b.onclick = () => { save.time = t; persist(); sound.play('tap'); paint(); };
      $('timeBtns').appendChild(b);
    });
    $('skinBtns').innerHTML = '';
    SKINS.forEach((sk, i) => {
      const b = document.createElement('button'); b.className = 'skin' + (save.skin === i ? ' on' : ''); b.style.background = sk.c;
      b.onclick = () => { save.skin = i; persist(); sound.play('tap'); paint(); };
      $('skinBtns').appendChild(b);
    });
  };
  sb.onclick = () => { save.sound = !save.sound; sound.setOn(save.sound); persist(); sound.play('tap'); paint(); };
  const rb = $('resetBtn'); rb.textContent = 'けす'; rb.dataset.armed = '';
  rb.onclick = () => {
    if (!rb.dataset.armed) { rb.dataset.armed = '1'; rb.textContent = 'ほんとうに けす？'; sound.play('lock'); return; }
    const keep = { sound: save.sound, time: save.time, skin: save.skin };
    save = { ...C.newSave(), ...keep }; persist(); outfit = save.outfit;
    toast('はじめからに したよ'); show('map'); goMap();
  };
  paint();
  show('map', 'settings');
}

// ---------- ボタン ----------
document.addEventListener('pointerdown', () => sound.unlock(), { capture: true });
$('playBtn').onclick = () => { sound.unlock(); sound.play('go'); goMap(); };
$('freeBtn').onclick = () => { sound.play('tap'); startDress('free'); };
$('albumBtn').onclick = () => { sound.play('tap'); openAlbum(); };
$('albumClose').onclick = () => { sound.play('tap'); show('map'); };
$('setBtn').onclick = () => { sound.play('tap'); openSettings(); };
$('setClose').onclick = () => { sound.play('tap'); goMap(); };
$('introBack').onclick = () => { sound.play('tap'); goMap(); };
$('introGo').onclick = () => startDress('show');
$('doneBtn').onclick = () => { sound.play('go'); finishDress(); };
$('walkBtn').onclick = () => { sound.play('go'); keepOutfit(); startRunway(true); };
$('photoBtn').onclick = () => {
  flash(); sound.play('flash');
  C.addAlbum(save, { kind: 'photo', outfit: JSON.parse(JSON.stringify(outfit)), skin: save.skin }); persist();
  fx = { pose: 'peace', until: T + 1.2, mouth: 'open' };
  toast('📷 アルバムに いれたよ');
};
$('freeBack').onclick = () => { sound.play('tap'); goMap(); };
$('shopBtn').onclick = () => { sound.play('tap'); startDress('shop'); };
$('buyBtn').onclick = () => buyTrying();
$('tapLayer').addEventListener('pointerdown', e => { e.preventDefault(); runTap(); });
$('resUI').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; skipResults(); });
$('resMap').onclick = () => { sound.play('tap'); res = null; goMap(); };
$('resAgain').onclick = () => { sound.play('tap'); res = null; openIntro(stageIdx); };
$('resNext').onclick = () => { sound.play('tap'); res = null; openIntro(stageIdx + 1); };
$('rewardOk').onclick = () => { sound.play('tap'); showResButtons(); };

// かいはつ よう：?scene=dress&stage=2&theme=hoshi&all=1 などで ためしに ひらける
const q = new URLSearchParams(location.search);
resize();
goTitle();
if (q.has('scene')) {
  const sc = q.get('scene'), i = Math.min(STAGES.length - 1, +q.get('stage') || 0);
  if (q.has('all')) { ITEMS.forEach(it => { if (!save.owned.includes(it.id)) save.owned.push(it.id); }); save.stage = STAGES.length - 1; }
  if (q.has('coins')) save.coins = +q.get('coins');
  stageIdx = i;
  if (THEMES[q.get('theme')]) themeKey = q.get('theme');
  if (sc === 'map') goMap();
  if (sc === 'intro') openIntro(i);
  if (sc === 'shop') startDress('shop');
  if (sc === 'dress') startDress(q.get('free') ? 'free' : 'show');
  if (sc === 'runway') { mode = 'show'; startRunway(false); }
  if (sc === 'results') { mode = 'show'; startResults(['perfect', 'good', 'perfect']); }
}
requestAnimationFrame(frame);
