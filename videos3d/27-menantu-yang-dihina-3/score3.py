"""Original score for Menantu Yang Dihina Episod 3, composed note by note and played on real recorded instruments
(VSCO-2-CE, CC0: upright piano, cello/viola/violin sections, contrabass, timpani) with tools/vsco.py. No synths, pads, tremolo or drones,
and nothing from the CC0 dataset (so nothing for Content ID to match). Times below are VIDEO seconds; each cue file starts at its section.
  A  0-26.5     the rain (C minor): a piano and timpani blow on the first frame, a thin violin G, the piano motif under Mak's lines,
                hits on "Hah!" and "Keluar!", a cello spiccato pulse under Arif's whisper, a roll into the title hit (22.7).
  B  25.8-60.4  that night and the bank: slow broken piano chords (Cm Ab Eb Bb), soft strings from the bank, hits on "Batalkan" and "Sekarang".
  C  60.1-129.2 Mak's house (G minor): a mocking cello pizzicato walk with light piano stabs under Arif and Mak; sad piano for Izzah's question;
                a spiccato build from "Tapi Mak terus percaya"; near silence before "Lambat, Din." and a low hit on it.
  D  129.0-201.7 the rain again (C minor): strings and piano, the whisper build, hits on 51%, the splash, a pizzicato sneer under Mak's laugh,
                solo piano at midnight, the swell on "Satu lagi?" and the last hit on BERSAMBUNG (199.85).
usage: python3 score3.py  ->  sfx_src/score3_{A,B,C,D}.wav"""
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

# ---------------- A: the rain, the cold open, the title ----------------
A = Cue(0.0, 26.5)
A.blow(0.0, ['C1', 'C2', 'G2'], semis=-2)
A.s.note(A.s.CELLO, 'C2', 0.0, 12.3, '3', .55, atk=.05, rel=.8); A.bass('C1', 0.0, 12.3, '3', .5); A.vln('G5', .4, 11.8, '1', .8, atk=1.2)
for n, v, d in [('G4', 2.7, 1.2), ('Ab4', 3.9, .6), ('G4', 4.5, 1.0), ('Eb4', 5.46, 1.8)]: A.pn(n, v, d, '2', 2.0)
A.blow(7.42, ['Ab1', 'Eb2', 'Ab2'], g=1.2, timp=.8, semis=-6)
for n, v, d in [('C5', 7.5, 1.0), ('B4', 8.5, 1.1), ('G4', 9.6, 1.2)]: A.pn(n, v, d, '2', 2.1)
A.blow(10.92, ['G1', 'D2', 'G2'], g=1.3, timp=.9, semis=-7)
A.pad(['C3', 'Eb3', 'G4'], 12.24, 6.4, '1', 1.0, atk=1.0); A.vln('Eb5', 12.4, 6.2, '1', .9, atk=1.2)
A.spic('C2', 12.24, 18.4, g0=.6, g1=1.3); A.roll(16.4, 18.54, .55, semis=-2)
A.blow(18.54, ['Ab1', 'Eb2', 'C3'], g=1.2, timp=1.0, semis=-6)
A.pad(['Ab2', 'C3', 'Eb4'], 18.54, 2.2, '1', 1.1, atk=.3); A.pad(['G2', 'B2', 'D4'], 20.6, 2.2, '2', .7, atk=.4); A.roll(20.9, 22.7, .75, semis=-7)
A.blow(22.7, ['C1', 'C2', 'G2', 'C3'], g=1.4, timp=1.1, semis=-2)
A.s.note(A.s.CELLO, 'C2', A.t(22.7), 3.6, '3', .6, atk=.05, rel=.9); A.bass('C1', 22.7, 3.6, '3', .55)
A.vln('G4', 22.75, 3.4, '2', .5, atk=.3); A.vln('C5', 22.75, 3.4, '2', .45, atk=.3); A.vln('Eb5', 22.75, 3.4, '2', .4, atk=.3)
for n, v, d in [('G5', 23.2, .5), ('Eb5', 23.7, .5), ('C5', 24.2, 1.6)]: A.pn(n, v, d, '2', 1.8)
A.done('score3_A.wav', [(0, -18), (2.0, -23), (7.3, -21), (12.2, -23), (17.5, -19), (22.7, -16), (26.5, -20)])

# ---------------- B: that night, the bank ----------------
B = Cue(25.8, 60.4)
PROG = [(['C3', 'Eb3', 'G3'], 'C2'), (['Ab2', 'C3', 'Eb3'], 'Ab1'), (['Eb3', 'G3', 'Bb3'], 'Eb2'), (['Bb2', 'D3', 'F3'], 'Bb1')]
v = 26.0; i = 0
while v < 55.0:
    ch, lo = PROG[i % 4]; B.pn(lo, v, 3.9, '1', 1.6, rel=1.5); B.arp(ch, v, min(v + 3.75, 55.0), ly='1', g=1.4); v += 3.75; i += 1
