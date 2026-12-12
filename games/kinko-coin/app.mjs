// きんこの 中の コインハンター：うごき・えんしゅつ・がめんの きりかえ
import * as C from './core.mjs';
import * as D from './draw.mjs';
import { Sound } from './audio.mjs';

const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const R = Math.random;
const rand = (a, b) => a + R() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Rounded Mplus 1c",sans-serif';

// ---------- ほぞん ----------
let save;
try { save = C.normalize(JSON.parse(localStorage.getItem(C.SAVE_KEY) || 'null')); } catch { save = C.newSave(); }
let hadSave = false;
try {
  hadSave = !!localStorage.getItem(C.SAVE_KEY);
  // バランスを かえる まえの 古い データは けす（さいしょから に なる）
  for (const k of C.OLD_KEYS) localStorage.removeItem(k);
} catch { /* なにも しない */ }
function persist() {
  save.seen = Date.now();
  try { localStorage.setItem(C.SAVE_KEY, JSON.stringify(save)); } catch { /* ほぞん できなくても あそべる */ }
}

const snd = new Sound();
snd.on = save.sound; snd.musicOn = save.music;

// ---------- がめん ----------
const cv = $('world'), ctx = cv.getContext('2d');
let cssW = 0, cssH = 0, dpr = 1, zoom = 1, tileCv = null;
// がしつ：2 きれい / 1 ふつう / 0 かるい。うごきが おもいと 自動で 下げる
let quality = save.lite ? 0 : 1;
const QDPR = [1, 1.5, 2];
const COIN_CAP = [150, 220, 260];
const PART_CAP = [160, 350, 600];
let vignetteCv = null, feverCv = null;
function resize() {
  cssW = window.innerWidth; cssH = window.innerHeight;
  dpr = Math.min(QDPR[quality], window.devicePixelRatio || 1);
  vignetteCv = makeVignette('0,0,0', 0.55, 0.35, 0.75);
  feverCv = makeVignette('255,190,40', 1, 0.4, 0.72);
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
  zoom = clamp(Math.min(cssH / 600, cssW / 980), 0.5, 1.6);
  tileCv = null; wallTop = null;
  if (gacha.active) sizeGacha();
}
window.addEventListener('resize', resize);
// がめんの ふちを くらく する 絵（ちいさく つくって ひきのばす）
function makeVignette(rgb, alpha, r0, r1) {
  const w = 160, h = Math.max(40, Math.round(160 * cssH / Math.max(1, cssW)));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * r0, w / 2, h / 2, Math.max(w, h) * r1);
  gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(1, `rgba(${rgb},${alpha})`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  return c;
}
// ひかりの すじ（1まいだけ つくって おく）
const beamCv = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 4;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.5, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 4);
  return c;
})();
// おもさを はかって、おそい ときは がしつを 下げる
const perf = { list: [], t: 0 };
function watchPerf(rawDt) {
  if (mode !== 'play' || document.hidden) return;
  perf.list.push(rawDt);
  perf.t += rawDt;
  if (perf.t < 2.5) return;
  const a = perf.list.slice().sort((x, y) => x - y);
  const med = a[a.length >> 1];
  perf.list = []; perf.t = 0;
  if (med > 0.024 && quality > 0) { quality--; resize(); }
}

// ---------- せかい ----------
const W = 1800, H = 1150, WALL = 64, TOPH = 260;
const FLOOR = { x0: WALL, x1: W - WALL, y0: TOPH, y1: H - WALL };
let room = C.roomInfo(save.room);
let coins = [], parts = [], texts = [], tokens = [], robots = [], guards = [], lamps = [], piles = [];
const hero = { x: 420, y: 720, vx: 0, vy: 0, fx: 0, fy: 1, walk: 0, blink: 0, bagFill: 0, bagLv: 0 };
const machine = { x: 250, y: 720, pulse: 0, label: 'ちょきん' };
const door = { x: W - 380, y: 132, open: 0, bolt: 0, dial: 0, big: false };
const cam = { x: 900, y: 600, shake: 0 };
let mode = 'title';
let t = 0, rainAcc = 0, megaT = 40, comboN = 0, comboT = 0, fever = 0, feverT = 0;
let machineAcc = 0, machineShowT = 0, textAgg = 0, textAggT = 0, robotAgg = 0, robotAggT = 0;
let depositing = 0, depositTotal = 0, depositShown = false, autoCool = 0;
let rateHist = [], rateAcc = 0, rateT = 0, rateShown = 0;
let dispMoney = save.money;
let cine = null; // とびらの えんしゅつ
let ending = null;
let fireworks = []; // がめんの 上の はなび

const cap = () => C.stats.bag(save.lv.bag);
const valueMul = () => C.stats.value(save.lv.value);
const feverMax = () => 90;

// ---------- へやに 入る ----------
function enterRoom(i, fresh) {
  save.room = i;
  room = C.roomInfo(i);
  door.big = i === C.LAST_ROOM;
  door.open = 0; door.bolt = 0; door.dial = 0;
  coins = []; parts = []; texts = []; tokens = [];
  hero.x = 420; hero.y = 760; hero.fx = 1; hero.fy = 0;
  machine.x = 250; machine.y = 740;
  cam.x = hero.x; cam.y = hero.y;
  tileCv = null; wallTop = null;
  // はじめから すこし コインを ちらばらせて おく
  for (let k = 0; k < 110; k++) spawnCoin(true);
  // けいびロボ
  guards = [];
  const ng = i === 0 ? 0 : Math.min(4, 1 + Math.floor(i / 2));
  for (let k = 0; k < ng; k++) guards.push({ x: rand(800, 1600), y: rand(500, 1000), tx: 0, ty: 0, seed: R() * 10, stun: 0, wait: 0 });
  guards.forEach(pickGuardTarget);
  // かべの ランプと コインの 山
  lamps = []; for (let x = 200; x < W; x += 340) lamps.push(x);
  piles = [];
  for (let k = 0; k < 7; k++) piles.push({ x: rand(120, W - 120), y: TOPH + rand(4, 20), s: rand(0.7, 1.2) });
  piles.push({ x: WALL + 40, y: H - WALL - 30, s: 1.3 }, { x: W - WALL - 50, y: H - WALL - 30, s: 1.4 }, { x: W - WALL - 60, y: TOPH + 70, s: 1.0 });
  piles.sort((a, b) => a.y - b.y);
  syncRobots(true);
  if (!fresh) persist();
}

function pickGuardTarget(g) { g.tx = rand(FLOOR.x0 + 300, FLOOR.x1 - 60); g.ty = rand(FLOOR.y0 + 60, FLOOR.y1 - 40); }

// ---------- コイン ----------
function spawnCoin(onFloor, opt = {}) {
  if (coins.length > COIN_CAP[quality] && !opt.force) return null;
  let tier = 0;
  const x0 = R();
  const w = C.TIER_W;
  if (x0 < w[2] * (feverT > 0 ? 2.5 : 1)) tier = 2; else if (x0 < w[2] + w[1] * (feverT > 0 ? 1.8 : 1)) tier = 1;
  if (opt.tier !== undefined) tier = opt.tier;
  let x, y, n = 0;
  do {
    x = opt.x ?? rand(FLOOR.x0 + 20, FLOOR.x1 - 20);
    y = opt.y ?? rand(FLOOR.y0 + 20, FLOOR.y1 - 16);
    n++;
  } while (opt.x === undefined && n < 8 && Math.hypot(x - machine.x, y - machine.y) < 130);
  const gold = feverT > 0;
  const c = {
    x, y, z: onFloor ? 0 : rand(320, 520), vz: 0, vx: opt.vx || 0, vy: opt.vy || 0, bounce: onFloor ? 2 : 0,
    tier, kind: room.coins[tier], val: opt.val ?? C.coinBase(room.index) * C.TIER_MUL[tier] * valueMul() * (gold ? 3 : 1),
    gold, spin: R() * TAU, spd: rand(2, 5), pull: null, ps: 0, mega: !!opt.mega, age: 0,
  };
  if (opt.vz) c.vz = opt.vz;
  if (opt.z !== undefined) c.z = opt.z;
  if (c.mega) c.kind = 'mega';
  coins.push(c);
  return c;
}

// ---------- ロボ ----------
function syncRobots(reset) {
  const ids = C.team(save);
  const old = new Map(robots.map(r => [r.id, r]));
  robots = ids.map((id, i) => {
    const o = old.get(id);
    const st = C.roboStats(id, save.robots[id], save.lv.robo);
    if (o && !reset) { o.st = st; o.lv = save.robots[id]; return o; }
    return { id, def: C.ROBO[id], lv: save.robots[id], st, x: machine.x + 60 + Math.cos(i) * 50, y: machine.y + Math.sin(i) * 50, target: null, retarget: 0, fx: 1, seed: i * 1.7, load: 0, loadVal: 0, pending: 0, home: false, idle: 0 };
  });
}

// ---------- 入力 ----------
const keys = new Set();
window.addEventListener('keydown', e => {
  keys.add(e.key.toLowerCase());
  if (mode === 'play' && e.key === ' ' && !$('doorBtn').hidden) $('doorBtn').click();
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
const stick = { id: null, bx: 0, by: 0, x: 0, y: 0, on: false };
cv.addEventListener('pointerdown', e => {
  snd.unlock();
  if (mode !== 'play' || stick.on) return;
  stick.id = e.pointerId; stick.on = true; stick.bx = stick.x = e.clientX; stick.by = stick.y = e.clientY;
  cv.setPointerCapture?.(e.pointerId);
});
cv.addEventListener('pointermove', e => { if (stick.on && e.pointerId === stick.id) { stick.x = e.clientX; stick.y = e.clientY; } });
const endStick = e => { if (e.pointerId === stick.id) { stick.on = false; stick.id = null; } };
cv.addEventListener('pointerup', endStick);
cv.addEventListener('pointercancel', endStick);

function inputVec() {
  let x = 0, y = 0;
  if (keys.has('arrowleft') || keys.has('a')) x -= 1;
  if (keys.has('arrowright') || keys.has('d')) x += 1;
  if (keys.has('arrowup') || keys.has('w')) y -= 1;
  if (keys.has('arrowdown') || keys.has('s')) y += 1;
  if (stick.on) {
    const dx = stick.x - stick.bx, dy = stick.y - stick.by, d = Math.hypot(dx, dy);
    const maxR = Math.max(40, cssH * 0.09);
    if (d > 6) { const k = Math.min(1, d / maxR); x = dx / d * k; y = dy / d * k; }
    if (d > maxR) { stick.bx = stick.x - dx / d * maxR; stick.by = stick.y - dy / d * maxR; }
  }
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  return [x, y];
}

// ---------- えんしゅつ ----------
function burst(x, y, n, opt = {}) {
  for (let i = 0; i < n && parts.length < PART_CAP[quality]; i++) {
    const a = R() * TAU, s = rand(opt.smin ?? 60, opt.smax ?? 260);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (opt.up || 0), g: opt.g ?? 300, life: 0, max: rand(0.4, opt.life || 0.9), size: rand(opt.size0 ?? 6, opt.size1 ?? 14), type: opt.type || 'spark', color: opt.color || null, hue: opt.hue ?? null });
  }
}
function addText(x, y, txt, opt = {}) {
  if (texts.length > 40) texts.shift();
  texts.push({ x, y, txt, life: 0, max: opt.max || 1.1, size: opt.size || 22, color: opt.color || '#fff', vy: opt.vy ?? -70, pop: 0 });
}
function shake(a) { cam.shake = Math.max(cam.shake, a); }

