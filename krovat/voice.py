#!/usr/bin/env python3
# «Тварь под кроватью»: n — диктор, c — крик героя и реплики твари → обработка, паузы → voice.mp3 и words.js (WORDS, WHO).
# python3 krovat/voice.py <папка с n.mp3, c.mp3>
import sys, os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
D = sys.argv[1]; SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(4)
def load(p, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-af",af,"-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
A = load(D+"/n.mp3"); B = load(D+"/c.mp3"); low = load(D+"/c.mp3", "aresample=44100,asetrate=44100*0.78,aresample=44100,atempo=1.28205")
W = dict(
n="Тварь .272 .4|под .48 .56|кроватью .68 1|схватила 1.04 1.44|тебя 1.52 1.68|за 1.76 1.92|ногу! 1.96 2.4|Ты 2.624 2.68|отпиливаешь 2.72 3.28|ножки. 3.36 3.96|Нет 4.16 4.4|ножек, 4.44 4.96|нет 5.147 5.2|«под 5.24 5.36|кроватью». 5.44 5.92|Она 6.24 6.4|переезжает 6.48 6.88|в 6.96 7.067|шкаф. 7.173 7.64|Ты 7.68 7.76|выкидываешь 7.84 8.32|шкаф. 8.4 8.92|Она 8.96 9.12|за 9.2 9.28|шторой. 9.32 9.947|Ты 9.973 10.04|срываешь 10.08 10.56|штору. 10.64 11.147|И 11.173 11.2|торшер 11.28 11.68|тоже. 11.76 12.251|Ты 12.309 12.36|выносишь 12.4 12.88|всё! 12.96 13.56|Голый 13.6 13.92|пол. 14 14.44|Сорок 14.48 14.72|прожекторов. 14.8 15.56|Ни 15.6 15.72|одной 15.76 16.08|тени. 16.16 16.733|Ей 16.88 17.04|негде 17.08 17.36|спрятаться. 17.44 18.38|Она 18.48 18.72|пришла… 18.8 19.56|со 19.6 19.68|своей 19.76 20.08|кроватью. 20.2 20.813|Ты 20.88 21|уезжаешь 21.04 21.52|в 21.56 21.6|пустыню! 21.76 22.36|Сто 22.4 22.56|километров 22.64 23.12|пустоты. 23.2 23.88|Она 24 24.16|тащит 24.24 24.56|кровать. 24.72 25.291|Тогда 25.36 25.76|космос! 25.84 26.52|Здесь 26.56 26.8|нет 26.92 27.04|пола. 27.12 27.48|Нет 27.52 27.68|никакого 27.76 28.24|«под». 28.32 28.8|Да 28.88 29.04|как?! 29.12 29.76|Ты 29.829 29.88|сдаёшься. 29.92 30.887|И 31.069 31.122|тут 31.162 31.282|до 31.362 31.442|тебя 31.522 31.722|доходит… 31.762 32.842|Есть 32.962 33.122|одно 33.202 33.442|место… 33.642 34.269|где 34.295 34.402|она 34.482 34.642|тебя 34.722 34.922|не 34.962 35.122|ищет. 35.202 35.68",
c="А-а-а! .16 1.28|Фу-у-ух… 3.4 4.12|А-а-а-а! 4.4 5.42|Там 6.373 6.56|кто-то 6.64 7.04|есть… 7.2 8.0")
W = {k:[[a,float(b),float(c)] for a,b,c in (x.split() for x in v.split("|"))] for k,v in W.items()}
bp = lambda x,a,b,n=4: sosfilt(butter(n,[a,b],"band",fs=SR,output="sos"),x)
rms = lambda x: np.sqrt((x[np.abs(x)>.02]**2).mean()); R0 = .115
def room(x, d=.5, g=.5, lp=2500):
    n = int(d*SR); ir = rng.standard_normal(n)*np.exp(-np.arange(n)/SR*7/d); ir = sosfilt(butter(2,lp,fs=SR,output="sos"),ir); ir /= np.sqrt((ir**2).sum())
    return fftconvolve(x, ir)[:len(x)+n]*g
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n-len(x)))])[:n]
def fx(kind, x, xl=None):
    x = x*R0/rms(x)
    if kind == "scr": return np.tanh(x*2.2)*.42                      # крик героя
    if kind in ("tv", "eek"):            # тварь: нижний пыльный слой; визг оставляем высоким
        lo = pad(xl,len(x)); lo = lo*R0/rms(lo); y = (.55*x+.85*lo) if kind == "tv" else (x+.25*lo); y = np.tanh(y*2)*(.62 if kind == "tv" else .40); r = room(y,.4,.25); return pad(y,len(r))+r
    if kind == "sp": y = x*1.1; r = room(y,1.6,.30,3500); return pad(y,len(r))+r
    r = room(x,.25,.18); return pad(x,len(r))+r
