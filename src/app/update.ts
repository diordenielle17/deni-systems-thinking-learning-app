// The offline copy. A new version waits until she is on the log-in screen, so it never interrupts her.
let reg: ServiceWorkerRegistration | null = null
/** The new version has taken over. The page is opened again at the next quiet moment. */
let fresh = false
export function install() {
  // A page inside another page, such as the private test page, cannot be installed.
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD || window.top !== window) return
  navigator.serviceWorker.register('./sw.js').then((r) => { reg = r }).catch(() => { /* a private page may forbid it; the app still works online */ })
}
export function offerUpdate(quiet: () => boolean) {
  if (!('serviceWorker' in navigator)) return
  let sent = false
  const look = () => { if (!quiet() || document.hidden) return; if (fresh) return location.reload(); if (sent || !reg?.waiting) return; sent = true; navigator.serviceWorker.addEventListener('controllerchange', () => { fresh = true; if (quiet()) location.reload() }, { once: true }); reg.waiting.postMessage('now') }
  const t = setInterval(look, 1500); look()
  return () => clearInterval(t)
}
