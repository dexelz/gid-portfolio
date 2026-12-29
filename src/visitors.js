import * as T from 'three'
import { playerModel } from './character.js'

// A static export simply runs the scene locally when the socket is absent.
export function visitors(parent) {
  const avatars = new Map(),
    pool = []
  let me,
    count = 1,
    socket,
    elapsed = 0
  const room = new T.Group()
  parent.add(room)
  function receive({ data }) {
    const { id, players } = JSON.parse(data)
    if (id) {
      me = id
      return
    }
    count = players.length
    const active = new Set()
    for (const [key, pose] of players) {
      if (key === me || !pose) continue
      active.add(key)
      if (!avatars.has(key)) {
        const visitor = pool.pop() || playerModel()
        visitor.root.position.fromArray(pose)
        room.add(visitor.root)
        avatars.set(key, visitor)
      }
      avatars.get(key).pose = pose
    }
    for (const [key, avatar] of avatars)
      if (!active.has(key)) {
        avatars.delete(key)
        room.remove(avatar.root)
        pool.push(avatar)
      }
  }
  function connect() {
    socket = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/plaza')
    socket.onmessage = receive
    socket.onclose = () => {
      count = 1
      room.clear()
      avatars.clear()
      if (me) {
        me = null
        setTimeout(connect, 2500)
      }
    }
  }
  connect()
  const dest = new T.Vector3()
  function tick(t, dt, pos, angle, speed) {
    elapsed += dt
    if (socket.readyState === 1 && elapsed > 0.07) {
      socket.send(JSON.stringify([pos.x, pos.y, pos.z, angle % (2 * Math.PI), speed]))
      elapsed = 0
    }
    for (const a of avatars.values()) {
      dest.fromArray(a.pose)
      a.root.visible = dest.distanceTo(pos) > 1
      if (!a.root.visible) continue
      a.root.position.lerp(dest, 1 - Math.exp(-11 * dt))
      const delta = a.pose[3] - a.root.rotation.y
      a.root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-10 * dt))
      a.animate(t, dt, a.pose[4], dest.y, 0)
    }
    return count
  }
  return { tick }
}
