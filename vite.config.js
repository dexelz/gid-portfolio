import { defineConfig } from 'vite'
import { WebSocketServer } from 'ws'

// Send only movement in this instance of the plaza. No accounts or stored history.
function attachPlaza(server) {
  const room = new WebSocketServer({ noServer: true, maxPayload: 512 })
  let id = 0
  server.httpServer.on('upgrade', (req, socket, head) => {
    if (req.url !== '/plaza') return
    const origin = req.headers.origin
    if (
      !['http://' + req.headers.host, 'https://' + req.headers.host].includes(origin) ||
      room.clients.size >= 40
    ) {
      socket.destroy()
      return
    }
    room.handleUpgrade(req, socket, head, (client) => {
      client.id = ++id
      client.on('error', () => client.terminate())
      client.on('message', (raw) => {
        let v
        try {
          v = JSON.parse(raw.toString())
        } catch {
          return
        }
        if (Array.isArray(v) && v.length === 5 && v.every((n) => Number.isFinite(n) && Math.abs(n) < 100)) {
          client.pose = v
        }
      })
      client.send(JSON.stringify({ id: client.id }))
    })
  })
  const timer = setInterval(() => {
    if (!room.clients.size) return
    const list = JSON.stringify({ players: Array.from(room.clients, (c) => [c.id, c.pose]) })
    for (const c of room.clients) if (c.readyState === 1 && c.bufferedAmount < 16384) c.send(list)
  }, 85)
  server.httpServer.once('close', () => {
    clearInterval(timer)
    room.close()
  })
}
export default defineConfig({
  plugins: [{ name: 'plaza', configureServer: attachPlaza, configurePreviewServer: attachPlaza }],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'three-core', test: /three[\\/]build[\\/]three\.core/ }] },
      },
    },
  },
})
