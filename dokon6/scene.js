// «Do'kon» 6-qism: «Yangi hojayin». Umumiy dunyo ../dokon/world.js; raqib do'kon ichi x=X0 atrofida.
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,ctex,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,shadowAll,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
import {addClients,addAbduloh,addInspector,rivalRoom,rival,A,ANG,BX,DOOR,FS,H,L,M,PI,PROPS,R,RAD,S,SIGN,SP,W,cam,sun,hemi,sky,go,hold,puffs,put,steam,step,text,shots,shotCam} from '../dokon/world.js';
window.TOTAL=TOTAL;addClients();const {black,goldM,mkSh,SHD,SHD2}=addAbduloh();const FOLD=addInspector();
const X0=40,TEA=4.0,FOOT=6.1,RULE=8,ROLL=8.5,CLO=10.1,PHN=13.6,WAIT=15.8,SNEAK=18,GIVE=20.6,SAY=23.7,MOP=25.9,TRICK=28.3,LOOK=32.4,RUN=35,STR=37.6,EMP=41,TEAN=43.4,TWO=47.6,RIV=49.2,TURN=52,ANS=55.2,KN=58.2,DR=59.7,OPEN=60.5,INS=61.2,LAST=64,PUTG=64.7,PUT2=65.8,END=68.2;
const TX=2.6,TZ=-1.9;   // taxt o'rni
// ---------- rekvizitlar ----------
const own=[],G=()=>{const g=grp();own.push(g);return g};
const TH=grp(TX,0,TZ);{const v=toon({color:0xb0203f}),d=toon({color:0x7a1530});box(1.35,.14,1.25,d,0,.07,.12,TH);box(1.37,.03,1.27,goldM,0,.14,.12,TH);rbox(.86,.36,.7,.05,goldM,0,.32,0,TH);rbox(.72,.14,.64,.05,v,0,.55,.05,TH);rbox(.92,1.55,.16,.07,goldM,0,1.05,-.36,TH);rbox(.76,1.36,.12,.06,v,0,1.05,-.31,TH);
 for(const s of[-1,1]){rbox(.13,.13,.66,.05,goldM,s*.44,.86,.0,TH);box(.08,.4,.08,goldM,s*.44,.66,.24,TH);mesh(SPHs,goldM,s*.44,.86,.35,TH).scale.setScalar(.085);mesh(SPHs,goldM,s*.4,1.88,-.36,TH).scale.setScalar(.085)}
 for(let i=0;i<5;i++){const h=.2+.12*(2-Math.abs(i-2)),c=mesh(new THREE.ConeGeometry(.075,h,4),goldM,-.28+i*.14,1.82+h/2,-.36,TH);mesh(SPHs,M.pink,-.28+i*.14,1.84+h,-.36,TH).scale.setScalar(.034)}}shadowAll(TH);
