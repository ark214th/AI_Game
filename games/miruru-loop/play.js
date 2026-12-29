import { Arena, clamp } from './arena.mjs'
import { Painter, ribbonColors } from './paint.js'

const $ = (id) => document.getElementById(id)
const stage = $('game'),
  field = $('field'),
  panel = $('dialog'),
  view = new Painter(field)
const fmt = (n) => n.toLocaleString('en-US')
const icons = {
  pause: '<path d="M5 4h5v16H5zM14 4h5v16h-5z"/>',
  start: '<path d="M4 4Q4 1 7 3L21 11Q23 12 21 13L7 21Q4 23 4 20Z"/>',
  star: '<path d="M12 1l3.5 6.6 7.5 1.2-5.5 5.4 1.3 7.4-6.8-3.5-6.8 3.5 1.3-7.4L1 8.8l7.5-1.2Z" stroke="#fff5bd" stroke-width="1.4" stroke-linejoin="round"/>',
  watch:
    '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8v5l3 1M10 1.5h4"/></g>',
  practice:
    '<path d="M3 20C19 17 27 4 14 4S-2 20 21 20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  tag: '<path d="M12 1L3 14H10L8 23L21 9H14L17 1Z"/>',
  on: '<path d="M2 9H6L12 4V20L6 15H2Z"/><path d="M15 8Q19 12 15 16M18 4Q25 12 18 20" stroke="currentColor" stroke-width="2.4" fill="none"/>',
  off: '<path d="M2 9H6L12 4V20L6 15H2Z"/><path d="M15 9l7 7m-7 0 7-7" stroke="currentColor" stroke-width="2.5"/>',
}
const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[k] + '</svg>'
for (const k of ['star', 'watch', 'start', 'pause', 'practice', 'tag'])
  $(k).insertAdjacentHTML('afterbegin', icon(k))
$('letters').innerHTML = [...'にじぐるっ！']
  .map(
    (v, i) =>
      '<i data-t="' +
      v +
      '" style="--f:' +
      ['#f95288', '#ff8a37', '#eda316', '#07bda9', '#6485fa', '#ed4d89'][i] +
      ';--a:' +
      [-9, 6, -5, 6, -6, 11][i] +
      'deg;--delay:-' +
      (2.9 - i * 0.12) +
      's">' +
      v +
      '</i>',
  )
  .join('')
function store(k, v) {
  try {
    localStorage.setItem('miruru-ring-' + k, v)
  } catch {}
}
function read(k) {
  try {
    return localStorage.getItem('miruru-ring-' + k)
  } catch {
    return null
  }
}
let audio = null,
  sound = read('sound') !== 'off'
function speaker() {
  $('audio').innerHTML = icon(sound ? 'on' : 'off')
  $('audio').setAttribute('aria-pressed', String(sound))
}
function silence() {
  const a = audio
  audio = null
  if (a && a.state !== 'closed') a.close().catch(() => {})
}
function wake() {
  if (!sound || document.hidden || portrait) return
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
  } catch {}
}
function chirp(a, b, d = 0.13, volume = 0.065, wait = 0, type = 'sine') {
  if (!audio || !sound || document.hidden) return
  const now = audio.currentTime + wait,
    o = audio.createOscillator(),
    gain = audio.createGain()
  o.type = type
  o.frequency.setValueAtTime(a, now)
  o.frequency.exponentialRampToValueAtTime(b, now + d)
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.009)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.035)
  o.connect(gain)
  gain.connect(audio.destination)
  o.start(now)
  o.stop(now + d + 0.05)
}
let game = null,
  mode = 'mix',
  paused = false,
  dialog = '',
  portrait = false
let w = 900,
  scale = 1,
  time = 0,
  pointer = null,
  last = performance.now(),
  shake = 0,
  rest = 0
let fx = [],
  tip = '',
  until = 0,
  stageRect = null
