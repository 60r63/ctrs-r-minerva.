"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 66.3; SH = 0.0; N = int(SR * DUR)
# story time (original voice) -> new time (Camila voice)
def M(x): return x + SH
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

# music box waltz: innocent -> tense -> heavy heartbeat -> release
def box(f, d=1.6):
    n = int(d * SR); x = tt(n); s = (np.sin(2*np.pi*f*x) + 0.35*np.sin(2*np.pi*f*3.01*x)*np.exp(-x*6) + 0.12*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*14)) * np.exp(-x*3.2)
    s[:80] *= np.linspace(0, 1, 80); return s
def waltz(a, b, chords, mel, g=1.0, step_=0.32):
    t0, i = a, 0
    while t0 < b - 0.1:
        c = chords[(i // 6) % len(chords)]
        if i % 3 == 0: place(mus, pluck(note(c[0] - 12), 1.0, 0.3), t0, 0.12 * g)
        else: place(mus, pluck(note(c[1 + i % 2]), 0.6, 0.5), t0, 0.045 * g, pan=-0.3)
        m = mel[i % len(mel)]
        if m: place(mus, box(note(m)), t0, 0.06 * g, pan=0.25)
        t0 += step_; i += 1
F = [[53, 60, 65, 69], [50, 57, 62, 65], [46, 58, 62, 65], [48, 58, 60, 64]]
D = [[50, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64]]
M1 = [77, 0, 81, 84, 0, 81, 77, 0, 74, 77, 0, 0, 74, 0, 77, 81, 0, 77, 76, 0, 79, 76, 0, 0]
M2 = [74, 0, 77, 81, 0, 0, 77, 0, 74, 70, 0, 0, 74, 0, 79, 77, 0, 0, 76, 0, 73, 69, 0, 0]
waltz(0.05, 3.7, F, M1); pad(0, 3.7, [53, 60, 65, 69], 0.04)
pad(3.75, 8.1, [38, 50, 57, 62, 65], 0.13, 1200)
waltz(5.5, 12.0, D, M2, 0.75); pad(8.0, 12.0, [46, 58, 62, 65], 0.08, 1400)
waltz(12.0, 32.84, D, M2, 0.95)                                       # same tune again, in minor, each time she stays quiet
for k in range(7): pad(12 + k * 2.9, 15 + k * 2.9, D[k % 4], 0.05 + k * 0.008, 1500)
SH = 3.84                                                             # an extra example pushes the rest back
pad(29.0, 32.1, [38, 45, 50, 51, 57], 0.17, 1600)                     # it no longer fits
t0, gap = 29.0, 0.62
while t0 < 32.05: thump(t0, 52, 0.55); mus += fx; fx[:] = 0; t0 += gap; gap = max(0.2, gap * 0.87)
pad(33.3, 38.8, [45, 57, 60, 64], 0.08, 1100)
for x_, m_ in [(33.8, 76), (34.6, 72), (35.4, 69), (36.4, 74), (37.2, 72), (38.0, 69)]: place(mus, box(note(m_), 2.2), x_, 0.05)
pad(38.8, 41.2, [48, 55, 60, 64, 67], 0.10, 1800)
waltz(41.1, 44.4, D, M2, 0.8); pad(41.1, 44.5, [46, 58, 62, 65], 0.07, 1500)
pad(44.4, 48.1, [38, 45, 50, 51, 57], 0.15, 1300)
waltz(47.97, 54.4, F, M1, 0.9); pad(47.9, 54.5, [46, 58, 62, 65, 69], 0.08, 2200)
waltz(54.4, 61.4, F, M1, 1.15); pad(54.4, 58.5, [53, 60, 65, 69, 72], 0.14, 2800); pad(58.4, 61.6, [53, 60, 65, 69, 77], 0.11, 2600)
mus = reverb(mus, 2.4, 0.33)
mus *= np.clip(np.minimum(tt(N) / 0.3, (DUR - tt(N)) / 1.6), 0, 1)
fx = np.zeros((2, N))

SH = 0.0
def swallow(at, land):
    popd(at, 850, 0.2); whoosh(land - 0.55, 0.5, 0.14, 400, 3000); thump(land, 95, 0.35, 0.18); popd(land + 0.2, 240, 0.16)
popd(2.1, 700, 0.25); chime(2.15, [81, 84], 0.05, 0.06)
thump(3.85, 48, 0.75, 0.5); whoosh(3.7, 0.35, 0.22, 200, 1500); popd(3.88, 200, 0.25)
popd(6.8, 420, 0.18)
popd(8.2, 300, 0.15)
for a in (8.5, 9.35, 10.2): popd(a, 800, 0.18); whoosh(a + 0.25, 0.6, 0.12, 400, 3000); thump(a + 0.9, 100, 0.25, 0.15)
thump(11.45, 80, 0.5, 0.2); popd(11.6, 1500, 0.2)
whoosh(11.7, 0.5, 0.22, 600, 6000)
for a in (12.05, 12.35, 12.65, 12.95): step(a, 0.28)
chime(12.4, [77, 81, 84], 0.04, 0.08); thump(14.4, 95, 0.35, 0.18)
popd(16.35, 600, 0.15); swallow(15.55, 18.75); popd(17.35, 350, 0.2)
for a in (17.6, 17.9, 18.2): thump(a, 110, 0.25, 0.12)
popd(19.5, 600, 0.15); swallow(19.85, 22.1); popd(21.25, 380, 0.18)
popd(22.7, 600, 0.15); swallow(23.1, 25.85); popd(24.9, 380, 0.18)
SH = 3.84
for a in (22.75, 23.35, 23.95): popd(a, 620, 0.17)
swallow(24.3, 25.45)
thump(26.3, 60, 0.4); popd(26.32, 300, 0.2); popd(27.75, 380, 0.18); swallow(27.95, 28.6)
whoosh(30.35, 0.5, 0.14); popd(30.85, 220, 0.25)
for a in np.arange(31.2, 32.1, 0.11): rustle(a, 0.1, 0.12 + (a - 31.2) * 0.2)
thump(32.15, 45, 1.0, 0.7); whoosh(32.1, 0.9, 0.5, 200, 5000)
for k in range(6): popd(32.25 + k * 0.07, 700 + k * 130, 0.16, pan=-0.6 + k * 0.24)
for a in (34.6, 34.95, 35.3, 35.65): step(a, 0.22 - (a - 34.6) * 0.1)
popd(34.5, 320, 0.15)
popd(37.8, 500, 0.18); thump(39.8, 70, 0.4); chime(39.85, [72, 76], 0.05, 0.08)
whoosh(41.35, 0.7, 0.18, 300, 2500); popd(42.05, 500, 0.18)
for a_ in (42.9, 43.2, 43.45, 43.75): thump(a_, 110, 0.25, 0.12)
thump(44.45, 50, 0.5, 0.45)
for a_ in (45.1, 46.1, 47.1): thump(a_, 60, 0.35); popd(a_ + 0.02, 300, 0.18)
whoosh(47.67, 0.5, 0.22, 600, 6000)
popd(48.15, 600, 0.15); popd(49.55, 760, 0.25); chime(49.6, [77, 81, 84], 0.06, 0.07)
popd(50.8, 600, 0.15); popd(51.25, 800, 0.25); chime(51.3, [81, 84, 89], 0.06, 0.07); popd(52.8, 300, 0.14)
popd(54.61, 420, 0.2); whoosh(54.66, 1.1, 0.18, 300, 4000); chime(56.01, [77, 81, 84, 89, 93], 0.09, 0.08)
whoosh(58.06, 0.5, 0.18)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
