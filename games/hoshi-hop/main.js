import * as W from './world.js'
import * as A from './art.js'
import { gateFor, crosses } from './routes.mjs'
import { restore, profile, task, solutions, record, skills, levels } from './learning.mjs'
const $ = (id) => document.getElementById(id),
  hud = $('hud'),
  board = $('board'),
  overlay = $('overlay'),
  fx = $('fx')
const key = 'hoshi-hop-1'
let p = profile(),
  volatile = false
try {
  p = restore(JSON.parse(localStorage.getItem(key) || '{}'))
} catch {
  volatile = true
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(p))
  } catch {
    volatile = true
  }
}
let gate,
  route = [],
  mode,
  q,
  points = [],
  stars = [],
  selected = [],
  path = [],
  timer = 0,
  drag = null,
  got = [],
  hinted = false,
  miss = 0,
  answered = false,
  guide = [],
  dash,
  phase = '',
  actor = {},
  sound,
  closed = false
const sum = () => selected.reduce((s, i) => s + q.values[i], 0)
const friend = () => Math.floor(p.n / 5) % 24
const island = () => 1 + Math.floor(p.n / 5)
const art = {
  star: '<path d="M12 1 Q13 1 16 8L23 9Q24 10 18 15L19 22Q18 23 12 19L5 22Q4 22 6 15L1 10Q0 9 8 8Z" fill="#ffd537" stroke="#e88915" stroke-width="1.6"/><path d="M10 9L12 5" fill="none" stroke="white" stroke-width="2.4"/>',
  pause: '<path d="M7 5V19M17 5V19" stroke="#744282" stroke-width="6"/>',
  undo: '<path d="M8 4L2 10L8 16M4 10H15Q22 10 21 16Q20 20 14 20" stroke="#884e90" stroke-width="3.8" fill="none"/>',
  play: '<path d="M6 3L21 12L6 21Z" fill="#ffed64" stroke="#ffef79" stroke-width="3"/>',
  help: '<path d="M9 17C8 13 4 13 4 9A8 8 0 1 1 20 9C20 13 16 13 15 17Z" fill="#ffe665" stroke="#ea8f25" stroke-width="2"/><path d="M10 21H14" stroke="#824780" stroke-width="3"/>',
  shirt:
    '<path d="M8 3Q12 8 16 3L23 7L20 13L18 12V22H6V12L4 13L1 7Z" fill="#ff85b6" stroke="#ad3a78" stroke-width="2"/><path d="M10 12L12 14L14 12" stroke="white" stroke-width="3" fill="none"/>',
}
function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    art[id] +
    '</svg>'
  )
}
function btn(id, s, c = '') {
  return '<button id="' + id + '" class="btn ' + c + '">' + s + '</button>'
}
function on(id, cb) {
  $(id).onclick = () => {
    tone(580, 0.084)
    cb()
  }
}
function bank() {
  return '<div class="meter">' + icon('star') + '<span id="bank">' + p.stars + '</span></div>'
}
function earn(n) {
  p.stars += n
  if ($('bank')) $('bank').textContent = p.stars
}
function stop() {
  if (sound && sound.state !== 'closed') sound.close().catch(() => {})
  sound = null
}
function audio() {
  if (!p.sound || document.hidden || closed) return
  try {
    sound ??= new (window.AudioContext || window.webkitAudioContext)()
    if (sound.state === 'suspended') sound.resume().catch(() => {})
  } catch {}
}
function tone(freq, d = 0.16, to = freq * 1.4, delay = 0) {
  if (!p.sound || !sound || sound.state !== 'running') return
  const a = sound.currentTime + delay,
    o = sound.createOscillator(),
    g = sound.createGain()
  o.frequency.setValueAtTime(freq, a)
  o.frequency.exponentialRampToValueAtTime(to, a + d)
  g.gain.setValueAtTime(0.0001, a)
  g.gain.exponentialRampToValueAtTime(0.115, a + 0.013)
  g.gain.exponentialRampToValueAtTime(0.0001, a + d)
  o.connect(g)
  g.connect(sound.destination)
  o.start(a)
  o.stop(a + d + 0.01)
}
function cheer() {
  tone(490, 0.27, 710)
  tone(810, 0.27, 998, 0.105)
  tone(1230, 0.43, 1500, 0.22)
}
function pop(s, x = 0, z = 0) {
  const e = document.createElement('div')
  e.className = 'bubble'
  e.textContent = s
  fx.append(e)
  W.place(e, x, z, 1)
  setTimeout(() => e.remove(), 1300)
}
function modal(html) {
  painted = false
  drag = null
  overlay.innerHTML = '<div class="panel">' + html + '</div>'
}
function close() {
  overlay.replaceChildren()
}
function show(m, model = p) {
  mode = m
  actor = {}
  drag = null
  close()
  hud.replaceChildren()
  board.replaceChildren()
  fx.replaceChildren()
  W.build(m, model, friend())
}
function logo() {
  const glyphs = Array.from('ほしつなぎ')
    .map((ch, i) => {
      const x = 82 + i * 109,
        y = [215, 204, 205, 205, 221][i],
        a = [-12, -7, 3, 6, 13][i]
      return (
        '<text transform="translate(' +
        x +
        ' ' +
        y +
        ') rotate(' +
        a +
        ')" fill="url(#' +
        (i === 2 ? 'lemon' : 'syrup') +
        ')">' +
        ch +
        '</text>'
      )
    })
    .join('')
  return `<svg class="wordmark" viewBox="0 0 608 288" aria-label="ミルルの ほしつなぎ">
 <defs>
 <linearGradient id="syrup" x2="0" y2="1"><stop stop-color="#ff96b5"/><stop offset=".62" stop-color="#ff4488"/><stop offset="1" stop-color="#ef2973"/></linearGradient>
 <linearGradient id="lemon" x2="0" y2="1"><stop stop-color="#fff272"/><stop offset="1" stop-color="#ff9826"/></linearGradient>
 <g id="letters" font-size="119" font-weight="1000" text-anchor="middle">${glyphs}</g>
 </defs>
 <g stroke-linejoin="round">
 <path d="M130 103Q290 -58 483 105" fill="none" stroke="white" stroke-width="37"/>
 <path d="M130 103Q290 -58 483 105" fill="none" stroke="#ff5889" stroke-width="29"/>
 <path d="M130 108Q290 -51 483 110" fill="none" stroke="#ffe253" stroke-width="21"/>
 <path d="M130 115Q290 -44 483 117" fill="none" stroke="#6be9ec" stroke-width="16"/>
 <path d="M155 66Q298 8 454 66L450 136H163Z" fill="#803d8d" stroke="white" stroke-width="9"/>
 <text text-anchor="middle" x="305" y="105" fill="#fff9d8" stroke="#fff9d8" stroke-width="2" letter-spacing="4" font-size="62">ミルルの</text>
 <use href="#letters" stroke="#822f78" stroke-width="33" y="12"/>
 <use href="#letters" stroke="white" stroke-width="31"/>
 <use href="#letters" stroke="#be316e" stroke-width="8" y="4"/>
 <use href="#letters" stroke="#ff609a" stroke-width="3"/>
 <g transform="translate(74 51) rotate(-14 25 25) scale(2.6)">${art.star}</g>
 <g transform="translate(459 49) rotate(20 25 25) scale(2.18)">${art.star}</g>
 <g transform="translate(265 203) rotate(-14 26 26) scale(3)">${art.star}</g>
 </g></svg>`
}
function title() {
  show('title')
  hud.innerHTML =
    '<div class="corner left">' +
    bank() +
    '</div><div class="corner right">' +
    btn('settings', 'おうちの かた') +
    '</div><div class="intro">' +
    logo() +
    '' +
    btn('go', icon('play') + (p.n ? 'つづきから' : 'あそぶ'), 'hot') +
    btn('room', icon('shirt') + 'きせかえ') +
    '</div>'
  on('go', resume)
  on('room', () => room())
  on('settings', stats)
}
function resume() {
  if (p.flight) flight()
  else if (p.reward != null) reward()
  else newBoard()
}
function dots(n, blue = 0, gone = 0) {
  let html = ''
  let i = 0
  if (n > 20) {
    for (; i + 10 <= n; i += 10) html += '<span class="bar">10</span>'
  }
  for (; i < n; ) {
    html += '<span class="five">'
    for (let j = 0; j < 5 && i < n; j++, i++)
      html += '<i class="pip ' + (i >= n - blue ? 'blue ' : '') + (i >= n - gone ? 'gone' : '') + '"></i>'
    html += '</span>'
  }
  return '<span class="dotset">' + (html || '0') + '</span>'
}
function newBoard() {
  show('play')
  q = p.board || task(p)
  p.board = q
  hinted = !!q.hinted
  miss = q.miss || 0
  answered = !!q.recorded
  guide = []
  route = []
  selected = []
  phase = 'plan'
  timer = 0
  save()
  layout()
}
function layout() {
  const r = W.rx
  let coords = [
    [
      [-0.526, -1.1],
      [0.526, -1.1],
      [0.12, 1.21],
    ],
    [
      [-0.531, -1.64],
      [0.531, -1.64],
      [-0.34, 2.3],
      [0.34, 2.3],
    ],
    [
      [-0.55, -1.63],
      [0.55, -1.63],
      [0, 0.59],
      [-0.416, 3.03],
      [0.416, 3.03],
    ],
  ][q.values.length - 3]
  const flip = p.n % 2 ? 1 : -1
  points = coords.map(([x, z]) => [x * r * flip, z])
  stars = [
    [-0.26 * r, 3.45],
    [0.26 * r, 3.45],
    [-0.146 * r * flip, -0.94],
  ]
  if (points.length === 4)
    stars = [
      [0, 2.07],
      [-r * 0.52, 0.35],
      [r * 0.52, 0.35],
    ]
  if (points.length === 5)
    stars = [
      [-0.29 * r, -2.56],
      [0.29 * r, -2.56],
      [0.12 * r, 2.51],
    ]
  gate = gateFor(p.n, stars, points)
  W.populate(points, stars, gate)
  board.innerHTML = points.map((a, i) => '<div class="num at" id="n' + i + '"></div>').join('')
  hud.innerHTML =
    '<div class="corner left">' +
    bank() +
    '<div class="progress">' +
    ((p.n % 5) + 1) +
    ' / 5</div></div><div class="corner right">' +
    btn('pause', icon('pause'), 'circle') +
    '</div><div class="problem glass at" id="problem"></div><button id="goal" class="btn at wake hot"></button>' +
    btn('hint', icon('help') + 'ヒント', 'left action') +
    btn('back', icon('undo') + 'もどす', 'right action') +
    '<div class="prompt" id="instruction"></div>'
  $('pause').ariaLabel = 'おやすみ'
  on('pause', pause)
  on('hint', help)
  on('back', () => {
    if (phase === 'plan') {
      route.pop()
      sync()
    }
  })
  on('goal', launch)
  W.place($('goal'), 2.17, -3.3, 0.88)
  points.forEach(([x, z], i) => W.place($('n' + i), x, z, 2.52))
  refresh()
}
function refresh() {
  points.forEach((_, i) => {
    let pos = selected.indexOf(i),
      el = $('n' + i)
    el.className = 'num at' + (pos >= 0 ? ' sel' : '') + (guide.includes(i) ? ' guide' : '')
    el.innerHTML = q.values[i] + (pos < 0 ? '' : '<span class="mark">' + '✓' + '</span>')
  })
  const slots = Array.from(
    { length: q.count },
    (_, i) =>
      '<span class="slot ' +
      (selected[i] != null ? 'full' : '') +
      '">' +
      (selected[i] != null ? q.values[selected[i]] : '?') +
      '</span>',
  ).join(' + ')
  $('problem').innerHTML = [
    dots(q.answer) + ' = ' + slots,
    slots + ' = ' + q.answer,
    q.a + ' + ' + q.b + ' = ' + slots,
    q.a + ' − ' + q.b + ' = ' + slots,
  ][q.k]
  const ready = selected.length === q.count
  if (ready) $('problem').insertAdjacentHTML('beforeend', '<span class="check">？</span>')
  $('goal').innerHTML = ready ? 'とばす ' + icon('play') : 'すやすや'
  $('goal').className = 'btn at wake ' + (ready ? 'hot' : '')
  $('instruction').innerHTML = ready
    ? p.n % 3 === 1
      ? '★ も タッチ できるよ！'
      : 'ねている こへ とばそう！'
    : selected.length
      ? 'あと ' + (q.count - selected.length) + ' こ つなごう'
      : [
          q.answer > 20 ? '10 と まるで いくつ？' : 'まるの かずを タッチ',
          'あわせて ' + q.answer + ' に しよう',
          'あわせると いくつ？',
          'のこりは いくつ？',
        ][q.k]
  path = [W.start, ...route.map((i) => (i >= 0 ? points[i] : stars[-i - 1]))]
  if (ready) path.push(W.goal)
  const bonus = crosses(path, gate)
  W.path(path, selected, route, guide, bonus)
  if (ready && gate)
    $('instruction').textContent = bonus ? 'わっか せいこう！ ★ 2 ばい' : 'にじで わっかを とおすと ★ 2 ばい'
  if (!ready && route.some((i) => i < 0) && !selected.length)
    $('instruction').textContent = 'つぎは すうじを タッチ！'
  if (guide.length && !ready) $('instruction').textContent = 'ひかる こを タッチ！'
  $('back').style.visibility = route.length ? 'visible' : 'hidden'
}
function sync() {
  selected = route.filter((n) => n >= 0)
  refresh()
}
function select(i, dragging = false) {
  if (phase !== 'plan') return
  if (route.includes(i)) {
    if (dragging) return
    route.splice(route.indexOf(i), 1)
  } else {
    if (i >= 0 && selected.length === q.count) {
      if (dragging) return
      route.splice(route.indexOf(selected.at(-1)), 1)
    }
    route.push(i)
    tone(i < 0 ? 1020 : 387 + selected.length * 165, 0.12)
    W.burst(...(i >= 0 ? points[i] : stars[-i - 1]), 7)
  }
  sync()
}
function hit(x, y, first) {
  if (mode === 'title' && first && x > innerWidth * 0.54) {
    W.burst(W.W * 0.21, 1.24, 22, 2.9)
    tone(470, 0.29, 1250)
    return
  }
  if (mode === 'flight') {
    steer(x)
    return
  }
  if (phase !== 'plan' || mode !== 'play') return
  const [a, b] = W.at(x, y)
  if (Math.hypot(a, b + 3.76) < 1.32) {
    launch()
    drag = null
    return
  }
  const i = points.findIndex(
    ([u, v]) => Math.hypot(a - u, Math.max(0, Math.abs(b - (v - 0.98)) - 0.51)) < 1.02,
  )
  if (i >= 0) select(i, !first)
  else {
    const j = stars.findIndex(([u, v]) => Math.hypot(u - a, v - 0.34 - b) < 0.73)
    if (j >= 0) select(-j - 1, !first)
  }
}
function launch() {
  if (phase !== 'plan' || mode !== 'play') return
  if (selected.length !== q.count) {
    pop('あと ' + (q.count - selected.length) + ' こ！', 0, 2.75)
    return
  }
  drag = null
  phase = 'dash'
  got = []
  timer = 0
  dash = { i: 1, d: 0, ok: sum() === q.answer }
  if (!answered) {
    record(p, q, hinted ? 'help' : dash.ok ? 'ok' : 'miss')
    answered = q.recorded = true
  }
  if (!dash.ok) q.miss = ++miss
  save()
  $('instruction').hidden = true
  $('goal').hidden = true
  $('hint').hidden = $('back').hidden = true
  tone(200, 0.4, 950)
}
function move(dt) {
  let a = path[dash.i - 1],
    b = path[dash.i]
  let l = Math.hypot(b[0] - a[0], b[1] - a[1])
  dash.d += dt * 13.6
  let t = Math.min(1, dash.d / l)
  let x = a[0] + t * (b[0] - a[0]),
    z = a[1] + t * (b[1] - a[1])
  actor = { x, z, jump: 0.63 * Math.sin(t * Math.PI), running: true, bank: (-(b[0] - a[0]) / l) * 0.33 }
  stars.forEach(([u, v], i) => {
    if (!got.includes(i) && Math.hypot(x - u, z - v) < 1) {
      W.take(i)
      got.push(i)
      tone(1030, 0.21, 1550)
      W.burst(u, v, 8)
    }
  })
  if (t === 1) {
    W.burst(x, z, 12)
    tone(502, 0.17)
    dash.i++
    dash.d = 0
    if (dash.i === path.length) {
      actor = { x: 1.47, z: -2.14, awake: dash.ok }
      timer = 0
      phase = dash.ok ? 'win' : 'retry'
      if (dash.ok) {
        const prize = (2 + got.length) * (crosses(path, gate) ? 2 : 1)
        $('problem').querySelector('.check')?.remove()
        earn(prize)
        p.n++
        p.board = null
        p.flight = p.n % 5 === 0
        save()
        W.burst(...W.goal, 52)
        cheer()
        pop((crosses(path, gate) ? 'にじの ボーナス！' : 'おはよう！') + '  ★ +' + prize, 0, 0.74)
        $('instruction').hidden = false
        $('instruction').textContent =
          (q.k === 1
            ? selected.map((i) => q.values[i]).join(' + ')
            : q.k === 0
              ? 'まる'
              : q.a + (q.k === 2 ? ' + ' : ' − ') + q.b) +
          ' = ' +
          q.answer
      } else {
        tone(380, 0.33, 223)
        pop(q.k === 1 ? selected.map((i) => q.values[i]).join(' + ') + ' = ' + sum() : sum() + ' だね', 0, 1)
      }
    }
  }
}
function reset() {
  close()
  actor = {}
  phase = 'plan'
  selected = []
  route = route.filter((i) => i < 0)
  gate = gateFor(p.n, stars, points)
  W.populate(points, stars, gate)
  $('goal').hidden = $('instruction').hidden = $('hint').hidden = $('back').hidden = false
  refresh()
}
function scaffold(sol) {
  const { a, b, k, answer: n } = q
  if (k === 0)
    return [
      n >= 10 ? '10 の まとまりは いくつ？' : n >= 5 ? '5 こ と あと いくつ？' : 'ひとつずつ かぞえよう',
      dots(n),
    ]
  if (k === 1) {
    const terms = sol.map((i) => q.values[i])
    return [
      terms.length + ' つの グループで ' + n + ' こ',
      terms
        .map((v, i) => (i === 2 ? '<span class="purple">' + dots(v) + '</span>' : dots(v, i % 2 ? v : 0)))
        .join(' + '),
    ]
  }
  const op = k === 2 ? ' + ' : ' − '
  let tip = k === 2 ? 'ピンクに あおを たそう' : 'せんの ない まるを かぞえよう'
  let visual = k === 3 ? dots(a, 0, b) : dots(n, b)
  if (Math.max(a, n) > 20) {
    const tens = Math.floor(b / 10) * 10
    tip = tens && b % 10 ? a + op + tens + op + (b % 10) + ' = ？' : '10 の まとまりを つかおう'
    visual = dots(a) + op + dots(b)
  } else if (k === 2 && a < 10 && n > 10) {
    tip = a + ' + ' + (10 - a) + ' + ' + (n - 10) + ' = 10 + ' + (n - 10)
  } else if (k === 3 && a > 10 && n < 10) {
    tip = a + ' − ' + (a - 10) + ' − ' + (10 - n) + ' = 10 − ' + (10 - n)
  }
  return [tip, visual]
}
function help(wrong = false) {
  if (phase !== 'plan' && phase !== 'retry') return
  hinted = q.hinted = true
  save()
  const sol = solutions(q)[0],
    [tip, visual] = scaffold(sol)
  const title = wrong
    ? sum() + ' は ' + (sum() < q.answer ? 'すこし ちいさいよ' : 'すこし おおきいよ')
    : 'いっしょに かんがえよう'
  const eq = q.k < 2 ? '' : q.a + (q.k === 2 ? ' + ' : ' − ') + q.b + ' = ？'
  modal(
    '<h2>' +
      title +
      '</h2><p>' +
      eq +
      '</p><p>' +
      tip +
      '</p><div class="visual">' +
      visual +
      '</div><div class="row">' +
      btn('guide', 'おてほん') +
      btn('retry', 'やってみる', 'hot') +
      '</div>',
  )
  on('retry', reset)
  on('guide', () => {
    guide = sol
    reset()
    $('instruction').textContent = 'ひかる こを タッチ！'
  })
}
function pause() {
  modal(
    '<h2>' +
      island() +
      ' • ' +
      A.themes[(island() - 1) % 6][0] +
      '</h2><div class="stack">' +
      btn('return', 'つづける', 'hot') +
      btn('mute', p.sound ? 'おとを けす' : 'おとを だす') +
      btn('home', 'タイトルへ') +
      '</div>',
  )
  on('return', close)
  on('mute', () => {
    p.sound = !p.sound
    save()
    if (!p.sound) stop()
    else audio()
    pause()
  })
  on('home', title)
}
function stats() {
  const rows = p.tracks
    .map((t, i) => {
      const cnt = (k) => t.results.filter((r) => r.result === k).length
      return (
        '<tr><th>' +
        skills[i] +
        '</th><td>' +
        (t.total < 2 ? 'ためしちゅう' : levels[i][t.lv]) +
        '</td><td>' +
        cnt('ok') +
        '</td><td>' +
        cnt('help') +
        '</td><td>' +
        cnt('miss') +
        '</td></tr>'
      )
    })
    .join('')
  modal(
    '<h2>まなびの きろく</h2><p>さいきんの 10 もんまで • はじめの こたえ</p><table><tr><th></th><th>つぎの めやす</th><th>じぶんで</th><th>ヒント</th><th>やりなおし</th></tr>' +
      rows +
      '</table><p class="note">' +
      (volatile
        ? 'この たんまつでは ほぞん できません'
        : 'この ブラウザに ほぞん • クリア ' + p.n + ' もん') +
      '<br>しゅつだいの はんいは あそびながら かわります</p><div class="row">' +
      btn('mute', p.sound ? 'おとを けす' : 'おとを だす') +
      btn('return', 'もどる', 'hot') +
      '</div>',
  )
  on('return', close)
  on('mute', () => {
    p.sound = !p.sound
    save()
    if (!p.sound) stop()
    else audio()
    stats()
  })
}
const petName = (i) => A.names[i % 6] + ' ' + A.species[Math.floor(i / 6)]
const unlocked = () => Math.min(24, Math.floor(p.n / 5) - (p.flight ? 1 : 0))
let preview
const powers = ['ほしを ひろく ひろう', 'わっかが ひろく なる', 'はやく うごける', 'パワーが ながもち']
function skill() {
  return p.pal < 0 ? -1 : p.pal % 4
}
function room(tab = 0, index = tab ? p.pal : p.hat) {
  preview = { ...p, [tab ? 'pal' : 'hat']: index }
  show('room', preview)
  const owned = tab ? index < unlocked() : p.owns.includes(index)
  const price = tab ? 0 : A.prices[index]
  const cost = price - p.stars,
    current = (tab ? p.pal : p.hat) === index
  const lock = !owned && (tab || cost > 0)
  const label = current
    ? 'えらんで いるよ'
    : owned
      ? 'これに する'
      : tab
        ? index + 1 + ' つめの しま'
        : cost > 0
          ? 'あと ' + cost + ' こ'
          : icon('star') + price + ' で もらう'
  const name = tab ? (index < 0 ? 'ひとりで あそぶ' : petName(index)) : A.hats[index]
  hud.innerHTML =
    '<div class="corner left">' +
    bank() +
    '</div><div class="corner right">' +
    btn('home', 'もどる') +
    '</div><section class="closet panel at"><div class="row">' +
    btn('tab0', 'ぼうし', !tab ? 'cool' : '') +
    btn('tab1', 'なかま', tab ? 'cool' : '') +
    '</div><div class="row picker">' +
    btn('prev', '‹', 'circle') +
    '<span>' +
    name +
    '</span>' +
    btn('next', '›', 'circle') +
    '</div><p>' +
    (tab
      ? unlocked() + ' / 24' + (index < 0 ? '' : '<br><small>' + powers[index % 4] + '</small>')
      : index + 1 + ' / ' + A.hats.length) +
    '</p>' +
    btn('use', label, lock || current ? '' : 'hot') +
    '</section>'
  $('use').disabled = lock || current
  on('home', title)
  on('tab0', () => room())
  on('tab1', () => room(1))
  const change = (d) => room(tab, tab ? ((index + 1 + d + 25) % 25) - 1 : (index + d + 9) % 9)
  on('prev', () => change(-1))
  on('next', () => change(1))
  on('use', () => {
    if (!owned) {
      p.stars -= price
      p.owns.push(index)
    }
    if (tab) p.pal = index
    else p.hat = index
    save()
    room(tab, index)
    cheer()
    W.burst(-W.W * 0.23, 1, 35, 3)
  })
}
function reward() {
  const id = p.reward
  show('reward', { ...p, pal: id })
  cheer()
  W.burst(-W.W * 0.18, 1, 51, 2)
  hud.innerHTML =
    '<div class="corner left">' +
    bank() +
    '</div><section class="panel at closet"><h2>' +
    Math.floor(p.n / 5) +
    ' しまめ クリア！</h2><p>' +
    petName(id) +
    (p.n <= 120 ? ' が なかまに！' : ' と あそんだよ！') +
    '</p><p class="note">' +
    powers[id % 4] +
    '</p><p>' +
    icon('star') +
    ' ' +
    p.lastFlight +
    ' こ　ベスト ' +
    p.best +
    '</p><div class="stack">' +
    btn('go', 'いっしょに いく', 'hot') +
    btn('home', 'ひとやすみ') +
    '</div></section>'
  on('go', () => {
    p.pal = id
    p.reward = null
    save()
    newBoard()
  })
  on('home', () => {
    p.reward = null
    save()
    title()
  })
}
let race
function flight() {
  show('flight')
  race = { x: 0, to: 0, t: 0, n: 0, boost: 0, magnet: 0, combo: 0 }
  W.course(Math.floor(p.n / 5))
  hud.innerHTML =
    '<div class="corner left"><div class="meter">' +
    icon('star') +
    '<span id="score">0</span></div></div><div class="corner right">' +
    btn('pause', icon('pause'), 'circle') +
    '</div><div class="at gauge"><div id="fill"></div></div><div class="prompt" id="flymsg">ゆびを よこに うごかそう</div>'
  on('pause', pause)
  modal(
    '<h2>にじいろ フライト</h2><p>ゆびを うごかして ほしを とろう！</p><p>わっかを とおると パワーアップ！</p>' +
      (p.pal < 0 ? '' : '<p class="note">' + petName(p.pal) + ' • ' + powers[skill()] + '</p>') +
      '<div class="row">' +
      btn('fast', 'ダッシュ', 'hot') +
      btn('mag', 'じしゃく', 'cool') +
      '</div>',
  )
  for (let id of ['fast', 'mag'])
    on(id, () => {
      race.power = id
      close()
    })
}
function steer(x) {
  race.to = Math.min(5.3, Math.max(-5.3, (x / innerWidth - 0.5) * W.W))
}
function fly(dt) {
  const r = race
  r.t += dt
  r.boost -= dt
  r.magnet -= dt
  let delta = r.to - r.x
  r.x += Math.sign(delta) * Math.min(dt * (skill() === 2 ? 20 : 14), Math.abs(delta))
  actor = { x: r.x, z: 5.8, jump: 0.3 + 0.18 * Math.sin(r.t * 5), bank: delta * 0.15, running: true }
  const speed = r.boost > 0 ? 13 : 7.25 + Math.min(2, (island() - 2) * 0.25)
  const progress = W.scroll(
    dt,
    speed,
    r.x,
    r.magnet > 0,
    r.boost > 0,
    (type, x, z) => {
      if (type === 'ring') {
        if (r.power === 'fast') r.boost = skill() === 3 ? 4 : 2.8
        else r.magnet = skill() === 3 ? 5 : 3.7
        tone(330, 0.46, 1550)
        W.burst(x, z, 22)
        pop(r.power === 'fast' ? 'ダッシュ！' : 'じしゃく！', x, 3)
      } else {
        const stars = r.boost > 0 ? 3 : 1
        r.n += stars
        $('score').textContent = r.n
        tone(705 + (r.combo % 6) * 75, 0.17, 1250)
        W.burst(x, z, 6)
        if (++r.combo % 5 === 0) pop(r.combo + ' れんぞく！', x, 4)
      }
    },
    () => (r.combo = 0),
    skill(),
  )
  $('fill').style.width = progress * 100 + '%'
  $('flymsg').textContent =
    r.boost > 0
      ? 'ほしが 3 ばい！'
      : r.magnet > 0
        ? 'ほしを すいこむよ！'
        : r.t < 4
          ? 'ゆびを よこに うごかそう'
          : 'わっかを ねらおう！'
  if (progress >= 1) {
    p.lastFlight = r.n
    p.best = Math.max(p.best || 0, r.n)
    earn(r.n)
    p.reward = (Math.floor(p.n / 5) - 1) % 24
    p.flight = false
    save()
    reward()
  }
}
let lastSize = '',
  lost = false
