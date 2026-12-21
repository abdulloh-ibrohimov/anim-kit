#!/usr/bin/env python3
# Mix for «Машина»: voice + ElevenLabs music (ducked) + synthesized SFX. No crowd noise.
import numpy as np, subprocess, sys, os, wave
from scipy import signal
SR = 44100; TOTAL = 84.0; N = int(TOTAL*SR)
D = sys.argv[1]; OUTF = sys.argv[2]
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64)/32768
rng = np.random.default_rng(3); T = lambda n: np.arange(n)/SR
def place(buf, sig, t0, g=1.0):
    i = int(t0*SR); n = min(len(sig), len(buf)-i)
    if n > 0: buf[i:i+n] += sig[:n]*g
mono = lambda s: np.stack([s, s], 1)
def lpf(x, f): return signal.lfilter(*signal.butter(2, f/(SR/2)), x)
def hpf(x, f): return signal.lfilter(*signal.butter(2, f/(SR/2), "high"), x)
def bp(x, lo, hi): return signal.lfilter(*signal.butter(2, [lo/(SR/2), hi/(SR/2)], "band"), x)
def dec(n, k): return np.exp(-T(n)*k)

def whoosh(dur=.5, g=1.):
    n = int(dur*SR); t = T(n); x = rng.standard_normal(n); o = np.zeros(n)
    for k in range(0, n, 512): o[k:k+512] = lpf(x[k:k+512], 300+3500*(k/n)**1.3)
    return mono(o*np.sin(np.pi*t/dur)**2*.35*g)
def thud(g=1., f=55):
    n = int(.9*SR); t = T(n); s = np.sin(2*np.pi*(f+60*np.exp(-t*25))*t)*dec(n, 6) + lpf(rng.standard_normal(n), 400)*dec(n, 14)*.6
    return mono(s*.8*g)
def rumble(dur, g=1.):
    n = int(dur*SR); t = T(n); s = lpf(rng.standard_normal(n), 140)*3 + lpf(rng.standard_normal(n), 900)*.25
    e = np.minimum(1, t/.15)*np.minimum(1, (dur-t)/.4)
    return mono(s*e*.5*g)
def knock(g=1.):
    n = int(.15*SR); t = T(n); s = np.sin(2*np.pi*420*t)*dec(n, 40) + bp(rng.standard_normal(n), 800, 3000)*dec(n, 60)*.5
    return mono(s*.5*g)
def pop(g=1.):
    n = int(.12*SR); t = T(n); s = np.sin(2*np.pi*(300+500*np.exp(-t*40))*t)*dec(n, 35)
    return mono(s*.35*g)
def crackle(dur, g=1.):
    n = int(dur*SR); s = lpf(rng.standard_normal(n), 2500)*.15
    for _ in range(int(dur*40)):
        i = rng.integers(0, n-800); s[i:i+800] += bp(rng.standard_normal(800), 1500, 6000)*dec(800, 120)*rng.uniform(.3, 1.2)
    t = T(n); return mono(s*np.minimum(1, t/.3)*np.minimum(1, (dur-t)/.5)*.5*g)
def arrow(g=1.):
    n = int(.45*SR); t = T(n); s = bp(rng.standard_normal(n), 2500, 7000)*np.sin(np.pi*t/.45)**2
    return np.stack([s*(1-t), s*t], 1)*.35*g
def splash(g=1., dur=1.2):
    n = int(dur*SR); t = T(n); s = lpf(rng.standard_normal(n), 3000)*dec(n, 4) + lpf(rng.standard_normal(n), 300)*dec(n, 8)
    return mono(s*.5*g)
def water_pour(dur, g=1.):
    n = int(dur*SR); t = T(n); s = bp(rng.standard_normal(n), 300, 4000)*(1+.3*np.sin(2*np.pi*7*t))
    return mono(s*np.minimum(1, t/.2)*np.minimum(1, (dur-t)/.3)*.35*g)
def chain(dur, g=1.):
    n = int(dur*SR); s = np.zeros(n)
    for k in range(int(dur*14)):
        i = int(k/14*SR + rng.uniform(0, .02)*SR)
        if i+3000 < n: s[i:i+3000] += np.sin(2*np.pi*rng.uniform(1800, 3200)*T(3000))*dec(3000, 50)*.4
    return mono(s*g)
def clang(g=1.):
    n = int(1.2*SR); t = T(n); s = sum(np.sin(2*np.pi*f*t)*dec(n, k) for f, k in [(620, 5), (1310, 7), (2100, 9), (2950, 12)])*.25 ; th = thud(.6, 70)[:, 0]; s[:len(th)] += th
    return mono(s*g)
