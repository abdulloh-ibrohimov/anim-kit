#!/usr/bin/env python3
# «Город на Марсе»: голос + музыка + звуки. python3 marsgorod/mix.py <папка с voice.mp3 и music_raw.mp3> mix.wav
import sys, os, subprocess; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(H, "..", "lib"), os.path.join(H, "..", "studio")]
from sfx import *
import sfx_tech as X, scipy.io.wavfile as wf
W = Words(__file__); D = sys.argv[1]; WL = W.words if hasattr(W, "words") else W.W
def at(s, n=1, e=0):
    for w in WL:
        q = w[0].lower().strip("«»\"")
        if (("".join(c for c in q if c.isalpha()) == s) if len(s) <= 3 and s.isalpha() else q.lstrip("«").startswith(s)):
            n -= 1
            if not n: return w[2 if e else 1]
    raise SystemExit("нет слова "+s)
OPEN, BOTS, UTRO, VECH, NO, GO, M100, BUR, FALL, ICE, LAKE, VODA, ZN, ON, SIX, D200, EAT, MELT, PRINT, ETAJ = at("открываешь"), at("восемь"), at("к", 2), at("к", 3), at("но"), at("запускаешь"), at("сто", 2), at("бур"), at("проваливается"), at("а", 2), at("целое"), at("вода"), at("значит"), at("он!"), at("шесть"), at("двести"), at("жрёт"), at("плавит"), at("печатает"), at("этаж")
D70, SUN, DEAD, DOWN, N3, N2, N1, DAV, D100, SHLD, CAB, VST, ALL, FIRE, QUI, RAD, SIT, GOR = at("день", 1), at("солнца"), at("паук", 1), at("ты", 1), at("три."), at("два."), at("один."), at("давай"), at("день", 2), at("щит"), at("ты", 2), at("встать"), at("вся"), at("огонь"), at("тишина"), at("марс,"), at("садитесь.", 1), at("город", 5)
SIR = at("сирена"); HIT = FIRE+1.55; CB = FALL+.23; FT = SIX+.32; WAVE = DAV+.75; LIGHTS = GOR-.05; LAND = GOR+2.45; TOTAL = GOR-.1+7.15
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M_ = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    x = raw[int(src*SR):int(src*SR)+int((b-a)*SR)].copy(); n = len(x); e = np.ones(n); f, q = int(fi*SR), int(fo*SR); e[:f] *= np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M_[j:j+m] += (x*e[:, None]*g)[:m]
seg(0, 0, CB+.15, .003, .15); seg(32.4, CB+1.5, LAKE+.6, .8, .5, 1.9); seg(43.0, LAKE, VODA+.1, .15, .3, .9); seg(16.0, VODA, ZN+.4, .1, .4); seg(36.0-(ON-ZN), ZN, D70+.1, .3, .5)
seg(54.0, D70-.2, DOWN+.2, .3, .6, 1.6); seg(60.0, DOWN, DAV+.05, .4, .06, 1.5); seg(43.0, DAV+.12, D100+.2, .005, .4); seg(68.0-.6, D100-.4, HIT+2.6, .4, 1.6); seg(85.0, HIT+2.0, SIT, .8, .8, 1.3)
seg(36.0-.5, LIGHTS-.5, TOTAL-1.75, .5, .25, 1.05); seg(90.0, TOTAL-1.95, TOTAL, .005, .25, 1.15)
wf.write(D+"/music.wav", SR, (np.clip(M_, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-12, gap_db=6, end_db=6)
def s(x, a, g=1.): bus.sfx((x if x.ndim == 2 else np.stack([x, x], 1))*g, a)
# пустыня, космос
s(X.windy(10), 0, .16); s(beep(.3), .02); s(X.rocket(4.6), at("поздно")-.25, .34); s(sweep(1.0, 420, 60, .3), at("топлива")+.35); s(beep(.4), at("топлива")+.3); s(beep(.4), at("топлива")+.6)
# контейнер и бригада
s(X.clank(.6), OPEN, .8); s(creak(.6, .5), OPEN+.02); s(X.hit(60), OPEN+.5, .5)
for i in range(8): s(X.servo(.18, 500+60*i, 800+60*i), BOTS-.2+i*.085, .30); s(beep(.25), BOTS-.16+i*.085)
s(X.skitter(1.7), at("мелкие"), .30)
for i in range(7): s(X.clank(1.3-.1*(i % 3)), UTRO+.05+i*.28, .28); s(zap(.25, .22), UTRO+.15+i*.29)
s(X.engine(2.9), VECH-.1, .50); s(X.tracks(2.7), VECH-.05, .35); s(X.horn(.7), VECH+1.7, .25); s(pop(.5), NO+1.0)
# «Крот»
s(X.engine(2.2, (30, 60, 75)), GO, .45); s(X.stomp(), GO+.45, .7); s(X.rubble(1.4), GO+.5, .5); s(X.grind(CB-M100+.1), M100-.1, .52); s(X.engine(CB-M100, (45, 60, 90)), M100, .35); s(steam(1.5, .4), BUR+.3); s(sweep(1.7, 120, 900, .16), BUR+.1)
s(X.blast(3.), CB, 1.1); s(X.rubble(2.6), CB+.1, .8); s(glass(.8), CB+.12); s(X.servo(1.2, 420, 60), CB+.5, .3); s(glass(.4), CB+.7); s(X.metal(1.6, (880, 1320, 2217, 3520), 1.6), ICE+.2, .10); s(X.servo(1.4, 200, 160), ICE+.1, .13); s(X.metal(1.8, (660, 990, 1760, 2640), 1.6), LAKE, .10)
# кирпичи и «Паук»
for i in range(4): s(X.clank(1.6), VODA+.2+i*.5, .22)
s(X.rubble(.9), VODA+2.2, .45)
for i in range(4): s(zap(.25, .2), ZN+.1+i*.3)
s(X.lamp(), ON-.02, .9); s(X.servo(1.2, 90, 260), ON, .65); s(X.roar_big(1.6), ON+.1, .55); s(X.stomp(44), ON+1.05, .7); s(X.stomp(40), FT, 1.4); s(X.rubble(1.2), FT+.05, .5); s(X.stomp(48), D200+.1, .7); s(X.horn(1.4, (77, 98, 116)), at("роста.")+.35, .55)
s(X.grind(1.0), EAT-.1, .45); s(X.rubble(1.1), EAT, .4); s(roar(1.0, .5), MELT); s(X.tracks(4.6, .25), PRINT, .18); s(steam(3.9, .35), PRINT-.1); s(X.laser(.5), PRINT, .25)
for i in range(11): s(X.hit(120+8*i, .3), PRINT-.1+i*.36, .35)
# буря
s(X.windy(D100-D70, 520), D70-.1, .55); s(X.thunder(), SUN, .4); s(sweep(1.4, 380, 40, .5), DEAD-.2); s(X.stomp(38), DEAD+.45, .6)
for a in (N3, N2, N1): s(X.lamp(), a, .7); s(X.sub_pulse(), a, .7)
s(X.clank(.7), DAV+.12, 1.2); s(X.blast(2.2), DAV+.18, .7); s(X.charge(1.0), DAV+.15, .45); s(whoosh(1.5, 1.2), WAVE); s(X.lamp(), WAVE+.75, .9); s(X.roar_big(1.8), WAVE+.9, .7)
# метеорит
s(X.rocket(3.2), D100, .30); s(X.siren2(7.6), SIR-.3, .22); s(roar(5.2, .30), at("метеорит")); s(zap(1.0, .6), SHLD+.05); s(sweep(.5, 700, 60, .4), SHLD+.95); s(X.clank(.6), CAB+.35, .7); s(X.servo(1.3, 80, 300), VST-.2, .8); s(X.stomp(42), VST+.95, 1.0); s(X.roar_big(1.8), VST+.35, .8)
for i in range(6): s(X.lamp(), ALL+.1+i*.22, .45)
s(X.charge(FIRE-ALL-.2), ALL+.2, .75); s(X.cannon(), FIRE, 1.3); s(X.laser(1.6), FIRE, .8); s(X.blast(4.5), HIT, 1.7); s(X.thunder(), HIT+.1, 1.1); s(X.rubble(3.0), HIT+.5, .6); s(X.windy(8.5, 380), HIT+2, .12); s(steam(2., .2), QUI-.3)
# финал
s(X.lamp(), LIGHTS+.05, 1.1); s(whoosh(1.4, 1.), LIGHTS+.05)
for i in range(7): s(X.lamp(), LIGHTS+.25+i*.25, .4)
s(X.rocket(3.0), LIGHTS+.3, .45); s(X.stomp(50), LAND, .7); s(X.horn(1.5, (77, 98, 116)), LAND+.5, .4)
for a in (1.0, 1.6, 2.3, 3.2, 3.8, 4.5, 5.1): s(X.blast(1.2), LIGHTS+a+.05, .28)
s(X.lamp(), LAND+2.1, .7)
bus.write(sys.argv[2])
