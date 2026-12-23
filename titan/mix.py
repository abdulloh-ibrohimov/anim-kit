#!/usr/bin/env python3
# «Титаник 2.0»: голос + музыка + SFX (lib/sfx.py). Запуск: python3 titan/mix.py <папка с voice.mp3, music_raw.mp3> mix.wav
import sys, os, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
W = Words(__file__); TOTAL = round(W.end+2.4, 1); D = sys.argv[1]
class A: pass
t = A()
for k, w in [l.split(":") for l in "POD:воду NUZ:нужен NET:нет VOT:вот TIT:титаник STO:сто RAZ:разломан UP:поднимаешь NO:но STAV:ставь SHAR:шарнир TEP:теперь LAZ:лазеры ROB:роботы UG:уголь ZAB:забудь PERV:первой TERM:термо MAL:маленькое VTOR:вторая VYD:выдаёт CHI:чистую TRET:третья KLU:клубника PSH:пшеница RYB:рыба CHET:четвёртая SHT:щитом VN:внутри AQ:аквапарк KINO:кино KAZH:каждой SLON:слоны ZHIR:жирафы KOM:комары KTO:кто SIR:сирена VODA:вода VOLN:волна UD:удар SKR:шарнир DER:держит TISH:тишина PRM:прямо ICE:айсберг OP:опять NUN:ну NN:нет NE:не VSE:все OG:огонь LED:лёд VDR:вдруг GUD:гудок YA:я".split()]: setattr(t, k, W.wt(w))
BEAM = t.OG+.75; CRACK = BEAM+.75; LIFT = t.UP+.25
# --- музыка: тихий низ → взлёт на подъёме из воды → погоня до «Держит!» → холодный туман → кульминация на залпе → тёплый хвост и аккорд
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    n = int((b-a)*SR); i = int(src*SR); x = raw[i:i+n].copy(); n = len(x); e = np.ones(n); f = int(fi*SR); q = int(fo*SR); e[:f] = np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M[j:j+m] += (x*e[:, None])[:m]*g
seg(0, 0, 3.4, .01, .8, 1.2); seg(6.9, t.NUZ-.3, t.VOT+.1, .5, .5, 1.6); seg(7.6, t.VOT-.1, LIFT+.1, .3, .4, 1.8)
seg(14.9, LIFT-.15, t.TISH+.3, .15, 1.2)
seg(66.8, t.TISH-.2, t.VSE+.2, 1.2, .4, 4.0)
seg(51.6, t.VSE-.05, t.LED+.3, .15, 1.0, 1.25)
seg(74, t.LED-.1, W.end+.1, .5, 1.0, 2.0); seg(84.9, W.end-.05, TOTAL, .05, .5, 1.3)
import scipy.io.wavfile as wf; wf.write(D+"/music.wav", SR, (np.clip(M, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13); s = bus.sfx
for c in [t.NUZ-.15, t.NET-.1, t.STO-.1, t.RAZ-.1, t.STAV, t.TEP, t.LAZ-.3, t.UG-.3, t.VTOR-.25, t.TRET-.25, t.CHET-.25, t.VN-.2, t.KINO, t.KAZH-.1, t.ZHIR, t.VOLN-.2, t.ICE, t.LED-.1, t.YA-.2]: s(whoosh(.45), c-.3, .4)
def horn(dur, f, g=1.):
    n = int(dur*SR); x = T(n); y = sum(np.sin(2*np.pi*f*k*x+k)/k for k in range(1, 9)); e = np.clip(x/.12, 0, 1)*np.clip((dur-x)/.25, 0, 1); return mono(lpf(y, 1600)*e*.35*g)
s(boom(1.1), .02); s(rumble(t.NUZ, 1.1), 0); s(roar(t.NUZ-.1, .5), 0)
s(knock(1), t.NUZ+.2); s(knock(1), t.NUZ+.6); s(knock(.8), t.NUZ-.05)
s(boom(.9), t.VOT-.05); s(bubbles(LIFT-t.VOT, .7), t.VOT); s(creak(1.6, .5), t.STO+.3); s(creak(1.4, .7), t.RAZ); s(beep(.4), t.TIT); s(beep(.4), t.TIT+1.2); s(beep(.4), t.TIT+2.4)
s(boom(1.3), LIFT); s(splash(1.3), LIFT+.1); s(splash(1.1), LIFT+.5); s(water_pour(2.4, 1.2), LIFT+.2); s(chain(1.6, .7), LIFT-.2); s(motor(2.8, 110, 190, .35), LIFT-.2); s(creak(1.4, .7), LIFT+.9)
s(zap(.4, .5), t.NO); s(zap(.4, .5), t.NO+.35); s(chain(.8, .7), t.SHAR-.7); s(clang(1.4), t.SHAR+.1); s(thud(1, 46), t.SHAR+.1); s(sweep(.6, 300, 2000, .5), t.SHAR+.15); s(motor(1, 60, 120, .5), t.SHAR+.4)
s(creak(1.4, .8), t.TEP+.2); s(water_pour(1.6, .6), t.TEP); s(creak(1.2, .7), t.TEP+1.5)
x = t.LAZ-.1
while x < t.UG-.7: s(zap(.35, .4), x); x += .27
for i in range(14): s(clang(.4), t.ROB+.32+i*.11)
s(crunch(1), t.UG); s(crunch(1), t.UG+.4); s(clang(1.2), t.ZAB+.3); s(thud(1, 50), t.ZAB+.32); s(rumble(.8, .8), t.ZAB+.4)
for i in range(14): s(clang(.35), t.PERV+.45+i*.075)
s(motor(t.MAL-t.TERM, 60, 420, .5), t.TERM); s(boom(1.1), t.MAL); s(sweep(.6, 300, 3000, .6), t.MAL-.1); s(zap(1.2, .4), t.MAL+.1)
s(motor(t.CHI-t.VTOR, 90, 150, .4), t.VTOR-.2); s(water_pour(t.TRET-t.VTOR-.3, .8), t.VTOR-.2); s(bubbles(1.6, .8), t.VTOR)
for i in range(3): s(pop(1), t.VTOR+.2+i*.3)
s(splash(1), t.CHI+1.0); s(boing(.6), t.CHI+1.05)
s(motor(t.KLU-t.TRET, 80, 160, .3), t.TRET-.1); s(pop(1), t.KLU+.05); s(crunch(1.1), t.KLU+.5); s(splash(.6), t.RYB); s(splash(.7), t.RYB+.95)
s(sweep(.9, 200, 1500, .8), t.CHET+.3); s(water_pour(t.VN-t.CHET, .35), t.CHET-.2); s(boom(1.1), t.SHT+.3); s(zap(.5, 1), t.SHT+.3); s(boom(.8), t.SHT+.75); s(zap(.4, .8), t.SHT+.75)
s(whoosh(1.2, .9), t.VN); s(splash(1.3), t.KINO-.36); s(sweep(.9, 400, 1200, .4), t.KINO)
for i in range(8): s(thud(.55, 60), t.KAZH+i*.32)
def trumpet(g=1.):
    n = int(.8*SR); x = T(n); f = 420+260*np.sin(np.pi*x/.8)+25*np.sin(2*np.pi*28*x); return mono(lpf(signal.sawtooth(2*np.pi*np.cumsum(f)/SR), 2600)*np.sin(np.pi*x/.8)**.6*.28*g)
s(trumpet(1), t.SLON+.05)
def buzz(dur, g=1.):
    n = int(dur*SR); x = T(n); f = 520+60*np.sin(2*np.pi*2.3*x); return mono(lpf(signal.sawtooth(2*np.pi*np.cumsum(f)/SR), 3000)*(.7+.3*np.sin(2*np.pi*9*x))*np.clip(x/.1, 0, 1)*np.clip((dur-x)/.2, 0, 1)*.14*g)
s(buzz(t.SIR-t.KOM-.2, 1), t.KOM-.05); s(snap(1), t.KTO+.35); s(snap(1), t.KTO+.8)
s(siren(t.VOLN-t.SIR, .9), t.SIR); s(rumble(t.UD-t.SIR, .8), t.SIR); s(water_pour(2, 1.1), t.VODA); s(roar(t.UD-t.VOLN+.2, .8), t.VOLN)
s(boom(1.7), t.UD+.45); s(splash(1.5), t.UD+.3); s(roar(1.6, 1), t.UD); s(debris(.8), t.UD+.6); s(rumble(t.DER-t.UD, 1), t.UD)
s(creak(1.3, 1.3), t.SKR); s(creak(1.0, 1), t.SKR+.9)
for i in range(5): s(zap(.3, .5), t.SKR+i*.28)
s(splash(1.5), t.DER-.1); s(boom(.8), t.DER+.5); s(horn(1.0, 110, .9), t.DER+.75)
s(wind(t.VSE-t.TISH, .5), t.TISH); 
for x in (t.PRM, t.PRM+.6, t.ICE-.1): s(beep(.45), x)
s(boom(1.0), t.ICE); s(rumble(1.4, .6), t.ICE); s(whoosh(.35, .8), t.NE+.38); s(clang(1.1), t.NE+.56); s(thud(1, 55), t.NE+.56)
for i in range(4): s(sweep(.45, 200+90*i, 1100+300*i, .7), t.VSE+i*.26); s(thud(.9, 50+8*i), t.VSE+i*.26)
s(motor(.8, 90, 700, .7), t.OG); s(boom(1.3), BEAM); s(zap(1.6, 1.0), BEAM); s(roar(1.6, .9), BEAM); s(boom(2.0), CRACK); s(glass(1.2), CRACK); s(debris(1.5), CRACK+.05); s(debris(1.2), CRACK+.6); s(splash(1.4), CRACK+.5); s(rumble(1.8, 1.2), CRACK)
s(horn(1.3, 233, 1.1), t.GUD+.05); s(horn(.5, 233, .9), t.GUD+1.5); s(water_pour(TOTAL-t.GUD-.3, .25), t.GUD)
for i in range(4): s(pop(.6), W.end+.1+i*.12)
bus.write(sys.argv[2])
