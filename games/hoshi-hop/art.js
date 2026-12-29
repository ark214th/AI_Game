import * as T from './vendor/three.module.min.js'
export const colors = ['#ff729e', '#59d9ff', '#ffc74b', '#b490ff', '#60e7b3', '#ff9161']
export const themes = [
  ['いちご の おか', '#7cdeee', '#fff2db', '#ace764', '#62bc6e', '#ff91b2', '#ff667b', '#ffc47f'],
  ['ラムネ の うみ', '#54b7ff', '#cbfcff', '#66e9ce', '#4dc6c9', '#65caff', '#6b89fa', '#ffe06d'],
  ['ももの ゆうやけ', '#ff98a5', '#fff4c6', '#ffd585', '#ff927e', '#ff83bc', '#ff6075', '#ffa363'],
  ['すみれ の ゆめ', '#a298fc', '#ffdaef', '#dab6ff', '#9b79e3', '#ee8ffe', '#a16aff', '#79e4ff'],
  ['ゆき の しろ', '#79c6ef', '#ffe1fb', '#fffaff', '#87d5ee', '#89edec', '#65addf', '#f4afff'],
  ['ほしくず の よる', '#433395', '#b07bea', '#74c5dc', '#6866ce', '#f57fc6', '#9473ec', '#ffcf61'],
]
export const hats = [
  'リボン',
  'おはな',
  'おうかん',
  'いちご',
  'シルクハット',
  'まほう',
  'プリン',
  'にじ',
  'ティアラ',
]
export const prices = [0, 6, 12, 16, 22, 28, 35, 42, 55]
const cream = '#fff9e9',
  ink = '#432449',
  pink = '#ff477d',
  gold = '#ffb319',
  lemon = '#ffeb50',
  white = '#ffffff'
export const group = (p, x = 0, y = 0, z = 0) => {
  let g = new T.Group()
  p?.add(g)
  g.position.set(x, y, z)
  return g
}
const geos = new Map(),
  materials = new Map()
function geometry(key, make) {
  if (!geos.has(key)) geos.set(key, make())
  return geos.get(key)
}
export function mesh(p, geo, c, x, y, z, w = 1, h = w, d = w) {
  if (typeof c === 'string' && !materials.has(c))
    materials.set(c, new T.MeshPhongMaterial({ color: c, shininess: 18, specular: 0x15131b }))
  let m = new T.Mesh(geo, typeof c === 'string' ? materials.get(c) : c)
  m.scale.set(w, h, d)
  m.position.set(x, y, z)
  p.add(m)
  return m
}
export const ball = (p, c, x, y, z, w, h = w, d = w, l = 12) =>
  mesh(
    p,
    geometry('b' + l, () => new T.SphereGeometry(1, l, Math.ceil(l * 0.72))),
    c,
    x,
    y,
    z,
    w,
    h,
    d,
  )
export const tube = (p, c, x, y, z, w, h, r = 1, l = 22) =>
  mesh(
    p,
    geometry('c' + r + '-' + l, () => new T.CylinderGeometry(r, 1, 1, l)),
    c,
    x,
    y,
    z,
    w,
    h,
    w,
  )
export const ring = (p, c, x, y, z, r, t, arc = 2 * Math.PI) =>
  mesh(
    p,
    geometry(['r', r, t, arc].join(), () => new T.TorusGeometry(r, t, 9, 48, arc)),
    c,
    x,
    y,
    z,
  )
