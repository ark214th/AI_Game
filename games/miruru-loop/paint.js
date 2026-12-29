import { clamp, dist, inside, area } from './arena.mjs'
const TAU = Math.PI * 2,
  { sin, cos, abs } = Math
let c
const ink = '#342061',
  ivory = '#fffcf0',
  gold = '#ffda4c'
const jellyColors = [
  ['#45a1ff', '#73f8ff', '#3570da'],
  ['#ff77ae', '#ffc7de', '#df477d'],
  ['#fa923c', '#ffe26a', '#e85e43'],
  ['#7b67ee', '#e2acff', '#744bcd'],
  ['#0cb5ab', '#8fffd9', '#088c93'],
  ['#fd7465', '#ffc997', '#de4053'],
]
export const ribbonColors = ['#ff6599', '#ffb342', '#fff57d', '#53f3dc', '#65b8ff', '#b18fff']
function fill(f, s, l = 1) {
  if (f) {
    c.fillStyle = f
    c.fill()
  }
  if (s) {
    c.lineWidth = l
    c.strokeStyle = s
    c.stroke()
  }
}
function oval(x, y, w, h, f, s, l, a = 0) {
  c.beginPath()
  c.ellipse(x, y, w, h, a, 0, TAU)
  fill(f, s, l)
}
function path(d, f, s, l) {
  const p = new Path2D(d)
  if (f) {
    c.fillStyle = f
    c.fill(p)
  }
  if (s) {
    c.strokeStyle = s
    c.lineWidth = l
    c.stroke(p)
  }
}
function grad(y, h, ...stops) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  stops.forEach((z, i) => g.addColorStop(i / (stops.length - 1), z))
  return g
}
function glow(x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function save(x, y, a = 0, s = 1, v = s) {
  c.save()
  c.translate(x, y)
  if (a) c.rotate(a)
  c.scale(s, v)
}
function done() {
  c.restore()
}
function txt(t, x, y, size, f = ivory, s = ink, l = 4) {
  c.font =
    '1000 ' +
    size +
    'px ui-rounded,"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans CJK JP",sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (s) {
    c.lineWidth = l
    c.strokeStyle = s
    c.strokeText(t, x, y)
  }
  c.fillStyle = f
  c.fillText(t, x, y)
}
function star(x, y, r, f = gold, s, l = 2, rot = 0, n = 5) {
  c.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n,
      b = i % 2 ? r * (n === 4 ? 0.31 : 0.57) : r
    c.lineTo(x + sin(a) * b, y - cos(a) * b)
  }
  c.closePath()
  fill(f, s, l)
}
function bubble(x, y, w, h, f, s, l) {
  c.beginPath()
  c.roundRect(x - w / 2, y - h / 2, w, h, h * 0.45)
  fill(f, s, l)
}
function planet(x, y, r, a) {
  save(x, y, a, r / 40)
  oval(0, 0, 66, 13, null, '#eacbff', 5)
  oval(0, 0, 39, 39, grad(-36, 74, '#ffdf9e', '#f29ee4', '#a572ff'))
  oval(-12, -20, 12, 6, '#fff9ec88', null, 0, -0.24)
  c.beginPath()
  c.ellipse(0, 0, 66, 13, 0, 0, Math.PI)
  fill(null, '#fff0ca', 6)
  done()
}
function sky(w) {
  let seed = 132
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  c.fillStyle = grad(0, 600, '#261757', '#483099', '#4070c9', '#ac8ce5')
  c.fillRect(-w, 0, w * 3, 600)
  glow(w * 0.51, 330, 490, '#3a97ee6b')
  glow(w * 0.02, 400, 335, '#da6eff44')
  glow(w * 0.98, 250, 350, '#fa7dcc36')
  for (let i = 0; i < 140; i++) {
    const x = rnd() * w,
      y = rnd() * 600,
      r = rnd() * 1.6 + 0.45
    oval(x, y, r, r, '#defcff' + pickHex(rnd()))
  }
  // A field of tiny stitched crosses recedes behind the action.
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < w / 59; i++) {
      const x = i * 59 + (j % 2) * 29,
        y = 94 + j * 51
      star(x, y, 3.8, '#acf0ff25', null, 0, 0.78, 4)
    }
  for (let s of [-1, 1]) {
    save(s < 0 ? 0 : w, 0, 0, -s, 1)
    planet(0, 185, 41, -0.4)
    for (let k = 0; k < 4; k++) {
      const x = 15 + 52 * k,
        y = 493 + 40 * k
      star(x, y, 18, '#ffefb54d', null, 0, 0.4)
    }
    done()
  }
  for (let j = 0; j < 3; j++) {
    const colors = [
      ['#9772dc', '#7963cf'],
      ['#ecb2f6', '#a484e6'],
      ['#f8d9fa', '#cabefa'],
    ][j]
    for (let i = -3; i <= w / 48 + 3; i++) {
      const x = i * 48 + j * 18,
        y = 589 + 32 * j + Math.sin(i * 0.7) * 13 - 124 * Math.pow(Math.min(1, abs(x / w - 0.5) * 2), 7)
      const r = 45 + rnd() * 24
      oval(x, y, r, r, grad(y - r, r * 1.3, ...colors))
    }
  }
  for (let i = 0; i < 20; i++) {
    let x = rnd() * w,
      y = 579 + 32 * rnd() - 88 * Math.pow(abs(x / w - 0.5) * 2, 8)
    star(x, y, 6 + 8 * rnd(), '#fff2c6aa', null, 0, rnd())
  }
  c.setLineDash([1, 12])
  c.beginPath()
  c.roundRect(29, 90, w - 58, 467, 63)
  fill(null, '#d8fcff45', 2)
  c.setLineDash([])
}
function pickHex(t) {
  return Math.floor(40 + t * 137).toString(16)
}
function eyes(x, y, t, closed = false) {
  for (const s of [-1, 1]) {
    if (closed || sin(t * 2.52) > 0.995) {
      c.beginPath()
      c.arc(x * s, y + 1, 3.3, Math.PI, TAU)
      fill(null, ink, 2.2)
    } else {
      oval(x * s, y, 3.15, 4.5, ink)
      oval(x * s - 0.9, y - 1.8, 1.2, 1.6, '#fff')
    }
  }
}
function jelly(j, t, active, help) {
  const { x, y, v, hue, phase } = j,
    [dark, light, border] = jellyColors[hue]
  let bob = sin(t * 3.6 + phase),
    b = (j.bounce || 0) * 2
  if (active || help) {
    glow(x, y, 65, active ? '#fff46399' : '#75fffe68')
    oval(x, y, 39 + bob * 3, 39 + bob * 3, null, active ? '#fffa91' : '#b9fffc', 3)
  }
  oval(x, y + 25, 26, 8, '#27125c55')
  save(x + b * sin(36 * t) * 7, y + bob * 2, 0, 1 + bob * 0.023 + b * 0.13, 1 - bob * 0.04 - b * 0.12)
  // Soft mochi body and little feet
  for (const s of [-1, 1]) oval(16 * s, 20, 10, 7, border, '#fff', 3)
  const body = 'M-30 6C-31 -10 -21 -29 0 -29 C21 -29 31 -10 30 6 Q29 25 0 24 Q-29 25 -30 6Z'
  path(body, grad(-28, 51, light, dark, border), ivory, 3.6)
  save(0, -27, bob * 0.18)
  oval(-5, -4, 8, 4, '#7cf3a5', '#267675', 1.6, 0.56)
  oval(6, -6, 9, 5, '#b3fa72', '#267675', 1.6, -0.64)
  done()
  oval(-17, -17, 6, 3.5, '#ffffffc9', null, 0, -0.55)
  oval(-24, -9, 1.8, 2, '#ffffffaf')
  oval(-19, 12, 4.5, 2.6, '#ffb9bf')
  oval(19, 12, 4.5, 2.6, '#ffb9bf')
  eyes(13, 9, t + phase, b > 0)
  path('M-4 13Q0 18 4 13', null, ink, 2)
  txt(v, 0, -8.2, 28, ink, ivory, 4)
  done()
}
function bat(f, t, scared) {
  const { x, y, phase } = f,
    beat = sin(phase + t * (scared ? 26 : 16)),
    flash = f.wind > 0
  if (flash) {
    save(x, y, f.angle)
    bubble(109, 0, 226, 22, '#ff456c40', '#ff8c99a6', 1)
    c.setLineDash([8, 10])
    path('M22 0H220', null, '#ffd7bf', 2)
    c.setLineDash([])
    path('M199 -8L214 0L199 8', null, '#ffe2bb', 4)
    done()
  }
  if (f.dash > 0)
    for (let i = 1; i < 5; i++)
      oval(x - f.vx * i * 0.023, y - f.vy * i * 0.023, 22 - i * 3, 22 - i * 3, '#ff78709a')
  const edge = scared ? '#b1fcff' : flash ? '#ffef72' : '#ff98ba'
  oval(x, y + 24, 20, 6, '#21135c50')
  save(x, y + sin(t * 5 + phase) * 3, clamp(f.vx / 800, -0.35, 0.35), flash ? 1.12 : 1)
  for (const s of [-1, 1]) {
    save(15 * s, 0, 0, s, 1)
    c.rotate(beat * 0.53)
    path(
      'M-1 -4Q11 -18 23 -13 Q16 -6 23 4Q13 -2 12 9Q7 4 -2 9Z',
      scared ? '#56a2ed' : '#713688',
      edge,
      1.8,
    )
    done()
    save(0, 0, 0, s, 1)
    path('M8 -14Q18 -19 17 -27Q27 -14 17 -6Z', scared ? '#c9fff9' : '#ff996d', edge, 2)
    done()
  }
  oval(
    0,
    0,
    22,
    20,
    scared ? grad(-20, 42, '#649bff', '#34479d') : grad(-20, 42, '#643698', '#261342', '#180f3d'),
    edge,
    2.6,
  )
  if (f.snag && !scared) {
    oval(0, 2, 26, 21, null, '#ffe86b', 3.3)
    for (let i = 0; i < 3; i++)
      star(24 * sin(t * 7 + i * 2.1), 19 * cos(t * 7 + i * 2.1), 7, gold, ivory, 1)
    for (const s of [-1, 1]) txt('×', s * 8, -3, 15, ivory, null)
    oval(0, 8, 4, 4, ivory)
  } else if (scared) {
    for (const s of [-1, 1]) {
      oval(s * 9, -3, 4, 5, 'white')
      oval(s * 8, -2, 2, 3, ink)
    }
    oval(0, 8, 4, 5, '#271655', '#ffa3cd', 1)
    path('M18 -16Q29 -6 20 -6Q14 -6 18 -16', '#84fff6')
  } else {
    for (const s of [-1, 1]) {
      oval(s * 9, -3, 6, 4, '#ffdf8d', null, 0, -s * 0.58)
      oval(s * 7, -2, 1.3, 2.7, ink)
    }
    path('M-7 6Q0 10 7 6L4 12L1 8L-3 12Z', ivory)
  }
  if (flash) txt('!', 0, -38, 26, gold, ink, 5)
  done()
}
export function bunny(x, y, size, t, vx, vy, power, guard = 0) {
  const speed = clamp(Math.hypot(vx, vy) / 400, 0, 1),
    kick = sin(t * 23),
    bounce = abs(kick) * speed * 4 + sin(t * 4) * 1.4
  if (power) {
    glow(x, y, 76 * size, '#ffd45ae6')
    star(x, y, 56 * size, '#ffda37', '#fffbd3', 4, sin(t * 5) * 0.18)
    for (let i = 0; i < 4; i++)
      star(
        x + cos(t * 6 + i * 1.57) * 54 * size,
        y + sin(t * 6 + i * 1.57) * 54 * size,
        7 * size,
        ivory,
        null,
        0,
        t,
        4,
      )
  }
  if (guard > 0.05) oval(x, y, 41, 41, '#ffffff18', '#e6ffffbb', 2)
  save(x, y, 0, size)
  oval(0, 23, 23 - bounce * 0.45, 6, '#21135754')
  c.translate(0, -bounce + 1)
  const tilt = clamp(vx / 2300, -0.23, 0.23)
  c.rotate(tilt)
  // Long ears lag behind the body's turn.
  for (const s of [-1, 1]) {
    save(
      s * 10,
      -20,
      s * 0.24 - tilt * 1.62 + s * 0.08 * sin(t * 6 + 1),
      1,
      1 - clamp(-vy / 2100, -0.09, 0.24),
    )
    oval(0, -13, 7.8, 19, ivory, ink, 2.3)
    oval(0, -15, 4.1, 13, '#ff9eb8')
    done()
    oval(s * 10, 18 + kick * s * speed * 5, 7, 6, ivory, ink, 2)
    oval(s * 15, 10 - kick * s * speed * 6, 5.5, 7, ivory, ink, 2, -s * 0.7)
  }
  oval(0, 10, 14, 12, power ? gold : '#ff5794', ink, 2.2)
  star(0, 15, 5, gold, ink, 1)
  oval(0, -7, 23, 20, grad(-25, 42, '#ffffff', '#fffdf1', '#ffdecc'), ink, 2.5)
  save(tilt * 13, clamp(vy / 155, -3, 3))
  for (const s of [-1, 1]) oval(s * 15, -2, 4.6, 2.5, '#ffadbd')
  eyes(9, -7, t, power && sin(t * 6) > 0.55)
  path('M-3.5 -2Q0 1 3.5 -2Q3 6 0 5Q-3 5 -3.5 -2', '#ff7894', ink, 1.7)
  done()
  save(12, -25, 0.24)
  for (const s of [-1, 1]) oval(s * 6, 0, 6, 7, '#ff5483', ink, 1.6, s * 0.32)
  star(0, 0, 6, '#ffe76d', ink, 1.4, 0.22)
  done()
  done()
}
function line(points) {
  c.beginPath()
  for (const a of points) c.lineTo(a.x, a.y)
}
export function ribbon(points, width = 16) {
  if (points.length < 2) return
  line(points)
  fill(null, '#31165492', width + 7)
  fill(null, '#fffbe9', width + 4)
  // Parallel bands follow the local normal of each sampled stroke.
  for (let k = 0; k < 5; k++) {
    const d = ((k - 2) * width) / 5
    c.beginPath()
    for (let i = 0; i < points.length; i++) {
      const a = points[Math.max(i - 1, 0)],
        b = points[Math.min(i + 1, points.length - 1)]
      const dx = b.x - a.x,
        dy = b.y - a.y,
        r = d / (Math.hypot(dx, dy) || 1)
      c.lineTo(points[i].x + dy * r, points[i].y - dx * r)
    }
    fill(null, ribbonColors[k], width / 5 + 0.8)
  }
}
function trace(g, t) {
  let path = g.trail
  if (path.length < 3) return
  const a = path[0],
    b = path.at(-1)
  if (g.ink > 120 && area(path) > 1230) {
    const sum = g.jellies.filter((j) => inside(j, path)).reduce((acc, j) => acc + j.v, 0)
    const hit = sum === g.goal
    line(path)
    c.closePath()
    fill(hit ? '#fff38347' : '#affaff1d')
    c.setLineDash([5, 9])
    pathLine(b, a, hit ? '#fff982' : '#c6eeff91', 3)
    c.setLineDash([])
    if (sum > 0) {
      const X = clamp(b.x + (b.x > g.w - 108 ? -65 : 65), 31, g.w - 31),
        Y = clamp(b.y - 66, 105, 526)
      bubble(X, Y, 53, 35, hit ? '#fff16a' : ivory, ink, 2.8)
      txt(sum, X, Y - 1, 23, ink, null)
    }
  }
  ribbon(path)
  if (g.ink > g.maxInk * 0.86) {
    for (let i = 0; i < 3; i++)
      star(a.x + cos(t * 10 + i * 2) * 13, a.y + sin(t * 10 + i * 2) * 14, 4, ivory)
  }
  oval(a.x, a.y, 12 + sin(t * 7) * 1.5, 12 + sin(t * 7) * 1.5, ink, ivory, 2.6)
  star(a.x, a.y, 9, gold)
}
function pathLine(a, b, color, w) {
  c.beginPath()
  c.moveTo(a.x, a.y)
  c.lineTo(b.x, b.y)
  fill(null, color, w)
}
function hint(g, t) {
  const first = g.jellies[0],
    second = g.jellies[1]
  if (!first || !second || g.touch) return
  const u = (first.x + second.x) / 2,
    v = (first.y + second.y) / 2,
    q = (t * 0.49) % 1,
    p = Math.min(1, q * 1.3)
  const nodes = []
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU + 1.57
    const theta = Math.atan2(second.y - first.y, second.x - first.x)
    const dx = (dist(first, second) / 2 + 49) * cos(a),
      dy = 76 * sin(a)
    nodes.push({ x: u + dx * cos(theta) - dy * sin(theta), y: v + dy * cos(theta) + dx * sin(theta) })
  }
  c.setLineDash([6, 10])
  line(nodes)
  fill(null, '#fffbe0', 3)
  c.setLineDash([])
  const trail = nodes.slice(0, 1 + Math.floor(p * 64))
  ribbon(trail, 10)
  const end = trail.at(-1)
  oval(end.x, end.y, 16, 16, '#ffffff66', ivory, 2)
  oval(end.x, end.y, 8, 8, ivory)
}
export function titleArt(w, t) {
  const path = []
  const m = w / 2,
    y = 321,
    rad = Math.min(w * 0.324, 308)
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * TAU
    path.push({ x: m + rad * cos(a), y: y + 81 * sin(2 * a + 0.08) })
  }
  ribbon(path, 22)
  for (let i = 0; i < 15; i++) {
    const p = path[(i * 11 + Math.floor(t * 19)) % 160]
    star(p.x, p.y, 6 + sin(t * 4 + i) * 3, ivory, null, 0, t, 4)
  }
  bat({ x: m + rad * 0.72, y: y - 6, phase: 3, vx: -64 }, t, true)
  jelly({ x: m - rad * 0.69, y: y - 4, phase: 4, v: 2, hue: 0 }, t)
  jelly({ x: m - rad * 0.39, y: y + 14, phase: 2, v: 3, hue: 1 }, t)
  bunny(m + sin(t * 1.95) * 21, y + 23 + 9 * cos(t * 3.9), 2.05, t, 140 * cos(t * 1.95), 60, false)
  for (const s of [-1, 1]) {
    star(m + s * rad * 1.07, y - 48 + 8 * sin(t * 3 + s), 23, gold, ivory, 3, s * 0.26)
    star(m + s * rad * 0.96, y + 75, 13, ivory, null, 0, t * 0.5, 4)
  }
}
export class Painter {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.bg = document.createElement('canvas')
  }
  resize(w, ratio) {
    this.w = w
    this.r = Math.min(ratio, 1920 / w)
    for (const b of [this.canvas, this.bg]) {
      b.width = Math.round(w * this.r)
      b.height = Math.round(600 * this.r)
    }
    c = this.bg.getContext('2d')
    c.setTransform(this.r, 0, 0, this.r, 0, 0)
    c.lineCap = c.lineJoin = 'round'
    sky(w)
  }
  render(g, t, title, shake) {
    c = this.ctx
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(this.bg, 0, 0)
    const w = this.w,
      r = this.r
    c.setTransform(r, 0, 0, r, 0, 0)
    c.lineCap = c.lineJoin = 'round'
    for (let i = 0; i < 23; i++) {
      const x = (((i * 337 + 23) % 997) * w) / 997,
        y = ((((i * 89 + 573 - t * (2 + (i % 4))) % 540) + 540) % 540) + 21
      star(x, y, 4 + sin(i + t * 3) * 3.2, i % 3 ? '#fff6dba8' : '#c2feffb8', null, 0, 0.2, 4)
    }
    if (title) {
      titleArt(w, t)
      return
    }
    if (g.fever) {
      const g1 = c.createRadialGradient(w / 2, 300, 200, w / 2, 300, w * 0.58)
      g1.addColorStop(0, '#fd419915')
      g1.addColorStop(1, '#ff689b85')
      c.fillStyle = g1
      c.fillRect(0, 0, w, 600)
      for (let i = 0; i < 30; i++) {
        const a = (TAU * i) / 30,
          d = (t * 2 + i * 0.379) % 1
        pathLine(
          { x: w * 0.5 + cos(a) * w * (0.25 + 0.35 * d), y: 300 + sin(a) * (149 + 187 * d) },
          { x: w * 0.5 + cos(a) * w * (0.3 + 0.4 * d), y: 300 + sin(a) * (188 + 213 * d) },
          '#ffefce42',
          3,
        )
      }
    }
    if (shake) c.translate(cos(t * 141) * shake, sin(t * 167) * shake)
    const h = g.hero
    if (g.drawing) trace(g, t)
    if (g.queue.length && g.drawing) {
      c.setLineDash([4, 7])
      line([h, ...g.queue])
      fill(null, '#fffbd9cf', 3)
      c.setLineDash([])
    }
    if (g.echo.length > 1 && (g.fever || g.touch || !g.trail.length)) ribbon(g.echo, g.fever ? 29 : 10)
    for (const f of g.foes) if (!f.snag) bat(f, t, g.fever)
    for (const j of g.jellies)
      jelly(
        j,
        t,
        g.trail.length > 4 && inside(j, g.trail),
        g.touch && (g.errors > 1 || g.age > 8) && j.v === g.goal,
      )
    for (const f of g.foes) if (f.snag) bat(f, t, g.fever)
    if (!g.active || (!g.held && !g.queue.length && (g.errors >= 2 || g.age > 8))) hint(g, t)
    bunny(h.x, h.y, g.fever ? 1.18 : 1, t, h.dx, h.dy, g.fever, g.guard > 0 && g.hits ? g.guard : 0)
    if (g.fever) {
      c.beginPath()
      c.arc(h.x, h.y, 46, -Math.PI / 2, (TAU * g.power) / g.maxPower - Math.PI / 2)
      fill(null, '#fffacd', 4)
    }
  }
  fx(list, w) {
    c = this.ctx
    for (const p of list) {
      const k = p.age / p.life,
        v = 1 - k
      c.globalAlpha = Math.min(1, v * 3.4)
      if (p.kind === 'star')
        star(p.x, p.y, p.size * (0.3 + 0.7 * v), p.color, ivory, 1.2, p.rot + k * 4, p.sides)
      if (p.kind === 'dust') oval(p.x, p.y, p.size * v, p.size * v, p.color)
      if (p.kind === 'wave') oval(p.x, p.y, 8 + p.size * k, 8 + p.size * k, null, p.color, 8 * v + 0.5)
      if (p.kind === 'loop') {
        save(p.x, p.y, k * 0.24, 1 - k * k)
        c.translate(-p.x, -p.y)
        line(p.loop)
        c.closePath()
        fill(p.color, p.edge, 7 * v)
        done()
      }
      if (p.kind === 'ghost') {
        save(p.x, p.y, k * 4, 1 - k * k)
        if (p.jelly) jelly({ ...p.jelly, x: 0, y: 0 }, k)
        else bat({ x: 0, y: 0, phase: 0, vx: 0 }, k, true)
        done()
      }
    }
    for (const p of list)
      if (p.kind === 'text') {
        const k = p.age / p.life
        c.globalAlpha = Math.min(1, (1 - k) * 4)
        const lim = Math.min(p.size * p.text.length * 0.54, w * 0.49)
        save(
          clamp(p.x, lim, w - lim),
          clamp(p.y, 107, 553),
          -0.055,
          1 + 0.27 * sin(9 * k) * Math.exp(-4 * k),
        )
        txt(p.text, 0, 0, p.size, p.color, ink, 6)
        done()
      }
    c.globalAlpha = 1
  }
}
