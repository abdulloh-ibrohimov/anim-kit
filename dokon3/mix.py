#!/usr/bin/env python3
# «Do'kon» 3-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
D = os.path.dirname(os.path.abspath(__file__)); js = open(os.path.join(D, "lines.js")).read()
L = json.loads(re.search(r"LINES=(\{.*?\});", js).group(1)); TOTAL = 70.0
W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-15.5)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 qorong'ilik
s(boom(.4), .05); s(knock(.8), .42); s(crunch(.6), .45)
for k in range(5): s(knock(.4), .85+k*.35)
s(sweep(.35, 700, 220, .4), 6.2); s(thud(.7, 60), 6.5); s(knock(.6), 6.78); s(boing(.35), 7.1); s(knock(.6), 7.45); s(boing(.35), 7.78); s(knock(.6), 8.05); s(beep(.2), 8.9); s(pop(.8), 8.95)
# 2 telefon chirog'i
for k in range(3): s(knock(.25), 13.25+k*.17)
steps(13.75, 14.25, .2, .4); s(knock(.6), 15.45); s(whoosh(.25), 15.7, .5); s(pop(.9), 16.55); s(glass(.2), 16.6)
# 3 deraza
steps(17.8, 18.8, .3, .35); s(thud(.35, 120), 18.95); s(glass(.12), 19.8); s(knock(.35), 20.6); s(knock(.35), 21.0)
# 4 simning izidan
steps(24.0, 29.3, .253, .4); s(creak(.5, .3), 26.0); s(pop(.8), 29.75)
for t0 in (31.0, 32.4, 33.3): s(zap(.2, .4), t0)
# 5 kimniki
for t0 in (34.38, 38.48, 41.23): s(whoosh(.2), t0-.15, .5); s(pop(1.), t0); s(zap(.15, .35), t0+.03)
s(pop(.7), 36.95); s(pop(.7), 37.05); s(bubbles(1.6, .35), 42.0); s(creak(.4, .45), 46.1); s(pop(1.), 46.3); s(motor(3.4, 60, 45, .22), 47.4); s(whoosh(.4), 47.2, .6); s(boing(.35), 49.95)
# 6 svet
s(knock(.4), 51.7); s(clang(.4), 52.3); s(boom(.7), 52.35); s(zap(.25, .4), 52.42); s(sweep(.5, 300, 1600, .4), 52.45); steps(52.9, 55.8, .225, .4)
for k in range(4): s(pop(.6), 52.6+k*.3)
s(motor(3.2, 80, 110, .25), 55.95); s(wind(3.2, .35), 55.95)
# 7 raqib
s(siren(2.4, .3), 59.2); steps(59.2, 60.0, .1, .4); s(whoosh(.5), 61.35, .7); steps(61.7, 64.3, .12, .45); s(glass(.2), 61.8); s(clang(.35), 62.4)
s(steam(1.3, .7), 65.6); s(boom(.6), 65.65); s(pop(.8), 66.95); s(boom(.7), 68.2)
for c in (3.2, 18.0, 24.0, 34.1, 38.3, 41.1, 44.6, 51.2, 55.9, 64.6, 66.6): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
