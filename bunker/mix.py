#!/usr/bin/env python3
# «До ядерной войны год»: голос + музыка + SFX (lib/sfx.py). Запуск: python3 bunker/mix.py <папка с voice.mp3, music_raw.mp3> mix.wav
import sys, os, subprocess; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
W = Words(__file__); TOTAL = round(W.end+2.8, 1); D = sys.argv[1]
T = {}
for k, w in [l.split(":") for l in "YEAR:год HVAT:хватаешь DIG:копаешь DZ:дзынь BET:бетон LEV:копаешь RAIN:ливень YAMA:яма BALK:балки ZAL:заливаешь SVER:сверху RAD1:задержит SNIZ:снизу KROV:кровать NAS:насос VYK:выкачиваешь SOS:прямо ZAKR:закрываешь ZAD:задыхаешься TRUB:тянешь FILT:фильтр DARK:света PED:крутишь LAMP:лампочка VENT:вентилятор TASH:тащишь TUSH:тушёнку GRE:гречку NIGHT:ночью HRU:хруст RATS:крысы OTB:отбиваешься CAT:теперь HIT:главная RAY:радиация POV:поэтому ZAST:застрянет SIR:сирена KOTA:хватаешь JUMP:прыгаешь STUCK:люк BEAT:бьёшь SLAM:захлопнул FLASH:вспышка BOOM:удар HOUSE:дом CRK:балки OUT:свет PED2:крутишь HOLD:держит WAIT:ждёшь SIL:тишина K1:тук K2:тук K3:тук BELOW:снизу GR:внучок Y62:шестьдесят END:кончился".split()]: T[k] = W.wt(w)
class A: pass
t = A(); t.__dict__.update(T); OPEN = t.BELOW+1.25; REV = t.Y62-.1
# --- музыка: трек вышел 110 с. Режем: 0..вспышка как есть, тишина до удара, кульминация (79.7) на «Удар!», финальный аккорд (103) после реплики деда
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M = np.zeros((N, 2))
def seg(src, a, b, fi, fo):
    n = int((b-a)*SR); i = int(src*SR); x = raw[i:i+n].copy(); n = len(x); e = np.ones(n); f = int(fi*SR); g = int(fo*SR); e[:f] = np.linspace(0, 1, f); e[-g:] = np.linspace(1, 0, g); j = int(a*SR); m = min(n, N-j); M[j:j+m] += (x*e[:, None])[:m]
