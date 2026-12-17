#!/usr/bin/env python3
"""python3 mix.py -> public/audio/mix.wav  (VO placed per src/timeline.json, synth music ducked under VO, SFX)"""
import numpy as np, subprocess, json, wave
from pathlib import Path
H = Path(__file__).resolve().parent; T = json.loads((H / 'src/timeline.json').read_text())
SR = 44100; DUR = T['duration']; N = int(SR * DUR); rng = np.random.default_rng(7)
t = lambda n: np.arange(n) / SR
def env(n, a=.005, d=.2): x = t(n); return np.minimum(x / a, 1) * np.exp(-x / d)
def add(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(i + len(sig), len(buf))
    if 0 <= i < len(buf): buf[i:j] += sig[:j - i] * g
f = lambda m: 440 * 2 ** ((m - 69) / 12)

# VO: cut the single ElevenLabs take at sentence gaps, place each piece at src+offset (never stretched)
dec = lambda p: subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(H / 'public/audio' / p), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
raw = dec('vo_raw.mp3') + dec('vo_cta.mp3')  # CTA take appended; its words.json times are offset by vo_raw's length
src = np.frombuffer(raw, np.float32).astype(np.float64)
vo = np.zeros(N)
for a, b, off in T['vo']:
    seg = src[int(a * SR):int(b * SR)].copy(); fd = int(.01 * SR); seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd)
    add(vo, seg, a + off)

# music: 120 bpm, minor progression, 808-ish bass, kick/clap/hat; builds into offer
mus = np.zeros(N); bpm = 120; beat = 60 / bpm; bar = beat * 4
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
for b in range(int(DUR / bar) + 1):
    at = b * bar; c = chords[b % 4]; n = int(bar * SR); x = t(n)
    pad = sum(np.sin(2 * np.pi * f(m) * x) + .25 * np.sin(2 * np.pi * f(m + 12) * x * 1.003) for m in c)
    add(mus, pad * np.minimum(x / .4, 1) * np.minimum((bar - x) / .4, 1) * .03, at)
    for k in range(8):
        a2 = at + k * beat / 2; nb = int(beat / 2 * SR); xb = t(nb)
        add(mus, np.sin(2 * np.pi * f(c[0] - 24) * xb) * env(nb, .005, .18) * .22, a2)
    for k in range(4):
        a = at + k * beat; n2 = int(.25 * SR); x2 = t(n2)
        add(mus, np.sin(2 * np.pi * (48 + 110 * np.exp(-x2 * 35)) * x2) * env(n2, .001, .14) * .45, a)
        if k in (1, 3): add(mus, rng.standard_normal(int(.15 * SR)) * env(int(.15 * SR), .001, .05) * .1, a)
        for h in (0, .5): add(mus, np.diff(rng.standard_normal(int(.03 * SR) + 1)) * env(int(.03 * SR), .001, .01) * .05, a + h * beat)
mus = np.convolve(mus, np.ones(3) / 3, 'same')
# duck music under VO (smoothed envelope follower)
e = np.convolve(np.abs(vo), np.ones(int(.15 * SR)) / int(.15 * SR), 'same')
mus *= 1 - .6 * np.clip(e / (e.max() * .25), 0, 1)

sfx = np.zeros(N)
for a in T['impact']:
    n = int(1.4 * SR); x = t(n)
    add(sfx, (np.sin(2 * np.pi * (38 + 90 * np.exp(-x * 9)) * x) * env(n, .002, .5) + rng.standard_normal(n) * env(n, .001, .06) * .5) * .55, a)
for a, d in T['riser']:
    n = int(d * SR); x = t(n); nz = np.convolve(rng.standard_normal(n), np.ones(8) / 8, 'same')
    add(sfx, (nz * .6 + np.sin(2 * np.pi * (200 + 900 * (x / d) ** 2) * x) * .15) * (x / d) ** 2 * .35, a)
for a in T['whoosh']:
    d = .4; n = int(d * SR); x = t(n); nz = np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same')
    add(sfx, nz * np.sin(np.pi * x / d) ** 2 * 1.8, a - d * .5)
for a in T['pop']:
    n = int(.15 * SR); x = t(n); add(sfx, np.sin(2 * np.pi * (600 + 2500 * x) * x) * env(n, .002, .04) * .22, a)
for a in T['click']:
    n = int(.25 * SR); x = t(n); add(sfx, (np.sin(2 * np.pi * 1320 * x) + np.sin(2 * np.pi * 1760 * x)) * env(n, .001, .06) * .18, a)
for a in T['ding']:
    n = int(1.2 * SR); x = t(n); add(sfx, sum(np.sin(2 * np.pi * f(m) * x) for m in (84, 88, 91)) * env(n, .003, .35) * .1, a)
for a in T['tick']:
    for k in range(10):
        n = int(.03 * SR); add(sfx, np.sin(2 * np.pi * 2400 * t(n)) * env(n, .001, .008) * .12, a + k * .06)

out = vo * 1.0 + mus * .55 + sfx * .7
out /= max(1e-9, np.abs(out).max()) / .95
tmp = H / 'public/audio/_mix.wav'
with wave.open(str(tmp), 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', str(H / 'public/audio/mix.wav')], check=True)
tmp.unlink()
assert abs(wave.open(str(H / 'public/audio/mix.wav')).getnframes() / SR - DUR) < .1
print('mix ok', DUR, 's')