for n, v0, d in [('G4', 29.5, 2.0), ('Eb4', 33.2, 1.8), ('F4', 37.0, 1.6), ('D4', 40.0, 1.5), ('G4', 44.0, 1.8), ('Ab4', 47.6, 1.2), ('G4', 49.0, 2.0), ('F4', 51.4, 1.0), ('Eb4', 52.6, 2.2)]: B.pn(n, v0, d, '2', 1.8)
B.pad(['C3', 'G3', 'Eb4'], 41.86, 7.5, '1', .8, atk=1.5); B.pad(['Ab2', 'Eb3', 'C4'], 49.4, 5.6, '1', .9, atk=1.0)
B.pad(['G2', 'D3', 'B3'], 55.06, 2.0, '1', 1.0, atk=.6); B.roll(55.4, 57.06, .5, semis=-7)
B.blow(57.06, ['C1', 'C2', 'G2'], g=1.2, timp=.9, semis=-2); B.pad(['C3', 'G3', 'Eb4'], 57.06, 2.0, '2', .6, atk=.1)
B.blow(59.1, ['G1', 'G2', 'D3'], g=1.3, timp=1.0, semis=-7)
B.done('score3_B.wav', [(25.8, -20), (30, -24), (41.8, -23), (54.9, -22), (57.0, -18), (60.4, -18)])

