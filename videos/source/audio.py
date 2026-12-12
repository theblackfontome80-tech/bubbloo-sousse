import numpy as np, wave, sys
SR = 44100
rs = np.random.RandomState(1)

def env(n, a=.002, d=.2):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    na = int(a * SR)
    if na: e[:na] *= np.linspace(0, 1, na)
    return e

def lp(x, k=.1):  # one-pole lowpass
    y = np.zeros_like(x); s = 0.
    for i in range(len(x)):
        s += k * (x[i] - s); y[i] = s
    return y

def lpf(x, cutoff):
    # fast FFT brickwall-ish lowpass
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))

def hpf(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))

def kick(l=.45, f0=160, f1=42):
    n = int(l * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, .001, .16) * 1.0

def snare(l=.25):
    n = int(l * SR); t = np.arange(n) / SR
    return (hpf(rs.randn(n), 1500) * .5 * env(n, .001, .06) + np.sin(2 * np.pi * 190 * t) * env(n, .001, .04) * .5)

def clap(l=.3):
    n = int(l * SR); x = hpf(rs.randn(n), 1000)
    e = env(n, .001, .08); for_ = [0, .012, .024]
    out = np.zeros(n)
    for o in for_:
        k = int(o * SR); out[k:] += x[:n - k] * env(n - k, .0005, .012 if o < .02 else .09)
    return out * .55

def hat(l=.06, d=.02):
    n = int(l * SR); return hpf(rs.randn(n), 7000) * env(n, .0005, d) * .35

def bass808(f, l=.5):
    n = int(l * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t + .8 * np.sin(2 * np.pi * f * t)) * env(n, .003, l * .6)
    return np.tanh(x * 2.2) * .55

def cowbell(f=1.0, l=.25):
    n = int(l * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 587 * f * t)) + np.sign(np.sin(2 * np.pi * 845 * f * t))
    x = hpf(lpf(x, 3500), 400)
    return x * env(n, .001, .07) * .18

def keys(freqs, l=1.0, bright=1800):
    n = int(l * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        for d in (1, 1.004):
            x += (2 * ((f * d * t) % 1) - 1) * .5 + np.sin(2 * np.pi * f * d * t)
    x = lpf(x, bright) * env(n, .03, l * .7) / len(freqs)
    return x * .22

def bell(f, l=.6):
    n = int(l * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 8)) * env(n, .001, .25) * .35

def pop(f0=400, f1=1400, l=.12):
    n = int(l * SR); t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / l); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .04) * .6

def whoosh(l=.5, up=True):
    n = int(l * SR); x = rs.randn(n); t = np.linspace(0, 1, n)
    e = np.sin(np.pi * t) ** 2
    lo = lpf(x, 900) ; hi = lpf(x, 3500)
    mix = (lo * (1 - t) + hi * t) if up else (hi * (1 - t) + lo * t)
    return mix * e * .55

def boom(l=1.6):
    n = int(l * SR); t = np.arange(n) / SR
    f = 30 + 90 * np.exp(-t * 9); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .55)
    hit = lpf(rs.randn(n), 2500) * env(n, .001, .09)
    return np.tanh((sub * 1.2 + hit * .7) * 1.6) * .9

def slurp(l=.7):
    n = int(l * SR); t = np.arange(n) / SR
    x = lpf(rs.randn(n), 1800) * (0.5 + .5 * np.sin(2 * np.pi * 22 * t)) ** 2
    bub = np.sin(2 * np.pi * (300 + 200 * np.sin(2 * np.pi * 9 * t)) * t) * .2
    e = np.minimum(1, t * 10) * np.minimum(1, (l - t) * 8)
    return (x * .8 + bub) * e * .7

def beep(f=2000, l=.12):
    n = int(l * SR); t = np.arange(n) / SR
    return np.sign(np.sin(2 * np.pi * f * t)) * .12 * np.minimum(1, (l - t) * 60)

def scratch(l=.5):
    n = int(l * SR); t = np.arange(n) / SR
    f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3 * t)); x = lpf(rs.randn(n), 3000) * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return x * env(n, .005, .25) * .6

def note(m): return 440 * 2 ** ((m - 69) / 12)

