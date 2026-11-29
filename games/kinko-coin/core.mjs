// きまり（お金・強化・ロボ・へや・ほぞん）。がめんや おとには さわらない。
// node --test で しらべられるように、DOM を つかわない。

// バランスを 大きく かえたら ばんごうを 上げる（古い データは つかわず、さいしょから に なる）
export const SAVE_KEY = 'kinko-coin-v2';
export const OLD_KEYS = ['kinko-coin-v1'];
export const MAX_MONEY = 1e300;

// ---------- 大きな 数の よみかた ----------
// 万・億 のほかは 小学3年生では ならわないが、「ケタが ふえる」のが このゲームの 楽しさなので とくべつに つかう。
export const UNITS = [
  ['万', 'まん'], ['億', 'おく'], ['兆', 'ちょう'], ['京', 'けい'], ['垓', 'がい'], ['秭', 'じょ'], ['穣', 'じょう'],
  ['溝', 'こう'], ['澗', 'かん'], ['正', 'せい'], ['載', 'さい'], ['極', 'ごく'], ['恒河沙', 'ごうがしゃ'],
  ['阿僧祇', 'あそうぎ'], ['那由他', 'なゆた'], ['不可思議', 'ふかしぎ'], ['無量大数', 'むりょうたいすう'],
];

export function digits(n) {
  if (!(n >= 1)) return 1;
  return Math.floor(Math.log10(n) + 1e-9) + 1;
}

// 1234 → "1234"、12345678 → "1234万5678"、123456789012 → "1234億5678万"
export function fmt(n) {
  if (!isFinite(n)) n = MAX_MONEY;
  n = Math.floor(Math.max(0, n));
  if (n < 1e4) return String(n);
  if (n >= 1e72) {
    // 無量大数を こえたら「〇〇無量大数」と かさねて よむ
    return fmt(n / 1e68) + '無量大数';
  }
  const u = Math.min(UNITS.length, Math.floor(Math.log10(n) / 4 + 1e-9)); // 1 = 万
  const unitVal = Math.pow(10, u * 4);
  const top = Math.floor(n / unitVal + 1e-9);
  const rest = Math.floor((n - top * unitVal) / Math.pow(10, (u - 1) * 4) + 1e-9);
  let s = top + UNITS[u - 1][0];
  if (rest > 0) s += rest + (u >= 2 ? UNITS[u - 2][0] : '');
  return s;
}

// HUD の みじかい よみかた（さいしょの 4ケタと たんい）
export function fmtShort(n) {
  if (!isFinite(n)) n = MAX_MONEY;
  n = Math.floor(Math.max(0, n));
  if (n < 1e4) return String(n);
  if (n >= 1e72) return fmtShort(n / 1e68) + '無量大数';
  const u = Math.min(UNITS.length, Math.floor(Math.log10(n) / 4 + 1e-9));
  const v = n / Math.pow(10, u * 4);
  const s = v >= 100 ? String(Math.floor(v)) : v >= 10 ? (Math.floor(v * 10) / 10).toString() : (Math.floor(v * 100) / 100).toString();
  return s + UNITS[u - 1][0];
}

// その数に ついている いちばん 大きい たんいの ばんごう（0 = 万より 小さい）
export function unitIndex(n) {
  if (!(n >= 1e4)) return 0;
  return Math.min(UNITS.length, Math.floor(Math.log10(n) / 4 + 1e-9));
}

// ---------- へや ----------
const ROOMS = [
  { name: 'どうかの へや', hue: 28, coins: ['copper', 'copperBig', 'bag'] },
  { name: 'ぎんかの へや', hue: 210, coins: ['silver', 'silverBig', 'star'] },
  { name: 'おさつの へや', hue: 140, coins: ['bill', 'bundle', 'bag'] },
  { name: '金かいの へや', hue: 46, coins: ['gold', 'bar', 'bars'] },
  { name: 'ほうせきの へや', hue: 300, coins: ['ruby', 'emerald', 'diamond'] },
];
const DEEP = ['ほしの へや', 'にじの へや', 'クリスタルの へや', 'うちゅうの へや', 'ひかりの へや', 'まほうの へや', 'ドラゴンの へや', 'おうさまの へや'];
export const LAST_ROOM = ROOMS.length - 1; // この へやの とびらが「大とびら」（エンディング）

