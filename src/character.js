import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const neon = new T.MeshBasicMaterial({ color: new T.Color(7, 0.014, 0.022) })
const white = new T.MeshBasicMaterial({ color: new T.Color(7.7, 2.9, 2.51) })
const ruby = new T.MeshPhongMaterial({ color: 0xf00021, emissive: 0x7d0014, shininess: 25 })
const shell = new T.MeshPhongMaterial({
  color: 0x1b171e,
  emissive: 0x1d1617,
  specular: 0x171217,
  shininess: 18,
})
const dark = new T.MeshPhongMaterial({ color: 0x19151c, emissive: 0x191214, shininess: 18 })
const ball = new T.SphereGeometry(1, 16, 12)
const foot = new RoundedBoxGeometry(0.34, 0.32, 0.5, 2, 0.12)
const ear = new T.ConeGeometry(0.18, 0.42, 7)
const disk = new T.CircleGeometry(1, 32)
function part(parent, geometry, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
  const mesh = new T.Mesh(geometry, mat)
  mesh.scale.set(sx, sy, sz)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
export function playerModel() {
  const root = new T.Group(),
    body = new T.Group(),
    pivot = new T.Group()
  root.add(pivot)
  pivot.add(body)
  body.position.y = -0.7
  part(body, ball, shell, 0, 0.62, 0, 0.56, 0.58, 0.46)
  part(body, ball, shell, 0, 0.92, 0, 0.57, 0.46, 0.48)
  const feet = [],
    eyes = [],
    hands = []
  for (const s of [-1, 1]) {
    const tip = part(body, ear, shell, s * 0.34, 1.345, 0, 1.15, 1.13, 1.16)
    tip.rotation.z = -s * 0.38
    part(body, ear, dark, s * 0.348, 1.36, 0.076, 0.7, 0.76, 0.85).rotation.z = -s * 0.38
    const hand = part(body, ball, shell, s * 0.498, 0.565, -0.01, 0.136, 0.253, 0.22)
    hand.rotation.z = s * 0.25
    hands.push(hand)
    feet.push(part(body, foot, dark, s * 0.222, 0.16, 0.008))
    const eye = new T.Group()
    eye.position.set(s * 0.15, 1.008, 0.46)
    part(eye, ball, neon, 0, 0, 0, 0.1, 0.1, 0.041)
    part(eye, disk, white, 0, 0, 0.044, 0.078, 0.078)
    eyes.push(eye)
    body.add(eye)
  }
  for (let i = 0; i < 4; i++) {
    const line = part(body, new T.BoxGeometry(0.061, 0.012, 0.008), white, (i - 1.5) * 0.041, 0.858, 0.487)
    line.rotation.z = i % 2 ? 0.82 : -0.82
  }
  part(body, ball, dark, 0, 0.48, -0.41, 0.2, 0.17, 0.22)
  let phase = 0,
    lean = 0,
    leanRate = 0
  const sweep = part(
    root,
    new T.RingGeometry(1.11, 1.36, 74, 1, 0, 1.92),
    new T.MeshBasicMaterial({ color: 0xf81010, transparent: true, opacity: 0.75, side: T.DoubleSide }),
    0,
    0.01,
    0,
  )
  sweep.rotation.x = -Math.PI * 0.5
  function animate(t, dt, speed, air, landing, tutorial = false) {
    sweep.visible = tutorial
    sweep.rotation.z = t * 4.65
    sweep.scale.setScalar(1 + 0.12 * Math.sin(t * 4.65))
    sweep.position.y = 0.01 - air
    sweep.material.opacity = 0.6 * Math.max(0, Math.sin(t * 3.15 + 0.4))
    phase += dt * 15 * speed
    const beat = Math.sin(phase)
    // Let the shoulders lead a change in direction and rock back when stopping.
    const airborne = Math.min(1, air * 2.7)
    const slope = 0.57 * speed * (1 - 0.38 * airborne)
    leanRate += ((slope - lean) * 290 - leanRate * 24) * dt
    lean += leanRate * dt
    const breath = Math.sin(t * 2.9)
    pivot.position.y = 0.7 + 0.016 * breath + (0.155 + 0.072 * Math.abs(beat)) * speed - 0.07 * landing
    pivot.scale.y = 1 + 0.013 * breath - 0.105 * landing
    pivot.rotation.z = -0.29 * beat * speed * (1 - airborne) - 0.04 * speed
    pivot.rotation.x = lean + 0.08 * landing
    pivot.rotation.y = 0.023 * Math.sin(t * 1.6) + 0.09 * speed * beat
    const blink = Math.max(0, Math.sin(t * 1.8 + 0.61)) ** 175
    for (let i = 0; i < 2; i++) {
      const step = i ? beat : -beat
      eyes[i].scale.y = 1 - 0.95 * blink
      feet[i].position.y = 0.16 + Math.max(0, step) * speed * 0.24
      feet[i].position.z = step * speed * 0.27 + (i ? -0.1 : 0.1) * Math.min(1, air)
      feet[i].rotation.x = -step * speed * 0.44
      hands[i].position.z = -step * speed * 0.39
      hands[i].rotation.z = (i ? 1 : -1) * (0.25 + 0.46 * airborne + 0.18 * speed)
    }
  }
  return { root, animate }
}

function botModel() {
  const bot = new T.Group()
  const pieces = [new RoundedBoxGeometry(0.95, 0.89, 0.76, 2, 0.32).translate(0, 0.61, 0)]
  for (const s of [-1, 1]) {
    pieces.push(
      ear
        .clone()
        .rotateZ(-s * 0.5)
        .translate(s * 0.33, 1.03, 0),
      ball
        .clone()
        .scale(0.146, 0.213, 0.16)
        .translate(s * 0.456, 0.438, 0),
      foot.clone().translate(s * 0.21, 0.19, 0),
    )
  }
  part(bot, mergeGeometries(pieces.map((g) => (g.index ? g.toNonIndexed() : g))), ruby, 0, 0, 0)
  part(bot, disk, neon, 0, 0.72, 0.39, 0.232, 0.232)
  part(bot, disk, white, 0, 0.72, 0.393, 0.186, 0.186)
  part(bot, ball, ruby, 0, 0.685, 0.4, 0.031, 0.083, 0.01)
  part(bot, ball, ruby, 0, 0.824, 0.4, 0.033, 0.033, 0.01)
  return bot
}

export function guides(scene) {
  const original = botModel()
  const bots = []
  const positions = [
    [0, -15],
    [-8.23, -21],
    [-4.94, -21],
    [-1.65, -21],
    [1.65, -21],
    [4.94, -21],
    [8.23, -21],
    [-18, -20],
    [18, -20],
    [-23, -7],
    [23, -7],
    [13, 13],
    [-13, 13],
    [0, 21],
  ]
  for (const [i, [x, z]] of positions.entries()) {
    const mesh = original.clone()
    mesh.position.set(x, 0, z)
    if (i > 0) mesh.scale.setScalar(0.83)
    scene.add(mesh)
    const target = i === 0 || i > 10 ? 'about' : x < -3 ? 1 : x > 3 ? 2 : 0
    mesh.userData.target = target
    bots.push(mesh)
  }
  function tick(t, player, camera, focus) {
    let nearest = null
    for (const [i, bot] of bots.entries()) {
      const byScreen = i === 1 || i === 5 || i === 6
      const [x, z] = positions[i]
      const shift = byScreen ? focus : 0
      const galleryX = i === 1 ? -5.36 : i === 5 ? 2.27 : 5.91
      bot.position.x = T.MathUtils.lerp(x, galleryX, shift)
      bot.position.z = z - 6.35 * shift
      bot.position.y = 1.08 + 0.038 * Math.sin(t * 2.7 + i) - shift * 1.04
      const dx = player.x - bot.position.x,
        dz = player.z - bot.position.z
      bot.rotation.y =
        T.MathUtils.lerp(Math.atan2(dx, dz), i === 1 ? 2.13 : -0.68, shift) + Math.sin(t * 1.2 + i) * 0.15
      // Move the guide out of view when the follow camera passes it.
      const distance = bot.position.distanceTo(camera.position)
      const size = T.MathUtils.smoothstep(distance, 1.15, 2.15) * (1 - focus * (byScreen ? 0.47 : 1))
      bot.visible = size > 0
      bot.scale.setScalar(size * (i > 0 ? 0.76 : 0.94))
      if (
        dx * dx + dz * dz < 7.5 &&
        (!nearest || bot.position.distanceToSquared(player) < nearest.position.distanceToSquared(player))
      )
        nearest = bot
    }
    return nearest
  }
  return { bots, tick }
}
