# музыка (своя, синтез) + SFX + голос. python3 parfum/mix.py <dir> out.wav
import sys,os,wave,json,numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../lib')
from sfx import whoosh,pop,sweep,glass,snap,steam,thud,place
D,OUT=sys.argv[1:3];SR=44100;TOTAL=61.0;N=int(SR*TOTAL)
f=wave.open(D+'/voice.wav');V=np.frombuffer(f.readframes(N),np.int16)/32768.;V=np.pad(V,(0,N-len(V)))
W=json.load(open(D+'/words.json'));wd=lambda i,k:W[i][k][1];A=lambda i:W[i][0][1];B=lambda i:W[i][-1][2]
src=__import__('sfx');assert src.SR==SR,src.SR
rng=np.random.default_rng(5);M=np.zeros((N+SR*4,2))
def add(x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    M[i:i+len(x),0]+=x[:len(M)-i]*g*(1-max(0,pan)*.6);M[i:i+len(x),1]+=x[:len(M)-i]*g*(1+min(0,pan)*.6)
hz=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR
def pluck(m,d=.7):t=tt(d);h=hz(m);return (np.sin(6.283*h*t)*np.exp(-t*6)+.45*np.sin(6.283*3.99*h*t)*np.exp(-t*16)+.2*np.sin(6.283*2*h*t)*np.exp(-t*9))*np.minimum(1,t*400)
def bell(m,d=1.8):t=tt(d);h=hz(m);return (np.sin(6.283*h*t)+.4*np.sin(6.283*2.76*h*t)*np.exp(-t*4)+.25*np.sin(6.283*5.4*h*t)*np.exp(-t*9))*np.exp(-t*3)*np.minimum(1,t*600)
def pad(m,d):
    t=tt(d);h=hz(m);x=sum(signal.sawtooth(6.283*h*k*t+p) for k,p in((1,0),(1.004,1),(.996,2)));x=signal.sosfilt(signal.butter(2,1500,fs=SR,output='sos'),x);return x*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.3)
def bass(m,d=.42):t=tt(d);h=hz(m);return (np.sin(6.283*h*t)+.35*np.sin(12.566*h*t))*np.exp(-t*4)*np.minimum(1,t*300)*np.minimum(1,(d-t)/.03)
def kick():t=tt(.28);return np.sin(6.283*(48*t+9*(1-np.exp(-t*28))/2.0))*np.exp(-t*13)
def noise(d,k,lo):x=rng.standard_normal(int(d*SR))*np.exp(-tt(d)*k);return signal.sosfilt(signal.butter(2,lo,'high',fs=SR,output='sos'),x)
def clap():return noise(.2,22,1400)
beat=60/112;bar=4*beat
CH=[[48,[64,67,71,74]],[45,[60,64,67,71]],[41,[60,65,69,72]],[43,[59,62,67,74]]]
MEL=[[76,None,79,81,None,79,76,74],[72,None,76,79,None,76,74,None],[77,None,76,72,None,74,76,77],[79,None,74,79,83,None,81,79]]
n=int(TOTAL/bar)+1
for b in range(n):
    t0=b*bar;r,c=CH[b%4];dream=B(5)+.2<=t0+.5<wd(6,1);last=t0>=B(9)-1
    for m in c:add(pad(m,bar+.3),t0,.022 if not dream else .04,(m%5-2)/3)
    for e in range(8):
        t=t0+e*beat/2
        add(pluck(c[[0,2,1,3,2,1,3,2][e]]+(12 if e%2 else 0)),t,.10,.5 if e%2 else -.5)
        if b>1 and MEL[b%4][e] and (b//4)%2 or last and MEL[b%4][e]:add(bell(MEL[b%4][e]+(12 if last else 0)),t,.075)
        if not dream and b>0:
            add(noise(.05,90,7000),t,.05 if e%2 else .025,.3)
            if e in(0,3,4,6):add(bass(r+(7 if e==6 else 0)),t,.26)
    if not dream and b>0:
        for q in(0,2):add(kick(),t0+q*beat,.42)
        for q in(1,3):add(clap(),t0+q*beat,.10)
M=M[:N];r=np.zeros_like(M)
for d,g in((.17,.22),(.29,.16),(.41,.1)):k=int(d*SR);r[k:]+=M[:-k][:,::-1]*g
M=M+r;M*=.1/np.sqrt(np.mean(M**2));tm=np.arange(N)/SR;M*=np.clip((TOTAL-tm)/1.6,0,1)[:,None]
X=np.zeros((N,2));P=lambda s,t,g=1:place(X,s if s.ndim>1 else s[:,None],t,g)
P(sweep(.6,300,2400,.6),.1,.7);P(whoosh(.5),.4,.5)
def chime(t,ms=(84,88,91,96),g=.16,dt=.06):
    for i,m in enumerate(ms):
        x=bell(m,1.2)*g;P(x,t+i*dt)
chime(.95);chime(B(0)+1.0,(88,84),.3,.22)
for i in range(4):P(thud(.18,90),B(0)+.35+i*.4)
P(pop(.7),wd(1,6));P(pop(.7),wd(2,3));P(whoosh(.7),wd(3,1)-.2,.6)
for i in range(12):P(snap(.25),wd(3,1)+i*.05)
P(thud(.9,60),wd(3,7)+.14);chime(wd(3,7)+.2)
P(whoosh(.5),A(4)-.3,.7);P(pop(.8),A(4));chime(wd(5,1),(91,96),.14)
P(steam(.75,.9),B(5)+.48,1.1);chime(A(6)-.6,(72,76,79,83,86,91,95),.14,.11);chime(wd(6,1),g=.2);P(pop(.8),wd(6,1))
P(whoosh(.6),A(7)-.35,.8)
for k in(4,5,6,8):P(whoosh(.25),wd(7,k)-.15,.6);P(pop(.8),wd(7,k))
chime(wd(8,4),(88,91),.14);P(whoosh(.35),wd(8,8)-.3,.6)
for i in range(4):P(snap(.4),wd(8,8)+.05+i*.07)
chime(B(8)+.6,(91,96,100),.2,.07)
b0=W[9][0][2]+.2
for i in range(5):P(noise(.12,25,2500)*.12,b0+.45+i*.13)
P(thud(.5,80),b0+1.0);chime(b0+1.1)
chime(B(9)+.25,(88,84),.3,.22)
for i in range(4):P(thud(.18,90),B(9)+.4+i*.4)
P(pop(.8),wd(10,2));P(whoosh(.6),A(11)-.4,.8);chime(A(11)-.1,(72,76,79,84,88,91,96),.16,.06)
for a in(A(11)+.2,A(11)+.65,A(11)+1.05,wd(11,6)):P(pop(.7),a)
chime(B(11)+.2,(84,88,91,96,100),.2,.09)
act=uniform_filter1d((np.abs(V)>.02).astype(float),int(.35*SR));act=np.clip(act*3,0,1);act=uniform_filter1d(act,int(.15*SR))
Mg=M*(1.0-.68*act)[:,None];X*=(.6*(1-.4*act))[:,None]
v=V[:,None]*1.25
print('voice/music dB',20*np.log10(np.sqrt(np.mean((v[act>.9])**2))/np.sqrt(np.mean(Mg[act>.9]**2))))
m=np.tanh((v+Mg+X)*1.05)
w=wave.open(OUT,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m,-1,1)*32767*.95).astype(np.int16).tobytes());w.close()
