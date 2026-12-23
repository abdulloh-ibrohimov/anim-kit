// «Do'kon» 5-qism: «Aka-uka». Umumiy dunyo ../dokon/world.js; raqib do'kon ichi x=X0, bolalik hovlisi x=K0 atrofida.
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,ctex,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,shadowAll,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
import {addClients,addAbduloh,rivalRoom,rival,actor,A,ANG,BX,CAMR,CROSS,DOOR,FS,H,HIPS,ITEM,ITEM2,JAR,L,M,PI,PROPS,R,RAD,S,SIGN,SP,W,cam,sun,hemi,sky,go,hold,mix,puffs,put,sk,sk2,steam,step,text,shots,shotCam} from '../dokon/world.js';
window.TOTAL=TOTAL;addClients();const {black,goldM,mkSh,SHD,SHD2}=addAbduloh();
const X0=40,K0=-60,FB=8.2,SNAP=13.2,BACK=16.2,SHAKE=23.3,AZ=24.6,JA=28,JB=31.2,JC=34.4,JD=37.6,JE=40.6,POP=43.7,EMP=45,CALL=48,WALK=50.6,STOP=53.3,VEIL=53.9,OYI=56.7,EAR=59.4,FAR=63,GLS=67.6;
Object.assign(A,{c5:actor({skin:sk,shirt:0xa04a3a,pants:0x2a2d36,hair:0x15100d,iris:0x3a2a1a,quiff:1,ph:.6}),
 c6:actor({fem:1,skin:0xf7cba8,shirt:0x3a6ab0,pants:0x223a60,hair:0xf27a9b,brow:0x2a1a12,iris:0x4a2f1a,scarf:0xf27a9b,scarf2:0xffffff,ph:1.6}),
 oyi:actor({fem:1,skin:0xe9bb95,shirt:0x7a2f4a,pants:0x3a1a28,hair:0xf4efe6,brow:0xb8b2aa,iris:0x4a2f1a,scarf:0xf4efe6,scarf2:0xe9b949,sx:1.1,sy:.93,ph:1.3}),
 kidS:actor({skin:sk2,shirt:0x2c4a8a,pants:0x23262f,hair:0x1c1512,iris:0x5a3a1e,long:.02,quiff:1,sx:.76,sy:.62,ph:.3}),
 kidA:actor({skin:sk2,shirt:0xf6f1ff,pants:0x8a6a4a,hair:0x1c1512,iris:0x5a3a1e,quiff:1,sx:.72,sy:.57,ph:.9})});
{const m=toon({color:0xc98f6a});for(const s of[-1,1])for(let k=0;k<2;k++){const l=box(.034,.005,.008,m,s*.1,-.012-k*.017,.125,A.oyi.head);l.rotation.z=s*(.35-k*.2);l.layers.set(1)}}
// oyi: yelkaga tashlangan ro'mol (yuzini yashiradi) va hassa
const SHW=grp();{const m=toon({color:0x4a4660,side:DS});const a=mesh(new THREE.SphereGeometry(.2,22,14,0,PI*2,0,PI*.62),m,0,.03,.0,SHW);a.scale.set(1.12,1.12,1.18);const b=mesh(new THREE.CylinderGeometry(.19,.29,.36,20,1,true,.75,PI*2-1.5),m,0,-.2,-.02,SHW)}shadowAll(SHW);
const CANE=grp();{const s=mesh(CYLc,M.woodD,0,-.45,0,CANE);s.scale.set(.017,.95,.017);const h=mesh(new THREE.TorusGeometry(.05,.017,8,16,PI),M.woodD,0,.02,.05,CANE);h.rotation.y=PI/2}shadowAll(CANE);
// shlyapa (oldingi qismdan) — 1-soniyada uloqtiradi
const HAT=grp();{const hm=toon({color:0x6b4a2e});mesh(CYLc,hm,0,0,0,HAT).scale.set(.36,.024,.36);mesh(new THREE.CylinderGeometry(.17,.22,.22,22),hm,0,.11,0,HAT);mesh(new THREE.CylinderGeometry(.222,.227,.05,22),black,0,.04,0,HAT)}shadowAll(HAT);
const mkKey=c=>{const g=grp(),m=toon({color:c});mesh(new THREE.TorusGeometry(.055,.016,8,20),m,0,-.02,0,g);box(.024,.2,.02,m,0,-.17,0,g);box(.06,.022,.02,m,.03,-.25,0,g);box(.05,.022,.02,m,.025,-.21,0,g);const t=rbox(.1,.07,.012,.01,toon({color:c==0xffc83a?0x8a1f3a:0xf27a9b}),-.1,-.04,0,g);shadowAll(g);return g};
const KY1=mkKey(0xffc83a),KY2=mkKey(0xc8d0dc);const FSH=mkSh(A.farida.head);shadowAll(FSH);
const GUN=grp();{const c=mesh(new THREE.CylinderGeometry(.1,.06,.42,16,1,true),toon({color:0xe0302a,side:DS}),0,.15,0,GUN);const r=mesh(new THREE.TorusGeometry(.1,.014,8,20),goldM,0,.36,0,GUN);r.rotation.x=PI/2}shadowAll(GUN);
const HORN=grp();{const c=mesh(new THREE.CylinderGeometry(.03,.13,.3,18,1,true),toon({color:0xffd23f,side:DS}),0,0,.14,HORN);c.rotation.x=-PI/2}shadowAll(HORN);
const MINE=[SHD2,SHW,CANE,HAT,KY1,KY2,GUN,HORN];
const {RV,sir,pct}=rival(basic({color:0xfff0b8}));const {RI,neon,BDOOR}=rivalRoom(X0,black,goldM);
// ko'cha oxiri: uylar (bo'ylama kadrlar uchun)
const ENDS=grp();for(const s of[-1,1])[0xe8b98a,0x9fc3c9,0xd98f7a,0xe6d08e].forEach((c,i)=>{const h=5+hash(i+s*3+9)*4;box(4,h,6,toon({color:c}),s*34,h/2,-20+i*6.6,ENDS);for(let k=0;k<4;k++)box(.1,1.2,1,M.teal,s*31.95,1.8+(k>1?2.2:0),-21.2+i*6.6+(k%2)*2.4,ENDS)});
// ---------- bolalik hovlisi ----------
const YD=grp(K0,0,0);{const g=mesh(new THREE.PlaneGeometry(40,30),toon({color:0x8fc46a}),0,0,-4,YD);g.rotation.x=-PI/2;g.receiveShadow=true;const p=mesh(CYLc,toon({color:0xdcc79a}),0,.0,0,YD);p.scale.set(2.3,.02,1.2);p.receiveShadow=true;
 const wl=box(16,1.9,.3,toon({color:0xe2c08e}),0,.95,-3.4,YD);wl.receiveShadow=true;box(16.2,.14,.42,toon({color:0xb98a58}),0,1.96,-3.4,YD);box(1.3,1.75,.1,toon({color:0x4a8ab0}),-1.7,.88,-3.2,YD);for(const s of[-1,1])box(.05,1.5,.03,toon({color:0x2f6a90}),-1.7+s*.3,.88,-3.13,YD);
 const tr=mesh(CYLc,M.woodD,1.9,1.2,-2.5,YD);tr.scale.set(.16,2.4,.16);[[1.9,2.8,-2.5,1],[1.3,2.5,-2.4,.7],[2.6,2.55,-2.5,.75],[2.0,3.4,-2.6,.75]].forEach(([x,y,z,r])=>mesh(new THREE.IcosahedronGeometry(1,2),toon({color:0x5fa84a}),x,y,z,YD).scale.setScalar(r));for(let i=0;i<9;i++)mesh(SPHs,toon({color:0xff8a3a}),1.1+hash(i)*1.8,2.2+hash(i+7)*1.2,-1.72+.12*hash(i+3),YD).scale.setScalar(.075);
 for(let i=0;i<26;i++){const x=-4+hash(i+20)*8,z=-2.8+hash(i+50)*4.6;if(Math.abs(x)<1.9&&z>-1.2)continue;mesh(SPHs,toon({color:[0xffd23f,0xffffff,0xf27a9b][i%3]}),x,.09,z,YD).scale.set(.05,.04,.05)}}