def boom(g=1.):
    n = int(3*SR); t = T(n); s = np.sin(2*np.pi*(38+80*np.exp(-t*8))*t)*dec(n, 1.6)*1.2 + lpf(rng.standard_normal(n), 600)*dec(n, 2.5)
    return mono(s*.8*g)
def debris(g=1.):
    n = int(2*SR); s = lpf(rng.standard_normal(n), 1500)*dec(n, 2)*.6
    for _ in range(25):
        i = rng.integers(0, n-4000); s[i:i+4000] += bp(rng.standard_normal(4000), 400, 3000)*dec(4000, 30)*rng.uniform(.3, 1)
    return mono(s*.6*g)
def drum_hit(g=1.): return thud(g, 48)

def sweep(dur=.7, f0=300, f1=2400, g=1.):
    n = int(dur*SR); t = T(n); f = f0*(f1/f0)**(t/dur); s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/dur)**2*.25
    s += bp(rng.standard_normal(n), 2000, 6000)*np.sin(np.pi*t/dur)**2*.08
    return mono(s*g)
def beat(g=1.):
    n = int(.25*SR); t = T(n); s = np.sin(2*np.pi*(60+30*np.exp(-t*30))*t)*dec(n, 18)
    return mono(s*.7*g)
def bubbles(dur, g=1.):
    n = int(dur*SR); s = np.zeros(n)
    for _ in range(int(dur*14)):
        i = rng.integers(0, n-3000); f = rng.uniform(300, 1100); tt = T(3000); s[i:i+3000] += np.sin(2*np.pi*f*(1+tt*8)*tt)*dec(3000, 40)*rng.uniform(.3, 1)
    return mono(s*.25*g)
def flap(g=1., n_=6, per=.12):
    o = np.zeros(int(n_*per*SR)+4000)
    for k in range(n_): i = int(k*per*SR); o[i:i+4000] += lpf(rng.standard_normal(4000), 900)*dec(4000, 30)
    return mono(o*.6*g)
def screech(g=1.):
    n = int(.7*SR); t = T(n); f = 2400-900*t/.7 + 120*np.sin(2*np.pi*30*t); s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.7)**1.5
    s += bp(rng.standard_normal(n), 2000, 5000)*.3*np.sin(np.pi*t/.7)
    return mono(s*.18*g)
def snap(g=1.):
    n = int(.12*SR); s = bp(rng.standard_normal(n), 1500, 7000)*dec(n, 60) + np.sin(2*np.pi*900*T(n))*dec(n, 80)*.5
    return mono(s*.8*g)
def roar(dur, g=1.):
    n = int(dur*SR); t = T(n); s = bp(rng.standard_normal(n), 120, 1800)*1.4 + lpf(rng.standard_normal(n), 200)*1.5
    e = np.minimum(1, t/.08)*np.minimum(1, (dur-t)/.35)
    return mono(s*e*.5*g)

def growl(dur, g=1.):
    n = int(dur*SR); t = T(n); f = 70+15*np.sin(2*np.pi*3*t); s = np.sin(2*np.pi*np.cumsum(f)/SR)*(1+.5*np.sin(2*np.pi*23*t)) + bp(rng.standard_normal(n), 90, 700)*1.2
    e = np.minimum(1, t/.15)*np.minimum(1, (dur-t)/.3)
    return mono(s*e*.45*g)
def crunch(g=1.):
    n = int(.07*SR); s = bp(rng.standard_normal(n), 1200, 6000)*dec(n, 70)
    return mono(s*.6*g)
def creak(dur, g=1.):
    n = int(dur*SR); t = T(n); f = 180+60*np.sin(2*np.pi*.8*t); s = signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*(.5+.5*np.sin(2*np.pi*11*t))
    return mono(lpf(s, 1500)*np.minimum(1, t/.1)*np.minimum(1, (dur-t)/.2)*.25*g)
def zap(dur=.5, g=1.):
    n = int(dur*SR); x = np.random.randn(n)*.5 + .5*np.sign(np.sin(2*np.pi*np.cumsum(120+80*np.random.rand(n))/SR))
    return np.stack([bp(x, 900, 6000)*dec(n, 3)*g]*2, 1)
def motor(dur, f0=90, f1=260, g=1.):
    n = int(dur*SR); f = np.linspace(f0, f1, n); x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4
    return np.stack([lpf(x, 1800)*np.clip(T(n)/.1, 0, 1)*np.clip((dur-T(n))/.2, 0, 1)*g]*2, 1)
def glass(g=1.):
    n = int(.9*SR); x = sum(np.sin(2*np.pi*f*T(n))*dec(n, 5+i) for i, f in enumerate([2800, 3900, 5200, 6600]))*.2 + np.random.randn(n)*dec(n, 14)*.5
    return np.stack([hpf(x, 1500)*g]*2, 1)
