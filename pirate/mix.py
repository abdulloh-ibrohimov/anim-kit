#!/usr/bin/env python3
# Mix for «Плот → пиратский корабль»: voice + ElevenLabs music (ducked) + synthesized SFX. No crowd noise.
import numpy as np, subprocess, sys, os, wave
from scipy import signal
SR = 44100; TOTAL = 96.0; N = int(TOTAL*SR)
D = sys.argv[1]; OUT = sys.argv[2]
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
voice = load(os.path.join(D, "voice.mp3")); mus = load(os.path.join(D, "music.mp3"))
V = np.zeros((N, 2)); place(V, voice, 0.0)
tt = np.arange(N)/SR
# voice activity envelope (fast attack, slow release) -> music sits under the voice
a = np.abs(V[:, 0]); env = signal.lfilter([1], [1, -.9992], a)*(1-.9992); env = np.clip(env/(np.percentile(env, 95)+1e-9), 0, 1)
from scipy.ndimage import maximum_filter1d, uniform_filter1d
mask = maximum_filter1d((env > .12).astype(float), size=int(.7*SR))   # hold ducking through short pauses
act = np.clip(uniform_filter1d(mask, size=int(.25*SR)), 0, 1)
Mu = np.zeros((N, 2)); place(Mu, mus, 0.0)
rms = lambda x: np.sqrt((x**2).mean())+1e-9
vr0 = rms(V[act > .9, 0]); mr0 = rms(Mu[:, 0])
sg = vr0*10**(-12/20)/(mr0*.62)                      # under speech: music 12 dB below voice
gap_db = 7 + 3*np.clip((tt-84.5)/.6, 0, 1)*np.clip((95.5-tt)/1.0, 0, 1) + 2*np.clip((tt-27.0)/.4, 0, 1)*np.clip((28.5-tt)/.4, 0, 1)
g = sg*(10**(gap_db/20)*(1-act) + act)
Mu *= g[:, None]
mloc = np.sqrt(np.maximum(uniform_filter1d(Mu[:, 0]**2, size=int(.4*SR)), 0))*.62+1e-9
lim = np.minimum(1, vr0*10**(-10/20)/mloc)
lim = uniform_filter1d(lim, size=int(.2*SR))
Mu *= (1-act+act*lim)[:, None]; Mu *= np.clip((96.0-tt)/1.6, 0, 1)[:, None]

X = np.zeros((N, 2))
cuts = [2.6, 6.2, 8.1, 11.1, 13.9, 16.35, 20.4, 23.0, 27.0, 31.0, 36.85, 39.3, 43.3, 46.2, 51.0, 56.7, 62.0, 65.6, 69.4, 72.2, 74.9, 77.0, 78.2, 80.3, 83.4, 84.5, 87.3, 89.2]
for c in cuts: place(X, whoosh(.45), c-.3, .4)
# shark rams
place(X, thud(1.0, 50), 7.2); place(X, splash(1.3, 1.4), 7.2); place(X, creak(.6, .7), 7.3)
place(X, thud(.7, 60), 12.0); place(X, knock(.6), 12.0); place(X, splash(.7, .8), 12.0)
for k in range(4): place(X, knock(.45), 8.75+k*.38)
place(X, creak(.9, .6), 9.9)
for k in range(4): place(X, splash(.25, .5), 14.1+k*.6)
place(X, crackle(.45, .9), 16.5); place(X, thud(.8, 70), 17.6); place(X, flap(.8, 7, .1), 18.3); place(X, whoosh(1.0, .8), 18.5)
for k in range(4): place(X, whoosh(.25, .8), 20.6+k*.6)
for k in range(3): place(X, knock(.45), 23.3+k*.3)
place(X, creak(1.2, .8), 25.0)
# storm
place(X, rumble(3.0, .8), 27.2); place(X, boom(.8), 28.0); place(X, boom(.7), 30.25); place(X, boom(.7), 33.9)
place(X, crackle(12.0, .18), 27.0); place(X, splash(1.0, 1.4), 29.0); place(X, creak(1.2, .8), 29.3)
for k in range(9): place(X, knock(.4), 31.05+k*.2)
place(X, creak(.6, .6), 33.1); place(X, thud(.7, 60), 34.7); place(X, splash(1.0, 1.0), 35.1)
for k in range(3): place(X, splash(.6, .8), 36.9+k*.75)
for k in range(8): place(X, knock(.4), 39.4+k*.19)
place(X, creak(1.0, .7), 41.0); place(X, thud(.6, 70), 42.1)
place(X, whoosh(.6, .9), 44.0); place(X, splash(.4, .6), 44.4)
for k in range(3): place(X, thud(.45, 80), 45.3+k*.42)
place(X, creak(1.0, .8), 46.3); place(X, creak(1.0, .8), 47.6)
for k in range(5): place(X, knock(.35), 47.6+k*.2)
place(X, thud(.6, 70), 48.8); place(X, flap(.6, 6, .1), 49.5)
# night / anchor
place(X, rumble(2.5, .4), 51.2); place(X, whoosh(.7, .9), 53.1); place(X, splash(1.1, 1.3), 54.0); place(X, chain(.7, .8), 53.9); place(X, clang(.9), 54.65); place(X, creak(.8, .8), 54.7)
place(X, sweep(1.0, 200, 1200, .6), 58.4); place(X, creak(1.0, .6), 58.5)
for k in range(4): place(X, knock(.35), 59.7+k*.2)
place(X, thud(.6, 70), 65.7); place(X, flap(.7, 8, .1), 66.7); place(X, sweep(1.2, 200, 1600, .6), 66.8)
place(X, rumble(2.2, .6), 69.5)
for k in range(8): place(X, crunch(.4), 72.25+k*.17)
place(X, rumble(1.2, .6), 73.6)
# cannon loading cutaway
place(X, pop(.6), 75.1); place(X, knock(.6), 75.55); place(X, clang(.6), 76.0); place(X, crackle(.4, .7), 76.2); place(X, boom(1.2), 76.62); place(X, thud(1.0, 45), 76.62)
place(X, boom(.9), 77.0); place(X, whoosh(1.0, .6), 77.1); place(X, splash(1.0, 1.2), 78.15)
place(X, boom(.6), 78.9); place(X, debris(1.1), 79.45); place(X, crunch(.9), 79.45); place(X, thud(.9, 50), 79.45)
place(X, water_pour(3.0, .8), 80.3)
for k in range(3): place(X, creak(.5, .5), 80.5+k*1.26)
for k in range(5): place(X, knock(.5), 82.45+k*.21)
place(X, knock(.6), 83.75); place(X, knock(.6), 83.95)
for k in range(4): place(X, boom(1.1), 84.6+k*.25); place(X, debris(.8), 85.2+k*.25)
place(X, rumble(1.5, .5), 85.0); place(X, flap(.8, 8, .12), 87.4); place(X, sweep(1.2, 300, 2400, .6), 88.6)
Xg = X*.5
# keep SFX under the voice too
Xg *= (1 - .45*act)[:, None]
mix = V*1.0 + Mu*.62 + Xg
mix = np.tanh(mix*1.1)/1.1
# report: music level under speech vs the typical voice level
ml = np.sqrt(np.maximum(uniform_filter1d((Mu[:, 0]*.62)**2, size=int(.5*SR)), 0))+1e-9
mm = 20*np.log10(vr0/ml[act > .9])
print("music under speech: min %.1f dB, median %.1f dB below voice" % (mm.min(), np.median(mm)))
with wave.open(OUT, "wb") as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(mix, -1, 1)*32767).astype(np.int16).tobytes())
print("ok", OUT)
