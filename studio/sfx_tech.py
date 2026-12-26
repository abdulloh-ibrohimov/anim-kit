# studio/sfx_tech.py — звуки машин и масштаба, рисуются кодом. Образец сведения — в конце файла (python3 studio/sfx_tech.py проба.wav)
#   from sfx_tech import *;  tr = Track(15); tr.add(stomp(), 1.2, .9, pan=-.3); tr.bed(engine_curve(...)); tr.save('out.wav')
# деталь → звук: leg stomp servo | crawler tracks | piston servo steam | flood lamp | crane motor chain | cannon cannon | laser charge laser
#   nozzle rocket | hull horn waves | drillHead grind | hatch gate clank | beacon siren | rex roar_big | spider skitter | shark sub_pulse
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
import scipy.io.wavfile as wf
R = np.random.default_rng(11)
def tt(d): return np.arange(int(d*SR))/SR
def noise(d): return R.standard_normal(int(d*SR))
def fade(x, a=.005, b=.05):
    n = len(x); y = np.arange(n)/SR; return x*np.clip(y/a, 0, 1)*np.clip((n/SR-y)/b, 0, 1)
def norm(x, g=1.): return x/(np.abs(x).max()+1e-9)*g
def hit(f0=60, d=1.2, k=5, dirt=.5):
    "тяжёлый удар: падающий тон и гул"
    y = tt(d); f = f0*(.45+.55*np.exp(-y*9)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-y*k/d)+dirt*lpf(noise(d), 900)*np.exp(-y*16/d)
def metal(d=.8, fs=(210, 433, 1180, 2300), k=3):
    y = tt(d); return sum(np.sin(2*np.pi*f*y+i)*np.exp(-y*(k+i*1.6)/d) for i, f in enumerate(fs))/len(fs)
def echo(x, delays=((.18, .35), (.37, .2), (.62, .11)), f=1800):
    n = len(x)+int((delays[-1][0]+.1)*SR); y = np.zeros(n); y[:len(x)] += x
    for d, g in delays: i = int(d*SR); y[i:i+len(x)] += lpf(x, f)*g
    return y
def pad2(*xs):
    n = max(map(len, xs)); return sum(np.pad(x, (0, n-len(x))) for x in xs)
# ---- машины
def engine(d, rpm=(30, 45, 45), bright=1500, dirt=.25):
    "мотор; rpm — опорные обороты, равномерно по длине"
    y = tt(d); r = np.interp(y, np.linspace(0, d, len(rpm)), rpm); ph = 2*np.pi*np.cumsum(r)/SR
    e = np.tanh(sum(np.sin(ph*k+k*k)/k**.8 for k in (1, 2, 3, 4, 6, 8))*1.2)*(1+.35*np.sin(ph*.5)); return fade(norm(lpf(e, bright)+dirt*lpf(noise(d), 500)), .05, .15)
def servo(d=.5, f0=300, f1=620):
    "сервопривод сустава"
    y = tt(d); f = f0+(f1-f0)*np.sin(np.pi*y/d)**.7; p = 2*np.pi*np.cumsum(f)/SR; return fade(norm(np.sin(p)+.5*np.sin(p*2.01)+.3*np.sign(np.sin(p*.5))+.15*hpf(noise(d), 2500)), .02, .06)
def stomp(f=52): return pad2(norm(hit(f, 1.0, 5, .7)), .30*metal(.5, (160, 390, 910)), np.pad(.18*hpf(noise(.35), 900)*np.exp(-tt(.35)*12), (int(.05*SR), 0)))
def clank(k=1.): return pad2(.6*hit(90*k, .3), metal(.6, (410*k, 1093*k, 1720*k, 2900*k)))
def tracks(d, per=.155):
    x = np.zeros(int(d*SR)+SR)
    for a in np.arange(0, d-.2, per): s = .6*metal(.16, (300+60*R.random(), 760, 1900))+.4*hit(70, .16); i = int(a*SR); x[i:i+len(s)] += s*(.8+.4*R.random())
    return norm(x[:int(d*SR)])
def grind(d): y = tt(d); return fade(norm(hpf(lpf(noise(d), 4200), 350)*(.55+.45*np.sin(2*np.pi*52*y))*(.7+.3*np.sign(np.sin(2*np.pi*23*y)))), .03, .1)
def lamp(): return pad2(.8*hit(100, .4), .35*metal(.5), np.pad(.12*np.sin(2*np.pi*100*tt(.6))*np.exp(-tt(.6)*5), (int(.05*SR), 0)))
def horn(d=1.2, fs=(155.6, 196., 233.1)):
    "гудок: корабль — fs=(73,110,146), поезд — выше"
    y = tt(d); x = sum(np.sign(np.sin(2*np.pi*f*y+.4*i))*.33 for i, f in enumerate(fs)); return echo(norm(lpf(x, 1500)*np.minimum(1, y*25)*np.minimum(1, (d-y)*14)))
