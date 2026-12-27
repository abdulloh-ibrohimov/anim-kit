# studio/sfx_game.py — звуки игр: зомби, меню, добыча, магия, город, выживание. Рисуются кодом, без платных генераций.
#   from sfx_game import *      # внутри всё из sfx_more, sfx_tech и lib/sfx
#   play('zombie_groan')        # имя звука, эффекта или движения; проба всех: python3 studio/sfx_game.py папка
from sfx_more import *
import sfx_more as Y

def _m(f): return lambda *a, **k: (lambda x: x if x.ndim == 1 else x.mean(axis=int(np.argmin(x.shape))))(np.asarray(f(*a, **k)))
sweep, creak, crunch, glass, zap = map(_m, (sweep, creak, crunch, glass, zap))

def _trim(x): k = np.nonzero(np.abs(x) > 2e-3)[0]; return x[:min(len(x), k[-1]+int(.03*SR))] if len(k) else x

def tone(f, d, k=6, h=(1, .4, .2)): y = tt(d); return sum(a*np.sin(2*np.pi*f*(i+1)*y) for i, a in enumerate(h))*np.exp(-y*k)
def notes(fs, step=.08, d=.35, k=9, h=(1, .3, .15)): return norm(pad2(*[late(tone(f, d, k, h), i*step) for i, f in enumerate(fs)]))
def voice(d, f, form=((650, 90, 1.), (1080, 120, .6), (2500, 200, .25)), rough=.4, breath=.3):
    "горло: основной тон f(массив или число), форманты, хрип"
    n = int(d*SR); y = tt(d); f = np.broadcast_to(np.asarray(f, float), (n,)); f = f*(1+.05*rough*lpf(noise(d), 40)*8)
    p = np.cumsum(f)/SR; s = 2*(p % 1)-1; s = s*(1+rough*np.sign(np.sin(2*np.pi*p*.5)))+breath*noise(d)*.6
    return norm(np.tanh(1.6*norm(sum(a*bp(s, c-w, c+w) for c, w, a in form))))
