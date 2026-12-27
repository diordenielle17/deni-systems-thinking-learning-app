"""Speaks every line into voice/en, then listens to each one and reports words that did not come out right.
Lines that already have a sound are kept, unless --all is given. Sounds of lines that no longer exist are removed."""
import hashlib, json, os, pathlib, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf, sherpa_onnx
from kokoro_onnx import Kokoro
home, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); again = '--all' in sys.argv
VOICE, SPEED = os.environ.get('VOICE', 'af_heart'), 0.88
lines = json.loads((home / 'lines.json').read_text()); out.mkdir(parents=True, exist_ok=True); index = out / 'lines.json'
old = json.loads(index.read_text()) if index.exists() and not again else {}
name = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
spoken = lambda t: t.replace(' 3 ', ' three ')
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
k = Kokoro(str(home / 'kokoro-v1.0.onnx'), str(home / 'voices-v1.0.bin')); new, odd = {}, []
d = next((home / 'asr').glob('*/*-encoder.int8.onnx')).parent; p = next(d.glob('*-tokens.txt')).name.replace('-tokens.txt', '')
ear = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(d / f'{p}-encoder.int8.onnx'), decoder=str(d / f'{p}-decoder.int8.onnx'), tokens=str(d / f'{p}-tokens.txt'), num_threads=3)
FIX = {'kæɹˈæbaʊ': 'kˌɑːɹəbˈaʊ'}
SAME = {'0': 'none', '1': 'one', '2': 'two', '3': 'three', 'to': 'two', 'too': 'two', 'flour': 'flower', 'caribou': 'carabao'}
words = lambda t: [SAME.get(w, w) for w in re.findall(r"[a-z0-9']+", t.lower())]
def heard(f):
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(f), '-ar', '16000', w.name], check=True); a, rate = sf.read(w.name, dtype='float32')
    s = ear.create_stream(); s.accept_waveform(rate, np.concatenate([np.zeros(rate // 3, 'float32'), a, np.zeros(rate // 2, 'float32')])); ear.decode_stream(s); return s.result.text.strip()
def make(t, f, speed):
    # Local words get their own sounds, so the stress is right: ka-ra-BAO.
    p = k.tokenizer.phonemize(spoken(t), 'en-us')
    for wrong, right in FIX.items(): p = p.replace(wrong, right)
    a, rate = k.create(p, voice=VOICE, speed=speed, lang='en-us', is_phonemes=True)
    loud = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, loud[0] - rate // 50):loud[-1] + rate // 8]
    # The same loudness for every line: average level first, and never so high that it cracks.
    a = a * min(0.12 / np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)), 0.95 / np.abs(a).max())
    a[-rate // 20:] *= np.linspace(1, 0, len(a[-rate // 20:]))
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        sf.write(w.name, a, rate); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', '-fflags', '+bitexact', str(f)], check=True)
    return round(len(a) / rate * 1000)
for t in lines:
    f = out / f'{name(t)}.mp3'
    if t in old and f.exists() and sha(f) == old[t]['sha256']: new[t] = old[t]; continue
    # A line that is not understood is said again, a little slower or faster.
    for speed in [SPEED, 0.82, 0.94, 0.76, SPEED]:
        ms = make(t, f, speed); said = heard(f)
        if words(said) == words(t): break
    else: odd.append((t, said))
    new[t] = {'file': f.name, 'ms': ms, 'sha256': sha(f)}
assert len({v['file'] for v in new.values()}) == len(new), 'two lines share one file'
for f in out.glob('*.mp3'):
    if f.name not in {v['file'] for v in new.values()}: f.unlink()
index.write_text(json.dumps(new, indent=1, ensure_ascii=False) + '\n')
made = [t for t in new if t not in old]; print(f"{len(new)} lines, {len(made)} new, {sum(f.stat().st_size for f in out.glob('*.mp3')) // 1024} KB, voice {VOICE}")
for t, said in odd: print(f'  listen yourself: "{t}" sounded like "{said}"')
print(f'{len(made) - len(odd)} of {len(made)} new lines were understood by the computer that listens.')
