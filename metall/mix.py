#!/usr/bin/env python3
# «Танк из металлолома»: голос + музыка + звуки. python3 metall/mix.py <папка с voice.mp3 и music_raw.mp3> mix.wav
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
PAL, KHL, U1, U2, ZAV, N1, SHI, NAS, REZ, KOT = at("пала"), at("под")-.1, at("удар")+.25, at("удар", 2)+.15, at("завёлся"), at("но")+.25, at("шьёт")+.05, at("насквозь")+.05, at("режешь"), at("котёл")
LS = [at("сталь"), at("доски"), at("резина"), at("сталь", 2)]; ARM = LS[3]+1.0; ST2 = at("стреляешь"); SHT = at("держит")-.42; TOL, TON, RAS, POS, N2, TAS, KRE = at("только"), at("тонет"), at("расширяешь"), at("пошёл"), at("но", 2), at("тащишь"), at("крепости")
V1, STV, V2, STO, TOC, POR, PYA, TRE, ZEM, IH, TY, ZN, FAR, GUD, VP = at("выстрел"), at("ставишь"), at("выстрел", 2), at("стоит", 2), at("точишь"), at("пороха", 2), at("пять"), at("третья"), at("земля"), at("их", 2), at("ты"), at("значит"), at("фары"), at("гудок"), at("вперёд")
FT = [at("один", 2)+.04, at("два")+.04, at("три", 3)+.04, at("четыре")+.04]; MO, OS, I5, C2, MST, OG, TI, UT, ON, A, NA, ISP = at("мотор"), at("остался"), at("и", 5), at("ты", 3), at("мост"), at("огонь")+.01, at("тишина"), at("утро"), at("они"), at("а"), at("назвали"), at("испуг")
HIT = OG+.80; TOTAL = max(w[2] for w in WL)+3.7
raw = load(D+"/music_raw.mp3"); raw = raw if raw.ndim == 2 else np.stack([raw, raw], 1); N = int(TOTAL*SR); M_ = np.zeros((N, 2))
def seg(src, a, b, fi, fo, g=1.):
    x = raw[int(src*SR):int(src*SR)+int((b-a)*SR)].copy(); n = len(x); e = np.ones(n); f, q = int(fi*SR), int(fo*SR); e[:f] *= np.linspace(0, 1, f); e[-q:] *= np.linspace(1, 0, q); j = int(a*SR); m = min(n, N-j); M_[j:j+m] += (x*e[:, None]*g)[:m]