class Mix:
    def __init__(self, dur): self.n = int(dur * SR); self.music = np.zeros(self.n); self.fx = np.zeros(self.n)
    def add(self, x, t, g=1., bus='music'):
        b = self.music if bus == 'music' else self.fx
        i = int(t * SR)
        if i >= self.n or i + len(x) < 0: return
        x = x[max(0, -i):]; i = max(0, i); m = min(len(x), self.n - i); b[i:i + m] += x[:m] * g

CH_LOFI = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]  # Am7 Fmaj7 G7 Em7
BASS_LOFI = [45, 41, 43, 40]
PHONK = [0, 0, 3, 0, 5, 3, 0, -2, 0, 0, 3, 5, 7, 5, 3, 0]

def lofi(m, t0, t1, bpm=88, g=1., chords=True, drums=True):
    b = 60 / bpm; bar = 4 * b; t = t0; k = 0
    while t < t1:
        ci = k % 4
        if chords: m.add(keys([note(x) for x in CH_LOFI[ci]], min(bar, t1 - t) + .3), t, .9 * g)
        m.add(bass808(note(BASS_LOFI[ci] - 12), b * 1.8), t, .55 * g)
        m.add(bass808(note(BASS_LOFI[ci] - 12), b * 1.2), t + 2.5 * b, .45 * g)
        if drums:
            for i in range(4):
                tt = t + i * b
                if tt >= t1: break
                if i in (0,): m.add(kick(), tt, .8 * g)
                if i == 2: m.add(kick(), tt + b * .5, .6 * g)
                if i in (1, 3): m.add(snare(), tt, .45 * g)
                for h in range(2): m.add(hat(), tt + h * b / 2 + (.02 if h else 0), .5 * g)
        t += bar; k += 1

