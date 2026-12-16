import numpy as np, subprocess, wave, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from scipy import signal
SR = 44100; TOTAL = 13.6; N = int(TOTAL*SR)
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64)/32768
voice = load("assets/v1.mp3"); mus = load("assets/music.mp3")
rng = np.random.default_rng(1); T = lambda n: np.arange(n)/SR
def place(buf, sig, t0, g=1.0):
    i = int(t0*SR); n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n]*g
def fades(x, fi, fo):
    x = x.copy(); n = len(x)
    if fi: k = int(fi*SR); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo: k = int(fo*SR); x[n - k:] *= np.linspace(1, 0, k)[:, None]
    return x
M = np.zeros((N, 2))
place(M, fades(mus[int(1.0*SR):int(4.0*SR)], 0, 0.6), 0.0)           # opening hit lands on VS
place(M, fades(mus[int(8.47*SR):], 0.08, 0), 3.0)                       # drums; climax 13.82 -> impact 8.35
sfx = np.zeros((N, 2))
def mono(s): return np.stack([s, s], 1)
def bp(x, lo, hi): return signal.lfilter(*signal.butter(2, [lo/(SR/2), hi/(SR/2)], "band"), x)
def boom(dur=2.0, f0=45, g=1.0):
    n = int(dur*SR); t = T(n)
    s = np.sin(2*np.pi*(f0 + 70*np.exp(-t*9))*t)*np.exp(-t*2)
    s += signal.lfilter(*signal.butter(2, 400/(SR/2)), rng.standard_normal(n))*np.exp(-t*3)*1.5
    s += signal.lfilter(*signal.butter(2, 4000/(SR/2)), rng.standard_normal(n))*np.exp(-t*12)*0.7
    return mono(s*0.5*g)
def whoosh(dur=0.5, up=True, top=6000):
    n = int(dur*SR); t = T(n); x = rng.standard_normal(n); o = np.zeros(n)
    for k in range(0, n, 512):
        u = k/n; f = 300 + top*(u if up else 1 - u)**2
        o[k:k + 512] = signal.lfilter(*signal.butter(2, f/(SR/2)), x[k:k + 512])
    e = np.sin(np.pi*np.clip(t/dur, 0, 1))**2
    return mono(o*e*0.45)
def shing(dur=0.9, f=3200):
    n = int(dur*SR); t = T(n)
    s = sum(np.sin(2*np.pi*f*r*t + r)*np.exp(-t*(5 + 3*i)) for i, r in enumerate((1, 1.51, 2.24, 2.97)))
    s += bp(rng.standard_normal(n), 3000, 9000)*np.exp(-t*25)*1.5
    return mono(s*0.12)
def clank(dur=0.6):
    n = int(dur*SR); t = T(n)
    s = sum(np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, d in ((820, 14), (1370, 18), (2310, 22), (3480, 30)))
    s += bp(rng.standard_normal(n), 1500, 8000)*np.exp(-t*40)*2
    return mono(s*0.2)
def rattle(dur=0.4):
    n = int(dur*SR); s = np.zeros(n)
    for k in range(14):
        i = int(rng.random()*n*0.9); m = int(0.02*SR); tt = T(m)
        s[i:i + m] += np.sin(2*np.pi*(1800 + rng.random()*2500)*tt)*np.exp(-tt*200)
    return mono(s*0.25)
place(sfx, whoosh(0.35, True, 9000), 0.0); place(sfx, shing(0.8, 3600), 0.12, 0.8)
place(sfx, boom(2.2, 42, 1.1), 0.72); place(sfx, whoosh(0.5, True), 2.55, 0.8); place(sfx, boom(1.2, 60, 0.6), 3.0)
for L in (4.45, 5.4):
    place(sfx, whoosh(0.4, True, 4000), L - 0.2); place(sfx, rattle(0.45), L, 1.0)
    place(sfx, clank(), L + 0.32); place(sfx, boom(0.8, 70, 0.45), L + 0.32)
place(sfx, shing(1.4, 2400), 6.25, 0.6)
place(sfx, whoosh(0.4, True, 7000), 7.2); place(sfx, whoosh(0.3, False, 9000), 7.7)
place(sfx, shing(1.0, 4200), 7.95); place(sfx, shing(0.9, 3700), 8.07, 0.8)
place(sfx, boom(3.0, 35, 1.6), 8.35)
place(sfx, boom(2.0, 40, 0.9), 10.4)
place(sfx, boom(1.6, 55, 1.1), 11.95)
VO = 0.9
v = np.zeros((N, 2)); place(v, voice, VO)
env = np.abs(v).mean(1); env = np.convolve(env, np.ones(2205)/2205, "same")
act = np.clip((env - 0.01)/0.03, 0, 1); act = np.convolve(act, np.ones(int(0.25*SR))/int(0.25*SR), "same")
duck = 1 - 0.45*act
M *= (np.sqrt((v**2).mean())/np.sqrt((M**2).mean()))*0.75
mix = v*1.1 + M*duck[:, None] + sfx*0.7
t = T(N); mix *= np.clip((TOTAL - t)/0.5, 0, 1)[:, None]
mix /= np.abs(mix).max()/0.97
with wave.open("mix15.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print("ok")
