import * as T from './vendor/three.module.min.js'
import * as A from './art.js'
const { group, mesh, flat, bake, shadow, star, ball, ring, remove } = A
const TAU = Math.PI * 2
const canvas = document.querySelector('canvas'),
  sky = document.querySelector('#sky')
export const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-8, 8, 6, -6, 0.1, 140)
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
})
renderer.setClearColor(0, 0)
scene.add(new T.HemisphereLight(0xfff9fa, 0xffdcf9, 1.71))
const sun = new T.DirectionalLight(0xfff9ea, 2.02)
sun.position.set(-6, 10, 5)
scene.add(sun)
const rim = new T.DirectionalLight(0xfff9fe, 1.2)
rim.position.set(3, 4, -8)
scene.add(rim)
let bg,
  land,
  decor,
  cast,
  items,
  hero,
  pet,
  partner,
  sparkles = [],
  targets = [],
  drops = [],
  route,
  gate,
  home,
  fx = [],
  wings = []
const chase = new T.PerspectiveCamera(46, 1, 0.1, 90)
export let W = 16,
  H = 12,
  rx = 8,
  tilt = 0.94
const backdrop = document.createElement('canvas')
backdrop.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
canvas.before(backdrop)
let cached = '',
  width,
  height,
  world = 0,
  view = 'play',
  time = 0
const v = new T.Vector3()
export function resize() {
  width = innerWidth
  height = innerHeight
  renderer.setPixelRatio(Math.min(2, devicePixelRatio, 1680 / width))
  renderer.setSize(width, height, false)
  W = Math.max(16, (12 * width) / height)
  H = (W * height) / width
  rx = Math.min(11.3, W * 0.49)
  camera()
}
function camera() {
  tilt = view === 'play' ? 0.96 : view === 'flight' ? 0.64 : 0.4
  const y = view === 'play' ? 0 : view === 'flight' ? 1.1 : 1.65
  cam.left = -W / 2
  cam.right = W / 2
  cam.top = H / 2
  cam.bottom = -H / 2
  cam.position.set(0, y + Math.sin(tilt) * 46, Math.cos(tilt) * 46)
  cam.lookAt(0, y, 0)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}
export function screen(x, z, y = 0) {
  v.set(x, y, z).project(view === 'flight' ? chase : cam)
  return [((1 + v.x) * width) / 2, ((1 - v.y) * height) / 2]
}
export function place(el, x, z, y = 0) {
  const [a, b] = screen(x, z, y)
  el.style.left = a + 'px'
  el.style.top = b + 'px'
}
export function at(x, y) {
  return [(x / width - 0.5) * W, ((y / height - 0.5) * H) / Math.sin(tilt)]
}
export const goal = [0, -3.04],
  start = [0, 5.09]