def env(x, a=.08, r=.25): n = len(x); return x*np.minimum(1, np.arange(n)/(a*SR))*np.minimum(1, (n-np.arange(n))/(r*SR))
AH = ((700, 130, 1.), (1100, 150, .7), (2400, 250, .3)); OH = ((430, 90, 1.), (800, 110, .6), (2300, 200, .15)); EH = ((520, 90, 1.), (1750, 200, .5), (2600, 250, .3)); EE = ((900, 200, 1.), (2300, 350, .9), (3400, 400, .6))
# ---- зомби
def zombie_groan(d=1.7): y = tt(d); return env(voice(d, 88+22*np.sin(np.pi*y/d)-10*y, OH, .8, .5), .25, .5)
def zombie_growl(d=1.1): y = tt(d); return env(voice(d, 70+18*np.sin(2*np.pi*3*y), AH, 1.2, .8)*(.6+.4*np.sin(2*np.pi*27*y)), .06, .3)
def zombie_attack(d=.65): y = tt(d); return env(voice(d, 130+120*np.exp(-y*6), AH, 1.1, .7), .03, .2)
def zombie_scream(d=1.9): y = tt(d); f = 520+260*np.minimum(1, y*4)-120*y+45*np.sin(2*np.pi*13*y); return echo(env(norm(voice(d, f, EE, .9, .5)+.5*voice(d, f*1.51, EE, .9, .4)), .07, .5))
def zombie_hurt(d=.4): y = tt(d); return env(voice(d, 170-140*y, EH, .9, .5), .01, .15)
def zombie_die(d=1.5): y = tt(d); return pad2(env(voice(d, 150*np.exp(-y*1.1)+30, OH, 1.2, .7), .02, .8), late(.6*hit(80, .4, 4, .7), 1.1))
def brute_roar(d=2.): y = tt(d); return echo(env(norm(voice(d, 58+26*np.sin(np.pi*y/d), OH, 1.3, .7)+.7*voice(d, 29+13*np.sin(np.pi*y/d), OH, 1.3, .7)), .12, .6))
def horde(d=4.): return fade(seq(d, np.sort(R.uniform(0, d-.6, 16)), lambda i: R.uniform(.25, .9)*[zombie_groan, zombie_growl, zombie_hurt][i % 3]())[:int(d*SR)], .4, .6)
def bite(): return norm(pad2(.7*bp(ev(.09, 50), 300, 2600), late(crack()[:int(.3*SR)], .05), late(.5*lpf(ev(.25, 12), 900), .1)))
def door_pound(n=3): return seq(n*.42, np.arange(n)*.42, lambda i: norm(pad2(hit(78, .35, 4, .9), .4*bp(ev(.18, 20), 180, 900), .2*bell(310, .2, 18))))
def dig_out(d=1.6): return fade(seq(d, np.cumsum(R.exponential(.05, 30)), lambda i: lpf(ev(.14, 24), 1500)*R.uniform(.3, 1.))[:int(d*SR)], .1, .4)
# ---- меню и плашки
def ui_click(): return norm(pad2(.8*bp(ev(.02, 260), 1200, 6000), .4*tone(1500, .05, 60)))
def ui_hover(): return norm(tone(1900, .05, 70, (1, .1)))*.6
def ui_back(): return notes((760, 540), .06, .12, 26)
def ui_error(): return norm(pad2(np.sign(tone(150, .13, 3, (1,)))*.5, late(np.sign(tone(130, .2, 6, (1,)))*.5, .15)))*.8
def ui_open(): return norm(pad2(.5*gust(.25), notes((520, 780, 1040), .035, .2, 16)))
def typing(d=1.2): return seq(d, np.arange(0, d, .055), lambda i: tone(620+90*(i % 3), .03, 80, (1, .5))*R.uniform(.5, 1.))
def quest_new(): return echo(notes((392, 523, 659, 784), .11, .7, 4.5))
def quest_done(): return echo(notes((523, 659, 784, 1047, 1319), .09, .9, 4))
def level_up(): return echo(norm(pad2(notes((392, 494, 587, 784, 988, 1175), .07, 1.2, 3), late(.5*np.pad(hpf(ev(1.2, 3.2), 5000), (0, 1)), .35), .5*sweep(.45, 200, 1600))))
def achievement(): return echo(notes((659, 659, 988, 1319), .12, .9, 4, (1, .5, .3, .2)))
def countdown(): return pad2(*[late(tone(660, .16, 14), i) for i in range(3)], late(tone(1320, .7, 5), 3))
def combo(n=3): return notes([523*2**(i/6) for i in range(n+2)], .05, .25, 12)
def win(): return echo(norm(pad2(*[late(sum(tone(f, d, 2.4, (1, .6, .4, .25)) for f in c), t) for t, d, c in ((0, .3, (392, 494, 587)), (.2, .3, (392, 494, 587)), (.4, 2., (523, 659, 784, 1047)))], late(.6*war_drum(), .4))))
def lose(): return echo(norm(pad2(*[late(sum(tone(f, 1.1, 2.6, (1, .6, .4)) for f in c), i*.42) for i, c in enumerate(((392, 466), (349, 415), (311, 370), (233, 277, 116)))])))
def heartbeat(d=3., per=.85): return seq(d, [b+o for b in np.arange(0, d, per) for o in (0, .2)], lambda i: hit(52, .3, 3, .05)*(1 if i % 2 == 0 else .7))
# ---- добыча
def coin(): return norm(pad2(tone(1568, .08, 20, (1, .5, .3)), late(tone(2093, .5, 8, (1, .5, .3)), .06)))
def coins(n=9): return seq(.9, np.sort(R.uniform(0, .75, n)), lambda i: bell(R.uniform(2300, 3400), .25, 14, (1, 1.48, 2.3))*R.uniform(.4, 1.))
def pickup(): return notes((660, 990), .06, .22, 14)
def rare_drop(): return echo(norm(pad2(.6*sweep(.5, 300, 2400), late(notes((784, 988, 1175, 1568), .06, 1., 4), .3), late(.4*hpf(ev(1., 4), 6000), .35))))
def chest_open(): return pad2(.7*creak(.7), late(.6*clank(1.8), .05), late(.8*rare_drop(), .55))
def eat(): return seq(1., (0, .27, .55), lambda i: .9*crunch()[:int(.22*SR)])
def drink(): return seq(1.2, (0, .24, .48, .74), lambda i: norm(np.sin(sw(.14, 260, 520, .6))*np.exp(-tt(.14)*14)+.3*lpf(ev(.14, 20), 900)))
def craft(): return pad2(hammer(), late(hammer(), .28), late(.8*snap_in(), .58), late(.5*pickup(), .75))
def zip_bag(): d = .5; y = tt(d); return fade(norm(bp(noise(d), 1500, 6000)*(.5+.5*np.sign(np.sin(sw(d, 60, 140))))*(.4+.6*y/d)), .02, .05)
def paper(): return fade(norm(seq(.5, np.sort(R.uniform(0, .4, 16)), lambda i: hpf(ev(.04, 70), 1800)*R.uniform(.3, 1.))), .01, .1)
# ---- магия и бой
def cast(d=.9): y = tt(d); return fade(norm(sum(np.sin(sw(d, f, f*2.2, 1.6)+i)*.5 for i, f in enumerate((220, 331, 442)))*(y/d)+.4*hpf(noise(d), 3000)*(y/d)**2), .05, .08)
def fireball(): return norm(pad2(.8*lpf(ev(.5, 6), 1400)*1., late(.9*blast(1.6), .45), .4*gust(.5)))
def ice_spikes(): return norm(seq(1., np.linspace(0, .55, 13), lambda i: pad2(bell(R.uniform(1700, 3600), .22, 18, (1, 1.7, 2.9))*.6, hpf(ev(.05, 80), 2500))))
def ice_shatter(): return norm(pad2(hit(140, .15, 3, .9), .7*glass(), late(seq(.7, np.sort(R.uniform(0, .5, 18)), lambda i: bell(R.uniform(2400, 5200), .16, 24)*.4), .03)))
def lightning(): return norm(pad2(np.tanh(4*hpf(ev(.16, 26), 500)), .6*zap(.5), late(.7*hit(50, 1.2, 5, 1.), .02)))
def heal(): return echo(norm(pad2(*[late(tone(f, 1.1, 3.4, (1, .15, .08)), i*.10) for i, f in enumerate((523, 659, 784, 1047, 1319))])+0))
def poison(d=2.): return fade(norm(seq(d, np.cumsum(R.exponential(.09, 28)), lambda i: np.sin(sw(.13, R.uniform(150, 260), R.uniform(380, 640), .7))*np.exp(-tt(.13)*18))[:int(d*SR)]+.12*hpf(noise(d), 3500)), .1, .3)
def dark_magic(d=2.): y = tt(d); return echo(fade(norm(sum(np.sin(2*np.pi*f*y+3*np.sin(2*np.pi*(1.3+i*.4)*y)) for i, f in enumerate((55, 58, 82.6, 110)))+.5*lpf(noise(d), 500)*(1+np.sin(2*np.pi*2*y))), .3, .5))
def buff(): return echo(notes((440, 554, 659, 880), .05, .5, 7))
def debuff(): return echo(notes((440, 370, 311, 220), .07, .5, 7))
def stun(): d = 1.; y = tt(d); return fade(norm(bell(1300, d, 3)*(1+.6*np.sin(2*np.pi*7*y))), .005, .2)
def dash(): return norm(pad2(gust(.28), .5*sword_swing()))
def crit(): return norm(pad2(punch(), late(.7*sword_clash(), .06), late(.5*tone(1760, .3, 10), .06)))
def slam(): return norm(pad2(1.2*hit(44, 1.2, 5, .9), late(.5*rubble(1.2, 24), .05), .5*lpf(ev(.4, 9), 1600)))
def dissolve(d=1.6): y = tt(d); return fade(norm(hpf(noise(d), 2500)*np.sin(np.pi*y/d)**2*.6+.6*fire(d)[:len(y)]+.3*np.sin(sw(d, 700, 120))), .05, .4)
def summon(d=2.2): return norm(pad2(dark_magic(d), late(.9*slam(), d-.5)))
# ---- город и выживание
def crosswalk(d=2.): return seq(d, np.arange(0, d, .25), lambda i: tone(1000, .07, 20))
def car_pass(d=2.2): y = tt(d); u = (y-d/2)*3.2; f = 85*(1-.13*np.tanh(u)); return fade(norm((.7*lpf(noise(d), 900)+.6*signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*.6)*np.exp(-u*u*.45)), .1, .2)
def car_horn(d=.7): y = tt(d); return fade(norm(sum(signal.sawtooth(2*np.pi*f*y)*.4 for f in (349, 440))), .01, .04)
def car_alarm(d=2.4): y = tt(d); return fade(norm(np.sign(np.sin(sw(d, 0, 0)+2*np.pi*np.cumsum(np.where((y*2) % 1 < .5, 900, 650))/SR))*.5), .01, .05)
def car_start(): return norm(pad2(seq(.9, np.arange(0, .8, .13), lambda i: hit(90, .12, 3, .8)), late(X.engine(1.6, (14, 34, 26)), .8)))
def flamethrower(d=2.): y = tt(d); return fade(norm(lpf(noise(d), 1600)*(1+.3*np.sin(2*np.pi*17*y))+.5*hpf(noise(d), 2800)), .08, .3)
def crane(d=2.): return norm(.6*X.servo(d, 90, 130)+.3*creak(d)[:int(d*SR)]) if len(creak(d)) >= int(d*SR) else X.servo(d, 90, 130)
def crowd_street(d=4.): return fade(norm(seq(d, np.sort(R.uniform(0, d-.5, 26)), lambda i: .35*voice(R.uniform(.15, .4), R.uniform(110, 230), [AH, OH, EH][i % 3], .1, .1)*.5)[:int(d*SR)]+.5*lpf(noise(d), 350)), .3, .5)
def radio(d=2.): y = tt(d); return fade(norm(bp(noise(d), 700, 3200)*(.35+.65*(lpf(noise(d), 6)*12 > 0))+.4*np.sin(2*np.pi*(1200+500*np.sin(2*np.pi*.7*y))*y)*(np.sin(2*np.pi*1.3*y) > .6)), .02, .1)
def night(d=4.): y = tt(d); return fade(norm(.35*lpf(noise(d), 400)+seq(d, np.arange(.2, d, .62), lambda i: seq(.2, np.arange(4)*.04, lambda j: tone(4300, .03, 60, (1,)))*.35)[:int(d*SR)]), .4, .5)
def drone(d=4.): y = tt(d); return fade(norm(sum(np.sin(2*np.pi*f*y+1.5*np.sin(2*np.pi*.13*(i+1)*y)) for i, f in enumerate((41.2, 43.6, 61.7, 65.4)))+.5*lpf(noise(d), 180)*(1+.6*np.sin(2*np.pi*.21*y))), .8, 1.)
def parachute(): return norm(pad2(1.*lpf(ev(.35, 12), 900), late(sail(1.), .1)))
def metal_door(): return echo(norm(pad2(.6*creak(.8), late(pad2(hit(60, .9, 4, .8), .4*bell(220, .8, 6, (1, 1.6, 2.7))), .75))))
def elevator(): return pad2(.5*X.servo(1.4, 110, 140), late(notes((988, 784), .22, .8, 4), 1.4))