def siren2(d, f0=420, f1=760, hz=.5): y = tt(d); f = f0+(f1-f0)*(.5-.5*np.cos(2*np.pi*hz*y)); p = 2*np.pi*np.cumsum(f)/SR; return fade(norm(lpf(np.sign(np.sin(p))+.4*np.sin(2*p), 2400)), .05, .2)
# ---- оружие и полёт
def cannon(): return echo(norm(pad2(1.3*hit(70, 1.6, 6, 1.), np.tanh(3*lpf(noise(.5), 3500)*np.exp(-tt(.5)*14)), .4*lpf(noise(2.2), 260)*np.exp(-tt(2.2)*2.2))))
def charge(d=1.2): y = tt(d); f = 90*2**(y/d*4.2); p = 2*np.pi*np.cumsum(f)/SR; return fade(norm((np.sin(p)+.4*np.sin(1.5*p)+.2*np.sin(p)*np.sin(2*np.pi*31*y))*(.15+.85*(y/d)**1.6)), .02, .02)
def laser(d=.9): y = tt(d); f = 180+1900*np.exp(-y*7); p = 2*np.pi*np.cumsum(f)/SR; return fade(norm(np.tanh(2*np.sin(p+2.5*np.sin(p*.503)))*np.exp(-y*1.6)+.5*hpf(noise(d), 3000)*np.exp(-y*9)+.7*np.pad(hit(58, min(d, .9)), (0, max(0, len(y)-int(min(d, .9)*SR))))), .001, .1)
def rocket(d, rise=.6):
    "рёв двигателя с треском"
    y = tt(d); n = noise(d); cr = np.tanh(6*lpf(noise(d), 60)); x = 1.3*lpf(n, 120)*3+lpf(noise(d), 900)*(1+.7*cr)+.25*hpf(noise(d), 1800)*np.maximum(0, cr); return fade(norm(x*np.clip(y/rise, 0, 1)**.7), .02, .4)
def blast(d=3.2): y = tt(d); return norm(pad2(np.tanh(1.5*(lpf(noise(d), 2600)*np.exp(-y*3.4)+1.6*lpf(noise(d), 300)*np.exp(-y*1.5))), 1.6*hit(48, 2.4, 4)))
def rubble(d=2.5, n=50):
    x = np.zeros(int((d+1)*SR))
    for a in np.sort(R.exponential(d/4, n)):
        if a < d: s = thud(R.uniform(.12, .5), R.uniform(55, 190)); s = s if s.ndim == 1 else s[:, 0]; i = int(a*SR); x[i:i+len(s)] += s[:len(x)-i]
    return norm(x)
# ---- места и звери
def waves(d): y = tt(d); return fade(norm(lpf(noise(d), 700)*(.45+.55*np.sin(2*np.pi*.16*y-1)**2)+.25*hpf(noise(d), 2500)*np.maximum(0, np.sin(2*np.pi*.16*y-1.6))**3), .3, .5)
def rain(d): return fade(norm(hpf(lpf(noise(d), 7000), 900)+.5*lpf(noise(d), 300)), .3, .4)
def windy(d, f=700): y = tt(d); return fade(norm(lpf(hpf(noise(d), 200), f)*(1+.5*np.sin(2*np.pi*.35*y)+.3*np.sin(2*np.pi*.13*y+1))), .3, .4)
def thunder(): d = 3.5; y = tt(d); return norm(lpf(noise(d), 220)*np.exp(-y*1.2)*(1+.8*np.sin(2*np.pi*3.1*y+2*np.sin(9*y)))+np.pad(.8*hpf(noise(.3), 700)*np.exp(-tt(.3)*18), (0, len(y)-int(.3*SR))))
def roar_big(d=1.8): y = tt(d); f = 95*(1-.35*y/d)*(1+.06*np.sin(2*np.pi*27*y)); p = 2*np.pi*np.cumsum(f)/SR; x = np.tanh(2.4*(np.sin(p)+.7*np.sin(2.02*p)+.5*np.sin(3.1*p))*(1+.6*np.sin(2*np.pi*31*y)))+.8*bp(noise(d), 300, 2200)*(.6+.4*np.sin(2*np.pi*24*y)); return echo(norm(lpf(x, 2600)*np.sin(np.pi*np.clip(y/d, 0, 1)**.6)))
def skitter(d, per=.045):
    x = np.zeros(int(d*SR)+SR)
    for a in np.arange(0, d-.1, per): s = hpf(noise(.03), 1800)*np.exp(-tt(.03)*140); i = int((a+.012*R.random())*SR); x[i:i+len(s)] += s*R.uniform(.4, 1)
    return norm(x[:int(d*SR)])
def sub_pulse(d=1.): return pad2(hit(46, .45), np.pad(.8*hit(44, .5), (int(.22*SR), 0)))
class Track:
    def __init__(s, T): s.T = T; s.N = int(T*SR); s.X = np.zeros((s.N, 2))
    def add(s, x, t0, g=1., pan=0.):
        "пан −1 слева … 1 справа"
        x = x if x.ndim == 2 else np.stack([x*(1-max(0, pan)), x*(1+min(0, pan))], 1); i = int(max(0, t0)*SR); n = min(len(x), s.N-i)
        if n > 0: s.X[i:i+n] += x[:n]*g
        return s
    def save(s, path, peak=.82):
        t = np.arange(s.N)/SR; X = np.tanh(s.X*.85)*(np.clip(t/.03, 0, 1)*np.clip((s.T-t)/.4, 0, 1))[:, None]; wf.write(path, SR, (X*peak/np.abs(X).max()*32767).astype(np.int16))
if __name__ == "__main__":
    L = [engine(1.5), servo(), stomp(), clank(), tracks(1.2), grind(1), lamp(), horn(), siren2(1.5), cannon(), charge(), laser(), rocket(2), blast(), rubble(), waves(2), rain(1.5), windy(2), thunder(), roar_big(), skitter(1), sub_pulse()]
    T = sum(len(x)/SR+.15 for x in L); tr = Track(T); a = 0
    for x in L: assert np.isfinite(x).all() and np.abs(x).max() > .05; tr.add(x, a, .8); a += len(x)/SR+.15
    tr.save(sys.argv[1]); print("звуков", len(L), "длина", round(T, 1))
