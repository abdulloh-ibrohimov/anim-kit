# Musiqa (o'zimizniki, sintez: pitssikato-komediya -> qorong'ida taranglik -> yakunda tantana) + SFX + ovoz.  python mix.py <dir> out.wav
import sys,os,json,subprocess,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lib'))
from sfx import *
D,OUT=sys.argv[1:3];J=json.load(open(D+'/tl.json'));TOTAL=J['total'];L={l['id']:l for l in J['lines']}
s=lambda i:L[i]['start'];e=lambda i:L[i]['start']+L[i]['dur'];off=e('s5h')+.55;on=s('s6h')+.12;fin=s('e1')-1.15
N=int((TOTAL+3)*SR);M=np.zeros((N,2));hz=lambda m:440*2**((m-69)/12)
def add(x,t,g=1,pan=0):
    i=int(t*SR)
    if 0<=i<N: x=x[:N-i];M[i:i+len(x),0]+=x*g*(1-pan*.5);M[i:i+len(x),1]+=x*g*(1+pan*.5)
def pizz(m,d=.45):t=T(int(d*SR));h=hz(m);return sum(np.sin(2*np.pi*h*k*t)*np.exp(-t*(7+4*k))/k**1.1 for k in range(1,7))*np.minimum(1,t*500)*.5
def xyl(m,d=.5):t=T(int(d*SR));h=hz(m);return (np.sin(2*np.pi*h*t)*np.exp(-t*9)+.4*np.sin(2*np.pi*3*h*t)*np.exp(-t*20))*np.minimum(1,t*900)
def saw(m,d,f=1600,a=.03):
    t=T(int(d*SR));x=sum(signal.sawtooth(2*np.pi*hz(m)*k*(t+.0004*np.sin(2*np.pi*5.2*t+q))+q) for k,q in((1,0),(1.005,1),(.995,2)))/3
    return lpf(x,f)*np.minimum(1,t/a)*np.minimum(1,(d-t)/.05)
def tuba(m,d=.26):t=T(int(d*SR));return lpf(signal.sawtooth(2*np.pi*hz(m)*t),500)*np.minimum(1,t/.015)*np.minimum(1,(d-t)/.05)
def hat():return hpf(rng.standard_normal(int(.05*SR)),7000)*dec(int(.05*SR),90)
def sn():n=int(.16*SR);return bp(rng.standard_normal(n),900,6000)*dec(n,26)
def timp(m=38):n=int(.9*SR);return np.sin(2*np.pi*hz(m)*T(n))*dec(n,5)
b=60/124;t=0.;k=0  # 1) pitssikato, Dm
CH=[(38,[62,65,69]),(38,[62,65,69]),(43,[62,67,70]),(45,[61,64,69])]
ME=[[74,None,77,76,None,74,73,74],[None,81,None,80,81,None,77,None],[79,None,82,81,None,79,77,79],[76,77,76,73,None,69,None,None]]
while t<fin-.2:
    r,c=CH[(k//8)%4];dark=off<=t<on;q=k%8
    if not dark:
        if q%2==0: add(tuba(r if q%4==0 else r+7-12*(r>42)),t,.5)
        else:
            for m in c: add(pizz(m),t,.16,(m%3-1)*.6)
        n=ME[(k//8)%4][q]
        if n and (k//32)%2==(0 if t>on else 1) or n and t<s('s1'): add(xyl(n+12),t,.2,.4);add(pizz(n),t,.22,-.3)
        add(hat(),t,.05 if q%2 else .1,.3)
        if t>on and q in(2,6): add(sn(),t,.12)
    elif q%2==0: add(pizz([50,51,50,49][q//2]),t,.4)
    t+=b/2;k+=1
for m in(50,56,62): # qorong'i: tremolo
    x=saw(m,on-off,1100,.4);add(x*(.55+.45*np.sin(2*np.pi*11*T(len(x)))),off,.17)
# ko'tarilish -> yakun, D-dur
for i in range(10): add(sn(),fin-.75+i*.075,.05+.02*i)
for i,m in enumerate((62,66,69,74)): add(saw(m,.17,2600),fin+i*.14,.35);add(timp(38),fin+i*.14,.3)
t=s('e1')-.05;k=0;F=[(38,[62,66,69,74]),(43,[62,67,71,74]),(45,[64,69,73,76]),(38,[62,66,69,78])];MF=[78,81,79,78,79,83,81,79,81,85,83,81,86,86,86,86]
while t<TOTAL-.7:
    r,c=F[min(3,k//4)]
    if k%4==0:
        for m in c: add(saw(m,b*2,2200),t,.2,(m%3-1)*.5)
        add(timp(r),t,.6)
    add(tuba(r),t,.5);add(pizz(c[k%4]),t+b/4,.3);add(saw(MF[min(15,k)],b*.48,3200),t,.26);add(xyl(MF[min(15,k)]+12),t,.2,.4);add(sn() if k%2 else timp(r),t,.2);add(hat(),t,.1)
    t+=b/2;k+=1
for m in(50,57,62,66,69,74,78): add(saw(m,.9,3000)*np.linspace(1,.2,int(.9*SR)),t,.17)
add(timp(38),t,.8)
w=np.zeros_like(M)
for d,g in((.11,.22),(.19,.16),(.31,.1)):q=int(d*SR);w[q:]+=M[:-q][:,::-1]*g
M=np.tanh((M+w)*.5)
def wr(p,x):
    with wave.open(p,'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
wr(D+'/music.wav',M);subprocess.check_call(['ffmpeg','-y','-v','error','-i',D+'/music.wav','-b:a','256k',D+'/music.mp3'])
bus=Mix(D,TOTAL,e('e2'),under_db=-13,gap_db=3,end_db=7)
P=bus.sfx
def spray(d=.17,g=1.):
    n=int(d*SR);x=hpf(rng.standard_normal(n),3500);return mono(x*np.minimum(1,T(n)/.008)*dec(n,13)*g)
def yawn(d,g):n=int(d*SR);t=T(n);x=lpf(rng.standard_normal(n),420)*(.3+.7*(np.sin(2*np.pi*26*t)>0));return mono(x*np.sin(np.pi*t/d)*g)
P(creak(.4,.5),.25);P(thud(1.,60),.42);P(boom(.45),.42)
for i in range(6): P(knock(.55),.72+i*.28)
for l in J['lines']:
    for q in l['spray']: P(spray(.2,.9 if l['who'] in('Saidakbar','ALL') else .7),q)
    if l['spray'] and l['who']!='ALL': P(pop(.6),l['spray'][0]-.04)
P(boing(.9),s('g1')-.62);P(thud(.5,80),s('g1')-.1);P(whoosh(.4,1.),s('n1')-.5);P(boing(.7),s('n1')-.4)
P(zap(.45,.9),off);P(motor(.7,190,45,.5),off);P(thud(.8,45),off+.1)
for i in range(6): P(knock(.45),s('z1h')-1.25+i*.19)
P(snap(.9),on);P(sweep(.5,300,1800,.6),on)
P(whoosh(.4,1.),s('h0')-.6)
for i in range(22):
    for a in('h0','h1'): P(knock(.14),s(a)-.4+i*.075)
P(whoosh(.4,1.),s('o1h')-2.05);P(yawn(.85,2.2),s('o1h')-1.75);P(yawn(.7,1.8),s('o1h')-.8);P(yawn(.6,2.),e('o1h')+.15)
for a in('s1','s3','s4','s5','s6','s7'): P(thud(.55,58),s(a)-.05)
P(whoosh(.5,1.),fin-.3);P(crackle(2.2,.4),s('e1'))
bus.write(OUT)
