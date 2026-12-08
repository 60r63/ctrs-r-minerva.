"""Synthesize a soft music bed and sound effects for the 'Tres hermanos' video (28 s, 48 kHz)."""
import numpy as np, wave, sys
SR = 48000; DUR = 26.0; N = int(SR * DUR)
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


# ---------------- music: playful major -> thin minor (lost) -> calm -> warm ----------------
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
# section 1: music-box / pizzicato in C major, 112 bpm eighths
beat = 60 / 112 / 2
prog = [(0.0, [60, 64, 67, 72]), (2.14, [57, 60, 64, 69]), (4.28, [53, 57, 60, 65]), (6.43, [55, 59, 62, 67])]
mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 79, 76, 74, 71]
t0, i = 0.05, 0
while t0 < 9.5:
    ch = [c for a, c in prog if a <= (t0 % 8.57)][-1]
    place(mus, pluck(note(ch[i % 4] - 12), 0.7), t0, 0.10, pan=-0.25)
    if i % 2 == 0: place(mus, pluck(note(mel[(i // 2) % len(mel)]), 1.1, 0.6), t0, 0.075 if t0 < 7.3 else 0.05, pan=0.3)
    if i % 4 == 0: place(mus, pluck(note(ch[0] - 24), 1.0, 0.3), t0, 0.16)
    t0 += beat; i += 1
for a, c in prog: pad(a, a + 2.14, c, 0.05); (pad(a + 8.57, min(a + 10.7, 9.6), c, 0.04) if a + 8.57 < 8.6 else None)
# section 2: lost (9.55-12.55): A minor, sparse, detuned
pad(9.5, 12.6, [45, 57, 60, 64], 0.11, 1200)
for k, m in enumerate([76, 72, 71, 69, 64]): place(mus, pluck(note(m) * (1 + 0.004 * (k % 2)), 1.6, 0.4), 9.62 + k * 0.6, 0.06, pan=(-0.3 if k % 2 else 0.3))
# section 3: notebook calm (12.55-17.25): F major -> C
pad(12.5, 14.9, [41, 53, 57, 60, 65], 0.10, 2000); pad(14.8, 17.3, [48, 55, 60, 64], 0.10, 2000)
t0, i = 12.7, 0
while t0 < 17.2:
    arp = [65, 69, 72, 77] if t0 < 14.8 else [64, 67, 72, 76]
    place(mus, pluck(note(arp[i % 4]), 1.6, 0.5), t0, 0.06, pan=(-0.3 if i % 2 else 0.3)); t0 += 0.48; i += 1
# section 4: warm (17.25-26): F -> G -> C, fuller
for a, b, c in [(17.2, 19.4, [41, 53, 57, 60, 65]), (19.4, 21.0, [43, 55, 59, 62, 67]), (21.0, 26.0, [48, 55, 60, 64, 67, 72])]:
    pad(a, b, c, 0.14, 2600)
    t0, i = a + 0.2, 0
    while t0 < min(b, 25.2):
        tones = [m for m in c if m >= 55] + [c[-1] + 12]
        place(mus, pluck(note(tones[i % len(tones)]), 1.8, 0.7), t0, 0.075, pan=(-0.35 if i % 2 else 0.35)); t0 += 0.3 if a >= 19.4 else 0.4; i += 1
mus = reverb(mus, 2.4, 0.33)
mus *= np.clip(np.minimum(tt(N) / 0.3, (DUR - tt(N)) / 1.4), 0, 1)

# ---------------- effects ----------------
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

crayon(0.4, 0.5, pan=0.2); crayon(0.95, 0.45, pan=0.25); crayon(1.45, 0.55, pan=0.15); crayon(2.05, 0.5)
for k in range(16): popd(2.0 + k * 0.0625, 1400 + k * 30, 0.05, pan=-0.2 + k * 0.03)
whoosh(3.15, 0.5, 0.2, 500, 4000); chime(3.72, [84, 88, 91], 0.09, 0.07)
whoosh(4.3, 0.4, 0.22); chime(4.7, [79, 84, 88, 91, 96], 0.05, 0.08)                    # grows up
t0 = 4.6
while t0 < 7.35: step(t0, 0.32); t0 += 0.294
whoosh(5.55, 1.1, 0.18, 200, 2000)                                                       # houses -> city
rustle(7.4, 0.4, 0.35); whoosh(7.85, 0.35, 0.22)
thump(8.7, 90, 0.45); popd(8.85, 300, 0.25)                                              # doesn't match
whoosh(9.4, 0.3, 0.2)
for a in (9.68, 9.95, 10.25): popd(a, 700, 0.22, pan=(a - 10) * 1.5)
thump(11.3, 52, 0.55); thump(11.55, 48, 0.4)
whoosh(12.35, 0.45, 0.25, 600, 6000); rustle(12.5, 0.3, 0.3)                              # page turn
for i in range(7): popd(12.95 + i * 0.07, 600 + i * 60, 0.12)
crayon(13.4, 0.5, 0.25); popd(14.5, 800, 0.2); popd(15.3, 650, 0.22); crayon(16.15, 0.8, 0.18); chime(16.3, [76, 79, 84], 0.05, 0.15)
whoosh(17.05, 0.4, 0.22)
rustle(18.0, 0.3, 0.35); rustle(18.35, 0.3, 0.35); rustle(18.8, 0.25, 0.25)              # folds the map
for i in range(10): popd(19.6 + i * 0.14, 1800 + (i % 3) * 300, 0.04, pan=-0.5 + i * 0.1)  # windows light up
chime(20.2, [72, 76, 79, 84, 88], 0.06, 0.18)                                           # light path
for a in (20.95, 21.4): step(a, 0.25)
whoosh(21.7, 0.6, 0.2)
fx = reverb(fx, 1.4, 0.2)

def write(path, st, peak):
    st = st / np.max(np.abs(st)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st.T, -1, 1) * 32767).astype('<i2').tobytes())
out = sys.argv[1]
write(f'{out}/musica.wav', mus, 0.8); write(f'{out}/efectos.wav', fx, 0.8)
print('ok')
