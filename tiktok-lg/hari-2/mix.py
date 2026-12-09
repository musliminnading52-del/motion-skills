#!/usr/bin/env python3
"""python3 mix.py v3|v4  -> audio/<v>_mix.wav (loudnorm)"""
import numpy as np, wave, subprocess, sys, json
from pathlib import Path
H = Path(__file__).resolve().parent; v = sys.argv[1]
spec = json.loads((H / f'spec_{v}.json').read_text()); DUR = float(spec['duration']); SR = 44100; N = int(SR * DUR)
rng = np.random.default_rng(11)
t = lambda n: np.arange(n) / SR
def env(n, a=.005, d=.2): x = t(n); return np.minimum(x / a, 1) * np.exp(-x / d)
def add(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(i + len(sig), len(buf))
    if 0 <= i < len(buf): buf[i:j] += sig[:j - i] * g
f = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N); sfx = np.zeros(N)
bpm = 92; beat = 60 / bpm; chords = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
for b in range(int(DUR / (beat * 4)) + 1):
    c = chords[b % 4]; at = b * beat * 4; n = int(beat * 4 * SR); x = t(n)
    pad = sum(np.sin(2 * np.pi * f(m) * x) + 0.3 * np.sin(2 * np.pi * f(m) * 2 * x) for m in c)
    add(mus, pad * np.minimum(x / .3, 1) * np.minimum((beat * 4 - x) / .4, 1) * 0.045, at)
    add(mus, np.sin(2 * np.pi * f(c[0] - 12) * x) * env(n, .01, 1.0) * 0.16, at)
    for k in range(4):
        a = at + k * beat; n2 = int(.2 * SR); x2 = t(n2)
        if k in (0, 2): add(mus, np.sin(2 * np.pi * (55 + 80 * np.exp(-x2 * 30)) * x2) * env(n2, .001, .1) * 0.3, a)
        add(mus, rng.standard_normal(int(.04 * SR)) * env(int(.04 * SR), .001, .015) * 0.05, a + beat / 2)
        if k in (1, 3): add(mus, rng.standard_normal(int(.12 * SR)) * env(int(.12 * SR), .001, .04) * 0.06, a)
mus = np.convolve(mus, np.ones(5) / 5, 'same')
for a in spec.get('pop', []):
    n = int(.18 * SR); x = t(n); add(sfx, np.sin(2 * np.pi * (500 + 700 * x * 5) * x) * env(n, .002, .05) * 0.3, a)
for a in spec.get('whoosh', []):
    d = .45; n = int(d * SR); x = t(n); nz = np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same'); add(sfx, nz * np.sin(np.pi * x / d) ** 2 * 2.6, a - d * .5)
for a, m in spec.get('blip', []):
    n = int(.5 * SR); x = t(n); add(sfx, sum(np.sin(2 * np.pi * f(mm) * x) for mm in (m, m + 4, m + 7)) * env(n, .005, .2) * 0.12, a)
for a in spec.get('click', []):
    n = int(.08 * SR); x = t(n); add(sfx, np.sin(2 * np.pi * 1800 * x) * env(n, .001, .015) * 0.5, a)
for a in spec.get('scan', []):
    n = int(3.6 * SR); x = t(n); add(sfx, np.sin(2 * np.pi * (300 + 250 * np.abs(np.sin(x * 2.2))) * x) * np.minimum(x / .3, 1) * np.minimum((3.6 - x) / .3, 1) * 0.05, a)
vo = np.zeros(N)
for nm, at in spec['vo']:
    out = H / 'audio' / f'{nm}.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(H / 'audio' / f'{nm}.mp3'), '-ar', str(SR), '-ac', '1', str(out)], check=True)
    w = wave.open(str(out)); add(vo, np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, at)
m = np.abs(vo) > 0.01; m = np.convolve(m, np.ones(int(.3 * SR)) / (.3 * SR), 'same') > 0.05
duck = np.convolve(np.where(m, 0.4, 1.0), np.ones(2000) / 2000, 'same')
mix = vo + mus * duck * 0.9 + sfx * 0.9; mix /= max(1, np.abs(mix).max() * 1.05)
raw = H / 'audio' / f'{v}_raw.wav'
w = wave.open(str(raw), 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', 'loudnorm=I=-14:TP=-1', '-ar', '44100', str(H / 'audio' / f'{v}_mix.wav')], check=True)
print('mixed', v)
