// «Do'kon» 7-qism: «Tekshiruv». Dunyo ../dokon/world.js, rekvizitlar ../dokon/props.js.
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,ctex,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,shadowAll,makeEye,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
import {A,ANG,BX,CAMR,DOOR,FS,H,ITEM,ITEM2,JAR,LIP,L,M,PI,PROPS,R,RAD,S,SIGN,SP,W,cam,sun,hemi,sky,go,hold,puffs,put,step,text,shots,shotCam} from '../dokon/world.js';
import {goldM,SHD,SHD2,FOLD,X0,TX,TZ,own,G,TH,STOOL,TBL,POT,POT2,CUP,CUP2,BROOM,AP1,AP2,EAR,PHS,LAP,PAPER,FSH,SSH,RV,sir,pct,RI,neon,BDOOR,RSIGN,ENDS,conf,drops,teaI,bills,burst,sweat,WOW,JOY,SLY,WORRY,CALM,seat,tea,phone,BRH,boxes,CAR,fem,wp} from '../dokon/props.js';
window.TOTAL=TOTAL;
const TWO=1.55,MODA=4.4,FIND=8,DOCI=11.5,DUST=15,TURN=16.7,SLAP=18.7,WIN=19.5,EXIT=23.2,RIV=24.2,ENT=25.9,FK1=26.8,FK2=29,ASK=31,ALL=33.1,AKAM=34.8,STR=38,FALL=44.2,TEA=46,DRINK=49.8,SEE=50.4,DAN=53,GRP=55.4,HAS=58.7,PHN=61.1,SCR=63.9,FRZ=66.6;
// ---------- shu qism rekvizitlari ----------
const LENS=G();{const t=mesh(new THREE.TorusGeometry(.125,.018,10,34),goldM,0,0,0,LENS);const h=mesh(CYLc,M.woodD,0,-.25,0,LENS);h.scale.set(.02,.24,.02);const gl=mesh(new THREE.CircleGeometry(.12,30),toon({color:0xd8f2ff,transparent:true,opacity:.2,depthWrite:false,side:DS}),0,0,0,LENS)}
const BIG=makeEye(LENS,0,0,-.055,.105,0,basic({color:0x3a4a5a}),toon({color:0xf2c29c}));BIG.scale.z=.55;own.push(BIG);
const docT=ctex(420,300,(g,w,h)=>{g.fillStyle='#fff6df';g.fillRect(0,0,w,h);g.strokeStyle='#c8902a';g.lineWidth=14;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#8a1f2a';g.textAlign='center';g.font='58px Russo';g.fillText('HUJJAT',w/2,96);g.fillStyle='#7a7468';for(let i=0;i<3;i++)g.fillRect(60,130+i*30,w-120-i*50,10);g.fillStyle='#e0302a';g.beginPath();g.arc(w-86,h-74,36,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(w-86,h-74,20,0,7);g.fill()});
const DOC=G();mesh(new THREE.BoxGeometry(.42,.3,.006),[0,1,2,3].map(()=>M.white).concat([toon({map:docT}),M.white]),0,0,0,DOC);
const TKT=G();mesh(new THREE.BoxGeometry(.2,.13,.004),[0,1,2,3].map(()=>M.white).concat([basic({map:text(300,195,'#ffd23f','#c2201a',['JARIMA!'],62)}),M.white]),0,0,0,TKT);
const DUSTER=G();{mesh(CYLc,M.woodD,0,-.02,0,DUSTER).scale.set(.018,.36,.018);[[0,.26,0],[.05,.2,.03],[-.05,.2,-.03],[.03,.31,-.03],[-.03,.32,.02],[0,.38,0]].forEach(([x,y,z],i)=>mesh(SPHs,i%2?M.pink:toon({color:0xffd9e4}),x,y,z,DUSTER).scale.setScalar(.075))}
const UBOX=G();{box(.5,.4,.42,M.box,0,0,0,UBOX);box(.09,.406,.426,M.tape,0,0,0,UBOX);const p=mesh(new THREE.PlaneGeometry(.42,.26),basic({map:text(420,260,'#d3a06a','#8a1f2a',['▲ TEPA ▲'],78)}),0,0,.216,UBOX);p.rotation.z=PI}
const CABLE=G();{const c=new THREE.CatmullRomCurve3([...Array(9)].map((_,i)=>new THREE.Vector3((i-4)*.07,.05*Math.sin(i*1.9),.04*Math.cos(i*2.3))));mesh(new THREE.TubeGeometry(c,40,.009,6),M.white,0,0,0,CABLE);box(.07,.06,.05,M.white,-.3,0,0,CABLE)}
const CANDY=[...Array(8)].map((_,i)=>{const g=G(),m=toon({color:[0xe0302a,0xffd23f,0x4ac0c0,0xf27a9b][i%4]});mesh(SPHs,m,0,0,0,g).scale.set(.05,.04,.04);for(const s of[-1,1]){const k=mesh(new THREE.ConeGeometry(.032,.05,8),m,s*.062,0,0,g);k.rotation.z=s*PI/2}return g});
const RCPT=[...Array(9)].map((_,i)=>{const g=G();mesh(new THREE.PlaneGeometry(.13,.26),basic({map:text(130,260,'#ffffff','#6a6a72',['CHEK','12 000','7 500','——'],30),side:DS}),0,0,0,g);return g});
const SHEET=[...Array(14)].map(()=>{const g=G();mesh(new THREE.PlaneGeometry(.21,.29),toon({color:0xffffff,side:DS}),0,0,0,g);return g});
[LENS,DOC,TKT,DUSTER,UBOX,CABLE,...CANDY,...SHEET].forEach(shadowAll);
const PALE=A.tek.head.children[0].material;const skin0=PALE.color.clone();
// ---------- pozalar ----------
const SIT={hip:.17,foot:[[-.16,.02,.62],[.16,.02,.62]]},CLAP=t=>{const c=Math.abs(Math.sin(t*10));return {hand:[[-.05-.13*c,1.25,.34],[.05+.13*c,1.25,.34]],y:.03*c}};
const STRICT={ang:.42,br:-.2,smile:-.8,sq:.78};
const lens=(o={})=>{hold(LENS,'tek',1,[0,.25,.02],[0,0,0]);if(!o.no)BIG.visible=true};
// raqs: qo'llar navbat bilan tepada, oyoq o'yini
const polka=(t,p=0)=>{const a=t*8+p,s=Math.sin(a),q=Math.sin(a/2);const up=q>0;return {y:.09*Math.abs(s),hip:.84+.03*Math.abs(s),hr:.16*s,side:.09*q,foot:[[-.13,.13*Math.max(0,s),.06+.12*Math.max(0,s)],[.13,.13*Math.max(0,-s),.06+.12*Math.max(0,-s)]],hand:up?[[-.34,1.72,.12],[.1,1.18,.32]]:[[-.1,1.18,.32],[.34,1.72,.12]]}};
// ko'cha: kamera az=SA ga qarab turgan sahna; u — o'ngga, v — kameraga
const SA=76,CX=-1.4,CZ=-10,ca=Math.cos(SA*RAD),sa=Math.sin(SA*RAD);
const sx=(u,v)=>CX+ca*u+sa*v,sz=(u,v)=>CZ-sa*u+ca*v,st=(k,t,u,v,y,po,f)=>put(k,t,sx(u,v),sz(u,v),SA+y,po,f);
// yugurish nuqtalari: [t, z]
const RUNP=[[38,-6.2],[39.5,-14.2],[40.8,-6.2],[41.9,-14],[42.8,-7],[43.5,-12],[FALL,-10]];
const runner=t=>{for(let i=1;i<RUNP.length;i++)if(t<RUNP[i][0]){const a=RUNP[i-1],b=RUNP[i],u=pr(t,a[0],b[0]);const e=eio(u)*.5+u*.5;return {z:lerp(a[1],b[1],e),d:b[1]<a[1]?1:-1,u,i}}return {z:-10,d:1,u:1,i:7}};
const smile=(t,x,y,z,n=10)=>{for(let i=0;i<n;i++){const u=(t*.7+i/n)%1,a=i*2.4;_p.set(x+Math.cos(a)*(.25+.35*u),y+.1+Math.sin(a)*(.25+.3*u),z);conf[1].put(_p,_q.setFromEuler(_e.set(t*3+i,t*2,i)),_s.setScalar(.9*Math.sin(PI*u)+.01))}};
let club=0,sad=0;

function dancers(t,frz){ // 8-sahna: ko'chada raqs
 const ft=frz?FRZ:t,spin=t>=56.6&&t<57.5?360*eio(pr(t,56.6,57.5)):0;
 st('tek',ft,0,.2,(frz?4:14*Math.sin(ft*2)+spin),frz?{...polka(ft),blink:0}:polka(ft),frz?{eye:1.55,br:1.6,o:.8,ang:-.3}:{smile:1,br:1,ang:-.3,o:.5,sq:.75});
 [['nodira',-1.0,-.35,12],['said',1.0,-.35,-12],['abduloh',1.75,-.55,-20],['farida',-1.75,-.55,20],['guli',-2.45,-.85,22],['saloh',2.5,-.9,-22],['shahzoda',-.5,-1.25,4],['aziz',.55,-1.25,-4]].forEach(([k,u,v,y],i)=>{const d=k=='said'||k=='abduloh'||k=='saloh';st(k,t,u,v,y,d&&!frz?(k=='said'?{...polka(t,i*1.3),foot:undefined,hip:.88}:polka(t,i*1.3)):CLAP(t+i*.13),JOY)});
}
function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const p of own)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;LAP.forEach(m=>m.visible=false);A.nodira.apron.visible=true;for(const k of['farida','nodira']){A[k].skirt.position.z=0;A[k].leg.forEach(l=>l.u.visible=l.l.visible=true)}
 puffs.begin();drops.begin();teaI.begin();bills.begin();conf.forEach(c=>c.begin());EAR.forEach(e=>e.visible=false);
 PAPER.visible=SHD2.visible=FSH.visible=false;SHD.visible=true;AP2(false);const inR=t>=RIV&&t<STR,out=t>=STR;RI.visible=inR;RV.visible=!inR;RSIGN.visible=t<ENT;BDOOR.rotation.y=0;TH.visible=t<RIV;club=0;sad=0;let door=0;SIGN.visible=true;
 AP1(t<TEA+99&&!inR,.88);SSH.visible=t<WIN+99&&!inR;SSH.rotation.z=.08;SSH.position.y=0;
 if(t<FIND){ // ---- 1. lupa
  const c=L.tek1[0],m=t>=MODA,v=L.said1[0]+1.9,md=eback(pr(t,v,v+.3));
  if(t<TWO){const k=eo(pr(t,0,.45));put('tek',t,-.55,-1.5,4,{lean:.12,hand:[[-.24,.95,.1],[lerp(.3,.115,k),lerp(1.0,1.335,k),.4]],hp:-.05,hr:.06*Math.sin(t*5)},{...STRICT,br:.6});lens();LENS.rotation.y+=0;BIG.scale.x=BIG.scale.y=1+.12*Math.sin(t*9)}
  else{const ap=eio(pr(t,1.6,2.4));put('tek',t,lerp(-.75,-.52,ap),-1.6,54,{lean:lerp(.04,.2,ap)*(m?.4:1),hand:[m?[-.05,1.34,.3]:[-.24,.95,.1],[.09,1.24-.1*pr(t,3.2,3.6),.44]]},m?{...STRICT,br:t>v?1.1:.3,sq:t>v?1:.8}:STRICT);lens({no:1});
   put('said',t,.38,-1.55,m?lerp(-30,6,md):-46,md>0?{hand:[[lerp(-.1,-.27,md),lerp(1.1,.98,md),lerp(.3,.08,md)],[.3,lerp(1.0,1.5,md),.2]],side:.14*md,hr:-.16*md+.04*Math.sin(t*9),hip:.88}:{hand:BRH,lean:-.06,hp:-.05},md>0?{smile:1,br:1.1,ang:-.35,o:.2}:{ang:-.7,br:1.2,smile:-.9});AP1(true,.88,md>0?0:-.06);hold(BROOM,'said',1,[.02,0,.02],[0,0,md>0?-.12:-.3]);if(t<v)sweat(t,'said');else burst(t,v+.1,.38,1.9,-1.7,40)}
 }else if(t<DOCI){ // ---- 2a. Farida qidiryapti
  const a=t*11,s=Math.sin(a);put('farida',t,-4.95,-2.15,14*Math.sin(t*5),{lean:.18,hand:[[-.24,1.15+.3*Math.max(0,s),.32],[.24,1.15+.3*Math.max(0,-s),.32]],hy:.4*Math.sin(t*4),hp:.1},{ang:-.6,br:1.2,eye:1.25,o:.35});
  const fly=(o,i,n,k)=>{const u=((t-FIND)*.85+i/n)%1;if(t-FIND<(1-i/n)*0)return;o.visible=true;const vx=(hash(i+k)-.5)*2.3;o.position.set(-4.95+vx*u*1.1,1.05+3.4*u-3.6*u*u,-1.95+.9*u*hash(i+k+3));o.rotation.set(u*6+i,u*4,u*7+i)};RCPT.forEach((o,i)=>fly(o,i,9,1));CANDY.forEach((o,i)=>fly(o,i,8,20));fly(CABLE,.4,1,31);
  put('tek',t,-3.45,-1.75,-62,{hand:[[-.09,1.14,.27],[.12,1.1,.27]],hip:.88,foot:[[-.1,0,.02],[.1,.06*Math.abs(Math.sin(t*9)),.05]]},STRICT);
 }else if(t<DUST){ // ---- 2b. hujjat choynak tagida
  tea(t,4.0,-1.95,lerp(0,18,pr(t,13.2,13.5)),{sip:bump(t,13.7,14.9),hy:.1},t>13.4?{...CALM,smile:1,br:.6}:CALM);DOC.visible=true;DOC.position.set(4.52,.712,-1.7);DOC.rotation.set(-PI/2,0,.12);const up=bump(t,12.1,13.3);POT2.position.y=.82+.2*up;POT2.rotation.z=.12*up;POT2.position.z=-1.84;
 }else if(t<WIN){ // ---- 3. chang, jarima
  const tn=eio(pr(t,TURN-.3,TURN)),sl=pr(t,DUST+.2,TURN-.3);const x=lerp(3.95,4.55,sl);const yaw=lerp(76,8,tn);
  put('tek',t,x,-2.95,yaw,t<TURN-.15?{lean:.06,hand:[[-.24,.95,.1],[.42,1.33,.2]],hy:.3}:t<SLAP-.5?{hand:[[-.24,.95,.1],[.26,1.45+.04*Math.sin(t*14),.36]]}:{hand:[[-.24,.95,.1],t<SLAP+.2?lerp3([.26,1.45,.36],[.62,1.5,.3],eback(pr(t,SLAP-.3,SLAP))):lerp3([.62,1.5,.3],[.24,.95,.1],eio(pr(t,SLAP+.2,SLAP+.5)))]},t<TURN-.15?STRICT:{ang:.5,br:.4,smile:-1});
  A.tek.r.updateMatrixWorld(true);const h=A.tek.arm[1].h;if(t<TURN){for(let i=0;i<14;i++){const u=((t-DUST)*1.2+i/14)%1;_p.copy(h.position);A.tek.r.localToWorld(_p);_p.x-=.55*u*sl;_p.y+=.25*u-.2*u*u+.05;_p.z+=.25*u;puffs.put(_p,_q.identity(),_s.setScalar(.075*Math.sin(PI*u)*Math.min(1,sl*4)+.001),0xcfc6b8)}}else{_p.copy(h.position).add(V(.0,.05,.03));A.tek.r.localToWorld(_p);if(t<SLAP-.4)for(let i=0;i<7;i++){const a=i*.9+t;puffs.put(_v.copy(_p).add(V(.055*Math.cos(a),.03+.05*Math.sin(a*1.7),.02)),_q.identity(),_s.setScalar(.034),0xa49c90)}}
  const sh=t>=SLAP;put('said',t,5.35,-2.85,-22,{hand:BRH,hp:sh?-.12*Math.exp(-(t-SLAP)*5):0,lean:sh?-.05:0},sh?{eye:1.2,br:1.2,ang:-.6,smile:-1}:{ang:-.6,br:1.1,smile:-.8});AP1(true);hold(BROOM,'said',1,[.02,0,.02],[0,0,-.3]);if(!sh)sweat(t,'said');
  if(t>=SLAP-.35){TKT.visible=true;const u=pr(t,SLAP-.35,SLAP),b=wp('said',0,.115,.168);if(!sh){const a=_p.copy(h.position);A.tek.r.localToWorld(a);TKT.position.lerpVectors(a,b,u);TKT.rotation.set(0,0,u*5)}else{TKT.position.copy(b);A.said.head.getWorldQuaternion(TKT.quaternion);TKT.rotateX(-.25);TKT.rotateZ(.1)}}
 }else if(t<RIV){ // ---- 4. «ana u!»
  const c=L.said2[0],pt=eback(pr(t,c+1.9,c+2.2)),ex=t>=EXIT-.35;door=-1.4*eio(pr(t,EXIT-.3,EXIT));const w=go(t,EXIT-.35,RIV+.3,[-.98,-2.5],[-1.6,-5.2]);
  put('tek',t,w.x,w.z,ex?lerp(150,188,pr(t,EXIT-.35,EXIT-.1)):lerp(58,136,eio(pr(t,c+2.2,c+2.6))),ex?step(w.ph):{hand:[[-.24,.95,.1],[.12,1.16,.36]],lean:.05},pt>.5?{...STRICT,br:1.1,sq:1,ang:.1}:STRICT);if(!ex)hold(FOLD,'tek',1,[0,.05,.05],[-.1,0,0]);
  put('said',t,.85,-2.45,-34,{hand:[[lerp(-.12,-.52,pt),lerp(1.12,1.5,pt),lerp(.32,.12,pt)],[.2,.98,.3]],lean:.06,hr:.05*Math.sin(t*4)},t<c+1.8?SLY:{...SLY,smile:1,br:.9});AP1(true,.88,.06);hold(BROOM,'said',1,[.02,0,.02],[0,0,-.3]);TKT.visible=true;{const b=wp('said',0,.115,.168);TKT.position.copy(b);A.said.head.getWorldQuaternion(TKT.quaternion);TKT.rotateX(-.25);TKT.rotateZ(.1)}
 }else if(t<STR){ // ---- 5. raqib do'konida
  club=.8;const x=v=>X0+v;
  if(t<FK1){const e=t>=ENT,j=.12*bump(t,ENT,ENT+.35),hide={hand:[[-.13,.98,-.2],[.13,.98,-.2]],y:j,hp:0};
   [['shahzoda',2,-1.7,-2.2],['guli',1,-1.0,-2.1],['saloh',0,1.05,-2.1],['hasan',3,1.75,-2.25]].forEach(([k,i,u,z])=>e?put(k,t,x(u),z,-10,{...hide,hy:.3*Math.sin(t*5+i)},{eye:1.35,br:1.3,smile:.7,ang:-.4}):phone(k,i,t,x(u),z,u<0?12:-12,{},k=='hasan'?{hand:[[-.07,1.12,.33],[.09,1.11,.33]]}:{}));
   put('abduloh',t,x(.1),-1.1,e?-50:10*Math.sin(t*3),e?{y:j,hand:[[-.36,1.35,.2],[.36,1.35,.2]]}:{hand:[[-.17,1.66,.06],[.17,1.66,.06]],hr:.12*Math.sin(t*8)},e?WOW:{ang:-.6,br:1.1,smile:-1,o:.3});if(e){const w=go(t,ENT-.1,ENT+.8,[x(-3.6),-1.0],[x(-1.75),-1.05]);put('tek',t,w.x,w.z,w.on?70:58,w.on?step(w.ph):{hand:[[-.24,.95,.1],[.12,1.16,.36]]},STRICT);hold(FOLD,'tek',1,[0,.05,.05],[-.1,0,0])}
  }else if(t<FK2){const s=Math.sin(t*15);put('guli',t,x(-.45),-2.0,-14,{hand:[[-.12,1.05,.3],[.12,1.05,.3]],hr:.1*s,hy:.1*s},{sq:.4,smile:1,br:.9,ang:-.3});hold(JAR,'guli',1,[-.1,.06,.03]);put('saloh',t,x(-1.25),-1.95,46,{lean:.08,hand:[[-.24,.95,.1],[.2+.05*s,1.62,.36]]},{smile:1,br:.9,ang:-.4,eye:1.15});hold(DUSTER,'saloh',1,[0,.03,.05],[1.15,0,.5*s]);
   for(let i=0;i<8;i++){const u=(t*1.4+i/8)%1;_p.set(x(-.55)+(hash(i)-.5)*.5,1.82+.35*u,-1.95);puffs.put(_p,_q.identity(),_s.setScalar(.045*Math.sin(PI*u)+.001),0xffffff)}
   const w=pr(t,FK1,FK2);put('tek',t,x(lerp(.45,.3,w)),-1.55,-56,{lean:.16,hand:[[-.24,.95,.1],[.07,1.36,.42]]},{...STRICT,br:.9,sq:1});lens({no:1});
  }else if(t<ASK){put('aziz',t,x(1.15),-1.8,8*Math.sin(t*3),{hand:[[-.27,1.2,.36],[.27,1.2,.36]],hy:.35*Math.sin(t*4),hp:-.05},{...WORRY,smile:.8});{A.aziz.r.updateMatrixWorld(true);UBOX.visible=true;_v.set(0,1.1+.02*Math.sin(t*9),.42);A.aziz.r.localToWorld(_v);UBOX.position.copy(_v);UBOX.rotation.set(0,A.aziz.r.rotation.y,.05*Math.sin(t*7))}
   put('hasan',t,x(2.05),-2.05,-14,{hand:[[-.1,1.24,.34],[.14,1.26,.36]],hip:.8},{smile:1,br:1,ang:-.3});hold(CAMR,'hasan',1,[-.04,.08,.08],[0,PI,0]);const s=Math.sin(t*12);put('shahzoda',t,x(.35),-1.95,14,{hand:[[-.22+.08*s,1.35+.06*s,.36],[.24-.08*s,1.3-.06*s,.36]],hr:.08*s},{smile:1,br:1,ang:-.3,eye:1.15});hold(LIP,'shahzoda',0,[0,.06,.03]);hold(ITEM2,'shahzoda',1,[0,.0,.03]);
  }else if(t<ALL){const w=go(t,ASK-.2,ASK+.3,[x(-.9),-1.35],[x(-.45),-1.35]);put('tek',t,w.x,w.z,42,{lean:.08,hand:[[-.24,.95,.1],[.2,1.32+.08*Math.sin(t*12),.42]]},STRICT);put('abduloh',t,x(.42),-1.35,-40,{hand:[[-.06,1.12,.3],[.08,1.1,.3]],lean:-.08,hr:.05*Math.sin(t*11)},{ang:-.7,br:1.1,smile:.9});sweat(t,'abduloh');put('guli',t,x(-1.35),-2.3,12,{},{ang:-.4,br:1,smile:.4});put('saloh',t,x(1.3),-2.3,-12,{},{ang:-.4,br:1,smile:.4});
  }else if(t<AKAM){const g=eback(pr(t,ALL+.05,ALL+.3));put('abduloh',t,x(.0),-1.15,0,{hand:[[-.2,1.3,.26],[.2,1.3,.26]],y:.06*bump(t,ALL+.15,ALL+.45),hy:.5*Math.sin(t*6)},WOW);[['guli',-.85,-1.55],['shahzoda',-1.55,-1.75],['saloh',.85,-1.55],['aziz',1.55,-1.75],['hasan',-.45,-2.35]].forEach(([k,u,z],i)=>{const r=u>0||k=='hasan'&&0;const po=r?{hand:[[lerp(-.24,-.52,g),lerp(.95,1.32,g),.24],[.24,.95,.1]],hy:-.55}:{hand:[[-.24,.95,.1],[lerp(.24,.52,g),lerp(.95,1.32,g),.24]],hy:.55};if(k=='hasan'){po.hand=[[-.24,.95,.1],[.3,1.62,.3]];po.hy=.3}put(k,t,x(u),z,r?-14:14,po,JOY)});
  }else{const c=L.abd[0],pt=eback(pr(t,c+1.25,c+1.55)),lv=t>=37.2;put('abduloh',t,x(.42),-1.35,lerp(-40,-6,pt),{hand:[[-.2,1.05,.24],[lerp(.24,.54,pt),lerp(.95,1.45,pt),lerp(.1,.18,pt)]],lean:-.03},t<c+1.2?{ang:-.6,br:1.1,smile:-.4}:{...SLY,smile:1});if(t<c+1.2)sweat(t,'abduloh');const w=go(t,37.2,38.2,[x(-.45),-1.35],[x(-2.4),-.9]);put('tek',t,w.x,w.z,lv?-70:44,lv?step(w.ph,1):{hand:[[-.24,.95,.1],t>c+1.6?[.17,1.68,.12]:[.12,1.16,.36]],hr:t>c+1.6?.14:0},t>c+1.5?{ang:.3,br:1,smile:-1,eye:1.15}:STRICT);put('guli',t,x(-1.35),-2.3,12,CLAP(t*.4),{smile:1});put('saloh',t,x(1.45),-2.35,-12,{},{smile:1,br:.6})}
 }else if(t<TEA){ // ---- 6. ikki o't orasida
  const r=runner(t),fell=t>=FALL,ph=(t-STR)*17;const say=.5+.5*Math.sin(t*9);
  put('said',t,-.95,-4.95,150,{hand:[[-.24,.95,.1],[.12,1.45+.05*Math.sin(t*10),.52]],lean:.1},{...SLY,smile:1,o:.3*say});AP1(true,.88,.1);TKT.visible=false;
  put('abduloh',t,-1.05,-15.5,34,{hand:[[-.12,1.45+.05*Math.sin(t*10+1),.52],[.24,.95,.1]],lean:.1},{...SLY,smile:1,o:.3*(1-say)});
  if(!fell){const po=step(ph,1);po.hand=[[-.38,1.2+.2*Math.sin(ph),.3],[.38,1.2-.2*Math.sin(ph),.3]];po.y=.05*Math.abs(Math.sin(ph));put('tek',t,-1.5,r.z,r.d>0?148:32,po,{ang:-.4,br:1,o:.6,eye:1.2,smile:-1});sweat(t,'tek');for(let j=0;j<5;j++){const q=(t*2.4+j/5)%1;_p.set(-1.5,.08+.25*q,r.z+r.d*(.3+.8*q));puffs.put(_p,_q.identity(),_s.setScalar(.12*(1-q)+.005),0xe8e2da)}
  }else{const u=eback(pr(t,FALL,FALL+.35));put('tek',t,-1.5,-10,64,{...SIT,hip:lerp(.8,.17,Math.min(1,u)),hand:[[-.32,.2,-.12],[.32,.2,-.12]],lean:-.12+.03*Math.sin(t*9),hr:.18*Math.sin(t*3),hy:.2*Math.cos(t*3)},{sq:.45,ang:-.6,br:.5,o:.45+.25*Math.sin(t*9)});sweat(t,'tek');for(let i=0;i<5;i++){const a=t*4+i*PI*.4;_p.copy(wp('tek',.24*Math.cos(a),.27+.03*Math.sin(a*2),.24*Math.sin(a)));conf[1].put(_p,_q.setFromEuler(_e.set(t*3,a,0)),_s.setScalar(.95))}}
  SHEET.forEach((o,i)=>{const t0=38.6+i*.41,a=t-t0;if(a<0)return;o.visible=true;const z0=runner(t0).z;const y=Math.max(.02+.003*i,1.4+1.2*a-1.1*a*a*.8);const fl=y<.05;const af=fl?Math.min(a,2.2):a;o.position.set(-1.75-(.2+hash(i))*Math.min(af,1.6)*.8,y,z0+(hash(i+5)-.5)*1.5*Math.min(af,1.6));o.rotation.set(fl?-PI/2:a*4+i,fl?0:a*3,hash(i)*6)});
 }else if(t<DAN){ // ---- 7. choy
  const w=pr(t,TEA-.2,47.3),e=eio(w),gv=eio(pr(t,48.9,49.5)),took=t>=DRINK,see=t>=SEE,j=t>=51.3;const nu=lerp(1.9,.72,e);const ph=(1-e)*9;
  st('nodira',t,nu,.05,-62,{...(w<1?fem('nodira',step(ph)):{}),lean:.1+.3*gv,hand:[[-.17,1.02-.15*gv,.38],took?[.24,.95,.12]:[.05,1.06-.24*gv,.42+.1*gv]]},{...CALM,smile:1,br:.5});
  st('tek',t,-.12,0,see?6:30,{...SIT,lean:j?-.02:.02,hand:see?[[-.17,.6,.42],[.17,.6,.42]]:took?[[-.3,.2,-.05],[.06,.78+.08*pr(t,DRINK+.2,DRINK+.5),.32]]:[[-.32,.2,-.12],[lerp(.32,.16,gv),lerp(.2,.72,gv),lerp(-.12,.4,gv)]],hy:see?0:.35,hp:see?.12-.18*pr(t,51.3,51.6):0,y:j?.03*Math.abs(Math.sin(t*12)):0},see?(j?{smile:1,br:1.2,ang:-.4,eye:1.2,o:.45}:{eye:1.4,br:1.3,o:.35}):{sq:lerp(.5,.9,pr(t,47.6,48.3)),ang:-.5,br:.7,smile:-.4});
  if(!see){hold(CUP,took?'tek':'nodira',1,[0,.07,.04]);DOC.visible=true;DOC.position.copy(CUP.position).add(V(0,-.045,0));DOC.quaternion.copy(A[took?'tek':'nodira'].r.quaternion);DOC.rotateX(-PI/2+.55);DOC.rotateZ(.1)}else{hold(DOC,'tek',0,[.17,.05,.05],[-.12,0,0]);const p=wp('tek',0,0,0);if(j)smile(t,p.x+.1,p.y,p.z)}
  SHEET.forEach((o,i)=>{o.visible=true;o.position.set(sx((hash(i)-.5)*3.4,-.9+hash(i+4)*.4),.02+.003*i,sz((hash(i)-.5)*3.4,-.9+hash(i+4)*.4));o.rotation.set(-PI/2,0,hash(i)*6)});
 }else if(t<HAS||(t>=SCR&&t<FRZ)){dancers(t);burst(t,DAN+.05,sx(0,-.2),2.0,sz(0,-.2),100);burst(t,GRP+.1,sx(-.8,0),2.0,sz(-.8,0),110);burst(t,57.5,sx(.7,0),2.0,sz(.7,0),110);burst(t,65.6,sx(0,0),2.1,sz(0,0),110)
 }else if(t<SCR){ // ---- 8a. Hasan oladi
  const c=L.has[0],p=t>=PHN;if(!p){dancers(t);['guli','farida','shahzoda','nodira'].forEach(k=>A[k].r.visible=false);st('hasan',t,-.72,1.25,150,{hand:[[-.1,1.32,.36],[.12,1.34,.36]],hip:.84,hr:.08*Math.sin(t*6)},JOY);hold(PHS[3],'hasan',1,[-.09,.09,.02],[0,PI,0])}
  else{const tap=bump(t,61.9,62.2);st('hasan',t,0,.6,-8,{hand:[[-.13,1.24,.36],[lerp(.16,-.03,tap),1.27,.38]],hp:t<c+.8?.12:-.03,y:.05*bump(t,c+1.5,c+1.9),hr:.05*Math.sin(t*8)},{smile:1,br:1,ang:-.3});hold(PHS[3],'hasan',0,[.03,.09,.03],[-.35,0,0]);[['saloh',-.85,-.4,20],['guli',.85,-.45,-20]].forEach(([k,u,v,y],i)=>st(k,t,u,v,y,CLAP(t+i*.2),JOY))}
 }else{ // ---- 8b. tekshiruvchi qotdi
  dancers(t,1);st('hasan',t,-.78,.45,42,{hand:[[-.24,.95,.1],[.2,1.36,.42]],lean:.05,hip:.84},JOY);hold(PHS[3],'hasan',1,[0,.09,.05],[0,PI,.06]);A.nodira.r.visible=false;A.farida.r.visible=true;sad=eio(pr(t,FRZ,FRZ+.5));
  for(let i=0;i<10;i++){const u=((t-FRZ)*.6+i/10)%1;_p.set(sx(-.62+.3*(hash(i)-.5),.75),1.75+.8*u,sz(-.62+.3*(hash(i)-.5),.75));conf[0].put(_p,_q.setFromEuler(_e.set(0,SA*RAD,.6)),_s.setScalar(.9*Math.sin(PI*u)+.01))}
 }
 if(out&&!A.said.r.visible)AP1(false);
 PALE.color.copy(skin0).lerp(_cc.set(0xdfe9ee),.75*sad);
 DOOR.rotation.y=door;SIGN.rotation.set(0,PI,0);puffs.end();drops.end();teaI.end();bills.end();conf.forEach(c=>c.end());return SHOT.at(t)}