const bannerQ = [];
let bannerBusy = 0;
function banner(main, sub = '', sound = null) { bannerQ.push({ main, sub, sound }); }
function updateBanner(dt) {
  if (bannerBusy > 0) { bannerBusy -= dt; if (bannerBusy <= 0) $('banner').hidden = true; return; }
  const b = bannerQ.shift();
  if (!b) return;
  const el = $('banner');
  $('bannerMain').textContent = b.main; $('bannerSub').textContent = b.sub;
  el.hidden = false; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  bannerBusy = 2.6;
  if (b.sound) snd.play(b.sound);
}

// はなび（がめんの 上）
function firework(x, y, hue, n = 40) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R() * 0.2, s = rand(120, 420);
    fireworks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: rand(0.9, 1.6), hue: hue + rand(-20, 20), size: rand(3, 6) });
  }
}
function celebrate(power) {
  for (let i = 0; i < power; i++) setTimeout(() => {
    firework(rand(cssW * 0.15, cssW * 0.85), rand(cssH * 0.15, cssH * 0.55), R() * 360, 46);
    snd.play('boom');
  }, i * 260);
}

// ---------- お金が ふえた ----------
function gain(v) {
  if (!(v > 0)) return;
  C.addMoney(save, v);
  rateAcc += v;
  checkDigits();
}
function checkDigits() {
  const d = C.digits(save.money);
  if (d > save.maxDigits) {
    const prevUnit = save.maxUnit;
    save.maxDigits = d;
    const u = C.unitIndex(save.money);
    $('digits').classList.remove('up'); void $('digits').offsetWidth; $('digits').classList.add('up');
    if (u > prevUnit) {
      save.maxUnit = u;
      const [k, yomi] = C.UNITS[u - 1];
      banner(`${k} とっぱ!!`, `「${yomi}」の ケタに 入った！`, 'fanfare');
      celebrate(6 + Math.min(10, u));
      goldShower(80);
      if (k === '無量大数') banner('むりょうたいすう！', 'いちばん 大きな ケタに とうたつ！ すごすぎる！', 'fanfare');
    } else if (d >= 3) {
      banner(`ケタ アップ！`, `${d}ケタに なった！`, 'digit');
      celebrate(2);
    }
  }
}
// がめんの 上から 金の コインが ふる
let shower = [];
function goldShower(n) {
  for (let i = 0; i < n; i++) shower.push({ x: R() * cssW, y: -rand(20, cssH), vy: rand(250, 520), spin: R() * TAU, s: rand(14, 30), life: 0 });
}

// ---------- メインの うごき ----------
function update(dt) {
  t += dt;
  if (mode === 'play' || mode === 'door') save.playTime += dt;
  updateBanner(dt);
  updateFx(dt);
  if (mode === 'title') { updateTitle(dt); return; }
  if (mode === 'ending') { updateEnding(dt); return; }

  const busy = mode !== 'play' || !$('panel').hidden || gacha.active;
  // 主人公
  let [ix, iy] = busy ? [0, 0] : inputVec();
  const spd = C.stats.speed(save.lv.speed) * (feverT > 0 ? 1.15 : 1);
  hero.vx += (ix * spd - hero.vx) * Math.min(1, dt * 14);
  hero.vy += (iy * spd - hero.vy) * Math.min(1, dt * 14);
  hero.x += hero.vx * dt; hero.y += hero.vy * dt;
  hero.x = clamp(hero.x, FLOOR.x0 + 22, FLOOR.x1 - 22);
  hero.y = clamp(hero.y, FLOOR.y0 + 30, FLOOR.y1 - 22);
  // マシンに ぶつかる
  { const dx = hero.x - machine.x, dy = hero.y - (machine.y + 10), d = Math.hypot(dx, dy); if (d < 62 && d > 0) { hero.x = machine.x + dx / d * 62; hero.y = machine.y + 10 + dy / d * 62; } }
  const moving = Math.hypot(hero.vx, hero.vy) > 30;
  if (moving) { hero.walk += dt; if (Math.abs(ix) + Math.abs(iy) > 0.2) { hero.fx = ix; hero.fy = iy; } }
  if (moving && feverT > 0 && R() < (quality ? 0.6 : 0.2)) parts.push({ x: hero.x + rand(-8, 8), y: hero.y + 14, vx: 0, vy: -20, g: 0, life: 0, max: 0.5, size: rand(6, 12), type: 'rainbow', hue: (t * 300) % 360 });
  if (hero.blink > 0) hero.blink -= dt;
  hero.bagFill = save.bag / cap();
  hero.bagLv = save.lv.bag;

  // コインの 雨
  const rate = C.stats.rain(save.lv.rain) * (feverT > 0 ? 4 : 1);
  rainAcc += rate * dt;
  while (rainAcc >= 1) { rainAcc -= 1; spawnCoin(false); }
  // おおだまコイン
  megaT -= dt;
  if (megaT <= 0 && mode === 'play') {
    megaT = rand(45, 75);
    const c = spawnCoin(false, { mega: true, force: true, tier: 2, z: 900 });
    if (c) { c.val = C.coinBase(room.index) * valueMul() * 150; addText(c.x, c.y - 60, 'おおだまコイン！', { size: 30, color: '#ffe066', max: 2, vy: -30 }); snd.play('warp'); }
  }

  const magR = C.stats.magnet(save.lv.magnet) * (feverT > 0 ? 1.3 : 1);
  const full = save.bag >= cap();
  // コイン
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.age += dt; c.spin += dt * c.spd;
    if (c.z > 0 || c.vz) {
      c.vz -= 1500 * dt; c.z += c.vz * dt;
      if (c.z <= 0) {
        c.z = 0;
        if (c.bounce < 2) {
          c.vz = -c.vz * 0.32; c.bounce++;
          if (c.bounce === 1) {
            if (c.mega) { shake(10); snd.play('boom'); burst(c.x, c.y, 30, { color: '#ffe066', up: 80 }); }
            else if (c.tier === 2) snd.play('tick', 0, 0.05);
          }
        } else c.vz = 0;
      }
    }
    if (c.vx || c.vy) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= Math.pow(0.04, dt); c.vy *= Math.pow(0.04, dt);
      if (Math.abs(c.vx) + Math.abs(c.vy) < 5) c.vx = c.vy = 0;
      c.x = clamp(c.x, FLOOR.x0 + 10, FLOOR.x1 - 10); c.y = clamp(c.y, FLOOR.y0 + 10, FLOOR.y1 - 10);
    }
    if (c.z > 80 || c.age < 0.15) continue;
    // だれが すいこむ？
    if (!c.pull) {
      const dh = Math.hypot(hero.x - c.x, hero.y - c.y);
      if (dh < magR && (!full || c.mega)) c.pull = hero;
      else for (const r of robots) {
        if (r.home || r.load + r.pending >= r.st.carry) continue;
        if (Math.abs(r.x - c.x) < r.st.rad && Math.abs(r.y - c.y) < r.st.rad && Math.hypot(r.x - c.x, r.y - c.y) < r.st.rad) { c.pull = r; r.pending++; break; }
      }
      if (!c.pull) continue;
    }
    if (c.pull === hero && full && !c.mega) { c.pull = null; c.ps = 0; continue; }
    const p = c.pull;
    const dx = p.x - c.x, dy = (p.y - 6) - c.y, d = Math.hypot(dx, dy);
    c.ps = Math.min(1400, c.ps + 2600 * dt);
    const mv = Math.min(d, c.ps * dt);
    if (d > 0) { c.x += dx / d * mv; c.y += dy / d * mv; }
    if (c.z > 0) c.z = Math.max(0, c.z - 600 * dt);
    if (d < 20) {
      coins.splice(i, 1);
      if (p === hero) collectHero(c); else collectRobot(p, c);
    }
  }

  // オートてんそう
  if (autoCool > 0) autoCool -= dt;
  if (save.lv.auto && save.bag >= cap() && autoCool <= 0) {
    autoCool = 0.8;
    teleportBag();
  }

  // ちょきん
  if (!busy && save.bag > 0 && Math.hypot(hero.x - machine.x, hero.y - machine.y) < 115) startDeposit(false);
  updateTokens(dt);

  // コインマシン（なにも しなくても たまる）
  const mr = C.machineRate(save.lv.machine, room.index, save.lv.value);
  if (mr > 0) {
    machineAcc += mr * dt; machineShowT += dt;
    if (machineShowT >= 1) {
      machineShowT = 0;
      gain(machineAcc);
      addText(machine.x, machine.y - 90, '+' + C.fmtShort(machineAcc), { size: 18, color: '#9ff7b0', max: 1.2, vy: -50 });
      burst(machine.x, machine.y - 70, 4, { color: '#ffe066', smax: 120, up: 120, life: 0.7 });
      machine.pulse = Math.max(machine.pulse, 0.4);
      machineAcc = 0;
    }
  }
  machine.pulse = Math.max(0, machine.pulse - dt * 2.5);

  // ロボ
  for (const r of robots) updateRobot(r, dt);
  // けいびロボ
  for (const g of guards) updateGuard(g, dt);

  // コンボ
  if (comboT > 0) { comboT -= dt; if (comboT <= 0) comboN = 0; }
  if (textAggT > 0) { textAggT -= dt; if (textAggT <= 0 && textAgg > 0) { addText(hero.x + rand(-10, 10), hero.y - 64, '+' + C.fmtShort(textAgg), { size: 22, color: '#ffe066' }); textAgg = 0; } }
  // ゴールデンタイム
  if (feverT > 0) {
    feverT -= dt;
    if (feverT <= 0) { feverT = 0; snd.fever = false; }
  } else if (fever >= feverMax()) startFever();

  // おかね/びょう
  rateT += dt;
  if (rateT >= 0.5) {
    rateHist.push(rateAcc); rateAcc = 0; rateT = 0;
    if (rateHist.length > 8) rateHist.shift();
    rateShown = rateHist.reduce((a, b) => a + b, 0) / (rateHist.length * 0.5);
  }

  if (mode === 'door') updateCine(dt);
  updateCamera(dt);
}

