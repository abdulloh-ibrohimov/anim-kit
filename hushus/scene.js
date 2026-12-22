// «Hus-hus!» — Best Parfum do'koni, 3D komediya. Vaqtlar timeline.js dan (build.py): s('id') — gap boshi, e('id') — oxiri.
import * as THREE from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const W=1080,H=1920,PW=+(new URLSearchParams(location.search).get('w')||1080),V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=cl(k);return k*k*(3-2*k)},back=k=>{k=cl(k);return 1+2.9*(k-1)**3+1.9*(k-1)**2};
const rnd=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let TL,T=0,ren,scene,cam,hemi,sun,fill,flash,screenGlow,C={},g;
const P={
Saidakbar:{sk:'#e8ab7c',hr:'#1d120f',top:'#1f3a7a',style:'quiff',beard:1,boss:1,mist:'#7fc8ff',title:'Katta menejer'},
Aziz:{sk:'#f0b98d',hr:'#4a2a1a',top:'#17a398',style:'curly',mist:'#8ff0dc',title:'Doim aybdor'},
Hasan:{sk:'#d99a6c',hr:'#15100f',top:'#e4572e',style:'short',w:1.2,mus:1,phones:1,mist:'#ffb37a',title:'Montaj ustasi'},
Saloh:{sk:'#eeb68a',hr:'#2e1c13',top:'#7ab51d',style:'spiky',w:.92,mist:'#c9f27d',title:'Uyqu chempioni'},
Shahzoda:{sk:'#f5c6a0',hr:'#2f1712',top:'#c2307c',style:'long',f:1,mist:'#ff9fd2',title:'Svet xabarchisi'},
Farida:{sk:'#ebb287',hr:'#1a1014',top:'#7b2cbf',style:'bun',f:1,glasses:1,mist:'#cfa0ff',title:'Odam sanovchi'},
Guli:{sk:'#f7cba6',hr:'#7a3f1c',top:'#ff5d83',style:'pigtails',f:1,mist:'#ffb3c6',title:'Telefon malikasi'},
Nodira:{sk:'#f0bb90',hr:'#1f1216',top:'#f09a00',style:'bob',f:1,mist:'#ffe08a',title:'Endi keldi'}};
const L=id=>TL.lines.find(l=>l.id==id),s=id=>L(id).start,e=id=>L(id).start+L(id).dur;
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o});
const mesh=(geo,mat,x=0,y=0,z=0,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par&&par.add(m);return m};
const sph=(r,mat,x,y,z,par,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,28,20),mat,x,y,z,par);m.scale.set(sx,sy,sz);return m};
const cap=(r,l,mat,x,y,z,par)=>mesh(new THREE.CapsuleGeometry(r,l,6,16),mat,x,y,z,par);
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');f(q,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const T2=(q,str,x,y,z,col,lw=0,st='#000')=>{q.font=`${z}px B`;q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';if(lw){q.lineWidth=lw;q.strokeStyle=st;q.strokeText(str,x,y)}q.fillStyle=col;q.fillText(str,x,y)};
function bottleMesh(col){const b=new THREE.Group();mesh(new RB(.15,.19,.08,3,.025),new THREE.MeshStandardMaterial({color:col,roughness:.12,metalness:.1,emissive:col,emissiveIntensity:.12}),0,.06,0,b);
 mesh(new THREE.CylinderGeometry(.025,.025,.05,14),M('#e9c04a',{metalness:.7,roughness:.25}),0,.175,0,b);b.cap=mesh(new RB(.075,.05,.075,2,.015),M('#fff3c4'),0,.215,0,b);
 const lab=mesh(new THREE.PlaneGeometry(.1,.07),new THREE.MeshStandardMaterial({map:tex(128,90,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);T2(q,'BP',64,48,62,'#c2307c')})}),0,.05,.042,b);lab.castShadow=false;return b}
