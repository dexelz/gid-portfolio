import * as T from 'three'
import { makeCity } from './city.js'
import { createPipeline } from './render.js'
import { guides, playerModel } from './character.js'
import { projects } from './portfolio.js'
import { visitors } from './visitors.js'
import { tunnelLights } from './tunnel.js'

const { damp, lerp, clamp } = T.MathUtils
const deltaAngle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const zero = new T.Vector3()

export async function createWorld(canvas, ui) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x0d0b13)
  scene.fog = new T.FogExp2(0x151223, 0.006)
  const camera = new T.PerspectiveCamera(55, 1, 0.09, 260)
  camera.rotation.order = 'YXZ'
  const pipeline = createPipeline(canvas, scene, camera)
  const plaza = new T.Group(),
    tunnel = new T.Group()
  scene.add(plaza, tunnel)
  const city = await makeCity(plaza, pipeline.renderer)
  const streaks = tunnelLights(tunnel)
  const network = visitors(plaza)
  let connected = 1
  const player = playerModel()
  const crowd = guides(plaza)
  scene.add(player.root)
  scene.add(new T.HemisphereLight(0xffe6ff, 0x8c88ef, 1.05))
  const key = new T.DirectionalLight(0xff918f, 1.1)
  key.position.set(-5, 7, 3)
  const rim = new T.DirectionalLight(0x809dff, 3.8)
  rim.position.set(1, 2, -3)
  scene.add(key, rim)
  const pickables = [...crowd.bots, ...city.panels.map((p) => p.display), city.drone]
  const raycaster = new T.Raycaster()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let quality = 1,
    elapsed = 0,
    frames = 0,
    lastTime = performance.now(),
    t = 0
  let yaw = 0,
    pitch = 0,
    facing = 0,
    jumpSpeed = 0,
    landing = 0,
    speed = 0
  let blend = 0,
    sceneTime = 0,
    zoom = 0,
    orbit = 0,
    elevation = 0,
    parallaxX = 0,
    parallaxY = 0,
    nearby = null,
    pointer = null,
    moved = false
  let prevPage = '',
    walked = 0
  const pos = new T.Vector3(),
    velocity = new T.Vector3(),
    forward = new T.Vector3()
  const target = new T.Vector3(),
    cursor = new T.Vector2(),
    stick = new T.Vector2(),
    follow = new T.Vector3()
  const portrait = () => Math.max(0, Math.min(1, (0.94 - camera.aspect) * 2.2))
  const keys = new Set()
  const reset = () => {
    pos.set(0, 0, 0)
    velocity.setScalar(0)
    follow.setScalar(0)
    yaw = pitch = orbit = elevation = zoom = speed = facing = jumpSpeed = landing = 0
    keys.clear()
  }
  const input = (key, down) => {
    if (!down) return keys.delete(key)
    if (key === 'jump' && pos.y === 0 && jumpSpeed === 0) {
      jumpSpeed = 7.6
      ui.event('jump')
    }
    keys.add(key)
  }
  function physics(dt) {
    const x = Number(keys.has('right')) - Number(keys.has('left')) + stick.x
    const z = Number(keys.has('down')) - Number(keys.has('up')) + stick.y
    forward.set(x, 0, z).clampLength(0, 1).applyAxisAngle(T.Object3D.DEFAULT_UP, orbit)
    speed = damp(speed, forward.length(), 15, dt)
    velocity.lerp(forward.multiplyScalar(ui.page === 'tutorial' ? 3.4 : 8.1), 1 - Math.exp(-14 * dt))
    if (x || z) {
      facing += deltaAngle(facing, Math.atan2(velocity.x, velocity.z)) * (1 - Math.exp(-16 * dt))
    }
    const oldX = pos.x,
      oldZ = pos.z
    pos.addScaledVector(velocity, dt)
    // Keep the walkable area inside the ring of signs.
    if (ui.page === 'tutorial') {
      const edge = Math.hypot(pos.x, pos.z)
      if (edge > 3) {
        pos.x *= 3 / edge
        pos.z *= 3 / edge
      }
    }
    const border = Math.hypot(pos.x, pos.z - 3)
    if (border > 31) {
      pos.x *= 31 / border
      pos.z = 3 + ((pos.z - 3) * 31) / border
    }
    landing = Math.max(0, landing - dt * 2.7)
    if (jumpSpeed !== 0 || pos.y > 0) {
      jumpSpeed -= 19 * dt
      pos.y += jumpSpeed * dt
      if (pos.y <= 0) {
        pos.y = jumpSpeed = 0
        landing = 1
      }
    }
    walked += Math.hypot(pos.x - oldX, pos.z - oldZ)
    if (!moved && walked > 60) {
      moved = true
      ui.event('walk')
    }
  }

  function cameraPath(dt) {
    const works = ui.page === 'works'
    const mobile = portrait()
    const progress = reduced ? 1 : T.MathUtils.smootherstep(sceneTime, 0, 1.04)
    blend = works ? progress : 0
    parallaxX = damp(parallaxX, reduced ? 0 : cursor.x, 4.2, dt)
    parallaxY = damp(parallaxY, reduced ? 0 : cursor.y, 4.2, dt)
    if (works) {
      const main = city.panels[0]
      const dist = main.width * Math.max(1.02, 1.16 / camera.aspect) * (1 + 0.36 * (1 - progress))
      const y = lerp(1.38, main.y, mobile) + parallaxY * 0.69
      camera.position.set(parallaxX * 2.35, y, main.display.position.z + dist)
      target.copy(main.display.position)
      target.x += parallaxX * 0.2
      camera.lookAt(target)
      camera.fov = 55
    } else {
      orbit = damp(orbit, yaw, 12, dt)
      elevation = damp(elevation, pitch, 12, dt)
      zoom = damp(zoom, reduced ? 0 : speed, 4.7, dt)
      const radius = 10 + mobile * 1.35
      const lift = 2.06 - 0.18 * zoom + 0.02 * mobile
      // The jump moves the camera and avatar together. Camera lag
      // remains horizontal so the face stays framed at the apex.
      follow.lerp(pos, 1 - Math.exp(-17 * dt))
      const z = radius * Math.cos(elevation) + lift * Math.sin(elevation)
      const y = Math.max(0.22, lift * Math.cos(elevation) - radius * Math.sin(elevation))
      camera.position.set(follow.x + Math.sin(orbit) * z, pos.y + y, follow.z + Math.cos(orbit) * z)
      camera.rotation.set(elevation, orbit, 0, 'YXZ')
      camera.fov = 55 + zoom * 17 + mobile * 14
    }
    camera.updateProjectionMatrix()
  }
  function updateNearby() {
    const bot = crowd.tick(t, pos, camera, ui.page === 'works' ? blend : 0)
    let target = bot?.userData.target ?? null
    if (target === null) {
      for (const panel of city.panels) {
        const p = panel.display.position
        if (Math.hypot(p.x - pos.x, p.z - pos.z) < 22) target = panel.display.userData.target
      }
    }
    if (ui.page !== 'explore') target = null
    if (target !== nearby) {
      nearby = target
      ui.near(nearby)
    }
  }
  function update(dt) {
    const { page, index } = ui
    if (prevPage !== page) {
      if (page === 'tutorial') reset()
      if (page === 'explore' && prevPage === 'tutorial') {
        pos.x = pos.z = follow.x = follow.z = 0
        facing = 0
      }
      sceneTime = 0
      prevPage = page
    }
    if (!reduced) t += dt
    sceneTime += dt
    const about = page === 'about'
    tunnel.visible = about
    plaza.visible = !about
    if (about) {
      camera.fov = 55
      camera.updateProjectionMatrix()
      camera.position.set(0, 1.26, 8)
      camera.rotation.set(0, 0, 0, 'YXZ')
      streaks(reduced ? 1.7 : sceneTime, camera.aspect)
      const flyIn = reduced ? 1 : T.MathUtils.smootherstep(sceneTime, 0, 0.9)
      player.root.position.set(
        -0.31 + Math.sin(t * 0.8) * 0.11,
        0.38 - 0.27 * portrait() + Math.sin(t * 2) * 0.08,
        lerp(-8, 1.9, flyIn),
      )
      player.root.rotation.set(
        0.16,
        1.02 + 0.42 * Math.sin(t * 3.2),
        -0.78 + 0.12 * Math.sin(t * 2.9) + 1.55 * (1 - flyIn),
      )
      player.root.visible = true
      player.animate(t, dt, reduced ? 0 : 0.8, 0.65, 0)
    } else {
      if (page === 'explore' || page === 'tutorial') physics(dt)
      cameraPath(dt)
      player.root.visible = page !== 'works'
      player.root.position.copy(pos)
      player.root.rotation.set(0, facing, 0)
      player.animate(t, dt, speed, pos.y, landing, page === 'tutorial')
      city.animate(t, index, blend, page, sceneTime, reduced)
    }
    connected = network.tick(t, dt, pos, facing, speed)
    updateNearby()
  }
  function frame(now) {
    const real = (now - lastTime) / 1000
    lastTime = now
    const dt = clamp(real, 0.001, 0.05)
    update(dt)
    pipeline.draw(t, player.root.visible ? player.root.position : zero, ui.page === 'tutorial')
    frames++
    elapsed += real
    if (elapsed >= 1) {
      const fps = Math.round(frames / elapsed)
      ui.stats(fps, connected)
      if (frames > 6 && fps < 33 && quality > 0.62) {
        quality = Math.max(0.6, quality - 0.15)
        pipeline.resize(quality)
      }
      elapsed = frames = 0
    }
    requestAnimationFrame(frame)
  }
  function pick(e) {
    raycaster.setFromCamera(
      { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 },
      camera,
    )
    let object = raycaster.intersectObjects(
      pickables.filter((p) => p.visible),
      true,
    )[0]?.object
    while (object && object.userData.target === undefined) object = object.parent
    return object?.userData.target
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pointer || ui.page === 'about') return
    pointer = { x: e.clientX, y: e.clientY, yaw, pitch, id: e.pointerId, dragged: false }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    cursor.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    if (!pointer) {
      canvas.style.cursor = ui.page === 'works' || pick(e) !== undefined ? 'pointer' : 'grab'
      return
    }
    if (pointer.id !== e.pointerId) return
    const dx = e.clientX - pointer.x,
      dy = e.clientY - pointer.y
    if (Math.hypot(dx, dy) < 6 && !pointer.dragged) return
    pointer.dragged = true
    if (ui.page === 'explore') {
      yaw = pointer.yaw + dx * 0.011
      pitch = clamp(pointer.pitch - dy * 0.0045, -0.96, 0.178)
      if (Math.abs(yaw) > Math.PI * 2) ui.event('spin')
      canvas.style.cursor = 'grabbing'
    }
  })
  canvas.addEventListener('pointerup', (e) => {
    if (pointer?.id !== e.pointerId) return
    const dx = e.clientX - pointer.x
    if (ui.page === 'works') {
      const swipe = Math.abs(e.clientY - pointer.y) > Math.abs(dx) ? e.clientY - pointer.y : dx
      if (Math.abs(swipe) > 40) ui.open((ui.index + (swipe < 0 ? 1 : -1) + projects.length) % projects.length)
      else if (!pointer.dragged) ui.view()
    } else if (!pointer.dragged) {
      const target = pick(e)
      if (target !== undefined) ui.open(target)
    }
    pointer = null
    canvas.style.cursor = 'grab'
  })
  canvas.addEventListener('pointercancel', () => {
    pointer = null
  })
  window.addEventListener('blur', () => {
    keys.clear()
    pointer = null
  })
  window.addEventListener('resize', () => {
    quality = 1
    pipeline.resize(quality)
  })
  pipeline.resize()
  update(1 / 60)
  pipeline.draw(t, player.root.position)
  requestAnimationFrame(frame)
  return {
    input,
    reset,
    move: (x, z) => stick.set(x, z),
    release: () => {
      keys.clear()
      stick.set(0, 0)
    },
  }
}