function collectHero(c) {
  if (c.mega) { megaPop(c); return; }
  save.bag++; save.bagValue += c.val; save.coins++;
  comboN++; comboT = 1.3;
  if (feverT <= 0) fever = Math.min(feverMax(), fever + 1);
  textAgg += c.val; if (textAggT <= 0) textAggT = 0.18;
  snd.play('coin', comboN, 0.03);
  if (c.tier >= 1) { snd.play('big', 0, 0.08); burst(c.x, c.y - 10, c.tier === 2 ? 16 : 8, { color: c.gold ? '#ffe066' : null, up: 60 }); }
  parts.push({ x: c.x, y: c.y - 8, vx: 0, vy: 0, g: 0, life: 0, max: 0.35, size: 26 + c.tier * 10, type: 'ring' });
  burst(c.x, c.y - 8, 3, { smax: 140, life: 0.5, size0: 5, size1: 10 });
  if (comboN > 0 && comboN % 50 === 0) {
    addText(hero.x, hero.y - 100, `${comboN} コンボ！`, { size: 34, color: '#ff8ad8', max: 1.4, vy: -40 });
    snd.play('digit'); burst(hero.x, hero.y - 40, 30, { type: 'rainbow', up: 100 });
    gain(c.val * comboN * 0.5);
  }
  if (save.tut === 0 && save.coins >= 5) save.tut = 1;
}

// ロボは コインを せおって、いっぱいに なったら ちょきんマシンへ はこぶ
function collectRobot(r, c) {
  r.pending = Math.max(0, r.pending - 1);
  if (c.mega) { megaPop(c); return; }
  r.load++; r.loadVal += c.val * r.st.mul;
  if (feverT <= 0) fever = Math.min(feverMax(), fever + 0.25);
  burst(c.x, c.y - 8, 2, { smax: 100, life: 0.4, size0: 4, size1: 8, color: r.def.color });
  if (c.tier >= 1) snd.play('tick', 0, 0.06);
  if (r.load >= r.st.carry) { r.home = true; r.target = null; }
}
function roboDeposit(r) {
  const v = r.loadVal;
  gain(v);
  addText(r.x, r.y - 44, '+' + C.fmtShort(v), { size: 17, color: '#bff4ff', max: 1 });
  burst(machine.x, machine.y - 40, 4, { color: r.def.color, up: 120, smax: 140, life: 0.6 });
  machine.pulse = Math.max(machine.pulse, 0.6);
  snd.play('tick', 0, 0.04);
  r.load = 0; r.loadVal = 0; r.home = false; r.idle = 0;
}

function megaPop(c) {
  gain(c.val);
  shake(16);
  snd.play('mega');
  burst(c.x, c.y - 20, 60, { color: '#ffe066', up: 200, smax: 420, life: 1.2, size1: 18 });
  burst(c.x, c.y - 20, 30, { type: 'rainbow', up: 120, smax: 300 });
  addText(c.x, c.y - 80, '+' + C.fmtShort(c.val), { size: 40, color: '#ffe066', max: 1.8, vy: -50 });
  for (let k = 0; k < 40; k++) {
    const a = R() * TAU, s = rand(200, 650);
    spawnCoin(false, { force: true, x: c.x, y: c.y, z: 10, vz: rand(400, 800), vx: Math.cos(a) * s, vy: Math.sin(a) * s, tier: R() < 0.2 ? 1 : 0 });
  }
}

function startFever() {
  feverT = C.stats.fever(save.lv.fever); fever = 0;
  snd.fever = true;
  snd.play('fever');
  banner('ゴールデンタイム！', 'コインが いっぱい ふってくる！');
  goldShower(60); shake(8);
}

// ---------- ちょきん ----------
function startDeposit(auto) {
  const n = Math.min(36, Math.max(4, save.bag));
  const total = save.bagValue;
  const each = total / n;
  for (let k = 0; k < n; k++) {
    tokens.push({
      sx: hero.x + rand(-10, 10), sy: hero.y - 20, x: hero.x, y: hero.y, tx: machine.x + rand(-14, 14), ty: machine.y - 10,
      t: -k * (auto ? 0.015 : 0.03), dur: auto ? 0.45 : rand(0.35, 0.5), val: each, kind: room.coins[k % 9 === 0 ? 1 : 0], arc: auto ? 260 : rand(80, 160), last: k === n - 1,
    });
  }
  depositing += n; depositTotal += total; depositShown = false;
  save.bag = 0; save.bagValue = 0;
  if (save.tut === 1) save.tut = 2;
}
function teleportBag() {
  for (let k = 0; k < 18; k++) parts.push({ x: hero.x + rand(-20, 20), y: hero.y - rand(0, 80), vx: 0, vy: -rand(200, 500), g: 0, life: 0, max: rand(0.4, 0.8), size: rand(8, 16), type: 'spark', color: '#7ff4ff' });
  addText(hero.x, hero.y - 80, 'てんそう！', { size: 24, color: '#7ff4ff' });
  snd.play('warp', 0, 0.3);
  startDeposit(true);
}
function updateTokens(dt) {
  for (let i = tokens.length - 1; i >= 0; i--) {
    const k = tokens[i];
    k.t += dt;
    if (k.t < 0) { k.x = hero.x; k.y = hero.y - 20; k.sx = k.x; k.sy = k.y; continue; }
    const p = Math.min(1, k.t / k.dur);
    const e = p * p * (3 - 2 * p);
    k.x = k.sx + (k.tx - k.sx) * e; k.y = k.sy + (k.ty - k.sy) * e - Math.sin(p * Math.PI) * k.arc;
    if (p >= 1) {
      tokens.splice(i, 1);
      gain(k.val);
      machine.pulse = 1;
      depositing--;
      snd.play('tick', 0, 0.025);
      burst(machine.x, machine.y - 30, 2, { color: '#ffe066', up: 140, smax: 160, life: 0.6 });
      if (depositing <= 0) finishDeposit();
    }
  }
}
function finishDeposit() {
  depositing = 0;
  const v = depositTotal; depositTotal = 0;
  const big = clamp(Math.log10(Math.max(1, v / C.coinBase(room.index))) / 3, 0, 1);
  snd.play('deposit', big);
  setTimeout(() => snd.play('kaching'), 120);
  addText(machine.x, machine.y - 120, '+' + C.fmtShort(v), { size: 30 + big * 16, color: '#ffe066', max: 1.6, vy: -55 });
  burst(machine.x, machine.y - 60, 20 + Math.round(big * 30), { color: '#ffe066', up: 300, smax: 320, life: 1.1, size1: 16 });
  parts.push({ x: machine.x, y: machine.y - 20, vx: 0, vy: 0, g: 0, life: 0, max: 0.5, size: 160, type: 'ring' });
  shake(4 + big * 8);
}

// ---------- ロボと けいびロボ ----------
function updateRobot(r, dt) {
  r.retarget -= dt;
  let tx, ty;
  if (r.home) {
    tx = machine.x + 40; ty = machine.y + 30;
    if (Math.hypot(tx - r.x, ty - r.y) < 50) roboDeposit(r);
  } else {
    if (!r.target || r.retarget <= 0 || r.target.pull || !coins.includes(r.target)) {
      r.retarget = 0.6;
      let best = null, bd = Infinity;
      for (const c of coins) {
        if (c.z > 120 || c.pull) continue;
        const d = Math.abs(c.x - r.x) + Math.abs(c.y - r.y);
        if (d * (c.tier ? 0.6 : 1) >= bd) continue;
        if (robots.some(o => o !== r && o.target === c)) continue;
        bd = d * (c.tier ? 0.6 : 1); best = c;
      }
      r.target = best;
    }
    if (r.target) { tx = r.target.x; ty = r.target.y; }
    else {
      // コインが ない ときは、もっている ぶんを はこぶ
      r.idle += dt;
      if (r.load > 0 && r.idle > 2) r.home = true;
      const a = t * 0.8 + r.seed; tx = hero.x + Math.cos(a) * 90; ty = hero.y + Math.sin(a) * 60;
    }
  }
  const dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy);
  const sp = r.st.spd * (feverT > 0 ? 1.3 : 1);
  if (d > 2) { const m = Math.min(d, sp * dt); r.x += dx / d * m; r.y += dy / d * m; if (Math.abs(dx) > 4) r.fx = dx; }
  r.x = clamp(r.x, FLOOR.x0, FLOOR.x1); r.y = clamp(r.y, FLOOR.y0, FLOOR.y1);
  if (quality > 0 && r.def.r >= 2 && R() < dt * 12) parts.push({ x: r.x + rand(-6, 6), y: r.y + 2, vx: 0, vy: 10, g: 0, life: 0, max: 0.4, size: rand(5, 9), type: r.def.r >= 4 ? 'rainbow' : 'spark', color: r.def.color, hue: (t * 200) % 360 });
}

function updateGuard(g, dt) {
  if (g.stun > 0) { g.stun -= dt; return; }
  if (g.wait > 0) { g.wait -= dt; return; }
  const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy);
  const sp = Math.min(120, 70 + room.index * 4);
  if (d < 6) { pickGuardTarget(g); g.wait = rand(0.3, 1.2); return; }
  g.x += dx / d * sp * dt; g.y += dy / d * sp * dt;
  // ぶつかったら ふくろの コインが こぼれる
  if (mode === 'play' && hero.blink <= 0 && Math.hypot(hero.x - g.x, hero.y - g.y) < 40) {
    hero.blink = 2; g.stun = 1.2;
    const ax = hero.x - g.x, ay = hero.y - g.y, al = Math.hypot(ax, ay) || 1;
    hero.vx = ax / al * 700; hero.vy = ay / al * 700;
    snd.play('spill');
    shake(6);
    if (save.bag > 0) {
      const lose = Math.max(1, Math.floor(save.bag * 0.3));
      const v = save.bagValue * lose / save.bag;
      save.bag -= lose; save.bagValue -= v;
      const n = Math.min(16, lose);
      for (let k = 0; k < n; k++) {
        const a = R() * TAU, s = rand(200, 420);
        const c = spawnCoin(false, { force: true, x: hero.x, y: hero.y, z: 10, vz: rand(300, 600), vx: Math.cos(a) * s, vy: Math.sin(a) * s, tier: 0, val: v / n });
        if (c) c.age = -0.6;
      }
      addText(hero.x, hero.y - 70, 'こぼれた！ ひろって！', { size: 20, color: '#ffb3b3' });
    }
  }
}

// ---------- カメラ ----------
function updateCamera(dt) {
  let fx = hero.x, fy = hero.y - 30;
  if (cine) { fx = (hero.x + door.x) / 2; fy = door.y + 150; }
  cam.x += (fx - cam.x) * Math.min(1, dt * 6);
  cam.y += (fy - cam.y) * Math.min(1, dt * 6);
  const vw = cssW / zoom, vh = cssH / zoom;
  cam.x = vw >= W ? W / 2 : clamp(cam.x, vw / 2, W - vw / 2);
  cam.y = vh >= H ? H / 2 : clamp(cam.y, vh / 2, H - vh / 2);
  cam.shake = Math.max(0, cam.shake - dt * 30);
}

