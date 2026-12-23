// «Do'kon» 4-qism: «Josus» — umumiy dunyo ../dokon/world.js da. Raqib do'kon ichi x=40 atrofida alohida qurilgan (X0).
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,ctex,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,shadowAll,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
import {addClients,rival,actor,A,ANG,BX,CROSS,DOOR,FS,H,HIPS,ITEM,ITEM2,JAR,L,M,PHONE,PI,PROPS,R,RAD,REST,S,SIGN,SP,W,cam,sun,hemi,sky,go,hold,mix,product,puffs,put,rage,sk,sk2,steam,step,text,shots,shotCam} from '../dokon/world.js';
window.TOTAL=TOTAL;addClients();
const X0=40,Q1=5.4,ROW=7.5,DIS=13.5,STR=19.4,IN=25,HIDE=28,PICK=31.6,JARC=34.6,BD=37,FALL=40.9,AZ=42.9,OFF=47.6,SPOT=48.7,BOT=52.3,WHO=56.6,TAN=58.4,GL=59.95,UKA=62,TWO=64.1,END=66.4;
// ---------- odamlar ----------
Object.assign(A,{abduloh:actor({skin:sk2,shirt:0xf6f1ff,pants:0xe6def5,hair:0x1c1512,iris:0x5a3a1e,quiff:1,tie:0xffc83a,ph:.3}),
 c5:actor({skin:sk,shirt:0xa04a3a,pants:0x2a2d36,hair:0x15100d,iris:0x3a2a1a,quiff:1,ph:.6}),
 c6:actor({fem:1,skin:0xf7cba8,shirt:0x3a6ab0,pants:0x223a60,hair:0xf27a9b,brow:0x2a1a12,iris:0x4a2f1a,scarf:0xf27a9b,scarf2:0xffffff,ph:1.6}),
 c7:actor({skin:0xf7cfae,shirt:0xffffff,pants:0x3d5a86,hair:0x5a3a1e,iris:0x4a6a8a,quiff:1,ph:2.7})});
