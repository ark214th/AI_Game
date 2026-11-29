// 絵（ぜんぶ 図形で かく。画像ファイルは つかわない）
const TAU = Math.PI * 2;

export const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

function star(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = rot + (i * Math.PI) / n;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { rr, star };

// ---------- コイン（さきに 絵を つくって おく） ----------
// size：せかいの 大きさ（はば）
export const COIN_SIZE = {
  copper: 24, copperBig: 36, bag: 44, silver: 24, silverBig: 36, star: 40, bill: 34, bundle: 40,
  gold: 26, bar: 40, bars: 48, ruby: 26, emerald: 34, diamond: 44, deepCoin: 26, deepGem: 36, rainbow: 44, mega: 110,
};

const coinCols = {
  copper: ['#ffcf9a', '#d9803f', '#8a4316'], copperBig: ['#ffd8a8', '#e08a45', '#8a4316'],
  silver: ['#ffffff', '#b9c6d6', '#5f6f86'], silverBig: ['#ffffff', '#c9d5e3', '#5f6f86'],
  gold: ['#fff6b0', '#ffc61f', '#a86a00'],
};

function drawRoundCoin(ctx, r, cols, mark) {
  const [hi, mid, dark] = cols;
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, r * 0.12, r, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1);
  g.addColorStop(0, hi); g.addColorStop(0.55, mid); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.stroke();
  ctx.strokeStyle = dark + '88'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, TAU); ctx.stroke();
  ctx.fillStyle = dark + 'aa';
  if (mark === 'star') { star(ctx, 0, 0, r * 0.45, r * 0.2); ctx.fill(); }
  else if (mark === 'hole') { ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, TAU); ctx.fill(); }
  else { ctx.font = `900 ${r * 0.9}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mark || '¥', 0, r * 0.05); }
  // ひかり
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.28, r * 0.13, -0.7, 0, TAU); ctx.fill();
}

function drawGem(ctx, r, h) {
  const top = hsl(h, 100, 80), mid = hsl(h, 90, 55), dark = hsl(h, 85, 28);
  const pts = [[0, -r], [r * 0.95, -r * 0.3], [r * 0.6, r * 0.9], [-r * 0.6, r * 0.9], [-r * 0.95, -r * 0.3]];
  ctx.fillStyle = dark; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y + r * 0.12)); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, top); g.addColorStop(0.5, mid); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  // めん
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.45, -r * 0.3); ctx.lineTo(-r * 0.45, -r * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.3); ctx.lineTo(0, r * 0.9); ctx.lineTo(-r * 0.6, r * 0.9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.3); ctx.lineTo(r * 0.95, -r * 0.3); ctx.lineTo(r * 0.6, r * 0.9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = r * 0.06;
  ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#fff'; star(ctx, -r * 0.35, -r * 0.45, r * 0.22, r * 0.06, 4); ctx.fill();
}

function drawBill(ctx, w, h, stack) {
  for (let i = stack - 1; i >= 0; i--) {
    const y = -i * h * 0.16;
    ctx.fillStyle = '#2f7d47'; rr(ctx, -w / 2, -h / 2 + y + h * 0.1, w, h, h * 0.12); ctx.fill();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#b8f5c4'); g.addColorStop(1, '#4fbf6c');
    ctx.fillStyle = g; rr(ctx, -w / 2, -h / 2 + y, w, h, h * 0.12); ctx.fill();
    ctx.strokeStyle = '#2f7d47'; ctx.lineWidth = h * 0.07; rr(ctx, -w / 2 + h * 0.12, -h / 2 + y + h * 0.12, w - h * 0.24, h - h * 0.24, h * 0.08); ctx.stroke();
    ctx.fillStyle = '#2f7d47'; ctx.beginPath(); ctx.arc(0, y, h * 0.24, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8ffe0'; ctx.font = `900 ${h * 0.34}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('¥', 0, y + h * 0.02);
  }
  if (stack > 1) { ctx.fillStyle = '#ffd23a'; ctx.fillRect(-w * 0.12, -h / 2 - (stack - 1) * h * 0.16, w * 0.24, h + (stack - 1) * h * 0.16 + h * 0.1); }
}