// ---------- パーティクルなど ----------
function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life += dt;
    if (p.life >= p.max) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97;
  }
  for (let i = texts.length - 1; i >= 0; i--) {
    const k = texts[i];
    k.life += dt; k.y += k.vy * dt; k.vy *= 0.96;
    if (k.life >= k.max) texts.splice(i, 1);
  }
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.life += dt; f.vy += 160 * dt; f.vx *= 0.97; f.vy *= 0.97; f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.life >= f.max) fireworks.splice(i, 1);
  }
  for (let i = shower.length - 1; i >= 0; i--) {
    const s = shower[i];
    s.y += s.vy * dt; s.spin += dt * 6;
    if (s.y > cssH + 40) shower.splice(i, 1);
  }
}

// ---------- とびらの えんしゅつ ----------
function openDoor() {
  const cost = C.doorCost(room.index);
  if (save.money < cost || mode !== 'play') { snd.play('no'); return; }
  save.money -= cost;
  dispMoney = save.money;
  mode = 'door';
  cine = { t: 0, stage: 0 };
  $('doorBtn').hidden = true;
  snd.play('dial');
  persist();
}
function updateCine(dt) {
  cine.t += dt;
  const ct = cine.t;
  if (ct < 1.1) door.dial += dt * (8 - ct * 5);
  if (ct >= 1.1 && cine.stage === 0) { cine.stage = 1; snd.play('clunk'); shake(6); }
  if (ct >= 1.1) door.bolt = Math.min(1, (ct - 1.1) / 0.4);
  if (ct >= 1.6 && cine.stage === 1) { cine.stage = 2; snd.play('rumble', 1.4); }
  if (ct >= 1.6) { door.open = Math.min(1, (ct - 1.6) / 1.1); shake(3); if (R() < 0.5) burst(door.x + rand(-100, 100), door.y + rand(-60, 100), 2, { color: '#fff6c0', up: 50 }); }
  if (ct >= 3.0 && cine.stage === 2) {
    cine.stage = 3;
    cine = null;
    if (room.index === C.LAST_ROOM && !save.escaped) startEnding();
    else {
      const wasLast = room.index === C.LAST_ROOM;
      enterRoom(room.index + 1);
      mode = 'play';
      snd.play('fanfare');
      flash = 1;
      if (wasLast) banner('ひみつの ちか金庫', room.title);
      else banner(room.title, room.deep ? `コインの ねだんが 100倍！` : `コインの ねだんが 10倍！`);
      goldShower(40);
      if (save.tut === 4) save.tut = 5;
    }
  }
}
let flash = 0;

// ---------- エンディング ----------
function startEnding() {
  mode = 'ending';
  ending = { t: 0, stage: 0, hx: -0.1, jumps: [] };
  flash = 1;
  $('hud').hidden = true; $('fever').hidden = true; $('tip').hidden = true; $('doorBtn').hidden = true;
  $('ending').hidden = false; $('eTitle').textContent = ''; $('eStats').textContent = ''; $('eBtn').hidden = true;
  snd.fever = true;
  snd.play('fanfare');
}
function updateEnding(dt) {
  const e = ending;
  e.t += dt;
  if (e.t > 2.2 && e.stage === 0) {
    e.stage = 1;
    const el = $('eTitle'); el.textContent = 'だっしゅつ せいこう！'; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    celebrate(10); goldShower(120); snd.play('fanfare');
  }
  if (e.t > 4.5 && e.stage === 1) {
    e.stage = 2;
    const mins = Math.max(1, Math.round(save.playTime / 60));
    $('eStats').innerHTML = `あつめた お金：${C.fmt(save.total)}<br>あそんだ 時間：${mins}分<br>なかまの ロボ：${Object.keys(save.robots).length}たい`;
  }
  if (e.t > 6.5 && e.stage === 2) {
    e.stage = 3;
    $('eTitle').innerHTML = 'だっしゅつ せいこう！<br><span style="font-size:.4em">…でも 金庫の 下に ひみつの かいだんが！？</span>';
    $('eBtn').hidden = false;
  }
  if (R() < dt * 2) firework(rand(cssW * 0.1, cssW * 0.9), rand(cssH * 0.1, cssH * 0.45), R() * 360, 36);
}
$('eBtn').addEventListener('click', () => {
  snd.play('tap');
  save.escaped = true; save.escapes++;
  $('ending').hidden = true;
  $('hud').hidden = false; $('fever').hidden = false;
  snd.fever = false;
  enterRoom(C.LAST_ROOM + 1);
  mode = 'play';
  flash = 1;
  banner('ひみつの ちか金庫', 'ここからは どこまでも つづく！ めざせ 無量大数！', 'fanfare');
});

// ---------- タイトル ----------
let titleCoins = [];
function updateTitle(dt) {
  if (titleCoins.length < 60 && R() < dt * 30) titleCoins.push({ x: R() * cssW, y: -30, vy: rand(80, 220), spin: R() * TAU, s: rand(16, 34), k: ['gold', 'silver', 'copper', 'ruby', 'diamond', 'bill'][Math.floor(R() * 6)] });
  for (let i = titleCoins.length - 1; i >= 0; i--) { const c = titleCoins[i]; c.y += c.vy * dt; c.spin += dt * 3; if (c.y > cssH + 40) titleCoins.splice(i, 1); }
}

// ---------- かく ----------
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (mode === 'title') { drawTitle(); return; }
  if (mode === 'ending') { drawEnding(); drawScreenFx(); return; }
  const sx = (R() - 0.5) * cam.shake, sy = (R() - 0.5) * cam.shake;
  const left = cam.x - cssW / zoom / 2 + sx, top = cam.y - cssH / zoom / 2 + sy;
  ctx.fillStyle = '#07060c'; ctx.fillRect(0, 0, cv.width, cv.height);
  drawFloor(left, top);
  const k = zoom * dpr;
  ctx.setTransform(k, 0, 0, k, -left * k, -top * k);
  view.l = left - 70; view.t = top - 70; view.r = left + cssW / zoom + 70; view.b = top + cssH / zoom + 90;
  drawWalls(left, top);
  // ランプの ひかり
  if (quality > 0 && top < TOPH + 280) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = D.glowSprite(D.hsl(room.hue, 80, 70, 1));
    for (const lx of lamps) { if (lx + 220 < view.l || lx - 220 > view.r) continue; ctx.globalAlpha = 0.22; ctx.drawImage(lg, lx - 220, TOPH - 60, 440, 340); }
    ctx.restore();
  }
  // ちょきんマシンの まわり
  D.drawMachine(ctx, machine, t, room.hue, room.deep);
  // じしゃくの わ
  drawMagnetRing();
  // コインの かげ と コイン（がめんの 外は かかない）
  const shd = D.shadowSprite();
  const ps = k;
  for (const c of coins) {
    if (c.x < view.l || c.x > view.r || c.y < view.t || c.y - c.z > view.b) { c.vis = false; continue; }
    c.vis = true;
    const s = (D.COIN_SIZE[c.kind] || 26) * 0.42 * (1 - Math.min(0.6, c.z / 800));
    ctx.drawImage(shd, c.x - s, c.y + 4 - s * 0.42, s * 2, s * 0.84);
  }
  for (const c of coins) if (c.vis) drawCoin(c, ps);
  // 人・ロボ・けいび を y の じゅんに
  const ents = [{ y: hero.y, f: () => D.drawHero(ctx, hero, t) }];
  for (const r of robots) if (inView(r.x, r.y)) ents.push({ y: r.y, f: () => drawRobotWithLoad(r, ps) });
  for (const g of guards) if (inView(g.x, g.y)) ents.push({ y: g.y, f: () => D.drawGuard(ctx, g, t) });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  // ちょきんに とんでいく コイン
  for (const tk of tokens) {
    if (tk.t < 0) continue;
    const s = D.coinSprite(tk.kind, room.hue, ps);
    ctx.drawImage(s.cv, tk.x - s.w / 2, tk.y - s.h / 2, s.w, s.h);
  }
  drawParts();
  drawTexts();
  drawCombo();
  drawScreenFx();
}

const view = { l: 0, t: 0, r: 0, b: 0 };
const inView = (x, y) => x > view.l && x < view.r && y > view.t && y < view.b;
// ロボと、せおっている コイン
function drawRobotWithLoad(r, ps) {
  const sc = 1 + r.def.r * 0.06;
  D.drawRobot(ctx, r.def, r.x, r.y, sc, t, { fx: r.fx, seed: r.seed });
  if (r.load > 0) {
    const sp = D.coinSprite(room.coins[0], room.hue, ps);
    const n = Math.min(6, r.load);
    for (let i = 0; i < n; i++) ctx.drawImage(sp.cv, r.x - 10 + (i % 2) * 4, r.y - 46 * sc - i * 6, 20, 20 * sp.h / sp.w);
    if (r.home) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('はこぶよ', r.x, r.y - 58 * sc - n * 6, 12, '#bff4ff'); }
  }
}

function drawFloor(left, top) {
  const k = zoom * dpr;
  if (!tileCv) tileCv = D.floorTile(room.hue, room.deep, k);
  const T = D.TILE;
  const vx0 = Math.max(FLOOR.x0, left), vy0 = Math.max(FLOOR.y0 - 40, top);
  const vx1 = Math.min(FLOOR.x1, left + cssW / zoom), vy1 = Math.min(FLOOR.y1, top + cssH / zoom);
  if (vx1 <= vx0 || vy1 <= vy0) return;
  ctx.save();
  ctx.beginPath(); ctx.rect((vx0 - left) * k, (vy0 - top) * k, (vx1 - vx0) * k, (vy1 - vy0) * k); ctx.clip();
  for (let wx = Math.floor(vx0 / T) * T; wx < vx1; wx += T) {
    for (let wy = Math.floor(vy0 / T) * T; wy < vy1; wy += T) {
      const px = Math.round((wx - left) * k), py = Math.round((wy - top) * k);
      const pw = Math.round((wx + T - left) * k) - px, ph = Math.round((wy + T - top) * k) - py;
      ctx.drawImage(tileCv, px, py, pw, ph);
    }
  }
  ctx.restore();
}