export function roomInfo(i) {
  if (i < ROOMS.length) return { ...ROOMS[i], index: i, deep: 0, title: ROOMS[i].name };
  const k = i - ROOMS.length; // 0 = ちか1かい
  const hue = (200 + k * 47) % 360;
  return {
    index: i, deep: k + 1, hue,
    name: DEEP[k % DEEP.length],
    title: `ちか${k + 1}かい ${DEEP[k % DEEP.length]}`,
    coins: ['deepCoin', 'deepGem', 'rainbow'],
  };
}

// へやが 1つ すすむと、コインの ねだんの ケタが 1つ ふえる
// ちかの へやでは 1かいで ケタが 2つ ふえる
export function coinBase(room) { return room <= ROOMS.length ? Math.pow(10, room) : Math.pow(10, ROOMS.length + 2 * (room - ROOMS.length)); }
export const TIER_MUL = [1, 6, 40];
export const TIER_W = [0.82, 0.15, 0.03];
export const TIER_AVG = TIER_MUL.reduce((s, m, i) => s + m * TIER_W[i], 0);

// つぎの へやへの とびらの ねだん
export let DOOR_K = 800, DOOR_G = 2.0;
export function setDoor(k, g) { DOOR_K = k; DOOR_G = g; }
export function doorCost(room) {
  return Math.round(DOOR_K * Math.pow(DOOR_G, room) * coinBase(room) * (room === LAST_ROOM ? 1.5 : 1));
}

// ---------- 強化 ----------
// max: さいだいレベル（0 = なし）
export const UPGRADES = [
  { id: 'magnet', icon: '🧲', name: 'じしゃく', desc: 'すいこむ はんいが 広がる', base: 15, grow: 1.9, max: 15 },
  { id: 'bag', icon: '🎒', name: 'ふくろ', desc: 'たくさん もてる', base: 25, grow: 2.0, max: 18 },
  { id: 'speed', icon: '👟', name: 'ジェットくつ', desc: '歩くのが 速くなる', base: 40, grow: 2.3, max: 10 },
  { id: 'value', icon: '✨', name: 'ピカピカみがき', desc: 'コインの ねだんが 上がる', base: 120, grow: 4.2, max: 0 },
  { id: 'rain', icon: '🌧️', name: 'コインの 雨', desc: 'コインが たくさん ふる', base: 60, grow: 2.4, max: 16 },
  { id: 'machine', icon: '🏭', name: 'コインマシン', desc: 'なにも しなくても お金が ふえる', base: 300, grow: 2.2, max: 0 },
  { id: 'fever', icon: '🌟', name: 'ゴールデンタイム', desc: 'ゴールデンタイムが 長く なる', base: 500, grow: 3.0, max: 10 },
  { id: 'robo', icon: '🔧', name: 'ロボパワー', desc: 'ロボが 速く たくさん はこべる', base: 1500, grow: 3.2, max: 0 },
  { id: 'slots', icon: '🏠', name: 'ロボの いえ', desc: 'いっしょに 来る ロボが ふえる', base: 3000, grow: 7, max: 7 },
  { id: 'auto', icon: '📡', name: 'オートてんそう', desc: 'ふくろが いっぱいに なると 自動で ちょきん', base: 6000, grow: 1, max: 1 },
];
export const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

// へやが すすむと コインの ケタが ふえるので、ねだんも おなじだけ ケタが ふえる
export function upgradeCost(id, lv, room = 0) {
  const u = UPG[id];
  return Math.round(u.base * Math.pow(u.grow, lv) * coinBase(room));
}
export function isMax(id, lv) { return UPG[id].max > 0 && lv >= UPG[id].max; }