export function star(p, c, x, y, z, size) {
  const geo = geometry('star', () => {
    const s = new T.Shape(),
      pts = Array.from({ length: 10 }, (_, i) =>
        new T.Vector2(Math.sin((i * Math.PI) / 5), Math.cos((i * Math.PI) / 5)).multiplyScalar(
          i % 2 ? 0.57 : 1,
        ),
      )
    const mid = (i) => pts[i].clone().lerp(pts[(i + 1) % 10], 0.5)
    s.moveTo(...mid(9).toArray())
    pts.forEach((v, i) => s.quadraticCurveTo(v.x, v.y, ...mid(i).toArray()))
    return new T.ExtrudeGeometry(s, {
      depth: 0.15,
      bevelThickness: 0.09,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 4,
    }).translate(0, 0, -0.075)
  })
  return mesh(p, geo, c, x, y, z, size)
}
// Bake the small candy, petal and face meshes into a single draw per rigid part.
const paint = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x181522, shininess: 23 })
export function bake(root) {
  const pos = [],
    norm = [],
    col = [],
    idx = [],
    v = new T.Vector3(),
    mat = new T.Matrix3()
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  root.traverse((m) => {
    if (!m.isMesh) return
    const g = m.geometry,
      a = g.attributes,
      base = pos.length / 3,
      M = inv.clone().multiply(m.matrixWorld)
    mat.getNormalMatrix(M)
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(M).toArray(pos, pos.length)
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(mat).toArray(norm, norm.length)
      if (a.color) v.fromBufferAttribute(a.color, i).toArray(col, col.length)
      else m.material.color.toArray(col, col.length)
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.array[i])
    else for (let i = 0; i < a.position.count; i++) idx.push(base + i)
    if (g.userData.own) g.dispose()
  })
  const g = new T.BufferGeometry()
  for (const [key, data] of Object.entries({ position: pos, normal: norm, color: col }))
    g.setAttribute(key, new T.Float32BufferAttribute(data, 3))
  g.setIndex(idx)
  g.userData.own = true
  root.clear()
  mesh(root, g, paint, 0, 0, 0)
  return root
}
export function remove(g) {
  if (!g) return
  g.removeFromParent()
  g.traverse((m) => {
    if (m.geometry?.userData.own) m.geometry.dispose()
    if (m.material?.userData.own) {
      m.material.map?.dispose()
      m.material.dispose()
    }
  })
}
export function texture(size, draw) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  draw(cv.getContext('2d'), size)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export const flat = (p, mat, x, y, z, w, h) => {
  let m = mesh(
    p,
    geometry('plane', () => new T.PlaneGeometry()),
    mat,
    x,
    y,
    z,
    w,
    h,
    1,
  )
  m.rotation.x = -Math.PI / 2
  return m
}
const shadowMat = new T.MeshBasicMaterial({
  map: texture(64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(54,27,94,.52)')
    g.addColorStop(0.58, 'rgba(56,36,102,.31)')
    g.addColorStop(1, 'rgba(63,26,115,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }),
  transparent: true,
  depthWrite: false,
})
export const shadow = (p, x, z, r) => flat(p, shadowMat, x, 0.025, z, r * 2.7, r * 2.4)
export function flower(p, c, x, y, z, r) {
  const g = group(p, x, y, z)
  g.scale.setScalar(r)
  for (let i = 0; i < 5; i++) {
    let a = i * 1.2566
    ball(g, c, Math.sin(a) * 0.58, Math.cos(a) * 0.58, 0, 0.43, 0.43, 0.29, 7)
  }
  ball(g, gold, 0, 0, 0.18, 0.42, 0.42, 0.26, 8)
  return g
}
function bow(p, x, y, z, c = pink) {
  const g = group(p, x, y, z)
  for (let s of [-1, 1]) {
    ball(g, c, s * 0.25, 0, 0, 0.24, 0.22, 0.125).rotation.z = s * 0.34
    ball(g, '#ff9cb5', s * 0.25, 0.096, 0.08, 0.125, 0.059, 0.045).rotation.z = s * 0.34
  }
  ball(g, '#fc3269', 0, 0, 0.02, 0.15)
  star(g, lemon, 0, 0, 0.17, 0.14)
  return g
}
function cap(p, i) {
  let g = group(p, 0, 0.86, 0.35)
  if (!i) {
    bow(g, 0.37, -0.1, 0.09).rotation.z = -0.36
  }
  if (i === 1) {
    flower(g, white, 0.34, 0, 0.1, 0.36)
    flower(g, lemon, 0.02, -0.1, 0.18, 0.2)
  }
  if (i === 2 || i === 8) {
    let c = i === 2 ? gold : '#84eaff'
    tube(g, c, 0, 0.1, 0, 0.35, 0.24, 1.18)
    ring(g, lemon, 0, 0.02, 0, 0.35, 0.05).rotation.x = 1.57
    for (let j = 0; j < 6; j++) {
      let a = (j * Math.PI) / 3,
        x = 0.32 * Math.sin(a),
        z = 0.32 * Math.cos(a)
      tube(g, c, x, 0.32, z, 0.14, 0.3, 0)
      ball(g, lemon, x, 0.47, z, 0.066)
    }
    star(g, i === 2 ? pink : '#ff6fd8', 0, 0.2, 0.43, 0.16)
  }
  if (i === 3) berry(g, 0, 0.2, 0, 0.37)
  if (i === 4 || i === 5) {
    tube(g, '#522873', 0, 0.08, 0, 0.51, 0.09)
    tube(g, '#66378e', 0, 0.39, 0, 0.33, 0.65, i === 4 ? 1.2 : 0)
    tube(g, pink, 0, 0.2, 0, 0.35, 0.13)
    star(g, lemon, 0, 0.22, 0.36, 0.14)
  }
  if (i === 6) {
    tube(g, '#ffcc48', 0, 0.2, 0, 0.42, 0.42, 0.78)
    tube(g, '#bb512c', 0, 0.41, 0, 0.34, 0.08)
    ball(g, pink, 0, 0.56, 0, 0.14)
  }
  if (i === 7) {
    rainbow(g, 0, 0, 0, 0.185)
  }
}
function eyes(p) {
  const g = group(p)
  for (let s of [-1, 1]) {
    const e = group(g, s * 0.315, 0, 0.723)
    e.rotation.y = 0.28 * s
    ball(e, ink, 0, 0, 0, 0.096, 0.138, 0.061, 18)
    ball(e, '#92506a', 0, -0.06, 0.046, 0.069, 0.051, 0.018)
    ball(e, white, -0.021, 0.048, 0.058, 0.034)
    ball(e, white, 0.034, -0.055, 0.064, 0.015)
  }
  return bake(g)
}
function smile(p) {
  for (let s of [-1, 1])
    ring(p, ink, s * 0.063, -0.066, 0.797, 0.066, 0.017, Math.PI * 0.93).rotation.z = 3.24
}
export function bunny(p, hat) {
  const root = group(p),
    body = group(root, 0, 0.03),
    head = group(body, 0, 1.23, 0)
  const b = group(body)
  ball(b, '#ff4b83', 0, 0.55, -0.04, 0.61, 0.55, 0.54)
  ball(b, cream, 0, 0.54, 0.413, 0.34, 0.37, 0.104)
  ring(b, '#ff89a9', 0, 0.36, 0, 0.55, 0.084).rotation.x = 1.57
  ball(b, white, 0, 0.48, -0.6, 0.26)
  for (let s of [-1, 1]) {
    ball(b, white, 0.34 * s, 0.185, 0.14, 0.272, 0.201, 0.34)
    ball(b, white, s * 0.585, 0.65, 0.06, 0.182, 0.22, 0.32).rotation.z = s * 0.87
  }
  bow(b, 0, 0.72, 0.535, '#37c9d9').scale.setScalar(0.76)
  bake(b)
  const h = group(head)
  ball(h, cream, 0, 0.066, 0, 0.963, 0.862, 0.789, 32)
  for (let s of [-1, 1]) {
    ball(h, '#ff9daf', s * 0.53, -0.135, 0.63, 0.14, 0.082, 0.04).rotation.y = s * 0.48
    for (let j = 0; j < 2; j++)
      ball(h, '#ff6e90', s * (0.51 + 0.06 * j), -0.13, 0.675 - 0.03 * j, 0.012, 0.04, 0.012).rotation.z =
        -0.32
  }
  smile(h)
  cap(h, hat)
  bake(h)
  const eye = eyes(head)
  const ears = [-1, 1].map((s) => {
    let e = group(head, s * 0.415, 0.63, -0.13)
    ball(e, cream, 0, 0.43, 0, 0.262, 0.702, 0.218, 20)
    ball(e, '#ffabbf', 0, 0.52, 0.132, 0.152, 0.494, 0.098, 20)
    return bake(e)
  })
  root.userData.tick = (time, moving = 0) => {
    body.position.y = 0.04 + Math.abs(Math.sin(time * (moving ? 12 : 2.6))) * (0.108 + moving * 0.17)
    head.rotation.z = 0.07 * Math.sin(time * 2.55)
    eye.scale.y = blink(time)
    ears.forEach((e, i) => {
      e.rotation.z = (i ? 1 : -1) * (-0.23 + 0.08 * Math.sin(time * 5 + i))
      e.rotation.x = -0.18 - moving * 0.8 + 0.12 * Math.cos(time * 5.2)
    })
  }
  return root
}
const blink = (t) => Math.max(0.05, Math.min(1, Math.abs((t % 3.45) - 1) * 12))
export const names = ['モモ', 'ソーダ', 'ポポ', 'ルナ', 'ミント', 'マロン']
export const species = ['ねこ', 'こぐま', 'ことり', 'きつね']
export function pet(p, index, royal = false) {
  const root = group(p),
    b = group(root),
    color = colors[index % 6],
    type = Math.floor(index / 6) % 4
  const h = group(b)
  ball(h, color, 0, 0, 0, 1, 0.91, 0.84, 24)
  ball(h, cream, 0, -0.12, 0.47, 0.78, 0.63, 0.37, 22)
  for (let s of [-1, 1]) {
    let x = s * 0.61
    ball(h, color, s * 0.81, -0.29, 0.31, 0.23, 0.22, 0.23)
    ball(h, color, s * 0.42, -0.7, 0.2, 0.28, 0.21, 0.35)
    if (type === 0 || type === 3) {
      const ear = group(h, x, 0.768, 0)
      ear.rotation.z = -s * 0.4
      tube(ear, color, 0, 0, 0, 0.39, type === 0 ? 0.78 : 1.03, 0.18, 16)
      ball(ear, color, 0, type === 0 ? 0.37 : 0.5, 0, 0.076)
      tube(ear, '#ffafad', 0, -0.03, 0.125, 0.245, 0.56, 0.12, 16)
    } else if (type === 1) {
      ball(h, color, x, 0.68, 0, 0.364)
      ball(h, '#ffc2ac', x, 0.69, 0.21, 0.217)
    } else ball(h, gold, 0.13 * s, 0.91, 0.02, 0.113, 0.26, 0.1).rotation.z = -0.5 * s
    ball(h, '#ff91a3', s * 0.506, -0.135, 0.755, 0.113, 0.074, 0.04)
  }
  if (type === 2) ball(h, gold, 0, -0.094, 0.858, 0.168, 0.098, 0.085)
  else {
    smile(group(h, 0, 0, 0.053))
    ball(h, ink, 0, -0.035, 0.865, 0.06, 0.037, 0.03)
  }
  if (royal) cap(h, 2)
  else star(h, lemon, 0.562, 0.502, 0.585, 0.19).rotation.z = -0.3
  bake(h)
  const eye = eyes(group(b, 0, 0, 0.084))
  const asleep = group(b)
  for (let s of [-1, 1]) ring(asleep, ink, 0.317 * s, 0.036, 0.847, 0.104, 0.026, Math.PI).rotation.z = 3.14
  bake(asleep)
  root.userData.tick = (t, sleep) => {
    eye.visible = !sleep
    asleep.visible = sleep
    eye.scale.y = blink(t)
    b.rotation.z = Math.sin(t * (sleep ? 1.8 : 4)) * (sleep ? 0.05 : 0.14)
    b.scale.y = 1 + Math.sin(t * 4) * 0.04
  }
  return root
}
export function jelly(p, index) {
  let g = group(p),
    c = colors[index % 6]
  ball(g, c, 0, 0, 0, 0.72, 0.62, 0.65, 20)
  for (let s of [-1, 1]) {
    ball(g, c, s * 0.32, -0.43, 0.14, 0.26, 0.16, 0.31)
    ball(g, c, s * 0.666, -0.12, 0, 0.15, 0.16, 0.17)
    ball(g, ink, s * 0.229, -0.12, 0.61, 0.054, 0.08, 0.038)
    ball(g, white, s * 0.22, -0.086, 0.645, 0.02)
    ball(g, '#ff9baf', s * 0.355, -0.227, 0.517, 0.077, 0.04, 0.044)
  }
  ring(g, ink, 0, -0.187, 0.631, 0.069, 0.016, Math.PI).rotation.z = 3.14
  ball(g, white, -0.391, 0.232, 0.459, 0.109, 0.057, 0.033).rotation.z = 0.62
  ball(g, white, -0.267, 0.306, 0.51, 0.047, 0.031, 0.028)
  let l = group(g, 0, 0.563, 0)
  ball(l, '#2bb97a', -0.096, 0.05, 0, 0.19, 0.11, 0.091).rotation.z = -0.55
  ball(l, '#99ec56', 0.102, 0.099, 0.007, 0.214, 0.096, 0.104).rotation.z = 0.61
  return bake(g)
}
function berry(p, x, y, z, r) {
  let g = group(p, x, y, z)
  g.scale.setScalar(r)
  ball(g, '#ff395d', 0, 0, 0, 1, 1.07, 1)
  for (let i = 0; i < 6; i++) {
    let a = (i * Math.PI) / 3
    ball(g, '#61ba43', Math.sin(a) * 0.39, 0.947, Math.cos(a) * 0.39, 0.223, 0.124, 0.444, 7).rotation.y = a
    for (let j = 0; j < 2; j++)
      ball(
        g,
        lemon,
        0.94 * Math.sin(a + j * 0.5),
        -0.38 + 0.75 * j,
        0.94 * Math.cos(a + j * 0.5),
        0.055,
        0.091,
        0.055,
        6,
      )
  }
}
export function rainbow(p, x, y, z, size) {
  const g = group(p, x, y, z)
  ;['#ff658e', '#ffad47', '#fff767', '#61efbc', '#4fbafa', '#b996fd'].forEach((c, i) =>
    ring(g, c, 0, 0, 0, 3.2 - i * 0.253, 0.144, Math.PI),
  )
  for (let s of [-1, 1]) cloud(g, s * 2.6, 0, 0.1, 0.88)
  g.scale.setScalar(size)
  return g
}
export function cloud(p, x, y, z, r) {
  let g = group(p, x, y, z)
  g.scale.setScalar(r)
  for (let i = -1; i <= 1; i++) ball(g, '#fffaff', i * 0.78, 0, 0, 0.83, i ? 0.62 : 0.95, 0.68, 10)
  return g
}
export function balloon(p, x, y, z, r, c) {
  let g = group(p, x, y, z)
  g.scale.setScalar(r)
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6
    ball(g, i % 2 ? cream : c, Math.sin(a) * 0.53, 0, Math.cos(a) * 0.53, 0.275, 0.98, 0.365).rotation.y = a
  }
  tube(g, '#cc7842', 0, -1.47, 0, 0.265, 0.38, 1.21)
  for (let s of [-1, 1]) tube(g, '#ab5d45', s * 0.24, -1.06, 0, 0.021, 0.6)
  ring(g, gold, 0, -1.29, 0, 0.314, 0.042).rotation.x = 1.57
  return bake(g)
}
function tree(p, x, z, r, c, t) {
  const g = group(p, x, 0, z)
  g.scale.setScalar(r)
  tube(g, '#b26849', 0, 0.86, 0, 0.155, 1.72, 0.72, 10)
  if (t === 0) {
    ball(g, c, 0, 1.73, 0, 0.92, 1.11, 0.91)
    ball(g, c, -0.55, 1.38, 0, 0.58, 0.65, 0.57)
    ball(g, c, 0.54, 1.44, 0, 0.58, 0.72, 0.57)
    for (let i = 0; i < 7; i++) {
      let a = i * 2.4,
        y = 1.39 + 0.194 * i
      ball(
        g,
        i % 2 ? '#fff5a3' : '#fff2de',
        0.87 * Math.sin(a),
        y,
        0.866 * Math.cos(a),
        0.106,
        0.123,
        0.119,
        6,
      )
    }
  } else if (t === 1) {
    tube(g, cream, 0, 1, 0, 0.098, 1.96)
    const l = group(g, 0, 1.82, 0)
    l.rotation.x = -0.48
    l.rotation.y = Math.sin(x) * 0.65
    ball(l, c, 0, 0, 0, 0.847, 0.847, 0.24, 20)
    for (let i = 0; i < 52; i++) {
      const a = i * 0.24,
        d = i * 0.0136
      ball(l, cream, Math.sin(a) * d, Math.cos(a) * d, 0.221 - d * d * 0.2, 0.095, 0.095, 0.072, 7)
    }
    bow(g, 0, 1, 0.21).scale.setScalar(0.74)
  } else {
    for (let j = 0; j < 3; j++) tube(g, c, 0, 1 + j * 0.64, 0, 1 - j * 0.17, 1.2, 0.05, 10)
    star(g, lemon, 0, 2.98, 0, 0.33)
  }
}
export function isle(p, x, y, z, r, theme, castle = false) {
  const g = group(p, x, y, z)
  g.scale.setScalar(r)
  tube(g, '#b96b9e', 0, -0.69, 0, 0.46, 1.31, 4.1, 12)
  tube(g, theme[4], 0, -0.16, 0, 1.83, 0.34, 1.06, 18)
  tube(g, theme[3], 0, 0.025, 0, 1.92, 0.1)
  for (let i = 0; i < 13; i++)
    ball(g, theme[3], Math.sin(i * 0.484) * 1.74, 0, Math.cos(i * 0.484) * 1.74, 0.29, 0.219, 0.285, 7)
  if (castle) {
    for (let i = -1; i <= 1; i++) {
      let h = i ? 1.67 : 2.36
      tube(g, cream, i * 0.79, h * 0.5, 0, 0.5, h)
      tube(g, gold, i * 0.79, h, 0, 0.56, 0.2)
      tube(g, theme[6], i * 0.79, h + 0.65, 0, 0.67, 1.36, 0)
      ball(g, gold, i * 0.79, h + 1.35, 0, 0.121)
      ball(g, '#917bc0', i * 0.79, h - 0.51, 0.49, 0.123, 0.23, 0.067)
    }
  } else {
    tree(g, 0, -0.1, 0.92, theme[5], 0)
    tree(g, -0.92, 0.1, 0.64, theme[6], 2)
  }
  cloud(g, 0.91, -1.23, 0.21, 0.59)
  return g
}
export function land(scene, rx, rz, theme, seed) {
  let f = 2587 + seed
  const rand = () => (f = (Math.imul(1664525, f) + 1013904223) >>> 0) / 4294967296
  let g = group(scene),
    s = group(g),
    ratio = rz / rx
  for (let [y, h, c, r] of [
    [-1.58, 2.62, '#ba5769', 0.975],
    [-1.31, 0.46, '#ffe8ac', 0.98],
    [-0.82, 0.53, '#f6a060', 0.99],
    [-0.46, 0.4, theme[4], 1],
  ]) {
    tube(s, c, 0, y, 0, rx * r, h, 1, 72).scale.z *= ratio
  }
  for (let i = 0; i < 74; i++) {
    let a = (i * 2 * Math.PI) / 74
    ball(
      s,
      theme[4],
      Math.sin(a) * (rx - 0.25),
      -0.36,
      Math.cos(a) * (rz - 0.25),
      0.55,
      0.37 + rand() * 0.22,
      0.52,
      8,
    )
  }
  const mat = new T.MeshPhongMaterial({
    map: texture(1024, (c, N) => {
      const grad = c.createRadialGradient(488, 457, 47, 512, 512, 514)
      grad.addColorStop(0, theme[3])
      grad.addColorStop(0.69, theme[3])
      grad.addColorStop(1, theme[4])
      c.fillStyle = grad
      c.fillRect(0, 0, N, N)
      for (let i = 0; i < 4200; i++) {
        let x = rand() * N,
          y = rand() * N
        c.fillStyle = i % 2 ? '#fffee233' : '#267b6c19'
        c.beginPath()
        c.ellipse(x, y, rand() * 6 + 1, rand() * 4 + 1, 0, 0, 6.29)
        c.fill()
      }
      for (let i = 0; i < 170; i++) {
        let a = i * 0.144,
          d = 421 + rand() * 74
        let x = 512 + Math.sin(a) * d,
          y = 512 + Math.cos(a) * d
        c.fillStyle = '#47226015'
        c.beginPath()
        c.ellipse(x, y, 33, 28, 0, 0, 6.29)
        c.fill()
      }
      for (let i = 0; i < 50; i++) {
        const a = rand() * 6.28,
          d = rand() * 430
        const x = 512 + Math.sin(a) * d,
          y = 512 + Math.cos(a) * d
        c.fillStyle = '#fffedb60'
        for (let j = 0; j < 5; j++) {
          c.beginPath()
          c.arc(x + Math.sin(j * 1.2566) * 6, y + Math.cos(j * 1.2566) * 6, 4, 0, 6.29)
          c.fill()
        }
      }
    }),
  })
  mat.userData.own = true
  let floor = mesh(
    g,
    geometry('floor', () => new T.CircleGeometry(1, 110)),
    mat,
    0,
    0,
    0,
    rx,
    rz,
    1,
  )
  floor.rotation.x = -Math.PI / 2
  for (let i = 0; i < 140; i++) {
    const a = (i * 6.283) / 140,
      d = 0.92 + rand() * 0.08,
      x = rx * d * Math.sin(a),
      z = rz * d * Math.cos(a)
    let c = theme[5 + (i % 3)]
    if (i % 9 === 0 && z < 1.6 && Math.abs(x) > 3) tree(s, x, z, 0.64 + rand() * 0.56, c, (seed + i / 9) % 3)
    else if (i % 11 === 3 && Math.abs(x) > 3.6) berry(s, x, 0.32, z, 0.38)
    else if (i % 2 === 0)
      ball(s, i % 4 ? '#60c475' : '#91db51', x, 0.102, z, 0.27 + rand() * 0.27, 0.18 + rand() * 0.37, 0.41, 8)
    else
      flower(
        s,
        [white, lemon, pink, '#9c7cff'][Math.floor(rand() * 4)],
        x,
        0.22,
        z,
        0.113 + rand() * 0.17,
      ).rotation.x = -1
  }
  bake(s)
  return g
}
