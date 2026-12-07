// え（ぜんぶ ずけいで かく。がぞうの ファイルは つかわない）
// おんなのこは「あしもと＝(0,0)、せの たかさ やく 300」の ざひょうで かく。
import { ITEM, COLORS, HAIR_COLORS, SKINS } from './data.mjs';

const TAU = Math.PI * 2;
const lerp = (a, b, u) => a + (b - a) * u;
const col = k => COLORS[k] || COLORS.white;

// ---------- こまかい どうぐ ----------
function fs(ctx, fill, stroke, lw = 2.5) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function starPath(ctx, x, y, r, n = 5, inner = 0.45, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + i * Math.PI / n, rad = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
}
export function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.05, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
  ctx.closePath();
}
export function sparkle(ctx, x, y, r, color = '#fff') {
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = color; ctx.fill();
}
function line(ctx, pts, w, color) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
// ふちどり つきの ふとい せん
function tube(ctx, pts, w, fill, edge) { line(ctx, pts, w + 3, edge); line(ctx, pts, w, fill); }
function scallops(ctx, x0, x1, y, r, fill, stroke) {
  const n = Math.max(2, Math.round((x1 - x0) / (r * 1.6)));
  for (let i = 0; i <= n; i++) {
    ctx.beginPath(); ctx.arc(lerp(x0, x1, i / n), y, r, 0, TAU); fs(ctx, fill, stroke, 1.6);
  }
}

// ---------- ポーズ ----------
const ARM = 34;
function armPts(side, a1, a2) {
  const sx = side * 27, sy = -184;
  const ex = sx + side * Math.sin(a1) * ARM, ey = sy + Math.cos(a1) * ARM;
  const hx = ex + side * Math.sin(a2) * ARM, hy = ey + Math.cos(a2) * ARM;
  return { side, sx, sy, ex, ey, hx, hy, a2 };
}
export function makePose(o = {}) {
  const t = o.t || 0, pose = o.pose || 'idle';
  let aL = [0.16, 0.1], aR = [0.16, 0.1], lift = [0, 0], bob = 0, jitter = 0;
  if (pose === 'walk') {
    const ph = o.walkPh || 0, s = Math.sin(ph);
    aL = [0.12 + 0.22 * s, 0.05 + 0.25 * s]; aR = [0.12 - 0.22 * s, 0.05 - 0.25 * s];
    lift = [Math.max(0, s) * 9, Math.max(0, -s) * 9]; bob = -Math.abs(Math.cos(ph)) * 4;
  } else if (pose === 'wave') {
    aR = [2.45, 2.85 + Math.sin(t * 14) * 0.35];
  } else if (pose === 'spin') {
    aL = [1.15, 1.25]; aR = [1.15, 1.25];
  } else if (pose === 'peace') {
    aR = [2.35, 3.35]; aL = [0.8, -0.85];
  } else if (pose === 'hip') {
    aL = [0.8, -0.85]; aR = [0.8, -0.85];
  } else if (pose === 'cheer') {
    const b = Math.sin(t * 9) * 0.15;
    aL = [2.6 + b, 2.85 + b]; aR = [2.6 - b, 2.85 - b]; bob = -Math.abs(Math.sin(t * 9)) * 10;
  } else if (pose === 'hop') {
    aL = [0.6, 0.9]; aR = [0.6, 0.9]; bob = -Math.abs(Math.sin(t * 8)) * 14;
  } else if (pose === 'shiver') {
    aL = [0.5, -1.2]; aR = [0.5, -1.2]; jitter = Math.sin(t * 70) * 1.6;
  } else if (pose === 'sad') {
    aL = [0.08, 0.04]; aR = [0.08, 0.04];
  } else {
    const br = Math.sin(t * 2.2) * 0.03;
    aL = [0.16 + br, 0.1 + br]; aR = [0.16 + br, 0.1 + br];
  }
  const legs = [-1, 1].map((s, i) => ({ side: s, hx: s * 11, hy: -118, ax: s * 12, ay: -14 - lift[i] }));
  return {
    t, pose, bob, jitter,
    armL: armPts(-1, aL[0], aL[1]), armR: armPts(1, aR[0], aR[1]),
    legs,
  };
}
const legPt = (L, u) => [lerp(L.hx, L.ax, u), lerp(L.hy, L.ay, u)];

// ---------- からだ ----------
function torsoPath(ctx, hem = -118, flare = 0, neckDip = 0) {
  ctx.beginPath();
  ctx.moveTo(-12, -197);
  ctx.quadraticCurveTo(0, -186 + neckDip, 12, -197);
  ctx.lineTo(26, -193);
  ctx.quadraticCurveTo(34, -189, 32, -176);
  ctx.lineTo(26, -142);
  ctx.lineTo(28 + flare, hem);
  ctx.quadraticCurveTo(0, hem + 4, -28 - flare, hem);
  ctx.lineTo(-26, -142);
  ctx.lineTo(-32, -176);
  ctx.quadraticCurveTo(-34, -189, -26, -193);
  ctx.closePath();
}
function skinBody(ctx, S) {
  // くび
  rr(ctx, -8, -210, 16, 22, 6); fs(ctx, S.c, S.d, 2);
  torsoPath(ctx, -116, 0, 4); fs(ctx, S.c, S.d, 2);
}

// ---------- かみ ----------
function hairBack(ctx, style, H, t) {
  const sw = Math.sin(t * 2.4) * 3;
  ctx.save();
  ctx.fillStyle = H.c; ctx.strokeStyle = H.d; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  const cap = bottom => {
    ctx.beginPath();
    ctx.arc(0, -250, 53, Math.PI, 0);
    ctx.lineTo(54, bottom); ctx.quadraticCurveTo(0, bottom + 10, -54, bottom);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  if (style === 'long') {
    ctx.beginPath();
    ctx.arc(0, -250, 54, Math.PI, 0);
    ctx.quadraticCurveTo(62, -190, 52 + sw, -150);
    ctx.quadraticCurveTo(40 + sw, -142, 30 + sw, -152);
    ctx.quadraticCurveTo(0, -140, -30 + sw, -152);
    ctx.quadraticCurveTo(-40 + sw, -142, -52 + sw, -150);
    ctx.quadraticCurveTo(-62, -190, -54, -250);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (style === 'bob') {
    ctx.beginPath();
    ctx.arc(0, -250, 55, Math.PI, 0);
    ctx.quadraticCurveTo(60, -214, 50, -200);
    ctx.quadraticCurveTo(0, -196, -50, -200);
    ctx.quadraticCurveTo(-60, -214, -55, -250);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (style === 'twin') {
    cap(-226);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 42, -268);
      ctx.bezierCurveTo(s * 90, -262, s * (80 + sw), -190, s * (60 + sw), -158);
      ctx.bezierCurveTo(s * (66 + sw), -190, s * 62, -232, s * 40, -246);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (style === 'pony') {
    cap(-222);
    ctx.beginPath();
    ctx.moveTo(30, -290);
    ctx.bezierCurveTo(96, -290, 86 + sw, -200, 64 + sw * 1.5, -160);
    ctx.bezierCurveTo(70 + sw, -210, 66, -254, 38, -266);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (style === 'braid') {
    cap(-214);
  } else if (style === 'bun') {
    cap(-220);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 34, -292, 19, 0, TAU); ctx.fill(); ctx.stroke(); }
  } else if (style === 'fluffy') {
    const pts = [[-56, -258], [-62, -226], [-58, -194], [-48, -168], [-24, -160], [0, -158], [24, -160], [48, -168], [58, -194], [62, -226], [56, -258], [0, -262]];
    ctx.beginPath(); ctx.arc(0, -250, 54, Math.PI, 0); ctx.lineTo(54, -200); ctx.lineTo(-54, -200); ctx.closePath(); ctx.fill();
    for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x + (y > -200 ? sw * 0.5 : 0), y, 19, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -220, 54, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function hairFront(ctx, style, H, t, back) {
  const sw = Math.sin(t * 2.4) * 2;
  ctx.save();
  ctx.fillStyle = H.c; ctx.strokeStyle = H.d; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  if (back) {
    // うしろむき：あたまを かみで おおう
    ctx.beginPath(); ctx.ellipse(0, -248, 50, 48, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore(); return;
  }
  // まえがみ
  ctx.beginPath();
  ctx.moveTo(-49, -232);
  ctx.quadraticCurveTo(-52, -302, 0, -300);
  ctx.quadraticCurveTo(52, -302, 49, -232);
  ctx.quadraticCurveTo(42, -248, 32, -236);
  ctx.quadraticCurveTo(22, -254, 11, -238);
  ctx.quadraticCurveTo(0, -252, -11, -238);
  ctx.quadraticCurveTo(-22, -254, -32, -236);
  ctx.quadraticCurveTo(-42, -248, -49, -232);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // よこの かみ
  const side = (len, w = 9) => {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 50, -252);
      ctx.quadraticCurveTo(s * (52 + w), -228, s * (48 + sw * s), len);
      ctx.quadraticCurveTo(s * 40, -226, s * 40, -250);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  };
  if (style === 'long' || style === 'fluffy') side(-186, 10);
  else if (style === 'bob') side(-202, 8);
  else side(-214, 6);
  if (style === 'braid') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = H.c; ctx.strokeStyle = H.d; ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.ellipse(s * 40 + sw * (i / 6), -216 + i * 12, 9 - i * 0.4, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(s * 40 + sw, -146, 5, 0, TAU); fs(ctx, '#ff8fc0', '#de5f97', 1.6);
    }
  }
  if (style === 'twin') for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 44, -264, 7, 0, TAU); fs(ctx, '#ff8fc0', '#de5f97', 1.6); }
  if (style === 'pony') { ctx.beginPath(); ctx.arc(36, -284, 7, 0, TAU); fs(ctx, '#ff8fc0', '#de5f97', 1.6); }
  if (style === 'bun') for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 22, -298, 5, 0, TAU); fs(ctx, '#ff8fc0', '#de5f97', 1.6); }
  // つや
  ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -262, 34, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
}

// ---------- かお ----------
function face(ctx, S, o) {
  ctx.beginPath(); ctx.ellipse(0, -246, 47, 45, 0, 0, TAU); fs(ctx, S.c, S.d, 2.2);
  const blink = o.blink;
  for (const s of [-1, 1]) {
    const x = s * 17, y = -234;
    if (blink || (o.wink && s === 1)) {
      ctx.beginPath(); ctx.moveTo(x - 7, y + (o.wink && !blink ? 2 : 0)); ctx.quadraticCurveTo(x, y - (o.wink && !blink ? 7 : -4), x + 7, y + (o.wink && !blink ? 2 : 0));
      ctx.strokeStyle = '#4a2f4f'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      continue;
    }
    ctx.beginPath(); ctx.ellipse(x, y, 7, 10, 0, 0, TAU); ctx.fillStyle = '#4a2f4f'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 4, 5, 5, 0, 0, TAU); ctx.fillStyle = '#8a5a9a'; ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x - 2, y - 4, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 2.5, y + 3, 1.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + s * 5, y - 8); ctx.lineTo(x + s * 10, y - 11);
    ctx.strokeStyle = '#4a2f4f'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#ff8fb0';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 30, -220, 7, 4, 0, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  const m = o.mouth || 'smile';
  if (m === 'open') {
    ctx.beginPath(); ctx.moveTo(-7, -217); ctx.quadraticCurveTo(0, -204, 7, -217); ctx.closePath();
    fs(ctx, '#e8506e', '#b8344f', 1.6);
  } else if (m === 'o') {
    ctx.beginPath(); ctx.ellipse(0, -213, 3.5, 4.5, 0, 0, TAU); fs(ctx, '#e8506e', '#b8344f', 1.4);
  } else {
    ctx.beginPath(); ctx.moveTo(-6, -217); ctx.quadraticCurveTo(0, -211, 6, -217);
    ctx.strokeStyle = '#b8344f'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
  }
}

