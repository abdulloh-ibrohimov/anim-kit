import numpy as np, subprocess, wave
from scipy import signal
import render17 as R
SR = 44100; TOTAL = R.TOTAL; N = int(TOTAL*SR)
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64)/32768
voice = load("assets/gorilla_v1.mp3"); mus = load("dl_gor/music.mp3")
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
OFF = 46.0 - (R.T_FALL + 0.45)                     # music peak lands on the gorilla hitting the ground
place(M, fades(mus[:int(1.2*SR)], 0, 0.5), 0.0)    # opening hit
seg = mus[int((0.9 + OFF)*SR):int((R.T_WIN + 0.6 + OFF)*SR)]
place(M, fades(seg, 0.3, 0.6), 0.9)
place(M, fades(mus[int(62*SR):], 0.4, 0), R.T_WIN)   # emotional outro
sfx = np.zeros((N, 2))
def mono(s): return np.stack([s, s], 1)
def bp(x, lo, hi): return signal.lfilter(*signal.butter(2, [lo/(SR/2), hi/(SR/2)], "band"), x)
def boom(dur=2.0, f0=45, g=1.0):
    n = int(dur*SR); t = T(n)
    s = np.sin(2*np.pi*(f0 + 70*np.exp(-t*9))*t)*np.exp(-t*2)
    s += signal.lfilter(*signal.butter(2, 400/(SR/2)), rng.standard_normal(n))*np.exp(-t*3)*1.5
    s += signal.lfilter(*signal.butter(2, 4000/(SR/2)), rng.standard_normal(n))*np.exp(-t*12)*0.7
    return mono(s*0.5*g)
def punch(g=1.0):
    n = int(0.35*SR); t = T(n)
    s = np.sin(2*np.pi*(70 + 120*np.exp(-t*30))*t)*np.exp(-t*14) + bp(rng.standard_normal(n), 300, 3000)*np.exp(-t*35)*1.2
    return mono(s*0.5*g)
def whoosh(dur=0.35, top=5000):
    n = int(dur*SR); t = T(n); x = rng.standard_normal(n); o = np.zeros(n)
    for k in range(0, n, 512):
        f = 300 + top*(k/n)**2; o[k:k + 512] = signal.lfilter(*signal.butter(2, f/(SR/2)), x[k:k + 512])
    return mono(o*np.sin(np.pi*t/dur)**2*0.45)
def roar(dur=1.6, g=1.0):
    n = int(dur*SR); t = T(n)
    f = 85 + 25*np.sin(t*7)
    s = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.4 + bp(rng.standard_normal(n), 150, 1400)*1.2
    s = signal.lfilter(*signal.butter(2, 1600/(SR/2)), s)
    e = np.minimum(1, t/0.12)*np.exp(-np.maximum(0, t - dur*0.6)*5)
    return mono(s*e*0.5*g)
def crowd(dur, g=1.0):
    n = int(dur*SR); t = T(n)
    s = bp(rng.standard_normal(n), 300, 2500)*(1 + 0.3*np.sin(t*9))
    return mono(s*np.minimum(1, t/0.4)*np.minimum(1, (dur - t)/0.4)*0.35*g)
place(sfx, roar(1.8, 1.2), 0.05); place(sfx, boom(1.5, 50, 0.8), 0.0)
for t in np.arange(R.T("Горилла"), R.T("сильнее") - 0.3, 1/8.0):       # chest beats
    place(sfx, punch(0.55), t)
th = R.T("УДАР,"); place(sfx, whoosh(0.3), th + 0.1); place(sfx, punch(1.4), th + 0.38); place(sfx, boom(1.2, 60, 0.6), th + 0.38)
place(sfx, crowd(3.0, 1.0), R.RUN_T0); place(sfx, roar(1.4, 0.9), R.RUN_T0 + 0.1)
for k in range(10): place(sfx, whoosh(0.25), R.wave_hit(k) - 0.2, 0.6); place(sfx, punch(0.9), R.wave_hit(k))
place(sfx, crowd(5.0, 0.8), R.T("Но") - 0.05); place(sfx, roar(1.4, 0.8), R.T("виснут"))
for k in range(len(R.THROWN)): place(sfx, punch(0.7), R.T_RAGE + 0.3 + k*0.25)
place(sfx, roar(1.6, 0.9), R.T_RAGE)
place(sfx, crowd(2.5, 1.0), R.T_JUMP)
place(sfx, boom(3.5, 32, 1.8), R.T_FALL + 0.45)
place(sfx, crowd(3.0, 1.3), R.T_WIN)
v = np.zeros((N, 2)); place(v, voice, R.VO)
env = np.abs(v).mean(1); env = np.convolve(env, np.ones(2205)/2205, "same")
act = np.clip((env - 0.01)/0.03, 0, 1); act = np.convolve(act, np.ones(int(0.25*SR))/int(0.25*SR), "same")
M *= (np.sqrt((v**2).mean())/np.sqrt((M**2).mean() + 1e-9))*0.7
mix = v*1.1 + M*(1 - 0.45*act)[:, None] + sfx*0.55
t = T(N); mix *= np.clip((TOTAL - t)/0.6, 0, 1)[:, None]
mix /= np.abs(mix).max()/0.97
with wave.open("mix17.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print("ok")