function phoneMesh(){const b=new THREE.Group();mesh(new RB(.1,.2,.025,2,.012),M('#1d1d2b',{roughness:.2}),0,.05,0,b);return b}
function makeChar(n){const p=P[n],w=p.w||1,o=new THREE.Group(),b=new THREE.Group();o.add(b);scene.add(o);const sk=M(p.sk),top=M(p.top,{roughness:.8}),hr=M(p.hr,{roughness:.6}),ink=M('#1a1020',{roughness:.3}),pants=M(p.boss?'#182c5c':'#33364f',{roughness:.85});
 const c={n,p,o,b,w};c.legs=[-1,1].map(k=>{const hip=new THREE.Group();hip.position.set(k*.115*w,.52,0);b.add(hip);cap(.09,.13,pants,0,-.11,0,hip);const kn=new THREE.Group();kn.position.y=-.23;hip.add(kn);cap(.082,.13,pants,0,-.09,0,kn);
  const sh=sph(.105,M(p.boss?'#2a1610':'#fafafa',{roughness:.35}),0,-.235,.045,kn,1,.62,1.5);return{hip,kn}});
 const pr=(p.f?[[0,.42],[.3,.43],[.315,.5],[.25,.75],[.235,.92],[.2,1.02],[.1,1.08],[0,1.09]]:[[0,.42],[.25,.43],[.275,.5],[.285,.72],[.28,.92],[.23,1.03],[.1,1.09],[0,1.1]]);
 const lathe=(d,a,l,mat,i0=0,i1=8)=>{const cu=new THREE.SplineCurve(pr.slice(i0,i1).map(v=>new THREE.Vector2(v[0]?v[0]*w+d:0,v[1])));const m=mesh(new THREE.LatheGeometry(cu.getPoints(24),36,a,l),mat,0,0,0,b);m.scale.z=.82;return m};
 lathe(0,0,PI*2,top);
 if(p.boss){lathe(.012,-.32,.64,M('#fff',{side:2}),2,7);lathe(.024,-.085,.17,M('#d62839',{side:2,roughness:.4}),3,6);for(const k of[-1,1])lathe(.02,k>0?.3:-.42,.12,M('#152a5c',{side:2}),2,7);
  const bd=mesh(new RB(.13,.085,.015,2,.01),new THREE.MeshStandardMaterial({map:tex(256,160,(q,W,H)=>{q.fillStyle='#ffd447';q.fillRect(0,0,W,H);T2(q,'BOSS',128,84,86,'#1f3a7a')})}),.17*w,.86,.215,b);bd.rotation.y=.55}
 else lathe(.014,-.78,1.56,new THREE.MeshStandardMaterial({side:2,roughness:.9,map:tex(512,420,(q,W,H)=>{q.fillStyle='#fff6e6';q.fillRect(0,0,W,H);q.strokeStyle=p.top;q.lineWidth=16;q.strokeRect(8,8,W-16,H-16);T2(q,'BEST',W/2,150,110,'#c2307c');T2(q,'PARFUM',W/2,250,84,'#2b1b3d')})}),2,5);
 // head
 const h=new THREE.Group();h.position.y=1.07;b.add(h);c.head=h;const R=.42,hc=new THREE.Group();hc.position.y=.36;h.add(hc);cap(.09,.08,sk,0,.02,0,h);sph(R,sk,0,0,0,hc,1,.98,.95);
 for(const k of[-1,1])if(!['long','bob'].includes(p.style))sph(.085,sk,k*R*1.0,-.03,0,hc,.6,1,.8);
 sph(.055,M(new THREE.Color(p.sk).multiplyScalar(.93)),0,-.055,R*.98,hc,1,.85,.9);
 const wh=M('#fff',{roughness:.15});c.eyes=[-1,1].map(k=>{const eg=new THREE.Group();eg.position.set(k*.145,.045,R*.835);eg.rotation.y=k*.3;hc.add(eg);sph(.1,wh,0,0,0,eg,.9,1.1,.55).castShadow=false;const ir=new THREE.Group();eg.add(ir);sph(.055,M(p.f?'#5b3416':'#3a2415',{roughness:.2}),0,0,.035,ir,1,1.1,.55);sph(.032,ink,0,0,.057,ir,1,1.1,.5);sph(.014,new THREE.MeshBasicMaterial({color:'#fff'}),.018,.025,.074,ir);
  if(p.f)for(const q of[0,1]){const l=cap(.008,.04,ink,k*(.085+q*.012),.07-q*.03,.03,eg);l.rotation.z=-k*(.7+q*.35)}
  const cz=mesh(new THREE.TorusGeometry(.07,.012,8,20,PI),ink,0,-.01,.05,hc);cz.position.set(k*.145,.02,R*.93);cz.rotation.y=k*.3;
  const br=cap(p.f?.013:.022,.13,hr,k*.15,.19,R*.88,hc);br.rotation.z=PI/2;sph(.06,new THREE.MeshStandardMaterial({color:'#ff6b7f',transparent:true,opacity:.3}),k*.25,-.1,R*.76,hc,1,.6,.4).castShadow=false;return{eg,ir,cz,br,k}});
 if(p.glasses)for(const k of[-1,1]){const t=mesh(new THREE.TorusGeometry(.115,.012,8,28),M('#2b1b3d',{roughness:.25}),k*.145,.045,R*1.02,hc);t.rotation.y=k*.25;if(k>0){const q=cap(.01,.04,M('#2b1b3d'),0,.05,R*1.05,hc);q.rotation.z=PI/2}}
 const my=-.2,mz=R*.86+(p.beard?.035:0);c.smile=mesh(new THREE.TorusGeometry(.085,.013,8,20,PI*.8),p.beard?M('#c9615c'):ink,0,my+.065,mz+.025,hc);c.smile.rotation.z=PI*1.1;
 c.mouth=new THREE.Group();c.mouth.position.set(0,my,mz);c.mouth.rotation.x=.3;hc.add(c.mouth);sph(.1,M('#6d1029'),0,0,0,c.mouth,1.1,1,.42);sph(.06,M('#ff7486'),0,-.05,.018,c.mouth,1,.6,.5);mesh(new RB(.13,.035,.03,2,.01),wh,0,.062,.03,c.mouth);
 const arc=(r,ps,pl,ts,tl,rx=0,y=0,z=0)=>{const m=mesh(new THREE.SphereGeometry(r,36,24,ps,pl,ts,tl),hr,0,y,z,hc);m.material=hr.clone();m.material.side=2;m.rotation.x=rx;return m};
 if(!p.f)arc(R*1.05,PI/2+1.45,PI*2-2.9,.3,1.75);if(p.beard){arc(R*1.045,PI/2-1.6,3.2,1.93,1.21,.06).scale.z=.97;for(const k of[-1,1])sph(.07,hr,k*R*.93,-.06,.08,hc,.6,1.9,1)}
 if(p.mus||p.beard)for(const k of[-1,1]){const m=cap(.026,.08,hr,k*.055,-.115,R*.96,hc);m.rotation.z=k*1.25;m.rotation.y=k*.25}
 const S=p.style;arc(R*1.06,0,PI*2,0,p.f?1.5:1.42,-.52);
 if(S=='quiff'){for(const[x,y,z,r]of[[-.2,.32,.2,.13],[-.05,.38,.22,.16],[.12,.38,.2,.16],[.25,.3,.16,.12]])sph(r,hr,x,y,z,hc,1.1,.85,1)}
 if(S=='curly')for(let i=0;i<34;i++){const a=i*2.4,t=.15+i/34*1.35,y=Math.cos(t),q=Math.sin(t),z=Math.sin(a)*q;if(z>.55&&y<.75)continue;sph(.12+rnd(i)*.03,hr,Math.cos(a)*q*R,y*R+.05,z*R-.02,hc)}
 if(S=='spiky')for(let i=0;i<20;i++){const a=i*2.4,t=.1+i/20*1.1,q=Math.sin(t),d=V(Math.cos(a)*q,Math.cos(t),Math.sin(a)*q-.2).normalize(),m=mesh(new THREE.ConeGeometry(.1,.27,10),hr,d.x*R*1.08,d.y*R*1.08,d.z*R*1.08,hc);m.quaternion.setFromUnitVectors(V(0,1,0),d)}
 if(S=='bun')sph(.19,hr,0,.45,-.14,hc);
 if(S=='pigtails')for(const k of[-1,1]){sph(.05,M('#fff'),k*.42,.1,-.08,hc);const q=sph(.14,hr,k*.54,-.09,-.08,hc,.85,1.6,.85);q.rotation.z=k*.3}
 if(S=='bob')arc(R*1.17,PI/2+1.0,PI*2-2,.2,2.0,0,-.02,-.02);
 if(S=='long'){arc(R*1.15,PI/2+1.05,PI*2-2.1,.2,1.8,0,-.02,-.02);const q=cap(.27,.4,hr,0,-.42,-.24,hc);q.scale.z=.5}
 if(p.phones){const bl=M('#22222e',{roughness:.3});mesh(new THREE.TorusGeometry(R*1.13,.028,10,40,PI),bl,0,.02,0,hc);for(const k of[-1,1]){const m=mesh(new THREE.CylinderGeometry(.12,.12,.09,24),M('#e4287b'),k*R*1.07,-.01,0,hc);m.rotation.z=PI/2}}
 c.arms=[-1,1].map(k=>({k,up:cap(.075,.2,top,0,0,0,b),lo:cap(.066,.2,top,0,0,0,b),el:sph(.07,top,0,0,0,b),hd:sph(.085,sk,0,0,0,b)}));
 c.bottle=bottleMesh(p.mist);b.add(c.bottle);c.nozzle=new THREE.Object3D();c.nozzle.position.set(0,.215,.06);c.bottle.add(c.nozzle);
 if(n=='Guli'){c.phone=phoneMesh();b.add(c.phone)}
 if(n=='Nodira'){c.bag=new THREE.Group();b.add(c.bag);mesh(new RB(.26,.2,.1,3,.03),M('#c2307c',{roughness:.3}),0,-.2,0,c.bag);mesh(new THREE.TorusGeometry(.09,.012,8,24,PI),M('#ffd447',{metalness:.6,roughness:.3}),0,-.1,0,c.bag)}
 if(n=='Shahzoda'){c.lamp=new THREE.Group();b.add(c.lamp);const q=mesh(new THREE.CylinderGeometry(.05,.035,.24,16),M('#333'),0,0,.06,c.lamp);q.rotation.x=PI/2;const l=mesh(new THREE.CircleGeometry(.05,20),new THREE.MeshBasicMaterial({color:'#fffbe0'}),0,0,.182,c.lamp)}
 return c}
