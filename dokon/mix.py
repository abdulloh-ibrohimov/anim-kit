#!/usr/bin/env python3
# «Do'kon» 1-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
D = os.path.dirname(os.path.abspath(__file__)); js = open(os.path.join(D, "lines.js")).read()
L = json.loads(re.search(r"LINES=(\{.*?\});", js).group(1)); TOTAL = 69.0
W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-13)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 kassa: eshik, qadamlar, telefon o'yini
s(boom(.45), .1); s(glass(.3), .15); steps(.35, 1.0, .3, .35); s(boing(.5), 1.22)
for k in range(5): s(beep(.10), 1.15+k*.09)
s(steam(1.3, .7), L["s1"][0]+1.9); s(pop(.8), 3.15); s(pop(.8), 5.3); s(whoosh(.35), 6.2, .5)
for k in range(8): s(beep(.09), 6.7+k*.21)
s(sweep(.6, 700, 200, .5), 9.6)
# 2 javon
steps(10.7, 11.8, .3, .35)
for k in range(4): s(knock(.4), 10.9+k*.35)
s(whoosh(.35), 12.2, .5); s(pop(.8), 14.9); s(pop(.8), 19.1); steps(21.0, 23.2, .27, .4); s(thud(.9, 60), 23.95); s(sweep(.7, 600, 180, .5), 24.4)
# 3 video
s(pop(.8), 26.3); s(beep(.35), 28.6); s(pop(.8), 29.3); s(sweep(.8, 800, 3000, .6), 31.0); s(pop(.8), 32.7); s(creak(2.4, .5), 32.9)
s(whoosh(.5), 35.45, .9)
for k, t in enumerate([36.05, 36.2, 36.35, 36.5]): s(thud(.9, 55+8*k), t); s(crunch(.8), t)
s(debris(.6), 36.1); s(glass(.5), 36.2); s(steam(1.4, .6), 36.0)
# 4 svet yo'q
steps(37.85, 39.5, .19, .5); s(screech(.3), 39.35); s(pop(.8), 39.65)
for k in range(5): s(zap(.18, .35), 42.12+k*.25)
s(steam(1.4, .7), 45.2)
# 5 klient
for f0 in (46.65, 53.7): s(glass(.14), f0); s(glass(.12), f0+.16)
steps(46.9, 48.0, .32, .3); steps(47.0, 48.3, .19, .4); s(pop(.6), 51.25); s(clang(.5), 51.88); s(boing(.6), 52.0); steps(53.1, 54.7, .22, .35); s(thud(.4, 80), 55.0)
# 6 final
s(whoosh(.5), 56.8, .6); s(boom(.5), L["s4"][0]+2.5); s(steam(1.0, .7), L["s4"][0]+2.6)
for k in range(4): s(whoosh(.25), 60.45+k*.52, .8); s(pop(.6), 60.55+k*.52)
s(whoosh(.9), 62.8, .8); s(boom(.8), 64.1); s(creak(1.0, .35), 64.3); s(snap(1.), 66.1); s(pop(1.), 66.6)
for c in (1.98, 5.0, 10.6, 14.6, 25.3, 37.8, 46.5, 55.2): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