# (дубль, от, до, обработка, пауза после)
SEG = [("c",.05,1.40,"scr",.20),("n",.2,2.5,"",.40),("n",2.55,4.05,"",.85),("n",4.05,6.05,"",1.65),
 ("n",6.18,7.66,"",.45),("n",7.66,8.94,"",1.6),("n",8.94,9.96,"",.6),("n",9.96,11.16,"",1.0),("n",11.16,12.26,"",1.0),
 ("n",12.28,13.58,"",.35),("n",13.58,14.46,"",.25),("n",14.46,15.58,"",.25),("n",15.58,16.76,"",.6),("n",16.84,18.42,"",2.3),
 ("n",18.44,19.58,"",.7),("n",19.58,20.84,"",2.8),
 ("n",20.86,22.38,"",.3),("n",22.38,23.92,"",2.1),("n",23.96,25.32,"",1.3),("c",3.2,4.2,"tv",.9),
 ("n",25.34,26.54,"",.9),("n",26.54,27.5,"",.3),("n",27.5,28.83,"",2.0),("n",28.86,29.80,"",1.9),
 ("n",29.8,30.93,"",1.5),("n",31.02,32.88,"",.6),("n",32.93,34.28,"",.5),("n",34.28,35.68,"",4.6),
 ("c",4.3,5.55,"eek",1.1),("c",6.3,8.07,"tv",0)]
SRC = dict(n=A,c=B); LEAD = .28; tot = LEAD+sum(b-a+p for _,a,b,_,p in SEG)+1; out = np.zeros(int(tot*SR)); T = LEAD; WW = []; WH = ""; f = int(.008*SR)
for s,a,b,k,p in SEG:
    X = SRC[s]
    def q(t):
        if t<=0 or t>=len(X)/SR-.03: return max(0,min(t,len(X)/SR))
        return min(np.arange(t-.05,t+.05,.005), key=lambda x: float((X[int((x-.008)*SR):int((x+.008)*SR)]**2).mean()))
    a1,b1 = q(a),q(b); i,j = int(a1*SR),int(b1*SR); x = X[i:j].astype(float); x[:f] *= np.linspace(0,1,f); x[-f:] *= np.linspace(1,0,f)
    y = fx(k, x, low[i:j].astype(float) if s=="c" else None); n = int(T*SR); m = min(len(y),len(out)-n); out[n:n+m] += y[:m]
    lv = lambda t: 20*np.log10(np.sqrt((X[int(max(0,t-.008)*SR):int((t+.008)*SR)+1]**2).mean())+1e-9)
    ws = [w for w in W[s] if a-.03<=w[1]<b-.03]; WW += [[w,round(max(0,c-a1)+T,3),round(e-a1+T,3)] for w,c,e in ws]; WH += {"scr":"h","tv":"t","eek":"t"}.get(k,s)*len(ws)
    print("%s %5.2f-%5.2f → %5.2f стык %.0f/%.0f  %s"%(s,a1,b1,T,lv(a1),lv(b1)," ".join(w[0] for w in ws))); T += b1-a1+p
assert len(WW)==sum(map(len,W.values())), len(WW)
out = np.clip(out,-.97,.97).astype(np.float32); out.tofile(D+"/v.f32")
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i",D+"/v.f32","-b:a","192k",D+"/voice.mp3"],check=True)
open(H+"/words.js","w",encoding="utf-8").write("const WORDS="+json.dumps(WW,ensure_ascii=False)+";\nconst WHO=\""+WH+"\";\n"); print("конец речи %.2f"%WW[-1][2])