const up=V(0,1,0);
function seg(m,a,b){m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())}
function setArm(c,i,t){const a=c.arms[i],k=a.k,S=V(k*.27*c.w,.97,0),l=.275;let d=t.clone().sub(S),D=Math.min(d.length(),l*2-.01);d.normalize();const E=S.clone().add(d.clone().multiplyScalar(D/2)),h=Math.sqrt(l*l-D*D/4);let bd=V(k*.8,-.6,-.35);bd.sub(d.clone().multiplyScalar(bd.dot(d))).normalize();E.add(bd.multiplyScalar(h));const Q=S.clone().add(d.multiplyScalar(D));seg(a.up,S,E);seg(a.lo,E,Q);a.el.position.copy(E);a.hd.position.copy(Q);return Q}
const linesOf=n=>TL.lines.filter(l=>l.who==n||l.who=='ALL');
const REST=k=>V(k*.4,.5,.08);
// o:{x,y,z,r,walk,sit,hr,hx,mood,L,R}
function pose(c,o){c.o.visible=o.vis!==false;if(!c.o.visible)return;const ls=linesOf(c.n),l=ls.find(l=>T>=l.start&&T<l.start+l.dur),m=l?cl((l.env[Math.floor((T-l.start)*30)]||0)*1.15):0,laugh=T>=s('e2')-.1&&c.n;
 const sp=ls.flatMap(l=>l.spray),sq=sp.reduce((a,q)=>Math.max(a,T>q-.05&&T<q+.17?1:0),0),h0=ls.filter(l=>l.spray.length).reduce((a,l)=>Math.max(a,ease((T-l.start+.22)/.2)*(1-ease((T-l.start-l.dur-.3)/.3))),0)*(o.nospray?0:1);
 const tk=ls.filter(l=>!l.spray.length).reduce((a,l)=>Math.max(a,ease((T-l.start+.1)/.2)*(1-ease((T-l.start-l.dur)/.25))),0);
 const id=c.n.length*1.7+c.n.charCodeAt(1),br=Math.sin(T*2.6+id);
 c.o.position.set(o.x,(o.y||0)+(laugh?Math.abs(Math.sin(T*12+id))*.07:0),o.z);c.o.rotation.set(0,o.r||0,0);const wk=o.walk;c.b.position.set(0,wk!=null?Math.abs(Math.sin(wk))*.05:0,0);c.b.rotation.set(o.lie?-PI/2:h0*.07+(laugh?Math.sin(T*10+id)*.06:0),0,wk!=null?Math.sin(wk)*.05:laugh?Math.sin(T*8+id)*.04:0);
 const sy=1+br*.008+m*.02-sq*.03;c.b.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));
 c.legs.forEach((q,i)=>{const a=wk!=null?Math.sin(wk+i*PI):0;q.hip.rotation.x=o.sit?-1.45*o.sit:-a*.7;q.kn.rotation.x=o.sit?1.4*o.sit+(Math.sin(T*4+i*2)*.12):wk!=null?Math.max(0,Math.cos(wk+i*PI))*.9:0});
 c.head.rotation.set((o.hx||0)-m*.1+h0*.04,(o.hr||0)+(tk?Math.sin(T*6)*.05:Math.sin(T*.9+id)*.05),Math.sin(T*1.7+id)*.03+tk*Math.sin(T*7)*.05);
 const mood=o.mood,bl=((T+rnd(id)*3)%3.3)<.12,shut=laugh||mood=='sleep'||bl;
 c.eyes.forEach(q=>{q.eg.visible=!shut;q.cz.visible=shut;q.cz.rotation.z=laugh||0?0:PI;const big=mood=='wow'?1.18:1;q.eg.scale.setScalar(big);q.ir.position.x=cl((o.ex||0)+Math.sin(T*.8+id)*.006,-.035,.035);q.ir.position.y=o.ey||0;
  q.br.position.y=.19+(mood=='wow'?.055:mood=='angry'?-.03:0)+m*.02;q.br.rotation.z=PI/2+q.k*(mood=='angry'?.42:mood=='sad'?-.38:-.1)});
 const op=laugh?Math.max(.65,m):mood=='sleep'?Math.max(m,.25+.25*Math.sin(T*3)):mood=='wow'?Math.max(m,.35):m;c.mouth.visible=op>.1;c.smile.visible=!c.mouth.visible;c.mouth.scale.set(1.05-op*.15+(laugh?.25:0),.25+op*.8,1);
 c.smile.rotation.z=(mood=='angry'||mood=='sad')?PI*.1:PI*1.1;c.smile.position.y=(mood=='angry'||mood=='sad')?-.27:-.135;
 const sw=wk!=null?Math.sin(wk)*.22:0;let A=REST(-1).add(V(0,0,sw)),B=REST(1).add(V(-.02,.06,.1-sw));
 A.lerp(V(-.34,.98+Math.sin(T*9+id)*.09,.34),tk*(o.noTalk?0:1));if(o.L)A.copy(o.L);if(o.R)B.copy(o.R);B.lerp(o.sprayUp?V(.5,1.2,.25):V(.24,.9,.5),h0);
 const ha=setArm(c,0,A),hb=setArm(c,1,B);c.bottle.visible=!o.nospray;c.bottle.position.copy(hb).add(V(0,.0,.06));c.bottle.rotation.set(-(o.sprayUp||0)*.8*h0,0,0);c.bottle.cap.position.y=.215-sq*.02;const bs=o.big||1.15;c.bottle.scale.setScalar(bs);
 if(c.phone){c.phone.visible=!!o.phone;c.phone.position.copy(ha).add(V(.02,.03,.03));c.phone.rotation.set(-.2,PI/2,-.1)}
 if(c.bag){c.bag.position.copy(ha)}if(c.lamp){c.lamp.visible=!!o.lamp;c.lamp.position.copy(ha)}
 c.o.updateMatrixWorld(true)}
