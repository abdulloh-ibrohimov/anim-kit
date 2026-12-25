#!/usr/bin/env python3
# «Это не внук»: голос + музыка + SFX. python3 vnuk/mix.py <папка с voice.mp3, music_raw.mp3> mix.wav
import sys, os, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
import scipy.io.wavfile as wf
W = Words(__file__); D = sys.argv[1]
# времена печатает scene.js строкой «T {...}»
T_ = dict(BAB=.61,OTK=1.95,VNU=5.49,TV1=6.96,NEO=11.14,NEE=11.91,IDU=12.48,VNK=15.91,VYT=17.27,VAR=20.14,KUS=23.27,HUE=25.48,DOB=29.18,NKO=30.99,NKE=32.27,NPO=33.1,SPI=35.13,TURN=35.48,RISE=36.83,RING=40.2,PICK=41.8,BA=42.55,RAE=47.92,NIC=51.02,KAK=55.93,PRI=56.99,HANG=58.24,SAD=59.41,OST=60.85,NOT=64.66,OFF=65.11,LOCK=14.23,OPEN=14.68,BLINK=67.46,END=68.31)
class A: pass
t = A(); t.__dict__.update(T_); TOTAL = 70.71; J2 = 27.04; rng = np.random.default_rng(3)
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    n = int((b-a)*SR); i = int(src*SR); x = raw[i:i+n].copy(); n = len(x); e = np.ones(n); f = int(fi*SR); q = int(fo*SR); e[:f] = np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M[j:j+m] += (x*e[:, None])[:m]*g
# жуть → пиццикато у двери и стола → нарастание, обрыв ровно на звонке → тишина с часами → колыбельная
seg(0, 0, 11.4, .01, .6, 1.1); seg(12.2, 10.8, 27.2, .6, .6); seg(28, 26.6, t.RING, .6, .02, 1.05); seg(51, t.NIC-.4, TOTAL, .5, 1.2, 3.0)
wf.write(D+"/music.wav", SR, (np.clip(M, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13, gap_db=6, end_db=6)
s = lambda x, a: bus.sfx(x if x.ndim == 2 else np.stack([x, x], 1), a)
T1 = lambda d: np.arange(int(d*SR))/SR
def static(d, g=.1): x = hpf(lpf(rng.standard_normal(int(d*SR)), 6000), 900); e = np.minimum(1, np.minimum(T1(d), d-T1(d))*30); return x*g*e*(.7+.3*np.sign(np.sin(T1(d)*2*np.pi*50)))
def bell(d, g=.5): x = T1(d); a = np.exp(-((x*24)%1)*3.2); y = (np.sin(2*np.pi*1420*x)+.8*np.sin(2*np.pi*1790*x)+.4*np.sin(2*np.pi*3610*x))*a; return y*g*np.minimum(1, (d-x)*14)*np.minimum(1, x*200)
def tick(g=.3, f=2600): x = T1(.05); return np.sin(2*np.pi*f*x)*np.exp(-x*160)*g+hpf(rng.standard_normal(len(x)), 3000)*np.exp(-x*260)*g*.5
# 1 глазок: удары в дверь с нуля
for c in (.0, .22, .44): s(knock(1.5), c); s(thud(1.3, 60), c)
s(boom(.7), .0); s(screech(.35), .02); s(rumble(6, .3), .3)
for c in (t.OTK+.75, t.OTK+.95): s(knock(1.1), c); s(thud(.8, 60), c)
for c in (t.OTK-.15, 2.95, 4.04): s(snap(.5), c); s(creak(.25, .4), c)
s(zap(.18, .5), t.VNU-.2); s(boom(1.0), t.VNU-.08); s(snap(.9), t.VNU-.1); s(crunch(.5), t.VNU-.1)
# 2 телевизор
for a, b in ((t.TV1-.08, t.IDU-.25), (t.NKO-.32, t.NKE+.12), (t.NPO-.1, t.TURN), (t.NOT-.18, t.OFF)): s(static(b-a, .085), a); s(static(.12, .4), a); s(beep(.35), a+.02)
s(boom(.7), t.NEO-.1); s(rumble(1.3, .5), t.NEO-.1)
# 3 дверь
for i in range(5): s(thud(.28, 110), t.IDU-.1+i*.31)
for c in (t.IDU+.15, t.IDU+.37, t.IDU+.59, t.IDU+.95): s(knock(.8), c)
s(clang(.35), t.LOCK); s(knock(.5), t.LOCK+.02); s(clang(.25), t.LOCK+.2); s(creak(1.0, 1.0), t.OPEN); s(wind(2.2, .35), t.OPEN); s(rumble(1.2, .6), t.OPEN+.3)
s(pop(.5), t.VNK); 
for i in range(9): s(snap(.45+.05*(i%3)), t.VYT+.05+i*.13)
s(creak(1.1, .7), t.VYT); s(knock(.7), t.VYT+.3); s(crunch(.5), t.VYT+1.45)
for i in range(4): s(whoosh(.35, .15), t.VAR+.2+i*.6)
# 4 стол
s(knock(.5), t.KUS+.35); s(creak(.5, .4), t.HUE-.8); s(creak(.9, 1.0), t.HUE+.02); s(growl(.9, .8), t.HUE+.1); s(whoosh(.5, .5), t.HUE+.6)
s(crunch(1.6), J2+.05); s(glass(.7), J2+.08); s(thud(1.1, 60), J2+.05)
for i in range(4): s(crunch(.9-.12*i), J2+.42+i*.46); s(glass(.22), J2+.45+i*.46)
s(pop(.6), t.DOB-.3); s(boom(.4), t.NKE+.45); s(snap(.5), t.NKE+.42)
# 5 спина
for i in range(4): s(thud(.25, 110), t.TURN+.12+i*.3)
s(bubbles(t.RING-t.RISE, .25), t.RISE); s(creak(1.3, .7), t.RISE+.35); s(creak(1.1, .6), t.RISE+1.6)
for i in range(12): s(snap(.4), t.RISE+.5+i*.2)
for i in range(5): s(zap(.1, .35), t.RISE+1.7+i*.37)
s(sweep(1.6, 120, 900, .4), t.RING-1.62); s(growl(1.4, .7), t.RING-1.5)
# 6 звонок и тишина
s(bell(.72, .75), t.RING); s(bell(.55, .7), t.RING+1.05); s(knock(.8), t.PICK); s(clang(.15), t.PICK+.02)
x = t.PICK+.6
while x < t.NIC-.2: s(tick(.16 if x < t.RAE else .34, 2600 if int(x*2)%2 else 2200), x); x += .5
s(snap(.35), t.RAE+.85); s(snap(.35), t.RAE+1.72); s(creak(.6, .25), t.RAE+2.0)
# 7 правда
s(creak(1.0, .3), t.KAK+.2); s(knock(.6), t.HANG+.05); s(whoosh(.4, .2), t.SAD-.3); s(whoosh(.3, .2), t.SAD+.2)
# 8 финал
s(creak(1.0, .8), t.OST+.5); s(thud(.6, 60), t.OST+1.6); s(knock(.5), t.OST+.9)
s(pop(1.0), t.OFF); s(knock(.9), t.OFF); s(sweep(.35, 5000, 300, .3), t.OFF); s(rumble(2.4, .35), t.OFF+.5); s(snap(.5), t.BLINK+.2); s(boom(.55), t.BLINK+.25)
bus.write(sys.argv[2])
