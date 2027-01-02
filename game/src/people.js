// Ella and the player.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const INK = '#1C163A'
const BLUSH = '#FF8C9E'

// Ella's face with the exact shapes and colours of EllaFace.tsx from her own website.
function face(blink) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.scale(4.6, 4.6)
  g.translate(5.65, 9.15)
  const skin = g.createLinearGradient(0, 0, 0, 93)
  skin.addColorStop(0, '#CCC6FF')
  skin.addColorStop(1, '#A69FF0')
  g.beginPath()
  g.roundRect(0, 0, 100, 93, 33)
  g.fillStyle = skin
  g.fill()
  g.strokeStyle = INK
  g.lineWidth = 2.5
  g.stroke()
  const oval = (x, y, rx, ry, color, alpha = 1) => {
    g.globalAlpha = alpha
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    g.fill()
    g.globalAlpha = 1
  }
  if (blink) oval(30, 38.5, 7.25, 1.1, INK)
  else {
    oval(30, 38.5, 7.25, 9.06, INK)
    oval(27.97, 35.31, 3.05, 3.05, '#fff')
    oval(32.61, 41.4, 1.16, 1.16, '#fff', 0.85)
  }
  g.lineWidth = 3.4
  g.lineCap = 'round'
  g.stroke(new Path2D('M61.5 41Q70 33 78.5 41'))
  oval(26, 54.5, 6, 3.3, BLUSH, 0.85)
  oval(74, 54.5, 6, 3.3, BLUSH, 0.85)
  const mouth = new Path2D('M37 60H63Q50 80 37 60Z')
  g.fillStyle = INK
  g.fill(mouth)
  g.clip(mouth)
  oval(50, 70, 6.5, 3.8, BLUSH)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
let faces

/** Ella's head, 1 unit wide, looking along +z. */
export function makeElla() {
  faces ??= [face(false), face(true)]
  const head = new THREE.Group()
  const shape = new THREE.Shape()
  const [w, h, r] = [0.47, 0.435, 0.3]
  shape.moveTo(-w + r, -h)
  shape.lineTo(w - r, -h).absarc(w - r, -h + r, r, -Math.PI / 2, 0)
  shape.lineTo(w, h - r).absarc(w - r, h - r, r, 0, Math.PI / 2)
  shape.lineTo(-w + r, h).absarc(-w + r, h - r, r, Math.PI / 2, Math.PI)
  shape.lineTo(-w, -h + r).absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5)
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 4, curveSegments: 14 })
  geo.translate(0, 0, -0.17)
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#8f86e6', roughness: 0.45, emissive: '#4a3fa8', emissiveIntensity: 0.35 }))
  body.castShadow = true
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.113, 1.113), new THREE.MeshBasicMaterial({ map: faces[0], transparent: true, toneMapped: false }))
  front.position.z = 0.236
  head.add(body, front)
  head.userData.blink = (t) => (front.material.map = faces[t % 4.6 > 4.45 ? 1 : 0])
  return head
}

/** Shubham: dark jacket, white top, dark hair, lime backpack. About 1.9 units tall. */
export function makePlayer() {
  const mat = (color, rough = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough })
  const M = { skin: mat('#b9805a'), hair: mat('#1d1614'), jacket: mat('#2b2f38'), top: mat('#f4f1ea'), jeans: mat('#3d4d72'), shoe: mat('#f4f1ea'), bag: mat('#b8f04a') }
  const block = (w, h, d, m, x, y, z, r = 0.08) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), m)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    return mesh
  }
  const root = new THREE.Group()
  const limb = (x, y, parts) => {
    const g = new THREE.Group()
    g.position.set(x, y, 0)
    g.add(...parts)
    root.add(g)
    return g
  }
  const legs = [-0.16, 0.16].map((x) => limb(x, 0.68, [block(0.25, 0.62, 0.28, M.jeans, 0, -0.3, 0), block(0.27, 0.16, 0.42, M.shoe, 0, -0.6, 0.06)]))
  const torso = new THREE.Group()
  torso.add(block(0.68, 0.68, 0.42, M.jacket, 0, 1.0, 0, 0.14), block(0.24, 0.6, 0.06, M.top, 0, 1.02, 0.2, 0.03), block(0.46, 0.5, 0.24, M.bag, 0, 1.04, -0.3, 0.1))
  root.add(torso)
  const arms = [-0.43, 0.43].map((x) => limb(x, 1.24, [block(0.2, 0.52, 0.24, M.jacket, 0, -0.22, 0), block(0.17, 0.16, 0.18, M.skin, 0, -0.52, 0, 0.07)]))
  const head = new THREE.Group()
  head.position.y = 1.42
  head.add(
    block(0.56, 0.54, 0.52, M.skin, 0, 0.27, 0, 0.16),
    block(0.62, 0.24, 0.6, M.hair, 0, 0.53, -0.03, 0.11),
    block(0.62, 0.34, 0.24, M.hair, 0, 0.36, -0.2, 0.1),
    block(0.44, 0.2, 0.2, M.hair, 0.06, 0.6, 0.2, 0.09),
    block(0.07, 0.1, 0.04, M.hair, -0.13, 0.29, 0.26, 0.02),
    block(0.07, 0.1, 0.04, M.hair, 0.13, 0.29, 0.26, 0.02)
  )
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 14, Math.PI * 0.8), M.hair)
  smile.rotation.z = Math.PI * 1.1
  smile.position.set(0, 0.22, 0.255)
  head.add(smile)
  root.add(head)
  // speed is 0 to 1, air is true while jumping.
  root.userData.animate = (t, speed, air) => {
    const swing = Math.sin(t * 11) * 0.85 * speed
    legs[0].rotation.x = air ? 0.5 : swing
    legs[1].rotation.x = air ? -0.4 : -swing
    arms[0].rotation.x = air ? -2.4 : -swing
    arms[1].rotation.x = air ? -2.4 : swing
    arms[0].rotation.z = -0.08
    arms[1].rotation.z = 0.08
    const bob = Math.abs(Math.cos(t * 11)) * 0.07 * speed + Math.sin(t * 2) * 0.012
    torso.position.y = bob
    head.position.y = 1.42 + bob
    head.rotation.y = Math.sin(t * 0.7) * 0.25 * (1 - speed)
  }
  return root
}