def boing(g=1.):
    n = int(.6*SR); f = 180+120*np.sin(2*np.pi*9*T(n))*dec(n, 4)
    return np.stack([np.sin(2*np.pi*np.cumsum(f)/SR)*dec(n, 5)*.6*g]*2, 1)
def beep(g=1.):
    n = int(.25*SR); return np.stack([np.sin(2*np.pi*1800*T(n))*np.clip((.25-T(n))/.05, 0, 1)*.4*g]*2, 1)
def steam(dur, g=1.):
    n = int(dur*SR); t = T(n); s = hpf(rng.standard_normal(n), 3000)*(1+.4*np.sin(2*np.pi*5*t))
    return mono(s*np.minimum(1, t/.05)*np.minimum(1, (dur-t)/.5)*.3*g)
def wind(dur, g=1.):
    n = int(dur*SR); t = T(n); s = bp(rng.standard_normal(n), 200, 1400)*(1+.6*np.sin(2*np.pi*.3*t+1))
    return mono(s*np.minimum(1, t/1.5)*np.minimum(1, (dur-t)/1.5)*.35*g)
def siren(dur, g=1.):
    n = int(dur*SR); t = T(n); f = 750+250*np.sign(np.sin(2*np.pi*1.6*t))
    return mono(np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1, t/.1)*np.minimum(1, (dur-t)/.2)*.15*g)

# --- timings straight from words.js (same idea as wt() in scene.js) ---
import json, re
WORDS = json.loads(re.search(r"\[.*\]", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "words.js"), encoding="utf-8").read(), re.S).group(0))
clean = lambda s: re.sub(r"[^а-яёa-z\-]", "", s.lower())
_cur = [0]
def wt(stem, end=False):
    for i in range(_cur[0], len(WORDS)):
        if clean(WORDS[i][0]).startswith(stem): _cur[0] = i+1; return WORDS[i][2 if end else 1]
    print("MISSING", stem); return WORDS[min(_cur[0], len(WORDS)-1)][1]

voice = load(os.path.join(D, "voice.mp3")); mus = load(os.path.join(D, "music.mp3"))
V = np.zeros((N, 2)); place(V, voice, 0.0)
tt = np.arange(N)/SR
a = np.abs(V[:, 0]); env = signal.lfilter([1], [1, -.9992], a)*(1-.9992); env = np.clip(env/(np.percentile(env, 95)+1e-9), 0, 1)
from scipy.ndimage import maximum_filter1d, uniform_filter1d
mask = maximum_filter1d((env > .12).astype(float), size=int(.7*SR))
act = np.clip(uniform_filter1d(mask, size=int(.25*SR)), 0, 1)
Mu = np.zeros((N, 2)); place(Mu, mus[:N], 0.0)
rms = lambda x: np.sqrt((x**2).mean())+1e-9
vr0 = rms(V[act > .9, 0]); mr0 = rms(Mu[:, 0])
sg = vr0*10**(-12/20)/(mr0*.62)
VEND = WORDS[-1][2]
gap_db = 7 + 3*np.clip((tt-VEND-.2)/.5, 0, 1)
g = sg*(10**(gap_db/20)*(1-act) + act)
Mu *= g[:, None]
mloc = np.sqrt(np.maximum(uniform_filter1d(Mu[:, 0]**2, size=int(.4*SR)), 0))*.62+1e-9
lim = np.minimum(1, vr0*10**(-10/20)/mloc)
lim = uniform_filter1d(lim, size=int(.2*SR))
Mu *= (1-act+act*lim)[:, None]; Mu *= np.clip((TOTAL-tt)/1.6, 0, 1)[:, None]

