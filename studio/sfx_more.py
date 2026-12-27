# studio/sfx_more.py — звуки эпох, стройки и разрушения, рисуются кодом, без платных генераций. Проба всех: python3 studio/sfx_more.py проба.wav
#   from sfx_more import *   # внутри есть и всё из sfx_tech и lib/sfx
#   play('trebuchet')        # звук по имени модели или движения из библиотеки; play('fire', 4) — длинный, 4 секунды
#   auto(track_or_mix, 'sfx.json')  # события из сцены: window.SFX=[[секунда,'имя',громкость,пан,длина]], выгрузка: node tools/cap.js папка 270 sfx sfx.json
import json
from sfx_tech import *
import sfx_tech as X
def seq(d, ts, f):
    "разложить короткие звуки f(i) по временам ts"
    x = np.zeros(int((d+1.5)*SR))
    for i, a in enumerate(ts):
        if a < 0 or a > d: continue
        s = f(i); j = int(a*SR); s = s[:len(x)-j]; x[j:j+len(s)] += s
    return norm(x)
def ev(n, k): return noise(n)*np.exp(-tt(n)*k)
def sw(d, f0, f1, p=1.): y = tt(d); return 2*np.pi*np.cumsum(f0+(f1-f0)*(y/d)**p)/SR
def late(x, t): return np.pad(x, (int(t*SR), 0))
def bell(f, d=1.2, k=4, r=(1, 2.01, 2.76, 5.4)): y = tt(d); return sum(np.sin(2*np.pi*f*q*y)*np.exp(-y*(k+i*3))/(i+1) for i, q in enumerate(r))
# ---- средневековье
def sword_swing(): d = .32; y = tt(d); return fade(norm(bp(noise(d), 900, 5200)*np.sin(np.pi*y/d)**3+.12*np.sin(sw(d, 1800, 900))*np.sin(np.pi*y/d)**4), .01, .05)
def sword_clash(): return norm(pad2(.7*hpf(ev(.09, 60), 2500), bell(1730+R.uniform(-200, 200), .9, 6, (1, 1.47, 2.09, 2.56, 3.9)), .3*bell(3120, .5, 9)))
def shield_hit(): return norm(pad2(hit(120, .35, 4, .8), .35*bell(390, .4, 12, (1, 1.6, 2.4)), .4*lpf(ev(.12, 40), 2600)))
def bow_shot(): d = .22; y = tt(d); return norm(pad2(np.sin(2*np.pi*165*y+3*np.sin(2*np.pi*41*y))*np.exp(-y*26), late(.5*sword_swing(), .03)))
def arrow_hit(): d = .3; y = tt(d); return norm(pad2(hit(190, .16, 3, .9), .4*np.sin(2*np.pi*88*y+2*np.sin(2*np.pi*31*y))*np.exp(-y*13)))
def rope(d=.7): return fade(norm(bp(noise(d), 300, 1500)*np.clip(np.sin(sw(d, 14, 34)), 0, 1)**5), .03, .1)
def trebuchet(): return norm(pad2(.5*rope(.6), late(hit(62, .9, 4, .8), .5), late(.8*np.pad(sword_swing(), (0, 1)), .62), late(.35*rope(.8), .95)))
def ram(): return echo(norm(pad2(hit(58, .9, 4, .8), .4*lpf(ev(.3, 14), 1400), .2*bell(210, .7, 7))))
def gate(d=2.): return pad2(fade(norm(seq(d, np.arange(0, d, .11), lambda i: clank(1.5+.2*R.random())*.5)[:int(d*SR)]+.6*fade(np.sin(sw(d, 70, 48))*.5+lpf(noise(d), 260), .05, .1)), .02, .05), late(hit(50, .9, 4, .9), d-.05))
def gallop(d=2.): return seq(d, [b+o for b in np.arange(0, d, .46) for o in (0, .11, .22)], lambda i: hit(105+20*(i % 3), .16, 3, .8)*(1-.25*(i % 3)))[:int(d*SR)]
def march(d=3., per=.52): return seq(d, np.arange(.02, d, per), lambda i: seq(.1, R.uniform(0, .045, 9), lambda j: hit(R.uniform(80, 130), .13, 3, 1.)*R.uniform(.5, 1)))[:int(d*SR)]
def anvil(): return norm(pad2(bell(1180, 1.1, 5, (1, 2.32, 4.25)), .5*hit(160, .12, 3), .4*hpf(ev(.03, 120), 4000)))
def war_horn(d=1.9):
    y = tt(d); f = 116.5*(1+.06*np.minimum(0, y-.18)/.18+.006*np.sin(2*np.pi*5*y)*np.clip(y-.6, 0, 1)); p = 2*np.pi*np.cumsum(f)/SR
    return echo(fade(norm(lpf(sum(np.sin(p*k)/k**.7 for k in range(1, 12)), 900+500)*np.clip(y/.12, 0, 1)), .02, .35))