let sprites=[],si=0,puffT;
function doSprays(){si=0;for(const n in C){const c=C[n];if(!c.o.visible||!c.bottle.visible)continue;for(const l of linesOf(n))for(const s0 of l.spray){const a=T-s0;if(a<0||a>1.3)continue;const p0=c.nozzle.getWorldPosition(V()),d=V(0,0,1).transformDirection(c.bottle.matrixWorld);const k=a/1.3,q=1-(1-k)**3;
 for(let i=0;i<(l.who=='ALL'?9:18);i++){const m=sprites[si++];if(!m)return;const r=rnd(s0*10+i*3.3+n.length),r2=rnd(s0*7+i*1.9),r3=rnd(s0*3+i*5.1);m.visible=true;const dist=q*(.25+r*.95),sp=q*.5;m.position.copy(p0).addScaledVector(d,dist).add(V((r2-.5)*sp,(r3-.4)*sp+q*.08,(rnd(i+s0)-.5)*sp));const st=i%5==0;m.material.map=st?starT:puffT;m.material.color.set(st?(i%2?'#ffd447':'#fff'):i%3?c.p.mist:'#ffffff');m.material.opacity=(1-k)*(st?1:.42);m.scale.setScalar(st?.07+r2*.06:.1+q*(.22+r2*.2))}}}
 for(let i=si;i<sprites.length;i++)sprites[i].visible=false}
let starT,boxes=[],door,neon=[],pano;
function shelfRow(x,y,z,w,n,seed){mesh(new RB(w,.06,.42,2,.02),M('#c07a3c',{roughness:.5}),x,y,z,scene);const cs=['#ff8fab','#5fb8ff','#b98aff','#ffc94d','#67e0b0','#ff8a52'],b=new THREE.InstancedMesh(new RB(.17,.26,.13,2,.035),new THREE.MeshStandardMaterial({roughness:.1,metalness:.15}),n),c=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.04,.09,12),M('#f1cf6a',{metalness:.6,roughness:.25}),n),o=new THREE.Object3D();
 for(let i=0;i<n;i++){const r=.75+rnd(seed+i)*.6,wx=.8+rnd(seed*2+i)*.5;o.position.set(x-w/2+(i+.5)*w/n,y+.03+.13*r,z);o.scale.set(wx,r,1);o.updateMatrix();b.setMatrixAt(i,o.matrix);b.setColorAt(i,new THREE.Color(cs[Math.floor(rnd(seed*3+i)*6)]));o.position.y=y+.03+.26*r+.04;o.scale.set(1,1,1);o.updateMatrix();c.setMatrixAt(i,o.matrix)}b.castShadow=c.castShadow=true;scene.add(b,c)}
