#!/usr/bin/env python3
# «Воздуха на час»: голос + музыка + звуки. python3 vozduh/mix.py <папка с voice.mp3 и music_raw.mp3> mix.wav
import sys, os, subprocess; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(H, "..", "lib"), os.path.join(H, "..", "studio")]
from sfx import *
import sfx_tech as X, scipy.io.wavfile as wf
W = Words(__file__); D = sys.argv[1]; WL = W.words if hasattr(W, "words") else W.W
def at(s, n=1):
    for w in WL:
        q = w[0].lower().replace("«", "").replace("»", "").replace('"', "")
        if (("".join(c for c in q if c.isalpha()) == s) if len(s) <= 3 and s.isalpha() else q.startswith(s)):
            n -= 1
            if not n: return w[1]
    raise SystemExit("нет слова "+s)
KOR, REZ, KLE, CEP, DYS, UTR, NUZ, SNI, O1, O5, O20, LAM = at("корабль"), at("режешь"), at("клеишь"), at("цепляешь"), at("дышать"), at("до"), at("нужна"), at("снимаешь"), at("одна.")-.1, at("пять"), at("двадцать"), at("загорелась")+.12
VOD, MOT, TRU, SVE, M1, M5, M10, LED, GRE, TEC, EDY, ZNA, POL, LMP, WTR, D31, ROS = at("вода"), at("мотор"), at("труба"), at("сверло"), at("метр")-.12, at("пять", 2), at("десять"), at("лёд!", 2), at("греешь"), at("течёт"), at("еды"), at("значит"), at("полки"), at("лампы"), at("вода", 2), at("день"), at("росток")
BUR, PAN, GAS, OST, FON, TAS, ZAK, DAV, ZEM, MY, STO, IZD, PLA, DOM, UL, DV = at("и"), at("панели", 2), at("лампы", 2), at("остался"), at("он"), at("тащишь"), at("закапываешь"), at("давай"), at("земля"), at("мы"), at("сто!"), at("из"), at("плавишь"), at("дом."), at("улица"), at("двадцать", 2)
LYE, NAK, KR2, ODN, VYL, ZKR, TIS, SN2, VPE, DY2 = at("льёшь"), at("накрываешь"), at("корабль", 2), at("а", 3), at("выламываешь"), at("закрываешь"), at("тишина"), at("ты", 2), at("впервые"), at("дышишь")
HIT = DAV+.42; SLAM = ZKR+.33; FIN = DY2+.95; HULL = FIN+2.6; TOTAL = HULL+4.2
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M_ = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    x = raw[int(src*SR):int(src*SR)+int((b-a)*SR)].copy(); n = len(x); e = np.ones(n); f, q = int(fi*SR), int(fo*SR); e[:f] *= np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M_[j:j+m] += (x*e[:, None]*g)[:m]
o = 62-HIT; seg(0, 0, VOD+.1, .003, .5, 1.1); seg(VOD-.4+o, VOD-.4, KR2+.1, .5, .5)
seg(47.0, KR2-.3, SLAM+.05, .4, .06, 1.1); seg(85.2, SLAM+1.0, FIN-.1, .8, .5, 2.0); seg(61.9, FIN-.1, HULL+.45, .02, .35, 1.05); seg(89.9, HULL+.2, TOTAL, .2, .5, 1.15)
wf.write(D+"/music.wav", SR, (np.clip(M_, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13, gap_db=6, end_db=6)
def s(x, a, g=1.): bus.sfx((x if x.ndim == 2 else np.stack([x, x], 1))*g, a)
# падение
s(X.windy(12), 0, .16)
for i in range(4): s(beep(.32), .05+i*.45)
s(X.blast(2.6), KOR+.1, .9); s(X.metal(1.2, (330, 520, 880), 2.), KOR+.15, .2); s(X.hit(55), KOR+1.0, .6)
for i in range(9): s(whoosh(.14, .28), at("ты")+.1+i*.17)
# палатка
for i in range(3): s(crunch(.45), REZ+.1+i*.3)
for i, a in enumerate((KLE, KLE+.38, CEP, CEP+.5)): s(whoosh(.3, .7), a); s(flap(.6, 3, .06), a+.03)
s(X.clank(1.2), CEP+.25, .5); s(steam(1.2, .4), CEP+.35); s(steam(1.0, .22), DYS); s(X.windy(3, 300), UTR-.1, .3)
# ток
s(motor(.7, 60, 40, .4), NUZ+.1); s(X.lamp(), NUZ+.5, .3); s(X.metal(.8, (240, 610), 3.), SNI+.35, .35); s(X.clank(.8), SNI+.75, .6)
for a in [O1+.05]+[O5+i*.09 for i in range(4)]+[O20+i*.052 for i in range(15)]: s(X.clank(1.4), a, .30)
s(X.charge(.5), LAM-.4, .4); s(X.lamp(), LAM, 1.0); s(zap(.3, .4), LAM); s(motor(1.8, 50, 120, .3), LAM+.2)
# скважина
s(pop(.7), VOD+1.0)
for a in (MOT+.1, MOT+.3, MOT+.5, TRU, SVE): s(X.clank(.8), a, .6)
for a, b in ((M1, M5), (M5, M10), (M10, LED+.5)): s(X.grind(b-a+.05), a, .55); s(X.engine(b-a+.1, (45, 60, 90)), a, .35); s(X.stomp(48), a, .5)
s(glass(.8), LED); s(X.rubble(.8), LED, .5); s(steam(1.4, .6), GRE); s(water_pour(EDY-TEC+.4, .7), TEC); s(splash(.5), TEC+.1)
# ферма
s(X.clank(1.3), EDY+.3, .3); s(steam(1.4, .35), at("радиация")+.2)
s(X.rubble(1.6), ZNA+.2, .7)
for i in range(6): s(X.hit(90-6*i), ZNA+.35+i*.27, .55)
for i in range(8): s(X.clank(1.2), POL+i*.05, .25)
for i in range(3): s(X.lamp(), LMP+i*.14, .7)
s(bubbles(1.2, .6), WTR); s(whoosh(.5, .4), D31); s(whoosh(.5, .4), at("десять", 2)); s(pop(.9), ROS+.05); s(X.metal(1.6, (880, 1320, 1760), 1.6), ROS+.1, .12); s(whoosh(.8, .5), ROS+1.1)
# буря
s(X.windy(DAV-BUR+1.2, 520), BUR-.1, .60); s(X.thunder(), BUR+.4, .6); s(X.rubble(1.2), PAN+.1, .4)
for i in range(3): s(X.lamp(), GAS+.15+i*.32, .6); s(zap(.2, .4), GAS+.1+i*.32)
s(sweep(1.4, 380, 40, .5), GAS+.3); s(X.siren2(1.5), at("ферма"), .16)
for a in (OST+.2, OST+.8, FON, FON+.35, FON+.6, FON+.8, FON+.95, FON+1.1): s(beep(.22), a); s(X.lamp(), a, .25)
s(X.grind(1.4), TAS, .25); s(chain(1.4, .8), ZAK); s(X.stomp(44), ZAK+1.35, .8); s(X.sub_pulse(), DAV-1.2, .7); s(X.sub_pulse(), DAV-.6, .8)
s(X.clank(.6), HIT, 1.3); s(X.blast(2.0), HIT+.03, .7); s(zap(.6, .8), HIT); s(X.charge(1.0), HIT+.1, .5)
for i in range(4): s(X.lamp(), HIT+1.0+i*.15, .7)
s(X.roar_big(1.6), HIT+1.0, .25)
# сто человек, печь, дома
s(beep(.4), MY-.4); s(zap(.25, .25), MY-.15); s(pop(.8), STO); s(roar(1.6, .7), IZD+.45); s(X.clank(.7), IZD+.1, .7); s(roar(2.0, .3), PLA)
for i in range(4): s(X.clank(1.5), PLA+.1+i*.4, .35)
for i in range(7): s(X.hit(150, .3), DOM+i*.09, .40)
for i in range(5): s(X.hit(130, .3), UL+i*.12, .45)
for i in range(15): s(X.hit(110+(i % 4)*15, .3), DV+i*.075, .45)
s(X.stomp(46), DV+1.4, .6); s(X.windy(2.0, 300), at("но", 2), .3)
# купол
s(steam(1.0, .4), LYE+.1)
for i in range(26): s(glass(.14), NAK+.1+i*.115)
s(X.rocket(SN2-KR2+.3), KR2-.2, .34); s(steam(SLAM-ODN+.1, .75), ODN-.1); s(sweep(SLAM-ODN+.05, 1500, 2300, .05), ODN-.05); s(X.siren2(SLAM-ODN), ODN, .13)
s(X.metal(1.0, (180, 420, 760), 2.5), VYL+.4, .5); s(creak(.8, .8), VYL+.2); s(X.clank(.6), VYL+.98, 1.0)
for i in range(5): s(X.hit(70), VYL+1.4+i*.2, .3)
s(whoosh(.6, 1.0), ZKR-.2); s(X.blast(2.4), SLAM, 1.3); s(X.clank(.5), SLAM, 1.5); s(X.metal(2.2, (130, 310, 540), 1.4), SLAM, .5); s(X.stomp(40), TIS+.5, .4)
s(X.clank(1.4), SN2+.42, .4); s(steam(.5, .3), SN2+.42); s(X.windy(1.0, 700), VPE+.5, .22); s(X.windy(.9, 420), DY2+.05, .20)
# финал
for i in range(6): s(X.lamp(), FIN+.1+i*.13, .5)
s(whoosh(1.2, .8), FIN)
for i in range(2): s(whoosh(.22, .8), HULL+.25+i*.25)
for i in range(3): s(whoosh(.2, .6), HULL+.95+i*.27)
bus.write(sys.argv[2])