function lerp3(a,b,u){return a.map((v,i)=>lerp(v,b[i],u))}
const _cc=new THREE.Color();

// ---------- kameralar ----------
const SHOT=shots(),sh=SHOT.sh,x=v=>X0+v,P=(u,y,v=0)=>[sx(u,v),y,sz(u,v)];
sh(0,TWO,[-.5,1.63,-1.3],[-3,3],0,[1.0,.72],{cl:1});
sh(TWO,MODA,[[-.1,1.42,-1.6],[-.05,1.48,-1.6]],[-6,2],1,[2.1,1.65],{cl:1});
sh(MODA,FIND,[[.1,1.42,-1.6],[.1,1.3,-1.6]],[4,-2],1,[1.75,2.2],{cl:1});
sh(FIND,DOCI,[[-4.4,1.35,-1.8],[-4.4,1.4,-1.8]],[6,-2],3,[3.1,2.7]);
sh(DOCI,DUST,[[4.3,1.0,-1.85],[4.25,1.08,-1.85]],[8,14],14,[1.75,1.5],{cl:1});
sh(DUST,TURN,[[4.35,1.4,-2.95],[4.7,1.4,-2.95]],[-8,0],1,[1.9,1.8],{cl:1});
sh(TURN,WIN,[[4.85,1.45,-2.9],[5.0,1.48,-2.9]],[-2,3],1,[1.9,1.75],{cl:1});
sh(WIN,EXIT,[[-.1,1.45,-2.6],[-.1,1.48,-2.7]],[5,-3],1,[2.85,2.65],{cl:1});
sh(EXIT,RIV,[-.5,1.4,-3],[0,2],1,[3.1,3.2]);
sh(RIV,FK1,[[x(0),1.3,-1.6],[x(-.3),1.3,-1.6]],[4,-3],2,[3.9,4.4]);
sh(FK1,FK2,[[x(-.4),1.42,-1.8],[x(-.4),1.48,-1.8]],[-5,3],1,[2.4,2.1],{cl:1});
sh(FK2,ASK,[[x(1.1),1.35,-1.9],[x(1.25),1.4,-1.9]],[4,-4],1,[2.7,2.5],{cl:1});
sh(ASK,ALL,[[x(-.02),1.45,-1.4],[x(-.02),1.5,-1.4]],[-4,3],1,[2.0,1.7],{cl:1});
sh(ALL,AKAM,[x(0),1.35,-1.6],[0,0],1,[4.0,3.5]);
sh(AKAM,STR,[[x(.02),1.45,-1.4],[x(.02),1.48,-1.4]],[4,-3],1,[1.9,2.1],{cl:1});
sh(STR,42.8,[[-1.4,1.35,-10],[-1.4,1.35,-10]],[84,78],3,[4.1,3.8],{fol:'tek',far:1});
sh(42.8,TEA,[[-1.4,1.0,-9.8],[-1.4,.85,-10]],[80,72],5,[6.0,2.5],{far:1,q:.6});
sh(TEA,SEE,[P(.32,1.05),P(.28,1.0)],[SA-4,SA+3],4,[2.6,2.0],{far:1});
sh(SEE,DAN,[P(-.1,.85),P(-.1,.9)],[SA,SA],3,[1.7,1.35],{far:1,cl:1});
sh(DAN,GRP,[P(0,1.25),P(0,1.3)],[SA-6,SA+6],1,[2.5,2.1],{far:1});
sh(GRP,HAS,[P(0,1.3,-.3),P(0,1.3,-.3)],[SA+6,SA-6],3,[5.2,5.7],{far:1});
sh(HAS,PHN,[P(-.1,1.45,.6),P(-.05,1.45,.6)],[SA-3,SA+3],1,[2.7,2.5],{far:1});
sh(PHN,SCR,[P(0,1.62,.6),P(0,1.68,.6)],[SA+4,SA-2],0,[1.9,1.5],{far:1,cl:1});
sh(SCR,FRZ,[P(0,1.3),P(0,1.3)],[SA-3,SA+3],1,[2.9,2.7],{far:1});
sh(FRZ,TOTAL+1,[P(-.2,1.45,.2),P(-.12,1.55,.2)],[SA+2,SA-1],0,[2.5,1.75],{far:1,cl:1});
const SHK=[[0,.3,.015],[SLAP,.25,.03],[ENT,.4,.02],[ALL+.15,.35,.02],[FALL,.4,.04],[DAN,.4,.02],[FRZ,.4,.03]];

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("fartukdasiz moda jarima ana u kim akam choy internetga".split(' '));
const {caption,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
const pp=(t,a,b)=>pr(t,a,a+.25)*(1-pr(t,b-.15,b));
const heart=(x,y,r,a)=>{g2.save();g2.translate(x,y);g2.scale(r,r);g2.globalAlpha=a;g2.fillStyle='#ff3b5c';g2.strokeStyle='#fff';g2.lineWidth=.12;g2.beginPath();g2.moveTo(0,.8);g2.bezierCurveTo(-1.3,-.1,-.8,-1.1,0,-.45);g2.bezierCurveTo(.8,-1.1,1.3,-.1,0,.8);g2.fill();g2.stroke();g2.restore()};
const views=t=>{const u=pr(t,SCR+.25,65.7);const n=t<SCR+.25?1:Math.min(1e6,Math.round(Math.pow(10,6*u)));return String(n).replace(/\B(?=(\d{3})+$)/g,' ')};
function screen(t){const f=FS,rx=70*f,ry=150*f,rw=W-140*f,rh=H-330*f,r=70*f,z=1+.02*Math.sin(t*9)*(t>65.7?1:0);g2.save();g2.fillStyle='#17151f';g2.beginPath();g2.rect(0,0,W,H);g2.roundRect(rx,ry,rw,rh,r);g2.fill('evenodd');g2.lineWidth=12*f;g2.strokeStyle='#7a4fb0';g2.beginPath();g2.roundRect(rx,ry,rw,rh,r);g2.stroke();
 g2.fillStyle='#17151f';g2.beginPath();g2.roundRect(W/2-130*f,ry+22*f,260*f,50*f,25*f);g2.fill();
 for(let i=0;i<12;i++){const u=(t*.75+i/12)%1;heart(rx+rw-110*f+60*f*Math.sin(u*6+i),ry+rh*.78-u*rh*.6,(24+16*hash(i))*f,(1-u)*pr(t,SCR+.3,SCR+.8))}heart(rx+rw-90*f,ry+rh*.82,46*f*(1+.12*Math.sin(t*12)),1);
 g2.textAlign='left';g2.textBaseline='middle';g2.font=`${40*f}px Russo`;g2.lineJoin='round';g2.lineWidth=10*f;g2.strokeStyle='#121a24';g2.fillStyle='#fff';for(const [s,y] of[['@hasan_video',rh-150*f],['Tekshiruvchi raqsda!',rh-90*f]]){g2.strokeText(s,rx+44*f,ry+y);g2.fillText(s,rx+44*f,ry+y)}g2.restore();
 badge(views(t)+" KO'RISH",W*.5,H*.2,pr(t,SCR+.05,SCR+.3)*z,t>65.7?'#e0302a':'#121a24',t>65.7?'#fff':'#ffd23f',t>65.7?78:84)}
function overlay(t){g2.drawImage(R.domElement,0,0);
 const B=(a,b,s,bg,fg,z)=>{if(t>a&&t<b){badge(s,W*.5,H*.2,pp(t,a,b),bg,fg,z);return true}};
 if(t<1.4){badge("DO'KON • 7-QISM",W*.5,H*.2,1-pr(t,1.25,1.4),'#f27a9b','#fff',76);return}
 if(t>=SCR&&t<FRZ){screen(t);return}
 if(t>68.2){badge('DAVOMI 8-QISMDA...',W*.5,H*.2,pr(t,68.2,68.55),'#ffd23f','#121a24',78);return}
 if(B(8.2,DOCI,'HUJJAT QANI?!','#e0302a','#fff',92)||B(DOCI+.2,DUST,'CHOYNAK TAGIDA!','#3c9a5f','#fff',82)||B(ENT,FK1,'TEKSHIRUVCHI KELDI!','#e0302a','#fff',68)||B(FK1,ASK,'HAMMA «ISHLAYAPTI»','#121a24','#ffd23f',72)||B(STR+.2,FALL,'HOJAYIN QAYSI BIRI?!','#121a24','#ffd23f',68)||B(SEE+.1,DAN,'HUJJAT TOPILDI!','#3c9a5f','#fff',82)||B(HAS+.1,PHN,'HASAN OLYAPTI...','#7a4fb0','#fff',80)||B(FRZ+.1,68.1,'1 000 000!!!','#e0302a','#fff',104))return;
 caption(t)}
window.renderAt=t=>{const s=update(t);const c=shotCam(t,s,SHK);const o=t>=STR;ENDS.visible=o;sky.position.copy(cam.position);sun.target.position.copy(c);sun.position.copy(c).add(o?V(14,15,8):V(6,20,14));
 sun.intensity=2;hemi.intensity=1.45;hemi.color.set(0xfff6ee);if(club)hemi.color.lerp(_cc.setHSL((t*.12)%1,.8,.7),.35*club);for(const [m,c0] of neon)m.color.copy(c0).multiplyScalar(.82+.18*Math.sin(t*7+c0.r*5));
 sir[0].scale.setScalar(.3);sir[1].scale.setScalar(.3);pct.rotation.z=.12*Math.sin(t*5);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.5,TOTAL);let fl=0;for(const q of[RIV,STR,FRZ])if(Math.abs(t-q)<.15)fl=Math.max(fl,.5*(1-Math.abs(t-q)/.15));post.uniforms.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=update(t);shotCam(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