const whl=(x,p)=>{const g=grp(x,.27,0,p);mesh(new THREE.TorusGeometry(.24,.026,10,30),black,0,0,0,g);for(let i=0;i<4;i++){const s=box(.46,.01,.01,M.grey,0,0,0,g);s.rotation.z=i*PI/4}return g},bar=(p,x0,y0,x1,y1,m,r=.018)=>{const b=mesh(CYLc,m,(x0+x1)/2,(y0+y1)/2,0,p);b.scale.set(r,Math.hypot(x1-x0,y1-y0),r);b.rotation.z=Math.atan2(y1-y0,x1-x0)-PI/2;return b};
const redM=toon({color:0xe0302a}),B1=grp(),B2=grp();const w1=whl(-.38,B1),w2=whl(.38,B2);bar(B1,-.38,.27,-.14,.62,redM);bar(B1,-.38,.27,-.04,.27,redM);bar(B1,-.04,.27,-.18,.68,redM);rbox(.2,.05,.11,.02,black,-.19,.7,0,B1);
bar(B2,.38,.27,.28,.76,redM);bar(B2,.3,.62,-.04,.27,redM);bar(B2,.3,.62,-.14,.6,redM);{const h=mesh(CYLc,black,.27,.78,0,B2);h.scale.set(.018,.44,.018);h.rotation.x=PI/2}[B1,B2].forEach(shadowAll);
// ---------- effektlar ----------
const conf=[0xf27a9b,0xffd23f,0x4ac0c0].map(c=>new Inst(new THREE.BoxGeometry(.085,.055,.004),toon({color:c}),120));
const drops=new Inst(new THREE.SphereGeometry(1,8,6),toon({color:0x7fd0ff}),60);const bolt=new Inst(new THREE.BoxGeometry(1,1,1),basic({color:0xffe23a}),40);
function burst(t,t0,x,y,z,n=90){for(let i=0;i<n;i++){const a=t-t0;if(a<0||a>2.6)continue;const vx=(hash(i+t0)-.5)*3.2,vz=(hash(i+2)-.5)*2,vy=2.6+2.2*hash(i+1);const k=1-Math.exp(-2*a);_p.set(x+vx*k*.6,y+vy*k*.62-.55*a*a,z+vz*k*.6);if(_p.y<.03)continue;conf[i%3].put(_p,_q.setFromEuler(_e.set(a*8+i,a*6,i)),_s.setScalar(1.5))}}
const cry=(t,k)=>{const P=A[k];P.r.updateMatrixWorld(true);for(let i=0;i<12;i++){const u=(t*1.6+i/12)%1,s=i%2?1:-1;_p.set(s*(.09+.2*u),.05+.35*u-.95*u*u,.15+.09*u);P.head.localToWorld(_p);drops.put(_p,_q.identity(),_s.setScalar(.017))}};
const zapp=(t,x,y,z)=>{for(let i=0;i<7;i++){const s=Math.floor(t*14)+i*3,a=(hash(s)-.5)*2.4+PI/2,l=.05+.13*hash(s+1);_p.set(x+Math.cos(a)*.02+(hash(s+4)-.5)*.05,y+(hash(s+2)-.5)*.3,z+.12);bolt.put(_p,_q.setFromEuler(_e.set(0,0,a)),_s.set(l,.014,.004))}};
const WOW={eye:1.35,br:1.3,o:.5},JOY={smile:1,br:.9,ang:-.2,o:.45},SLY={ang:.25,smile:.9,br:.3},WORRY={ang:-.55,br:1.1,smile:-.6,eye:1.12};
const fem=(k,po)=>{if(A[k].skirt&&po.foot)for(const f of po.foot){f[2]*=.4;f[1]*=.1}return po};
const dance=(t,p=0)=>{const a=t*7.5+p,s=Math.sin(a);return {y:.05*Math.abs(s),hr:.14*s,side:.07*s,hand:[[-.36,1.35+.25*s,.2],[.36,1.35-.25*s,.2]]}};
const SIT={hip:.17,foot:[[-.16,.02,.62],[.16,.02,.62]]};
const boxes=(k,on,ph,t)=>{const P=A[k];P.r.updateMatrixWorld(true);BX.slice(0,3).forEach((b,i)=>{b.visible=true;_v.set(.025*Math.sin(t*9+i),.98+.31*i+(on?.03*Math.abs(Math.sin(ph)):0),.52);P.r.localToWorld(_v);b.position.copy(_v);b.rotation.set(0,P.r.rotation.y+.07*(i-1),.03*Math.sin(t*9+i))})};
const CAR=[[-.22,.92,.42],[.22,.92,.42]];
let club=0;

