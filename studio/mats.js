// studio/mats.js — материалы. Каждый рисуется кодом: цвет + рельеф (карта нормалей) + шероховатость.
// M.wood(0x9a5a2c), M.metal(...), M.fabric(...) — одинаковые параметры дают один и тот же материал (кэш).
import {THREE,cl,lerp,ss,hash} from './core.js';
let KEY='';const C=new Map(),memo=(k,f)=>{if(!C.has(k)){const o=KEY;KEY=k;C.set(k,f());KEY=o}return C.get(k)};
// Готовые текстуры: tex/index.json (делает bake_tex.py). Если список загружен, материал не рисуется заново,
// а сразу получает средний цвет и потом картинку. Для рендера роликов список не грузим: там полная чёткость.
export const texStore={list:null,base:'',rec:null,wait:0};
export async function useBaked(base='./tex/'){try{const r=await fetch(base+'index.json');if(!r.ok)return false;texStore.list=await r.json();texStore.base=base;return true}catch{return false}}
const FT=new Map();
// лист держим раскрытым несколько секунд: из него вырезают соседние картинки
const SH=new Map();
const O={colorSpaceConversion:'none',premultiplyAlpha:'none'};
function sheet(n){let s=SH.get(n);if(!s){const get=k=>fetch(texStore.base+n).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,O)).catch(e=>{if(!k)throw e;return new Promise(r=>setTimeout(r,600)).then(()=>get(k-1))});s={p:get(2),n:0};SH.set(n,s)}s.n++;return s}
const drop=(n,s)=>{if(--s.n==0)setTimeout(()=>{if(s.n==0&&SH.get(n)==s){SH.delete(n);s.p.then(i=>i.close(),()=>{})}},6000)};
function fileTex([avg,file,x,y,w],size,sy,srgb){const k=[file||avg,x,y,size,sy,srgb].join('_');if(FT.has(k))return FT.get(k);const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle=`rgb(${avg})`;g.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;t.anisotropy=4;t.repeat.set(1/size,1/sy);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;FT.set(k,t);if(!file)return t;
 texStore.wait++;const s=sheet(file);s.p.then(i=>createImageBitmap(i,x,y,w,w,O)).then(i=>{t.dispose();t.image=i;t.needsUpdate=true}).catch(()=>{}).then(()=>{texStore.wait--;drop(file,s)});return t}
// бесшовный шум
const lat=(n,s)=>{const a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=hash(i*1.13+s*977.7);return a};
const L=new Map();
export function noise(x,y,n,s=0,m=n){const k=n+'_'+m+'_'+s;let a=L.get(k);if(!a){a=new Float32Array(n*m);for(let i=0;i<n*m;i++)a[i]=hash(i*1.13+s*977.7);L.set(k,a)}x*=n;y*=m;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(p,q)=>a[(((q%m)+m)%m)*n+((p%n)+n)%n];return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v)}
export const fbm=(x,y,n,o=4,s=0,m=n)=>{let r=0,a=.5,q=0;for(let i=0;i<o;i++){r+=a*noise(x,y,n<<i,s+i,m<<i);q+=a;a*=.5}return r/q};
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const mx=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)],mu=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
// f(x,y) → [цвет rgb, высота 0..1, шероховатость 0..1]; size — метров на плитку; k — сила рельефа
export function bake(f,{px=512,size=1,k=2,sy=size}={}){const B=texStore.list?.[KEY];if(B)return{map:fileTex(B[0],size,sy,1),normalMap:fileTex(B[1],size,sy),roughnessMap:fileTex(B[2],size,sy),bumpK:k};const n=px,c=new Uint8ClampedArray(n*n*4),h=new Float32Array(n*n),nr=new Uint8ClampedArray(n*n*4),ro=new Uint8ClampedArray(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,r=f(x/n,y/n);c[i*4]=r[0][0]*255;c[i*4+1]=r[0][1]*255;c[i*4+2]=r[0][2]*255;c[i*4+3]=255;h[i]=r[1];ro[i*4]=255;ro[i*4+1]=r[2]*255;ro[i*4+2]=(r[3]??0)*255;ro[i*4+3]=255}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],b=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];const X=-a*k*n/256*4,Y=-b*k*n/256*4,l=1/Math.hypot(X,Y,1);nr[i*4]=(X*l*.5+.5)*255;nr[i*4+1]=(Y*l*.5+.5)*255;nr[i*4+2]=(l*.5+.5)*255;nr[i*4+3]=255}
 texStore.rec?.(KEY,n,c,nr,ro);
 const T=(d,s)=>{const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1/size,1/sy);t.needsUpdate=true;return t};
 return{map:T(c,1),normalMap:T(nr),roughnessMap:T(ro),bumpK:k}}
