// The game: walking, jumping, the camera, Ella's hints and the cards.
import * as THREE from 'three'
import { COLORS as C, PLACES } from './data.js'
import { makeElla, makePlayer } from './people.js'
import { createStage, createWorld } from './world.js'

const $ = (id) => document.getElementById(id)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const touch = matchMedia('(pointer: coarse)').matches
document.body.classList.toggle('touch', touch)
if (touch) document.querySelector('.keys').textContent = document.querySelector('.keys').dataset.touch

const quests = PLACES.filter((p) => p.id !== 'hub' && p.id !== 'contact')
const visited = new Set()

start().catch((error) => {
  console.error(error)
  $('play').textContent = 'Read it on GitHub'
  $('play').disabled = false
  $('play').onclick = () => (location.href = 'https://github.com/shubhamxcode')
  document.querySelector('.keys').textContent = 'This device could not start the 3D view.'
})

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' })
  const [contributions] = await Promise.all([fetch('contributions.json').then((r) => r.json()), document.fonts.load('800 44px Bricolage')])
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const stage = createStage(scene, { shadow: touch ? 1024 : 2048 })
  const world = createWorld(scene, { contributions })
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 240)
  const player = makePlayer()
  const ella = makeElla()
  ella.scale.setScalar(0.85)
  scene.add(player, ella)

  // ---- state
  const pos = new THREE.Vector3(0, 0, 6.5)
  const vel = new THREE.Vector3()
  let facing = 0
  let grounded = true
  let safe = PLACES[0]
  let here = null
  let playing = false
  let taken = 0
  let finished = false
  let bubbleUntil = 0
  const eye = new THREE.Vector3()
  const aim = new THREE.Vector3()
  const tmp = new THREE.Vector3()
  ella.position.set(1.6, 2.4, 6)

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.6 : 2))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  resize()

  // ---- keys, mouse and touch
  const keys = new Set()
  const codes = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ShiftLeft: 'run', ShiftRight: 'run' }
  let wantJump = 0
  addEventListener('keydown', (e) => {
    if (!playing) return
    if (e.code === 'Escape') toggleMenu(false)
    const onControl = e.target.closest?.('button, a')
    if (codes[e.code]) {
      keys.add(codes[e.code])
      if (e.code.startsWith('Arrow')) e.preventDefault()
    }
    if (e.code === 'Space' && !onControl) {
      wantJump = 0.15
      e.preventDefault()
    }
  })
  addEventListener('keyup', (e) => keys.delete(codes[e.code]))
  addEventListener('blur', () => keys.clear())

  const stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 }
  const view = $('view')
  view.addEventListener('pointerdown', (e) => {
    toggleMenu(false)
    if (!playing || stick.id !== null) return
    Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 })
    view.setPointerCapture(e.pointerId)
    $('stick').style.left = `${e.clientX}px`
    $('stick').style.top = `${e.clientY}px`
  })
  view.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stick.id) return
    const [dx, dy] = [e.clientX - stick.x, e.clientY - stick.y]
    const len = Math.hypot(dx, dy)
    const k = Math.min(len, 50) / (len || 1) / 50
    stick.dx = dx * k
    stick.dy = dy * k
    $('stick').hidden = len < 6
    $('stick').firstElementChild.style.transform = `translate(${stick.dx * 44}px, ${stick.dy * 44}px)`
  })
  const release = (e) => {
    if (e.pointerId !== stick.id) return
    Object.assign(stick, { id: null, dx: 0, dy: 0 })
    $('stick').hidden = true
  }
  view.addEventListener('pointerup', release)
  view.addEventListener('pointercancel', release)
  $('jump').addEventListener('pointerdown', () => (wantJump = 0.15))

  // ---- cards, map and messages
  const list = $('list')
  for (const p of PLACES) {
    const li = document.createElement('li')
    li.innerHTML = `<button style="--c:${C[p.color]}"><i></i><b></b><small></small></button>`
    li.querySelector('b').textContent = p.name
    li.querySelector('small').textContent = p.kind ?? ''
    li.firstElementChild.onclick = () => {
      toggleMenu(false)
      travel(p)
    }
    p.row = li.querySelector('small')
    list.append(li)
  }
  function toggleMenu(open = $('menu').hidden) {
    $('menu').hidden = !open
    $('menu-open').setAttribute('aria-expanded', open)
  }
  $('menu-open').onclick = () => toggleMenu()

  function travel(p) {
    pos.set(p.x, p.h + 5, p.z + p.r - 1.7)
    vel.set(0, 0, 0)
    grounded = false
    facing = Math.PI
    document.activeElement?.blur()
  }

  function score() {
    $('count').textContent = `${visited.size}/${quests.length} places`
    $('gem-count').textContent = `${taken}/${world.gems.length} tools`
  }
  score()

  let toastTimer
  function toast(text) {
    $('toast').textContent = text
    $('toast').classList.add('on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => $('toast').classList.remove('on'), 1700)
  }
  function say(text, seconds = 6) {
    $('bubble').textContent = text
    $('bubble').hidden = false
    bubbleUntil = clock + seconds
  }

  function enter(p) {
    here = p
    const panel = $('panel')
    if (!p || p.id === 'hub') {
      panel.hidden = true
      return
    }
    panel.replaceChildren()
    const add = (tag, cls, text, parent = panel) => {
      const el = document.createElement(tag)
      if (cls) el.className = cls
      if (text) el.textContent = text
      parent.append(el)
      return el
    }
    panel.style.setProperty('--hue', C[p.color])
    add('h2', '', p.name)
    add('p', 'role', p.role)
    if (p.when) add('p', 'when', p.when)
    add('p', '', p.text)
    if (p.stack) add('p', 'stack', p.stack)
    if (p.links) {
      const links = add('div', 'links')
      for (const [name, href] of p.links) {
        const a = add('a', 'key', name, links)
        a.href = href
        if (!href.startsWith('mailto:')) a.target = '_blank'
        a.rel = 'noopener'
      }
    }
    panel.hidden = true
    void panel.offsetWidth
    panel.hidden = false
    say(p.ella)
    if (p.id !== 'contact' && !visited.has(p.id)) {
      visited.add(p.id)
      p.row.textContent = 'Visited'
      score()
      if (visited.size === quests.length && !finished) {
        finished = true
        confetti.burst(pos)
        toast('You have seen everything!')
      }
    }
  }

  // ---- confetti for anyone who sees it all
  const confetti = (() => {
    const count = 240
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), count)
    mesh.frustumCulled = false
    mesh.visible = false
    const bits = Array.from({ length: count }, (_, i) => {
      mesh.setColorAt(i, new THREE.Color(Object.values(C)[i % 7]))
      return { p: new THREE.Vector3(), v: new THREE.Vector3(), r: Math.random() * 6 }
    })
    const o = new THREE.Object3D()
    let life = 0
    scene.add(mesh)
    return {
      burst(at) {
        life = 5
        for (const b of bits) {
          b.p.copy(at).add(tmp.set(0, 2, 0))
          b.v.set((Math.random() - 0.5) * 12, 8 + Math.random() * 9, (Math.random() - 0.5) * 12)
        }
      },
      update(dt) {
        mesh.visible = (life -= dt) > 0
        if (!mesh.visible) return
        bits.forEach((b, i) => {
          b.v.y -= 12 * dt
          b.v.multiplyScalar(1 - 1.4 * dt)
          b.p.addScaledVector(b.v, dt)
          o.position.copy(b.p)
          o.rotation.set(b.r + life * 5, b.r * 2 + life * 3, 0)
          o.scale.setScalar(Math.min(1, life))
          o.updateMatrix()
          mesh.setMatrixAt(i, o.matrix)
        })
        mesh.instanceMatrix.needsUpdate = true
      },
    }
  })()

  // ---- one step of the game
  function step(dt) {
    let x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) + stick.dx
    let z = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0) + stick.dy
    const len = Math.hypot(x, z)
    if (len > 1) {
      x /= len
      z /= len
    }
    const pace = keys.has('run') || (touch && len > 0.92) ? 13 : 8.5
    const grip = 1 - Math.exp(-dt * (grounded ? 14 : 5))
    vel.x += (x * pace - vel.x) * grip
    vel.z += (z * pace - vel.z) * grip

    wantJump -= dt
    if (wantJump > 0 && grounded) {
      vel.y = 11.5
      grounded = false
      wantJump = 0
    }

    // On foot you stop at the edge. Only a jump can take you over it.
    let nx = pos.x + vel.x * dt
    let nz = pos.z + vel.z * dt
    for (const c of world.colliders) {
      if (Math.abs(pos.y - c.y) > 3.2) continue
      const [dx, dz] = [nx - c.x, nz - c.z]
      const d = Math.hypot(dx, dz)
      const r = c.r + 0.35
      if (d < r && d > 0.001) {
        nx = c.x + (dx / d) * r
        nz = c.z + (dz / d) * r
      }
    }
    if (grounded && world.ground(nx, nz) === null) {
      if (world.ground(nx, pos.z) !== null) nz = pos.z
      else if (world.ground(pos.x, nz) !== null) nx = pos.x
      else {
        // Slide along slanted bridges: try the two diagonals of the move.
        const d = Math.hypot(nx - pos.x, nz - pos.z)
        const a = Math.atan2(nz - pos.z, nx - pos.x)
        const turn = [0.5, -0.5, 1, -1, 1.35, -1.35].find((t) => world.ground(pos.x + Math.cos(a + t) * d, pos.z + Math.sin(a + t) * d) !== null)
        if (turn === undefined) [nx, nz] = [pos.x, pos.z]
        else [nx, nz] = [pos.x + Math.cos(a + turn) * d * Math.cos(turn), pos.z + Math.sin(a + turn) * d * Math.cos(turn)]
      }
    }
    pos.x = nx
    pos.z = nz

    const floor = world.ground(pos.x, pos.z)
    if (grounded) pos.y += ((floor ?? pos.y) - pos.y) * Math.min(1, dt * 25)
    else {
      vel.y -= 30 * dt
      const before = pos.y
      pos.y += vel.y * dt
      if (floor !== null && vel.y <= 0 && pos.y <= floor && before >= floor - 0.6) {
        pos.y = floor
        vel.y = 0
        grounded = true
      }
    }
    if (pos.y < safe.h - 16) {
      travel(safe)
      say('Careful! The edge is real.', 4)
    }

    const speed = Math.hypot(vel.x, vel.z)
    if (speed > 0.6) {
      const want = Math.atan2(vel.x, vel.z)
      facing += Math.atan2(Math.sin(want - facing), Math.cos(want - facing)) * (1 - Math.exp(-dt * 12))
    }
    player.position.copy(pos)
    player.rotation.y = facing
    player.userData.animate(clock, Math.min(1, speed / 8), !grounded)

    const on = PLACES.find((p) => Math.hypot(pos.x - p.x, pos.z - p.z) < p.r)
    if (on && grounded) safe = on
    if (on !== here && (on || !here || Math.hypot(pos.x - here.x, pos.z - here.z) > here.r + 1)) enter(on ?? null)

    for (const g of world.gems) {
      if (g.taken || tmp.copy(g.group.position).sub(pos).setY(0).length() > 1.35 || Math.abs(g.base - pos.y) > 3) continue
      g.taken = clock
      taken++
      toast(`+ ${g.name}`)
      score()
      $('gems').classList.remove('pop')
      void $('gems').offsetWidth
      $('gems').classList.add('pop')
      if (taken === world.gems.length) say('That is his whole stack!')
    }
  }

  // ---- Ella floats beside the player and says what you are looking at
  function guide(dt) {
    const side = facing + Math.PI * 0.62
    tmp.set(pos.x + Math.sin(side) * 1.7, pos.y + 2.5 + Math.sin(clock * 2) * 0.14, pos.z + Math.cos(side) * 1.7 + 0.3)
    ella.position.lerp(tmp, 1 - Math.exp(-dt * 4.5))
    ella.rotation.y = Math.sin(clock * 0.9) * 0.25
    ella.rotation.x = -0.35
    ella.userData.blink(clock)
    const bubble = $('bubble')
    if (!bubble.hidden) {
      if (clock > bubbleUntil) bubble.hidden = true
      else {
        tmp.copy(ella.position).setY(ella.position.y - 0.55).project(camera)
        // Under Ella, on her side of the player, so it never hides the sign ahead.
        const ex = ((tmp.x + 1) / 2) * innerWidth
        const y = Math.max(70, ((1 - tmp.y) / 2) * innerHeight + 6)
        const px = ((tmp.copy(pos).project(camera).x + 1) / 2) * innerWidth
        const edge = ex < px ? px - 38 - bubble.offsetWidth : px + 38
        const x = Math.min(innerWidth - bubble.offsetWidth - 10, Math.max(10, edge))
        bubble.style.transform = `translate(${x}px, ${y}px)`
      }
    }
  }

  function look(dt) {
    const tall = innerHeight > innerWidth
    if (!playing) {
      const a = calm ? 0.35 : Math.sin(clock * 0.12) * 0.55
      const d = tall ? 82 : 60
      eye.set(Math.sin(a) * d, tall ? 44 : 30, -36 + Math.cos(a) * d)
      aim.set(0, tall ? -12 : -3, -36)
      camera.position.copy(eye)
      camera.lookAt(aim)
      return
    }
    const open = here && here.id !== 'hub'
    const back = here?.id === 'city' ? 1.3 : tall && here ? 1.2 : 1
    const d = (tall ? 1.32 : 1) * back
    eye.set(pos.x, pos.y + 11.5 * d, pos.z + 14 * d)
    // Leave room for the card: below it on a phone, beside it on a wide screen.
    aim.set(pos.x + (open && !tall ? 2.6 : 0), pos.y + (open && tall ? 5.6 : 0.8), pos.z - 2.6)
    if (open && !tall) eye.x += 2.6
    const k = 1 - Math.exp(-dt * 4)
    camera.position.lerp(eye, k)
    look.at ??= aim.clone()
    look.at.lerp(aim, k)
    camera.lookAt(look.at)
  }

  // ---- go
  world.nameSign.visible = false
  let clock = 0
  let last
  function frame(now) {
    const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
    last = now
    clock += dt
    if (playing) step(dt)
    else {
      player.position.copy(pos)
      player.userData.animate(clock, 0, false)
    }
    world.update(clock, playing ? pos : null)
    look(dt)
    guide(dt)
    confetti.update(dt)
    stage.follow(playing ? pos.x : 0, playing ? pos.y : 0, playing ? pos.z - 5 : 0)
    renderer.render(scene, camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  $('play').disabled = false
  $('play').textContent = 'Play'
  $('play').onclick = () => {
    playing = true
    world.nameSign.visible = true
    here = PLACES[0]
    look.at = new THREE.Vector3(0, -3, -36)
    document.body.classList.remove('intro')
    $('play').blur()
    say('Hi, I am Ella. Shubham built me. Pick any bridge and I will show you around.', 8)
  }
}
