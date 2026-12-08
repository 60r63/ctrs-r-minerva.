"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 24.1; N = int(SR * DUR)
# story time (original voice) -> new time (Camila voice)
_A = [(0, 0), (3.27, 2.74), (4.78, 4.04), (6.07, 5.20), (7.74, 6.46), (11.25, 9.70), (16.53, 14.14), (18.77, 15.64), (22.7, 19.20), (24.52, 20.80), (25.4, 21.48), (103.92, 100)]
def M(x):
    for (a0, b0), (a1, b1) in zip(_A, _A[1:]):
        if x <= a1: return b0 + (x - a0) * (b1 - b0) / (a1 - a0)
    return x - 3.92
rng = np.random.default_rng(7)
def tt(n): return np.arange(n) / SR
def note(f): return 440.0 * 2 ** ((f - 69) / 12)   # midi -> Hz
def env_adsr(n, a, r):
    e = np.ones(n); na = int(a * SR); nr = int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na) ** 2
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e
def place(buf, sig, t0, gain=1.0, pan=0.0):
    i = int(M(t0) * SR)
    if i >= N: return
    j = min(N, i + len(sig)); s = sig[: j - i] * gain
    buf[0, i:j] += s * np.sqrt(0.5 * (1 - pan)); buf[1, i:j] += s * np.sqrt(0.5 * (1 + pan))
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / hi) ** 4) * 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4); return np.fft.irfft(X, len(x))
def reverb(st, secs=2.6, wet=0.35):
    n = int(secs * SR); out = np.zeros_like(st)
    for c in range(2):
        ir = rng.standard_normal(n) * np.exp(-tt(n) * 6.5 / secs); ir = lowpass(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
        L = len(st[c]) + n; F = 1 << (L - 1).bit_length()
        out[c] = np.fft.irfft(np.fft.rfft(st[c], F) * np.fft.rfft(ir, F), F)[: len(st[c])]
    return st * (1 - wet) + out * wet * 1.6

# ---------------- music ----------------
mus = np.zeros((2, N))
# (start, end, chord midi notes)  cold minor -> warm major at "Sanar"
chords = [(0.0, 4.9, [45, 57, 60, 64]), (4.9, 9.7, [41, 57, 60, 65]), (9.7, 14.5, [48, 55, 60, 64]), (14.5, 18.7, [40, 55, 59, 64]),
          (18.7, 20.9, [41, 57, 60, 65]), (20.9, 22.6, [43, 55, 59, 62]), (22.6, 28.1, [48, 55, 60, 64, 67])]
for k, (a, b, ns) in enumerate(chords):
    n = int((M(b) - M(a) + 1.6) * SR); x = tt(n); sig = np.zeros(n)
    for m in ns:
        f0 = note(m)
        for det in (-0.0018, 0.0018):
            ph = rng.uniform(0, 6.28)
            sig += (np.sin(2 * np.pi * f0 * (1 + det) * x + ph) + 0.28 * np.sin(4 * np.pi * f0 * (1 + det) * x) + 0.08 * np.sin(6 * np.pi * f0 * x)) / len(ns)
    sig *= env_adsr(n, 1.3, 1.6) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.12 * x))
    warm = 1.25 if a >= 18.7 else 1.0
    place(mus, lowpass(sig, 1800 if a < 18.7 else 2600), a, 0.16 * warm)
# soft piano-like arpeggio
def piano(f, d=2.4):
    n = int(d * SR); x = tt(n)
    s = sum(h * np.sin(2 * np.pi * f * i * x) * np.exp(-x * (2.2 + i * 1.3)) for i, h in [(1, 1), (2, 0.45), (3, 0.18), (4, 0.07)])
    s[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR)); return s
for a, b, ns in chords:
    tones = sorted(set([m % 12 for m in ns]))
    arp = [60 + p for p in tones] + [72 + tones[0]]
    step = 1.2 if a < 18.7 else 0.6
    t0, i = a + 0.4, 0
    while t0 < min(b, 27.0):
        place(mus, piano(note(arp[i % len(arp)])), t0, 0.12 if a < 18.7 else 0.13, pan=(-0.3 if i % 2 else 0.3))
        t0 += step * (b - a) / max(M(b) - M(a), 0.1); i += 1
mus = reverb(mus, 3.0, 0.4)
mus *= np.clip(np.minimum(tt(N) / 0.6, (DUR - tt(N)) / 1.2), 0, 1)

# ---------------- sound effects ----------------
fx = np.zeros((2, N))
def thump(f=58, d=0.28):
    n = int(d * SR); x = tt(n); fr = f * (1 - 0.35 * x / d)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 16)
def heartbeat(t0, g):
    place(fx, thump(), t0, g); place(fx, thump(52), t0 + 0.24, g * 0.7)
for t0 in (0.05, 0.95): heartbeat(t0, 0.55)                 # hook
for t0 in (16.45, 17.3, 18.15): heartbeat(t0, 0.75)         # "Ninguno sanó"
def tick(f=1500):
    n = int(0.09 * SR); x = tt(n); return np.sin(2 * np.pi * f * x) * np.exp(-x * 55)
for t0, f in ((0.15, 1300), (0.25, 1450), (0.35, 1600), (3.3, 1500), (7.8, 1500), (11.3, 1500)): place(fx, tick(f), t0, 0.09)
# footsteps of brother 2 walking away (8.1 - 10.5 s, one step every ~0.42 s)
t0 = 8.12; k = 0
while t0 < 10.45:
    n = int(0.08 * SR); s = lowpass(rng.standard_normal(n), 900) * np.exp(-tt(n) * 45)
    place(fx, s, t0, 0.5 * (1 - (t0 - 8.1) / 2.6), pan=0.15); t0 += 0.419; k += 1
# stone shell on brother 3 (12.6 s)
n = int(0.9 * SR); x = tt(n)
crack = lowpass(rng.standard_normal(n), 1400) * np.exp(-x * 7) * 0.6 + thump(70, 0.5)[: n] * 0.9 if False else None
grind = lowpass(rng.standard_normal(n), 1100) * np.exp(-x * 6)
clicks = np.zeros(n)
for c in rng.uniform(0, 0.45, 14): i = int(c * SR); clicks[i:i + 300] += bandpass(rng.standard_normal(300), 1500, 6000) * np.exp(-np.arange(300) / 60)
place(fx, grind * 0.55 + clicks * 0.5, 12.55, 0.8, pan=0.35); place(fx, thump(72, 0.45), 12.6, 0.8, pan=0.35)
# shimmer when the wound turns gold (24.55 s)
for i, m in enumerate([84, 88, 91, 96, 100]):
    n = int(1.8 * SR); x = tt(n); s = (np.sin(2 * np.pi * note(m) * x) + 0.3 * np.sin(2 * np.pi * note(m) * 2.01 * x)) * np.exp(-x * 2.6)
    s[:200] *= np.linspace(0, 1, 200); place(fx, s, 24.55 + i * 0.12, 0.07, pan=-0.4 + i * 0.2)
# soft whoosh into the end card (25.65 s)
n = int(0.7 * SR); x = tt(n); sw = bandpass(rng.standard_normal(n), 400, 3000) * np.sin(np.pi * x / x[-1]) ** 2
place(fx, sw, 25.35, 0.22)
fx = reverb(fx, 1.6, 0.22)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
