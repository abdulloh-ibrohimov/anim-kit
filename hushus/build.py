# ovozni yig'ish: pauzalarni qirqish, vaqtga joylash, lab harakati (env) -> voice.mp3 + timeline.js.  python build.py <dir>
import json,subprocess,sys,os,wave,numpy as np
from scipy import signal
D=sys.argv[1];SR=44100;FPS=30;HERE=os.path.dirname(os.path.abspath(__file__));J=json.load(open(D+'/lines.json'))
def rd(k):
    w=wave.open(f'{D}/vo/{k}.wav');return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.
def norm(x,g=.14):
    e=np.abs(x);return x*g/np.sqrt(np.mean(x[e>.02*e.max()]**2)+1e-9)
def cut(k,text):
    x=rd(k);w=J['words'][k];toks=text.split();assert len(toks)==len(w),(toks,w)
    seg=[[0]]
    for i in range(1,len(w)): seg.append([i]) if w[i][1]-w[i-1][2]>.4 else seg[-1].append(i)
    out=[];ws=[];T=0
    for n,s in enumerate(seg):
        a=max(0,w[s[0]][1]-.05);b=min(len(x)/SR,w[s[-1]][2]+.2)
        c=x[int(a*SR):int(b*SR)].copy();f=int(.01*SR);c[:f]*=np.linspace(0,1,f);c[-4*f:]*=np.linspace(1,0,4*f)
        if n: out.append(np.zeros(int(.06*SR)));T+=.06
        for i in s: ws.append([toks[i],round(T+w[i][1]-a,3),round(T+w[i][2]-a,3)])
        out.append(c);T+=len(c)/SR
    return norm(np.concatenate(out)),ws
def env(x):
    n=int(np.ceil(len(x)/SR*FPS));e=np.array([np.sqrt(np.mean(x[int(i*SR/FPS):int((i+1)*SR/FPS)]**2)+1e-12) for i in range(n)]);return [round(float(v),2) for v in np.clip(e/np.percentile(e,88),0,1)]
SPR=lambda ws:[ws[0][1],(ws[0][1]+ws[0][2])/2+.02]
V=np.zeros(SR*120);T=0;TL=[]
def put(x,t,g=1): k=int(t*SR);V[k:k+len(x)]+=x*g
HUS=os.environ.get('HUS')=='1'  # HUS=1 — «Hus-hus!» va atir sepish bilan; aks holda jim qisqa pauza
for l in J['lines']:
    if not HUS and l['text'].startswith('Hus'):
        T+=l['gap'];TL.append(dict(id=l['id'],who=l['who'],text='',start=T,dur=.25,env=[],spray=[],w=[],mute=1));T+=.25;continue
    x,ws=cut(l['id'],l['text']);T+=l['gap'];put(x,T,1.12 if l['who']=='Saidakbar' else 1)
    hus=l['text'].startswith('Hus');d=len(x)/SR
    TL.append(dict(id=l['id'],who=l['who'],text=l['text'],start=T,dur=d,env=env(x),spray=[T+q for q in SPR(ws)] if hus else [],w=[[a,T+b,T+c] for a,b,c in ws]));T+=d
for id,pre,gap in(('e1','e_',1.5),('e2','l_',.3)):
    T+=gap
    if id=='e1' and not HUS: TL.append(dict(id=id,who='ALL',text='',start=T,dur=.05,env=[],spray=[],w=[],mute=1));T+=.05;continue
    txt='Hus-hus!' if id=='e1' else 'Ha-ha-ha-ha-ha! Ha-ha-ha!';m=np.zeros(SR*5)
    for i,n in enumerate(J['who']):
        x,ws=cut(pre+n,txt);k=int(i*.018*SR);m[k:k+len(x)]+=x*.5
        if i==0: d=len(x)/SR;w0=ws
    if id=='e2': d=2.3
    m=norm(m[:int((d+.25)*SR)],.17);put(m,T);TL.append(dict(id=id,who='ALL',text='Hus-hus!' if id=='e1' else 'Ha-ha-ha!',start=T,dur=d,env=env(m),spray=[T+q for q in SPR(w0)] if id=='e1' else [],w=[]));T+=d
TOTAL=round(T+1.6,2);V=V[:int(TOTAL*SR)]
V=signal.sosfilt(signal.butter(2,90,'high',fs=SR,output='sos'),V);V+=.25*signal.sosfilt(signal.butter(1,3500,'high',fs=SR,output='sos'),V);V=np.tanh(V*1.7)*.6
def wr(p,x):
    with wave.open(p,'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
wr(D+'/voice.wav',V);subprocess.check_call(['ffmpeg','-y','-v','error','-i',D+'/voice.wav','-b:a','256k',D+'/voice.mp3'])
tl=dict(total=TOTAL,lines=TL);json.dump(tl,open(D+'/tl.json','w'))
R=lambda o:round(o,3) if isinstance(o,float) else [R(i) for i in o] if isinstance(o,list) else {k:R(v) for k,v in o.items()} if isinstance(o,dict) else o
open(HERE+'/timeline.js','w').write('window.TLINE='+json.dumps(R(tl),ensure_ascii=False)+';\n')
print('TOTAL',TOTAL);print(' '.join(f"{l['id']}:{l['start']:.1f}" for l in TL))