const black=toon({color:0x14121c}),lens=toon({color:0x1a1826}),goldM=toon({color:0xffc83a});
const mkSh=p=>{const g=grp(0,0,0,p);for(const s of[-1,1]){const l=mesh(SPHs,lens,s*.064,.035,.168,g);l.scale.set(.062,.046,.02);const a=box(.008,.014,.17,black,s*.135,.045,.08,g);a.rotation.y=s*.12;const k=mesh(SPHs,M.white,s*.064-.02,.052,.187,g);k.scale.set(.014,.006,.004);k.layers.set(1)}box(.05,.012,.012,black,0,.05,.178,g);return g};
const SHD=mkSh(A.abduloh.head),SHD2=mkSh();{const c=mesh(new THREE.TorusGeometry(.1,.012,8,26),goldM,0,-.2,.06,A.abduloh.head);c.rotation.x=1.99}
// niqob: shlyapa, mo'ylov, sharf
const hatM=toon({color:0x6b4a2e}),HAT=grp(0,.13,-.01,A.said.head);{const b=mesh(CYLc,hatM,0,0,0,HAT);b.scale.set(.27,.018,.27);const c=mesh(new THREE.CylinderGeometry(.13,.168,.17,22),hatM,0,.085,0,HAT);const r=mesh(new THREE.CylinderGeometry(.168,.172,.04,22),black,0,.03,0,HAT)}
const mkM=p=>{const g=grp(0,0,0,p);for(const s of[-1,1]){const a=mesh(SPHs,black,s*.045,0,0,g);a.scale.set(.055,.024,.02);a.rotation.z=-s*.25;const b=mesh(SPHs,black,s*.098,.006,-.012,g);b.scale.set(.03,.014,.014);b.rotation.z=s*.75}return g};
const MUS=mkM(A.said.head);MUS.position.set(0,-.047,.155);const MUS2=mkM();MUS2.scale.setScalar(1.32);
const SCF=grp(0,-.2,0,A.said.head);{const m=toon({color:0xc23a4a});const a=mesh(new THREE.TorusGeometry(.1,.045,10,24),m,0,0,0,SCF);a.rotation.x=PI/2;a.scale.set(1.05,1,1);const t=rbox(.075,.26,.03,.012,m,.06,-.14,.13,SCF);t.rotation.z=.15}
const FLY=grp();{mesh(SPHs,black,0,0,0,FLY).scale.set(.016,.014,.022);for(const s of[-1,1]){const w=mesh(SPHs,toon({color:0xcfe8ff}),s*.018,.012,-.004,FLY);w.scale.set(.018,.003,.011);w.rotation.z=s*.4}}
{const p=mesh(new THREE.PlaneGeometry(.125,.05),basic({map:text(300,120,'#fdfaf5','#e0302a',["DO'KON"],66)}),0,0,.077,JAR);p.layers.set(1);for(const b of BX){const q=mesh(new THREE.PlaneGeometry(.36,.15),basic({map:text(360,150,'#fdfaf5','#e0506a',["DO'KON"],82)}),0,-.02,.216,b);q.layers.set(1)}}
const MINE=[SHD2,MUS2,FLY];MINE.forEach(shadowAll);
const {RV,sir,pct}=rival(basic({color:0xfff0b8}));
// ---------- raqib do'kon ichi ----------
const RI=grp(X0,0,0);const neon=[],nM=(c)=>{const m=basic({color:c});neon.push([m,new THREE.Color(c)]);return m};let BDOOR,PCT2;{const fl=ctex(256,256,(g,w,h)=>{g.fillStyle='#4a2a6a';g.fillRect(0,0,w,h);g.fillStyle='#5d3785';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2);g.strokeStyle='#ffc83a';g.lineWidth=4;g.strokeRect(0,0,w/2,h/2);g.strokeRect(w/2,h/2,w/2,h/2)});fl.repeat.set(10,8);
 const f=mesh(new THREE.PlaneGeometry(14,11),toon({map:fl}),0,0,1.4,RI);f.rotation.x=-PI/2;f.receiveShadow=true;const wl=toon({color:0x9a3468}),wd=toon({color:0x7a2454});
 const w=box(14,5.4,.16,wl,0,2.7,-4.08,RI);w.receiveShadow=true;for(let i=0;i<14;i+=2)box(1,5.4,.02,wd,-6.5+i,2.7,-3.99,RI);for(const s of[-1,1])box(.2,5.4,11,wd,s*7,2.7,1.4,RI);box(14,.18,.06,goldM,0,.09,-3.96,RI);box(14,.1,.1,nM(0x4ff0ff),0,3.62,-3.94,RI);
 // javon
 for(let r=0;r<4;r++){const y=.35+r*.62;box(2.9,.05,.46,goldM,-.65,y,-3.74,RI);box(2.9,.02,.02,nM(0xff6ad0),-.65,y-.03,-3.5,RI);for(let i=0;i<10;i++)product(Math.floor(hash(r*7+Math.floor(i/3)+40)*8),-1.92+i*.283,y+.025,-3.7,RI,1.3)}for(const s of[-1,1])box(.07,2.75,.48,goldM,-.65+s*1.46,1.38,-3.74,RI);
 mesh(new THREE.PlaneGeometry(2.7,.55),basic({map:text(1080,220,'#1b1030','#ffd23f',['SUPER'],170)}),-.65,3.12,-3.9,RI);
 // orqa eshik
 box(1.5,2.6,.08,goldM,-3.35,1.3,-3.97,RI);box(1.24,2.42,.09,basic({color:0x1a1226}),-3.35,1.21,-3.95,RI);BDOOR=grp(-3.97,0,-3.88,RI);box(1.24,2.42,.06,toon({color:0x4a3a6a}),.62,1.21,0,BDOOR);mesh(new THREE.PlaneGeometry(.8,.22),basic({map:text(400,110,'#ffd23f','#1b1030',['OMBOR'],70)}),.62,1.75,.035,BDOOR);
 // zina
 for(let i=0;i<9;i++){const x=1.45+i*.29,h=.2*(i+1);box(.29,h,1.2,toon({color:0x5a2a78}),x,h/2,-3.35,RI).receiveShadow=true;box(.03,.03,1.2,nM(0xffd23f),x-.145,h-.015,-3.35,RI)}box(2.6,1.8,1.2,toon({color:0x5a2a78}),5.21,.9,-3.35,RI);
 const rl=box(3.05,.05,.05,goldM,2.62,1.9,-2.72,RI);rl.rotation.z=Math.atan2(.2,.29);for(let i=0;i<4;i++)box(.035,.85,.035,goldM,1.5+i*.75,.42+.15+i*.517,-2.72,RI);
 for(const s of[-1,1])box(.42,2.6,.1,toon({color:0xc2243a}),4.6+s*.55,3.1,-3.9,RI);
 // ko'rgazma tumbasi
 const st=grp(.15,0,-2.0,RI);mesh(CYLc,goldM,0,.05,0,st).scale.set(.52,.1,.52);const c=mesh(CYLc,toon({color:0xf27a9b}),0,.5,0,st);c.scale.set(.42,.82,.42);mesh(CYLc,M.white,0,.93,0,st).scale.set(.48,.05,.48);for(let i=0;i<9;i++)product(3+i,Math.cos(i*.7)*.34,.955,Math.sin(i*.7)*.34,st,1.3);mesh(CYLc,goldM,0,1.05,0,st).scale.set(.2,.2,.2);product(0,0,1.15,0,st,1.8);
 const q=mesh(new THREE.PlaneGeometry(.62,.36),basic({map:text(310,180,'#e0302a','#fff',['−50%'],100)}),0,.52,.44,st);
 for(let i=0;i<5;i++){const l=mesh(SPHs,nM(0xfff0b8),-4+i*2,4.0,-1.6,RI);l.scale.setScalar(.17);box(.02,1.3,.02,black,-4+i*2,4.7,-1.6,RI)}}