function drawBar(ctx, w, h) {
  const t = w * 0.18;
  ctx.fillStyle = '#9a5f00';
  ctx.beginPath(); ctx.moveTo(-w / 2, h / 2 + 3); ctx.lineTo(w / 2, h / 2 + 3); ctx.lineTo(w / 2 - t, -h / 2 + 3); ctx.lineTo(-w / 2 + t, -h / 2 + 3); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.5, '#ffc61f'); g.addColorStop(1, '#c98400');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(w / 2 - t, -h / 2); ctx.lineTo(-w / 2 + t, -h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-w / 2 + t + 2, -h / 2 + 2, w - t * 2 - 4, h * 0.18);
  ctx.fillStyle = 'rgba(150,90,0,.5)'; ctx.font = `900 ${h * 0.42}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('金', 0, h * 0.08);
}

function drawBag(ctx, r) {
  ctx.fillStyle = '#6b3d14'; ctx.beginPath(); ctx.ellipse(0, r * 0.35, r * 0.85, r * 0.7, 0, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.1, r * 0.1, 0, r * 0.2, r);
  g.addColorStop(0, '#f2c57a'); g.addColorStop(1, '#a8682a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, r * 0.25, r * 0.85, r * 0.7, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.3); ctx.lineTo(-r * 0.5, -r * 0.8); ctx.lineTo(r * 0.5, -r * 0.8); ctx.lineTo(r * 0.3, -r * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-r * 0.36, -r * 0.42, r * 0.72, r * 0.16);
  ctx.fillStyle = '#7a4a10'; ctx.font = `900 ${r * 0.8}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('¥', 0, r * 0.3);
}

const spriteCache = new Map();
// kind と hue（ちかの へや用）と 画面の こまかさ(px/単位) から 絵を つくる
export function coinSprite(kind, hue, pxScale) {
  const key = kind + '|' + hue + '|' + pxScale.toFixed(2);
  let s = spriteCache.get(key);
  if (s) return s;
  const size = COIN_SIZE[kind] || 26;
  const pad = 1.35;
  const W = size * pad * pxScale;
  const c = mk(W, W);
  const ctx = c.getContext('2d');
  ctx.translate(W / 2, W / 2); ctx.scale(pxScale, pxScale);
  const r = size / 2;
  switch (kind) {
    case 'copper': drawRoundCoin(ctx, r, coinCols.copper, '¥'); break;
    case 'copperBig': drawRoundCoin(ctx, r, coinCols.copperBig, 'hole'); break;
    case 'silver': drawRoundCoin(ctx, r, coinCols.silver, '¥'); break;
    case 'silverBig': drawRoundCoin(ctx, r, coinCols.silverBig, '★'); break;
    case 'star': ctx.fillStyle = '#7f8ca3'; star(ctx, 0, 3, r, r * 0.5); ctx.fill();
      { const g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a9bdd8'); ctx.fillStyle = g; }
      star(ctx, 0, 0, r, r * 0.5); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); break;
    case 'gold': drawRoundCoin(ctx, r, coinCols.gold, '¥'); break;
    case 'bill': drawBill(ctx, size, size * 0.55, 1); break;
    case 'bundle': drawBill(ctx, size, size * 0.5, 4); break;
    case 'bar': drawBar(ctx, size, size * 0.45); break;
    case 'bars': ctx.save(); ctx.translate(-size * 0.22, size * 0.15); drawBar(ctx, size * 0.6, size * 0.28); ctx.restore();
      ctx.save(); ctx.translate(size * 0.22, size * 0.15); drawBar(ctx, size * 0.6, size * 0.28); ctx.restore();
      ctx.save(); ctx.translate(0, -size * 0.13); drawBar(ctx, size * 0.6, size * 0.28); ctx.restore(); break;
    case 'ruby': drawGem(ctx, r, 352); break;
    case 'emerald': drawGem(ctx, r, 145); break;
    case 'diamond': drawGem(ctx, r, 195); break;
    case 'bag': drawBag(ctx, r); break;
    case 'deepCoin': drawRoundCoin(ctx, r, [hsl(hue, 100, 88), hsl(hue, 95, 55), hsl(hue, 80, 28)], 'star');
      ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, TAU); ctx.stroke(); break;
    case 'deepGem': drawGem(ctx, r, hue); break;
    case 'rainbow': {
      const g = ctx.createConicGradient ? ctx.createConicGradient(0, 0, 0) : null;
      if (g) { for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, hsl(i * 60, 95, 62)); ctx.fillStyle = g; } else ctx.fillStyle = '#ff6ad5';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; star(ctx, 0, 0, r * 0.55, r * 0.25); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, TAU); ctx.stroke();
      break;
    }
    case 'mega': drawRoundCoin(ctx, r, ['#fffbd0', '#ffcf2a', '#b06d00'], '★');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, TAU); ctx.stroke(); break;
  }
  s = { cv: c, w: W / pxScale, h: W / pxScale };
  spriteCache.set(key, s);
  return s;
}
export function clearSprites() { spriteCache.clear(); }

