// «Do'kon»: 6-qismdan boshlab umumiy rekvizitlar va poza yordamchilari (taxt, choy, supurgi, fartuk, telefonlar, qog'oz, pul, konfetti, ko'cha uylari).
// Import qilinganda klientlar, Abduloh va tekshiruvchi ham qo'shiladi. Har kadr boshida: own/BX/LAP ni yashirish, begin(), oxirida end().
import * as THREE from 'three';
import {pr,lerp,bump,hash,V,_p,_q,_e,_s,_v,DS,ctex,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,shadowAll,Inst} from '../lib/kit3d.js';
import {addClients,addAbduloh,addInspector,rivalRoom,rival,A,BX,M,PI,hold,puffs,put} from './world.js';
addClients();const {black,goldM,mkSh,SHD,SHD2}=addAbduloh();const FOLD=addInspector();
const X0=40,TX=2.6,TZ=-1.9;   // raqib do'kon markazi, taxt o'rni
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
export {black,goldM,mkSh,SHD,SHD2,FOLD,X0,TX,TZ,own,G,TH,STOOL,TBL,POT,POT2,CUP,CUP2,FAN,BROOM,MOPP,APH,AP1,AP2,EAR,PHS,CASH,bills,LAP,PAPER,ROLLM,paper,TUMB,FSH,SSH,RV,sir,pct,RI,neon,BDOOR,RSIGN,ENDS,conf,drops,teaI,burst,sweat,dust,WOW,JOY,SLY,WORRY,BOSS,CALM,seat,throne,ARMS,tea,phone,BRH,boxes,CAR,fem,wp};
