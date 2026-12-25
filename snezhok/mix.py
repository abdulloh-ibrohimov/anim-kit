#!/usr/bin/env python3
# «Снежок»: голос + музыка + SFX. python3 snezhok/mix.py <папка с voice.mp3, music_raw.mp3> mix.wav
import sys, os, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
import scipy.io.wavfile as wf
W = Words(__file__); D = sys.argv[1]
# времена печатает scene.js строкой «T {...}»
T_ = dict(POP=.59,HAH=2.2,TEB=3.25,KID=5.9,OTV=6.98,NED=7.7,PYE=9.64,ZAT=10.79,DOL=12.96,VAN=15.42,VAE=16.55,MAS=19.82,MAE=21.74,VER=25.2,VEE=26.29,GOR=30.18,TOL=31.74,TOE=33.95,KOM=43.08,TOK=45.76,LOV=48.14,LOE=49.04,URU=50.92,POS=52.49,TUT=54.44,DOM=55.94,OLI=57.17,GRE=58.48,SNG=66.4,END=67.63)
class A: pass
t = A(); t.__dict__.update(T_); TOTAL = 70.98; rng = np.random.default_rng(5)
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    n = int((b-a)*SR); i = int(src*SR); x = raw[i:i+n].copy(); n = len(x); e = np.ones(n); f = int(fi*SR); q = int(fo*SR); e[:f] = np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M[j:j+m] += (x*e[:, None])[:m]*g
# удар → пиццикато-дуэль → на «долетает» удар → марш со снегоуборщика → лавина и космос → обрыв перед «У тебя в руке» → тишина → вальс с «Домой», последний аккорд под открытую коробку
TH = t.DOL+.55; HIT = t.TOE+6.85; TJ = TOTAL-.62
seg(0, 0, 3.4, .005, 1.2, .95); seg(24.0, .9, TH-.02, .5, .05, 2.2); seg(8.0, TH, TH+2.6, .005, 1.2, .8); seg(26.0, TH+.8, t.MAS-.2, .6, .15, 2.2)
seg(38.0, t.MAS-.25, HIT, .02, .04, .95); seg(8.0, HIT, HIT+2.2, .005, 1.0, .95); seg(110.0, t.KOM-.25, t.LOE+1.55, .25, .05, .85)
seg(5.0, t.LOE+1.6, t.DOM-.2, .3, .6, .6)
seg(168.4-(TOTAL-.35)+58.7, 58.7, TOTAL, .8, .10, 3.6)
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
def bells(d, g=.12):                       # бубенцы
    y = T1(d); o = np.zeros(len(y))
    for f in (4100, 5230, 6170, 7350): o += np.sin(2*np.pi*f*y+f)*g/4
    return o*(.15+.85*np.exp(-((y*4)%1)*7))*np.minimum(1, (d-y)*4)
def splat(g=1.): x = rng.standard_normal(int(.35*SR)); y = T1(.35); return g*(lpf(x, 1700)*np.exp(-y*16)*.9+hpf(x, 2500)*np.exp(-y*30)*.25)
def engine(d, f=46, g=.3): y = T1(d); x = np.sin(2*np.pi*f*y)+.6*np.sin(4*np.pi*f*y+1)+.4*np.sign(np.sin(2*np.pi*f*1.5*y)); return lpf(x+.5*rng.standard_normal(len(y)), 420)*g*np.minimum(1, np.minimum(y*5, (d-y)*4))
def chop(d, g=.5): y = T1(d); return lpf(rng.standard_normal(len(y)), 700)*g*(.2+.8*np.maximum(0, np.sin(2*np.pi*11*y))**2)*np.minimum(1, np.minimum(y*4, (d-y)*4))
def chime(g=.25):
    y = T1(1.2); o = np.zeros(len(y))
    for f, a in ((1319, 0), (1760, .12)): z = np.maximum(0, y-a); o += (y >= a)*np.exp(-z*6)*np.sin(2*np.pi*f*z)
    return o*g
