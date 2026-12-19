#!/usr/bin/env python3
# Mix for «Голубь в Антарктиде»: voice + ElevenLabs music (ducked) + synthesized SFX. No crowd noise.
import numpy as np, subprocess, sys, os, wave
from scipy import signal
SR = 44100; TOTAL = 77.1; N = int(TOTAL*SR)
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

def wind(dur, g=1., gust=.35):
    n = int(dur*SR); t = T(n); x = rng.standard_normal(n); o = np.zeros(n); f = 500+300*np.sin(2*np.pi*.23*t)+200*np.sin(2*np.pi*.61*t)
    for k in range(0, n, 1024): o[k:k+1024] = bp(x[k:k+1024], 150, max(300, f[k]))
    e = (1-gust+gust*np.sin(2*np.pi*.4*t)**2)*np.minimum(1, t/.6)*np.minimum(1, (dur-t)/.6)
    return np.stack([o*e, np.roll(o, 900)*e], 1)*.45*g
def coo(g=1.):
    n = int(.5*SR); t = T(n); f = 330+60*np.sin(np.pi*t/.5); s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.5)**2*(1+.5*np.sin(2*np.pi*28*t))
    return mono(lpf(s, 900)*.3*g)
def flap(g=1., n_=6):
    o = np.zeros(int(n_*.09*SR)+3000)
    for k in range(n_): i = int(k*.09*SR); o[i:i+3000] += bp(rng.standard_normal(3000), 300, 2500)*dec(3000, 45)
    return mono(o*.5*g)
def bubbles(dur, g=1.):
    n = int(dur*SR); s = np.zeros(n)
    for _ in range(int(dur*14)):
        i = rng.integers(0, n-3000); f = rng.uniform(400, 1400); tt = T(3000); s[i:i+3000] += np.sin(2*np.pi*f*(1+tt*8)*tt)*dec(3000, 40)*rng.uniform(.3, 1)
    return mono(s*.25*g)
def sparkle(g=1.):
    n = int(.9*SR); t = T(n); s = sum(np.sin(2*np.pi*f*t)*dec(n, 6+i*2) for i, f in enumerate([1568, 2093, 2637, 3136]))*.12
    return mono(s*g)
def chomp(g=1.):
    s = thud(.5, 90)[:, 0]; n = len(s); s += bp(rng.standard_normal(n), 600, 3000)*dec(n, 25)*.6
    return mono(s*g)
def underwater(dur, g=1.):
    n = int(dur*SR); t = T(n); s = lpf(rng.standard_normal(n), 220)*2.5
    return mono(s*np.minimum(1, t/.4)*np.minimum(1, (dur-t)/.4)*.4*g)

voice = load(os.path.join(D, "voice.mp3")); mus = load(os.path.join(D, "music.mp3"))
V = np.zeros((N, 2)); place(V, voice, 0.0)
env = np.abs(V[:, 0]); env = signal.lfilter([1], [1, -.9995], env)*(1-.9995); env = env/(env.max()+1e-9)
duck = 1 - .45*np.clip(env*4, 0, 1)
Mu = np.zeros((N, 2)); place(Mu, mus, 0.0)
tt = np.arange(N)/SR
g = .55 + .4*np.clip((tt-60.5)/.6, 0, 1)*np.clip((70.6-tt)/.8, 0, 1)
Mu *= (g*duck)[:, None]; Mu *= np.clip((77.0-tt)/2.0, 0, 1)[:, None]

X = np.zeros((N, 2))
cuts = [2.25, 3.0, 4.15, 7.1, 9.5, 14.35, 17.15, 22.9, 24.95, 29.15, 31.3, 33.95, 37.95, 39.9, 43.4, 46.3, 50.9, 55.8, 60.4, 67.6, 70.1, 72.7, 73.45]
for c in cuts: place(X, whoosh(.45), c-.3, .55)
place(X, coo(.8), .4); place(X, coo(.6), 1.3)
place(X, flap(.9, 8), 2.25); place(X, whoosh(.9, 1.3), 2.6); place(X, thud(.9, 70), 3.32)
place(X, wind(10.8, .55), 3.0); place(X, wind(8, .35), 14.35+2.8)   # storm
for k in range(6): place(X, pop(.5), 9.8+k*.32)                    # getting round
place(X, pop(.7), 14.5); place(X, sparkle(.5), 16.0)
for k in range(10): place(X, pop(.25), 18.4+k*.28)                 # feathers densify
place(X, sparkle(.6), 21.3); place(X, wind(2.1, .45, .1), 22.9)
place(X, underwater(4.2, .8), 24.95); place(X, bubbles(4.2, .6), 24.95)
place(X, flap(.8, 14), 29.4); place(X, wind(4.8, .2), 29.15)
place(X, pop(.6), 31.7); place(X, pop(.6), 32.5)
place(X, pop(.7), 34.1); place(X, thud(.6, 80), 35.6)
place(X, pop(.6), 38.3); place(X, pop(.6), 39.0)
place(X, splash(1.0), 39.85); place(X, underwater(16, .8), 39.9); place(X, bubbles(16, .55), 39.9)
place(X, whoosh(1.0, 1.0), 41.0)
place(X, rumble(2.5, .6), 43.4); place(X, chomp(.9), 45.1); place(X, chomp(.7), 45.7)
place(X, sparkle(.5), 47.6); place(X, sparkle(.6), 54.5)
place(X, pop(.6), 58.1); for_ = [59.4, 59.8, 60.2]
for t0 in for_: place(X, pop(.3), t0)
place(X, wind(7.2, .5), 60.4); place(X, sparkle(.5), 65.7)
place(X, sparkle(1.0), 67.8); place(X, drum_hit(.8), 67.75)
place(X, flap(.8, 8), 70.6); place(X, thud(.7, 75), 71.9)
place(X, whoosh(.6, .9), 72.8); place(X, splash(1.2, 1.4), 73.3); place(X, underwater(3.6, .7), 73.45); place(X, bubbles(3.4, .6), 73.45)
mix = V*1.0 + Mu*.62 + X*.5
mix = np.tanh(mix*1.1)/1.1
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1)*32767).astype(np.int16).tobytes())
print("ok", OUT)
