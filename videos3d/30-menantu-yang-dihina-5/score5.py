"""Original score for Menantu Yang Dihina Episod 5, composed note by note and played on real recorded instruments
(VSCO-2-CE, CC0: upright piano, cello/viola/violin sections, contrabass, timpani) with tools/vsco.py. No synths, pads, tremolo or drones,
and nothing from a music dataset (so nothing for Content ID to match). Times below are VIDEO seconds; each cue file starts at its section.
  A  0-14.9     the cold open at Mak's (D minor): a blow on the first frame, a pizzicato sneer under Arif, a hit on the slap (6.95),
                a hit on "Ira!", a spiccato build under Kak Ira's secret, a roll into the title hit (14.82).
  B  14.6-26.3  the title, then midnight in the kitchen (C minor): solo piano, a soft hit on "Aku tahu apa Arif buat".
  C  26.0-76.3  subuh at the surau (G minor): piano and a violin line for Kak Ira, a cello under "Siapa nak percaya aku?",
                a spiccato pulse under the plan (59.6-67.0), a hit on "lari", a softer hope on the photo, a farewell phrase.
  D  75.9-90.7  my lawyer: a hopeful Bb major (the false relief), the drop on "Tapi…", a hit on "hari ni", an unanswered call.
  E  90.4-152.4 Mak's dining room (D minor): a mocking pizzicato walk under Arif and Mak, hits on the slap (101.3) and the SIM (113.7),
                knocks, a sad violin for Izzah at her door, a hit on "Masuk bilik!", solo piano as she goes back in.
  F  152.1-194.4 9:50 at the balai: a cello pulse, a hit on "bakar", near silence, a hit on "Pendrive.", piano for the flashback,
                the sneer under Arif's message, a build to the last question and the final blow on "tertutup" (193.0).
usage: python3 score5.py  ->  sfx_src/score5_{A..F}.wav"""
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
    def cello(self, n, v, d, ly='1', g=.7, atk=.3): self.s.note(self.s.CELLO, fx(n), self.t(v), d, ly, g, atk=atk, rel=.7)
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
    def stabs(self, seq, v0, v1, g=1.2):
        v = v0 + .235; i = 0
        while v < v1 - .2:
            if i % 2 == 0: self.pn(seq[(i // 2) % len(seq)], v, .25, '1', g, rel=.3)
            v += .94; i += 1
    def done(self, name, curve): self.s.finish(here / 'sfx_src' / name, curve=[(self.t(v), db) for v, db in curve])

SNEER = ['D3', 'A2', 'F3', 'A2', 'E3', 'A2', 'C#3', 'A2']
WALK = ['D2', 'A2', 'F2', 'A2', 'Bb1', 'F2', 'D2', 'F2', 'G1', 'D2', 'Bb1', 'D2', 'A1', 'E2', 'C#2', 'E2']
# ---------------- A: the cold open ----------------
A = Cue(0.0, 14.9)
A.blow(0.0, ['D1', 'D2', 'A2'], g=1.3, timp=1.0)
A.cello('D2', 0.0, 2.6, '3', .5, atk=.05); A.bass('D1', 0.0, 2.6, '3', .45)
A.pizz(SNEER, 2.5, 6.5, step=.47, g=1.1); A.stabs(['A4', 'F4', 'G4', 'E4'], 2.5, 6.5)
A.blow(6.95, ['Bb1', 'F2', 'Bb2'], g=1.4, timp=1.1, semis=-4)
A.blow(8.3, ['D1', 'A1', 'D2'], g=1.1, timp=.8, semis=0); A.pad(['D3', 'F3', 'A4'], 8.3, 2.2, '2', .9, atk=.1)
A.pad(['G2', 'D3', 'Bb3'], 10.5, 4.3, '1', .8, atk=1.2); A.spic('D2', 10.5, 14.7, g0=.5, g1=1.3); A.vln('A5', 12.4, 2.2, '1', .6, atk=.8); A.roll(13.0, 14.82, .6)
A.done('score5_A.wav', [(0, -17), (2.4, -22), (6.95, -16), (7.6, -20), (8.3, -18), (10.5, -22), (14.82, -17), (14.9, -17)])
# ---------------- B: title + midnight ----------------
B = Cue(14.6, 26.3)
B.blow(14.82, ['D1', 'D2', 'A2', 'D3'], g=1.5, timp=1.2)
B.cello('D2', 14.85, 3.0, '3', .55, atk=.05); B.bass('D1', 14.85, 3.0, '3', .5)
for n, v, d in [('A5', 15.4, .5), ('F5', 15.9, .5), ('D5', 16.4, 1.4)]: B.pn(n, v, d, '2', 1.8)
v = 18.0
for ch, lo in [(['C3', 'Eb3', 'G3'], 'C2'), (['Ab2', 'C3', 'Eb3'], 'Ab1')]:
    B.pn(lo, v, 3.9, '1', 1.4, rel=1.5); B.arp(ch, v, v + 3.75, ly='1', g=1.2); v += 3.75
B.pn('G4', 19.4, 1.6, '2', 1.6); B.pn('Eb4', 21.2, 1.4, '2', 1.5)
B.s.timp_hit(B.t(24.58), 'Timpani3_Hit_v4_rr1', .5, semis=-2); B.pad(['G2', 'D3', 'B3'], 24.58, 1.7, '1', .8, atk=.2); B.pn('G1', 24.58, 1.6, '2', 1.3)
B.done('score5_B.wav', [(14.6, -16), (15.8, -19), (18.0, -22), (24.5, -20), (26.3, -22)])
# ---------------- C: subuh at the surau ----------------
C = Cue(26.0, 76.3)
PROG = [(['G3', 'Bb3', 'D4'], 'G2'), (['Eb3', 'G3', 'Bb3'], 'Eb2'), (['C3', 'Eb3', 'G3'], 'C2'), (['D3', 'F#3', 'A3'], 'D2')]
v = 26.2; k = 0
while v < 59.2:
    ch, lo = PROG[k % 4]; C.pn(lo, v, 3.9, '1', 1.3, rel=1.5); C.arp(ch, v, min(v + 3.75, 59.4), ly='1', g=1.1); v += 3.75; k += 1
for n, v0, d in [('D5', 29.0, 2.2), ('C5', 31.4, 1.2), ('Bb4', 32.7, 2.4), ('A4', 36.0, 2.0), ('G4', 38.4, 2.6), ('Bb4', 41.0, 1.8), ('A4', 43.0, 2.6)]: C.vln(n, v0, d, '1', .65, atk=.7)
C.pad(['Eb2', 'Bb2', 'G3'], 49.2, 4.6, '1', .8, atk=1.2); C.cello('C3', 54.5, 4.8, '1', .7, atk=.9); C.vln('G5', 55.0, 4.2, '1', .5, atk=1.4)
C.spic('G1', 59.6, 66.9, g0=.6, g1=1.35); C.pad(['G2', 'D3', 'Bb3'], 59.6, 7.2, '1', .8, atk=.8); C.bass('G1', 59.6, 7.2, '1', .5); C.roll(65.2, 66.9, .55, semis=-7)
C.blow(66.94, ['G1', 'D2', 'G2'], g=1.3, timp=1.0, semis=-7)
for ch, lo, v0 in [(['Bb2', 'D3', 'F3'], 'Bb1', 68.2), (['F2', 'A2', 'C3'], 'F1', 71.9)]: C.pn(lo, v0, 3.9, '1', 1.3, rel=1.5); C.arp(ch, v0, v0 + 3.7, ly='1', g=1.1)
C.vln('D5', 70.3, 2.0, '1', .55, atk=.8); C.vln('C5', 72.9, 1.6, '1', .5, atk=.6); C.vln('Bb4', 74.6, 1.6, '1', .5, atk=.6)
C.done('score5_C.wav', [(26.0, -22), (35.6, -22), (49.2, -21), (59.6, -21), (66.94, -16), (67.6, -22), (76.3, -23)])
# ---------------- D: my lawyer ----------------
D = Cue(75.9, 90.7)
for ch, lo, v0 in [(['Bb2', 'D3', 'F3'], 'Bb1', 76.1), (['F2', 'A2', 'C3'], 'F1', 79.85)]:
    D.pn(lo, v0, 3.9, '1', 1.4, rel=1.5); D.arp(ch, v0, v0 + 3.6, ly='1', g=1.25)
for n, v0, d in [('F4', 78.2, 1.4), ('D5', 80.0, 1.8), ('C5', 82.0, 1.0), ('Bb4', 82.6, 1.0)]: D.pn(n, v0, d, '2', 1.7)
D.blow(83.6, ['D1', 'A1', 'D2'], g=.9, timp=.55); D.cello('D2', 83.65, 2.8, '1', .7); D.bass('D1', 83.65, 2.8, '1', .5)
D.blow(86.44, ['Bb0', 'F1', 'Bb1'], g=1.2, timp=1.0, semis=-4)
D.pad(['G2', 'D3', 'Bb3'], 87.6, 3.0, '1', .7, atk=1.0); D.pn('D5', 88.2, .8, '1', 1.2); D.pn('C5', 89.0, 1.4, '1', 1.1)
D.done('score5_D.wav', [(75.9, -22), (83.5, -20), (86.44, -16), (87.5, -22), (90.7, -24)])
# ---------------- E: Mak's dining room ----------------
E = Cue(90.4, 152.4)
E.cello('D2', 90.5, 1.6, '3', .5, atk=.05); E.bass('D1', 90.5, 1.6, '3', .45)
E.pizz(SNEER, 92.2, 100.4, step=.47, g=1.1); E.stabs(['A4', 'F4', 'G4', 'E4'], 92.2, 100.4)
E.blow(101.3, ['Bb1', 'F2', 'Bb2'], g=1.4, timp=1.1, semis=-4); E.pad(['D3', 'F3', 'A4'], 103.0, 3.8, '1', .9, atk=.3)
E.pizz(WALK, 107.0, 112.9, step=.47, g=1.0)
E.blow(113.7, ['D1', 'A1', 'D2'], g=1.2, timp=.9); E.s.timp_hit(E.t(114.05), 'Timpani3_Hit_v4_rr1', .4)
E.pizz(SNEER, 115.2, 123.0, step=.47, g=1.05); E.stabs(['A4', 'F4', 'G4', 'E4'], 115.2, 123.0)
E.pizz(WALK, 124.9, 135.0, step=.47, g=1.05); E.stabs(['D5', 'Bb4', 'C5', 'A4'], 124.9, 135.0, g=1.1)
E.pad(['Bb2', 'F3', 'D4'], 135.4, 4.4, '1', .7, atk=1.5); E.vln('F5', 136.0, 1.6, '1', .6, atk=.9); E.vln('E5', 137.6, 2.2, '1', .6, atk=.7)
E.blow(141.36, ['D1', 'D2', 'A2'], g=1.3, timp=1.0); E.pad(['D3', 'F3', 'A3'], 141.4, 2.6, '2', .9, atk=.1)
E.pizz(SNEER, 144.3, 150.0, step=.47, g=1.0)
E.pn('D2', 150.4, 2.0, '1', 1.2, rel=1.5); for_ = [('A4', 150.5, .9), ('F4', 151.2, .9)]
for n, v0, d in for_: E.pn(n, v0, d, '1', 1.3)
E.s.timp_hit(E.t(151.55), 'Timpani3_Hit_v4_rr1', .35)
E.done('score5_E.wav', [(90.4, -21), (92.2, -22), (101.3, -16), (102.0, -21), (107.0, -22), (113.7, -17), (114.6, -22), (124.9, -21), (135.4, -23), (141.36, -17), (142.2, -21), (150.4, -23), (152.4, -25)])
# ---------------- F: the balai ----------------
F = Cue(152.1, 194.4)
F.cello('A1', 152.3, 3.2, '2', .6, atk=.2); F.bass('A1', 152.3, 3.2, '1', .5)
for n, v0, d in [('E5', 152.6, 1.0), ('C5', 153.6, 1.0), ('A4', 154.6, 1.0)]: F.pn(n, v0, d, '1', 1.3)
F.spic('A1', 155.4, 162.5, g0=.55, g1=1.2); F.pad(['A2', 'E3', 'C4'], 155.4, 7.1, '1', .7, atk=1.0); F.roll(161.2, 162.58, .5, semis=-5)
F.blow(162.58, ['A0', 'E1', 'A1'], g=1.3, timp=1.0, semis=-5)
F.cello('A1', 164.0, 3.0, '1', .6, atk=.6); F.vln('E6', 164.4, 2.6, '1', .35, atk=1.2)
F.blow(168.48, ['D1', 'A1', 'D2', 'F2'], g=1.2, timp=.9)
for ch, lo, v0 in [(['G3', 'Bb3', 'D4'], 'G2', 170.0), (['Eb3', 'G3', 'Bb3'], 'Eb2', 172.0)]: F.pn(lo, v0, 2.2, '1', 1.2, rel=1.3); F.arp(ch, v0, v0 + 1.95, ly='1', g=1.05)
F.s.timp_hit(F.t(174.46), 'Timpani3_Hit_v4_rr1', .4); F.cello('D2', 174.5, 3.5, '1', .6)
F.pizz(SNEER, 178.0, 185.6, step=.47, g=1.15); F.stabs(['A4', 'F4', 'G4', 'E4'], 178.0, 185.6)
F.blow(185.68, ['Bb1', 'F2', 'Bb2'], g=1.2, timp=.9, semis=-4)
F.pad(['D3', 'F3', 'A3'], 187.6, 5.4, '1', .8, atk=1.4); F.spic('D2', 187.8, 193.0, step=.2345, g0=.5, g1=1.35, ly='2'); F.bass('D1', 187.6, 5.4, '1', .55); F.roll(191.0, 193.0, .8)
F.blow(193.0, ['D0', 'D1', 'A1', 'D2', 'D3'], g=1.6, timp=1.3); F.pad(['D3', 'A3', 'F4'], 193.0, 1.3, '3', .5, atk=.05)
F.done('score5_F.wav', [(152.1, -21), (155.4, -22), (162.58, -16), (163.4, -23), (167.0, -30), (168.48, -17), (169.4, -22), (174.4, -23), (178.0, -21), (185.68, -18), (186.5, -22), (187.6, -21), (193.0, -14), (194.4, -17)])
print('ok')