# 1-2
s(splat(1.3), 0); s(thud(1.3, 75), 0); s(crunch(.8), 0); s(whoosh(.5, .5), .05); s(wind(10, .10), .3)
s(crunch(.4), t.TEB+.95); s(creak(.2, .2), t.TEB+1.1); s(whoosh(.45, 1.1), t.OTV-.3); s(sweep(1.1, 900, 260, .16), t.OTV+1.5); s(splat(1.1), t.OTV-.15+2.92); s(thud(.7, 90), t.OTV-.15+2.92)
# ёлка
for i in range(6): s(creak(.35, .25+.08*i), t.ZAT+.05+i*.33)
s(boing(.8), t.DOL-.08); s(whoosh(.6, 1.3), t.DOL-.06); s(boom(.7), TH); s(splat(.8), TH); s(glass(.45), TH+.03); s(creak(.6, .5), TH+.5); s(bells(.9, .10), TH+.1)
# ванна
s(clang(.4), t.VAN-.1); s(creak(.5, .4), t.VAN+.2); s(whoosh(1.0, 1.0), t.VAE-.05); s(sweep(1.0, 1100, 200, .2), t.VAE+.05); tW = t.VAE+1.05
s(boom(1.1), tW); s(splat(1.3), tW); s(crunch(1.0), tW); s(pop(.5), tW+.55); s(pop(.4), tW+1.0); s(pop(.4), tW+1.28); s(creak(.25, .3), tW+1.7)
# снегоуборщик
s(engine(5.2, 44, .30), t.MAS-.15); s(siren(.6, .05), t.MAS); s(crunch(.6), t.MAS+.3); s(crunch(.6), t.MAS+.9); JT = t.MAE+.12
s(steam(1.9, .7), JT-.05); s(rumble(1.8, .35), JT); s(splat(.9), JT+.85); s(splat(.9), JT+1.2)
for i in range(4): s(clang(.13), JT+1.9+i*.2); s(crunch(.35), JT+1.92+i*.2)
s(splat(.8), JT+2.51); s(pop(.5), JT+2.55)
# вертолёт
s(chop(2.9, .55), t.VER-.15); s(snap(.7), t.VEE+.55); s(sweep(1.1, 1300, 160, .28), t.VEE+.62); tB = t.VEE+1.75
s(boom(1.4), tB); s(thud(1.5, 42), tB); s(debris(.8), tB+.05); s(splat(1.0), tB); s(splat(.8), tB+.76); s(pop(.6), tB+.8); s(growl(.7, .4), tB+1.25)
# гора и ком
s(wind(5.5, .28), t.GOR-.2); s(pop(.4), t.TOE+.02); t6 = t.TOE+.05
for i in range(7): s(crunch(.10+.09*i), t6+.2+i*.32)
s(rumble(4.6, .9), t6+1.6); s(thud(.9, 60), t6+1.9)
for i, a in enumerate((2.0, 2.27, 2.55, 2.81, 3.1, 3.4, 3.7, 4.0)): s(creak(.2, .4), t6+a); s(crunch(.6), t6+a)
s(clang(.6), t6+2.55); s(glass(.5), t6+2.6); s(beep(.35), t6+3.7); s(beep(.35), t6+3.95); s(beep(.3), t6+4.6)
s(glass(.6), HIT-.65); s(rumble(1.2, 1.0), HIT-1.0); s(boom(1.6), HIT); s(thud(1.6, 38), HIT); s(debris(1.0), HIT+.1); s(splat(1.2), HIT); s(pop(.8), HIT+.78); s(splat(.6), HIT+.78)
s(chime(.35), HIT+1.45)
# космос
s(rumble(5.9, .32), t.KOM-.12); s(whoosh(1.2, .5), t.KOM+.3); s(boom(.45), t.KOM+1.15); s(whoosh(.6, .6), t.TOK-.15); s(sweep(1.6, 160, 60, .35), t.LOE+.2); s(rumble(1.5, .7), t.LOE+.15)
s(rumble(5.0, .13), t.URU-.1); s(wind(5.0, .07), t.URU-.1); s(crunch(.3), t.TUT+.25)
# домой
s(creak(.35, .7), t.DOM-.22); s(thud(.8, 90), t.DOM-.1); s(splat(.6), t.DOM-.08); s(pop(.35), t.GRE+.6); s(crunch(.25), t.GRE+.95); s(snap(.7), t.GRE+2.4); s(whoosh(.7, .7), t.GRE+2.45)
s(boom(.7), t.GRE+3.25); s(steam(1.6, .35), t.GRE+3.25); s(chime(.18), t.GRE+3.5); s(bells(4.5, .05), t.GRE+3.7)
# стол
for i in range(5): s(clang(.05), t.GRE+5.8+i*.36)
s(whoosh(.5, .3), t.SNG+.05); s(creak(.25, .2), t.END+.75); s(pop(.5), t.END+.95); s(chime(.14), t.END+1.1)
s(boing(.7), TJ+.12); s(whoosh(.45, 1.2), TJ+.16)
# под словами эффекты тише ещё на ~8 дБ (кроме первого удара)
tt = np.arange(N)/SR; sp = bus.act*(tt > .5); bus.X *= (1-.62*sp)[:, None]
bus.write(sys.argv[2])
