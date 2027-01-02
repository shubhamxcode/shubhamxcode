// Turns a list of days into a 3D skyline: one tower per day, seven rows for the week.
import { C, mix, n, poly, pts } from './draw.mjs'

const DAY = 86400000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const utc = (date) => new Date(`${date}T00:00:00Z`)

export const prettyDate = (date, year = false) => {
  const d = utc(date)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}${year ? `, ${d.getUTCFullYear()}` : ''}`
}

/** Fill the gaps so every date from first to last is present. */
export function fillDays(days, minWeeks = 1) {
  const known = new Map(days.map((d) => [d.date, d.value]))
  const sorted = [...known.keys()].sort()
  const last = utc(sorted.at(-1))
  let first = utc(sorted[0])
  const wanted = new Date(last - (minWeeks * 7 - 1) * DAY)
  if (wanted < first) first = wanted
  const out = []
  for (let t = +first; t <= +last; t += DAY) {
    const date = new Date(t).toISOString().slice(0, 10)
    out.push({ date, value: known.get(date) ?? 0 })
  }
  return out
}

/**
 * Draw the skyline with its bottom right corner at (right, bottom).
 * Returns the markup. Towers use a square root scale so one huge day does not flatten the rest.
 */
export function skyline(days, { right, bottom, maxWidth, maxTower, hue, label, monthSize = 15, maxCell = 40 }) {
  const startDow = utc(days[0].date).getUTCDay()
  const cells = days.map((d, i) => ({ ...d, week: Math.floor((i + startDow) / 7), dow: (i + startDow) % 7 }))
  const weeks = cells.at(-1).week + 1

  const cell = Math.min(maxCell, maxWidth / (weeks + 7 * 0.52))
  const W = [cell, -cell * 0.21] // one week to the right
  const D = [cell * 0.52, cell * 0.52] // one day towards the viewer
  const ox = right - weeks * W[0] - 7 * D[0]
  const oy = bottom - 7 * D[1]
  const at = (w, d, z = 0) => [ox + w * W[0] + d * D[0], oy + w * W[1] + d * D[1] - z]

  const max = Math.max(1, ...cells.map((c) => c.value))
  const gap = 0.1
  let floor = ''
  const towers = []

  for (const c of cells) {
    const [w0, w1, d0, d1] = [c.week + gap, c.week + 1 - gap, c.dow + gap, c.dow + 1 - gap]
    if (!c.value) {
      floor += `M${pts([at(w0, d0), at(w1, d0), at(w1, d1), at(w0, d1)]).replaceAll(' ', 'L')}Z`
      continue
    }
    const r = Math.sqrt(c.value / max)
    const z = cell * 0.35 + r * (maxTower - cell * 0.35)
    const base = mix(mix(hue, C.bg, 0.42), hue, r)
    const faces = (h) => [
      [at(w0, d0), at(w0, d1), at(w0, d1, h), at(w0, d0, h)], // side
      [at(w0, d1), at(w1, d1), at(w1, d1, h), at(w0, d1, h)], // front
      [at(w0, d0, h), at(w1, d0, h), at(w1, d1, h), at(w0, d1, h)], // roof
    ]
    const shades = [mix(base, C.bg, 0.62), mix(base, C.bg, 0.32), mix(base, '#ffffff', 0.18)]
    const flat = faces(0)
    const delay = 0.2 + (c.week / weeks) * 1.6
    const total = delay + 0.9
    const k = n((delay / total) * 100) / 100
    towers.push({
      order: -c.week * 7 + c.dow,
      markup: faces(z)
        .map(
          (f, i) =>
            `<polygon points="${pts(f)}" fill="${shades[i]}"><animate attributeName="points" dur="${n(total)}s" ` +
            `values="${pts(flat[i])};${pts(flat[i])};${pts(f)}" keyTimes="0;${k};1" calcMode="spline" keySplines="0 0 1 1;.16 1 .3 1"/></polygon>`
        )
        .join(''),
    })
  }
  towers.sort((a, b) => a.order - b.order)

  // The slab under the city.
  const e = 0.35
  const t = Math.min(12, cell * 0.45)
  const A = at(-e, -e)
  const B = at(weeks + e, -e)
  const Cc = at(weeks + e, 7 + e)
  const Dd = at(-e, 7 + e)
  const down = ([x, y]) => [x, y + t]
  const slab =
    poly([Dd, Cc, down(Cc), down(Dd)], '#0d1013') +
    poly([A, Dd, down(Dd), down(A)], '#090b0d') +
    poly([A, B, Cc, Dd], '#13171c', ` stroke="${C.line}" stroke-width=".8"`)

  // Month names along the front edge.
  let months = ''
  let lastX = -Infinity
  const seen = new Set()
  for (const c of cells) {
    const d = utc(c.date)
    const key = c.date.slice(0, 7)
    if (seen.has(key)) continue
    seen.add(key)
    if (d.getUTCDate() > 7 && weeks > 8) continue
    const [x, y] = at(c.week + 0.1, 7 + e)
    if (x - lastX < monthSize * 2.6 || x > right - monthSize * 2) continue
    lastX = x
    months += label(MONTHS[d.getUTCMonth()], x, y + t + monthSize * 1.15, monthSize)
  }

  return slab + `<path d="${floor}" fill="#1a1f25"/>` + towers.map((x) => x.markup).join('') + months
}