const signT=()=>tex(1024,256,(q,w,h)=>{q.fillStyle='#c2307c';q.fillRect(0,0,w,h);q.strokeStyle='#ffd447';q.lineWidth=12;q.beginPath();q.roundRect(18,18,w-36,h-36,40);q.stroke();T2(q,'BEST PARFUM',w/2,136,140,'#fff',14,'#6d1145')});
function carton(x,y,z,w,h,d,r=0,col='#cf9a5b'){const m=mesh(new RB(w,h,d,2,.02),M(col,{roughness:.9}),x,y+h/2,z,scene);m.rotation.y=r;const t=mesh(new THREE.BoxGeometry(w*.2,h+.006,d+.006),M('#f1dcae',{roughness:.5}),0,0,0,m);t.castShadow=false;return m}
function build(){const floorT=tex(512,512,(q,w)=>{q.fillStyle='#e8c79c';q.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<2;j++){q.fillStyle=['#e3bd8d','#ebcda5','#dfb683','#e8c597'][(i+j*3)%4];q.fillRect(j*256+(i%2)*128-128,i*128,254,125);q.fillRect(j*256+(i%2)*128+128,i*128,254,125)}});floorT.wrapS=floorT.wrapT=1000;floorT.repeat.set(12,10);
 const fl=mesh(new THREE.PlaneGeometry(90,24),new THREE.MeshStandardMaterial({map:floorT,roughness:.45}),0,0,0,scene);floorT.repeat.set(45,12);fl.rotation.x=-PI/2;fl.castShadow=false;
 const stripe=(a,b)=>{const t=tex(256,64,q=>{q.fillStyle=a;q.fillRect(0,0,256,64);q.fillStyle=b;q.fillRect(0,0,128,64)});t.wrapS=1000;t.repeat.set(9,1);return M('#fff',{map:t,roughness:.95})};
 const room=(cx,w,a,b)=>{const m=stripe(a,b),bk=mesh(new THREE.BoxGeometry(w,5,.2),m,cx,2.5,-4,scene),l=mesh(new THREE.BoxGeometry(.2,5,12),m,cx-w/2,2.5,1.9,scene),r=mesh(new THREE.BoxGeometry(.2,5,12),m,cx+w/2,2.5,1.9,scene);l.castShadow=r.castShadow=false;mesh(new THREE.BoxGeometry(w,.22,.1),M('#fff8ee'),cx,.11,-3.86,scene)};
 room(0,13,'#ff9fc4','#ff8ab6');room(30,8,'#5f93b3','#5488a9');room(-30,8,'#43386b','#3b315f');
 for(const[y,sd]of[[1.35,3],[2.05,17],[2.75,31]])shelfRow(1.2,y,-3.62,7.6,26,sd);
 mesh(new RB(3.9,.95,.24,3,.09),new THREE.MeshStandardMaterial({map:signT(),roughness:.4,emissive:'#fff',emissiveMap:signT(),emissiveIntensity:.35}),1.2,3.75,-3.7,scene);
 // counter
 mesh(new RB(3.6,.95,.8,3,.05),M('#e07aa6',{roughness:.5}),2.2,.475,-1.5,scene);mesh(new RB(3.8,.09,1,3,.04),M('#fff6e8',{roughness:.2}),2.2,.98,-1.5,scene);for(let i=0;i<3;i++){const b=bottleMesh(['#7fc8ff','#ffd166','#cfa0ff'][i]);b.position.set(2.75+i*.24,1.06,-1.4);b.scale.setScalar(1.1);scene.add(b)}
 mesh(new RB(.45,.3,.4,2,.04),M('#444a66'),3.5,1.17,-1.5,scene);
 // stool
 mesh(new THREE.CylinderGeometry(.27,.27,.1,28),M('#ff5d83'),2.9,.5,.75,scene);mesh(new THREE.CylinderGeometry(.04,.04,.45,14),M('#ddd',{metalness:.7,roughness:.25}),2.9,.24,.75,scene);mesh(new THREE.CylinderGeometry(.24,.26,.04,28),M('#ddd',{metalness:.7,roughness:.25}),2.9,.02,.75,scene);
 // door in left wall
 mesh(new THREE.BoxGeometry(.26,2.7,1.7),M('#7a3d8f'),-6.45,1.35,1.2,scene);mesh(new THREE.BoxGeometry(.28,2.5,1.45),new THREE.MeshBasicMaterial({color:'#cdefff'}),-6.44,1.25,1.2,scene).castShadow=false;door=new THREE.Group();door.position.set(-6.26,0,.48);scene.add(door);mesh(new RB(.08,2.45,1.42,2,.03),M('#9b55b3'),0,1.23,.71,door);sph(.06,M('#ffd447',{metalness:.7,roughness:.2}),.08,1.2,1.25,door);
 // cartons near Aziz
 [[-5.5,0,-2.9,1,.7,.8],[-5.4,.7,-2.9,.8,.6,.7,.2],[-4.4,0,-3.1,.9,.8,.8,-.1],[-4.4,.8,-3.1,.7,.5,.6,.15],[-5.45,1.3,-2.9,.6,.45,.5,-.2],[-3.45,0,-3.2,.7,.55,.6,.1],[-5.6,0,-1.7,.7,.6,.7,.3]].forEach(a=>carton(...a));
 // storeroom
 for(let i=0;i<4;i++)carton(28.35+i*1.02,0,-.1,1,.62,1.1,0,i%2?'#cf9a5b':'#bd874b');[[27,0,-2.8,1,.9,.9],[27,.9,-2.8,.8,.7,.8,.2],[28.3,0,-3,1.1,.8,.9],[31.6,0,-3,1,1,.9],[31.6,1,-3,.8,.6,.8,-.2],[32.8,0,-2.6,1,.8,.9,.2],[30,0,-3.1,.9,.7,.8],[28.3,.8,-3,.7,.6,.7,-.1]].forEach(a=>carton(...a));
 const pl=sph(.4,M('#fff'),29.85,.72,-.1,scene,.95,.36,1.05);const bk=mesh(new RB(1.05,.46,.98,6,.17),M('#5a7de0',{roughness:.95}),28.62,.83,-.1,scene);
 const sg=mesh(new THREE.PlaneGeometry(1.8,.6),new THREE.MeshStandardMaterial({map:tex(600,200,(q,w,h)=>{q.fillStyle='#fff6e6';q.fillRect(0,0,w,h);T2(q,'OMBOR',300,108,130,'#33556b')})}),30,2.7,-3.88,scene);
 // Hasan studio
 pano=tex(1024,576,()=>{});const sc=mesh(new THREE.BoxGeometry(4,2.25,.1),new THREE.MeshBasicMaterial({map:pano,toneMapped:false}),-29.3,2.35,-3.5,scene);mesh(new RB(4.2,2.45,.1,2,.04),M('#15131f'),-29.3,2.35,-3.56,scene);
 mesh(new RB(3,.1,1,2,.03),M('#d9a066',{roughness:.4}),-30,.72,.55,scene);for(const k of[-1,1])mesh(new RB(.1,.7,.8,2,.02),M('#8b5a2b'),-30+k*1.35,.35,.55,scene);mesh(new RB(.75,.05,.45,2,.02),M('#c9ccd6',{metalness:.5,roughness:.3}),-30.15,.8,.5,scene);const lid=mesh(new RB(.75,.48,.03,2,.012),M('#c9ccd6',{metalness:.5,roughness:.3}),-30.15,1.0,.8,scene);lid.rotation.x=.35;lid.visible=false;
 sph(.11,M('#e4287b'),-29,.84,.6,scene,1,.9,1);mesh(new RB(.8,.12,.7,3,.05),M('#2b2b3a'),-30,.42,-.35,scene);mesh(new RB(.8,1.0,.14,3,.06),M('#2b2b3a'),-30,.95,-.72,scene);
 puffT=tex(128,128,q=>{const r=q.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=r;q.fillRect(0,0,128,128)});
 starT=tex(64,64,q=>{q.fillStyle='#fff';q.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?9:31;q.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}q.fill()});
 for(let i=0;i<180;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);sprites.push(m)}
 for(const n in P)C[n]=makeChar(n)}
