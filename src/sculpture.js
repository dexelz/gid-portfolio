import * as T from 'three'
import { palettes } from './portfolio.js'

const kinds = [2, 1, 0, 0, 1, 2, 3, 4, 1, 0, 2, 3, 2, 4, 1, 0, 3, 4, 1, 0, 2, 3, 4, 1, 0]

export function sculpture() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 16 / 9, 0.01, 80)
  camera.position.z = 8
  const group = new T.Group()
  scene.add(group)
  const key = new T.DirectionalLight(0xffedff, 3.8)
  const rim = new T.DirectionalLight(0x447aff, 5)
  const fill = new T.HemisphereLight(0xe4eeff, 0xa575fa, 1.3)
  key.position.set(1, 1, 1)
  rim.position.set(-2, 0.4, -1)
  scene.add(key, rim, fill)
  let index = -1,
    kind = -1
  const tmp = new T.Object3D()
  let mesh
  function select(id) {
    index = id
    kind = kinds[id] ?? 0
    const [bg, ink] = palettes[id] || palettes[0]
    scene.background = new T.Color(bg)
    const bright = new T.Color(ink)
    rim.color.copy(bright).lerp(new T.Color(0x8888ff), 0.5)
    if (mesh) {
      group.remove(mesh)
      mesh.dispose()
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    const surface = new T.MeshPhongMaterial({
      color: ink,
      specular: 0xffffff,
      shininess: 60,
      side: T.DoubleSide,
      wireframe: [9, 15, 20].includes(id),
      emissive: bright.clone().multiplyScalar(0.042),
    })
    const count = [1, 827, 23, 420, 72][kind]
    const geo =
      kind === 0
        ? new T.TorusKnotGeometry(1.34, 0.16 + (id % 5) * 0.084, 272, 18, 2 + (id % 4), 3 + (id % 5))
        : kind === 1
          ? new T.BoxGeometry(1, 1, 1)
          : kind === 2
            ? new T.TorusGeometry(1.88, 0.028 + 0.014 * (id % 4), 8, 110)
            : kind === 3
              ? new T.OctahedronGeometry(1)
              : new T.TorusGeometry(1.18, 0.111, 10, 55, Math.PI * 1.3)
    mesh = new T.InstancedMesh(geo, surface, count)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    for (let i = 0; i < count; i++) {
      const glow = 0.5 + 0.4 * Math.sin(i * 1.325 + index)
      mesh.setColorAt(i, new T.Color().setRGB(glow + 0.12, 0.6 + glow * 0.52, 0.8 + glow * 0.21))
    }
    group.add(mesh)
  }
  function draw(renderer, id, t, shift = 0) {
    if (id !== index) select(id)
    const a = 1 + (index % 7) * 0.25
    group.rotation.set(0.21 * Math.cos(t * 0.61) + 0.14, 0.3 * Math.sin(t * 0.43), t * 0.145)
    group.position.x = shift
    key.position.set(Math.sin(t * 0.8) * 2, 1, Math.cos(t * 0.8) * 1.12 + 0.6)
    for (let i = 0; i < mesh.count; i++) {
      const u = i / mesh.count,
        theta = 2 * Math.PI * u,
        phase = t * 0.69 + i * 0.54
      if (kind === 0) {
        tmp.position.set(0, 0, 0)
        tmp.rotation.set(t * 0.32, Math.sin(t * 0.41) * 0.8, t * 0.25)
        tmp.scale.setScalar(0.85)
      } else if (kind === 1) {
        const x = (i % 39) - 19,
          z = Math.floor(i / 39) - 10
        const length = Math.hypot(x, z)
        const height =
          0.18 + (1 + Math.sin(length * (0.48 + index * 0.014) - t * 2 + Math.sin(t + x * a * 0.1))) * 0.74
        tmp.position.set(x * 0.23, height * 0.5 - 1, z * 0.22)
        tmp.scale.set(0.18, height, index === 8 ? 0.052 : 0.19)
        tmp.rotation.set(0, t * 0.07, 0)
        group.rotation.set(0.47 + 0.11 * Math.cos(t * 0.5), 0.31 * Math.sin(t * 0.28), 0.18)
      } else if (kind === 2) {
        tmp.position.set(0.5 * Math.cos(t + theta), 0.26 * Math.sin(t + theta), u - 0.5)
        tmp.rotation.set(u * a * Math.PI + t * 0.3, Math.sin(t * 0.48 + theta), theta + t)
        tmp.scale.setScalar(0.67 + 0.34 * Math.cos(u * 3.1 + t * 0.66))
      } else if (kind === 3) {
        const y = 2 * u - 1,
          r = Math.sqrt(1 - y * y) * (1.96 + 0.48 * Math.sin(t + i * 1.24))
        const b = i * 2.39996 + t * 0.22
        tmp.position.set(Math.cos(b) * r, y * 2.33, Math.sin(b) * r)
        tmp.rotation.set(phase, theta + t, t + i)
        const size = 0.056 + 0.16 * (Math.sin(i * 1.789) * 0.5 + 0.5)
        tmp.scale.set(size * 0.69, size * a, size)
      } else {
        tmp.position.set(1.47 * Math.cos(theta), 1.47 * Math.sin(theta), 0.74 * Math.sin(3 * theta + t))
        tmp.scale.set(1, 0.3 + Math.sin(theta * 3 + t) * 0.12, 0.92)
        tmp.rotation.set(theta * a + t * 0.34, theta, theta + Math.sin(t * 0.75))
      }
      tmp.updateMatrix()
      mesh.setMatrixAt(i, tmp.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
  }
  return draw
}
