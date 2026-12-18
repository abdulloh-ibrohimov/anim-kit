#!/usr/bin/env python3
# Mix for «Эволюция цивилизаций»: voice + music (shifted so the final chord lands on the last line) + synthesized SFX. No crowd noise.
import numpy as np, subprocess, wave, sys, os
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from words import RAW
SR = 44100; VO = 0.4; TOTAL = 66.0; N = int(TOTAL*SR)
MUS_OFF = 2.5
WORDS = [(w, a + VO, b + VO) for w, a, b in RAW]
def WT(word, k=0): return [a for w, a, b in WORDS if w == word][k]
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64)/32768
D = sys.argv[1] if len(sys.argv) > 1 else HERE
voice = load(os.path.join(D, "voice.mp3")); mus = load(os.path.join(D, "music.mp3"))
rng = np.random.default_rng(5); T = lambda n: np.arange(n)/SR
def place(buf, sig, t0, g=1.0):
    i = int(t0*SR)
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n]*g
def mono(s): return np.stack([s, s], 1)
def pan(s, p): return np.stack([s*(1 - np.maximum(0, p)), s*(1 + np.minimum(0, p))], 1)
def bp(x, lo, hi): return signal.lfilter(*signal.butter(2, [lo/(SR/2), hi/(SR/2)], "band"), x)
def lpf(x, f): return signal.lfilter(*signal.butter(2, f/(SR/2)), x)
def hpf(x, f): return signal.lfilter(*signal.butter(2, f/(SR/2), "high"), x)
def env(n, a, r): t = T(n); d = n/SR; return np.minimum(1, t/max(a, 1e-3))*np.minimum(1, (d - t)/max(r, 1e-3))

def whoosh(dur=0.8, top=4000, g=1.0, down=False):
    n = int(dur*SR); t = T(n); x = rng.standard_normal(n); o = np.zeros(n)
    for k in range(0, n, 512):
        u = k/n; u = 1 - u if down else u
        o[k:k + 512] = lpf(x[k:k + 512], 250 + top*u**1.5)
    return mono(o*np.sin(np.pi*t/dur)**2*0.5*g)
def riser(dur, g=1.0):
    n = int(dur*SR); t = T(n); f = 200*2**(3*t/dur)
    s = signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*0.25 + bp(rng.standard_normal(n), 800, 6000)*0.4*(t/dur)
    return mono(lpf(s, 6000)*(t/dur)**1.5*0.5*g)
def ticks(dur, r0, r1, g=1.0):
    n = int(dur*SR); o = np.zeros(n); t = 0.0
    while t < dur:
        u = t/dur; i = int(t*SR); m = min(n - i, 1500)
        o[i:i + m] += np.sin(2*np.pi*3200*T(m))*np.exp(-T(m)*120)
        t += 1/lerp(r0, r1, u)
    return mono(o*0.25*g)
def lerp(a, b, u): return a + (b - a)*u
def boom(dur=2.5, g=1.0):
    n = int(dur*SR); t = T(n)
    s = np.sin(2*np.pi*(40 + 70*np.exp(-t*8))*t)*np.exp(-t*2) + lpf(rng.standard_normal(n), 600)*np.exp(-t*3)*1.2
    return mono(np.tanh(s*1.3)*0.7*g)
def thud(g=1.0):
    n = int(0.6*SR); t = T(n)
    s = np.sin(2*np.pi*(55 + 60*np.exp(-t*20))*t)*np.exp(-t*7) + lpf(rng.standard_normal(n), 700)*np.exp(-t*12)*0.8
    return mono(s*0.6*g)
def stone(g=1.0):
    n = int(0.35*SR); t = T(n)
    s = np.sin(2*np.pi*(90 + 80*np.exp(-t*30))*t)*np.exp(-t*16) + bp(rng.standard_normal(n), 600, 5000)*np.exp(-t*30)*0.9
    return mono(s*0.5*g)
def hammer(g=1.0, f0=1800):
    n = int(0.3*SR); t = T(n)
    s = sum(np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, d in [(f0, 25), (f0*1.5, 35), (f0*2.7, 45)])
    s += bp(rng.standard_normal(n), 1500, 7000)*np.exp(-t*120)
    return mono(s*0.15*g)
