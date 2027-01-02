// Ella's own face, with the shapes and colours of EllaFace.tsx from the Ella website,
// turned into a solid head that looks around, winks and blinks.
import { mix, n } from './draw.mjs'
import { TAU, anim } from './three.mjs'

const INK = '#1C163A'
const BLUSH = '#FF8C9E'
const TOP = '#CCC6FF'
const BOTTOM = '#A69FF0'

/** size is the width of her face in pixels. */
export function ellaHead(cx, cy, size, { rings = false, id = 'ella' } = {}) {
  const s = size / 100
  const dur = 7
  const steps = 16
  const turn = Array.from({ length: steps + 1 }, (_, k) => {
    const a = (k / steps) * TAU
    return { yaw: 0.5 * Math.sin(a), pitch: 0.16 * Math.cos(a) + 0.06 }
  })
  const squeeze = turn.map((t) => `${Math.cos(t.yaw).toFixed(3)} 1`)
  // Everything at depth z slides sideways as she turns, and the near parts slide further.
  const at = (z, inner) => {
    const slide = turn.map((t) => `${n(z * Math.sin(t.yaw) * s)} ${n(z * Math.sin(t.pitch) * s)}`)
    return (
      `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${slide.join(';')}"/>` +
      `<g><animateTransform attributeName="transform" type="scale" dur="${dur}s" repeatCount="indefinite" values="${squeeze.join(';')}"/>` +
      `<g transform="scale(${s}) translate(-50 -46.5)">${inner}</g></g></g>`
    )
  }

  const layers = 20
  const half = 21
  let head = ''
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1)
    const z = -half + t * (half * 2 - 1.5)
    // Round off the back and front edges.
    const edge = Math.max(0, Math.abs(t - 0.5) * 2 - 0.55) / 0.45
    const inset = 4.5 * edge ** 2 * (t < 0.5 ? 1 : 0.15)
    const color = mix('#3d3680', '#8f86e6', t)
    head += at(z, `<rect x="${n(inset)}" y="${n(inset)}" width="${n(100 - inset * 2)}" height="${n(93 - inset * 2)}" rx="${n(33 - inset)}" fill="${color}"/>`)
  }
  head += at(half, `<rect width="100" height="93" rx="33" fill="url(#${id}-skin)" stroke="${INK}" stroke-width="2.5"/>`)
  head += at(
    half + 3,
    `<ellipse cx="26" cy="54.5" rx="6" ry="3.3" fill="${BLUSH}" opacity=".85"/><ellipse cx="74" cy="54.5" rx="6" ry="3.3" fill="${BLUSH}" opacity=".85"/>` +
      `<path d="M37 60H63Q50 80 37 60Z" fill="${INK}"/><ellipse cx="50" cy="70" rx="6.5" ry="3.8" fill="${BLUSH}" clip-path="url(#${id}-mouth)"/>`
  )
  head += at(
    half + 6,
    `<g transform="translate(30 38.5)"><g><animateTransform attributeName="transform" type="scale" dur="4.6s" repeatCount="indefinite" values="1 1;1 1;1 .12;1 1" keyTimes="0;.94;.97;1"/>` +
      `<ellipse rx="7.25" ry="9.06" fill="${INK}"/><circle cx="-2.03" cy="-3.19" r="3.05" fill="#fff"/><circle cx="2.61" cy="2.9" r="1.16" fill="#fff" opacity=".85"/></g></g>` +
      `<path d="M61.5 41Q70 33 78.5 41" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`
  )

  // Her voice, rippling out.
  let voice = ''
  if (rings) {
    for (const i of [0, 1, 2]) {
      const begin = `${-i * 1.2}s`
      voice +=
        `<g><animateTransform attributeName="transform" type="scale" dur="3.6s" begin="${begin}" repeatCount="indefinite" values="1;1.55"/>` +
        `<rect x="${n(-50 * s)}" y="${n(-46.5 * s)}" width="${n(100 * s)}" height="${n(93 * s)}" rx="${n(33 * s)}" fill="none" stroke="${BOTTOM}" stroke-width="3" opacity="0">` +
        anim('opacity', [0.55, 0], 3.6, ` begin="${begin}"`) + `</rect></g>`
    }
  }
  const defs =
    `<defs><linearGradient id="${id}-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TOP}"/><stop offset="1" stop-color="${BOTTOM}"/></linearGradient>` +
    `<clipPath id="${id}-mouth"><path d="M37 60H63Q50 80 37 60Z"/></clipPath></defs>`
  return `${defs}<g transform="translate(${cx} ${cy})">${voice}<g>${head}<animateTransform attributeName="transform" type="translate" dur="5s" repeatCount="indefinite" values="0 0;0 -5;0 0" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/></g></g>`
}
