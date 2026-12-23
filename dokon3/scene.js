// «Do'kon» 3-qism: «Svet qani?» — umumiy dunyo ../dokon/world.js da. Vaqtlar lines.js dan (voice.py).
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,setSeg,shadowAll,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
import {addClients,A,ANG,BX,CROSS,DOOR,FS,H,HIPS,L,M,PHONE,PI,PROPS,R,RAD,REST,S,SIGN,SP,W,cam,sun,hemi,sky,go,hold,mix,puffs,put,rage,steam,step,text,shots,shotCam} from '../dokon/world.js';
window.TOTAL=TOTAL;addClients();
const LIT=8.95,WIN=18,OUTA=19.75,MARCH=24,PILE=29.5,F7=34.1,F8=38.3,F9=41.1,F10=44.6,SW=51.2,ON=52.4,FANS=55.9,SIREN=59.2,RIV=61.6,WHO=64.6,END=66.6;
// ---------- tun: ko'cha, yongan derazalar ----------
sky.material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;void main(){float h=normalize(v).y;gl_FragColor=vec4(mix(vec3(.13,.15,.34),vec3(.02,.03,.10),smoothstep(-.05,.5,h)),1.);}`});
S.fog.color.set(0x1a1f45);
const winM=basic({color:0xffd873}),bulbM=basic({color:0xfff0b8});
for(let i=0;i<5;i++)for(let k=0;k<6;k++)box(1.02,1.12,.1,winM,-14+i*7-1.7+(k%3)*1.7,1.7+(k>2?2:0),-21.88);
for(const x of[-6.2,3.2]){const g=grp(x,0,-9);const p=mesh(CYL,M.dark,0,0,0,g);p.scale.set(.05,3.4,.05);mesh(SPHs,bulbM,0,3.5,0,g).scale.setScalar(.22)}
// ---------- raqib do'kon (ko'chaning narigi tomonida) ----------
const RV=grp(-1.6,0,-17.6);const sir=[];let pct;{const wall=toon({color:0x8a1f3a}),gold=toon({color:0xffc83a}),cy=basic({color:0x9ff0ff});box(5.6,4.7,2,wall,0,2.35,0,RV);box(5.8,.2,2.2,gold,0,4.75,0,RV);
 for(const s of[-1,1]){box(1.5,1.7,.1,gold,s*1.75,1.35,1.0,RV);box(1.36,1.56,.12,cy,s*1.75,1.35,1.02,RV);for(let k=0;k<4;k++){const c=mesh(CYL,[M.pink,gold,M.teal,M.white][k],s*1.75-.45+k*.3,.62,1.12,RV);c.scale.set(.08,.4+.12*(k%2),.08)}
  const d=mesh(SPHs,basic({color:s<0?0xff2a20:0x2a6aff}),s*1.25,5.0,.8,RV);d.scale.set(.24,.28,.24);sir.push(d)}
 box(1.5,2.4,.1,gold,0,1.2,1.0,RV);box(1.3,2.25,.12,basic({color:0xfff3c4}),0,1.12,1.02,RV);
 mesh(new THREE.PlaneGeometry(4.6,1.05),basic({map:text(1472,336,'#1b1030','#ffd23f',['SUPER','KOSMETIKA'],150)}),0,3.75,1.08,RV);
 for(let i=0;i<20;i++){const b=mesh(SPHs,bulbM,-2.35+i%10*.522,i<10?4.36:3.14,1.1,RV);b.scale.setScalar(.055)}
 pct=grp(1.4,2.62,1.35,RV);const c=mesh(CYLc,gold,0,0,0,pct);c.rotation.x=PI/2;c.scale.set(.62,.08,.62);mesh(new THREE.CircleGeometry(.55,30),basic({map:text(300,300,'#e0302a','#ffffff',['−50%'],112)}),0,0,.05,pct)}
const BACKW=mesh(new THREE.PlaneGeometry(19,5.2),basic({color:0xffd2a8}),0,2.5,7.8);BACKW.rotation.y=PI;
// ---------- rekvizitlar ----------
const cabM=[0x2b2d38,0xffffff,0x3f7ad0,0xe0506a,0x3fae5a].map(c=>toon({color:c}));const fat=toon({color:0xff7a2a});
const POW=grp(-.1,0,-3.35);{rbox(.62,.09,.2,.03,M.white,0,.06,.1,POW);const cs=[0xf27a9b,0xffd23f,0x4ac0c0,0xffffff,0xb58be0,0xff8a5c,0x7ecb6f,0xe0506a,0x2b2d38];for(let i=0;i<14;i++){const b=rbox(.13+.05*(i%3),.1,.13,.02,toon({color:cs[i%9]}),(hash(i)-.5)*.5*(1-i*.045),.14+i*.052,.08+(hash(i+9)-.5)*.16,POW);b.rotation.set(hash(i)*.6-.3,hash(i+2)*2,hash(i+4)*.7-.35)}
 for(let i=0;i<13;i++){const r=.2+.22*hash(i+20);const k=mesh(new THREE.TorusGeometry(r,.017,7,30),i%5==4?fat:cabM[i%5],(hash(i+1)-.5)*.75,.1+i*.035,.12+(hash(i+5)-.5)*.35,POW);k.rotation.set(PI/2+(hash(i+7)-.5)*1.5,(hash(i+3)-.5)*1.3,0)}
 box(.2,.2,.03,M.white,0,.62,-.62,POW)}
const line=(pts,r,m,p)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),40,r,7),m,0,0,0,p);
const FLOORC=grp();[[[-.4,.02,-3.1],[-1,.02,-2.4],[-2.6,.02,-2.5],[-5,.02,-2]],[[.2,.02,-3.1],[1.2,.02,-2.7],[3,.02,-2.9],[7,.02,-2.6]],[[0,.02,-3],[.4,.02,-2.2],[-.5,.02,-1.4],[.2,.02,.5]],[[.3,.03,-3.2],[1.6,.03,-3.1],[2.6,.03,-2.9],[5,.03,-3]]].forEach((p,i)=>line(p,.017,i==3?fat:cabM[i],FLOORC));
const plug=(m)=>{const g=grp();rbox(.085,.1,.07,.02,m,0,0,0,g);for(const s of[-1,1])box(.012,.06,.012,M.gold,s*.022,.075,0,g);return g};
const PLUG=plug(M.white),PLUG2=plug(M.white),PLUG3=plug(M.white),PLUGF=plug(fat);PLUGF.scale.setScalar(1.7);
const KET=grp();{const b=mesh(new THREE.CylinderGeometry(.09,.125,.24,18),toon({color:0x4ac0c0}),0,0,0,KET);const l=mesh(SPH,M.white,0,.12,0,KET);l.scale.set(.09,.04,.09);mesh(SPHs,M.dark,0,.17,0,KET).scale.setScalar(.022);const h=mesh(new THREE.TorusGeometry(.085,.017,8,18,PI),M.dark,-.11,.01,0,KET);h.rotation.z=PI/2;const s=mesh(CYL,M.white,.09,.0,0,KET);s.scale.set(.025,.15,.025);s.rotation.z=-.7;box(.03,.03,.02,M.red,0,-.06,.125,KET)}
const RINGL=grp();const ringM=basic({color:0xfff6d8});{const t=mesh(new THREE.TorusGeometry(.17,.032,10,30),ringM,0,.28,0,RINGL);const p=mesh(CYL,M.dark,0,-.2,0,RINGL);p.scale.set(.016,.32,.016)}
const FAN=grp();const blades=grp(0,1.42,0,FAN);{const b=mesh(CYLc,M.dark,0,.03,0,FAN);b.scale.set(.32,.06,.32);const p=mesh(CYL,M.grey,0,0,-.06,FAN);p.scale.set(.03,1.35,.03);const m=mesh(SPH,M.teal,0,1.42,-.09,FAN);m.scale.set(.11,.11,.14);
 for(let i=0;i<4;i++){const k=mesh(SPHs,toon({color:0x7fe0dd}),0,0,0,blades);k.scale.set(.1,.2,.015);k.position.set(Math.sin(i*PI/2)*.22,Math.cos(i*PI/2)*.22,0);k.rotation.z=-i*PI/2;k.rotation.y=.3}mesh(SPHs,M.gold,0,0,.05,blades).scale.setScalar(.055);
 for(const [r,z] of[[.46,0],[.46,.07],[.3,.09],[.14,.1]])mesh(new THREE.TorusGeometry(r,.009,6,36),M.grey,0,1.42,z,FAN);for(let i=0;i<6;i++){const s=box(.92,.008,.008,M.grey,0,1.42,.085,FAN);s.rotation.z=i*PI/6}}
const PANEL=grp(.95,1.62,-3.93);{rbox(.34,.46,.1,.02,M.grey,0,0,0,PANEL);box(.26,.36,.02,M.dark,0,0,.05,PANEL);mesh(new THREE.PlaneGeometry(.2,.07),basic({map:text(200,70,'#ffd23f','#121a24',['SVET'],52)}),0,.13,.065,PANEL)}
const LEV=grp(0,-.03,.06,PANEL);{const b=box(.05,.05,.16,M.red,0,0,.08,LEV)}
const HAIR=grp();const locks=[...Array(11)].map((_,i)=>{const m=mesh(SPH,toon({color:0x1c1512}),0,0,0,HAIR);return m});
const GL2=A.aziz.glasses;
const MINE=[PLUG,PLUG2,PLUG3,PLUGF,KET,RINGL,FAN,HAIR];for(const g of[...MINE,POW,PANEL,FLOORC])shadowAll(g);
// jonli sim: bo'g'inlar
const seg=[...Array(150)].map(()=>{const m=mesh(CYL,cabM[1],0,0,0);m.visible=false;m.castShadow=true;return m});let segN=0;
const _a=V(0,0,0),_b=V(0,0,0);
function wire(pts,r=.016,m=cabM[1],n=22){const c=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p.clone():V(...p)));let a=c.getPoint(0);for(let i=1;i<=n&&segN<seg.length;i++){const b=c.getPoint(i/n),s=seg[segN++];s.visible=true;s.material=m;setSeg(s,a,b,r);a=b}}
const handW=(k,h)=>{const P=A[k];P.r.updateMatrixWorld(true);return P.r.localToWorld(P.arm[h].h.position.clone())};
const sparks=new Inst(new THREE.IcosahedronGeometry(1,0),basic({color:0xffe04a}),60);
function spark(t,t0,x,y,z,d=.5,n=12){const u=(t-t0)/d;if(u<0||u>1)return;for(let i=0;i<n;i++){const a=hash(i+3)*6.28,v=.35+.5*hash(i+8);_p.set(x+Math.cos(a)*v*u,y+(.3+.7*hash(i))*u-.9*u*u,z+.1+Math.sin(a)*v*u*.5);sparks.put(_p,_q.identity(),_s.setScalar(.022*(1-u)+.003))}}
const conf=[0xf27a9b,0xffd23f,0x4ac0c0].map(c=>new Inst(new THREE.BoxGeometry(.085,.055,.004),toon({color:c}),40));
// telefon chirog'i
const TOR=new THREE.SpotLight(0xffe9bd,0,0,.5,.35,0);S.add(TOR,TOR.target);
const BEAM=mesh(new THREE.ConeGeometry(1,1,28,1,true),basic({color:0xffedb8,transparent:true,opacity:.09,depthWrite:false,side:DS,blending:THREE.AdditiveBlending}),0,0,0);BEAM.geometry.translate(0,-.5,0);BEAM.layers.set(1);BEAM.frustumCulled=false;
function torch(a,b,ang=.4,I=2.6){TOR.intensity=I;TOR.angle=ang;TOR.position.set(...a);TOR.target.position.set(...b);TOR.target.updateMatrixWorld()}
function beam(a,b,r){BEAM.visible=true;const p=a.isVector3?a:V(...a),q=V(...b);_v.subVectors(q,p);const l=_v.length();BEAM.position.copy(p);BEAM.quaternion.setFromUnitVectors(V(0,-1,0),_v.multiplyScalar(1/l));BEAM.scale.set(r,l,r)}
const WOW={eye:1.3,br:1.3,o:.5},WORRY={ang:-.35,smile:-.6,br:.5},JOY={smile:1,br:.9,ang:-.2,o:.45};
const lampCol=M.lamp.color.clone(),SUN0=sun.color.clone(),TMP=new THREE.Color();
let light=0,police=0,wind=0,night=1;
const UP2=(t,i=0)=>({hand:[[-.4,1.52+.13*Math.sin(t*11+i),.15],[.4,1.52-.13*Math.sin(t*11+i),.15]],y:.13*Math.abs(Math.sin(t*7+i))});
const show=(P,x,y,z,r=0)=>{P.visible=true;P.position.set(x,y,z);P.rotation.set(0,r,0)};

function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const p of MINE)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;for(const s of seg)s.visible=false;segN=0;puffs.begin();sparks.begin();conf.forEach(c=>c.begin());
 light=0;police=0;wind=0;TOR.intensity=0;BEAM.visible=false;let door=0,signY=PI;SIGN.visible=true;RV.visible=t>=SIREN;LEV.rotation.x=.7;FLOORC.visible=t>=MARCH&&t<ON+99;POW.visible=true;GL2.visible=t>=16.55;GL2.position.y=0;GL2.rotation.z=0;let spin=0;
 if(t<LIT){ // ---- 1. qorong'ilik: faqat ko'zlar
  const hop=.16*Math.abs(Math.sin((t-.5)*9))*pr(t,.45,.6)*(1-pr(t,2.3,2.7));const crawl=t>6.2;
  const st=bump(t,.25,.6);put('said',t,1.95,-1.35,6+20*pr(t,2.7,3)*(1-pr(t,6.2,6.5)),t<2.8?{hand:[[-.3,.95,.3],[.3,.95,.3]],y:hop}:{hy:.3*Math.sin(t*2)},t>.42&&t<2.8?{eye:1.45,br:1.3,ang:.3}:{eye:1.2,br:.8,ang:.2,sq:.8});
  const ax=crawl?lerp(2.75,1.0,eio(pr(t,6.7,8.2))):lerp(3.0,2.62,eio(pr(t,.15,.5)));const dn=eio(pr(t,6.2,6.55));
  put('aziz',t,ax,lerp(-1.55,-.75,dn),crawl?-30:-8,{y:-.72*dn+.05*Math.abs(Math.sin(t*12))*dn,hy:.4*Math.sin(t*3)},{eye:1.15,sq:.55,ang:-.4,smile:-.5});
  [['shahzoda',1.15,-1.9,12,7.75],['farida',3.3,-1.95,-10,6.75],['guli',2.35,-2.6,0,7.1],['saloh',2.85,-2.45,-6,6.95],['nodira',3.55,-2.75,-4,99],['hasan',.72,-2.5,10,8.05]].forEach(([k,x,z,y,b],i)=>{if(t>=3.2)put(k,t,x,z,y,{hy:.35*Math.sin(t*1.7+i*2),y:.2*bump(t,b,b+.35),hp:t>b?.25:0},t>b?{eye:1.45,br:1.3}:{eye:1.2,br:1})});
 }else if(t<WIN){ // ---- 2. telefon chirog'i: Aziz qutini quchoqlagan
  const on=t<LIT+.08?.3:t<LIT+.16?1:t<LIT+.24?.4:1;light=.13;
  put('farida',t,1.0,-1.0,62,{hand:[[-.1,1.18,.3],[.14,1.38,.42]],hp:.05},t<10?{smile:.8,br:.8}:t>13.4?WOW:{br:1,eye:1.15,smile:-.2,ang:-.2});hold(PHONE,'farida',1,[0,.09,.02],[0,0,0]);
  const s=eio(pr(t,14.0,14.6)),pt=.05*Math.sin(t*9);torch([1.1,1.7,.7],[2.35+.5*s,1.1,-1.75],.34+.1*s,2.8*on);beam(handW('farida',1).add(V(.08,.12,0)),[2.5+.4*s,1.1,-1.6],.62);
  BX.forEach((b,i)=>{b.visible=true;b.position.set(1.98+.02*(i%2),.16+.313*i,-1.75);b.rotation.set(0,(i%2?.12:-.08),0)});
  const tn=eio(pr(t,15.7,16.1)),gl=pr(t,16.55,16.8);
  put('aziz',t,2.5,-1.72,lerp(-84,62,tn),tn<.5?{hand:[[-.17,1.0+pt,.5],[.2,1.2-pt,.46]],lean:.16,hr:.25,hy:.1}:{hand:[[-.18,1.2,.28],[.18,1.2,.28]],lean:-.05,y:.07*bump(t,16.6,16.9)},t<15.6?{sq:.3,smile:1,ang:-.4,br:.6}:t<16.55?{sq:.5,ang:-.4,o:.5,br:1}:{eye:1.35,br:1.4,o:.6});
  if(t>=13.7){const w=go(t,13.7,14.3,[4.6,-1.5],[3.18,-1.45]);const tap=bump(t,15.3,15.75),gv=bump(t,16.2,16.95);put('said',t,w.x,w.z,-68,w.on?step(w.ph):mix(mix(HIPS,{hand:[[-.24,.97,.1],[.16,1.4,.5]],lean:.12},tap),{hand:[[-.24,.97,.1],[-.02,1.6,.52]],lean:.12},gv),t>16.9?{ang:.35,smile:-.5,sq:.4}:{ang:.4,br:-.2,smile:-.7})}
 }else if(t<OUTA){ // ---- 3. deraza: ko'cha yop-yorug'
  light=.12;const w=go(t,WIN-.3,18.9,[1.2,-1.9],[.28,-3.25]);put('saloh',t,w.x,w.z,w.on?w.yaw:182,w.on?step(w.ph):{hand:[[-.34,1.45,.36],[.34,1.45,.36]],lean:.1},WOW);torch([0,2.2,1.5],[0,1.2,-3.4],.45,.9);
 }else if(t<MARCH){light=.16; // ko'chadan: qorong'i derazaga yopishgan yuzlar
  put('saloh',t,-.08,-3.72,180+8*Math.sin(t*1.5),{hand:[[-.3,1.36,.2],[.3,1.36,.2]],hy:t<21.9?.35*Math.sin((t-20)*3.2):0},t>22?{ang:-.45,smile:-.9,br:1,eye:1.15}:WOW);
  if(t>20.6)put('shahzoda',t,.45,-3.55,186,{y:.02,hy:-.3},{eye:1.2,br:1,smile:-.4});if(t>21.0)put('guli',t,-.62,-3.5,172,{hy:.3},{eye:1.25,br:1,smile:-.4});
  torch([-.2,2.6,-8],[-.1,1.5,-3.6],.3,2.2);
 }else if(t<PILE){ // ---- 4. simning izidan: poyezd bo'lib
  light=.16;const ld=lerp(4.4,.75,pr(t,MARCH-.2,PILE)),pts=[[ld-2.6,.03,-2.5],[ld-1.3,.05,-2.2],[ld-.55,.7,-2.0]];
  ['shahzoda','farida','said','aziz','saloh','guli','nodira','hasan'].forEach((k,i)=>{const ph=t*6.2+i*.9,x=ld+i*.6+.03*Math.sin(ph);const po=step(ph);if(A[k].skirt)for(const f of po.foot){f[2]*=.4;f[1]*=.1}po.lean=.12;po.y=.05*Math.abs(Math.sin(ph));po.hand=[[-.16,1.28,.42],[.2,1.0+.05*Math.sin(ph),.3]];if(i==1)po.hand[0]=[-.05,1.5,.4];
   put(k,t,x,-2.3,-78,po,i==0?{ang:.3,sq:.8,smile:.3}:i==2?{ang:.35,smile:-.5}:i==3?{eye:1.2,br:1}:{br:.7,eye:1.1,smile:.4});if(x<ld+4)pts.push(handW(k,1))});
  pts.push([ld+5,1,-2.05]);wire(pts,.02,fat,60);hold(PHONE,'farida',0,[0,.09,0],[0,0,0]);torch([ld+.9,2.5,1.6],[ld+.7,1.1,-2.3],.52,2.3);beam(handW('farida',0),[ld-1.6,.05,-2.6],.5);
 }else if(t<F7){ // simlar tog'i
  light=.17;const c=L.b6[0];torch([.2,2.4,.9],[-.1,.6,-3.2],.42,3);
  put('shahzoda',t,.78,-2.95,t<c+1?-60:-30,t<c+1.05?{hand:[[-.1,.95,.5],[.3,1.0,.1]],lean:.3,hy:-.2}:{hand:[[-.36,1.35+.06*Math.sin(t*12),.25],[.36,1.35+.06*Math.sin(t*12+1),.25]]},{eye:1.2,br:1,ang:.1});
  [['said',-.95,-2.75,48],['farida',-1.5,-3.15,60],['aziz',1.5,-2.75,-52],['saloh',1.25,-3.4,-40]].forEach(([k,x,z,y],i)=>put(k,t,x,z,y,{hand:[[-.14,1.25,.26],[.14,1.25,.26]],lean:.12,hp:.3,y:.07*bump(t,29.75+i*.05,30.05+i*.05)},WOW));
  spark(t,31.0,-.1,.75,-3.1);spark(t,32.4,-.2,.6,-3.1);spark(t,33.3,0,.8,-3.1);
 }else if(t<F8){ // ---- 5. kimniki? Farida
  light=.12;const y=eback(pr(t,34.35,34.6)),n=t>L.b7[0]+2.6?3:1;put('farida',t,-3.0,-2.6,8,{hand:[[-.2,1.0,.2],[.24,lerp(.8,1.42,y),.36]],hy:.3*Math.sin(t*1.8),hr:.12},t>37?{smile:.9,ang:-.45,br:1}:{ang:-.45,br:1,smile:.3});
  hold(PLUG,'farida',1,[0,.1,.02],[0,0,.2]);if(n>1){const e=eback(pr(t,36.95,37.2));hold(PLUG2,'farida',1,[-.13*e,.06,.04],[0,0,.7]);hold(PLUG3,'farida',1,[.13*e,.06,.04],[0,0,-.6])}const h=handW('farida',1);wire([h,[h.x+.1,.7,-2.15],[h.x+.5,.2,-2.0],[-1.2,.03,-2.2]],.014);if(n>1){wire([h,[h.x-.15,.8,-2.1],[h.x-.1,.2,-1.9],[-1.6,.03,-1.9]],.014,cabM[3]);wire([h,[h.x+.25,.8,-2.1],[h.x+.2,.2,-1.8],[-1.4,.03,-1.6]],.014,cabM[2])}
  torch([-3.4,2.2,.6],[-3,1.15,-2.6],.33,3);spark(t,34.4,-2.75,1.4,-2.2,.4);
 }else if(t<F9){ // Hasan
  light=.12;const y=eback(pr(t,38.45,38.7));put('hasan',t,7.2,-2.5,-4,{hand:[[-.36,1.25,.28],[.3,lerp(.8,1.5,y),.3]]},t>L.b8[0]+1.1?{smile:.9,br:1,ang:-.2}:{ang:.2,br:.4,smile:-.3});hold(RINGL,'hasan',0,[0,.02,.05]);hold(PLUG,'hasan',1,[0,.1,.02]);const h=handW('hasan',1);wire([h,[h.x+.1,.8,-2.1],[h.x-.3,.1,-1.9],[5.2,.03,-2]],.018,cabM[0]);
  torch([6.7,2.3,.7],[7.15,1.25,-2.5],.34,3);spark(t,38.5,7.5,1.5,-2.1,.4);
 }else if(t<F10){ // Nodira opa
  light=.12;const y=eback(pr(t,41.2,41.45));put('nodira',t,2.35,-2.55,4,{hand:[[-.24,1.22+.03*Math.sin(t*8),.36],[.32,lerp(.8,1.42,y),.26]],hr:-.06},{smile:.9,br:.8,ang:.15});hold(KET,'nodira',0,[-.02,.02,.1]);hold(PLUG,'nodira',1,[0,.1,.02]);const h=handW('nodira',1);wire([h,[h.x+.12,.8,-2.1],[h.x,.1,-1.9],[.8,.03,-2]],.018,cabM[3]);
  torch([1.9,2.2,.6],[2.35,1.15,-2.55],.34,3);spark(t,41.25,2.7,1.4,-2.2,.4);if(t>42)for(let i=0;i<4;i++){const u=(t*.8+i/4)%1;_p.set(2.1+.05*Math.sin(t*4+i),1.4+.35*u,-2.1);puffs.put(_p,_q.identity(),_s.setScalar(.035*Math.sin(PI*u)),0xffffff)}
 }else if(t<SW){ // Guli va Saidakbarning ventilyatori
  light=.13;const rv=eio(pr(t,47.2,47.7)),b11=L.b11[0],y=eback(pr(t,46.2,46.45));spin=(t-F10)*13*(t<50?1:1);
  put('guli',t,1.45,-1.75,34,{hand:[[-.24,.95,.1],[.2,lerp(1.0,1.34,y)+.02*Math.sin(t*10),.42]],hy:.2,lean:.04},{ang:.15,smile:.7,br:.7,sq:.75});hold(PLUGF,'guli',1,[0,.12,.02],[0,0,-.3]);const h=handW('guli',1);wire([h,[h.x+.25,.7,-1.5],[h.x+.6,.15,-1.6],[2.75,.08,-2.0],[3.15,.1,-2.75]],.03,fat,40);
  show(FAN,3.05,0,-2.5,-.12);
  put('said',t,2.95,-1.6,t<47.2?-24:2,t<47.2?{hand:[[-.52,1.15,-.12],[.52,1.15,-.12]],hy:-.2}:t<b11+1.9?{hand:[[-.24,.97,.1],[.12,1.62,.02]],hy:.4*Math.sin(t*2.4),lean:-.03}:{hand:[[-.24,.97,.1],[.2,1.72,.05+.06*Math.sin(t*14)]],hr:.18,hy:-.2},t<47.2?{eye:1.2,br:1,ang:-.3,smile:.7}:t<b11+1.9?{ang:-.5,br:1.1,smile:-.4,eye:1.1}:{smile:1,ang:-.3,br:1,sq:.7});
  torch([2.1,2.3,1.1],[lerp(1.6,3.0,rv),1.2,-1.8],lerp(.42,.3,rv),3);wind=.35;
 }else if(t<ON){ // ---- 6. Saloh tugmani bosadi
  light=.15;const p=eio(pr(t,52.05,52.35));LEV.rotation.x=lerp(.7,-.7,p);put('saloh',t,.42,-3.5,100,{hand:[[-.24,.97,.1],[.12,lerp(1.72,1.5,p)-.05*bump(t,51.6,51.9),.5]],lean:.08,hy:.1},{ang:.2,sq:.85,smile:.3});torch([.1,2.4,.7],[.7,1.5,-3.6],.32,3);spark(t,52.3,.95,1.6,-3.7,.4);
 }else if(t<FANS){ // svet keldi
  const f=t-ON;light=f<.08?.3:f<.16?1:f<.24?.4:1;[['shahzoda',2.2,-1.35],['said',1.35,-1.75],['farida',3.05,-1.7],['aziz',.8,-2.45],['guli',1.8,-2.6],['nodira',2.65,-2.6],['saloh',3.55,-2.5],['hasan',2.2,-3.05]].forEach(([k,x,z],i)=>put(k,t,x,z,14*Math.sin(t*3+i),UP2(t,i*1.3),k=='shahzoda'?{smile:1,br:1,ang:-.2,eye:1.1}:JOY));
  confetti(t,ON+.1,2.2);
 }else if(t<SIREN){ // Saidakbar va ventilyator: soch hilpiraydi
  light=1;spin=t*30;wind=1;show(FAN,1.55,0,-1.75,72*RAD);const cb=.5+.5*Math.sin(t*3);put('said',t,2.5,-1.6,-26+6*Math.sin(t*2),{hand:[[-.24,.97,.1],[.16,1.62+.05*Math.sin(t*6),.16]],hr:.1*Math.sin(t*2),hp:-.06},{smile:1,sq:.5,ang:-.3,br:.9});
  [['guli',3.35,-2.3,-30],['farida',.75,-2.75,20]].forEach(([k,x,z,y],i)=>put(k,t,x,z,y,{hand:[[-.1,1.2,.3],[.05,1.52,.22]],hr:.1*Math.sin(t*4+i),y:.02*Math.abs(Math.sin(t*9))},{smile:1,sq:.6,br:.7}));confetti(t,ON+.1,2.2);
 }else if(t<RIV){ // ---- 7. qizil-ko'k chiroq: hamma derazaga
  light=.75;police=1;const r=[['said',-1.6,-3.55],['saloh',-.05,-3.62],['shahzoda',.5,-3.45],['guli',-.6,-3.4],['farida',-3.1,-3.6],['nodira',-3.68,-3.45],['aziz',-2.62,-3.45]];r.forEach(([k,x,z],i)=>{const w=go(t,SIREN-.25+i*.05,SIREN+.55+i*.07,[x+(hash(i)-.5),-.8],[x,z]);put(k,t,w.x,w.z,180,w.on?step(w.ph):{hand:[[-.28,1.34,.22],[.28,1.34,.22]],hy:.12*Math.sin(t*2+i),y:.05*bump(t,60.3+i*.05,60.6+i*.05)},WOW)});
 }else if(t<WHO){ // raqib do'kon, klientlar o'sha yoqqa
  light=.42;police=.6;['c1','c2','opa','c3','c4'].forEach((k,i)=>{const w=go(t,RIV-.5+i*.38,RIV+2.5+i*.4,[-2.9+i*.65,-6.6],[-1.9+.15*i,-16.2]);if(w.z<-15.9)return;const po=step(w.ph*1.1,k=='c2'?1:0);po.lean=.12;if(k!='c2')for(const f of po.foot){f[2]*=.4;f[1]*=.1}po.hand=[[-.35,1.5+.12*Math.sin(t*13+i),.2],[.35,1.5+.12*Math.sin(t*13+i+1.5),.2]];po.y=.06*Math.abs(Math.sin(t*11+i));put(k,t,w.x,w.z,180,po,JOY)});
 }else{ // Saidakbar eshikda
  light=.7;police=1;door=1.6;const b=L.b13[0];put('said',t,-1.55,-4.62,180,t<b?{hand:[[-.27,.72,.06],[.27,.72,.06]],hp:-.05}:mix({hand:[[-.27,.72,.06],[.27,.72,.06]]},Object.assign(rage(t),{blink:0}),eio(pr(t,b,b+.25))),t<b?{eye:1.3,br:1.2,o:.55}:{ang:.5,br:-.3,smile:-1,eye:1.1});steam(t,b+.7,70,'said');
  [['saloh',-.05,-3.62],['shahzoda',.48,-3.45],['guli',-.6,-3.4],['farida',-3.1,-3.6],['nodira',-3.68,-3.45],['aziz',-2.62,-3.45]].forEach(([k,x,z],i)=>put(k,t,x,z,180,{hand:[[-.28,1.34,.22],[.28,1.34,.22]],hy:.25*Math.sin(t*2.2+i*2)},{eye:1.25,br:1.1,o:.35}));put('hasan',t,-1.1,-3.3,184,{},WOW);
 }
 blades.rotation.z=spin;
 if(wind>0&&A.said.r.visible){HAIR.visible=true;HAIR.position.copy(A.said.head.position);A.said.r.localToWorld(HAIR.position);const dir=wind<1?0:1;locks.forEach((m,i)=>{const a=i/10,len=wind<1?.05:.13+.05*hash(i),w=Math.sin(t*17+i*1.7)*.16;if(dir){const y=.17-.3*a;m.position.set(.13+len*.75,y+.05*w*3,-.03-.05*(i%3));m.scale.set(len,.028,.04);m.rotation.set(0,0,w-.25*(a-.4))}else{const x=(a-.5)*.3;m.position.set(x*1.05,.19-.35*x*x*4+.01*w,-.04+.03*(i%2));m.scale.set(.02,len+.012*w,.03);m.rotation.set(-.3+w*.6,0,-x*3)}})}
 DOOR.rotation.y=-door;SIGN.rotation.set(0,signY,0);puffs.end();sparks.end();conf.forEach(c=>c.end());return SHOT.at(t)}
function confetti(t,t0,cx){for(let i=0;i<110;i++){const a=t-t0-hash(i)*.5;if(a<0)continue;const y=3.5-1.15*a+.3*hash(i+4);if(y<.03)continue;_p.set(cx-1.9+3.8*hash(i+1)+.1*Math.sin(a*4+i),y,-2.7+2.6*hash(i+2));conf[i%3].put(_p,_q.setFromEuler(_e.set(a*7+i,a*5,i)),_s.setScalar(1))}}

// ---------- kameralar ----------
const SHOT=shots(),sh=SHOT.sh;
sh(0,3.2,[[2.2,1.4,-1.4],[2.1,1.45,-1.4]],[-4,2],2,[1.75,1.45],{cl:1});
sh(3.2,6.4,[[2.5,1.45,-1.5],[2.55,1.45,-1.5]],[2,-2],1,[1.6,1.35],{cl:1});
sh(6.4,LIT,[2.05,1.1,-1.7],[0,0],3,[3.5,3.35]);
sh(LIT,13.6,[[1.75,1.25,-1.5],[1.95,1.25,-1.6]],[-4,0],3,[2.6,2.1],{cl:1});
sh(13.6,16.1,[[2.35,1.28,-1.5],[2.6,1.32,-1.5]],[0,4],3,[2.3,2.0],{cl:1});
sh(16.1,WIN,[2.75,1.45,-1.55],[2,-4],2,[1.5,1.3],{cl:1});
sh(WIN,OUTA,[[.1,1.55,-3.3],[-.05,1.75,-3.6]],[6,3],1,[1.8,1.45],{cl:1});
sh(OUTA,MARCH,[[-.08,1.5,-3.8],[-.08,1.52,-3.8]],[176,182],-1,[2.3,1.5],{out:1,cl:1});
sh(MARCH,PILE,[[5.2,1.15,-2.2],[1.7,1.15,-2.2]],[-12,-4],4,[3.2,3.0]);
sh(PILE,F7,[[0,.95,-3.0],[0,.98,-3.0]],[-6,4],9,[2.7,2.3],{cl:1});
sh(F7,F8,[-2.95,1.3,-2.5],[-6,2],2,[1.6,1.35],{cl:1});
sh(F8,F9,[7.2,1.5,-2.4],[8,0],1,[1.75,1.55],{cl:1});
sh(F9,F10,[2.35,1.32,-2.4],[-6,2],2,[1.6,1.4],{cl:1});
sh(F10,47.2,[[2.05,1.25,-1.8],[2.25,1.3,-1.8]],[-4,2],2,[2.35,2.3],{cl:1});
sh(47.2,SW,[[2.85,1.38,-1.7],[2.98,1.48,-1.7]],[2,-2],1,[1.8,1.35],{cl:1});
sh(SW,ON,[[.65,1.5,-3.3],[.75,1.55,-3.5]],[-16,-10],2,[1.5,1.2],{cl:1});
sh(ON,FANS,[2.2,1.3,-1.9],[-3,3],4,[3.35,3.6]);
sh(FANS,SIREN,[[2.15,1.35,-1.7],[2.25,1.42,-1.7]],[-4,4],2,[2.3,1.9],{cl:1});
sh(SIREN,RIV,[[-1.6,1.55,-4],[-1.6,1.5,-4]],[180,180],1,[4.9,4.7],{out:1});
sh(RIV,WHO,[[-1.6,2.3,-16.5],[-1.55,2.7,-16.5]],[3,-1],3,[4.25,4.65],{far:1});
sh(WHO,END,[[-1.57,1.42,-4.6],[-1.55,1.48,-4.6]],[182,178],0,[1.7,1.2],{out:1,cl:1});
sh(END,TOTAL+1,[[-1.6,1.75,-4.3],[-1.6,2.0,-4.3]],[180,180],1,[4.8,5.1],{out:1});
const SHK=[[.5,.4,.03],[L.b1[0]+1.0,.6,.02],[6.5,.3,.02],[7.75,.3,.02],[52.35,.4,.03],[L.b13[0]+.7,.8,.03]];

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("bosdi ko'zoynagimni yoningizdaman yoqdaman bizda bitta zaryadkam uchtasi chiroqlarim choynak bu-chi soch uraaa kim".split(' '));
const {caption,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
const pp=(t,a,b)=>pr(t,a,a+.25)*(1-pr(t,b-.15,b));
function overlay(t,s){g2.drawImage(R.domElement,0,0);
 if(t<.72)badge("DO'KON • 3-QISM",W*.5,H*.2,1-pr(t,.6,.72),'#f27a9b','#fff',76);
 if(t>37&&t<38.2)badge('× 3',W*.5,H*.74,pp(t,37,38.2),'#7a4fb0','#fff',92);
 if(t>54.9&&t<58.9)badge(t<FANS?'SVET BOR!':'SOCH UCHUN',W*.5,t<FANS?H*.2:H*.74,t<FANS?pp(t,55.62,FANS):pp(t,56.3,58.9),'#ffd23f','#121a24',76);
 if(t>66.9)badge('DAVOMI 4-QISMDA...',W*.5,H*.2,pr(t,66.9,67.25),'#ffd23f','#121a24',78);
 caption(t)}
window.renderAt=t=>{const s=update(t);const c=shotCam(t,s,SHK);BACKW.visible=!!s.out;BACKW.material.color.set(t<ON?0x15183a:0xe8b98f);sky.position.copy(cam.position);sun.target.position.copy(c);sun.position.copy(c).add(s.out?V(7,14,-20):V(6,20,14));
 sun.intensity=(s.out||s.far?1.5:2)*light;hemi.intensity=.10+1.35*light;hemi.color.set(0x7a8fff).lerp(TMP.set(0xfff6ee),cl((light-.2)/.6));sun.color.copy(SUN0);const fl2=Math.sin(t*9);
 if(police){const c1=TMP.set(fl2>0?0xff5a4a:0x5a86ff);sun.color.lerp(c1,.75*police);hemi.color.lerp(c1,.4*police)}sir[0].scale.setScalar(fl2>0?.36:.2);sir[1].scale.setScalar(fl2>0?.2:.36);pct.rotation.z=.12*Math.sin(t*5);pct.scale.setScalar(1+.07*Math.sin(t*10));bulbM.color.set(0xfff0b8).multiplyScalar(.85+.15*Math.sin(t*12));
 M.lamp.color.copy(lampCol).multiplyScalar(.08+.92*(t>=ON?1:0)*(t<ON+.3?light:1));ringM.color.copy(lampCol).multiplyScalar(.45);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.6,TOTAL);let fl=0;if(t>=ON&&t<ON+.25)fl=.7*(1-pr(t,ON,ON+.25));post.uniforms.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky,BEAM]});overlay(t,s)};
window.__chk=t=>{const s=update(t);shotCam(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