def war_drum(): return echo(norm(pad2(hit(74, .8, 5, .25), .3*lpf(ev(.06, 60), 1800))))
def fire(d=3.): return fade(norm(.55*lpf(noise(d), 420)*(1+.5*lpf(noise(d), 5)*18)+.3*hpf(lpf(noise(d), 1800), 300)*.4+1.3*seq(d, np.cumsum(R.exponential(.07, int(d*16))), lambda i: hpf(ev(.02, 260), 1400)*R.uniform(.1, 1))[:int(d*SR)]), .15, .3)
# ---- фронт
def rifle(): return echo(norm(pad2(1.4*np.tanh(4*bp(ev(.10, 45), 200, 4200)), .9*hit(130, .25, 4, .8), .35*lpf(ev(.9, 5), 900))), ((.21, .28), (.43, .14)))
def mgun(d=1.2, per=.095): return seq(d, np.arange(0, d, per), lambda i: pad2(np.tanh(3*bp(ev(.09, 42), 250, 5000)), .6*hit(120, .12, 3, .7))*R.uniform(.85, 1))
def reload(): return norm(pad2(.7*clank(2.4)[:int(.18*SR)], late(.8*clank(1.9)[:int(.2*SR)], .22), late(.25*hpf(ev(.12, 12), 2500), .08)))
def shell_fall(d=1.5): y = tt(d); return fade(norm(np.sin(sw(d, 1900, 520, 1.3))*(.25+.75*(y/d)**2)+.25*bp(noise(d), 500, 2400)*(y/d)), .1, .01)
def ricochet(): d = .6; y = tt(d); return norm(np.sin(sw(d, 3200, 900, .5)+2*np.sin(2*np.pi*38*y))*np.exp(-y*6)+.5*hpf(ev(d, 60), 2500))
def plane(d=3.): y = tt(d); u = (y-d/2)*3.4; f = 96*(1-.17*np.tanh(u)); p = 2*np.pi*np.cumsum(f)/SR; return fade(norm((np.tanh(1.6*(np.sin(p)+.6*np.sin(2*p)+.5*np.sin(3*p+1)))+.4*lpf(noise(d), 900))/(1+u*u*.55)), .2, .3)
def morse(s="... --- ..."): L = []; [L.append(np.sin(2*np.pi*720*tt(n))*np.minimum(1, np.minimum(tt(n), n-tt(n))*300)) if n > 0 else L.append(np.zeros(int(-n*SR))) for c in s for n in ({'.': (.07, -.06), '-': (.19, -.06), ' ': (-.14,)}[c])]; return np.concatenate(L)*.6
def tank(d=3., rpm=(28, 40, 40)): return norm(.8*X.engine(d, rpm)+.5*X.tracks(d))
# ---- море
def hull_creak(d=1.6): y = tt(d); f = 95+45*np.sin(2*np.pi*.7*y)+30*np.sin(2*np.pi*1.9*y+1); p = 2*np.pi*np.cumsum(f)/SR; return fade(norm(bp(np.sign(np.sin(p))*(.5+.5*np.sin(2*np.pi*11*y)), 180, 1500)*np.sin(np.pi*y/d)), .1, .2)
def sail(d=1.4): return seq(d, [0, .16, .33, .55, .83], lambda i: lpf(ev(.2, 16), 700)*(1-.15*i)+.3*sword_swing()[:int(.2*SR)])
def sonar(): return echo(norm(np.sin(2*np.pi*1480*tt(1.1))*np.exp(-tt(1.1)*4)), ((.4, .5), (.85, .3), (1.4, .15)), 3000)
def underwater(d=4.): y = tt(d); return fade(norm(lpf(noise(d), 180)*(1+.4*np.sin(2*np.pi*.3*y))+.25*seq(d, np.cumsum(R.exponential(.22, int(d*6))), lambda i: np.sin(sw(.08, R.uniform(300, 600), R.uniform(800, 1400)))*np.exp(-tt(.08)*30)*R.uniform(.2, 1))[:int(d*SR)]), .4, .5)
def foghorn(): return X.horn(2., (73, 110, 146))
def broadside(n=5): return seq(1.6, np.sort(R.uniform(0, .9, n)), lambda i: X.cannon()[:int(1.3*SR)])
# ---- подземелье
def drip(): d = .25; y = tt(d); return echo(norm(np.sin(sw(d, 700, 1900, .4))*np.exp(-y*26)), ((.13, .5), (.29, .32), (.47, .2), (.7, .1)), 4000)
def pump(d=3., per=.8): return norm(seq(d, np.arange(0, d, per), lambda i: pad2(.8*hit(66, .35, 4, .5), late(fade(hpf(lpf(noise(.32), 2600), 500), .06, .15)*.35, .3), late(.35*clank(.9)[:int(.25*SR)], .36)))[:int(d*SR)]+.25*lpf(noise(d), 300))
def genset(d=3.): return norm(X.engine(d, (24, 25, 25), 1100, .15)+.2*np.sin(2*np.pi*100*tt(d)))
def blast_door(): return echo(norm(pad2(.5*X.servo(.9, 120, 210), late(.6*X.grind(.8)*.5, .5), late(pad2(hit(44, 1.3, 4, .9), .5*metal(1.2, (120, 263, 541, 1130), 3)), 1.35))))
def minecart(d=2.5): return norm(X.grind(d)*.25+seq(d, [b+o for b in np.arange(0, d, .5) for o in (0, .1)], lambda i: clank(.7)[:int(.2*SR)])[:int(d*SR)]+.4*lpf(noise(d), 260))
def metro(d=4.): y = tt(d); e = np.exp(-((y-d*.55)/(d*.26))**2); return fade(norm((lpf(noise(d), 700)+.35*np.sin(sw(d, 380, 260))*lpf(noise(d), 30)*8+.7*seq(d, [b+o for b in np.arange(0, d, .62) for o in (0, .13)], lambda i: hit(85, .14, 3, .9))[:int(d*SR)])*(.08+e)), .1, .4)
def geiger(d=2., rate=22): return seq(d, np.cumsum(R.exponential(1/rate, int(d*rate*2))), lambda i: hpf(ev(.006, 700), 1500))[:int(d*SR)]
# ---- будущее
def plasma(): d = .5; y = tt(d); return norm(np.sin(sw(d, 1500, 130, .35)+3*np.sin(2*np.pi*70*y))*np.exp(-y*6)+.4*bp(ev(d, 11), 700, 3500)+.5*np.pad(hit(70, .3), (0, len(y)-int(.3*SR))))
def railgun(): return norm(pad2(.55*X.charge(.8), late(1.2*np.tanh(4*hpf(ev(.12, 40), 400)), .8), late(hit(46, 1.5, 4, .7), .8), late(.4*np.sin(sw(.9, 5200, 300, .4))*np.exp(-tt(.9)*4), .8)))
def shield_up(): d = 1.1; y = tt(d); return fade(norm(sum(np.sin(sw(d, f, f*1.5, .4)+i)*.4 for i, f in enumerate((110, 165, 221, 331)))*np.minimum(1, y*6)*(1+.4*np.sin(2*np.pi*13*y))+.25*hpf(noise(d), 4000)*np.exp(-y*5)), .02, .4)
def shield_ping(): return norm(bell(520, .9, 5, (1, 1.51, 2.7))*(1+.5*np.sin(2*np.pi*34*tt(.9)))+.3*np.pad(hpf(ev(.1, 40), 3000), (0, int(.9*SR)-int(.1*SR))))
def hover(d=3.): y = tt(d); f = 62+5*np.sin(2*np.pi*.6*y); p = 2*np.pi*np.cumsum(f)/SR; return fade(norm(np.sin(p)+.6*np.sin(2.01*p)+.35*np.sin(5.02*p)*(1+np.sin(2*np.pi*7*y))+.18*bp(noise(d), 800, 3000)), .3, .4)
def warp(): d = 1.8; y = tt(d); return norm(pad2(np.sin(sw(d, 60, 1400, 3))*(y/d)**2+.6*hpf(noise(d), 1200)*(y/d)**4, late(X.blast(1.8)*.9, d-.02)))
def ufo(d=3.): y = tt(d); p = 2*np.pi*np.cumsum(430+130*np.sin(2*np.pi*3.2*y))/SR; return fade(norm(np.sin(p)+.5*np.sin(1.5*p)+.6*np.sin(2*np.pi*55*y)), .3, .4)
def computer(d=1.): return seq(d, np.arange(0, d-.05, .075), lambda i: np.sin(2*np.pi*R.choice([880, 1175, 1320, 1760, 2093])*tt(.05))*np.minimum(1, np.minimum(tt(.05), .05-tt(.05))*400))[:int(d*SR)]*.6
def core_hum(d=3.): y = tt(d); return fade(norm(sum(np.sin(2*np.pi*f*y+i)/(i+1) for i, f in enumerate((50, 75, 100.6, 200.8, 301)))*(1+.3*np.sin(2*np.pi*1.4*y))), .3, .4)
def alien_talk(): return norm(np.concatenate([fade(np.sin(sw(q, *R.uniform(300, 1300, 2))+4*np.sin(2*np.pi*R.uniform(30, 90)*tt(q))), .01, .02) for q in R.uniform(.06, .16, 7)]))
# ---- стройка и разрушение (make.js)
def crack(): return norm(seq(.5, np.cumsum(R.exponential(.035, 14)), lambda i: 1.6*bp(ev(.03, 150), 400, 5000)*R.uniform(.3, 1)+.4*hit(150, .03, 1)[:int(.03*SR)])+0)
def collapse(d=3.): y = tt(d); n = int(d*SR); return norm(.8*lpf(noise(d), 240)*np.exp(-((y-d*.35)/(d*.3))**2)*3+.8*np.pad(X.rubble(d, 90), (0, n))[:n]+.8*np.pad(hit(42, 1.5, 4), (0, n))[:n])
def slice_metal(): return norm(pad2(.6*sword_swing(), late(np.sin(sw(.6, 4200, 2400))*np.exp(-tt(.6)*6)*.5+.6*hpf(ev(.6, 8), 3500), .1), late(.6*clank(.7), .5)))
def snap_in(): return norm(pad2(.8*hit(170, .1, 3, .6), .5*clank(2.2)[:int(.16*SR)], late(.4*bell(980, .3, 14), .03)))
def weld(d=1.5): y = tt(d); return fade(norm(bp(noise(d), 1400, 6500)*(.4+.6*(np.sin(2*np.pi*100*y) > 0))*(.6+.4*np.sign(lpf(noise(d), 12)))+.3*np.sin(2*np.pi*100*y)), .02, .06)
def hammer(): return norm(pad2(hit(210, .1, 3, .8), .4*bell(880, .25, 16, (1, 1.9, 3.1))))
def saw(d=1.2, per=.3): return norm(sum(np.pad(fade(bp(noise(.22), 900, 4200)*(1+.7*np.sin(2*np.pi*95*tt(.22))), .03, .05), (int(a*SR), max(0, int((d+.4)*SR)-int(a*SR)-int(.22*SR)))) for a in np.arange(0, d-.2, per)))
def sink(d=3.): y = tt(d); return fade(norm(lpf(noise(d), 380)*(.4+.6*y/d)+.7*seq(d, np.cumsum(R.exponential(.06, int(d*20))), lambda i: np.sin(sw(.1, R.uniform(120, 380), R.uniform(400, 900)))*np.exp(-tt(.1)*24)*R.uniform(.2, 1))[:int(d*SR)]), .1, .4)
def tread(d=2., per=.36, hard=.6): return seq(d, np.arange(.02, d, per), lambda i: hit(120, .1, 3, hard)+.25*np.pad(hpf(ev(.05, 50), 1500), (0, int(.1*SR)-int(.05*SR))))[:int(d*SR)]
def punch(): return norm(pad2(.4*sword_swing(), late(hit(95, .28, 4, 1.), .12)))
def gust(d=.7): y = tt(d); return fade(norm(bp(noise(d), 200, 1500)*np.sin(np.pi*y/d)**2), .02, .05)
# имя модели, движения, эффекта → звук. Второе число — длина по умолчанию (None — разовый)
L = {
 'slash sword': (sword_swing, None), 'clash block': (sword_clash, None), 'shield': (shield_hit, None), 'bow archer ballista': (bow_shot, None), 'arrow': (arrow_hit, None), 'trebuchet catapult mangonel': (trebuchet, None), 'ram': (ram, None), 'gate portcullis drawbridge': (gate, 2.),
 'horse ride charge': (gallop, 2.), 'march parade guard': (march, 3.), 'forge anvil smith': (anvil, None), 'warhorn': (war_horn, None), 'drum': (war_drum, None), 'fire vfire vblaze torch campfire brazier': (fire, 3.), 'aim rifle rifleman': (rifle, None), 'mgun machinegun nest': (mgun, 1.2), 'reload': (reload, None),
 'shellfall mortar': (shell_fall, 1.5), 'ricochet': (ricochet, None), 'plane fighter bomber': (plane, 3.), 'morse radio': (morse, None), 'tank panzer': (tank, 3.), 'howitzer cannon gun': (X.cannon, None), 'galleon creak ship': (hull_creak, 1.6), 'sail': (sail, 1.4), 'sonar submarine': (sonar, None), 'underwater dive': (underwater, 4.), 'lighthouse foghorn': (foghorn, None), 'broadside': (broadside, None),
 'drip cave': (drip, None), 'aquapump pump pumpjack': (pump, 3.), 'genset generator': (genset, 3.), 'blastdoor vault': (blast_door, None), 'minecart': (minecart, 2.5), 'metro train': (metro, 4.), 'geiger': (geiger, 2.), 'pistol blaster plasma trooper': (plasma, None), 'railgun': (railgun, None), 'domeshield': (shield_up, None), 'shieldping': (shield_ping, None),
 'hovertank hover drone': (hover, 3.), 'jumpgate warp teleport portal': (warp, None), 'ufo mothership': (ufo, 3.), 'holotable computer panel': (computer, 1.), 'core reactor': (core_hum, 3.), 'alien': (alien_talk, None), 'lasertower laser beam': (X.laser, None), 'mech tripod stomp': (X.stomp, None),
 'crack': (crack, None), 'collapse crumble quake': (collapse, 3.), 'slice': (slice_metal, None), 'assemble snap build': (snap_in, None), 'weld': (weld, 1.5), 'hammer': (hammer, None), 'saw': (saw, 1.2), 'sink': (sink, 3.), 'walk run crawl steps': (tread, 2.), 'punch kick': (punch, None), 'jump fall gust': (gust, None),
 'blast boom vblast explode nuke': (X.blast, None), 'smoke wind': (X.windy, 3.), 'water sea vsea waves': (X.waves, 4.), 'rain vwet': (X.rain, 3.), 'bolt thunder': (X.thunder, None), 'rocket flame': (X.rocket, 2.), 'debris rubble': (X.rubble, 2.5), 'siren': (X.siren2, 3.), 'horn': (X.horn, None), 'crane': (X.servo, .8), 'engine car': (X.engine, 2.)}
