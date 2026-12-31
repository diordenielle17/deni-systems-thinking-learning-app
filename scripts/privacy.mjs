// Reads every file that ships or is saved in git and looks for anything that could send her data away or give her away.
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
const git = (c) => execSync(c, { encoding: 'utf8' }).split('\n').filter(Boolean)
const files = [...new Set([...git('git ls-files'), ...git('git ls-files --others --exclude-standard')])].filter((f) => existsSync(f)), bad = []
const made = existsSync('voice/en/lines.json') ? new Set(Object.values(JSON.parse(readFileSync('voice/en/lines.json', 'utf8'))).map((v) => `voice/en/${v.file} ${v.sha256}`)) : new Set()
if (existsSync('voice/kislap.json')) { const v = JSON.parse(readFileSync('voice/kislap.json', 'utf8')); made.add(`voice/${v.file} ${v.sha256}`) }
const computerMade = (f) => made.has(`${f} ${createHash('sha256').update(readFileSync(f)).digest('hex')}`)
const text = (f) => /\.(ts|tsx|js|mjs|cjs|css|html|json|webmanifest|svg)$/.test(f) && f !== 'package-lock.json'
const NET = [[/\bfetch\s*\(/, 'network call'], [/XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection/, 'network call'], [/https?:\/\/(?!www\.w3\.org|127\.0\.0\.1)/, 'outside address'], [/gtag|analytics|firebase|sentry|mixpanel/i, 'tracker'], [/MediaRecorder|SpeechRecognition|audio:\s*true/, 'recording'], [/geolocation/, 'location'], [/document\.cookie/, 'cookie']]
for (const f of files) {
  // Pictures and recordings of a person never belong in the project. Only drawn icons and plan images are allowed.
  // The one exception: Kislap's computer-made voice and lines, each known by its exact fingerprint. A real person's recording can never pass as one.
  if (/\.(jpe?g|heic|webp|mp3|m4a|wav|ogg|flac|aac|opus|webm|mp4|mov)$/i.test(f) && !computerMade(f)) bad.push(`${f}: photo or recording`)
  if (/\.png$/i.test(f) && !/^public\/icon-/.test(f)) bad.push(`${f}: picture`)
  if (!text(f)) continue
  const s = readFileSync(f, 'utf8')
  if (/data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]{200}/.test(s)) bad.push(`${f}: a photo inside the code`)
  if (/[\w.+-]+@(gmail|yahoo|outlook|hotmail|icloud)\.\w+/i.test(s)) bad.push(`${f}: an email address`)
  if (!/^(src|public|index\.html)/.test(f)) continue
  for (const [r, why] of NET) for (const [i, line] of s.split('\n').entries()) if (r.test(line) && !(f === 'src/sw.js' && /fetch/.test(line))) bad.push(`${f}:${i + 1}: ${why}`)
}
// The offline worker may only ask for the app's own files.
if (!readFileSync('src/sw.js', 'utf8').includes("origin !== self.location.origin) return")) bad.push('src/sw.js: may answer for other addresses')
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log(`Privacy: ${files.length} files read. No network calls, trackers, photos, recordings or email addresses.`)