const STOOL=G();mesh(CYLc,M.woodD,0,.25,0,STOOL).scale.set(.2,.5,.2);mesh(CYLc,M.pink,0,.5,0,STOOL).scale.set(.25,.07,.25);
const TBL=G();mesh(CYLc,M.wood,0,.68,0,TBL).scale.set(.28,.05,.28);mesh(CYLc,M.woodD,0,.34,0,TBL).scale.set(.04,.66,.04);mesh(CYLc,M.woodD,0,.02,0,TBL).scale.set(.18,.04,.18);
const potM=toon({color:0x2a5ab8});const mkPot=()=>{const g=G();mesh(SPH,potM,0,0,0,g).scale.set(.125,.11,.125);mesh(SPHs,M.white,0,.0,.0,g).scale.set(.128,.03,.128);mesh(CYL,potM,0,.09,0,g).scale.set(.06,.03,.06);mesh(SPHs,goldM,0,.14,0,g).scale.setScalar(.022);const n=mesh(CYLc,potM,-.15,.03,0,g);n.scale.set(.022,.16,.022);n.rotation.z=.8;const h=mesh(new THREE.TorusGeometry(.06,.014,8,18,PI),potM,.115,.0,0,g);h.rotation.z=-PI/2;return g},POT=mkPot(),POT2=mkPot();
const mkCup=()=>{const g=G();mesh(new THREE.CylinderGeometry(.068,.036,.066,18,1,true),toon({color:0xffffff,side:DS}),0,0,0,g);mesh(CYLc,potM,0,-.012,0,g).scale.set(.057,.012,.057);mesh(CYLc,toon({color:0xb8742a}),0,.018,0,g).scale.set(.057,.006,.057);return g},CUP=mkCup(),CUP2=mkCup();
const FAN=G();{const f=toon({color:0xf27a9b,side:DS}),f2=toon({color:0xffe9f0,side:DS});for(let i=0;i<7;i++){const a=(i-3)*.33,k=mesh(SPH,i%2?f2:f,Math.sin(a)*.34,.5+Math.cos(a)*.24,(i%2)*.014,FAN);k.scale.set(.085,.27,.014);k.rotation.z=-a}const s=mesh(CYLc,goldM,0,.12,0,FAN);s.scale.set(.018,.56,.018)}
const mkBroom=(mop)=>{const g=G();const s=mesh(CYLc,M.wood,0,0,0,g);s.scale.set(.02,1.25,.02);if(mop){mesh(CYLc,M.teal,0,-.62,0,g).scale.set(.08,.06,.08);for(let i=0;i<10;i++){const a=i*.63,k=mesh(SPHs,M.white,Math.cos(a)*.08,-.71,Math.sin(a)*.08,g);k.scale.set(.036,.1,.036);k.rotation.set(Math.sin(a)*-.5,0,Math.cos(a)*.5)}}else{box(.12,.06,.07,toon({color:0xe0302a}),0,-.6,0,g);const b=mesh(new THREE.CylinderGeometry(.08,.17,.24,10),toon({color:0xe9c25a}),0,-.74,0,g);b.scale.z=.45}return g},BROOM=mkBroom(0),MOPP=mkBroom(1);
const APH=G();{const m=toon({color:0xf27a9b,side:DS});rbox(.3,.34,.025,.012,m,0,-.15,0,APH);for(let i=0;i<5;i++)mesh(SPHs,M.white,-.13+i*.065,-.33,0,APH).scale.setScalar(.036)}
const apron=k=>{const P=A[k],m=toon({color:0xf27a9b,side:DS});const a=mesh(new THREE.CylinderGeometry(.215,.285,.5,18,1,true,-.95,1.9),m,0,0,0,P.r);const b=rbox(.23,.24,.02,.02,m,0,.36,.165,P.r);const h=mesh(SPHs,M.white,0,0,.012,b);h.scale.set(.045,.045,.01);const fr=[...Array(9)].map((_,i)=>{const q=-.9+i*.225;return mesh(SPHs,M.white,Math.sin(q)*.285,-.26,Math.cos(q)*.285,a)});fr.forEach(f=>f.scale.setScalar(.042));shadowAll(a);shadowAll(b);return(on,hip=.88,lean=0)=>{a.visible=b.visible=on;a.position.set(0,hip-.17,.012);_q.setFromEuler(_e.set(lean,0,0));b.position.set(0,.27,.168).applyQuaternion(_q).add(_v.set(0,hip,0));b.quaternion.copy(_q)}},AP1=apron('said'),AP2=apron('abduloh');
const ears=k=>[-1,1].map(s=>{const m=mesh(SPHs,toon({color:0xf0402a}),s*.155,0,0,A[k].head);m.scale.set(.03,.052,.036);return m}),EAR=[...ears('said'),...ears('abduloh')];
const PHS=[...Array(6)].map((_,i)=>{const g=G();rbox(.11,.2,.02,.01,toon({color:[0x2b2d38,0xe0507a,0x3a7ad0,0xffd23f,0x7a4fb0,0x3c9a5f][i]}),0,0,0,g);box(.09,.17,.006,M.screen,0,0,-.013,g);for(let k=0;k<2;k++)mesh(SPHs,M.dark,-.03,.06-.035*k,.011,g).scale.setScalar(.011);return g});
const money=ctex(256,128,(g,w,h)=>{g.fillStyle='#4aa85a';g.fillRect(0,0,w,h);g.strokeStyle='#dff5d8';g.lineWidth=9;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#dff5d8';g.font='62px Russo';g.textAlign='center';g.textBaseline='middle';g.fillText('100',w/2,h/2)}),monM=toon({map:money,side:DS});
const CASH=G();for(let i=0;i<6;i++){const a=(i-2.5)*.27,m=mesh(new THREE.PlaneGeometry(.17,.34),monM,Math.sin(a)*.2,Math.cos(a)*.2,i*.004,CASH);m.geometry=new THREE.PlaneGeometry(.34,.17);m.rotation.z=PI/2-a}
const bills=new Inst(new THREE.PlaneGeometry(.26,.13),monM,40);
const LAP=['farida','nodira'].map(k=>{const m=mesh(SPH,A[k].skirt.material,0,0,0,A[k].r);m.scale.set(.21,.12,.3);m.castShadow=true;return m});
// uzun qoidalar qog'ozi
const RW=.52,RN=40,paperT=ctex(256,1024,(g,w,h)=>{g.fillStyle='#fff7e2';g.fillRect(0,0,w,h);g.fillStyle='#8a1f3a';g.textAlign='center';g.font='40px Russo';g.fillText('QOIDALAR',w/2,58);g.fillStyle='#4a4660';for(let i=0;i<20;i++){g.font='28px Russo';g.textAlign='left';g.fillText((i+1)+'.',14,112+i*46);g.fillRect(58,94+i*46,90+hash(i)*90,11)}});
const pg=new THREE.PlaneGeometry(RW,1,1,RN),PAPER=mesh(pg,toon({map:paperT,side:DS}),0,0,0);const ROLLM=G();{const c=mesh(CYLc,toon({color:0xfff0cf}),0,0,0,ROLLM);c.rotation.z=PI/2;c.scale.set(.09,RW,.09);for(const s of[-1,1]){const k=mesh(CYLc,goldM,s*.29,0,0,ROLLM);k.rotation.z=PI/2;k.scale.set(.035,.06,.035)}}
// yo'l: qo'l balandligidan tizzadan oshib polga, keyin kamera tomonga
const PTH=[[1.36,.42],[1.02,.56],[.72,.82],[.2,.9],[.17,1.0],[.165,2.0],[.012,2.12],[.012,5.6]];const PL=[0];for(let i=1;i<PTH.length;i++)PL.push(PL[i-1]+Math.hypot(PTH[i][0]-PTH[i-1][0],PTH[i][1]-PTH[i-1][1]));
const at=(s)=>{for(let i=1;i<PTH.length;i++)if(s<=PL[i]||i==PTH.length-1){const u=pr(s,PL[i-1],PL[i]);return [lerp(PTH[i-1][0],PTH[i][0],u),lerp(PTH[i-1][1],PTH[i][1],u)]}};
function paper(len){PAPER.visible=true;const p=pg.attributes.position,uv=pg.attributes.uv;for(let i=0;i<=RN;i++){const s=len*i/RN,[y,z]=at(s);for(let k=0;k<2;k++){p.setXYZ(i*2+k,(k?1:-1)*RW/2,y,z);uv.setXY(i*2+k,k,1-s/2.1+.0)}}p.needsUpdate=uv.needsUpdate=true;pg.computeVertexNormals();PAPER.position.set(TX,0,TZ);const[y,z]=at(len);if(len<PL[7]-.05){ROLLM.visible=true;ROLLM.position.set(TX,y+.08,TZ+z);ROLLM.rotation.x=len*9}}
paperT.wrapT=THREE.RepeatWrapping;
// quruq o't dumalog'i
const TUMB=G();{const m=toon({color:0xb98a4a});for(let i=0;i<9;i++){const r=mesh(new THREE.TorusGeometry(.2+.04*hash(i),.011,5,18),m,0,0,0,TUMB);r.rotation.set(hash(i+3)*6,hash(i+5)*6,0)}}
own.push(FOLD);own.forEach(shadowAll);
const FSH=mkSh(A.farida.head),SSH=mkSh(A.said.head);shadowAll(FSH);shadowAll(SSH);
const {RV,sir,pct}=rival(basic({color:0xfff0b8}));const {RI,neon,BDOOR}=rivalRoom(X0,black,goldM);
const RSIGN=RI.children.find(o=>o.isMesh&&Math.abs(o.position.y-3.12)<.01);const ENDS=grp();for(const s of[-1,1])[0xe8b98a,0x9fc3c9,0xd98f7a,0xe6d08e].forEach((c,i)=>{const h=5+hash(i+s*3+9)*4;box(4,h,6,toon({color:c}),s*34,h/2,-20+i*6.6,ENDS);for(let k=0;k<4;k++)box(.1,1.2,1,M.teal,s*31.95,1.8+(k>1?2.2:0),-21.2+i*6.6+(k%2)*2.4,ENDS)});
// ---------- effektlar, pozalar ----------
const conf=[0xf27a9b,0xffd23f,0x4ac0c0].map(c=>new Inst(new THREE.BoxGeometry(.085,.055,.004),toon({color:c}),80));const drops=new Inst(new THREE.SphereGeometry(1,8,6),toon({color:0x7fd0ff}),40),teaI=new Inst(new THREE.SphereGeometry(1,8,6),toon({color:0xc8842a}),30);
function burst(t,t0,x,y,z,n=90){for(let i=0;i<n;i++){const a=t-t0;if(a<0||a>2.6)continue;const vx=(hash(i+t0)-.5)*3.2,vz=(hash(i+2)-.5)*2,vy=2.6+2.2*hash(i+1),k=1-Math.exp(-2*a);_p.set(x+vx*k*.6,y+vy*k*.62-.55*a*a,z+vz*k*.6);if(_p.y<.03)continue;conf[i%3].put(_p,_q.setFromEuler(_e.set(a*8+i,a*6,i)),_s.setScalar(1.5))}}
const sweat=(t,k)=>{const P=A[k];P.r.updateMatrixWorld(true);for(let i=0;i<8;i++){const u=(t*1.4+i/8)%1,s=i%2?1:-1;_p.set(s*(.13+.24*u),.14+.3*u-.7*u*u,.08);P.head.localToWorld(_p);drops.put(_p,_q.identity(),_s.setScalar(.017))}};
const dust=(t,a,x,z,n=16)=>{for(let i=0;i<n;i++){const u=(t-a-i*.03)/1.3;if(u<0||u>1)continue;_p.set(x+(hash(i)-.5)*3.4+u*.4*(hash(i+4)-.5),.12+u*(.5+.6*hash(i+1)),z+(hash(i+2)-.5)*1.1);puffs.put(_p,_q.identity(),_s.setScalar((.09+.17*hash(i+6))*Math.sin(PI*Math.min(1,u+.08))),0xf4e6d8)}};
const WOW={eye:1.35,br:1.3,o:.5},JOY={smile:1,br:.9,ang:-.2,o:.45},SLY={ang:.25,smile:.9,br:.3},WORRY={ang:-.55,br:1.1,smile:-.6,eye:1.12},BOSS={ang:.18,br:.6,smile:1},CALM={sq:.62,smile:.5,br:.1};
const seat=(k,t,x,z,yaw,po,f)=>{const hp=k=='farida'?.62:.55;const P=put(k,t,x,z,yaw,{hip:hp,foot:[[-.1,.0,.42],[.1,.0,.42]],...po},f);const i=k=='farida'?0:1;LAP[i].visible=true;LAP[i].position.set(0,hp+.02,.19);P.skirt.position.z=.3;P.skirt.position.y=(hp+.04)/2;P.skirt.scale.set(.95,hp,.78);if(P.apron)P.apron.visible=false;P.leg.forEach(l=>l.u.visible=l.l.visible=false);return P};
const throne=(t,po,f)=>{TH.visible=true;seat('farida',t,TX,TZ+.02,0,{y:.14,...po},f);FSH.visible=true;FSH.position.y=0};
const ARMS=[[-.44,.8,.3],[.44,.8,.3]];
const tea=(t,x,z,yaw,o={},f=CALM)=>{const s=o.sip||0;STOOL.visible=TBL.visible=POT2.visible=true;STOOL.position.set(x,0,z);TBL.position.set(x+.5,0,z+.12);POT2.position.set(x+.5,.81,z+.12);seat('nodira',t,x,z,yaw,{hand:[[-.17,.72,.36],[lerp(.17,.05,s),lerp(.88,1.13,s),lerp(.36,.3,s)]],hp:-.12*s,...o},f);hold(CUP2,'nodira',1,[-.03,.05,.03],[-.5*s,0,0]);for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;_p.copy(CUP2.position).add(V(.03*Math.sin(u*7+i),.05+.24*u,0));puffs.put(_p,_q.identity(),_s.setScalar(.018*Math.sin(PI*u)+.001),0xffffff)}};
const phone=(k,i,t,x,z,yaw,f={},po={})=>{put(k,t,x,z,yaw,{hand:[[-.07,1.2+.006*Math.sin(t*19+i),.33],[.09,1.19+.01*Math.sin(t*23+i),.33]],hp:.2,hr:.06*Math.sin(t*2+i),lean:.04,...po},{smile:.8,sq:.8,br:.3,...f});hold(PHS[i],k,0,[.07,.045,.04],[-.5,0,0])};
const broomHold=(o,k,rz=0,rx=.15)=>{hold(o,k,1,[-.0,0,.0],[rx,0,rz]);A[k].r.updateMatrixWorld(true);};
const BRH=[[-.08,1.12,.32],[.1,.92,.34]];
const boxes=(k,on,ph,t)=>{const P=A[k];P.r.updateMatrixWorld(true);BX.slice(0,3).forEach((b,i)=>{b.visible=true;_v.set(.03*Math.sin(t*11+i),.98+.31*i+(on?.04*Math.abs(Math.sin(ph)):0),.52);P.r.localToWorld(_v);b.position.copy(_v);b.rotation.set(0,P.r.rotation.y+.09*(i-1),.05*Math.sin(t*11+i))})};
const CAR=[[-.22,.92,.42],[.22,.92,.42]];
const fem=(k,po)=>{if(A[k].skirt&&po.foot)for(const f of po.foot){f[2]*=.5;f[1]*=.2}return po};
const wp=(k,x,y,z)=>{A[k].r.updateMatrixWorld(true);return A[k].head.localToWorld(new THREE.Vector3(x,y,z))};
let club=0;

function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const p of own)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;LAP.forEach(m=>m.visible=false);A.nodira.apron.visible=true;for(const k of['farida','nodira']){A[k].skirt.position.z=0;A[k].leg.forEach(l=>l.u.visible=l.l.visible=true)}
 puffs.begin();drops.begin();teaI.begin();bills.begin();conf.forEach(c=>c.begin());
 PAPER.visible=TH.visible=SHD2.visible=false;FSH.visible=SSH.visible=false;SHD.visible=true;AP1(false);AP2(false);EAR.forEach(e=>e.visible=t>=SNEAK&&t<TRICK);club=0;let door=0;SIGN.visible=true;const inR=t>=RIV&&t<KN;RI.visible=inR;RV.visible=!inR;BDOOR.rotation.y=0;
 if(t<RULE){ // ---- 1. taxt
  const c=L.far1[0],u=pr(t,0,.5);const men=t>c+1.85&&t<TEA,sip=eio(pr(t,5.1,5.5))*(1-eio(pr(t,6.0,6.3)));const grab=eio(pr(t,4.6,5.0));
  throne(t,{hand:t<c?[ARMS[0],[.44,.8,.3]]:t<TEA?[ARMS[0],men?[.12,1.02,.3]:[.4,1.12+.07*Math.sin(t*9),.36]]:[ARMS[0],[lerp(.44,.06,Math.max(grab*.3,sip)),lerp(.8,sip>0?lerp(.95,1.2,sip):.95,grab),.34]],hp:men?-.14:-.1*sip,hy:t<TEA?.12*Math.sin(t*2):0},men?{...BOSS,smile:1}:BOSS);
  if(grab>.5)hold(CUP,'farida',1,[-.03,.05,.03],[-.5*sip,0,0]);
  put('guli',t,1.48,-2.15,46,{hand:[[-.02,1.2,.36],[.12,1.02+.05*Math.sin(t*6),.36]],hr:.05*Math.sin(t*6)},{smile:.9,br:.7});hold(FAN,'guli',1,[0,0,.02],[.45+.42*Math.sin(t*6),.2,-.35]);
  const pour=pr(t,2.9,3.3)*(1-pr(t,4.25,4.5));put('saloh',t,3.6,-1.95,-44,{lean:.12,hand:[t<4.7?[-.16,1.02,.4]:[-.24,.95,.1],[.18,1.24+.12*pour,.38]]},{smile:.9,br:.7,sq:.85});hold(POT,'saloh',1,[-.06,.04,.04],[0,0,.55*pour]);if(grab<=.5)hold(CUP,'saloh',0,[0,.06,.04]);
  if(pour>.9){for(let i=0;i<16;i++){const q=(t*3+i/16)%1;_p.set(-.02-.075*q,1.37-.27*q*q-.02*q,.42);A.saloh.r.localToWorld(_p);teaI.put(_p,_q.identity(),_s.setScalar(.013))}}
  tea(t,4.55,-2.3,-12,{sip:bump(t,1.2,2.4)});
  if(t>=TEA+1){const w=go(t,5.0,FOOT+.3,[5.6,-.55],[3.55,-.75]);const dn=eio(pr(t,FOOT+.3,FOOT+.75));put('aziz',t,w.x,w.z,lerp(-90,-100,dn),{...(w.on?step(w.ph):{}),hand:CAR.map(h=>[h[0],h[1]-.35*dn,h[2]]),lean:.35*dn,hip:.88-.12*dn},WORRY);const b=BX[0];b.visible=true;_v.set(0,lerp(.98,.62,dn),.5);A.aziz.r.updateMatrixWorld(true);A.aziz.r.localToWorld(_v);const sl=eio(pr(t,FOOT+.7,FOOT+1.05));b.position.set(lerp(_v.x,TX,sl),lerp(_v.y,.155,Math.max(sl,0)),lerp(_v.z,TZ+1.0,sl));b.rotation.set(0,lerp(-1.4,0,sl),0)}
  burst(t,.15,TX,2.0,TZ+.3,100);if(men)burst(t,c+1.9,TX,2.1,TZ+.2,90);
 }else if(t<PHN){ // ---- 2a. qoidalar
  const r=eo(pr(t,ROLL,10.0));const c=L.far2[0];throne(t,{hand:[[-.25,1.24,.42],[.25,1.24+(t>c?.03*Math.sin(t*9):0),.42]],hp:t<CLO?.14:-.02,hy:t>CLO?.14*Math.sin(t*3):0},BOSS);paper(lerp(.35,6.05,r));
  put('guli',t,1.55,-2.25,38,{hand:[[-.1,1.25,.27],[.1,1.25,.27]],hp:.12*(1-pr(t,10,10.4))},t>c+2.2?JOY:WOW);put('saloh',t,3.65,-2.1,-38,{hand:[[-.2,1.0,.2],[.2,1.0,.2]],hp:.12*(1-pr(t,10,10.4))},t>c+2.2?JOY:WOW);tea(t,4.55,-2.3,-12,{sip:0});
 }else if(t<SNEAK){ // ---- 2b. hamma telefonda, klientlar kutadi
  phone('saloh',0,t,-2.85,-2.35,14);phone('guli',1,t,-2.05,-2.45,6);phone('shahzoda',2,t,-1.2,-2.45,-6);phone('hasan',3,t,-.35,-2.35,-14,{},{hand:[[-.07,1.12,.33],[.09,1.11,.33]]});
  if(t>=WAIT){const y=pr(t,16.7,17.0)*(1-pr(t,17.7,17.95));put('c1',t,-1.3,-1.55,-140,{hand:[[-.2,1.0,.2],[.1+.2*Math.sin(t*11),1.45,.42]]},{ang:-.4,br:1,smile:-.4,o:.2+.2*Math.sin(t*9)});put('c2',t,-2.95,-1.5,24,{hand:[[-.24,.95,.1],y>.3?[.08,1.38,.3]:[.24,.95,.1]],hr:.1*y,hp:-.15*y},{sq:lerp(.75,.3,y),o:y>.05?y:0,smile:-.7,br:.8*y})}
 }else if(t<SAY){ // ---- 3a. aka-uka qaytdi
  door=-1.35*eio(pr(t,SNEAK+.05,SNEAK+.5));const g=t>=GIVE,rcv=eio(pr(t,22.7,23.1));
  if(!g){[['said',0,0,[-1.55,-5.0],[.15,-1.9]],['abduloh',.45,1.5,[-1.65,-5.8],[-.75,-2.1]]].forEach(([k,d,p,a,b])=>{const w=go(t,SNEAK-.6+d,GIVE+.3,a,b),q=Math.sin(w.ph*1.25+p);const st=step(w.ph*1.25+p);put(k,t,w.x,w.z,lerp(w.yaw,10,.5),{...st,hip:.72,lean:.3,hp:-.22,hy:.45*Math.sin(t*3+p),hand:[[-.21,1.4-.02*q,.33],[.24,1.14+.05*q,.42]],y:.03*Math.abs(q)},{eye:1.25,br:1,ang:-.4,smile:-.7})});sweat(t,'said')}
  else{const nt=eback(pr(t,GIVE,GIVE+.35));put('farida',t,1.2,-1.75,-52,{hand:[[lerp(-.24,-.2,nt),lerp(.95,1.12,nt)-.0,lerp(.1,.42,nt)],[lerp(.24,.24,nt),lerp(.95,1.16,nt),lerp(.1,.4,nt)]],lean:.08,hr:.05*Math.sin(t*6)},{ang:.35,br:.2,smile:.3});FSH.visible=true;FSH.position.y=0;
   put('said',t,.22,-1.7,50,{hand:[[-.2,1.05,.2],[lerp(.24,.12,rcv),lerp(.95,1.12,rcv),lerp(.1,.4,rcv)]],y:.08*bump(t,GIVE+.1,GIVE+.45)},{...WOW,o:t<21.6?.5:0,smile:-.8});put('abduloh',t,-.55,-1.95,48,{hand:[[-.22,1.35,.22],[.22,1.35,.22]],y:.08*bump(t,GIVE+.15,GIVE+.5)},{...WOW,o:t<21.6?.5:0,smile:-.8});
   hold(BROOM,rcv>.6?'said':'farida',rcv>.6?1:0,[0,-.12,.02],[0,0,.06]);hold(APH,'farida',1,[0,.02,.03],[0,0,.06*Math.sin(t*7)])}
 }else if(t<TRICK){ // ---- 3b. «Bu mening do'konim-ku!» → pol yuvish
  const m=t>=MOP;const c=L.said[0];if(!m){put('said',t,.35,-1.7,24,{lean:.1,hip:.88,hand:[[-.4,1.35+.1*Math.sin(t*15),.25],[.24,1.12,.36]]},t<c?ANG:{...ANG,br:.1});AP1(true,.88,.1);hold(BROOM,'said',1,[0,-.1,.02],[0,0,-.05]);steam(t,c+.3,SAY+2,'said');
    put('abduloh',t,-.55,-2.1,18,{hand:[[-.12,1.02,.3],[.1,1.06,.32]],hy:.5,hp:.1},{ang:-.5,smile:-.7,eye:1.15,br:.8});AP2(true);hold(MOPP,'abduloh',1,[0,-.2,.02],[0,0,-.04])}
  else{const s1=Math.sin(t*6),s2=Math.sin(t*6+2);put('said',t,.55,-1.15,14+8*s1,{lean:.3,hip:.8,hand:[[-.1+.12*s1,1.08,.34],[.08+.16*s1,.86,.4]],hp:-.2},{ang:.35,smile:-1,sq:.7});AP1(true,.8,.3);hold(BROOM,'said',1,[-.02,-.02,.04],[-.25,0,.35*s1]);put('abduloh',t,-.55,-1.4,24+8*s2,{lean:.3,hip:.8,hand:[[-.1+.12*s2,1.08,.34],[.08+.16*s2,.86,.4]],hp:-.2,hy:.3},{...SLY,smile:t>27.1?.9:-.6});AP2(true,.8,.3);hold(MOPP,'abduloh',1,[-.02,-.02,.04],[-.25,0,.35*s2]);
    for(let i=0;i<6;i++){const u=(t*1.6+i/6)%1;_p.set(.7+.5*Math.sin(i*2.1)+.3*u,.08+.25*u,-.75+.2*hash(i));puffs.put(_p,_q.identity(),_s.setScalar(.055*Math.sin(PI*u)+.001),0xf4e6d8)}
    throne(t,{hand:[ARMS[0],[.3,1.15+.06*Math.sin(t*8),.44]],hp:.05,hy:-.4},{...BOSS,o:0});tea(t,4.0,-2.3,-12,{sip:bump(t,26.6,27.8)})}
 }else if(t<RUN){ // ---- 4a. Abdulohning hiylasi
  const lk=t>=LOOK,c=L.abd1[0],sh=eback(pr(t,c+1.5,c+1.85));if(!lk){put('abduloh',t,6.85,-2.45,6+10*Math.sin(t*1.6),{lean:.14,hip:.84,hand:[t<c+1.4?[-.13,1.33,.27]:[-.3,1.15,.3],[lerp(.24,.33,sh),lerp(.9,1.3,sh),lerp(.05,.34,sh)]],hy:.4*Math.sin(t*2.6)},SLY);if(sh>0)hold(CASH,'abduloh',1,[0,.06,.02],[0,0,.18*Math.sin(t*9)]);if(sh>0)CASH.scale.setScalar(Math.max(.01,sh));
    const f=t>c+1.7?{...WOW,smile:1}:{eye:1.1,br:.7,smile:.1};put('saloh',t,6.1,-2.0,72,{lean:.16,hand:[[-.2,1.0,.2],[-.02,1.36,.24]]},f);put('guli',t,7.6,-2.05,-72,{lean:.14,hand:[[-.1,1.24,.27],[.1,1.24,.27]]},f);put('hasan',t,7.55,-2.95,-40,{lean:.12},f);put('shahzoda',t,6.1,-2.9,40,{lean:.12},f)}
  else{const a=t<33.4,y=a?1:0;[['saloh',5.95,1],['guli',6.65,-1],['shahzoda',7.35,1],['hasan',8.1,-1]].forEach(([k,x,s],i)=>put(k,t,x,-2.4-.1*(i%2),a?s*34:0,{hy:a?s*.35:0,y:t>33.4?.07*Math.abs(Math.sin((t-33.4)*8+i*.6)):0,hand:t>33.4?[[-.2,1.32,.3],[.2,1.32,.3]]:[[-.24,.95,.1],[.24,.95,.1]]},a?{eye:1.15,br:.9,smile:.1}:{...JOY,eye:1.3}));
    if(t>33.3)for(let i=0;i<14;i++){const u=(t-33.3)*.55+hash(i)*.3;_p.set(5.6+hash(i+4)*2.9,2.75-u*1.7,-1.75+.4*hash(i+8));if(_p.y>.05)bills.put(_p,_q.setFromEuler(_e.set(.5*Math.sin(t*3+i),t*2+i,.6*Math.sin(t*2+i))),_s.setScalar(1))}}
 }else if(t<STR){ // ---- 4b. hamma qochdi (ichkarida)
  [['abduloh',35.0],['saloh',35.35],['guli',35.65],['hasan',35.95],['shahzoda',36.25],['aziz',36.65]].forEach(([k,a],i)=>{const w=go(t,a-.5,a+1.25,[5.6,-.75-.1*(i%2)],[-3.6,-.75-.1*(i%2)]);if(!w.on)return;const po=fem(k,step(w.ph,1));if(k=='aziz')po.hand=CAR;else if(k!='abduloh')po.hand=[[-.3,1.4,.2],[.3,1.4,.2]];put(k,t,w.x,w.z,-72,po,k=='aziz'?WORRY:JOY);if(k=='aziz')boxes('aziz',1,w.ph,t);if(k=='abduloh')hold(CASH,k,1,[0,.1,0],[0,0,.2]);CASH.scale.setScalar(1);for(let j=0;j<4;j++){const u=(t*2.2+j/4)%1;_p.set(w.x+.35+.7*u,.1+.2*u,w.z);puffs.put(_p,_q.identity(),_s.setScalar(.1*(1-u)+.005),0xf4e6d8)}});
  const sp=pr(t,35.25,37.1);put('said',t,.75,-1.75,360*3*eio(sp)+10,{hand:BRH,hr:.15*Math.sin(t*14),y:.04*Math.abs(Math.sin(t*12))},{...WOW,ang:-.5});AP1(true);hold(BROOM,'said',1,[-.02,0,.02],[0,0,.25]);throne(t,{hand:[[-.4,1.2,.3],[.4,1.2,.3]],lean:.1,hy:-.5},WOW);tea(t,4.0,-2.3,-12,{sip:0,hy:-.4});
 }else if(t<EMP){ // ---- 4c. ko'chada
  [['abduloh',0],['saloh',.35],['guli',.6],['hasan',.9],['shahzoda',1.2],['aziz',1.65]].forEach(([k,d],i)=>{const u=t-STR-d+.75;const z=-5-3.6*u;if(u<-.4||z<-16.4)return;const ph=u*13+i;const po=fem(k,step(ph,1));if(k=='aziz')po.hand=CAR;else if(k!='abduloh')po.hand=[[-.3,1.45+.1*Math.sin(ph),.2],[.3,1.45-.1*Math.sin(ph),.2]];else po.hand=[[-.27,.98,.1],[.3,1.55,.15]];po.y=.06*Math.abs(Math.sin(ph));put(k,t,-1.3+.18*(i%2),z,142,po,k=='aziz'?WORRY:JOY);if(k=='aziz')boxes(k,1,ph,t);if(k=='abduloh'){hold(CASH,k,1,[0,.1,0],[0,0,0]);CASH.scale.setScalar(1);for(let j=0;j<12;j++){const q=(t*.8+j/12)%1;_p.set(-1.2+.3*(hash(j)-.5),1.6-1.3*q+.1*Math.sin(q*9),z+2.6*q);bills.put(_p,_q.setFromEuler(_e.set(t*4+j,j,t*3)),_s.setScalar(.9))}}for(let j=0;j<3;j++){const q=(t*2.4+j/3+i*.2)%1;_p.set(-1.2,.08+.2*q,z+.3+.7*q);puffs.put(_p,_q.identity(),_s.setScalar(.09*(1-q)+.005),0xe8e2da)}});
 }else if(t<RIV){ // ---- 5. bo'sh do'kon
  const c=L.nod[0],two=t>=TWO;dust(t,EMP-.3,1.6,-1.0,26);const sl=eio(pr(t,48.0,48.5));
  throne(t,{hand:ARMS,hy:two?-.6:-.35*Math.sin((t-EMP)*1.7),hp:.04,lean:.03},two?{...WORRY,br:1.2}:{smile:-.3,br:.5});FSH.position.y=-.035*sl;FSH.position.z=.012*sl;
  put('said',t,1.45,-1.55,two?58:28,{hand:BRH,hy:two?.15:.5*Math.sin((t-EMP)*2.1),hip:.86},two?{...WORRY,br:1.2}:{smile:-.6,eye:1.2,br:.9,ang:-.4});AP1(true,.86);hold(BROOM,'said',1,[.02,0,.02],[0,0,-.3]);
  tea(t,4.0,-1.95,t>TEAN?0:-10,{sip:t<c?bump(t,42.8,44.25):bump(t,47.0,48.4),hy:0,hr:t>c?.05*Math.sin(t*3):0},t>c+1.4?{...CALM,smile:.9,br:.5}:CALM);
  if(t<TEAN){const u=(t-EMP-.2)/2.3;TUMB.visible=u>0;TUMB.position.set(lerp(.0,5.6,u),.24+.3*Math.abs(Math.sin(u*9)),-.75);TUMB.rotation.set(0,0,-u*22)}
 }else if(t<KN){ // ---- 6. raqib do'konida
  club=.8;RSIGN.visible=t<TURN;const c=L.abd2[0],tn=eio(pr(t,TURN,TURN+.4)),an=t>=c+2;const u=pr(t,RIV,TURN);
  if(t<TURN){put('abduloh',t,X0+.1,-1.0,10*Math.sin(t*2),{hand:[[-.4,1.35+.05*Math.sin(t*5),.2],[.4,1.35+.05*Math.sin(t*5),.2]],lean:-.08,hp:-.12*bump(t,49.8,51.4),y:.03*Math.abs(Math.sin(t*5))},{smile:1,br:.8,ang:.1,o:.45*bump(t,49.7,51.6)*(.7+.3*Math.sin(t*22))});burst(t,RIV+.15,X0,2.1,-1.0,90);phone('saloh',0,t,X0+1.05,-2.1,-12);phone('guli',1,t,X0-1.0,-2.1,12);phone('hasan',3,t,X0+1.8,-2.2,-16,{},{hand:[[-.07,1.12,.33],[.09,1.11,.33]]});phone('shahzoda',2,t,X0-1.7,-2.2,16)}
  else{const s=t>=ANS;put('abduloh',t,X0-.35,-1.45,lerp(0,48,tn),t<c?{hand:[[-.24,.97,.1],[.24,.97,.1]],y:.07*bump(t,52.4,52.75)}:t<c+2?{lean:.12,hand:[[-.4,1.38+.09*Math.sin(t*15),.25],[.4,1.38+.09*Math.sin(t*15+1.5),.25]]}:{hand:[[-.14,1.42,.2],[.14,1.42,.2]],hr:.08*Math.sin(t*9),hip:.84},t<c?WOW:t<c+2?{...ANG,br:.1}:{ang:-.6,br:1.3,eye:1.35,smile:-1});if(t>c&&t<ANS+.4)steam(t,c+.3,ANS+.4,'abduloh');
    phone('saloh',0,t,X0+.6,-1.5,s?-26:-18,s?{smile:1,br:.9}:{},s&&t<L.sal[0]+2.5?{hp:.02,hy:-.25}:{});phone('guli',1,t,X0+1.35,-2.3,-10);phone('hasan',3,t,X0-1.55,-2.4,14,{},{hand:[[-.07,1.12,.33],[.09,1.11,.33]]});phone('shahzoda',2,t,X0-.95,-2.45,6);}
  phone('aziz',4,t,X0+2.3,-2.2,-20);
 }else if(t<LAST){ // ---- 7a. taqillash, tekshiruvchi
  const o=eback(pr(t,OPEN,OPEN+.35));door=-1.5*o;const kk=[58.35,58.75,59.15,59.9,60.2].reduce((a,q)=>a+bump(t,q-.08,q+.14),0);
  if(t<DR){throne(t,{hand:[[-.14,1.12,.3],[.14,1.12,.3]],hy:-.5,y:.14+.03*kk},{...WOW,o:.35,ang:-.4});put('said',t,1.45,-1.55,-14,{hand:BRH,hy:-.3,y:.05*kk},{...WOW,o:.35,ang:-.4});AP1(true);hold(BROOM,'said',1,[.02,0,.02],[0,0,-.3]);tea(t,4.0,-1.95,-20,{sip:0,hy:-.4},{eye:1.25,br:1,smile:-.1})}
  const w=go(t,INS-.4,INS+.5,[-1.55,-4.75],[-1.5,-3.05]);const c=L.tek[0];const fl=eback(pr(t,c+.7,c+1.0));put('tek',t,t<DR?-1.55:w.x,t<DR?-4.75:w.z,0,{...(w.on?step(w.ph):{}),hand:[t>c+.9?[-.26,1.3+.05*Math.sin(t*10),.4]:[-.24,.95,.1],t<OPEN?[.16,1.35,.3+.14*kk]:[lerp(.2,.17,fl),lerp(1.05,1.2,fl),lerp(.24,.38,fl)]]},{ang:.42,br:-.2,smile:-.9,sq:.75});if(t>=OPEN)hold(FOLD,'tek',1,[-.0,.05,.05],[-.1,0,0]);
 }else{ // ---- 7b. «Hojayin — u!»
  door=-1.5;const c=L.far4[0],g=pr(t,PUTG,PUT2),off=eio(pr(t,PUTG,PUTG+.3)),pt=eback(pr(t,c+.9,c+1.25)),e=t>=END;
  const fx=.95,sx=.3,z=-1.55;const reach=t>PUTG-.35&&t<PUT2+.2;
  const FH=t<PUTG-.35?[[-.2,1.0,.2],[.2,1.0,.2]]:t<PUTG+.3?[[-.24,.95,.1],[.13,1.42+.12*off,.26]]:t<PUT2+.2?[[-.24,.95,.1],[lerp(.13,.05,g),1.5,lerp(.26,.52,g)]]:[[-.24,.95,.1],[lerp(.24,.12,pt),lerp(.95,1.28,pt),lerp(.1,.5,pt)]];
  put('farida',t,lerp(fx,fx+.18,pt),z,t<c?-38:lerp(-38,-30,pt),{hand:FH,hr:.04*Math.sin(t*9)},t<c+.9?{ang:-.5,br:1.1,eye:1.2,smile:.2}:{ang:-.4,br:1,smile:1,eye:1.15});
  put('said',t,sx,z,t<PUT2?44:lerp(44,6,eio(pr(t,PUT2+.2,PUT2+.7))),{hand:BRH,y:.03*bump(t,PUT2,PUT2+.3),hr:e?.07*Math.sin(t*26)*.4:0,hip:.88},t<PUT2?{eye:1.2,br:1,smile:-.3}:{ang:-.7,br:1.3,smile:-1,o:t>c+1.5?.35:0});AP1(true);hold(BROOM,'said',1,[.02,0,.02],[0,0,e?-.3+.03*Math.sin(t*30):-.3]);if(t>c+1.4)sweat(t,'said');
  put('tek',t,-.75,-1.8,t<c+1.4?52:lerp(52,58,pr(t,c+1.4,c+1.8)),{hand:[t>c+1.6?[-.05,1.36,.3]:[-.24,.95,.1],[.18,1.15,.36]],lean:e?.16:.04},{ang:.42,br:t>c+1.5?.7:-.2,smile:-.7,sq:t>c+1.5?.95:.75});hold(FOLD,'tek',1,[0,.05,.05],[-.1,0,0]);
  FSH.visible=t<PUTG;SSH.visible=t>=PUT2;SSH.rotation.z=.12*(1-pr(t,END+.4,END+.6))*1;SSH.position.y=e?-.022*eio(pr(t,END+.5,END+.8)):0;if(t>=PUTG&&t<PUT2){const a=wp('farida',0,0,0),b=wp('said',0,0,0),u=eio(g);SHD2.visible=true;SHD2.position.copy(a).lerp(b,u);SHD2.position.y+=.16*Math.sin(PI*u);SHD2.rotation.set(0,lerp(-38,44,u)*RAD,.2*Math.sin(PI*u))}else SHD2.visible=false;
  tea(t,2.2,-2.3,-22,{sip:bump(t,67.4,69.2),hy:-.3},CALM);
 }
 DOOR.rotation.y=door;SIGN.rotation.set(0,PI,0);puffs.end();drops.end();teaI.end();bills.end();conf.forEach(c=>c.end());return SHOT.at(t)}

