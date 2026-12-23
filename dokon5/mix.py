#!/usr/bin/env python3
# «Do'kon» 5-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
D = os.path.dirname(os.path.abspath(__file__)); js = open(os.path.join(D, "lines.js")).read()
L = json.loads(re.search(r"LINES=(\{.*?\});", js).group(1)); TOTAL = 70.0
W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-15.5)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 burun-burunga
for k in range(4): s(zap(.14, .3), .1+k*.38)
s(whoosh(.45), .72, .6); s(drum_hit(.7), .08); s(knock(.4), 1.4); s(zap(.14, .3), 4.1)
# 2 bolalik
s(sweep(.6, 300, 1500, .3), 8.0); s(glass(.2), 8.25)
for k in range(5): s(creak(.35, .3), 9.0+k*.75)
s(creak(.8, .5), 12.3); s(crackle(.4), 13.0); s(snap(1.), 13.2); s(clang(.6), 13.22); s(thud(.9, 70), 13.62); s(boing(.45), 13.35)
for k in range(5): s(sweep(.38, 700, 480, .12), 14.2+k*.42)
s(sweep(.6, 1500, 300, .3), 15.95)
# 3 garov
s(whoosh(.25), 20.0, .5); s(thud(.9, 90), 23.3); s(clang(.25), 23.32)
for k in range(4): s(knock(.3), 23.5+k*.19)
# 4 jang
for k in range(8): s(drum_hit(.35), 28.1+k*.42)
for t0 in (31.7, 32.9): s(boom(.5), t0); s(pop(1.), t0); s(crackle(.35), t0+.05)
for k in range(5): s(beep(.13), 34.6+k*.55)
steps(34.9, 37.5, .16, .4); steps(37.7, 38.7, .16, .4); s(boing(.4), 38.75); steps(39.65, 40.6, .15, .45)
for k in range(5): s(creak(.3, .3), 40.7+k*.6)
s(pop(1.), 43.7); s(thud(.9, 70), 44.0); s(boing(.4), 44.05); steps(43.9, 44.9, .15, .4)
# 5 oxirgi klient
s(wind(3.0, .35), 45.05)
for k in range(9): s(knock(.45), 45.4+k*.85)
s(whoosh(.35), 50.7, .5); s(thud(1., 60), 53.32); s(knock(.8), 53.33); s(whoosh(.5), 53.85, .7); s(boom(.6), 54.0)
# 6 oyi
s(boom(.8), 57.1); s(clang(.35), 57.12); s(sweep(.5, 700, 250, .25), 58.2)
# 7 quloq, kalitlar
s(boing(.4), 59.45); steps(59.5, 63.0, .27, .4)
for k in range(4): s(sweep(.3, 620, 430, .12), 59.8+k*.75)
for t0 in (63.35, 63.6, 65.5, 67.2): s(glass(.25), t0)
s(whoosh(.25), 67.3, .4); s(pop(1.), 67.6); s(crackle(.35), 67.75); s(pop(.8), 68.05); s(boom(.6), 69.0)
for c in (4.5, 24.6, 28.0, 31.2, 34.4, 37.6, 40.6, 45.0, 48.0, 50.6, 56.7, 59.4, 63.0): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