function drawPano(){const q=pano.image.getContext('2d'),w=1024;q.fillStyle='#1b1a29';q.fillRect(0,0,w,576);q.fillStyle='#ff9fd2';q.fillRect(330,20,664,320);T2(q,'BEST PARFUM',662,130,84,'#fff',14,'#c2307c');T2(q,'HUS-HUS!',662,240,96+Math.sin(T*9)*8,'#ffd447',14,'#5a0f3c');q.fillStyle='#2a283d';q.fillRect(20,20,290,320);['Hus 1','Hus 2','Hus final','Hus final 2'].forEach((x,i)=>{q.fillStyle=i==3?'#e4287b':'#3b3856';q.fillRect(36,36+i*74,258,62);T2(q,x+'.mp4',165,68+i*74,32,'#fff')});
 const cs=['#5fb8ff','#ffd447','#67e0b0'];for(let r=0;r<3;r++){let x=20,i=0;while(x<1000){const l=50+rnd(r*9+i)*130;q.fillStyle=cs[r];q.fillRect(x,370+r*64,Math.min(l,1004-x)-6,52);x+=l;i++}}q.fillStyle='#ff3b3b';q.fillRect(60+((T*110)%900),358,6,210);pano.needsUpdate=true}
const kf=(a,d=.35)=>{let v=a[0][1];for(let i=1;i<a.length;i++)v=mix(v,a[i][1],ease((T-a[i][0])/d));return v};
function cu(n,ang=.45,d=2.1,hy=1.22,ly){d*=1.5;hy+=.08;const c=C[n],r=c.o.rotation.y+ang,p=c.o.position;return[V(p.x+Math.sin(r)*d,hy+(p.y>0?p.y*.3:0),p.z+Math.cos(r)*d),V(p.x,ly??1.12,p.z)]}
function draw(t){T=t;const off=e('s5h')+.55,on=s('s6h')+.12,dark=ease((T-off)/.1)*(1-ease((T-on)/.15)),flick=(T>on&&T<on+.45&&Math.sin(T*60)>0)?.5:0,dk=Math.max(dark,flick);const fin=s('e1')-1.15,F=T>=fin;
 // --- blocking
 const wk=(T-.55)/1.75,sx=mix(-6,-1.5,ease(wk));
 if(!F){
 pose(C.Saidakbar,{x:sx,z:1.15,vis:T>.45,r:wk<1?1.45:kf([[0,1.15],[s('s3')-.3,1.5],[s('s5')-.3,-.75],[s('s6')-.35,-.1],[s('a2')-.3,-.75],[s('s7')-.35,.1]]),walk:wk>0&&wk<1?T*10.5:null,mood:T<.4?null:T>s('z1h')-1.3&&T<s('s6')-.4?'wow':'angry',hr:kf([[0,0],[s('n1')-.2,.35],[s('s5')-.3,0],[s('z1h')-1.2,-.15],[s('a1h')-.2,.0]])});
 pose(C.Farida,{x:.75,z:.55,r:-.75,mood:T>s('s1')&&T<s('f1')?'wow':T<e('f1h')?'sad':dark>.5?'wow':null,hr:kf([[0,0],[s('g0')-.2,.9],[s('s3')-.2,0],[s('n1')-.2,-.6],[s('s5')-.2,0]])});
 const jt=s('g1')-.62,j=cl((T-jt)/.55),st=1-ease(j*2);
 pose(C.Guli,{x:2.9-j*.35,y:mix(.03,0,j)+Math.sin(j*PI)*.55,z:.8+j*.35,r:kf([[0,-.25],[jt,-.8]]),sit:st>0?st:0,phone:T<s('a2'),L:j<.4?V(-.36,1.22,.12):null,mood:T>s('a2')+.5&&T<s('s7')?'wow':j>0&&T<e('g1h')?'angry':null,hr:T<s('s1')?0:T<s('f1')?Math.sin(T*3)*.1:0});
 const ny=kf([[0,-1.5],[s('n1')-.45,.22]],.3),nb=Math.sin(cl((T-s('n1')+.45)/.5)*PI)*.35;
 pose(C.Nodira,{x:1.7,y:ny+nb,z:-2.35,r:-.6,vis:T>s('n1')-.5,mood:T>s('n2')-.3&&T<e('n2h')?'sad':null,L:V(-.36,1.0,.3)});
 pose(C.Aziz,{x:-3.9,z:-1.15,r:kf([[0,1.0],[s('s5')-.4,.75]]),mood:T>s('g1')+.5&&T<e('g1h')+.5||T>s('s5')&&T<s('a1h')-.2||(T>s('s6')&&T<s('a2')-.3)?'wow':T<s('s5')-1?null:'sad',L:T>s('a1h')-.1&&T<e('a1')+.3||T>s('a2')-.1&&T<e('a2')+.1?V(-.42,1.12+Math.sin(T*14)*.07,.3):null});
 const zk=(T-s('z1h')+1.3)/1.15;pose(C.Shahzoda,{x:mix(-6,-3.35,ease(zk)),z:1.75,r:kf([[0,1.5],[s('z1h')-.25,1.0]]),vis:zk>0,walk:zk<1?T*11:null,lamp:T<on+.3,L:V(-.24,1.0,.45),mood:'wow'});
 pose(C.Saloh,{x:28.35,y:.86,z:-.1,r:-PI/2,vis:T>e('h0h')&&T<s('a2'),lie:1,mood:'sleep',hr:.55,L:V(-.3,.6,.2),R:V(.3,.6,.25)});C.Saloh.b.position.x=0;
 pose(C.Hasan,{x:-30,y:-.02,z:-.3,r:.1,vis:T>s('s6'),sit:1,L:V(-.25,.82+Math.abs(Math.sin(T*17))*.05,.45),R:V(.22,.82+Math.abs(Math.cos(T*19))*.05,.45),noTalk:1,hx:T<s('h1')-.2?.12:0,mood:null});
 }else{const J=n=>Math.max(0,Math.sin(cl((T-fin-n*.05)/.5)*PI))*.3;const rows=[['Shahzoda',-.98,-.75,1.5],['Saloh',0,-.75,1.5],['Nodira',.98,-.75,1.5],['Aziz',-1.02,.3,.75],['Guli',0,.3,.75],['Hasan',1.02,.3,.75],['Farida',-.56,1.45,0],['Saidakbar',.5,1.45,0]];
  rows.forEach(([n,x,z,y])=>pose(C[n],{x:x+.9,y:y+J(n.length),z,r:-x*.12,sprayUp:.6,mood:null}))}
 podium.visible=F;
 door.rotation.y=(back((T-.3)/.3)*(1-ease((T-2.4)/.4))+ease((T-s('z1h')+1.6)/.3)*(1-ease((T-s('z1h'))/.4)))*1.45;
 if(C.Hasan.o.visible)drawPano();
 // --- light
 const lv=1-dk*.93;hemi.intensity=.62*lv+dk*.2;sun.intensity=2.3*lv;fill.intensity=.4*lv+dk*.75;fill.color.set(dk>.5?'#6d86ff':'#ffd9c0');scene.environmentIntensity=.3*lv+.02;scene.background.set(dk>.5?'#07060f':'#ffd9e8');
 flash.intensity=dark*(T>s('z1h')-1.3?38:0);if(C.Shahzoda.o.visible&&!F){const p=C.Shahzoda.lamp.getWorldPosition(V());flash.position.copy(p);const q=ease((T-s('a1h')+.45)/.4);flash.target.position.set(mix(-1.4,-3.9,q)+Math.sin(T*4)*.12,1.2,mix(1.1,-1.15,q));flash.target.updateMatrixWorld()}
 // --- camera
 const S=(a,b,z=.06)=>({a,b,z}),A=TL.scenes[0];let sh,t0=0;const cuts=[
 [0,()=>[V(sx+1.5+T*.15,1.55,mix(5.6,4.6,ease(T/2.6))),V(sx+.12,1.12,1.0)]],
 [s('s1')-.15,()=>cu('Saidakbar',-.5,2.2)],
 [L('s1').w[1][1]-.06,()=>[V(-1.9,1.9,6.2),V(1.75,1.1,.4)]],
 [s('s1h')-.12,()=>cu('Saidakbar',-.35,2.0)],
 [s('f1')-.2,()=>cu('Farida',.35,2.05)],
 [s('g0')-.2,()=>cu('Guli',.1,2.5,1.3,.95)],
 [s('g1')-.68,()=>[V(1.6,1.5,6.2),V(2.3,1.15,.8)]],
 [s('g1')+.05,()=>cu('Guli',.4,2.2)],
 [e('g1h')+.12,()=>cu('Aziz',.3,1.9)],
 [s('s3')-.12,()=>cu('Saidakbar',-.6,2.2)],
 [s('n1')-.55,()=>[V(1.45,1.8,.75),V(1.75,1.3,-2.3)]],
 [s('s4')-.15,()=>[V(1.4,1.85,6.9),V(-.42,1.1,.6)]],
 [s('n2')-.12,()=>cu('Nodira',.35,2.0,1.5,1.36)],
 [s('s5')-.4,()=>[V(-1.9,1.75,5.9),V(-2.2,1.05,0)]],
 [s('s5h')-.08,()=>cu('Aziz',.55,2.0)],
 [off-.12,()=>[V(-1.0,1.75,7.0),V(-2.75,1.1,1.0)]],
 [s('z1')-.05,()=>cu('Shahzoda',-.35,2.0)],
 [s('a1h')-.35,()=>cu('Aziz',.25,1.95)],
 [s('s6')-.3,()=>cu('Saidakbar',.35,2.2)],
 [s('h0')-.45,()=>[V(-29.2,1.75,3.3),V(-29.95,1.25,-.3)]],
 [s('o1h')-1.95,()=>[V(29.5,2.4,4.7),V(29.3,1.1,-.1)]],
 [s('a2')-.35,()=>cu('Aziz',.3,2.0)],
 [s('a2')+L('a2').dur*.62,()=>cu('Guli',.35,2.0)],
 [s('a2h')-.05,()=>cu('Aziz',.45,2.0)],
 [s('s7')-.3,()=>cu('Saidakbar',-.35,2.15)],
 [s('h1')-.5,()=>[V(-30.75,1.6,3.0),V(-29.75,1.35,-.4)]],
 [fin,()=>[V(.9,2.3,mix(9.4,8.0,ease((T-fin)/4))),V(.9,1.75,.4)]]];
 for(const c of cuts)if(T>=c[0]){sh=c[1];t0=c[0]}const[p,l]=sh(),z=1-.03*(T-t0);p.sub(l).multiplyScalar(Math.max(.86,z)).add(l);const q=TL.lines.flatMap(l=>l.who=='Saidakbar'?l.spray:[]).reduce((a,s0)=>a+(T>s0?Math.exp(-(T-s0)*10):0),0)*.022;p.x+=Math.sin(T*90)*q;p.y+=Math.cos(T*77)*q;cam.position.copy(p);cam.lookAt(l);cam.updateMatrixWorld();
 // hide actors that block the lens
 for(const n in C){const c=C[n].o,d=Math.hypot(c.position.x-p.x,c.position.z-p.z);if(d<.95)c.visible=false}
 sun.position.set(l.x+2.5,6.5,l.z+5);sun.target.position.set(l.x,0,l.z-.6);sun.target.updateMatrixWorld();
 doSprays();ren.render(scene,cam);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(ren.domElement,0,0);g.setTransform(PW/W,0,0,PW/W,0,0);overlay(F,fin)}
