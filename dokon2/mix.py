#!/usr/bin/env python3
# «Do'kon» 2-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
D = os.path.dirname(os.path.abspath(__file__)); js = open(os.path.join(D, "lines.js")).read()
L = json.loads(re.search(r"LINES=(\{.*?\});", js).group(1)); TOTAL = 68.0
W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-13)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 yozuv yulindi, lupa
s(creak(.4, .5), .1); s(snap(1.), .52); s(boom(.45), .56); s(steam(1.4, .7), 1.9); s(whoosh(.3), 3.65, .5); s(pop(.9), 4.1); s(glass(.15), 4.15)
# 2 so'roq
steps(5.05, 6.4, .33, .4)
for k in range(4): s(beep(.08), 9.35+k*.22)
for k in range(6): s(beep(.14), 10.72+k*.09)
s(glass(.16), 11.25); s(boing(.4), 11.05); steps(11.8, 13.1, .3, .35); s(whoosh(.25), 14.55, .6); s(pop(.6), 17.4); s(boing(.7), 20.5); s(glass(.12), 20.55)
# 3 kamera
s(whoosh(.35), 22.0, .7); s(beep(.3), 22.35); steps(25.7, 26.3, .13, .3); s(beep(.25), 26.9); s(sweep(.5, 700, 2200, .4), 27.2)
# 4 video lavha
s(zap(.25, .4), 27.65); s(boom(.8), 29.22); s(glass(.35), 29.28); steps(29.4, 31.0, .3, .35); s(boom(.7), 30.42)
for k in range(8): s(creak(.12, .5), 31.2+k*.2+k*k*.012)
s(pop(1.), 33.3); s(zap(.2, .4), 34.1)
# 5 jimlik
s(whoosh(.25), 35.9, .5); s(boing(.35), 38.0); s(knock(.5), 39.1); s(knock(.5), 39.6); s(steam(1.6, .8), 41.8)
for k in range(5): s(thud(.35, 110+k*12), 44.36+k*.05)
# 6 savdo
s(creak(.3, .5), 45.75); s(pop(1.), 46.1); s(glass(.2), 46.45); s(glass(.17), 46.6); steps(48.8, 50.9, .11, .4)
for f0 in (48.9, 49.5, 50.2): s(glass(.13), f0)
for k in range(7): s(beep(.09), 51.1+k*.3)
s(clang(.35), 53.0); steps(54.6, 56.6, .16, .35); s(clang(.45), 56.65)
for k in range(9): s(flap(.3, 3, .05), 56.9+k*.26)
# 7 svet o'chdi
s(zap(.3, .6), 59.3); s(sweep(1.0, 500, 60, .7), 59.35); s(thud(.8, 45), 59.7)
for k in range(4): s(pop(.45), 60.4+k*.09)
s(boom(.7), 63.6); s(pop(.8), 65.35); s(boom(.5), 66.9)
for c in (2.35, 5.0, 11.75, 17.35, 21.9, 37.7, 45.3, 48.8, 51.0, 54.6, 56.6): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
