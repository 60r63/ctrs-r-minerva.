"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 89.0; SH = 0.0; N = int(SR * DUR)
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
def glass(ts, ms, g=0.045):
    for x_, m_ in zip(ts, ms): place(mus, box(note(m_), 2.6), x_, g, pan=0.2)
def wind(a_, b_, g=0.05):
    n = int((b_ - a_) * SR); x = tt(n); s = bandpass(rng.standard_normal(n), 250, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * x)) * env_adsr(n, 0.8, 0.9); place(mus, s, a_, g)
A = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
M3 = [81, 0, 0, 76, 0, 0, 77, 0, 0, 72, 0, 0, 79, 0, 0, 76, 0, 0, 74, 0, 0, 71, 0, 0]
C = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]]
M4 = [79, 0, 76, 72, 0, 76, 81, 0, 76, 72, 0, 0, 81, 0, 77, 72, 0, 77, 79, 0, 74, 71, 0, 0]
P = [[41, 57, 60, 65], [46, 58, 62, 65], [48, 58, 60, 64], [41, 57, 60, 69]]          # F major: being seen
M5 = [77, 0, 81, 84, 0, 81, 82, 0, 77, 74, 0, 0, 76, 0, 79, 82, 0, 79, 81, 0, 77, 72, 0, 0]
Q = [[50, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64]]          # D minor: hiding
M6 = [77, 0, 0, 74, 0, 0, 77, 0, 0, 70, 0, 0, 74, 0, 0, 70, 0, 0, 73, 0, 0, 69, 0, 0]
waltz(0.05, 8.5, Q, M6, 0.8, 0.38); pad(0, 8.6, [50, 57, 62, 65], 0.08, 1400)
waltz(8.5, 11.2, P, M5, 0.7, 0.34); pad(8.4, 11.3, [41, 53, 57, 60], 0.07, 1800)
waltz(11.2, 18.9, Q, M6, 0.75, 0.38); pad(11.2, 19.0, [46, 58, 62, 65], 0.08, 1300)
pad(18.8, 22.8, [43, 55, 58, 62], 0.12, 1100); glass([19.0, 19.9, 21.5], [74, 70, 69], 0.05); pad(22.7, 25.9, [38, 45, 50, 53, 57], 0.17, 1000); glass([24.1, 24.6, 25.2], [77, 76, 74], 0.055)
waltz(25.75, 30.0, Q, M6, 0.7, 0.40); pad(25.7, 30.1, [43, 55, 58, 62], 0.09, 1200)
waltz(30.0, 32.4, P, M5, 0.85, 0.32); pad(29.9, 32.6, [41, 53, 57, 60], 0.08, 2000)
waltz(32.5, 43.8, Q, M6, 0.75, 0.37); pad(32.4, 43.9, [50, 57, 62, 65], 0.08, 1300)
pad(43.7, 50.9, [46, 58, 62, 65, 69], 0.11, 1800); glass([44.0, 46.2, 48.85, 49.2, 49.95], [77, 74, 77, 81, 82])
waltz(50.9, 55.2, Q, M6, 0.75, 0.36); pad(50.8, 55.4, [50, 57, 62, 65], 0.08, 1300); pad(55.2, 58.7, [38, 45, 49, 53, 57], 0.16, 900)
pad(58.5, 61.1, [46, 58, 62, 65], 0.11, 1500); pad(60.9, 63.9, [41, 53, 57, 60, 65], 0.13, 2300); glass([59.0, 60.0, 61.0, 61.5, 62.0, 62.5], [70, 74, 77, 81, 84, 89])
waltz(63.8, 74.4, P, M5, 0.95, 0.32); pad(63.7, 74.5, [41, 53, 57, 60, 65], 0.09, 2200)
pad(74.3, 80.3, [38, 50, 57, 62, 65], 0.13, 1100); waltz(74.6, 79.9, Q, M6, 0.55, 0.42)
waltz(80.6, 83.9, P, M5, 1.0, 0.34); pad(80.2, 84.6, [41, 53, 57, 60, 65, 72], 0.15, 2800); pad(84.0, 88.2, [41, 53, 60, 65, 69], 0.09, 2400)
mus = reverb(mus, 2.4, 0.33)
mus *= np.clip(np.minimum(tt(N) / 0.3, (DUR - tt(N)) / 1.6), 0, 1)
fx = np.zeros((2, N))

SH = 0.0
def tick(a_, b_, g=0.09, d=0.5):
    k = 0
    while a_ < b_: popd(a_, 2300 if k % 2 else 1900, g); a_ += d; k += 1