// ---------- うで ----------
function armSkin(ctx, A, S) {
  tube(ctx, [[A.sx, A.sy], [A.ex, A.ey], [A.hx, A.hy]], 11, S.c, S.d);
}
function hand(ctx, A, S) {
  ctx.beginPath(); ctx.arc(A.hx, A.hy, 7, 0, TAU); fs(ctx, S.c, S.d, 2);
}
function sleeve(ctx, A, type, C, cuff) {
  if (!type || type === 'none') return;
  const up = u => [lerp(A.sx, A.ex, u), lerp(A.sy, A.ey, u)];
  const lo = u => [lerp(A.ex, A.hx, u), lerp(A.ey, A.hy, u)];
  if (type === 'short' || type === 'puff') tube(ctx, [[A.sx, A.sy], up(0.55)], 17, C.c, C.d);
  if (type === 'long' || type === 'longpuff') {
    tube(ctx, [[A.sx, A.sy], [A.ex, A.ey], lo(0.82)], 15, C.c, C.d);
    const [cx, cy] = lo(0.82);
    ctx.beginPath(); ctx.arc(cx, cy, 8.5, 0, TAU); fs(ctx, cuff || C.l, C.d, 1.8);
  }
  if (type === 'wide') {
    tube(ctx, [[A.sx, A.sy], [A.ex, A.ey], lo(0.6)], 22, C.c, C.d);
    const [cx, cy] = lo(0.55);
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 12, 14, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
  }
  if (type === 'puff' || type === 'longpuff') {
    const [px, py] = up(0.28);
    ctx.beginPath(); ctx.arc(px, py, 13.5, 0, TAU); fs(ctx, C.c, C.d, 2.2);
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(px - 3, py - 4, 5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1;
  }
}

// ---------- うえ ----------
const TOPS = {
  tee(ctx, C) {
    torsoPath(ctx, -120, 2); fs(ctx, C.c, C.d);
    heartPath(ctx, 0, -158, 8); ctx.fillStyle = C === COLORS.white ? COLORS.pink.c : C.l; ctx.fill();
  },
  border(ctx, C) {
    torsoPath(ctx, -120, 2); fs(ctx, C.c);
    ctx.save(); ctx.clip(); ctx.fillStyle = C === COLORS.white ? COLORS.navy.c : '#fff';
    for (let y = -188; y < -118; y += 13) ctx.fillRect(-40, y, 80, 6);
    ctx.restore();
    torsoPath(ctx, -120, 2); fs(ctx, null, C.d);
  },
  sailor(ctx, C) {
    torsoPath(ctx, -122, 2); fs(ctx, C.c, C.d);
    const N = COLORS.navy;
    ctx.beginPath();
    ctx.moveTo(-14, -197); ctx.lineTo(-30, -192); ctx.lineTo(-33, -174); ctx.lineTo(0, -150);
    ctx.lineTo(33, -174); ctx.lineTo(30, -192); ctx.lineTo(14, -197); ctx.quadraticCurveTo(0, -180, -14, -197);
    ctx.closePath(); fs(ctx, C === N ? COLORS.white.c : N.c, N.d, 2);
    ctx.beginPath(); ctx.moveTo(-27, -184); ctx.lineTo(0, -162); ctx.lineTo(27, -184);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    const R = COLORS.red;
    ctx.beginPath(); ctx.moveTo(-9, -160); ctx.lineTo(9, -160); ctx.lineTo(0, -150); ctx.closePath(); fs(ctx, R.c, R.d, 1.8);
    ctx.beginPath(); ctx.moveTo(-3, -153); ctx.lineTo(-10, -132); ctx.lineTo(-2, -136); ctx.closePath(); fs(ctx, R.c, R.d, 1.8);
    ctx.beginPath(); ctx.moveTo(3, -153); ctx.lineTo(10, -132); ctx.lineTo(2, -136); ctx.closePath(); fs(ctx, R.c, R.d, 1.8);
  },
  blouse(ctx, C) {
    torsoPath(ctx, -122, 3); fs(ctx, C.c, C.d);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, -190); ctx.quadraticCurveTo(s * 20, -200, s * 22, -184); ctx.quadraticCurveTo(s * 12, -176, 0, -184);
      ctx.closePath(); fs(ctx, '#fff', COLORS.white.d, 1.8);
    }
    const B = C === COLORS.white ? COLORS.red : COLORS.white;
    ctx.beginPath(); ctx.ellipse(-7, -184, 7, 4, 0.3, 0, TAU); ctx.ellipse(7, -184, 7, 4, -0.3, 0, TAU); fs(ctx, B.c, B.d, 1.5);
    for (let y = -170; y < -125; y += 13) { ctx.beginPath(); ctx.arc(0, y, 2.2, 0, TAU); ctx.fillStyle = C.d; ctx.fill(); }
  },
  tank(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-22, -178); ctx.quadraticCurveTo(0, -168, 22, -178);
    ctx.lineTo(27, -142); ctx.lineTo(30, -120); ctx.quadraticCurveTo(0, -116, -30, -120); ctx.lineTo(-27, -142); ctx.closePath();
    fs(ctx, C.c, C.d);
    for (const s of [-1, 1]) tube(ctx, [[s * 19, -178], [s * 17, -196]], 5, C.c, C.d);
    starPath(ctx, 0, -146, 9); ctx.fillStyle = C === COLORS.white ? COLORS.orange.c : '#fff'; ctx.fill();
  },
  coat(ctx, C) {
    torsoPath(ctx, -86, 16); fs(ctx, C.c, C.d);
    ctx.beginPath(); ctx.moveTo(0, -186); ctx.lineTo(0, -88); ctx.strokeStyle = C.d; ctx.lineWidth = 2; ctx.stroke();
    scallops(ctx, -44, 44, -88, 6.5, '#fff', COLORS.white.d);
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 5, -195 + Math.abs(i) * 1.2, 7, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 1.4); }
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -168 + i * 20, 4.5, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 1.4); }
  },
  sweater(ctx, C) {
    torsoPath(ctx, -116, 3); fs(ctx, C.c, C.d);
    ctx.save(); torsoPath(ctx, -116, 3); ctx.clip();
    ctx.strokeStyle = C.d; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5;
    for (let x = -30; x <= 30; x += 7) { ctx.beginPath(); ctx.moveTo(x, -190); ctx.lineTo(x, -116); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.strokeStyle = C === COLORS.white ? COLORS.blue.c : '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); for (let x = -34; x <= 34; x += 8) ctx.lineTo(x, -162 + ((x / 8) % 2 ? 5 : -5)); ctx.stroke();
    ctx.fillStyle = C.d; ctx.fillRect(-40, -126, 80, 10);
    ctx.restore();
    rr(ctx, -13, -212, 26, 20, 7); fs(ctx, C.c, C.d, 2);
  },
  sparkle(ctx, C) {
    torsoPath(ctx, -122, 3); fs(ctx, C.c, C.d);
    ctx.save(); torsoPath(ctx, -122, 3); ctx.clip();
    const g = ctx.createLinearGradient(-30, -190, 30, -120);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.35)');
    ctx.fillStyle = g; ctx.fillRect(-40, -200, 80, 90);
    ctx.restore();
    for (const [x, y, r] of [[-14, -170, 6], [12, -160, 5], [-6, -140, 4], [18, -136, 5], [2, -180, 3.5]]) sparkle(ctx, x, y, r, '#fffbe0');
  },
  frilltop(ctx, C) {
    torsoPath(ctx, -126, 3); fs(ctx, C.c, C.d);
    scallops(ctx, -30, 30, -126, 5.5, '#fff', COLORS.white.d);
    scallops(ctx, -14, 14, -192, 4.5, '#fff', COLORS.white.d);
    ctx.beginPath(); ctx.ellipse(-9, -172, 9, 6, 0.3, 0, TAU); ctx.ellipse(9, -172, 9, 6, -0.3, 0, TAU); fs(ctx, C.d, C.d, 1);
    heartPath(ctx, 0, -170, 5); ctx.fillStyle = '#fff'; ctx.fill();
  },
  hoodie(ctx, C) {
    torsoPath(ctx, -118, 3); fs(ctx, C.c, C.d);
    ctx.beginPath(); ctx.ellipse(0, -194, 24, 9, 0, 0, TAU); fs(ctx, C.d, C.d, 1);
    rr(ctx, -16, -148, 32, 20, 6); fs(ctx, C.l, C.d, 2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -188); ctx.lineTo(-7, -168); ctx.moveTo(6, -188); ctx.lineTo(7, -168); ctx.stroke();
  },
  jacket(ctx, C) {
    torsoPath(ctx, -116, 4); fs(ctx, C.c, C.d);
    ctx.beginPath(); ctx.moveTo(-12, -196); ctx.lineTo(0, -150); ctx.lineTo(12, -196); ctx.closePath(); fs(ctx, '#fff', COLORS.white.d, 1.5);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 12, -196); ctx.lineTo(s * 22, -190); ctx.lineTo(s * 8, -164); ctx.lineTo(0, -150); ctx.closePath(); fs(ctx, C.d, C.d, 1); }
    ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -118); ctx.strokeStyle = C.d; ctx.lineWidth = 2; ctx.stroke();
    for (const y of [-140, -128]) { ctx.beginPath(); ctx.arc(-4, y, 2.6, 0, TAU); fs(ctx, '#ffd966'); }
  },
};
const TOP_SLEEVE = { hoodie: 'long', jacket: 'long', tee: 'short', border: 'short', sailor: 'short', blouse: 'longpuff', tank: 'none', coat: 'long', sweater: 'long', sparkle: 'puff', frilltop: 'puff' };

// ---------- した ----------
function skirtPath(ctx, hem, w) {
  ctx.beginPath(); ctx.moveTo(-27, -136); ctx.lineTo(27, -136); ctx.lineTo(w, hem); ctx.quadraticCurveTo(0, hem + 6, -w, hem); ctx.closePath();
}
const BOTTOMS = {
  skirt(ctx, C) {
    skirtPath(ctx, -84, 46); fs(ctx, C.c, C.d);
    ctx.beginPath(); ctx.moveTo(-42, -90); ctx.quadraticCurveTo(0, -84, 42, -90); ctx.strokeStyle = C.l; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    rr(ctx, -28, -138, 56, 8, 4); fs(ctx, C.d);
  },
  pleats(ctx, C) {
    skirtPath(ctx, -86, 44); fs(ctx, C.c, C.d);
    ctx.strokeStyle = C.d; ctx.lineWidth = 1.8;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 7.5, -132); ctx.lineTo(i * 13.5, -84); ctx.stroke(); }
    rr(ctx, -28, -138, 56, 8, 4); fs(ctx, C.d);
  },
  tutu(ctx, C) {
    for (let k = 0; k < 3; k++) {
      const y = -108 + k * 5, rx = 56 - k * 6;
      ctx.beginPath(); ctx.ellipse(0, y, rx, 14, 0, 0, TAU); fs(ctx, k % 2 ? C.l : C.c, C.d, 1.8);
      scallops(ctx, -rx + 6, rx - 6, y + 11, 5, k % 2 ? C.l : C.c, C.d);
    }
    rr(ctx, -28, -138, 56, 22, 6); fs(ctx, C.c, C.d, 2);
    for (const [x, y] of [[-30, -108], [22, -104], [-4, -100]]) sparkle(ctx, x, y, 4, '#fff');
  },
  shorts(ctx, C, P) {
    for (const L of P.legs) tube(ctx, [[L.hx, -126], legPt(L, 0.26)], 22, C.c, C.d);
    rr(ctx, -28, -138, 56, 26, 6); fs(ctx, C.c, C.d, 2);
    rr(ctx, -28, -138, 56, 7, 3); fs(ctx, C.d);
  },
  pants(ctx, C, P) {
    for (const L of P.legs) tube(ctx, [[L.hx, -126], legPt(L, 0.9)], 21, C.c, C.d);
    rr(ctx, -28, -138, 56, 26, 6); fs(ctx, C.c, C.d, 2);
    for (const L of P.legs) { const [x, y] = legPt(L, 0.88); rr(ctx, x - 12, y - 4, 24, 8, 4); fs(ctx, C.d); }
  },
  jeans(ctx, C, P) {
    for (const L of P.legs) tube(ctx, [[L.hx, -126], legPt(L, 0.9)], 20, C.c, C.d);
    rr(ctx, -28, -138, 56, 24, 6); fs(ctx, C.c, C.d, 2);
    ctx.strokeStyle = '#ffd08a'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
    for (const L of P.legs) { const a = legPt(L, 0.1), b = legPt(L, 0.85); ctx.beginPath(); ctx.moveTo(a[0] + L.side * 5, a[1]); ctx.lineTo(b[0] + L.side * 5, b[1]); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-24, -132); ctx.quadraticCurveTo(-14, -124, -10, -134); ctx.moveTo(24, -132); ctx.quadraticCurveTo(14, -124, 10, -134); ctx.stroke();
    ctx.setLineDash([]);
  },
};