function resize() {
  const size = innerWidth + 'x' + innerHeight + '@' + devicePixelRatio
  if (lastSize === size || lost) return
  lastSize = size
  drag = null
  W.resize()
  painted = false
  if (innerHeight >= innerWidth) {
    stop()
    return
  }
  if (!mode) return
  if (mode === 'play' && phase === 'win') {
    resume()
    return
  }
  if (mode === 'flight') {
    W.resizeFlight()
    return
  }
  W.build(mode, mode === 'room' ? preview : mode === 'reward' ? { ...p, pal: p.reward } : p, friend())
  if (mode === 'play' && phase !== 'win') {
    layout()
    if (phase !== 'plan') {
      $('goal').hidden = $('instruction').hidden = $('hint').hidden = $('back').hidden = true
      got.forEach(W.take)
    }
  }
}
$('scene').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  lost = true
  leave()
  $('fallback').hidden = false
})
$('scene').addEventListener('webglcontextrestored', () => {
  lost = false
  lastSize = ''
  $('fallback').hidden = true
  enter()
})
window.addEventListener('resize', resize)
window.visualViewport?.addEventListener('resize', resize)
function leave() {
  closed = true
  stop()
  drag = null
}
function enter() {
  if (!lost && !document.hidden) {
    closed = false
    resize()
  }
}
document.addEventListener('visibilitychange', () => (document.hidden ? leave() : enter()))
window.addEventListener('pagehide', leave)
window.addEventListener('pageshow', enter)
const app = $('app')
app.addEventListener(
  'touchstart',
  (e) => {
    const x = e.changedTouches[0].clientX
    if ((x < 24 || x > innerWidth - 24) && e.cancelable && !e.target.closest('button,a')) e.preventDefault()
  },
  { passive: false },
)
app.addEventListener(
  'touchmove',
  (e) => {
    if (e.cancelable) e.preventDefault()
  },
  { passive: false },
)
app.addEventListener('pointerdown', (e) => {
  audio()
  if (drag !== null || overlay.firstChild || e.target.closest('button,a') || innerHeight >= innerWidth) return
  drag = e.pointerId
  app.setPointerCapture(drag)
  hit(e.clientX, e.clientY, true)
})
app.addEventListener('pointermove', (e) => {
  if (drag === e.pointerId) hit(e.clientX, e.clientY, false)
})
for (let evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
  app.addEventListener(evt, (e) => {
    if (drag === e.pointerId) drag = null
  })
let last = 0,
  painted = false
function frame(now) {
  const dt = Math.min(0.065, (now - last) * 0.001)
  last = now
  if (!closed && innerWidth > innerHeight) {
    if (!overlay.firstChild) {
      timer += dt
      if (mode === 'play') {
        if (phase === 'dash') move(dt)
        else if (phase === 'win' && timer > 1.35) resume()
        else if (phase === 'retry' && timer > 0.46) {
          phase = 'retry'
          help(true)
        }
      }
      if (mode === 'flight') fly(dt)
    }
    if (!painted || !overlay.firstChild) W.draw(overlay.firstChild ? 0 : dt, actor)
    painted = true
  }
  requestAnimationFrame(frame)
}
lastSize = innerWidth + 'x' + innerHeight + '@' + devicePixelRatio
W.resize()
title()
$('fallback').hidden = true
requestAnimationFrame(frame)