let podium;
const rr=(x,y,w,h,r,f,lw,st)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=st;g.stroke()}};
const tags=[['Saidakbar','s1h',-.1],['Farida','f1'],['Guli','g0'],['Nodira','n1'],['Aziz','s5h'],['Shahzoda','z1h',-.1],['Saloh','o1h',-1.6],['Hasan','h1',-.4]];
const wrap=(str,z,mw)=>{g.font=`${z}px B`;const o=[''];for(const w of str.split(' ')){const n=(o[o.length-1]+' '+w).trim();if(g.measureText(n).width>mw&&o[o.length-1])o.push(w);else o[o.length-1]=n}return o};
// yorliq keyingi qahramon kadriga o'tmasin
const tagEnd=n=>({Saidakbar:()=>s('f1')-.2,Nodira:()=>s('s4')-.15,Aziz:()=>e('s5h')+.43,Shahzoda:()=>s('a1h')-.35}[n]||(()=>1e9))();
function overlay(F,fin){g.lineJoin='round';
 // chaqmoq yulduz: HUS-HUS!
 for(const l of TL.lines){if(!l.spray.length)continue;const t0=l.spray[0],k=back((T-t0)/.2)*(1-ease((T-t0-.85)/.18));if(T<t0||T>t0+1.03)continue;const boss=l.who=='Saidakbar'||l.who=='ALL'?1.32:1.1;g.save();g.translate(540,l.who=='ALL'?300:275);g.scale(k*boss,k*boss);g.rotate(-.07+Math.sin(T*24)*.025);g.beginPath();for(let i=0;i<32;i++){const a=i*PI/16,q=i%2?.82:1.06;g.lineTo(Math.cos(a)*345*q,Math.sin(a)*150*q)}g.closePath();g.fillStyle='#ffd447';g.fill();g.lineWidth=11;g.strokeStyle='#2b1b3d';g.stroke();T2(g,'HUS-HUS!',0,8,108,'#e4287b',18,'#fff');g.restore()}
 // ism yorlig'i
 for(const[n,id,d]of tags){const t0=s(id)+(d??-.05),k=back((T-t0)/.35)*(1-ease((T-t0-2.1)/.2));if(T<t0||T>t0+2.3||T>=tagEnd(n))continue;g.save();g.translate(60,1235);g.scale(k,k);g.font='76px B';let w=g.measureText(n).width;g.font='42px B';w=Math.max(w,g.measureText(P[n].title).width)+84;rr(0,-78,w,160,28,'#fff',7,'#2b1b3d');rr(3,-75,20,154,[24,0,0,24],P[n].top);T2(g,n,w/2+8,-26,76,P[n].top);T2(g,P[n].title,w/2+8,42,42,'#2b1b3d');g.restore()}
 if(T<2.2){const k=back((T-.12)/.3)*(1-ease((T-1.95)/.2));g.save();g.translate(540,330);g.scale(k,k);g.rotate(-.04);rr(-440,-105,880,210,40,'#d62839',10,'#fff');T2(g,'KATTA MENEJER',0,-38,78,'#fff');T2(g,'KELDI!',0,50,84,'#ffd447');g.restore()}
 const o0=s('o1h')-1.75;if(T>o0&&T<s('a2')-.35)for(let i=0;i<4;i++){const a=((T-o0)*.55+i/4)%1;g.globalAlpha=Math.sin(a*PI);T2(g,'Z',340+a*330+Math.sin(a*8)*30,820-a*420,80+a*130,'#fff',18,'#33556b');g.globalAlpha=1}
 const of=e('s5h')+.55;if(T>of&&T<of+.85){const k=back((T-of)/.15);g.save();g.translate(540,420);g.scale(k,k);T2(g,'CHIRT!',0,0,190,'#ffd447',28,'#2b1b3d');g.restore()}
 if(F)for(let i=0;i<70;i++){const y=-60-rnd(i+5)*700+(T-fin)*(420+rnd(i)*340);g.save();g.translate(rnd(i+2)*W+Math.sin(T*3+i)*40,y);g.rotate(T*4+i);g.scale(1,Math.cos(T*6+i));g.fillStyle=['#ffd447','#5ad1ff','#ff5c8a','#8ac926','#fff'][i%5];g.fillRect(-13,-8,26,16);g.restore()}
 if(F&&T>s('e2')-.2){const k=back((T-s('e2')+.2)/.4);g.save();g.translate(540,300);g.scale(k,k);T2(g,'BEST PARFUM',0,-62,140,'#fff',28,'#c2307c');T2(g,"ZO'R!",0,95,170,'#ffd447',30,'#6d1145');g.restore()}
 // subtitr: kim + gap, aytilayotgan so'z sariq
 const l=TL.lines.find((l,i)=>T>=l.start-.04&&T<Math.min(l.start+l.dur+.25,TL.lines[i+1]?TL.lines[i+1].start-.04:1e9));if(l&&!l.spray.length&&l.who!='ALL'){let z=92,ls=wrap(l.text,z,920);const y0=1510-(ls.length-1)*54,k=.8+.2*back((T-l.start+.04)/.15);let wi=0;g.save();g.translate(540,y0);g.scale(k,k);
  g.font='46px B';const nw=g.measureText(l.who).width+50;if(!tags.some(([n,id,d])=>n==l.who&&T>=s(id)+(d??-.05)&&T<Math.min(tagEnd(n),s(id)+(d??-.05)+2.2))){rr(-nw/2,-122,nw,68,34,P[l.who].top,5,'#fff');T2(g,l.who,0,-86,46,'#fff')}g.textAlign='left';g.textBaseline='middle';
  ls.forEach((q,li)=>{g.font=`${z}px B`;let x=-g.measureText(q).width/2;for(const w of q.split(' ')){const W3=l.w[wi++],on=W3&&T>=W3[1]-.04;g.lineWidth=20;g.strokeStyle='#1c1030';g.strokeText(w,x,li*108);g.fillStyle=on&&T<W3[2]+.06?'#ffd447':'#fff';g.fillText(w,x,li*108);x+=g.measureText(w+' ').width}});g.restore()}
 const f=ease((TL.total-T)/.4);if(f<1){g.fillStyle=`rgba(20,8,30,${1-f})`;g.fillRect(0,0,W,H)}}
