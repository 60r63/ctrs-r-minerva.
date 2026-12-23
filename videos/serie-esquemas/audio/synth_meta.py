"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 43.6; N = int(SR * DUR)
# story time (original voice) -> new time (Camila voice)
def M(x): return x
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



fx = np.zeros((2, N))
def noise(d): return rng.standard_normal(int(d * SR))
def crayon(t0, d, g=0.25, pan=0.0):
    n = int(d * SR); x = tt(n)
    s = bandpass(noise(d), 1800, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * x + rng.uniform(0, 3)))) * env_adsr(n, 0.03, 0.08)
    place(fx, s, t0, g, pan)
def popd(t0, f=900, g=0.25, pan=0.0):
    n = int(0.12 * SR); x = tt(n); fr = f * (1 + 1.2 * np.exp(-x * 60))
    place(fx, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 38), t0, g, pan)
def whoosh(t0, d=0.5, g=0.25, lo=300, hi=3500):
    n = int(d * SR); x = tt(n); place(fx, bandpass(noise(d), lo, hi) * np.sin(np.pi * x / x[-1]) ** 2, t0, g)
def chime(t0, ms, g=0.07, gap=0.1):
    for i, m in enumerate(ms):
        n = int(1.6 * SR); x = tt(n); s = (np.sin(2 * np.pi * note(m) * x) + 0.3 * np.sin(2 * np.pi * note(m) * 2.01 * x)) * np.exp(-x * 2.8)
        s[:200] *= np.linspace(0, 1, 200); place(fx, s, t0 + i * gap, g, pan=-0.4 + 0.8 * i / max(1, len(ms) - 1))
def thump(t0, f=60, g=0.5, d=0.3):
    n = int(d * SR); x = tt(n); fr = f * (1 - 0.35 * x / d); place(fx, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 16), t0, g)
def rustle(t0, d=0.35, g=0.3):
    n = int(d * SR); x = tt(n); s = bandpass(noise(d), 2500, 9000) * (np.abs(np.sin(2 * np.pi * 11 * x)) ** 3) * env_adsr(n, 0.02, 0.1); place(fx, s, t0, g)
def step(t0, g=0.3):
    n = int(0.08 * SR); place(fx, lowpass(rng.standard_normal(n), 900) * np.exp(-tt(n) * 45), t0, g)


# ---------------- music ----------------
mus = np.zeros((2, N))

def pluck(f, d=0.9, bright=1.0):
    n = int(d * SR); x = tt(n)
    s = sum(h * np.sin(2 * np.pi * f * i * x) * np.exp(-x * (5 + i * 3)) for i, h in [(1, 1), (2, 0.5 * bright), (3, 0.25 * bright), (5, 0.08 * bright)])
    s[:150] *= np.linspace(0, 1, 150); return s
def pad(a, b, ns, g, fc=1800):
    n = int((b - a + 1.4) * SR); x = tt(n); sig = np.zeros(n)
    for m in ns:
        for det in (-0.002, 0.002):
            sig += (np.sin(2 * np.pi * note(m) * (1 + det) * x + rng.uniform(0, 6)) + 0.25 * np.sin(4 * np.pi * note(m) * x)) / len(ns)
    place(mus, lowpass(sig * env_adsr(n, 0.8, 1.3), fc), a, g)

