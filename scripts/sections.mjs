// Draws the facts, section titles, work history and stack as 3D scenes.
//   node scripts/sections.mjs
import { C, mix, n, poly, pts, svg, text } from './lib/draw.mjs'
import { ellaHead } from './lib/ella.mjs'
import { anim, box, extrude, iso, key, save, slab, spinningCube } from './lib/three.mjs'

const INK = '#0b0d10'
const loop = (values, times, dur, begin = 0) =>
  `<animateTransform attributeName="transform" type="translate" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" values="${values.join(';')}" keyTimes="${times.join(';')}" calcMode="spline" keySplines="${values.slice(1).map(() => '.4 0 .2 1').join(';')}"/>`
const fade = (values, times, dur, begin = 0) =>
  `<animate attributeName="opacity" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" values="${values.join(';')}" keyTimes="${times.join(';')}"/>`

// ---------------------------------------------------------------- facts

function fact(value, lines, color, id, art = spinningCube(336, 66, 23, color, 5)) {
  const body =
    `<circle cx="336" cy="62" r="120" fill="url(#g)"/>` +
    art +
    extrude(value, 28, 128, 92, color, { id, track: -2, depth: 13 }) +
    lines.map((l, i) => text(l, 30, 184 + i * 30, 25, C.text)).join('')
  return svg(400, 240, body, { label: `${value} ${lines.join(' ')}`, defs: glow(color) })
}
const glow = (color, id = 'g') =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".2"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

save('fact-years.svg', fact('2.5+', ['years building full stack', 'and AI products'], C.lime, 'f1'))
save('fact-now.svg', fact('Ella', ['is what I am building now,', 'a voice assistant for macOS'], C.violet, 'f2', ellaHead(322, 76, 78)))
save('fact-open.svg', fact('Open', ['to full time full stack', 'and AI roles'], C.coral, 'f3'))

// ---------------------------------------------------------------- section titles

function title(word, line, colors, id) {
  const body =
    extrude(word, 40, 104, 88, colors[0], { id, track: -2, depth: 14 }) +
    text(line, 752, 92, 26, C.muted, { anchor: 'end' }) +
    colors.map((c, i) => spinningCube(806 + i * 66, 84 - (i % 2) * 8, 22, c, 5 + i)).join('')
  return svg(1000, 160, body, { label: `${word}. ${line}` })
}
save('title-projects.svg', title('Projects', 'Click one to open it', [C.violet, C.teal, C.coral], 't1'))
save('title-stack.svg', title('Stack', 'What I build with', [C.amber, C.lime, C.teal], 't2'))

// ---------------------------------------------------------------- experience

// Each job is a step. Its width is how long it lasted.
function experience() {
  const month = 26
  const jobs = [
    { name: 'AshnaAI', dates: 'May to Oct 2024', months: 6, color: C.teal, h: 64, size: 30 },
    { name: 'AdsFlicker', dates: 'Nov 2024 to Nov 2025', months: 13, color: C.amber, h: 118, size: 42 },
    { name: 'RedCircle', dates: 'Dec 2025 to Dec 2026', months: 13, color: '#ff5a4d', h: 178, size: 42 },
  ]
  const slope = -0.05
  const baseY = 356
  let x = 60
  let art = ''
  const tops = []
  const steps = []
  for (const j of jobs) {
    const w = j.months * month
    const y = baseY + (x - 60) * slope
    const pad = j.size === 30 ? 14 : 22
    const label = text(j.name, pad, -j.h + j.size + 4, j.size, INK, { face: 'display' }) + text(j.dates, pad, -j.h + j.size + (j.size === 30 ? 25 : 32), j.size === 30 ? 16.5 : 21, INK)
    steps.push(slab(x, y, w - 3, j.h, j.color, { slope, depth: [34, -30], label }))
    for (const f of j.months === 6 ? [0.5] : [0.28, 0.75]) tops.push([x + w * f + 17, y + w * f * slope - j.h - 15 - 13])
    x += w
  }
  art += steps.join('')
  // A ball that climbs from the first job to the last.
  const start = [18, tops[0][1] + 64]
  const hops = [start, ...tops]
  const d = hops.slice(1).map((p, i) => {
    const q = hops[i]
    const peak = Math.min(p[1], q[1]) - 62
    return `C${n(q[0] + (p[0] - q[0]) * 0.3)} ${n(peak)} ${n(q[0] + (p[0] - q[0]) * 0.7)} ${n(peak)} ${n(p[0])} ${n(p[1])}`
  })
  art +=
    `<g><circle r="13" fill="url(#ball)"/>` +
    `<animateMotion dur="7s" repeatCount="indefinite" calcMode="linear" path="M${n(start[0])} ${n(start[1])}${d.join('')}"/>` +
    fade([0, 1, 1, 0], [0, 0.05, 0.94, 1], 7) + `</g>`
  const defs = `<radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${C.lime}"/><stop offset="1" stop-color="#3c5216"/></radialGradient>`
  return svg(1000, 400, extrude('Experience', 40, 112, 88, C.lime, { id: 't3', track: -2, depth: 14 }) + art, {
    label: 'Experience. AshnaAI, May to Oct 2024. AdsFlicker, Nov 2024 to Nov 2025. RedCircle, Dec 2025 to Dec 2026.',
    defs,
  })
}
save('experience.svg', experience())

