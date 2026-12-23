// «Do'kon» 2-qism: «Kim yopib qo'ydi?» — umumiy dunyo ../dokon/world.js da. Vaqtlar lines.js dan (voice.py).
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,toon,basic,mesh,grp,box,rbox,SPH,SPHs,CYL,shadowAll,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
import {A,ANG,BX,CAMR,CROSS,DOOR,FS,H,HIPS,ITEM,ITEM2,JAR,BAG,L,M,PHONE,PI,PROPS,R,RAD,REST,S,SIGN,SP,W,actor,cam,sun,hemi,sky,go,hold,mix,product,puffs,put,rage,sk,sk2,steam,step,wag,text,shots,shotCam} from '../dokon/world.js';
window.TOTAL=TOTAL;
const C2=5,C3=21.9,C4=27.7,OUT4=31.0,C5=34.2,C6=45.3,RUSH=48.8,KASSA=51.0,BUSY=54.6,CASH=56.6,DARK=59.3;
// ---------- klientlar va yangi rekvizitlar ----------
Object.assign(A,{
 c1:actor({fem:1,skin:0xf7cba8,shirt:0xd98a3a,pants:0x7a4a1a,hair:0xf5e6c8,brow:0x2a1a12,iris:0x4a2f1a,scarf:0xf5e6c8,scarf2:0xd98a3a,ph:.4}),
 c2:actor({skin:sk2,shirt:0x5a6a7a,pants:0x2a2d36,hair:0x2a1c14,iris:0x3a2a1a,quiff:1,ph:1.2}),
 c3:actor({fem:1,skin:0xfbdcc6,shirt:0xb0407a,pants:0x5a2040,hair:0x4a2a1a,brow:0x2a1a12,iris:0x5a3a1e,long:.2,fringe:1,ph:2.2}),
 c4:actor({fem:1,skin:sk,shirt:0x4a7a5a,pants:0x2a4a32,hair:0xd0503a,brow:0x2a1a12,iris:0x3a2a1a,scarf:0xd0503a,scarf2:0xffd23f,sx:1.1,ph:.9})});
const LUPA=grp();{const t=mesh(new THREE.TorusGeometry(.105,.014,8,30),M.gold,0,.17,0,LUPA);const g=mesh(new THREE.CircleGeometry(.1,24),toon({color:0xbfe8ff,transparent:true,opacity:.12,depthWrite:false,side:DS}),0,.17,0,LUPA);g.layers.set(1);const h=mesh(CYL,M.woodD,0,-.08,0,LUPA);h.scale.set(.017,.15,.017)}
const SIGN2=SIGN.clone();S.add(SIGN2);
const CASHP=grp();{const m=toon({color:0x7ecb6f}),w=toon({color:0xdff5d0});for(let i=0;i<5;i++){const b=grp(0,-.03,0,CASHP);b.rotation.z=(i-2)*.24;rbox(.1,.22,.006,.003,m,0,.12,i*.006,b);box(.045,.1,.007,w,0,.12,i*.006+.001,b)}}
const SCR=new THREE.Mesh(new THREE.PlaneGeometry(.145,.17),basic({map:text(290,340,'#d8d2c4','#33302a',['▶ 08:59'],58)}));SCR.position.set(0,0,-.163);SCR.rotation.y=PI;CAMR.add(SCR);
const MINE=[LUPA,SIGN2,CASHP];MINE.forEach(shadowAll);
const notes=new Inst(new THREE.BoxGeometry(.2,.1,.006),toon({color:0x7ecb6f}),80);
const skin=k=>A[k].arm[0].h.material,SK0=skin('said').color.clone(),RED=new THREE.Color(0xe8503a);
const lampCol=M.lamp.color.clone();
const PALM={hand:[[-.24,.9,.1],[.05,1.68,.2]],hp:.28,lean:.03};
const G=[['farida',1.25,-1.65],['nodira',2.2,-1.6],['guli',3.15,-1.65],['shahzoda',.85,-2.5],['aziz',1.72,-2.55],['saloh',2.68,-2.55],['hasan',3.55,-2.6]];
const WORRY={ang:-.35,smile:-.6,br:.5},WOW={eye:1.3,br:1.3,o:.5};
let light=1,signY=0;

