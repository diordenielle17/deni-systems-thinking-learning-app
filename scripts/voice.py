"""Speaks every line into voice/en, then listens to each one and says again what did not come out right.
Lines that already have a sound in this voice are kept, unless --all is given. Sounds of lines that no longer exist are removed.
Other use: --say "Some words" file.mp3 makes one sound outside the project, such as a name, which must never be saved here."""
import hashlib, json, os, pathlib, re, subprocess, sys, tempfile, time
import numpy as np, soundfile as sf, sherpa_onnx, torch
from qwen_tts import Qwen3TTSModel
home, root = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out, again = root / 'en', '--all' in sys.argv
who = json.loads((root / 'kislap.json').read_text()); VOICE = who['sha256'][:8]; MANY = 6
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(root / who['file']) == who['sha256'], 'the voice sample is not the one that was chosen'
name = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
# Local words are written the way they sound, so the stress is right: ka-ra-BAO. Other spellings are tried when one is not understood.
SAY = [{'Carabao': 'Kara Bao'}, {'Carabao': 'Kara Bow', 'jeepney': 'jeep nee', 'dough': 'doe'}, {'jeepney': 'jeepnee'}]
NUMBER = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five'}
def spoken(t, go):
    for a, b in SAY[go % 3].items(): t = t.replace(a, b)
    return re.sub(r'\b[1-5]\b', lambda m: NUMBER[m[0]], t)