function job(name, role, dates, lines, color, art, label) {
  const body =
    `<circle cx="350" cy="110" r="250" fill="url(#g)"/>` +
    art +
    text(name, 28, 284, 44, C.text, { face: 'display', track: -1 }) +
    text(role, 30, 314, 21, mix(color, '#ffffff', 0.25)) +
    text(dates, 490, 314, 19, C.muted, { anchor: 'end' }) +
    lines.map((l, i) => text(l, 30, 348 + i * 27, 19.5, C.text)).join('')
  return svg(520, 400, body, { label, defs: glow(color) })
}

// Posts go through a gate and come out as coins.
function redcircle() {
  const red = '#ff5a4d'
  const p = iso(206, 62, 18)
  const dur = 5
  let art = box(p, [-0.5, -1, -0.5], [14, 5.6, 0.5], '#1a1f25')
  art += poly([p(-0.2, 0.3), p(13.2, 0.3), p(13.2, 3.3), p(-0.2, 3.3)], '#232a32')
  const post =
    box(p, [0, 0.5, 0.15], [2.3, 2.6, 0.25], '#e9e6de') +
    poly([p(0.3, 2.3, 0.4), p(0.9, 2.3, 0.4), p(0.9, 2.9, 0.4), p(0.3, 2.9, 0.4)], red) +
    [0.35, 0.95, 1.55].map((x, i) => poly([p(x, 0.8, 0.4), p(x + 0.28, 0.8, 0.4), p(x + 0.28, [2.0, 2.0, 2.7][i], 0.4), p(x, [2.0, 2.0, 2.7][i], 0.4)], '#8b8f96')).join('')
  const step = (x) => `${n(x * 18 * 0.866)} ${n(x * 9)}`
  const coin = (cx, cy, r, h) =>
    `<path d="M${n(cx - r)} ${n(cy - h)}V${n(cy)}A${n(r)} ${n(r * 0.577)} 0 0 0 ${n(cx + r)} ${n(cy)}V${n(cy - h)}Z" fill="${mix(red, C.bg, 0.45)}"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(cy - h)}" rx="${n(r)}" ry="${n(r * 0.577)}" fill="${red}"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(cy - h)}" rx="${n(r * 0.66)}" ry="${n(r * 0.38)}" fill="none" stroke="#ffd2cd" stroke-width="2"/>`
  for (const i of [0, 1]) {
    art += `<g opacity="0">${loop([step(0), step(4.2), step(4.2)], [0, 0.5, 1], dur, -i * dur * 0.5)}${fade([0, 1, 1, 0, 0], [0, 0.08, 0.42, 0.5, 1], dur, -i * dur * 0.5)}${post}</g>`
  }
  art += box(p, [5.6, -0.6, 0], [1, 0.8, 4], '#39424d')
  const [cx, cy] = p(7.4, 1.8, 0.1)
  for (const i of [0, 1]) {
    art += `<g opacity="0">${loop([step(0), step(0), step(4), step(4)], [0, 0.45, 0.9, 1], dur, -i * dur * 0.5)}${fade([0, 0, 1, 1, 0], [0, 0.45, 0.52, 0.9, 1], dur, -i * dur * 0.5)}${coin(cx, cy, 21, 8)}</g>`
  }
  art += box(p, [5.6, 3.4, 0], [1, 0.8, 4], '#39424d') + box(p, [5.6, -0.6, 4], [1, 4.8, 0.9], red)
  return job('RedCircle', 'Full Stack Engineer', 'Dec 2025 to Dec 2026', ['Built a platform that turns Reddit and X posts', 'into tradable tokens on Solana, APIs included.'], red, art, 'RedCircle, Full Stack Engineer, Dec 2025 to Dec 2026. Built a platform that turns Reddit and X posts into tradable tokens on Solana, from token creation and trading to the APIs behind it.')
}
save('job-redcircle.svg', redcircle())

