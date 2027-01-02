// Builds the floating islands, bridges, trees and stack gems, and answers "what is under my feet?".
import * as THREE from 'three'
import { BRIDGES, COLORS as C, EXTRA_GEMS, PLACES } from './data.js'
import { box, landmarks, mat } from './landmarks.js'
import { word } from './letters.js'

const BRIDGE_W = 1.55

function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function label(text, color) {
  const c = document.createElement('canvas')
  const g = c.getContext('2d')
  const font = '800 44px Bricolage, sans-serif'
  g.font = font
  c.width = Math.ceil(g.measureText(text).width) + 48
  c.height = 72
  g.font = font
  g.fillStyle = 'rgba(14,12,26,.82)'
  g.beginPath()
  g.roundRect(0, 0, c.width, c.height, 36)
  g.fill()
  g.fillStyle = color
  g.textBaseline = 'middle'
  g.fillText(text, 24, 38)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }))
  s.scale.set((c.width / 72) * 0.62, 0.62, 1)
  return s
}

// A chunky island: mossy top, earth rim, rock underneath.
function island(p, rnd) {
  const g = new THREE.Group()
  const n = Math.round(14 + p.r)
  const rim = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const r = p.r * (1.03 + rnd() * 0.07)
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  const rings = [
    { y: 0, s: 1, j: 0, c: '#7fae4a' },
    { y: -0.55, s: 1.015, j: 0, c: '#6b9a3f' },
    { y: -0.56, s: 0.97, j: 0.02, c: '#8a5f4d' },
    { y: -1.7, s: 0.9, j: 0.07, c: '#74503f' },
    { y: -p.r * 0.42, s: 0.62, j: 0.16, c: '#5a4356' },
    { y: -p.r * 0.85, s: 0.24, j: 0.14, c: '#46365a' },
  ]
  const at = rings.map((ring) => rim.map(([x, z]) => [x * (ring.s + (rnd() - 0.5) * ring.j), ring.y + (rnd() - 0.5) * ring.j * 5, z * (ring.s + (rnd() - 0.5) * ring.j)]))
  const pos = []
  const col = []
  const tri = (a, b, d, hex, shade = 1) => {
    pos.push(...a, ...b, ...d)
    const c = new THREE.Color(hex).multiplyScalar(shade)
    for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b)
  }
  const green = new THREE.Color('#86b64e').lerp(new THREE.Color(C[p.color]), 0.12)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    const inner = (q) => [q[0] * 0.55, 0, q[2] * 0.55]
    const hex = '#' + green.getHexString()
    tri([0, 0, 0], inner(at[0][j]), inner(at[0][i]), hex, 1.04 + rnd() * 0.05)
    tri(inner(at[0][i]), inner(at[0][j]), at[0][j], hex, 0.97 + rnd() * 0.06)
    tri(inner(at[0][i]), at[0][j], at[0][i], hex, 0.97 + rnd() * 0.06)
    for (let k = 0; k < rings.length - 1; k++) {
      const shade = 0.9 + rnd() * 0.2
      tri(at[k][i], at[k][j], at[k + 1][j], rings[k + 1].c, shade)
      tri(at[k][i], at[k + 1][j], at[k + 1][i], rings[k + 1].c, shade)
    }
    tri(at[5][i], at[5][j], [0, -p.r * 1.15, 0], '#3c2f52')
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }))
  mesh.receiveShadow = true
  g.add(mesh)
  g.position.set(p.x, p.h, p.z)
  return g
}

