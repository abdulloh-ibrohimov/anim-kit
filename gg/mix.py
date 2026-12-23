#!/usr/bin/env python3
# «GG / Пиши адрес»: голос + музыка + SFX (lib/sfx.py). Запуск: python3 gg/mix.py <папка с voice.mp3, music_raw.mp3> mix.wav
import sys, os, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
W = Words(__file__); D = sys.argv[1]
# времена — те же, что scene.js печатает в консоль строкой «T {...}»
T_ = dict(PRO=1.84,OR=3.27,PISH=4.7,TV=5.59,SPO=7.22,GAL=8.71,RUK=10.07,PLA=11.19,JDU=14.29,DVA=15.72,MIL=16.52,NU=18.34,TY=19.43,OST=20.21,MASH=21.77,TRI=23.25,DOL=24.65,SAM=26.05,RAZ=27.41,CHE=29.75,PRI=31.43,TOG=34.63,TON=35.84,RZM=36.88,BYO=38.43,PYA=39.67,VSE=42.22,TG2=44.77,CHD=45.67,ONA=47.24,VES=48.64,SVE=49.88,ETO=52.95,DVI=53.43,POCH=55.4,VZ=57.09,ZM2=60.53,DLT=63.37,AND=66.14,RU2=68.61,PL2=69.65,NAM=72.54,YA=74.46,VYH=75.95,DAL=79,REAL=80.13,D29=82.11,FIRE=85.27,BOOM=85.58,D0=87.58,D1=91.78)
class A: pass
t = A(); t.__dict__.update(T_); TOTAL = 95.23; IGN = t.DVI+.5
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    n = int((b-a)*SR); i = int(src*SR); x = raw[i:i+n].copy(); n = len(x); e = np.ones(n); f = int(fi*SR); q = int(fo*SR); e[:f] = np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M[j:j+m] += (x*e[:, None])[:m]*g
# напряжение → тишина после крика → спокойный адрес → погоня → тишина перед запуском → полёт → холод → залп → аккорд
seg(0, 0, 6.6, .01, .15, 1.6); seg(8, t.GAL-.2, t.DVA-.1, .3, .5, 1.3); seg(2, t.DVA-.4, t.TY+.1, .4, .3, 1.8)
seg(14, t.TY, 48.45, .05, .3); seg(33, 48.3, t.ETO-.15, .2, .25); seg(46, IGN-.04, 69.0, .03, 1.6, 1.15)
seg(62, 67.8, 75.0, 1.2, .8, 4.0); seg(62, 74.2, 80.9, .8, .8, 4.0); seg(63, 80.1, t.FIRE-.35, .8, .3, 4.0)
seg(70, t.BOOM-.03, 93.4, .02, .4, 1.1); seg(84.9, 93.25, TOTAL, .05, .7, 1.3)
import scipy.io.wavfile as wf; wf.write(D+"/music.wav", SR, (np.clip(M, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13); s = bus.sfx
for c in [t.OR, t.SPO-.2, t.GAL+.75, t.PLA, t.DVA-.15, t.OST, t.MASH-.2, t.SAM, t.PRI, t.TOG, t.TON, t.RZM, t.TG2, t.ONA, t.VES, t.POCH, t.VZ, t.ZM2, t.AND-.1, t.RU2, t.PL2, t.YA-.5, t.D29]: s(whoosh(.45), c-.35, .4)
for i in range(16): s(snap(.35), .05+i*.11)
for i in range(4): s(zap(.18, .3), .1+i*.42)
s(beep(.6), .9); s(sweep(.7, 700, 90, .8), t.PRO-.05); s(boom(.9), t.PRO-.05); s(clang(.4), t.PRO+.62)
s(thud(1, 60), t.OR+.05); s(boom(.7), t.TV)
for i in range(9): s(pop(.35), t.SPO+.1+i*.15)
s(pop(1), t.GAL); s(sweep(1.2, 200, 900, .4), t.RUK-.2); s(rumble(1.6, .5), t.PLA); s(knock(.5), t.JDU+.9)
for i in range(12): s(pop(.4), t.DVA+i*.1)
s(pop(.8), t.MIL+.1); s(thud(.9, 55), t.TY+.05)
x = t.OST
while x < t.MASH-.35: s(thud(.6, 70), x); x += .23
s(motor(t.SAM-t.MASH+.1, 60, 110, .55), t.MASH-.3); s(whoosh(.5, .8), t.TRI+.1); s(creak(.7, .4), t.DOL)
s(roar(t.PRI-t.SAM, .35), t.SAM-.1); s(rumble(t.PRI-t.SAM, .7), t.SAM-.1); s(whoosh(1.2, 1), t.RAZ); s(sweep(1.3, 200, 1600, .5), t.RAZ)
for i in range(4): s(pop(.8), t.PRI+.05+i*.75)
s(bubbles(.8, .8), t.PRI); s(growl(.7, .6), t.PRI+1.75)
s(flap(1, 5, .15), t.TOG+.15); s(sweep(.8, 200, 900, .4), t.TOG+.2); s(sweep(.5, 2000, 3500, .25), t.TON)
s(zap(1.2, .8), t.BYO+.1); s(boom(1.1), t.BYO+.2); s(whoosh(1.4, .9), t.PYA-.1); s(rumble(2.2, .6), t.PYA)
s(motor(t.ONA-t.TG2, 50, 90, .5), t.TG2-.2); s(boom(.9), t.CHD); s(rumble(1.4, .8), t.ONA)
s(creak(.7, .5), t.VES+.05); s(clang(.6), t.VES+.35); s(motor(1.0, 80, 700, .5), t.SVE-.2); s(boom(1.3), t.SVE+.6); s(zap(1.8, .4), t.SVE+.65)
s(sweep(.6, 90, 1200, .8), t.DVI-.1); s(boom(1.8), IGN); s(roar(1.9, .9), IGN); s(whoosh(1.2, 1.2), IGN+.5); s(rumble(t.VZ-IGN, .8), IGN)
s(wind(t.ZM2-t.VZ, .5), t.VZ); s(sweep(2.4, 200, 2600, .4), t.VZ+.4)
for i in range(20): s(knock(.25), t.ZM2+i*.13)
s(creak(1.0, .3), t.DLT+.2); s(rumble(2.4, .5), t.AND); s(rumble(2.6, .7), t.PL2)
s(roar(1.9, .4), t.NAM-.1); s(rumble(2.0, 1.0), t.NAM-.1); s(steam(.8, .5), t.NAM+.9)
for i in range(6): s(snap(.35), t.YA-.6+i*.11)
s(rumble(1.2, .6), t.YA-.4); s(rumble(1.3, .7), t.VYH-.1); s(creak(.5, 1), t.VYH+1.2)
for i in range(6): s(thud(.4, 95), t.VYH+1.55+i*.24)
s(rumble(2, .5), t.REAL-.1); s(motor(1.0, 60, 140, .6), t.D29+1.15); s(clang(1.0), t.D29+1.75)
for i in range(7): s(beep(.3), t.D29+1.9+i*.13)
s(sweep(.9, 120, 2800, .8), t.FIRE-.95); s(zap(.5, 1.2), t.FIRE); s(boom(2.1), t.BOOM); s(roar(1.4, .9), t.BOOM); s(debris(1.6), t.BOOM+.1); s(debris(1.2), t.BOOM+.65); s(rumble(1.8, 1.1), t.BOOM)
s(motor(.85, 120, 60, .25), t.D0-.85); s(knock(.6), t.D0-.8)
s(zap(4.2, .7), t.D0); s(roar(4.2, .6), t.D0); s(crackle(TOTAL-t.D0-.3, 1.0), t.D0+.2); s(rumble(4.2, .8), t.D0); s(boom(1.0), t.D1)
s(steam(1.2, .6), t.D1+.1); s(boom(1.0), t.D1+2.45); s(whoosh(1.4, 1.2), t.D1+2.4); s(pop(.8), TOTAL-1.0)
bus.write(sys.argv[2])
