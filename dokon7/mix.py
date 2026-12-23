#!/usr/bin/env python3
# «Do'kon» 7-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
TOTAL = 70.0; W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-15.5)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 lupa
s(drum_hit(.8), .1); s(boing(.4), .3); s(glass(.25), .45); s(creak(.4, .3), 1.7); s(whoosh(.25), 6.75, .5); s(pop(.8), 6.9); s(glass(.3), 6.95)
# 2 qidiruv
for k in range(7): s(flap(.3), 8.05+k*.48); s(knock(.35), 8.25+k*.48)
s(glass(.2), 12.0); s(bubbles(.5, .25), 13.9); s(knock(.35), 13.3); s(boing(.25), 13.45)
# 3 chang, jarima
s(sweep(1.1, 500, 1300, .12), 15.2); s(boom(.5), 16.95); s(whoosh(.25), 18.4, .6); s(snap(.9), 18.7); s(thud(.7, 90), 18.7)
# 4 ana u
s(boing(.35), 22.0); s(creak(.4, .35), 22.95); steps(23.1, 24.1, .28, .35)
# 5 raqib
for k in range(4): s(beep(.09), 24.4+k*.38)
s(screech(.35), 25.9); s(drum_hit(.7), 25.9); s(boing(.35), 25.95)
for k in range(9): s(flap(.16), 26.85+k*.23)
for k in range(5): s(knock(.25), 29.1+k*.36)
s(whoosh(.3), 33.1, .6); s(boom(.6), 33.25); s(pop(.8), 36.3); steps(37.2, 38.0, .16, .4)
# 6 yugurish
steps(38.0, 44.2, .13, .36)
for t0 in (39.5, 40.8, 41.9, 42.8, 43.5): s(screech(.22), t0); s(whoosh(.3), t0+.05, .5)
for k in range(6): s(flap(.2), 38.7+k*.9)
s(thud(1., 60), 44.4); s(boing(.4), 44.45); s(steam(1.2, .25), 44.7)
# 7 choy
steps(46.0, 47.3, .3, .2); s(glass(.2), 48.0); s(glass(.25), 49.8); s(pop(.8), 50.4); s(glass(.35), 50.5); s(sweep(.6, 600, 1800, .18), 51.3)
# 8 raqs, internet
s(boom(.7), 53.0); s(pop(1.), 53.05); s(crackle(.35), 53.15); s(pop(1.), 55.5); s(crackle(.3), 55.6); s(pop(1.), 57.5); s(whoosh(.7), 56.6, .6)
for k in range(24): s(snap(.16), 53.4+k*.4)
s(knock(.5), 62.05); s(sweep(.5, 400, 1900, .2), 62.95)
for k in range(12): s(beep(.1), 64.15+k*.13)
s(boom(.7), 65.7); s(pop(1.), 65.65); s(crackle(.35), 65.75); s(drum_hit(1.), 66.6); s(screech(.35), 66.6); s(boing(.3), 67.4); s(boom(.5), 68.2)
for c in (1.55, 4.4, 8.0, 11.5, 15.0, 19.5, 24.2, 26.8, 29.0, 31.0, 34.8, 38.0, 46.0, 50.4, 58.7, 61.1, 63.9): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