// ---------- ワンピース ----------
function checks(ctx, step = 10) {
  ctx.save(); ctx.clip(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff';
  for (let x = -100; x < 100; x += step * 2) ctx.fillRect(x, -220, step * 0.8, 230);
  for (let y = -220; y < 10; y += step * 2) ctx.fillRect(-100, y, 200, step * 0.8);
  ctx.restore();
}
const DRESSES = {
  apron(ctx, C) {
    skirtPath(ctx, -82, 50); fs(ctx, C.c); skirtPath(ctx, -82, 50); checks(ctx); skirtPath(ctx, -82, 50); fs(ctx, null, C.d);
    torsoPath(ctx, -132, 0); fs(ctx, C.c); torsoPath(ctx, -132, 0); checks(ctx); torsoPath(ctx, -132, 0); fs(ctx, null, C.d);
    // エプロン
    ctx.beginPath(); ctx.moveTo(-22, -134); ctx.lineTo(22, -134); ctx.lineTo(30, -94); ctx.quadraticCurveTo(0, -88, -30, -94); ctx.closePath();
    fs(ctx, '#fff', COLORS.white.d, 2);
    scallops(ctx, -28, 28, -93, 4, '#fff', COLORS.white.d);
    rr(ctx, -13, -176, 26, 40, 5); fs(ctx, '#fff', COLORS.white.d, 2);
    heartPath(ctx, 0, -116, 7); ctx.fillStyle = C.c; ctx.fill();
  },
  swimsuit(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-22, -180); ctx.quadraticCurveTo(0, -170, 22, -180);
    ctx.lineTo(27, -142); ctx.lineTo(29, -116); ctx.quadraticCurveTo(0, -108, -29, -116); ctx.lineTo(-27, -142); ctx.closePath();
    fs(ctx, C.c, C.d);
    for (const s of [-1, 1]) tube(ctx, [[s * 18, -180], [s * 17, -196]], 5, C.c, C.d);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-22, -180); ctx.quadraticCurveTo(0, -170, 22, -180); ctx.lineTo(29, -116); ctx.lineTo(-29, -116); ctx.closePath(); ctx.clip();
    ctx.fillStyle = C === COLORS.white ? COLORS.blue.c : '#fff';
    for (let y = -176, r = 0; y < -110; y += 12, r++) for (let x = -30 + (r % 2) * 7; x < 32; x += 14) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); }
    ctx.restore();
    scallops(ctx, -32, 32, -114, 6, C.l, C.d);
  },
  partydress(ctx, C) {
    // チュール
    ctx.beginPath(); ctx.moveTo(-27, -136); ctx.lineTo(27, -136); ctx.lineTo(58, -84); ctx.quadraticCurveTo(0, -76, -58, -84); ctx.closePath();
    ctx.globalAlpha = 0.6; fs(ctx, C.l); ctx.globalAlpha = 1;
    skirtPath(ctx, -90, 50); fs(ctx, C.c, C.d);
    scallops(ctx, -48, 48, -90, 6, C.c, C.d);
    ctx.beginPath();
    ctx.moveTo(-22, -182); ctx.quadraticCurveTo(0, -172, 22, -182);
    ctx.lineTo(27, -142); ctx.lineTo(27, -132); ctx.lineTo(-27, -132); ctx.lineTo(-27, -142); ctx.closePath();
    fs(ctx, C.c, C.d);
    for (const s of [-1, 1]) tube(ctx, [[s * 18, -182], [s * 17, -196]], 4, C.d, C.d);
    ctx.beginPath(); ctx.ellipse(-12, -134, 12, 7, 0.4, 0, TAU); ctx.ellipse(12, -134, 12, 7, -0.4, 0, TAU); fs(ctx, C.d, C.d, 1);
    ctx.beginPath(); ctx.arc(0, -134, 4, 0, TAU); fs(ctx, '#fff');
    for (const [x, y, r] of [[-26, -112, 4.5], [20, -104, 5], [-6, -96, 3.5], [32, -92, 3.5], [-36, -94, 3], [8, -160, 4]]) sparkle(ctx, x, y, r, '#fffbe0');
  },
  princess(ctx, C) {
    const g = ctx.createLinearGradient(0, -136, 0, -8);
    g.addColorStop(0, C.c); g.addColorStop(1, C.l);
    ctx.beginPath(); ctx.moveTo(-24, -138); ctx.bezierCurveTo(-46, -110, -86, -60, -86, -12);
    ctx.quadraticCurveTo(0, 0, 86, -12); ctx.bezierCurveTo(86, -60, 46, -110, 24, -138); ctx.closePath();
    fs(ctx, g, C.d);
    // まえの ぬの
    ctx.beginPath(); ctx.moveTo(-8, -134); ctx.quadraticCurveTo(-34, -60, -40, -8); ctx.quadraticCurveTo(0, -2, 40, -8); ctx.quadraticCurveTo(34, -60, 8, -134); ctx.closePath();
    fs(ctx, '#fff', C.d, 1.8); ctx.globalAlpha = 0.35; ctx.fillStyle = C.l; ctx.fill(); ctx.globalAlpha = 1;
    scallops(ctx, -84, 84, -10, 7, C.l, C.d);
    ctx.strokeStyle = C.d; ctx.lineWidth = 2.2;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 12, -112); ctx.quadraticCurveTo(s * 40, -88, s * 66, -60); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 66, -60, 7, 5, 0, 0, TAU); ctx.ellipse(s * 66, -60, 5, 7, 0, 0, TAU); fs(ctx, C.d);
    }
    torsoPath(ctx, -132, 0, 6); fs(ctx, C.c, C.d);
    ctx.beginPath(); ctx.moveTo(-10, -180); ctx.lineTo(0, -136); ctx.lineTo(10, -180); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, -27, -140, 54, 8, 4); fs(ctx, C.d);
    for (const [x, y, r] of [[-50, -60, 5], [44, -40, 6], [-20, -30, 4], [60, -24, 4], [-64, -22, 4], [16, -80, 4], [0, -190, 4]]) sparkle(ctx, x, y, r, '#fffbe0');
  },
  idoldress(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-27, -136); ctx.lineTo(27, -136); ctx.lineTo(56, -86); ctx.quadraticCurveTo(0, -80, -56, -86); ctx.closePath(); fs(ctx, '#fff', COLORS.white.d);
    scallops(ctx, -54, 54, -86, 5.5, '#fff', COLORS.white.d);
    skirtPath(ctx, -96, 48); fs(ctx, C.c, C.d);
    scallops(ctx, -46, 46, -96, 6, C.c, C.d);
    ctx.beginPath(); ctx.moveTo(-36, -112); ctx.quadraticCurveTo(0, -106, 36, -112); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    torsoPath(ctx, -132, 0); fs(ctx, C.c, C.d);
    scallops(ctx, -14, 14, -192, 4.5, '#fff', COLORS.white.d);
    rr(ctx, -27, -140, 54, 8, 4); fs(ctx, '#fff', COLORS.white.d, 1.5);
    ctx.beginPath(); ctx.ellipse(-12, -170, 13, 8, 0.35, 0, TAU); ctx.ellipse(12, -170, 13, 8, -0.35, 0, TAU); fs(ctx, C.d, C.d, 1);
    heartPath(ctx, 0, -168, 6.5); fs(ctx, '#fff');
    for (const [x, y] of [[-30, -100], [26, -104], [0, -120]]) { heartPath(ctx, x, y, 3.5); fs(ctx, '#fff'); }
  },
  simple(ctx, C) {
    skirtPath(ctx, -84, 46); fs(ctx, C.c, C.d);
    torsoPath(ctx, -132, 0); fs(ctx, C.c, C.d);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -190); ctx.quadraticCurveTo(s * 18, -198, s * 20, -184); ctx.quadraticCurveTo(s * 10, -178, 0, -186); ctx.closePath(); fs(ctx, '#fff', COLORS.white.d, 1.6); }
    rr(ctx, -27, -138, 54, 7, 3); fs(ctx, C.d);
    ctx.beginPath(); ctx.ellipse(-8, -134, 7, 4.5, 0.4, 0, TAU); ctx.ellipse(8, -134, 7, 4.5, -0.4, 0, TAU); fs(ctx, C.d, C.d, 1);
  },
  yukata(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-28, -136); ctx.lineTo(28, -136); ctx.lineTo(31, -40); ctx.quadraticCurveTo(0, -36, -31, -40); ctx.closePath(); fs(ctx, C.c, C.d);
    torsoPath(ctx, -132, 0); fs(ctx, C.c, C.d);
    ctx.save(); ctx.beginPath(); ctx.rect(-40, -200, 80, 162); ctx.clip();
    const flower = (x, y) => { for (let k = 0; k < 5; k++) { const b = k * TAU / 5; ctx.beginPath(); ctx.arc(x + Math.cos(b) * 4, y + Math.sin(b) * 4, 3.4, 0, TAU); ctx.fillStyle = C === COLORS.white ? COLORS.pink.c : '#fff'; ctx.fill(); } ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fillStyle = '#ffd84f'; ctx.fill(); };
    for (const [x, y] of [[-16, -174], [14, -112], [-12, -90], [16, -66], [-18, -52], [4, -178]]) flower(x, y);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-12, -197); ctx.lineTo(8, -150); ctx.moveTo(12, -197); ctx.lineTo(-2, -164); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    const O = C === COLORS.red ? COLORS.yellow : COLORS.red;
    rr(ctx, -29, -152, 58, 20, 3); fs(ctx, O.c, O.d, 2);
    ctx.beginPath(); ctx.ellipse(-36, -146, 10, 7, -0.3, 0, TAU); ctx.ellipse(36, -146, 10, 7, 0.3, 0, TAU); fs(ctx, O.c, O.d, 1.6);
  },
  santa(ctx, C) {
    skirtPath(ctx, -86, 48); fs(ctx, C.c, C.d);
    scallops(ctx, -46, 46, -86, 6.5, '#fff', COLORS.white.d);
    torsoPath(ctx, -132, 0); fs(ctx, C.c, C.d);
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 5, -195 + Math.abs(i) * 1.2, 6.5, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 1.3); }
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(0, -172 + i * 16, 4, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 1.3); }
    rr(ctx, -28, -140, 56, 9, 3); fs(ctx, '#3e3440');
    rr(ctx, -7, -142, 14, 13, 2); fs(ctx, '#ffd966', '#c99a26', 1.6);
  },
  kigurumi(ctx, C, P) {
    for (const L of P.legs) tube(ctx, [[L.hx, -126], legPt(L, 0.95)], 24, C.c, C.d);
    torsoPath(ctx, -108, 8); fs(ctx, C.c, C.d);
    ctx.beginPath(); ctx.ellipse(0, -146, 17, 24, 0, 0, TAU); fs(ctx, C.l, C.d, 1.6);
    for (const L of P.legs) { const [x, y] = legPt(L, 0.95); ctx.beginPath(); ctx.ellipse(x, y, 11, 6, 0, 0, TAU); fs(ctx, C.l); }
  },
  witch(ctx, C) {
    const K = C === COLORS.purple ? COLORS.navy : COLORS.purple;
    ctx.beginPath(); ctx.moveTo(-28, -190); ctx.lineTo(-62, -60); ctx.quadraticCurveTo(0, -48, 62, -60); ctx.lineTo(28, -190); ctx.closePath(); fs(ctx, K.d, K.d, 2);
    ctx.beginPath(); ctx.moveTo(-27, -136); ctx.lineTo(27, -136);
    const n = 8; for (let i = 0; i <= n; i++) { const x = 54 - (108 * i) / n; ctx.lineTo(x, i % 2 ? -88 : -76); }
    ctx.closePath(); fs(ctx, C.c, C.d);
    torsoPath(ctx, -132, 0); fs(ctx, C.c, C.d);
    rr(ctx, -27, -140, 54, 8, 3); fs(ctx, '#3e3440');
    for (const [x, y, r] of [[-30, -104, 5], [20, -96, 4], [0, -116, 3.5], [36, -86, 3.5]]) { starPath(ctx, x, y, r); fs(ctx, '#ffd84f'); }
    ctx.beginPath(); ctx.arc(0, -186, 4.5, 0, TAU); fs(ctx, '#ffd84f', '#c99a26', 1.2);
  },
  rainbow(ctx) {
    const bands = ['#ff8fc0', '#ffa14f', '#ffd84f', '#72d290', '#68b8ff', '#b791ff'];
    ctx.beginPath(); ctx.moveTo(-27, -136); ctx.lineTo(27, -136); ctx.lineTo(60, -80); ctx.quadraticCurveTo(0, -72, -60, -80); ctx.closePath();
    ctx.globalAlpha = 0.55; fs(ctx, '#fff'); ctx.globalAlpha = 1;
    skirtPath(ctx, -84, 54); fs(ctx, '#fff');
    ctx.save(); skirtPath(ctx, -84, 54); ctx.clip();
    bands.forEach((b, i) => { ctx.fillStyle = b; ctx.fillRect(-70, -136 + i * 9.5, 140, 9.6); });
    ctx.restore();
    skirtPath(ctx, -84, 54); fs(ctx, null, '#c8a8e8');
    scallops(ctx, -52, 52, -84, 5.5, '#fff', '#c8a8e8');
    torsoPath(ctx, -132, 0); fs(ctx, '#fff', '#c8a8e8');
    rr(ctx, -27, -140, 54, 8, 4); fs(ctx, '#b791ff');
    for (const [x, y, r] of [[-14, -170, 6], [12, -160, 5], [-36, -96, 5], [30, -104, 6], [0, -186, 3.5], [8, -90, 4]]) sparkle(ctx, x, y, r, '#fffbe0');
  },
};
const DRESS_CUFF = { santa: '#fff', kigurumi: null };
const DRESS_SLEEVE = { simple: 'short', yukata: 'wide', santa: 'long', kigurumi: 'long', witch: 'long', rainbow: 'puff', apron: 'puff', swimsuit: 'none', partydress: 'none', princess: 'puff', idoldress: 'puff' };

