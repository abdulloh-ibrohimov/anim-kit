import numpy as np
from scipy.io import wavfile
sr,x=wavfile.read('mus.wav');x=x.astype(np.float32)/32768
N=int(86.6*sr);y=np.zeros((N,2),np.float32)
rms=lambda a:np.sqrt((a**2).mean())+1e-9
def add(a,b,at,db,fi,fo):
    s=x[int(a*sr):int(b*sr)].copy();s*=10**(db/20)/rms(s);n=len(s);f=int(fi*sr);g=int(fo*sr)
    if f:s[:f]*=np.linspace(0,1,f)[:,None]
    if g:s[-g:]*=np.linspace(1,0,g)[:,None]
    i=int(at*sr);n=min(n,N-i);y[i:i+n]+=s[:n]
add(4.2,50.3,0,-17,.02,.15);add(50.1,65.6,45.9,-23,.05,.5);add(40.1,50.3,61.0,-14.5,.35,.2);add(74.5,78.0,73.2,-19,.3,.3);add(77.9,88,76.6,-25,.2,.5)
y=np.tanh(y);wavfile.write('mus2.wav',sr,(y*32767).astype(np.int16))
