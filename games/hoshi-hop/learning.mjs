// Separate estimates keep a fluent counter from skipping early subtraction.
export const skills = ['かず', 'あわせる', 'たしざん', 'ひきざん']
export const levels = [
  ['3 まで', '5 まで', '10 まで', '15 まで', '20 まで', '10 の まとまり', '99 まで'],
  ['3 まで', '5 まで', '8 まで', '10 を つくる', '15 まで', '20 まで', '3 つの かず'],
  ...Array(2).fill(['3 まで', '5 まで', '10 まで', '10 と いくつ', '10 を こえる', '20 まで', '100 まで']),
]
const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const pick = (a) => a[int(0, a.length - 1)]
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = int(0, i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function profile() {
  return {
    n: 0,
    stars: 0,
    hat: 0,
    pal: -1,
    sound: true,
    owns: [0],
    tracks: skills.map(() => ({ lv: 1, results: [], total: 0, run: 0, due: 0, last: '' })),
  }
}
export function choose(p) {
  if (p.n < 4) return p.n
  const oldest = p.tracks.map((t, i) => ({ i, gap: p.n - (t.at || 0) })).sort((a, b) => b.gap - a.gap)[0]
  if (oldest.gap >= 6) return oldest.i
  const due = p.tracks
    .map((t, i) => ({ i, d: t.due }))
    .filter((t) => t.d && t.d <= p.n)
    .sort((a, b) => a.d - b.d)
  if (due.length) return due[0].i
  const recent = p.recent || []
  const weights = p.tracks.map((t, i) =>
    recent[0] === i
      ? 0
      : (i === 1 ? 2.3 : i === 0 && t.lv >= 3 ? 0.55 : 1) * (1 + Math.min(6, p.n - (t.at || 0)) * 0.3),
  )
  let r = Math.random() * weights.reduce((a, b) => a + b, 0)
  return weights.findIndex((w) => (r -= w) < 0)
}
// Count at most once per board. Help and retries never inflate independent success.
export function record(p, q, result) {
  const t = p.tracks[q.k]
  t.last = q.key
  t.results = [...t.results, { result, lv: q.lv }].slice(-10)
  t.total++
  t.at = p.n
  p.recent = [q.k, ...(p.recent || [])].slice(0, 3)
  t.due = result === 'ok' ? 0 : p.n + 2
  if (q.lv !== t.lv) return
  if (result === 'ok') {
    t.run = Math.max(0, t.run) + 1
    if (t.run >= (t.lv < 3 ? 2 : 3)) {
      t.lv = Math.min(6, t.lv + 1)
      t.run = 0
    }
  } else {
    t.run = Math.min(0, t.run) - 1
    if (t.run <= -2) {
      t.lv = Math.max(0, t.lv - 1)
      t.run = 0
    }
  }
}
export function solutions(q) {
  const paths = []
  function search(start, list, sum) {
    if (list.length === q.count) {
      if (sum === q.answer) paths.push(list)
      return
    }
    for (let i = start; i < q.values.length; i++) search(i + 1, [...list, i], sum + q.values[i])
  }
  search(0, [], 0)
  return paths
}
export function task(p, k = choose(p)) {
  const t = p.tracks[k]
  let lv = t.lv
  // Occasional consolidation of an earlier range.
  if (lv > 2 && t.total % 7 === 6 && !t.due) lv--
  let q
  for (let j = 0; j < 20; j++) {
    q = make(k, lv, p.n)
    if (t.last !== q.key) break
  }
  return q
}
function make(k, lv, n) {
  let a,
    b,
    answer,
    count = 1,
    min = 0,
    max,
    vals = []
  if (k === 0) {
    max = [3, 5, 10, 15, 20, 69, 99][lv]
    answer = int([1, 2, 4, 9, 11, 21, 40][lv], max)
    if (lv >= 5) vals.push(answer - 10)
  } else if (k === 1) {
    max = [3, 5, 8, 10, 15, 20, 25][lv]
    min = 1
    count = lv === 6 ? 3 : 2
    answer = lv === 3 ? 10 : int([2, 4, 5, 10, 9, 13, 12][lv], max)
    let rest = answer
    if (count === 3) {
      let c = int(1, 4)
      rest -= c
      vals.push(c)
    }
    let u = int(1, Math.floor(rest / 2))
    vals.push(u, rest - u)
    if (rest >= 4 && lv > 0) {
      let v = u === 1 ? 2 : u - 1
      vals.push(v, rest - v)
    }
  } else {
    max = [3, 5, 10, 20, 18, 20, 100][lv]
    let total = int([1, 3, 6, 11, 11, 11, 21][lv], max)
    let x = int(lv < 3 ? 0 : 1, total - 1)
    if (lv === 3) x = Math.random() < 0.5 ? 10 : total - 10
    if (lv === 4) x = int(total - 9, 9)
    if (lv === 6 && Math.random() < 0.45) {
      x = int(1, 8) * 10
      total = x + int(1, 10)
    }
    a = k === 2 ? x : total
    b = total - x
    answer = k === 2 ? total : x
    if (k === 3 && a !== answer) vals.push(a)
  }
  if (count === 1) vals.unshift(answer)
  let size = k === 1 ? (lv === 0 ? 3 : lv === 1 ? 4 : 5) : n < 3 || lv < 2 ? 3 : lv < 5 ? 4 : 5
  const near = shuffle([-1, 1, 2, -2, 10, -10, 3, -3]).map((d) => answer + d)
  for (const v of near) {
    if (vals.length >= size || count > 1) break
    if (v >= min && v <= max && !vals.includes(v)) vals.push(v)
  }
  const pool = shuffle(Array.from({ length: max - min + 1 }, (_, i) => min + i))
  for (const v of pool) if (vals.length < size && !vals.includes(v)) vals.push(v)
  const values = shuffle(vals)
  return {
    k,
    lv,
    a,
    b,
    answer,
    count,
    values,
    key: [answer, a, b, ...(count > 1 ? [...values].sort() : [])].join('/'),
  }
}

// Rebuild known fields only. A damaged round should never cost the player a collection.
export function restore(saved) {
  const p = profile()
  if (!saved || typeof saved !== 'object') return p
  const valid = (i, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(i) && i >= 0 && i <= max
  for (const k of ['n', 'stars', 'best', 'lastFlight']) if (valid(saved[k])) p[k] = saved[k]
  if (saved.sound === false) p.sound = false
  if (Array.isArray(saved.owns)) p.owns = [...new Set([0, ...saved.owns.filter((i) => valid(i, 8))])]
  if (p.owns.includes(saved.hat)) p.hat = saved.hat
  if (valid(saved.pal, 23) && saved.pal < Math.floor(p.n / 5)) p.pal = saved.pal
  p.flight = p.n > 0 && p.n % 5 === 0 && saved.flight === true
  if (!p.flight && p.n > 0 && p.n % 5 === 0 && saved.reward === (p.n / 5 - 1) % 24) p.reward = saved.reward
  p.tracks.forEach((t, i) => {
    const s = saved.tracks?.[i]
    if (!s) return
    if (valid(s.lv, 6)) t.lv = s.lv
    if (valid(s.total)) t.total = s.total
    if (valid(s.at, p.n)) t.at = s.at
    if (valid(s.due, p.n + 2)) t.due = s.due
    if (Number.isInteger(s.run) && Math.abs(s.run) <= 3) t.run = s.run
    if (typeof s.last === 'string') t.last = s.last
    if (Array.isArray(s.results))
      t.results = s.results
        .filter((r) => valid(r?.lv, 6) && ['miss', 'ok', 'help'].includes(r.result))
        .slice(-10)
  })
  if (Array.isArray(saved.recent)) p.recent = saved.recent.filter((i) => valid(i, 3)).slice(0, 3)
  const q = saved.board
  if (
    !p.flight &&
    p.reward == null &&
    q &&
    valid(q.k, 3) &&
    valid(q.lv, 6) &&
    valid(q.answer, 100) &&
    Array.isArray(q.values) &&
    q.values.length >= 3 &&
    q.values.length <= 5 &&
    q.values.every((v) => valid(v, 100)) &&
    q.count === (q.k === 1 ? (q.lv === 6 ? 3 : 2) : 1) &&
    (q.k < 2 || (valid(q.a, 100) && valid(q.b, 100) && q.a + (q.k === 2 ? q.b : -q.b) === q.answer)) &&
    solutions(q).length
  ) {
    p.board = {
      k: q.k,
      lv: q.lv,
      answer: q.answer,
      count: q.count,
      a: q.a,
      b: q.b,
      values: q.values,
      key: typeof q.key === 'string' ? q.key : '',
      recorded: q.recorded === true,
      hinted: q.hinted === true,
      miss: valid(q.miss) ? q.miss : 0,
    }
  }
  return p
}
