// The celebration has its own clock. The run and rewards are frozen at 8:00.
const showDuration = 14.5,
  skyStart = 4.45;
const night = new Image(),
  portraits = new Image();
night.src = "night.webp";
portraits.src = "victory.webp";
let show;
const unit = (x) => Math.max(0, Math.min(1, x));
function ease(x) {
  x = unit(x);
  return x * x * (3 - 2 * x);
}
function grain(i) {
  let a = sin(i * 37.19 + 321) * 24735.4;
  return a - Math.floor(a);
}
function halo(x, y, r, c, k) {
  if (k <= 0 || r <= 0) return;
  const v = ctx.createRadialGradient(x, y, 0, x, y, r);
  v.addColorStop(0, c);
  v.addColorStop(0.34, c + "66");
  v.addColorStop(1, c + "00");
  ctx.globalAlpha = unit(k);
  ctx.fillStyle = v;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}
function strokePath(color, size, alpha = 1) {
  ctx.globalAlpha = unit(alpha);
  ctx.lineWidth = size;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.globalAlpha = 1;
}
function circle(x, y, r, c, w, a) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  strokePath(c, w, a);
}
function sparkle(x, y, r, alpha, color = "#fff2b4") {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = unit(alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    let len = r * (i % 2 ? 0.2 : 1);
    ctx.lineTo(len * cos((i * tau) / 8), len * sin((i * tau) / 8));
  }
  ctx.fill();
  ctx.restore();
}
function ascent(t, strength) {
  for (let j = 0; j < 63; j++) {
    let f = (grain(j) + t * (0.16 + 0.23 * grain(j + 100))) % 1;
    sparkle(
      W * grain(j + 26) + 12 * sin(6 * f + j),
      H * (1 - f),
      2 + grain(j + 55) * 5,
      sin(f * Math.PI) * strength,
    );
  }
}
function lastSeconds(left) {
  if (left <= 0 || left > 10 || g.mode === 2) return;
  const k = 1 - left / 10,
    b = Math.ceil(left),
    pulse = 1 - (b - left);
  ctx.save();
  ctx.globalAlpha = 0.26 * k;
  ctx.fillStyle = "#080325";
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  ascent(g.t, k);
  if (b <= 5) {
    if (countdown !== b) {
      countdown = b;
      note(165, 0.55, 0.52, "sine", 0, 37);
      note(690, 0.24, 0.16, "triangle");
    }
    halo(W / 2, H * 0.28, 75, "#fc803a", pulse * 0.4);
    text(b, W / 2, H * 0.28, 49 + 22 * pulse ** 5, "#ffdb86");
  }
  ctx.restore();
}
// A single outward wave runs across the actual survivors. It never calls hit().
function waveRadius(s) {
  return unit((s - 1.45) / 1.15) * Math.hypot(W, H) * 0.53;
}
function scattering(e, w, s) {
  const a = dir(g, e),
    d = dist(g, e),
    boss = e.i === 7;
  let age =
    s -
    (boss ? 2.66 : 1.45 + Math.min(1, d / (0.53 * Math.hypot(W, H))) * 1.15);
  if (age < 0) return false;
  if (age > 0.72) return true;
  const x = e.x + cos(a) * Math.min(1, age * 6) * w * 0.77,
    y = e.y + sin(a) * Math.min(1, age * 6) * w * 0.77;
  if (age < 0.15) {
    const z = w * (1 + age * 2.35);
    draw(4 + e.i, x, y - w * 0.15, z, z, age * 3);
    draw("glow", x, y, z * 2.6, z * 2.6, 0, "#ffec94");
    draw("star", x, y, z * 1.6, z * 1.6, a, "#ffffff");
  } else {
    const f = (age - 0.15) / 0.57;
    for (let i = 0; i < (boss ? 36 : quality ? 8 : 5); i++) {
      const b = e.phase + i * 2.4,
        r = w * (0.28 + f) * (1 + (i % 3) * 0.25);
      draw(
        i % 3 ? "disc" : "star",
        x + cos(b) * r,
        y + sin(b) * r + f * f * 49,
        12 * (1 - f) + 3,
        i % 3 ? 6 : 16,
        b + f * 4,
        i % 2 ? "#ffafc2" : "#fff5a2",
        1 - f,
      );
    }
  }
  return true;
}
function crest(t) {
  const k = ease((t - 0.47) / 0.84) * (1 - ease((t - 2.3) / 0.84));
  if (k <= 0) return;
  ctx.save();
  ctx.translate(W / 2, H / 2 + 9);
  ctx.scale(k, k * 0.62);
  ctx.globalCompositeOperation = "lighter";
  for (let h = 0; h < 2; h++) {
    ctx.rotate(t * (h ? -0.76 : 0.36));
    let r = h ? 103 : 158;
    circle(0, 0, r, "#ffcd61", 3, 0.94);
    circle(0, 0, r - 8, "#ffec88", 1, 0.86);
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      ctx.rotate(tau / 16);
      ctx.moveTo(0, -r + 9);
      ctx.quadraticCurveTo(48, -r * 0.46, 0, -r * 0.36);
      ctx.quadraticCurveTo(-48, -r * 0.46, 0, -r + 9);
      ctx.moveTo(-6, -r - 5);
      ctx.lineTo(0, -r - 18);
      ctx.lineTo(6, -r - 5);
    }
    strokePath("#ffd263", 2, 0.88);
  }
  ctx.restore();
}
function purification(t) {
  let x = W / 2,
    y = H / 2;
  const k = ease((t - 0.56) / 0.44) * (1 - ease((t - 1.35) / 0.9));
  world.style.filter =
    "saturate(" +
    (1 - 0.84 * ease(t / 0.55) * (1 - ease((t - 1.55) / 1.46))) +
    ")";
  scene(g, t);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.4 * ease(t / 0.54) * (1 - ease((t - 1.34) / 1.7));
  ctx.fillStyle = "#100c2b";
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  crest(t);
  ctx.globalCompositeOperation = "lighter";
  if (k > 0) {
    halo(x, y - 18, 205, "#ffab32", k * 0.95);
    const r = 128 * k;
    const grad = ctx.createLinearGradient(x - r, 0, x + r, 0);
    ["#ffb33100", "#ffcf4555", "#fff8c7cc", "#ffcf4555", "#ffb33100"].forEach(
      (c, i) => grad.addColorStop(i / 4, c),
    );
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, 0, 2 * r, y + 12);
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      let v = sin(i * 39 + t * 2) * r;
      ctx.moveTo(x + v * 1.4, 0);
      ctx.lineTo(x + v * 0.52, y);
    }
    strokePath("#ffed9a", 1.4, k * 0.35);
    ascent(t * 2.4, k);
  }
  const radius = waveRadius(t);
  if (radius && t < 2.7) {
    for (let j = 0; j < 4; j++)
      circle(
        x,
        y,
        radius * (1 - 0.035 * j),
        "#ffce66",
        j ? 3 : 13,
        0.91 - j * 0.18,
      );
    for (let j = 0; j < 60; j++) {
      let a = (j * tau) / 60;
      sparkle(x + cos(a) * radius, y + sin(a) * radius, 4 + 13 * grain(j), 0.8);
    }
  }
  if (t > 2.35 && t < 3.78) {
    for (let j = 0; j < 96; j++) {
      let f = unit((t - 2.35 - grain(j) * 0.5) / 0.9),
        r = (1 - f * f) * (0.3 + 0.4 * grain(j + 40)) * H,
        a = j * 2.4 + f;
      sparkle(x + r * cos(a), y + r * sin(a), 4 + 7 * f, sin(f * Math.PI));
    }
  }
  ctx.restore();
  if (t >= 3.03) {
    const f = ease((t - 3.03) / 0.96),
      top = y - H * 0.3;
    ctx.save();
    ctx.translate(x, top);
    box(-21, -14, 42, 54, "#ac252b", 4);
    box(-23, -13, 46, 7, "#ffcb64", 3);
    box(-22, 27, 44, 7, "#ffc258", 3);
    sparkle(0, 10, 11, 1);
    ctx.restore();
    const path = (u) => [x + sin(u * tau) * H * 0.1, y + (top + 39 - y) * u];
    for (let j = 0; j < 2; j++) {
      ctx.beginPath();
      let last = j ? f : 1;
      for (let n = 0; n <= 60; n++) ctx.lineTo(...path((n * last) / 60));
      strokePath(j ? "#ffcf66" : "#581a18", j ? 3 : 6);
    }
    const launch = unit((t - 4) / 0.55),
      [px, py] = path(f),
      tip = py - launch * H * 0.52;
    halo(px, tip, 51, "#ff882a", 0.94);
    sparkle(px, tip, 20, 1);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        q = (i * 0.38 + t * 3) % 1;
      sparkle(
        px + cos(a) * q * 38,
        tip + q * (sin(a) * 30 + launch * 140),
        5,
        1 - q,
      );
    }
    if (launch) box(px - 2, tip, 4, launch * H * 0.52, "#ffda83", 1);
  }
  if (t > 4.05)
    box(0, 0, W, H, "rgba(8,11,40," + ease((t - 4.05) / 0.4) + ")", 0);
}
// Positions in the score are relative to the sky so resizing never restarts a shell.
const gold = "#ffbf50",
  pink = "#ff3675",
  blue = "#3eccff",
  violet = "#b975ff",
  mint = "#39ffbb";
