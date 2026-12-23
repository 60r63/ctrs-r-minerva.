"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 64.8; SH = 0.0; N = int(SR * DUR)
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
wind(0, 21.2, 0.10)
waltz(0.05, 6.6, C, M4, 0.75, 0.36); pad(0, 6.6, [48, 60, 64, 67], 0.06, 1500)
waltz(6.6, 13.1, A, M3, 0.75, 0.36); pad(6.6, 13.1, [45, 57, 60, 64], 0.08, 1300)
pad(13.1, 16.0, [40, 47, 52, 55, 59], 0.13, 900); glass([13.5, 14.5, 15.3], [83, 79, 76])
pad(15.9, 21.1, [41, 53, 57, 60, 64], 0.12, 1600); glass([16.2, 16.9, 17.6, 18.3, 19.1, 20.0], [88, 84, 81, 84, 81, 76])
waltz(21.2, 31.4, A, M3, 0.9, 0.36); pad(21.1, 31.5, [45, 57, 60, 64], 0.07, 1500); wind(24.5, 40.0, 0.06)
pad(31.5, 38.5, [41, 53, 57, 60, 64], 0.13, 1200); glass([32.0, 32.9, 33.8, 34.9], [81, 77, 76, 72])
for k in range(9): thump(35.2 + k * 0.23, 58, 0.22 * (1 - k / 14))
mus += fx; fx[:] = 0
glass([36.9, 37.5, 38.1], [76, 72, 69])
pad(38.5, 43.7, [48, 55, 60, 64, 67], 0.10, 1800); glass([40.2, 41.4, 42.1, 42.7], [79, 76, 84, 88])
waltz(43.7, 49.1, A, M3, 0.75, 0.36); pad(43.6, 49.1, [45, 57, 60, 64], 0.07, 1400)
waltz(49.2, 55.5, C, M4, 0.9, 0.34); pad(49.1, 55.5, [41, 53, 60, 64, 67], 0.08, 2200)
waltz(55.5, 60.3, C, M4, 1.05, 0.34); pad(55.5, 61.0, [48, 55, 60, 64, 67, 72], 0.15, 2800); pad(60.6, 64.4, [48, 60, 64, 67, 76], 0.09, 2400)
mus = reverb(mus, 2.4, 0.33)
mus *= np.clip(np.minimum(tt(N) / 0.3, (DUR - tt(N)) / 1.6), 0, 1)
fx = np.zeros((2, N))

SH = 0.0
def ice(t0, g=0.05): chime(t0, [96, 100, 103, 108], g, 0.05); whoosh(t0, 0.35, 0.06, 4000, 9000)
whoosh(3.5, 0.5, 0.16)
for a_ in (4.2, 5.12, 5.8): popd(a_, 700, 0.18); chime(a_, [84], 0.04)
popd(8.7, 340, 0.2); popd(10.4, 800, 0.2)
ice(11.55, 0.045); whoosh(12.2, 0.5, 0.1, 300, 2000); thump(12.75, 90, 0.35, 0.18); chime(12.77, [101, 97, 93], 0.045, 0.04)
thump(13.6, 42, 0.8, 0.9); whoosh(13.6, 1.5, 0.22, 60, 300)
whoosh(16.4, 1.4, 0.18, 500, 5000); ice(16.8); ice(17.6, 0.04)
rustle(19.3, 0.4, 0.2)
for k in range(9): step(21.3 + k * 0.385, 0.16)
for k in range(12): popd(24.8 + k * 0.078, 1500 + 120 * (k % 3), 0.05)
for k in range(12): popd(26.12 + k * 0.07, 1000, 0.045)
popd(28.6, 620, 0.18); popd(30.6, 320, 0.2)
popd(32.75, 480, 0.18); popd(33.65, 400, 0.12); whoosh(36.8, 0.8, 0.16, 300, 3000)
popd(40.15, 450, 0.15); chime(42.1, [84, 88], 0.05, 0.08); popd(42.65, 500, 0.15)
for a_ in (45.35, 46.2, 47.35): ice(a_, 0.045); popd(a_, 600, 0.12)
popd(51.0, 600, 0.18); chime(51.1, [72, 76, 79], 0.06, 0.1)
popd(52.75, 760, 0.22)
for a_ in (54.0, 54.3, 54.58): step(a_, 0.2)
popd(54.6, 600, 0.16); chime(54.75, [76, 79, 84], 0.06, 0.08)
rustle(56.05, 0.5, 0.25); whoosh(56.7, 1.4, 0.24, 200, 2500); chime(57.4, [72, 76, 79, 84, 88], 0.08, 0.09)
for a_ in np.sort(rng.uniform(56.9, 60.4, 42)): popd(a_, rng.uniform(1200, 2600), rng.uniform(0.02, 0.06), pan=0.4)
whoosh(60.5, 0.5, 0.16)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
