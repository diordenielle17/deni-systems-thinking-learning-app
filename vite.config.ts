import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

/** Writes the list of files to keep offline into the service worker. The name changes when any file changes. */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build',
  closeBundle() {
    const files: string[] = [], walk = (d: string, p = '') => { for (const f of readdirSync(d)) { const q = join(d, f); if (statSync(q).isDirectory()) walk(q, `${p}${f}/`); else if (f !== 'sw.js') files.push(p + f) } }
    walk('dist'); files.sort()
    const id = createHash('sha256'); for (const f of files) id.update(f).update(readFileSync(join('dist', f)))
    writeFileSync('dist/sw.js', readFileSync('src/sw.js', 'utf8').replace('__ID__', id.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(['./', ...files.map((f) => `./${f}`)])))
  },
})
export default defineConfig({ base: './', plugins: [react(), offline()], build: { target: 'es2022', modulePreload: { polyfill: false } }, server: { host: '127.0.0.1' } })