# ---------------- C: Mak's house ----------------
C = Cue(60.1, 129.2)
WALK = ['G2', 'D3', 'Bb2', 'D3', 'F2', 'C3', 'A2', 'C3', 'Eb2', 'Bb2', 'G2', 'Bb2', 'D2', 'A2', 'F#2', 'A2']
C.pizz(WALK, 60.2, 91.6, step=.47, g=1.2)
v = 60.2 + .235; i = 0
STAB = ['D5', 'Bb4', 'C5', 'A4', 'Bb4', 'G4', 'A4', 'F#4']
while v < 91.4:
    if i % 2 == 0: C.pn(STAB[(i // 2) % 8], v, .25, '1', 1.3, rel=.3)
    v += .94; i += 1
C.bass('G1', 60.2, 7.0, '1', .45)
for v0 in (67.16, 79.42, 88.04): C.s.note(C.s.CELLO, 'G2', C.t(v0), .5, '2', .5, atk=.003, rel=.4)
for ch, lo, v0 in [(['G3', 'Bb3', 'D4'], 'G2', 91.8), (['Eb3', 'G3', 'Bb3'], 'Eb2', 95.55), (['C3', 'Eb3', 'G3'], 'C2', 99.3), (['D3', 'F#3', 'A3'], 'D2', 103.05)]:
    C.pn(lo, v0, 3.9, '1', 1.5, rel=1.5); C.arp(ch, v0, v0 + 3.75, ly='1', g=1.3)
C.pad(['G2', 'D3', 'Bb3'], 92.0, 7.2, '1', .7, atk=1.5); C.pad(['C3', 'G3', 'Eb4'], 99.3, 7.3, '1', .7, atk=1.0)
for n, v0, d in [('Bb4', 94.3, 1.4), ('A4', 96.0, 1.6), ('G4', 98.0, 2.0)]: C.pn(n, v0, d, '2', 1.7)
C.spic('G1', 106.71, 114.1, g0=.6, g1=1.3); C.pad(['G2', 'D3', 'Bb3'], 106.71, 3.0, '1', .9, atk=.8)
C.blow(109.65, ['G1', 'G2', 'D3'], g=1.2, timp=.9, semis=-7); C.pad(['Eb3', 'G3', 'Bb4'], 109.7, 4.4, '2', .55, atk=.2)
C.pad(['D3', 'F#3', 'A4'], 114.17, 5.0, '1', .9, atk=.8); C.bass('D1', 114.17, 5.0, '1', .5)
C.pc(['D2', 'A2'], 119.33, 2.5, '2', 1.5); C.vln('A5', 119.5, 5.2, '1', .9, atk=2.4); C.s.note(C.s.CELLO, 'D2', C.t(119.5), 5.2, '1', .8, atk=2.0, rel=.4)
C.blow(125.87, ['G0', 'G1', 'D2'], g=1.4, timp=1.1, semis=-7); C.s.note(C.s.CELLO, 'G2', C.t(125.9), 3.2, '3', .5, atk=.05, rel=.9); C.bass('G1', 125.9, 3.2, '3', .5)
C.done('score3_C.wav', [(60.1, -21), (91.6, -22), (106.6, -23), (113.5, -19), (119.3, -21), (124.6, -19), (125.87, -17), (129.2, -19)])

# ---------------- D: the rain again, midnight ----------------
D = Cue(129.0, 201.7)
D.pad(['C3', 'G3', 'Eb4'], 129.09, 7.5, '1', .9, atk=1.0); D.bass('C1', 129.09, 7.5, '1', .5)
for n, v0, d in [('G4', 129.4, 1.3), ('Ab4', 130.8, .7), ('G4', 131.5, 1.0), ('Eb4', 132.3, 1.6), ('F4', 134.6, 1.0), ('D4', 135.6, 1.2), ('C4', 136.9, 2.4)]: D.pn(n, v0, d, '2', 1.9)
D.pad(['Ab2', 'Eb3', 'C4'], 136.75, 5.6, '1', .9, atk=1.0); D.vln('C6', 139.3, 3.3, '1', .7, atk=1.5); D.vln('Eb5', 139.3, 3.3, '1', .6, atk=1.5)
D.spic('C2', 142.47, 153.2, g0=.45, g1=1.2); D.pad(['C3', 'G3', 'Eb4'], 142.47, 5.9, '1', .8, atk=1.0); D.pad(['Bb2', 'F3', 'D4'], 148.37, 3.2, '1', 1.0, atk=.6)
D.pad(['Ab2', 'Eb3', 'C4'], 151.55, 1.8, '2', .5, atk=.3); D.roll(151.6, 153.33, .5, semis=-6)
D.blow(153.33, ['Ab1', 'Eb2', 'Ab2'], g=1.2, timp=.8, semis=-6); D.blow(155.49, ['F1', 'C2', 'F2'], g=1.2, timp=.9, semis=-9)
D.blow(157.21, ['C1', 'C2', 'G2'], g=1.4, timp=1.1, semis=-2); D.pad(['C3', 'G3', 'Eb4'], 157.21, 2.4, '3', .45, atk=.1)
D.pad(['Ab2', 'C3', 'Eb4'], 159.69, 1.7, '1', 1.0, atk=.4); D.blow(161.33, ['G1', 'D2', 'G2'], g=1.2, timp=.9, semis=-7)
D.spic('G1', 163.27, 166.6, step=.234, g0=.6, g1=1.4, ly='2'); D.roll(165.2, 167.75, .7, semis=-7)
D.blow(167.75, ['C1', 'C2', 'G2', 'C3'], g=1.5, timp=1.2, semis=-2); D.s.note(D.s.CELLO, 'C2', D.t(167.8), 3.6, '3', .5, atk=.05, rel=1.0); D.bass('C1', 167.8, 3.6, '3', .5)
D.pizz(['C3', 'G2', 'Eb3', 'G2', 'D3', 'G2', 'B2', 'G2'], 171.57, 176.9, step=.47, g=1.0)
for ch, lo, v0 in [(['C3', 'Eb3', 'G3'], 'C2', 177.13), (['Ab2', 'C3', 'Eb3'], 'Ab1', 180.88), (['Eb3', 'G3', 'Bb3'], 'Eb2', 184.63), (['G2', 'B2', 'D3'], 'G1', 188.38)]:
    D.pn(lo, v0, 3.9, '1', 1.5, rel=1.6); D.arp(ch, v0, v0 + 3.75, ly='1', g=1.3)
for n, v0, d in [('Eb4', 182.3, 1.6), ('D4', 184.0, 2.6), ('C4', 187.0, 1.2), ('B3', 188.4, 2.8)]: D.pn(n, v0, d, '2', 1.7)
D.vln('G5', 182.25, 9.6, '1', .7, atk=2.5); D.pad(['Ab2', 'Eb3', 'C4'], 187.0, 5.0, '1', .9, atk=1.6)
D.pad(['C3', 'G3', 'Eb4'], 192.01, 3.6, '2', .55, atk=.5); D.bass('C1', 192.01, 7.8, '1', .6); D.pn('C2', 192.01, 3.5, '2', 1.6)
D.pad(['Ab2', 'Eb3', 'C4'], 195.57, 2.5, '2', .6, atk=.4); D.pad(['G2', 'D3', 'B3'], 198.09, 1.8, '2', .7, atk=.3); D.roll(197.6, 199.85, .9, semis=-7)
D.blow(199.85, ['C1', 'C2', 'G2', 'C3'], g=1.6, timp=1.3, semis=-2); D.pad(['C3', 'G3', 'Eb4'], 199.85, 1.8, '3', .5, atk=.05)
D.done('score3_D.wav', [(129.0, -20), (142.4, -24), (153.3, -19), (163.2, -20), (167.75, -16), (171.5, -22), (177.1, -24), (187.0, -22), (192.0, -19), (199.85, -15), (201.7, -16)])
print('ok')