def latch(a_): thump(a_, 120, 0.3, 0.1); popd(a_ + 0.05, 1300, 0.12)
def tear(a_, d=0.55, g=0.5): n = int(d * SR); x = tt(n); place(fx, bandpass(noise(d), 1500, 9000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 26 * x)) ** 2) * env_adsr(n, 0.02, 0.12), a_, g)
def pour(a_, d, g=0.3):
    n = int(d * SR); x = tt(n); place(fx, bandpass(noise(d), 700, 5200) * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * x)) * env_adsr(n, 0.05, 0.12), a_, g * 0.55)
    k = 0
    while k * 0.055 < d - 0.05: popd(a_ + k * 0.055, 380 + 620 * k * 0.055 / d + 90 * ((k * 7) % 5), g * 0.32); k += 1
whoosh(0.75, 0.55, 0.16, 400, 3000); popd(1.35, 420, 0.12); whoosh(2.35, 0.45, 0.13, 300, 2200)
whoosh(5.3, 0.9, 0.13, 120, 900); rustle(6.5, 0.7, 0.22)
def crack(a_, g=0.5): n = int(0.32 * SR); x = tt(n); place(fx, bandpass(noise(0.32), 1200, 9000) * (rng.random(n) > 0.55) * np.exp(-9 * x), a_, g); thump(a_, 66, 0.35 * g * 2, 0.25)
crack(5.6, 0.3)
for k in range(3): step(8.75 + k * 0.3)
rustle(9.0, 0.4, 0.12); popd(9.6, 260, 0.2); whoosh(9.95, 0.35, 0.15, 500, 3500)
whoosh(11.9, 0.9, 0.17, 250, 1100); crack(12.5, 0.45)
popd(14.2, 480, 0.2); chime(13.75, [81, 84], 0.04, 0.08); crack(15.5, 0.5)
crayon(16.8, 0.5, 0.2)
for q in range(4): popd(17.1 + q * 0.14, 820 - (q % 2) * 170, 0.15); popd(17.38 + q * 0.14, 980 - (q % 2) * 190, 0.13)
crack(17.6, 0.55)
popd(21.4, 560, 0.18); whoosh(22.75, 0.4, 0.17, 500, 4000); thump(24.1, 44, 0.9, 0.7); crack(24.15, 0.5)
for q in range(4): popd(25.95 + q * 0.16, 640 + q * 70, 0.13); whoosh(27.1 + q * 0.42, 0.36, 0.13, 300, 1800); thump(27.52 + q * 0.42, 90, 0.35, 0.15)
thump(29.33, 62, 0.8, 0.35)
popd(31.25, 760, 0.18); chime(31.35, [81, 84, 89], 0.045, 0.07); popd(32.75, 260, 0.3); whoosh(32.8, 0.6, 0.12, 200, 1200); popd(33.2, 420, 0.16)
whoosh(36.4, 1.0, 0.15, 150, 1200)
for q in range(4): popd(38.2 + q * 0.15, 700 + q * 60, 0.12)
whoosh(38.9, 0.8, 0.13, 200, 1000)
rustle(40.6, 0.6, 0.22)
for q in range(3): step(41.95 + q * 0.27)
popd(42.2, 420, 0.16)
popd(46.2, 380, 0.18); crack(46.7, 0.55); crack(47.3, 0.4); thump(48.85, 60, 0.4, 0.3); popd(49.95, 520, 0.15)
for q in range(3): popd(51.1 + q * 0.14, 700 + q * 70, 0.12)
crack(52.3, 0.5); whoosh(53.8, 1.0, 0.13, 200, 1100); thump(56.3, 44, 0.8, 0.8); whoosh(55.9, 1.4, 0.14, 80, 600)
for q in range(5): rustle(61.0 + q * 0.34, 0.28, 0.17)
chime(62.75, [77, 81, 84, 89], 0.07, 0.08)
popd(65.2, 700, 0.17); chime(65.5, [77, 81, 84], 0.05, 0.08)
for q in range(4): chime(66.7 + q * 0.3, [[77, 81], [79, 82], [81, 84], [84, 89]][q], 0.045, 0.06)
popd(69.95, 760, 0.2); popd(70.1, 900, 0.15)
rustle(72.4, 0.6, 0.2); chime(73.2, [77, 81, 84, 89], 0.06, 0.08)
whoosh(75.5, 1.0, 0.13, 100, 800); whoosh(80.1, 0.7, 0.18, 300, 3000); popd(80.95, 1100, 0.15); chime(81.0, [77, 81, 84, 89, 93], 0.08, 0.09)
whoosh(83.9, 0.5, 0.16)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