// ---------- くつ ----------
const SHOES = {
  flats(ctx, L, C) {
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 8, 11, 7.5, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    ctx.beginPath(); ctx.moveTo(L.ax - 8, L.ay + 3); ctx.lineTo(L.ax + 8, L.ay + 3); ctx.strokeStyle = C.d; ctx.lineWidth = 2; ctx.stroke();
  },
  sneakers(ctx, L, C) {
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 6, 12, 9, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    rr(ctx, L.ax - 13, L.ay + 9, 26, 6, 3); fs(ctx, '#fff', '#bbb', 1.6);
    ctx.strokeStyle = C === COLORS.white ? COLORS.pink.c : '#fff'; ctx.lineWidth = 1.8;
    for (const dy of [-1, 3]) { ctx.beginPath(); ctx.moveTo(L.ax - 5, L.ay + dy); ctx.lineTo(L.ax + 5, L.ay + dy + 2); ctx.stroke(); }
  },
  loafers(ctx, L, C) {
    tube(ctx, [legPt(L, 0.62), [L.ax, L.ay]], 13, '#fff', '#d8d0e0');
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 8, 11.5, 7.5, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    rr(ctx, L.ax - 7, L.ay + 2, 14, 4, 2); fs(ctx, C.d);
  },
  sandals(ctx, L, C, S) {
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 7, 9, 7, 0, 0, TAU); fs(ctx, S.c, S.d, 1.6);
    rr(ctx, L.ax - 12, L.ay + 11, 24, 5, 2.5); fs(ctx, C.d, C.d, 1);
    ctx.strokeStyle = C.c; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(L.ax - 8, L.ay + 2); ctx.lineTo(L.ax + 8, L.ay + 9); ctx.moveTo(L.ax + 8, L.ay + 2); ctx.lineTo(L.ax - 8, L.ay + 9); ctx.stroke();
    ctx.beginPath(); ctx.arc(L.ax, L.ay + 5.5, 3, 0, TAU); fs(ctx, '#fff');
  },
  boots(ctx, L, C) {
    tube(ctx, [legPt(L, 0.6), [L.ax, L.ay]], 17, C.c, C.d);
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 7, 12.5, 8, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    const [x, y] = legPt(L, 0.6);
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(x + dx, y + 1, 6, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 1.3); }
  },
  pumps(ctx, L, C) {
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 8, 10.5, 7.5, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    ctx.beginPath(); ctx.ellipse(L.ax - 5, L.ay + 3, 5, 3.2, 0.4, 0, TAU); ctx.ellipse(L.ax + 5, L.ay + 3, 5, 3.2, -0.4, 0, TAU); fs(ctx, '#fff', C.d, 1.2);
    ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(L.ax - 4, L.ay + 9, 3, 1.6, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1;
  },
  glass(ctx, L) {
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 8, 11, 7.5, 0, 0, TAU); fs(ctx, '#d6f2ff', '#8fc8e8', 2);
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(L.ax - 6, L.ay + 5); ctx.lineTo(L.ax - 1, L.ay + 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    sparkle(ctx, L.ax + 6, L.ay + 4, 5, '#fff');
  },
  longboots(ctx, L, C) {
    tube(ctx, [legPt(L, 0.3), [L.ax, L.ay]], 16, C.c, C.d);
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 7, 11.5, 8, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    const [x, y] = legPt(L, 0.3);
    rr(ctx, x - 10, y - 2, 20, 7, 3); fs(ctx, C === COLORS.white ? COLORS.pink.c : '#fff', C.d, 1.4);
    heartPath(ctx, L.ax, L.ay - 18, 4); fs(ctx, C === COLORS.white ? COLORS.pink.c : '#fff');
  },
  slippers(ctx, L, C) {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(L.ax + s * 5, L.ay - 1, 3.5, 9, s * 0.25, 0, TAU); fs(ctx, C.c, C.d, 1.6); ctx.beginPath(); ctx.ellipse(L.ax + s * 5, L.ay - 1, 1.6, 6, s * 0.25, 0, TAU); fs(ctx, '#ffc6dc'); }
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 8, 14, 9, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    ctx.fillStyle = '#3a2a40'; ctx.beginPath(); ctx.arc(L.ax - 4, L.ay + 7, 1.6, 0, TAU); ctx.arc(L.ax + 4, L.ay + 7, 1.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(L.ax, L.ay + 10, 1.6, 0, TAU); ctx.fillStyle = '#ff8fb0'; ctx.fill();
  },
  heels(ctx, L, C) {
    ctx.beginPath(); ctx.moveTo(L.ax - 9, L.ay + 4); ctx.lineTo(L.ax + 9, L.ay + 4); ctx.lineTo(L.ax + 6, L.ay + 13); ctx.lineTo(L.ax - 6, L.ay + 13); ctx.closePath(); fs(ctx, C.c, C.d, 2);
    rr(ctx, L.ax + L.side * 6 - 1.5, L.ay + 8, 3, 8, 1.5); fs(ctx, C.d);
    sparkle(ctx, L.ax, L.ay + 7, 4, '#fff');
  },
  skates(ctx, L, C) {
    tube(ctx, [legPt(L, 0.74), [L.ax, L.ay]], 16, C.c, C.d);
    ctx.beginPath(); ctx.ellipse(L.ax, L.ay + 5, 12, 8, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    rr(ctx, L.ax - 13, L.ay + 9, 26, 4, 2); fs(ctx, '#fff', '#bbb', 1.4);
    for (const dx of [-8, 8]) { ctx.beginPath(); ctx.arc(L.ax + dx, L.ay + 16, 4.5, 0, TAU); fs(ctx, '#ffd84f', '#c99a26', 1.4); }
    const [x, y] = legPt(L, 0.74); rr(ctx, x - 9, y - 1, 18, 5, 2); fs(ctx, '#fff');
  },
};

// ---------- あたま ----------
const GOLD = { c: '#ffd966', d: '#c99a26' };
const HEADS = {
  flowercrown(ctx, C) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.12 + 0.76 * i / (n - 1));
      const x = Math.cos(a) * 49, y = -250 + Math.sin(a) * 46;
      if (i < n - 1) { const a2 = a + 0.06; ctx.beginPath(); ctx.ellipse(Math.cos(a2 + 0.07) * 52, -250 + Math.sin(a2 + 0.07) * 49, 6, 3, a2, 0, TAU); fs(ctx, '#6fcf7f'); }
      const pc = i % 2 ? '#fff' : C.c;
      for (let k = 0; k < 5; k++) { const b = k * TAU / 5; ctx.beginPath(); ctx.arc(x + Math.cos(b) * 5, y + Math.sin(b) * 5, 4.4, 0, TAU); fs(ctx, pc, C.d, 1); }
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); fs(ctx, '#ffd84f');
    }
  },
  ribbon(ctx, C) {
    ctx.save(); ctx.translate(28, -288); ctx.rotate(0.35);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 10, -18, s * 30, -14, s * 26, 0); ctx.bezierCurveTo(s * 30, 14, s * 10, 18, 0, 0); ctx.closePath(); fs(ctx, C.c, C.d, 2);
      ctx.beginPath(); ctx.moveTo(s * 3, 4); ctx.lineTo(s * 12, 24); ctx.lineTo(s * 5, 21); ctx.lineTo(s * 1, 26); ctx.closePath(); fs(ctx, C.c, C.d, 1.8);
    }
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); fs(ctx, C.d, C.d, 1);
    ctx.restore();
  },
  strawhat(ctx, C) {
    const S = { c: '#f6d98e', d: '#c9a24e' };
    ctx.beginPath(); ctx.ellipse(0, -276, 76, 16, 0, 0, TAU); fs(ctx, S.c, S.d, 2.4);
    ctx.beginPath(); ctx.moveTo(-40, -278); ctx.bezierCurveTo(-40, -318, 40, -318, 40, -278); ctx.quadraticCurveTo(0, -270, -40, -278); fs(ctx, S.c, S.d, 2.4);
    ctx.beginPath(); ctx.moveTo(-40, -280); ctx.quadraticCurveTo(0, -273, 40, -280); ctx.lineTo(39, -291); ctx.quadraticCurveTo(0, -284, -39, -291); ctx.closePath(); fs(ctx, C.c, C.d, 1.6);
    for (let k = 0; k < 5; k++) { const b = k * TAU / 5; ctx.beginPath(); ctx.arc(30 + Math.cos(b) * 5, -284 + Math.sin(b) * 5, 4.2, 0, TAU); fs(ctx, '#fff', '#ddd', 1); }
    ctx.beginPath(); ctx.arc(30, -284, 3, 0, TAU); fs(ctx, '#ffd84f');
  },
  knithat(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-52, -262); ctx.bezierCurveTo(-54, -320, 54, -320, 52, -262); ctx.closePath(); fs(ctx, C.c, C.d, 2.4);
    ctx.save(); ctx.clip(); ctx.strokeStyle = C.d; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.6;
    for (let x = -48; x <= 48; x += 8) { ctx.beginPath(); ctx.moveTo(x, -262); ctx.lineTo(x * 0.6, -320); ctx.stroke(); }
    ctx.restore();
    rr(ctx, -55, -272, 110, 18, 8); fs(ctx, C.l, C.d, 2);
    ctx.beginPath(); ctx.arc(0, -312, 13, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 2);
  },
  earmuff(ctx, C) {
    ctx.beginPath(); ctx.arc(0, -250, 54, Math.PI * 1.06, Math.PI * 1.94); ctx.strokeStyle = C.d; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(s * 50, -236, 16, 0, TAU); fs(ctx, C.c, C.d, 2);
      ctx.beginPath(); ctx.arc(s * 50, -236, 9, 0, TAU); fs(ctx, C.l);
    }
  },
  katyusha(ctx, C) {
    ctx.beginPath(); ctx.arc(0, -250, 50, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = C.d; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = C.c; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.22 + 0.56 * i / 4);
      starPath(ctx, Math.cos(a) * 50, -250 + Math.sin(a) * 50, i === 2 ? 9 : 6); fs(ctx, i % 2 ? '#fff' : '#ffb3d6', C.d, 1.2);
    }
  },
  tiara(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-26, -288); ctx.lineTo(-22, -302); ctx.lineTo(-12, -292); ctx.lineTo(0, -312); ctx.lineTo(12, -292); ctx.lineTo(22, -302); ctx.lineTo(26, -288);
    ctx.quadraticCurveTo(0, -282, -26, -288); ctx.closePath(); fs(ctx, GOLD.c, GOLD.d, 2);
    ctx.beginPath(); ctx.arc(0, -295, 5.5, 0, TAU); fs(ctx, C.c, C.d, 1.5);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 15, -292, 3, 0, TAU); fs(ctx, C.l, C.d, 1); }
    sparkle(ctx, 8, -304, 4, '#fff');
  },
  heartband(ctx, C) {
    ctx.beginPath(); ctx.arc(0, -250, 50, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = C.d; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    for (const s of [-1, 1]) {
      const bx = s * 22, by = -296, wob = Math.sin(Date.now() / 160 + s) * 2;
      ctx.beginPath(); ctx.moveTo(s * 18, -292); ctx.quadraticCurveTo(s * 30, -304, bx + s * 6 + wob, by - 14); ctx.strokeStyle = C.d; ctx.lineWidth = 2.5; ctx.stroke();
      heartPath(ctx, bx + s * 6 + wob, by - 16, 12); fs(ctx, C.c, C.d, 2);
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(bx + s * 6 + wob - 4, by - 22, 3, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1;
    }
  },
  nekomimi(ctx, C) {
    ctx.beginPath(); ctx.arc(0, -250, 50, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = C.d; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 16, -292); ctx.lineTo(s * 36, -326); ctx.lineTo(s * 46, -280); ctx.closePath(); fs(ctx, C.c, C.d, 2.2);
      ctx.beginPath(); ctx.moveTo(s * 24, -290); ctx.lineTo(s * 36, -314); ctx.lineTo(s * 41, -286); ctx.closePath(); fs(ctx, '#ffc6dc');
    }
  },
  cap(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-50, -266); ctx.bezierCurveTo(-52, -318, 52, -318, 50, -266); ctx.closePath(); fs(ctx, C.c, C.d, 2.4);
    ctx.beginPath(); ctx.ellipse(10, -264, 52, 11, 0, 0, TAU); fs(ctx, C.d, C.d, 1);
    ctx.beginPath(); ctx.arc(0, -305, 4, 0, TAU); fs(ctx, C.d);
    starPath(ctx, 0, -284, 9); fs(ctx, '#fff');
  },
  usamimi(ctx, C) {
    ctx.beginPath(); ctx.arc(0, -250, 50, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = C.d; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 20, -292); ctx.rotate(s * 0.18);
      ctx.beginPath(); ctx.ellipse(0, -26, 11, 30, 0, 0, TAU); fs(ctx, C.c, C.d, 2.2);
      ctx.beginPath(); ctx.ellipse(0, -24, 5, 22, 0, 0, TAU); fs(ctx, '#ffc6dc');
      ctx.restore();
    }
  },
  santahat(ctx) {
    const R = COLORS.red;
    ctx.beginPath(); ctx.moveTo(-48, -270); ctx.bezierCurveTo(-40, -330, 30, -340, 64, -300); ctx.lineTo(48, -270); ctx.closePath(); fs(ctx, R.c, R.d, 2.4);
    rr(ctx, -54, -282, 108, 18, 9); fs(ctx, '#fff', COLORS.white.d, 2);
    ctx.beginPath(); ctx.arc(66, -298, 11, 0, TAU); fs(ctx, '#fff', COLORS.white.d, 2);
  },
  sunglasses(ctx, C) {
    for (const s of [-1, 1]) {
      rr(ctx, s * 17 - 13, -244, 26, 20, 8); fs(ctx, C.d, '#2a2230', 2.4);
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(s * 17 - 7, -240); ctx.lineTo(s * 17 - 2, -240); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.beginPath(); ctx.moveTo(-4, -238); ctx.quadraticCurveTo(0, -242, 4, -238); ctx.moveTo(-30, -238); ctx.lineTo(-46, -242); ctx.moveTo(30, -238); ctx.lineTo(46, -242);
    ctx.strokeStyle = '#2a2230'; ctx.lineWidth = 2.6; ctx.stroke();
  },
  witchhat(ctx, C) {
    ctx.save(); ctx.translate(0, -278); ctx.rotate(-0.08);
    ctx.beginPath(); ctx.ellipse(0, 4, 74, 15, 0, 0, TAU); fs(ctx, C.c, C.d, 2.4);
    ctx.beginPath(); ctx.moveTo(-36, 2); ctx.quadraticCurveTo(-14, -40, 10, -84); ctx.quadraticCurveTo(30, -90, 40, -78); ctx.quadraticCurveTo(22, -76, 18, -60); ctx.quadraticCurveTo(28, -30, 36, 2); ctx.closePath(); fs(ctx, C.c, C.d, 2.4);
    ctx.beginPath(); ctx.moveTo(-34, -4); ctx.quadraticCurveTo(0, 4, 34, -4); ctx.lineTo(32, -14); ctx.quadraticCurveTo(0, -6, -32, -14); ctx.closePath(); fs(ctx, '#ffd84f', '#c99a26', 1.6);
    starPath(ctx, 12, -36, 7); fs(ctx, '#ffd84f');
    ctx.restore();
  },
  queen(ctx) {
    ctx.beginPath();
    ctx.moveTo(-34, -284); ctx.lineTo(-38, -318); ctx.lineTo(-20, -300); ctx.lineTo(-10, -326); ctx.lineTo(0, -302); ctx.lineTo(10, -326); ctx.lineTo(20, -300); ctx.lineTo(38, -318); ctx.lineTo(34, -284);
    ctx.quadraticCurveTo(0, -276, -34, -284); ctx.closePath(); fs(ctx, GOLD.c, GOLD.d, 2.4);
    rr(ctx, -35, -292, 70, 10, 4); fs(ctx, '#fff3b8', GOLD.d, 1.6);
    for (const [x, y] of [[-38, -320], [-10, -328], [10, -328], [38, -320]]) { ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); fs(ctx, '#fff', '#ddd', 1); }
    const gems = ['#ff5f6e', '#68b8ff', '#72d290', '#68b8ff', '#ff5f6e'];
    gems.forEach((g, i) => { ctx.beginPath(); ctx.arc(-24 + i * 12, -287, 3.6, 0, TAU); fs(ctx, g, '#0002', 1); });
    sparkle(ctx, 18, -312, 5, '#fff');
  },
};