const init=async()=>{TL=window.TLINE;TL.scenes=[0];const f=new FontFace('B','url(fonts/RussoOne-Regular.ttf)');await f.load();document.fonts.add(f);const o=document.getElementById('o');o.width=PW;o.height=Math.round(PW*16/9);g=o.getContext('2d');
 ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(PW,Math.round(PW*16/9),false);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.0;
 scene=new THREE.Scene();scene.background=new THREE.Color('#ffd9e8');const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;cam=new THREE.PerspectiveCamera(50,W/H,.1,60);
 hemi=new THREE.HemisphereLight('#fff4ea','#d9a58a',1);sun=new THREE.DirectionalLight('#fff1dc',2.3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:18});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=4;fill=new THREE.DirectionalLight('#ffd9c0',.5);fill.position.set(-5,3,3);flash=new THREE.SpotLight('#fff3c9',0,14,.42,.5,1.4);scene.add(hemi,sun,sun.target,fill,flash,flash.target);
 build();podium=new THREE.Group();scene.add(podium);mesh(new RB(3.5,.75,1.0,3,.06),M('#c2307c',{roughness:.4}),.9,.375,.3,podium);mesh(new RB(3.5,1.5,1.0,3,.06),M('#8a1f63',{roughness:.4}),.9,.75,-.75,podium)};
window.renderAt=draw;init().then(()=>{window.TOTAL=TL.total;window.ready=true});
