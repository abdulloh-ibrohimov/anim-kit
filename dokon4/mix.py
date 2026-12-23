#!/usr/bin/env python3
# «Do'kon» 4-qism: ovoz + musiqa + SFX. python3 mix.py <voice.mp3, music.mp3 papkasi> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
D = os.path.dirname(os.path.abspath(__file__)); js = open(os.path.join(D, "lines.js")).read()
L = json.loads(re.search(r"LINES=(\{.*?\});", js).group(1)); TOTAL = 70.0
W = Words(__file__); bus = Mix(sys.argv[1], TOTAL, W.end, under_db=-15.5)
s = lambda x, t, g=1.: bus.sfx(x, t, g)
def steps(a, b, per, g):
    t = a
    while t < b: s(knock(g), t); t += per
# 1 pashsha
s(motor(.95, 210, 235, .22), .05); s(whoosh(.35), .95, .7); s(thud(.9, 110), 1.18); s(boing(.35), 1.25); s(motor(.7, 230, 200, .16), 1.75); s(motor(.5, 200, 240, .12), 4.7)
for k in range(4): s(pop(.35), 5.8+k*.35)
# 2 hamma orqaga
s(drum_hit(.6), 8.45); steps(8.5, 8.75, .06, .5); s(thud(.6, 80), 8.72); s(boing(.35), 9.2); s(pop(.9), 11.7); s(whoosh(.35), 12.2, .5); s(boing(.4), 12.5)
# 3 niqob
for t0 in (13.95, 14.95, 15.95): s(whoosh(.35), t0-.05, .6); s(pop(1.), t0+.22)
s(glass(.18), 16.75); steps(19.4, 21.3, .29, .3); s(boing(.35), 22.7); s(thud(.4, 120), 23.7)
# 4 raqib ichida
steps(25.0, 27.9, .27, .3); s(glass(.2), 25.1)
for t0 in (28.15, 29.25, 30.45): s(pop(.8), t0+.05)
s(knock(.35), 32.4); s(glass(.2), 32.55); s(drum_hit(.7), 34.75)
# 5 Aziz
s(creak(.4, .4), 37.05); s(thud(.8, 80), 37.3); steps(37.4, 38.4, .22, .4); s(sweep(.45, 1300, 300, .3), 40.95); s(pop(.8), 41.3)
s(thud(.9, 60), 42.95); s(knock(.5), 43.02)
# 6 chiroq o'chdi
s(knock(.9), 47.6); s(sweep(.7, 400, 60, .5), 47.6); s(clang(.4), 48.7); s(boom(.5), 48.72)
for k in range(7): s(knock(.45), 49.15+k*.4)
s(glass(.25), 52.0); s(whoosh(.3), 59.75, .5); s(glass(.35), 60.0); s(boom(.8), 62.02); s(clang(.35), 62.05)
# 7 final
s(boing(.35), 64.3); s(pop(.9), 64.35); s(pop(.8), 66.85); s(boom(.7), 68.4)
for c in (5.4, 7.5, 13.5, 19.4, 25.0, 28.0, 31.6, 37.0, 42.8, 56.6, 58.4, 64.1): s(whoosh(.4), c-.25, .35)
bus.write(sys.argv[2])
