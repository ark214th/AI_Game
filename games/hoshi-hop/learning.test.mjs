import { test } from 'node:test'
import assert from 'node:assert/strict'
import { profile, task, solutions, record, choose } from './learning.mjs'
test('all boards solvable, no negative answers, bounded distractors', () => {
  for (let k = 0; k <= 3; k++)
    for (let l = 0; l <= 6; l++) {
      const p = profile()
      p.n = 20
      p.tracks[k].lv = l
      for (let i = 0; i < 500; i++) {
        const q = task(p, k)
        assert(solutions(q).length > 0)
        assert(q.values.length >= 3 && q.values.length <= 5)
        assert(q.values.every((v) => v >= 0 && v <= 100))
        if (k === 2) assert.equal(q.a + q.b, q.answer)
        if (k === 3) assert.equal(q.a - q.b, q.answer)
      }
    }
})
test('promote steadily and revisit a missed skill, separately', () => {
  const p = profile()
  for (let i = 0; i < 60; i++) {
    const q = task(p)
    record(p, q, q.k === 3 ? 'help' : 'ok')
    p.n++
  }
  assert.equal(p.tracks[3].lv, 0)
  assert(p.tracks[2].lv > 2)
  assert(p.tracks.every((t) => t.total >= 4))
  assert(choose(p) >= 0)
})
test('repeated misses cannot starve other tracks', () => {
  for (let i = 0; i < 50; i++) {
    const p = profile()
    while (p.n < 100) {
      const q = task(p)
      record(p, q, q.k < 2 ? 'miss' : 'ok')
      p.n++
    }
    assert(p.tracks.every((t) => t.total >= 15))
  }
})
import { restore } from './learning.mjs'
test('corrupt board recovery preserves earned items and bounded tracks', () => {
  const p = restore({
    n: 12,
    tracks: [null, { lv: 13 }],
    stars: 85,
    owns: [0, 1, 83],
    hat: 1,
    board: { k: 1, lv: 1, count: 2, answer: 8, values: [1, 1, 1] },
  })
  assert(!p.board)
  assert.equal(p.hat, 1)
  assert.equal(p.stars, 85)
  assert.deepEqual(p.owns, [0, 1])
  assert.equal(p.tracks.length, 4)
  assert(solutions(task(p)).length)
})
test('reload keeps a recorded retry, flight, or reward and no duplicate rounds', () => {
  const p = profile()
  p.n = 5
  p.board = task(p)
  p.board.recorded = true
  p.board.hinted = true
  const load = () => restore(JSON.parse(JSON.stringify(p)))
  assert(load().board.recorded && load().board.hinted)
  p.flight = true
  assert(!load().board && load().flight)
  p.flight = false
  p.reward = 0
  assert.equal(load().reward, 0)
  assert(!load().board)
})
import { crosses, gateFor } from './routes.mjs'
test('optional gate is reachable and only awards actual crossings', () => {
  const stars = [
    [-3, 3],
    [3, 3],
    [0, -1],
  ]
  for (let i = 5; i < 100; i++) {
    const gate = gateFor(i, stars, [[0, 0.68]])
    assert(crosses([...stars, stars[0]], gate))
    assert(
      !crosses(
        [
          [10, 1],
          [11, 2],
        ],
        gate,
      ),
    )
  }
})