export const stats = {
  magnet: lv => 85 + 20 * lv,
  bag: lv => Math.round(20 * Math.pow(1.38, lv)),
  speed: lv => 230 + 26 * lv,
  value: lv => Math.pow(2, lv),
  rain: lv => 4 * Math.pow(1.2, lv),
  fever: lv => 12 + 2 * lv,
  slots: lv => 1 + lv,
};
// コインマシン：1秒に うまれる お金（いまの へやの コイン なんまいぶんか）
export function machineRate(lv, room, valueLv) {
  if (lv <= 0) return 0;
  return coinBase(room) * stats.value(valueLv) * lv * Math.pow(1.22, lv) * 0.35;
}

// 強化の こうかを ことばに する
export function upgradeText(id, lv) {
  switch (id) {
    case 'magnet': return `はんい ${stats.magnet(lv)}`;
    case 'bag': return `${stats.bag(lv)}まい`;
    case 'speed': return `はやさ ${stats.speed(lv)}`;
    case 'value': return `${fmt(stats.value(lv))}倍`;
    case 'rain': return `1秒に ${Math.round(stats.rain(lv) * 10) / 10}まい`;
    case 'machine': return lv ? `レベル ${lv}` : 'まだ ない';
    case 'fever': return `${stats.fever(lv)}秒`;
    case 'slots': return `${stats.slots(lv)}たい`;
    case 'robo': return lv ? `ねだん${Math.round(Math.pow(1.3, lv) * 10) / 10}倍 +${lv}こ` : 'ふつう';
    case 'auto': return lv ? 'うごいてる' : 'まだ ない';
  }
  return '';
}

// ---------- ロボ ----------
export const RARITY = [
  { id: 'N', name: 'ノーマル', color: '#9fb4c8', w: 0.56 },
  { id: 'R', name: 'レア', color: '#4fb3ff', w: 0.28 },
  { id: 'SR', name: 'スーパーレア', color: '#c86bff', w: 0.12 },
  { id: 'UR', name: 'ウルトラレア', color: '#ff8a2a', w: 0.035 },
  { id: 'LR', name: 'レジェンド', color: '#ffd23a', w: 0.005 },
];
// ロボは コインを はこんで ちょきんマシンまで 行き来する。
// spd：はやさ、carry：いちどに はこべる まい数、rad：ひろう はんい、mul：はこんだ コインの ねだん倍
export const ROBOTS = [
  { id: 'koro', name: 'コロロボ', r: 0, shape: 'ball', color: '#7fa8d6', spd: 80, carry: 2, rad: 26, mul: 1 },
  { id: 'piko', name: 'ピコロボ', r: 0, shape: 'ball', color: '#6fd27a', spd: 92, carry: 2, rad: 24, mul: 1 },
  { id: 'pon', name: 'ポンロボ', r: 0, shape: 'tank', color: '#ffa55a', spd: 70, carry: 3, rad: 30, mul: 1 },
  { id: 'jet', name: 'ジェットロボ', r: 1, shape: 'jet', color: '#ff5d5d', spd: 130, carry: 2, rad: 28, mul: 1.2 },
  { id: 'magne', name: 'マグネロボ', r: 1, shape: 'magnet', color: '#3f7bff', spd: 90, carry: 4, rad: 50, mul: 1.2 },
  { id: 'boost', name: 'ブーストロボ', r: 1, shape: 'tank', color: '#1fc9b0', spd: 110, carry: 3, rad: 34, mul: 1.3 },
  { id: 'rocket', name: 'ロケットロボ', r: 2, shape: 'jet', color: '#ff3fa0', spd: 160, carry: 3, rad: 34, mul: 1.5 },
  { id: 'thunder', name: 'サンダーロボ', r: 2, shape: 'star', color: '#ffe23f', spd: 190, carry: 3, rad: 32, mul: 1.5 },
  { id: 'double', name: 'ダブルロボ', r: 2, shape: 'magnet', color: '#9a6bff', spd: 120, carry: 5, rad: 56, mul: 1.8 },
  { id: 'galaxy', name: 'ギャラクシーロボ', r: 3, shape: 'star', color: '#6a4cff', spd: 180, carry: 5, rad: 60, mul: 2.2 },
  { id: 'crystal', name: 'クリスタルロボ', r: 3, shape: 'ball', color: '#5ff0ff', spd: 160, carry: 6, rad: 70, mul: 2.4 },
  { id: 'king', name: 'ゴールデンキング', r: 4, shape: 'crown', color: '#ffc81f', spd: 210, carry: 8, rad: 80, mul: 3.2 },
  { id: 'dragon', name: 'レインボードラゴン', r: 4, shape: 'dragon', color: '#ff6ad5', spd: 240, carry: 7, rad: 76, mul: 3.5 },
];
export const ROBO = Object.fromEntries(ROBOTS.map(r => [r.id, r]));
export const ROBO_MAX_LV = 15;

