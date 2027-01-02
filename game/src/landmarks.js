// One animated landmark per island. Each builder fills a group and returns a tick(t) function.
import * as THREE from 'three'
import { COLORS as C } from './data.js'
import { makeElla } from './people.js'
import { word } from './letters.js'

const mats = new Map()
export function mat(color, { glow = 0, rough = 0.8, alpha = 1 } = {}) {
  const key = [color, glow, rough, alpha].join()
  if (!mats.has(key)) {
    mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, emissive: glow ? color : '#000000', emissiveIntensity: glow, transparent: alpha < 1, opacity: alpha, flatShading: true }))
  }
  return mats.get(key)
}
const unit = new THREE.BoxGeometry(1, 1, 1)
// A box that stands on y. x and z are its centre.
export function box(parent, [w, h, d], [x, y, z], material) {
  const m = new THREE.Mesh(unit, material)
  m.scale.set(w, h, d)
  m.position.set(x, y + h / 2, z)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}
const mixed = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const DARK = '#20242c'

export const landmarks = {
  college(g) {
    const stack = [[C.coral, 5, 3.8, 0.06], [C.cream, 4.6, 3.5, -0.1], [C.violet, 4.9, 3.7, 0.12]]
    let y = 0
    for (const [color, w, d, turn] of stack) {
      const book = new THREE.Group()
      book.position.y = y
      book.rotation.y = turn
      box(book, [w, 0.14, d], [0, 0, 0], mat(color))
      box(book, [w - 0.3, 0.56, d - 0.25], [0.1, 0.14, 0], mat('#fbf6e9'))
      box(book, [w, 0.14, d], [0, 0.7, 0], mat(color))
      box(book, [0.16, 0.84, d], [-w / 2, 0, 0], mat(color))
      g.add(book)
      y += 0.86
    }
    const cap = new THREE.Group()
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, 0.8, 20), mat('#39451c'))
    base.position.y = 0.4
    base.castShadow = true
    cap.add(base)
    box(cap, [3.3, 0.18, 3.3], [0, 0.8, 0], mat(C.lime))
    box(cap, [0.2, 0.1, 0.2], [0, 0.98, 0], mat('#ffffff'))
    const cord = new THREE.Group()
    cord.position.set(1.5, 0.98, 1.5)
    box(cord, [0.07, 1.1, 0.07], [0, -1.1, 0], mat('#ffffff'))
    box(cord, [0.22, 0.5, 0.22], [0, -1.6, 0], mat(C.amber))
    cap.add(cord)
    g.add(cap)
    return (t) => {
      cap.position.y = y + 0.35 + Math.sin(t * 1.4) * 0.18
      cap.rotation.y = t * 0.35
      cord.rotation.z = Math.sin(t * 2.2) * 0.25
    }
  },

  ashnaai(g) {
    // A page standing upright, put together from blocks.
    const page = new THREE.Group()
    page.position.y = 0.5
    page.rotation.x = -0.12
    g.add(page)
    box(g, [6.6, 0.5, 2], [0, 0, 0], mat(DARK))
    box(page, [6.2, 4.6, 0.2], [0, 0, -0.1], mat('#11201f'))
    const parts = [
      [[5.8, 0.55, 0.3], [0, 3.85], C.teal],
      [[1.3, 3.4, 0.25], [-2.25, 0.25], mixed(C.teal, DARK, 0.35)],
      [[4.2, 1.7, 0.5], [0.8, 1.95], mixed(C.teal, '#ffffff', 0.5)],
      [[1.25, 1.45, 0.35], [-0.68, 0.25], C.violet],
      [[1.25, 1.45, 0.35], [0.8, 0.25], C.violet],
      [[1.25, 1.45, 0.35], [2.28, 0.25], C.violet],
    ].map(([size, [x, y], color]) => box(page, size, [x, y, 0.15], mat(color)))
    const home = parts.map((p) => p.position.clone())
    return (t) => {
      const k = (t % 9) / 9
      parts.forEach((p, i) => {
        const inn = ease((k - 0.02 - i * 0.055) / 0.1)
        const out = ease((k - 0.88) / 0.08)
        const away = 1 - inn + out
        p.position.set(home[i].x, home[i].y + away * 1.2, home[i].z + away * 4)
        p.visible = away < 0.98
        p.rotation.x = away * 0.8
      })
    }
  },

  adsflicker(g) {
    box(g, [7, 0.35, 3], [0, 0, 0], mat(DARK))
    const bars = ['CPC', 'CPM', 'CPA'].map((name, i) => {
      const x = (i - 1) * 2.1
      const bar = box(g, [1.5, 1, 1.5], [x, 0.35, -0.2], mat([mixed(C.amber, DARK, 0.3), mixed(C.amber, DARK, 0.12), C.amber][i], { glow: 0.12 }))
      const label = word(name, 0.72, 0.1, '#ffffff', '#8c8f97')
      label.position.set(x, 0.42, 1.12)
      label.rotation.x = -0.5
      g.add(label)
      return bar
    })
    const arrow = new THREE.Group()
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.8, 4), mat(C.cream, { glow: 0.3 }))
    head.position.y = 1.1
    arrow.add(head)
    box(arrow, [0.28, 0.8, 0.28], [0, 0, 0], mat(C.cream, { glow: 0.3 }))
    g.add(arrow)
    return (t) => {
      let best = 0
      bars.forEach((b, i) => {
        const h = 2.1 + i * 0.55 + Math.sin(t * 0.9 + i * 2.1) * 0.95
        b.scale.y = h
        b.position.y = 0.35 + h / 2
        if (h > best) {
          best = h
          arrow.userData.x = b.position.x
        }
      })
      arrow.position.x += (arrow.userData.x - arrow.position.x) * 0.08
      arrow.position.y += (best + 0.8 + Math.sin(t * 3) * 0.12 - arrow.position.y) * 0.12
    }
  },

  redcircle(g) {
    // Posts ride the belt into the red ring and leave as coins.
    box(g, [9, 0.5, 2], [0, 0, 0.4], mat(DARK))
    box(g, [9, 0.08, 1.6], [0, 0.5, 0.4], mat('#3a414d'))
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.34, 14, 44), mat(C.red, { glow: 0.55, rough: 0.4 }))
    ring.rotation.y = Math.PI / 2 - 0.7
    ring.position.set(0, 2.2, 0.4)
    ring.castShadow = true
    g.add(ring)
    const post = () => {
      const p = new THREE.Group()
      box(p, [1.25, 1.35, 0.16], [0, 0, 0], mat('#f4f1ea'))
      box(p, [0.28, 0.28, 0.04], [-0.38, 0.95, 0.1], mat(C.red))
      for (const [y, w] of [[0.98, 0.5], [0.62, 0.95], [0.4, 0.95], [0.18, 0.6]]) box(p, [w, 0.1, 0.04], [-0.5 + w / 2 + (y > 0.9 ? 0.5 : 0), y, 0.1], mat('#9097a3'))
      return p
    }
    const coin = () => {
      const p = new THREE.Group()
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 26), mat(C.amber, { glow: 0.25, rough: 0.35 }))
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 6, 26), mat('#fff0c2', { glow: 0.3 }))
      disc.rotation.x = Math.PI / 2
      rim.position.z = 0.09
      disc.castShadow = true
      p.add(disc, rim, rim.clone().translateZ(-0.18))
      return p
    }
    const items = [0, 1, 2].map(() => {
      const a = post()
      const b = coin()
      g.add(a, b)
      return [a, b]
    })
    // Everything here repeats every 7/3 seconds.
    const beat = (Math.PI * 6) / 7
    return (t) => {
      ring.scale.setScalar(1 + Math.sin(t * beat) * 0.03)
      items.forEach(([a, b], i) => {
        const k = (t / 7 + i / 3) % 1
        const x = -4.2 + k * 8.4
        const s = ease(Math.min(k, 1 - k) * 12)
        a.visible = x < 0
        b.visible = x >= 0
        a.position.set(x, 0.58, 0.4)
        b.position.set(x, 1.3, 0.4)
        b.rotation.y = t * beat
        a.scale.setScalar(Math.max(0.01, s))
        b.scale.setScalar(Math.max(0.01, s))
      })
    }
  },

  ella(g) {
    const head = makeElla()
    head.scale.setScalar(4.6)
    g.add(head)
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.5, 28), mat(DARK))
    plinth.position.y = 0.25
    plinth.castShadow = plinth.receiveShadow = true
    g.add(plinth)
    const rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 60), new THREE.MeshBasicMaterial({ color: C.violet, transparent: true }))
      m.rotation.x = Math.PI / 2
      m.position.y = 0.55
      g.add(m)
      return m
    })
    return (t, look) => {
      head.position.y = 3.3 + Math.sin(t * 1.3) * 0.16
      head.rotation.y += ((look ?? Math.sin(t * 0.8) * 0.5) - head.rotation.y) * 0.06
      head.rotation.x = Math.sin(t * 0.9) * 0.06
      head.rotation.z = Math.sin(t * 0.7) * 0.05
      head.userData.blink(t)
      rings.forEach((r, i) => {
        const k = (t / 3 + i / 3) % 1
        r.scale.setScalar(2.2 + k * 2.6)
        r.material.opacity = (1 - k) * 0.8
      })
    }
  },

  paperx(g) {
    box(g, [8.6, 0.35, 2.4], [0, 0, 0], mat(DARK))
    // open, close, low, high
    const data = [[0.9, 1.7, 0.5, 2.1], [1.7, 1.1, 0.7, 2], [1.1, 2.2, 0.8, 2.6], [2.2, 2.9, 1.8, 3.3], [2.9, 2.1, 1.7, 3.1], [2.1, 3.4, 1.9, 3.8], [3.4, 4.5, 3.1, 5.1]]
    const candles = data.map(([open, close, low, high], i) => {
      const c = new THREE.Group()
      const m = mat(close > open ? C.teal : '#ff5c6c', { glow: 0.22 })
      const lo = Math.min(open, close)
      box(c, [0.8, Math.abs(close - open), 0.8], [0, lo, 0], m)
      box(c, [0.14, high - low, 0.14], [0, low, 0], m)
      c.position.x = (i - 3) * 1.18
      g.add(c)
      return c
    })
    return (t) => candles.forEach((c, i) => (c.position.y = 0.35 + Math.sin(t * 1.7 - i * 0.75) * 0.24))
  },

  reviewiq(g) {
    const sheet = (x, z, lines, color) => {
      const s = new THREE.Group()
      s.position.set(x, 0.3, z)
      box(s, [5.4, 4.3, 0.18], [0, 0, 0], mat(color))
      lines.forEach(([indent, len, c], i) => c && box(s, [len, 0.26, 0.06], [-2.35 + indent + len / 2, 3.6 - i * 0.52, 0.12], mat(c, { glow: c === '#566070' ? 0 : 0.45 })))
      g.add(s)
    }
    const dim = '#566070'
    sheet(-0.9, -1.7, [[0, 2.5, dim], [0, 3.5, dim], [0.4, 2, dim]], '#1b2028')
    sheet(-0.45, -0.85, [[0, 3, dim], [0.4, 3.2, dim], [0.4, 2, dim]], '#222831')
    sheet(0, 0, [[0, 2.4, dim], [0.45, 3.4, dim], [0.45, 3.9, '#ff6f7d'], [0.45, 3.3, C.lime], [0.45, 2.6, C.lime], [0, 1.6, dim], [0, 2.9, dim]], '#2b323d')
    const scan = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.7), new THREE.MeshBasicMaterial({ color: C.coral, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }))
    scan.rotation.x = -Math.PI / 2
    scan.position.z = 0.7
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6, 0.07, 0.07), mat(C.coral, { glow: 1.4 }))
    beam.position.z = 0.2
    g.add(scan, beam)
    return (t) => {
      const y = 2.45 + Math.cos(t * 1.1) * 2
      scan.position.y = beam.position.y = y
    }
  },

  notifyrr(g) {
    box(g, [6.4, 0.4, 5], [0, 0, 0], mat(DARK))
    let hot
    for (let x = 0; x < 4; x++) {
      for (let z = 0; z < 3; z++) {
        const on = x === 2 && z === 1
        const tile = box(g, [1.35, 0.4, 1.35], [(x - 1.5) * 1.52, 0.4, (z - 1) * 1.52], on ? mat(C.amber, { glow: 0.5 }) : mat(['#4a5462', '#545f6f', '#424b58'][(x * 2 + z) % 3]))
        if (on) hot = tile
      }
    }
    const bell = new THREE.Group()
    const dome = new THREE.Mesh(new THREE.LatheGeometry([[0, 1.5], [0.35, 1.45], [0.6, 1.1], [0.68, 0.5], [0.95, 0.15], [0.95, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 22), new THREE.MeshStandardMaterial({ color: C.amber, emissive: C.amber, emissiveIntensity: 0.25, side: THREE.DoubleSide, roughness: 0.4 }))
    dome.castShadow = true
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat('#8a5f12'))
    bell.add(dome, clap)
    g.add(bell)
    const rings = [0, 1].map(() => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 50), new THREE.MeshBasicMaterial({ color: C.amber, transparent: true }))
      m.rotation.x = Math.PI / 2
      g.add(m)
      return m
    })
    return (t) => {
      const k = (t % 5) / 5
      const up = ease((k - 0.1) / 0.14) - ease((k - 0.82) / 0.12)
      hot.position.y = 0.6 + up * 1.5
      bell.position.set(hot.position.x, 1.5 + up * 1.5, hot.position.z)
      bell.rotation.z = Math.sin(t * 16) * 0.32 * up
      bell.scale.setScalar(Math.max(0.01, up) * 1.15)
      rings.forEach((r, i) => {
        const q = ((k - 0.24 - i * 0.1) / 0.3)
        r.visible = q > 0 && q < 1
        r.position.copy(hot.position)
        r.scale.setScalar(0.6 + q * 4)
        r.material.opacity = 1 - q
      })
    }
  },

  city(g, { contributions }) {
    // One tower per day, a week per column.
    const { from, days } = contributions
    const first = new Date(`${from}T00:00:00Z`).getUTCDay()
    const weeks = Math.ceil((days.length + first) / 7)
    const cell = 0.44
    const max = Math.max(1, ...days)
    box(g, [weeks * cell + 0.7, 0.3, 7 * cell + 0.7], [0, 0, 0], mat(DARK))
    const towers = new THREE.InstancedMesh(unit, new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true }), days.length)
    towers.castShadow = towers.receiveShadow = true
    const m = new THREE.Matrix4()
    const color = new THREE.Color()
    days.forEach((v, i) => {
      const k = i + first
      const h = v ? 0.35 + (v / max) ** 0.55 * 4.4 : 0.07
      m.makeScale(cell * 0.84, h, cell * 0.84)
      m.setPosition((Math.floor(k / 7) - (weeks - 1) / 2) * cell, 0.3 + h / 2, ((k % 7) - 3) * cell)
      towers.setMatrixAt(i, m)
      towers.setColorAt(i, v ? color.set('#5f8f1c').lerp(new THREE.Color(C.lime), Math.min(1, 0.25 + (v / max) ** 0.5)) : color.set('#39414d'))
    })
    g.add(towers)
    return () => {}
  },

  contact(g) {
    // A lighthouse at the end of the road.
    for (const [r0, r1, h, y, c] of [[2, 2.3, 0.6, 0, DARK], [1.35, 1.6, 1.7, 0.6, C.cream], [1.15, 1.35, 1.5, 2.3, C.lime], [0.95, 1.15, 1.3, 3.8, C.cream], [1.35, 1.35, 0.25, 5.1, DARK]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 20), mat(c))
      m.position.y = y + h / 2
      m.castShadow = m.receiveShadow = true
      g.add(m)
    }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1, 16), mat('#fff6cf', { glow: 1.6 }))
    lamp.position.y = 5.85
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.9, 20), mat(C.lime))
    roof.position.y = 6.8
    roof.castShadow = true
    const beams = new THREE.Group()
    beams.position.y = 5.85
    for (const side of [0, Math.PI]) {
      const cone = new THREE.ConeGeometry(2, 15, 24, 1, true)
      cone.translate(0, -7.5, 0)
      cone.rotateZ(Math.PI / 2)
      const b = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ color: '#f4ffc9', transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }))
      b.rotation.y = side
      beams.add(b)
    }
    g.add(lamp, roof, beams)
    return (t) => (beams.rotation.y = t * 0.55)
  },
}