seg(0, 0, t.FLASH+.35, .01, .4); seg(79.7, t.BOOM-.05, 82.2, .03, .8); STING = W.end+.12; seg(103-STING+81.6, 81.6, TOTAL, .8, .6)
import scipy.io.wavfile as wf; wf.write(D+"/music.wav", SR, (np.clip(M, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13); s = bus.sfx
for c in [t.YEAR, t.HVAT, t.LEV-.5, t.SNIZ, t.SOS-.35, t.ZAKR, t.TRUB, t.TASH, t.HIT, t.POV, t.SIR, t.KOTA, t.WAIT, t.SIL, REV]: s(whoosh(.45), c-.3, .4)
s(boom(1.1), .02); s(rumble(1.4, .8), 0); s(sweep(.5, 2400, 300, .5), t.YEAR-.25); s(whoosh(1.8, .8), t.YEAR+.3); s(rumble(2, .3), t.YEAR+.2)
s(crunch(.9), t.HVAT+.6)
for a, b, st in [(t.DIG, t.DZ-.2, 1/2.3), (t.LEV, t.RAIN, 1/3.2), (t.POV+.3, t.ZAST-.2, 1/3)]:
    x = a
    while x < b: s(crunch(.6), x); s(thud(.35, 70), x+.12); x += st
s(clang(1.2), t.DZ); s(clang(.4), t.DZ+.12); s(knock(.9), t.BET+.25); s(knock(.7), t.BET+.7)
s(boom(.7), t.RAIN); s(hpf(steam(t.SVER+.5-t.RAIN, .55), 1500) if steam(.1).ndim == 1 else steam(t.SVER+.5-t.RAIN, .4), t.RAIN); s(rumble(1.8, .8), t.YAMA)
for i in range(4): s(knock(1), t.BALK-.05+i*.14)
s(water_pour(1.1, .8), t.ZAL); s(rumble(1, .7), t.SVER); s(thud(1, 48), t.SVER+.65); s(zap(.5, .4), t.RAD1); s(zap(.4, .3), t.RAD1+.5)
s(water_pour(2.6, 1), t.SNIZ); s(bubbles(2.6, .8), t.SNIZ+.4); s(splash(.8), t.KROV); s(clang(.6), t.NAS); s(motor(t.ZAKR-t.VYK, 90, 200, .7), t.VYK); s(water_pour(1.8, .9), t.SOS-.2); s(splash(1.1), t.SOS+.02); s(boing(.8), t.SOS+.2)
s(creak(.6, .7), t.ZAKR+.1); s(clang(1), t.ZAKR+.78); s(thud(.9, 50), t.ZAKR+.78)
for i in range(4): s(beat(.8), t.ZAD-.1+i*.36)
s(creak(1, .6), t.TRUB); s(clang(.7), t.FILT); s(motor(.6, 200, 60, .5), t.DARK-.1); s(chain(t.TASH-t.PED, .6), t.PED); s(zap(.4, .6), t.LAMP-.25); s(pop(.9), t.LAMP-.2); s(motor(1.4, 80, 170, .4), t.VENT)
for a in (t.TASH+.45, t.TUSH+.1, t.GRE+.1):
    for i in range(7): s(pop(.45), a+i*.06)
s(crunch(1), t.HRU); s(crunch(.7), t.HRU+.45)
for i in range(7): s(screech(.22), t.RATS+.05+i*.3)
for i in range(11): s(clang(.45), t.OTB+.1+i*.14)
s(whoosh(.4, .7), t.CAT); s(thud(.5, 80), t.CAT+.5)
for i in range(6): s(zap(.3, .25), t.RAY+i*.27)
s(rumble(1.4, .5), t.POV); s(thud(.9, 55), t.ZAST); s(zap(.4, .4), t.ZAST)
s(siren(t.SLAM-t.SIR+.2, .9), t.SIR); s(pop(1), t.KOTA+.35); s(whoosh(.7, 1), t.JUMP); s(clang(.9), t.STUCK); s(creak(.5, .8), t.STUCK+.2)
for i in range(3): s(clang(1), t.BEAT+.2+i*.4)
s(clang(1.3), t.SLAM+.16); s(boom(.6), t.SLAM+.16); s(sweep(.5, 300, 5000, .5), t.FLASH)
s(boom(1.0), t.BOOM); s(boom(1.8), t.BOOM+.72); s(boom(1.0), t.BOOM+1.2); s(rumble(t.HOLD-t.BOOM, 1.3), t.BOOM); s(wind(t.CRK-t.BOOM, 1.5), t.BOOM+.4); s(debris(1.2), t.HOUSE); s(debris(1), t.HOUSE+.5); s(glass(.9), t.HOUSE+.1)
s(creak(1, 1), t.CRK); s(debris(.6), t.CRK+.3); s(motor(.7, 220, 50, .5), t.OUT); s(chain(t.WAIT-t.PED2, .8), t.PED2); s(zap(.4, .7), t.PED2+.45); s(pop(1), t.HOLD)
s(wind(OPEN-t.WAIT, .35), t.WAIT)
for x in (t.K1, t.K2, t.K3): s(knock(1.2), x); s(thud(.8, 60), x)
for i in range(3): s(knock(1.3), t.BELOW+.7+.18*i)
s(creak(1, 1), OPEN); s(clang(.7), OPEN+.45); s(rumble(.9, .7), REV); s(sweep(.8, 300, 1800, .4), REV)
bus.write(sys.argv[2])