function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const p of MINE)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;puffs.begin();notes.begin();light=1;signY=0;let door=0,sway=0;SIGN.visible=false;A.aziz.glasses.rotation.z=0;A.aziz.glasses.position.y=0;skin('said').color.copy(SK0);
 if(t<C2){ // ---- 1. yozuv yulib olinadi (eshik oldida, ichkaridan)
  const rip=t>.55;SIGN.visible=!rip;signY=PI;sway=.25*Math.sin(t*24)*pr(t,.1,.5);
  const tn=eio(pr(t,.6,1.0)),pw=pr(t,3.7,4.3);const lift={hand:[[-.28,1.34,.3],[.28,1.34,.3]],lean:.04};
  let po=t<.6?{hand:[[-.28,1.2,.46],[.28,1.2,.46]],lean:.1}:mix(lift,{hand:[[-.3,.95,.12],[.24,1.5+.03*Math.sin(t*14),.36]],lean:.1},eio(pr(t,2.35,2.7)));if(pw>0)po=mix(po,{hand:[[-.3,.9,.12],[.05,1.46,.36]],lean:.08},eio(pw));
  put('said',t,-1.5,-3.25,lerp(180,0,tn),Object.assign(po,{y:.07*bump(t,.5,.75)}),t>3.7?{ang:.45,smile:.5,sq:.8}:ANG);
  if(rip){if(t<2.5)hold(SIGN2,'said',1,[-.28,.02,.06],[0,PI+.0,.08*Math.sin(t*13)]);else{hold(SIGN2,'said',0,[-.02,-.16,.08],[0,PI,.3])}}
  if(t>3.75){hold(LUPA,'said',1,[0,0,.02]);A.said.eyes[1].scale.multiplyScalar(1+.65*eback(pr(t,4.05,4.35)))}
  [['farida',-3.1,-3.2,-1],['saloh',-.55,-3.35,1],['shahzoda',.25,-3.1,1]].forEach(([k,x,z,s],i)=>put(k,t,x,z,s*-48,{hand:[[-.14,1.25,.26],[.14,1.25,.26]],lean:-.04,y:.05*bump(t,1.0+i*.04,1.25+i*.04)},WOW));steam(t,1.2,3.4,'said');
 }else if(t<C3){ // ---- 2. so'roq
  const P5=t>17.35;for(const [k,x,z] of G){let po=REST,yaw=0,f=WORRY,X=x,Z=z;
   if(k=='farida'){if(t<11.8){const F=L.a2[0];yaw=-22;const sh=eio(pr(t,10.7,11));po=mix({hand:[[-.3,1.2+.04*Math.sin(t*9),.3],[.2,.95,-.2]],lean:-.06},{hand:[[-.2,1.0,.15],[.16,1.24,.36]],hp:.15},sh);if(t>F+2.7&&t<10.6)po.hy=.35*Math.sin(t*3);f=t>10.75?{smile:.7,br:1.2,ang:-.5,eye:1.15}:{ang:-.45,br:1,eye:1.15,smile:-.6}}}
   if(k=='guli'&&t>11.7){if(t<14.2){po={hand:[[-.4,1.28+.06*Math.sin(t*9),.25],[.4,1.28+.06*Math.sin(t*9+1),.25]]};f={ang:-.35,br:.7,smile:-.7};yaw=-10}else if(!P5){po=Object.assign({},CROSS,{hy:-.4});f={ang:.1,br:.3,smile:-.3}}}
   if(k=='nodira'&&t>11.7&&!P5){if(t<14.3){po=Object.assign({},HIPS,{hy:.45,hp:.05+.1*Math.abs(Math.sin(t*6))});f={ang:.2,smile:-.5}}else{const b=eback(pr(t,14.55,14.8));po={hand:[[lerp(-.25,-.6,b),lerp(.9,1.42,b)+.03*Math.sin(t*15),.05],[.24,.97,.1]],hy:-.3+.3*Math.sin(pr(t,15.4,16.6)*PI),lean:.05};f={ang:.35,smile:-.6}}}
   if(k=='aziz'){if(P5){X=1.72;Z=-1.1;yaw=-6;const sl=eback(pr(t,20.45,20.75));po=t<20.5?{hand:[[-.36,1.2+.05*Math.sin(t*10),.28],[.36,1.2+.05*Math.sin(t*10+2),.28]],lean:-.05}:{hand:[[-.27,.75,.06],[.27,.75,.06]],hr:.12*sl};f={ang:-.5,br:1,smile:-.9,eye:t>20.5?1.2:1.05};A.aziz.glasses.rotation.z=-.42*sl;A.aziz.glasses.position.y=-.03*sl}
     else if(t>14.4){f=WOW;po={hand:[[-.14,1.25,.26],[.14,1.25,.26]],hy:.2}}}
   if(P5&&k!='aziz'){po=Object.assign({},po,{hy:x<1.7?.5:-.5})}
   put(k,t,X,Z,yaw,po,f)}
  // tergovchi Saidakbar
  let w,po,yw,f={ang:.4,smile:-.4,sq:.75},big=0;const peer={hand:[[-.24,.97,-.05],[.14,1.5,.4]],lean:.24,hip:.84};
  if(t<6.55){w=go(t,C2,6.5,[3.3,-.35],[.45,-.7]);po=Object.assign(step(w.ph),{lean:.18});po.hand=[[-.22,.95,-.12],[.05,1.44,.4]];yw=w.on?-62:-20;big=1}
  else if(t<11.75){w={x:.52,z:-1.12};yw=118;po=mix(peer,Object.assign({},HIPS,{lean:-.02}),eio(pr(t,11.0,11.4)));if(t>10.7)f={ang:.5,smile:-1}}
  else if(t<17.35){w=go(t,11.8,13.2,[1.2,-.6],[4.1,-1.0]);yw=w.on?80:-115;po=w.on?Object.assign(step(w.ph),{}):peer}
  else{w={x:.98,z:-.88};yw=108;po=mix(peer,{hand:[[-.24,.97,.1],[.14,1.42,.36]],lean:-.03},eio(pr(t,20.6,21)));if(t>20.7)f={ang:-.1,br:1.2,smile:-.4}}
  po.hand=[po.hand[0],po.hand[1]];put('said',t,w.x,w.z,yw,po,f);if(big)A.said.eyes[1].scale.multiplyScalar(1.6);hold(LUPA,'said',1,[0,0,.02]);
  if(t>10.75&&t<11.8)hold(PHONE,'farida',1,[-.02,.09,.03],[-.3,PI,0]);
 }else if(t<C4||(t>=C5&&t<C6)){ // ---- 3 va 5. Hasanning kamerasi atrofida; so'ng jimlik
  const g=t>=26||t>=C5,gin=eio(pr(t,25.7,26.2)),AW=t>=C5;const hs=AW?1:eio(pr(t,22.0,22.4));
  const PT=[['said',1.42,-1.35,42],['saloh',3.0,-1.35,-42],['farida',1.75,-2.35,12],['nodira',2.72,-2.4,-10],['guli',3.4,-2.1,-32],['aziz',1.05,-2.2,38],['shahzoda',2.22,-2.75,0]];
  const look=AW&&t>37.7;const raised=t<25.8&&!AW;
  put('hasan',t,2.2,-1.55,0,raised?mix(REST,{hand:[[-.2,1.0,.15],[.3,1.62+.03*Math.sin(t*12),.28]],lean:.03},hs):{hand:[[-.13,1.02,.36],[.13,1.02,.36]],hp:look?0:.3,hy:look?-.7:0},raised?{smile:1,br:1,ang:-.2}:look?{ang:.1,br:.8,smile:-.3}:{eye:1.05,br:.6,smile:.2});
  hold(CAMR,'hasan',1,raised?[-.02,.12,.05]:[-.13,.05,.03],raised?[0,.2,0]:[0,PI,0]);
  const b8=L.a8[0],palm=eio(pr(t,44.15,44.45));
  PT.forEach(([k,x,z,y],i)=>{const near=raised?0:gin||1;let po=mix(REST,{hand:[[-.2,.98,.2],[.2,.98,.2]],lean:.2,hp:.2},near),f=raised?WOW:{eye:1.15,br:.8,smile:-.1};let yw=y;
   if(AW&&k!='said'){const s=eio(pr(t,37.7+i*.07,38.0+i*.07));const dx=1.42-x,dz=-1.35-z;let ta=Math.atan2(dx,dz)/RAD;po=mix(po,Object.assign({},i%2?CROSS:HIPS,{lean:0,hp:0}),s);yw=lerp(y,ta*.62,s);if(s>.5){f={ang:.22,br:.2,smile:-.5,sq:.85};po.hy=(ta-yw)*RAD*.6}
    if(palm>0){po=mix(po,Object.assign({hy:0},PALM),palm);f={ang:-.2,smile:-.8,sq:.2}}}
   if(k=='saloh'&&AW&&t<37.7){const s=eio(pr(t,35.9,36.2));po=mix({hand:[[-.1,1.3,.26],[.2,1.0,.2]],lean:.12},{hand:[[lerp(-.3,-.62,s),1.36,.22],[.24,.97,.1]],hy:-.45,lean:0},s);f=s<.5?{eye:1.2,br:1.2,smile:-.2}:{br:1.2,eye:1.2,ang:-.2}}
   if(k=='said'&&AW){const bl=pr(t,36.6,39.4)*(1-.35*pr(t,44,45));skin('said').color.copy(SK0).lerp(RED,bl*.75);yw=lerp(42,6,eio(pr(t,37.9,38.4)));const sp=t>b8+1.5;
    po=t<36.4?po:sp?mix({hand:[[-.3,1.1,.2],[.3,1.1,.2]]},rage(t),eio(pr(t,b8+1.5,b8+1.8))*(1-pr(t,44.1,44.4))):mix(REST,{hand:[[-.1,1.14,.26],[.08,1.5,.2]],hy:.35*Math.sin(t*2.6),lean:-.05},eio(pr(t,38.2,38.8)));
    f=sp&&t<44.1?{ang:.45,br:-.3}:{ang:-.5,br:1.1,smile:t>44.1?.7:-.5,eye:1.1};steam(t,b8+1.6,44.4,'said')}
   put(k,t,x,z,yw,po,f)});
 }else if(t<C5){ // ---- 4. video lavha: ertalab
  const D0=29.2;door=t<OUT4?eback(pr(t,D0,D0+.25))*1.7*(1-eio(pr(t,30.2,30.45))):.12*Math.sin((t-OUT4)*22)*Math.exp(-(t-OUT4)*4);SIGN.visible=true;
  const sl=eo(pr(t,OUT4+.15,OUT4+2.1));signY=t<OUT4?PI:PI-sl*PI*5;sway=t>OUT4?.3*Math.sin((t-OUT4)*12)*Math.exp(-(t-OUT4)*1.3):.1*Math.sin(t*20)*Math.min(1,door);
  if(t<OUT4){const w=go(t,D0,31.2,[-1.6,-4.7],[-3.0,-1.4]);const po=step(w.ph);po.hand=[[-.32,.95,.05-.22*Math.sin(w.ph)],[.32,.95,.05+.22*Math.sin(w.ph)]];put('said',t,w.x,w.z,w.on?w.yaw*.7:0,po,ANG);
   put('farida',t,-5.05,-2.08,10,{hand:[[-.07,1.22,.36],[.09,1.22,.36]],hp:t>D0?0:.28,y:.12*bump(t,D0+.05,D0+.35)},t>D0?WOW:{smile:1});hold(PHONE,'farida',0,[.07,.07,0],[-.45,0,0])}
  else if(t<33.2){const w=go(t,OUT4-.4,33.2,[-1.75,-3.0],[-1.2,1.2]);put('said',t,w.x,w.z,0,Object.assign(step(w.ph),{hand:rage(t).hand}),ANG)}
 }else if(t<RUSH){ // ---- 6. Shahzoda yozuvni o'giradi (ko'chadan)
  SIGN.visible=true;signY=PI*eback(pr(t,45.75,46.2));sway=.15*Math.sin(t*11)*(1-pr(t,46.2,47.2));door=1.6*eio(pr(t,46.4,46.7));const a9=L.a9[0],out=pr(t,46.45,46.85);
  put('shahzoda',t,-1.55,lerp(-3.35,-4.75,eio(out)),180,out<=0?{hand:[[-.26,1.32,.44],[.2,1.32,.44]],lean:.06}:mix({hand:[[-.4,1.5,.15],[.4,1.5,.15]],y:.06*Math.abs(Math.sin(t*9))},{hand:[[-.4,1.5+.16*Math.sin(t*15),.2],[.42,1.5+.16*Math.sin(t*15+1),.2]]},pr(t,a9+1,a9+1.2)),{smile:1,br:.9,ang:-.2,eye:1.1});
 }else if(t<KASSA){ // klientlar yopirilib kiradi
  door=1.6;SIGN.visible=true;signY=PI;put('shahzoda',t,-.5,-3.1,-30,{hand:[[-.4,1.5,.15],[.4,1.5+.1*Math.sin(t*12),.2]],lean:-.08},WOW);
  [['c1',-2.4,0],['c2',-.9,.4],['opa',-2.2,.75],['c3',-1.3,1.15],['c4',-2.6,1.5]].forEach(([k,x1,d],i)=>{const w=go(t,RUSH-.35+d,RUSH+1.5+d,[-1.6,-6.6],[x1,1.4]);const po=step(w.ph*1.1,k=='c2'?1:0);po.lean=.1;if(k!='c2')for(const f of po.foot){f[2]*=.4;f[1]*=.1}po.hand=[[-.3,1.45+.1*Math.sin(t*13+i),.3],[.3,1.45+.1*Math.sin(t*13+i+1.5),.3]];put(k,t,w.x,w.z,w.yaw,po,{smile:1,br:1,eye:1.15,o:.4+.3*Math.abs(Math.sin(t*9+i)),ang:-.2})});
 }else if(t<BUSY){ // kassada navbat
  const f0=L.a10[0],s=pr(t,f0+1.8,f0+2.0);put('farida',t,-5.0,-2.08,8+12*Math.sin(t*3),s<.5?{hand:[[-.22,1.14+.08*Math.abs(Math.sin(t*14)),.36],[.22,1.14+.08*Math.abs(Math.cos(t*14)),.36]]}:{hand:[[-.36,1.45+.06*Math.sin(t*12),.2],[.3,1.5,.24]],hy:.6*Math.sin(t*6)},{eye:1.25,br:1.2,ang:-.4,smile:-.6});hold(PHONE,'farida',1,[0,.11,.0],[0,PI,.2]);
  [['opa',-4.05,-.85,-125],['c1',-3.5,-1.45,-105],['c2',-5.98,-.75,140],['c3',-3.0,-.8,-105]].forEach(([k,x,z,y],i)=>{put(k,t,x,z,y,{hand:[[-.24,.95,.12],[.2,1.5+.08*Math.sin(t*10+i*2),.35]],y:.03*Math.abs(Math.sin(t*8+i))},{smile:.9,br:.8,o:.25+.25*Math.abs(Math.sin(t*8+i*2))});});hold(JAR,'opa',1,[0,.09,.02]);hold(ITEM,'c1',1,[0,0,.03]);hold(ITEM2,'c2',1,[0,0,.03]);
 }else if(t<CASH){ // javon oldida qizg'in savdo
  put('nodira',t,1.75,-2.7,40*Math.sin(t*4),{hand:[[-.3,1.3+.2*Math.sin(t*9),.35],[.3,1.3-.2*Math.sin(t*9),.35]]},{smile:.9,br:.6});put('guli',t,2.95,-2.65,-40*Math.sin(t*4.6),{hand:[[-.3,1.3-.2*Math.sin(t*10),.35],[.3,1.3+.2*Math.sin(t*10),.35]]},{smile:.9,br:.8});hold(ITEM,'nodira',1,[0,0,.03]);hold(ITEM2,'guli',0,[0,0,.03]);
  put('c4',t,1.1,-1.75,140,{hand:[[-.2,1.35+.05*Math.sin(t*9),.38],[.24,.9,.1]]},{smile:1,br:.8});put('c3',t,3.55,-1.7,-140,{hand:[[-.24,.9,.1],[.2,1.4+.05*Math.sin(t*8),.38]]},{smile:1,br:.8});
  const w=go(t,BUSY-.2,CASH+.2,[4.6,-.7],[.0,-.7]);const ap=step(w.ph,1);ap.hand=[[-.3,1.0,.36],[.3,1.0,.36]];put('aziz',t,w.x,w.z,-90,ap,{smile:.8,br:.8});A.aziz.r.updateMatrixWorld(true);BX.slice(0,2).forEach((b,i)=>{b.visible=true;_v.set(.02*Math.sin(t*9)*i,1.13+i*.315,.5);A.aziz.r.localToWorld(_v);b.position.copy(_v);b.rotation.set(0,-90*RAD+i*.1,0)});
 }else{ // ---- 7. pul va qorong'ilik
  const dk=t>=DARK;if(dk){const f=t-DARK;light=f<.08?.25:f<.16?.8:f<.24?.15:f<.34?.5:0}
  const J=.06*Math.abs(Math.sin(t*7));
  put('said',t,1.95,-1.35,6,dk?(t>L.a12[0]-.3?rage(t):{hand:[[-.24,1.1,.3],[.24,1.1,.3]],hy:.3*Math.sin(t*2)}):{hand:[[-.17,1.26,.38],[.2+.05*Math.sin(t*16),1.3+.04*Math.sin(t*16),.38]],hp:.1,y:J},dk?{eye:1.3,br:1.2,smile:-.6}:{smile:1,br:.9,ang:-.15,o:.35+.3*Math.abs(Math.sin(t*8))});
  if(!dk||light>0){hold(CASHP,'said',0,[.03,.06,.03])}
  put('saloh',t,2.8,-1.75,-16,dk?{hy:-.3*Math.sin(t*2.4)}:{hand:[[-.4,1.55+.1*Math.sin(t*8),.12],[.4,1.55-.1*Math.sin(t*8),.12]],y:J},dk?{eye:1.25,br:1.2}:{smile:1,br:.8});
  if(t>=60.35){[['shahzoda',1.32,-1.8,8],['farida',3.3,-1.95,-10],['guli',2.35,-2.6,0],['aziz',1.68,-2.65,4],['nodira',3.2,-2.75,-4],['hasan',.86,-2.5,10]].forEach(([k,x,z,y],i)=>put(k,t,x,z,y,{hy:.35*Math.sin(t*1.7+i*2)},k=='shahzoda'?{eye:1.15,sq:.75}:{eye:1.25,br:1.2}))}
  if(!dk)for(let i=0;i<46;i++){const u=((t-CASH)*.42+hash(i))%1;_p.set(.6+hash(i+7)*3.2+.12*Math.sin(t*3+i),3.4-3.4*u,-2.4+hash(i+3)*2.1);notes.put(_p,_q.setFromEuler(_e.set(t*4+i,t*2.3+i*2,i)),_s.setScalar(1))}
 }
 DOOR.rotation.y=-door;SIGN.rotation.set(.0,signY,sway);puffs.end();notes.end();return SHOT.at(t)}