// Three campaigns, measured live.
function adsflicker() {
  const dur = 6
  const slope = -0.08
  const depth = [26, -20]
  let art = ''
  const floor = (x, y) => [x, y + (x - 190) * slope]
  const [a, b] = [floor(172, 222), floor(458, 222)]
  const back = ([x, y]) => [x + 44, y - 34]
  art += poly([a, b, [b[0] - 0, b[1] + 11], [a[0], a[1] + 11]], '#14181d') + poly([a, b, back(b), back(a)], '#20262d')
  const bars = [
    ['CPC', [60, 118, 84, 60]],
    ['CPM', [104, 72, 140, 104]],
    ['CPA', [132, 166, 112, 132]],
  ]
  bars.forEach(([label, hs], i) => {
    const x = 190 + i * 90
    const y = 212 + (x - 190) * slope
    const w = 62
    const color = [mix(C.amber, C.bg, 0.25), mix(C.amber, C.bg, 0.1), C.amber][i]
    const [dx, dy] = depth
    const f = (h) => {
      const tl = [x, y - h]
      const tr = [x + w, y - h + w * slope]
      return {
        front: [[x, y], [x + w, y + w * slope], tr, tl],
        side: [[x + w, y + w * slope], tr, [tr[0] + dx, tr[1] + dy], [x + w + dx, y + w * slope + dy]],
        top: [tl, tr, [tr[0] + dx, tr[1] + dy], [tl[0] + dx, tl[1] + dy]],
      }
    }
    const shades = { top: mix(color, '#ffffff', 0.35), side: mix(color, C.bg, 0.55), front: color }
    for (const part of ['top', 'side', 'front']) {
      const frames = hs.map((h) => pts(f(h)[part]))
      art += `<polygon points="${frames[0]}" fill="${shades[part]}">${anim('points', frames, dur, ' calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".5 0 .2 1;.5 0 .2 1;.5 0 .2 1"')}</polygon>`
    }
    art += `<g transform="matrix(1 ${slope} 0 1 ${n(x)} ${n(y)})">${text(label, w / 2, -16, 24, INK, { face: 'display', anchor: 'middle' })}</g>`
  })
  return job('AdsFlicker', 'Full Stack Engineer', 'Nov 2024 to Nov 2025', ['Built campaign management, tracking and', 'reporting, plus AI ad copy and insights.'], C.amber, art, 'AdsFlicker, Full Stack Engineer, Nov 2024 to Nov 2025. Built campaign management, tracking and reporting for an ad platform, plus AI ad copy suggestions and performance summaries.')
}
save('job-adsflicker.svg', adsflicker())

// A page that assembles itself from reusable blocks.
function ashna() {
  const p = iso(338, 50, 21)
  const dur = 7
  let art = box(p, [-0.4, -0.4, -0.5], [8.8, 7.2, 0.5], '#1d232a')
  const blocks = [
    [[0, 0, 0], [8, 1, 0.45], C.teal],
    [[0, 1.4, 0], [1.8, 5, 0.45], mix(C.teal, C.bg, 0.35)],
    [[2.2, 1.4, 0], [5.8, 2.2, 0.8], mix(C.teal, '#ffffff', 0.45)],
    [[2.2, 4, 0], [1.7, 2.4, 0.45], C.violet],
    [[4.25, 4, 0], [1.7, 2.4, 0.45], C.violet],
    [[6.3, 4, 0], [1.7, 2.4, 0.45], C.violet],
  ]
  blocks.forEach(([at, size, color], i) => {
    const t0 = 0.04 + i * 0.07
    const t1 = t0 + 0.1
    const times = [0, t0, t1, 0.9, 1].map((v) => Math.round(v * 100) / 100)
    art += `<g>${loop(['0 -70', '0 -70', '0 0', '0 0', '0 -70'], times, dur, -4)}${fade([0, 0, 1, 1, 0], times, dur, -4)}${box(p, at, size, color)}</g>`
  })
  return job('AshnaAI', 'Full Stack Intern', 'May to Oct 2024', ['Built the platform UI in Next.js and TypeScript', 'with reusable components and REST APIs.'], C.teal, art, 'AshnaAI, Full Stack Intern, May 2024 to Oct 2024. Built the platform UI in Next.js and TypeScript with reusable components and REST APIs.')
}
save('job-ashnaai.svg', ashna())