# section A (0-10.5): bright, light pizzicato in D major, 120 bpm
beat = 0.25
prog = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]
mel = [74, 78, 81, 78, 76, 79, 83, 79]
t0, i = 0.05, 0
while t0 < 10.4:
    ch = prog[int(t0 / 2) % 4]
    if 3.05 < t0 < 5.85 and i % 2: t0 += beat; i += 1; continue           # sparser while the adult questions him
    place(mus, pluck(note(ch[i % 4] - 12), 0.6), t0, 0.09, pan=-0.25)
    if i % 2 == 0 and not (3.05 < t0 < 5.85): place(mus, pluck(note(mel[(i // 2) % 8]), 1.0, 0.6), t0, 0.065, pan=0.3)
    if i % 4 == 0: place(mus, pluck(note(ch[0] - 24), 0.9, 0.3), t0, 0.15)
    t0 += beat; i += 1
for k in range(5): pad(k * 2.0, k * 2.0 + 2.1, prog[k % 4], 0.04)
# section B (10.5-28.95): pressure – minor, steady pulse that keeps going
pad(10.4, 16.8, [50, 62, 65, 69], 0.09, 1500); pad(16.7, 22.2, [46, 58, 62, 65], 0.09, 1500); pad(22.1, 29.0, [48, 60, 63, 67], 0.10, 1500)
t0, i = 10.6, 0
while t0 < 28.9:
    place(mus, pluck(note(38 if t0 < 22.1 else 36), 0.5, 0.2), t0, 0.12)                 # clock-like pulse
    place(mus, pluck(note([74, 77, 81, 77][i % 4] - (2 if t0 > 16.7 else 0)), 0.5, 0.4), t0 + 0.25, 0.035, pan=0.3)
    t0 += 0.5; i += 1
# section C (28.95-43.6): release – warm major, slower
for a, b, c in [(28.9, 32.4, [43, 55, 59, 62, 67]), (32.4, 34.5, [45, 57, 61, 64, 69]), (34.5, 43.6, [50, 57, 62, 66, 69, 74])]:
    pad(a, b, c, 0.13, 2600)
    t0, i = a + 0.3, 0
    while t0 < min(b, 42.6):
        tones = [m for m in c if m >= 57] + [c[-1] + 12]
        place(mus, pluck(note(tones[i % len(tones)]), 1.8, 0.7), t0, 0.07, pan=(-0.35 if i % 2 else 0.35)); t0 += 0.45 if a < 34.5 else 0.36; i += 1
mus = reverb(mus, 2.4, 0.33)
mus *= np.clip(np.minimum(tt(N) / 0.3, (DUR - tt(N)) / 1.6), 0, 1)
fx = np.zeros((2, N))

chime(1.0, [86, 90], 0.07, 0.06)                                   # the 9
t0 = 1.7
while t0 < 3.0: step(t0, 0.3); t0 += 0.19
thump(4.4, 55, 0.4)                                                # the question lands
crayon(4.35, 0.65, 0.22)                                           # red pen circle
for a in (4.9, 5.2): popd(a, 260, 0.18)
whoosh(5.7, 0.4, 0.2)
t0 = 5.9
while t0 < 10.3: step(t0, 0.26 if t0 < 7 else 0.32); t0 += 0.19
chime(6.1, [79, 84, 88, 91], 0.04, 0.08)                           # grows up
whoosh(8.95, 1.2, 0.22, 200, 2200)                                 # finish line slides away
whoosh(10.25, 0.5, 0.25, 600, 6000)                                # wipe
whoosh(11.75, 0.35, 0.18)
popd(12.6, 900, 0.25); chime(12.62, [84, 88, 91], 0.06, 0.05)
for k in range(10): popd(12.65 + k * 0.05, 1500 + k * 80, 0.03)
popd(14.75, 500, 0.2)
for m in (15.3, 15.55, 15.8, 16.05, 16.3): crayon(m, 0.18, 0.16)
whoosh(16.6, 0.3, 0.18)
thump(18.25, 60, 0.4); popd(18.3, 700, 0.18)
whoosh(18.75, 0.3, 0.18)
for c in (19.25, 19.45, 19.65, 19.85, 20.05):
    n = int(0.06 * SR); place(fx, bandpass(rng.standard_normal(n), 800, 5000) * np.exp(-tt(n) * 70), c, 0.25, pan=-0.3)
chime(19.5, [81, 86], 0.05, 0.06); whoosh(21.0, 0.4, 0.12, 200, 1200)
whoosh(21.85, 0.5, 0.25, 600, 6000)                                # wipe
popd(23.0, 600, 0.2); thump(23.5, 70, 0.35)
for k in range(12): popd(25.3 + k * 0.11, 600 + k * 60, 0.05)
popd(26.65, 1600, 0.15); whoosh(26.6, 0.4, 0.14, 300, 3000)
t0 = 27.4
while t0 < 28.9: step(t0, 0.22); t0 += 0.21
whoosh(28.75, 0.35, 0.18)
for a in (29.0, 29.25, 29.5, 29.8): step(a, 0.25 - (a - 29) * 0.2)
popd(32.45, 650, 0.22)
whoosh(34.3, 0.3, 0.16)
chime(35.75, [84, 88, 91, 96], 0.08, 0.09)                         # gold star
chime(37.4, [74, 78, 81, 86], 0.05, 0.14)                          # the meta comes to them
whoosh(39.3, 0.6, 0.2)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