function score(weapons) {
  const list = [];
  function add(
    t,
    x,
    y,
    size,
    color,
    type = "chrys",
    accent = "#fff2ab",
    silent = false,
  ) {
    const count = Math.round(44 + size * 270);
    const points = [];
    for (let i = 0; i < count; i++) {
      // A spherical shell projected onto the sky. Drag and gravity are integrated in burst().
      const a = i * 2.399963 + t * 7,
        z = ((i + 0.5) * 2) / count - 1,
        r = Math.sqrt(1 - z * z) * (0.91 + 0.11 * grain(i + 13));
      points.push({
        x: r * cos(a),
        y: r * sin(a),
        life: 0.72 + 0.35 * grain(2 * i + 18),
        phase: grain(i) * tau,
      });
    }
    list.push({ t, x, y, size, color, type, accent, silent, points });
  }
  add(0.44, 0.5, 0.34, 0.316, gold, "heart", pink);
  add(1.65, 0.235, 0.275, 0.218, pink, "peony", violet);
  add(1.94, 0.75, 0.36, 0.246, blue, "heart", mint);
  add(2.28, 0.41, 0.43, 0.175, mint, "peony");
  add(2.56, 0.61, 0.2, 0.158, violet);
  const evolved = weapons.slice(0, 10).flatMap((n, i) => (n === 6 ? [i] : []));
  const spacing = 2.6 / Math.max(evolved.length, 2);
  if (!evolved.length) add(3.65, 0.5, 0.33, 0.28, pink, "heart", blue);
  evolved.forEach((id, j) => {
    const x = evolved.length === 1 ? 0.5 : [0.28, 0.72, 0.5, 0.19, 0.81][j],
      y = j === 2 ? 0.215 : 0.33;
    const c = [
      gold,
      pink,
      violet,
      mint,
      gold,
      blue,
      "#9ffaff",
      "#ff7743",
      "#fff095",
      "#ff462a",
    ][id];
    add(3.4 + j * spacing, x, y, 0.21, c, id, blue);
  });
  for (let j = 0; j < 9; j++) {
    let a = (tau * j) / 9;
    add(
      4.88 + 0.17 * sin(a * 2),
      0.5 + 0.247 * cos(a),
      0.39 + 0.19 * sin(a),
      0.095,
      [gold, blue, pink, mint][j % 4],
      "peony",
      gold,
      j % 3 !== 0,
    );
  }
  for (let j = 0; j < 15; j++) {
    const x = 0.08 + (0.84 * j) / 14;
    add(
      5.78 + j * 0.086,
      x,
      0.56 - 0.12 * sin((j * Math.PI) / 14),
      0.105,
      [pink, gold, blue][j % 3],
      "chrys",
      gold,
      j % 2 === 1,
    );
  }
  add(6.45, 0.24, 0.26, 0.21, blue, "heart", violet);
  add(6.76, 0.73, 0.26, 0.225, pink, "heart", gold);
  add(7.11, 0.16, 0.265, 0.206, gold, "willow");
  add(7.21, 0.84, 0.265, 0.206, gold, "willow");
  add(7.37, 0.5, 0.3, 0.386, gold, "crown");
  return list.sort((a, b) => a.t - b.t);
}
function comet(x, y, r, c) {
  halo(x, y, 7 * r, c, 0.8);
  ctx.fillStyle = "#fffde7";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}
