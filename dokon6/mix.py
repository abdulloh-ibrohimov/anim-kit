#!/usr/bin/env python3
# «Do'kon» 6-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
TOTAL = 70.0; W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-15.5)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 taxt
s(pop(1.), .12); s(crackle(.4), .2); s(drum_hit(.6), .1); s(pop(.9), 2.9); s(crackle(.35), 2.95); s(boom(.4), 2.92)
s(water_pour(1.2, .35), 3.05); s(glass(.2), 4.9); s(bubbles(.5, .25), 5.45); steps(5.1, 6.4, .3, .3); s(thud(.7, 90), 6.85); s(creak(.3, .3), 6.95); s(thud(.5, 110), 7.15)
# 2 qoidalar
s(sweep(1.4, 300, 1100, .22), 8.5); s(flap(.4), 8.5); s(flap(.35), 9.0); s(flap(.3), 9.5); s(thud(.4, 120), 9.95)
for k in range(9): s(beep(.09), 13.8+k*.45)
s(sweep(.8, 500, 220, .16), 16.9)
# 3 aka-uka
s(creak(.5, .4), 18.05); steps(18.5, 20.4, .42, .22); s(boing(.45), 20.7); s(drum_hit(.6), 20.65); s(whoosh(.25), 22.7, .5); s(knock(.6), 23.05); s(steam(1.4, .35), 24.4)
for k in range(8): s(sweep(.16, 900, 1500, .07), 26.0+k*.28)
# 4 hiyla, qochish
s(whoosh(.25), 30.2, .5); s(flap(.45), 30.25); s(glass(.25), 30.35); s(pop(.8), 32.5); s(glass(.3), 33.35); s(glass(.25), 33.7); s(boing(.35), 33.4)
steps(35.0, 37.6, .09, .4); s(whoosh(.6), 35.2, .6); s(whoosh(.6), 36.0, .6); s(whoosh(.5), 36.8, .5); steps(37.6, 41.0, .1, .33); s(wind(2.5, .2), 38.0)
# 5 bo'sh
s(thud(.7, 70), 41.05); s(wind(3.2, .42), 41.1)
for k in range(4): s(knock(.15), 41.5+k*.5)
s(bubbles(.6, .22), 43.6); s(boing(.25), 48.05); s(knock(.2), 48.4)
# 6 raqib
s(pop(1.), 49.35); s(crackle(.35), 49.4); s(boom(.5), 49.35); s(screech(.35), 52.1); s(steam(1.6, .35), 53.6)
for k in range(8): s(beep(.09), 51.9+k*.62 if k < 2 else 54.95+(k-2)*.5)
# 7 tekshiruv
for t0 in (58.35, 58.75, 59.15, 59.9, 60.2): s(knock(1.), t0); s(thud(.6, 90), t0)
s(creak(.6, .5), 60.5); s(boom(.8), 60.85); s(thud(.5, 80), 61.2); s(flap(.35), 62.1)
s(whoosh(.3), 64.7, .4); s(glass(.3), 65.1); s(pop(.8), 65.8); s(boing(.35), 65.85); s(boom(.8), 68.2); s(knock(.35), 68.95)
for c in (4.0, 8.0, 13.6, 18.0, 23.7, 28.3, 32.4, 37.6, 43.4, 49.2, 52.0, 58.2, 64.0): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
