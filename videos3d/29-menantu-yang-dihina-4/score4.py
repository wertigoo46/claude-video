"""Original score for Menantu Yang Dihina Episod 4, composed note by note and played on real recorded instruments
(VSCO-2-CE, CC0: upright piano, cello/viola/violin sections, contrabass, timpani) with tools/vsco.py. No synths, pads, tremolo or drones,
and nothing from a music dataset (so nothing for Content ID to match). Times below are VIDEO seconds; each cue file starts at its section.
  A  0-23.6     the board room, Monday (D minor): a blow on the first frame, a cello pulse, a pizzicato sneer under Arif's chuckle,
                a hit on "halau", a spiccato build on the file, a roll into the title hit (19.78).
  B  23.2-37.0  that midnight in the rain (C minor): solo piano, a hit on Mak's "Hmph!".
  C  36.6-110.3 the morning at Mak's (G minor): soft piano at the locked gate, a violin line for Kak Ira, a mocking pizzicato walk under
                Mak and Arif, near silence on the trembling pen, a spiccato pulse under the whisper, soft hits on each signature, sad piano.
  D  110.0-126.8 my lawyer: a hopeful Bb major (the false relief), then the drop on "Tapi Tuan…" and a hit on "Isnin."
  E  126.3-181.0 Monday again: the sneer under Mak, knocks, a hit on "halau", a roll as the file spins, the build down the report,
                near silence, the big hit on "Izzah", a faded piano for the third sheet, Mak's laugh, solo piano at midnight, BERSAMBUNG (178.8).
usage: python3 score4.py  ->  sfx_src/score4_{A,B,C,D,E}.wav"""
import sys, pathlib
here = pathlib.Path(__file__).parent; sys.path.insert(0, str(here.parent.parent / 'tools'))
from vsco import Score, midi
(here / 'sfx_src').mkdir(exist_ok=True)
fx = lambda n: n.replace('Bb', 'A#').replace('Eb', 'D#').replace('Ab', 'G#').replace('Db', 'C#').replace('Gb', 'F#')

class Cue:
    def __init__(self, v0, v1): self.v0 = v0; self.s = Score(dur=v1 - v0, bpm=64)
    def t(self, v): return v - self.v0
    def pn(self, n, v, d, ly='2', g=1.6, rel=1.0): self.s.note(self.s.PIANO, fx(n), self.t(v), d, ly, g, rel=rel)
    def pc(self, ns, v, d, ly='2', g=1.6, rel=1.3, spread=.02): self.s.chord(self.s.PIANO, [fx(n) for n in ns], self.t(v), d, ly, g, spread=spread, rel=rel)
    def blow(self, v, ns, g=1.3, timp=1.0, semis=0.):
        self.pc(ns, v, 3.0, '3', g, rel=1.8, spread=.01); self.s.timp_hit(self.t(v), 'Timpani3_Hit_v4_rr1', timp, semis=semis)
    def pad(self, ns, v, d, ly='1', g=1.0, atk=.5):
        c, a, b = (fx(n) for n in ns); T = self.t(v)
        self.s.note(self.s.CELLO, c, T, d, ly, g, atk=atk, rel=.6); self.s.note(self.s.VIOLA, a, T, d, ly, g * .8, atk=atk, rel=.6, pan=.25)
        self.s.note(self.s.VIOLIN, b, T, d, ly, g * .7, atk=atk, rel=.6, pan=-.3)
    def bass(self, n, v, d, ly='1', g=.6): self.s.note(self.s.BASS, fx(n), self.t(v), d, ly, g, atk=.2, rel=.6)
    def vln(self, n, v, d, ly='1', g=.9, atk=.6): self.s.note(self.s.VIOLIN, fx(n), self.t(v), d, ly, g, atk=atk, rel=.6, pan=-.3)
    def spic(self, n, v0, v1, step=.469, g0=.8, g1=1.3, ly='1'):
        v = v0; i = 0
        while v < v1 - .05:
            u = (v - v0) / max(.1, v1 - v0); nn = midi(fx(n)) + (12 if i % 4 == 2 else 0)
            self.s.note(self.s.SPIC, nn, self.t(v), step * .9, ly, (g0 + (g1 - g0) * u) * (1. if i % 2 == 0 else .7), atk=.003, rel=.12, pan=.1); v += step; i += 1
    def pizz(self, seq, v0, v1, step=.47, g=1.2):
        v = v0; i = 0
        while v < v1 - .05: self.s.note(self.s.PIZZ, fx(seq[i % len(seq)]), self.t(v), step, '2', g * (1. if i % 4 == 0 else .75), atk=.002, rel=.3, pan=-.1); v += step; i += 1
    def roll(self, v0, v1, g=.7, semis=0.): self.s.timp_roll(self.t(v0), self.t(v1), 'Timpani1_Roll_v5_rr1', g, semis=semis)
    def arp(self, ch, v0, v1, step=.47, ly='1', g=1.6):
        pat = [0, 1, 2, 1]; v = v0; i = 0; ns = [fx(n) for n in ch]
        while v < v1 - .05: self.pn(ns[pat[i % 4]], v, step * 2.2, ly, g * (1.1 if i % 4 == 0 else .85), rel=1.2); v += step; i += 1
    def done(self, name, curve): self.s.finish(here / 'sfx_src' / name, curve=[(self.t(v), db) for v, db in curve])


