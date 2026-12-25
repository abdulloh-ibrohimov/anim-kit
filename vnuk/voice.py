#!/usr/bin/env python3
# «Это не внук»: три дубля (a — тварь+внук, b — бабушка, t — телевизор) → обработка голосов, паузы → voice.mp3 и words.js.
# python3 vnuk/voice.py <папка с a.mp3, b.mp3, t.mp3>
import sys, os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
D = sys.argv[1]; SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(4)
def load(p, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-af",af,"-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
A, B, T_ = (load(D+"/%s.mp3"%c) for c in "abt"); low = load(D+"/a.mp3", "aresample=44100,asetrate=44100*0.72,aresample=44100,atempo=1.38889")
W = dict(
a="Бабушка. .16 .84|Открой. 1.6 2.12|Это 2.96 3.12|я. 3.28 3.66|Твой. 4.16 4.84|Внук. 5.2 5.611|Ба, 6.16 6.56|привет. 6.64 7.4|Слушай… 7.44 8.24|я 8.32 8.4|в 8.44 8.48|этом 8.52 8.64|году 8.72 8.92|опять 8.96 9.2|не 9.28 9.36|приеду. 9.48 10.187|Работа. 10.213 10.8",
b="Иду-иду! .08 1.28|Внучек! 1.52 2.52|А 2.64 2.8|вытянулся-то 2.88 3.76|как! 3.84 4.32|И 4.547 4.56|опять 4.64 5.12|без 5.2 5.44|варежек. 5.56 6.24|Кушай, 6.48 6.84|кушай. 6.88 7.48|Худющий. 7.52 8.48|Добавки? 8.983 9.4|Ничего, 9.76 10.32|родной… 10.4 11.08|Ты 11.36 11.48|у 11.52 11.56|меня 11.6 11.8|уже 11.84 12.16|три 12.28 12.4|года… 12.48 13.067|как 13.093 13.28|приходишь. 13.4 14.16|Садись. 14.4 15.24|Остынет. 15.28 16.08",
t="Внимание. .24 1.04|Если 1.28 1.52|родственник 1.6 2.08|пришёл 2.16 2.4|ночью, 2.48 3.04|не 3.2 3.28|открывайте. 3.36 4.16|Это 4.32 4.56|не 4.64 4.72|он. 4.8 5.09|Не 5.6 5.68|кормите 5.76 6.16|его. 6.24 6.88|Не 6.96 7.04|поворачивайтесь 7.08 7.84|к 7.92 7.973|нему 8.027 8.16|спиной. 8.24 8.987|Не 9.12 9.16|открывайте… 9.2 9.7")
W = {k:[[a,float(b),float(c)] for a,b,c in (x.split() for x in v.split("|"))] for k,v in W.items()}
bp = lambda x,a,b,n=4: sosfilt(butter(n,[a,b],"band",fs=SR,output="sos"),x)
rms = lambda x: np.sqrt((x[np.abs(x)>.02]**2).mean()); R0 = .115
def room(x, d=.5, g=.5, lp=2500):
    n = int(d*SR); ir = rng.standard_normal(n)*np.exp(-np.arange(n)/SR*7/d); ir = sosfilt(butter(2,lp,fs=SR,output="sos"),ir); ir /= np.sqrt((ir**2).sum())
    return fftconvolve(x, ir)[:len(x)+n]*g
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n-len(x)))])[:n]
def fx(kind, x, xl=None):
    x = x*R0/rms(x)
    if kind == "tv":                     # старый телевизор: узкая полоса, перегруз, шипение
        y = np.tanh(bp(x,380,3400)*3.2)*.36; return y+rng.standard_normal(len(y))*.006
    if kind == "ph": return np.tanh(bp(x,420,2900)*2.6)*.64
    if kind == "far": y = sosfilt(butter(2,1700,fs=SR,output="sos"),x)*.8; r = room(y,.6,.5); return pad(y,len(r))+r
    if kind == "tv0r":                   # тварь: запись детского голоса — нижний слой, дрожащая лента, подъездное эхо
        n = np.arange(len(x)); lo = pad(xl,len(x)); lo = lo*R0/rms(lo); y = .8*x+.75*lo; y = np.interp(n+SR*.0016*np.sin(2*np.pi*5.5*n/SR)*(1+np.sin(2*np.pi*.7*n/SR)), n, y)
        y = np.round(y*90)/90; r = room(y,1.1,.55,3000); return pad(y,len(r))*.95+r
    r = room(x,.25,.18); return pad(x,len(r))+r
