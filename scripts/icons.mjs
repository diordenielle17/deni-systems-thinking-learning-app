// Draws the app icons from the same art as the app. Run once after changing the art: npx vite-node is not needed, it uses vite.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
const v = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const { DEFS } = await v.ssrLoadModule('/src/art/paint.ts'), { kislap } = await v.ssrLoadModule('/src/art/friends.ts')
const art = (round, k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${DEFS}<rect width="512" height="512" rx="${round}" fill="#0c3a47"/><rect y="330" width="512" height="182" fill="#1d7a7c" ${round ? 'clip-path="inset(0 round 0 0 110px 110px)"' : ''}/><g transform="translate(256 ${256 - 14 * k}) scale(${k})">${kislap()}</g></svg>`
writeFileSync('public/icon.svg', art(110, 2.6))
const b = await chromium.launch(), p = await b.newPage()
for (const [name, size, round, k] of [['icon-192', 192, 110, 2.6], ['icon-512', 512, 110, 2.6], ['icon-mask', 512, 0, 2]]) { await p.setViewportSize({ width: size, height: size }); await p.setContent(`<body style="margin:0">${art(round, k)}</body>`); await p.screenshot({ path: `public/${name}.png`, omitBackground: true }) }
await b.close(); await v.close()
