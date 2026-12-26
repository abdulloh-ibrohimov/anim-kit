# звук пробы «Крот» (shows/bur.js): только эффекты. python3 studio/mix_bur.py out.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
import scipy.io.wavfile as wf
T = 15.0; N = int(T*SR); X = np.zeros((N, 2)); rng = np.random.default_rng(5); t = np.arange(N)/SR
def s(x, a, g=1., pan=0.):
    x = x if x.ndim == 2 else np.stack([x*(1-max(0, pan)), x*(1+min(0, pan))], 1); i = int(a*SR); n = min(len(x), N-i)
    if n > 0: X[i:i+n] += x[:n]*g
def env(*p): return np.interp(t, [a for a, _ in p], [b for _, b in p])
nz = lambda: rng.standard_normal(N)
def hit(f0, d, g=1., k=5):  # тяжёлый удар: падающий тон и гул
    y = np.arange(int(d*SR))/SR; f = f0*(.45+.55*np.exp(-y*9)); return g*(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-y*k/d)+.5*lpf(rng.standard_normal(len(y)), 900)*np.exp(-y*16/d))
def metal(d, fs, g=1.):
    y = np.arange(int(d*SR))/SR; return g*sum(np.sin(2*np.pi*f*y+i)*np.exp(-y*(3+i*1.6)/d) for i, f in enumerate(fs))/len(fs)
# мотор: обороты растут после кнопки, под нагрузкой садятся
rpm = env((0, 0), (.8, 0), (1.7, 34), (3.2, 46), (5.9, 58), (6.05, 40), (6.6, 47), (8.55, 52), (9.5, 54), (9.6, 40), (10.4, 60), (15, 46)); ph = 2*np.pi*np.cumsum(rpm)/SR
eng = sum(np.sin(ph*k+k*k)/k**.8 for k in (1, 2, 3, 4, 6, 8)); eng = np.tanh(eng*1.2)*(1+.35*np.sin(ph*.5))+.25*lpf(nz(), 500)
vol = env((0, 0), (.8, 0), (1.5, .30), (5.9, .34), (6.05, .40), (8.58, .40), (8.62, .10), (9.5, .14), (9.56, .42), (11.9, .34), (13, .26), (15, .22))
muf = lpf(eng, 170); clr = lpf(eng, 1500); far = ((t > 8.6) & (t < 9.55)).astype(float); X += ((clr*(1-far)+muf*far)*vol)[:, None]
# свист раскрутки бура и скрежет в скале
w = env((0, 0), (1.4, 0), (4.2, 1), (15, 1)); p2 = 2*np.pi*np.cumsum(120+520*w)/SR; X += (np.sin(p2)*.5+np.sin(p2*1.503)*.3)[:, None]*(env((0, 0), (1.5, 0), (4.4, .035), (8.58, .035), (8.6, 0), (9.6, .03), (12, .02), (15, .01)))[:, None]
grd = hpf(lpf(nz(), 4200), 350)*(.55+.45*np.sin(ph*1.5))*(.7+.3*np.sign(np.sin(2*np.pi*23*t))); ge = env((0, 0), (5.99, 0), (6.03, .36), (8.58, .33), (8.6, 0), (15, 0)); X += np.stack([grd*ge, np.roll(grd, 300)*ge], 1)
X += (lpf(nz(), 240)*env((0, 0), (8.6, 0), (9.0, .5), (9.5, 1.1), (9.56, 0), (15, 0)))[:, None]
X += (lpf(hpf(nz(), 200), 900)*env((0, .05), (8.58, .05), (8.6, .10), (9.5, .08), (10.6, .02), (12.4, .10), (15, .12))*(1+.5*np.sin(2*np.pi*.35*t)))[:, None]
# кнопка, прожекторы по одному, гудок, тросы
s(whoosh(.25, .4), .26); s(hit(120, .3, .7), .455); s(metal(.35, (820, 1310, 2470), .4), .46)
for i, d in enumerate((0, .10, .14, .24, .28, .38, .42)): s(hit(95+8*i, .4, .55), .62+d, 1, (-1)**i*.35); s(metal(.5, (410+31*i, 1093, 1720), .22), .62+d, 1, (-1)**i*.35)
s(hit(55, 1.1, .8), 1.45)
# гусеницы: лязг; шестерни; пар
for k in np.arange(2.36, 5.95, .155): g = .9 if k < 3.35 else .4; s(metal(.16, (300+60*rng.random(), 760, 1900), .20*g), k, 1, rng.uniform(-.4, .4)); s(hit(70, .16, .22*g), k)
for k in np.arange(3.36, 4.42, .12): s(metal(.12, (540, 1240, 2600), .20), k, 1, .2)
s(steam(.5, .16), 3.7); s(steam(.5, .10), 4.7)
# удар в скалу, камни
s(hit(60, 1.6, 1.5), 6.0); s(metal(1.0, (210, 433, 1180), .5), 6.0)
for k in np.sort(rng.uniform(6.1, 8.5, 34)): s(thud(rng.uniform(.10, .34), rng.uniform(70, 190)), k, 1, rng.uniform(-.7, .7))
for k in np.sort(rng.uniform(8.95, 9.5, 14)): s(thud(rng.uniform(.1, .3), rng.uniform(120, 260)), k, 1, rng.uniform(-.7, .7))
# прорыв
y = np.arange(int(3.2*SR))/SR; bl = lpf(rng.standard_normal(len(y)), 2600)*np.exp(-y*3.4)+1.6*lpf(rng.standard_normal(len(y)), 300)*np.exp(-y*1.5); s(np.tanh(bl*1.5), 9.54, 1.25); s(hit(48, 2.4, 2.0, 4), 9.54); s(metal(1.6, (180, 377, 910), .35), 9.6)
for k in np.sort(9.9+rng.exponential(.75, 60)): s(thud(rng.uniform(.12, .5), rng.uniform(55, 170)), k, 1, rng.uniform(-.8, .8))
# победный гудок машины: два коротких, один длинный
def horn(d): y = np.arange(int(d*SR))/SR; x = sum(np.sign(np.sin(2*np.pi*f*y+.4*i))*.33 for i, f in enumerate((155.6, 196., 233.1))); return lpf(x, 1500)*np.minimum(1, y*25)*np.minimum(1, (d-y)*14)
for a, d in ((12.0, .22), (12.34, .22), (12.70, 1.25)):
    h = horn(d); s(h, a, .40); [s(lpf(h, 900), a+.31*i, .40*.42**i, (-1)**i*.6) for i in (1, 2, 3)]
X = np.tanh(X*.85); X *= (np.clip(t/.03, 0, 1)*np.clip((T-t)/.4, 0, 1))[:, None]; X *= .82/np.abs(X).max(); wf.write(sys.argv[1], SR, (X*32767).astype(np.int16)); print("ok")
