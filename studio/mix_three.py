#!/usr/bin/env python3
"""Звук пробы shows/three.js: python3 studio/mix_three.py out.wav. Образец, как класть звуки из sfx_tech.py на кадр."""
from sfx_tech import *
T = Track(15); cut = lambda x, d: fade(x[:int(d*SR)], .02, .12)
# робот: шаги совпадают с ногами (путь 3 м/с, шаг 3.4 м на две ноги)
T.add(rain(5.3), 0, .16); T.add(cut(engine(5.3, (26, 30, 34)), 5.25), 0, .16)
for i in range(1, 11):
    t = i*1.7/3-.6
    if 0 <= t < 5.1: g = .45+.5*max(0, 1-abs(t-2.9)/2.6); T.add(stomp(50), t, g, -.25 if i % 2 else .25); T.add(servo(.38, 210, 420), t+.12, .10, .25 if i % 2 else -.25)
T.add(charge(1.5), 3.5, .14, .3); T.add(horn(.8, (92, 116, 138)), 4.25, .30)
# корабль
T.add(cut(waves(5), 4.9), 5.2, .50); T.add(rain(4.9), 5.2, .14); T.add(windy(4.9), 5.2, .20); T.add(horn(1.5), 5.45, .34, -.1)
T.add(thunder()[:int(2.8*SR)], 7.0, .55, -.4); T.add(cannon()[:int(2.0*SR)], 7.95, .95, .25); T.add(cut(thunder(), 1.1), 8.9, .40, -.5)
# ракета
T.add(clank(.8), 10.15, .30, -.3); T.add(servo(.7, 160, 260), 10.2, .14, -.3); T.add(siren2(.9), 10.0, .08); T.add(cut(windy(1.2, 500), 1.1), 10, .14)
T.add(blast(), 10.9, .75); T.add(rocket(4.1), 10.9, .85)
T.save(sys.argv[1])
