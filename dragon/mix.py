#!/usr/bin/env python3
# Mix for «Ящерица → дракон»: voice + ElevenLabs music (ducked) + synthesized SFX. No crowd noise.
import numpy as np, subprocess, sys, os, wave
from scipy import signal
SR = 44100; TOTAL = 89.6; N = int(TOTAL*SR)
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
gap_db = 7 + 3*np.clip((tt-64.5)/.8, 0, 1)*np.clip((83-tt)/1.0, 0, 1) + 3*np.clip((tt-47.2)/.3, 0, 1)*np.clip((48.6-tt)/.4, 0, 1)
g = sg*(10**(gap_db/20)*(1-act) + act)
Mu *= g[:, None]
mloc = np.sqrt(np.maximum(uniform_filter1d(Mu[:, 0]**2, size=int(.4*SR)), 0))*.62+1e-9
lim = np.minimum(1, vr0*10**(-10/20)/mloc)
lim = uniform_filter1d(lim, size=int(.2*SR))
Mu *= (1-act+act*lim)[:, None]; Mu *= np.clip((89.5-tt)/2.0, 0, 1)[:, None]

X = np.zeros((N, 2))
cuts = [2.23, 4.95, 8.65, 12.72, 14.35, 20.62, 28.45, 36.15, 44.2, 45.93, 48.2, 50.3, 54.6, 60.85, 64.92, 67.42, 71.3, 76.18, 82.3, 84.68]
for c in cuts: place(X, whoosh(.45), c-.3, .5)
place(X, boom(1.3), 2.23); place(X, debris(.7), 2.4); place(X, rumble(6, .5), 2.3)
for t0 in [14.45, 28.55, 54.7, 67.52]: place(X, sweep(.75), t0)
for k in range(6): place(X, pop(.35), 16.0+k*.42)
place(X, pop(.7), 19.4)
for k in range(8): place(X, pop(.3), 22.1+k*.28)
place(X, flap(.7, 3, .3), 25.2); place(X, flap(.6, 2, .25), 27.4)
place(X, thud(.6, 80), 31.0); for_ = [32.5, 32.9, 33.3]
for t0 in for_: place(X, pop(.4), t0)
# accelerating heartbeat 38.2 -> 44.2
t0 = 36.5; ph = 0
while t0 < 44.1:
    place(X, beat(.8), t0); place(X, beat(.45), t0+min(.18, .3/(1.6 if t0<38.4 else min(10, 1.6+(t0-38.4)/1.9*8.4))))
    rate = 1.6 if t0 < 38.4 else min(10, 1.6+(t0-38.4)/1.9*8.4); t0 += 1/rate
place(X, rumble(1.8, .6), 44.2)
for k in range(5): place(X, knock(.35), 45.95+k*.08)
place(X, whoosh(1.1, 1.3), 46.4); place(X, flap(.9, 8, .14), 47.3)
place(X, flap(.7, 10, .13), 48.2); place(X, thud(.5, 90), 50.25)
for t0 in [50.9, 52.6, 53.6, 55.4]: place(X, screech(.8), t0)
place(X, bubbles(4, .7), 56.4); place(X, pop(.5), 59.0); place(X, pop(.5), 59.6)
place(X, snap(1.0), 63.5); place(X, crackle(.5, .7), 63.52); place(X, snap(.8), 64.08); place(X, crackle(.4, .5), 64.1)
place(X, snap(.7), 66.25); place(X, roar(1.3, 1.1), 66.3); place(X, crackle(1.2, .7), 66.4)
for t0 in [66.5, 66.8]: place(X, screech(.7), t0)
place(X, rumble(3, .9), 72.8); place(X, flap(.8, 3, .35), 74.3)
place(X, flap(.6, 12, .2), 82.3); place(X, roar(1.7, 1.0), 82.95); place(X, crackle(1.6, .6), 83.0)
place(X, flap(.6, 6, .2), 84.7); place(X, thud(.8, 60), 85.9); place(X, roar(1.0, 1.0), 87.4)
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
