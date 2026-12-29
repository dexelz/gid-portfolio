import * as T from 'three'
import { ad, billboard, marquee, random, towerAd, windowMap } from './signs.js'
import { reel } from './reel.js'
import { projects } from './portfolio.js'

const plane = new T.PlaneGeometry()
const box = new T.BoxGeometry()
function light(map, intensity) {
  return new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(intensity) })
}

export function radial(angle, distance, height) {
  return new T.Vector3(Math.sin(angle) * distance, height, 10 - Math.cos(angle) * distance)
}

function place(parent, geo, mat, angle, radius, elevation, width, height, depth = 1) {
  const mesh = new T.Mesh(geo, mat)
  mesh.scale.set(width, height, depth)
  mesh.position.copy(radial(angle, radius, elevation))
  mesh.rotation.y = -angle
  parent.add(mesh)
  return mesh
}

export async function makeCity(scene, renderer) {
  const rand = random(92)
  const loader = new T.TextureLoader()
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  // The study thumbnails are only needed for still frames and the artwork viewer.
  const [sky, ...images] = await Promise.all([
    loader.loadAsync('/art/skyline.webp'),
    ...projects.map((p, i) => (i > 2 && p.study && !reducedMotion ? null : loader.loadAsync(p.image))),
  ])
  for (const image of images) if (image) image.colorSpace = T.SRGBColorSpace
  const screen = reel(renderer, images)
  sky.colorSpace = T.SRGBColorSpace
  sky.wrapS = T.RepeatWrapping
  sky.repeat.set(4, 1)
  sky.offset.x = 0.5
  const panorama = new T.Mesh(
    new T.CylinderGeometry(106, 106, 58, 96, 1, true),
    new T.MeshBasicMaterial({
      map: sky,
      color: new T.Color(0.064, 0.076, 0.118),
      side: T.BackSide,
      fog: false,
    }),
  )
  panorama.position.set(0, 27, 10)
  scene.add(panorama)
  const casing = new T.MeshBasicMaterial({ color: 0x10111a })
  const metal = new T.MeshBasicMaterial({ color: 0x212232 })
  const facades = [4, 23, 48].map((s) => light(windowMap(s), 0.52))
  // Batch the repeated facade panels and rooftop equipment by material.
  const buildings = facades.map((mat) => new T.InstancedMesh(box, mat, 46))
  const temp = new T.Object3D()
  for (const [layer, block] of buildings.entries()) {
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + 0.024 * layer
      const h = 4 + rand() ** 2 * (10 + 4 * layer)
      temp.position.copy(radial(a, 62 + layer * 10, h * 0.5 - 0.5))
      temp.scale.set(6 + rand() * 5, h, 7)
      temp.rotation.y = -a
      temp.updateMatrix()
      block.setMatrixAt(i, temp.matrix)
    }
    scene.add(block)
  }
  const mainSign = light(marquee(), 2.3)
  const panels = []
  const positions = [0, -0.784, 0.784]
  for (const [i, entry] of projects.slice(0, 3).entries()) {
    const angle = positions[i] ?? 1.42 + ((i - 3) * 3.42) / Math.max(1, projects.length - 3)
    const radius = i === 0 ? 47.5 : 55
    const width = i === 0 ? 18.4 : 15.6,
      height = (width * 9) / 16
    const y = height * 0.5 + 0.2
    const art = i === 0 ? screen.display : billboard(entry, i, images[i])
    const display = place(scene, plane, art, angle, radius, y, width, height)
    display.userData.target = i
    place(scene, box, casing, angle, radius + 0.28, y, width + 0.27, height + 0.34, 0.5)
    panels.push({ angle, radius, width, y, display })
  }
  place(scene, box, casing, 0, 51.2, 15, 16.9, 6.42, 0.51)
  place(scene, plane, mainSign, 0, 50.9, 15, 16.5, 6.05)
  for (const s of [-1, 1]) {
    place(scene, box, metal, s * 0.14, 50, 12, 0.14, 9, 0.21)
    place(scene, box, facades[2], s * 0.25, 56, 6.7, 6, 13.4, 7)
  }
  const signs = [
    ['電脳都市', '#83deff', true],
    ['VIRTUAL', '#bfffff'],
    ['ネオン街', '#ff60af', true],
    ['夜行列車', '#e8b2ff', true],
    ['超高速', '#efe235'],
    ['DREAM', '#c5f1ff'],
    ['MIDNIGHT', '#ff91f7'],
    ['未来音楽', '#ff80af', true],
    ['メタバース', '#aeffff'],
    ['AUDIO', '#8297ff'],
    ['サウンド', '#98b0ff', true],
    ['DRIFT', '#ffc666'],
    ['ZERO', '#edfffc'],
    ['信号受信', '#78fff2', true],
    ['GHOST', '#d5a3ff'],
  ].map(([label, color, vertical], i) => light(ad(label, color, vertical, i), 1.48))
  signs.push(light(towerAd((images[1] || images[0]).image, '#8244ee'), 2.1))
  signs.push(light(towerAd((images[2] || images[0]).image, '#507cea'), 1.8))
  signs.push(light(towerAd(images[0].image, '#723697'), 1.85))
  signs.push(light(windowMap(33), 2.15))
  signs.push(light(windowMap(59), 1.83))
  function sign(a, r, y, w, h, idx, turn = 0) {
    const display = place(scene, plane, signs[idx], a, r, y, w, h)
    const back = place(scene, box, casing, a, r, y, w + 0.23, h + 0.23, 0.68)
    display.rotation.y += turn
    back.rotation.copy(display.rotation)
    back.translateZ(-0.36)
  }
  // An uneven stepped profile keeps the signs from reading as a flat wall.
  place(scene, box, facades[1], -0.181, 64, 15, 12, 30, 9)
  place(scene, box, facades[2], -0.209, 67, 16.3, 5, 32.6, 10)
  sign(-0.261, 58, 8, 2.95, 8.33, 10, 0.37)
  sign(-0.396, 53, 6.56, 3.6, 10.18, 7, 0.94)
  sign(-0.39, 56, 14, 7, 3.04, 9, 0.78)
  sign(-0.496, 54, 16.5, 6.7, 2.9, 6, 0.87)
  sign(-0.478, 46, 2.95, 6.62, 2.85, 5, -0.35)
  sign(-0.194, 59, 21.5, 10.36, 20.14, 15, 0.18)
  sign(-0.229, 47, 5.35, 3.98, 7.63, 16, 0.21)
  sign(-0.176, 56, 16.3, 4, 1.65, 14)
  sign(-0.195, 51, 5, 1.22, 7.85, 3)
  sign(0.23, 52, 4.87, 2.22, 7.24, 13, -0.34)
  sign(0.32, 53, 8.2, 7.2, 3.02, 1, -0.28)
  sign(0.397, 53, 5.65, 9.3, 4.05, 8, 0.35)
  sign(0.379, 53, 2.1, 10.14, 3.51, 12, 0.32)
  sign(0.415, 54, 10.2, 2.4, 8.6, 3, -0.67)
  sign(0.475, 48, 7.4, 2.8, 10.62, 0, -0.79)
  sign(0.55, 48, 3.52, 6.32, 2.65, 4, -0.14)
  sign(0.514, 56, 11.42, 7.7, 13.47, 16, -0.76)
  // Break up the silhouettes and keep a second layer visible at running speed.
  sign(0.283, 51, 3.98, 3.14, 7.56, 18, -0.21)
  sign(0.331, 51, 3.32, 1.9, 6.12, 19, -0.21)
  sign(0.39, 50, 2.4, 4.78, 4.32, 18, 0.27)
  sign(0.467, 47, 5.48, 2.34, 8.34, 17, -0.41)
  sign(0.509, 54, 16.9, 5.71, 3.65, 14, -0.27)
  sign(0.7, 53, 5.3, 4.1, 11, 17, -0.72)
  sign(-0.302, 51, 3.9, 3.02, 7.75, 19, 0.57)
  sign(-0.296, 58, 14, 1.73, 6.13, 2, 0.75)
  sign(-0.369, 56, 10.72, 2.04, 8, 17, 0.57)
  sign(-0.621, 50, 2.5, 4.68, 6.92, 13, 0.44)
  sign(-0.663, 54, 11.2, 5.1, 6.7, 17, 0.79)
  sign(0.91, 54, 13.2, 3.22, 9.3, 7, -0.26)
  for (let i = 0; i < 32; i++) {
    const a = 1.09 + i * 0.131
    const index = Math.floor(rand() * signs.length)
    const v = signs[index].map.image.height > 400
    sign(a, 48 + 6 * rand(), v ? 7 : 4 + rand() * 12, v ? 3.8 : 7, v ? 10.82 : 3, index)
    if (i % 4 === 0) place(scene, plane, mainSign, a, 56, 18, 14, 5.13)
  }
  // Hanging power cables across the sides and high red aircraft beacons.
  const positionsArray = [],
    colors = []
  for (let k = 0; k < 24; k++) {
    const a = k * 0.26 + 0.34
    const from = radial(a, 43, 12 + rand() * 16),
      to = radial(a + 0.37, 48, 11 + rand() * 9)
    if (Math.min(from.z, to.z) < -30 && from.x * to.x < 0) continue
    for (let b = 0; b < 3; b++) {
      let prev = from
      for (let j = 1; j <= 16; j++) {
        const next = from.clone().lerp(to, j / 16)
        next.y -= Math.sin((j * Math.PI) / 16) * (1.3 + b * 0.42)
        positionsArray.push(...prev.toArray(), ...next.toArray())
        colors.push(0.008, 0.009, 0.025, 0.008, 0.009, 0.025)
        prev = next
      }
    }
  }
  for (let i = 0; i < 56; i++) {
    const a = rand() * 6.28,
      r = 38 + rand() * 14
    const y = rand() * 3 + 0.24
    positionsArray.push(...radial(a, r, y).toArray(), ...radial(a + rand() * 0.1, r, y).toArray())
    colors.push(0.86, 0.01, 0.09, 0.16, 0.01, 0.04)
  }
  const lines = new T.BufferGeometry()
  lines.setAttribute('position', new T.Float32BufferAttribute(positionsArray, 3))
  lines.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const wires = new T.LineSegments(lines, new T.LineBasicMaterial({ vertexColors: true }))
  scene.add(wires)
  const drone = new T.Group()
  const core = new T.MeshBasicMaterial({ color: new T.Color(13, 2.9, 3) })
  const led = new T.MeshBasicMaterial({ color: new T.Color(6, 0.002, 0.025) })
  drone.add(new T.Mesh(new T.SphereGeometry(0.38, 24, 16), led))
  const eye = new T.Mesh(new T.SphereGeometry(0.316, 24, 16), core)
  eye.position.z = 0.19
  drone.add(eye)
  const chevrons = []
  for (const s of [-1, 1]) {
    const bar = new T.Mesh(new T.BoxGeometry(0.091, 0.39, 0.066), led)
    bar.position.set(s * 0.118, -0.645, 0)
    bar.rotation.z = -s * 0.69
    drone.add(bar)
    chevrons.push(bar)
  }
  drone.userData.target = 'about'
  scene.add(drone)
  // Soft drifting particles in front of the screens.
  const motes = new T.BufferGeometry()
  motes.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 560 }, () => [rand() * 90 - 45, rand() * 25, rand() * 90 - 40]).flat(),
      3,
    ),
  )
  const dust = new T.Points(
    motes,
    new T.PointsMaterial({
      color: 0x9494cc,
      size: 0.027,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  )
  scene.add(dust)
  const standard = signs.map((m) => m.color.clone())
  const blink = new T.MeshBasicMaterial({ color: new T.Color(8, 0.72, 0.74) })
  const second = eye.clone()
  second.material = blink
  second.position.x = -1.05
  drone.add(second)
  for (const bar of chevrons) {
    bar.position.x -= 0.525
    const twin = bar.clone()
    twin.position.x += 0.39
    drone.add(twin)
  }
  const flares = new T.InstancedMesh(
    box,
    new T.MeshBasicMaterial({ color: new T.Color(2, 0.005, 0.016) }),
    72,
  )
  const paths = Array.from({ length: 72 }, () => [
    rand() * 6.28,
    rand() * 40,
    rand() ** 3 * 16,
    rand() * 17 + 8,
  ])
  flares.frustumCulled = false
  scene.add(flares)
  function animate(t, focus, blend, page, elapsed, reduced) {
    const tutorial = page === 'tutorial'
    const works = page === 'works'
    const fade = tutorial ? 0 : reduced ? 1 : works ? 1 : T.MathUtils.smoothstep(elapsed, 0, 0.27)
    wires.visible = !tutorial
    metal.color.setScalar(0.012 * fade)
    casing.color.setScalar(0.004 * fade)
    panorama.material.color.setRGB(0.054, 0.061, 0.092).multiplyScalar(fade * (1 - blend * 0.94))
    facades.forEach((m) => m.color.setScalar(0.32 * fade * (1 - blend * 0.8)))
    for (const [i, material] of signs.entries()) {
      const edge = i === 4 || i === 5 || i === 14 || i === 17
      const burst = !reduced && Math.cos(t * 2.64 + i * 3.571) > 0.975
      const amount = (edge ? 0.16 + 0.84 * fade : fade) * (1 - 0.974 * blend)
      material.color.copy(standard[i]).multiplyScalar(amount * (burst ? 0.34 : i === 15 ? 1.18 : 1.75))
      material.map.offset.x = burst ? 0.035 * Math.sin(t * 75) : 0
    }
    flares.visible = !tutorial
    for (const [i, [a, d, y, v]] of paths.entries()) {
      const z = 46 - ((d + v * t) % 31)
      temp.position.set(Math.sin(a) * z, y + 0.06, 10 - Math.cos(a) * z)
      temp.rotation.set(0, -a, 0)
      temp.scale.set(0.008, 0.01, v * 0.09)
      temp.updateMatrix()
      flares.setMatrixAt(i, temp.matrix)
    }
    flares.instanceMatrix.needsUpdate = true
    panels[0].display.userData.target = focus
    screen.update(t, focus, fade * (1 - 0.24 * blend), reduced)
    drone.visible = !tutorial
    core.color.setRGB(13, 2.9, 3).lerp(led.color, blend)
    blink.color.copy(core.color)
    if (works) drone.position.set(-9.35, 10.1, -37.4)
    else drone.position.set(-11.1 + 0.36 * Math.sin(t * 0.43), 9.35 + 0.21 * Math.cos(t * 1.45), -23)
    drone.scale.setScalar(works ? 1.26 : 1.88)
    second.visible = works || Math.sin(t * 0.68) > 0.74
    for (const [i, part] of drone.children.entries())
      if (i >= 4 && part !== second) part.visible = second.visible
    eye.scale.y = second.scale.y = 1 - 0.92 * Math.pow(Math.max(Math.sin(t * 1.5), 0), 116)
    drone.rotation.y = 0.27 + Math.sin(0.67 * t) * 0.22
    dust.rotation.y = t * 0.008
    dust.position.y = 0.35 * Math.sin(t * 0.51)
    for (const [i, panel] of panels.entries()) {
      if (!i) continue
      const idle = 0.15 * fade
      const strength = idle + (i === focus ? 0.76 - idle : -idle * 0.65) * blend
      const uniforms = panel.display.material.uniforms
      uniforms.intensity.value = strength * (1 + 0.025 * Math.sin(t * 2.7 + i))
      uniforms.time.value = t + i * 3.4
      uniforms.focus.value = i === focus ? blend : 0
    }
    mainSign.color.setScalar(fade * (3.52 + 0.32 * Math.sin(t * 2.5)) * (1 - blend * 0.26))
  }
  return { panels, drone, animate }
}