const std=(b,o={})=>{const {ns=1,...q}=o;return new THREE.MeshStandardMaterial(Object.assign({map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap,roughness:1,metalness:0,normalScale:new THREE.Vector2(ns,ns)},q))};
const P=(o)=>new THREE.MeshStandardMaterial(o);
// рисунок на холсте (таблички, экран, узор)
export function draw(w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t}
export const M={
 plain:(c,r=.6,m=0,o={})=>memo('pl'+c+r+m+JSON.stringify(o),()=>P({color:c,roughness:r,metalness:m,...o})),
 glow:(c,k=1)=>memo('gl'+c+k,()=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)})),
 // дерево: волокно вдоль u, сучки, лак
 wood:(c=0x9a5a2c,r=.5)=>memo('wo'+c+r,()=>{const a=rgb(c),d=mu(a,.5),l=mx(a,[1,.8,.5],.22);return std(bake((x,y)=>{const w=fbm(x,y,2,3,3,4)*.35;const kn=Math.exp(-(((x-.34)*3)**2+((y-.62)*9)**2)*9);const g=fbm(x,y+w*.12,3,4,7,40),s=Math.sin((y*9+w*5+kn*1.6)*6.283)*.5+.5;const f=noise(x,y,8,11,220);const u=cl(g*.75+s*.28-.1);let q=mx(l,d,u);q=mu(q,.86+.24*f);if(kn>.3)q=mx(q,mu(a,.3),ss(.3,.9,kn)*.8);return[q,.5-.25*s*.4-.35*(1-f)*.5-u*.15,r+.16*u-.08*f]},{px:1024,size:1,sy:.6,k:.9}))}),
 // пол из ёлочкой уложенного паркета
 parquet:(c=0x9a6a3c)=>memo('pq'+c,()=>{const a=rgb(c);const N=6;return std(bake((x,y)=>{const i=Math.floor(x*N),u=x*N-i;let v=y*N+(i%2?u:1-u)*1.0;const n4=v*2;const j=Math.floor(n4),w=n4-j;const id=((j%12)+12)%12*7+i*31;const t=.62+.55*hash(id);const fx=u*Math.SQRT1_2,g=noise(x+hash(id),y*1+(i%2?u:-u)*.16,40,5,60);let q=mu(mx(a,[a[0]*1.15,a[1]*.95,a[2]*.7],hash(id+3)),t*(.82+.3*g));const e=Math.min(u,1-u)*.9,e2=Math.min(w,1-w)*.5,gap=ss(.0,.035,Math.min(e,e2));q=mu(q,.45+.55*gap);return[q,gap*.5+g*.05+hash(id+9)*.06,.34+.2*g+(1-gap)*.4]},{px:1024,size:1.32,k:1.0}))}),
 // доски настила
 planks:(c=0x9a5a2c,n=6)=>memo('pk'+c+n,()=>{const a=rgb(c);return std(bake((x,y)=>{const j=Math.floor(y*n),v=y*n-j;const s=hash(j*7+1);const g=fbm(x+s,y,3,4,j,50),f=noise(x+s,y,9,j+20,240);let q=mu(mx(a,mu(a,.5),g*.8),.72+.4*s);q=mu(q,.86+.24*f);const gap=ss(0,.05,Math.min(v,1-v));q=mu(q,.3+.7*gap);return[q,gap*.6-g*.08-(1-f)*.06,.5+.2*g]},{px:1024,size:1,k:1.4}))}),
 // крашеная поверхность: потёки кисти, мелкие сколы
 paint:(c,r=.42,wear=.3)=>memo('pt'+c+r+wear,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,4,4,1),b=noise(x,y,5,8,150),q=fbm(x+.03*n,y+.03*fbm(x,y,9,2,55),7,6,9);const ch=ss(.79-.06*wear,.80-.06*wear,q)*(wear>0?1:0);return[mx(mu(a,.82+.3*n+.05*b),mu([.75,.72,.66],.8),ch),.5+.12*n+.05*b-ch*.35,r+.22*n+ch*.4]},{px:512,size:1.1,k:1}))}),
 plaster:(c=0xd8d0c0)=>memo('ps'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,4,5,2),g=fbm(x,y,60,2,5),st=ss(.62,.8,fbm(x,y,3,4,31));return[mu(mx(a,[.55,.47,.36],st*.35),.86+.2*n),.4*n+.10*g,.85+.1*g]},{px:512,size:1.6,k:.8}))}),
 concrete:(c=0x8c8a86)=>memo('co'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,5,5,3),g=noise(x,y,180,6),p=ss(.80,.84,fbm(x,y,40,2,14)),cr=(1-ss(0,.006,Math.abs(fbm(x,y,3,6,40)-.5)))*ss(.5,.62,fbm(x,y,3,2,77));return[mu(a,(.72+.42*n+.1*g)*(1-.35*p)*(1-.45*cr)),.5+.25*n+.03*g-.2*p-.25*cr,.78+.18*n]},{px:1024,size:1.8,k:.8}))}),
 // терраццо (подъездный пол)
 terrazzo:(c=0x7d7468)=>memo('tz'+c,()=>{const a=rgb(c);const pts=[];for(let i=0;i<420;i++)pts.push([hash(i*3),hash(i*3+1),.006+.016*hash(i*3+2)**2,hash(i*5+9)]);const G=20,cell=new Map();pts.forEach(p=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=((Math.floor(p[0]*G)+i+G)%G)+'_'+((Math.floor(p[1]*G)+j+G)%G);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(p)}});return std(bake((x,y)=>{const n=fbm(x,y,4,4,3);let q=mu(a,.72+.4*n),r=.42;for(const p of cell.get(Math.floor(x*G)+'_'+Math.floor(y*G))||[]){let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);let sx=x-p[0],sy=y-p[1];sx-=Math.round(sx);sy-=Math.round(sy);if(Math.max(...[0,1,2,3,4].map(k=>{const A=k*1.257+p[3]*9+hash(k+p[3]*99)*.7;return sx*Math.cos(A)+sy*Math.sin(A)}))<p[2]*.72){q=mx(q,mu(p[3]<.4?[.80,.76,.68]:p[3]<.7?[.32,.29,.27]:[.62,.40,.30],.8+.3*n),.55);r=.26}}return[q,.5,r+.2*n]},{px:1024,size:1.1,k:.4}))}),
 // плитка: n×n на участок, швы
 tile:(c=0xcfe0dc,n=6,size=.9,alt)=>memo('ti'+c+n+size+alt,()=>{const a=rgb(c),b=alt!==undefined?rgb(alt):a;return std(bake((x,y)=>{const i=Math.floor(x*n),j=Math.floor(y*n),u=x*n-i,v=y*n-j,e=Math.min(u,1-u,v,1-v),g=ss(.012,.045,e),id=i*17+j*5;const n0=fbm(x,y,6,3,2);let q=mu((i+j)%2?b:a,.86+.16*hash(id)+.08*n0);q=mx([.42,.38,.33],q,g);return[q,g*.6+ss(.04,.2,e)*.12+hash(id+2)*.05,lerp(.85,.16+.1*n0,g)]},{px:512,size,k:1.6}))}),
 wallpaper:(c=0xb98f5a,c2=0x8a5c34)=>memo('wp'+c+c2,()=>{const a=rgb(c),b=rgb(c2);return std(bake((x,y)=>{const N=4;const i=Math.floor(y*N*1),u=((x*N+(i%2)*.5)%1+1)%1-.5,v=y*N-i-.5;const r=Math.hypot(u,v*.8),an=Math.atan2(v,u);const pet=.17+.07*Math.cos(an*6),ring=Math.abs(r-.30);let k=r<pet?1:0;if(r<.055)k=.35;if(Math.abs(u-.12*Math.sin(v*9))<.018&&Math.abs(v)>.2)k=.8;const st=Math.abs(((x*N*2)%1)-.5)<.02?.25:0;const n=fbm(x,y,5,4,2),w=noise(x,y,200,4);return[mu(mx(a,b,Math.max(k*.75,st)),.85+.2*n+.05*w),.5+.12*(k>0?1:0)+.05*w,.72+.1*n-.15*(k>0?1:0)]},{px:1024,size:.96,k:.8}))}),
 // металл: шлифованный / крашеный со сколами до железа / ржавый
 steel:(c=0xb8bcc2,r=.32)=>memo('st'+c+r,()=>{const a=rgb(c);return std(bake((x,y)=>{const b=noise(x,y,4,3,300),n=fbm(x,y,5,4,8);return[mu(a,.82+.2*b+.1*n),.5+.06*b,r+.16*b+.16*n,1]},{px:512,size:.7,k:.35}),{metalness:1})}),
 ironPaint:(c=0x2f5a50,r=.42,wear=.5)=>memo('ip'+c+r+wear,()=>{const a=rgb(c);const b=bake((x,y)=>{const n=fbm(x,y,5,5,4),o=fbm(x,y,60,2,8)*.5,q=fbm(x+.03*n,y+.03*fbm(x,y,9,2,55),7,6,12);const ch=wear<.2?0:ss(.76-.07*wear,.768-.07*wear,q),ru=wear<.2?0:ss(.72-.07*wear,.76-.07*wear,q)-ch;let k=mu(a,.8+.35*n);k=mx(k,[.36,.17,.08],ru*.7);k=mx(k,[.62,.62,.64],ch);return[k,.5+.08*o-ch*.3,r+.2*n-ch*.1+ru*.3,ch]},{px:1024,size:1,k:.9});return std(b,{metalness:1,metalnessMap:b.roughnessMap})}),
 brass:(r=.25)=>memo('br'+r,()=>{const b=bake((x,y)=>{const n=fbm(x,y,5,4,8);return[mu([.92,.62,.24],.8+.3*n),.5,r+.25*n,1]},{size:.4,px:256});return std(b,{metalness:1})}),
 chrome:()=>M.plain(0xdfe4ea,.1,1),
 // ткань: переплетение; фланель/трикотаж — мягче
 fabric:(c,o={})=>memo('fa'+c+JSON.stringify(o),()=>{const a=rgb(c),n=o.n||90;return std(bake((x,y)=>{const u=Math.sin(x*n*6.283),v=Math.sin(y*n*6.283),w=((Math.floor(x*n*2)+Math.floor(y*n*2))%2)?u*u:v*v,g=fbm(x,y,5,4,6),f=noise(x,y,128,9);return[mu(a,.80+.12*w+.2*g+.06*f),.4*w+.2*f,.86+.1*f]},{px:512,size:o.size||.4,k:o.k||.7}))}),
 jersey:(c)=>memo('je'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=44,i=Math.floor(x*n),u=x*n-i-.5,v=((y*n*1.0+Math.abs(u)*1.2)%1+1)%1;const s=Math.sin(v*3.14159)*(1-Math.abs(u)*1.1),g=fbm(x,y,5,4,6),f=noise(x,y,150,9);return[mu(a,.80+.16*s+.18*g+.05*f),.5*s+.15*f,.88]},{px:512,size:.26,k:.55}))}),
 // вязка крупная: косички-петли
 knit:(c,n=14,size=.3)=>memo('kn'+c+n+size,()=>{const a=rgb(c);return std(bake((x,y)=>{const i=Math.floor(x*n),u=(x*n-i)*2-1;const v=((y*n*1.1*20/22*1.0+Math.abs(u)*.55)%1+1)%1;const r=Math.pow(Math.max(0,Math.sin(v*3.14159)),.7)*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(Math.abs(u)-.5)*2,2)));const f=noise(x,y,170,9),g=fbm(x,y,4,3,6);return[mu(a,.42+.62*r+.16*g+.08*f),r*.9+.1*f,.92]},{px:512,size,k:1.5}))}),
 rib:(c,n=26,size=.3)=>memo('ri'+c+n,()=>{const a=rgb(c);return std(bake((x,y)=>{const u=Math.sin(x*n*6.283)*.5+.5,f=noise(x,y,128,9,256),q=Math.sin(y*n*5*6.283+Math.abs(u-.5)*3)*.5+.5;return[mu(a,.42+.55*u+.1*f+.06*q),u*.8+.1*q,.92]},{px:512,size,k:1.5}))}),
 denim:(c=0x2c3f63)=>memo('de'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const t=Math.sin((x+y)*100*6.283)*.5+.5,f=noise(x,y,128,9,300),g=fbm(x,y,4,4,6);return[mx(mu(a,.72+.35*g),[.66,.72,.82],t*.16+f*.12),t*.4+f*.2,.88]},{px:512,size:.4,k:.6}))}),
 // цветастый ситец (халаты, занавески)
 floral:(c=0x2f6a5c,c2=0xe8b8a0,c3=0xd8503c,size=.34)=>memo('fl'+c+c2+c3+size,()=>{const a=rgb(c),b=rgb(c2),d=rgb(c3);const F=[];for(let i=0;i<26;i++)F.push([hash(i*3+5),hash(i*3+6),.045+.045*hash(i*3+7),hash(i+77)*6.28,i%3]);return std(bake((x,y)=>{const g=fbm(x,y,5,3,6),w=noise(x,y,160,9);let q=a,h=.4;for(const f of F){let dx=x-f[0],dy=y-f[1];dx-=Math.round(dx);dy-=Math.round(dy);const r=Math.hypot(dx,dy),an=Math.atan2(dy,dx)+f[3];if(f[4]<2){const R=f[2]*(.72+.28*Math.cos(an*5));if(r<R){q=mx(f[4]?d:b,f[4]?b:d,ss(R,R*.2,r)*.45);h=.5}if(r<f[2]*.24)q=[.96,.80,.36]}else{const l=Math.abs(Math.sin(an))*r,m=Math.abs(Math.cos(an))*r;if(l<.016*(1-m/f[2]*.9)&&m<f[2]*1.1){q=mu([.62,.74,.36],.8);h=.45}}}return[mu(q,.80+.2*g+.1*w),h+.1*w,.86]},{px:512,size,k:.5}))}),
 // дерматин с ромбами и гвоздиками (обивка двери)
 quilt:(c=0x5a2418,size=.36)=>memo('qu'+c+size,()=>{const a=rgb(c);return std(bake((x,y)=>{const u=x+y,v=x-y,N=2,p=Math.abs(((u*N)%1+1)%1-.5)*2,q=Math.abs(((v*N)%1+1)%1-.5)*2;const h=Math.pow(1-Math.pow(p,4),.6)*Math.pow(1-Math.pow(q,4),.6);const n=fbm(x,y,60,3,4),g=fbm(x,y,4,3,6);return[mu(a,.45+.6*h+.2*g+.08*n),h*2.6+.05*n,.34+.2*n+.25*(1-h)]},{px:512,size,k:1.6}))}),
 leather:(c=0x6a3420)=>memo('le'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,50,3,4),g=fbm(x,y,4,4,6);return[mu(a,.78+.3*g+.1*n),n*.5,.38+.2*n+.15*g]},{px:512,size:.3,k:.5}))}),
 rug:(c=0x8a2a2a,c2=0xd8a860,c3=0x24365a)=>memo('rg'+c+c2+c3,()=>{const a=rgb(c),b=rgb(c2),d=rgb(c3);const m=std(bake((x,y)=>{const e=Math.min(x*1.6,(1-x)*1.6,y,1-y);const X=Math.abs(x-.5)*1.6,Y=Math.abs(y-.5);let q=a;if(e<.03)q=b;else if(e<.07)q=d;else if(e<.085)q=b;else{const r=X*1.25+Y*1.6;const z=Math.abs(((r*9)%1)-.5);if(r<.46)q=z<.14?b:r<.2?d:mx(a,d,.0);const fx=(x*1.6*12)%1-.5,fy=(y*12)%1-.5;if(r>=.46&&Math.hypot(fx,fy)<.22)q=Math.hypot(fx,fy)<.1?a:b}const f=noise(x,y,220,3),w=Math.sin(y*150*6.283)*.5+.5;return[mu(q,.62+.36*f+.1*w),f*.6+w*.3,.95]},{px:1024,size:1,k:.9}));return m}),
 snow:()=>memo('sn',()=>std(bake((x,y)=>{const n=fbm(x,y,5,4,4),g=noise(x,y,200,8);return[mu([.90,.94,1],.9+.1*n),.6*n+.04*g,.72+.2*g]},{px:512,size:1.2,k:1}))),
 // ---- большая техника и природа (плитка в несколько метров) ----
 // броня: неровные листы, швы, заклёпки, потёки грязи, сколы по краям
 armor:(c=0xd8922a,wear=.5,size=4)=>memo('ar'+c+wear+size,()=>{const a=rgb(c),R=[0,.21,.5,.68,1],N=[3,2,4,2];return std(bake((x,y)=>{let r=0;while(y>=R[r+1])r++;const n=N[r],sh=hash(r*9+2),q=((x+sh)%1)*n,i=Math.floor(q),u=q-i,W=size/n,Hh=(R[r+1]-R[r])*size,dx=Math.min(u,1-u)*W,dy=Math.min(y-R[r],R[r+1]-y)*size,e=Math.min(dx,dy),id=hash(r*13+i*7+3);
   const seam=ss(.008,.020,e);let rv=0;const ins=.075;for(const [d,s,L]of[[dx,(y-R[r])*size,Hh],[dy,u*W,W]]){const k=Math.max(2,Math.round((L-2*ins)/.2)),st=(L-2*ins)/k,w=(s-ins)/st,z=Math.round(w);if(z>=0&&z<=k){const D=Math.hypot(d-ins,(w-z)*st);rv=Math.max(rv,Math.sqrt(Math.max(0,1-(D/.019)**2)))}}
   const f=fbm(x,y,6,4,4),st=fbm(x,y,46,3,21,3),o=noise(x,y,220,8),g=fbm(x+.02*f,y,14,5,12);const ch=wear<=0?0:ss(.70,.715,g+.13*wear*(1-ss(0,.14,e))+.05*rv-.06*(1-wear)),ru=wear<=0?0:ss(.64,.71,g+.12*wear*(1-ss(0,.18,e)))*(1-ch),dirt=cl(ss(.46,.75,st)*.55*wear+(1-ss(0,.10,e))*.40*wear+.12*(1-f));
   let k=mu(a,.84+.20*id+.16*f+.04*o);k=mx(k,[.13,.10,.085],dirt);k=mx(k,[.34,.15,.07],ru*.8);k=mx(k,[.60,.60,.62],ch);k=mu(k,.25+.75*seam);return[k,.5*seam+.30*rv-.10*ch+.02*o+.10*id,.44+.22*f+.25*dirt-.15*ch+.2*ru,ch*.9]},{px:1024,size,k:1.0}))}),
 // тёмный литой металл: зерно, потёртости
 iron:(c=0x3a3f47,r=.5)=>memo('ir'+c+r,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,5,5,8),o=noise(x,y,150,3),q=fbm(x,y,40,3,5),w=ss(.62,.8,fbm(x,y,9,4,31));return[mx(mu(a,.70+.5*n+.08*o),[.36,.19,.10],w*.45),.5+.10*o+.18*q,r+.22*n+.18*w,.75-.5*w]},{px:512,size:1.3,k:.7}),{metalness:1})}),
 hazard:(size=1.2)=>memo('hz'+size,()=>std(bake((x,y)=>{const s=((x+y)*3%1+1)%1,e=Math.min(Math.abs(s-.5),s,1-s),n=fbm(x,y,6,4,4),g=fbm(x,y,16,5,12),ch=ss(.66,.68,g);let k=s<.5?[.92,.60,.05]:[.035,.035,.04];k=mu(k,.75+.35*n);k=mx(k,[.42,.40,.40],ch);return[k,.5-.2*ch,.5+.2*n,ch*.8]},{px:512,size,k:.8}))),
 // решётчатый настил: дырки настоящие
 grate:(c=0x50565e)=>memo('gt'+c,()=>{const t=draw(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#'+new THREE.Color(c).getHexString();g.lineWidth=11;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke()}g.lineWidth=17;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}},{rep:1});t.repeat.set(3.2,3.2);return P({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.45,metalness:.8})}),
 rubber:(c=0x17181b)=>memo('rb'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,6,5,8),d=ss(.5,.8,fbm(x,y,5,4,40));return[mx(mu(a,.7+.6*n),[.20,.16,.13],d*.6),.4*n,.8+.15*n]},{px:256,size:.9,k:.8}))}),
 rock:(c=0x6a6470,size=7)=>memo('rk'+c+size,()=>{const a=rgb(c);return std(bake((x,y)=>{const w=fbm(x,y,3,4,2),q=fbm(x+.10*w,y+.08*w,5,6,9),rd=1-Math.abs(2*fbm(x+.05*w,y,6,5,33)-1),cr=(1-ss(0,.022,Math.abs(fbm(x+.06*w,y+.05*q,4,5,60)-.5)))*ss(.50,.66,fbm(x,y,6,3,91)),g=noise(x,y,190,6),st=.5+.5*Math.sin((y*7+w*2.2)*6.283);const h=.55*q+.38*rd*rd-.34*cr+.05*g+.05*st;let k=mu(a,.42+.95*q+.10*g);k=mx(k,mu([a[0]*1.25,a[1]*1.05,a[2]*.8],.95),st*.28);k=mu(k,1-.45*cr);return[k,h,.80+.16*g-.12*cr]},{px:1024,size,k:2.4}))}),
 sand:(c=0xc99a62)=>memo('sd'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const w=fbm(x,y,3,3,2),r=Math.sin((y*16+w*5+.6*Math.sin(x*6.283*2))*6.283)*.5+.5,g=noise(x,y,230,6),n=fbm(x,y,6,4,8);return[mu(a,.72+.25*n+.14*r+.10*g),.5*Math.pow(r,1.4)+.06*g,.9]},{px:1024,size:3,k:.9}))}),
 // раскалённая порода: корка и светящиеся трещины; яркость крутить через material.emissiveIntensity
 lava:(size=4)=>memo('lv'+size,()=>{const b=bake((x,y)=>{const w=fbm(x,y,3,4,2),q=fbm(x+.12*w,y+.10*w,5,5,9),d=Math.abs(fbm(x+.1*w,y+.1*q,4,5,60)-.5),c=1-ss(.0,.075,d);return[mx([.10,.07,.065],[1,.30,.04],0),q*.6-.5*c,.9,0]},{px:512,size,k:2});const em=memo('lvE'+size,()=>bake((x,y)=>{const w=fbm(x,y,3,4,2),q=fbm(x+.12*w,y+.10*w,5,5,9),d=Math.abs(fbm(x+.1*w,y+.1*q,4,5,60)-.5),c=1-ss(.0,.075,d),h=1-ss(0,.03,d);return[[c*c,.32*c*c*c+.35*h,.03*c+.12*h*h],.5,.5]},{px:512,size,k:0}));return std(b,{emissive:0xffffff,emissiveMap:em.map,emissiveIntensity:3})}),
 ice:(c=0x9fd0e8)=>memo('ic'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const w=fbm(x,y,3,4,2),q=fbm(x+.1*w,y,5,5,9),cr=1-ss(0,.02,Math.abs(q-.5));return[mx(mu(a,.6+.6*q),[1,1,1],cr*.5),.5*q+.2*cr,.10+.35*q]},{px:512,size:4,k:1}))}),
 plastic:(c,r=.38)=>M.plain(c,r),
 ceramic:(c=0xf2ece0)=>M.plain(c,.16),
 paper:(c=0xe8dcc0)=>memo('pa'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,6,4,4),g=noise(x,y,120,8);return[mu(a,.85+.2*n),.2*n+.1*g,.9]},{px:256,size:.4,k:.5}))}),
 cardboard:(c=0xb98a54)=>memo('ca'+c,()=>{const a=rgb(c);return std(bake((x,y)=>{const n=fbm(x,y,6,4,4),l=Math.sin(x*60*6.283)*.5+.5,g=noise(x,y,120,8);return[mu(a,.80+.2*n+.05*l+.05*g),.1*l+.1*g,.88]},{px:512,size:.5,k:.5}))}),
 glass:(c=0xbfe0ff,o=.16)=>memo('gs'+c+o,()=>P({color:c,roughness:.05,metalness:0,transparent:true,opacity:o,depthWrite:false,envMapIntensity:2.2})),
 // картинка: экран, табличка, обложка. glow>0 — светится
 pic:(tex,{glow=0,r=.5,...o}={})=>P({map:tex,roughness:r,...(glow?{emissive:0xffffff,emissiveMap:tex,emissiveIntensity:glow,color:0x222222}:{}),...o}),
};

// снег, песок или пыль сверху на любом материале: c — цвет, lo..hi — насколько ровной должна быть площадка (1 — горизонталь)
export const cap=(m,{c=0xe8eefc,lo=.45,hi=.72,r=.85}={})=>memo('cp'+m.uuid+c+lo+hi,()=>{const q=m.clone();q.onBeforeCompile=s=>{s.uniforms.capC={value:new THREE.Color(c)};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cN,cP;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 cN=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;cP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
#else
 cN=mat3(modelMatrix)*objectNormal;cP=(modelMatrix*vec4(position,1.)).xyz;
#endif`);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 cN,cP;uniform vec3 capC;float cK;float cH(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
float cV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <map_fragment>',`#include <map_fragment>
cK=smoothstep(${lo.toFixed(3)},${hi.toFixed(3)},normalize(cN).y+(cV(cP*1.7)*.6+cV(cP*6.)*.4-.5)*.35+(dot(diffuseColor.rgb,vec3(.33))-.2)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,capC*(.9+.1*cV(cP*9.)),cK);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,${r.toFixed(2)},cK);`).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-cK;')};q.customProgramCacheKey=()=>'cap'+lo+hi+r;return q});
