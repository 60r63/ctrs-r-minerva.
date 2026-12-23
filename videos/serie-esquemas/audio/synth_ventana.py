"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 71.5; SH = 0.0; N = int(SR * DUR)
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
P = [[50, 57, 62, 66], [47, 59, 62, 66], [43, 59, 62, 67], [45, 57, 61, 64]]          # D major: home
M5 = [78, 0, 74, 81, 0, 78, 74, 0, 71, 78, 0, 0, 79, 0, 74, 83, 0, 79, 76, 0, 73, 81, 0, 0]
Q = [[47, 59, 62, 66], [43, 55, 59, 62], [50, 57, 62, 66], [45, 57, 61, 64]]          # B minor: waiting
M6 = [78, 0, 0, 74, 0, 0, 79, 0, 0, 74, 0, 0, 78, 0, 0, 76, 0, 0, 73, 0, 0, 69, 0, 0]
waltz(0.05, 5.1, P, M5, 0.75, 0.36); pad(0, 5.1, [50, 57, 62, 66], 0.06, 1600)
waltz(5.1, 8.6, P, M5, 1.05, 0.30); pad(5.1, 8.6, [50, 57, 62, 66, 69], 0.10, 2400)
waltz(8.6, 12.8, Q, M6, 0.7, 0.38); pad(8.6, 12.9, [47, 59, 62, 66], 0.08, 1300)
pad(12.8, 14.0, [43, 55, 59, 62], 0.08, 1400); glass([13.0, 13.5], [78, 74])
pad(14.0, 17.6, [35, 47, 54, 59, 62], 0.17, 1000); glass([15.4, 16.0, 17.0], [74, 73, 71], 0.055)
pad(17.5, 22.8, [43, 55, 59, 62, 66], 0.11, 1500); glass([17.6, 18.0, 18.4, 18.8, 19.8, 20.6, 21.6], [83, 78, 81, 74, 78, 73, 71])
waltz(22.8, 32.3, Q, M6, 0.85, 0.36); pad(22.7, 32.3, [47, 59, 62, 66], 0.08, 1500)
for k in range(8): thump(29.4 + k * 0.62 / (1 + k * 0.05), 56, 0.2 + k * 0.02)
mus += fx; fx[:] = 0
waltz(32.3, 36.6, Q, M6, 0.7, 0.38); pad(32.2, 36.7, [43, 55, 59, 62], 0.07, 1400)
pad(36.7, 38.2, [50, 57, 62, 66, 69], 0.12, 2400); glass([36.9, 37.2, 37.5], [78, 81, 86]); pad(38.0, 43.4, [47, 54, 59, 62, 65], 0.11, 1200); glass([38.4, 39.0, 40.2, 41.2, 42.2], [77, 74, 78, 73, 71])
pad(43.3, 48.2, [43, 55, 59, 62, 66], 0.10, 1800); glass([43.6, 45.2, 46.5, 47.15, 47.5], [74, 78, 79, 83, 86])
waltz(48.2, 54.2, Q, M6, 0.75, 0.36); pad(48.1, 54.2, [47, 59, 62, 66], 0.08, 1400)
pad(54.1, 57.3, [50, 57, 62, 66, 69], 0.13, 1900); glass([54.6, 55.4, 56.2], [74, 78, 81])
waltz(57.2, 62.5, P, M5, 0.9, 0.34); pad(57.1, 62.5, [43, 55, 62, 66, 69], 0.08, 2200)
waltz(62.5, 67.0, P, M5, 1.05, 0.34); pad(62.4, 67.6, [50, 57, 62, 66, 69, 74], 0.15, 2800); pad(67.2, 71.0, [50, 62, 66, 69, 78], 0.09, 2400)
mus = reverb(mus, 2.4, 0.33)
mus *= np.clip(np.minimum(tt(N) / 0.3, (DUR - tt(N)) / 1.6), 0, 1)
fx = np.zeros((2, N))

SH = 0.0
def tick(a_, b_, g=0.09, d=0.5):
    k = 0
    while a_ < b_: popd(a_, 2300 if k % 2 else 1900, g); a_ += d; k += 1
def latch(a_): thump(a_, 120, 0.3, 0.1); popd(a_ + 0.05, 1300, 0.12)
def tear(a_, d=0.55, g=0.5): n = int(d * SR); x = tt(n); place(fx, bandpass(noise(d), 1500, 9000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 26 * x)) ** 2) * env_adsr(n, 0.02, 0.12), a_, g)
tick(0.6, 5.0, 0.06); latch(5.3); step(5.7); step(5.95); step(6.2); popd(6.45, 520, 0.2); chime(6.85, [78, 81, 86], 0.06, 0.08); latch(6.85)
tick(8.8, 12.6, 0.10); popd(10.8, 700, 0.18); popd(11.75, 300, 0.18)
whoosh(13.8, 0.7, 0.16, 150, 1500); thump(14.2, 45, 0.9, 0.7)
tear(16.15); thump(16.6, 55, 0.6, 0.4)
rain = bandpass(noise(0.8), 1200, 8000) * env_adsr(int(0.8 * SR), 0.1, 0.25); place(fx, rain, 17.5, 0.16); whoosh(18.05, 0.6, 0.16, 400, 3000); whoosh(18.5, 0.7, 0.12, 200, 1200)
tick(19.2, 22.6, 0.10, 0.25); chime(20.5, [78, 81], 0.04)
whoosh(23.2, 0.9, 0.16, 300, 3000)
popd(27.4, 700, 0.18); popd(28.1, 900, 0.1); popd(29.1, 420, 0.12); tick(29.2, 32.0, 0.08); popd(30.6, 420, 0.2)
popd(34.4, 620, 0.2); popd(36.8, 760, 0.22); chime(36.95, [78, 81, 86], 0.05, 0.07); whoosh(37.9, 1.1, 0.12, 200, 1200)
for k in range(6): popd(37.85 + k * 0.2, 700 - k * 70, 0.12)
for k in range(6): step(40.6 + k * 0.31, 0.22)
latch(41.0); popd(41.35, 520, 0.2)
popd(45.1, 450, 0.15); chime(47.15, [74, 78], 0.05, 0.08)
for a_ in (48.9, 49.05, 49.2): popd(a_, 760, 0.13)
for a_ in (50.25, 50.7, 51.25): popd(a_, 300, 0.17); whoosh(a_ + 0.1, 0.6, 0.1, 300, 2000)
popd(52.0, 520, 0.17); whoosh(52.95, 0.45, 0.18, 400, 3000); popd(53.3, 340, 0.22)
whoosh(54.4, 1.35, 0.17, 300, 1600); whoosh(55.8, 1.35, 0.14, 200, 1000)
latch(57.25); step(57.45); step(57.7); popd(57.8, 720, 0.22); latch(58.3); popd(58.85, 560, 0.18)
popd(60.1, 1500, 0.1); popd(61.3, 620, 0.18); chime(61.4, [74, 78, 81], 0.05, 0.08)
rustle(62.8, 0.8, 0.2); tear(63.8, 0.25, 0.22); tear(64.2, 0.25, 0.22); tear(64.6, 0.25, 0.22); chime(64.95, [74, 78, 81, 86, 90], 0.08, 0.09)
whoosh(67.2, 0.5, 0.16)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
