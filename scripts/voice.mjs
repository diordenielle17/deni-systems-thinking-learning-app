// Makes Kislap's voice: one small sound file for every line. Run "npm run voice" after changing any words.
// The voice is a computer voice (Kokoro, free to use, Apache 2.0). It runs on this machine and sends nothing anywhere. Needs Python, ffmpeg and, the first time, about 600 MB of downloads.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const home = process.env.KISLAP_VOICE ?? join(process.env.HOME, '.cache', 'kislap-voice'), run = (c, a) => execFileSync(c, a, { stdio: 'inherit' })
const get = (url, file) => { if (!existsSync(join(home, file))) run('curl', ['-fsSL', '--create-dirs', '-o', join(home, file), url]) }
mkdirSync(home, { recursive: true })
if (!existsSync(join(home, 'venv'))) { run('python3', ['-m', 'venv', join(home, 'venv')]); run(join(home, 'venv/bin/pip'), ['install', '-q', 'kokoro-onnx==0.7.0', 'soundfile', 'sherpa-onnx']) }
const K = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
get(K + 'kokoro-v1.0.onnx', 'kokoro-v1.0.onnx'); get(K + 'voices-v1.0.bin', 'voices-v1.0.bin')
if (!existsSync(join(home, 'asr'))) { get('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.en.tar.bz2', 'asr.tar.bz2'); mkdirSync(join(home, 'asr')); run('tar', ['-xjf', join(home, 'asr.tar.bz2'), '-C', join(home, 'asr'), '--no-same-owner']) }
const s = await createServer({ server: { middlewareMode: true }, logLevel: 'error', appType: 'custom' }), { allLines } = await s.ssrLoadModule('/src/words/lines.ts')
writeFileSync(join(home, 'lines.json'), JSON.stringify(allLines())); await s.close()
run(join(home, 'venv/bin/python'), ['scripts/voice.py', home, 'voice/en', ...process.argv.slice(2)])
