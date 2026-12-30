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
  scene.fog = new T.FogExp2(0x151223, 0.0026)
  const camera = new T.PerspectiveCamera(55, 1, 0.09, 420)
  camera.rotation.order = 'YXZ'
  const pipeline = createPipeline(canvas, scene, camera)
  const plaza = new T.Group(),
    tunnel = new T.Group()
  scene.add(plaza, tunnel)
  // Keep the skyline farther away than the guides. They should cross the
  // frame much faster than the signs while moving sideways.
  const skyline = new T.Group()
  plaza.add(skyline)
  const city = await makeCity(skyline, pipeline.renderer)
  const depth = 2.43
  const tutorialKeys = document.querySelector('#tutorial')
  const projectLabel = document.querySelector('.project')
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
  let strideTime = 0,
    prevPage = '',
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
    yaw = pitch = orbit = elevation = zoom = speed = facing = jumpSpeed = landing = strideTime = 0
    keys.clear()
  }
  const input = (key, down) => {
    if (!down) return keys.delete(key)
    if (key === 'jump' && pos.y === 0 && jumpSpeed === 0) {
      jumpSpeed = 11.6
      ui.event('jump')
    }
    keys.add(key)
  }
  function physics(dt) {
    const x = Number(keys.has('right')) - Number(keys.has('left')) + stick.x
    const z = Number(keys.has('down')) - Number(keys.has('up')) + stick.y
    forward.set(x, 0, z).clampLength(0, 1).applyAxisAngle(T.Object3D.DEFAULT_UP, orbit)
    const moving = forward.length()
    strideTime = moving > 0.1 ? strideTime + dt : 0
    speed = damp(speed, moving, moving ? 19 : 11, dt)
    const run = T.MathUtils.smootherstep(strideTime, 0.65, 1.36)
    const pace = ui.page === 'tutorial' ? 3.4 : lerp(5.96, 14.45, run)
    velocity.lerp(forward.multiplyScalar(pace), 1 - Math.exp(-15 * dt))
    if (x || z) {
      facing += deltaAngle(facing, Math.atan2(forward.x, forward.z)) * (1 - Math.exp(-15 * dt))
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
    const border = Math.hypot(pos.x, pos.z - 10)
    if (border > 97) {
      pos.x *= 97 / border
      pos.z = 10 + ((pos.z - 10) * 97) / border
    }
    landing = Math.max(0, landing - dt * 2.7)
    if (jumpSpeed !== 0 || pos.y > 0) {
      jumpSpeed -= 31.7 * dt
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
    const factor = works ? 1 : depth
    skyline.scale.setScalar(factor)
    skyline.position.z = 10 * (1 - factor)
    scene.fog.density = works ? 0.006 : 0.006 / depth
    parallaxX = damp(parallaxX, reduced ? 0 : cursor.x, 4.2, dt)
    parallaxY = damp(parallaxY, reduced ? 0 : cursor.y, 4.2, dt)
    if (works) {
      projectLabel.style.setProperty('--travel', (parallaxX * 4.7).toFixed(3) + 'vh')
      projectLabel.style.setProperty('--bob', (parallaxY * 1.2).toFixed(3) + 'vh')
      const main = city.panels[0]
      const dist = main.width * Math.max(1.02, 1.21 / camera.aspect) * (1 + 0.36 * (1 - progress))
      const y = lerp(1.38, main.y, mobile) + parallaxY * 0.69
      camera.position.set(parallaxX * 2.35, y, main.display.position.z + dist)
      target.copy(main.display.position)
      target.x += parallaxX * 0.2
      camera.lookAt(target)
      camera.fov = 55
    } else {
      orbit = damp(orbit, yaw, 12, dt)
      elevation = damp(elevation, pitch, 12, dt)
      const widening =
        0.32 * T.MathUtils.smootherstep(strideTime, 0.07, 0.39) +
        0.68 * T.MathUtils.smootherstep(strideTime, 0.78, 1.31)
      zoom = damp(zoom, reduced ? 0 : widening * speed, strideTime ? 12 : 3.6, dt)
      const radius = 10 + mobile * 1.35
      const lift = 2.08 - 0.12 * zoom + 0.02 * mobile
      // Orbit around the player and keep their feet framed through a jump.
      // At ground level, move closer to the pivot to keep looking upward.
      follow.copy(pos)
      const angle = elevation + 0.017
      const c = Math.cos(angle),
        s = Math.sin(angle)
      const radiusLimit = s > 0.01 ? (lift * c - 0.12) / s : radius
      const arm = Math.min(radius, radiusLimit)
      const z = arm * c + lift * s
      const y = lift * c - arm * s
      camera.position.set(follow.x + Math.sin(orbit) * z, pos.y + y, follow.z + Math.cos(orbit) * z)
      camera.rotation.set(angle, orbit, 0, 'YXZ')
      camera.fov = 55 + zoom * (29 - mobile * 8) + mobile * 14
      if (ui.page === 'tutorial') {
        tutorialKeys.style.setProperty('--tilt', elevation + 'rad')
        tutorialKeys.style.setProperty('--drift', -elevation * 8 + pos.y * 3.7 + 'vh')
      }
    }
    camera.updateProjectionMatrix()
  }
  function updateNearby() {
    const bot = crowd.tick(t, pos, camera, ui.page === 'works' ? blend : 0)
    let target = bot?.userData.target ?? null
    if (target === null) {
      for (const panel of city.panels) {
        const p = panel.display.getWorldPosition(forward)
        if (Math.hypot(p.x - pos.x, p.z - pos.z) < 29) target = panel.display.userData.target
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
      const retreat = reduced ? 1 : 1 - Math.exp(-4.75 * sceneTime)
      const turn = reduced ? 1 : T.MathUtils.smootherstep(sceneTime, 0, 0.32)
      const roll = -0.14 - 0.54 * retreat + 0.12 * Math.sin(t * 2.9)
      player.root.position.set(
        -0.82 * Math.sin(-roll) + Math.sin(t * 0.8) * 0.11,
        1.26 - 0.84 * Math.cos(roll) - 0.27 * portrait() + Math.sin(t * 2) * 0.08,
        lerp(4.85, 0.25, retreat),
      )
      player.root.rotation.set(
        -0.38 * retreat,
        lerp(Math.PI, 1.08 - 0.36 * portrait() + 0.18 * Math.sin(t * 3.2), turn),
        roll,
        'ZYX',
      )
      player.root.visible = true
      player.animate(t, dt, reduced ? 0 : 0.8, 0.65, 0)
    } else {
      if (page === 'explore' || page === 'tutorial') physics(dt)
      cameraPath(dt)
      player.root.visible = page !== 'works'
      player.root.position.copy(pos)
      player.root.rotation.set(0, facing, 0, 'XYZ')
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
    pipeline.draw(
      t,
      player.root.visible ? player.root.position : zero,
      ui.page === 'tutorial',
      ui.page === 'about',
    )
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
    if (ui.page === 'explore' || ui.page === 'tutorial') {
      const gain = 4.96 / Math.max(480, innerHeight)
      yaw = pointer.yaw - dx * gain
      pitch = clamp(pointer.pitch - dy * gain, -1.32, 0.345)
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
    } else if (!pointer.dragged && ui.page === 'explore') {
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
