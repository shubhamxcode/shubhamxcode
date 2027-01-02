// Solid 3D words, cut from the same font the README uses.
import * as THREE from 'three'
import fonts from '../../scripts/lib/font.json'

const { glyphs, kern } = fonts.display
const cache = new Map()

function glyph(char) {
  if (cache.has(char)) return cache.get(char)
  const path = new THREE.ShapePath()
  let x = 0
  let y = 0
  for (const [, cmd, args] of glyphs[char][1].matchAll(/([A-Z])([^A-Z]*)/g)) {
    const v = (args.match(/-?\d+/g) ?? []).map(Number)
    // The font file stores y pointing down.
    if (cmd === 'M') path.moveTo((x = v[0]), (y = -v[1]))
    // Any pairs after the first are lines.
    if (cmd === 'M') for (let i = 2; i < v.length; i += 2) path.lineTo((x = v[i]), (y = -v[i + 1]))
    if (cmd === 'H') path.lineTo((x = v[0]), y)
    if (cmd === 'V') path.lineTo(x, (y = -v[0]))
    if (cmd === 'L') for (let i = 0; i < v.length; i += 2) path.lineTo((x = v[i]), (y = -v[i + 1]))
    if (cmd === 'Q') for (let i = 0; i < v.length; i += 4) path.quadraticCurveTo(v[i], -v[i + 1], (x = v[i + 2]), (y = -v[i + 3]))
    if (cmd === 'C') for (let i = 0; i < v.length; i += 6) path.bezierCurveTo(v[i], -v[i + 1], v[i + 2], -v[i + 3], (x = v[i + 4]), (y = -v[i + 5]))
  }
  const shapes = path.toShapes()
  cache.set(char, shapes)
  return shapes
}

/** A centred word, `size` tall per em and `depth` thick. Front faces +z, baseline at y 0. */
export function word(text, size, depth, front, side) {
  const group = new THREE.Group()
  const s = size / 1000
  const mats = [
    new THREE.MeshStandardMaterial({ color: front, roughness: 0.6, emissive: front, emissiveIntensity: 0.42 }),
    new THREE.MeshStandardMaterial({ color: side, roughness: 0.8 }),
  ]
  let x = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    const shapes = glyph(c)
    if (shapes.length) {
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: depth / s, bevelEnabled: false, curveSegments: 5 }), mats)
      mesh.scale.setScalar(s)
      mesh.position.x = x * s
      mesh.castShadow = true
      group.add(mesh)
    }
    x += glyphs[c][0] + (kern[c + text[i + 1]] ?? 0) - 12
  }
  group.children.forEach((m) => (m.position.x -= (x * s) / 2))
  group.userData.width = x * s
  return group
}
