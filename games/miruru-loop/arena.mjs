// World coordinates are independent of canvas resolution. One screen is 600 units tall.
export const H = 600,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const pt = (x, y) => ({ x, y }),
  copy = (a) => pt(a.x, a.y)
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (a) => a[Math.floor(Math.random() * a.length)]
function mix(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function inside(p, line) {
  let hit = false
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const a = line[i],
      b = line[j]
    if (a.y > p.y != b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}
// Detect contact with the ribbon itself. Ignore the leading edge next to the rabbit.
function onThread(f, line, skip = 0) {
  for (let i = line.length - 1 - skip; i >= 0; i--) {
    const dx = line[i].x - f.x,
      dy = line[i].y - f.y
    if (dx * dx + dy * dy <= 21 * 21) return true
  }
  return false
}
export function area(line) {
  let a = 0
  for (let i = 0, j = line.length - 1; i < line.length; j = i++)
    a += line[i].x * line[j].y - line[i].y * line[j].x
  return Math.abs(a) * 0.5
}
export function closure(line, release = false) {
  // Accept an intersection anywhere along the tail, not just at the first point.
  // On release bridge a small gap, but don't turn a straight flick into a loop.
  const p = line.at(-1)
  let d = 0,
    best = -1,
    nearest = release ? 92 : 23
  for (let i = line.length - 2; i >= 0; i--) {
    d += dist(line[i], line[i + 1])
    if (d < 141) continue
    const r = dist(p, line[i])
    if (r < nearest && r < d * 0.26) {
      nearest = r
      best = i
    }
  }
  if (best < 0) return null
  const loop = line.slice(best)
  return area(loop) > 1190 ? loop : null
}
export class Arena {
  constructor(w, mode, emit = () => {}) {
    this.w = w
    this.mode = mode
    this.emit = emit
    this.hero = { x: w * 0.5, y: 479, dx: 0, dy: 0 }
    this.trail = []
    this.queue = []
    this.echo = []
    this.foes = []
    this.jellies = []
    this.clock = 0
    this.time = 60
    this.played = 0
    this.score = 0
    this.round = 0
    this.streak = 0
    this.swept = 0
    this.caught = 0
    this.hits = 0
    this.errors = 0
    this.power = 0
    this.lock = 0
    this.guard = 0
    this.freeze = 0
    this.clear = 0
    this.held = false
    this.active = false
    this.ended = false
    this.ink = 0
    this.wave()
  }
  get touch() {
    return this.mode === 'tag'
  }
  get solo() {
    return this.mode === 'practice'
  }
  get fever() {
    return this.power > 0
  }
  get last() {
    return !this.solo && this.time <= 15
  }
  get maxInk() {
    return (this.solo ? 1290 : 1110) * (1 + this.extension)
  }
  get drawing() {
    return !this.touch && !this.fever && !this.clear
  }
  wave() {
    this.echo = []
    this.queue = []
    this.running = false
    const w = this.w,
      n = this.round
    this.age = 0
    this.power = 0
    this.clear = 0
    this.chain = 0
    this.errors = 0
    this.lock = 0
    this.truncate()
    const first = n === 0
    this.goal = first ? 5 : pick(n < 3 ? [4, 5, 6] : [4, 5, 6, 7, 8, 9])
    const g = this.goal
    this.ask = g + ' を かこもう'
    // Each cluster is small enough for one comfortable stroke, even on an iPad.
    let coords, values
    if (this.touch) {
      const minus = n % 2 === 1,
        k = Math.floor(rand(1, Math.min(minus ? 11 - g : g, 5)))
      this.ask = minus ? g + k + ' − ' + k + ' = ?' : g - k + ' + ' + k + ' = ?'
      coords = [
        [0.21, 225],
        [0.5, 172],
        [0.79, 220],
        [0.33, 410],
        [0.67, 426],
      ]
      values = mix([g, g - 1, g + 1, g - 2, g + 2])
    } else {
      const a = first ? 2 : Math.floor(rand(1, g)),
        b = first ? 1 : Math.floor(rand(1, g))
      const L = w * 0.29,
        R = w * 0.71
      values = [a, g - a, b, g - b, g]
      let cs
      if (n < 2) {
        cs = [
          [L - 74, 294],
          [L + 74, 309],
          [R - 69, 384],
          [R + 69, 351],
          [R, 175],
        ]
        if (n === 1) cs = cs.map(([x, y]) => [w - x, 651 - y])
      } else {
        // Two rotating triangular groups. In later rounds a compact three-catch
        // competes with an easier pair. Never require any particular route.
        const mirror = Math.random() < 0.5
        const centers = [L, R]
        if (mirror) centers.reverse()
        const group = (i) => {
          const angle = (pick([0, 1, 2, 3, 4, 5]) * Math.PI) / 3 + rand(-0.2, 0.2)
          const x = centers[i] + rand(-0.034, 0.034) * w
          const y = 321 + rand(-38, 38)
          return Array.from({ length: 3 }, (_, k) => {
            const t = angle + (k * 2 * Math.PI) / 3
            return [x + 105 * Math.cos(t), y + 105 * Math.sin(t)]
          })
        }
        const u = group(0),
          v = group(1)
        cs = [u[0], u[1], v[0], v[1], v[2], u[2]]
        values[5] = this.solo || n % 3 === 0 ? g : pick([1, 2, g - 1])
        if (n % 2 === 0) {
          const small = Math.floor(rand(1, g - 1))
          const other = Math.floor(rand(1, g - small))
          values[2] = small
          values[3] = other
          values[4] = g - small - other
        } else values[4] = pick([1, 2, 3])
      }
      coords = cs.map(([x, y]) => [x / w, y])
    }
    const hues = mix([0, 1, 2, 3, 4, 5])
    this.jellies = coords.map(([u, y], i) => ({
      x: u * w,
      y,
      ox: u * w,
      oy: y,
      v: values[i],
      id: i,
      hue: first ? [0, 1, 2, 3, 4][i] : hues[i],
      phase: rand(0, 6.28),
      s: rand(0.7, 1.2),
      bounce: 0,
    }))
    this.foes = []
    if (!this.solo) {
      const count = Math.min(7, 3 + Math.floor(n / 2) + (this.last ? 1 : 0))
      let spots = mix([
        [0.08, 210],
        [0.92, 477],
        [0.91, 187],
        [0.13, 482],
        [0.52, 142],
        [0.43, 533],
        [0.78, 170],
        [0.12, 350],
      ])
      if (first)
        spots = [
          [0.29, 246],
          [0.82, 479],
          [0.56, 145],
        ]
      else if (!this.touch && n > 1) {
        // A bat near the rich cluster is both bait and a moving hazard.
        const x = this.jellies.slice(2, 5).reduce((s, j) => s + j.x, 0) / 3
        const y = this.jellies.slice(2, 5).reduce((s, j) => s + j.y, 0) / 3
        spots.unshift([x / w, y])
      }
      for (const [u, y] of spots) {
        if (this.foes.length >= count) break
        if (
          dist({ x: u * w, y }, this.hero) < 143 ||
          this.foes.some((f) => dist({ x: u * w, y }, f) < 62)
        )
          continue
        if (this.jellies.some((j) => dist({ x: u * w, y }, j) < 52)) continue
        const id = this.foes.length
        this.foes.push({
          x: u * w,
          y,
          id,
          vx: 0,
          vy: 0,
          phase: rand(0, 6.28),
          speed: (rand(78, 100) + Math.min(52, n * 6)) * (1 + (w - 800) * 0.00039),
          dash: 0,
          snag: 0,
          cooldown: 0,
          wait: n >= 2 && id % 3 === 1 ? rand(0.88, 2.15) : Infinity,
          wind: 0,
          stun: 0,
        })
      }
    }
    this.guard = first ? 1.8 : 1.05
    this.emit('wave', this.hero)
  }
  resize(w) {
    const scale = w / this.w
    this.w = w
    this.cancel()
    for (const a of [this.hero, ...this.foes, ...this.jellies]) {
      a.x = clamp(a.x * scale, 33, w - 33)
      if (a.ox) a.ox = clamp(a.ox * scale, 88, w - 88)
    }
  }
  truncate() {
    this.trail = []
    this.sample = null
    this.strokeSpeed = 0
    this.extension = 0.08
    this.ink = 0
  }
  cancel() {
    this.held = false
    this.queue = []
    this.truncate()
    this.echo = []
  }
  down(x, y, stamp = this.clock * 1000) {
    if (this.ended || this.clear > 0) return
    this.active = true
    this.held = true
    this.queue = []
    this.truncate()
    this.move(x, y, stamp, true)
  }
  move(x, y, stamp = this.clock * 1000, start = false) {
    if (!this.held || this.clear > 0) return
    const p = pt(clamp(x, 33, this.w - 33), clamp(y, 120, H - 34))
    // Use pointer time, not the rabbit's catch-up speed. Keep the longest
    // allowance until the stroke ends so slowing down cannot pull the tail away.
    if (this.drawing) {
      const prev = this.sample
      if (prev && stamp > prev.stamp) {
        const dt = (stamp - prev.stamp) / 1000
        this.strokeSpeed += (dist(prev, p) / dt - this.strokeSpeed) * (1 - Math.exp(-dt / 0.18))
        const bonus = 0.2 * clamp((this.strokeSpeed - 550) / 600, 0, 1)
        this.extension = Math.max(this.extension, bonus)
      }
      if (!prev || stamp > prev.stamp) this.sample = { ...p, stamp }
    } else this.queue = []
    const last = this.queue.at(-1)
    if (last && dist(last, p) < 2) return
    // Aim forgiveness during the reversal: pursue a bat touched directly, even
    // if it dodges a little while the character crosses the arena.
    if (this.fever) p.target = this.foes.find((f) => dist(p, f) < 47)
    p.start = start
    if (start && this.drawing) p.speed = Math.max(1350, dist(p, this.hero) / 0.105)
    this.queue.push(p)
  }
  up() {
    this.held = false
    if (!this.queue.length) this.finishStroke()
  }
  finishStroke() {
    if (this.drawing && this.trail.length > 2) {
      const loop = closure(this.trail, true)
      if (loop) this.close(loop)
      else if (this.ink > 175) this.emit('open', this.hero)
    }
    this.truncate()
  }
  inkPoint(p) {
    if (!this.drawing) return
    let line = this.trail
    const last = line.at(-1)
    if (last) {
      const d = dist(last, p)
      if (d < 4) return
      this.ink += d
    }
    line.push(copy(p))
    while (this.ink > this.maxInk && line.length > 2) {
      this.ink -= dist(line[0], line[1])
      line.shift()
    }
    if (this.ink > 142) {
      const loop = closure(line)
      if (loop) {
        this.close(loop)
        this.truncate()
        if (this.drawing) this.trail.push(copy(p))
      }
    }
  }
  close(loop) {
    const caught = this.jellies.filter((j) => inside(j, loop))
    if (!caught.length) {
      this.emit('empty', this.hero, { loop })
      return
    }
    this.resolve(caught, loop)
  }
  resolve(caught, loop) {
    const sum = caught.reduce((a, b) => a + b.v, 0)
    const center = pt(
      caught.reduce((a, b) => a + b.x, 0) / caught.length,
      caught.reduce((a, b) => a + b.y, 0) / caught.length,
    )
    if (sum !== this.goal) {
      this.errors++
      for (const j of caught) j.bounce = 0.46
      this.emit('wrong', center, { sum, loop, caught })
      return
    }
    const within = (f) => loop && (inside(f, loop) || onThread(f, loop))
    const swept = this.foes.filter(within)
    this.foes = this.foes.filter((f) => !swept.includes(f))
    this.swept += swept.length
    this.round++
    this.streak++
    const net = swept.length
    const pts =
      150 +
      160 * (caught.length - 1) +
      net * 340 +
      Math.max(0, net - 1) * 570 +
      Math.min(5, this.streak - 1) * 40
    this.score += pts
    this.jellies = []
    this.freeze = 0.072
    this.power = this.solo ? 0 : 3.55 + 0.27 * (caught.length - 1)
    this.maxPower = this.power
    this.echo = []
    this.truncate()
    if (this.queue.length > 1) this.queue = [this.queue.at(-1)]
    this.emit('win', center, { loop, caught, swept, pts })
    if (this.solo) {
      this.clear = 0.61
      this.queue = []
    } else if (!this.foes.length) this.allClear()
  }
  allClear() {
    this.score += 400
    this.clear = 0.68
    this.power = 0
    this.queue = []
    this.emit('all', this.hero)
  }
  tag(b) {
    this.foes.splice(this.foes.indexOf(b), 1)
    this.caught++
    this.chain++
    const pts = 80 + this.chain * 35
    this.score += pts
    this.power = Math.min(this.power + 0.23, this.maxPower)
    this.emit('pop', b, { pts, chain: this.chain })
    if (!this.foes.length) this.allClear()
  }
  contact() {
    const h = this.hero
    if (this.clear) return
    if (this.fever) {
      for (const f of [...this.foes]) if (dist(f, h) < 56) this.tag(f)
      return
    }
    if (this.touch && this.lock <= 0 && this.running) {
      const j = this.jellies.find((j) => dist(j, h) < 41)
      if (j && j.bounce <= 0) {
        this.resolve([j], null)
        this.lock = 0.42
        if (!this.fever) {
          this.time -= 1
          this.bump(65)
          this.queue = []
        }
        return
      }
    }
    if (this.guard > 0) return
    const foe = this.foes.find((f) => !f.snag && dist(f, h) < (this.ink > 60 ? 25 : 31))
    if (foe) {
      this.hits++
      this.time -= 2
      this.guard = 2.1
      this.streak = 0
      this.bump(88)
      this.emit('hit', h)
    }
  }
  bump(amount) {
    for (const f of this.foes) {
      if (dist(f, this.hero) > 135) continue
      const a = Math.atan2(f.y - this.hero.y, f.x - this.hero.x)
      f.vx = Math.cos(a) * amount * 5
      f.vy = Math.sin(a) * amount * 5
      f.stun = 0.42
      f.wind = f.dash = 0
    }
  }
  chase(dt) {
    const h = this.hero
    let remain = dt
    const x = h.x,
      y = h.y
    // Sweep along every input segment. A quick circle must survive sparse animation frames.
    while (this.queue.length && remain > 0.000001) {
      const p = this.queue[0]
      if (p.target && this.foes.includes(p.target)) {
        p.x = p.target.x
        p.y = p.target.y
      }
      const d = dist(p, h)
      const speed = this.fever
        ? p.target
          ? 1370
          : 1070
        : this.touch
          ? 855
          : p.speed || Math.min(3100, 1400 + this.queue.length * 80)
      const s = Math.min(remain * speed, 7, d)
      if (d > 0.001) {
        h.x += ((p.x - h.x) * s) / d
        h.y += ((p.y - h.y) * s) / d
      }
      remain -= s / speed
      if (d <= s + 0.001) this.queue.shift()
      if (!p.start || d <= s + 0.001) this.inkPoint(h)
      this.running = true
      this.contact()
      if (this.clear > 0) break
    }
    if (!this.held && !this.queue.length && this.trail.length) this.finishStroke()
    this.running = Math.hypot(h.x - x, h.y - y) > 0.06
    const k = 1 - Math.exp(-dt * 18)
    h.dx += (clamp((h.x - x) / dt, -700, 700) - h.dx) * k
    h.dy += (clamp((h.y - y) / dt, -700, 700) - h.dy) * k
    if (dist(h, this.echo.at(-1) || { x: -1000, y: 0 }) > 6)
      this.echo.push({ ...copy(h), t: this.clock })
    while (this.echo.length && this.clock - this.echo[0].t > (this.fever ? 0.2 : 0.09)) this.echo.shift()
  }
  moveFoe(f, dt) {
    const h = this.hero,
      t = this.clock
    f.cooldown -= dt
    if (f.snag > 0) {
      f.snag = Math.max(0, f.snag - dt)
      if (!this.drawing || !this.trail.length) f.snag = 0
      if (f.snag) return
    }
    if (
      this.drawing &&
      f.stun <= 0 &&
      f.cooldown <= 0 &&
      this.ink > 80 &&
      dist(f, h) > 42 &&
      onThread(f, this.trail, 7)
    ) {
      f.snag = 1.15
      f.cooldown = 2.5
      f.wind = f.dash = f.vx = f.vy = 0
      this.emit('snag', f)
      return
    }
    if (f.stun > 0) {
      f.stun -= dt
      f.vx *= Math.exp(-5 * dt)
      f.vy *= Math.exp(-5 * dt)
    } else if (this.fever) {
      f.wind = f.dash = 0
      const a = Math.atan2(f.y - h.y, f.x - h.x) + Math.sin(t * 4 + f.phase) * 0.62
      let vx = Math.cos(a) * 171,
        vy = Math.sin(a) * 171
      const edgeX = f.x < 73 || f.x > this.w - 73,
        edgeY = f.y < 143 || f.y > 532
      if (edgeX) {
        vy = Math.sign(vy || 1) * 168
        vx += f.x < 73 ? 135 : -135
      }
      if (edgeY) {
        vx = Math.sign(vx || 1) * 168
        vy += f.y < 143 ? 135 : -135
      }
      f.vx += (vx - f.vx) * dt * 9
      f.vy += (vy - f.vy) * dt * 9
    } else if (f.dash > 0) f.dash -= dt
    else if (f.wind > 0) {
      f.wind -= dt
      if (f.wind <= 0) {
        f.dash = 0.48
        f.vx = Math.cos(f.angle) * 445
        f.vy = Math.sin(f.angle) * 445
        this.emit('dash', f)
      }
    } else if ((f.wait -= dt) < 0 && dist(f, h) > 120) {
      f.angle = Math.atan2(h.y - f.y, h.x - f.x)
      f.wind = 0.68
      f.wait = rand(3, 5)
      f.vx = f.vy = 0
      this.emit('warn', f)
    } else {
      const a = Math.atan2(h.y - f.y, h.x - f.x) + Math.sin(t * 2.6 + f.phase) * 0.42
      let vx = Math.cos(a) * f.speed,
        vy = Math.sin(a) * f.speed
      for (const b of this.foes)
        if (b !== f) {
          const d = dist(f, b)
          if (d < 64) {
            const k = ((64 - d) * 3) / (d || 1)
            vx += (f.x - b.x) * k
            vy += (f.y - b.y) * k
          }
        }
      for (const j of this.jellies) {
        const r = dist(f, j)
        if (r < 57) {
          const force = ((57 - r) * 4.8) / (r || 1)
          vx += (f.x - j.x) * force
          vy += (f.y - j.y) * force
        }
      }
      f.vx += (vx - f.vx) * dt * 6
      f.vy += (vy - f.vy) * dt * 6
    }
    f.x = clamp(f.x + f.vx * dt, 36, this.w - 36)
    f.y = clamp(f.y + f.vy * dt, 121, 554)
  }
  step(dt) {
    if (this.ended || !this.active) return
    if (this.freeze > 0) {
      this.freeze -= dt
      return
    }
    this.played += dt
    this.clock += dt
    this.guard -= dt
    this.lock -= dt
    this.age += dt
    if (!this.solo) this.time = Math.max(0, this.time - dt)
    if (this.time <= 0) {
      this.end()
      return
    }
    if (this.clear > 0) {
      this.clear -= dt
      if (this.clear <= 0) {
        if (this.solo && this.round >= 5) this.end()
        else this.wave()
      }
      return
    }
    if (this.fever) {
      this.power -= dt
      if (this.power <= 0) {
        this.wave()
        return
      }
    }
    this.chase(dt)
    const slow = this.drawing && this.ink > 55 && this.running ? 0.62 : 1
    for (const j of this.jellies) {
      j.bounce = Math.max(0, j.bounce - dt)
      const f = this.round === 0 ? 0.28 : 1
      j.x = j.ox + Math.sin(this.clock * j.s + j.phase) * 23 * f
      j.y = j.oy + Math.cos(this.clock * j.s + j.phase) * 22 * f
    }
    for (const f of this.foes) this.moveFoe(f, dt * slow)
    this.contact()
    if (this.time <= 0) this.end()
  }
  end() {
    this.time = 0
    this.ended = true
    this.emit('end', this.hero)
  }
}
