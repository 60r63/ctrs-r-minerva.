"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 85.0; SH = 0.0; N = int(SR * DUR)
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
import json
MP = json.load(open('../remotion-prueba/src/serie/ep09_map.json')) if __import__('os').path.exists('../remotion-prueba/src/serie/ep09_map.json') else json.load(open('../remotion/src/serie/ep09_map.json'))
def W(x): return float(np.interp(x, [m[0] for m in MP], [m[1] for m in MP]))   # scene clock -> current take
waltz(W(0.05), W(8.5), Q, M6, 0.8, 0.38); pad(W(0), W(8.6), [50, 57, 62, 65], 0.08, 1400)
waltz(W(8.5), W(11.2), P, M5, 0.7, 0.34); pad(W(8.4), W(11.3), [41, 53, 57, 60], 0.07, 1800)
waltz(W(11.2), W(18.9), Q, M6, 0.75, 0.38); pad(W(11.2), W(19.0), [46, 58, 62, 65], 0.08, 1300)
pad(W(18.8), W(22.8), [43, 55, 58, 62], 0.12, 1100); glass([W(x) for x in [19.0, 19.9, 21.5]], [74, 70, 69], 0.05); pad(W(22.7), W(25.9), [38, 45, 50, 53, 57], 0.17, 1000); glass([W(x) for x in [24.1, 24.6, 25.2]], [77, 76, 74], 0.055)
waltz(W(25.75), W(30.0), Q, M6, 0.7, 0.40); pad(W(25.7), W(30.1), [43, 55, 58, 62], 0.09, 1200)
waltz(W(30.0), W(32.4), P, M5, 0.85, 0.32); pad(W(29.9), W(32.6), [41, 53, 57, 60], 0.08, 2000)
waltz(W(32.5), W(43.8), Q, M6, 0.75, 0.37); pad(W(32.4), W(43.9), [50, 57, 62, 65], 0.08, 1300)
pad(W(43.7), W(50.9), [46, 58, 62, 65, 69], 0.11, 1800); glass([W(x) for x in [44.0, 46.2, 48.85, 49.2, 49.95]], [77, 74, 77, 81, 82])
pad(W(74.3), W(80.3), [38, 50, 57, 62, 65], 0.13, 1100); waltz(W(74.6), W(79.9), Q, M6, 0.55, 0.42)
waltz(W(80.6), W(83.9), P, M5, 1.0, 0.34); pad(W(80.2), W(84.6), [41, 53, 57, 60, 65, 72], 0.15, 2800); pad(W(84.0), W(88.2), [41, 53, 60, 65, 69], 0.09, 2400)
waltz(54.5, 59.5, Q, M6, 0.75, 0.38); pad(54.4, 59.7, [50, 57, 62, 65], 0.09, 1200); pad(59.5, 62.9, [38, 45, 49, 53, 57], 0.16, 900)
pad(62.8, 65.5, [41, 53, 57, 60, 65], 0.13, 2300); glass([63.2, 63.6, 64.0, 64.4, 64.8], [74, 77, 81, 84, 89]); waltz(65.3, 73.1, P, M5, 0.95, 0.32); pad(65.2, 73.3, [41, 53, 57, 60, 65], 0.09, 2200)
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
whoosh(W(0.75), 0.55, 0.16, 400, 3000); popd(W(1.35), 420, 0.12); whoosh(W(2.35), 0.45, 0.13, 300, 2200)
whoosh(W(5.3), 0.9, 0.13, 120, 900); rustle(W(6.5), 0.7, 0.22)
def crack(a_, g=0.5): n = int(0.32 * SR); x = tt(n); place(fx, bandpass(noise(0.32), 1200, 9000) * (rng.random(n) > 0.55) * np.exp(-9 * x), a_, g); thump(a_, 66, 0.35 * g * 2, 0.25)
crack(W(5.6), 0.3)
for k in range(3): step(W(8.75 + k * 0.3))
popd(11.35, 440, 0.2); popd(65.32, 700, 0.15); popd(65.54, 820, 0.15); popd(W(9.6), 260, 0.2); whoosh(W(9.95), 0.35, 0.15, 500, 3500)
whoosh(W(11.9), 0.9, 0.17, 250, 1100); crack(W(12.5), 0.45)
popd(W(14.2), 480, 0.2); chime(W(13.75), [81, 84], 0.04, 0.08); crack(W(15.5), 0.5)
popd(W(21.4), 560, 0.18); whoosh(W(22.75), 0.4, 0.17, 500, 4000); thump(W(24.1), 44, 0.9, 0.7); crack(W(24.15), 0.5)
popd(W(31.25), 760, 0.18); chime(W(31.35), [81, 84, 89], 0.045, 0.07); popd(W(32.75), 260, 0.3); whoosh(W(32.8), 0.6, 0.12, 200, 1200); popd(W(33.2), 420, 0.16)
whoosh(W(36.4), 1.0, 0.15, 150, 1200)
rustle(W(40.6), 0.6, 0.22)
for q in range(3): step(W(41.95 + q * 0.27))
popd(W(46.2), 380, 0.18); crack(W(46.7), 0.55); crack(W(47.3), 0.4); thump(W(48.85), 60, 0.4, 0.3); popd(W(49.95), 520, 0.15)
for q in range(4): chime(W(66.7 + q * 0.3), [[77, 81], [79, 82], [81, 84], [84, 89]][q], 0.045, 0.06)
popd(W(69.95), 760, 0.2); popd(W(70.1), 900, 0.15)
whoosh(W(75.5), 1.0, 0.13, 100, 800); whoosh(W(80.1), 0.7, 0.18, 300, 3000); popd(W(80.95), 1100, 0.15); chime(W(81.0), [77, 81, 84, 89, 93], 0.08, 0.09)
whoosh(W(83.9), 0.5, 0.16)
for q in range(5): popd(18.2 + q * 0.15, 820 - (q % 2) * 170, 0.11); popd(18.3 + q * 0.15, 980 - (q % 2) * 190, 0.09)
popd(18.95, 330, 0.28); popd(19.75, 300, 0.28); crack(19.3, 0.5); crack(20.1, 0.6)
for q in range(3): popd(29.0 + q * 0.25, 640 + q * 80, 0.13); s_ = [30.9, 31.85, 32.98][q]; whoosh(s_, 0.4, 0.13, 300, 1800); thump(s_ + 0.42, 90, 0.35, 0.15)
thump(33.8, 62, 0.8, 0.35); popd(45.3, 420, 0.16)
crack(55.7, 0.45); whoosh(55.6, 1.5, 0.14, 80, 600); whoosh(57.8, 1.0, 0.15, 150, 1000)
popd(59.6, 420, 0.18); rustle(60.3, 0.6, 0.15)
for q in range(4): step(61.5 + q * 0.27)
thump(62.1, 44, 0.7, 0.7)
for q in range(5): rustle(63.2 + q * 0.32, 0.28, 0.17)
chime(64.75, [77, 81, 84, 89], 0.07, 0.08)
rustle(71.15, 0.5, 0.2)
for q in range(3): popd(71.45 + q * 0.13, 700 + q * 120, 0.15)
chime(71.9, [77, 81, 84, 89], 0.07, 0.08)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
