# голос: режем длинные паузы внутри реплик, раскладываем по времени, считаем губы (ENV) -> voice.wav + words.js
import json,subprocess,sys,wave,numpy as np
from scipy import signal
D=sys.argv[1]; SR=44100; TOTAL=61.0; HERE=__file__.rsplit('/',1)[0]
R=json.load(open(D+'/vo/lines.json'))
def load(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
G={0:.9,1:2.0,2:.35,3:.35,4:1.0,5:.35,6:2.0,7:.8,8:.7,9:1.3,10:1.9,11:.55}  # пауза ПЕРЕД репликой
IN={(9,1):1.6}                                       # особые паузы внутри (упаковка)
N=int(TOTAL*SR); V=np.zeros(N); T=0; LINES=[]
for i,r in enumerate(R):
    x=load(f'{D}/vo/{i}.mp3'); w=r['words']; toks=r['text'].split(); assert len(toks)==len(w),(toks,w)
    seg=[[0]]
    for k in range(1,len(w)):
        (seg.append([k]) if w[k][1]-w[k-1][2]>.5 else seg[-1].append(k))
    T+=G[i]; words=[]
    for si,s in enumerate(seg):
        a=max(0,w[s[0]][1]-.08); b=min(len(x)/SR,w[s[-1]][2]+.22)
        if si+1<len(seg): b=min(b,w[seg[si+1][0]][1]-.1)
        c=x[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); c[:f]*=np.linspace(0,1,f); c[-f*3:]*=np.linspace(1,0,f*3)
        if si: T+=IN.get((i,si),.2)
        c*=.13/np.sqrt(np.mean(c**2)+1e-9); n0=int(T*SR); V[n0:n0+len(c)]+=c[:N-n0]
        for k in s: words.append([toks[k],round(T+w[k][1]-a,3),round(T+w[k][2]-a,3)])
        T+=b-a
    LINES.append(dict(who=r['who'],a=words[0][1],b=words[-1][2],w=words)); print(i,r['who'],LINES[-1]['a'],LINES[-1]['b'])
print('END',T)
V=signal.sosfilt(signal.butter(2,90,'high',fs=SR,output='sos'),V); V+=.25*signal.sosfilt(signal.butter(1,3500,'high',fs=SR,output='sos'),V)
V=np.tanh(V*1.6)*.55
e=[np.sqrt(np.mean(V[int(k*SR/30):int((k+1)*SR/30)]**2)) for k in range(int(TOTAL*30))]; e=np.array(e); e=np.clip(e/np.percentile(e[e>.01],88),0,1); e=np.convolve(e,[.2,.6,.2],'same')
json.dump([[w for w in l['w']] for l in LINES],open(D+'/words.json','w'))
open(HERE+'/words.js','w').write('const LINES='+json.dumps(LINES,ensure_ascii=False)+';\nconst ENV='+json.dumps([round(float(q),2) for q in e])+';\n')
with wave.open(D+'/voice.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(V,-1,1)*32767).astype(np.int16).tobytes())