// ---------- kameralar ----------
const SHOT=shots(),sh=SHOT.sh,x=v=>X0+v;
sh(0,1.0,[TX,1.3,TZ],[-6,0],2,[3.3,2.6]);
sh(1.0,TEA,[[TX,1.4,TZ],[TX,1.5,TZ]],[0,4],0,[1.9,1.3],{cl:1});
sh(TEA,FOOT-.3,[[3.05,1.35,-1.9],[2.95,1.4,-1.9]],[4,-4],1,[2.2,1.95],{cl:1});
sh(FOOT-.3,RULE,[[2.95,.95,-1.4],[2.75,1.0,-1.4]],[6,-2],5,[3.1,2.8]);
sh(RULE,CLO,[[TX,1.2,TZ],[TX,.75,-.5]],[14,20],18,[2.4,4.0]);
sh(CLO,PHN,[[TX,1.42,TZ],[TX,1.5,TZ]],[-6,4],2,[2.2,1.45],{cl:1});
sh(PHN,WAIT,[[-1.75,1.4,-2.4],[-1.55,1.4,-2.4]],[-6,6],1,[3.5,3.2]);
sh(WAIT,SNEAK,[[-2.1,1.35,-2],[-2.1,1.4,-2]],[0,4],1,[2.9,2.6]);
sh(SNEAK,GIVE,[[-1.4,1.15,-3.5],[-.4,1.15,-2.1]],[8,0],3,[2.6,2.6]);
sh(GIVE,SAY,[[.33,1.35,-1.75],[.33,1.4,-1.75]],[4,-4],1,[2.65,2.5],{cl:1});
sh(SAY,MOP,[[.05,1.4,-1.8],[.25,1.45,-1.75]],[-4,4],1,[2.0,1.7],{cl:1});
sh(MOP,TRICK,[[1.2,1.05,-1.4],[1.2,1.05,-1.4]],[-4,4],4,[4.7,4.5]);
sh(TRICK,LOOK,[[6.85,1.4,-2.3],[6.85,1.45,-2.3]],[-5,5],1,[2.6,2.1],{cl:1});
sh(LOOK,RUN,[[7.0,1.4,-2.4],[7.0,1.45,-2.4]],[0,0],0,[3.4,3.1]);
sh(RUN,STR,[1.4,1.15,-1.3],[-3,3],4,[4.6,4.3]);
sh(STR,EMP,[[-1.2,1.3,-7.6],[-1.2,1.4,-14]],[84,78],4,[5.2,5.6],{far:1});
sh(EMP,TEAN,[2.7,1.05,-1.6],[-4,2],4,[4.6,4.2]);
sh(TEAN,TWO,[[4.15,1.15,-1.95],[4.1,1.2,-1.95]],[-4,2],1,[1.9,1.4],{cl:1});
sh(TWO,RIV,[2.05,1.35,-1.7],[0,3],1,[2.2,1.9],{cl:1});
sh(RIV,TURN,[[x(.1),1.35,-1.2],[x(.2),1.35,-1.4]],[-4,4],2,[2.1,4.3]);
sh(TURN,ANS,[[x(.1),1.4,-1.6],[x(.1),1.45,-1.6]],[-6,0],1,[2.6,2.1],{cl:1});
sh(ANS,KN,[[x(.25),1.42,-1.5],[x(.32),1.45,-1.5]],[2,8],1,[1.95,1.6],{cl:1});
sh(KN,DR,[2.65,1.15,-1.7],[0,0],2,[4.0,3.5]);
sh(DR,INS,[[-1.55,1.4,-4.0],[-1.55,1.45,-4.0]],[0,0],0,[2.6,2.1]);
sh(INS,LAST,[[-1.5,1.4,-3.1],[-1.5,1.55,-3.05]],[4,-4],-2,[2.1,1.5],{cl:1});
sh(LAST,L.far4[0],[[.15,1.42,-1.6],[.45,1.48,-1.6]],[-4,2],1,[2.9,1.9],{cl:1});
sh(L.far4[0],END,[[.22,1.4,-1.6],[.15,1.42,-1.6]],[2,-2],1,[2.6,2.8],{cl:1});
sh(END,TOTAL+1,[[.1,1.48,-1.6],[.2,1.52,-1.6]],[0,3],0,[2.0,1.45],{cl:1});
const SHK=[[FOOT+1.0,.2,.02],[SAY+.4,1.6,.012],[RUN,2.6,.015],[L.abd2[0]+.4,1.4,.018],[58.35,.18,.03],[58.75,.18,.03],[59.15,.18,.03],[59.9,.15,.03],[60.2,.15,.03],[OPEN+.2,.4,.03],[L.tek[0]+.1,.6,.02],[END,.4,.02]];

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("men telefon yuvinglar mening ikki barobar ketmayman ishlamayapsizlar qoida tekshiruv u".split(' '));
const {caption,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
const pp=(t,a,b)=>pr(t,a,a+.25)*(1-pr(t,b-.15,b));
function overlay(t){g2.drawImage(R.domElement,0,0);
 const B=(a,b,s,bg,fg,z)=>{if(t>a&&t<b){badge(s,W*.5,H*.2,pp(t,a,b),bg,fg,z);return true}};
 if(t<.95){badge("DO'KON • 6-QISM",W*.5,H*.2,1-pr(t,.8,.95),'#f27a9b','#fff',76);return}
 if(t>END+.15){badge('DAVOMI 7-QISMDA...',W*.5,H*.2,pr(t,END+.15,END+.5),'#ffd23f','#121a24',78);return}
 if(B(ROLL,CLO,'YANGI QOIDALAR',"#8a1f3a",'#ffe9c0',84)||B(16.0,SNEAK,'KLIENTLAR KUTYAPTI...','#121a24','#ffd23f',68)||B(L.abd1[0]+3.75,LOOK+2.4,'MAOSH ×2','#3c9a5f','#fff',100)||B(EMP+.5,TEAN,"BO'SH DO'KON",'#121a24','#ffd23f',88)||B(58.35,DR+.7,'TAQ-TAQ-TAQ!','#e0302a','#fff',96))return;
 caption(t)}
const _cc=new THREE.Color();
window.renderAt=t=>{const s=update(t);const c=shotCam(t,s,SHK);const st=t>=STR&&t<EMP;ENDS.visible=st;sky.position.copy(cam.position);sun.target.position.copy(c);sun.position.copy(c).add(st?V(14,15,8):V(6,20,14));
 sun.intensity=2;hemi.intensity=1.45;hemi.color.set(0xfff6ee);if(club)hemi.color.lerp(_cc.setHSL((t*.12)%1,.8,.7),.35*club);for(const [m,c0] of neon)m.color.copy(c0).multiplyScalar(.82+.18*Math.sin(t*7+c0.r*5));
 sir[0].scale.setScalar(.3);sir[1].scale.setScalar(.3);pct.rotation.z=.12*Math.sin(t*5);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.5,TOTAL);let fl=0;for(const q of[RIV,KN])if(Math.abs(t-q)<.15)fl=Math.max(fl,.5*(1-Math.abs(t-q)/.15));post.uniforms.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=update(t);shotCam(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
