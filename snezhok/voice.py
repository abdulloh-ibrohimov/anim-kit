#!/usr/bin/env python3
# «Снежок»: n — диктор, s — сосед, m — мама → обработка, паузы → voice.mp3 и words.js (WORDS, WHO).
# python3 snezhok/voice.py <папка с n.mp3, s.mp3, m.mp3>
import sys, os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
D = sys.argv[1]; SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(4)
def load(p, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-af",af,"-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
W = dict(
n="Тебе .208 .32|в .4 .44|затылок .48 1.04|прилетел 1.12 1.52|снежок! 1.6 2.25|Ты 2.52 2.6|кидаешь 2.64 3.04|в 3.12 3.28|ответ. 3.3 3.6|Не 3.95 4.08|долетает. 4.16 4.68|Пятый 5.15 5.4|этаж. 5.44 5.85|Зато 6.15 6.56|ёлка 6.8 7.21|долетает! 7.4 8.02|Он 8.44 8.56|отвечает 8.64 9.12|ванной. 9.2 9.57|Ты 9.9 10|берёшь 10.08 10.373|снегоуборочную 10.4 11.28|машину! 11.32 11.82|Он 12.1 12.32|берёт 12.4 12.64|вертолёт. 12.72 13.19|Ты 13.6 13.68|идёшь 13.8 14.08|на 14.16 14.24|гору. 14.3 14.62|И 14.72 14.96|толкаешь 15.04 15.52|один 15.6 16|маленький 16.08 16.48|снежок. 16.56 16.93|Комета 17.4 18.0|это 18.32 18.56|тоже 18.64 18.92|снежок. 18.96 19.45|Только 19.813 20.08|десять 20.24 20.56|километров! 20.6 21.2|У 21.6 21.733|тебя 21.787 21.96|в 22 22.08|руке… 22.16 22.5|последний 22.933 23.52|снежок. 23.6 23.97|И 24.5 24.6|тут… 24.7 24.94",
s="Попа-а-ал! .12 1.3|Ха-ха-ха! 1.73 2.55|Лови-и-и! 4.0 4.9|С 5.36 5.5|Новым 5.6 5.92|годом! 6.0 6.59",
m="Домо-о-ой! .17 1.12|Оливье 1.42 1.92|греется! 2 2.73")
W = {k:[[a,float(b),float(c)] for a,b,c in (x.split() for x in v.split("|"))] for k,v in W.items()}
bp = lambda x,a,b,n=4: sosfilt(butter(n,[a,b],"band",fs=SR,output="sos"),x)
rms = lambda x: np.sqrt((x[np.abs(x)>.02]**2).mean()); R0 = .115
def room(x, d=.5, g=.5, lp=2500):
    n = int(d*SR); ir = rng.standard_normal(n)*np.exp(-np.arange(n)/SR*7/d); ir = sosfilt(butter(2,lp,fs=SR,output="sos"),ir); ir /= np.sqrt((ir**2).sum())
    return fftconvolve(x, ir)[:len(x)+n]*g
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n-len(x)))])[:n]
def fx(kind, x):
    x = x*R0/rms(x)
    if kind == "yell": y = np.tanh(x*2.0)*.46; r = room(y,.9,.22,3000); return pad(y,len(r))+r      # крик во дворе
    if kind == "radio": y = np.tanh(bp(x,350,3200)*3)*.42; return y                                 # из ракеты
    if kind == "qt": y = x*.95; r = room(y,1.6,.22,3000); return pad(y,len(r))+r
    r = room(x,.25,.16); return pad(x,len(r))+r
# (дубль, от, до, обработка, пауза после)
SEG = [("s",.08,2.60,"yell",.12),("n",.15,2.30,"",.5),("n",2.46,3.72,"",.55),("n",3.90,4.72,"",.4),("n",5.08,5.95,"",1.0),
 ("n",6.10,7.26,"",1.0),("n",7.34,8.10,"",1.7),("n",8.38,9.68,"",3.1),("n",9.84,11.92,"",3.3),("n",12.04,13.30,"",3.7),
 ("n",13.52,14.65,"",.45),("n",14.66,16.98,"",9.0),
 ("n",17.32,19.52,"",.35),("n",19.60,21.32,"",.8),("s",3.93,5.0,"radio",1.7),
 ("n",21.52,22.60,"qt",.5),("n",22.86,24.03,"qt",.8),("n",24.45,25.05,"qt",.9),
 ("m",.12,1.22,"yell",.12),("m",1.36,2.85,"yell",7.6),("s",5.16,6.66,"",0)]
SRC = {k:load(D+"/"+k+".mp3") for k in "nsm"}; LEAD = .55; tot = LEAD+sum(b-a+p for _,a,b,_,p in SEG)+1.5; out = np.zeros(int(tot*SR)); T = LEAD; WW = []; WH = ""; f = int(.008*SR)
for s,a,b,k,p in SEG:
    X = SRC[s]; i,j = int(a*SR),int(b*SR); x = X[i:j].astype(float); x[:f] *= np.linspace(0,1,f); x[-f:] *= np.linspace(1,0,f)
    y = fx(k, x); n = int(T*SR); m = min(len(y),len(out)-n); out[n:n+m] += y[:m]
    lv = lambda t: 20*np.log10(np.sqrt((X[int(max(0,t-.008)*SR):int((t+.008)*SR)+1]**2).mean())+1e-9)
    ws = [w for w in W[s] if a-.03<=w[1]<b-.03]; WW += [[w,round(max(0,c-a)+T,3),round(e-a+T,3)] for w,c,e in ws]; WH += s*len(ws)
    print("%s %5.2f-%5.2f → %5.2f стык %.0f/%.0f  %s"%(s,a,b,T,lv(a),lv(b)," ".join(w[0] for w in ws))); T += b-a+p
assert len(WW)==sum(map(len,W.values())), len(WW)
out = np.clip(out,-.97,.97).astype(np.float32); out.tofile(D+"/v.f32")
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i",D+"/v.f32","-b:a","192k",D+"/voice.mp3"],check=True)
open(H+"/words.js","w",encoding="utf-8").write("const WORDS="+json.dumps(WW,ensure_ascii=False)+";\nconst WHO=\""+WH+"\";\n"); print("конец речи %.2f"%WW[-1][2])