function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const p of MINE)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;puffs.begin();drops.begin();bolt.begin();conf.forEach(c=>c.begin());
 club=0;SIGN.visible=true;B1.visible=B2.visible=false;const inR=t<FB||(t>=BACK&&t<JA);RI.visible=inR;YD.visible=t>=FB&&t<BACK;RV.visible=t>=JA;BDOOR.rotation.y=-1.75;SHD.visible=t>=JA&&t<STOP;FSH.visible=false;
 if(inR){club=.8;const sx=X0-.12,ax=X0+.74,z=-1.15;
  if(t<FB){ // ---- 1. burun-burunga
   const c1=L.c1[0],c2=L.c2[0],push=.035*Math.sin(t*7);const u=t-.75;HAT.visible=true;if(u<0){A.said.r.visible=true}else{HAT.position.set(sx-1.9*u,1.75+1.6*u-3.2*u*u,z+.3*u);HAT.rotation.set(u*4,0,u*9);if(HAT.position.y<.05)HAT.visible=false}
   put('said',t,sx+push,z,58,t<c1?{lean:.16,hand:[[-.24,.95,.1],[.24,.95,.1]]}:t<c2?{lean:.17,hand:[[-.24,.97,.1],[.3,1.35+.1*Math.sin(t*14),.34]]}:{lean:.12,hand:[[-.24,.97,.1],[.24,.97,.1]]},t<c2?ANG:{ang:.3,eye:1.15,br:.6,smile:-.4});
   put('abduloh',t,ax+push,z,-58,t<c2?{lean:.16,hand:[[-.24,.97,.1],[.24,.97,.1]]}:{lean:.17,hand:[[-.3,1.35+.1*Math.sin(t*13),.34],[.24,.97,.1]]},t<c2?{ang:.45,br:-.3,smile:.4}:{ang:.4,br:-.2,smile:-1});
   if(u<0){A.said.r.updateMatrixWorld(true);_v.set(0,.17,-.01);A.said.head.localToWorld(_v);HAT.position.copy(_v);HAT.rotation.set(0,PI/2,-.16)}
   if(t<c1||(t>c1+2.2&&t<c2))zapp(t,(sx+ax)/2+push,1.62,z);
   put('aziz',t,X0+.31,-2.35,0,{hand:[[-.14,1.25,.26],[.14,1.25,.26]],hy:.5*Math.sin(t*4)},WORRY);
  }else{ // ---- 3. garov
   const c3=L.c3[0],of=eback(pr(t,20.0,20.4)),sh=eback(pr(t,23.0,SHAKE)),rel=eio(pr(t,24.1,24.5));const pump=t>SHAKE&&t<24.2?.09*Math.sin((t-SHAKE)*16):0;const mv=eio(pr(t,24.35,24.9)),sX=X0-.12-.42*mv,aX=X0+.74+.42*mv,z=-1.15;
   const ah=[lerp(-.24,-.18,of),lerp(.97,1.12+pump,of),lerp(.1,.44,of)],shd=[lerp(.24,.18,sh),lerp(.97,1.12+pump,sh),lerp(.1,.42,sh)];
   put('abduloh',t,aX,z,t<20?-28:-72,{hand:[ah,t<20?[.34,1.35+.07*Math.sin(t*8),.32]:[.24,.97,.1]],lean:.05*of},{...SLY,ang:.3});
   put('said',t,sX,z,t<21.7?lerp(48,72,pr(t,19.8,20.1)):72,{hand:[[-.24,.97,.1],shd],lean:.05*sh,hr:.08*bump(t,20.6,21.6)},t<21.6?{ang:.3,sq:.65,smile:-.4}:{ang:.35,br:.2,smile:.8});
   const q=t>=AZ;put('aziz',t,X0+.3,-2.2,q?20*Math.sin((t-AZ)*2.6):0,{hand:q?[[-.38,1.3+.05*Math.sin(t*9),.2],[.38,1.3+.05*Math.sin(t*9+1),.2]]:[[-.14,1.25,.26],[.14,1.25,.26]],hy:.55*Math.sin(t*(q?2.6:5))},WORRY);BX.slice(0,3).forEach((b,i)=>{b.visible=true;b.position.set(X0+1.0,.16+.313*i,-2.35);b.rotation.set(0,.25+.06*(i-1),0)});
  }
 }else if(t<BACK){ // ---- 2. bolalik
  B1.visible=B2.visible=true;const s=pr(t,SNAP,SNAP+.45),sn=t>=SNAP,ox=sn?0:.16*Math.sin((t-FB)*4.2)*pr(t,FB+.4,FB+1),tr=sn?0:.012*Math.sin(t*60)*pr(t,12.2,SNAP);const fall=eo(s),jump=.35*Math.sin(PI*s);
  const kx=lerp(.72,1.12,fall);const back=Math.cos((t-FB)*4.2);const pull=(d)=>({hip:.76,lean:d*.0-.22-.12*d*back,hand:[[-.13,1.02,.42],[.13,1.02,.42]],foot:[[-.13,0,.22],[.13,0,-.05]]});
  const hs={...SIT,lean:-.05,hand:[[-.2,.62,.36],[.2,.62,.36]],y:jump*.6};const cr=t>SNAP+.9;
  put('kidS',t,K0-kx+ox+tr,0,sn?lerp(90,24,pr(t,SNAP+.4,SNAP+.9)):90,sn?hs:pull(1),sn?(cr?{o:.8+.2*Math.sin(t*20),ang:-.6,br:.9,sq:.45}:WOW):{ang:.5,sq:.6,smile:-1});
  put('kidA',t,K0+kx+ox+tr,0,sn?lerp(-90,-24,pr(t,SNAP+.4,SNAP+.9)):-90,sn?hs:pull(-1),sn?(cr?{o:.8+.2*Math.sin(t*22+1),ang:-.6,br:.9,sq:.45}:WOW):{ang:.5,sq:.6,smile:-1});if(cr){cry(t,'kidS');cry(t,'kidA')}
  B1.position.set(K0-lerp(0,.12,fall)+ox+tr,jump*1.3+lerp(0,.12,fall),lerp(0,-.5,fall));B1.rotation.z=lerp(0,.35,fall)+.03*Math.sin(t*9)*(1-s);B2.position.set(K0+lerp(0,.12,fall)+ox+tr,jump*1.3+lerp(0,.12,fall),lerp(0,-.5,fall));B2.rotation.z=-lerp(0,.35,fall)+.03*Math.sin(t*9)*(1-s);w1.rotation.z=ox*4+(sn?(t-SNAP)*3*Math.exp(-(t-SNAP)):0);w2.rotation.z=ox*4;
  if(sn&&t<SNAP+.7)for(let i=0;i<14;i++){const u=(t-SNAP)/.7,a=i*.45;_p.set(K0+Math.cos(a)*(.2+.7*u),.4+Math.sin(a)*(.15+.5*u),.2);puffs.put(_p,_q.identity(),_s.setScalar(.09*(1-u)+.005),0xffffff)}
 }else if(t<JB){ // ---- 4a. bizniki: raqs + video
  put('guli',t,-3.15,-5.75,180+22*Math.sin(t*3.7),dance(t),{smile:1,br:.8});put('shahzoda',t,-2.15,-5.75,180-22*Math.sin(t*3.7),dance(t,PI),{smile:1,br:.8});const hx=-1.05+.12*Math.sin(t*2);put('hasan',t,hx,-6.35,-66,{hand:[[-.1,1.3,.3],[.14,1.42,.34]],hip:.8,y:.02*Math.sin(t*7)},{smile:.8,sq:.8});hold(CAMR,'hasan',1,[-.02,.08,.08]);
  const w=go(t,JA-.5,JB,[-5.0,-5.0],[-1.7,-4.9]);put('c1',t,w.x,w.z,w.yaw,fem('c1',step(w.ph)),JOY);
 }else if(t<JC){ // 4b. Abduloh: konfetti
  const sh=.09*(bump(t,31.7,31.95)+bump(t,32.9,33.15));put('abduloh',t,-1.6,-15.0,8*Math.sin(t*2),{hand:[[-.36,1.4+.1*Math.sin(t*8),.15],[.2,1.52-sh*2,.3]],y:.04*Math.abs(Math.sin(t*7)),lean:-.05-sh},{smile:1,br:.8});hold(GUN,'abduloh',1,[0,.05,0],[.35,0,-.1]);burst(t,31.7,-1.4,2.0,-14.6,110);burst(t,32.9,-1.4,2.0,-14.6,110);
  [['c2',-2.75,-15.3],['c6',-.5,-15.3],['c5',-3.5,-15.7],['c4',.2,-15.8]].forEach(([k,x,z],i)=>put(k,t,x,z,14*Math.sin(t*3+i),dance(t,i*1.6),JOY));
 }else if(t<JD){ // 4c. Saloh karnay, Aziz yuguradi
  put('saloh',t,-2.0,-5.6,180+14*Math.sin(t*2.4),{hand:[[-.4,1.4+.14*Math.sin(t*12),.25],[.07,1.43,.3]],lean:.06},{smile:.6,br:.9,ang:-.2,o:.6+.3*Math.sin(t*16)});hold(HORN,'saloh',1,[-.03,.04,.02]);put('nodira',t,-3.0,-5.5,180-12,{hand:[[-.24,.95,.1],[.2,1.4+.06*Math.sin(t*7),.36]],hr:.08*Math.sin(t*4)},{smile:1,br:.6});hold(JAR,'nodira',1,[0,.08,.03]);
  put('c3',t,-3.85,-5.75,120,{hand:[[-.2,1.3,.34],[.2,1.3,.34]],y:.05*Math.abs(Math.sin(t*8))},JOY);put('c1',t,-1.05,-5.7,-130,{hand:[[-.2,1.25,.34],[.2,1.25,.34]],y:.05*Math.abs(Math.sin(t*8+1))},JOY);
  const w=go(t,34.9,37.5,[-5.6,-7.0],[1.2,-7.0]);const po=step(w.ph,1);po.hand=CAR;po.lean=.02;put('aziz',t,w.x,w.z,90,po,WORRY);boxes('aziz',1,w.ph,t);
 }else if(t<JE){ // 4d. Aziz raqibnikiga ham keldi
  const i=go(t,JD-.2,38.7,[1.4,-14.4],[-1.0,-14.4]),o=go(t,39.6,40.8,[-1.0,-14.4],[2.0,-14.2]);const w=t<39.6?i:o;const po=w.on?step(w.ph,1):{};po.hand=CAR;po.lean=.02;const lk=t>38.75&&t<39.6;put('aziz',t,w.x,w.z,lk?-20:t<39.6?-90:90,po,lk?WOW:WORRY);boxes('aziz',w.on,w.ph,t);
  put('abduloh',t,-2.3,-14.9,42,{hand:[[-.24,.97,.1],t>38.8?[.4,1.42+.05*Math.sin(t*12),.3]:[.24,.97,.1]],y:.03*Math.abs(Math.sin(t*11)),lean:-.05},{smile:1,br:.6,o:t>38.8?.5:0});[['c6',-3.4,-15.4],['c2',-.2,-15.9]].forEach(([k,x,z],i)=>put(k,t,x,z,10,dance(t,i*2),JOY));
 }else if(t<EMP){ // 4e. klientni tortishadi (velosipeddagidek)
  const p=t>=POP,f=eo(pr(t,POP,POP+.4)),ox=p?0:.17*Math.sin((t-JE)*5.2);const x0=-2.0,z=-7.6,dx=lerp(.78,1.12,f);const sit=(s)=>({...SIT,y:.3*Math.sin(PI*pr(t,POP,POP+.4)),hand:[[-.3,.3,-.15],[.3,.3,-.15]],lean:-.15});const pl=k=>({hip:.8,lean:-.2-.1*k*Math.cos((t-JE)*5.2),hand:[[-.1,1.12,.44],[.1,1.12,.44]],foot:[[-.13,0,.25],[.13,0,-.06]]});
  put('said',t,x0-dx+ox,z,p?lerp(90,150,f):90,p?sit():pl(1),p?WOW:{ang:.5,smile:-1});put('abduloh',t,x0+dx+ox,z,p?lerp(-90,-150,f):-90,p?sit():pl(-1),p?WOW:{ang:.5,smile:-1});
  if(!p)put('c5',t,x0+ox*1.2,z,180,{hand:[[-.5,1.16,.0],[.5,1.16,.0]],hr:-ox*1.6,side:ox*.5,hy:.6*Math.sin((t-JE)*5.2)},{eye:1.35,br:1.3,ang:-.5,o:.5});else{const w=go(t,POP,POP+1.5,[x0,z],[x0-1.6,z-4.4]);put('c5',t,w.x,w.z-.2,w.yaw,{...step(w.ph,1),hand:[[-.4,1.6,.1],[.4,1.6,.1]]},{eye:1.35,br:1.3,ang:-.5,o:.7})}
 }else if(t<EAR){ // ---- 5–6. oxirgi klient
  const late=t>=OYI;const w=go(t,EMP-1,WALK,[-13,-10],[-7,-10]),w2=go(t,WALK,STOP,[-6.4,-10],[-3.6,-10]);const b=t<WALK?w:w2;const v=t>=VEIL,up=eback(pr(t,VEIL,VEIL+.3)),st=t>=STOP&&t<VEIL;
  {const c7=L.c7[0];const ph=b.ph*1.7;const sway=Math.sin(ph);const po=v?{lean:lerp(.3,.05,up),hand:[[-.26,1.0,.12],t>c7?[.26,1.38+.09*Math.sin(t*14),.4]:[.26,1.2,.3]]}:{lean:.3,hp:.12,hr:.05*sway,hand:[[-.16,1.0,.22],[.22,.86,.34+.07*sway*(b.on?1:0)]]};if(b.on)Object.assign(po,{foot:[[-.1,0,.05*sway],[.1,0,-.05*sway]],y:.012*Math.abs(sway)});
   put('oyi',t,b.x,-10,90,po,v?{ang:.55,br:-.4,smile:-1,eye:1.15}:{sq:.4,smile:-.2});hold(CANE,'oyi',v&&t>c7?1:1,[0,0,0],v&&t>c7?[-.9+.3*Math.sin(t*14),0,0]:[-.05,0,0]);
   if(!v){A.oyi.r.updateMatrixWorld(true);SHW.visible=true;A.oyi.head.getWorldPosition(SHW.position);A.oyi.head.getWorldQuaternion(SHW.quaternion);SHW.scale.setScalar(1.36)}else{const u=t-VEIL;if(u<1.1){SHW.visible=true;SHW.scale.setScalar(1.36);SHW.position.set(b.x-.9*u,1.65+2.6*u-3.6*u*u,-10-.9*u);SHW.rotation.set(u*5,PI/2,u*4)}}}
  if(late)A.oyi.r.visible=CANE.visible=false;if(!late){const e=eback(pr(t,WALK+.1,WALK+.6)),call=t>=L.c6[0]-.15&&t<CALL+2.6;const lean=t<CALL?.02:.14;
   put('said',t,-1.85,-7.55,-96,{hand:[[-.14,1.22,.28],[.14,1.22,.28]],lean},t>VEIL?WOW:{eye:1.25,br:1.1,smile:-.2});put('saloh',t,-2.45,-8.2,-96,call?{hand:[[-.36,1.5+.12*Math.sin(t*13),.3],[.36,1.5+.12*Math.sin(t*13+1),.3]],lean:.18,y:.04*Math.abs(Math.sin(t*9))}:{hand:[[-.2,1.0,.2],[.2,1.0,.2]],lean},t>VEIL?WOW:call?{smile:1,br:1,ang:-.4}:{eye:1.2,br:1,smile:.1});put('guli',t,-1.75,-8.75,-96,{hand:[[-.08,1.28,.28],[.08,1.28,.28]]},t>VEIL?WOW:{eye:1.2,br:1,smile:.3});
   put('abduloh',t,-1.9,-12.1,-88,{hand:[[-.24,.97,.1],[.36,1.35+.08*Math.sin(t*7),.34]],lean},t>VEIL?WOW:{smile:.8,br:.6});put('c6',t,-2.6,-12.4,-88,{hand:[[-.14,1.2,.28],[.14,1.2,.28]]},WOW);put('c2',t,-1.7,-12.75,-88,{hand:[[-.2,1.0,.2],[.2,1.0,.2]]},WOW);
  }else{const j=.14*bump(t,57.15,57.5),sh=eio(pr(t,58.2,58.7));[['said',-9.58,1],['abduloh',-10.42,-1]].forEach(([k,z,s],i)=>put(k,t,-1.2,z,-90,{y:j,hip:lerp(.88,.72,sh),hp:.2*sh,hr:.06*s*Math.sin(t*22)*sh,hand:t<58.2?[[-.36,1.45,.2],[.36,1.45,.2]]:[[-.09,1.2-.1*sh,.28],[.09,1.2-.1*sh,.28]]},t<58.2?{eye:1.5,br:1.5,smile:-.7}:{eye:1.3,br:1.1,ang:-.7,smile:-.8}))}
 }else if(t<FAR){ // ---- 7a. quloqdan ushlab
  const w=go(t,EAR-1.2,FAR+1.2,[2.4,-7.6],[-5.0,-7.6]),ph=w.ph*1.3,q=Math.sin(ph);put('oyi',t,w.x,w.z,-90,{hand:[[-.4,1.42,-.34],[.4,1.42,-.42]],lean:.12,hy:-.7,foot:[[-.1,.02,.08*q],[.1,.02,-.08*q]],y:.02*Math.abs(q)},{ang:.5,br:-.3,smile:-.8});
  [['said',.45,0],['abduloh',-.45,1.4]].forEach(([k,dz,p])=>{const po=step(ph*1.1+p);Object.assign(po,{lean:.5,hip:.74,hr:.12*Math.sin(t*9+p),hp:-.3,hy:-.75,hand:[[-.36,1.05+.15*Math.sin(t*15+p),.5],[.36,1.05+.15*Math.sin(t*15+p+2),.5]]});put(k,t,w.x+(p?.8:1.25),w.z+dz,-90,po,{ang:-.7,br:1,sq:.55,o:.55+.2*Math.sin(t*11+p)})});cry(t,'said');cry(t,'abduloh');
  [['saloh',-2.7],['nodira',-3.4]].forEach(([k,x])=>put(k,t,x,-3.45,180,{hand:[[-.1,1.35,.26],[.1,1.35,.26]],hy:.2*Math.sin(t*2)},WOW));
 }else{ // ---- 7b. Farida
  const c=L.c10[0],g=pr(t,GLS-.3,GLS),gl=t>=GLS;const r=eback(pr(t,FAR+.25,FAR+.7));put('farida',t,-2.2,-5.75,180,gl&&t>GLS+.2?{hand:[[-.36,1.4,.22],[.36,1.4,.22]],hr:.07*Math.sin(t*6)}:{hand:[[lerp(-.24,-.34,r),lerp(.95,1.42,r),lerp(.1,.3,r)],[lerp(.24,.34,r),lerp(.95,1.42,r),lerp(.1,.3,r)]],hy:.3*Math.sin((t-FAR)*2.2)*(t<c+1.4?1:.2),hr:t>c+1.5?.08:0},t<c+1.5?{br:.9,smile:.5,eye:1.12}:{ang:.15,br:.7,smile:1});
  const sw=.35*Math.sin(t*8);hold(KY1,'farida',0,[0,-.06,.05],[0,0,sw]);hold(KY2,'farida',1,[0,-.06,.05],[0,0,-sw]);FSH.visible=g>0;FSH.position.y=.6*(1-eio(g));
  const cp=Math.abs(Math.sin(t*12));[['saloh',-3.05,-5.0,172],['guli',-1.35,-5.0,188],['shahzoda',-.75,-5.2,196],['nodira',-3.65,-5.2,165]].forEach(([k,x,z,y],i)=>put(k,t,x,z,y,gl?{hand:[[-.05-.12*cp,1.25,.34],[.05+.12*cp,1.25,.34]]}:{hand:[[-.14,1.25,.27],[.14,1.25,.27]],hy:(x>-2.2?1:-1)*.35},gl?JOY:WOW));if(gl)burst(t,GLS+.1,-2.2,2.0,-5.6,110)}
 DOOR.rotation.y=0;SIGN.rotation.set(0,PI,0);puffs.end();drops.end();bolt.end();conf.forEach(c=>c.end());return SHOT.at(t)}