function particle(kind, p, life, params = {}) {
  fx.push({ kind, x: p.x, y: p.y, age: 0, vx: 0, vy: 0, gravity: 0, life, ...params })
}
function spray(p, n, speed = 280) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + Math.random(),
      r = (0.37 + Math.random() * 0.72) * speed
    particle('star', p, 0.35 + Math.random() * 0.38, {
      vx: Math.sin(a) * r,
      vy: Math.cos(a) * r - 75,
      gravity: 350,
      rot: a,
      size: 5 + Math.random() * 10,
      color: ribbonColors[i % 6],
      sides: i % 2 ? 4 : 5,
    })
  }
}
function text(p, s, color = '#fff09a', size = 25, life = 0.84) {
  particle('text', p, life, { text: s, color, size, vy: -50, y: p.y - 29 })
}
function burst(p, color, size = 85) {
  particle('wave', p, 0.38, { size, color })
}
function say(s, duration) {
  tip = s
  until = time + duration
}
function event(name, p, d = {}) {
  switch (name) {
    case 'wave':
      until = 0
      fx = fx.filter((p) => p.kind !== 'text')
      if (game?.round) chirp(320, 740, 0.23, 0.042)
      break
    case 'wrong': {
      const delta = game.goal - d.sum
      if (d.loop) particle('loop', p, 0.28, { loop: d.loop, edge: '#ff8587', color: '#ff717741' })
      text(
        p,
        d.sum +
          '　' +
          (delta > 0 ? 'あと ' + delta + '！' : -delta + ' おおい！') +
          (game.touch ? '  −1びょう' : ''),
        '#ffb7bd',
        22,
      )
      chirp(347, 140, 0.21, 0.08, 0, 'triangle')
      break
    }
    case 'empty':
    case 'open':
      if (game.round < 2)
        say(name === 'empty' ? 'すうじを なかに いれてね' : 'にじの しっぽに もどってね！', 1.45)
      chirp(420, 300, 0.1, 0.04)
      break
    case 'win': {
      const multi = d.caught.length > 1,
        count = d.swept.length
      if (d.loop) particle('loop', p, 0.32, { loop: d.loop, edge: '#fffcc7', color: '#ffed8888' })
      for (const j of d.caught)
        particle('ghost', j, 0.28, { jelly: j, vx: (p.x - j.x) * 3.5, vy: (p.y - j.y) * 3.5 })
      for (const f of d.swept) {
        spray(f, 10)
        particle('ghost', f, 0.28, { vx: (p.x - f.x) * 3.5, vy: (p.y - f.y) * 3.5 })
      }
      burst(p, '#fff3a5', 155)
      spray(p, count ? 38 : 22)
      let caption = count
        ? count + 'ひき まきこみ！'
        : multi
          ? d.caught.map((j) => j.v).join(' + ') + ' = ' + game.goal + '！'
          : 'ぴったり！'
      text(p, caption + '  +' + d.pts, '#fff690', 27, 1.02)
      shake = count ? 5.6 : 2.9
      chirp(240, 1180, 0.23, 0.12, 0, 'triangle')
      chirp(740, 1750, 0.35, 0.08, 0.055)
      chirp(1690, 2230, 0.21, 0.033, 0.15)
      break
    }
    case 'pop':
      shake = 3
      burst(p, '#ffe681')
      spray(p, 14)
      text(p, (d.chain > 1 ? d.chain + 'れんぞく ' : '') + '+' + d.pts)
      chirp(475 + d.chain * 145, 1400 + d.chain * 173, 0.18, 0.09)
      break
    case 'all':
      spray(p, 27)
      shake = 5
      text({ x: w / 2, y: p.y < 340 ? 425 : 253 }, 'ぜんぶ ゲット！ +400', '#fff7ad', 38, 0.81)
      chirp(255, 990, 0.26, 0.14, 0, 'triangle')
      chirp(890, 2612, 0.35, 0.08, 0.11)
      break
    case 'hit':
      shake = 7
      burst(p, '#ff89a7')
      text(p, '−2 びょう', '#ffafba', 27)
      chirp(192, 54, 0.27, 0.17, 0, 'triangle')
      break
    case 'snag':
      burst(p, '#fff481', 41)
      chirp(700, 1200, 0.1, 0.064)
      break
    case 'warn':
      chirp(380, 570, 0.13, 0.04)
      break
    case 'dash':
      chirp(300, 110, 0.18, 0.034, 0, 'triangle')
      break
    case 'end':
      pointer = null
      rest = 0.7
      chirp(670, 270, 0.4, 0.07)
      break
  }
}
function run(which) {
  dialog = ''
  mode = which
  paused = false
  panel.hidden = true
  $('hud').hidden = false
  $('title').hidden = true
  pointer = null
  fx = []
  shake = rest = 0
  game = new Arena(w, which, event)
  updateHUD()
}
function home() {
  if (portrait) return
  paused = false
  pointer = null
  game = null
  panel.hidden = true
  dialog = ''
  fx = []
  shake = 0
  $('title').hidden = false
  $('hud').hidden = true
}
function modal(type, html) {
  dialog = type
  panel.hidden = false
  panel.innerHTML = '<div class="panel">' + html + '</div>'
}
function pause() {
  if (!game || game.ended || paused) return
  paused = true
  game.cancel()
  pointer = null
  silence()
  modal(
    'pause',
    '<h2>ひとやすみ</h2><p>' +
      instructions() +
      '</p><footer><button id="home">タイトル</button><button id="restart">やりなおす</button><button id="resume" class="pink">つづける</button></footer>',
  )
}
function instructions() {
  return game.touch
    ? 'こたえの こに ぶつかろう！<br>ひかったら おにを おいかけて！'
    : game.solo
      ? 'すうじを にじで ぐるっと かこもう。<br>ふたつ いじょうなら たしざんだよ！'
      : 'すうじを あわせて にじで かこもう！<br>おにも いっしょに かこむと ボーナス！<br>ひかったら のこりの おにに たいあたり！'
}
function result() {
  const best = Number(read(mode)) || 0,
    record = game.score > best
  if (record) store(mode, game.score)
  const info = game.solo
    ? '５かい せいこう！'
    : (game.touch ? 'タッチ ' : 'にじのわ ') +
      game.round +
      'かい　おに ' +
      (game.swept + game.caught) +
      'ひき'
  const detail = game.solo
    ? ''
    : (game.touch ? '' : 'まきこみ ' + game.swept + 'ひき　') + 'ぶつかった ' + game.hits + 'かい'
  modal(
    'result',
    '<h2>' +
      (game.solo ? 'やったね！' : 'タイムアップ！') +
      '</h2><div class="big">' +
      fmt(game.score) +
      ' てん</div><div class="best">' +
      (record ? 'ベストこうしん！' : 'ベスト　' + fmt(best)) +
      '</div><p>' +
      info +
      '<br>' +
      detail +
      '</p><footer><button id="home">タイトル</button><button id="restart" class="pink">もういっかい</button></footer>',
  )
  if (record) chirp(530, 1920, 0.5, 0.085)
}
function updateHUD() {
  const g = game
  const set = (el, s) => {
    if (el.textContent !== s) el.textContent = s
  }
  set($('score'), fmt(g.score))
  set($('time'), g.solo ? g.round + '/5' : String(Math.max(0, Math.ceil(g.time))))
  $('watch').hidden = g.solo
  $('clock').classList.toggle('low', g.last)
  const task = $('task')
  task.classList.toggle('boost', g.fever || g.clear > 0)
  const phase = g.fever || g.clear > 0
  set(
    task.firstElementChild,
    g.clear > 0
      ? g.solo
        ? 'ぴったり！'
        : 'ぜんぶ ゲット！'
      : g.fever
        ? 'おいかけよう！'
        : g.touch
          ? g.ask
          : String(g.goal),
  )
  set(
    task.lastElementChild,
    phase ? (g.fever ? (Math.ceil(g.power * 10) / 10).toFixed(1) : '') : g.touch ? '' : 'を かこもう',
  )
  const label = !g.active
    ? g.touch
      ? 'ゆびで はしって　こたえに タッチ！'
      : 'ゆびで ぐるっと！　2 と 3 でも いいよ'
    : g.fever
      ? 'にげる おにを なぞって タッチ！'
      : time < until
        ? tip
        : g.clear > 0
          ? ''
          : g.touch
            ? g.round === 0
              ? 'おにを よけて　こたえに タッチ！'
              : ''
            : g.errors >= 2 && !g.held
              ? 'ひかる わを なぞろう！'
              : g.round === 0 && g.age < 6
                ? 'にじの しっぽに つなげよう！'
                : g.round === 1 && !g.solo && g.age < 3.1
                  ? 'おにも いっしょに かこむと ボーナス！'
                  : g.round === 2 && !g.solo && g.age < 2.6
                    ? 'あかい やじるしに きをつけて！'
                    : ''
  const nearBottom =
    g.active && (g.hero.y > 500 || g.foes.some((f) => f.y > 512 && Math.abs(f.x - w / 2) < 210))
  $('sub').style.opacity = label && !nearBottom ? '1' : '0'
  if (label) set($('sub').firstElementChild, label)
}
function fit() {
  const safe = getComputedStyle($('safe'))
  const x = Math.max(parseFloat(safe.paddingLeft), parseFloat(safe.paddingRight))
  const top = parseFloat(safe.paddingTop),
    bottom = parseFloat(safe.paddingBottom)
  const width = innerWidth - 2 * x,
    height = innerHeight - top - bottom
  const was = portrait
  portrait = innerWidth <= innerHeight
  $('rotate').hidden = !portrait
  if (portrait) {
    pause()
    silence()
    return
  }
  w = clamp((width * 600) / height, 760, 1360)
  scale = Math.min(height / 600, width / w)
  stage.style.cssText =
    'left:' +
    (innerWidth - w * scale) / 2 +
    'px;top:' +
    (top + (height - 600 * scale) / 2) +
    'px;width:' +
    w * scale +
    'px;height:' +
    600 * scale +
    'px;--unit:' +
    scale +
    'px'
  view.resize(w, scale * devicePixelRatio)
  stageRect = stage.getBoundingClientRect()
  pointer = null
  game?.resize(w)
  if (was) fx = []
}
const points = (e) => [(e.clientX - stageRect.left) / scale, (e.clientY - stageRect.top) / scale, e.timeStamp]
field.addEventListener('pointerdown', (e) => {
  if (!game || paused || portrait || game.ended || game.clear > 0 || pointer !== null || e.button !== 0)
    return
  e.preventDefault()
  wake()
  pointer = e.pointerId
  field.setPointerCapture(pointer)
  game.down(...points(e))
  if (game.drawing) chirp(470, 630, 0.045, 0.022)
})
field.addEventListener('pointermove', (e) => {
  if (e.pointerId !== pointer) return
  const events = e.getCoalescedEvents?.()
  if (events?.length) for (const v of events) game.move(...points(v))
  else game.move(...points(e))
})
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture'])
  field.addEventListener(eventName, (e) => {
    if (e.pointerId !== pointer) return
    pointer = null
    if (eventName === 'pointerup') {
      game.move(...points(e))
      game.up()
    } else game.cancel()
  })
