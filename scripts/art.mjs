// Draws the pictures that do not change by themselves: the header, project cards and link keys.
//   node scripts/art.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { C, measure, mix, n, poly, pts, svg, text, textPath } from './lib/draw.mjs'

const out = new URL('../assets/', import.meta.url)
mkdirSync(out, { recursive: true })
const save = (name, markup) => writeFileSync(new URL(name, out), markup)

const TAU = Math.PI * 2
const PHI = (1 + Math.sqrt(5)) / 2
const norm = (v) => v.map((x) => x / Math.hypot(...v))
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sub = (a, b) => a.map((x, i) => x - b[i])
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const rotate = (v, axis, angle) => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const x = cross(axis, v)
  const d = dot(axis, v) * (1 - c)
  return v.map((e, i) => e * c + x[i] * s + axis[i] * d)
}
const anim = (attr, values, dur, extra = '') =>
  `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${values.join(';')}"${extra}/>`

// ---------------------------------------------------------------- header

function header() {
  const W = 1000
  const H = 430

  // The name, pushed back in 18 layers that sway around a vanishing point.
  const name = textPath('Shubham', 50, 148, 108, { face: 'display', track: -2 }) + textPath('Varshney', 50, 248, 108, { face: 'display', track: -2 })
  const layers = 18
  let word = ''
  for (let i = layers; i >= 1; i--) {
    const path = [0, 1, 2, 3, 4].map((k) => {
      const a = (k / 4) * TAU
      return `${n(i * (0.75 + 0.55 * Math.sin(a)))} ${n(i * (0.95 + 0.3 * Math.cos(a)))}`
    })
    const fill = i === layers ? mix(C.lime, C.bg, 0.45) : mix(mix(C.lime, C.bg, 0.5), mix(C.lime, C.bg, 0.78), i / layers)
    word += `<use href="#name" fill="${fill}"><animateTransform attributeName="transform" type="translate" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1" keyTimes="0;.25;.5;.75;1" values="${path.join(';')}"/></use>`
  }
  word += `<use href="#name" fill="#f7f5ef"/>`

  const body =
    `<circle cx="790" cy="205" r="250" fill="url(#glow)"/>` +
    orbit(790, 205) +
    word +
    text('Full Stack & AI Engineer', 52, 330, 34, C.text) +
    text('I take products from first idea to production.', 52, 370, 22, C.muted)

  const defs =
    `<path id="name" d="${name}"/>` +
    `<radialGradient id="glow"><stop offset="0" stop-color="${C.coral}" stop-opacity=".22"/><stop offset=".5" stop-color="${C.coral}" stop-opacity=".06"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="core"><stop offset="0" stop-color="#fff3df"/><stop offset=".35" stop-color="${C.coral}"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>`
  return svg(W, H, body, { label: 'Shubham Varshney, Full Stack and AI Engineer', defs })
}

