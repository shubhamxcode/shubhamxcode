// 3D building blocks: vectors, isometric boxes, extruded words, spinning cubes and keys.
import { mkdirSync, writeFileSync } from 'node:fs'
import { C, measure, mix, n, poly, pts, svg, text, textPath } from './draw.mjs'

const out = new URL('../../assets/', import.meta.url)
mkdirSync(out, { recursive: true })
export const save = (name, markup) => writeFileSync(new URL(name, out), markup)

export const TAU = Math.PI * 2
export const PHI = (1 + Math.sqrt(5)) / 2
export const norm = (v) => v.map((x) => x / Math.hypot(...v))
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const sub = (a, b) => a.map((x, i) => x - b[i])
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const rotate = (v, axis, angle) => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const x = cross(axis, v)
  const d = dot(axis, v) * (1 - c)
  return v.map((e, i) => e * c + x[i] * s + axis[i] * d)
}
export const anim = (attr, values, dur, extra = '') =>
  `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${values.join(';')}"${extra}/>`

// Isometric helper: x runs right and down, y runs left and down, z runs up.
export const iso = (ox, oy, s) => (x, y, z = 0) => [ox + (x - y) * s * 0.866, oy + (x + y) * s * 0.5 - z * s]

export function box(p, [x, y, z], [w, d, h], color, extra = '') {
  const [x1, y1, z1] = [x + w, y + d, z + h]
  return (
    poly([p(x, y1, z), p(x1, y1, z), p(x1, y1, z1), p(x, y1, z1)], mix(color, C.bg, 0.45), extra) +
    poly([p(x1, y, z), p(x1, y1, z), p(x1, y1, z1), p(x1, y, z1)], mix(color, C.bg, 0.66), extra) +
    poly([p(x, y, z1), p(x1, y, z1), p(x1, y1, z1), p(x, y1, z1)], color, extra)
  )
}

// A keyboard key that presses itself now and then.
export function key(label, color) {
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

/** A word pushed back into the page. It sways, so the depth reads as real. */
export function extrude(word, x, y, size, color, { id, depth = 12, track = -1, face = C.text, dark = 0.5 } = {}) {
  let layers = ''
  for (let i = depth; i >= 1; i--) {
    const path = [0, 1, 2, 3, 4].map((k) => {
      const a = (k / 4) * TAU
      return `${n(i * (0.7 + 0.5 * Math.sin(a)))} ${n(i * (0.9 + 0.25 * Math.cos(a)))}`
    })
    const fill = mix(mix(color, C.bg, dark - 0.15), mix(color, C.bg, dark + 0.2), i / depth)
    layers += `<use href="#${id}" fill="${fill}"><animateTransform attributeName="transform" type="translate" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1" keyTimes="0;.25;.5;.75;1" values="${path.join(';')}"/></use>`
  }
  return `<defs><path id="${id}" d="${textPath(word, x, y, size, { face: 'display', track })}"/></defs>${layers}<use href="#${id}" fill="${face}"/>`
}

/** A cube spinning in place. A quarter turn looks the same as the start, so it loops cleanly. */
export function spinningCube(cx, cy, size, color, dur = 6) {
  const axis = norm([0.25, -0.92, 0.3])
  const tilt = rotate([1, 0, 0], norm(cross([0, -1, 0], axis)), Math.acos(dot([0, -1, 0], axis)))
  const up = axis
  const side = norm(cross(up, tilt))
  const frames = 16
  const light = norm([-0.45, -0.75, 0.6])
  const sides = [[up, tilt, side], [tilt, up, side], [tilt.map((v) => -v), up, side], [side, up, tilt], [side.map((v) => -v), up, tilt]]
  let art = ''
  for (const [normal, u, v] of sides) {
    const shapes = []
    const fills = []
    const shown = []
    for (let k = 0; k <= frames; k++) {
      const turn = ((k / frames) * TAU) / 4
      const [N, U, V] = [normal, u, v].map((q) => rotate(q, axis, turn))
      const corner = (a, b) => [0, 1].map((i) => [cx, cy][i] + (N[i] + U[i] * a + V[i] * b) * size)
      shapes.push(pts([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]))
      fills.push(mix(mix(color, C.bg, 0.72), mix(color, '#ffffff', 0.15), Math.max(0, dot(N, light)) ** 0.9))
      shown.push(N[2] > 0 ? 1 : 0)
    }
    if (!shown.includes(1)) continue
    art +=
      `<polygon points="${shapes[0]}" fill="${fills[0]}" opacity="${shown[0]}">` +
      anim('points', shapes, dur) + anim('fill', fills, dur) +
      (shown.includes(0) ? anim('opacity', shown, dur, ' calcMode="discrete"') : '') +
      `</polygon>`
  }
  return art
}

/** A slab seen almost from the front, so words on its face stay easy to read. */
export function slab(x, y, w, h, color, { slope = -0.08, depth = [24, -18], label = '' } = {}) {
  const [dx, dy] = depth
  const r = (px, py) => [px, py + (px - x) * slope]
  const back = ([px, py]) => [px + dx, py + dy]
  const [bl, br, tr, tl] = [r(x, y), r(x + w, y), r(x + w, y - h), r(x, y - h)]
  return (
    poly([tl, tr, back(tr), back(tl)], mix(color, '#ffffff', 0.35)) +
    poly([br, tr, back(tr), back(br)], mix(color, C.bg, 0.55)) +
    poly([bl, br, tr, tl], color) +
    (label && `<g transform="matrix(1 ${slope} 0 1 ${n(x)} ${n(y)})">${label}</g>`)
  )
}