for (const n of ['touchstart', 'touchmove'])
  document.addEventListener(
    n,
    (e) => {
      if (e.cancelable && (n === 'touchmove' || !e.target.closest('button') || e.touches.length > 1))
        e.preventDefault()
    },
    { passive: false },
  )
document.addEventListener('click', (e) => {
  const id = e.target.closest('button')?.id
  if (!id || portrait) return
  if (id === 'audio') {
    sound = !sound
    store('sound', sound ? 'on' : 'off')
    speaker()
    if (!sound) {
      silence()
      return
    }
  }
  wake()
  chirp(455, 890, 0.106)
  if (id === 'start') run('mix')
  if (id === 'tag' || id === 'practice') run(id)
  if (id === 'restart') run(mode)
  if (id === 'home') home()
  if (id === 'help')
    modal(
      'help',
      '<h2>あそびかた</h2><p><em>ゆびで ミルルを うごかそう！</em><br>おにから にげながら すうじを かこもう。<br>５ なら、５ ひとつでも ２ と ３ でも オッケー！</p><p>おにを にじに ひっかけて まきこもう！<br>ひかったら おにを おいかけて タッチ！<br>ぜんぶ つかまえると さらに ＋400 てん！</p><footer><button id="home" class="pink">わかった！</button></footer>',
    )
  if (id === 'pause') pause()
  if (id === 'resume') {
    paused = false
    panel.hidden = true
    dialog = ''
    last = performance.now()
  }
})
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (paused) $('resume').click()
    else if (dialog === 'help') home()
    else pause()
  }
})
function leave() {
  pause()
  silence()
}
window.addEventListener('resize', fit)
window.visualViewport?.addEventListener('resize', fit)
window.addEventListener('pagehide', leave)
window.addEventListener('pageshow', fit)
window.addEventListener('blur', leave)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leave()
  else fit()
})
function frame(now) {
  const dt = clamp((now - last) * 0.001, 0, 0.09)
  last = now
  if (!portrait && !document.hidden) {
    if (!paused && !dialog) {
      time += dt
      shake *= Math.exp(-dt * 12)
      if (game) {
        if (!game.ended) {
          for (let rem = dt; rem > 0.000001; rem -= 1 / 90) game.step(Math.min(1 / 90, rem))
          if (game.running && Math.random() < 0.55)
            particle('dust', game.hero, 0.25, {
              color: game.fever ? '#fff187' : '#edfcff',
              size: Math.random() * 5 + 2,
              vy: randY(),
            })
        } else if ((rest -= dt) <= 0) result()
        updateHUD()
      }
      for (const p of fx) {
        p.age += dt
        p.x += dt * p.vx
        p.y += dt * p.vy
        p.vy += p.gravity * dt
      }
      fx = fx.filter((p) => p.age < p.life)
    }
    view.render(game, time, !game, shake)
    view.fx(fx, w)
  }
  requestAnimationFrame(frame)
}
function randY() {
  return Math.random() * 40 - 20
}
fit()
speaker()
requestAnimationFrame(frame)