def crackle(dur, g=1.0):
    n = int(dur*SR); t = T(n); s = lpf(rng.standard_normal(n), 900)*0.45
    pops = np.zeros(n); idx = rng.integers(0, n, int(dur*25)); pops[idx] = rng.uniform(0.3, 1, len(idx))
    s += bp(np.convolve(pops, np.exp(-np.arange(300)/40), "same"), 1500, 7000)*2.2
    return mono(s*env(n, 0.4, 0.8)*0.45*g)
def bird(g=1.0):
    n = int(0.25*SR); t = T(n); f = 3200 + 1500*np.sin(t*60)*np.exp(-t*8)
    return mono(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)*0.08*g)
def bell(g=1.0, f0=620):
    n = int(3.0*SR); t = T(n)
    s = sum(a*np.sin(2*np.pi*f0*r*t)*np.exp(-t*d) for r, a, d in [(1, 1, 1.2), (2.01, 0.5, 2), (2.76, 0.35, 2.6), (5.4, 0.2, 4)])
    return mono(s*0.12*g)
def chug(dur, rate, g=1.0):
    n = int(dur*SR); o = np.zeros(n); t = 0.0; k = 0
    while t < dur:
        i = int(t*SR); m = min(n - i, int(0.2*SR))
        o[i:i + m] += bp(rng.standard_normal(m), 150, 2200)*np.exp(-T(m)*(18 if k % 2 else 26))*(1.0 if k % 2 else 0.6)
        t += 1/rate; k += 1
    return mono(o*env(n, 0.8, 1.2)*0.4*g)
def steam_whistle(dur, g=1.0):
    n = int(dur*SR); t = T(n)
    s = sum(np.sin(2*np.pi*f*t*(1 + 0.004*np.sin(t*30))) for f in (520, 650, 780))
    s += bp(rng.standard_normal(n), 400, 3000)*0.6
    return mono(s*env(n, 0.08, 0.3)*0.12*g)
def clank(g=1.0):
    n = int(0.5*SR); t = T(n)
    s = sum(np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, d in [(420, 8), (910, 11), (1630, 14), (2470, 18)])
    s += bp(rng.standard_normal(n), 300, 4000)*np.exp(-t*60)
    return mono(s*0.14*g)
def horn(g=1.0, f0=400):
    n = int(0.35*SR); t = T(n)
    s = signal.square(2*np.pi*f0*t)*0.5 + signal.square(2*np.pi*f0*1.26*t)*0.5
    return mono(lpf(s, 2000)*env(n, 0.02, 0.06)*0.08*g)
def traffic(dur, g=1.0):
    n = int(dur*SR)
    s = lpf(rng.standard_normal(n), 400)*1.2 + bp(rng.standard_normal(n), 600, 2000)*0.15
    return mono(s*env(n, 1.0, 1.0)*0.3*g)
def zoom(dur=1.0, g=1.0, p=0.0):
    n = int(dur*SR); t = T(n); u = t/dur
    f = 600 + 900*np.exp(-((u - 0.5)/0.18)**2)
    s = signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*0.3 + bp(rng.standard_normal(n), 1000, 6000)*0.4
    s = lpf(s, 5000)*np.exp(-((u - 0.5)/0.25)**2)
    return pan(s*0.3*g, p*(2*u - 1))
def shimmer(dur, g=1.0):
    n = int(dur*SR); t = T(n)
    s = sum(np.sin(2*np.pi*f*t + rng.uniform(0, 6))*(0.5 + 0.5*np.sin(t*7 + k)) for k, f in enumerate([1760, 2217, 2637, 3520, 4186]))
    return mono(s*np.minimum(1, t/0.15)*np.exp(-t*1.2)*0.05*g)
def tape_rewind(dur, g=1.0):
    n = int(dur*SR); t = T(n); f = 2500 - 1800*(t/dur)
    s = signal.sawtooth(2*np.pi*np.cumsum(f + 300*np.sin(t*40))/SR)*0.2 + bp(rng.standard_normal(n), 1500, 6000)*0.5
    return mono(lpf(s, 7000)*env(n, 0.05, 0.2)*0.35*g)
def build_hum(dur, g=1.0):
    n = int(dur*SR); t = T(n); f = 110*2**(1.5*t/dur)
    s = sum(np.sin(2*np.pi*np.cumsum(f*m)/SR)/m for m in (1, 2, 3))
    return mono(s*env(n, 0.3, 0.5)*0.12*g)

# ---------------------------------------------------------------- music
M = np.zeros((N, 2)); place(M, mus, MUS_OFF)
t = T(N)
M *= np.clip(1 - (t - 65.0)/1.0, 0, 1)[:, None]

