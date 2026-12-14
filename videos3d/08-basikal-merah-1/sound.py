"""Synthesised SFX + ambience + horror-mystery score for 08-basikal-merah-1. Writes sfx.wav and music.wav (48 kHz stereo)."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 100.5
N = int(SR * DUR)
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(13)

def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def noise(d): return rng.standard_normal(int(d * SR))

L = np.zeros(N); R = np.zeros(N)
def put(x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g
    L[i:i + len(x)] += x * np.sqrt((1 - pan) / 2); R[i:i + len(x)] += x * np.sqrt((1 + pan) / 2)

# ---------- effects ----------
def clink(f=2600):
    tt = t_(.4); return sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (12 + 6 * k)) / k for k in (1, 2.76, 5.4)) * .4
def coin(): tt = t_(.5); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) for f in (3150, 4700, 6200)) * .25 + hp(noise(.5), 4000) * np.exp(-tt * 60) * .3
def tick(): tt = t_(.03); return hp(noise(.03), 2500) * np.exp(-tt * 300) * .45
def cricket(d=.45): tt = t_(d); return np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 30 * tt) > .2) * env(len(tt), .02, .05) * .1
def chirp(seed):
    r = np.random.default_rng(seed); out = []
    for _ in range(r.integers(2, 5)):
        tt = t_(.06 + r.random() * .05); f = 2800 + r.random() * 1800 + 900 * np.sin(np.pi * tt / tt[-1])
        out += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) * .22, np.zeros(int(.04 * SR))]
    return np.concatenate(out)
def chatter(d):   # crowd of kids: band noise + gliding voiced blips
    x = bp(noise(d), 400, 3000) * .05
    for _ in range(int(d * 6)):
        tt = t_(.12 + rng.random() * .2); f = (350 + rng.random() * 450) * (1 + .3 * np.sin(np.pi * tt / tt[-1]))
        v = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 2500) * np.sin(np.pi * tt / tt[-1]) * .05
        i = int(rng.random() * (d - .4) * SR); x[i:i + len(v)] += v
    return x * env(len(x), .3, .4)
def bell(): tt = t_(1.4); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((880, 2.5), (1760, 4), (2640, 6))) * .3 * (1 + np.sign(np.sin(2 * np.pi * 14 * tt))) / 2
def spray(d): x = bp(noise(d), 1500, 7000) * env(int(d * SR), .1, .3); return x * .12
def bubbles(d):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 9)):
        tt = t_(.05); f = 600 + rng.random() * 900; b = np.sin(2 * np.pi * f * tt * (1 + tt * 12)) * np.exp(-tt * 70) * .2
        i = int(rng.random() * (d - .1) * SR); x[i:i + len(b)] += b
    return x
def typing(d):
    x = np.zeros(int(d * SR)); t = 0
    while t < d - .05:
        k = hp(noise(.02), 1800) * np.exp(-t_(.02) * 250) * (.15 + rng.random() * .1); i = int(t * SR); x[i:i + len(k)] += k; t += .06 + rng.random() * .09
    return x
def ping(): tt = t_(.6); return (np.sin(2 * np.pi * 1318 * tt) * (tt < .12) + np.sin(2 * np.pi * 1760 * tt) * (tt >= .1)) * np.exp(-tt * 6) * .25
def crash():
    out = np.zeros(int(1.6 * SR))
    for i in range(9):
        tt = t_(.25); th = (lp(noise(.25), 500) * 1.5 + bp(noise(.25), 200, 1200)) * np.exp(-tt * 18) * .35
        j = int((.05 + i * .12 + rng.random() * .05) * SR); out[j:j + len(th)] += th
    return out
def boom(): tt = t_(1.6); return np.sin(2 * np.pi * 42 * tt * (1 + .6 * np.exp(-tt * 4))) * np.exp(-tt * 2.2) * .7
def rain(d): x = hp(noise(d), 1200) * .05 + bp(noise(d), 300, 1200) * .03; return x * env(len(x), .4, .4)
def thunder(): x = lp(noise(2.5), 180) * np.exp(-t_(2.5) * 1.3); x[: int(.12 * SR)] *= np.linspace(0, 1, int(.12 * SR)); return x * 1.6
def swell(d, f0=220):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f0 * h * tt + h) / h for h in (1, 1.5, 2, 3)) ; return x * np.sin(np.pi * tt / d) ** 2 * .12
def engine(d):
    tt = t_(d); f = 38 + 10 * np.clip(1 - tt / d, 0, 1)
    x = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300) * .25 + lp(noise(d), 200) * .15; return x * env(len(x), .4, .6)
def door(): tt = t_(.3); return (lp(noise(.3), 300) * 1.2 + np.sin(2 * np.pi * 90 * tt)) * np.exp(-tt * 25) * .6
def jingle():
    x = np.zeros(int(.8 * SR))
    for i in range(6): c = clink(3000 + rng.random() * 2200) * .6; j = int((i * .07 + rng.random() * .04) * SR); x[j:j + len(c)] += c[: len(x) - j]
    return x
def chime():
    out = np.zeros(int(2.5 * SR))
    for i, f in enumerate((1568, 1976, 2349, 3136)):
        tt = t_(2); x = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.5) * .18; j = int(i * .09 * SR); out[j:j + len(x)] += x
    return out
def footsteps(d, rate=.45):
    x = np.zeros(int(d * SR)); t = 0
    while t < d - .2: s = lp(noise(.12), 700) * np.exp(-t_(.12) * 40) * .25; i = int(t * SR); x[i:i + len(s)] += s; t += rate
    return x


def swish(): tt = t_(.45); x = bp(noise(.45), 900, 5000) * np.sin(np.pi * tt / .45) ** 2; return x * .22
def laughs(d, n=3):
    x = np.zeros(int(d * SR))
    for k in range(n):
        f0 = 380 + k * 90; t = rng.random() * .2
        while t < d - .2:
            tt = t_(.11); v = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f0 * (1.2 - tt * 3)) / SR)), 300, 3000) * np.sin(np.pi * tt / .11) * .07
            v += bp(noise(.11), 800, 4000) * np.sin(np.pi * tt / .11) * .04; i = int(t * SR); x[i:i + len(v)] += v; t += .16 + rng.random() * .05
    return x * env(len(x), .05, .4)
def sizzle(d): x = hp(noise(d), 2500) * (.7 + .3 * np.abs(np.sin(2 * np.pi * 7 * t_(d)))) * .07 + bp(noise(d), 200, 700) * .03; return x * env(len(x), .2, .3)
def whoosh(): tt = t_(.7); return bp(noise(.7), 150, 1500) * np.sin(np.pi * tt / .7) ** 2 * .5
def hiss(): tt = t_(1.0); return hp(noise(1.0), 3000) * np.exp(-tt * 3) * .35
def sting(): tt = t_(1.4); return sum(np.sin(2 * np.pi * f * tt) for f in (233, 247, 466)) * np.exp(-tt * 2.5) * .18
def murmur(d): return chatter(d) * .5 + bp(noise(d), 200, 900) * .03 * env(int(d * SR), .5, .5)
def paper(): tt = t_(.35); return bp(noise(.35), 2000, 8000) * (np.abs(np.sin(2 * np.pi * 18 * tt)) ** 3) * .25
def mic(): tt = t_(1.2); return np.sin(2 * np.pi * 1950 * tt) * np.exp(-tt * 4) * .08 + lp(noise(1.2), 300) * np.exp(-tt * 9) * .2
def applause(d):   # ~40 clappers, soft warm claps + crowd wash, no fizzy clicks
    n = int(d * SR); x = np.zeros(n)
    for c in range(40):
        lo, hi = 500 + rng.random() * 500, 2000 + rng.random() * 1500; rate = 3.5 + rng.random() * 2.5; t = rng.random() * .3
        while t < d - .06:
            L_ = int((.03 + rng.random() * .02) * SR); tt = np.arange(L_) / SR
            cl = bp(rng.standard_normal(L_), lo, hi) * (1 - np.exp(-tt * 900)) * np.exp(-tt * 70) * (.03 + rng.random() * .02)
            i = int(t * SR); x[i:i + L_] += cl[: n - i]; t += 1 / rate * (.85 + rng.random() * .3)
    x = lp(x, 5000) + bp(noise(d), 600, 3000) * .01
    return x / np.sqrt((x ** 2).mean()) * .05

# ---------- ambience beds ----------
def wind_bed(a, b, g=.04):
    n = int((b - a) * SR); w = lp(noise(b - a), 450) * (.6 + .4 * np.sin(2 * np.pi * .13 * t_(b - a))); put(w * env(n, .4, .4) * g, a, 1, -.3); put(w[::-1] * env(n, .4, .4) * g * .8, a, 1, .4)
def birds_bed(a, b, g=.3):
    t = a + .3
    while t < b - .4: put(chirp(int(t * 97)), t, g, rng.uniform(-.7, .7)); t += rng.uniform(.8, 2)
def night_bed(a, b, g=1.0):
    t = a + .2
    while t < b - .5: put(cricket(), t, .8 * g, rng.uniform(-.6, .6)); t += rng.uniform(.35, .8)
def room_bed(a, b, g=.03): n = int((b - a) * SR); put(lp(noise(b - a), 220) * env(n, .2, .2) * g, a)


def creak(d=.6, f0=180):
    tt = t_(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * 1.3 * tt / d)) * (1 + .02 * rng.standard_normal(len(tt)).cumsum() / np.sqrt(len(tt)))
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(np.pi * tt / d) ** 2)
    return bp(x * (rng.random(len(tt)) > .4), 300, 2500) * .12
def stepw(): tt = t_(.25); return (lp(noise(.25), 400) * 1.3 + np.sin(2 * np.pi * 85 * tt)) * np.exp(-tt * 22) * .35
def tickc(): tt = t_(.04); return bp(noise(.04), 2000, 6000) * np.exp(-tt * 200) * .5
def rattle():
    x = np.zeros(int(.9 * SR))
    for i in range(7): c = clink(1800 + rng.random() * 1400) * .7; j = int((i * .1 + rng.random() * .04) * SR); x[j:j + len(c)] += c[: len(x) - j]
    return x
def sob(d):
    x = np.zeros(int(d * SR)); t = .1
    while t < d - .5:
        tt = t_(.35); f = 260 * (1 - .3 * tt / .35); v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / .35) ** 2
        v = lp(bp(v, 200, 1500) + bp(rng.standard_normal(len(tt)), 400, 2000) * .5, 900) * .12; i = int(t * SR); x[i:i + len(v)] += v[: len(x) - i]; t += .55 + rng.random() * .4
    return x
def beat(v=1):
    tt = t_(.5); b = lambda: np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 14)
    x = b() * .9; y = np.zeros(len(tt)); k = int(.18 * SR); y[k:] = b()[: len(tt) - k] * .6; return (x + y) * v
def heart(a, b, bpm, v=1):
    t = a
    while t < b: put(beat(v), t, 1); t += 60 / bpm
def click(): tt = t_(.08); return (bp(noise(.08), 1500, 5000) * np.exp(-tt * 120) + np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 80) * .3) * .7
def unlock(): return np.concatenate([click(), np.zeros(int(.12 * SR)), click() * .8])
def hum(d): tt = t_(d); return (np.sin(2 * np.pi * 100 * tt) + .4 * np.sin(2 * np.pi * 200 * tt)) * .025 * env(len(tt), .05, .3)
def owl(): out = []; [out.extend([np.sin(2 * np.pi * 420 * t_(.35)) * np.sin(np.pi * t_(.35) / .35) * .12, np.zeros(int(.15 * SR))]) for _ in range(2)]; return lp(np.concatenate(out), 1200)
def hit(v=1): tt = t_(3.0); return (np.sin(2 * np.pi * 45 * tt * (1 + .5 * np.exp(-tt * 5))) * np.exp(-tt * 1.4) + lp(noise(3.0), 300) * np.exp(-tt * 5) * .8) * v
def screech(d=1.6): tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt * (1 + .03 * tt)) for f in (1480, 1568, 2217)) * env(len(tt), .02, .8) * .05; return x + bp(noise(d), 2000, 6000) * env(len(tt), .02, .8) * .04
def riser(d): tt = t_(d); return bp(noise(d), 300, 4000) * (tt / d) ** 2 * .35 + np.sin(2 * np.pi * np.cumsum(200 + 600 * (tt / d) ** 2) / SR) * (tt / d) ** 2 * .08
def beep(): tt = t_(.12); return np.sin(2 * np.pi * 2000 * tt) * env(len(tt), .005, .02) * .12
def room_bed(a, b, g=.03): n = int((b - a) * SR); put(lp(noise(b - a), 220) * env(n, .2, .2) * g, a)
def night_bed(a, b, g=1.0):
    t = a + .2
    while t < b - .5: put(cricket(), t, .8 * g, rng.uniform(-.6, .6)); t += rng.uniform(.35, .8)
def wind_bed(a, b, g=.04):
    n = int((b - a) * SR); w = lp(noise(b - a), 450) * (.6 + .4 * np.sin(2 * np.pi * .13 * t_(b - a))); put(w * env(n, .4, .4) * g, a, 1, -.3); put(w[::-1] * env(n, .4, .4) * g * .8, a, 1, .4)

def thump(v=.5): tt = t_(.2); return lp(noise(.2), 250) * np.exp(-tt * 30) * v
def sigh(d=1.8): tt = t_(d); return bp(noise(d), 300, 2500) * np.sin(np.pi * tt / d) ** 2 * (1 - .5 * tt / d) * .12
def scrape(d=.6): tt = t_(d); return bp(noise(d), 200, 1800) * (.6 + .4 * np.sin(2 * np.pi * 30 * tt)) * np.sin(np.pi * tt / d) * .25
def rustle(d=.5): tt = t_(d); return bp(noise(d), 2500, 8000) * (np.abs(np.sin(2 * np.pi * 14 * tt)) ** 3) * np.sin(np.pi * tt / d) * .3
def plip(): tt = t_(.25); return np.sin(2 * np.pi * (1400 - 2400 * tt) * tt) * np.exp(-tt * 25) * .35
def tinnitus(d): tt = t_(d); return np.sin(2 * np.pi * 4200 * tt) * env(len(tt), .6, .5) * .02
def monitor(): tt = t_(.15); return np.sin(2 * np.pi * 1000 * tt) * env(len(tt), .005, .05) * .08
def cry(d):
    tt = t_(d); f = 420 + 120 * np.sin(2 * np.pi * 1.6 * tt) ** 2; x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.abs(np.sin(2 * np.pi * .8 * tt)))
    return lp(bp(x, 400, 2500), 1500) * env(len(tt), .2, .4) * .05
def buzz(d):
    tt = t_(d); on = (np.sin(2 * np.pi * 1.25 * tt) > -.2).astype(float); return lp(np.sign(np.sin(2 * np.pi * 150 * tt)), 600) * on * .12 + np.sin(2 * np.pi * 75 * tt) * on * .15
def ding(): tt = t_(1.2); return (np.sin(2 * np.pi * 1318 * tt) * (tt < .15) + np.sin(2 * np.pi * 1975 * tt) * (tt >= .12)) * np.exp(-tt * 4) * .25
def revwhoosh(): x = whoosh(); return x[::-1] * 1.2

def flip(): tt = t_(.12); return bp(noise(.12), 1500, 7000) * np.sin(np.pi * tt / .12) * .22
def carstop(): tt = t_(.5); return lp(noise(.5), 300) * np.exp(-tt * 6) * .25
def cardoor(): tt = t_(.35); return (lp(noise(.35), 400) * 1.4 + np.sin(2 * np.pi * 70 * tt)) * np.exp(-tt * 18) * .55 + clink(1900)[:len(tt)] * .15
def swingcreak(): return creak(.5, 520) * .7
def pavestep(): tt = t_(.1); return bp(noise(.1), 300, 2500) * np.exp(-tt * 50) * .2

def pen(d): tt = t_(d); return bp(noise(d), 2500, 7500) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 6 * tt)) ** 2) * env(len(tt), .05, .1) * .07
def cloth(d=.6): tt = t_(d); return bp(noise(d), 400, 3000) * np.sin(np.pi * tt / d) ** 2 * .12

from scipy.signal import fftconvolve
IR = np.exp(-t_(2.2) * 3.2) * rng.standard_normal(int(2.2 * SR)) * .05
def verb(x, wet=.6): y = fftconvolve(x, IR)[: len(x) + len(IR) // 2]; y[: len(x)] += x * (1 - wet) / max(wet, .01); return y * wet
def river(d): tt = t_(d); x = bp(noise(d), 180, 1400) * (.75 + .25 * np.sin(2 * np.pi * .3 * tt)) * .05 + bp(noise(d), 1800, 5000) * (np.abs(np.sin(2 * np.pi * 3.1 * tt)) ** 6) * .02; return x * env(len(tt), .6, .6)
def bikebell(): tt = t_(1.6); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((2093, 3), (2637, 4), (3520, 6), (4186, 8))) * .18 * (1 - np.exp(-tt * 400))
def ring2(): b = bikebell(); x = np.zeros(int(2.0 * SR)); x[: len(b)] += b; i = int(.2 * SR); x[i: i + len(b)] += b[: len(x) - i] * .9; return x
def whisper(d): tt = t_(d); syl = (np.abs(np.sin(2 * np.pi * 3.6 * tt + np.sin(2 * np.pi * .7 * tt))) ** 2); return bp(noise(d), 1200, 5500) * syl * env(len(tt), .2, .3) * .05
def chainroll(d):
    tt = t_(d); out = np.zeros(len(tt)); k = 0.0
    while k < d - .05:
        i = int(k * SR); c = tickc()[: len(tt) - i] * .25; out[i: i + len(c)] += c; k += .07
    return out + bp(noise(d), 80, 400) * .05 * env(len(tt), .3, .4)
def squeak(): tt = t_(.45); return np.sin(2 * np.pi * np.cumsum(1700 + 500 * np.sin(np.pi * tt / .45)) / SR) * env(len(tt), .03, .2) * .05
def ripple(): tt = t_(.9); return bp(noise(.9), 300, 1500) * np.sin(np.pi * tt / .9) ** 2 * .1 + np.sin(2 * np.pi * (500 - 200 * tt) * tt) * np.exp(-tt * 6) * .05
def grass(): tt = t_(.18); return bp(noise(.18), 800, 4000) * np.exp(-tt * 20) * .14
def fanhum(d): tt = t_(d); return (np.sin(2 * np.pi * 120 * tt) * .015 + lp(noise(d), 300) * .02 * (1 + .3 * np.sin(2 * np.pi * 6 * tt))) * env(len(tt), .3, .3)
def drip(): tt = t_(.2); return np.sin(2 * np.pi * (1800 - 3000 * tt) * tt) * np.exp(-tt * 30) * .2
def floorcreak(): return creak(.5, 120) * .6

B = [0, 4.0, 8.0, 12.6, 15.2, 19.2, 23.7, 27.8, 31.9, 36.6, 42.6, 46.8, 49.9, 54.8, 60.1, 64.0, 68.7, 73.5, 78.9, 82.0, 86.1, 91.8, 94.9, 100.5]
# ---- river at dawn (0 – 31.9): flowing water, a few distant birds, wind
put(river(19.2), 0, 1.1, -.2); put(river(19.2)[::-1], 0, .9, .3); wind_bed(0, 31.9, .02); birds_bed(1, 31.5, .05)
put(hit(.5), .15, 1); put(verb(bikebell(), .7), 1.2, .35, .4)
put(chime(), 13.5, .2, .3)                                                   # glint
for i in range(6): put(drip(), 15.6 + i * .58, .6, -.1)
put(chainroll(3.4), 19.3, .9, -.2); put(squeak(), 22.4, .7, -.2)
for i in range(7): put(pavestep(), 23.9 + i * .58, .75 - i * .05, .2)
for i in range(6): put(pavestep(), 27.9 + i * .66, .45, -.2)
put(whisper(3.1), 28.0, .9, .1)
# ---- kedai runcit (31.9 – 42.6)
put(fanhum(10.7), 31.9, 1.2); put(whisper(4.6), 37.2, .25, 0); heart(39.0, 42.4, 72, .45)
# ---- river at dusk (42.6 – 64.0)
put(river(21.4), 42.6, 1.0, -.2); night_bed(44, 64, .12); wind_bed(42.6, 64.0, .02)
for i in range(7): put(grass(), 42.9 + i * .55, .8, .1)
heart(47.0, 52.0, 66, .4); put(hit(.9), 52.15, 1)                            # 1998
put(ripple(), 55.0, .8); put(ripple(), 57.2, .7); put(verb(whisper(1.6), .7), 57.6, .5, .5)
put(revwhoosh(), 59.6, .8); put(whoosh(), 60.3, .8, .4); put(hit(.7), 60.45, 1)
# ---- the store room (64.0 – 78.9)
room_bed(64.0, 78.9, .03); put(hum(14.9), 64.0, .5); put(scrape(.6), 64.3, .6)
for at in (65.4, 66.3, 67.1, 68.2): put(flip(), at, .6, .2)
put(rustle(.5), 69.0, .4); put(flip(), 73.9, .8); put(hit(.8), 77.25, 1); put(verb(bikebell(), .8), 77.9, .12, -.4)
# ---- 2 a.m. (78.9 – 100.5)
night_bed(78.9, 98.8, .2)
t = 79.1
while t < 81.9: put(tickc(), t, .25, .5); t += 1.0
put(thump(.4), 79.6, 1)
put(verb(ring2(), .75), 82.35, .9, .3); put(verb(ring2(), .8), 84.2, .55, .5); put(owl(), 85.2, .25, -.6)
put(creak(1.2, 150), 86.4, .9); put(lp(noise(3), 500) * env(int(3 * SR), .4, 1) * .05, 87.3, 1)
for i in range(6): put(drip(), 88.5 + i * .9, .35, .2)
for i in range(3): put(floorcreak(), 92.0 + i * .9, .5, -.2)
for i in range(4): put(drip(), 92.3 + i * .7, .45, .1)
heart(93.0, 98.8, 96, .7); put(verb(whisper(1.4), .8), 96.6, .7, .3); put(hit(1.0), 98.95, 1); put(verb(bikebell(), .9), 99.3, .3, .2)

sfx = np.stack([L, R], 1); sfx /= max(1, np.abs(sfx).max() / .9)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- score: dark, tense, rising ----------
M = np.zeros((N, 2)); tt_all = np.arange(N) / SR
def mput(x, at, g=1, pan=0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g; M[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2); M[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def strings(fs, d, v=.05, att=1.2, rel=1.5, bright=1800, trem=0):
    tt = t_(d); x = np.zeros(len(tt))
    for f in fs:
        for det in (-.004, 0, .005):
            vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * tt + f)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR; x += 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = lp(x, bright, 2); e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / rel).clip(0)
    if trem: e = e * (.55 + .45 * np.sin(2 * np.pi * trem * tt))
    return x * e * v
def drone(f, d, v=.2): tt = t_(d); x = np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.5 * tt + .3) + .3 * np.sin(2 * np.pi * f * 2.01 * tt); return lp(x, 400) * (.7 + .3 * np.sin(2 * np.pi * .08 * tt)) * env(len(tt), 2, 2) * v
def mbox(f, v=.2, det=0): tt = t_(2.4); f = f * (1 + det * np.sin(2 * np.pi * .9 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .35 * np.sin(3.9 * ph) * np.exp(-tt * 6)) * np.exp(-tt * 2.0) * v
def pulse(f, d, rate=1.0, v=.15): tt = t_(d); return np.sin(2 * np.pi * f * tt) * (np.sin(2 * np.pi * rate * tt) * .5 + .5) ** 4 * v
def tickp(at, d, rate, v=.12):
    t = at
    while t < at + d: mput(hp(tickc(), 1500) * v * 3, t, 1, .3); t += 1 / rate
def boom(at, v=1): tt = t_(3.0); mput(np.sin(2 * np.pi * 38 * tt * (1 + .4 * np.exp(-tt * 4))) * np.exp(-tt * 1.3) * .55 * v + strings([hz(38), hz(39), hz(50)], 3.0, .035 * v, att=.03, rel=2.5, bright=1600), at)
MOTIF = [76, 72, 75, 71, 72, 67]                                   # the bell / child motif, detuned
# --- phone-audible voices (mid range): thriller ostinato, heartbeat, glass, braam hits ---
def pluck(f, d=.32, v=.1, bright=2200):
    tt = t_(d); ph = 2 * np.pi * np.cumsum(np.full(len(tt), f)) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) + .6 * np.sin(2 * ph)
    return lp(x, bright, 2) * np.exp(-tt * 9) * (1 - np.exp(-tt * 600)) * v
def ostinato(at, d, notes, bpm0, bpm1=None, v=.1, sub=2, oct2=0., bright=2200, pan=.15):
    bpm1 = bpm1 or bpm0; t = 0.; i = 0
    while t < d:
        k = t / d; bpm = bpm0 + (bpm1 - bpm0) * k; acc = 1 + .35 * (i % (sub * 2) == 0)
        n = notes[i % len(notes)]; mput(pluck(hz(n), .34, v * acc, bright), at + t, 1, pan if i % 2 else -pan)
        if oct2: mput(pluck(hz(n + 12), .25, v * oct2, bright * 1.5), at + t, 1, -pan)
        t += 60 / bpm / sub; i += 1
def heart(at, d, bpm0, bpm1=None, v=.5):
    bpm1 = bpm1 or bpm0; t = 0.
    while t < d:
        bpm = bpm0 + (bpm1 - bpm0) * t / d
        for off, g in ((0, 1), (.16, .7)):
            tt = t_(.22); x = np.sin(2 * np.pi * 62 * tt) * np.exp(-tt * 22) + lp(noise(.22), 900) * np.exp(-tt * 40) * .8 + bp(noise(.22), 700, 2200) * np.exp(-tt * 70) * .5
            mput(np.tanh(x * 1.6) * v * g, at + t + off)
        t += 60 / bpm
def glass(f, d, v=.03): tt = t_(d); vib = 1 + .006 * np.sin(2 * np.pi * 4.3 * tt); ph = 2 * np.pi * np.cumsum(f * vib) / SR; return (np.sin(ph) + .25 * np.sin(2 * ph)) * env(len(tt), d * .4, d * .4) * v
def braam(at, v=1.):
    tt = t_(3.2); x = strings([hz(38), hz(45), hz(50), hz(51)], 3.2, .06, att=.02, rel=2.8, bright=3200)
    x = np.tanh(x * 3) * .5 + np.sin(2 * np.pi * 46 * tt * (1 + .3 * np.exp(-tt * 5))) * np.exp(-tt * 1.6) * .35 + hp(noise(3.2), 2000) * np.exp(-tt * 8) * .05
    mput(x * v, at)
def mdrone(f, d, v=.12): tt = t_(d); x = strings([f, f * 1.5, f * 2.003], d, 1, att=2.5, rel=2.5, bright=900); return np.tanh(x * 2) * (.8 + .2 * np.sin(2 * np.pi * .11 * tt)) * v
OST1 = [57, 58, 57, 60, 57, 58, 57, 63]          # A, Bb, A, C … the dread figure
OST2 = [57, 60, 64, 63, 57, 60, 64, 65]
# A: dawn mystery 0–19.2 — cold drone, high glass, music box motif
mput(mdrone(hz(45), 19.6, .10), 0); mput(strings([hz(57), hz(60), hz(64)], 19.0, .028, att=4, rel=2, bright=2600), .5)
mput(glass(hz(88), 8.0, .022), 5.5, 1, -.4); mput(glass(hz(87), 7.0, .018), 11.0, 1, .4)
for i, m in enumerate(MOTIF): mput(mbox(hz(m + 12), .17, .006), 4.2 + i * 1.3, 1, .3)
for i, m in enumerate(MOTIF[:4]): mput(mbox(hz(m + 12), .14, .01), 13.0 + i * 1.3, 1, -.3)
braam(.15, .8); ostinato(15.2, 4.0, OST1, 84, v=.045)
# B: tension 19.2–31.9 — ostinato + slow heartbeat
mput(mdrone(hz(45), 13.2, .10), 19.0); ostinato(19.2, 12.7, OST1, 88, 92, v=.07)
heart(19.4, 12.4, 62, 66, .42); mput(strings([hz(50), hz(53), hz(56)], 12.7, .03, att=3, rel=1.5, bright=1500), 19.2)
mput(glass(hz(89), 6.0, .02), 24.0, 1, .3)
# C: the warning 31.9–42.6 — tremolo cluster, faster heart
mput(mdrone(hz(44), 11.0, .11), 31.8); ostinato(31.9, 10.7, OST1, 92, 96, v=.075, oct2=.35)
heart(32.0, 10.5, 70, 78, .45); mput(strings([hz(61), hz(62), hz(68)], 10.0, .04, att=3, rel=1.0, bright=2400, trem=7), 32.4)
mput(riser(1.4), 41.2, .3)
# D: dusk, building 42.6–54.8
mput(mdrone(hz(45), 12.5, .12), 42.5); ostinato(42.6, 9.4, OST2, 96, 104, v=.08, oct2=.4)
heart(42.8, 9.0, 76, 88, .45); mput(strings([hz(57), hz(58), hz(64), hz(65)], 9.8, .035, att=6, rel=.5, bright=2400, trem=6), 42.6)
mput(riser(2.2), 50.0, .45); braam(52.15, 1.0)
for i, m in enumerate(MOTIF): mput(mbox(hz(m + 12), .16, .012), 53.0 + i * .6, 1, .3)
# E: the reflection 54.8–64.0 — eerie suspended glass cluster, then the turn
mput(strings([hz(74), hz(75), hz(80), hz(81)], 5.6, .03, att=2, rel=.4, bright=4500, trem=9), 54.8); mput(mdrone(hz(44), 9.5, .12), 54.6)
mput(glass(hz(86), 5.0, .03), 55.0, 1, -.3); mput(glass(hz(87), 5.0, .03), 55.6, 1, .3)
heart(55.0, 4.6, 58, 58, .4); mput(riser(1.2), 59.2, .4); braam(60.45, 1.1)
mput(strings([hz(86), hz(87)], 3.2, .02, att=.2, rel=2.5, bright=5000), 60.5); ostinato(61.0, 3.0, OST1, 80, v=.05)
# F: the store room + photo 64.0–78.9 — detuned music box over a cold drone, soft ostinato
mput(mdrone(hz(45), 15.2, .09), 63.9); mput(strings([hz(50), hz(57), hz(60)], 15.0, .03, att=2, rel=1.5, bright=1400), 64.0)
for i, m in enumerate(MOTIF + MOTIF[:3] + [70, 69]): mput(mbox(hz(m + 12), .19, .014), 64.6 + i * 1.05, 1, (i % 3 - 1) * .3)
ostinato(68.7, 8.5, OST1, 76, 80, v=.045, sub=1); heart(73.5, 3.6, 60, 64, .38); braam(77.25, 1.1)
# G: 2 a.m. 78.9–94.9 — ostinato accelerates, heartbeat rises, tremolo crescendo
mput(mdrone(hz(44), 20.0, .12), 78.8); ostinato(79.2, 15.7, OST2, 96, 126, v=.08, oct2=.45)
heart(79.4, 15.5, 72, 112, .48)
mput(strings([hz(61), hz(62), hz(67), hz(68)], 16.0, .045, att=12, rel=.5, bright=2600, trem=8), 78.9)
mput(strings([hz(73), hz(74)], 8.0, .025, att=6, rel=.5, bright=4500, trem=11), 87.0); mput(riser(2.0), 92.9, .35)
# H: the ghost 94.9–100.5 — max tension, cut to silence, final hit
ostinato(94.9, 3.6, OST1, 132, 150, v=.09, sub=4, oct2=.5); heart(94.9, 3.6, 120, 130, .5)
mput(strings([hz(61), hz(62), hz(67), hz(68)], 3.7, .05, att=2.5, rel=.05, bright=3500, trem=12), 94.9); mput(riser(3.6), 95.0, .55)
braam(98.95, 1.35)
for i, m in enumerate(MOTIF[:3]): mput(mbox(hz(m + 12), .17, .02), 99.4 + i * .35, 1, .2)
M[:, 0] = hp(M[:, 0], 55); M[:, 1] = hp(M[:, 1], 55)
M *= env(N, .3, 1.0)[:, None]; M = np.tanh(M / np.abs(M).max() * 1.6) / np.tanh(1.6) * .85
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('wrote sfx.wav, music.wav')
