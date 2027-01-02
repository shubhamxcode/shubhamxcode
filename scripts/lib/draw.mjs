// Small drawing helpers shared by every picture on the profile.
// Text is turned into outlines so it looks the same on every device.
import { readFileSync } from 'node:fs'

const fonts = JSON.parse(readFileSync(new URL('./font.json', import.meta.url), 'utf8'))

export const C = {
  bg: '#0b0d10',
  panel: '#101317',
  line: '#242930',
  text: '#f1efe9',
  muted: '#99a0aa',
  lime: '#b8f04a',
  coral: '#ff7a4d',
  violet: '#a99df5',
  teal: '#35d0ba',
  amber: '#ffc24b',
}

export const n = (v) => String(Math.round(v * 10) / 10)
export const pts = (list) => list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export function measure(str, size, face = 'text', track = 0) {
  const { glyphs, kern } = fonts[face]
  let w = 0
  for (let i = 0; i < str.length; i++) {
    const g = glyphs[str[i]]
    if (!g) throw new Error(`No glyph for "${str[i]}"`)
    w += g[0] + (kern[str[i] + str[i + 1]] ?? 0)
  }
  return (w * size) / 1000 + track * (str.length - 1)
}

export function textPath(str, x, y, size, { face = 'text', anchor = 'start', track = 0 } = {}) {
  const { glyphs, kern } = fonts[face]
  const s = size / 1000
  if (anchor !== 'start') {
    const w = measure(str, size, face, track)
    x -= anchor === 'end' ? w : w / 2
  }
  let d = ''
  for (let i = 0; i < str.length; i++) {
    const [adv, path] = glyphs[str[i]]
    for (const [, cmd, args] of path.matchAll(/([A-Z])([^A-Z]*)/g)) {
      const nums = (args.match(/-?\d+/g) ?? []).map(Number)
      const out = nums.map((v, j) => {
        const isX = cmd === 'H' || (cmd !== 'V' && j % 2 === 0)
        return n((isX ? x : y) + v * s)
      })
      d += cmd + out.join(' ')
    }
    x += (adv + (kern[str[i] + str[i + 1]] ?? 0)) * s + track
  }
  return d
}

export const text = (str, x, y, size, fill, opts = {}) =>
  `<path fill="${fill}" d="${textPath(str, x, y, size, opts)}"/>`

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export function mix(a, b, t) {
  const A = rgb(a)
  const B = rgb(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, '0')).join('')
}

export const poly = (list, fill, extra = '') => `<polygon points="${pts(list)}" fill="${fill}"${extra}/>`

export function svg(w, h, body, { label, defs = '', frame = true } = {}) {
  const bg = frame
    ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="18" fill="${C.bg}" stroke="${C.line}"/>`
    : ''
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">` +
    `<title>${label}</title><defs>${defs}</defs>${bg}${body}</svg>\n`
  )
}