# ---------------------------------------------------------------- sfx timeline
S = np.zeros((N, 2))
FF = [(0.2, 2.9), (13.7, 15.3), (23.4, 24.9), (31.7, 35.2), (41.6, 42.6), (48.8, 51.9)]
place(S, riser(2.7, 1.2), 0.2)
place(S, ticks(2.7, 6, 40, 0.8), 0.2)
place(S, tape_rewind(1.3, 1.1), 3.3)
place(S, boom(2.5, 1.0), 4.75)
place(S, whoosh(0.5, 5000, 0.7), 4.6)
for a, b in FF[1:]:
    place(S, whoosh(b - a + 0.4, 4000, 1.0), a - 0.2)
    place(S, ticks(b - a, 8, 30, 0.55), a)
# village: campfire + birds
place(S, crackle(9.2, 1.0), 4.8)
for k in range(9): place(S, bird(rng.uniform(0.6, 1.0)), 5.5 + k*0.95 + rng.uniform(-0.2, 0.2))
# medieval construction
for k in range(6): place(S, stone(0.8), WT("каменная") + k*0.18)
place(S, thud(1.0), WT("стена,") + 0.1)
place(S, thud(1.2), WT("замок,") - 0.05); place(S, stone(0.8), WT("замок,") + 0.2)
for k in range(22): place(S, hammer(rng.uniform(0.5, 0.9), rng.uniform(1500, 2200)), WT("собор,") - 0.2 + k*0.14 + rng.uniform(-0.03, 0.03))
place(S, bell(1.0, 520), WT("лет.", 1) - 0.1)
# trade: ship bell, bridge
place(S, bell(0.9, 880), WT("корабли") - 0.1)
for k in range(4): place(S, thud(0.6), WT("каменный") + k*0.2)
place(S, shimmer(1.6, 1.0), WT("городом."))
# industry
for k in range(10): place(S, clank(rng.uniform(0.6, 1.0)), WT("заводы,") + k*0.16 + rng.uniform(0, 0.05))
place(S, whoosh(1.2, 1500, 0.9), WT("дым,"))
place(S, chug(5.0, 5.0, 1.0), WT("паровоз.") - 1.6)
place(S, steam_whistle(1.1, 1.0), WT("паровоз.") + 0.6)
# modern city
place(S, build_hum(1.6, 1.0), WT("Небоскрёбы") - 0.3)
for k in range(6): place(S, thud(0.5), WT("Небоскрёбы") - 0.1 + k*0.2)
place(S, traffic(6.0, 0.8), 42.8)
place(S, horn(1.0, 420), WT("машин,") + 0.1); place(S, horn(0.8, 520), WT("машин,") + 0.55)
place(S, shimmer(2.0, 1.2), WT("ночью") + 0.2)
# future
place(S, build_hum(1.4, 1.2), WT("Башни") - 0.25); place(S, shimmer(1.8, 1.4), WT("облаков,"))
for k, p in enumerate([-0.8, 0.7, -0.4, 0.9]): place(S, zoom(1.1, 1.0, p), WT("машины") - 0.3 + k*0.45)
place(S, shimmer(2.4, 2.0), WT("солнца.") - 0.1)
place(S, zoom(1.4, 0.8, 0.6), 54.6)
# ending
place(S, whoosh(1.4, 2500, 0.8, down=True), 57.4)
place(S, crackle(3.0, 0.6), 58.4)
place(S, whoosh(1.4, 3500, 0.8), 61.0)
place(S, boom(2.5, 0.7), WT("тысячу"))

# ---------------------------------------------------------------- mix
v = np.zeros((N, 2)); place(v, voice, VO)
e = np.abs(v).mean(1); e = np.convolve(e, np.ones(2205)/2205, "same")
act = np.clip((e - 0.01)/0.03, 0, 1); act = np.convolve(act, np.ones(int(0.25*SR))/int(0.25*SR), "same")
M *= (np.sqrt((v**2).mean())/np.sqrt((M[int(10*SR):int(60*SR)]**2).mean() + 1e-9))*0.75
mix = v*1.1 + M*(1 - 0.42*act)[:, None] + S*0.5
mix *= np.clip((TOTAL - t)/0.6, 0, 1)[:, None]
mix /= np.abs(mix).max()/0.97
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(D, "mix.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print("ok", out)
