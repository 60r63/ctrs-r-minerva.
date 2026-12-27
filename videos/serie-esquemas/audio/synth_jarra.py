"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 81.5; SH = 0.0; N = int(SR * DUR)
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
import json
MP = json.load(open('../remotion-prueba/src/serie/ep08_map.json')) if __import__('os').path.exists('../remotion-prueba/src/serie/ep08_map.json') else json.load(open('../remotion/src/serie/ep08_map.json'))
def W(x): return float(np.interp(x, [m[0] for m in MP], [m[1] for m in MP]))   # scene clock -> current take
def m_waltz(a_, b_, *r, **k_): waltz(W(a_), W(b_), *r, **k_)
def m_pad(a_, b_, *r, **k_): pad(W(a_), W(b_), *r, **k_)
def m_glass(ts, *r, **k_): glass([W(x) for x in ts], *r, **k_)
P = [[43, 59, 62, 67], [48, 60, 64, 67], [52, 59, 64, 67], [50, 57, 62, 66]]          # G major: the patio
M5 = [74, 0, 79, 83, 0, 79, 76, 0, 79, 84, 0, 0, 83, 0, 79, 76, 0, 74, 78, 0, 74, 81, 0, 0]
Q = [[52, 59, 64, 67], [48, 55, 60, 64], [45, 57, 60, 64], [47, 57, 63, 66]]          # E minor: giving too much
M6 = [79, 0, 0, 76, 0, 0, 76, 0, 0, 72, 0, 0, 76, 0, 0, 72, 0, 0, 75, 0, 0, 71, 0, 0]
m_waltz(0.05, 3.7, Q, M6, 0.8, 0.38); m_pad(0, 3.8, [52, 59, 64, 67], 0.07, 1500)
m_waltz(3.7, 10.5, Q, M6, 0.75, 0.36); m_pad(3.6, 10.6, [48, 55, 60, 64], 0.08, 1300); m_glass([8.0, 8.5, 9.0], [79, 76, 71], 0.05)
m_waltz(10.55, 15.8, P, M5, 0.95, 0.30); m_pad(10.5, 15.8, [43, 55, 59, 62, 67], 0.09, 2200)
m_pad(15.7, 18.4, [45, 52, 57, 60, 64], 0.13, 1100); m_glass([16.0, 16.6, 17.5], [76, 72, 71], 0.055)
m_waltz(18.3, 24.9, P, M5, 0.85, 0.34); m_pad(18.2, 25.0, [43, 55, 59, 62], 0.08, 1700)
m_waltz(24.95, 30.2, Q, M6, 0.9, 0.34); m_pad(24.9, 30.3, [45, 57, 60, 64], 0.08, 1500)
m_pad(30.2, 31.8, [43, 55, 59, 62, 67], 0.11, 2000); m_pad(31.6, 34.2, [45, 51, 57, 60, 63], 0.13, 1000); m_glass([30.6, 31.1, 32.6, 33.4], [79, 83, 75, 72], 0.05)
m_waltz(34.15, 38.6, Q, M6, 0.75, 0.36); m_pad(34.1, 38.7, [48, 55, 60, 64], 0.08, 1400)
m_pad(38.6, 42.0, [45, 52, 57, 60, 64], 0.13, 1100); m_glass([39.0, 39.8, 40.6, 41.3], [76, 72, 71, 69], 0.05); m_pad(41.9, 43.3, [40, 47, 52, 55, 58], 0.17, 1500)
m_pad(43.1, 46.4, [40, 47, 52, 59, 64], 0.12, 900); m_glass([43.6, 44.4, 45.9], [76, 71, 67], 0.05)
m_pad(46.3, 51.2, [48, 55, 60, 64, 67], 0.11, 1800); m_glass([46.6, 48.0, 48.14, 48.28, 49.95, 50.3], [79, 79, 83, 86, 83, 86])
m_waltz(51.2, 59.9, Q, M6, 0.85, 0.35); m_pad(51.1, 60.0, [48, 55, 60, 64], 0.08, 1500)
m_pad(59.9, 64.3, [43, 55, 59, 62, 66], 0.13, 2200); m_glass([60.2, 61.0, 62.0, 62.8, 63.2, 63.6], [74, 78, 79, 83, 86, 91])
m_waltz(64.2, 72.4, P, M5, 1.0, 0.34); m_pad(64.1, 69.1, [43, 55, 59, 62, 67], 0.09, 2300); m_pad(69.0, 73.0, [43, 55, 59, 62, 67, 74], 0.14, 2800); m_pad(72.6, 76.6, [43, 55, 62, 67, 71], 0.09, 2400)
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
def m_whoosh(a_, *r, **k_): whoosh(W(a_), *r, **k_)
def m_popd(a_, *r, **k_): popd(W(a_), *r, **k_)
def m_chime(a_, *r, **k_): chime(W(a_), *r, **k_)
def m_thump(a_, *r, **k_): thump(W(a_), *r, **k_)
def m_step(a_, *r, **k_): step(W(a_), *r, **k_)
def m_pour(a_, *r, **k_): pour(W(a_), *r, **k_)
def m_rustle(a_, *r, **k_): rustle(W(a_), *r, **k_)
m_whoosh(0.9, 1.2, 0.12, 300, 1600); m_whoosh(2.3, 0.8, 0.15, 120, 900); m_thump(2.6, 48, 0.5, 0.5)
m_popd(5.05, 340, 0.15); m_whoosh(7.9, 1.1, 0.14, 200, 1200); m_thump(9.0, 58, 0.35, 0.3)
for k in range(5): m_step(11.45 + k * 0.3)
m_pour(13.65, 0.8); m_chime(14.45, [79, 83], 0.05, 0.08)
m_popd(14.65, 620, 0.17); m_popd(14.87, 760, 0.17); m_popd(15.1, 880, 0.17)
m_popd(15.95, 560, 0.18); m_popd(16.35, 620, 0.18); m_whoosh(17.05, 0.7, 0.16, 200, 1500); m_thump(17.7, 60, 0.45, 0.3)
for a_ in (19.2, 19.75, 20.3): m_pour(a_, 0.4)
m_popd(21.4, 320, 0.2); m_thump(21.45, 62, 0.35, 0.3); m_whoosh(22.65, 0.8, 0.14, 300, 2600)
for a_ in (25.0, 25.35, 25.7): m_popd(a_, 1150, 0.14); m_popd(a_ + 0.09, 1400, 0.14)
m_whoosh(26.9, 0.6, 0.12, 200, 1300)
for a_ in (27.5, 28.3, 29.4): m_whoosh(a_, 0.3, 0.15, 500, 3500); m_popd(a_ + 0.2, 300, 0.16)
m_whoosh(31.6, 0.8, 0.17, 100, 800); m_thump(32.3, 46, 0.75, 0.6); m_popd(32.75, 420, 0.15)
m_popd(34.75, 640, 0.18); m_whoosh(36.3, 0.5, 0.15, 300, 2000); m_popd(36.85, 760, 0.2)
m_popd(40.15, 440, 0.18); m_thump(42.0, 42, 0.95, 0.8); m_whoosh(41.95, 0.7, 0.2, 100, 1400); m_thump(42.45, 45, 0.6, 0.5)
m_popd(45.15, 1250, 0.32); m_popd(45.21, 900, 0.18)
for i_, a_ in enumerate((48.0, 48.14, 48.28, 48.42)): m_popd(a_, 620 + i_ * 90, 0.13)
m_thump(49.95, 60, 0.4, 0.3)
for a_ in (51.9, 52.4, 52.9): m_popd(a_, 760, 0.17)
m_popd(53.3, 520, 0.15); m_whoosh(53.7, 1.2, 0.15, 200, 1500)
m_whoosh(56.0, 0.9, 0.14, 200, 1200); m_thump(56.9, 58, 0.35, 0.3)
m_whoosh(58.5, 0.4, 0.13, 300, 1800); m_popd(58.7, 420, 0.17)
m_popd(60.3, 760, 0.17); m_whoosh(62.55, 0.9, 0.16, 300, 2600); m_chime(63.1, [79, 83, 86, 91], 0.07, 0.08)
m_pour(64.75, 0.6); m_pour(66.05, 0.7); m_chime(66.75, [79, 83, 86], 0.06, 0.08)
m_popd(67.4, 700, 0.17); m_popd(68.2, 1300, 0.12); m_chime(68.4, [79, 83], 0.05, 0.08)
m_pour(69.3, 0.7, 0.2); m_chime(70.1, [79, 83, 86, 91, 95], 0.08, 0.09)
m_whoosh(72.6, 0.5, 0.16)
popd(30.5, 520, 0.15); popd(31.1, 900, 0.18); popd(31.2, 1200, 0.16); popd(33.75, 640, 0.18)      # her brother's message and her answer
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