def phonk(m, t0, t1, bpm=130, g=1., root=49):
    b = 60 / bpm; s = b / 4; i = 0; t = t0
    while t < t1:
        step = i % 16
        if step in (0, 6, 10): m.add(kick(.5, 180, 38), t, 1.0 * g)
        if step in (4, 12): m.add(clap(), t, .8 * g)
        if step % 2 == 0: m.add(hat(.05, .015), t, .6 * g)
        if i % 2 == 0: m.add(cowbell(2 ** (PHONK[(i // 2) % 16] / 12)), t, 1.0 * g)
        if step == 0: m.add(bass808(note(root - 12), b * 3), t, .9 * g)
        if step == 10: m.add(bass808(note(root - 12 + 3), b * 1.5), t, .8 * g)
        t += s; i += 1

def club(m, t0, t1, bpm=124, g=1.):
    b = 60 / bpm; t = t0; i = 0
    while t < t1:
        m.add(kick(.3, 140, 50), t, .9 * g)
        m.add(hat(.08, .03), t + b / 2, .7 * g)
        if i % 2 == 1: m.add(clap(), t, .5 * g)
        m.add(bass808(note([33, 33, 36, 31][(i // 4) % 4]), b * .45), t + b / 2, .6 * g)
        t += b; i += 1

def jingle(m, t0, g=1.):
    for i, n_ in enumerate([72, 76, 79, 84]): m.add(bell(note(n_)), t0 + .3 + i * .09, .7 * g, 'fx')
    m.add(keys([note(x) for x in [60, 64, 67, 72]], 2.2, 2500), t0 + .3, .8 * g)

def write(m, path, dur_fade=.4):
    # sidechain-ish ducking not needed; master
    x = m.music * .8 + m.fx
    fo = int(dur_fade * SR); x[-fo:] *= np.linspace(1, 0, fo)
    x = np.tanh(x * 1.1) * .9
    pk = np.max(np.abs(x)); x = x / pk * .92
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())

def v1(path):
    D = 15.2; m = Mix(D)
    lofi(m, 0, 11.3, g=.9); phonk(m, 11.35, 12.8, g=1.0); jingle(m, 12.7)
    for t in (3.2, 6.2, 8.6, 10.4): m.add(whoosh(.45), t - .3, .7, 'fx')
    m.add(pop(), 9.7, 1, 'fx'); m.add(slurp(), 10.75, 1, 'fx'); m.add(boom(), 11.35, 1.1, 'fx'); m.add(scratch(.35), 11.0, .5, 'fx')
    write(m, path)

def v2(path):
    D = 15.3; m = Mix(D)
    c = Mix(4.3); club(c, 0, 4.3, g=1.); m.music[:c.n] += lpf(c.music, 700) * 1.3
    m.add(whoosh(.5), 3.95, 1, 'fx'); m.add(boom(1.0), 4.2, .7, 'fx')
    lofi(m, 4.25, 10.0, g=.9)
    for t in (7.3, 7.85, 8.4): m.add(pop(500, 1600), t, 1, 'fx')
    m.add(slurp(.5), 5.25, .8, 'fx')
    m.add(scratch(), 9.95, 1, 'fx')
    m.add(bell(note(88), .3), 10.25, .5, 'fx'); m.add(bell(note(91), .3), 10.4, .5, 'fx')
    phonk(m, 11.2, 12.9, g=1.); m.add(boom(), 11.2, 1.1, 'fx'); jingle(m, 12.8)
    write(m, path)

def v3(path):
    land = 2.9 + 9 * .56; wr = land + .15; pop_ = land + 1.3; sip = land + 1.8; aura = land + 2.2; end = land + 3.6; D = end + 2.4
    m = Mix(D)
    for i in range(4): m.add(beep(), .1 + i * .25, 1, 'fx')
    m.add(bell(note(84), .4), 1.0, .6, 'fx'); m.add(whoosh(.5), 1.7, .9, 'fx'); m.add(whoosh(.4), 2.3, .9, 'fx')
    phonk(m, 2.5, land, bpm=150, g=.95, root=50)
    for k in range(10): m.add(pop(300, 900, .09), 2.9 + k * .56, .7, 'fx')
    m.add(bell(note(79)), 5.4, .6, 'fx'); m.add(bell(note(84)), 5.5, .6, 'fx')
    m.add(boom(), land, 1, 'fx')
    for i, n_ in enumerate([67, 72, 76, 79, 84]): m.add(bell(note(n_), .5), wr + i * .08, .7, 'fx')
    lofi(m, wr + .3, aura, g=.7, drums=False)
    m.add(pop(), pop_, 1, 'fx'); m.add(slurp(.45), sip, .9, 'fx'); m.add(boom(), aura, 1, 'fx')
    phonk(m, aura, end + .1, bpm=150, root=50); jingle(m, end)
    write(m, path)

def v4(path):
    D = 15.3; m = Mix(D)
    lofi(m, 0, 10.3, bpm=82, g=.9)
    m.add(whoosh(.45), 3.4, .7, 'fx'); m.add(slurp(.6), 4.6, .8, 'fx'); m.add(whoosh(.5, False), 6.25, .8, 'fx')
    for i in range(6): m.add(pop(600 + i * 80, 1500 + i * 120, .1), 6.9 + i * .5, .8, 'fx'); m.add(bell(note(76 + i * 2), .3), 6.95 + i * .5, .35, 'fx')
    m.add(boom(), 10.3, 1.1, 'fx')
    phonk(m, 10.3, 13.0, g=1., root=48); jingle(m, 12.9)
    write(m, path)

def v5(path):
    D = 16; m = Mix(D)
    lofi(m, 0, 11.6, bpm=80, g=.85)
    m.add(whoosh(.6), 3.5, .7, 'fx'); m.add(whoosh(.5), 6.1, .6, 'fx'); m.add(whoosh(.6), 8.2, .6, 'fx')
    for i in range(5): m.add(beep(120, .05) * 2, 6.4 + i * .12, .6, 'fx')
    m.add(bell(note(84)), 7.0, .7, 'fx')
    for i in range(8): m.add(pop(500, 900, .06), 8.5 + i * .17, .35, 'fx')
    m.add(bell(note(96), .4), 11.6, .8, 'fx'); m.add(bell(note(91), .4), 11.62, .6, 'fx'); m.add(boom(), 11.6, 1, 'fx')
    phonk(m, 11.6, 13.7, g=1., root=46); jingle(m, 13.6)
    write(m, path)

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    globals()[name](out)
