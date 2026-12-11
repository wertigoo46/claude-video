"""Synthesised SFX + ambience + suspense score for 04-bilik-atas. Writes sfx.wav and music.wav (48 kHz stereo)."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 66.47
N = int(SR * DUR)
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(11)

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

# 1 title: night outside
night_bed(0, 2.6, .8); wind_bed(0, 2.6, .05); put(owl(), .9, .8, -.5); put(hit(.6), .25, 1)
# interior night: room tone + wall clock ticking + crickets far away (2.6–32.5)
room_bed(2.6, 65.6, .03); night_bed(2.6, 32.5, .3)
t = 2.8
while t < 32.4:
    if not (10.3 <= t < 12.3 or 18.2 <= t < 22.9): put(tickc(), t, .35, .5)
    t += 1.0
put(creak(.9, 150), 4.2, .5, -.4)
# 3 locked door: padlock rattle
put(rattle(), 7.3, .8, .1); put(creak(.5, 220), 8.6, .35)
# 4 3:00 am
put(beep(), 10.5, 1); put(beep(), 10.75, 1); t = 10.4
while t < 12.3: put(tickc(), t, .6, .3); t += .5
# 5 Abah on the stairs
for i in range(6): put(stepw(), 12.5 + i * .47, .9, -.3); put(creak(.35, 160 + i * 15), 12.55 + i * .47, .25, -.3)
# 6 sobbing behind the door
put(lp(sob(3.0), 1100), 15.2, 1.2, -.2)
# 7 kitchen
put(clink(2400), 18.6, .4, .4); put(clink(2900), 20.9, .35, .3)
# 8 key glint
put(jingle(), 23.4, .7, .3); put(chime(), 23.8, .45)
# 9 sneaking up: slow creaky steps + heartbeat
for i in range(8): put(stepw() * .7, 26.4 + i * .52, .6); put(creak(.45, 140 + i * 12), 26.45 + i * .52, .35, rng.uniform(-.3, .3))
heart(26.0, 30.5, 70, .6)
# 10 opening the door
put(unlock(), 30.75, 1.0); put(creak(1.6, 120), 31.1, 1.0, .2)
# 11–15 inside the room
put(swell(2.5, 98), 32.4, .7); heart(40.1, 44.6, 72, .5); heart(44.6, 51.9, 84, .7)
put(whoosh(), 44.4, .5)
heart(51.9, 54.8, 120, 1.0)
# 16 light switch on
put(click(), 55.15, 1.2); put(hum(2.3), 55.2, 1)
for at in (55.25, 55.35): put(click() * .4, at, 1)
# 17 Abah appears
put(hit(1.0), 57.5, 1); put(screech(1.6), 57.5, 1)
# 18 to be continued
put(riser(1.2), 60.4, .8); put(hit(1.0), 61.55, 1); put(chime(), 62.0, .3)

sfx = np.stack([L, R], 1); sfx /= max(1, np.abs(sfx).max() / .9)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- suspense score: low drone + pulse, music box in the room, tension strings ----------
M = np.zeros((N, 2)); tt_all = np.arange(N) / SR
def mput(x, at, g=1, pan=0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g; M[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2); M[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def strings(fs, d, v=.05, att=1.2, rel=1.5, bright=1800):
    tt = t_(d); x = np.zeros(len(tt))
    for f in fs:
        for det in (-.004, 0, .005):
            vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * tt + f)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR; x += 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = lp(x, bright, 2); e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / rel).clip(0); return x * e * v
def mbox(f, v=.2):     # music-box tine
    tt = t_(2.2); return (np.sin(2 * np.pi * f * tt) + .35 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.2) * v
def pulse(f, d, v=.15):
    tt = t_(d); return np.sin(2 * np.pi * f * tt) * (np.sin(2 * np.pi * 1.0 * tt) * .5 + .5) ** 3 * v
# drone: D minor-ish low cluster, swelling
mput(strings([hz(38), hz(45)], 32.6, .05, att=3, rel=2, bright=600), 0)
mput(strings([hz(50), hz(51)], 22, .012, att=6, rel=3, bright=1400), 10.3)   # dissonant semitone
mput(pulse(hz(26), 30, .22), 2.6)
# music box (eerie lullaby) in the room 32.5–54.8
lull = [74, 77, 76, 74, 69, 70, 69, 65, 67, 69, 70, 69, 74, 73, 74, -1]
t = 32.8; i = 0
while t < 54.6:
    m = lull[i % len(lull)]
    if m > 0: mput(mbox(hz(m + 12), .16), t, 1, .25)
    t += .62; i += 1
mput(strings([hz(38), hz(45), hz(50)], 22.5, .035, att=2, rel=2, bright=900), 32.5)
mput(strings([hz(62), hz(63)], 10.5, .012, att=5, rel=1.5, bright=2500), 44.4)        # rising unease
mput(pulse(hz(26), 3.0, .3), 51.9)
# Abah: big low cluster
mput(strings([hz(26), hz(33), hz(38), hz(39)], 4.2, .06, att=.05, rel=2.5, bright=1200), 57.5)
mput(strings([hz(38), hz(45), hz(50), hz(53)], 4.0, .04, att=.05, rel=3.5, bright=1500), 61.55)
for j, m in enumerate([74, 77, 76, 74]): mput(mbox(hz(m + 12), .2), 62.0 + j * .55, 1, .2)
g = np.interp(tt_all, [0, 54.8, 55.0, 57.4, 57.5, DUR], [1, 1, .25, .25, 1, 1])     # silence before the reveal
M *= (g * env(N, .5, 1.5))[:, None]; M /= np.abs(M).max() / .8
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('wrote sfx.wav, music.wav')