// A faceted solid that opens and closes around a glowing core, with the stack orbiting it.
function orbit(cx, cy) {
  const R = 92
  const verts = []
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) verts.push([0, a, b], [a, b, 0], [b, 0, a])
  const v = verts.map(norm)
  const faces = []
  const edge = Math.min(...v.slice(1).map((p) => Math.hypot(...sub(p, v[0])))) * 1.01
  const near = (a, b) => Math.hypot(...sub(v[a], v[b])) < edge
  for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) if (near(a, b) && near(b, c) && near(a, c)) faces.push([a, b, c])

  // Turn the solid so its five fold axis leans towards the viewer. One fifth of a turn then loops cleanly.
  const axis = norm([0.28, -0.86, 0.42])
  const from = v[0]
  const swing = norm(cross(from, axis))
  const angle = Math.acos(dot(from, axis))
  const placed = v.map((p) => rotate(p, swing, angle))

  const frames = 24
  const dur = 8
  const key = norm([-0.5, -0.75, 0.6])
  const rim = norm([0.9, 0.35, 0.25])
  let solid = ''
  for (const f of faces) {
    const shapes = []
    const fills = []
    const shown = []
    for (let k = 0; k <= frames; k++) {
      const turn = (k / frames) * (TAU / 5)
      const open = 0.035 + 0.06 * Math.sin((k / frames) * TAU)
      const p = f.map((i) => rotate(placed[i], axis, turn))
      const centre = norm(p[0].map((_, i) => p[0][i] + p[1][i] + p[2][i]))
      const moved = p.map((q) => q.map((x, i) => (x * 0.97 + centre[i] * (0.03 + open)) * R))
      const depth = (z) => 520 / (520 - z)
      shapes.push(pts(moved.map(([x, y, z]) => [cx + x * depth(z), cy + y * depth(z)])))
      const lit = Math.max(0, dot(centre, key)) ** 1.3
      const warm = Math.max(0, dot(centre, rim)) ** 1.2
      fills.push(mix(mix(mix('#1c2415', C.lime, lit), C.coral, warm * 0.9), '#ffffff', lit ** 8 * 0.5))
      shown.push(centre[2] > 0.02 ? 1 : 0)
    }
    if (!shown.includes(1)) continue
    const hide = shown.includes(0) ? anim('opacity', shown, dur, ' calcMode="discrete"') : ''
    solid += `<polygon points="${shapes[0]}" fill="${fills[0]}" opacity="${shown[0]}">${anim('points', shapes, dur)}${anim('fill', fills, dur)}${hide}</polygon>`
  }

  const rings = [
    { rx: 148, ry: 46, tilt: -16, dur: 26, items: ['TypeScript', 'React', 'Node.js', 'Swift'] },
    { rx: 146, ry: 60, tilt: 30, dur: 32, items: ['Next.js', 'PostgreSQL', 'AI agents'] },
  ]
  let back = ''
  let front = ''
  for (const r of rings) {
    const t = (r.tilt * Math.PI) / 180
    const arc = (sweep) => `<path d="M${-r.rx} 0A${r.rx} ${r.ry} 0 0 ${sweep} ${r.rx} 0" transform="translate(${cx} ${cy}) rotate(${r.tilt})" fill="none" stroke="${sweep ? '#3a424c' : '#6b7580'}" stroke-width="1.2"/>`
    back += arc(1)
    front += arc(0)
    r.items.forEach((label, i) => {
      const steps = 40
      const pos = []
      const size = []
      const fade = []
      const isBack = []
      for (let k = 0; k <= steps; k++) {
        const a = (k / steps + i / r.items.length) * TAU
        const x = Math.cos(a) * r.rx
        const y = Math.sin(a) * r.ry
        pos.push(`${n(cx + x * Math.cos(t) - y * Math.sin(t))} ${n(cy + x * Math.sin(t) + y * Math.cos(t))}`)
        const z = Math.sin(a)
        size.push((0.86 + 0.2 * z).toFixed(2))
        fade.push((0.6 + 0.4 * z).toFixed(2))
        isBack.push(z < 0 ? 1 : 0)
      }
      const w = measure(label, 18) + 24
      const pill =
        `<rect x="${n(-w / 2)}" y="-16" width="${n(w)}" height="32" rx="16" fill="#171b21" stroke="#4a545f"/>` + text(label, 0, 6, 18, C.text, { anchor: 'middle' })
      const layer = (show) =>
        `<g opacity="${show[0]}">${anim('opacity', show, r.dur, ' calcMode="discrete"')}` +
        `<g transform="translate(${pos[0]})"><animateTransform attributeName="transform" type="translate" dur="${r.dur}s" repeatCount="indefinite" values="${pos.join(';')}"/>` +
        `<g transform="scale(${size[0]})"><animateTransform attributeName="transform" type="scale" dur="${r.dur}s" repeatCount="indefinite" values="${size.join(';')}"/>` +
        `<g opacity="${fade[0]}">${anim('opacity', fade, r.dur)}${pill}</g></g></g></g>`
      back += layer(isBack)
      front += layer(isBack.map((b) => 1 - b))
    })
  }
  const core = `<circle cx="${cx}" cy="${cy}" r="${R * 1.05}" fill="url(#core)">${anim('r', [R * 1, R * 1.22, R * 1].map(n), dur)}</circle>`
  return back + core + solid + front
}