// lv：ロボの レベル、power：ロボパワーの レベル
export function roboStats(id, lv, power = 0) {
  const d = ROBO[id];
  const k = Math.max(1, Math.min(ROBO_MAX_LV, lv)) - 1;
  return {
    spd: d.spd * (1 + 0.04 * k) * (1 + 0.06 * power),
    carry: d.carry + Math.floor(k / 2) + power,
    rad: d.rad * (1 + 0.05 * k),
    mul: d.mul * (1 + 0.15 * k) * Math.pow(1.3, power),
  };
}
export function roboPower(id, lv) {
  const s = roboStats(id, lv);
  return s.mul * s.spd * Math.sqrt(s.carry);
}
// ロボ 1たいが 1秒に はこぶ コインの めやす（ひろう 時間 ＋ マシンまでの おうふく）
export function roboRate(st) {
  return st.carry * st.spd / (st.carry * 160 + 1400);
}

// カプセルの ねだん（へやが すすむと 高くなる）
export function capsuleCost(room) { return Math.round(400 * coinBase(room)); }

// ガチャを 1かい まわす。rnd は 0〜1 を かえす 関数
export function rollRobot(rnd = Math.random) {
  let x = rnd(), r = 0;
  for (; r < RARITY.length - 1; r++) { if (x < RARITY[r].w) break; x -= RARITY[r].w; }
  const pool = ROBOTS.filter(b => b.r === r);
  return pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))].id;
}

// 手に入れた ロボを ほぞんデータに 入れる。{isNew, lv, maxed} を かえす
export function addRobot(save, id) {
  const now = save.robots[id] || 0;
  if (!now) { save.robots[id] = 1; return { isNew: true, lv: 1, maxed: false }; }
  if (now >= ROBO_MAX_LV) {
    // さいだいレベルの ロボが また 出たら お金に かえる
    return { isNew: false, lv: now, maxed: true };
  }
  save.robots[id] = now + 1;
  return { isNew: false, lv: now + 1, maxed: false };
}

// いっしょに 来る ロボ（つよい じゅん）
export function team(save) {
  const n = stats.slots(save.lv.slots);
  return Object.keys(save.robots).filter(id => ROBO[id])
    .sort((a, b) => roboPower(b, save.robots[b]) - roboPower(a, save.robots[a]))
    .slice(0, n);
}

// ---------- ほぞん ----------
export function newSave() {
  return {
    v: 1,
    money: 0, total: 0, room: 0, escaped: false, escapes: 0,
    lv: Object.fromEntries(UPGRADES.map(u => [u.id, 0])),
    robots: {},
    maxDigits: 1, maxUnit: 0,
    bag: 0, bagValue: 0,
    pulls: 0, playTime: 0, coins: 0,
    seen: 0, tut: 0, sound: true, music: true, lite: false,
  };
}