// ---------- もちもの ----------
// layer: back（からだの うしろ）/ body（ふくの うえ）/ hand（て）/ ring（うきわ）
const forearmDir = A => Math.atan2(A.hy - A.ey, A.hx - A.ex);
const HANDS = {
  basket: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx, y = A.hy;
    ctx.beginPath(); ctx.arc(x, y + 14, 15, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#875a36'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 20, y + 12); ctx.lineTo(x + 20, y + 12); ctx.lineTo(x + 15, y + 34); ctx.lineTo(x - 15, y + 34); ctx.closePath(); fs(ctx, '#d9a066', '#875a36', 2);
    ctx.strokeStyle = '#b07c44'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 19 + k, y + 18 + k * 6); ctx.lineTo(x + 19 - k, y + 18 + k * 6); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - 20, y + 12); ctx.lineTo(x - 6, y + 4); ctx.lineTo(x + 6, y + 12); ctx.lineTo(x + 18, y + 4); ctx.lineTo(x + 20, y + 12); ctx.closePath(); fs(ctx, C.c, C.d, 1.6);
  } },
  pochette: { layer: 'body', draw(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-22, -192); ctx.lineTo(30, -128); ctx.strokeStyle = C.d; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(32, -118, 14, 12, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    ctx.beginPath(); ctx.moveTo(18, -122); ctx.quadraticCurveTo(32, -112, 46, -122); ctx.strokeStyle = C.d; ctx.lineWidth = 2; ctx.stroke();
    heartPath(ctx, 32, -116, 4); fs(ctx, '#fff');
  } },
  randoseru: { layer: 'back', draw(ctx, C) {
    rr(ctx, -38, -198, 76, 74, 14); fs(ctx, C.c, C.d, 2.4);
  }, front(ctx, C) {
    for (const s of [-1, 1]) tube(ctx, [[s * 20, -194], [s * 24, -150]], 6, C.c, C.d);
  }, thumb(ctx, C) {
    rr(ctx, -34, -196, 68, 74, 12); fs(ctx, C.c, C.d, 2.4);
    ctx.beginPath(); ctx.moveTo(-34, -184); ctx.quadraticCurveTo(-34, -196, -22, -196); ctx.lineTo(22, -196); ctx.quadraticCurveTo(34, -196, 34, -184); ctx.lineTo(34, -150); ctx.quadraticCurveTo(0, -140, -34, -150); ctx.closePath(); fs(ctx, C.d, C.d, 1);
    rr(ctx, -6, -156, 12, 12, 3); fs(ctx, GOLD.c, GOLD.d, 1.5);
  } },
  ukiwa: { layer: 'ring', draw(ctx, C, A, half) {
    const a0 = half === 'back' ? Math.PI : 0, a1 = half === 'back' ? TAU : Math.PI;
    ctx.beginPath(); ctx.ellipse(0, -114, 52, 17, 0, a0, a1); ctx.strokeStyle = C.d; ctx.lineWidth = 17; ctx.lineCap = 'butt'; ctx.stroke();
    ctx.strokeStyle = C.c; ctx.lineWidth = 13; ctx.stroke();
    ctx.strokeStyle = '#fff';
    for (let k = 0; k < 8; k++) {
      const b = a0 + (k + 0.25) * (a1 - a0) / 8;
      if (k % 2) continue;
      ctx.beginPath(); ctx.ellipse(0, -114, 52, 17, 0, b, b + (a1 - a0) / 10); ctx.lineWidth = 13; ctx.stroke();
    }
  } },
  snowman: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx + 2, y = A.hy - 6;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); fs(ctx, '#fff', '#c8d4e6', 2);
    ctx.beginPath(); ctx.arc(x, y - 19, 9.5, 0, TAU); fs(ctx, '#fff', '#c8d4e6', 2);
    ctx.fillStyle = '#3a3040';
    ctx.beginPath(); ctx.arc(x - 3.5, y - 21, 1.6, 0, TAU); ctx.arc(x + 3.5, y - 21, 1.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 7, y - 17); ctx.lineTo(x, y - 16); ctx.fillStyle = '#ff9a3c'; ctx.fill();
    rr(ctx, x - 10, y - 12, 20, 5, 2.5); fs(ctx, COLORS.red.c, COLORS.red.d, 1.2);
    rr(ctx, x - 8, y - 34, 16, 6, 2); fs(ctx, '#5a4a64');
  } },
  present: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx - 6, y = A.hy - 4;
    rr(ctx, x - 14, y - 12, 28, 24, 3); fs(ctx, C.c, C.d, 2);
    const R = C === COLORS.yellow ? COLORS.pink : COLORS.yellow;
    ctx.fillStyle = R.c; ctx.fillRect(x - 3, y - 12, 6, 24); ctx.fillRect(x - 14, y - 3, 28, 6);
    ctx.beginPath(); ctx.ellipse(x - 6, y - 15, 6, 4, 0.5, 0, TAU); ctx.ellipse(x + 6, y - 15, 6, 4, -0.5, 0, TAU); fs(ctx, R.c, R.d, 1.4);
  } },
  wand: { layer: 'hand', draw(ctx, C, A) {
    const d = forearmDir(A), ang = d > 0 ? -1.2 : d;
    const ex = A.hx + Math.cos(ang) * 46, ey = A.hy + Math.sin(ang) * 46;
    tube(ctx, [[A.hx - Math.cos(ang) * 6, A.hy - Math.sin(ang) * 6], [ex, ey]], 4, '#fff', '#e0a8c8');
    starPath(ctx, ex, ey, 13); fs(ctx, C.c, C.d, 2);
    sparkle(ctx, ex + 12, ey - 10, 5, '#fff');
  } },
  mic: { layer: 'hand', draw(ctx, C, A) {
    const d = forearmDir(A), ang = d > 0 ? -1.35 : d;
    const ex = A.hx + Math.cos(ang) * 20, ey = A.hy + Math.sin(ang) * 20;
    tube(ctx, [[A.hx - Math.cos(ang) * 6, A.hy - Math.sin(ang) * 6], [ex, ey]], 6, C.c, C.d);
    ctx.beginPath(); ctx.arc(ex + Math.cos(ang) * 6, ey + Math.sin(ang) * 6, 9, 0, TAU); fs(ctx, '#d8d4e4', '#9a94ac', 2);
    heartPath(ctx, lerp(A.hx, ex, 0.5), lerp(A.hy, ey, 0.5) + 1, 3); fs(ctx, '#fff');
  } },
  parasol: { layer: 'back', draw(ctx, C) {
    ctx.save(); ctx.translate(46, -300); ctx.rotate(0.35);
    ctx.beginPath(); ctx.moveTo(-66, 8); ctx.bezierCurveTo(-60, -52, 60, -52, 66, 8);
    for (let i = 5; i >= 0; i--) { const x0 = -66 + i * 22; ctx.quadraticCurveTo(x0 + 11 - 22, 0, x0 - 0, 8); }
    ctx.closePath(); fs(ctx, C.c, C.d, 2.4);
    ctx.strokeStyle = C.d; ctx.lineWidth = 1.6;
    for (const x of [-22, 22]) { ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(x * 0.6, -10, x, 6); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -40, 4, 0, TAU); fs(ctx, C.d);
    ctx.restore();
  }, front(ctx, C, A) {
    tube(ctx, [[A.hx, A.hy + 6], [46 - Math.sin(0.35) * -2, -296]], 3, '#fff', '#b8a8c8');
    ctx.beginPath(); ctx.arc(A.hx, A.hy + 10, 5, 0, Math.PI); ctx.strokeStyle = '#b8a8c8'; ctx.lineWidth = 3; ctx.stroke();
  }, thumb(ctx, C) {
    ctx.save(); ctx.translate(0, -230);
    ctx.beginPath(); ctx.moveTo(-66, 8); ctx.bezierCurveTo(-60, -52, 60, -52, 66, 8);
    for (let i = 5; i >= 0; i--) { const x0 = -66 + i * 22; ctx.quadraticCurveTo(x0 - 11, 0, x0, 8); }
    ctx.closePath(); fs(ctx, C.c, C.d, 2.4);
    tube(ctx, [[0, 0], [0, 70]], 3, '#fff', '#b8a8c8');
    ctx.beginPath(); ctx.arc(6, 70, 6, 0, Math.PI); ctx.strokeStyle = '#b8a8c8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  } },
  bouquet: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx, y = A.hy;
    const fl = [[-9, -20, C.c], [9, -20, '#fff'], [0, -30, C.c], [-14, -32, '#ffd84f'], [13, -33, C.l], [0, -18, '#ffd84f']];
    ctx.beginPath(); ctx.ellipse(x - 12, y - 14, 7, 3.5, -0.8, 0, TAU); ctx.ellipse(x + 12, y - 14, 7, 3.5, 0.8, 0, TAU); fs(ctx, '#6fcf7f');
    for (const [dx, dy, c] of fl) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 7.5, 0, TAU); fs(ctx, c, C.d, 1.4); ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.4, 0, TAU); fs(ctx, '#ffb04f'); }
    ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y - 14); ctx.lineTo(x + 3, y + 16); ctx.lineTo(x - 3, y + 16); ctx.closePath(); fs(ctx, '#fff', COLORS.white.d, 1.8);
    ctx.beginPath(); ctx.ellipse(x - 5, y, 5, 3, 0.4, 0, TAU); ctx.ellipse(x + 5, y, 5, 3, -0.4, 0, TAU); fs(ctx, C.c, C.d, 1.2);
  } },
  wataame: { layer: 'hand', draw(ctx, C, A) {
    tube(ctx, [[A.hx, A.hy + 4], [A.hx + 4, A.hy - 34]], 3, '#fff', '#d8c8b8');
    for (const [dx, dy, r] of [[4, -44, 13], [-6, -38, 10], [14, -38, 10], [0, -56, 10], [12, -52, 9]]) { ctx.beginPath(); ctx.arc(A.hx + dx, A.hy + dy, r, 0, TAU); ctx.fillStyle = C.l; ctx.fill(); }
    for (const [dx, dy, r] of [[2, -46, 9], [10, -50, 6], [-4, -40, 6]]) { ctx.beginPath(); ctx.arc(A.hx + dx, A.hy + dy, r, 0, TAU); ctx.fillStyle = C.c; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1; }
  } },
  plush: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx + 4, y = A.hy - 4;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 11, 13, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * 9, y - 22, 5, 0, TAU); fs(ctx, C.c, C.d, 1.6); }
    ctx.beginPath(); ctx.arc(x, y - 14, 11, 0, TAU); fs(ctx, C.c, C.d, 2);
    ctx.beginPath(); ctx.ellipse(x, y - 10, 5, 4, 0, 0, TAU); fs(ctx, C.l);
    ctx.fillStyle = '#3a2a40'; ctx.beginPath(); ctx.arc(x - 4, y - 16, 1.6, 0, TAU); ctx.arc(x + 4, y - 16, 1.6, 0, TAU); ctx.arc(x, y - 11, 1.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 5, y - 4, 4, 2.5, 0.4, 0, TAU); ctx.ellipse(x + 5, y - 4, 4, 2.5, -0.4, 0, TAU); fs(ctx, '#ff8fc0');
  } },
  lantern: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx, y = A.hy;
    ctx.beginPath(); ctx.arc(x, y + 10, 8, Math.PI, TAU); ctx.strokeStyle = '#8a7a90'; ctx.lineWidth = 2.5; ctx.stroke();
    const g = ctx.createRadialGradient(x, y + 26, 2, x, y + 26, 34); g.addColorStop(0, 'rgba(255,240,160,.7)'); g.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + 26, 34, 0, TAU); ctx.fill();
    rr(ctx, x - 10, y + 10, 20, 30, 6); fs(ctx, C.l, '#8a7a90', 2);
    starPath(ctx, x, y + 25, 7); fs(ctx, C.c, C.d, 1.2);
    rr(ctx, x - 12, y + 8, 24, 5, 2); fs(ctx, '#8a7a90'); rr(ctx, x - 12, y + 38, 24, 5, 2); fs(ctx, '#8a7a90');
  } },
  guitar: { layer: 'hand', draw(ctx, C, A) {
    ctx.save(); ctx.translate(A.hx - 18, A.hy - 4); ctx.rotate(-0.7);
    rr(ctx, -3.5, -62, 7, 50, 3); fs(ctx, '#875a36', '#5a3a20', 1.4);
    rr(ctx, -6, -72, 12, 12, 3); fs(ctx, '#5a3a20');
    ctx.beginPath(); ctx.ellipse(0, -8, 13, 11, 0, 0, TAU); ctx.ellipse(0, 10, 17, 14, 0, 0, TAU); fs(ctx, C.c, C.d, 2);
    ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); fs(ctx, '#3e3440');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; for (const dx of [-1.5, 1.5]) { ctx.beginPath(); ctx.moveTo(dx, -60); ctx.lineTo(dx, 16); ctx.stroke(); }
    ctx.restore();
  } },
  heartbag: { layer: 'hand', draw(ctx, C, A) {
    const x = A.hx, y = A.hy;
    ctx.beginPath(); ctx.arc(x, y + 12, 10, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = C.d; ctx.lineWidth = 3.5; ctx.stroke();
    heartPath(ctx, x, y + 26, 17); fs(ctx, C.c, C.d, 2);
    ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(x - 7, y + 15, 4, 2.5, -0.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x, y + 20, 3, 0, TAU); fs(ctx, GOLD.c, GOLD.d, 1);
  } },
};