export function build(mode, profile, index) {
  view = mode
  camera()
  const id = Math.floor(profile.n / 5) % 6
  world = id
  const theme = A.themes[id]
  sky.style.background = 'linear-gradient(' + theme[1] + ',' + theme[2] + ' 87%)'
  for (let g of [decor, cast, items, route, home]) remove(g)
  targets = []
  drops = []
  fx.forEach((f) => remove(f.g))
  fx = []
  sparkles = []
  decor = group(scene)
  cast = group(scene)
  items = group(scene)
  home = group(scene)
  const play = mode === 'play',
    fly = mode === 'flight'
  const scenery = [mode, id, width, height, canvas.width].join()
  if (cached !== scenery) {
    cached = scenery
    bg = group(scene)
    let env = group(bg)
    // Floating scenery is arranged in camera space behind the field.
    function far(x, y, d = 11) {
      return [
        x,
        cam.position.y - 46 * Math.sin(tilt) + y * Math.cos(tilt) - d * Math.sin(tilt),
        -y * Math.sin(tilt) - d * Math.cos(tilt),
      ]
    }
    for (let i = 0; i < 24; i++) {
      let g = A.cloud(
        bg,
        ...far((((i * 17) % 29) / 29 - 0.5) * (W + 10), 5.6 - ((i * 19) % 25) * 0.52, 15 + (i % 5)),
        0.77 + (i % 6) * 0.35,
      )
      bake(g)
    }
    for (let s of [-1, 1]) {
      A.isle(
        env,
        ...far(s * (play ? rx * 0.9 : W * 0.38), play ? 4.31 : 2.52),
        play ? 0.78 : 1.12,
        theme,
        s === 1,
      )
      A.isle(env, ...far(s * (play ? rx * 1.07 : W * 0.5), -3.13), 1, theme)
      A.balloon(
        bg,
        ...far(s * (play ? rx * 0.67 : W * 0.267), s < 0 ? 4.18 : 3.68, 8),
        s > 0 ? 0.65 : 0.84,
        theme[5],
      )
    }
    if (!play) A.rainbow(env, ...far(0.13 * W, 0.88, 12), 1.37)
    if (play) A.rainbow(env, ...far(1.1, 3.6, 9), 1.03).rotation.x = -0.64
    bake(env)
    if (!fly) land = A.land(scene, play ? rx : W * 0.52, play ? 6.85 : 5.4, theme, id)
    else land = null
    renderer.render(scene, cam)
    backdrop.width = canvas.width
    backdrop.height = canvas.height
    backdrop.getContext('2d').drawImage(canvas, 0, 0)
    remove(bg)
    remove(land)
  }
  for (let i = 0; i < 46; i++) {
    const g = star(
      decor,
      i % 3 ? '#fffcd9' : '#fff',
      Math.sin(i * 56) * W * 0.52,
      1 + Math.sin(i * 35),
      Math.cos(i * 35) * 8,
      0.055,
    )
    g.rotation.x = -tilt
    sparkles.push(g)
  }
  hero = A.bunny(cast, profile.hat)
  if (profile.pal >= 0) partner = A.pet(cast, profile.pal)
  else partner = null
  if (play) {
    hero.scale.setScalar(0.81)
    hero.position.set(start[0], 0.06, start[1])
    hero.rotation.x = -0.56
    shadow(cast, ...start, 0.86)
    pet = A.pet(cast, index, profile.n % 5 === 4)
    pet.position.set(0, 1, ...goal.slice(1))
    pet.rotation.x = -0.57
    pet.scale.setScalar(profile.n % 5 === 4 ? 0.86 : 0.91)
    shadow(cast, ...goal, 1.29)

    if (partner) {
      partner.scale.setScalar(0.39)
      partner.rotation.x = -0.57
    }
  } else if (!fly) {
    const x = mode === 'title' ? W * 0.209 : -W * 0.233
    hero.position.set(x, 0.13, 1.28)
    hero.rotation.set(-0.14, -0.28, 0)
    hero.scale.setScalar(2.08)
    shadow(cast, x, 1.28, 2.52)
    if (partner) remove(partner)
    partner = A.pet(cast, profile.pal < 0 ? 0 : profile.pal)
    partner.visible = mode === 'title' || profile.pal >= 0
    partner.position.set(x + 2.55, 1, 1.68)
    partner.rotation.set(-0.2, -0.35, 0)
    partner.scale.setScalar(0.98)
    if (partner.visible) shadow(cast, x + 2.55, 1.68, 0.93)
    pet = A.pet(cast, (index + 1) % 6)
    pet.visible = mode === 'title'
    pet.position.set(x - 2.4, 1, 0.86)
    pet.rotation.x = -0.22
    pet.scale.setScalar(0.83)
    if (pet.visible) shadow(cast, x - 2.4, 0.86, 0.84)
  } else {
    hero.scale.setScalar(0.91)
    hero.rotation.set(-0.56, Math.PI, 0)
    pet = null
    resizeFlight()
    wings = [-1, 1].map((s) => {
      const w = group(hero, s * 0.38, 0.84, -0.39)
      for (let j = 0; j < 3; j++)
        ball(
          w,
          j === 1 ? '#ffe393' : '#fffbf3',
          s * (0.62 - 0.15 * j),
          0.24 - j * 0.21,
          0,
          0.73 - 0.11 * j,
          0.174,
          0.104,
        ).rotation.z = s * (0.42 - 0.16 * j)
      star(w, '#ffcf34', s * 0.37, 0, -0.15, 0.214)
      return bake(w)
    })
    if (partner) {
      partner.scale.setScalar(0.47)
      partner.rotation.x = -0.3
    }
  }
}
function pad(x, z, r, c) {
  const g = group(items, x, 0, z)
  A.tube(g, '#ffbb37', 0, 0.078, 0, r, 0.14)
  A.tube(g, '#fff4ce', 0, 0.166, 0, r * 0.95, 0.06)
  A.tube(g, c, 0, 0.205, 0, r * 0.86, 0.035)
  for (let i = 0; i < 12; i++)
    ball(
      g,
      '#fffef6',
      Math.sin(i * 0.524) * r * 0.905,
      0.209,
      Math.cos(i * 0.524) * r * 0.905,
      0.071,
      0.049,
      0.071,
      7,
    )
  return bake(g)
}
export function populate(points, stars, bonus) {
  remove(items)
  items = group(scene)
  pad(...goal, 1.22, '#fc99c2')
  gate = null
  if (bonus) {
    gate = group(items, bonus[0], 0.19, bonus[1])
    gate.rotation.x = -Math.PI / 2
    ring(gate, '#ff409c', 0, 0, 0, 0.63, 0.116)
    ring(gate, '#fff', 0, 0, 0.119, 0.64, 0.04)
    for (let i = 0; i < 4; i++)
      star(gate, '#fff87d', 0.63 * Math.sin(i * 1.57), 0.63 * Math.cos(i * 1.57), 0.11, 0.17)
    bake(gate)
    gate.userData.center = ball(items, '#35e3ae', bonus[0], 0.14, bonus[1], 0.5, 0.046, 0.5)
  }
  targets = points.map(([x, z], i) => {
    const g = A.jelly(items, (i + world) % 6)
    g.position.set(x, 0.77, z)
    g.rotation.x = -0.65
    shadow(items, x, z, 0.93)
    const r = ring(items, '#fff68d', x, 0.08, z, 0.92, 0.086)
    r.rotation.x = -Math.PI / 2
    const arrow = group(items, x, 1.33, z - 1.52)
    arrow.rotation.x = -tilt
    for (let s of [-1, 1]) ball(arrow, '#ff3e7a', s * 0.14, 0.13, 0, 0.25, 0.088, 0.081).rotation.z = s * 0.68
    return { g, r, arrow: bake(arrow) }
  })
  drops = stars.map(([x, z]) => {
    const g = star(items, '#ffbf00', x, 0.43, z, 0.415)
    g.rotation.x = -tilt
    star(g, '#fff16e', 0, 0, 0.19, 0.78)
    g.userData.shadow = shadow(items, x, z, 0.333)
    g.userData.halo = ring(items, '#fffbea', x, 0.07, z, 0.58, 0.074)
    g.userData.halo.rotation.x = -Math.PI / 2
    return g
  })
}
export function take(i) {
  drops[i].visible = false
  drops[i].userData.halo.visible = false
  drops[i].userData.shadow.visible = false
}
export function path(points, sel, order, guide, crossed) {
  remove(route)
  route = group(scene)
  if (gate) gate.userData.center.visible = crossed
  targets.forEach(({ r, arrow }, i) => {
    r.visible = sel.includes(i) || guide.includes(i)
    arrow.visible = guide.includes(i) && !sel.includes(i)
  })
  drops.forEach((g, i) => (g.userData.halo.visible = order.includes(-i - 1)))
  if (points.length < 2) return
  for (let i = 1; i < points.length; i++) {
    let [x, z] = points[i - 1],
      [X, Z] = points[i],
      dx = X - x,
      dz = Z - z,
      len = Math.hypot(dx, dz)
    if (len < 0.01) continue
    const g = group(route, (X + x) / 2, 0.075, (Z + z) / 2)
    g.rotation.y = Math.atan2(-dz, dx)
    for (let [j, c] of ['#fff9dc', '#ff6b99', '#ffcd42', '#68f5df', '#fff9dc'].entries()) {
      const m = A.tube(g, c, 0, 0, (j - 2) * 0.097, 0.073, len, 1, 7)
      m.rotation.z = 1.57
    }
    for (let k = 0.6; k < len - 0.4; k += 0.8) ball(g, '#fff', k - len / 2, 0.093, 0, 0.088, 0.07, 0.088, 6)
  }
  bake(route)
}
export function burst(x, z, num = 18, y = 0.83) {
  for (let i = 0; i < num; i++) {
    const g = i % 3 ? star(scene, A.colors[i % 6], x, y, z, 0.16) : ball(scene, '#fff474', x, y, z, 0.089)
    const a = i * 2.4,
      t = 1 + Math.random() * 4
    fx.push({
      g,
      dx: Math.sin(a) * t,
      dz: Math.cos(a) * t,
      vy: Math.random() * 5 + 2,
      life: 0.55 + Math.random() * 0.38,
    })
  }
}
export function draw(dt, { running = false, awake = false, x = 0, z = 5.09, jump = 0, bank = 0 } = {}) {
  time += dt
  let t = time

  sparkles.forEach((g, i) => {
    g.scale.setScalar(Math.max(0, Math.sin(t * 2 + i)) * 0.076)
    g.rotation.z = t
  })
  if (view === 'play' || view === 'flight') {
    hero.position.set(x, 0.08 + jump, z)
    hero.rotation.z = bank
    if (view === 'flight' && dt > 0 && Math.random() < 0.65)
      burst(x + (Math.random() - 0.5) * 1.5, z + 0.6, 1, 0.79)
    if (partner) partner.position.set(x + 1.07, 0.58 + 0.14 * Math.sin(t * 5) + jump, z + 0.29)
  } else hero.rotation.y = (view === 'title' ? -0.28 : 0.3) + 0.18 * Math.cos(t * 1.3) + bank
  hero.userData.tick(t, running && view !== 'flight' ? 1 : 0)
  if (pet) {
    pet.userData.tick(t, !awake && view === 'play')
    pet.position.y = 1.02 + Math.sin(t * 3) * 0.085 + (awake ? Math.abs(Math.sin(t * 6)) * 0.63 : 0)
  }
  if (partner) partner.userData.tick(t + 0.4, false)
  if (gate) gate.rotation.z = t
  targets.forEach(({ g, r, arrow }, i) => {
    arrow.position.y = 1.36 + 0.19 * Math.sin(t * 6)
    g.position.y = 0.74 + Math.sin(t * 3 + i) * 0.076 + (r.visible ? 0.1 : 0)
    g.rotation.z = Math.sin(t * 2 + i) * 0.08
    g.scale.setScalar(r.visible ? 1.12 : 1)
    r.scale.setScalar(1 + 0.077 * Math.cos(6 * t))
  })
  drops.forEach((g, i) => {
    g.position.y = 0.49 + Math.sin(t * 4 + i) * 0.09
    g.rotation.y = 0.56 * Math.sin(t * 3 + i)
    g.rotation.z = t * 0.37
  })
  fx = fx.filter((f) => {
    f.life -= dt
    if (f.life < 0) {
      remove(f.g)
      return false
    }
    f.g.position.x += f.dx * dt
    f.g.position.z += f.dz * dt
    f.g.position.y += (f.vy -= dt * 11) * dt
    f.g.rotation.x += dt * 5
    f.g.rotation.z += dt * 6
    if (f.life < 0.28) f.g.scale.multiplyScalar(Math.exp(-dt * 7))
    return true
  })
  if (view === 'flight') {
    wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * 0.26 * Math.sin(t * 12)))
    chase.position.x = x * 0.27
    chase.rotation.z = bank * 0.052
  }
  renderer.render(scene, view === 'flight' ? chase : cam)
}
let pickups = [],
  distance = 0,
  runLength = 0,
  stream = []
