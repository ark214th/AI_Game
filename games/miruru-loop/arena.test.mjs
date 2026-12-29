import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Arena, closure, inside } from './arena.mjs'

function step(g, sec) {
  for (let i = 0; i < sec * 90; i++) g.step(1 / 90)
}
function ring(g, x, y, w, h = w, turn = 1) {
  for (let i = 0; i <= 45; i++) {
    const a = 1.57 + (turn * 2 * Math.PI * i) / 45
    g[i ? 'move' : 'down'](x + w * Math.cos(a), y + h * Math.sin(a))
  }
  g.up()
  step(g, 0.9)
}

test('a whole gesture between two frames still catches the pair and reverses the chase', () => {
  for (const w of [800, 1300]) {
    const g = new Arena(w, 'mix')
    step(g, 10)
    assert.equal(g.time, 60)
    ring(g, w * 0.29, 301, 135, 110)
    assert.equal(g.round, 1)
    assert(g.fever)
    assert(g.swept > 0)
    assert(g.score > 310)
    const target = g.foes[0]
    g.down(target.x, target.y)
    g.up()
    step(g, 1.15)
    assert(g.caught >= 1)
    assert.equal(g.hits, 0)
  }
})
test('short release gaps are forgiven, a swipe or an empty loop is not a catch', () => {
  const g = new Arena(800, 'practice')
  assert.equal(
    closure(
      Array.from({ length: 70 }, (_, i) => ({ x: i * 7, y: 200 })),
      true,
    ),
    null,
  )
  ring(g, 450, 174, 48)
  assert.equal(g.round, 0)
  ring(g, 158, 297, 60, 64, -1)
  assert.equal(g.round, 0)
  assert.equal(g.errors, 1)
  ring(g, 568, 175, 62, 64, -0.9)
  assert.equal(g.round, 1)
  assert.equal(g.time, 60)
})
test('tag mode accepts the answer on contact and a bad choice can be corrected', () => {
  const g = new Arena(800, 'tag')
  const a = g.jellies.find((j) => j.v !== g.goal)
  g.down(a.x, a.y)
  g.up()
  step(g, 0.8)
  assert.equal(g.round, 0)
  assert(g.errors > 0)
  for (const wrong of g.jellies) if (wrong.v !== g.goal) wrong.bounce = 2
  const b = g.jellies.find((j) => j.v === g.goal)
  g.down(b.x, b.y)
  g.up()
  step(g, 0.9)
  assert.equal(g.round, 1)
})
test('reflow keeps the round, drops the old input and keeps a playable pair', () => {
  const g = new Arena(1300, 'mix')
  g.down(300, 200)
  g.move(130, 220)
  step(g, 0.14)
  g.resize(800)
  assert.equal(g.trail.length, 0)
  assert.equal(g.queue.length, 0)
  assert.equal(g.held, false)
  ring(g, 232, 302, 135, 100)
  assert.equal(g.round, 1)
})
test('later formations offer a close pair and, on even rounds, an alternate triple', () => {
  const g = new Arena(800, 'mix')
  for (let n = 2; n <= 30; n++) {
    g.round = n
    g.wave()
    const [a, b, ...rest] = g.jellies
    assert.equal(a.v + b.v, g.goal)
    assert.ok(g.foes.length > 0)
    if (n % 2 === 0) assert.equal(rest[0].v + rest[1].v + rest[2].v, g.goal)
  }
})
test('drawing around a foe is worth more than getting the same sum alone', () => {
  const score = (count) => {
    const g = new Arena(800, 'mix')
    g.foes = [
      { x: 670, y: 370 },
      ...Array.from({ length: count }, (_, i) => ({ x: 200 + 50 * i, y: 275 })),
    ]
    const loop = [
      { x: 95, y: 205 },
      { x: 365, y: 205 },
      { x: 365, y: 395 },
      { x: 95, y: 395 },
    ]
    assert(inside(g.jellies[0], loop))
    g.close(loop)
    assert.equal(g.swept, count)
    return g.score
  }
  assert(score(2) - score(1) > score(1) - score(0))
})
test('stopping after the first touch ends the run, never earns points or an automatic clear', () => {
  const g = new Arena(800, 'mix')
  g.down(400, 400)
  g.up()
  step(g, 65)
  assert(g.ended)
  assert(g.hits > 0)
  assert.equal(g.score, 0)
  assert.equal(g.time, 0)
})

test('ribbon follows finger speed, not catch-up, and holds its peak through braking', () => {
  for (const [mode, base] of [['mix', 1110], ['practice', 1290]]) {
    const g = new Arena(800, mode)
    g.down(65, 245, 0)
    assert.equal(g.maxInk, base * 1.08)
    for (let i = 1; i <= 30; i++) g.move(65 + i * 18, 245, i * 10)
    assert.equal(g.maxInk, base * 1.2)
    g.move(625, 245, 1300)
    assert.equal(g.maxInk, base * 1.2)
    g.up()
    step(g, 1)
    g.down(700, 230, 2500)
    g.move(650, 230, 2900)
    assert.equal(g.maxInk, base * 1.08)
  }
})

test('a wide circle closes before lift, even with a slow final quarter', () => {
  for (const hz of [30, 60, 120]) {
    const g = new Arena(800, 'mix')
    let ms = 0
    for (let i = 0; i <= hz && !g.round; i++) {
      const angle = 2 * Math.PI * i / hz
      const delta = (i < hz * 0.75 ? 850 : 3000) / hz
      ms += delta
      g[i ? 'move' : 'down'](264 + 205 * Math.cos(angle), 340 + 205 * Math.sin(angle), ms)
      step(g, delta / 1000)
    }
    step(g, 0.2)
    assert.equal(g.round, 1)
  }
})