export function normalize(raw) {
  const s = newSave();
  if (!raw || typeof raw !== 'object') return s;
  const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);
  s.money = Math.min(MAX_MONEY, Math.max(0, num(raw.money)));
  s.total = Math.min(MAX_MONEY, Math.max(0, num(raw.total)));
  s.room = Math.max(0, Math.min(400, Math.floor(num(raw.room))));
  s.escaped = !!raw.escaped;
  s.escapes = Math.max(0, Math.floor(num(raw.escapes)));
  if (raw.lv && typeof raw.lv === 'object') for (const u of UPGRADES) {
    let v = Math.max(0, Math.floor(num(raw.lv[u.id])));
    if (u.max) v = Math.min(u.max, v);
    s.lv[u.id] = Math.min(500, v);
  }
  if (raw.robots && typeof raw.robots === 'object') for (const id of Object.keys(raw.robots)) {
    if (ROBO[id]) s.robots[id] = Math.max(1, Math.min(ROBO_MAX_LV, Math.floor(num(raw.robots[id], 1))));
  }
  s.maxDigits = Math.max(1, Math.floor(num(raw.maxDigits, 1)));
  s.maxUnit = Math.max(0, Math.floor(num(raw.maxUnit)));
  s.bag = Math.max(0, Math.floor(num(raw.bag)));
  s.bagValue = Math.max(0, num(raw.bagValue));
  s.pulls = Math.max(0, Math.floor(num(raw.pulls)));
  s.playTime = Math.max(0, num(raw.playTime));
  s.coins = Math.max(0, num(raw.coins));
  s.seen = Math.max(0, num(raw.seen));
  s.tut = Math.max(0, Math.floor(num(raw.tut)));
  s.sound = raw.sound !== false;
  s.music = raw.music !== false;
  s.lite = !!raw.lite;
  return s;
}

export function addMoney(save, v) {
  if (!(v > 0)) return;
  save.money = Math.min(MAX_MONEY, save.money + v);
  save.total = Math.min(MAX_MONEY, save.total + v);
}

// るすの あいだに たまった お金（さいだい 8時間、ちょっと ひかえめ）
export function offlineEarnings(save, now) {
  if (!save.seen) return { sec: 0, money: 0 };
  const sec = Math.max(0, Math.min(8 * 3600, (now - save.seen) / 1000));
  if (sec < 60) return { sec, money: 0 };
  const rate = machineRate(save.lv.machine, save.room, save.lv.value);
  return { sec, money: rate * sec * 0.5 };
}

// ---------- かんたんな シミュレーション（テストで バランスを みる） ----------
// 1秒あたりに 手に 入る お金の めやす
export function estimateIncome(save) {
  const room = save.room;
  const rate = stats.rain(save.lv.rain);
  const val = coinBase(room) * stats.value(save.lv.value) * TIER_AVG;
  const ids = team(save);
  // 人が ひろえる わりあい
  const reach = Math.min(0.8, 0.3 + stats.magnet(save.lv.magnet) / 900 + (stats.speed(save.lv.speed) - 230) / 1500);
  // ちょきんマシンまで もどる 時間ぶん へる
  const cap = stats.bag(save.lv.bag);
  const trip = save.lv.auto ? 0 : 7;
  const collectT = cap / Math.max(0.1, rate * reach);
  const tripEff = collectT / (collectT + trip);
  let human = rate * reach * tripEff;
  let robo = 0, roboMulSum = 0;
  for (const id of ids) {
    const s = roboStats(id, save.robots[id], save.lv.robo);
    const r = Math.min(rate * 0.5, roboRate(s));
    robo += r; roboMulSum += r * s.mul;
  }
  const total = human + robo;
  const scale = total > rate * 0.95 ? (rate * 0.95) / total : 1;
  human *= scale;
  const roboVal = robo > 0 ? (roboMulSum * scale) : 0;
  return (human + roboVal) * val * 1.15 /* ゴールデンタイム */ + machineRate(save.lv.machine, room, save.lv.value);
}
