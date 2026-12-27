// Makes Kislap's voice: one small sound file for every line. Run "npm run voice" after changing any words.
// The voice is a computer voice (Qwen3-TTS, free to use, Apache 2.0) that follows the sample in voice/kislap.flac, which is computer-made too.
// It runs on this machine and sends nothing anywhere. Needs Python, ffmpeg and, the first time, about 5 GB of downloads and 6 GB for the program.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const home = process.env.KISLAP_VOICE ?? join(process.env.HOME, '.cache', 'kislap-voice'), run = (c, a) => execFileSync(c, a, { stdio: 'inherit' })
const get = (url, file) => { if (!existsSync(join(home, file))) run('curl', ['-fsSL', '--retry', '4', '--create-dirs', '-o', join(home, file), url]) }
const print = async (file) => { const h = createHash('sha256'); for await (const b of createReadStream(file)) h.update(b); return h.digest('hex') }
mkdirSync(home, { recursive: true })
if (!existsSync(join(home, 'venv'))) { run('python3', ['-m', 'venv', join(home, 'venv')]); run(join(home, 'venv/bin/pip'), ['install', '-q', 'qwen-tts==0.1.1', 'soundfile', 'sherpa-onnx']) }
// Always the same version of the voice, and the two large files must have the right fingerprint.
const Q = 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base/resolve/fd4b254389122332181a7c3db7f27e918eec64e3/'
const LARGE = { 'model.safetensors': '38fc7fc51c5e776e840414b6fd443962e9411b9654888fd7913e4da643cb857c', 'speech_tokenizer/model.safetensors': '836b7b357f5ea43e889936a3709af68dfe3751881acefe4ecf0dbd30ba571258' }
const fresh = !existsSync(join(home, 'model'))
for (const f of ['config.json', 'generation_config.json', 'merges.txt', 'preprocessor_config.json', 'tokenizer_config.json', 'vocab.json', 'speech_tokenizer/config.json', 'speech_tokenizer/configuration.json', 'speech_tokenizer/preprocessor_config.json', ...Object.keys(LARGE)]) get(Q + f, join('model', f))
if (fresh) for (const [f, want] of Object.entries(LARGE)) if ((await print(join(home, 'model', f))) !== want) throw new Error(`${f} did not arrive whole. Delete the folder ${join(home, 'model')} and try again.`)
if (!existsSync(join(home, 'asr'))) { get('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.en.tar.bz2', 'asr.tar.bz2'); mkdirSync(join(home, 'asr')); run('tar', ['-xjf', join(home, 'asr.tar.bz2'), '-C', join(home, 'asr'), '--no-same-owner']) }
const s = await createServer({ server: { middlewareMode: true }, logLevel: 'error', appType: 'custom' }), { allLines } = await s.ssrLoadModule('/src/words/lines.ts')
writeFileSync(join(home, 'lines.json'), JSON.stringify(allLines())); await s.close()
run(join(home, 'venv/bin/python'), ['-u', 'scripts/voice.py', home, 'voice', ...process.argv.slice(2)])