const jarAt=[-.9,-1.55];
// ---------- chiroq ----------
const TOR=new THREE.SpotLight(0xfff0d0,0,0,.3,.25,0);S.add(TOR,TOR.target);
const BEAM=mesh(new THREE.ConeGeometry(1,1,28,1,true),basic({color:0xffedb8,transparent:true,opacity:.045,depthWrite:false,side:DS,blending:THREE.AdditiveBlending}),0,0,0);BEAM.geometry.translate(0,-.5,0);BEAM.layers.set(1);BEAM.frustumCulled=false;
function spot(x,y,z,r=.75){TOR.intensity=3;const a=V(x+.6,4.9,z+2.2),b=V(x,y,z);TOR.position.copy(a);TOR.target.position.copy(b);TOR.target.updateMatrixWorld();const l=a.distanceTo(b);TOR.angle=Math.atan(r/l);BEAM.visible=true;_v.subVectors(b,a).normalize();BEAM.position.copy(a);BEAM.quaternion.setFromUnitVectors(V(0,-1,0),_v);BEAM.scale.set(r,l,r)}
const stars=new Inst(new THREE.OctahedronGeometry(1,0),basic({color:0xfff6c0}),40);
const glint=(t,x,y,z)=>{for(let i=0;i<10;i++){const u=(t*.9+hash(i))%1;_p.set(x+(hash(i+5)-.5)*.75,y+(hash(i+9)-.5)*1.3,z+.25);const s=.03*Math.sin(PI*u);stars.put(_p,_q.identity(),_s.set(s*.35,s*1.4,s*.35));stars.put(_p,_q,_s.set(s*1.4,s*.35,s*.35))}};
const lampCol=M.lamp.color.clone();
const WOW={eye:1.3,br:1.3,o:.5},JOY={smile:1,br:.9,ang:-.2,o:.45},SLY={ang:.25,smile:.7,sq:.6,br:.2};
const SNEAK=(ph)=>{const p=step(ph);p.lean=.26;p.hip=.8+.04*Math.abs(Math.sin(ph));p.foot[0][1]*=2.4;p.foot[1][1]*=2.4;p.hand=[[-.13,1.12+.05*Math.sin(ph),.4],[.13,1.12-.05*Math.sin(ph),.4]];return p};
const fem=(k,po)=>{if(A[k].skirt&&po.foot)for(const f of po.foot){f[2]*=.4;f[1]*=.1}return po};
let light=1,club=0;const stY=x=>cl((x-1.2)/2.65)*1.82;