// ひかりの たま（'lighter' で かさねる）
const glowCache = new Map();
export function glowSprite(color) {
  let c = glowCache.get(color);
  if (c) return c;
  c = mk(64, 64);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, color); g.addColorStop(0.35, color.replace(/[\d.]+\)$/, '0.45)')); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  glowCache.set(color, c);
  return c;
}
// 色あい（0〜360）の ひかり。こまかい 色ごとに 絵を つくらないよう 15どずつに まとめる
export function hueGlow(h) {
  const q = ((Math.round(h / 15) * 15) % 360 + 360) % 360;
  return glowSprite(hsl(q, 100, 60, 1));
}
// コインの かげ
export function shadowSprite() {
  let c = glowCache.get('shadow');
  if (c) return c;
  c = mk(48, 20);
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(24, 10, 23, 9, 0, 0, TAU); ctx.fill();
  glowCache.set('shadow', c);
  return c;
}
// コインの 山（さきに 絵に して おく）
export function pileSprite(hue, kind, pxScale) {
  const key = 'pile|' + hue + kind + pxScale.toFixed(2);
  let s = spriteCache.get(key);
  if (s) return s;
  const w = 100, h = 64;
  const c = mk(w * pxScale, h * pxScale);
  const ctx = c.getContext('2d');
  ctx.scale(pxScale, pxScale);
  drawPile(ctx, w / 2, h * 0.75, 1, hue, kind);
  s = { cv: c, w, h };
  spriteCache.set(key, s);
  return s;
}
export function sparkSprite() {
  let c = glowCache.get('spark');
  if (c) return c;
  c = mk(64, 64);
  const ctx = c.getContext('2d');
  ctx.translate(32, 32);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,240,180,.8)'); g.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = g; star(ctx, 0, 0, 30, 5, 4); ctx.fill();
  glowCache.set('spark', c);
  return c;
}