// A cap resting on a pile of books.
function degree() {
  const p = iso(350, 110, 18.5)
  let art =
    box(p, [-0.4, -0.2, 0], [6.6, 5.2, 0.95], C.coral) +
    box(p, [0, 0.2, 0.95], [6, 4.6, 0.95], '#e9e6de') +
    box(p, [-0.3, -0.1, 1.9], [6.2, 5, 0.95], C.violet)
  const cap =
    box(p, [1.6, 1.1, 3.1], [2.8, 2.8, 1.3], mix(C.lime, C.bg, 0.45)) +
    box(p, [0.2, -0.3, 4.4], [5.6, 5.6, 0.35], C.lime)
  const [bx, by] = p(3, 2.5, 4.75)
  const [ex, ey] = p(5.5, 2.5, 4.75)
  const tassel =
    `<path d="M${n(bx)} ${n(by)}L${n(ex)} ${n(ey)}" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/><circle cx="${n(bx)}" cy="${n(by)}" r="5" fill="#ffffff"/>` +
    `<g><path d="M${n(ex)} ${n(ey)}v34" stroke="#ffffff" stroke-width="3"/><path d="M${n(ex - 5)} ${n(ey + 32)}h10l3 18h-16z" fill="${C.amber}"/>` +
    `<animateTransform attributeName="transform" type="rotate" dur="3s" repeatCount="indefinite" values="-9 ${n(ex)} ${n(ey)};9 ${n(ex)} ${n(ey)};-9 ${n(ex)} ${n(ey)}" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"/></g>`
  art += `<g>${loop(['0 0', '0 -10', '0 0'], [0, 0.5, 1], 5)}${cap}${tassel}</g>`
  return job('B.Tech', 'Information Technology', 'Graduating May 2027', ['Noida Institute of Engineering', 'and Technology'], C.lime, art, 'B.Tech in Information Technology, Noida Institute of Engineering and Technology, graduating May 2027.')
}
save('degree.svg', degree())

// ---------------------------------------------------------------- stack

// Every group is a real stack: one slab per tool, breathing open and shut.
function stack(name, items, color, id) {
  const [x, base, w, h, gap] = [30, 420, 300, 42, 8]
  let art = ''
  items.forEach((item, i) => {
    const y = base - i * (h + gap)
    const shade = mix(mix(color, C.bg, 0.3), mix(color, '#ffffff', 0.25), i / Math.max(1, items.length - 1))
    const up = i * 4
    art += `<g>${loop(['0 0', `0 ${-up}`, '0 0'], [0, 0.5, 1], 5)}${slab(x, y, w, h, shade, { depth: [32, -24], label: text(item, 16, -13, 24, INK, { face: 'display' }) })}</g>`
  })
  const body = `<circle cx="200" cy="300" r="230" fill="url(#g)"/>` + extrude(name, 28, 62, 42, color, { id, depth: 7 }) + art
  return svg(400, 450, body, { label: `${name}: ${items.join(', ')}`, defs: glow(color) })
}
const groups = [
  ['languages', 'Languages', ['TypeScript', 'JavaScript', 'Python', 'Rust', 'Swift'], C.lime],
  ['frontend', 'Frontend', ['React, Next.js', 'Redux', 'TanStack Query', 'Tailwind CSS', 'SwiftUI'], C.teal],
  ['backend', 'Backend', ['Node.js', 'Express', 'REST', 'GraphQL', 'WebSockets'], C.amber],
  ['ai', 'AI', ['Agents, tool calling', 'RAG, pgvector', 'Vision and voice', 'Gemini', 'Claude'], C.coral],
  ['data', 'Data', ['PostgreSQL', 'MongoDB', 'Redis', 'Supabase', 'SQLite'], C.violet],
  ['cloud', 'Cloud and tools', ['AWS', 'Cloudflare Workers', 'Docker', 'GitHub Actions', 'Playwright'], '#e9e6de'],
]
for (const [file, name, items, color] of groups) save(`stack-${file}.svg`, stack(name, [...items].reverse(), color, `s-${file}`))

// ---------------------------------------------------------------- code links

save('key-code-paperx.svg', key('PaperX code', C.teal))
save('key-code-reviewiq.svg', key('ReviewIQ code', C.coral))
save('key-code-notifyrr.svg', key('Notifyrr code', C.amber))