# (дубль, от, до, обработка, пауза после)
SEG = [("a",.0,1.0,"tv0r",.30),("a",1.5,2.3,"tv0r",.28),("a",2.85,3.78,"tv0r",.22),("a",4.05,4.98,"tv0r",.45),("a",5.12,5.75,"tv0r",.75),
 ("t",.15,1.15,"tv",.15),("t",1.2,5.2,"tv",.35),("b",0,1.36,"far",2.0),
 ("b",1.44,2.58,"",.25),("b",2.58,4.42,"",.95),("b",4.5,6.36,"",1.2),
 ("b",6.4,7.5,"",.2),("b",7.5,8.6,"",3.6),("b",8.9,9.5,"",1.1),
 ("t",5.5,6.93,"tv",.75),("t",6.93,9.05,"tv",7.3),
 ("a",6.1,7.42,"ph",.35),("a",7.42,10.2,"ph",.35),("a",10.2,10.8,"ph",3.0),
 ("b",9.68,11.18,"",1.2),("b",11.3,13.08,"",.45),("b",13.08,14.3,"",2.2),("b",14.33,15.26,"",.55),("b",15.26,16.08,"",2.9),
 ("t",9.05,9.86,"tv",0)]
SRC = dict(a=A,b=B,t=T_); LEAD = .45; tot = LEAD+sum(b-a+p for _,a,b,_,p in SEG)+1; out = np.zeros(int(tot*SR)); T = LEAD; WW = []; WH = ""; f = int(.008*SR)
for s,a,b,k,p in SEG:
    X = SRC[s]
    def q(t):
        if t<=0 or t>=len(X)/SR-.03: return max(0,min(t,len(X)/SR))
        return min(np.arange(t-.05,t+.05,.005), key=lambda x: float((X[int((x-.008)*SR):int((x+.008)*SR)]**2).mean()))
    a1,b1 = q(a),q(b); i,j = int(a1*SR),int(b1*SR); x = X[i:j].astype(float); x[:f] *= np.linspace(0,1,f); x[-f:] *= np.linspace(1,0,f)
    y = fx(k, x, low[i:j].astype(float) if k=="tv0r" else None); n = int(T*SR); m = min(len(y),len(out)-n); out[n:n+m] += y[:m]
    lv = lambda t: 20*np.log10(np.sqrt((X[int(max(0,t-.008)*SR):int((t+.008)*SR)+1]**2).mean())+1e-9)
    ws = [w for w in W[s] if a-.03<=w[1]<b-.03]; WW += [[w,round(max(0,c-a1)+T,3),round(e-a1+T,3)] for w,c,e in ws]; WH += {"far":"b","ph":"v","tv0r":"a"}.get(k,s)*len(ws)
    print("%s %5.2f-%5.2f → %5.2f стык %.0f/%.0f  %s"%(s,a1,b1,T,lv(a1),lv(b1)," ".join(w[0] for w in ws))); T += b1-a1+p
assert len(WW)==sum(map(len,W.values())), len(WW)
out = np.clip(out,-.97,.97).astype(np.float32); out.tofile(D+"/v.f32")
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i",D+"/v.f32","-b:a","192k",D+"/voice.mp3"],check=True)
open(H+"/words.js","w",encoding="utf-8").write("const WORDS="+json.dumps(WW,ensure_ascii=False)+";\nconst WHO=\""+WH+"\";\n"); print("конец речи %.2f"%WW[-1][2])
