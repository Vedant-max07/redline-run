import { WebSocket } from 'ws'

const endpoint = process.argv[2]
const origin = process.argv[3]
if (!endpoint || !origin) throw new Error('Usage: node ghost-source/deploy-smoke.mjs wss://host/ghost-v1/ws https://game-origin')
const url = new URL(endpoint)
url.searchParams.set('build', 'canyon-ghost-v1')

await new Promise((resolve, reject) => {
  const ws = new WebSocket(url, { headers: { origin } })
  const timer = setTimeout(() => { ws.terminate(); reject(new Error('WSS handshake timed out')) }, 10_000)
  ws.once('error', error => { clearTimeout(timer); reject(error) })
  ws.once('message', raw => {
    clearTimeout(timer)
    try {
      const message = JSON.parse(raw.toString())
      if (message.t !== 'welcome' || message.build !== 'canyon-ghost-v1') throw new Error('Unexpected ghost-service handshake')
      console.log(`[deploy] WSS handshake passed for protocol ${message.build}`)
      ws.close(1000, 'deployment smoke check complete')
      resolve()
    } catch (error) {
      ws.terminate()
      reject(error)
    }
  })
})
