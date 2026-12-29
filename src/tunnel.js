import * as T from 'three'
import { random } from './signs.js'

// Lines start as distant points. Each pair of vertices forms a thin ribbon
// at ground level or overhead, reflected by the same surface as the city.
export function tunnelLights(parent) {
  const rand = random(31),
    count = 282
  const positions = new Float32Array(count * 6 * 3),
    colors = []
  const strips = Array.from({ length: count }, (_, i) => {
    const tone = new T.Color([0x0053ff, 0xffbd91, 0x43cbff, 0x1558ff, 0xaedfff, 0x2260eb][i % 6])
    tone.multiplyScalar(0.35 + rand() ** 3 * 3.75)
    const rgb = tone.toArray()
    for (let k = 0; k < 6; k++) colors.push(...rgb)
    const a = rand() * 6.28
    return {
      x: Math.cos(a) * 2.1,
      y: Math.sin(a) * 1.17,
      seed: rand(),
      length: 0.09 + rand() * 0.32,
      speed: 0.28 + rand() * 0.35,
      width: 0.002 + rand() * 0.018,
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
  const indices = [0, 1, 2, 2, 1, 3]
  return (time, aspect) => {
    const origin = -Math.min(4.65, aspect * 3.15)
    let o = 0
    for (const line of strips) {
      const advance = 1.48 - ((time * line.speed + line.seed) % 1.48)
      const start = Math.max(0, advance - line.length)
      const fade = T.MathUtils.smoothstep(time, 0.39, 0.86)
      const width = line.width * fade * Math.min(1, advance * 8, (1.48 - advance) * 6)
      const slope = (line.y - 0.3) * 1.44
      for (const j of indices) {
        const d = (j > 1 ? advance : start) ** 2
        positions[o++] = origin + (line.x * 2.85 - origin * 1.72) * d
        positions[o++] = 1.82 + slope * d + (j % 2 ? width : -width)
        positions[o++] = -0.6 + line.seed * 0.1 + d * 1.1
      }
    }
    geom.attributes.position.needsUpdate = true
  }
}
