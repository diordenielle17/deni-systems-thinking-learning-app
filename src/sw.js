// Keeps the whole app on the device. It only ever answers from its own saved files.
const NAME = 'kislap-__ID__', FILES = __FILES__
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))) })
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('kislap-') && n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim())) })
self.addEventListener('message', (e) => { if (e.data === 'now') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return
  e.respondWith(caches.open(NAME).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? c.match('./') : undefined))).then((r) => r || fetch(e.request)))
})