function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const p of MINE)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;puffs.begin();stars.begin();
 light=1;club=0;TOR.intensity=0;BEAM.visible=false;let door=0;SIGN.visible=true;RI.visible=t>=IN;RV.visible=t<IN;BDOOR.rotation.y=0;
 HAT.visible=MUS.visible=SCF.visible=t>=STR;HAT.position.set(0,.13,-.01);HAT.rotation.set(0,0,0);MUS.position.set(0,-.047,.155);MUS.rotation.set(0,0,0);SHD.visible=t<GL+.25;
 if(t<Q1){ // ---- 1. bo'sh do'kon, pashsha
  const sl=eback(pr(t,1.12,1.24)),bk=eio(pr(t,1.7,1.95)),s=sl*(1-bk),b=L.c1[0];const jo=t>b+1.95;
  put('said',t,1.6,-1.4,4,t<2?mix({hand:[[-.2,.98,.2],[.2,.98,.2]],hr:.12,hp:.06},{hand:[[-.2,.98,.2],[.03,1.68,.24]],hr:-.12,hp:-.05},s):jo?{hand:[[-.24,.97,.1],[.2,1.62+.03*Math.sin(t*12),.26]],lean:.04}:{hand:[[-.42,1.15+.06*Math.sin(t*10),.25],[.42,1.15+.06*Math.sin(t*10+1),.25]]},t<1.12?{sq:.55,smile:-.6,ang:-.2,br:.2}:t<2?{ang:.4,sq:.35,smile:-.8}:jo?{ang:.3,smile:.7,br:.7,eye:1.1}:ANG);
  FLY.visible=true;const on=eio(pr(t,.55,.85))*(1-pr(t,1.1,1.2));FLY.position.set(1.6+lerp(.36*Math.sin(t*5.3),.02,on),1.6+lerp(.2*Math.sin(t*8.1),.03,on),-1.4+lerp(.45+.1*Math.cos(t*5.3),.26,on));FLY.rotation.set(0,t*3*(1-on),.3*Math.sin(t*60)*(1-on));
  put('farida',t,.72,-2.35,16,{hand:[[-.07,1.22,.36],[.09,1.22,.36]],hp:.28},{smile:.3,sq:.8});hold(PHONE,'farida',0,[.07,.07,0],[-.45,0,0]);put('guli',t,2.7,-2.5,-14,{hand:[[-.12,1.1,.26],[.06,1.44,.24]],hr:.22,hp:.12},{sq:.35,smile:-.4,ang:-.2});
 }else if(t<ROW){ // derazadan: raqibga navbat
  ['c1','c2','opa','c3','c5','c4','c6','c7'].forEach((k,i)=>put(k,t,-1.7-i*.62+(i>4?.3:0),-15.7+(i%2)*.35,82+10*Math.sin(t*2+i),{hand:[[-.2,.95,.15],[.3,i%2?1.55+.1*Math.sin(t*11+i):.95,.2]],y:.06*Math.abs(Math.sin(t*6+i*1.1))},JOY));
 }else if(t<DIS){ // ---- 2. hamma bir qadam orqaga
  const b=eio(pr(t,8.45,8.75)),tr=eio(pr(t,9.15,9.45)),c2=L.c2[0];
  put('said',t,2.1,-1.0,lerp(0,-150,tr)*(t<12.2?1:1-eio(pr(t,12.2,12.6))),t<8.9?{hand:[[-.24,.97,.1],[.3,1.55,.3]],y:.03*Math.abs(Math.sin(t*6))}:t<12.4?{hand:[[-.3,1.0,.2],[.3,1.0,.2]]}:{hand:[[-.1,1.3,.3],[.1,1.3,.3]],y:.08*bump(t,12.45,12.8)},t<8.9?{ang:.3,smile:.4,br:.5}:t<12.4?{ang:.3,smile:-.5}:WOW);
  [['saloh',1.45,-1.5],['shahzoda',2.75,-1.5],['guli',.95,-1.95],['nodira',2.1,-2.1],['farida',3.25,-1.95],['hasan',1.65,-2.5]].forEach(([k,x,z],i)=>{const zz=z-.75*b+.35;let po=b>0&&b<1?fem(k,step(b*PI)):{hand:[[-.2,.72,.08],[.2,.72,.08]]};let f={smile:0,br:.8,eye:1.15,ang:-.3};let y=0;
   if(t>8.8&&t<10){po.hy=.4*Math.sin(t*3+i*2);f={smile:.5,ang:-.4,br:1,sq:.9}}if(t>=c2){const cp=Math.abs(Math.sin(t*13+i));po={hand:[[-.05-.12*cp,1.25,.34],[.05+.12*cp,1.25,.34]],y:.03*cp};f=JOY}
   if(k=='saloh'&&t>=c2){const p=eback(pr(t,c2+1.6,c2+1.85));po=mix({hand:[[-.36,1.4,.2],[.36,1.4,.2]]},{hand:[[-.24,.97,.1],[.36,1.34,.42]],lean:.08},p);f={smile:1,br:.9,ang:-.15};y=24*p}put(k,t,x,zz,y,po,f)});
 }else if(t<STR){ // ---- 3. niqob
  const h=pr(t,13.95,14.3),m=pr(t,14.95,15.25),c=pr(t,15.95,16.25);HAT.visible=h>0;MUS.visible=m>0;SCF.visible=c>0;HAT.position.y=.13+.55*(1-eback(h));HAT.rotation.z=.5*(1-h);MUS.position.z=.155+.5*(1-eback(m));SCF.position.y=-.2;SCF.scale.setScalar(.3+.7*eback(c));const d=bump(t,14.2,14.5)+bump(t,15.15,15.45)+bump(t,16.15,16.45);
  const c3=L.c3[0],pz=t>16.7;put('said',t,2.1,-1.4,0,pz?{hand:[[-.24,.97,.1],[.12,1.42,.3]],hy:.35*Math.sin(t*2.2)}:{y:-.05*d,hand:[[-.27,.72,.06],[.27,.72,.06]]},pz?{ang:.35,sq:.7,smile:.3}:{eye:1+.25*d,sq:d>.1?1:.7,smile:-.5,ang:-.2,br:d});
  const reach=(u)=>({hand:[[-.2,lerp(.95,1.5,u),.4],[.2,lerp(.95,1.5,u),.4]],lean:.06});const g=t>c3-.1;
  put('guli',t,1.42,-1.35,g?18:62,g?{hand:[[-.36,1.35+.05*Math.sin(t*10),.25],[.36,1.35+.05*Math.sin(t*10+1),.25]]}:reach(bump(t,13.6,14.6)+bump(t,15.7,16.6)),{smile:1,br:.7});put('shahzoda',t,2.8,-1.35,g?-18:-62,g?{hand:[[-.06-.1*Math.abs(Math.sin(t*12)),1.25,.34],[.06+.1*Math.abs(Math.sin(t*12)),1.25,.34]]}:reach(bump(t,14.6,15.6)),{smile:1,br:.7});
  put('nodira',t,2.1,-2.35,0,CROSS,{sq:.7,smile:-.2,ang:.1});
 }else if(t<IN){ // ko'chada: xola darrov taniydi
  const w=go(t,STR-.2,21.4,[.5,-5.7],[-2.2,-5.7]),c4=L.c4[0],fz=t>c4+.95;put('said',t,w.x,w.z,fz?180:-96,w.on?SNEAK(w.ph*1.3):fz?{hand:[[-.27,.72,.06],[.27,.72,.06]],y:.07*bump(t,c4+.95,c4+1.2),hy:.1*Math.sin(t*2)}:Object.assign(SNEAK(0),{hy:.2}),fz?{eye:1.35,br:1.3,smile:-.5}:SLY);
  const o=go(t,20.2,22.0,[-5.2,-6.2],[-3.05,-6.05]),bye=t>23.75;const o2=go(t,23.75,25.4,[-3.05,-6.05],[-5.2,-6.3]);const po=fem('opa',step((bye?o2.ph:o.ph)*1.2));put('opa',t,bye?o2.x:o.x,bye?o2.z:o.z,bye?-94:t<21.7?90:128,t<21.5||bye?po:{hand:[[-.2,.95,.15],[.3,1.5+.1*Math.sin(t*14),.25]],hp:.12*bump(t,21.8,22.4)},{smile:1,br:.8});
  const f=eio(pr(t,23.5,23.8));[['guli',-3.45,-3.5],['saloh',-2.7,-3.5]].forEach(([k,x,z],i)=>put(k,t,x,z,180,mix({hand:[[-.28,1.34,.22],[.28,1.34,.22]]},{hand:[[-.24,1.0,.1],[.05,1.68,.2]],hp:.25},f),f>.5?{smile:-.8,sq:.2}:{smile:.6,br:.6}));
 }else if(t<BD){ // ---- 4. raqib do'kon ichida
  club=1;[['c1',-2.0,-2.9,160,ITEM],['c3',-.9,-3.0,190,null],['c2',2.7,-1.7,-70,null],['opa',3.5,-1.9,-90,ITEM2]].forEach(([k,x,z,y,it],i)=>{if(t>PICK&&i==1)return;put(k,t,X0+x,z,y+12*Math.sin(t*2+i),{hand:[[-.24,.95,.1],[.2,1.35+.08*Math.sin(t*8+i),.36]],y:.03*Math.abs(Math.sin(t*7+i))},JOY);if(it)hold(it,k,1,[0,0,.03])});
  if(t<HIDE){const w=go(t,IN-.3,HIDE+.2,[-3.4,-1.0],[-.3,-1.0]);put('said',t,X0+w.x,w.z,72,Object.assign(SNEAK(w.ph*1.4),{hy:.35*Math.sin(t*2.6)}),SLY)}
  else if(t<PICK){const i=t<29.1?0:t<30.3?1:2,a=[28.15,29.25,30.45][i],e=[28.95,30.1,31.6][i],u=eback(pr(t,a,a+.2))*(1-pr(t,e-.15,e));put('said',t,X0+[-.42,.72,.15][i],-2.62,[8,-8,0][i],{y:-1.05+[.72,.72,.8][i]*u,hy:.4*Math.sin((t-a)*5)*u,hand:[[-.2,1.3,.2],[.2,1.3,.2]]},{eye:1.15,ang:.2,br:.5,smile:.2})}
  else{const p=eio(pr(t,31.9,32.5)),c=L.c5[0],r=t>c+1.15;put('said',t,X0+jarAt[0],jarAt[1],lerp(60,8,pr(t,32.4,32.8)),{hand:[[-.15,lerp(.95,1.18,p),.3],[.22,lerp(.95,r?1.5:1.36,p),lerp(.55,.36,p)]],hp:r?0:.18,hy:r?0:-.2,y:.05*bump(t,c+1.1,c+1.35),hr:r?.05*Math.sin(t*20):0},r?{eye:1.4,br:1.4,ang:.2}:t>33.3?{eye:1.15,br:.5,ang:-.1,smile:-.3}:SLY);hold(JAR,'said',1,[0,.09,.05],[0,-(lerp(60,8,pr(t,32.4,32.8)))*RAD*.8-.1,0])}
 }else if(t<OFF){ // ---- 5. Aziz tovar bilan
  club=.8;BDOOR.rotation.y=-1.75*eback(pr(t,BD+.15,BD+.5))*(1);const w=go(t,BD+.35,BD+1.5,[-3.35,-4.6],[-2.2,-2.0]),dn=eio(pr(t,42.6,43.0));
  const turn=eio(pr(t,37.3,37.6));const mf=t>=FALL;MUS.visible=!mf;if(mf){const u=t-FALL;MUS2.visible=true;MUS2.position.set(X0-.55+.03*Math.sin(u*9),Math.max(.03,1.53-1.6*u-.6*u*u),-1.27);MUS2.rotation.set(-u*2,0,Math.sin(u*8)*.5*(u<.8))}
  const s7=L.c7[0];put('said',t,X0-.55,-1.55,lerp(8,-42,turn),t<s7?{hand:[[-.2,1.0,.2],[.22,1.2,.3]],hy:-.1}:t<AZ?{hand:[[-.4,1.4,.2],[.4,1.4,.2]],y:.12*bump(t,s7,s7+.3)}:Object.assign({},HIPS,{lean:.06}),t<38.5?{ang:.1,br:.6,eye:1.1}:t<s7?{eye:1.35,br:1.4,o:t>FALL-.3?.55:.25}:t<AZ?{eye:1.45,br:1.4}:{ang:.45,smile:-1});
  const po=w.on?step(w.ph):{};po.hand=dn<.5?[[-.22,.92,.42],[.22,.92,.42]]:[[-.36,1.2+.06*Math.sin(t*9),.24],[.18,1.5,.16]];if(t>AZ)po.hy=.35*Math.sin(t*2.6);if(dn>0&&dn<1){po.lean=.5*Math.sin(dn*PI);po.hip=.75}
  put('aziz',t,X0+w.x,w.z,w.on?w.yaw:t<AZ?16:26,po,t<AZ?{smile:.8,br:.8}:{ang:-.5,br:1.2,smile:-.7,eye:1.15});const P=A.aziz;P.r.updateMatrixWorld(true);BX.slice(0,3).forEach((b,i)=>{b.visible=true;_v.set((.015*Math.sin(t*8+i)+(i==2?.02:0))*(1-dn),lerp(.98+.31*i,.16+.313*i,dn)+(w.on?.02*Math.abs(Math.sin(w.ph)):0),lerp(.52,.62,dn));P.r.localToWorld(_v);b.position.copy(_v);b.rotation.set(0,P.r.rotation.y+.06*(i-1),0)});
 }else{ // ---- 6. Abduloh
  club=0;light=t<OFF+.1?.4:t<OFF+.2?.9:.13;BDOOR.rotation.y=-1.75;BX.slice(0,3).forEach((b,i)=>{b.visible=true;b.position.set(X0-1.93,.16+.313*i,-1.45);b.rotation.set(0,.45+.06*(i-1),0)});MUS.visible=false;
  const w=go(t,49.0,51.9,[4.1,-3.25],[.95,-2.0]);const bx=w.x,bz=bx>1.25?-3.2:lerp(-2.0,-3.2,pr(bx,.95,1.25)),by=stY(bx);const c9=L.c9[0],c11=L.c11[0];
  const off=eio(pr(t,GL-.25,GL+.1)),end=t>=TWO;const sx=end?.02:-.55,sy=end?14:lerp(-42,48,eio(pr(t,48.8,49.3)));
  const px=end?.78:bx;let bp=w.on?Object.assign(step(w.ph*1.5),{lean:-.03}):t<c9?HIPS:t<TAN?{hand:[[-.24,.97,.1],[.34,1.3+.05*Math.sin(t*3),.36]],hr:.08*Math.sin(t*1.8)}:{hand:[[-.24,.97,.1],[lerp(.3,.1,off),lerp(1.0,1.62,off)-.35*pr(t,GL+.25,GL+.7),lerp(.2,.26,off)+.1*pr(t,GL+.25,GL+.7)]],hp:.06*Math.sin(t*2)};
  if(w.on)bp.hand=[[-.24,.97,.1],[.3,1.0,.1]];let bf={ang:.2,br:.5,smile:1,sq:t>GL?.8:1};let sp,sf;
  if(t<c9){sp={hand:[[-.14,1.25,.26],[.14,1.25,.26]]};sf=WOW}else if(t<TAN){sp=t>L.c10[0]?wagg(t):Object.assign({},HIPS,{lean:.05});sf=ANG}else if(t<UKA){sp={hand:[[-.24,1.0,.15],[.24,1.0,.15]]};sf=t<GL+.2?{ang:.3,smile:-.5}:{eye:1.2+.25*pr(t,GL+.2,UKA),br:1.2,ang:-.2,o:.3}}else{sp={hand:[[-.36,1.4+.04*Math.sin(t*20),.2],[.36,1.4+.04*Math.sin(t*20+1),.2]],y:.1*bump(t,UKA+.1,UKA+.4)};sf={eye:1.5,br:1.5,smile:-.7}}
  if(end){const m=.22*Math.sin((t-TWO)*3.2),bl={ang:-.1,br:.9,eye:1.2};sp={hr:m,hand:[[-.24,.97,.1],[.12,1.42,.28]]};bp={hr:m,hand:[[-.24,.97,.1],[.12,1.42,.28]]};sf={...bl,smile:-.4};bf={...bl,smile:.9}}
  put('said',t,X0+sx,-1.45,sy,sp,sf);put('abduloh',t,X0+px,end?-1.45:bz,end?-14:w.on?-62:lerp(-36,-20,pr(t,51.9,52.2)),{...bp,y:end?0:by},bf);
  if(t>=GL+.25){SHD2.scale.setScalar(1.32);hold(SHD2,'abduloh',1,[-.05,.03,-.12],[.2,.3,.1])}if(t<TWO)glint(t,X0+px,by+1.2,(end?-1.45:bz));
  put('aziz',t,X0+(end?.4:-1.75),end?-2.35:-2.2,end?0:34,end?{hy:.6*Math.sin(t*4.2),hand:[[-.4,1.35,.2],[.4,1.35,.2]]}:{hand:[[-.14,1.25,.26],[.14,1.25,.26]],hy:.15*Math.sin(t*2)},WOW);
  if(end){light=1;club=.7}else if(t>SPOT){const u=t<c9?0:t<WHO?0:.0;spot(X0+(t>=UKA&&t<TWO?sx:t>=WHO&&t<TAN?sx:px),(t>=WHO&&t<TAN||t>=UKA?0:by)+1.0,t>=WHO&&t<TAN||t>=UKA?-1.45:bz,t<BOT?.85:.95)}
 }
 DOOR.rotation.y=-door;SIGN.rotation.set(0,PI,0);puffs.end();stars.end();if(t>=BOT)BEAM.visible=false;return SHOT.at(t)}