function hood(ctx, C, back) {
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 40, -290, 15, 0, TAU); fs(ctx, C.c, C.d, 2.2); ctx.beginPath(); ctx.arc(s * 40, -290, 7, 0, TAU); fs(ctx, C.l); }
  ctx.beginPath(); ctx.ellipse(0, -250, 58, 56, 0, 0, TAU);
  if (!back) ctx.ellipse(0, -240, 44, 40, 0, 0, TAU, true);
  fs(ctx, C.c, C.d, 2.4);
}

// ---------- おんなのこ ----------
// opts: { skin, pose, t, walkPh, wink, blink, mouth, back, sx（よこの のび。くるっと まわる とき） }
export function drawGirl(ctx, outfit, opts = {}) {
  const S = SKINS[opts.skin || 0] || SKINS[0];
  const H = HAIR_COLORS[outfit.hairColor] || HAIR_COLORS.brown;
  const P = makePose(opts);
  const t = opts.t || 0, back = !!opts.back;
  ctx.save();
  ctx.translate(P.jitter, P.bob);
  if (opts.sx != null) ctx.scale(opts.sx, 1);
  const handIt = outfit.hand && HANDS[outfit.hand.id], handC = outfit.hand && col(outfit.hand.c);

  if (!back && handIt && handIt.layer === 'back') handIt.draw(ctx, handC, P.armR);
  if (handIt && handIt.layer === 'ring') handIt.draw(ctx, handC, P.armR, 'back');
  if (!back) hairBack(ctx, outfit.hair, H, t);

  // あし
  const pants = outfit.bottom && outfit.bottom.id === 'pants';
  for (const L of P.legs) if (!pants || true) tube(ctx, [[L.hx, L.hy], [L.ax, L.ay]], 13, S.c, S.d);
  if (outfit.shoes && SHOES[outfit.shoes.id]) for (const L of P.legs) SHOES[outfit.shoes.id](ctx, L, col(outfit.shoes.c), S);

  skinBody(ctx, S);
  let sleeveType = 'none', sleeveC = null, cuff = null;
  if (outfit.dress && DRESSES[outfit.dress.id]) {
    const C = col(outfit.dress.c);
    if (outfit.dress.id === 'princess' && outfit.shoes && SHOES[outfit.shoes.id]) { /* くつは ドレスの したから のぞく */ }
    DRESSES[outfit.dress.id](ctx, C, P);
    sleeveType = DRESS_SLEEVE[outfit.dress.id]; sleeveC = C; cuff = DRESS_CUFF[outfit.dress.id] || null;
    if (outfit.dress.id === 'princess' && outfit.shoes && SHOES[outfit.shoes.id]) {
      ctx.save(); ctx.beginPath(); ctx.rect(-60, -10, 120, 20); ctx.clip();
      for (const L of P.legs) SHOES[outfit.shoes.id](ctx, L, col(outfit.shoes.c), S);
      ctx.restore();
    }
  } else {
    if (outfit.bottom && BOTTOMS[outfit.bottom.id]) BOTTOMS[outfit.bottom.id](ctx, col(outfit.bottom.c), P);
    if (outfit.top && TOPS[outfit.top.id]) {
      const C = col(outfit.top.c);
      TOPS[outfit.top.id](ctx, C, P);
      sleeveType = TOP_SLEEVE[outfit.top.id]; sleeveC = C;
      if (outfit.top.id === 'coat') cuff = '#fff';
    }
  }
  if (handIt && handIt.layer === 'body') handIt.draw(ctx, handC, P.armR);
  if (!back && handIt && handIt.front && handIt.layer === 'back' && outfit.hand.id === 'randoseru') handIt.front(ctx, handC, P.armR);
  if (back && handIt && handIt.layer === 'back' && outfit.hand.id === 'randoseru') handIt.draw(ctx, handC, P.armR);

  // あたま
  if (!back) face(ctx, S, opts);
  hairFront(ctx, outfit.hair, H, t, back);
  if (outfit.dress && outfit.dress.id === 'kigurumi') hood(ctx, col(outfit.dress.c), back);
  if (outfit.head && HEADS[outfit.head.id]) HEADS[outfit.head.id](ctx, col(outfit.head.c));

  // うで
  for (const A of [P.armL, P.armR]) {
    armSkin(ctx, A, S);
    if (sleeveC) sleeve(ctx, A, sleeveType, sleeveC, cuff);
  }
  hand(ctx, P.armL, S);
  if (handIt && handIt.layer === 'hand') handIt.draw(ctx, handC, P.armR);
  if (handIt && handIt.front && outfit.hand.id === 'parasol') handIt.front(ctx, handC, P.armR);
  hand(ctx, P.armR, S);
  if (handIt && handIt.layer === 'ring') handIt.draw(ctx, handC, P.armR, 'front');
  ctx.restore();
  return P;
}

// ---------- ふくの え（ボタン よう） ----------
const BOX = {
  hair: [-86, -324, 86, -150],
  top: [-64, -214, 64, -80],
  bottom: [-62, -146, 62, -74],
  dress: [-64, -214, 64, -72],
  shoes: [-32, -26, 32, 6],
  head: [-70, -334, 70, -226],
};
const ITEM_BOX = {
  coat: [-66, -216, 66, -78], pants: [-50, -146, 50, -6], jeans: [-50, -146, 50, -6], princess: [-94, -216, 94, 2], swimsuit: [-52, -206, 52, -100],
  longboots: [-36, -100, 36, 6], loafers: [-34, -62, 34, 6], boots: [-34, -62, 34, 6],
  ribbon: [-6, -322, 62, -254], tiara: [-36, -320, 36, -278], queen: [-48, -338, 48, -274], nekomimi: [-56, -334, 56, -270],
  heartband: [-52, -334, 52, -270], strawhat: [-80, -322, 80, -256], knithat: [-60, -332, 60, -250],
  pochette: [-34, -200, 56, -96], randoseru: [-46, -206, 46, -114], ukiwa: [-74, -146, 74, -84], parasol: [-74, -290, 74, -150],
  yukata: [-62, -214, 62, -36], kigurumi: [-62, -214, 62, -6], witch: [-66, -214, 66, -52], skates: [-34, -50, 34, 22], slippers: [-34, -36, 34, 8],
  usamimi: [-56, -360, 56, -266], santahat: [-60, -340, 80, -262], sunglasses: [-50, -252, 50, -216], witchhat: [-80, -372, 80, -258], cap: [-58, -318, 66, -250],
  wataame: [4, -186, 82, -104], plush: [8, -160, 74, -98], lantern: [-4, -120, 76, -66], guitar: [-34, -200, 70, -86],
  wand: [20, -184, 104, -100], mic: [10, -156, 70, -96], snowman: [2, -174, 76, -92],
};
const P0 = makePose({ pose: 'idle' });

export function drawThumb(ctx, w, h, id, color, opts = {}) {
  const it = ITEM[id];
  if (!it) return;
  const C = col(color || it.col);
  let box = ITEM_BOX[id] || BOX[it.slot];
  if (it.slot === 'hand' && !ITEM_BOX[id]) { const A = P0.armR; box = [A.hx - 42, A.hy - 46, A.hx + 42, A.hy + 46]; }
  const bw = box[2] - box[0], bh = box[3] - box[1];
  const s = Math.min(w / bw, h / bh) * 0.92;
  ctx.save();
  ctx.translate(w / 2, h / 2); ctx.scale(s, s); ctx.translate(-(box[0] + box[2]) / 2, -(box[1] + box[3]) / 2);
  const S = SKINS[opts.skin || 0] || SKINS[0];
  const H = HAIR_COLORS[opts.hairColor || 'brown'];
  const P = P0;
  if (it.slot === 'hair') {
    hairBack(ctx, id, H, 0); face(ctx, S, {}); hairFront(ctx, id, H, 0, false);
  } else if (it.slot === 'head') {
    if (!ITEM_BOX[id]) { ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.ellipse(0, -248, 49, 47, 0, 0, TAU); ctx.fillStyle = '#a07898'; ctx.fill(); ctx.globalAlpha = 1; }
    HEADS[id](ctx, C);
  } else if (it.slot === 'top') {
    TOPS[id](ctx, C, P);
    for (const A of [P.armL, P.armR]) sleeve(ctx, A, TOP_SLEEVE[id], C, id === 'coat' ? '#fff' : null);
  } else if (it.slot === 'bottom') {
    BOTTOMS[id](ctx, C, P);
  } else if (it.slot === 'dress') {
    DRESSES[id](ctx, C, P);
    for (const A of [P.armL, P.armR]) sleeve(ctx, A, DRESS_SLEEVE[id], C);
  } else if (it.slot === 'shoes') {
    for (const L of P.legs) SHOES[id](ctx, L, C, S);
  } else if (it.slot === 'hand') {
    const h2 = HANDS[id];
    if (h2.thumb) h2.thumb(ctx, C, P.armR);
    else if (h2.layer === 'ring') { h2.draw(ctx, C, P.armR, 'back'); h2.draw(ctx, C, P.armR, 'front'); }
    else { h2.draw(ctx, C, P.armR); if (h2.layer === 'hand') { ctx.globalAlpha = 0.6; hand(ctx, P.armR, S); ctx.globalAlpha = 1; } }
  }
  ctx.restore();
}

