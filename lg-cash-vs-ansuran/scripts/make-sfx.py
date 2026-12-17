"""Procedural SFX one-shots + a soft music bed (no third-party audio). Writes public/audio/*.wav."""
import os, wave, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f"{R}/public/audio"; sr = 44100; rng = np.random.default_rng(11)
def tt(d): return np.arange(int(d * sr)) / sr
def noise(d): return rng.standard_normal(int(d * sr))
def lp(x, fc):
    fc = np.broadcast_to(fc, x.shape).astype(float); a = 1 - np.exp(-2 * np.pi * fc / sr); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def ex(d, k): return np.exp(-tt(d) * k)
def sweep(d, f0, f1): f = f0 * (f1 / f0) ** (tt(d) / d); return np.sin(2 * np.pi * np.cumsum(f) / sr)
def mix(*a):
    o = np.zeros(max(len(x) for x in a))
    for x in a: o[: len(x)] += x
    return o
def at(sig, t): return np.concatenate([np.zeros(int(t * sr)), sig])
def save(name, x, g=0.9):
    x = x / (np.abs(x).max() + 1e-9) * g; x = np.stack([x, x], 1)
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype("<i2").tobytes())

def whoosh(d=0.35, lo=400, hi=8000):
    u = tt(d) / d; return lp(noise(d), lo * (hi / lo) ** u) * np.sin(np.pi * u) ** 1.5
def bell(f, d=0.8): return (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt(d))) * ex(d, 6)

save("whoosh", whoosh(), 0.8)
save("pop", sweep(0.12, 600, 980) * ex(0.12, 28), 0.7)
save("thump", sweep(0.25, 170, 60) * ex(0.25, 14) + lp(noise(0.25), 500) * ex(0.25, 30) * 0.4, 0.9)
save("ding", mix(bell(1318), at(bell(1760), 0.09) * 0.7), 0.6)
save("buzz", np.sign(np.sin(2 * np.pi * 110 * tt(0.32))) * ex(0.32, 6) * 0.5 + lp(noise(0.32), 900) * ex(0.32, 10) * 0.2, 0.5)
# "ka-ching": bright click + two bells
save("cash", mix(hp(noise(0.04), 3000) * ex(0.04, 90), at(bell(2093, 0.9), 0.05), at(bell(2637, 0.9), 0.12) * 0.8), 0.7)
save("stamp", mix(sweep(0.3, 120, 45) * ex(0.3, 10), lp(noise(0.12), 2500) * ex(0.12, 40) * 0.8), 0.95)

# music bed: original dark/chill tech groove, 80 bpm half-time (mood of the reference reel, not its track), 58 s
bpm = 80; beat = 60 / bpm; D = 58.0; n = int(D * sr); L = np.zeros(n); Rr = np.zeros(n)
def put(buf, t, sig, g=1.0):
    i = int(t * sr); sig = sig[: max(0, n - i)]
    if i < n and len(sig): buf[i:i + len(sig)] += sig * g
def both(t, sig, g=1.0, pan=0.0): put(L, t, sig, g * (1 - max(pan, 0))); put(Rr, t, sig, g * (1 + min(pan, 0)))
chords = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [130.8, 196.0, 246.9, 329.6], [164.8, 196.0, 246.9, 293.7]]  # Am7 Fmaj7 Cmaj7 Em7
roots = [55.0, 43.65, 65.4, 41.2]; bar = beat * 4
for b in range(int(D / bar) + 1):
    t0 = b * bar; c = chords[b % 4]; seg = tt(bar); env = np.minimum(1, seg / 0.8) * np.minimum(1, (bar - seg) / 0.6)
    pad = sum(np.sin(2 * np.pi * f * seg + np.sin(2 * np.pi * 0.2 * seg)) + 0.5 * np.sin(2 * np.pi * f * 1.003 * seg) for f in c)
    both(t0, lp(pad * env, 900) * 0.10)
    sub = np.sin(2 * np.pi * roots[b % 4] * seg) * env; both(t0, sub * 0.22)
    for k in range(8):  # pluck arp on 8ths
        f = c[[0, 2, 1, 3, 2, 1, 3, 2][k]] * 2; d = 0.35
        both(t0 + k * beat / 2, np.sin(2 * np.pi * f * tt(d)) * ex(d, 9) * 0.05, pan=0.3 if k % 2 else -0.3)
for j in range(int(D / beat)):
    t = j * beat
    if j % 4 == 0 or (j % 4 == 2 and j % 8 == 6): both(t, sweep(0.3, 110, 42) * ex(0.3, 11), 0.5)  # kick
    if j % 4 == 2: both(t, mix(hp(noise(0.18), 1500) * ex(0.18, 22) * 0.35, sweep(0.12, 300, 180) * ex(0.12, 30) * 0.2), 0.6)  # clap/snare
    for h in range(2): both(t + h * beat / 2, hp(noise(0.03), 7000) * ex(0.03, 110), 0.08 if h else 0.05, pan=0.2)
m = np.stack([L, Rr], 1) * np.minimum(1, tt(D) / 2.0)[:, None]; m = m / (np.abs(m).max() + 1e-9) * 0.6
with wave.open(f"{OUT}/music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((m * 32767).astype("<i2").tobytes())
save("tick", mix(hp(noise(0.02), 4000) * ex(0.02, 200), np.sin(2 * np.pi * 2400 * tt(0.05)) * ex(0.05, 60) * 0.5), 0.6)
save("shimmer", mix(*[at(bell(f, 1.2) * 0.6, i * 0.04) for i, f in enumerate([1568, 2093, 2637, 3136])]), 0.5)
print("ok")