export function course(stage) {
  distance = 0
  pickups = []
  stream = []
  const rows = 8 + Math.min(4, Math.floor(stage / 3))
  let lane = 0
  for (let i = 0; i < rows; i++) {
    if (i) lane = (lane + [1, 2, 4, 3][Math.floor(Math.random() * 4)]) % 5
    else lane = 2
    const x = (lane - 2) * 2.38
    for (let j = 0; j < 4; j++) {
      const hoop = j === 0 && i % 2 === 1
      const g = group(items, x, 1.06, 0)
      if (hoop) {
        ring(g, '#ff65a9', 0, 0, 0, 1.39, 0.196)
        ring(g, '#fff179', 0, 0, 0.17, 1.39, 0.089)
        for (let a = 0; a < 6; a++)
          star(g, '#fff260', 1.39 * Math.sin(a * 1.047), 1.39 * Math.cos(a * 1.047), 0.212, 0.25)
      } else {
        star(g, '#f57c0e', 0, 0, 0, 0.61)
        star(g, '#ffed47', 0, 0, 0.11, 0.49)
      }
      if (hoop && stage > 1) g.scale.setScalar(1.09)
      const d = 9 + i * 14 + j * 2.48
      g.rotation.x = -0.42
      pickups.push({ g: bake(g), x, d, hoop, done: false })
    }
  }
  runLength = pickups.at(-1).d + 4
  let road = group(items)
  for (let i = -3; i <= 3; i++) {
    flat(
      road,
      ['#ff87ae', '#ffbc64', '#fff594', '#8aefc4', '#77d9ff', '#b5a2ff', '#fa9dea'][i + 3],
      i * 1.95,
      -0.21,
      -16,
      1.97,
      64,
    )
  }
  for (let s of [-1, 1]) {
    const rail = A.tube(road, '#fff5d8', s * 6.83, 0, -16, 0.159, 64)
    rail.rotation.x = 1.57
  }
  bake(road)
  for (let i = 0; i < 26; i++) {
    let g = group(items, (i % 2 ? 1 : -1) * 7.08, 0, 0)
    A.cloud(g, 0, 0.02, 0, 1.37)
    if (i % 4 < 2) star(g, i % 2 ? '#ffa7d1' : '#ffed65', 0, 1.47, 0, 0.52)
    for (let j = 0; j < 6; j++)
      ball(g, '#fffef3', (i % 2 ? -1 : 1) * (1 + j * 2.23), -0.18, 0, 0.051, 0.031, 0.21, 6)
    stream.push(bake(g))
  }
}
export function resizeFlight() {
  camera()
  chase.aspect = width / height
  chase.position.set(0, 8.72, 15.9)
  chase.rotation.set(-0.437, 0, 0)
  chase.updateProjectionMatrix()
}
export function scroll(dt, speed, x, magnet, boost, collect, miss, power) {
  distance += dt * speed
  stream.forEach((g, i) => (g.position.z = ((i * 2 + distance) % 52) - 40))
  for (let o of pickups) {
    let z = 5.8 + distance - o.d,
      g = o.g
    g.visible = !o.done && z > -38
    if (!g.visible) continue
    const grab =
      magnet && !o.hoop ? 5 : boost ? 2.1 : o.hoop ? (power === 1 ? 2.48 : 1.6) : power === 0 ? 1.72 : 1.07
    const dx = Math.abs(x - o.x)
    g.position.z = z
    g.rotation.z = Math.sin(o.d + distance * 0.55) * 0.31
    if (magnet && !o.hoop && dx < grab && z > 1) g.position.x += (x - g.position.x) * Math.min(1, dt * 7)
    if (z >= 5.1 && z <= 6.85 && dx < grab) {
      o.done = true
      g.visible = false
      collect(o.hoop ? 'ring' : 'star', x, z)
    } else if (z > 6.85) {
      o.done = true
      g.visible = false
      if (!o.hoop) miss()
    }
  }
  return Math.min(1, distance / runLength)
}