// ---------- ゆか（タイル） ----------
export const TILE = 160;
export function floorTile(hue, deep, pxScale) {
  const W = Math.round(TILE * pxScale);
  const c = mk(W, W);
  const ctx = c.getContext('2d');
  ctx.scale(W / TILE, W / TILE);
  const s = deep ? 45 : 30;
  const base = hsl(hue, s, deep ? 16 : 20);
  ctx.fillStyle = base; ctx.fillRect(0, 0, TILE, TILE);
  // 4まいの 金ぞくの いた
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * 80 + 3, y = j * 80 + 3;
    const g = ctx.createLinearGradient(x, y, x + 74, y + 74);
    g.addColorStop(0, hsl(hue, s, deep ? 26 : 30)); g.addColorStop(1, hsl(hue, s, deep ? 17 : 21));
    ctx.fillStyle = g; rr(ctx, x, y, 74, 74, 6); ctx.fill();
    ctx.strokeStyle = hsl(hue, s, 40, 0.35); ctx.lineWidth = 1.5; rr(ctx, x + 1, y + 1, 72, 72, 6); ctx.stroke();
    // もよう
    ctx.strokeStyle = hsl(hue, s, 12, 0.35); ctx.lineWidth = 2;
    if ((i + j) % 2) { for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 12, y + 16 + k * 14); ctx.lineTo(x + 62, y + 16 + k * 14); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.arc(x + 37, y + 37, 18, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 37, y + 37, 8, 0, TAU); ctx.stroke(); }
    // びょう
    ctx.fillStyle = hsl(hue, s, 55, 0.7);
    for (const [a, b] of [[8, 8], [66, 8], [8, 66], [66, 66]]) { ctx.beginPath(); ctx.arc(x + a, y + b, 2.6, 0, TAU); ctx.fill(); }
  }
  return c;
}