// かべは へやに 入った ときに 1回だけ かいて おく（まいかい かくと おもい）
let wallTop = null, wallBottom = null;
function buildWalls() {
  const k = zoom * dpr;
  const hue = room.hue, deep = room.deep;
  const s = deep ? 40 : 22;
  // おくの かべ（正面）
  wallTop = document.createElement('canvas');
  wallTop.width = Math.ceil(W * k); wallTop.height = Math.ceil((TOPH + 36) * k);
  let g = wallTop.getContext('2d');
  g.scale(k, k);
  const gr = g.createLinearGradient(0, 0, 0, TOPH);
  gr.addColorStop(0, D.hsl(hue, s, 10)); gr.addColorStop(0.7, D.hsl(hue, s, 24)); gr.addColorStop(1, D.hsl(hue, s, 16));
  g.fillStyle = gr; g.fillRect(0, 0, W, TOPH);
  g.strokeStyle = D.hsl(hue, s, 32, 0.6); g.lineWidth = 3;
  for (let y = 40; y < TOPH; y += 55) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = D.hsl(hue, s, 45, 0.7);
  for (let y = 40; y < TOPH; y += 55) for (let x = 30; x < W; x += 90) { g.beginPath(); g.arc(x, y + 6, 3, 0, TAU); g.fill(); }
  for (let x = 80; x < W - 80; x += 520) {
    if (Math.abs(x + 160 - door.x) < 300) continue;
    g.fillStyle = D.hsl(hue, s, 8, 0.8); D.rr(g, x, 70, 320, 120, 10); g.fill();
    g.fillStyle = D.hsl(hue, s, 35); g.fillRect(x, 128, 320, 8); g.fillRect(x, 186, 320, 8);
    const sp = D.coinSprite(room.coins[1], hue, k);
    for (let i = 0; i < 6; i++) {
      D.drawPile(g, x + 30 + i * 52, 124, 0.45, hue, deep ? 'deep' : 'gold');
      g.drawImage(sp.cv, x + 14 + i * 52, 150, 32, 32);
    }
  }
  for (const lx of lamps) {
    g.fillStyle = '#2a2a33'; g.fillRect(lx - 4, 0, 8, 26);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(D.glowSprite('rgba(255,240,180,1)'), lx - 40, -10, 80, 80); g.restore();
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(lx, 30, 10, 0, TAU); g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.5)'; D.rr(g, 120, 205, 300, 40, 12); g.fill();
  g.fillStyle = '#ffe066'; g.font = `900 22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(room.title, 270, 226);
  const eg = g.createLinearGradient(0, TOPH - 6, 0, TOPH + 30);
  eg.addColorStop(0, 'rgba(0,0,0,.6)'); eg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = eg; g.fillRect(WALL, TOPH - 6, W - 2 * WALL, 36);
  // 下の かべ
  wallBottom = document.createElement('canvas');
  wallBottom.width = Math.ceil(W * k); wallBottom.height = Math.ceil(WALL * k);
  g = wallBottom.getContext('2d');
  g.scale(k, k);
  g.fillStyle = D.hsl(hue, s, 14); g.fillRect(0, 0, W, WALL);
  g.fillStyle = D.hsl(hue, s, 30); g.fillRect(WALL - 6, 0, W - 2 * WALL + 12, 6);
  g.fillStyle = '#ffd34a';
  for (let x = WALL; x < W - WALL; x += 60) { g.save(); g.translate(x, 22); g.rotate(-0.6); g.fillRect(-4, -14, 20, 28); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 40, W, WALL);
}

function drawWalls(left, top) {
  const hue = room.hue, s = room.deep ? 40 : 22;
  if (!wallTop) buildWalls();
  if (top < TOPH + 36) ctx.drawImage(wallTop, 0, 0, W, TOPH + 36);
  if (view.b > H - WALL) ctx.drawImage(wallBottom, 0, H - WALL, W, WALL);
  // 左右の かべ
  ctx.fillStyle = D.hsl(hue, s, 14);
  if (left < WALL) ctx.fillRect(0, TOPH, WALL, H - TOPH - WALL);
  if (view.r > W - WALL) ctx.fillRect(W - WALL, TOPH, WALL, H - TOPH - WALL);
  ctx.fillStyle = D.hsl(hue, s, 30);
  if (left < WALL) ctx.fillRect(WALL - 6, TOPH, 6, H - TOPH - WALL);
  if (view.r > W - WALL) ctx.fillRect(W - WALL, TOPH, 6, H - TOPH - WALL);
  // とびら（うごくので まいかい かく）
  if (top < door.y + 170 && view.r > door.x - 170 && view.l < door.x + 170) {
    const ready = save.money >= C.doorCost(room.index);
    D.drawDoor(ctx, door, t, ready, hue);
    if (door.open > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = door.open;
      ctx.drawImage(D.glowSprite('rgba(255,250,220,1)'), door.x - 300, door.y - 220, 600, 600);
      ctx.restore();
    }
  }
  // ゆかの コインの 山
  for (const p of piles) {
    if (!inView(p.x, p.y)) continue;
    const sp = D.pileSprite(hue, room.deep ? 'deep' : 'gold', zoom * dpr);
    ctx.drawImage(sp.cv, p.x - sp.w * p.s / 2, p.y - sp.h * p.s * 0.75, sp.w * p.s, sp.h * p.s);
  }
}

function drawMagnetRing() {
  const r = C.stats.magnet(save.lv.magnet) * (feverT > 0 ? 1.3 : 1);
  const full = save.bag >= cap();
  ctx.save();
  ctx.translate(hero.x, hero.y + 8);
  ctx.scale(1, 0.62);
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
  const col = full ? '255,90,90' : feverT > 0 ? '255,220,80' : '120,220,255';
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.85, `rgba(${col},.08)`); g.addColorStop(1, `rgba(${col},.22)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${col},.55)`; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 40;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.restore();
}

function drawCoin(c, ps) {
  const s = D.coinSprite(c.kind, room.hue, ps);
  const flatKinds = c.kind === 'bill' || c.kind === 'bundle' || c.kind === 'bar' || c.kind === 'bars' || c.kind === 'bag';
  const sx = flatKinds ? 1 : Math.abs(Math.cos(c.spin)) * 0.75 + 0.25;
  const y = c.y - c.z - (c.z > 0 ? 0 : 6);
  if (c.mega || (quality > 0 && c.tier === 2) || (quality > 1 && c.gold)) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + Math.sin(t * 6 + c.spin) * 0.2;
    const gs = s.w * (c.mega ? 2.6 : 1.8);
    ctx.drawImage(D.glowSprite(c.gold ? 'rgba(255,210,60,1)' : 'rgba(255,255,220,1)'), c.x - gs / 2, y - gs / 2, gs, gs);
    ctx.restore();
  }
  if (c.mega && c.z > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
    const lg = ctx.createLinearGradient(c.x, y - 600, c.x, c.y);
    lg.addColorStop(0, 'rgba(255,240,150,0)'); lg.addColorStop(1, 'rgba(255,240,150,.8)');
    ctx.fillStyle = lg; ctx.fillRect(c.x - 40, y - 600, 80, 600 + c.z); ctx.restore();
  }
  if (c.z > 40) {
    ctx.save(); ctx.globalAlpha = 0.25; ctx.drawImage(s.cv, c.x - s.w * sx / 2, y - s.h / 2 - 22, s.w * sx, s.h); ctx.restore();
  }
  ctx.drawImage(s.cv, c.x - s.w * sx / 2, y - s.h / 2, s.w * sx, s.h);
  if (c.tier === 2 && Math.sin(t * 3 + c.spin * 3) > 0.92) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(D.sparkSprite(), c.x - 14 + Math.sin(c.spin) * 8, y - 22, 28, 28); ctx.restore();
  }
}

function drawParts() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const sp = D.sparkSprite();
  for (const p of parts) {
    const a = 1 - p.life / p.max;
    if (p.type === 'ring') {
      ctx.globalAlpha = a * 0.8; ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * (1 - a * 0.7), p.size * (1 - a * 0.7) * 0.6, 0, 0, TAU); ctx.stroke();
      continue;
    }
    ctx.globalAlpha = a;
    const s = p.size * (0.5 + a * 0.5);
    if (p.type === 'rainbow') ctx.drawImage(D.hueGlow((p.hue ?? 0) + p.life * 400), p.x - s, p.y - s, s * 2, s * 2);
    else if (p.color) ctx.drawImage(D.glowSprite(colorToRgba(p.color)), p.x - s, p.y - s, s * 2, s * 2);
    else ctx.drawImage(sp, p.x - s, p.y - s, s * 2, s * 2);
  }
  ctx.restore();
}
const rgbaCache = new Map();
function colorToRgba(c) {
  if (rgbaCache.has(c)) return rgbaCache.get(c);
  let out = c;
  if (c[0] === '#') { const n = parseInt(c.slice(1), 16); out = `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},1)`; }
  rgbaCache.set(c, out);
  return out;
}

function outlined(txt, x, y, size, fill, line = '#2a1d10') {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.lineWidth = size * 0.24; ctx.strokeStyle = line; ctx.lineJoin = 'round';
  ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}
function drawTexts() {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const k of texts) {
    const p = k.life / k.max;
    const sc = p < 0.15 ? 0.6 + p / 0.15 * 0.6 : p < 0.25 ? 1.2 - (p - 0.15) * 2 : 1;
    ctx.globalAlpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
    outlined(k.txt, k.x, k.y, k.size * sc, k.color);
  }
  ctx.globalAlpha = 1;
}
function drawCombo() {
  if (comboN < 8) return;
  const p = Math.min(1, comboT / 1.3);
  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 2);
  const sz = 20 + Math.min(18, comboN / 12);
  const hue = (comboN * 7) % 360;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  outlined(`${comboN} コンボ`, hero.x, hero.y - 92 - (1 - p) * 4, sz * (1 + Math.max(0, comboT - 1.1) * 1.4), D.hsl(hue, 100, 72));
  ctx.restore();
}

// がめんに くっつく えんしゅつ
function drawScreenFx() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // ひかりの すじ（かるい ときは かかない）
  if (quality > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = feverT > 0 ? 0.09 : 0.04;
    for (let i = 0; i < 3; i++) {
      const x = ((t * 18 + i * 420) % (cssW + 600)) - 300;
      ctx.save(); ctx.transform(1, 0, -0.5, 1, x, 0); ctx.drawImage(beamCv, 0, 0, 160, cssH); ctx.restore();
    }
    ctx.restore();
  }
  // まわりを くらく
  if (quality > 0 && mode !== 'ending' && mode !== 'title') ctx.drawImage(vignetteCv, 0, 0, cssW, cssH);
  // ゴールデンタイムの わく
  if (feverT > 0 && mode !== 'ending') {
    ctx.globalAlpha = 0.35 + Math.sin(t * 8) * 0.15;
    ctx.drawImage(feverCv, 0, 0, cssW, cssH);
    ctx.globalAlpha = 1;
  }
  // やじるし（ふくろが いっぱい → マシン、あけられる → とびら）
  if (mode === 'play') {
    if (save.bag >= cap() && !save.lv.auto) edgeArrow(machine.x, machine.y - 40, '#ff5d7a', 'ちょきん');
    else if (save.money >= C.doorCost(room.index)) edgeArrow(door.x, door.y + 60, '#ffd34a', 'とびら');
  }
  // ジョイスティック
  if (stick.on && mode === 'play') {
    const maxR = Math.max(40, cssH * 0.09);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(stick.bx, stick.by, maxR, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,120,.6)';
    ctx.beginPath(); ctx.arc(stick.x, stick.y, maxR * 0.45, 0, TAU); ctx.fill();
  }
  // 金の コインの 雨
  const k = dpr;
  for (const s of shower) {
    const sp = D.coinSprite('gold', 0, k);
    const sx = Math.abs(Math.cos(s.spin)) * 0.8 + 0.2;
    ctx.drawImage(sp.cv, s.x - s.s * sx / 2, s.y - s.s / 2, s.s * sx, s.s);
  }
  // はなび
  if (fireworks.length) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const f of fireworks) {
      const a = 1 - f.life / f.max;
      ctx.globalAlpha = a;
      const sz = f.size * 3;
      ctx.drawImage(D.hueGlow(f.hue), f.x - sz, f.y - sz, sz * 2, sz * 2);
    }
    ctx.restore();
  }
  if (flash > 0) {
    ctx.fillStyle = `rgba(255,255,240,${flash})`; ctx.fillRect(0, 0, cssW, cssH);
    flash = Math.max(0, flash - 0.03);
  }
  if (mode === 'door' && cine && cine.t > 2.4) {
    ctx.fillStyle = `rgba(255,255,240,${Math.min(1, (cine.t - 2.4) / 0.6)})`; ctx.fillRect(0, 0, cssW, cssH);
  }
}
function edgeArrow(wx, wy, color, label) {
  const sx = (wx - cam.x) * zoom + cssW / 2, sy = (wy - cam.y) * zoom + cssH / 2;
  if (sx > 10 && sx < cssW - 10 && sy > 10 && sy < cssH - 10) return;
  const m = 60;
  const cx = cssW / 2, cy = cssH / 2;
  const a = Math.atan2(sy - cy, sx - cx);
  const ex = clamp(sx, m, cssW - m), ey = clamp(sy, m + 70, cssH - m);
  const bob = Math.sin(t * 8) * 5;
  ctx.save(); ctx.translate(ex + Math.cos(a) * bob, ey + Math.sin(a) * bob);
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
  ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(4, -16); ctx.lineTo(4, -7); ctx.lineTo(-18, -7); ctx.lineTo(-18, 7); ctx.lineTo(4, 7); ctx.lineTo(4, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  outlined(label, ex, ey + 44, 15, '#fff');
}

// ---------- タイトルと エンディングの 絵 ----------
function drawTitle() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createRadialGradient(cssW / 2, cssH * 0.45, 10, cssW / 2, cssH / 2, Math.max(cssW, cssH) * 0.8);
  g.addColorStop(0, '#4a3a8e'); g.addColorStop(1, '#0c0818');
  ctx.fillStyle = g; ctx.fillRect(0, 0, cssW, cssH);
  // うしろの 大きな とびら
  ctx.save(); ctx.globalAlpha = 0.35;
  D.drawDoor(ctx, { x: cssW / 2, y: cssH * 0.45, open: 0, bolt: 0, dial: t * 0.4, big: true }, t, false, 46);
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) {
    const a = t * 0.15 + i * TAU / 12;
    ctx.fillStyle = 'rgba(255,220,120,.05)';
    ctx.beginPath(); ctx.moveTo(cssW / 2, cssH * 0.45); ctx.arc(cssW / 2, cssH * 0.45, Math.max(cssW, cssH), a, a + 0.12); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  for (const c of titleCoins) {
    const s = D.coinSprite(c.k, 0, dpr * 1.3);
    const sx = c.k === 'bill' ? 1 : Math.abs(Math.cos(c.spin)) * 0.8 + 0.2;
    const f = c.s / 26;
    ctx.drawImage(s.cv, c.x - s.w * f * sx / 2, c.y - s.h * f / 2, s.w * f * sx, s.h * f);
  }
  // 主人公と ロボ
  const by = cssH * 0.86;
  ctx.save(); ctx.translate(cssW * 0.13, by); ctx.scale(cssH / 400, cssH / 400);
  D.drawHero(ctx, { x: 0, y: 0, fx: 1, fy: 0.3, walk: t * 0.5, bagFill: 0.8, bagLv: 6, blink: 0 }, t);
  ctx.restore();
  ctx.save(); ctx.translate(cssW * 0.87, by); ctx.scale(cssH / 380, cssH / 380);
  D.drawRobot(ctx, C.ROBO.king, 0, 0, 1.3, t, { fx: -1 });
  D.drawRobot(ctx, C.ROBO.jet, -60, 20, 1, t, { fx: -1, seed: 2 });
  ctx.restore();
  ctx.drawImage(vignetteCv, 0, 0, cssW, cssH);
  drawScreenFx();
}

function drawEnding() {
  const e = ending;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const tt = e.t;
  // そら
  const sky = ctx.createLinearGradient(0, 0, 0, cssH);
  sky.addColorStop(0, '#3fa9f5'); sky.addColorStop(0.6, '#9fe0ff'); sky.addColorStop(1, '#fff1c4');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, cssW, cssH);
  // たいよう と ひかり
  const sx = cssW * 0.72, sy = cssH * 0.28;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const a = tt * 0.2 + i * TAU / 16;
    ctx.fillStyle = 'rgba(255,255,220,.12)';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.arc(sx, sy, Math.max(cssW, cssH), a, a + 0.1); ctx.closePath(); ctx.fill();
  }
  ctx.drawImage(D.glowSprite('rgba(255,250,200,1)'), sx - 160, sy - 160, 320, 320);
  ctx.restore();
  ctx.fillStyle = '#fff7c0'; ctx.beginPath(); ctx.arc(sx, sy, 46, 0, TAU); ctx.fill();
  // くも
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + tt * 20) % (cssW + 300)) - 150, cy = 60 + (i % 3) * 50;
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, TAU); ctx.arc(cx + 30, cy - 12, 32, 0, TAU); ctx.arc(cx + 64, cy, 24, 0, TAU); ctx.fill();
  }
  // まち
  const gy = cssH * 0.8;
  for (let i = 0; i < 14; i++) {
    const bw = 50 + (i * 37 % 40), bh = 60 + (i * 53 % 120), bx = i * (cssW / 13) - 20;
    ctx.fillStyle = `hsl(${210 + i * 9},30%,${62 + (i % 3) * 6}%)`; ctx.fillRect(bx, gy - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    for (let wy = gy - bh + 10; wy < gy - 12; wy += 18) for (let wx = bx + 8; wx < bx + bw - 10; wx += 16) ctx.fillRect(wx, wy, 8, 9);
  }
  ctx.fillStyle = '#6fcf5a'; ctx.fillRect(0, gy, cssW, cssH - gy);
  ctx.fillStyle = '#5ab848'; ctx.fillRect(0, gy, cssW, 8);
  // 金庫（ひだり）
  const vx = cssW * 0.12, vw = Math.min(cssW * 0.2, 240), vh = vw * 1.05;
  const vg = ctx.createLinearGradient(vx, 0, vx + vw, 0); vg.addColorStop(0, '#5a6375'); vg.addColorStop(0.5, '#c3c9d6'); vg.addColorStop(1, '#5a6375');
  ctx.fillStyle = vg; D.rr(ctx, vx, gy - vh, vw, vh, 14); ctx.fill();
  ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(vx + vw / 2, gy - vh / 2, vw * 0.36, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(D.glowSprite('rgba(255,240,170,1)'), vx + vw / 2 - vw, gy - vh / 2 - vw, vw * 2, vw * 2); ctx.restore();
  // 主人公が かけだして ジャンプ
  const run = clamp((tt - 0.6) / 1.8, 0, 1);
  const hx = vx + vw / 2 + run * (cssW * 0.45 - vx - vw / 2);
  const jump = tt > 2.4 ? Math.abs(Math.sin((tt - 2.4) * 4)) * cssH * 0.08 : 0;
  const sc = cssH / 360;
  ctx.save(); ctx.translate(hx, gy - 10 - jump); ctx.scale(sc, sc);
  D.drawHero(ctx, { x: 0, y: 0, fx: run < 1 ? 1 : 0, fy: run < 1 ? 0 : 1, walk: run < 1 ? tt : 0, bagFill: 1, bagLv: save.lv.bag, blink: 0 }, tt);
  ctx.restore();
  // ロボたち
  const ids = C.team(save);
  ids.forEach((id, i) => {
    const rr = clamp((tt - 0.9 - i * 0.2) / 1.8, 0, 1);
    const rx = vx + vw / 2 + rr * (cssW * 0.45 - vx - vw / 2) - (i + 1) * 46 * sc * 0.8 + (i % 2 ? 0 : 20);
    const rj = tt > 2.6 ? Math.abs(Math.sin((tt - 2.6) * 4 + i)) * cssH * 0.06 : 0;
    ctx.save(); ctx.translate(rx, gy - 14 - rj - (i % 2) * 20); ctx.scale(sc * 0.9, sc * 0.9);
    D.drawRobot(ctx, C.ROBO[id], 0, 0, 1, tt, { fx: 1, seed: i });
    ctx.restore();
  });
  // コインが ふきだす
  if (tt < 5 && R() < 0.6) shower.push({ x: vx + vw / 2 + rand(-40, 40), y: gy - vh / 2, vy: -rand(200, 400), spin: R() * TAU, s: rand(14, 26), life: 0, grav: true });
  for (const s of shower) if (s.grav) s.vy += 900 * (1 / 60);
}

// ---------- HUD ----------
let lastMoneyTxt = '', hudT = 0;
function updateHud(dt) {
  if (mode !== 'play' && mode !== 'door') return;
  dispMoney += (save.money - dispMoney) * Math.min(1, dt * 10);
  if (Math.abs(save.money - dispMoney) < 1) dispMoney = save.money;
  const mt = C.fmt(dispMoney);
  if (mt !== lastMoneyTxt) {
    $('money').textContent = mt;
    lastMoneyTxt = mt;
  }
  hudT += dt;
  if (hudT < 0.1) return;
  hudT = 0;
  $('digits').textContent = `${C.digits(save.money)}ケタ`;
  $('rate').textContent = '+' + C.fmtShort(rateShown);
  const c = cap();
  $('bagBar').style.width = Math.min(100, save.bag / c * 100) + '%';
  $('bagText').textContent = save.lv.auto ? `${save.bag}/${c} 📡` : `${save.bag}/${c}`;
  $('bagBox').classList.toggle('full', save.bag >= c && !save.lv.auto);
  $('roomName').textContent = room.title;
  const dc = C.doorCost(room.index);
  const ready = save.money >= dc;
  $('goalBar').style.width = Math.min(100, save.money / dc * 100) + '%';
  const doorName = room.index === C.LAST_ROOM && !save.escaped ? '大とびら' : 'つぎの とびら';
  $('goalText').textContent = ready ? `${doorName}が あけられる！` : `${doorName}まで あと ${C.fmtShort(dc - save.money)}`;
  $('goalBox').classList.toggle('ready', ready);
  // とびらの ボタン
  const near = mode === 'play' && Math.abs(hero.x - door.x) < 190 && hero.y < TOPH + 170;
  const db = $('doorBtn');
  db.hidden = !near;
  if (near) {
    db.classList.toggle('locked', !ready);
    $('doorBtnText').textContent = ready ? (doorName === '大とびら' ? '大とびらを あける！' : 'とびらを あける！') : 'まだ あかない';
    $('doorBtnCost').textContent = ready ? `💰 ${C.fmtShort(dc)}` : `あと ${C.fmtShort(dc - save.money)}`;
  }
  // ゴールデンタイムの ゲージ
  $('feverBar').style.width = (feverT > 0 ? feverT / C.stats.fever(save.lv.fever) : fever / feverMax()) * 100 + '%';
  $('fever').classList.toggle('on', feverT > 0);
  // ボタンの「!」
  $('shopBadge').hidden = !C.UPGRADES.some(u => !C.isMax(u.id, save.lv[u.id]) && save.money >= C.upgradeCost(u.id, save.lv[u.id], room.index));
  $('roboBadge').hidden = save.money < C.capsuleCost(room.index);
  updateTip();
  if (!$('panel').hidden) refreshPanel();
}

function updateTip() {
  let msg = '';
  const full = save.bag >= cap() && !save.lv.auto;
  if (full) msg = 'ふくろが いっぱい！ ちょきんマシンに もどろう';
  else if (save.tut === 0) msg = 'さわって うごかそう！ ちかくの コインを すいこむよ';
  else if (save.tut === 1 && save.bag >= Math.min(cap(), 10)) msg = 'ちょきんマシンに もどると お金に なるよ';
  else if (save.tut === 2 && save.money >= C.upgradeCost('magnet', 0, room.index)) msg = '🛒きょうか で つよく なろう！';
  else if (save.tut === 3 && save.money >= C.capsuleCost(room.index)) msg = '🤖ロボ で なかまを ふやそう！';
  else if (save.tut === 4 && save.money >= C.doorCost(room.index)) msg = 'とびらを あけて つぎの へやへ！';
  if (save.tut === 2 && Object.values(save.lv).some(v => v > 0)) save.tut = 3;
  if (save.tut === 3 && save.pulls > 0) save.tut = 4;
  const el = $('tip');
  if (el.textContent !== msg) { el.textContent = msg; }
  el.hidden = !msg || !$('panel').hidden;
}

// ---------- まど（きょうか・ロボ・せってい） ----------
let panelKind = null;
function openPanel(kind) {
  snd.unlock(); snd.play('tap');
  panelKind = kind;
  $('panel').hidden = false;
  renderPanel();
}
function closePanel() { $('panel').hidden = true; panelKind = null; snd.play('tap'); }
$('panelClose').addEventListener('click', closePanel);
$('panel').addEventListener('pointerdown', e => { if (e.target === $('panel')) closePanel(); });
$('shopBtn').addEventListener('click', () => openPanel('shop'));
$('roboBtn').addEventListener('click', () => openPanel('robo'));
$('setBtn').addEventListener('click', () => openPanel('set'));
$('doorBtn').addEventListener('click', () => { snd.unlock(); openDoor(); });

function renderPanel() {
  const body = $('panelBody');
  const scroll = body.scrollTop;
  $('panelMoney').textContent = '💰 ' + C.fmt(save.money);
  if (panelKind === 'shop') {
    $('panelTitle').textContent = '🛒 きょうか';
    body.innerHTML = `<div class="upg-grid">${C.UPGRADES.map(u => {
      const lv = save.lv[u.id], max = C.isMax(u.id, lv);
      const cost = C.upgradeCost(u.id, lv, room.index);
      const now = C.upgradeText(u.id, lv), nxt = max ? '' : ` → ${C.upgradeText(u.id, lv + 1)}`;
      return `<div class="upg" data-id="${u.id}"><div class="ico">${u.icon}</div><div class="info"><div class="nm">${u.name}<small>Lv.${lv}</small></div><div class="ds">${u.desc}</div><div class="ef">${now}${nxt}</div></div>
        <button class="buy ${max ? 'max' : ''}" data-buy="${u.id}" ${max || save.money < cost ? 'disabled' : ''}>${max ? 'MAX' : `かう<small>💰${C.fmtShort(cost)}</small>`}<span class="fill"></span></button></div>`;
    }).join('')}</div>`;
  } else if (panelKind === 'robo') {
    $('panelTitle').textContent = '🤖 ロボ';
    const cc = C.capsuleCost(room.index);
    const ids = C.team(save);
    body.innerHTML = `<div class="capsule-box"><div class="capsule-art">🔮</div><div class="capsule-txt"><b>ロボカプセル</b><br>コインを はこんで くれる なかまの ロボが 出てくる！ おなじ ロボが 出ると レベルアップ。🔧ロボパワー で もっと つよく なる。<br>いっしょに 来られるのは つよい じゅんに ${C.stats.slots(save.lv.slots)}たい（🏠ロボの いえ で ふえる）</div>
      <div class="cap-btns"><button class="buy" data-cap="1" ${save.money < cc ? 'disabled' : ''}>1かい<small>💰${C.fmtShort(cc)}</small><span class="fill"></span></button><button class="buy" data-cap="10" ${save.money < cc * 9 ? 'disabled' : ''}>10かい<small>💰${C.fmtShort(cc * 9)}</small><span class="fill"></span></button></div></div>
      <div class="sec-title">ロボずかん（${Object.keys(save.robots).length} / ${C.ROBOTS.length}）</div>
      <div class="robo-grid">${C.ROBOTS.map(b => {
        const lv = save.robots[b.id];
        const rar = C.RARITY[b.r];
        if (!lv) return `<div class="rcard none"><canvas data-robo="${b.id}" data-dark="1" width="120" height="120"></canvas><div class="rn">？？？</div><div class="rr" style="color:${rar.color}">${rar.name}</div></div>`;
        const st = C.roboStats(b.id, lv, save.lv.robo);
        return `<div class="rcard ${ids.includes(b.id) ? 'out' : ''}">${ids.includes(b.id) ? '<span class="tag">いっしょ</span>' : ''}<canvas data-robo="${b.id}" width="120" height="120"></canvas><div class="rn">${b.name}</div><div class="rr" style="color:${rar.color}">${rar.name}</div><div class="rl">Lv.${lv}${lv >= C.ROBO_MAX_LV ? ' MAX' : ''}<br>${st.carry}こ はこぶ・${Math.round(st.mul * 10) / 10}倍</div></div>`;
      }).join('')}</div>`;
    drawRoboCards(body);
  } else if (panelKind === 'set') {
    $('panelTitle').textContent = '⚙️ せってい';
    const mins = Math.round(save.playTime / 60);
    body.innerHTML = `<div class="set-list">
      <div class="set-row">こうかおん<button class="toggle ${save.sound ? 'on' : ''}" data-set="sound">${save.sound ? 'オン' : 'オフ'}</button></div>
      <div class="set-row">おんがく<button class="toggle ${save.music ? 'on' : ''}" data-set="music">${save.music ? 'オン' : 'オフ'}</button></div>
      <div class="set-row">かるい モード（うごきが おもい とき）<button class="toggle ${save.lite ? 'on' : ''}" data-set="lite">${save.lite ? 'オン' : 'オフ'}</button></div>
      <div class="set-row stats">いままでに あつめた お金：${C.fmt(save.total)}<br>ひろった コイン：${C.fmt(save.coins)}まい<br>あそんだ 時間：${mins}分<br>だっしゅつ：${save.escapes}かい</div>
      <div class="set-row">さいしょから あそぶ<button class="danger" data-set="reset">けす</button></div>
    </div>`;
  } else if (panelKind === 'offline') {
    $('panelTitle').textContent = 'おかえり！';
    body.innerHTML = `<div class="center-msg">るすの あいだに 🏭コインマシンが<br><b>${C.fmt(offlineGain)}</b><br>かせいで くれたよ！<br><button class="big-btn small" data-close="1">やったー！</button></div>`;
  } else if (panelKind === 'reset') {
    $('panelTitle').textContent = 'ほんとうに けす？';
    body.innerHTML = `<div class="center-msg">お金も ロボも ぜんぶ きえて、<br>さいしょから に なるよ。<br><br><button class="danger" data-set="reset2" style="font-size:1.1em">ぜんぶ けす</button>　<button class="toggle on" data-close="1" style="font-size:1.1em">やめる</button></div>`;
  }
  body.scrollTop = scroll;
}

function refreshPanel() {
  $('panelMoney').textContent = '💰 ' + C.fmt(save.money);
  const body = $('panelBody');
  if (panelKind === 'shop') {
    body.querySelectorAll('[data-buy]').forEach(b => {
      const id = b.dataset.buy, lv = save.lv[id];
      if (C.isMax(id, lv)) return;
      const cost = C.upgradeCost(id, lv, room.index);
      b.disabled = save.money < cost;
      const f = b.querySelector('.fill'); if (f) f.style.width = Math.min(100, save.money / cost * 100) + '%';
    });
  } else if (panelKind === 'robo') {
    const cc = C.capsuleCost(room.index);
    body.querySelectorAll('[data-cap]').forEach(b => {
      const n = +b.dataset.cap, cost = n === 10 ? cc * 9 : cc;
      b.disabled = save.money < cost;
      const f = b.querySelector('.fill'); if (f) f.style.width = Math.min(100, save.money / cost * 100) + '%';
    });
  }
}

function drawRoboCards(root) {
  root.querySelectorAll('canvas[data-robo]').forEach(c => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const def = C.ROBO[c.dataset.robo];
    g.save();
    const rar = C.RARITY[def.r];
    if (!c.dataset.dark) { const bg = g.createRadialGradient(60, 60, 5, 60, 60, 60); bg.addColorStop(0, rar.color + '88'); bg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bg; g.fillRect(0, 0, 120, 120); }
    D.drawRobot(g, def, 60, 78, 2, 0.3, { noShadow: false });
    if (c.dataset.dark) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,12,36,.92)'; g.fillRect(0, 0, 120, 120); }
    g.restore();
  });
}

$('panelBody').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.buy) buyUpgrade(b.dataset.buy, b);
  else if (b.dataset.cap) pullCapsule(+b.dataset.cap);
  else if (b.dataset.close) closePanel();
  else if (b.dataset.set) {
    const k = b.dataset.set;
    if (k === 'sound') { save.sound = !save.sound; snd.setOn(save.sound); }
    if (k === 'music') { save.music = !save.music; snd.setMusic(save.music); }
    if (k === 'lite') { save.lite = !save.lite; quality = save.lite ? 0 : 1; resize(); }
    if (k === 'reset') { panelKind = 'reset'; }
    if (k === 'reset2') {
      try { localStorage.removeItem(C.SAVE_KEY); } catch { /* なにも しない */ }
      location.reload();
      return;
    }
    snd.play('tap'); persist(); renderPanel();
  }
});

function buyUpgrade(id, btn) {
  const lv = save.lv[id];
  if (C.isMax(id, lv)) return;
  const cost = C.upgradeCost(id, lv, room.index);
  if (save.money < cost) { snd.play('no'); return; }
  save.money -= cost; dispMoney = save.money;
  save.lv[id]++;
  snd.play('buy');
  if (save.tut === 2) save.tut = 3;
  if (id === 'slots' || id === 'robo') syncRobots();
  // からだが ひかる
  burst(hero.x, hero.y - 30, 30, { type: 'rainbow', up: 150, smax: 260 });
  parts.push({ x: hero.x, y: hero.y, vx: 0, vy: 0, g: 0, life: 0, max: 0.6, size: 120, type: 'ring' });
  addText(hero.x, hero.y - 90, `${C.UPG[id].name} レベルアップ！`, { size: 24, color: '#9ff7b0', max: 1.4 });
  renderPanel();
  const card = $('panelBody').querySelector(`.upg[data-id="${id}"]`);
  if (card) { card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
  void btn;
  persist();
}

// ---------- ガチャ ----------
const gacha = { active: false, list: [], idx: 0, t: 0, phase: 0, cv: $('gachaCv'), multi: false };
function sizeGacha() {
  const c = gacha.cv;
  c.width = Math.round(cssW * dpr); c.height = Math.round(cssH * dpr);
}
function pullCapsule(n) {
  const cc = C.capsuleCost(room.index);
  const cost = n === 10 ? cc * 9 : cc;
  if (save.money < cost) { snd.play('no'); return; }
  save.money -= cost; dispMoney = save.money;
  const list = [];
  for (let i = 0; i < n; i++) {
    let id = C.rollRobot();
    // 10かいの さいごは レア いじょう
    if (n === 10 && i === 9 && !list.some(x => C.ROBO[x.id].r >= 1)) { while (C.ROBO[id].r < 1) id = C.rollRobot(); }
    const res = C.addRobot(save, id);
    if (res.maxed) gain(cc * 0.5);
    list.push({ id, ...res });
  }
  save.pulls += n;
  if (save.tut === 3) save.tut = 4;
  syncRobots();
  persist();
  $('panel').hidden = true;
  gacha.active = true; gacha.list = list; gacha.idx = 0; gacha.t = 0; gacha.phase = 0; gacha.multi = n > 1;
  gacha.best = Math.max(...list.map(x => C.ROBO[x.id].r));
  sizeGacha();
  $('gacha').hidden = false; $('gNext').hidden = true; $('gList').hidden = true;
  $('gName').textContent = ''; $('gRare').textContent = ''; $('gInfo').textContent = '';
  snd.play('drum');
}
function gachaTap() {
  if (!gacha.active) return;
  if (gacha.phase === 0) { gacha.t = Math.max(gacha.t, 1.6); return; } // はやおくり
  if (gacha.phase === 1) {
    if (gacha.multi) showGachaList();
    else closeGacha();
    return;
  }
  if (gacha.phase === 2) closeGacha();
}
$('gNext').addEventListener('click', e => { e.stopPropagation(); snd.play('tap'); gachaTap(); });
$('gacha').addEventListener('pointerdown', e => { if (e.target.id === 'gachaCv') gachaTap(); });
function closeGacha() {
  gacha.active = false; $('gacha').hidden = true;
  openPanel('robo');
}
function showGachaList() {
  gacha.phase = 2;
  $('gName').textContent = ''; $('gRare').textContent = ''; $('gInfo').textContent = '';
  const el = $('gList');
  el.hidden = false;
  el.innerHTML = gacha.list.map((x, i) => {
    const b = C.ROBO[x.id], rar = C.RARITY[b.r];
    return `<div class="rcard" style="animation-delay:${i * 0.08}s;border-color:${rar.color}"><canvas data-robo="${x.id}" width="120" height="120"></canvas><div class="rn">${b.name}</div><div class="rr" style="color:${rar.color}">${rar.name}</div><div class="rl">${x.isNew ? 'NEW!' : x.maxed ? 'コインに なった' : 'Lv.' + x.lv}</div></div>`;
  }).join('');
  drawRoboCards(el);
  $('gNext').hidden = false; $('gNext').textContent = 'OK';
}
function updateGacha(dt) {
  if (!gacha.active) return;
  gacha.t += dt;
  const g = gacha.cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, cssW, cssH);
  const cx = cssW / 2, cy = cssH * 0.42;
  const rar = gacha.multi ? gacha.best : C.ROBO[gacha.list[0].id].r;
  const col = C.RARITY[rar].color;
  const tt = gacha.t;
  if (gacha.phase === 2) {
    drawRays(g, cx, cy, tt, col, rar);
    return;
  }
  if (tt < 1.6) {
    // カプセルが おちてきて ゆれる
    const drop = Math.min(1, tt / 0.45);
    const y = cy - (1 - drop * drop) * cssH * 0.6 + (drop >= 1 ? Math.abs(Math.sin(tt * 18)) * -6 : 0);
    const shakeA = tt > 0.6 ? Math.sin(tt * 40) * (tt - 0.6) * 0.25 : 0;
    const r = Math.min(cssW, cssH) * 0.14;
    g.save(); g.translate(cx, y); g.rotate(shakeA);
    if (tt > 0.9) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (tt - 0.9) * 1.2; g.drawImage(D.glowSprite(colorToRgba(rar >= 2 ? col : '#ffffff')), -r * 2.5, -r * 2.5, r * 5, r * 5); g.restore(); }
    const top = g.createLinearGradient(0, -r, 0, 0); top.addColorStop(0, '#ff9ad8'); top.addColorStop(1, '#ff4fc0');
    g.fillStyle = top; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.fill();
    const bot = g.createLinearGradient(0, 0, 0, r); bot.addColorStop(0, '#f4f6ff'); bot.addColorStop(1, '#b9c2dc');
    g.fillStyle = bot; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.fill();
    g.fillStyle = '#5a3a7a'; g.fillRect(-r, -r * 0.07, r * 2, r * 0.14);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-r * 0.4, -r * 0.55, r * 0.25, r * 0.12, -0.6, 0, TAU); g.fill();
    g.fillStyle = '#ffd23a'; D.star(g, 0, -r * 0.45, r * 0.22, r * 0.1); g.fill();
    g.restore();
    if (tt < 0.5) return;
    return;
  }
  if (gacha.phase === 0) {
    gacha.phase = 1;
    flash = 1;
    snd.play('reveal', rar);
    if (rar >= 3) { celebrate(rar >= 4 ? 8 : 4); }
    const x = gacha.list[0];
    if (!gacha.multi) {
      const b = C.ROBO[x.id];
      const el = $('gName'); el.textContent = b.name; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
      $('gRare').textContent = '★'.repeat(b.r + 1) + ' ' + C.RARITY[b.r].name; $('gRare').style.color = C.RARITY[b.r].color;
      $('gInfo').textContent = x.isNew ? 'NEW! なかまに なった！' : x.maxed ? 'もう MAX！ コインに なった' : `レベルアップ！ Lv.${x.lv}`;
    } else {
      $('gName').textContent = '10れん けっか！'; $('gRare').textContent = `いちばん いいのは ${C.RARITY[rar].name}！`; $('gRare').style.color = col;
    }
    $('gNext').hidden = false; $('gNext').textContent = gacha.multi ? 'みる' : 'OK';
  }
  // あける
  drawRays(g, cx, cy, tt, col, rar);
  const id = gacha.multi ? gacha.list.reduce((a, b) => (C.ROBO[b.id].r > C.ROBO[a.id].r ? b : a)).id : gacha.list[0].id;
  const s = Math.min(cssW, cssH) / 120 * Math.min(1, (tt - 1.6) * 3);
  D.drawRobot(g, C.ROBO[id], cx, cy + 30 * s / 2, s, tt, { fx: 1 });
  // ときどき キラキラ
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const a = tt * 1.2 + i * TAU / 8, rr2 = Math.min(cssW, cssH) * (0.25 + Math.sin(tt * 2 + i) * 0.03);
    g.drawImage(D.sparkSprite(), cx + Math.cos(a) * rr2 - 16, cy + Math.sin(a) * rr2 * 0.7 - 16, 32, 32);
  }
  g.restore();
}
function drawRays(g, cx, cy, tt, col, rar) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const n = 10 + rar * 4;
  for (let i = 0; i < n; i++) {
    const a = tt * 0.5 + i * TAU / n;
    g.fillStyle = rar >= 4 ? D.hsl((i * 360 / n + tt * 90) % 360, 100, 60, 0.18) : colorToRgba(col).replace(/1\)$/, '0.16)');
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, Math.max(cssW, cssH), a, a + TAU / n / 2); g.closePath(); g.fill();
  }
  g.drawImage(D.glowSprite(colorToRgba(col)), cx - 200, cy - 200, 400, 400);
  g.restore();
}

// ---------- はじめる ----------
let offlineGain = 0;
$('startBtn').addEventListener('click', () => {
  snd.unlock();
  snd.play('fanfare');
  $('title').hidden = true;
  $('hud').hidden = false; $('fever').hidden = false;
  enterRoom(save.room, true);
  mode = 'play';
  flash = 0.8;
  snd.startBgm();
  const off = C.offlineEarnings(save, Date.now());
  if (off.money > 0) {
    offlineGain = off.money;
    gain(off.money);
    openPanel('offline');
    goldShower(50);
  } else banner(room.title, hadSave ? 'つづきから！' : '金庫に とじこめられた！ コインを あつめよう');
  persist();
});
if (hadSave) $('startBtn').textContent = 'つづきから';

setInterval(() => { if (mode !== 'title') persist(); }, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'title') persist(); });
// ほかの ページへ うつる／がめんが うらに まわる ときは おとを ぜんぶ とめる。もどったら 1かい だけ さいかい する
const leaveSound = () => snd.sleep();
const backSound = () => { if (!document.hidden) snd.wake(); };
document.addEventListener('visibilitychange', () => (document.hidden ? leaveSound() : backSound()));
window.addEventListener('pagehide', leaveSound);
window.addEventListener('pageshow', backSound);
window.addEventListener('pagehide', () => { if (mode !== 'title') persist(); });

// ---------- ループ ----------
let last = performance.now();
function frame(now) {
  const raw = (now - last) / 1000;
  const dt = Math.min(0.05, raw);
  last = now;
  watchPerf(raw);
  update(dt);
  draw();
  updateHud(dt);
  updateGacha(dt);
  requestAnimationFrame(frame);
}
resize();
requestAnimationFrame(frame);

// テスト用（がめんの かくにんで つかう）
window.__kinko = { save, C, get mode() { return mode; }, enterRoom, gain, startFever, openDoor, hero, get coins() { return coins; }, setMode: m => { mode = m; }, get quality() { return quality; }, setQuality: q => { quality = q; resize(); }, perfOff: () => { perf.t = -1e9; } };
