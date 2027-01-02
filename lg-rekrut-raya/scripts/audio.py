"""public/audio/<take>.mp3 (ElevenLabs) + music and SFX synthesised here (no samples, so free to use in ads), placed on src/timeline.json.
-> public/audio/{voiceover,music,mix,cta-voice}.wav, captions.srt and src/talk.json (voice level per frame, moves the presenter). Mix: -14 LUFS, -1.5 dBTP."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'public/audio'
T = json.loads((ROOT / 'src/timeline.json').read_text())
SR, FPS, TEMPO = 48000, T['fps'], T['tempo']
lens = [round(s['dur'] * FPS) / FPS for s in T['scenes']]
starts = [sum(lens[:i]) for i in range(len(lens))]
DUR = sum(lens); N = int(DUR * SR)
ID = {s['id']: i for i, s in enumerate(T['scenes'])}
AT = {take: starts[i] + at for i, s in enumerate(T['scenes']) for take, at in s['vo']}
rng = np.random.default_rng(27)
tt = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, kind: sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
noise = lambda t: rng.standard_normal(len(t))
word = lambda take, raw: AT[take] + raw / TEMPO            # second in the take -> second in the film
def add(bus, t, x, gain=1.0, pan=0.0):
    i = max(0, int(round(t * SR)))
    if i < len(bus):
        n = min(len(x), len(bus) - i)
        for c, g in enumerate((1 - max(0, pan), 1 + min(0, pan))):
            bus[i:i + n, c] += x[:n] * gain * g

# ---- voice ----
def voice(take):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', A / f'{take}.mp3', '-af', f'atempo={TEMPO},highpass=f=75,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=110',
                          '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); loud = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2))
    return np.clip(x * .2 / loud, -.95, .95)                # same loudness for every take
vo = np.zeros((N, 2))
for i, s in enumerate(T['scenes']):
    for take, at in s['vo']:
        assert at + T['ends'][take] / TEMPO <= lens[i] + .02, f'{take}: the voice runs into the next scene'
        add(vo, starts[i] + at, voice(take))

# ---- music: 124 bpm dance-pop in A minor with kompang hits for the Raya feel; the bar line sits on the income hook ----
beat = 60 / 124; bar = 4 * beat
DROP, BREAK, BIG = word("hook", 1.44), starts[ID['income']], word('income', 5.6)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
saw = lambda f, t, p=0: 2 * ((f * t + p) % 1) - 1
def fade(x, a=.005, r=.04):
    x = x.copy(); na, nr = int(a * SR), int(r * SR); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
def stab(notes, d, cut):
    t = tt(d); return fade(filt(sum(saw(hz(n) * m, t, rng.random()) for n in notes for m in (.994, 1, 1.006)), cut, 'lowpass') * np.exp(-t / (d * .8))) / (3 * len(notes))
def bass(n, d): t = tt(d); return fade(filt(np.tanh(1.8 * (np.sin(2 * np.pi * hz(n) * t) + .35 * saw(hz(n), t))), 900, 'lowpass'))
def pluck(n, d): t = tt(d); return fade(sum(np.sin(2 * np.pi * hz(n) * k * t) * np.exp(-t * (7 + 5 * k)) / k for k in (1, 2, 3, 4)), .002)      # gambus-like
def kick(): t = tt(.28); return np.sin(2 * np.pi * (48 * t + 3.2 * (1 - np.exp(-t / .028)))) * np.exp(-t / .1)
def clap(): t = tt(.2); return filt(noise(t), [900, 6500], 'bandpass') * (np.exp(-t / .05) + .6 * np.exp(-np.abs(t - .012) / .004))
def hat(d=.014): t = tt(.07); return filt(noise(t), 8500, 'highpass') * np.exp(-t / d)
def kompang(open_):                                 # frame drum: "pum" open, "pak" slap
    t = tt(.22); f = 190 if open_ else 420
    return np.sin(2 * np.pi * (f * t + 1.1 * (1 - np.exp(-t / .012)))) * np.exp(-t / (.07 if open_ else .022)) + .55 * filt(noise(t), [1200, 6000], 'bandpass') * np.exp(-t / (.012 if open_ else .03))
CH = [(45, (57, 60, 64, 69)), (41, (57, 60, 65, 69)), (48, (55, 60, 64, 67)), (43, (55, 59, 62, 67))]
RIFF = [(0, 76), (.5, 77), (.75, 76), (1.5, 74), (2, 72), (2.5, 74), (2.75, 72), (3.5, 69)], [(0, 72), (.5, 74), (.75, 72), (1.5, 71), (2, 72), (3, 74), (3.25, 76), (3.5, 74)]
KOM = [(0, 1), (.75, 0), (1, 1), (1.5, 0), (1.75, 0), (2, 1), (2.75, 0), (3, 1), (3.25, 0), (3.5, 0)]
tone, drums = np.zeros((N, 2)), np.zeros((N, 2))
duck = np.ones(N)
off = DROP % bar - bar
for b in range(int(DUR / bar) + 2):
    t0 = off + b * bar
    root, notes = CH[b % 4]
    full = t0 >= DROP - .01 and not (BREAK - .2 < t0 < BIG - bar * .5)       # a breath before the big number
    for p in (0, .75, 1.5, 2.5, 3.25):
        if t0 + p * beat >= 0: add(tone, t0 + p * beat, stab(notes, beat * .7, 5200 if full else 1500), .45)
    for q, n in RIFF[b % 2]:
        if t0 + q * beat >= 0: add(tone, t0 + q * beat, pluck(n, beat * .9), .3 if full else .2, .3 if q % 1 else -.3)
    for q, o in KOM:
        t = t0 + q * beat
        if t >= DROP - .01: add(drums, t, kompang(o), .3 if full else .16, .35 if o else -.35)
    for i in range(8):
        t = t0 + i * beat / 2
        if t < 0: continue
        add(drums, t, hat(.05 if i % 2 else .014), .15 if i % 2 else .07, .2)
        if not full: continue
        add(tone, t, bass(root - (0 if i % 2 else 12), beat * .42), .42)
        if i % 2 == 0:
            add(drums, t, kick(), .75)
            j = int(t * SR); g = 1 - .65 * np.exp(-tt(.3) / .09); n = max(0, min(len(g), N - j)); duck[j:j + n] = np.minimum(duck[j:j + n], g[:n])
        if i in (2, 6): add(drums, t, clap(), .3)
music = tone * duck[:, None] + drums
music /= np.abs(music).max() / .9
music[:int(.1 * SR)] *= np.linspace(0, 1, int(.1 * SR))[:, None]
music[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None]
w = int(.3 * SR); c = np.cumsum(np.pad(np.abs(vo[:, 0]), (w // 2, w - w // 2)))
talk = np.clip((c[w:] - c[:-w]) / w / .04, 0, 1)
bed = music * (.85 * (1 - .6 * talk))[:, None]

# ---- sound effects ----
def whoosh(d=.35): t = tt(d); return filt(noise(t), [500, 5000], 'bandpass') * np.sin(np.pi * t / d) ** 2
def rip():
    t = tt(.42); grit = np.repeat(rng.random(len(t) // 90 + 1) ** 2, 90)[:len(t)]
    return filt(noise(t), [1300, 9500], 'bandpass') * grit * np.sin(np.pi * (t / .42) ** .7) ** 2 * 1.6
def pop(): t = tt(.13); return np.sin(2 * np.pi * (430 * t + 3600 * t ** 2)) * np.exp(-t / .032) + .25 * filt(noise(t), 2500, 'highpass') * np.exp(-t / .008)
def impact(): t = tt(.9); return np.sin(2 * np.pi * (42 * t + 4.5 * (1 - np.exp(-t / .05)))) * np.exp(-t / .24) + filt(noise(t), 900, 'lowpass') * np.exp(-t / .06)
def bell(f, d): t = tt(d * 4); return sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d / m)) / m for m in (1, 2.01, 2.99)) / 1.6
def coin(): x = bell(1976, .1); y = bell(2637, .16); z = np.zeros(int(.07 * SR) + len(y)); z[:len(x)] += x[:len(z)] * .7; z[-len(y):] += y; return z
def cash():
    y = np.zeros(int(1.1 * SR)); t = tt(.05); y[:len(t)] += filt(noise(t), [1500, 7000], 'bandpass') * np.exp(-t / .012) * 1.4
    for at, f in ((.07, 2093), (.1, 3136), (.13, 4186)):
        x = bell(f, .2); i = int(at * SR); y[i:i + len(x)] += x * .45
    return y
def shutter():
    y = np.zeros(int(.16 * SR))
    for at, g in ((0, 1), (.07, .7)):
        t = tt(.04); i = int(at * SR); y[i:i + len(t)] += filt(noise(t), [1800, 9000], 'bandpass') * np.exp(-t / .007) * g
    return y * 1.5
def riser(): t = tt(.62); return fade(filt(noise(t), 2500, 'highpass') * (t / .62) ** 2.5 + .3 * np.sin(2 * np.pi * np.cumsum(300 + 1700 * (t / .62) ** 2) / SR) * (t / .62) ** 2)
FX = {'swipe': (whoosh, .34, -.14), 'rip': (rip, .7, -.05), 'pop': (pop, .24, 0), 'impact': (impact, .6, 0), 'cash': (cash, .24, .03), 'coin': (coin, .18, 0), 'shutter': (shutter, .34, 0), 'riser': (riser, .2, 0)}
sfx = np.zeros((N, 2))
for i, s in enumerate(T['scenes']):
    for kind, *b in s['fx']:
        fn, g, shift = FX[kind]; add(sfx, (word(*b) if len(b) == 2 else starts[i] + b[0]) + shift, fn(), g)
for t0 in starts[1:]:                               # torn sheet between scenes
    add(sfx, t0 - .22, rip(), .7); add(sfx, t0 - .22, whoosh(.45), .3)

# ---- files ----
def save(name, x): wavfile.write(A / name, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
mix = vo * 1.9 + bed + sfx * .62; mix /= max(1, np.abs(mix).max() / .97)
save('voiceover.wav', vo); save('music.wav', music); save('premix.wav', mix)
cta = np.zeros((SR * 8, 2)); add(cta, .15, voice('jana')); save('cta-voice.wav', cta)
LN = 'loudnorm=I=-14:TP=-1.5:LRA=11'
log = subprocess.run(['ffmpeg', '-i', A / 'premix.wav', '-af', LN + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
m = json.loads(log[log.rindex('{'):])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A / 'premix.wav', '-af', f"{LN}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}", '-ar', str(SR), A / 'mix.wav'], check=True)
(A / 'premix.wav').unlink()
hop = SR // FPS
full = np.concatenate([vo, cta]); lev = np.sqrt((full[:len(full) // hop * hop, 0].reshape(-1, hop) ** 2).mean(1)); lev = np.convolve(lev / lev.max(), [.25, .5, .25], 'same')
(ROOT / 'src/talk.json').write_text(json.dumps([round(float(v), 2) for v in lev]))
AT['jana'] = DUR + .15
stamp = lambda t: f'{int(t // 3600):02}:{int(t // 60) % 60:02}:{int(t) % 60:02},{int(t * 1000) % 1000:03}'
L = [(word(k, l[0][1]), word(k, v[j + 1][0][1] if j + 1 < len(v) else T['ends'][k]), ' '.join(w.lstrip('*') for w, _ in l)) for k, v in T['takes'].items() for j, l in enumerate(v)]
(A / 'captions.srt').write_text('\n'.join(f'{i + 1}\n{stamp(a)} --> {stamp(b)}\n{x}\n' for i, (a, b, x) in enumerate(sorted(L))))
v, b = vo[talk > .9] * 1.9, bed[talk > .9]
print(f'{DUR:.2f}s  voice over music while speaking: {20 * np.log10(np.sqrt((v ** 2).mean() / (b ** 2).mean())):.1f} dB  in {m["input_i"]} LUFS')
