#!/usr/bin/env python3
# python3 pizza2/mix.py <папка с voice.mp3 и music.mp3> mix.wav
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H+'/../lib', H+'/../studio']
from sfx_game import *
from sfx import Words, Mix
W = Words(__file__); T = {}
for k in 'OUT:вон RENT:берёшь STOVE:печь CASH:кассу TAB:сколачиваешь SMOKE:кухня HOOD:вешаешь FAN:вентилятор ORD:заказов MON:ставишь TAP:нажал KIT:сразу MIX:ставишь SPIR:спираль SOUR:тесто COLD:собираешь DEG:четыре PRESS:ставишь HIT:удар BREAK:разбираешь STONE:строишь ROT:вращающимся S90:девяносто CONV:протягиваешь SAUCE:соус CHEESE:сыр SAL:колбасу HOT:печи ROB:ставишь P1:одной COOL:готовые LOCK:строишь CODE:ввёл DOOR:дверца JAM:курьеры CUT:режешь LIFT:лифт PAD:площадку UP:коробка GRAB:дрон DOWN:спускает LOW:дроны STAT:ставишь SWAP:меняет FLY:дрон BLINK:свет HOLD:держится C1:пресс C2:печь C3:роботы C4:сорок DARK:напротив OLD:старый YOU:нажимаешь NOB:никто'.split(): a, b = k.split(':'); T[a] = W.wt(b)
two = lambda x: np.stack([x, x], 1) if x.ndim == 1 else (x if x.shape[1] == 2 else x.T)
bus = Mix(sys.argv[1], round(W.end+2, 1), W.end); s = lambda n, t, g=.6, d=None: bus.sfx(two(play(n, d) if isinstance(n, str) else n)*g, max(0, t)); A = T
s(gust(.6), .1, .7); s(punch(), .7, .8)
s(creak(.6), A['RENT']+1.1, .4); s(slam(), A['STOVE']-.6, .4); s(coin(), A['CASH']+.3, .6)
def work(a, b, g=.45):
    for i, x in enumerate(np.arange(a, b, .27)): s([hammer, snap_in][i % 2](), x, g)
for a, b in (('CASH', 'CASH'), ('TAB', 'TAB'), ('HOOD', 'FAN'), ('MON', 'TAP'), ('MIX', 'SPIR'), ('COLD', 'DEG'), ('PRESS', 'HIT'), ('STONE', 'ROT'), ('CONV', 'SAUCE'), ('ROB', 'P1'), ('LOCK', 'CODE'), ('STAT', 'SWAP')): work(A[a]+.05, max(A[a]+.7, A[b]-.35))
s('steam' if 0 else fire(1.6), A['SMOKE']-1, .3); s(X.windy(2.2), A['FAN']+.3, .6); s(paper(), A['ORD'], .5); s(paper(), A['ORD']+.7, .5); s(ui_click(), A['TAP']+.2, .8)
for i in range(4): s(pickup(), A['KIT']+.1+i*.22, .45)
s(X.servo(2.2, 90, 95), A['SPIR'], .35); s(core_hum(2.2), A['DEG'], .3); s(quest_done(), A['DEG']+.8, .25)
s(ram(), A['HIT']+.02, 1.); s(fireball()[:int(.6*SR)], A['HIT'], .3); s(collapse(1.2), A['BREAK'], .6); s(fire(5.), A['ROT']-.3, .5); s(level_up(), A['S90'], .4)
s(X.servo(3.6, 60, 62), A['SAUCE']-.3, .22); s(drink(), A['SAUCE'], .5); s(paper(), A['CHEESE'], .5); s(saw(1.1), A['SAL'], .35)
for i in range(3): s(X.servo(.5, 240, 420), A['P1']-.05+i*.75, .4)
for i in range(4): s(typing(.1)[:int(.1*SR)], A['CODE']+i*.12, .8)
s(ui_open(), A['DOOR']+.05, .6); s(pickup(), A['DOOR']+.4, .5)
for i in range(3): s(car_horn(.35+.1*i), A['JAM']+i*.42, .28)
s(saw(1.), A['CUT'], .5); s(slam(), A['LIFT']-.12, .5); work(A['PAD']-.1, A['UP']-.2); s(elevator()[:int(1.3*SR)], A['UP'], .5); s(hover(3.2), A['GRAB']-.4, .4); s(snap_in(), A['GRAB']+.2, .6); s(quest_done(), A['LOW']-.6, .4)
s(ui_error(), A['LOW']+.3, .4); s(X.servo(.7, 200, 360), A['SWAP']-.4, .45); s(snap_in(), A['SWAP']+.05, .7); s(shield_up(), A['SWAP']+.3, .3); s(hover(1.6), A['FLY'], .45)
for i in range(3): s(X.lamp(), A['BLINK']+.1+i*.35, .35)
s(ram(), A['C1'], .8); s(ram(), A['C1']+.62, .6); s(fire(1.2), A['C2'], .5); s(X.servo(.6, 240, 420), A['C3'], .5); s(hover(3.), A['C4']-.3, .5); s(warp()[:int(1.8*SR)], A['C4']-.6, .3); s(win(), A['C4'], .3)
s(X.lamp(), A['DARK']+.85, .8); s(tread(1.4), A['OLD'], .4); s(ui_click(), A['YOU']+.42, 1.); s(ram(), A['NOB']-.53, 1.1); s(X.windy(.5), A['NOB']-.45, .4)
bus.write(sys.argv[2])
