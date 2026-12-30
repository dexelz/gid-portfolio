import * as T from 'three'
import { random } from './signs.js'

// Each light rushes toward a slightly different point on the horizon.
// Clip the first wave progressively from right to left as the camera pulls back.
export function tunnelLights(parent) {
  const rand = random(31),
    count = 158
  const positions = new Float32Array(count * 6 * 3),
    colors = []
  const strips = Array.from({ length: count }, (_, i) => {
    const tone = new T.Color([0x0053ff, 0xffbd91, 0x6be5ff, 0x1558ff, 0xdbf8ff, 0x2260eb][i % 6])
    tone.multiplyScalar(0.37 + rand() ** 3 * 4.2)
    const rgb = tone.toArray()
    for (let k = 0; k < 6; k++) colors.push(...rgb)
    const a = rand() * 6.28
    return {
      x: Math.cos(a) * 2.1,
      y: Math.sin(a) * 1.17,
      dx: (rand() - 0.5) * 1.52,
      dy: (rand() - 0.5) * 0.85,
      seed: rand(),
      length: 0.09 + rand() * 0.32,
      speed: 0.28 + rand() * 0.35,
      width: 0.002 + rand() * 0.013,
    }
  })
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage))
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const mesh = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.87,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  parent.add(mesh)
  // Keep the near lights on their own path while the streaks gather behind them.
  const glints = new T.InstancedMesh(
    new T.RingGeometry(0.48, 1, 16),
    new T.MeshBasicMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    26,
  )
  glints.frustumCulled = false
  const mark = new T.Object3D()
  const sparks = Array.from({ length: glints.count }, (_, i) => {
    glints.setColorAt(i, new T.Color(i % 3 === 0 ? 0x88c5ff : 0xff1234).multiplyScalar(1.7))
    return { start: rand(), height: (rand() - 0.5) * 3.4, radius: 0.018 + rand() * 0.07 }
  })
  parent.add(glints)
  const indices = [0, 1, 2, 2, 1, 3]
  return (time, aspect) => {
    const origin = -Math.min(5.5, aspect * 5.3)
    const span = Math.min(1, aspect / 1.45)
    const front = 1.42 * (1 - T.MathUtils.smoothstep(time, 0.255, 0.87))
    glints.material.opacity = T.MathUtils.smoothstep(time, 0, 0.2)
    for (const [i, spark] of sparks.entries()) {
      const progress = (spark.start + 0.76 * time) % 1
      const near = i < 4
      const size = spark.radius * Math.sin(progress * Math.PI) * (1 - 0.76 * progress)
      const x = near ? 0.45 - 0.6 * progress : origin - (1 - progress) * 1.6 * span
      const y = near ? -0.65 + progress * 0.6 : 1.68 + spark.height * (1 - progress)
      mark.position.set(x, y, 1 - progress * 2.7)
      mark.rotation.set(time + i, progress * 3, progress * 5)
      mark.scale.setScalar(size)
      mark.updateMatrix()
      glints.setMatrixAt(i, mark.matrix)
    }
    glints.instanceMatrix.needsUpdate = true
    let o = 0
    for (const line of strips) {
      const advance = 1.48 - ((time * line.speed + line.seed) % 1.48)
      const start = Math.max(0, advance - line.length)
      const fade = T.MathUtils.smoothstep(time, 0.32, 0.61)
      const width =
        line.width * fade * (1.15 + 0.42 * (1 - span)) * Math.min(1, advance * 8, (1.48 - advance) * 6)
      const slope = (line.y - 0.3) * 1.44
      for (const j of indices) {
        const d = Math.max(front, (j > 1 ? advance : start) ** 2)
        positions[o++] = origin + line.dx * span + (line.x * 2.45 * span - origin * 1.72) * d
        positions[o++] = 1.81 + line.dy + slope * d + (j % 2 ? width : -width) * Math.min(1, d * 5.5)
        positions[o++] = -0.6 + line.seed * 0.1 + d * 0.23
      }
    }
    geom.attributes.position.needsUpdate = true
  }
}