// ---------- しんさいん ----------
export function drawJudge(ctx, id, x, y, s, t, card) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bounce = card && card.t != null ? Math.max(0, 1 - card.t * 3) * -12 : 0;
  ctx.translate(0, bounce);
  const P = {
    cat: { c: '#ffb36b', d: '#d9843a', in: '#ffd6e4' },
    rabbit: { c: '#fff', d: '#d9cde4', in: '#ffc0d8' },
    bear: { c: '#b88358', d: '#875a36', in: '#e6c09a' },
  }[id];
  // からだ
  ctx.beginPath(); ctx.ellipse(0, 40, 46, 40, 0, Math.PI, TAU); ctx.lineTo(46, 60); ctx.lineTo(-46, 60); ctx.closePath(); fs(ctx, P.c, P.d, 3);
  // みみ
  if (id === 'cat') for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 16, -34); ctx.lineTo(sd * 36, -64); ctx.lineTo(sd * 42, -20); ctx.closePath(); fs(ctx, P.c, P.d, 3); ctx.beginPath(); ctx.moveTo(sd * 22, -34); ctx.lineTo(sd * 34, -52); ctx.lineTo(sd * 37, -28); ctx.closePath(); fs(ctx, P.in); }
  if (id === 'rabbit') for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 16, -36); ctx.rotate(sd * 0.15 + Math.sin(t * 3 + sd) * 0.05); ctx.beginPath(); ctx.ellipse(0, -30, 11, 32, 0, 0, TAU); fs(ctx, P.c, P.d, 3); ctx.beginPath(); ctx.ellipse(0, -30, 5, 24, 0, 0, TAU); fs(ctx, P.in); ctx.restore(); }
  if (id === 'bear') for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 32, -34, 14, 0, TAU); fs(ctx, P.c, P.d, 3); ctx.beginPath(); ctx.arc(sd * 32, -34, 7, 0, TAU); fs(ctx, P.in); }
  // かお
  ctx.beginPath(); ctx.ellipse(0, -8, 44, 38, 0, 0, TAU); fs(ctx, P.c, P.d, 3);
  if (id === 'bear') { ctx.beginPath(); ctx.ellipse(0, 4, 16, 12, 0, 0, TAU); fs(ctx, P.in); }
  ctx.fillStyle = '#3a2a40';
  const happy = card && card.v >= 8;
  for (const sd of [-1, 1]) {
    if (happy) { ctx.beginPath(); ctx.arc(sd * 16, -10, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#3a2a40'; ctx.lineWidth = 3; ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(sd * 16, -10, 4, 5.5, 0, 0, TAU); ctx.fill(); }
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 4, 3, 0, 0, TAU); ctx.fillStyle = id === 'bear' ? '#3a2a40' : '#ff8fb0'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, 6); ctx.quadraticCurveTo(0, 12, 0, 6); ctx.quadraticCurveTo(0, 12, 6, 6); ctx.strokeStyle = '#3a2a40'; ctx.lineWidth = 2; ctx.stroke();
  if (id === 'cat') { ctx.strokeStyle = P.d; ctx.lineWidth = 1.6; for (const sd of [-1, 1]) for (const dy of [-2, 4]) { ctx.beginPath(); ctx.moveTo(sd * 22, 2 + dy); ctx.lineTo(sd * 40, dy); ctx.stroke(); } }
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#ff8fb0'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 28, 4, 6, 3.5, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  // かざり
  if (id === 'cat') { ctx.beginPath(); ctx.ellipse(-8, -44, 30, 10, -0.2, 0, TAU); fs(ctx, '#e8506e', '#b8344f', 2.4); ctx.beginPath(); ctx.arc(-6, -54, 4, 0, TAU); fs(ctx, '#b8344f'); }
  if (id === 'rabbit') { ctx.save(); ctx.translate(26, -36); ctx.beginPath(); ctx.ellipse(-8, 0, 9, 6, 0.4, 0, TAU); ctx.ellipse(8, 0, 9, 6, -0.4, 0, TAU); fs(ctx, '#b791ff', '#875fe0', 2); ctx.restore(); }
  if (id === 'bear') { ctx.strokeStyle = '#3a2a40'; ctx.lineWidth = 2.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 16, -10, 11, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(5, -10); ctx.stroke(); }
  // ふだ
  if (card && card.v != null) {
    const flip = Math.min(1, (card.t || 0) * 4);
    ctx.save(); ctx.translate(0, -112); ctx.scale(1, Math.max(0.05, flip));
    tube(ctx, [[0, 30], [0, 70]], 6, '#d9a066', '#875a36');
    rr(ctx, -40, -34, 80, 66, 12); fs(ctx, '#fff', '#d9cde4', 3);
    ctx.fillStyle = card.v >= 8 ? '#ff4f8b' : card.v >= 5 ? '#ff9a3c' : '#5a8fd6';
    ctx.font = '900 50px "Hiragino Maru Gothic ProN","Arial Rounded MT Bold",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(card.v), 0, 2);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- かいじょう ----------
export function drawVenue(ctx, W, H, venue, t) {
  const sky = (a, b) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  const hy = H * 0.5;
  if (venue === 'park') {
    sky('#8fd6ff', '#e4f6ff');
    ctx.fillStyle = '#fff'; for (const [x, y, s] of [[0.15, 0.12, 1], [0.7, 0.08, 1.3], [0.45, 0.2, 0.8]]) cloud(ctx, ((x * W + t * 8 * s) % (W + 200)) - 100, y * H, 40 * s);
    ctx.fillStyle = '#9fe0a0'; ctx.beginPath(); ctx.ellipse(W * 0.2, hy + 30, W * 0.4, 90, 0, 0, TAU); ctx.ellipse(W * 0.8, hy + 40, W * 0.4, 100, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fd08a'; ctx.fillRect(0, hy + 40, W, H);
    for (const x of [0.06, 0.18, 0.84, 0.95]) tree(ctx, x * W, hy + 40, 60);
    for (let i = 0; i < 24; i++) { const x = (i * 137.5) % W, y = hy + 70 + (i * 53) % (H * 0.45); ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fillStyle = ['#ffb3d6', '#fff', '#ffd84f'][i % 3]; ctx.fill(); }
  } else if (venue === 'school') {
    sky('#a8dcff', '#f2fbff');
    ctx.fillStyle = '#fff'; cloud(ctx, W * 0.2 + Math.sin(t * 0.2) * 20, H * 0.12, 40); cloud(ctx, W * 0.78, H * 0.1, 50);
    rr(ctx, W * 0.2, hy - 150, W * 0.6, 200, 8); fs(ctx, '#fff3e0', '#e0c8a8', 3);
    rr(ctx, W * 0.45, hy - 200, W * 0.1, 70, 6); fs(ctx, '#fff3e0', '#e0c8a8', 3);
    ctx.beginPath(); ctx.arc(W * 0.5, hy - 166, 22, 0, TAU); fs(ctx, '#fff', '#c9a26e', 3);
    ctx.strokeStyle = '#5a4a64'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W * 0.5, hy - 166); ctx.lineTo(W * 0.5, hy - 182); ctx.moveTo(W * 0.5, hy - 166); ctx.lineTo(W * 0.5 + 10, hy - 166); ctx.stroke();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { rr(ctx, W * 0.22 + c * W * 0.072, hy - 120 + r * 70, W * 0.05, 44, 4); fs(ctx, '#bfe6ff', '#9ac0dc', 2); }
    ctx.fillStyle = '#e8c89a'; ctx.fillRect(0, hy + 40, W, H);
    for (const x of [0.07, 0.93]) sakura(ctx, x * W, hy + 40, 70, t);
  } else if (venue === 'beach') {
    sky('#7fd0ff', '#d8f4ff');
    ctx.beginPath(); ctx.arc(W * 0.82, H * 0.16, 46, 0, TAU); ctx.fillStyle = '#ffe680'; ctx.fill();
    ctx.fillStyle = '#fff'; cloud(ctx, W * 0.25, H * 0.12, 36);
    const g = ctx.createLinearGradient(0, hy - 40, 0, hy + 60); g.addColorStop(0, '#3ab0e8'); g.addColorStop(1, '#7fdcf0');
    ctx.fillStyle = g; ctx.fillRect(0, hy - 40, W, 100);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, hy - 20 + k * 22 + Math.sin(x / 40 + t * 2 + k) * 4); ctx.stroke(); }
    ctx.fillStyle = '#ffe3a8'; ctx.fillRect(0, hy + 50, W, H);
    palm(ctx, W * 0.07, hy + 60, 1); palm(ctx, W * 0.93, hy + 60, -1);
  } else if (venue === 'snow') {
    sky('#7f9fe0', '#dbe6ff');
    ctx.fillStyle = '#eef4ff';
    ctx.beginPath(); ctx.moveTo(0, hy + 20); ctx.lineTo(W * 0.2, hy - 130); ctx.lineTo(W * 0.42, hy + 20); ctx.lineTo(W * 0.62, hy - 160); ctx.lineTo(W * 0.85, hy - 40); ctx.lineTo(W, hy - 100); ctx.lineTo(W, hy + 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(0, hy + 30, W, H);
    for (const x of [0.06, 0.94]) firTree(ctx, x * W, hy + 50, 70);
  } else if (venue === 'party') {
    sky('#6a4aa8', '#c08ae8');
    for (let i = 0; i < 7; i++) { const x = W * (0.08 + i * 0.14); ctx.beginPath(); ctx.moveTo(x - 50, 0); ctx.quadraticCurveTo(x + 20, 50, x + W * 0.14 - 50, 0); ctx.strokeStyle = '#ffd84f'; ctx.lineWidth = 2; ctx.stroke(); for (let k = 1; k < 5; k++) { const u = k / 5, fx = lerp(x - 50, x + W * 0.14 - 50, u), fy = Math.sin(u * Math.PI) * 25; ctx.beginPath(); ctx.moveTo(fx - 8, fy); ctx.lineTo(fx + 8, fy); ctx.lineTo(fx, fy + 18); ctx.closePath(); ctx.fillStyle = ['#ff8fc0', '#68b8ff', '#ffd84f', '#72d290'][k % 4]; ctx.fill(); } }
    for (const [x, y, c] of [[0.08, 0.3, '#ff8fc0'], [0.14, 0.22, '#68b8ff'], [0.86, 0.26, '#ffd84f'], [0.93, 0.34, '#72d290']]) balloon(ctx, x * W, y * H + Math.sin(t * 1.5 + x * 9) * 8, c);
    chandelier(ctx, W * 0.5, 0, t);
    ctx.fillStyle = '#8a5ab8'; ctx.fillRect(0, hy + 40, W, H);
  } else if (venue === 'castle') {
    sky('#ffb3d6', '#ffe8d6');
    castle(ctx, W * 0.5, hy + 40, Math.min(W, H * 1.5) * 0.5);
    ctx.fillStyle = '#b8e6a8'; ctx.fillRect(0, hy + 40, W, H);
    for (let i = 0; i < 18; i++) sparkle(ctx, (i * 211) % W, (i * 97) % (hy - 20), 4 + (i % 3) * 2, `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 2 + i)})`);
  } else if (venue === 'city') {
    sky('#ffb8a0', '#ffe6d0');
    ctx.beginPath(); ctx.arc(W * 0.78, H * 0.22, 40, 0, TAU); ctx.fillStyle = '#fff2b0'; ctx.fill();
    const blds = [[0, 0.16, 210], [0.12, 0.12, 280], [0.22, 0.14, 180], [0.34, 0.1, 240], [0.62, 0.12, 260], [0.72, 0.1, 190], [0.8, 0.14, 300], [0.92, 0.12, 220]];
    blds.forEach(([x, w, h], i) => {
      const c = ['#8a7aa8', '#a08ab8', '#7a6a98', '#9a88b0'][i % 4];
      rr(ctx, x * W, hy + 40 - h * (H / 768), w * W, h * (H / 768) + 10, 4); fs(ctx, c);
      for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) {
        const wx = x * W + w * W * (0.18 + k * 0.28), wy = hy + 40 - h * (H / 768) + 16 + r * 26;
        if (wy > hy + 30) continue;
        rr(ctx, wx, wy, w * W * 0.16, 14, 2); ctx.fillStyle = (i + r + k) % 3 ? '#ffe9a8' : '#c8b8e0'; ctx.fill();
      }
    });
    ctx.fillStyle = '#c8b8c8'; ctx.fillRect(0, hy + 40, W, H);
    ctx.fillStyle = '#b8a8b8'; for (let x = 0; x < W; x += 60) ctx.fillRect(x, hy + 40, 30, H);
  } else if (venue === 'sweets') {
    sky('#ffc6e2', '#fff0f6');
    ctx.fillStyle = '#fff'; cloud(ctx, W * 0.2, H * 0.12, 36); cloud(ctx, W * 0.75, H * 0.1, 44);
    ctx.fillStyle = '#ffe0a8'; ctx.beginPath(); ctx.ellipse(W * 0.2, hy + 40, W * 0.3, 80, 0, Math.PI, TAU); ctx.ellipse(W * 0.8, hy + 40, W * 0.32, 90, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#ffb3d6'; for (const [x, w] of [[0.2, 0.3], [0.8, 0.32]]) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const u = k / 8; ctx.lineTo(W * (x - w + 2 * w * u), hy + 40 - Math.sin(u * Math.PI) * 80 * (x < 0.5 ? 1 : 1.12) + (k % 2 ? 14 : 0)); } ctx.lineTo(W * (x + w), hy + 40); ctx.lineTo(W * (x - w), hy + 40); ctx.closePath(); ctx.fill(); }
    for (const [x, c] of [[0.08, '#ff8fc0'], [0.92, '#68b8ff'], [0.16, '#ffd84f'], [0.84, '#72d290']]) {
      tube(ctx, [[x * W, hy + 50], [x * W, hy - 70]], 5, '#fff', '#e8d8e0');
      ctx.beginPath(); ctx.arc(x * W, hy - 90, 26, 0, TAU); fs(ctx, c, '#fff', 4);
      ctx.beginPath(); ctx.arc(x * W, hy - 90, 15, 0.5 + t, 4 + t); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.fillStyle = '#f7d0e0'; ctx.fillRect(0, hy + 40, W, H);
    for (let i = 0; i < 26; i++) { const x = (i * 131) % W, y = hy + 60 + (i * 47) % (H * 0.45); rr(ctx, x, y, 12, 5, 2.5); ctx.fillStyle = ['#ff8fc0', '#68b8ff', '#ffd84f', '#72d290', '#fff'][i % 5]; ctx.fill(); }
  } else if (venue === 'forest') {
    sky('#3a6a5a', '#9fd0a8');
    for (let i = 0; i < 9; i++) tree(ctx, W * (i / 8), hy + 30, 90 + (i % 3) * 20);
    ctx.fillStyle = '#5fa86a'; ctx.fillRect(0, hy + 40, W, H);
    for (const [x, s2] of [[0.06, 1], [0.15, 0.7], [0.88, 1.1], [0.95, 0.7]]) {
      const mx = x * W, my = hy + 70, r = 26 * s2;
      rr(ctx, mx - r * 0.35, my - r * 0.8, r * 0.7, r * 0.9, 4); fs(ctx, '#fff3e0', '#e0c8a8', 2);
      ctx.beginPath(); ctx.ellipse(mx, my - r * 0.8, r, r * 0.7, 0, Math.PI, TAU); ctx.closePath(); fs(ctx, '#ff5f6e', '#cf3a4d', 2);
      for (const [dx, dy] of [[-0.4, -1.1], [0.3, -1.25], [0.1, -0.95]]) { ctx.beginPath(); ctx.arc(mx + dx * r, my + dy * r, r * 0.13, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
    }
    for (let i = 0; i < 16; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc((i * 191 + Math.sin(t + i) * 20) % W, (i * 67) % (hy + 60) + 30, 3, 0, TAU); ctx.fillStyle = '#fff6a8'; ctx.fill(); }
    ctx.globalAlpha = 1;
  } else {
    sky('#1a1440', '#4a2a7e');
    for (let i = 0; i < 60; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i * 1.7)); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc((i * 173) % W, (i * 89) % (hy + 20), 1.5 + (i % 3), 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.globalAlpha = 1;
    starPath(ctx, W * 0.5, hy - 150, 60); ctx.fillStyle = 'rgba(255,216,79,.35)'; ctx.fill();
    for (const [x, c] of [[0.15, 'rgba(255,143,192,.22)'], [0.85, 'rgba(104,184,255,.22)'], [0.35, 'rgba(255,216,79,.16)'], [0.65, 'rgba(183,145,255,.2)']]) {
      const sw = Math.sin(t * 0.9 + x * 10) * W * 0.08;
      ctx.beginPath(); ctx.moveTo(x * W - 14, 0); ctx.lineTo(x * W + 14, 0); ctx.lineTo(W * 0.5 + sw + 90, H); ctx.lineTo(W * 0.5 + sw - 90, H); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    }
    ctx.fillStyle = '#2a1a50'; ctx.fillRect(0, hy + 40, W, H);
  }
}
function cloud(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r, y + r * 0.2, r * 0.8, 0, TAU); ctx.arc(x - r, y + r * 0.25, r * 0.7, 0, TAU); ctx.fill(); }
function tree(ctx, x, y, s) { rr(ctx, x - s * 0.12, y - s * 0.8, s * 0.24, s * 0.8, 4); fs(ctx, '#b88358'); ctx.fillStyle = '#5fbf72'; ctx.beginPath(); ctx.arc(x, y - s * 1.1, s * 0.55, 0, TAU); ctx.arc(x - s * 0.4, y - s * 0.85, s * 0.4, 0, TAU); ctx.arc(x + s * 0.4, y - s * 0.85, s * 0.4, 0, TAU); ctx.fill(); }
function sakura(ctx, x, y, s, t) { rr(ctx, x - s * 0.1, y - s * 0.8, s * 0.2, s * 0.8, 4); fs(ctx, '#a87858'); ctx.fillStyle = '#ffc6dc'; ctx.beginPath(); ctx.arc(x, y - s * 1.1, s * 0.6, 0, TAU); ctx.arc(x - s * 0.45, y - s * 0.85, s * 0.42, 0, TAU); ctx.arc(x + s * 0.45, y - s * 0.85, s * 0.42, 0, TAU); ctx.fill(); }
function palm(ctx, x, y, d) { ctx.strokeStyle = '#b88358'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 20, y - 80, x + d * 10, y - 150); ctx.stroke(); ctx.fillStyle = '#4fb86a'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.6; ctx.beginPath(); ctx.ellipse(x + d * 10 + Math.cos(a) * 34, y - 150 + Math.sin(a) * 18 + 12, 40, 10, a, 0, TAU); ctx.fill(); } }
function firTree(ctx, x, y, s) { ctx.fillStyle = '#3f8a6a'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x, y - s * (1.6 - k * 0.4)); ctx.lineTo(x + s * (0.4 + k * 0.15), y - s * (0.8 - k * 0.35)); ctx.lineTo(x - s * (0.4 + k * 0.15), y - s * (0.8 - k * 0.35)); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - s * 1.5, 6, 0, TAU); ctx.fill(); }
function balloon(ctx, x, y, c) { ctx.beginPath(); ctx.ellipse(x, y, 20, 25, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y + 25); ctx.quadraticCurveTo(x + 8, y + 50, x, y + 80); ctx.strokeStyle = '#fff8'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(x - 7, y - 9, 5, 8, -0.4, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1; }
function chandelier(ctx, x, y, t) { ctx.strokeStyle = '#ffd84f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y + 50, 60, 14, 0, 0, TAU); ctx.stroke(); for (let k = 0; k < 7; k++) { const px = x - 54 + k * 18, py = y + 62 + (k % 2) * 8; ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fillStyle = `rgba(255,250,210,${0.7 + 0.3 * Math.sin(t * 3 + k)})`; ctx.fill(); } }
function castle(ctx, x, y, s) {
  const c = '#fff0f6', d = '#e8b0c8', roof = '#b791ff';
  rr(ctx, x - s * 0.5, y - s * 0.45, s, s * 0.45, 4); fs(ctx, c, d, 3);
  for (const [dx, w, h] of [[-0.55, 0.16, 0.75], [0.39, 0.16, 0.75], [-0.12, 0.24, 0.95]]) {
    rr(ctx, x + dx * s, y - h * s, w * s, h * s, 4); fs(ctx, c, d, 3);
    ctx.beginPath(); ctx.moveTo(x + dx * s - 8, y - h * s); ctx.lineTo(x + (dx + w / 2) * s, y - (h + 0.25) * s); ctx.lineTo(x + (dx + w) * s + 8, y - h * s); ctx.closePath(); fs(ctx, roof, '#875fe0', 3);
    ctx.beginPath(); ctx.arc(x + (dx + w / 2) * s, y - (h - 0.15) * s, s * 0.035, 0, TAU); fs(ctx, '#c8e5ff', d, 2);
  }
  ctx.beginPath(); ctx.moveTo(x - s * 0.08, y); ctx.lineTo(x - s * 0.08, y - s * 0.18); ctx.arc(x, y - s * 0.18, s * 0.08, Math.PI, 0); ctx.lineTo(x + s * 0.08, y); ctx.closePath(); fs(ctx, '#ffb3d6', d, 3);
}

// ランウェイ（おくから てまえへ）と おきゃくさん
export function drawRunway(ctx, W, H, t, opts = {}) {
  const top = H * 0.5, bot = H;
  ctx.beginPath(); ctx.moveTo(W * 0.5 - W * 0.07, top); ctx.lineTo(W * 0.5 + W * 0.07, top); ctx.lineTo(W * 0.5 + W * 0.26, bot); ctx.lineTo(W * 0.5 - W * 0.26, bot); ctx.closePath();
  const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#ffd3e6'); g.addColorStop(1, '#fff5fa');
  fs(ctx, g, '#ff8fc0', 4);
  // ライト
  for (let k = 0; k <= 8; k++) {
    const u = k / 8, y = lerp(top, bot, u * u * 0.3 + u * 0.7), hw = lerp(W * 0.07, W * 0.26, (y - top) / (bot - top));
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(W * 0.5 + s * hw, y, lerp(2, 6, u), 0, TAU); ctx.fillStyle = (Math.floor(t * 4) + k) % 2 ? '#fff6a8' : '#ffd84f'; ctx.fill(); }
  }
  // カーテン
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? 0 : W;
    ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + s * -W * 0.09, 0); ctx.quadraticCurveTo(x0 + s * -W * 0.05, H * 0.3, x0 + s * -W * 0.035, H * 0.55); ctx.lineTo(x0, H * 0.55); ctx.closePath();
    fs(ctx, '#e8506e', '#b8344f', 3);
  }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 26); for (let x = W; x >= 0; x -= 40) ctx.quadraticCurveTo(x - 20, 50, x - 40, 26); ctx.closePath(); fs(ctx, '#e8506e', '#b8344f', 3);
  if (opts.crowd !== false) crowd(ctx, W, H, t, opts.cheer || 0, opts.flash || []);
}
const CROWD_COLORS = ['#ff8fc0', '#68b8ff', '#ffd84f', '#72d290', '#b791ff', '#ffa14f'];
function crowd(ctx, W, H, t, cheer, flashes) {
  for (const s of [-1, 1]) {
    for (let r = 0; r < 3; r++) {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const k = r * 10 + i + (s > 0 ? 50 : 0);
        const x = s < 0 ? W * (0.02 + i * 0.065 + r * 0.02) : W * (0.98 - i * 0.065 - r * 0.02);
        const y = H * (0.66 + r * 0.13) - Math.abs(Math.sin(t * (6 + (k % 3)) + k)) * (4 + cheer * 14);
        const ss = 0.8 + r * 0.25;
        ctx.beginPath(); ctx.ellipse(x, y + 34 * ss, 26 * ss, 24 * ss, 0, Math.PI, TAU); ctx.fillStyle = CROWD_COLORS[k % 6]; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 16 * ss, 0, TAU); ctx.fillStyle = ['#ffe2cf', '#f2c69f', '#c98f67'][k % 3]; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y - 6 * ss, 16 * ss, Math.PI, TAU); ctx.fillStyle = ['#453a4c', '#9b6542', '#f3c75c', '#453a4c'][k % 4]; ctx.fill();
        if (cheer > 0.3 && (k % 3 === 0)) { const wx = x + 18 * ss, wy = y - 16 * ss - Math.abs(Math.sin(t * 9 + k)) * 6; ctx.beginPath(); ctx.arc(wx, wy, 6 * ss, 0, TAU); ctx.fillStyle = ['#ffe2cf', '#f2c69f', '#c98f67'][k % 3]; ctx.fill(); }
        if (flashes.includes(k % 7)) { ctx.globalAlpha = 0.9; sparkle(ctx, x + 10, y + 10, 26 * ss, '#fff'); ctx.globalAlpha = 1; }
      }
    }
  }
}

