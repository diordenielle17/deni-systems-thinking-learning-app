// Measures frames per second with the processor slowed 4 times, close to a mid-range phone. Needs a build.
import { chromium } from '@playwright/test'
import { preview } from 'vite'
const s = await preview({ preview: { host: '127.0.0.1', port: 4188 }, logLevel: 'error' }), b = await chromium.launch()
const one = async (step, act, level = '3B') => {
  const c = await b.newContext({ viewport: { width: 780, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage()
  await p.addInitScript((d) => localStorage.setItem('kislap', d), JSON.stringify({ v: 2, sound: true, reports: [], players: { duck: { costume: 'frog', lastSeen: Date.now(), run: { level, seed: 77, used: [], step, tried: [], misses: {}, ways: [], did: { in: 1, out: 2 }, trace: [0.8, 0.6, 0.3] } } } }))
  await p.goto('http://127.0.0.1:4188/'); await (await c.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await p.locator('[data-id=pic-duck]').tap(); await p.waitForTimeout(1500)
  if (act) await p.locator(level === '4' ? '[data-id=sun]' : '[data-id=left]').tap()
  const gaps = await p.evaluate(() => new Promise((r) => { const g = []; let last = 0; const f = (t) => { if (last) g.push(t - last); last = t; if (g.length < 300) requestAnimationFrame(f); else r(g) }; requestAnimationFrame(f); setTimeout(() => r(g), 9000) }))
  await c.close(); gaps.sort((a, z) => a - z); const mean = gaps.reduce((a, x) => a + x, 0) / gaps.length
  return { step: `${level === '4' ? 'Goat hill' : 'water drum'}, ${step}`, fps: Math.round(1000 / mean), slow: Math.round(gaps[Math.floor(gaps.length * 0.95)]), worst: Math.round(gaps.at(-1)) }
}
const out = [await one('yours', true), await one('see', false), await one('happen', false), await one('yours', true, '4'), await one('see', false, '4'), await one('lesson', false, '4')]
for (const o of out) console.log(`${o.step}: ${o.fps} frames per second, 95% of frames within ${o.slow} ms, slowest ${o.worst} ms`)
await b.close(); await s.close(); const bad = out.some((o) => o.fps < 40); if (bad) console.error('Too slow: under 40 frames per second'); process.exit(bad ? 1 : 0)