// ---------- kameralar ----------
const SHOT=shots(),sh=SHOT.sh;
sh(0,2.35,[[-1.55,1.35,-3.4],[-1.5,1.38,-3.2]],[6,0],2,[1.9,1.55],{cl:1});
sh(2.35,C2,[-1.45,1.44,-3.1],[-10,-4],1,[1.35,1.0],{cl:1});
sh(C2,6.5,[[2.95,1.35,-1.1],[1.2,1.35,-1.2]],[-14,-6],2,[1.9,2.0],{cl:1});
sh(6.5,10.65,[.98,1.36,-1.45],[4,0],2,[1.75,1.6],{cl:1});
sh(10.65,11.75,[1.2,1.3,-1.5],[10,8],3,[1.25,1.15],{cl:1});
sh(11.75,14.4,[2.75,1.35,-1.65],[-4,2],3,[2.0,1.85],{cl:1});
sh(14.4,17.35,[[2.05,1.4,-1.7],[1.98,1.4,-1.8]],[14,10],2,[1.6,1.7],{cl:1});
sh(17.35,20.45,[1.42,1.38,-1.0],[2,-2],2,[1.7,1.55],{cl:1});
sh(20.45,C3,[1.72,1.5,-1.0],[0,0],1,[1.05,.95],{cl:1});
sh(C3,25.7,[[2.2,1.5,-1.6],[2.2,1.52,-1.6]],[-8,-2],1,[2.0,1.7],{cl:1});
sh(25.7,C4,[[2.22,1.3,-1.8],[2.2,1.26,-1.2]],[0,0],5,[2.9,.42],{cl:1});
sh(C4,OUT4,[[-2.7,1.2,-3.0],[-2.8,1.2,-2.8]],[22,20],14,[4.3,4.1],{old:1,cl:1});
sh(OUT4,C5,[-1.6,1.36,-4.1],[180,180],0,[1.9,1.2],{old:1,out:1,cl:1});
sh(C5,37.7,[2.75,1.45,-1.5],[-16,-10],2,[1.6,1.4],{cl:1});
sh(37.7,L.a8[0]+.3,[[2.2,1.25,-1.8],[2.1,1.25,-1.8]],[0,0],4,[3.3,3.15]);
sh(L.a8[0]+.3,44.1,[1.45,1.42,-1.3],[-8,-2],2,[1.45,1.15],{cl:1});
sh(44.1,C6,[2.15,1.25,-1.8],[2,0],4,[3.2,3.35]);
sh(C6,46.4,[-1.6,1.38,-4.1],[180,180],0,[1.35,1.25],{out:1,cl:1});
sh(46.4,RUSH,[-1.6,1.45,-4.6],[186,178],2,[2.1,1.7],{out:1,cl:1});
sh(RUSH,KASSA,[-1.7,1.15,-2.2],[4,-2],6,[3.2,3.0]);
sh(KASSA,BUSY,[[-4.35,1.25,-1.5],[-4.5,1.3,-1.6]],[10,6],5,[3.1,2.6],{cl:1});
sh(BUSY,CASH,[2.3,1.2,-1.9],[-3,3],5,[3.4,3.2]);
sh(CASH,60.35,[[2.15,1.4,-1.4],[2.25,1.42,-1.4]],[-4,2],2,[2.0,1.65],{cl:1});
sh(60.35,62.95,[[1.5,1.45,-1.8],[1.3,1.47,-1.8]],[2,0],1,[1.9,1.6],{cl:1});
sh(62.95,64.95,[1.97,1.47,-1.3],[0,0],1,[1.3,1.0],{cl:1});
sh(64.95,TOTAL+1,[2.15,1.35,-2],[0,0],2,[3.2,3.5]);
const SHK=[[.5,.4,.04],[29.2,.5,.05],[60-.7,.3,.02],[L.a12[0]+.2,.9,.03],[L.a8[0]+3.2,.5,.02]];

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("topaman emas ishlayotgandim yuz ko'rmayman-ku to'xtanglar kameram o'zingiz-ku demadi ochildik navbat svet yo'q sveeet".split(' '));
const {caption,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
function rec(t){const m=60*FS,l=90*FS,y0=H*.05,y1=H*.95;g2.save();g2.fillStyle='rgba(0,0,0,.10)';for(let y=(t*60%8)*FS;y<H;y+=8*FS)g2.fillRect(0,y,W,3*FS);g2.strokeStyle='#fff';g2.lineWidth=7*FS;for(const [x,y,a,b] of[[m,y0,1,1],[W-m,y0,-1,1],[m,y1,1,-1],[W-m,y1,-1,-1]]){g2.beginPath();g2.moveTo(x+a*l,y);g2.lineTo(x,y);g2.lineTo(x,y+b*l);g2.stroke()}g2.font=`${50*FS}px Russo`;g2.textBaseline='middle';g2.fillStyle='#fff';g2.fillText('REC  08:59:'+String(27+Math.floor(t-C4)).padStart(2,'0'),m+84*FS,y0+60*FS);if(t%1<.6){g2.beginPath();g2.arc(m+50*FS,y0+58*FS,17*FS,0,7);g2.fillStyle='#ff2a20';g2.fill()}g2.restore()}
const pp=(t,a,b)=>pr(t,a,a+.25)*(1-pr(t,b-.15,b));
function overlay(t,s){if(s.old)g2.filter='grayscale(1) sepia(.35) contrast(1.12)';g2.drawImage(R.domElement,0,0);g2.filter='none';if(s.old)rec(t);
 if(t<.95)badge("DO'KON • 2-QISM",W*.5,H*.2,1-pr(t,.82,.94),'#f27a9b','#fff',76);
 if(t>=C4+.1&&t<29.1)badge('BUGUN ERTALAB',W*.5,H*.2,pp(t,C4+.1,29.1),'#ffd23f','#121a24',70);
 if(t>10.75&&t<11.72)badge('♪ LEVEL UP! ♪',W*.5,H*.74,pp(t,10.75,11.72),'#7a4fb0','#fff',72);
 if(t>38.2&&t<40.1)badge('...',W*.5,H*.2,pp(t,38.2,40.1),'#121a24','#fff',90);
 if(t>65.3)badge('DAVOMI 3-QISMDA...',W*.5,H*.2,pr(t,65.3,65.65),'#ffd23f','#121a24',78);
 caption(t)}
window.renderAt=t=>{const s=update(t);const c=shotCam(t,s,SHK);sky.position.copy(cam.position);sun.target.position.copy(c);sun.position.copy(c).add(s.out?V(9,20,-20):V(6,20,14));
 sun.intensity=2*light;hemi.intensity=.10+1.35*light;hemi.color.set(light>.05?0xfff6ee:0x6a86ff);M.lamp.color.copy(lampCol).multiplyScalar(.08+.92*light);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.6,TOTAL);let fl=0;for(const a of[C4,C5])if(t>=a&&t<a+.2)fl=.8*(1-pr(t,a,a+.2));post.uniforms.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t,s)};
window.__chk=t=>{const s=update(t);shotCam(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