// ---------------------------------------------------------------- project cards

function card(name, line, stack, hue, art, label) {
  const defs = `<radialGradient id="g" cx=".72" cy=".25" r=".7"><stop offset="0" stop-color="${hue}" stop-opacity=".16"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient>`
  const body =
    `<rect x="1" y="1" width="518" height="368" rx="17" fill="url(#g)"/>` +
    art +
    text(name, 28, 290, 46, C.text, { face: 'display', track: -1 }) +
    text(line, 30, 318, 20, C.text) +
    text(stack, 30, 346, 16.5, C.muted) +
    `<path d="M476 274l14 0l0 14M490 274l-18 18" fill="none" stroke="${hue}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
  return svg(520, 370, body, { label, defs })
}

// Isometric helper: x runs right and down, y runs left and down, z runs up.
const iso = (ox, oy, s) => (x, y, z = 0) => [ox + (x - y) * s * 0.866, oy + (x + y) * s * 0.5 - z * s]

function box(p, [x, y, z], [w, d, h], color, extra = '') {
  const [x1, y1, z1] = [x + w, y + d, z + h]
  return (
    poly([p(x, y1, z), p(x1, y1, z), p(x1, y1, z1), p(x, y1, z1)], mix(color, C.bg, 0.45), extra) +
    poly([p(x1, y, z), p(x1, y1, z), p(x1, y1, z1), p(x1, y, z1)], mix(color, C.bg, 0.66), extra) +
    poly([p(x, y, z1), p(x1, y, z1), p(x1, y1, z1), p(x, y1, z1)], color, extra)
  )
}

// Ella is a voice, so she is a sphere made of sound.
function ella() {
  const [cx, cy, R] = [352, 128, 92]
  const rings = 17
  const dur = 4
  let art = ''
  for (let i = 0; i < rings; i++) {
    const lat = ((i + 0.5) / rings - 0.5) * Math.PI
    const r = Math.cos(lat) * R
    const y = cy + Math.sin(lat) * R * 0.94
    const wave = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
      const a = (k / 8) * TAU
      return 1 + 0.13 * Math.sin(a + i * 0.75) + 0.07 * Math.sin(2 * a - i * 1.3)
    })
    const color = mix(C.violet, '#ff9d5c', (i / (rings - 1)) ** 1.6)
    art +=
      `<ellipse cx="${cx}" cy="${n(y)}" rx="${n(r * wave[0])}" ry="${n(r * 0.3 * wave[0])}" fill="${color}" fill-opacity=".07" stroke="${color}" stroke-width="2.4">` +
      anim('rx', wave.map((w) => n(r * w)), dur) +
      anim('ry', wave.map((w) => n(r * 0.3 * w)), dur) +
      `</ellipse>`
  }
  return card('Ella', 'Voice assistant for macOS that sees your screen', 'Swift, SwiftUI, Gemini, Cloudflare Workers, Supabase', C.violet, art, 'Ella, a voice assistant for macOS')
}

function paperx() {
  const p = iso(238, 207, 20)
  const plate = [p(-0.8, -11.2), p(2.2, -11.2), p(2.2, 1), p(-0.8, 1)]
  const drop = ([x, y]) => [x, y + 9]
  let art = poly([plate[3], plate[2], drop(plate[2]), drop(plate[3])], '#0d1013')
  art += poly([plate[1], plate[2], drop(plate[2]), drop(plate[1])], '#090b0d')
  art += poly(plate, '#14191e', ` stroke="${C.line}"`)
  // open, close, low, high
  const candles = [
    [0.9, 1.7, 0.5, 2.1],
    [1.7, 1.1, 0.7, 2.0],
    [1.1, 2.2, 0.8, 2.6],
    [2.2, 2.9, 1.8, 3.3],
    [2.9, 2.1, 1.7, 3.1],
    [2.1, 3.4, 1.9, 3.8],
    [3.4, 4.5, 3.1, 5.1],
  ]
  // Furthest candle first, so the near ones overlap it.
  candles.map((c, i) => [c, i]).reverse().forEach(([[open, close, low, high], i]) => {
    const color = close > open ? C.teal : '#ff5c6c'
    const y = -i * 1.55
    const wick = (a, b) => box(p, [0.57, y - 0.43, a], [0.16, 0.16, b - a], mix(color, '#ffffff', 0.2))
    const lo = Math.min(open, close)
    const hi = Math.max(open, close)
    art +=
      poly([p(0.1, y - 0.9), p(1.2, y - 0.9), p(1.2, y + 0.2), p(0.1, y + 0.2)], mix(color, C.bg, 0.78)) +
      `<g><animateTransform attributeName="transform" type="translate" dur="5s" begin="${n(-i * 0.5)}s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" keyTimes="0;.5;1" values="0 0;0 -9;0 0"/>` +
      wick(low, lo) +
      box(p, [0.15, y - 0.85, lo], [1, 1, hi - lo], color) +
      wick(hi, high) +
      `</g>`
  })
  return card('PaperX', 'Paper trading for Indian markets', 'Next.js, TypeScript, Upstox API, PostgreSQL, Drizzle', C.teal, art, 'PaperX, a paper trading platform for Indian markets')
}

function reviewiq() {
  const p = iso(345, 52, 21)
  let art = ''
  const sheet = (z, color, lines) => {
    let s = box(p, [0, 0, z], [8, 6, 0.28], color)
    for (const [row, from, len, c] of lines) {
      const y = 0.8 + row * 0.95
      s += poly([p(from, y, z + 0.28), p(from + len, y, z + 0.28), p(from + len, y + 0.42, z + 0.28), p(from, y + 0.42, z + 0.28)], c)
    }
    return s
  }
  const dim = '#39424d'
  art += sheet(-2.6, '#161b21', [[0, 0.6, 3, '#262d35'], [1, 0.6, 5, '#262d35'], [4, 0.6, 4, '#262d35']])
  art += sheet(-1.2, '#1a2027', [[0, 0.6, 4, '#2d353f'], [2, 0.6, 3, '#2d353f'], [4, 0.6, 5, '#2d353f']])
  const red = poly([p(0.2, 2.5, 0.49), p(7.8, 2.5, 0.49), p(7.8, 3.4, 0.49), p(0.2, 3.4, 0.49)], '#ff5c6c', ' opacity=".28"')
  const green = poly([p(0.2, 3.45, 0.49), p(7.8, 3.45, 0.49), p(7.8, 4.35, 0.49), p(0.2, 4.35, 0.49)], C.lime, ' opacity=".28"')
  art += sheet(0.2, '#212830', [[0, 0.6, 3.4, dim], [1, 1.3, 4.6, dim], [2, 1.3, 5.2, '#ff8a95'], [3, 1.3, 4.4, C.lime], [4, 0.6, 2.2, dim]])
  art += red + green
  // The reviewer: a sheet of light that reads the file top to bottom.
  const plane = (y) => pts([p(-0.4, y, 0.5), p(8.4, y, 0.5), p(8.4, y, 2.9), p(-0.4, y, 2.9)])
  const stops = [0.1, 2.9, 2.9, 5.9, 0.1]
  art +=
    `<polygon points="${plane(2.9)}" fill="url(#scan)" stroke="${C.coral}" stroke-width="1.6">` +
    anim('points', stops.map(plane), 6, ' keyTimes="0;.35;.55;.85;1" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1;.4 0 .2 1;.5 0 .5 1"') +
    `</polygon>`
  const scan = `<linearGradient id="scan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.coral}" stop-opacity=".05"/><stop offset="1" stop-color="${C.coral}" stop-opacity=".5"/></linearGradient>`
  return card('ReviewIQ', 'AI review for GitHub pull requests', 'React, TypeScript, Node.js, PostgreSQL, Docker', C.coral, art, 'ReviewIQ, AI review for GitHub pull requests').replace('<defs>', `<defs>${scan}`)
}

function notifyrr() {
  const p = iso(350, 62, 30)
  const tile = (x, y) => [[x * 1.2, y * 1.2, -0.1], [1, 1, 0.3]]
  const [hx, hy] = [2, 1]
  const dur = 6
  let art = box(p, [-0.4, -0.4, -0.5], [5.4, 5.4, 0.4], '#171c22')
  for (let x = 0; x < 4; x++) {
    for (let y = 0; y < 4; y++) {
      const changed = x === hx && y === hy
      const color = changed ? mix(C.amber, C.bg, 0.65) : ['#2a323b', '#303943', '#262d35'][(x * 2 + y) % 3]
      art += box(p, ...tile(x, y), color)
    }
  }
  // The one thing on the page that changed: it lifts off and sends out a signal.
  const rise = 46
  const [cx, cy] = p(hx * 1.2 + 0.5, hy * 1.2 + 0.5, 0.2)
  art +=
    `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="0 0;0 0;0 ${-rise};0 ${-rise};0 0" keyTimes="0;.15;.35;.8;1" calcMode="spline" keySplines="0 0 1 1;.16 1 .3 1;0 0 1 1;.5 0 .5 1"/>` +
    box(p, ...tile(hx, hy), C.amber) +
    `</g>`
  for (const i of [0, 1, 2]) {
    const time = ` begin="${i * 0.45}s" keyTimes="0;.3;.62;1"`
    art +=
      `<ellipse cx="${n(cx)}" cy="${n(cy - rise)}" rx="20" ry="11.5" fill="none" stroke="${C.amber}" stroke-width="2" opacity="0">` +
      anim('rx', [20, 20, 118, 118], dur, time) +
      anim('ry', [11.5, 11.5, 68, 68], dur, time) +
      anim('opacity', [0, 0, 0.9, 0, 0], dur, ` begin="${i * 0.45}s" keyTimes="0;.3;.33;.62;1"`) +
      `</ellipse>`
  }
  return card('Notifyrr', 'Tells you when a webpage changes', 'Next.js, TypeScript, Playwright, Gemini, PostgreSQL', C.amber, art, 'Notifyrr, AI powered website monitoring')
}

// ---------------------------------------------------------------- link keys

function key(label, color) {
  const w = Math.round(measure(label, 24, 'display') + 52)
  const side = mix(color, '#000000', 0.45)
  const top =
    `<g><animateTransform attributeName="transform" type="translate" dur="7s" begin="${label.length * 0.37}s" repeatCount="indefinite" values="0 0;0 0;0 6;0 0;0 0" keyTimes="0;.9;.93;.97;1"/>` +
    `<rect x="2" y="2" width="${w - 4}" height="46" rx="11" fill="${color}" stroke="${side}" stroke-width="1.5"/>` +
    `<rect x="7" y="5" width="${w - 14}" height="36" rx="8" fill="#ffffff" fill-opacity=".22"/>` +
    text(label, w / 2, 32, 24, '#0b0d10', { face: 'display', anchor: 'middle' }) +
    `</g>`
  return svg(w, 60, `<rect x="2" y="11" width="${w - 4}" height="47" rx="12" fill="${side}"/>` + top, { label, frame: false })
}

save('header.svg', header())
save('ella.svg', ella())
save('paperx.svg', paperx())
save('reviewiq.svg', reviewiq())
save('notifyrr.svg', notifyrr())
save('key-portfolio.svg', key('Portfolio', C.lime))
save('key-linkedin.svg', key('LinkedIn', C.text))
save('key-x.svg', key('X', C.text))
save('key-email.svg', key('Email', C.text))
