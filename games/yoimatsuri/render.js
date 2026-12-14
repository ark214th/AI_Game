// Shared texture atlas. Each quad carries its own rotation, tint and opacity.
const art = {},
  atlas = document.createElement("canvas"),
  brush = atlas.getContext("2d");
atlas.width = atlas.height = 2048;
let gl,
  flat,
  verts = new Float32Array(6 * 8 * 8192),
  count = 0,
  camX,
  camY,
  W,
  H,
  quality = 1;
const colors = {};
function paintAssets(actors, props) {
  const b = brush;
  b.drawImage(actors, 0, 0);
  b.drawImage(props, 1024, 0);
  for (let i = 0; i < 16; i++)
    art[i] = [(i % 4) * 256 + 2, (i >> 2) * 256 + 2, 252, 252];
  for (let i = 0; i < 4; i++)
    art[16 + i] = [1024 + (i % 2) * 384 + 1, (i >> 1) * 384 + 1, 382, 382];
  // A lantern-lit stone promenade
  b.save();
  b.translate(0, 1024);
  art.road = [1, 1025, 766, 766];
  b.fillStyle = "#15172e";
  b.fillRect(0, 0, 768, 768);
  for (let row = 0; row < 24; row++)
    for (let col = -1; col < 13; col++) {
      let x = col * 64 + (row % 2) * 32,
        y = row * 32;
      b.fillStyle = "hsl(" + (231 + rand(9)) + " 32% " + (19 + rand(4)) + "%)";
      b.beginPath();
      b.roundRect(x + 0.6, y + 0.5, 63, 31, 3);
      b.fill();
      b.fillStyle = "#9abcea12";
      b.fillRect(x + 4, y + 1, 55, 1);
      for (let j = 0; j < 25; j++) {
        b.fillStyle = j % 2 ? "#0000000b" : "#ffffff08";
        b.fillRect(x + rand(62), y + rand(31), rand(8), rand(2));
      }
    }
  for (let j = 0; j < 2; j++) {
    b.translate(384, 384);
    b.rotate(Math.PI / 2);
    b.translate(-384, -384);
    for (let x of [170, 594]) {
      b.fillStyle = "#1212298a";
      b.fillRect(x - 4, 0, 10, 768);
      b.fillStyle = "#be976747";
      b.fillRect(x, 0, 2, 768);
      for (let y = 0; y < 768; y += 32) {
        b.beginPath();
        b.arc(x + 1, y + 16, 3, 0, tau);
        b.fill();
      }
    }
  }
  let v = b.createRadialGradient(384, 384, 50, 384, 384, 420);
  v.addColorStop(0, "#645a9814");
  v.addColorStop(1, "#04092586");
  b.fillStyle = v;
  b.fillRect(0, 0, 768, 768);
  for (let i = 0; i < 165; i++) {
    b.save();
    b.translate(rand(768), rand(768));
    b.rotate(rand(tau));
    b.fillStyle = pick(["#9a4859aa", "#ffae654f", "#a2769544"]);
    b.beginPath();
    b.ellipse(0, 0, 1.8, 4, 0, 0, tau);
    b.fill();
    b.restore();
  }
  b.restore();
  function tile(id, n, fn) {
    let x = 1024 + (n % 6) * 160,
      y = 1024 + Math.floor(n / 6) * 160;
    art[id] = [x, y, 150, 150];
    b.save();
    b.translate(x + 75, y + 75);
    b.fillStyle = b.strokeStyle = "white";
    fn();
    b.restore();
  }
  tile("box", 0, () => b.fillRect(-75, -75, 150, 150));
  tile("glow", 1, () => {
    let v = b.createRadialGradient(0, 0, 0, 0, 0, 75);
    v.addColorStop(0, "#fff");
    v.addColorStop(0.38, "#ffffff66");
    v.addColorStop(1, "#ffffff00");
    b.fillStyle = v;
    b.fillRect(-75, -75, 150, 150);
  });
  tile("ring", 2, () => {
    b.lineWidth = 4;
    b.beginPath();
    b.arc(0, 0, 71, 0, tau);
    b.stroke();
  });
  tile("disc", 3, () => {
    b.beginPath();
    b.arc(0, 0, 74, 0, tau);
    b.fill();
  });
  tile("star", 4, () => {
    b.beginPath();
    for (let i = 0; i < 8; i++) {
      let r = i % 2 ? 14 : 74;
      b.lineTo(r * cos((i * tau) / 8), r * sin((i * tau) / 8));
    }
    b.fill();
  });
  tile("gem", 5, () => {
    b.rotate(Math.PI / 4);
    b.fillStyle = "#095e9c";
    b.fillRect(-49, -49, 98, 98);
    b.fillStyle = "#3de4ff";
    b.fillRect(-43, -43, 86, 86);
    b.fillStyle = "#d4ffff";
    b.fillRect(-38, -38, 49, 49);
  });
  tile("lamp", 6, () => {
    b.fillStyle = "#140d20";
    b.fillRect(-32, -73, 64, 146);
    b.fillStyle = "#ff4830";
    b.beginPath();
    b.roundRect(-50, -60, 100, 120, 38);
    b.fill();
    b.fillStyle = "#ffbf58";
    b.fillRect(-28, -55, 56, 110);
    for (let i = -42; i <= 42; i += 21) {
      b.fillStyle = "#9e322966";
      b.fillRect(-47, i, 94, 5);
    }
  });
  ["札", "風", "火", "雪", "月", "招", "吉", "賽", "筒"].forEach((s, i) =>
    tile(s, 7 + i, () => {
      b.fillStyle = "#ab2834";
      b.fillRect(-52, -72, 104, 144);
      b.fillStyle = "#ffdf97";
      b.fillRect(-45, -65, 90, 130);
      b.fillStyle = "#872139";
      b.textAlign = "center";
      b.font = "bold 76px serif";
      b.fillText(s, 0, 25);
    }),
  );
  tile("pinwheel", 17, () => {
    for (let j = 0; j < 4; j++) {
      b.rotate(Math.PI / 2);
      b.fillStyle = ["#fff5b7", "#f64756", "#57e1ef", "#ffaa33"][j];
      b.beginPath();
      b.moveTo(0, 0);
      b.lineTo(-48, -52);
      b.lineTo(45, -52);
      b.closePath();
      b.fill();
      b.fillStyle = "#b42954";
      b.beginPath();
      b.moveTo(0, 0);
      b.lineTo(-48, -52);
      b.lineTo(-20, -5);
      b.closePath();
      b.fill();
    }
    b.fillStyle = "#ffe083";
    b.beginPath();
    b.arc(0, 0, 14, 0, tau);
    b.fill();
  });
  tile("flame", 18, () => {
    b.fillStyle = "#b940ff";
    b.beginPath();
    b.moveTo(39, -72);
    b.bezierCurveTo(2, -31, 85, -4, 42, 48);
    b.bezierCurveTo(12, 84, -82, 49, -43, -23);
    b.quadraticCurveTo(-35, 4, -22, 3);
    b.quadraticCurveTo(-27, -49, 39, -72);
    b.fill();
    b.fillStyle = "#ffe4ff";
    b.beginPath();
    b.ellipse(0, 25, 25, 33, 0, 0, tau);
    b.fill();
  });
  tile("goldFlame", 22, () => {
    const fill = b.createLinearGradient(0, -74, 0, 75);
    fill.addColorStop(0, "#ff931500");
    fill.addColorStop(0.32, "#ff9904ab");
    fill.addColorStop(0.65, "#ffdf34");
    fill.addColorStop(0.88, "#fffbc8");
    fill.addColorStop(1, "#fff8ae00");
    b.fillStyle = fill;
    b.beginPath();
    b.moveTo(-3, -75);
    b.bezierCurveTo(60, -30, 8, -39, 49, -6);
    b.quadraticCurveTo(73, 32, 36, 75);
    b.lineTo(-39, 75);
    b.bezierCurveTo(-78, 26, -13, 4, -3, -75);
    b.fill();
  });
  for (let i = 0; i < 3; i++)
    tile("rim" + i, 23 + i, () => {
      b.save();
      b.beginPath();
      b.rect(-75, -75, 150, 150);
      b.clip();
      for (let j = 0; j < 8; j++)
        b.drawImage(
          actors,
          ...art[i],
          -67 + 5 * cos((j * tau) / 8),
          -67 + 5 * sin((j * tau) / 8),
          134,
          134,
        );
      b.globalCompositeOperation = "source-in";
      b.fillStyle = "#fff699";
      b.fillRect(-75, -75, 150, 150);
      b.restore();
    });
  tile("slash", 16, () => {
    b.beginPath();
    b.arc(0, 0, 72, 0, tau);
    b.arc(6, 7, 62, 0, tau, true);
    b.fill();
  });
}
function initRenderer() {
  gl = world.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    flat = world.getContext("2d");
    return;
  }
  let p = gl.createProgram();
  function shader(type, src) {
    let s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  shader(
    gl.VERTEX_SHADER,
    "attribute vec2 pos,uv;attribute vec4 color; varying vec2 tex;varying vec4 tint;void main(){gl_Position=vec4(pos,0.,1.);tex=uv;tint=color;}",
  );
  shader(
    gl.FRAGMENT_SHADER,
    "precision mediump float; varying vec2 tex;varying vec4 tint;uniform sampler2D sheet;void main(){gl_FragColor=texture2D(sheet,tex)*tint;}",
  );
  gl.linkProgram(p);
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (let [name, n, offset] of [
    ["pos", 2, 0],
    ["uv", 2, 8],
    ["color", 4, 16],
  ]) {
    let a = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, n, gl.FLOAT, false, 32, offset);
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
function flush() {
  if (!count) return;
  gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, count), gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLES, 0, count / 8);
  count = 0;
}
function draw(id, x, y, w, h = w, angle = 0, c = "#ffffff", alpha = 1) {
  x -= camX;
  y -= camY;
  if (
    Math.abs(x) > W / 2 + Math.abs(w) + Math.abs(h) ||
    Math.abs(y) > H / 2 + Math.abs(h) + Math.abs(w) ||
    alpha <= 0
  )
    return;
  let [u, v, m, n] = art[id];
  if (flat) {
    flat.save();
    flat.translate(x + W / 2, y + H / 2);
    flat.rotate(angle);
    flat.globalAlpha = alpha;
    if (w < 0) {
      flat.scale(-1, 1);
      w = -w;
    }
    if (id === "box") {
      flat.fillStyle = c;
      flat.fillRect(-w / 2, -h / 2, w, h);
    } else if (c !== "#ffffff" && ["disc", "ring", "glow"].includes(id)) {
      flat.fillStyle = flat.strokeStyle = c;
      flat.beginPath();
      flat.ellipse(0, 0, w / 2, h / 2, 0, 0, tau);
      if (id === "glow") flat.globalAlpha *= 0.22;
      if (id === "ring") flat.stroke();
      else flat.fill();
    } else flat.drawImage(atlas, u, v, m, n, -w / 2, -h / 2, w, h);
    flat.restore();
    return;
  }
  if (count >= verts.length) flush();
  let co = cos(angle),
    si = sin(angle),
    r =
      colors[c] ??
      (colors[c] = [
        parseInt(c.slice(1, 3), 16) / 255,
        parseInt(c.slice(3, 5), 16) / 255,
        parseInt(c.slice(5), 16) / 255,
      ]);
  for (let j = 0; j < 6; j++) {
    let l = j === 1 || j === 2 || j === 4 ? 1 : 0,
      b = j === 2 || j >= 4 ? 1 : 0,
      dx = (l - 0.5) * w,
      dy = (b - 0.5) * h;
    verts[count++] = ((x + dx * co - dy * si) * 2) / W;
    verts[count++] = (-(y + dy * co + dx * si) * 2) / H;
    verts[count++] = (u + l * m) / 2048;
    verts[count++] = (v + b * n) / 2048;
    verts[count++] = r[0];
    verts[count++] = r[1];
    verts[count++] = r[2];
    verts[count++] = alpha;
  }
}
function line(p, q, w, c, a = 1) {
  draw("box", (p.x + q.x) / 2, (p.y + q.y) / 2, dist(p, q), w, dir(p, q), c, a);
}
function street(g) {
  let t = g.t;
  for (let i = Math.floor(g.x / 768) - 1; i <= Math.floor(g.x / 768) + 1; i++)
    for (
      let j = Math.floor(g.y / 768) - 1;
      j <= Math.floor(g.y / 768) + 1;
      j++
    ) {
      let x = i * 768,
        y = j * 768;
      draw("road", x, y, 769, 769);
    }
  for (let i = Math.floor(g.x / 768) - 1; i <= Math.floor(g.x / 768) + 1; i++)
    for (
      let j = Math.floor(g.y / 768) - 1;
      j <= Math.floor(g.y / 768) + 1;
      j++
    ) {
      let x = i * 768,
        y = j * 768;
      for (let side of [-1, 1]) {
        let X = x + side * 302;
        draw(18, X, y - 244, 205, 184, 0, "#a6a3c9", 0.81);
        draw(16, X, y + 280, 142, 124, 0, "#b8838e", 0.88);
        draw("glow", X, y + 318, 250, 160, 0, "#ff9942", 0.32);
      }
      draw(17, x, y - 304, 174, 135, 0, "#c9adba", 0.82);
      for (let k = -4; k <= 4; k++) {
        let X = x + k * 76,
          Y = y + 260 - k * k * 2.5;
        if (k < 4)
          line(
            { x: X, y: Y },
            { x: X + 76, y: y + 260 - (k + 1) ** 2 * 2.5 },
            2,
            "#100e28",
          );
        draw("glow", X, Y + 13, 92, 92, 0, "#ff692f", 0.54);
        draw("lamp", X, Y + 12, 23, 28, sin(t * 2 + k) * 0.11);
      }
    }
}
function fireworks(f) {
  let a = f.left / f.life,
    b = 1 - a,
    r = f.r * (1 - a * a * a),
    c = f.color,
    x = f.x,
    y = f.y;
  if (f.id === "water") {
    draw("disc", x, y, r * 2, r * 2, 0, c, a * 0.26);
    return;
  }
  if (f.id === "bolt" || f.id === "line") {
    let p = f,
      n = f.id === "bolt" ? 8 : 1;
    for (let j = 1; j <= n; j++) {
      let q = {
        x: x + ((f.to.x - x) * j) / n + (j < n ? rand(26) - 13 : 0),
        y: y + ((f.to.y - y) * j) / n,
      };
      line(p, q, f.r * 2, c, a * 0.5);
      line(p, q, f.r, "#ffffff", a);
      p = q;
    }
    return;
  }
  if (f.id === "slash") {
    draw("slash", x, y, r * 2, r * 2, b * 6, c, a);
    return;
  }
  if (f.id !== "spark" && f.tier !== 1)
    draw("ring", x, y, r * 2, r * 2, 0, c, a * 0.83);
  if (f.id === "ring") return;
  draw("glow", x, y, r * 2, r * 2, 0, c, a * 0.76);
  if (f.tier >= 3)
    draw("ring", x, y, r * 1.22, r * 1.22, 0, "#ffefab", a * 0.73);
  const rays = f.tier ? [0, 5, 9, 14, 18, 24, 32][f.tier] : 18;
  let n = f.id === "spark" ? 5 : quality ? rays : Math.max(5, (rays / 2) | 0);
  for (let i = 0; i < n; i++) {
    let theta = (i * tau) / n + x,
      R = r * (i % 2 ? 0.68 : 0.94);
    draw(
      i % 3 ? "disc" : "star",
      x + cos(theta) * R,
      y + sin(theta) * R + 15 * b * b,
      Math.min(32, r * 0.4) * a + 3,
      i % 3 ? 3 : 10,
      theta,
      f.tier >= 4 && i % 4 === 1 ? "#ff86b1" : i % 2 ? c : "#fff3c4",
      Math.min(1, a * 2),
    );
  }
}
// Backlit flame plumes and rising sparks stay close to the player.
function shrineAura(g, step) {
  const t = g.t,
    x = g.x,
    y = g.y,
    power = g.inShrine ? 1 : Math.sqrt(Math.max(0, g.bonus / 2)),
    surge = Math.max(0, 1 - (t - g.shrineEntry) / 0.45);
  const glow = 140 + 12 * sin(t * 7) + 50 * surge;
  draw("glow", x, y - 19, glow, glow, 0, "#ff9229", 0.9 * power);
  draw("ring", x, y + 12, 92, 32, 0, "#ffe47a", power);
  for (let j = -3; j <= 3; j++) {
    const side = j / 3,
      wave = sin(t * 10 + j * 4);
    const height =
      (107 - 28 * Math.abs(side) + wave * 14 + surge * 34) *
      (0.55 + 0.45 * power);
    draw(
      "goldFlame",
      x + side * 32,
      y + 15 - height * 0.5,
      31 + 4 * wave,
      height,
      side * 0.25 + 0.07 * wave,
      "#ffffff",
      power * 0.94,
    );
  }
  for (let j = 0; j < 16; j++) {
    const f = (j * 0.618 + t * (0.83 + 0.08 * (j % 5))) % 1,
      a = t * 2 + j * 2.4;
    const px = x + cos(a) * (38 + 18 * f),
      py = y + 14 - 103 * f + sin(a) * 9;
    draw(
      j % 3 ? "disc" : "star",
      px,
      py,
      j % 3 ? 3 : 11,
      j % 3 ? 11 : 16,
      0.15 * sin(a),
      j % 2 ? "#fffac4" : "#ffbf32",
      power * sin(f * Math.PI),
    );
  }
  draw(
    "rim" + g.hero,
    x,
    y - 14 - Math.abs(step) * 5,
    72 * g.facing,
    72 + step * 2,
    0.08 * step,
    "#ffffff",
    power,
  );
}
function scene(g, ending = null) {
  camX = g.x + rand(g.shake) - g.shake / 2;
  camY = g.y + rand(g.shake) - g.shake / 2;
  if (gl) gl.viewport(0, 0, world.width, world.height);
  else flat.setTransform(world.width / W, 0, 0, world.height / H, 0, 0);
  let t = g.t;
  street(g);
  if (ending === null || ending < 0.56) {
    for (let p of g.drops) {
      let w = p.value >= 3 ? 17 : g.level < 4 ? 15 + sin(t * 6 + p.x) : 12;
      draw("glow", p.x, p.y, w * 2, w * 2, 0, "#38d9ff", 0.48);
      draw("gem", p.x, p.y, w, w + 2);
    }
    for (let p of g.sites)
      if (!(p.cool > t)) {
        let r = p.id === 6 ? shrineRadius : 48,
          s = [89, 48, 57, 41, 47, 44, 92, 74][p.id];
        if (p.id === 6) {
          const color = g.inShrine ? "#58ffe2" : "#53cbff";
          draw(
            "disc",
            p.x,
            p.y,
            r * 2,
            r * 2,
            0,
            color,
            g.inShrine ? 0.23 : 0.14,
          );
          draw("ring", p.x, p.y, r * 2.08, r * 2.08, 0, color, 0.95);
          for (let j = 0; j < 12; j++) {
            let q = at(p, r, t * 0.55 + (j * tau) / 12);
            draw(
              "star",
              q.x,
              q.y,
              13,
              16,
              t,
              g.inShrine ? "#ffec87" : "#c3ffff",
            );
          }
        } else draw("ring", p.x, p.y, r * 2, r * 2, 0, "#ffd575", 0.75);
        draw("glow", p.x, p.y, s * 2, s * 2, 0, "#ffac30", 0.7);
        draw(
          [16, "招", 14, "吉", "賽", "筒", 19, 15][p.id],
          p.x,
          p.y - 10 + sin(t * 4) * 4,
          s,
          s,
        );
      }
    for (let i = 0; i < g.trail.length; i++) {
      let p = g.trail[i],
        q = g.trail[i + 1] || g;
      line(p, q, 6, "#681e16");
      line(p, q, 2, "#ffb136");
      draw("star", p.x, p.y, 10, 10, t, "#ffea8d");
      if (!i) draw("glow", p.x, p.y, 58, 58, 0, "#ff6329");
    }
  }
  for (let e of g.en) {
    let w = [42, 48, 58, 61, 103, 105, 119, 134][e.i],
      f = sin(t * 6 + e.phase),
      s = e.hit > 0 ? 1.14 : 1;
    if (ending !== null && scattering(e, w, ending)) continue;
    draw("disc", e.x, e.y + e.r * 0.9, w * 0.74, w * 0.26, 0, "#08051a", 0.51);
    draw(
      4 + e.i,
      e.x,
      e.y + f * 3 - w * 0.15,
      ((e.x < g.x ? 1 : -1) * w) / s,
      (w + f * 2) * s,
      f * 0.08,
      e.ice > t ? "#59eaff" : e.hit > 0 ? "#ff9589" : "#ffffff",
    );
    if (e.ice > t) draw("ring", e.x, e.y, w, w, 0, "#9dffff");
    if (e.mark > t) draw("札", e.x, e.y - 20, 15, 19, 0.3);
  }
  if (ending === null || ending < 0.56) {
    for (let p of g.danger) {
      let a = limit(1 - (p.end - t) / 1.5, 0, 1);
      if (p.a !== undefined) {
        let q = at(p, p.r, p.a);
        line(p, q, 52, "#ff264a", 0.4);
        line(p, q, 3, "#ffded4");
      } else {
        draw("disc", p.x, p.y, p.r * 2, p.r * 2, 0, "#fa1e40", 0.32);
        draw("disc", p.x, p.y, p.r * a * 2, p.r * a * 2, 0, "#ff4352", 0.6);
        draw("ring", p.x, p.y, p.r * 2, p.r * 2, 0, "#ffd5bc");
      }
    }
    for (let f of g.fx) fireworks(f);
    // Drifting embers rise more quickly as the festival reaches its climax.
    for (let j = 0; j < (g.fever > 0 ? 68 : 24); j++) {
      let X = (j * 191 + sin(t + j) * 24) % W,
        Y = (j * 58 + t * (g.fever > 0 ? 100 : 26)) % H;
      draw(
        "star",
        camX + X - W / 2,
        camY + H / 2 - Y,
        4,
        7,
        j,
        "#ffc562",
        0.55 + 0.35 * sin(t * 3 + j),
      );
    }
    for (let s of g.shots) {
      let id = [
          0,
          "札",
          0,
          "pinwheel",
          0,
          g.w[5] === 6 ? 13 : 12,
          0,
          3,
          0,
          "star",
        ][s.i],
        w = [0, 17 + g.w[1] * 2, 0, 39, 0, id === 13 ? 129 : 53, 0, 52, 0, 18][
          s.i
        ];
      if (s.i === 3 && g.w[2]) draw("glow", s.x, s.y, 109, 109, 0, "#ff6e2e");
      draw(
        id,
        s.x,
        s.y,
        (s.i === 7 || s.i === 5) && cos(s.a) < 0 ? -w : w,
        w,
        s.i === 3 ? t * 14 : s.i === 1 ? s.a + 1.57 : 0,
      );
    }
    if (g.w[2])
      for (let p of orbs(g)) {
        const size = 32 + g.w[2] * 5;
        draw("glow", p.x, p.y, size, size, 0, "#b449ff");
        draw(
          "flame",
          p.x,
          p.y,
          g.w[2] === 6 ? 56 : 29 + 2 * g.w[2],
          g.w[2] === 6 ? 61 : 33 + 2 * g.w[2],
          sin(t * 8) * 0.28,
        );
      }
  }
  draw("disc", g.x, g.y + 15, 49, 17, 0, "#09081c", 0.7);
  let f = sin(g.step);
  if (g.bonus > 0) shrineAura(g, f);
  else {
    draw("ring", g.x, g.y + 9, 56, 29, 0, g.fever > 0 ? "#ffe047" : "#68fff3");
    draw(
      "glow",
      g.x,
      g.y,
      99,
      99,
      0,
      g.fever > 0 ? "#ffd039" : "#59fff0",
      0.54,
    );
  }
  draw(
    g.hero,
    g.x,
    g.y - 14 - Math.abs(f) * 5,
    64 * g.facing,
    64 + f * 2,
    0.08 * f,
    skin ? "#98dfff" : "#ffffff",
    g.hurt > 0 && sin(t * 35) > 0 ? 0.47 : 1,
  );
  if (t >= 180 && t < 240)
    for (let j = 0; j < 85; j++)
      draw(
        "box",
        g.x + ((j * 199) % W) - W / 2,
        g.y + ((j * 327 + t * 535) % H) - H / 2,
        1,
        25,
        0.24,
        "#a5deff",
        0.32,
      );
  flush();
}