SOUND = {k: v for ks, v in L.items() for k in ks.split()}
def play(name, d=None):
    if name not in SOUND: raise KeyError(f'нет звука {name}; есть: {" ".join(sorted(SOUND))}')
    f, d0 = SOUND[name]; return f(d or d0) if d0 else f()
def auto(bus, path, g=1.):
    "разложить события сцены по дорожке: Track или Mix"
    E = json.load(open(path, encoding='utf-8'))
    for e in E:
        t, n, a, pan, d = (list(e)+[None]*5)[:5]; x = play(n, d)*(1. if a is None else a)*g
        bus.add(x, t, 1., pan or 0.) if hasattr(bus, 'add') else bus.sfx(x, t, 1.)
    return len(E)
if __name__ == "__main__":
    seen, L2 = set(), []
    for k, (f, d) in SOUND.items():
        if f in seen: continue
        seen.add(f); x = play(k); assert x.ndim == 1 and np.isfinite(x).all() and .05 < np.abs(x).max() < 4, k; L2.append((k, x))
    T = sum(len(x)/SR+.2 for _, x in L2); tr = Track(T+.5); a = 0
    for k, x in L2: tr.add(x, a, .7); print(f'{a:6.1f} {len(x)/SR:4.1f}с {k}'); a += len(x)/SR+.2
    tr.save(sys.argv[1]); print('звуков', len(L2))