// ---------- 主人公 ----------
export function drawHero(ctx, h, t) {
  const { x, y, fx, fy, walk, bagFill, bagLv, blink } = h;
  const bob = Math.abs(Math.sin(walk * 10)) * 3;
  ctx.save(); ctx.translate(x, y);
  // かげ
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 18, 22, 9, 0, 0, TAU); ctx.fill();
  if (blink && Math.floor(t * 16) % 2) ctx.globalAlpha = 0.45;
  const side = Math.abs(fx) > Math.abs(fy) * 0.8;
  const up = !side && fy < 0;
  const flip = fx < 0 ? -1 : 1;
  // あし
  const lp = Math.sin(walk * 10) * 6;
  ctx.fillStyle = '#2b3a67';
  ctx.beginPath(); ctx.ellipse(-7, 12 + (side ? 0 : lp * 0.4), 5.5, 8, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7, 12 - (side ? 0 : lp * 0.4), 5.5, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath(); ctx.ellipse(-7 + (side ? lp * 0.5 * flip : 0), 19, 6, 4, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7 - (side ? lp * 0.5 * flip : 0), 19, 6, 4, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -bob);
  // ふくろ（せなか）
  const bs = 11 + Math.min(10, bagLv * 0.7) + bagFill * 5;
  const drawPack = () => {
    ctx.save(); ctx.translate(side ? -flip * 15 : 0, up ? -2 : -6);
    ctx.fillStyle = '#7a4a1a'; ctx.beginPath(); ctx.ellipse(0, 2, bs, bs * 0.9, 0, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(-bs * 0.3, -bs * 0.4, 1, 0, 0, bs * 1.1);
    g.addColorStop(0, '#e8b46a'); g.addColorStop(1, '#a8682a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, bs, bs * 0.9, 0, 0, TAU); ctx.fill();
    if (bagFill > 0.02) {
      ctx.fillStyle = bagFill >= 1 ? '#fff38a' : '#ffcf2a';
      for (let i = 0; i < Math.ceil(bagFill * 5); i++) { ctx.beginPath(); ctx.arc(-bs * 0.5 + i * bs * 0.25, -bs * 0.75, 4, 0, TAU); ctx.fill(); }
    }
    ctx.fillStyle = '#5a3410'; ctx.font = `900 ${bs}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('¥', 0, 2);
    ctx.restore();
  };
  if (!up) drawPack();
  // からだ
  const bg = ctx.createLinearGradient(0, -14, 0, 10);
  bg.addColorStop(0, '#ff6b4a'); bg.addColorStop(1, '#d93a2b');
  ctx.fillStyle = bg; rr(ctx, -13, -12, 26, 24, 10); ctx.fill();
  ctx.fillStyle = '#ffd34a'; ctx.fillRect(-1.5, -10, 3, 20);
  // うで
  const ap = side ? Math.sin(walk * 10) * 5 : 0;
  ctx.fillStyle = '#ffcfa3';
  ctx.beginPath(); ctx.arc(-15, 2 + ap, 5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(15, 2 - ap, 5, 0, TAU); ctx.fill();
  // あたま
  const hx = side ? flip * 2 : 0;
  ctx.fillStyle = '#ffd7b0'; ctx.beginPath(); ctx.arc(hx, -26, 17, 0, TAU); ctx.fill();
  // かみ と ぼうし
  ctx.fillStyle = '#3b2414';
  ctx.beginPath(); ctx.arc(hx, -29, 17, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  const cg = ctx.createLinearGradient(0, -46, 0, -28);
  cg.addColorStop(0, '#ffe066'); cg.addColorStop(1, '#f5b800');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(hx, -31, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2f7cf6';
  if (up) { ctx.beginPath(); ctx.ellipse(hx, -44, 10, 4, 0, 0, TAU); ctx.fill(); }
  else if (side) { ctx.beginPath(); ctx.ellipse(hx + flip * 16, -31, 9, 3.6, 0, 0, TAU); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(hx, -31, 15, 4.5, 0, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(hx, -46, 3.2, 0, TAU); ctx.fill();
  // かお
  if (!up) {
    const ex = side ? flip * 6 : 0;
    const blinkEye = (t % 3.2) < 0.12;
    ctx.fillStyle = '#2a1a10';
    for (const dx of side ? [0, 7 * flip] : [-6, 6]) {
      if (blinkEye) ctx.fillRect(hx + ex + dx - 2.5, -24, 5, 1.6);
      else { ctx.beginPath(); ctx.ellipse(hx + ex + dx, -23.5, 2.4, 3.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + ex + dx + 0.8, -24.6, 0.9, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a1a10'; }
    }
    ctx.fillStyle = 'rgba(255,120,120,.5)';
    for (const dx of side ? [7 * flip] : [-10, 10]) { ctx.beginPath(); ctx.ellipse(hx + ex + dx, -18.5, 3.2, 2, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#7a3a20'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hx + ex + (side ? 3 * flip : 0), -18, 3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  if (up) drawPack();
  ctx.restore();
}

// ---------- ロボ ----------
// def：ROBOTS の 1つ。s：大きさ（1 = ふつう）
export function drawRobot(ctx, def, x, y, s, t, opt = {}) {
  const hover = Math.sin(t * 4 + (opt.seed || 0)) * 3;
  const col = def.color;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (!opt.noShadow) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 16, 14 - hover * 0.5, 5, 0, 0, TAU); ctx.fill(); }
  ctx.translate(0, -8 + hover);
  const flip = opt.fx < 0 ? -1 : 1;
  // ほのお・はね
  if (def.shape === 'jet' || def.shape === 'dragon' || def.shape === 'crown') {
    const fl = 8 + Math.sin(t * 30) * 3;
    const g = ctx.createLinearGradient(0, 8, 0, 14 + fl);
    g.addColorStop(0, '#fff6a0'); g.addColorStop(0.5, '#ff9a1f'); g.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = g;
    for (const dx of [-6, 6]) { ctx.beginPath(); ctx.moveTo(dx - 4, 8); ctx.lineTo(dx + 4, 8); ctx.lineTo(dx, 14 + fl); ctx.closePath(); ctx.fill(); }
  }
  if (def.shape === 'dragon') {
    const w = Math.sin(t * 9) * 0.35;
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.scale(sd, 1); ctx.rotate(w);
      const g = ctx.createLinearGradient(8, -10, 34, 0);
      g.addColorStop(0, '#ff6ad5'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#5fd3ff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(34, -18); ctx.lineTo(28, -4); ctx.lineTo(34, 4); ctx.lineTo(10, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  if (def.shape === 'star' || def.shape === 'crown' || def.shape === 'dragon') {
    ctx.save(); ctx.rotate(t * 1.5);
    ctx.fillStyle = col + '55'; star(ctx, 0, 0, 22, 12, 8); ctx.fill(); ctx.restore();
  }
  // からだ
  if (def.shape === 'tank') {
    ctx.fillStyle = '#333a48'; rr(ctx, -15, 2, 30, 9, 4); ctx.fill();
    ctx.fillStyle = '#596274'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-11 + i * 5.5, 6.5, 2.2, 0, TAU); ctx.fill(); }
    const g = ctx.createLinearGradient(0, -14, 0, 4); g.addColorStop(0, shade(col, 40)); g.addColorStop(1, shade(col, -20));
    ctx.fillStyle = g; rr(ctx, -13, -14, 26, 18, 7); ctx.fill();
  } else if (def.shape === 'jet') {
    const g = ctx.createLinearGradient(-10, -16, 10, 10); g.addColorStop(0, shade(col, 45)); g.addColorStop(1, shade(col, -25));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -2, 11, 15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = shade(col, -30);
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(-17, 10); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(17, 10); ctx.lineTo(8, 8); ctx.closePath(); ctx.fill();
  } else {
    const g = ctx.createRadialGradient(-5, -9, 2, 0, -2, 16); g.addColorStop(0, shade(col, 55)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -35));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -2, 14, 0, TAU); ctx.fill();
  }
  // かお（バイザー）
  ctx.fillStyle = '#18202e'; rr(ctx, -9 + flip * 1.5, -9, 18, 9, 4.5); ctx.fill();
  const eye = def.r >= 3 ? '#ffe86a' : '#6ff4ff';
  ctx.fillStyle = eye;
  const bl = (t + (opt.seed || 0)) % 4 < 0.12;
  for (const dx of [-4, 4]) { if (bl) ctx.fillRect(dx - 2.5 + flip * 1.5, -5, 5, 1.2); else { ctx.beginPath(); ctx.arc(dx + flip * 1.5, -4.5, 2.3, 0, TAU); ctx.fill(); } }
  // あたまの かざり
  if (def.shape === 'magnet') {
    ctx.strokeStyle = '#e53935'; ctx.lineWidth = 5; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(0, -18, 7, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e8eef6'; ctx.fillRect(-9.5, -19, 5, 4); ctx.fillRect(4.5, -19, 5, 4);
  } else if (def.shape === 'crown') {
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#b07800'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-9, -14); ctx.lineTo(-10, -24); ctx.lineTo(-5, -18); ctx.lineTo(0, -27); ctx.lineTo(5, -18); ctx.lineTo(10, -24); ctx.lineTo(9, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff3b6b'; ctx.beginPath(); ctx.arc(0, -18, 2, 0, TAU); ctx.fill();
  } else if (def.shape === 'dragon') {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.moveTo(-8, -13); ctx.lineTo(-12, -25); ctx.lineTo(-4, -15); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -13); ctx.lineTo(12, -25); ctx.lineTo(4, -15); ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = '#9aa6b8'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -22); ctx.stroke();
    ctx.fillStyle = Math.floor(t * 3 + (opt.seed || 0)) % 2 ? '#ff4d4d' : '#ffe14d';
    ctx.beginPath(); ctx.arc(0, -23, 2.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = amt / 100;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// ---------- けいびロボ ガードン ----------
export function drawGuard(ctx, g, t) {
  ctx.save(); ctx.translate(g.x, g.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 20, 22, 8, 0, 0, TAU); ctx.fill();
  const bob = Math.sin(t * 6 + g.seed) * 2;
  ctx.translate(0, bob);
  // ライト（足もとを てらす）
  ctx.fillStyle = 'rgba(255,80,80,.10)'; ctx.beginPath(); ctx.arc(0, 4, 46, 0, TAU); ctx.fill();
  const bg = ctx.createLinearGradient(0, -20, 0, 18); bg.addColorStop(0, '#5c6f99'); bg.addColorStop(1, '#2e3a5c');
  ctx.fillStyle = bg; rr(ctx, -20, -18, 40, 36, 14); ctx.fill();
  ctx.fillStyle = '#ffd34a'; ctx.fillRect(-20, 4, 40, 5);
  ctx.fillStyle = '#18202e'; rr(ctx, -14, -12, 28, 12, 6); ctx.fill();
  ctx.fillStyle = '#ff6b6b';
  const look = Math.sin(t * 2 + g.seed) * 4;
  ctx.beginPath(); ctx.arc(-5 + look, -6, 2.6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(5 + look, -6, 2.6, 0, TAU); ctx.fill();
  // サイレン
  const on = Math.floor(t * 4) % 2;
  ctx.fillStyle = on ? '#ff3b3b' : '#3b8bff';
  ctx.beginPath(); ctx.arc(0, -22, 6, Math.PI, 0); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(glowSprite(on ? 'rgba(255,60,60,1)' : 'rgba(60,140,255,1)'), -20, -42, 40, 40);
  ctx.restore();
  if (g.stun > 0) {
    ctx.fillStyle = '#fff'; ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ピピー!', 0, -36);
  }
  ctx.restore();
}

// ---------- ちょきんマシン ----------
export function drawMachine(ctx, m, t, hue, deep) {
  const { x, y, pulse } = m;
  ctx.save(); ctx.translate(x, y);
  // ゆかの ひかる 円
  const r0 = 96 + Math.sin(t * 3) * 4;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fg = ctx.createRadialGradient(0, 30, 10, 0, 30, r0);
  fg.addColorStop(0, 'rgba(255,220,90,.35)'); fg.addColorStop(1, 'rgba(255,200,60,0)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(0, 30, r0, r0 * 0.55, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,214,80,.7)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 30;
  ctx.beginPath(); ctx.ellipse(0, 30, 92, 50, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  const sc = 1 + pulse * 0.08;
  ctx.scale(sc, 2 - sc);
  // かげ
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 40, 56, 16, 0, 0, TAU); ctx.fill();
  // 本体
  const g = ctx.createLinearGradient(-50, 0, 50, 0);
  g.addColorStop(0, '#9a6a12'); g.addColorStop(0.3, '#ffd24a'); g.addColorStop(0.55, '#fff2a8'); g.addColorStop(1, '#a8740e');
  ctx.fillStyle = g; rr(ctx, -50, -60, 100, 100, 18); ctx.fill();
  ctx.strokeStyle = '#7a5208'; ctx.lineWidth = 3; rr(ctx, -50, -60, 100, 100, 18); ctx.stroke();
  // がめん
  ctx.fillStyle = '#122016'; rr(ctx, -38, -48, 76, 30, 6); ctx.fill();
  ctx.fillStyle = pulse > 0.05 ? '#aaffb8' : '#5dff7a';
  ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(m.label || 'ちょきん', 0, -33);
  // 入れ口
  ctx.fillStyle = '#3a2804'; rr(ctx, -26, -8, 52, 9, 4.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,150,' + (0.4 + pulse) + ')'; rr(ctx, -22, -6, 44, 5, 2.5); ctx.fill();
  // ¥マーク
  ctx.fillStyle = '#8a5a00'; ctx.font = '900 26px sans-serif'; ctx.fillText('¥', 0, 20);
  // ランプ
  for (let i = 0; i < 5; i++) {
    const on = (Math.floor(t * 8) + i) % 5 === 0 || pulse > 0.1;
    ctx.fillStyle = on ? '#ff4d6d' : '#7a2a3a';
    ctx.beginPath(); ctx.arc(-36 + i * 18, 34, 3.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // ひかり
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.25 + pulse * 0.7;
  ctx.drawImage(glowSprite('rgba(255,220,100,1)'), x - 90, y - 110, 180, 180);
  ctx.restore();
  void hue; void deep;
}

// ---------- とびら ----------
// d：{x, y, open(0〜1), big}
export function drawDoor(ctx, d, t, ready, hue) {
  const { x, y } = d;
  const R = d.big ? 150 : 110;
  ctx.save(); ctx.translate(x, y);
  // かべの あな（おくの 光）
  const lg = ctx.createRadialGradient(0, 0, 10, 0, 0, R);
  lg.addColorStop(0, d.open > 0 ? '#fffbe0' : '#0b0d14'); lg.addColorStop(1, d.open > 0 ? hsl(hue, 80, 60) : '#05060a');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, TAU); ctx.fill();
  // わく
  const fg = ctx.createLinearGradient(0, -R, 0, R);
  fg.addColorStop(0, '#d9dee8'); fg.addColorStop(1, '#5a6375');
  ctx.strokeStyle = fg; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#c3c9d6';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * R, Math.sin(a) * R, 4, 0, TAU); ctx.fill(); }
  // とびらの いた（ひらくと よこへ うごいて うすくなる）
  const op = d.open || 0;
  ctx.save();
  ctx.translate(op * R * 1.7, 0);
  ctx.scale(1 - op * 0.75, 1);
  const dg = ctx.createRadialGradient(-R * 0.3, -R * 0.4, 10, 0, 0, R);
  if (d.big) { dg.addColorStop(0, '#fff2a8'); dg.addColorStop(0.5, '#e0a91f'); dg.addColorStop(1, '#7a5208'); }
  else { dg.addColorStop(0, '#eef2f8'); dg.addColorStop(0.6, '#98a2b6'); dg.addColorStop(1, '#4a5366'); }
  ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 0, R * 0.88, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * 0.7, 0, TAU); ctx.stroke();
  // かんぬき
  const bolt = d.bolt || 0;
  ctx.fillStyle = '#7d8699';
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4);
    rr(ctx, R * 0.62 - bolt * R * 0.25, -7, R * 0.32, 14, 5); ctx.fill();
    ctx.restore();
  }
  // ダイヤル
  ctx.save(); ctx.rotate(d.dial || 0);
  ctx.fillStyle = '#2b3140'; ctx.beginPath(); ctx.arc(0, 0, R * 0.34, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d7dce6'; ctx.beginPath(); ctx.arc(0, 0, R * 0.28, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2b3140';
  for (let i = 0; i < 20; i++) { ctx.save(); ctx.rotate(i / 20 * TAU); ctx.fillRect(-1, -R * 0.28, 2, i % 5 ? 5 : 9); ctx.restore(); }
  ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.moveTo(0, -R * 0.24); ctx.lineTo(4, -R * 0.12); ctx.lineTo(-4, -R * 0.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9aa3b4'; ctx.beginPath(); ctx.arc(0, 0, R * 0.09, 0, TAU); ctx.fill();
  ctx.restore();
  // ハンドル
  ctx.strokeStyle = '#59627a'; ctx.lineWidth = 6;
  ctx.save(); ctx.rotate((d.dial || 0) * 0.3);
  for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(R * 0.36, 0); ctx.lineTo(R * 0.55, 0); ctx.stroke(); ctx.fillStyle = '#c33'; ctx.beginPath(); ctx.arc(R * 0.57, 0, 6, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  // あけられる ときは ひかる
  if (ready && op === 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 + Math.sin(t * 6) * 0.3;
    ctx.strokeStyle = '#ffe680'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R + 12, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ---------- かべの かざり ----------
export function drawPile(ctx, x, y, s, hue, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 6, 46, 14, 0, 0, TAU); ctx.fill();
  const c1 = kind === 'deep' ? hsl(hue, 90, 65) : '#ffcc33', c2 = kind === 'deep' ? hsl(hue, 80, 40) : '#c98a00';
  for (let row = 0; row < 4; row++) {
    const n = 5 - row;
    for (let i = 0; i < n; i++) {
      const cx = (i - (n - 1) / 2) * 16, cy = -row * 9;
      ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 10, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(cx, cy, 10, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(cx - 3, cy - 1.5, 4, 1.4, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