X = np.zeros((N, 2))
HOR = wt("горизонт"); FRAME = wt("рама"); PUSH = wt("толкаешь"); STOP0 = wt("встаёт")
ENGINE = wt("мотор"); XR1 = wt("внутри"); BOOM1 = wt("взрыва"); ROAR = wt("мотор"); SPIN = wt("буксуют")
GEAR = wt("коробку"); XR2 = wt("маленькая"); CLIMB = wt("заползаешь"); CACT = wt("кактус"); HIT = wt("бах")
STEER = wt("руль"); DODGE = wt("объезжаешь"); STOPQ = wt("остановиться"); CLIFF = wt("обрыв"); XR3 = wt("колодки")
HALT = wt("замираешь"); ROCKS = wt("камни"); BONK = wt("голова"); SPRING = wt("пружины"); SMOOTH = wt("плывёт")
STEAM = wt("пар"); RAD = wt("радиатор"); XR4 = wt("жидкость"); DARK = wt("буря"); BATT = wt("аккумулятор")
LIGHT = wt("фары"); BEAM = wt("свет"); BODY = wt("кузов"); GLASS = wt("стёкла"); RACE = wt("вперёд")
R1 = wt("горка"); R2 = wt("поворот"); R3 = wt("кочки"); R4 = wt("тормоз"); OUT = wt("буря")
CONG = wt("поздравляю"); POLICE = wt("полиция"); ASK = wt("права"); PUNCH = wt("водить")
XR1E = min(ROAR-.15, XR1+3.3); XR2E = min(CLIMB-.1, XR2+3.3); XR3E = min(HALT-.35, XR3+2.6); XR4E = DARK-.15
# camera cuts (same list as sh(...) in scene.js)
cuts = [HOR, FRAME, PUSH, ENGINE, XR1, XR1E, SPIN, GEAR, XR2, XR2E, CACT, STEER, STOPQ, XR3, XR3E, ROCKS, SPRING, STEAM, XR4, XR4E,
        BEAM, BODY, RACE, R1, R2, R3, R4, OUT, POLICE, PUNCH]
for c in cuts: place(X, whoosh(.45), c-.3, .4)
for c in [XR1, XR2, XR3, XR4]: place(X, sweep(.6, 400, 2400, .5), c-.1)

place(X, wind(HOR+12, .7), 0.0); place(X, thud(.6, 50), 1.84)
place(X, clang(.7), FRAME); place(X, clang(.5), FRAME+.45)
place(X, creak(1.3, .7), PUSH+.2); place(X, thud(.5, 60), STOP0)
place(X, clang(.8), ENGINE); place(X, motor(1.2, 60, 160, .6), ENGINE+.4)
for k in range(5): place(X, pop(.8), XR1+.6+k*.6)
place(X, motor(2.0, 120, 320, .7), ROAR); place(X, motor(2.6, 300, 380, .5), SPIN); place(X, crackle(2.2, .5), SPIN)
place(X, clang(.7), GEAR)
for k in range(6): place(X, knock(.35), XR2+.4+k*.4)
place(X, motor(2.0, 110, 150, .6), CLIMB-.3)
place(X, boom(.6), HIT); place(X, crunch(1.0), HIT); place(X, debris(.5), HIT+.05)
place(X, clang(.6), STEER); place(X, motor(1.5, 160, 230, .4), DODGE-.4); place(X, whoosh(.6, .9), DODGE)
place(X, screech(1.), CLIFF); place(X, debris(.4), CLIFF+.3)
place(X, screech(1.2), XR3+.3); place(X, thud(.8, 55), HALT); place(X, debris(.35), HALT+.4)
for k in range(6): place(X, thud(.5, 70+10*k), ROCKS+.1+k*.28)
place(X, knock(1.0), BONK+.3); place(X, clang(.6), SPRING); place(X, boing(1.), SPRING+.5); place(X, boing(.8), SMOOTH)
place(X, steam(3.0, 1.), STEAM-.2); place(X, clang(.5), RAD); place(X, water_pour(2.2, .6), XR4); place(X, motor(2.0, 400, 420, .25), XR4+.6)
place(X, wind(3.5, 1.1), DARK-.3); place(X, rumble(2.5, .5), DARK)
place(X, clang(.6), BATT); place(X, zap(.5, .6), BATT+.3); place(X, snap(.8), LIGHT); place(X, sweep(.8, 300, 2400, .6), BEAM)
place(X, clang(.8), BODY); place(X, glass(.6), GLASS); place(X, whoosh(1.0, 1.), RACE)
place(X, motor(OUT-RACE+.6, 160, 360, .6), RACE)
place(X, whoosh(.6, .7), R1); place(X, screech(.4), R2); place(X, thud(.5, 60), R3); place(X, thud(.5, 70), R3+.3); place(X, screech(.7), R4)
place(X, sweep(1.0, 300, 2400, .5), CONG); place(X, thud(.6, 50), CONG+.6)
place(X, siren(2.6, 1.), POLICE-1.3); place(X, screech(.5), POLICE)
place(X, pop(1.), PUNCH+1.6)
Xg = X*.5
Xg *= (1 - .45*act)[:, None]
mix = V*1.0 + Mu*.62 + Xg
mix = np.tanh(mix*1.1)/1.1
ml = np.sqrt(np.maximum(uniform_filter1d((Mu[:, 0]*.62)**2, size=int(.5*SR)), 0))+1e-9
mm = 20*np.log10(vr0/ml[act > .9])
print("music under speech: min %.1f dB, median %.1f dB below voice" % (mm.min(), np.median(mm)))
with wave.open(OUTF, "wb") as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(mix, -1, 1)*32767).astype(np.int16).tobytes())
print("ok", OUTF)