# ---------------- A ----------------
A = Cue(0.0, 23.6)
A.blow(0.0, ['D1', 'D2', 'A2'], semis=0)
A.s.note(A.s.CELLO, 'D2', 0.0, 7.0, '3', .5, atk=.05, rel=.8); A.bass('D1', 0.0, 7.0, '3', .45); A.vln('A5', .4, 6.5, '1', .7, atk=1.2)
for n, v, d in [('A4', 1.5, 1.2), ('Bb4', 3.0, .7), ('A4', 3.8, 1.0), ('F4', 5.2, 1.6)]: A.pn(n, v, d, '2', 1.9)
A.pizz(['D3', 'A2', 'F3', 'A2', 'E3', 'A2', 'C#3', 'A2'], 7.2, 11.6, step=.47, g=1.1)
A.blow(11.8, ['Bb1', 'F2', 'Bb2'], g=1.3, timp=.9, semis=-4)
A.pad(['D3', 'F3', 'A4'], 14.5, 5.2, '1', .9, atk=1.0); A.spic('D2', 14.5, 19.6, g0=.5, g1=1.3); A.roll(17.8, 19.78, .6, semis=0)
A.blow(19.78, ['D1', 'D2', 'A2', 'D3'], g=1.4, timp=1.1, semis=0)
A.s.note(A.s.CELLO, 'D2', A.t(19.8), 3.6, '3', .55, atk=.05, rel=.9); A.bass('D1', 19.8, 3.6, '3', .5)
for n, v, d in [('A5', 20.3, .5), ('F5', 20.8, .5), ('D5', 21.3, 1.6)]: A.pn(n, v, d, '2', 1.8)
A.done('score4_A.wav', [(0, -18), (2.0, -23), (7.2, -22), (11.8, -18), (14.5, -22), (19.78, -16), (23.6, -21)])
# ---------------- B ----------------
B = Cue(23.2, 37.0)
v = 23.3; i = 0
for ch, lo in [(['C3', 'Eb3', 'G3'], 'C2'), (['Ab2', 'C3', 'Eb3'], 'Ab1'), (['F2', 'Ab2', 'C3'], 'F1'), (['G2', 'B2', 'D3'], 'G1')]:
    B.pn(lo, v, 3.9, '1', 1.5, rel=1.5); B.arp(ch, v, min(v + 3.75, 36.6), ly='1', g=1.3); v += 3.75
B.pn('G4', 24.8, 1.6, '2', 1.7); B.pn('Eb4', 27.0, 2.0, '2', 1.7)
B.blow(31.2, ['C1', 'C2', 'G2'], g=1.2, timp=.9, semis=-2); B.pad(['C3', 'G3', 'Eb4'], 31.2, 5.4, '1', .8, atk=.3); B.roll(34.9, 36.7, .45, semis=-2)
B.done('score4_B.wav', [(23.2, -21), (31.2, -18), (32.5, -22), (37.0, -21)])
# ---------------- C ----------------
C = Cue(36.6, 110.3)
for ch, lo, v0 in [(['G3', 'Bb3', 'D4'], 'G2', 36.7), (['Eb3', 'G3', 'Bb3'], 'Eb2', 40.45), (['C3', 'Eb3', 'G3'], 'C2', 44.2), (['D3', 'F#3', 'A3'], 'D2', 47.95), (['G3', 'Bb3', 'D4'], 'G2', 51.7)]:
    C.pn(lo, v0, 3.9, '1', 1.4, rel=1.5); C.arp(ch, v0, v0 + 3.75, ly='1', g=1.2)