export function createWorld(scene, { contributions }) {
  const rnd = random(20270102)
  const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]))
  const ticks = []
  const colliders = []
  const nameSign = new THREE.Group()

  // ---- islands and their landmarks
  for (const p of PLACES) {
    const g = island(p, rnd)
    scene.add(g)
    if (p.id === 'hub') {
      g.add(nameSign)
      // His name, standing either side of the middle bridge like a gate.
      for (const [text, x, turn] of [['Shubham', -5.4, 0.3], ['Varshney', 5.4, -0.3]]) {
        const w = word(text, 2, 0.55, '#fbf8f0', '#6f9a26')
        w.rotation.set(-0.3, turn, 0, 'YXZ')
        w.position.set(x, 0, -5.2)
        nameSign.add(w)
        for (let i = -4; i <= 4; i++) colliders.push({ x: x + i * Math.cos(turn), z: -5 - i * Math.sin(turn), r: 0.5, y: 0 })
      }
      continue
    }
    const spot = new THREE.Group()
    spot.position.z = p.id === 'city' ? 0 : -1.6
    g.add(spot)
    ticks.push([p, landmarks[p.id](spot, { contributions })])
    const sign = word(p.name, p.id === 'city' ? 2.2 : Math.min(1.7, 12 / p.name.length), 0.4, '#fbf8f0', C[p.color])
    const signZ = p.id === 'city' ? 4.6 : p.id === 'notifyrr' ? 2.6 : p.id === 'contact' ? 2 : 1.9
    sign.rotation.x = -0.5
    sign.position.set(0, 0, signZ)
    g.add(sign)
    const half = sign.userData.width / 2
    for (let x = -half + 0.3; x < half; x += 0.7) colliders.push({ x: p.x + x, z: p.z + signZ - 0.1, r: 0.45, y: p.h })
    // What the player cannot walk through: circles spread along the landmark.
    const wide = { city: [11.8, 1.9, 0], ella: [0, 2.5, 0], contact: [0, 2.4, 0], college: [1, 2.4, 0], notifyrr: [1.2, 2.7, 0], reviewiq: [1.8, 1.7, -0.6], redcircle: [4, 1.2, 0.4], adsflicker: [2.6, 1.6, 0], paperx: [3.5, 1.3, 0], ashnaai: [2.5, 1.3, 0] }[p.id]
    const count = Math.max(1, Math.ceil((wide[0] * 2) / wide[1]) + 1)
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0 : -wide[0] + (i / (count - 1)) * wide[0] * 2
      colliders.push({ x: p.x + x, z: p.z + spot.position.z + wide[2], r: wide[1], y: p.h })
    }
  }

  // ---- bridges
  const planks = []
  const posts = []
  const bridges = BRIDGES.map(([a, b, color, gems]) => {
    const [A, B] = [byId[a], byId[b]]
    const dir = new THREE.Vector2(B.x - A.x, B.z - A.z)
    const gap = dir.length()
    dir.normalize()
    const start = { x: A.x + dir.x * (A.r - 0.5), z: A.z + dir.y * (A.r - 0.5), h: A.h }
    const len = gap - A.r - B.r + 1
    const turn = Math.atan2(dir.x, dir.y)
    const slope = Math.atan2(B.h - A.h, len)
    const count = Math.round(len / 0.62)
    for (let i = 0; i <= count; i++) {
      const k = i / count
      const at = [start.x + dir.x * len * k, A.h + (B.h - A.h) * k, start.z + dir.y * len * k]
      const clear = Math.min(Math.hypot(at[0] - A.x, at[2] - A.z) - A.r, Math.hypot(at[0] - B.x, at[2] - B.z) - B.r)
      if (clear < 0.2) continue
      planks.push({ at, turn, slope, tint: 0.85 + rnd() * 0.3 })
      if (i % 4 === 2) for (const s of [-1, 1]) posts.push({ at: [at[0] + dir.y * s * 1.5, at[1], at[2] - dir.x * s * 1.5], color })
    }
    return { a: A, b: B, start, dir, len, gems, color }
  })
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const plank = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 0.18, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.9 }), planks.length)
  planks.forEach((b, i) => {
    q.setFromEuler(new THREE.Euler(-b.slope, b.turn, 0, 'YXZ'))
    plank.setMatrixAt(i, m.compose(new THREE.Vector3(b.at[0], b.at[1] - 0.09, b.at[2]), q, new THREE.Vector3(1, 1, 1)))
    plank.setColorAt(i, new THREE.Color('#c08a5e').multiplyScalar(b.tint))
  })
  plank.receiveShadow = plank.castShadow = true
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.75, 0.2), new THREE.MeshStandardMaterial({ color: '#4b3a45', roughness: 0.9 }), posts.length)
  const bulb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.19, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), posts.length)
  posts.forEach((b, i) => {
    post.setMatrixAt(i, m.makeTranslation(b.at[0], b.at[1] + 0.37, b.at[2]))
    bulb.setMatrixAt(i, m.makeTranslation(b.at[0], b.at[1] + 0.9, b.at[2]))
    bulb.setColorAt(i, new THREE.Color(C[b.color]).lerp(new THREE.Color('#ffffff'), 0.2))
  })
  post.castShadow = true
  scene.add(plank, post, bulb)

  // ---- what is under your feet, or null for thin air
  function ground(x, z) {
    let best = null
    for (const p of PLACES) if (Math.hypot(x - p.x, z - p.z) < p.r) best = Math.max(best ?? -99, p.h)
    if (best !== null) return best
    for (const b of bridges) {
      const [dx, dz] = [x - b.start.x, z - b.start.z]
      const along = dx * b.dir.x + dz * b.dir.y
      if (along < 0 || along > b.len || Math.abs(dx * b.dir.y - dz * b.dir.x) > BRIDGE_W) continue
      best = Math.max(best ?? -99, b.a.h + (b.b.h - b.a.h) * (along / b.len))
    }
    return best
  }

  // ---- trees and rocks along the rims, clear of bridges and signs
  const trees = []
  const rocks = []
  for (const p of PLACES) {
    const exits = bridges.filter((b) => b.a === p || b.b === p).map((b) => (b.a === p ? Math.atan2(b.dir.y, b.dir.x) : Math.atan2(-b.dir.y, -b.dir.x)))
    const tries = Math.round(p.r * 2.6)
    for (let i = 0; i < tries; i++) {
      const a = (i / tries) * Math.PI * 2 + rnd() * 0.2
      const clear = exits.every((e) => Math.abs(Math.atan2(Math.sin(a - e), Math.cos(a - e))) > 3.1 / p.r)
      // Nothing tall on the near side, where it would hide the player.
      const near = Math.sin(a) > 0.35
      if (!clear || rnd() < 0.25) continue
      const r = p.r - 0.9 - rnd() * 0.9
      const spot = { x: p.x + Math.cos(a) * r, y: p.h, z: p.z + Math.sin(a) * r, s: 0.75 + rnd() * 0.6, c: rnd() }
      if (near) rocks.push(spot)
      else {
        trees.push(spot)
        colliders.push({ x: spot.x, z: spot.z, r: 0.45, y: p.h })
      }
    }
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.19, 0.9, 6), new THREE.MeshStandardMaterial({ color: '#6d4a3c', roughness: 1 }), trees.length)
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), trees.length * 2)
  const leafColors = ['#e58a4f', '#f0a94f', '#5f9d57', '#4b8a63', '#d9665c']
  trees.forEach((t, i) => {
    trunk.setMatrixAt(i, m.compose(new THREE.Vector3(t.x, t.y + 0.42 * t.s, t.z), q.identity(), new THREE.Vector3(t.s, t.s, t.s)))
    q.setFromEuler(new THREE.Euler(t.c * 3, t.c * 6, 0))
    const c = new THREE.Color(leafColors[Math.floor(t.c * 5)])
    leaf.setMatrixAt(i * 2, m.compose(new THREE.Vector3(t.x, t.y + 1.45 * t.s, t.z), q, new THREE.Vector3(t.s, t.s * 1.05, t.s)))
    leaf.setMatrixAt(i * 2 + 1, m.compose(new THREE.Vector3(t.x + 0.1, t.y + 2.25 * t.s, t.z), q, new THREE.Vector3(t.s * 0.66, t.s * 0.75, t.s * 0.66)))
    leaf.setColorAt(i * 2, c)
    leaf.setColorAt(i * 2 + 1, c.clone().multiplyScalar(1.15))
  })
  const rock = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.36, 0), new THREE.MeshStandardMaterial({ color: '#a7a3b5', roughness: 1, flatShading: true }), rocks.length)
  rocks.forEach((t, i) => {
    q.setFromEuler(new THREE.Euler(t.c * 5, t.c * 9, t.c))
    rock.setMatrixAt(i, m.compose(new THREE.Vector3(t.x, t.y + 0.1, t.z), q, new THREE.Vector3(t.s * 1.2, t.s * 0.8, t.s)))
  })
  trunk.castShadow = leaf.castShadow = leaf.receiveShadow = rock.castShadow = rock.receiveShadow = true
  scene.add(trunk, leaf, rock)

  // ---- clouds drifting under the islands
  const clouds = new THREE.Group()
  const puff = new THREE.IcosahedronGeometry(1, 1)
  const white = new THREE.MeshStandardMaterial({ color: '#ffd9d2', roughness: 1, flatShading: true, emissive: '#7a4a78', emissiveIntensity: 0.35 })
  for (let i = 0; i < 26; i++) {
    const c = new THREE.Group()
    for (let k = 0; k < 4; k++) {
      const b = new THREE.Mesh(puff, white)
      b.position.set((k - 1.5) * 2.1 + rnd(), rnd() * 0.7, rnd() * 1.6)
      b.scale.set(1.9 + rnd() * 1.3, 0.9 + rnd() * 0.6, 1.6 + rnd())
      c.add(b)
    }
    c.position.set((rnd() - 0.5) * 150, -11 - rnd() * 12, 22 - rnd() * 150)
    c.scale.setScalar(0.9 + rnd() * 1.1)
    clouds.add(c)
  }
  scene.add(clouds)

  // ---- gems, one per tool in the stack
  const gemShape = new THREE.OctahedronGeometry(0.42, 0)
  const gems = []
  const addGem = (name, color, x, y, z) => {
    const g = new THREE.Group()
    const stone = new THREE.Mesh(gemShape, mat(C[color], { glow: 0.55, rough: 0.25 }))
    stone.scale.y = 1.3
    stone.castShadow = true
    const tag = label(name, '#fbf8f0')
    tag.position.y = 1.15
    g.add(stone, tag)
    g.position.set(x, y + 1.05, z)
    scene.add(g)
    gems.push({ name, color: C[color], group: g, stone, base: y + 1.05, taken: 0 })
  }
  for (const b of bridges) {
    b.gems.forEach((name, i) => {
      const k = (i + 1) / (b.gems.length + 1)
      addGem(name, b.color, b.start.x + b.dir.x * b.len * k, b.a.h + (b.b.h - b.a.h) * k, b.start.z + b.dir.y * b.len * k)
    })
  }
  for (const [id, color, name, dx, dz] of EXTRA_GEMS) addGem(name, color, byId[id].x + dx, byId[id].h, byId[id].z + dz)

  function update(t, player) {
    for (const [p, tick] of ticks) {
      const near = player && Math.hypot(player.x - p.x, player.z - p.z) < p.r + 6
      tick(t, near ? Math.atan2(player.x - p.x, player.z - p.z + 1.6) : undefined)
    }
    clouds.children.forEach((c, i) => (c.position.x = ((c.position.x + 75 + 0.006 * (1 + (i % 3))) % 150) - 75))
    gems.forEach((g, i) => {
      if (g.taken) {
        // Spin up and vanish.
        const k = Math.min(1, (t - g.taken) / 0.5)
        g.group.position.y = g.base + k * 2
        g.group.scale.setScalar(Math.max(0.001, 1 - k))
        g.group.visible = k < 1
        return
      }
      g.stone.rotation.y = t * 1.6 + i
      g.group.position.y = g.base + Math.sin(t * 2 + i) * 0.12
    })
  }
  return { update, ground, colliders, gems, places: PLACES, byId, nameSign }
}

/** Light and sky shared by the game and the README pictures. */
export function createStage(scene, { shadow = 2048, span = 24 } = {}) {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 256
  const g = c.getContext('2d')
  const sky = g.createLinearGradient(0, 0, 0, 256)
  for (const [at, color] of [[0, '#2b2160'], [0.4, '#6a3f86'], [0.75, '#c8657f'], [1, '#f19a78']]) sky.addColorStop(at, color)
  g.fillStyle = sky
  g.fillRect(0, 0, 4, 256)
  scene.background = new THREE.CanvasTexture(c)
  scene.background.colorSpace = THREE.SRGBColorSpace
  scene.fog = new THREE.Fog('#9a5585', 60, 230)
  scene.add(new THREE.HemisphereLight('#cfc4ff', '#8a5a6e', 1.7))
  const sun = new THREE.DirectionalLight('#ffe0b8', 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(shadow, shadow)
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 90 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)
  return {
    follow(x, y, z) {
      sun.target.position.set(x, y, z)
      sun.position.set(x - 16, y + 30, z + 14)
    },
  }
}
