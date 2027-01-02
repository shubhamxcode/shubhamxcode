// The two live panels: GitHub contributions and Claude tokens.
import { C, svg, text } from './draw.mjs'
import { fillDays, prettyDate, skyline } from './skyline.mjs'

export function contributionsPanel(days, total) {
  const best = days.reduce((a, b) => (b.value > a.value ? b : a))
  const count = total.toLocaleString('en-US')
  const body =
    text(count, 38, 104, 92, C.lime, { face: 'display', track: -2 }) +
    text('contributions in the last year', 42, 140, 24, C.text) +
    text(`Busiest day: ${best.value} on ${prettyDate(best.date)}`, 42, 170, 19, C.muted) +
    skyline(days, {
      right: 976,
      bottom: 455,
      maxWidth: 950,
      maxTower: 150,
      hue: C.lime,
      label: (s, x, y, size) => text(s, x, y, size, C.muted),
    })
  return svg(1000, 500, body, { label: `3D skyline of ${count} GitHub contributions in the last year` })
}

export const short = (v) => {
  for (const [size, unit] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) {
    if (v >= size) return (v / size).toFixed(v / size >= 100 ? 0 : v / size >= 10 ? 1 : 2) + unit
  }
  return String(v)
}

/** data: { "YYYY-MM-DD": [input, output, cacheWrite, cacheRead] } */
export function tokensPanel(data) {
  const entries = Object.entries(data).sort(([a], [b]) => a.localeCompare(b))
  const sum = (i) => entries.reduce((t, [, v]) => t + v[i], 0)
  const [input, output, cacheWrite, cacheRead] = [0, 1, 2, 3].map(sum)
  const total = input + output + cacheWrite + cacheRead
  const perDay = entries.map(([date, v]) => ({ date, value: v.reduce((a, b) => a + b, 0) }))
  const best = perDay.reduce((a, b) => (b.value > a.value ? b : a))
  const days = fillDays(perDay, 5)

  const rows = [
    ['Written by Claude', output],
    ['Sent by me', input],
    ['Cached context', cacheWrite + cacheRead],
  ]
  let y = 250
  let legend = ''
  // The breakdown needs the left side, so it only shows while the skyline is short.
  const wide = days.length > 7 * 26
  if (!wide) {
    for (const [name, value] of rows) {
      legend += text(name, 42, y, 19, C.muted) + text(short(value), 300, y, 19, C.text, { anchor: 'end' })
      y += 32
    }
  }
  const body =
    text(short(total), 38, 104, 92, C.coral, { face: 'display', track: -2 }) +
    text('tokens burned with Claude Code', 42, 140, 24, C.text) +
    text(`Since ${prettyDate(entries[0][0], true)}. Biggest day: ${short(best.value)} on ${prettyDate(best.date)}`, 42, 170, 19, C.muted) +
    legend +
    skyline(days, {
      right: 976,
      bottom: wide ? 455 : 430,
      maxWidth: wide ? 950 : 600,
      maxTower: wide ? 150 : 180,
      hue: C.coral,
      label: (s, x, yy, size) => text(s, x, yy, size, C.muted),
    })
  return svg(1000, 500, body, { label: `3D skyline of ${short(total)} tokens used with Claude Code` })
}