# оригинал громкий до 88 с, потом тихая виолончель: тихий кусок ставим и под «третью ночь», а под финал — вторую половину боя с последним ударом
seg(0, 0, TRE-.1, .003, .8); seg(88.7, TRE-.3, FAR+.1, .6, .3, 3.0); seg(FAR-.1, FAR-.1, TI+.1, .25, 1.0); seg(91.3, TI-.2, ON+.05, .8, .3, 3.0); seg(88.4-(TOTAL-ON)+.2, ON-.1, TOTAL, .12, .5, 1.05)
wf.write(D+"/music.wav", SR, (np.clip(M_, -1, 1)*32767).astype(np.int16)); subprocess.run(["ffmpeg","-y","-v","error","-i",D+"/music.wav","-b:a","256k",D+"/music.mp3"], check=True)
bus = Mix(D, TOTAL, W.end, under_db=-13, gap_db=6, end_db=6)
def s(x, a, g=1.): bus.sfx((x if x.ndim == 2 else np.stack([x, x], 1))*g, a)
# пролог
s(X.windy(9, 380), 0, .18); s(X.blast(2.2), .75, .9); s(X.rubble(1.2), .9, .4)
for i in range(5): s(thud(.35, 90), .05+i*.21)
for a, g in ((2.95, .3), (3.4, .45), (6.0, .25)): s(X.blast(2.4), a, g)
s(X.blast(3.0), PAL-.1, .9); s(X.rubble(2.0, 60), PAL+.15, .8)
for i in range(3): s(knock(.6), at("бочка")+.35+i*.35)
# трактор
for i in range(6): s(X.clank(.9), KHL+.35+i*.17, .5); s(whoosh(.25, .5), KHL+.35+i*.17)
s(X.rubble(1.2), KHL+.7, .5)
for a in (U1, U2): s(whoosh(.3, .7), a-.28); s(X.clank(.55), a, 1.2); s(X.hit(70), a, .8)
s(X.engine(1.0, (18, 30, 45)), ZAV-.2, .7); s(X.engine(N1-ZAV+1.6, (42, 52, 48)), ZAV+.5, .50); s(X.tracks(1.9), ZAV+.5, .35)
for a in (N1, SHI, NAS): s(X.metal(.5, (900, 1900, 3100), 6), a, .7); s(snap(1.0), a-.02)
s(steam(at("нужна")-SHI+1.2, .5), SHI)
# броня
s(X.grind(KOT-REZ+.2), REZ-.1, .28); s(zap(KOT-REZ+.2, .30), REZ-.1); s(X.clank(.4), KOT+.62, 1.2); s(X.hit(48), KOT+.62, 1.0); s(X.metal(1.4, (180, 420, 760), 2.2), KOT+.62, .4)
s(X.clank(.6), LS[0], .9); s(knock(1.2), LS[1]); s(thud(.8, 80), LS[2]); s(X.clank(.5), LS[3], 1.0)
for i in range(7): s(X.clank(1.2), ARM-.8+i*.2, .5)
s(X.cannon(), SHT, .28); s(snap(1.2), SHT); s(X.metal(1.1, (700, 1400, 2500), 4), SHT+.05, .7)
s(X.engine(TON-TOL+1.6, (45, 50, 30)), TOL, .45); s(X.tracks(1.6), TOL, .3); s(bubbles(1.4, .9), TON); s(splash(.6), TON+.15)
for i in range(7): s(X.clank(1.1), RAS+.2+i*.32, .5)
s(X.engine(N2-POS, (40, 65, 70)), POS, .65); s(X.tracks(N2-POS), POS+.2, .4); s(splash(.7), POS+.35); s(knock(.6), N2+.9); s(boing(.35), N2+1.5)
# пушка
s(creak(2.0, .8), TAS); s(X.grind(1.8), TAS+.1, .12); s(chain(.9, .8), KRE+.4); s(X.clank(.4), V1-.40, 1.1)
s(X.cannon(), V1, 1.2); s(X.blast(2.2), V1+.03, .9); s(whoosh(1.6, 1.0), V1+.2); s(X.clank(.35), V1+2.05, 1.3); s(X.rubble(1.4), V1+2.05, .8)
for i in range(8): s(boing(.16), STV+.12+i*.08)
s(chain(1.0, .7), STV+1.0); s(X.clank(.45), V2-.55, 1.0); s(boing(.3), V2-.5)
s(X.cannon(), V2, 1.3); s(X.blast(2.4), V2+.32, 1.0); s(boing(.35), V2+.15); s(pop(.8), STO+.05)
s(X.grind(POR-TOC), TOC, .30); s(motor(POR-TOC, 90, 120, .3), TOC)
for i in range(5): s(X.metal(.6, (1200, 2400, 3600), 6), POR+.3+(PYA-POR-.3)*i/4, .28); s(pop(.4), POR+.3+(PYA-POR-.3)*i/4)
# ночь
s(X.windy(ZEM-TRE+.5, 300), TRE-.1, .25); s(rumble(ZN-ZEM+.3, 1.1), ZEM); s(X.engine(ZN-ZEM, (30, 34, 38), 500), ZEM+.2, .45)
for i in range(9): s(X.metal(.3, (1800, 2600), 9), ZEM+.2+i*.17, .10)
for a in (TY-1.3, TY-.5, TY+.3): s(X.sub_pulse(), a, .7)
for i in range(5): s(X.clank(1.2), ZN+.75+i*.3, .4)
s(chain(1.2, .7), ZN+.8); s(X.lamp(), FAR+.02, 1.2); s(X.charge(.5), FAR, .3)
s(X.horn(1.5), GUD+.08, 1.0); s(steam(1.4, .6), GUD+.08); s(X.horn(1.2), VP+.5, .7)
# бой
s(X.engine(MO-VP+.6, (55, 72, 70)), VP-.1, .55); s(X.tracks(MO-VP+.5), VP, .4); s(X.grind(MO-VP), VP, .14)
for q in (.35, .95, 1.6, 2.2, 2.9, 3.5, 4.1, 4.7, 5.3, 6.0): s(X.metal(.6, (600, 1300, 2300), 5), VP+.6+q, .45); s(X.cannon(), VP+.5+q, .22)
for a in FT: s(X.cannon(), a, 1.2); s(X.blast(2.4), a+.12, .9); s(X.rubble(1.0), a+.3, .35)
s(roar(OS-MO+.4, .9), MO); s(X.engine(1.4, (50, 30, 12)), MO+.1, .5); s(crackle(I5-MO, .6), MO+.2)
s(X.clank(.6), OS+.7, .7); s(X.sub_pulse(), OS+.9, .6); s(X.servo(.7), I5+.1, .3)
for i in range(6): s(X.sub_pulse(.7), I5+.2+i*.75, .7)
s(X.clank(.7), C2+.4, .4); s(X.servo(.6, 500, 260), MST-.2, .35)
s(X.cannon(), OG, 1.5); s(whoosh(.8, 1.0), OG+.05); s(X.blast(3.4), HIT, 1.5); s(X.hit(38, 1.8), HIT, 1.1); s(creak(1.8, 1.2), HIT+.3); s(X.metal(2.0, (130, 310, 540), 1.6), HIT+.35, .5); s(X.rubble(2.4, 70), HIT+.3, .9)
for i, d in enumerate((1.0, 1.25, 1.7, 2.0)): s(splash(1.0, 1.6), HIT+d)
# рассвет
s(crackle(2.4, .25), TI); s(X.clank(1.0), TI+.4, .6); s(X.windy(ON-TI+1, 420), TI+.2, .16)
for i in range(4): s(flap(.5, 3, .07), ON+.2+i*.42)
for i in range(9): s(whoosh(.12, .22), A+.45+i*(ISP-A-.7)/9)
s(X.hit(55), ISP+.35, .5); s(flap(.35, 4, .08), ISP+1.0); s(X.horn(1.3), ISP+1.5, .30)
bus.write(sys.argv[2])