C.vln('D5', 48.6, 2.2, '1', .7, atk=.8); C.vln('C5', 50.8, 1.6, '1', .6, atk=.6); C.vln('Bb4', 52.4, 2.6, '1', .6, atk=.6)
WALK = ['G2', 'D3', 'Bb2', 'D3', 'F2', 'C3', 'A2', 'C3', 'Eb2', 'Bb2', 'G2', 'Bb2', 'D2', 'A2', 'F#2', 'A2']
C.pizz(WALK, 55.2, 86.6, step=.47, g=1.15)
v = 55.2 + .235; i = 0; STAB = ['D5', 'Bb4', 'C5', 'A4', 'Bb4', 'G4', 'A4', 'F#4']
while v < 86.4:
    if i % 2 == 0: C.pn(STAB[(i // 2) % 8], v, .25, '1', 1.2, rel=.3)
    v += .94; i += 1
C.blow(72.5, ['G1', 'D2', 'G2'], g=1.0, timp=.7, semis=-7); C.blow(80.86, ['Eb1', 'Bb1', 'Eb2'], g=1.0, timp=.7, semis=-11)
C.vln('D6', 87.0, 3.2, '1', .45, atk=1.0)
C.spic('G1', 90.3, 97.0, g0=.5, g1=1.2); C.pad(['G2', 'D3', 'Bb3'], 90.3, 6.7, '1', .8, atk=1.0); C.roll(95.4, 97.1, .45, semis=-7)
C.pc(['G2', 'D3'], 97.14, 2.6, '2', 1.4); C.pn('Bb4', 97.6, 2.2, '1', 1.5)
for v0 in (101.84, 103.1, 104.4): C.pc(['G1', 'G2'], v0, 1.0, '2', 1.2); C.s.timp_hit(C.t(v0), 'Timpani3_Hit_v4_rr1', .45, semis=-7)
for ch, lo, v0 in [(['Eb3', 'G3', 'Bb3'], 'Eb2', 105.0), (['D3', 'F#3', 'A3'], 'D2', 107.6)]: C.pn(lo, v0, 3.0, '1', 1.4, rel=1.5); C.arp(ch, v0, v0 + 2.6, ly='1', g=1.2)
C.vln('G5', 105.2, 4.6, '1', .6, atk=1.5)
C.done('score4_C.wav', [(36.6, -21), (48.5, -22), (55.2, -21), (86.8, -27), (90.3, -23), (97.0, -22), (101.8, -21), (105.0, -22), (110.3, -24)])
# ---------------- D ----------------
D = Cue(110.0, 126.8)
for ch, lo, v0 in [(['Bb2', 'D3', 'F3'], 'Bb1', 110.2), (['F2', 'A2', 'C3'], 'F1', 113.95), (['G2', 'Bb2', 'D3'], 'G1', 117.1)]:
    D.pn(lo, v0, 3.9, '1', 1.4, rel=1.5); D.arp(ch, v0, v0 + 3.4, ly='1', g=1.25)
for n, v0, d in [('F4', 112.6, 1.4), ('D5', 114.4, 1.8), ('C5', 116.4, 1.2), ('Bb4', 117.8, 2.4)]: D.pn(n, v0, d, '2', 1.7)
D.pad(['Bb2', 'F3', 'D4'], 117.2, 3.2, '1', .7, atk=1.2)
D.blow(120.68, ['D1', 'A1', 'D2'], g=1.0, timp=.6, semis=0); D.s.note(D.s.CELLO, 'D2', D.t(120.7), 5.6, '1', .7, atk=.3, rel=.6); D.bass('D1', 120.7, 5.6, '1', .5)
D.pad(['D3', 'F3', 'A3'], 122.3, 4.0, '1', .8, atk=1.0); D.roll(124.4, 126.46, .6, semis=0)
D.blow(126.46, ['D1', 'D2', 'A2'], g=1.3, timp=1.1, semis=0)
D.done('score4_D.wav', [(110.0, -22), (117.1, -22), (120.6, -19), (122.3, -21), (126.46, -16), (126.8, -16)])
# ---------------- E ----------------
E = Cue(126.3, 181.0)
E.s.note(E.s.CELLO, 'D2', E.t(126.5), 1.5, '3', .5, atk=.05, rel=.9); E.bass('D1', 126.5, 1.5, '3', .5)
E.pizz(['D3', 'A2', 'F3', 'A2', 'E3', 'A2', 'C#3', 'A2'], 127.6, 135.6, step=.47, g=1.1)
v = 127.6 + .235; i = 0; STAB = ['A4', 'F4', 'G4', 'E4']
while v < 135.4:
    if i % 2 == 0: E.pn(STAB[(i // 2) % 4], v, .25, '1', 1.2, rel=.3)
    v += .94; i += 1
for v0 in (136.26, 136.6): E.s.timp_hit(E.t(v0), 'Timpani3_Hit_v4_rr1', .5, semis=0)
E.blow(138.38, ['Bb1', 'F2', 'Bb2'], g=1.3, timp=.9, semis=-4); E.roll(140.9, 142.86, .55, semis=0)
E.blow(142.86, ['D1', 'D2', 'A2'], g=1.2, timp=.9, semis=0)
E.spic('D2', 142.9, 148.8, g0=.5, g1=1.3); E.pad(['D3', 'F3', 'A4'], 142.9, 3.0, '1', .8, atk=.8); E.pad(['Bb2', 'F3', 'D4'], 145.84, 3.0, '1', 1.0, atk=.6)
E.vln('A5', 149.0, 1.3, '1', .4, atk=.8)
E.blow(150.32, ['D0', 'D1', 'A1', 'D2'], g=1.6, timp=1.3, semis=0); E.s.note(E.s.CELLO, 'D2', E.t(150.35), 1.0, '3', .6, atk=.05, rel=.9)
for n, v0, d in [('A4', 151.4, 1.0), ('F4', 152.4, 1.0), ('E4', 153.4, .8), ('D4', 154.2, 1.0)]: E.pn(n, v0, d, '1', 1.4)
E.spic('D2', 155.1, 157.4, step=.234, g0=.8, g1=1.2, ly='2')
E.pizz(['D3', 'A2', 'F3', 'A2', 'E3', 'A2', 'C#3', 'A2'], 157.5, 163.8, step=.47, g=1.1); E.blow(162.06, ['G1', 'D2', 'G2'], g=1.1, timp=.8, semis=-7)
E.pad(['D3', 'F3', 'A3'], 164.0, 3.6, '1', .8, atk=1.0); E.bass('D1', 164.0, 3.6, '1', .5)
for ch, lo, v0 in [(['D3', 'F3', 'A3'], 'D2', 167.8), (['Bb2', 'D3', 'F3'], 'Bb1', 171.55)]: E.pn(lo, v0, 3.9, '1', 1.4, rel=1.6); E.arp(ch, v0, v0 + 3.75, ly='1', g=1.2)
for n, v0, d in [('A4', 169.2, 1.6), ('F4', 171.0, 1.4), ('G4', 172.6, 2.4)]: E.pn(n, v0, d, '2', 1.6)
E.pad(['G2', 'D3', 'Bb3'], 175.3, 3.4, '1', .9, atk=1.4); E.vln('D5', 175.4, 3.2, '1', .7, atk=1.8); E.roll(177.0, 178.8, .8, semis=0)
E.blow(178.8, ['D1', 'D2', 'A2', 'D3'], g=1.6, timp=1.3, semis=0); E.pad(['D3', 'A3', 'F4'], 178.8, 2.1, '3', .5, atk=.05)
E.done('score4_E.wav', [(126.3, -18), (127.6, -21), (138.4, -18), (142.9, -21), (148.8, -27), (150.32, -14), (151.3, -22), (155.0, -20), (157.5, -21), (164.0, -22), (167.7, -24), (175.3, -21), (178.8, -15), (181.0, -17)])
print('ok')
