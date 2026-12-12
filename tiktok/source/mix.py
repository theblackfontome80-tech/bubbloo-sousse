import json, sys, wave
import numpy as np
from audio import *

def load_wav(p):
    with wave.open(p) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: x = x[::2]
    n = int(len(x) * SR / sr); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)

def reverb(x, l=.35, mix=.12):
    n = int(l * SR); ir = rs.randn(n) * np.exp(-np.arange(n) / SR / (l / 5)); ir = lpf(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
    y = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[:len(x)]
    return x + y * mix

def pad(freqs, l, cutoff=900):
    n = int(l * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        for d in (1, 1.006, .994): x += 2 * ((f * d * t) % 1) - 1
    x = lpf(x, cutoff) / len(freqs) / 3
    a = int(min(1.5, l / 3) * SR); e = np.ones(n); e[:a] = np.linspace(0, 1, a); e[-a:] = np.linspace(1, 0, a)
    return x * e * .5

DARK_CH = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 55]]  # Am, F, Gm-ish, Em
DAWN_CH = [[48, 55, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 60, 64]]

def amb(m, t0, t1):
    t = t0; k = 0; bar = 4.0
    while t < t1:
        l = min(bar + 1.5, t1 - t + 1.5)
        m.add(pad([note(x) for x in DARK_CH[k % 4]], l, 700), t, .9)
        m.add(bass808(note(DARK_CH[k % 4][0] - 12), 3.5) * .5, t, .7)
        for i, nn in enumerate([69, 72, 76, 74]):
            if (k + i) % 3 == 0 and t + i < t1: m.add(bell(note(nn + 12), 1.2), t + i * 1.0 + .5, .18)
        t += bar; k += 1

def darkbeat(m, t0, t1, bpm=84):
    amb(m, t0, t1); b = 60 / bpm; t = t0; i = 0
    while t < t1:
        st = i % 8
        if st in (0, 5): m.add(kick(.4, 130, 40), t, .7)
        if st in (2, 6): m.add(snare(), t, .35)
        m.add(hat(.04, .012), t + b / 2, .35)
        t += b; i += 1

def dawn(m, t0, t1):
    t = t0; k = 0
    while t < t1:
        m.add(pad([note(x) for x in DAWN_CH[k % 4]], min(5.5, t1 - t + 1.5), 1600), t, 1.0)
        for i, nn in enumerate([72, 76, 79, 84]): m.add(bell(note(nn), .9), t + i * .5 + .2, .2)
        t += 4; k += 1

SFX = {
    'pop': lambda: pop(), 'whoosh': lambda: whoosh(.5), 'boom': lambda: boom(), 'ding': lambda: bell(note(88), .8) + bell(note(95), .8) * .6,
    'click': lambda: lpf(rs.randn(int(.03 * SR)), 3000) * env(int(.03 * SR), .0005, .006) * .9,
    'blip': lambda: bell(note(84), .3), 'sparkle': lambda: sum(np.pad(bell(note(n), .5), (int(i * .07 * SR), int(.5 * SR)))[:int(.9 * SR)] for i, n in enumerate([84, 88, 91, 96])) * .7,
    'shine': lambda: pad([note(x) for x in [72, 76, 79, 84]], 3, 4000) * 1.6, 'jump': lambda: pop(250, 700, .1),
    'scratch': lambda: scratch(.6), 'sting': lambda: boom(.8) * .6 + np.pad(bell(note(77), .6), (0, int(.2 * SR))),
    'drone': lambda: pad([note(33), note(40)], 3, 300) * 2,
}
def snore():
    n = int(1.3 * SR); t = np.arange(n) / SR; x = lpf(rs.randn(n), 500) * (np.sin(2 * np.pi * 38 * t) * .5 + .5) * np.sin(np.pi * t / 1.3) ** 2
    return x * 1.6
def steps(k=6, gap=.32):
    out = np.zeros(int((k * gap + .3) * SR))
    for i in range(k):
        s = lpf(rs.randn(int(.12 * SR)), 900) * env(int(.12 * SR), .001, .025); j = int(i * gap * SR); out[j:j + len(s)] += s * 1.4
    return out
def oof():
    n = int(.5 * SR); t = np.arange(n) / SR; f = 420 * np.exp(-t * 3); return np.tanh(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5) * env(n, .005, .2) * .5
def yawn():
    n = int(1.4 * SR); t = np.arange(n) / SR; f = 260 - 120 * t / 1.4; x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return lpf(x, 1200) * np.sin(np.pi * t / 1.4) * .25
SFX.update({'snore': snore, 'steps': steps, 'oof': oof, 'yawn': yawn})

def run(name, novoice=False):
    tl = json.load(open(f'out/{name}_tl.json')); D = tl['dur']; m = Mix(D); voice = np.zeros(m.n)
    for t, f in tl['voice']:
        v = load_wav(f); i = int(t * SR); k = min(len(v), m.n - i); voice[i:i + k] += v[:k]
    voice = reverb(voice) * (0 if novoice else 1.0)
    segs = tl['music'] + [[D, 'end']]
    for (t0, st), (t1, _) in zip(segs, segs[1:]):
        if st == 'amb': amb(m, t0, t1)
        elif st == 'beat': darkbeat(m, t0, t1)
        elif st in ('phonk', 'hero'): amb(m, t0, t1); phonk(m, t0, t1, bpm=128 if st == 'phonk' else 110, g=.85, root=45)
        elif st == 'party':
            c = Mix(t1 - t0 + .1); club(c, 0, t1 - t0); seg_ = lpf(c.music, 600) * 1.5; i = int(t0 * SR); k = min(len(seg_), m.n - i); m.music[i:i + k] += seg_[:k]
        elif st == 'dawn': dawn(m, t0, t1)
    for t, nm, g in tl['sfx']: m.add(SFX[nm](), t, g * .9, 'fx')
    # duck music under voice
    envv = np.convolve(np.abs(voice), np.ones(2205) / 2205, 'same'); duck = 1 - .55 * np.clip(envv * 12, 0, 1)
    duck = np.convolve(duck, np.ones(4410) / 4410, 'same')
    mus = m.music * duck * .55
    x = mus + m.fx * .8 + voice * 1.35
    fo = int(.6 * SR); x[-fo:] *= np.linspace(1, 0, fo)
    x = np.tanh(x * 1.05); x = x / np.max(np.abs(x)) * .95
    st = np.stack([x, x], 1)
    with wave.open(f'out/{name}{"_nv" if novoice else ""}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(name, 'ok', round(D, 1))

if __name__ == '__main__':
    nv = '--nv' in sys.argv
    for n in [a for a in sys.argv[1:] if not a.startswith('--')]: run(n, nv)
