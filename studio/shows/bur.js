// Проба технического набора: «Крот» — 15 секунд без слов. Пещера → прорыв наружу, рассвет в горах.
// Главная машина ролика собирается здесь из Tech.*, места — из nature.js, всё остальное готовое.
import {THREE,V,cl,lerp,ss,eio,eo,ei,eback,pr,grp,PI,hash,box,mesh,lathe,freeze,pipe} from '../core.js';import {makeLook,bulb,spot,halo} from '../look.js';import {M,cap,draw} from '../mats.js';
import {Tech,COL,drum,boltRing,boltLine,strut,cable,uvC} from '../tech.js';import * as N from '../nature.js';import {Fx} from '../fx.js';import {krot,CY,DY} from '../machines.js';import {cast} from '../cast.js';import * as Mv from '../moves.js';
export const TOTAL=15;
export default (o,W,H,q)=>{const K=makeLook(o,W,H),S=K.scene;K.cam.near=.12;K.cam.far=600;
 const mk=f=>{const a=new Set(S.children);S.fog=null;const L=f();const env=S.environment,ei_=S.environmentIntensity,fog=S.fog;const R=grp(S);[...S.children].forEach(c=>{if(!a.has(c)&&c!==R)R.add(c)});return{...L,R,env,ei:ei_,fog}};
 // ===== место 1: пещера с кристаллами
 const GO=2.35,VC=2.7,HIT=6.0,zA=t=>t<GO?0:t<HIT?VC*Math.max(0,t-GO-.25*(1-Math.exp(-(t-GO)*4))):VC*(HIT-GO-.25)+.42*(t-HIT),tipA=zA(HIT)+16.4;
 const A=mk(()=>{K.env(0x10182e,[[0x50c8ff,1.6,[5,2,1],[4,4]],[0x8a60ff,1.2,[-5,1,-2],[4,4]],[0xffb060,3.2,[1,5,4],[4,3]],[0xffd0a0,1.6,[-3,3,5],[3,3]]],.55);S.fog=new THREE.FogExp2(0x101a34,.0135);const g=grp(S);
  const rk=M.rock(0x6a6480),cv=N.cave(g,{L:78,rx:16.5,ry:17,z0:-42,mat:rk,floor:-.25,end:tipA+1.2,seed:2});const ew=cv.userData.end;
  // подгоняем стену под остриё
  const z0=ew.userData.Z(0,CY+1);ew.position.z=tipA+z0-.3;
  N.rocks(g,{n:90,mat:rk,area:[-14,14,-30,tipA-2],size:[.15,1.5],h:(x)=>-.2+.011*x*x,skip:(x,z,s)=>Math.abs(x)<6.6||(s>.7&&Math.abs(x)<8)});N.rocks(g,{n:140,mat:rk,area:[-7,7,8,tipA-1],size:[.04,.16],seed:5,h:()=>-.1});
  const cs=[[-10.5,.6,tipA-7,3.4,0x40c8ff],[13.6,.9,tipA-17,3.6,0xa060ff],[-12.5,.8,2,3.0,0x40c8ff],[-11.5,.8,-6,3.2,0xa060ff],[12,.9,-18,4,0x40c8ff]].map(([x,y,z,s,c],i)=>{const k=N.crystals(g,{s,c,seed:i+1,k:1.5,n:11});k.position.set(x,y,z);k.rotation.z=x>0?.25:-.25;return k});
  g.add(new THREE.HemisphereLight(0x4a5c98,0x1a1424,.85));
  return{ew}});
 // ===== место 2: рассвет в горах
 const BOOM=9.55,zB=t=>-17.4+.9*cl(t-8.6,0,.95)+15*eo(cl((t-BOOM)/2.4))+2.2*Math.max(0,t-BOOM);
 const B=mk(()=>{const sk=N.sky(K,{time:'dawn',az:.72,el:19,sun:1.25,clouds:.34,shadow:84,at:[0,8,10]});const g=grp(S),rm=cap(M.rock(0x5a6688),{lo:.50,hi:.74}),sn=M.snow();
  const top=x=>.78+.26*N.f3(x*.05+2,1,3,3)+.16*Math.exp(-((x/16)**2))-.62*ss(20,46,Math.abs(x+4)),bulge=(x,y)=>-Math.pow(cl((y-20)/14),1.4)*13,op={w:130,h:35,seg:.62,mat:rm,k:1.35,top,bulge,seed:11};
  const c0=N.cliff(g,op),c1=N.cliff(g,{...op,hole:{x:0,y:8,r:7.0,ry:10.6}});
  const tn=N.cave(g,{L:34,rx:9.5,ry:12.5,z0:-34,mat:M.rock(0x4a4450),seed:7,seg:.8,na:80});tn.position.y=-.3;{const s=new THREE.Mesh(new THREE.CylinderGeometry(1,1,27,48,1,false),new THREE.MeshStandardMaterial({color:0x1c1a22,roughness:1,side:2}));s.rotation.x=PI/2;s.scale.set(12,1,15);s.position.set(0,6,-21.5);s.castShadow=true;g.add(s)}
  const h=(x,z)=>-.15+.9*N.f3(x*.08,4,z*.08,3)*ss(5,12,Math.abs(x))+ss(9,40,Math.abs(x))*7*N.f3(x*.03,2,z*.03,3)-ss(30,70,z)*16;N.terrain(g,{w:170,d:110,z:54,h,mat:sn,seg:190,tint:.12});
  N.peaks(g,{H:105,r0:110,r1:330,a0:PI-1.4,a1:PI+1.4,seed:5});
  const front=(x,z)=>z<c0.userData.Z(x,2)+1.5;N.rocks(g,{n:80,mat:rm,area:[-32,32,1,30],size:[.2,2.2],h,skip:(x,z)=>Math.abs(x)<8||front(x,z)});N.pines(g,{n:70,h,area:[-42,42,3,30],size:[4,9],skip:(x,z)=>Math.abs(x)<12.5+z*.16||front(x,z)});
  return{sk,c0,c1,h,g}});
 // ===== герой и машина
 const kr=krot(),h=cast.hero();kr.g.add(h.g);h.g.position.set(0,DY+.04,4.90);const L1=spot(kr.g,0xffd9a8,0,[1.2,15.8,-4.6],[0,3.5,24],{ang:.52,pen:.7,far:60,map:2048,decay:1.5}),fillL=bulb(kr.g,0xffb878,0,1.6,DY+2.1,6.9,9),warm=bulb(kr.g,0xff7a2c,0,1.6,CY+1.4,16.2,30),eng=bulb(kr.g,0xffc080,0,0,12.2,1.4,14);const sideL=bulb(A.R,0xffc890,0,9.5,8.5,6,34);
 // ===== эффекты
 const tk=[],rkm=M.rock(0x6a6480),rB=cap(M.rock(0x5a6688),{lo:.62,hi:.85});const drillAt=t=>[0,CY+(hash(Math.floor(t*40))-.5)*1.2,tipA+.35*Math.max(0,t-HIT)-.6];
 const on1=t=>t>HIT&&t<8.7?1:0;const fA=[Fx.sparks(A.R,{at:drillAt,dir:[0,.25,-1],n:900,life:1.0,v:16,cone:1.35,on:on1,floor:.02,w:.045,k:11,r:1.3}),Fx.sparks(A.R,{at:drillAt,dir:[0,.5,-1],n:200,life:1.3,v:9,cone:1.5,on:on1,floor:.02,w:.02,k:6,seed:4,r:1.6}),
  Fx.smoke(A.R,{at:drillAt,n:44,life:1.7,up:4.6,dir:[0,.75,-1],spread:1.6,size:[.7,3.0],c:0x9a909c,a:.6,on:on1,seed:2,light:[.2,.6,-.8],lc:0xffa868,amb:0x2a3050}),
  Fx.debris(A.R,{at:[0,CY,tipA-.6],t0:HIT+.05,n:60,v:8.5,dir:[0,.6,-1],cone:1.2,size:[.06,.42],mat:rkm,r:2,floor:0}),Fx.debris(A.R,{at:[0,CY+1,tipA-.6],t0:HIT+.7,n:60,v:8,dir:[0,.6,-1],cone:1.2,size:[.06,.5],mat:rkm,r:2.4,seed:5}),Fx.debris(A.R,{at:[0,CY+1,tipA-.6],t0:HIT+1.35,n:50,v:8,dir:[0,.6,-1],cone:1.2,size:[.06,.4],mat:rkm,r:2.4,seed:8}),
  Fx.smoke(A.R,{at:t=>[4*(hash(Math.floor(t*31))>.5?1:-1),.3,zA(t)-5+10*hash(Math.floor(t*31)+.4)],n:34,life:1.8,up:.9,spread:.8,size:[.5,2.0],c:0x7a7488,a:.26,on:t=>t>GO?1:0,seed:6,lc:0xffd8a8,amb:0x2a3458,light:[0,.7,.6]}),Fx.fall(A.R,{box:[-12,12,0,15,-6,tipA],n:260,kind:'snow',wind:[.15,0,.05],v:.12,size:.022})];
 const ex=[-.75,.75].map((x,i)=>Fx.smoke(kr.g,{at:[x,13.9,-4.6],n:30,life:1.9,up:4.8,spread:.24,size:[.35,1.5],wind:[.3,0,-2.2],c:0x55525c,a:.5,seed:9+i,lc:0xffd8b0,amb:0x3a4262,light:[.3,.5,.8],on:t=>t>.7&&t<8.6||t>12.2?1:t<.7?.15:0}));const stm=[-1,1].map((s,i)=>Fx.smoke(kr.g,{at:[s*3.9,7.6,1.9],dir:[s,.4,.2],n:22,life:.8,up:3.2,spread:.12,size:[.10,.75],c:0xdfe6f0,a:.42,seed:20+i,on:t=>((t*1.1+i*.5)%1)<.45&&t>1?1:0,lc:0xffe0c0,amb:0x4a5878}));
 const dust0=0xd6ccd2,fB=[Fx.smoke(B.R,{at:t=>[(hash(Math.floor(t*37))-.5)*11,2+hash(Math.floor(t*37)+.3)*13,2.2],n:26,life:.8,up:3.6,dir:[0,.1,1],spread:.3,size:[.2,1.3],c:dust0,a:.55,on:t=>t>8.95&&t<BOOM?1:0,seed:3,lc:0xffd8b8,amb:0x7078a8}),Fx.debris(B.R,{at:[0,9,2],t0:8.95,n:46,v:2.6,dir:[0,0,1],cone:1.2,size:[.08,.45],mat:rB,r:6,floor:B.h,seed:2}),
  Fx.debris(B.R,{at:[0,7.5,1.5],t0:BOOM,n:130,v:17,dir:[0,.42,1],cone:1.05,size:[.15,2.3],mat:rB,r:6.5,floor:B.h,seed:3}),Fx.debris(B.R,{at:[0,8,2],t0:BOOM,n:260,v:22,dir:[0,.5,1],cone:1.15,size:[.05,.5],mat:rB,r:6.5,floor:B.h,seed:4}),
  Fx.boom(B.R,{at:[0,7,2.5],t0:BOOM,R:7.0,n:120,heat:.34,c:dust0,dir:[0,.2,1],floor:.1,ring:false,life:2.7,seed:4,light:false}),Fx.sparks(B.R,{at:t=>[0,CY,zB(t)+15],dir:[0,.3,1],n:420,life:1.2,v:19,cone:1.25,on:t=>t>=BOOM&&t<BOOM+.7?1:0,floor:.1,w:.04,k:9,r:3}),
  Fx.smoke(B.R,{at:t=>[(hash(Math.floor(t*29))-.5)*13,.3,2+hash(Math.floor(t*29)+.7)*7],n:50,life:2.6,up:1.4,spread:1.4,size:[1.1,3.6],c:0xe6e8f6,a:.34,on:t=>t>BOOM?1-ss(12,14,t)*.6:0,seed:7,lc:0xffdcb8,amb:0x7c88b8,wind:[.8,.1,0]}),Fx.fall(B.R,{box:[-16,16,0,24,2,40],n:520,wind:[1.1,0,.2],size:.035})];
 const cam=(c,l,f,ap=.004,fo)=>{K.cam.position.set(...c);K.cam.lookAt(...l);K.cam.fov=f;K.cam.updateProjectionMatrix();K.set({focus:fo??Math.hypot(c[0]-l[0],c[1]-l[1],c[2]-l[2]),ap})},L3=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),add=(a,b)=>a.map((v,i)=>v+b[i]);
 const an=t=>{const f=(a,b,w0,w1)=>{const u=cl((t-a)/(b-a));return(w0*u+(w1-w0)*u*u/2)*(b-a)};return f(1.4,4.2,0,7)+f(4.2,TOTAL,7,7.6)};
 return t=>{t=cl(t,0,TOTAL);const cav=t<8.6,P=cav?A:B;A.R.visible=cav;B.R.visible=!cav;S.environment=P.env;S.environmentIntensity=P.ei;S.fog=P.fog;if(kr.g.parent!==P.R)P.R.add(kr.g);
  const bite=cav?ss(HIT,HIT+.25,t):1-ss(BOOM+.6,BOOM+2.4,t),d=cav?zA(t):zB(t);kr.g.position.set(.03*bite*Math.sin(t*61),.035*bite*Math.sin(t*73),d);kr.g.rotation.set(.0022*bite*Math.sin(t*57),0,.0025*bite*Math.sin(t*49));
  const PR=.46,on=i=>{if(!cav)return .8;const t0=PR+.16+[.10,.24,.38,0,.14,.28,.42,.60,.60][i];const x=t-t0;return x<0?0:x<.07?.5:x<.11?.15:1};const ht=cav?2.6*ss(HIT+.1,HIT+1.3,t):2.4*(1-ss(BOOM+.4,BOOM+3,t));kr.tick(t,d,an(t),ht,on,bite);kr.desk.userData.power(cav&&t<PR?.18:1,t);kr.desk.userData.press(ss(PR-.03,PR,t)*(1-ss(PR+.25,PR+.45,t)));kr.desk.userData.lever(1,ss(1.9,2.3,t));
  const lit=cav?ss(PR+.2,PR+.75,t):.25;L1.intensity=cav?520*lit:0;fillL.intensity=cav?1.2+5*lit:0;eng.intensity=cav?20*lit:6;warm.intensity=(cav?210*bite*(.75+.25*Math.sin(t*47)*Math.sin(t*31)):90*(1-ss(BOOM+.3,BOOM+2,t)));const bt=t>HIT-.02&&t<7.45;sideL.position.set(9.5,bt?10:8.5,bt?tipA-8:d+5);sideL.intensity=cav&&t>GO?(bt?420:300):cav?60*lit:0;
  // герой
  const id=Mv.idle(t,{}),press={...id,hL:[-.36,.80,.44],dL:[0,-.9,.5],pL:[0,-1,0],gL:.9,lean:.20,head:[.12,-.05,0],look:[-.2,-.4],brow:-.8,smile:.5,smirk:.5},wind={...id,hL:[-.42,1.36,.16],dL:[0,1,.1],pL:[0,0,1],gL:1,lean:-.08,brow:-.7,smile:.6,look:[-.1,-.1],open:.2},grin={...id,hL:[-.27,.80,.40],hR:[.16,.92,.40],dR:[0,-.2,1],pR:[0,-1,0],gR:.85,gL:.5,dL:[0,-.2,1],pL:[0,-1,0],smile:1,open:.35,brow:-.35,lid:.22,look:[0,.15],head:[-.05,0,0]},push={...grin,hR:[.17,.86+.012*Math.sin(t*70),.45],hL:[-.27,.80+.012*Math.sin(t*66),.42],lean:.22,open:.75+.15*Math.sin(t*19),brow:-1,smile:.7,squint:.4,head:[-.05+.03*Math.sin(t*53),.03*Math.sin(t*47),0],shrug:.4},yes={...id,hip:[0,.585+.05*Math.abs(Math.sin((t-11)*6.5))*(1-ss(13,14,t)),0],hL:[-.40,1.46+.04*Math.sin(t*9),.06],hR:[.40,1.46+.04*Math.sin(t*9+1),.06],dL:[-.2,1,0],dR:[.2,1,0],pL:[0,0,1],pR:[0,0,1],gL:1,gR:1,open:.95,smile:1,brow:.5,lid:.12,head:[-.20,0,0],lean:-.08};
  h.pose(Mv.seq(t,[[0,wind],[PR-.13,press,.13],[1.0,grin,.35],[6.1,push,.2],[10.6,yes,.25]]),t);
  const m=p=>[p[0],p[1],p[2]+d];
  if(cav){(fA).forEach(f=>f(t))}else fB.forEach(f=>f(t));B.sk.tick(t);A.ew.visible=t>=GO;B.c0.visible=t<BOOM;B.c1.visible=t>=BOOM;ex.forEach(f=>f(t));stm.forEach(f=>f(t));
  if(t<.62){const u=pr(t,0,.62),k=Fx.shake(t,.03*Fx.kick(t,PR,.3),14);cam(add([-1.02+.06*u,DY+1.42,5.75],k),add([-.33,DY+.76,5.28],k),44,.012)}
  else if(t<GO){const u=eio(pr(t,.80,GO)),k=Fx.shake(t,.03*Fx.kick(t,PR,.35)+.05*Fx.kick(t,PR+.45,.5));cam(add(L3([.42,DY+1.62,7.05],[5.0,6.2,30],u),k),add(L3([-.05,DY+1.16,4.9],[0,8.4,4],Math.min(1,u*1.15)),k),lerp(44,56,u),lerp(.010,.002,u))}
  else if(t<3.35){const u=pr(t,GO,3.35),k=Fx.shake(t,.05,14);cam(add([7.6,.75,d+13.2-1.2*u],k),add([3.6,3.0,d+2],k),58,.006,9.5)}
  else if(t<4.45){const u=pr(t,3.35,4.45),k=Fx.shake(t,.02,12);cam(add(m([8.4-.5*u,6.9+.5*u,3.6-1.6*u]),k),add(m([3.2,6.4,-1.0-.8*u]),k),50,.007)}
  else if(t<HIT-.02){const u=pr(t,4.45,HIT);cam([12.4-.6*u,3.0+.6*u,tipA-1.2*u],[.3,7.9,d+4.5],lerp(72,64,u),.0025)}
  else if(t<7.45){const u=pr(t,HIT,7.45),k=Fx.shake(t,.16*Fx.kick(t,HIT,.6)+.055,15);cam(add([11.4-.8*u,3.0,tipA-9.5+.8*u],k),add([.2,CY+.5,tipA-3.4],k),58,.003)}
  else if(cav){const u=pr(t,7.45,8.6),k=Fx.shake(t,.035,16);cam(add(m([.62-.15*u,DY+1.42,6.95-.35*u]),k),add(m([-.02,DY+1.18,4.9]),k),46,.010)}
  else if(t<11.75){const u=eo(pr(t,BOOM,11.75)),k=Fx.shake(t,.03*ss(8.8,9.5,t)*(t<BOOM?1:0)+.55*Fx.kick(t,BOOM,.9)+.02,13);cam(add(L3([5.6,1.9,31],[8.6,2.4,43],u),k),add(L3([0,8.4,2],[0,9.6,4],u),k),lerp(56,60,u),.0012)}
  else{const u=eio(pr(t,11.95,14.7));cam(add(L3(m([.75,DY+1.30,7.9]),[23,12.0,49],u),Fx.shake(t,.012)),L3(m([0,DY+1.15,4.9]),[-1.2,9.6,10],Math.min(1,u*1.05)),lerp(46,60,u),lerp(.010,.0008,u))}
  K.set({rad:t<.8||(t>7.45&&t<8.6)?.5:.9,exp:cav?1.12:.98,flash:.55*Fx.kick(t,BOOM,.25),con:cav?.25:.42,sat:cav?.98:1.1,fade:pr(t,14.75,15),bloom:cav?.13:.09});K.render(t)}}
