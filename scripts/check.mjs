// One command for the whole quality standard. "quick" runs before every commit.
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
const full = process.argv[2] !== 'quick', began = Date.now()
const run = (name, cmd) => new Promise((done) => { const t = Date.now(), p = spawn(cmd, { shell: true, env: { ...process.env, FORCE_COLOR: '0' } }); let out = ''; p.stdout.on('data', (d) => { out += d }); p.stderr.on('data', (d) => { out += d }); p.on('close', (code) => { console.log(`${code ? 'FAIL' : 'ok  '} ${name} (${Math.round((Date.now() - t) / 1000)} s)`); if (code) console.log(out.split('\n').slice(-60).join('\n')); else if (/passed/.test(out)) console.log('     ' + out.split('\n').filter((l) => /passed/.test(l)).map((l) => l.trim()).join(', ')); done(!code) }) })
const all = async (list) => (await Promise.all(list.map(([n, c]) => run(n, c)))).every(Boolean)
// Read from the folder, so a new test file can never be left out. The random touches run on their own, after these.
const specs = readdirSync('tests').filter((f) => f.endsWith('.spec.ts')).map((f) => f.slice(0, -8)).filter((f) => f !== 'wild').sort()
let ok = await all([['types', 'npm run -s types'], ['lint', 'npm run -s lint'], ['engine, levels, random players', 'npm run -s unit'], ['privacy', 'npm run -s privacy']])
if (full && ok) ok = await run('build', 'npm run -s build')
if (full && ok) for (const [n, c] of [[`browser: ${specs.join(', ')}`, `npx playwright test ${specs.map((f) => `tests/${f}.spec.ts`).join(' ')} --trace off`], ['wild child: 1,000 touches on every screen', 'npx playwright test tests/wild.spec.ts --trace off'], ['smoothness on a slow phone', 'node scripts/smooth.mjs']]) ok = (await run(n, c)) && ok
console.log(ok ? `All checks passed in ${Math.round((Date.now() - began) / 1000)} s.` : 'Checks failed. Nothing is ready to show yet.')
process.exit(ok ? 0 : 1)