// ---------- kameralar ----------
const SHOT=shots(),sh=SHOT.sh,x=v=>X0+v,k=v=>K0+v;
sh(0,1.5,[x(.31),1.5,-1.15],[-3,3],0,[1.6,1.42],{cl:1});
sh(1.5,4.5,[[x(.25),1.45,-1.2],[x(.2),1.48,-1.2]],[-8,-14],1,[1.8,1.6],{cl:1});
sh(4.5,FB,[[x(.35),1.45,-1.2],[x(.42),1.5,-1.2]],[8,14],1,[1.8,1.55],{cl:1});
sh(FB,SNAP-.9,[k(0),1.0,0],[-6,6],4,[2.75,2.4]);
sh(SNAP-.9,SNAP+.75,[k(0),.9,0],[0,0],4,[2.2,3.0]);
sh(SNAP+.75,BACK,[k(0),.95,.1],[0,0],4,[3.0,2.85]);
sh(BACK,19.9,[[x(.48),1.45,-1.2],[x(.55),1.5,-1.2]],[-14,-8],0,[1.6,1.35],{cl:1});
sh(19.9,AZ,[[x(.31),1.35,-1.2],[x(.31),1.35,-1.2]],[0,-4],1,[1.95,1.7],{cl:1});
sh(AZ,JA,[[x(.4),1.4,-2],[x(.35),1.5,-2.1]],[10,4],2,[2.0,1.4],{cl:1});
sh(JA,JB,[[-2.2,1.35,-5.8],[-2.2,1.35,-5.8]],[186,174],2,[3.5,3.2],{out:1});
sh(JB,JC,[-1.6,1.6,-15],[-5,6],0,[3.6,3.9]);
sh(JC,JD,[[-2.5,1.35,-5.9],[-2.2,1.35,-5.9]],[176,184],2,[3.5,3.3],{out:1});
sh(JD,JE,[-1.5,1.45,-14.8],[4,-4],1,[3.6,3.3]);
sh(JE,EMP,[-2.0,1.15,-7.6],[177,183],2,[3.1,2.9],{out:1});
sh(EMP,CALL,[[-3.2,1.35,-10.25],[-4.2,1.3,-10.3]],[90,90],4,[6.6,6.0],{far:1});
sh(CALL,WALK,[-2.2,1.42,-8.15],[-92,-88],1,[2.1,1.8],{cl:1});
sh(WALK,STOP-.1,[[-5.9,1.1,-10],[-3.7,1.15,-10]],[82,88],2,[2.1,1.8],{cl:1});
sh(STOP-.1,OYI,[[-3.6,1.2,-10],[-3.55,1.4,-10]],[88,90],0,[1.8,1.15],{cl:1});
sh(OYI,EAR,[-1.2,1.4,-10],[-90,-90],1,[1.9,1.65],{cl:1});
sh(EAR,FAR,[[1.25,1.2,-7.6],[-2.85,1.2,-7.6]],[166,172],5,[2.75,2.75],{out:1});
sh(FAR,GLS-.4,[[-2.2,1.4,-5.75],[-2.2,1.48,-5.75]],[184,180],0,[2.0,1.45],{out:1,cl:1});
sh(GLS-.4,TOTAL+1,[[-2.2,1.5,-5.75],[-2.2,1.35,-5.7]],[180,180],1,[1.5,3.7],{out:1,cl:1});
const SHK=[[SNAP,.5,.04],[SHAKE,.6,.02],[31.7,.3,.03],[32.9,.3,.03],[POP,.4,.03],[STOP,.35,.03],[L.c7[0]+.2,1.4,.02],[57.2,.6,.03],[GLS,.2,.02]];

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("menga velosipedimni ikkala kelishdik qayerga bizga yana oyi menmi".split(' '));
const {caption,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
const pp=(t,a,b)=>pr(t,a,a+.25)*(1-pr(t,b-.15,b));
const SC=[[28.3,0],[31.0,10],[34.4,18],[37.4,25],[40.6,40],[43.2,49],[99,49]],score=t=>{for(let i=1;i<SC.length;i++)if(t<SC[i][0]){const a=SC[i-1],b=SC[i];return Math.floor(lerp(a[1],b[1],pr(t,a[0],b[0])))}return 49};
function overlay(t){g2.drawImage(R.domElement,0,0);
 if(t>=FB&&t<BACK){const g=g2.createRadialGradient(W/2,H/2,W*.42,W/2,H/2,H*.62);g.addColorStop(0,'rgba(255,214,140,.10)');g.addColorStop(1,'rgba(120,70,20,.62)');g2.fillStyle=g;g2.fillRect(0,0,W,H)}
 if(t<1.45)badge("DO'KON • 5-QISM",W*.5,H*.2,1-pr(t,1.3,1.45),'#f27a9b','#fff',76);
 if(t>FB+.2&&t<11.4)badge('25 YIL OLDIN...',W*.5,H*.2,pp(t,FB+.2,11.4),'#ffe9c0','#6b3a12',76);
 if(t>SNAP&&t<14.3)badge('QARS!',W*.5,H*.2,pp(t,SNAP,14.3),'#e0302a','#fff',110);
 if(t>JA&&t<EMP)badge(`AKA ${score(t)} : ${score(t-.22)} UKA`,W*.5,H*.2,pp(t,JA+.1,EMP),'#121a24','#ffd23f',88);
 if(t>EMP+.2&&t<CALL)badge('1 DAQIQA QOLDI!',W*.5,H*.2,pp(t,EMP+.2,CALL),'#e0302a','#fff',78);
 if(t>68.0)badge('DAVOMI 6-QISMDA...',W*.5,H*.2,pr(t,68,68.35),'#ffd23f','#121a24',78);
 else caption(t)}
const _cc=new THREE.Color();
window.renderAt=t=>{const s=update(t);const c=shotCam(t,s,SHK);if(s.out)RV.visible=false;ENDS.visible=t>=EMP&&t<EAR;sky.position.copy(cam.position);sun.target.position.copy(c);sun.position.copy(c).add(s.out?V(7,14,-20):t>=EMP&&t<EAR?V(Math.sin(s.az[0]*RAD)*14,15,8):V(6,20,14));
 sun.intensity=s.out?1.6:2;hemi.intensity=1.45;hemi.color.set(0xfff6ee);if(club)hemi.color.lerp(_cc.setHSL((t*.12)%1,.8,.7),.35*club);for(const [m,c0] of neon)m.color.copy(c0).multiplyScalar(.82+.18*Math.sin(t*7+c0.r*5));
 sir[0].scale.setScalar(.3);sir[1].scale.setScalar(.3);pct.rotation.z=.12*Math.sin(t*5);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.5,TOTAL);let fl=0;for(const q of[FB,BACK])if(Math.abs(t-q)<.25)fl=Math.max(fl,.95*(1-Math.abs(t-q)/.25));if(t>=OYI+.45&&t<OYI+.65)fl=.5*(1-pr(t,OYI+.45,OYI+.65));post.uniforms.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=update(t);shotCam(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
