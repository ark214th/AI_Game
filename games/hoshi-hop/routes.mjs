export function distance(a, b, [x, y]) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y)
}
export function crosses(path, g) {
  return !!g && path.some((p, i) => i > 0 && distance(path[i - 1], p, g) < 0.59)
}
// A gate is always reachable between two optional stars. Avoid hiding it under a number.
export function gateFor(n, stars, points) {
  if (n < 5) return null
  let options = []
  for (let i = 0; i < 3; i++)
    for (let j of [0.5, 0.33, 0.67]) {
      let a = stars[i],
        b = stars[(i + 1) % 3],
        g = a.map((x, k) => x * j + b[k] * (1 - j))
      const clearance = Math.min(
        ...[...stars, ...points, ...points.map(([x, z]) => [x, z - 1.5]), [0, 4.35], [0, -3.04]].map(
          ([x, z]) => Math.hypot(g[0] - x, g[1] - z),
        ),
      )
      options.push({ g, clearance })
    }
  options.sort((a, b) => b.clearance - a.clearance)
  const choices = options.filter((o) => o.clearance >= 1.34)
  return (choices.length ? choices[n % choices.length] : options[0]).g
}
