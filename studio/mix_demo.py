# звук пробы «Кто сверлит?»: только эффекты, без голоса и музыки. python3 studio/mix_demo.py out.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
import scipy.io.wavfile as wf
T = 16.0; N = int(T*SR); X = np.zeros((N, 2)); rng = np.random.default_rng(3)
def s(x, a, g=1.):
    x = x if x.ndim == 2 else np.stack([x, x], 1); i = int(a*SR); n = min(len(x), N-i)
    if n > 0: X[i:i+n] += x[:n]*g
tt = lambda d: np.arange(int(d*SR))/SR
def drill(d, muf=False):
    y = tt(d); f = 95*np.minimum(1, y*7)*np.minimum(1, (d-y)*5+.15); p = 2*np.pi*np.cumsum(f)/SR
    x = .5*np.sign(np.sin(p))+.4*np.sin(p*7)+.3*np.sin(p*13.02)+.5*rng.standard_normal(len(y)); x *= np.minimum(1, y*12)*np.minimum(1, (d-y)*9)
    return lpf(x, 420)*.75 if muf else lpf(hpf(x, 160), 5200)*.24
# кухня: часы, чайник, тихий гул
for a, b in ((0, 5.4), (9, 10.5)):
    s(lpf(rng.standard_normal(int((b-a)*SR)), 220)*.05, a)
    for k in np.arange(a+.3, b-.1, .5): s(pop(.10), k)
s(steam(5.2, .05), 0)
for k in (.7, .86, 1.05, 1.5, 1.62, 2.1, 2.3, 2.42): s(pop(.12), k)
s(drill(1.45, True), 3.92, 1.0); s(rumble(1.4, .12), 3.95)
# подъезд: шаги, стук, гул лампы
s(lpf(rng.standard_normal(int(3.6*SR)), 180)*.06, 5.4); s(lpf(rng.standard_normal(int(5.5*SR)), 180)*.06, 10.5)
for k in np.arange(5.55, 7.0, .39): s(thud(.35, 120), k); s(crunch(.06), k)
for k in np.arange(0, 6): s(knock(.9), 7.08+k/3)
for k in np.arange(0, 3): s(knock(.55), 9.12+k/3)
s(boing(.35), 9.2); s(clang(.08), 10.62); s(creak(.7, .55), 10.72); s(whoosh(.4, .35), 10.8); s(thud(.5, 80), 11.2)
s(drill(1.6, True), 11.5, .45); s(whoosh(.3, .3), 12.35); s(drill(1.25), 13.15); s(clang(.12), 14.5); s(pop(.45), 14.92)
X = np.tanh(X*1.1); X *= np.clip((T-np.arange(N)/SR)/.35, 0, 1)[:, None]; X *= .7/np.abs(X).max()
wf.write(sys.argv[1], SR, (X*32767).astype(np.int16)); print("ok")
