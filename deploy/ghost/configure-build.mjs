import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const gameOrigin = process.env.GAME_ORIGIN
const ghostWssUrl = process.env.GHOST_WSS_URL
const outputDir = resolve(process.env.GAME_DIST_DIR || 'dist')
if (!gameOrigin || !ghostWssUrl) throw new Error('Set GAME_ORIGIN and GHOST_WSS_URL before configuring the production bootstrap')

const origin = new URL(gameOrigin)
const endpoint = new URL(ghostWssUrl)
if (origin.protocol !== 'https:' || origin.origin !== gameOrigin || origin.username || origin.password || origin.port || origin.pathname !== '/') {
  throw new Error('GAME_ORIGIN must be a canonical https:// origin without a path or port')
}
if (endpoint.protocol !== 'wss:' || endpoint.hostname !== origin.hostname || endpoint.port || endpoint.pathname !== '/ghost-v1/ws' || endpoint.search || endpoint.hash) {
  throw new Error('GHOST_WSS_URL must be wss://<GAME_HOST>/ghost-v1/ws on the same host as GAME_ORIGIN')
}

const bootstrapPath = resolve(outputDir, 'multiplayer/bootstrap.json')
const bootstrap = JSON.parse(readFileSync(bootstrapPath, 'utf8'))
if (bootstrap.build !== 'canyon-ghost-v1') throw new Error(`Game/server protocol mismatch: expected canyon-ghost-v1, got ${bootstrap.build}`)
bootstrap.signalingUrl = endpoint.toString()
writeFileSync(bootstrapPath, JSON.stringify(bootstrap) + '\n')
console.log(`[deploy] Configured ${bootstrap.build} at ${endpoint.origin}${endpoint.pathname}`)