NAMES = [n for n, f in list(globals().items()) if callable(f) and getattr(f, '__module__', '') == __name__ and n not in 'tone notes voice env play _m _trim sweep creak crunch glass zap'.split()]
ALIAS = dict(zrun='zombie_growl', zlunge='zombie_attack', zscream='zombie_scream', zslam='slam', zpound='door_pound', zrise='dig_out', zeat='bite', zidle='zombie_groan', zcrawl='zombie_growl', zhorde='horde', pslash='sword_swing', pheal='heal', plevel='level_up', pfireball='fireball', pice='ice_spikes', pchain='lightning', ppoison='poison', pslam='slam', pshoot='rifle', pdash='dash', pcoins='coins', psummon='summon', pvortex='dark_magic', pdissolve='dissolve', lootcrate='chest_open', airdrop='parachute', safebox='metal_door', barrelfire='fire', trafficlight='crosswalk', w_muscle='car_start', t_build='crane')
_play0 = Y.play
def play(name, d=None):
    "звук по имени; сначала игровые, потом всё из sfx_more"
    f = globals().get(ALIAS.get(name, name))
    if callable(f) and (name in ALIAS or name in NAMES): return _trim(f(d) if d and 'd' in f.__code__.co_varnames[:f.__code__.co_argcount] else f())
    return _play0(name, d)
Y.play = play  # auto() из sfx_more тоже знает игровые звуки
if __name__ == "__main__":
    import sys, os; from scipy.io import wavfile
    o = sys.argv[1] if len(sys.argv) > 1 else 'sfx_game_out'; os.makedirs(o, exist_ok=True); bad = 0
    for n in NAMES:
        try: x = play(n)
        except Exception as e: print('ПЛОХО', n, str(e)[:90]); bad += 1; continue
        p = np.abs(x).max(); ok = np.isfinite(x).all() and .3 < p <= 1.6 and len(x) > 500; bad += not ok
        wavfile.write(f'{o}/{n}.wav', SR, (np.clip(x/max(1, p), -1, 1)*32000).astype(np.int16)); print(('ok  ' if ok else 'ПЛОХО ')+f'{n} {len(x)/SR:.2f}s пик {p:.2f}')
    for a in ALIAS:
        try: play(a)
        except Exception as e: print('ПЛОХО имя', a, str(e)[:90])
    print('звуков', len(NAMES), 'плохих', bad)