function lift(shell, age) {
  const f = unit(1 + age / 0.73),
    x = W * shell.x,
    ox = W * (0.5 + (shell.x - 0.5) * 0.78);
  const py = (v) =>
    H * (0.78 + (0.9 * v + 0.1 * v * (2 - v)) * (shell.y - 0.78));
  const px = (v) => ox + (x - ox) * v;
  ctx.beginPath();
  for (let j = 0; j < 12; j++) {
    const v = Math.max(0, f - j * 0.017);
    ctx.moveTo(px(v), py(v));
    ctx.lineTo(px(v + 0.009), py(v + 0.009));
  }
  strokePath(gold, 1.65, 0.8);
  comet(px(f), py(f), 2.7, gold);
}
function burst(shell, u) {
  const { type, color, accent, points } = shell,
    x = shell.x * W,
    y = shell.y * H,
    r = H * shell.size;
  const willow = type === "willow" || type === "crown",
    peony = type === "peony";
  const life = willow ? 2.97 : peony ? 1.22 : 1.72;
  if (u < 0 || u > life * 1.08) return;
  const f = u / life,
    drag = (v) => 1 - Math.exp(-Math.max(0, v) * (willow ? 2.24 : 3.25)),
    fall = (v) => v * v * H * (willow ? 0.062 : 0.051);
  halo(x, y, r * 1.42, color, 0.43 * (1 - f) ** 2);
  if (u < 0.22) comet(x, y, r * 0.09 * (1 - u / 0.22), color);
  const fade = 1 - ease((f - 0.36) / 0.66);
  const stride = show.low && points.length > 60 ? 2 : 1;
  // Several fading segments per trail keep willow tails curved as they descend.
  const segments = peony ? 1 : willow ? (show.low ? 5 : 9) : show.low ? 3 : 5,
    span = peony ? 0.032 : willow ? 0.69 : 0.235;
  for (let k = 0; k < segments; k++) {
    const v = Math.max(0, u - (span * k) / segments),
      w = Math.max(0, u - (span * (k + 1)) / segments);
    if (v === 0) break;
    const d0 = r * drag(v),
      d1 = r * drag(w),
      y0 = y + fall(v),
      y1 = y + fall(w);
    ctx.beginPath();
    for (let j = 0; j < points.length; j += stride) {
      const p = points[j];
      if (f > p.life) continue;
      ctx.moveTo(x + d0 * p.x, y0 + d0 * p.y);
      ctx.lineTo(x + d1 * p.x, y1 + d1 * p.y);
    }
    strokePath(color, k === 0 ? 2.1 : 1.3, (1 - k / segments) * fade * 0.79);
  }
  const d = r * drag(u),
    cy = y + fall(u);
  ctx.fillStyle = peony ? color : "#fff5c9";
  ctx.globalAlpha = fade;
  for (let j = 0; j < points.length; j += stride) {
    let p = points[j];
    if (f > p.life) continue;
    const px = x + p.x * d,
      py = cy + p.y * d,
      size = (1.8 + 1.1 * sin(p.phase + u * 19)) * (peony ? 1.5 : 1);
    ctx.fillRect(px - size / 2, py - size / 2, size, size);
    if (j % 6 === 0 && !show.low) {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.21 * fade;
      ctx.fillRect(px - 3.5, py - 3.5, 7, 7);
      ctx.globalAlpha = fade;
      ctx.fillStyle = peony ? color : "#fff5c9";
    }
  }
  ctx.globalAlpha = 1;
  if (type === "heart" || type === "crown" || peony) {
    ctx.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48,
        len = d * (type === "crown" ? 0.68 : 0.53);
      ctx.moveTo(x + cos(a) * len, cy + sin(a) * len);
      ctx.lineTo(x + cos(a) * len * 0.85, cy + sin(a) * len * 0.85);
    }
    strokePath(accent, 2.7, fade);
  }
  if (typeof type === "number") signature(type, x, y, d, u, color, fade);
}
// Each evolution has an emblem formed from sparks.
function signature(id, x, y, r, u, color, fade) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = fade;
  ctx.strokeStyle = "#ffefbc";
  ctx.lineWidth = 2.3;
  const rays = (n, fn) => {
    for (let j = 0; j < n; j++) {
      ctx.save();
      ctx.rotate((j * tau) / n);
      fn(j);
      ctx.restore();
    }
  };
  switch (id) {
    case 0:
      rays(10, () => {
        ctx.translate(r * 0.72, 0);
        rays(12, () => {
          ctx.fillStyle = gold;
          ctx.fillRect(r * 0.2, 0, 6, 3);
        });
      });
      break;
    case 1:
      ctx.rotate(u * 0.65);
      rays(18, () => {
        ctx.strokeRect(-6, -r * 0.8, 12, r * 0.25);
        ctx.fillRect(-2, -r * 0.76, 4, r * 0.15);
      });
      break;
    case 2:
      ctx.rotate(u * 2.1);
      rays(9, () => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.3, r * 0.3, r * 0.85, 0);
        ctx.stroke();
        ctx.drawImage(atlas, ...art.flame, r * 0.85 - 19, -21, 38, 42);
      });
      break;
    case 3:
      ctx.rotate(u * 3);
      rays(5, () => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r, -r * 0.25, r * 0.4, r * 0.73);
        ctx.stroke();
      });
      break;
    case 4:
      rays(7, (j) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let k = 1; k < 10; k++)
          ctx.lineTo(
            (grain(k + j + Math.floor(u * 12)) - 0.5) * r * 0.29,
            -k * r * 0.105,
          );
        ctx.stroke();
      });
      break;
    case 5: {
      ctx.globalCompositeOperation = "source-over";
      const head = (unit(u / 0.99) - 0.5) * W * 0.69;
      for (let j = 36; j >= 0; j--) {
        const px = head - j * 6,
          py = sin(px / 65) * H * 0.09;
        if (!j) ctx.drawImage(atlas, ...art[13], px - 58, py - 58, 116, 116);
        else {
          ctx.beginPath();
          ctx.arc(px, py, 1 + (36 - j) * 0.42, 0, tau);
          ctx.fillStyle = j % 3 ? blue : "#d7ffff";
          ctx.fill();
        }
      }
      break;
    }
    case 6:
      rays(6, () => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.9);
        for (let v of [0.36, 0.59])
          for (let b of [-1, 1]) {
            ctx.moveTo(0, -r * v);
            ctx.lineTo(b * r * 0.18, -r * (v + 0.18));
          }
        ctx.stroke();
      });
      break;
    case 7:
      rays(2, () => {
        ctx.drawImage(
          atlas,
          ...art[3],
          -r * 0.55,
          -r * 0.55,
          r * 0.47,
          r * 0.47,
        );
      });
      break;
    case 8:
      ctx.fillStyle = "#ffe297";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, 0, tau);
      ctx.arc(r * 0.11, -r * 0.09, r * 0.55, 0, tau, true);
      ctx.fill("evenodd");
      break;
    case 9:
      rays(22, (j) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r * (0.36 + 0.57 * grain(j)), 0);
        ctx.stroke();
      });
      break;
  }
  ctx.restore();
}
function caption(label, y, size, k) {
  if (k <= 0) return;
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(1 + 0.1 * (1 - k), 1 + 0.1 * (1 - k));
  ctx.globalAlpha = k;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font =
    "900 " +
    size +
    'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#66162b";
  ctx.shadowColor = "#190d29";
  ctx.shadowBlur = show.low ? 0 : 16;
  ctx.strokeText(label, 0, 0);
  let c = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
  c.addColorStop(0, "#fff8b9");
  c.addColorStop(0.4, "#ffffff");
  c.addColorStop(1, "#ffb330");
  ctx.fillStyle = c;
  ctx.shadowBlur = 0;
  ctx.fillText(label, 0, 0);
  ctx.restore();
}
// Limit additive blending to one bounded surface on slow devices.
function sky(t, result = false) {
  if (!show.low) return paintSky(t, result);
  const buffer = (show.buffer ??= document.createElement("canvas"));
  const target = ctx;
  const w = Math.round(W * 1.2),
    h = Math.round(H * 1.2);
  if (buffer.width !== w || buffer.height !== h) {
    buffer.width = w;
    buffer.height = h;
  }
  try {
    ctx = buffer.getContext("2d", { willReadFrequently: true, alpha: false });
    ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
    paintSky(t, result);
  } finally {
    ctx = target;
  }
  target.drawImage(buffer, 0, 0, W, H);
}
function paintSky(t, result) {
  world.style.filter = "";
  ctx.fillStyle = "#0b1040";
  ctx.fillRect(0, 0, W, H);
  if (night.naturalWidth) ctx.drawImage(night, 0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  let light = 0.04;
  const shells = result ? show.repeat : show.shells;
  for (let shell of shells) {
    const age = t - shell.t;
    if (age < -0.73 || age > 3.3) continue;
    if (age < 0) {
      if (!shell.silent) lift(shell, age);
      continue;
    }
    if (!shell.played && !result) {
      shell.played = true;
      if (!shell.silent && age < 0.23) report(shell.size);
    }
    burst(shell, age);
    light += Math.exp(-age * 4) * shell.size;
  }
  halo(W / 2, H * 0.93, H * 0.86, gold, Math.min(0.27, light * 0.42));
  ctx.restore();
  if (!result && portraits.naturalWidth) {
    const s = H * 0.307;
    ctx.save();
    ctx.filter = skin ? "hue-rotate(177deg)" : "none";
    ctx.drawImage(
      portraits,
      hero * 384,
      0,
      384,
      384,
      W / 2 - s / 2,
      H - s * 0.95,
      s,
      s,
    );
    ctx.restore();
    halo(W / 2, H * 0.83, s * 0.68, gold, Math.min(0.22, light * 0.38));
  }
  if (!result) {
    if (t < 0.3)
      box(0, 0, W, H, "rgba(8,11,40," + (1 - ease(t / 0.3)) + ")", 0);
    if (t > 7.52) {
      const k = ease((t - 7.52) / 0.35);
      for (let j = 0; j < 90; j++) {
        const a = j + 3 * t,
          y = ((t - 7.5) * (0.3 + 0.3 * grain(j + 91)) + grain(j)) % 1;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.translate(W * grain(j) + 20 * cos(a), H * y);
        ctx.rotate(a);
        ctx.fillStyle = j % 3 ? "#ffd076" : "#ff777c";
        ctx.fillRect(-5, -2, 10, 5 * sin(a));
        ctx.restore();
      }
      caption("百 鬼 退 散", H * 0.27, H * 0.066, k);
      caption(
        "奉納大花火　大成功！",
        H * 0.445,
        Math.min(W * 0.083, H * 0.117),
        ease((t - 8.18) / 0.32),
      );
    }
  }
}
// Low drum body, filtered noise and scattered crackle for the aerial shells.
function report(size) {
  if (!ac) return;
  const gain = Math.min(0.52, size * 1.6);
  note(119, 0.82, gain, "sine", 0, 31);
  if (!show.noise) {
    const buffer = ac.createBuffer(
        1,
        Math.ceil(ac.sampleRate * 0.7),
        ac.sampleRate,
      ),
      samples = buffer.getChannelData(0);
    for (let j = 0; j < samples.length; j++) samples[j] = rand(2) - 1;
    show.noise = buffer;
  }
  const src = ac.createBufferSource(),
    level = ac.createGain(),
    lp = ac.createBiquadFilter(),
    now = ac.currentTime;
  src.buffer = show.noise;
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(3700, now);
  lp.frequency.exponentialRampToValueAtTime(155, now + 0.52);
  level.gain.setValueAtTime(gain * 0.76, now);
  level.gain.exponentialRampToValueAtTime(0.001, now + 0.63);
  src.connect(lp);
  lp.connect(level);
  level.connect(master);
  src.start();
  if (size > 0.16)
    for (let j = 0; j < 7; j++)
      note(500 + j * 151, 0.046, 0.038, "square", 0.19 + grain(j) * 0.47, 235);
}
function fanfare() {
  const melody = [
    392, 494, 587, 784, 0, 740, 784, 988, 1175, 0, 988, 1175, 1568,
  ];
  melody.forEach((hz, i) => {
    if (!hz) return;
    note(hz, i === 12 ? 1.5 : 0.45, 0.24, "triangle", i * 0.13);
    note(hz / 2, 0.56, 0.19, "sine", i * 0.13);
    if (i % 3 === 0) note(136, 0.35, 0.34, "sine", i * 0.13, 42);
  });
}
function cues(previous, t) {
  const at = (s) => previous < s && s <= t;
  if (at(0.56)) sound("shrine");
  if (at(1.44)) report(0.32);
  for (let j = 0; j < 18; j++)
    if (at(1.47 + j * 0.067)) {
      note(154 + j * 14, 0.16, 0.23, "triangle", 0, 53);
      note(750 + j * 49, 0.09, 0.083, "sine");
    }
  if (at(2.68) && g.en.some((e) => e.i === 7)) report(0.34);
  if (at(3.07)) note(424, 0.87, 0.18, "triangle", 0, 1396);
  if (at(4.01)) {
    report(0.21);
    note(390, 0.81, 0.22, "sine", 0, 1740);
  }
  if (at(12.04)) fanfare();
}
function beginShow() {
  award();
  show = {
    time: 0,
    shells: score(g.w),
    repeat: score([]).filter((s) => s.t < 4.5),
    low: false,
    slow: 0,
  };
  page("final", btn("skip", "スキップ  ›", "foot right"), "cinema");
  g.shake = 0;
  purification(0);
}
function playShow(dt) {
  if (document.hidden || innerHeight > innerWidth) return;
  if (dt > 0.037 && ++show.slow > 7) show.low = true;
  let before = show.time;
  show.time += Math.min(0.16, Math.max(0, dt));
  const t = show.time;
  cues(before, t);
  if (t < skyStart) purification(t);
  else sky(t - skyStart);
  if (t >= showDuration) winScreen();
}
function winScreen() {
  if (state !== "final") return;
  world.style.filter = "";
  show.time = 0;
  // A skip may arrive before any frame timings are available.
  show.low = true;
  sky(0.61, true);
  const medal = g.yasha ? '<strong class="badge">◆ 夜叉討伐</strong>' : "";
  const record = g.record ? '<strong class="badge">自己ベスト！</strong>' : "";
  const detail = g.w
    .slice(0, 10)
    .map((n, i) =>
      !n
        ? ""
        : '<span class="keepsake ' +
          (n === 6 ? "evolved" : "") +
          '"><i class="item icon" style="background-position:' +
          ((i % 4) * 100) / 3 +
          "% " +
          (Math.floor(i / 4) * 100) / 3 +
          '%"></i>' +
          (n === 6 ? "★ " + evo[i] : names[i] + " Lv." + n) +
          "</span>",
    )
    .join("");
  const charms = g.w
    .map((n, i) => (i >= 10 && n ? names[i] + " " + n : ""))
    .filter(Boolean)
    .join("　");
  page(
    "end",
    '<div class="victory"><small>宵宮神社　◆　' +
      modes[g.mode] +
      "　◆　" +
      heroes[g.hero] +
      '</small><h2>奉納大花火</h2><div class="row"><div class="happy ' +
      (skin ? "skin" : "") +
      '" style="background-position:' +
      g.hero * 50 +
      '% 100%"></div><div class="col"><h3>8:00 生還　Lv.' +
      g.level +
      '</h3><div class="total">' +
      g.kills.toLocaleString() +
      " 体撃破</div><div>" +
      medal +
      record +
      '</div></div></div><div class="keepsakes">' +
      detail +
      "</div>" +
      (charms ? "<small>" + charms + "</small>" : "") +
      '<div class="gold">祭りコイン　＋<span id="reward">0</span> 枚</div>' +
      row(
        btn("home", "タイトル", "sm"),
        btn("select", "主役変更", "sm"),
        btn("start", "もう一度", "main"),
      ) +
      "</div>",
    "festival",
  );
}
function resultSky(dt) {
  if (document.hidden || innerHeight > innerWidth) return;
  const before = show.time;
  show.time += Math.min(0.15, Math.max(0, dt));
  const t = show.time;
  if (before < 1.2) {
    $("reward").textContent = Math.round(
      g.income * (1 - (1 - unit(t / 1.2)) ** 3),
    );
    if (Math.floor(t * 10) > Math.floor(before * 10)) sound("coin");
  }
  if (Math.floor(before * 15) !== Math.floor(t * 15))
    sky(0.61 + (t % 5.8), true);
}