torch.set_num_threads(max(1, min(4, os.cpu_count() or 1) - ('--quiet' in sys.argv)))
voice = Qwen3TTSModel.from_pretrained(str(home / 'model'), device_map='cpu', dtype=torch.bfloat16)
sample = voice.create_voice_clone_prompt(ref_audio=str(root / who['file']), ref_text=who['text'], x_vector_only_mode=False)
d = next((home / 'asr').glob('*/*-encoder.int8.onnx')).parent; p = next(d.glob('*-tokens.txt')).name.replace('-tokens.txt', '')
ear = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(d / f'{p}-encoder.int8.onnx'), decoder=str(d / f'{p}-decoder.int8.onnx'), tokens=str(d / f'{p}-tokens.txt'), num_threads=2)
# Words that sound the same are the same here.
SAME = {'0': 'none', **NUMBER, 'for': 'four', 'to': 'two', 'too': 'two', 'flour': 'flower', 'caribou': 'carabao', 'doe': 'dough', 'sale': 'sail', 'matte': 'mat', 'gymnastic': 'gymnastics'}
# The computer that listens does not know the words carabao and jeepney and writes what it hears. A "cheap knee" is not good enough.
local = lambda t: re.sub(r'\bjeep[ -]?(knee|nee|ney|ny|nie|me)\b', 'jeepney', re.sub(r'\b[ck]arr?a[ -]?(bao|bau|bow|bowe)\b', 'carabao', t.lower()))
words = lambda t: [SAME.get(w, w) for w in re.findall(r"[a-z0-9']+", local(t))]
def heard(f):
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(f), '-ar', '16000', w.name], check=True); a, rate = sf.read(w.name, dtype='float32')
    s = ear.create_stream(); s.accept_waveform(rate, np.concatenate([np.zeros(rate // 3, 'float32'), a, np.zeros(rate // 2, 'float32')])); ear.decode_stream(s); return s.result.text.strip()
def calm(a, rate, longest=0.35):
    """No gap inside a line is longer than a natural pause, so she never waits for the next word."""
    step = rate // 100; quiet = [np.sqrt(np.mean(a[i:i + step] ** 2)) < 0.012 for i in range(0, len(a), step)]; out, i = [], 0
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j] == quiet[i]: j += 1
        part = a[i * step:j * step]; most = int(longest * rate)
        if quiet[i] and len(part) > most: part = np.concatenate([part[:most // 2], part[-(most - most // 2):]])
        out.append(part); i = j
    return np.concatenate(out)
def keep(a, rate, f):
    loud = np.where(np.abs(a) > 0.01)[0]; a = calm(a[max(0, loud[0] - rate // 50):loud[-1] + rate // 8], rate)
    # The same loudness for every line: average level first, and never so high that it cracks.
    a = a * min(0.12 / np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)), 0.95 / np.abs(a).max())
    a[-rate // 20:] *= np.linspace(1, 0, len(a[-rate // 20:]))
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        sf.write(w.name, a, rate); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', '-fflags', '+bitexact', str(f)], check=True)
    return round(len(a) / rate * 1000)
def speak(texts, go):
    torch.manual_seed(7 + go); longest = max(len(t.split()) for t in texts)
    a, rate = voice.generate_voice_clone(text=[spoken(t, go) for t in texts], language=['English'] * len(texts), voice_clone_prompt=sample * len(texts), max_new_tokens=30 + 9 * longest)
    return [x.astype('float32') for x in a], rate
if '--say' in sys.argv:
    text, file = sys.argv[sys.argv.index('--say') + 1:][:2]; a, rate = speak([text], 0); print(keep(a[0], rate, pathlib.Path(file)), 'ms, sounded like:', heard(file)); sys.exit()
lines = json.loads((home / 'lines.json').read_text()); out.mkdir(parents=True, exist_ok=True); index = out / 'lines.json'
assert len({name(t) for t in lines}) == len(lines), 'two lines share one file'
old = json.loads(index.read_text()) if index.exists() else {}
# A line for a child may never sound like one of these, not even by accident: the b of "crab" at the end of a line once did.
RUDE = {'crap', 'shit', 'fuck', 'ass', 'dick', 'cock', 'bitch', 'damn', 'hell', 'sex', 'tits', 'piss', 'slut', 'cunt'}
ok = lambda t: not again and t in old and old[t].get('voice') == VOICE and (out / old[t]['file']).exists() and sha(out / old[t]['file']) == old[t]['sha256']
done = {t: old[t] for t in lines if ok(t)}; made = [t for t in lines if t not in done]; todo, odd, start = sorted(made, key=len), {}, time.time()
# Everything that is made is written down at once, so a stop in the middle loses nothing.
write = lambda: index.write_text(json.dumps({t: done.get(t) or old[t] for t in lines if t in done or t in old}, indent=1, ensure_ascii=False) + '\n')
# Lines that an earlier run could not say clearly start with the second way of saying them.
second = bool(made) and all(old.get(t, {}).get('voice') == 'not clear yet' for t in made)
for go in range(int(second), 5 + int(second)):
    left = []
    for i in range(0, len(todo), MANY):
        some = todo[i:i + MANY]; sounds, rate = speak(some, go)
        for t, a in zip(some, sounds):
            f = out / f'{name(t)}.mp3'; ms = keep(a, rate, f); said = heard(f); done[t] = {'file': f.name, 'ms': ms, 'voice': VOICE, 'sha256': sha(f)}
            if words(said) == words(t): odd.pop(t, None)
            else: odd[t] = said; left.append(t); done[t]['voice'] = 'not clear yet'
        write(); print(f'round {go + 1}: {min(i + MANY, len(todo))} of {len(todo)}, {round(time.time() - start)} s', flush=True)
    todo = left
    if not todo: break
for t in odd: done[t]['voice'] = VOICE
write(); files = {v['file'] for v in done.values()}
for f in out.glob('*.mp3'):
    if f.name not in files: f.unlink()
print(f"{len(done)} lines, {len(made)} new, {sum(f.stat().st_size for f in out.glob('*.mp3')) // 1024} KB, voice {VOICE}")
for t, said in odd.items(): print(f'  listen yourself: "{t}" sounded like "{said}"')
rude = [t for t, said in odd.items() if RUDE & set(words(said))]
if rude: sys.exit(f'Say it in other words, these sound rude: {rude}')
print(f'{len(made) - len(odd)} of {len(made)} new lines were understood by the computer that listens.')