const wagg=t=>({hand:[[-.24,.97,.1],[.24,1.4+.08*Math.sin(t*14),.42]],lean:.14});

// ---------- kameralar ----------
const SHOT=shots(),sh=SHOT.sh,x=v=>X0+v;
sh(0,1.9,[[1.6,1.5,-1.4],[1.6,1.52,-1.4]],[-3,3],1,[1.55,1.15],{cl:1});
sh(1.9,Q1,[[1.65,1.38,-1.5],[1.62,1.42,-1.5]],[4,0],2,[1.95,1.55],{cl:1});
sh(Q1,ROW,[[-1.6,1.9,-16],[-3.0,1.7,-16]],[7,7.4],1,[4.6,4.9]);
sh(ROW,9.9,[2.1,1.15,-1.6],[0,0],4,[3.0,3.25]);
sh(9.9,12.3,[[1.8,1.38,-1.4],[1.75,1.42,-1.4]],[-8,-2],2,[1.9,1.6],{cl:1});
sh(12.3,DIS,[2.1,1.45,-1.0],[0,0],1,[1.4,1.1],{cl:1});
sh(DIS,17.1,[2.1,1.45,-1.4],[-4,4],2,[1.75,1.6],{cl:1});
sh(17.1,STR,[[1.9,1.42,-1.4],[1.85,1.45,-1.4]],[-2,2],1,[1.75,1.55],{cl:1});
sh(STR,21.5,[[-1.5,1.35,-5.6],[-2.6,1.35,-5.6]],[176,180],2,[2.6,2.5],{out:1,cl:1});
sh(21.5,IN,[[-2.65,1.38,-5.7],[-2.5,1.42,-5.7]],[180,178],1,[2.35,2.0],{out:1,cl:1});
sh(IN,HIDE,[[x(-1.4),1.75,-2.4],[x(-.4),1.65,-2.4]],[-6,4],4,[4.3,3.7]);
sh(HIDE,PICK,[x(.15),1.2,-2.2],[-3,3],3,[2.1,1.85],{cl:1});
sh(PICK,JARC,[[x(-.6),1.32,-1.6],[x(-.8),1.38,-1.6]],[4,0],2,[1.9,1.5],{cl:1});
sh(JARC,BD,[x(-.78),1.55,-1.5],[0,0],0,[1.05,.9],{cl:1});
sh(BD,FALL-.3,[[x(-1.5),1.35,-2.3],[x(-1.25),1.3,-2.0]],[4,0],3,[3.3,2.85]);
sh(FALL-.3,AZ-.1,[x(-.55),1.48,-1.5],[-22,-18],1,[1.25,1.1],{cl:1});
sh(AZ-.1,OFF,[[x(-1.9),1.38,-2],[x(-2.05),1.45,-2]],[14,10],2,[1.9,1.45],{cl:1});
sh(OFF,SPOT,[x(.6),1.4,-2.2],[0,0],3,[3.8,3.7]);
sh(SPOT,BOT,[[x(3.3),2.6,-3.1],[x(1.2),1.35,-2.3]],[-10,-4],1,[2.3,2.1],{cl:1});
sh(BOT,WHO,[[x(.98),1.35,-2],[x(.98),1.5,-2]],[-12,-18],-2,[1.6,1.15],{cl:1});
sh(WHO,TAN,[x(-.55),1.45,-1.45],[34,28],1,[1.4,1.15],{cl:1});
sh(TAN,UKA,[[x(.95),1.52,-2],[x(.95),1.56,-2]],[-20,-20],0,[1.2,.85],{cl:1});
sh(UKA,TWO,[x(-.55),1.52,-1.45],[40,36],0,[1.3,.9],{cl:1});
sh(TWO,END,[x(.4),1.5,-1.5],[0,0],1,[1.75,1.6],{cl:1});
sh(END,TOTAL+1,[[x(.4),1.4,-1.8],[x(.4),1.55,-2]],[0,0],3,[2.6,3.3]);
const SHK=[[1.18,.35,.03],[8.72,.25,.03],[14.28,.2,.015],[BD+.2,.4,.04],[42.95,.25,.02],[L.c7[0]+.05,.5,.03],[OFF,.3,.02],[UKA+.15,1.2,.03]];

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("yo'q josus o'zingiz tanimaydi saidakbar mening tovarim-ku aziz adashib tekin qo'shni o'zi aka ukam".split(' '));
const {caption,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
const pp=(t,a,b)=>pr(t,a,a+.25)*(1-pr(t,b-.15,b));
function overlay(t,s){g2.drawImage(R.domElement,0,0);
 if(t<1.75)badge("DO'KON • 4-QISM",W*.5,H*.2,1-pr(t,1.6,1.75),'#f27a9b','#fff',76);
 if(t>5.95&&t<7.45)badge('RAQIB: 100 TA KLIENT',W*.5,H*.2,pp(t,5.95,7.45),'#e0302a','#fff',66);
 if(t>8.75&&t<9.85)badge('?!',W*.5,H*.2,pp(t,8.75,9.85),'#121a24','#fff',92);
 if(t>25.2&&t<27.8)badge('AGENT 00-SAID',W*.5,H*.2,pp(t,25.2,27.8),'#121a24','#ffd23f',76);
 if(t>50.2&&t<52.2)badge('RAQIB HOJAYIN',W*.5,H*.8,pp(t,50.2,52.2),'#ffc83a','#1b1030',80);
 if(t>64.3&&t<66.6)badge('ABDULOH — UKASI',W*.5,H*.8,pp(t,64.3,66.6),'#ffc83a','#1b1030',80);
 if(t>66.8)badge('DAVOMI 5-QISMDA...',W*.5,H*.2,pr(t,66.8,67.15),'#ffd23f','#121a24',78);
 caption(t)}
window.renderAt=t=>{const s=update(t);const c=shotCam(t,s,SHK);sky.position.copy(cam.position);sun.target.position.copy(c);sun.position.copy(c).add(s.out?V(9,20,-20):V(6,20,14));
 sun.intensity=2*light;hemi.intensity=.10+1.35*light;hemi.color.set(light>.3?0xfff6ee:0x8a7aff);if(club)hemi.color.lerp(_cc.setHSL((t*.12)%1,.8,.7),.35*club);for(const [m,c0] of neon)m.color.copy(c0).multiplyScalar(light>.3?.82+.18*Math.sin(t*7+c0.r*5):.28);
 M.lamp.color.copy(lampCol);sir[0].scale.setScalar(.3);sir[1].scale.setScalar(.3);pct.rotation.z=.12*Math.sin(t*5);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.6,TOTAL);let fl=0;if(t>=UKA&&t<UKA+.2)fl=.6*(1-pr(t,UKA,UKA+.2));post.uniforms.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky,BEAM]});overlay(t,s)};
const _cc=new THREE.Color();
window.__chk=t=>{const s=update(t);shotCam(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
