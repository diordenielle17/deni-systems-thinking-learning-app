// The installed app: works with no internet, and an update waits until she is not playing.
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { expect, test } from '@playwright/test'
test.use({ serviceWorkers: 'allow' })
const TYPE: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const serve = async () => {
  const dir = mkdtempSync(join(tmpdir(), 'app-')); cpSync('dist', dir, { recursive: true }); let up = true
  const s: Server = createServer((q, r) => { if (!up) return void r.destroy(); const p = q.url!.split('?')[0]!, f = join(dir, p === '/' ? 'index.html' : p); try { const b = readFileSync(f); r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'text/plain', 'cache-control': 'no-store' }).end(b) } catch { r.writeHead(404).end() } })
  await new Promise<void>((d) => s.listen(0, '127.0.0.1', d)); const a = s.address() as { port: number }
  return { url: `http://127.0.0.1:${a.port}/`, dir, down: () => { up = false }, close: () => s.close() }
}
const ready = (p: import('@playwright/test').Page) => p.evaluate(async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 100)); return !!navigator.serviceWorker.controller })

/** As fast as a child can: a button that has just appeared is not ready for the first moment. */
const tap = async (p: import('@playwright/test').Page, id: string) => { const b = p.locator(`[data-id=${id}]`); await b.waitFor(); await p.waitForTimeout(450); await b.tap() }
test('starts and plays with no internet at all', async ({ page }) => {
  const s = await serve(), bad: string[] = []; page.on('pageerror', (e) => bad.push(e.message))
  await page.goto(s.url); expect(await ready(page)).toBe(true); s.down(); await page.reload()
  await tap(page, 'pic-duck'); await tap(page, 'name-ok'); await tap(page, 'wear-frog'); await tap(page, 'no-photo'); await tap(page, 'place-2'); await expect(page.locator('[data-step=why]')).toBeVisible()
  expect(await page.evaluate(() => document.fonts.check('700 20px Andika'))).toBe(true); expect(bad).toEqual([]); s.close()
})
test('an update waits while she plays, then keeps her progress', async ({ page }) => {
  const s = await serve(); await page.goto(s.url); await ready(page); await page.reload()
  await tap(page, 'pic-duck'); await tap(page, 'name-ok'); await tap(page, 'wear-frog'); await tap(page, 'no-photo')
  writeFileSync(join(s.dir, 'index.html'), readFileSync(join(s.dir, 'index.html'), 'utf8').replace('<title>', '<title>New ')); writeFileSync(join(s.dir, 'sw.js'), readFileSync(join(s.dir, 'sw.js'), 'utf8').replace(/kislap-\w+/, 'kislap-newer'))
  await page.evaluate(async () => { const r = (await navigator.serviceWorker.getRegistration())!; await r.update(); for (let i = 0; i < 50 && !r.waiting; i++) await new Promise((d) => setTimeout(d, 100)) })
  await page.waitForTimeout(3500); expect(await page.title(), 'no change while she is on the island').toBe('Kislap Island')
  await tap(page, 'leave'); await page.waitForTimeout(700); await tap(page, 'yes'); await expect(page).toHaveTitle('New Kislap Island', { timeout: 10_000 }); expect(await page.evaluate(() => (JSON.parse(localStorage.getItem('kislap')!) as { players: { duck: { costume: string } } }).players.duck.costume)).toBe('frog'); s.close()
})
