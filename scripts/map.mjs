// A map of the code, made by Graphify (the free version that runs on this computer; github.com/Graphify-Labs/graphify).
//   npm run map                      makes the map again, in about 10 seconds
//   npm run map -- affected useRoom  what would feel a change of useRoom
//   npm run map -- explain pour      what a part is, who uses it and what it uses
//   npm run map -- path Loop.tsx paint.ts
// Only the code is read. No key of this computer is passed on, so no text can go to an AI service. The map stays in graphify-out, outside git.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

// One fixed version, with everything it needs as it was on that day. Read what changed before you raise it.
const VERSION = '0.9.128', DAY = '2026-12-08'
const KEEP = ['PATH', 'HOME', 'LANG', 'TMPDIR', 'HTTPS_PROXY', 'https_proxy', 'NO_PROXY', 'no_proxy', 'SSL_CERT_FILE', 'UV_CACHE_DIR', 'UV_NATIVE_TLS', 'UV_SYSTEM_CERTS']
const env = Object.fromEntries(KEEP.filter((k) => process.env[k]).map((k) => [k, process.env[k]]))
const graphify = (...args) => {
  const r = spawnSync('uvx', ['--quiet', '--exclude-newer', DAY, '--from', `graphifyy==${VERSION}`, 'graphify', ...args], { env, stdio: ['ignore', 'inherit', 'inherit'], timeout: 180_000 })
  if (r.error?.code === 'ENOENT') { console.error('The map needs "uv" (docs.astral.sh/uv). The app itself does not.'); process.exit(1) }
  if (r.status !== 0) process.exit(r.status ?? 1)
}
const ask = process.argv.slice(2)
if (!ask.length || !existsSync('graphify-out/graph.json')) { graphify('extract', '.', '--code-only'); graphify('cluster-only', '.', '--no-label', '--no-viz') }
if (ask.length) graphify(...ask)
