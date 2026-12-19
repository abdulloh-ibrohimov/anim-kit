#!/usr/bin/env python3
# Mix for «Средневековый замок»: voice + ElevenLabs music (ducked) + synthesized SFX. No crowd noise.
import numpy as np, subprocess, sys, os, wave
from scipy import signal
SR = 44100; TOTAL = 83.5; N = int(TOTAL*SR)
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

voice = load(os.path.join(D, "voice.mp3")); mus = load(os.path.join(D, "music.mp3"))
V = np.zeros((N, 2)); place(V, voice, 0.0)
# music ducking from voice envelope
env = np.abs(V[:, 0]); env = signal.lfilter([1], [1, -.9995], env)*(1-.9995); env = env/(env.max()+1e-9)
duck = 1 - .45*np.clip(env*4, 0, 1)
Mu = np.zeros((N, 2)); place(Mu, mus, 0.0)
g = np.ones(N); tt = np.arange(N)/SR
g *= .55 + .45*np.clip((tt-66.4)/.4, 0, 1)*np.clip((78.2-tt)/.6, 0, 1)   # climax louder at siege/victory
Mu *= (g*duck)[:, None]
fade = np.clip((83.4-tt)/2.5, 0, 1); Mu *= fade[:, None]

X = np.zeros((N, 2))
for t0 in [3.0, 4.05, 6.6, 10.1, 14.0, 16.0, 17.9, 19.3, 22.3, 23.8, 25.8, 28.6, 31.6, 33.8, 36.2, 38.3, 41.4, 44.1, 46.2, 47.7, 49.4, 51.9, 55.5, 63.7, 66.5, 68.0, 69.5, 70.8, 74.4, 75.9, 78.0]:
    place(X, whoosh(.45), t0-.3, .7)
place(X, drum_hit(.9), 0.05); place(X, drum_hit(.7), 2.1)
for k in range(10): place(X, knock(.6), 6.9+k*.24)                  # palisade going up
for k in range(14): place(X, arrow(.5), 11.0+k*.11)
place(X, crackle(3.0, 1.0), 11.9)
place(X, rumble(1.9, .9), 14.5)                                     # stone walls rise
place(X, thud(1.2), 18.6)                                           # ram hits
for k in range(4): place(X, knock(.5), 19.9+k*.15)                  # ladders
for k in range(12): place(X, pop(.7), 22.6+k*.085)                   # merlons pop
for k in range(8): place(X, arrow(.4), 24.6+k*.07)
place(X, rumble(1.6, .9), 26.0)                                     # towers
for k in range(5): place(X, arrow(.35), 29.4+k*.3)
for k in range(10): place(X, knock(.35), 32.0+k*.17)                # digging
place(X, rumble(1.0, .6), 33.9); place(X, water_pour(1.3, .8), 35.0); place(X, splash(.6), 36.9); place(X, water_pour(1.2, .7), 37.0)
place(X, rumble(.8, .7), 38.3); place(X, chain(.9, .6), 40.4)
place(X, clang(.9), 42.75)
place(X, pop(.8), 44.25); place(X, water_pour(1.3, 1.0), 46.3)
place(X, rumble(1.3, .9), 49.5); place(X, pop(.6), 51.6); place(X, crackle(1.4, .8), 54.2); place(X, thud(.6), 55.1)
place(X, whoosh(.5, .8), 60.9); place(X, whoosh(.5, .8), 61.2); place(X, clang(.6), 62.62)
place(X, pop(.6), 63.9); place(X, pop(.6), 64.8)
for k in range(9): place(X, pop(.25), 65.0+k*.1)
place(X, drum_hit(1.0), 66.6)
place(X, splash(1.1, 1.6), 68.75); place(X, whoosh(.8, .8), 69.9); place(X, splash(.7), 70.4)
for k in range(5): place(X, drum_hit(.35), 71.0+k*.6)
place(X, boom(1.3), 80.0); place(X, boom(.8), 80.62); place(X, debris(.9), 80.65)
mix = V*1.0 + Mu*.62 + X*.55
mix = np.tanh(mix*1.1)/1.1
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1)*32767).astype(np.int16).tobytes())
print("ok", OUT)
