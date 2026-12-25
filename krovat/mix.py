#!/usr/bin/env python3
# «Тварь под кроватью»: голос + музыка + SFX. python3 krovat/mix.py <папка с voice.mp3, m.mp3> mix.wav
import sys, os, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
import scipy.io.wavfile as wf
W = Words(__file__); D = sys.argv[1]
# времена печатает scene.js строкой «T {...}»
T_ = dict(TVA=2.05,PIL=4.8,NET=7.19,DROP=8.99,PER=10.85,VYK=12.73,VYE=13.97,ZAS=15.62,SRY=17.23,SHT=17.89,TOR=19.43,TOE=20.51,VYN=21.56,GOL=23.2,SOR=24.34,EJ=27.5,EJE=29,PRI=31.38,SVO=33.2,SVE=34.41,UEZ=37.28,STO=39.13,STE=40.58,TAE=44.04,FUH=45.55,KOS=47.25,POL=49.35,DAK=53.91,DAE=54.8,SDA=56.76,TUT=59.35,DOE=61.12,EST=61.73,GDE=63.55,ISE=64.94,EEE=70.7,TAM=72.09,LAND=14.29,BELL=29.83,OPEN=30.93,KNO=52.56,GRAB=69.64,STEP=66.48,SITD=67.83,LOOP=74.06)
class A: pass
t = A(); t.__dict__.update(T_); TOTAL = 75.23; rng = np.random.default_rng(5)
raw = load(D+"/m.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    n = int((b-a)*SR); i = int(src*SR); x = raw[i:i+n].copy(); n = len(x); e = np.ones(n); f = int(fi*SR); q = int(fo*SR); e[:f] = np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M[j:j+m] += (x*e[:, None])[:m]*g
# удар → пиццикато-марш, обрыв на «Ей негде спрятаться» → туба с кроватью → пустыня → космос, обрыв на стуке → тишина под «до тебя доходит» → визг → пусто под шёпот → точка
seg(0, 0, 4.6, .01, .8, 1.1); seg(5, 4.45, t.EJ-.35, .3, .06); seg(23.4, t.OPEN+.1, t.UEZ-.05, .05, .4); seg(29.6, t.UEZ-.15, t.KOS-.05, .3, .5, .95); seg(42.1, t.KOS-.12, t.KNO-.1, .05, .06, 1.05); seg(53, t.DAK-.1, t.SDA-.05, .02, .6, .9)
seg(59.4, t.SDA-.1, 63.2, .4, .9, 2.6); seg(66-(t.GRAB-62.5), 62.5, t.GRAB, .7, .02, 3.2); seg(66.05, t.GRAB, t.EEE+.35, .01, .5, 1.05); seg(75.0, t.LOOP-.02, TOTAL, .01, .15, 1.0)
wf.write(D+"/music.wav", SR, (np.clip(M, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13, gap_db=6, end_db=6)
s = lambda x, a: bus.sfx(x if x.ndim == 2 else np.stack([x, x], 1), a)
T1 = lambda d: np.arange(int(d*SR))/SR
def drag(d, g=.3): x = lpf(hpf(rng.standard_normal(int(d*SR)), 250), 1500); y = T1(d); return x*g*(.45+.55*np.abs(np.sin(np.pi*y/.33)))*np.minimum(1, np.minimum(y, d-y)*8)
def ding(g=.5):
    y = T1(1.3); o = np.zeros(len(y))
    for f, a in ((660, 0), (523, .42)):
        z = np.maximum(0, y-a); o += (y >= a)*np.exp(-z*4.2)*(np.sin(2*np.pi*f*z)+.45*np.sin(2*np.pi*2*f*z)+.2*np.sin(2*np.pi*3.01*f*z))
    return o*g
def saw(g=.35): d = .19; x = hpf(lpf(rng.standard_normal(int(d*SR)), 5200), 900); y = T1(d); return x*g*np.sin(np.pi*y/d)**.7*(.6+.4*np.sign(np.sin(2*np.pi*90*y)))
def ring(g=.2): y = T1(.8); return g*np.sin(2*np.pi*2100*y)*np.exp(-y*6)
# 1 нога
s(boom(1.0), 0); s(whoosh(.2, .8), 0); s(screech(.5), .0); s(growl(.9, .9), .1); s(thud(.9, 70), .14); s(creak(.4, .5), .5); s(growl(2.4, .25), 1.9)
for i in range(5): s(drag(.34, .3), t.TVA-.1+i*.51); s(thud(.45, 80), t.TVA+i*.51)
# 2 ножки
for i in range(11): s(saw(), t.PIL-.1+i*.209)
s(boom(.9), t.DROP); s(crunch(1.0), t.DROP); s(thud(1.3, 50), t.DROP); s(creak(.5, .4), t.DROP+.2)
s(drag(1.2, .4), t.DROP+.45); s(growl(.9, .5), t.DROP+.6)
# 3 шкаф
s(creak(.5, .8), t.PER-.05); s(creak(.6, .9), t.PER+.95); s(knock(.8), t.PER+1.55); s(glass(1.3), t.VYK+.62); s(crunch(.6), t.VYK+.62); s(whoosh(.7, .8), t.VYE-.6); s(boom(1.0), t.LAND); s(crunch(1.5), t.LAND); s(thud(1.4, 50), t.LAND); s(creak(.5, .9), t.LAND+.4); s(pop(.6), t.LAND+.85)
# 4 штора и торшер
s(creak(.6, .3), t.ZAS+.3); s(whoosh(.35, .9), t.SHT+.08); s(clang(.25), t.SHT+.12); s(pop(.6), t.SHT+.3); s(zap(.15, .2), t.SHT+.32); s(snap(.5), t.TOR+.5); s(snap(.5), t.TOR+1.0); s(whoosh(.45, 1.0), t.TOE+.03); s(crunch(.7), t.TOE+.45); s(glass(.5), t.TOE+.45)
# 5 пусто
for i, d in enumerate((.15, .30, .55, .75, .98)): s(whoosh(.32, .7), t.VYN+.1+d); s(crunch(.45), t.VYN+.45+d)
for i in range(4): s(clang(.25), t.SOR+.02+i*.27); s(thud(.8, 60), t.SOR+.02+i*.27)
s(rumble(.6, .25), t.SOR+1.0)
# 6 звонок
s(ding(.6), t.BELL); s(creak(.6, .8), t.OPEN); s(wind(1.2, .2), t.OPEN)
for i in range(5): s(drag(.17, .5), t.PRI+.78+i*.21)
for i in range(5): s(thud(.55, 75), t.SVO-.4+i*.26)
s(thud(1.3, 55), t.SVE+.40); s(clang(.4), t.SVE+.41); s(creak(.4, .4), t.SVE+.5); s(drag(.8, .35), t.SVE+.7); s(pop(.3), t.SVE+1.75)
# 7 пустыня
s(wind(10, .22), t.UEZ-.1)
for i in range(9): s(thud(.28, 110), t.UEZ-.05+i*.21)
for i in range(9): s(creak(.28, .12+.05*i), t.STE+.4+i*.38)
s(drag(3.3, .22), t.STE+.5); s(thud(1.0, 55), t.TAE+.2); s(clang(.3), t.TAE+.2)
# 8 космос
s(whoosh(.8, .8), t.KOS-.15); s(boom(.5), t.KOS-.12); s(rumble(5, .25), t.KOS)
for i in range(3): s(beep(.12), t.POL+.4+i*.9)
for c in (0, .22, .44, .95, 1.17): s(knock(1.3), t.KNO+c); s(clang(.12), t.KNO+c)
s(boom(.4), t.DAK-.1); s(whoosh(.5, .4), t.DAE+.35); s(whoosh(.5, .4), t.DAE+1.0); s(creak(.4, .3), t.DAE+1.45)
# 9 дом
for i in range(4): s(thud(.3, 100), t.SDA+i*.4); s(creak(.2, .15), t.SDA+.1+i*.4)
s(ring(.16), t.DOE-.85)
s(drag(1.4, .25), t.GDE+.05)
# 10 наоборот
for i in range(4): s(thud(.8, 60), t.STEP-.2+i*.35); s(creak(.25, .35), t.STEP-.15+i*.35)
s(creak(.7, 1.0), t.SITD); s(thud(.8, 55), t.SITD); s(sweep(1.7, 120, 900, .25), t.GRAB-1.72)
s(boom(1.0), t.GRAB); s(snap(.8), t.GRAB); s(screech(.5), t.GRAB+.02); s(whoosh(.35, .7), t.EEE-.08); s(creak(.5, .5), t.EEE+.2)
for i in range(16): s(snap(.10), t.EEE+.6+i*.15)
s(whoosh(.9, .4), t.LOOP+.1); s(boom(.5), t.LOOP+1.0)
# под словами эффекты тише ещё на ~8 дБ (кроме криков в начале и в конце)
tt = np.arange(N)/SR; sp = bus.act*((tt > 1.75) & ((tt < t.GRAB-.05) | (tt > t.EEE))); bus.X *= (1-.62*sp)[:, None]
bus.write(sys.argv[2])