// きがえの へや
export function drawRoom(ctx, W, H, t, gx, gy, gs) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe3f0'); g.addColorStop(1, '#ffd0e6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  for (let x = 0; x < W; x += 60) ctx.fillRect(x, 0, 24, H * 0.78);
  for (let i = 0; i < 14; i++) { const x = (i * 97) % W, y = (i * 61) % (H * 0.7); heartPath(ctx, x, y, 7); ctx.fillStyle = 'rgba(255,143,192,.25)'; ctx.fill(); }
  ctx.fillStyle = '#f7c0d8'; ctx.fillRect(0, H * 0.78, W, H);
  ctx.fillStyle = '#f2b0cc'; for (let x = 0; x < W; x += 80) ctx.fillRect(x, H * 0.78, 2, H);
  // かがみ
  const mw = gs * 300 * 0.62, mh = gs * 300 * 1.12;
  ctx.beginPath(); ctx.ellipse(gx, gy - gs * 160, mw, mh / 2 + 20, 0, 0, TAU); fs(ctx, '#ffd84f', '#d9ac1f', 5);
  ctx.beginPath(); ctx.ellipse(gx, gy - gs * 160, mw - 14, mh / 2 + 6, 0, 0, TAU);
  const mg = ctx.createLinearGradient(gx - mw, 0, gx + mw, 0); mg.addColorStop(0, '#e8f6ff'); mg.addColorStop(1, '#cfe8ff');
  ctx.fillStyle = mg; ctx.fill();
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(gx - mw * 0.5, gy - gs * 240); ctx.lineTo(gx - mw * 0.2, gy - gs * 290); ctx.stroke(); ctx.globalAlpha = 1;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, x = gx + Math.cos(a) * (mw + 2), y = gy - gs * 160 + Math.sin(a) * (mh / 2 + 22);
    ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fillStyle = (Math.floor(t * 3) + i) % 2 ? '#fff' : '#fff3a8'; ctx.fill();
  }
  // マット
  ctx.beginPath(); ctx.ellipse(gx, gy + 4, gs * 90, gs * 18, 0, 0, TAU); ctx.fillStyle = '#ffb3d6'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(gx, gy + 4, gs * 76, gs * 13, 0, 0, TAU); ctx.fillStyle = '#ffc9e0'; ctx.fill();
}

// ひょうしょうだい
export function drawPodium(ctx, x, y, w, place) {
  const h = [0, 90, 60, 40, 22][place] || 22;
  rr(ctx, x - w / 2, y - h, w, h + 40, 8);
  fs(ctx, ['', '#ffd84f', '#d8e0ec', '#f0b07a', '#e8d8f0'][place], '#0002', 3);
  ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.min(40, h * 0.6 + 14)}px "Hiragino Maru Gothic ProN",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(place), x, y - h / 2 + 4);
}
