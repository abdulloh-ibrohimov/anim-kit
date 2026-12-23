// «Do'kon» 1-qism: «Nega savdo kam?» — kosmetika do'konidagi 8 qahramonli 3D serial. Replika vaqtlari lines.js dan (voice.py yozadi). (umumiy dunyo — world.js)
import * as THREE from 'three';
import {cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,DS,makePost,renderToon,bboxNDC,mesh,grp,box,rbox,toon,basic,SPH,SPHs,CYL} from '../lib/kit3d.js';
import {A,ANG,BAG,BX,CAMR,CROSS,DOOR,FS,H,HIPS,HS,ITEM,ITEM2,JAR,L,LIP,M,PC,PHONE,PI,PROPS,Q,R,RAD,REST,S,SIGN,SP,W,WH,ZB,actor,cam,sun,hemi,sky,go,hold,mix,pm,product,puffs,put,rage,shelf,sk,sk2,speaking,steam,step,talk,text,wag} from './world.js';
window.TOTAL=TOTAL;
// sahna kesimlari
const C2=10.6,C3=25.3,C4=37.8,C5=46.5,C6=55.2,FALL=35.5,TURN=62.6,OUTS=64.1;

// ---------- HARAKAT ----------
let flick=1;
function update(t){for(const k in A)A[k].r.visible=false;for(const p of PROPS)p.visible=false;for(const b of BX)b.visible=false;for(const s of SP)s.visible=false;puffs.begin();flick=1;
 let door=0;
 if(t<C2){ // ---- 1. KASSA
  door=eback(pr(t,.0,.3))*1.7*(1-eio(pr(t,1.3,2.0)));
  const w=go(t,.12,1.95,[-1.6,-3.9],[-3.72,-1.02]);const S1=L.s1[0];
  let po=w.on?step(w.ph,0):t<4.3?mix(wag(t),rage(t),eio(pr(t,S1+1.8,S1+2.1))):mix(HIPS,{hand:[[-.24,.97,.1],[.05,1.66,.2]],hp:.25,lean:.02},eio(pr(t,8.9,9.3)));if(w.on)po.hand=[[-.3,.85,.05-.2*Math.sin(w.ph)],[.3,.85,.05+.2*Math.sin(w.ph)]];
  put('said',t,w.x,w.z,w.on&&t<1.5?lerp(10,w.yaw,.25):-62,po,t>9.0?{ang:-.35,smile:-1,sq:.4}:ANG);steam(t,S1+1.7,4.6,'said');
  const j=pr(t,1.2,1.35)*(1-pr(t,1.75,2.0));const hide=eio(pr(t,1.9,2.3))*(1-eio(pr(t,6.2,6.6)));const tap=Math.sin(t*19)*.012;
  const play={hand:[[-.07,1.22+tap,.36],[.09,1.22-tap,.36]],hp:.28,lean:.1},hid={hand:[[-.2,1.06,.1],[.22,.95,-.2]],hp:0,lean:0},F=L.f[0];
  let fp=mix(play,hid,hide);if(t>F+2.5&&t<F+4.5)fp=mix(fp,{hand:[[-.07,1.25,.36],[.26,1.55+.03*Math.sin(t*9),.32]],hp:.02,lean:.02},eio(pr(t,F+2.5,F+2.9))*(1-eio(pr(t,F+4.1,F+4.5))));fp.y=.1*Math.sin(j*PI);
  put('farida',t,-5.05,-2.08,t<1.9?0:lerp(0,34,pr(t,1.9,2.2)*(1-pr(t,8.6,9.2))),fp,t<1.2?{smile:1,br:.2}:t<5?{eye:1.25,br:1.2,o:.5,ang:-.3}:{smile:1,br:.8,ang:-.25});hold(PHONE,'farida',hide>.5?1:0,[hide>.5?0:.07,.07,0],[-.45,0,0]);
 }else if(t<C3){ // ---- 2. JAVON
  const w=go(t,C2,11.8,[-.2,.1],[1.28,-1.75]);const tk=t>L.n[0]-.3;const sp=t<14.5;
  let po=w.on?step(w.ph):sp?wag(t):mix(HIPS,CROSS,eio(pr(t,14.5,15)));put('said',t,w.x,w.z,w.on?60:115-35*pr(t,14.4,14.9),Object.assign(po,{hy:t>22?.35:.15}),sp?ANG:t>21.8?{eye:1.2,br:1,smile:-.5}:{ang:.3,smile:-.6});
  // qizlar: tovar terish, keyin burilib javob berish
  const stack=(ph)=>{const u=(Math.sin(t*3.2+ph)+1)/2;return {hand:[[-.2,1.0+.5*u,.42],[.2,1.02+.45*(1-u),.42]],hp:-.12+.2*(1-u)}};
  const tn=eio(pr(t,12.2,12.6)),NT=t>L.n[0]&&t<L.n[1],GT=t>L.g[0]&&t<L.g[1]+.3;
  put('nodira',t,2.15,-2.75,lerp(180,-38,tn)+(t>19?12:0),tn<.5?stack(0):NT?{hand:[[-.4,1.3+.08*Math.sin(t*8),.25],[.4,1.3+.08*Math.sin(t*8+1),.25]],lean:.06}:HIPS,NT?{ang:.28,smile:-.5}:{ang:.1,smile:-.4});
  const off=L.g[0];put('guli',t,3.15,-2.55,lerp(172,-30,tn)+(t>L.g[0]+2.9?60*pr(t,L.g[0]+2.9,L.g[0]+3.3):0),tn<.5?stack(2):GT?(t<off+1.45?{hand:[[-.2,1.0,.2],[.25,1.5,.35]]}:{hand:[[-.4,1.25,.2],[.42,1.35+.05*Math.sin(t*9),.28]]}):t>23.4?{hand:[[-.22,.7,.12],[.22,.7,.12]],lean:.16,hp:.35}:REST,GT?{ang:-.35,smile:-.7,br:.6}:t>23.4?{ang:-.4,smile:-1,sq:.55}:{eye:1.1,br:.6,smile:-.2});
  if(tn<.5){hold(ITEM,'nodira',1,[0,0,.03]);hold(ITEM2,'guli',0,[0,0,.03])}else if(GT&&t<off+1.45)hold(ITEM2,'guli',1,[0,.02,.03]);
  if(t>20.9){const a=go(t,20.9,23.2,[7.2,-1.2],[4.25,-1.75]);const dn=eio(pr(t,23.4,23.9));const ap=a.on?step(a.ph):{};ap.hand=[[-.3,lerp(1.0,.42,dn),.36],[.3,lerp(1.0,.42,dn),.36]];if(!a.on){ap.lean=.55*dn*(1-pr(t,24.1,24.5));ap.hip=lerp(.88,.62,dn*(1-pr(t,24.1,24.5)))}
   if(t>24.1)ap.hand=mix({hand:ap.hand},{hand:[[-.24,.97,.1],[.12,1.72,.2]]},eio(pr(t,24.1,24.6))).hand;ap.side=a.on?.12*Math.sin(t*7):0;
   put('aziz',t,a.x,a.z,a.on?-80:-60,ap,{ang:-.35,br:.6,smile:t>24.3?.8:-.4});A.aziz.r.updateMatrixWorld(true);
   BX.forEach((b,i)=>{b.visible=true;_v.set((a.on?.035*Math.sin(t*7+i*.6)*i:0),lerp(.98,.02,dn)+.16+i*.315,.5);if(t>24.05)_v.set(0,.16+i*.315,.5);A.aziz.r.localToWorld(_v);if(t>24.05){const Y=-60*RAD;_v.set(4.25+Math.sin(Y)*.5,.16+i*.315,-1.75+Math.cos(Y)*.5)}b.position.copy(_v);b.rotation.set(0,(a.on?-80:-60)*RAD+(i%2)*.12,0)})}
 }else if(t<C4){ // ---- 3. VIDEO
  const fl=t>FALL;const jit=t>L.az[0]-.4&&!fl?1:.35;const k=jit*.05*Math.sin(t*17);
  const hz=L.h[0];put('hasan',t,5.55,-2.35,t<28.7?52:70,t<28.7?{hand:[[-.12,1.3,.3],[.4,t<hz+1.5?1.35:1.6-.5*pr(t,hz+1.55,hz+1.8),.4]],lean:.05}:{hand:[[-.13,1.34,.28],[.1,1.4,.3]],lean:.1,hip:.84},t>FALL+.2?{eye:1.3,br:1.2,o:.6}:{smile:1,br:.4});
  if(t<28.7)hold(CAMR,'hasan',0,[.05,.12,.08]);else hold(CAMR,'hasan',1,[-.12,.12-(fl?.25*pr(t,FALL+.3,FALL+.7):0),.1]);
  const s=L.sl1[0],big=eback(pr(t,s+1.9,s+2.2));put('saloh',t,6.95,-1.75,t>FALL?50:-12,fl?{hand:[[-.3,1.5,.2],[.3,1.5,.2]],lean:-.1,hy:.3}:t>s-.2?mix({hand:[[-.24,.97,.1],[.2,1.45,.4]],hr:.1*Math.sin(t*2)},{hand:[[-.5,1.55,.12],[.36,1.68,.3]],lean:-.05},big*(1-pr(t,32.6,33))):{hand:[[-.2,1.4,.18],[.24,1.2,.3]],hp:.05},fl?{eye:1.3,br:1.3,o:.7}:{smile:1,br:.7,ang:-.15});if(!fl)hold(LIP,'saloh',1,[0,.1,.02]);
  const D=eio(pr(t,FALL,FALL+.35));put('aziz',t,7.75,-2.5,-22,fl?{hand:[[-.34,1.2+.3*D,.3],[.34,1.2+.3*D,.3]],lean:.1,hip:.84}:{hand:[[-.29,.84,.38],[.29,.84,.38]],hip:.83+.012*Math.sin(t*23)*jit,side:k*.6,lean:-.04},fl?{eye:1.35,br:1.4,o:.8,ang:-.3}:{ang:-.45,br:.7,smile:-.9});
  const Y=-22*RAD;BX.forEach((b,i)=>{b.visible=true;const lp=i<2?[k*.6*i,.99+i*.315,.46]:[k*(i-1)*1.4,2.06+(i-2)*.315,.0];const w=V(...lp).applyAxisAngle(V(0,1,0),Y).add(V(7.75,0,-2.5));
   if(!fl){b.position.copy(w);b.rotation.set(0,Y+(i%2)*.1,k*.8)}else{const u=t-FALL-i*.06;if(u<0){b.position.copy(w);return}const vx=[-.9,.35,-1.5,.75][i],vz=[1.0,1.35,.7,.9][i],vy=1.5+i*.3;const g=9.8;const T0=(vy+Math.sqrt(vy*vy+2*g*(w.y-.16)))/g;const q=Math.min(u,T0);let y=w.y+vy*q-g*q*q/2;if(u>T0){const r=u-T0,bv=1.3,bt=2*bv/g;y=.16+(r<bt?bv*r-g*r*r/2:0)}
    b.position.set(w.x+vx*q,Math.max(.16,y),w.z+vz*q);const tr=q/T0;b.rotation.set(tr*PI*(i%2?1:0),Y+tr*i*.7,tr*PI*(i%2?0:1))}});
  if(fl)SP.forEach((g,i)=>{const u=t-FALL-.1-hash(i)*.25;if(u<0)return;g.visible=true;const vx=(hash(i+5)-.62)*2.4,vz=.4+hash(i+9)*1.7,vy=1.6+hash(i+3)*2;const y0=1.3+hash(i)*.9,T0=(vy+Math.sqrt(vy*vy+19.6*(y0-.06)))/9.8,q=Math.min(u,T0);g.position.set(7.6+vx*q,Math.max(.06,y0+vy*q-4.9*q*q),-2.1+vz*q);const tr=q/T0;g.rotation.set(tr*PI*(1.5+2*Math.round(hash(i)*2)),hash(i)*6,0)});
  if(t>FALL+.45)for(let i=0;i<34;i++){const u=pr(t,FALL+.45+hash(i)*.2,FALL+1.9+hash(i)*.5);if(u<=0||u>=1)continue;_p.set(7.3+(hash(i+40)-.5)*2.6*eo(u),.25+hash(i+50)*.7+u*.7,-1.7+(hash(i+60)-.3)*1.7*eo(u));puffs.put(_p,_q.identity(),_s.setScalar(.2*Math.sin(PI*Math.sqrt(u))*(.6+.6*hash(i))),i%3?0xffc4d2:0xffffff)}
 }else if(t<C5){ // ---- 4. SVET YO'Q
  const w=go(t,C4,39.5,[-3.6,.5],[.05,-1.05]);const s=L.sh[0];const pan=t<s+.3;
  put('shahzoda',t,w.x,w.z,w.on?w.yaw-14:52,w.on?step(w.ph*1.05,1):t<s+1.6?{hand:[[-.26,1.12,.25],[.2,1.3,.3]],lean:.18+.03*Math.sin(t*14),hip:.86}:{hand:[[-.4,1.62+.12*Math.sin(t*16),.15],[.4,1.62+.12*Math.sin(t*16+1.6),.15]],lean:.05},t>43.3?{ang:-.45,br:.9,smile:-1}:{ang:-.4,br:1,eye:1.15,o:w.on?.5:0});
  const z=L.s3[0];put('said',t,1.05,-1.25,-48,t<z?mix(HIPS,{hand:[[-.36,1.15,.3],[.36,1.15,.3]],lean:-.05},eio(pr(t,s+2.5,s+2.9))):mix({hand:[[-.17,1.72,.12],[.17,1.72,.12]],hp:-.15,hip:.86},rage(t),eio(pr(t,z+1.9,z+2.2))),t<s+2.5?{ang:.2,smile:-.3}:t<z?{eye:1.3,br:1.3,o:.4}:{ang:t<z+1.8?-.4:.5,smile:-1,sq:t<z+.9?.3:1});steam(t,z+1.9,C5,'said');
  // chiroq lipillaydi
  const a=s+2.5;if(t>a&&t<a+1.5){const q=Math.floor((t-a)*9);flick=[.35,1,.3,.3,.9,.25,.25,1,.4,.25,.25,1,1,1][q]??1}
 }else if(t<C6){ // ---- 5. KLIENT
  door=1.55*(eio(pr(t,C5+.1,C5+.5))*(1-eio(pr(t,47.8,48.3)))+eio(pr(t,53.6,53.95))*(1-eio(pr(t,54.6,55.0))));
  const s=L.sl2[0],leave=t>53.0;let w=go(t,C5+.3,48.1,[-1.6,-4.6],[-.85,-1.55]);if(leave)w=go(t,53.05,54.75,[-.85,-1.55],[-1.6,-4.9]);
  const take=eio(pr(t,51.2,51.6))*(1-eio(pr(t,52.6,52.9))),shock=t>51.9;
  put('opa',t,w.x,w.z,w.on?(leave?w.yaw:lerp(w.yaw,20,.5)):shock?18:44,w.on?step(w.ph):mix({hand:[[-.24,.85,.12],[.2,1.02,.2]]},{hand:[[-.24,.85,.12],[.2,1.06,.38]],hp:.2*(shock?.6:1)},take),shock?{eye:1.5,br:1.6,o:t>53?.01:.75,ang:-.2}:{smile:.8,br:.2});hold(BAG,'opa',0,[0,-.02,0],[0,PI/2,0]);
  const r=go(t,46.9,48.35,[3.2,-.6],[.3,-1.35]);const back=pr(t,52.7,53);put('saloh',t,r.x,r.z,r.on?-85:-48,r.on?step(r.ph,1):t<51.3?{hand:[[-.36,1.2+.05*Math.sin(t*6),.25],[.18,1.36,.42]],lean:.12}:t>53?mix({hand:[[-.26,.8,.1],[.18,1.3,.4]]},{hand:[[-.4,1.2,.25],[.4,1.2,.25]],side:.05},eio(pr(t,53.6,54))):{hand:[[-.08,1.16,.26],[.08,1.16,.27]],lean:.1},t>53.2?{ang:-.4,br:.9,smile:-.8}:{smile:1,br:.6,ang:-.2});
  if(t<51.4||t>52.8)hold(JAR,'saloh',1,[0,.09,.02]);else hold(JAR,'opa',1,[0,.09,.02]);
 }else{ // ---- 6. FINAL
  const s=L.s4[0],KAM=s+2.5,pt=t>60.5&&t<TURN;
  if(t<OUTS){const G=[['farida',1.15,-1.65],['nodira',2.2,-1.6],['guli',3.25,-1.65],['shahzoda',.75,-2.5],['aziz',1.68,-2.55],['saloh',2.72,-2.55],['hasan',3.65,-2.6]];
   G.forEach(([k,x,z],i)=>{x=2.2+(x-2.2)*.88;let po=k=='hasan'||k=='aziz'?{hand:[[-.1,.86,.2],[.1,.86,.2]]}:REST,yaw=0,f={ang:-.35,smile:-.6,br:.5};
    if(t<KAM)po=Object.assign({},po,{hy:.1*Math.sin(t*1.5+i),hp:t<57?.18:.05});
    if(t>=KAM&&t<60.5){po=Object.assign({},po,{lean:-.1,y:.06*Math.sin(pr(t,KAM,KAM+.25)*PI)});f={eye:1.3,br:1.3,o:.5}}
    if(pt){const d=(Math.floor((t-60.5)/.52)+i)%2?1:-1,b=eback(pr(((t-60.5)%.52),0,.16));po={hand:d>0?[[-.25,.75,.1],[lerp(.3,.62,b),1.38,.3]]:[[-lerp(.3,.62,b),1.38,.3],[.25,.75,.1]],hy:d*.7,side:-d*.05};f={ang:.2,br:.4,o:.35+.3*Math.abs(Math.sin(t*12+i))}}
    if(t>=TURN){po=Object.assign({},REST,{hy:-.5*pr(t,TURN,TURN+.3)});yaw=-75*eio(pr(t,TURN,TURN+.5));f={eye:1.25,br:1.1,o:.35}}
    put(k,t,x,z,yaw,po,f)});
   if(t<56.9){}else if(t<60.5){const po=t<s+1.7?mix(CROSS,{hand:[[.1,1.14,.24],[.1,1.5,.27]],hp:.1},eio(pr(t,s+.1,s+.5))):mix(HIPS,rage(t),eio(pr(t,KAM-.75,KAM-.4)));put('said',t,2.2,.15,8*Math.sin(t),po,t<s+1.6?{ang:.25,smile:-.5,sq:.7}:Object.assign({},ANG,{eye:1.12}));steam(t,KAM-.1,60.5,'said')}
   else put('said',t,.32,-.75,t<TURN?70:lerp(70,-150,eio(pr(t,TURN,TURN+.5))),t<TURN?Object.assign({},HIPS,{hy:.35*Math.sin((t-60.5)*6)}):REST,t<TURN?{ang:-.2,br:1,eye:1.2,smile:-.6}:{eye:1.2,br:1});
  }else{const slap=eback(pr(t,66.0,66.3));[['farida',-3.5,-3.3],['nodira',-2.75,-3.35],['hasan',-3.12,-2.7],['guli',-.5,-3.3],['shahzoda',.32,-3.35],['aziz',-.08,-2.7],['saloh',-1.27,-3.0]].forEach(([k,x,z],i)=>{const up=t>65.2;put(k,t,x,z,180+(x<-1.6?-10:10),up&&i%2?{hand:[[-.2,1.75,.12],[.2,1.75,.12]],hr:.06*Math.sin(t*6+i)}:{hand:[[-.2,1.3,.36],[.2,1.3,.36]],lean:.1},{eye:1.35,br:1.3,o:.6,ang:-.3})});
   put('said',t,-1.78,-3.3,180,mix({hand:[[-.24,.97,.1],[.24,.97,.1]],lean:.08},{hand:[[-.24,.9,.1],[.05,1.68,.2]],hp:.3},slap),t<66?{eye:1.35,br:1.4,o:.5}:{ang:-.4,smile:-1,sq:.25})}
 }
 DOOR.rotation.y=-door;SIGN.rotation.x=.12*Math.sin(t*9)*Math.min(1,door)+.03*Math.sin(t*2);SIGN.rotation.z=t>OUTS?.1*Math.sin((t-OUTS)*7)*Math.exp(-(t-OUTS)*1.2):0;
 puffs.end();return shotAt(t)}

// ---------- KAMERALAR: vw — nishon tekisligida ko'rinadigan kenglik (m), balandlik = 1.78*vw ----------
const SH=[];const sh=(a,b,tg,az,el,vw,o={})=>SH.push(Object.assign({a,b,tg:Array.isArray(tg[0])?tg:[tg,tg],az:[].concat(az),el,vw:[].concat(vw)},o));
sh(0,1.1,[[-1.65,1.25,-3.4],[-2.2,1.3,-2.4]],[-8,-4],3,[2.3,1.9]);
sh(1.1,1.98,[-5.05,1.4,-1.9],[8,6],5,[1.35,1.2],{cl:1});
sh(1.98,L.s1[0]+1.95,[-4.32,1.25,-1.5],[14,10],4,[2.2,2.05]);
sh(L.s1[0]+1.95,5.0,[-3.8,1.42,-1.02],[-22,-18],1,[1.25,1.1],{cl:1});
sh(5.0,8.85,[-4.98,1.4,-1.95],[24,18],4,[1.45,1.25],{cl:1});
sh(8.85,C2,[-4.2,1.25,-1.5],[6,4],4,[2.3,2.2]);
sh(C2,14.6,[[2.15,1.25,-2.2],[2.25,1.25,-2.3]],[-3,0],4,[3.1,2.95]);
sh(14.6,L.g[0]-.1,[2.12,1.38,-2.6],[-24,-18],3,[1.5,1.3],{cl:1});
sh(L.g[0]-.1,21.6,[3.12,1.38,-2.45],[-18,-12],3,[1.45,1.3],{cl:1});
sh(21.6,C3,[[3.4,1.3,-2.1],[3.2,1.25,-2.1]],[4,2],5,[3.1,3.1]);
sh(C3,26.1,[6.6,1.3,-2.2],[-6,-3],4,[3.0,2.85]);
sh(26.1,28.75,[5.62,1.62,-2.3],[32,26],2,[1.6,1.4],{cl:1});
sh(28.75,32.55,[7.0,1.42,-1.75],[-6,-2],2,[1.6,1.35],{rec:1,cl:1});
sh(32.55,34.4,[7.7,1.5,-2.4],[-14,-10],2,[1.75,1.55],{cl:1});
sh(34.4,C4,[[6.75,1.3,-2.0],[6.75,1.1,-1.9]],[-2,2],6,[3.1,3.3]);
sh(C4,39.45,[[-2.5,1.2,.1],[.3,1.2,-1.1]],[14,6],4,[2.1,2.2],{fol:'shahzoda'});
sh(39.45,L.sh[0]+1.65,[.52,1.2,-1.1],[4,2],4,[2.3,2.2]);
sh(L.sh[0]+1.65,43.6,[.08,1.42,-1.0],[34,30],2,[1.35,1.25],{cl:1});
sh(43.6,C5,[1.02,1.42,-1.2],[-26,-20],2,[1.45,1.2],{cl:1});
sh(C5,48.4,[[-1.3,1.2,-3.0],[-.4,1.2,-1.6]],[6,4],4,[2.3,2.5]);
sh(48.4,51.7,[-.28,1.2,-1.45],[0,-3],4,[2.35,2.2]);
sh(51.7,53.0,[-.82,1.42,-1.4],[16,20],2,[1.25,1.0],{cl:1});
sh(53.0,C6,[[-.3,1.2,-1.6],[-.35,1.25,-2.0]],[2,0],4,[2.4,2.7]);
sh(C6,57,[[.8,1.38,-2],[3.5,1.42,-2]],[6,-6],2,[1.55,1.55],{cl:1});
sh(57,60.5,[2.2,1.38,.15],[0,0],2,[1.75,1.35],{cl:1});
sh(60.5,TURN+.25,[1.92,1.25,-1.8],[0,1],5,[4.3,4.15]);
sh(TURN+.25,OUTS,[[1.88,1.25,-1.8],[-1.6,1.4,-4]],[0,0],3,[3.8,1.5],{cl:1});
sh(OUTS,65.4,[-1.6,1.42,-4.1],[180,180],0,[1.7,1.45],{out:1,cl:1});
sh(65.4,TOTAL+1,[[-1.6,1.42,-4.1],[-1.6,1.75,-4.1]],[180,180],2,[1.45,5.0],{out:1,cl:1,q:.42});
const shotAt=t=>SH.find(s=>t>=s.a&&t<s.b)||SH[SH.length-1];
const TH=2*Math.tan(20*RAD)*W/H;
function camFor(t,s){let u=pr(t,s.a,s.b);if(s.q)u=cl(u/s.q);const e=eio(u)*.75+u*.25,l=a=>a.length>1?lerp(a[0],a[1],e):a[0];const Tg=V(...s.tg[0]).lerp(V(...s.tg[1]),e);if(s.fol){const q=A[s.fol].r.position;Tg.x=q.x+lerp(.3,.45,e);Tg.z=q.z}const az=l(s.az)*RAD,el=s.el*RAD,d=l(s.vw)/TH;
 cam.position.set(Tg.x+Math.sin(az)*Math.cos(el)*d,Tg.y+Math.sin(el)*d,Tg.z+Math.cos(az)*Math.cos(el)*d);cam.position.x+=Math.sin(t*1.3)*.012;cam.position.y+=Math.sin(t*1.7)*.01;
 const shake=(t0,du,a0)=>{if(t>=t0&&t<t0+du){const a=(1-pr(t,t0,t0+du))*a0;cam.position.y+=Math.sin(t*90)*a;cam.position.x+=Math.sin(t*71)*a}};shake(.1,.4,.04);shake(L.s1[0]+2,.7,.02);shake(FALL+.5,.6,.06);shake(L.s4[0]+2.5,.7,.025);
 cam.lookAt(Tg);cam.updateMatrixWorld()}

// ---------- post va overlay ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set("farida o'yinxonami bosqich ishlamayapsizlar o'ntasini yulduzsiz uzilib svet yo'q yetmay krem savdo kam".split(' '));
const {caption,drawTag,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY,maxLen:17});
// ism va lavozim (birinchi chiqishda)
const NAMES=[['SAIDAKBAR','hojayin',3.15,5,'#2c4a8a'],['FARIDA','kassir',5.3,7.9,'#1f8a86'],['NODIRA OPA','sotuvchi',14.9,17.6,'#6b5bb5'],['GULI','sotuvchi',19.1,21.5,'#d04a6c'],['HASAN','videochi',26.3,28.6,'#7a4fb0'],['SALOH','2-hojayin',29.3,32.3,'#2f8a50'],['AZIZ','mol tashuvchi',32.7,34.35,'#d9831a'],['SHAHZODA','sotuvchi',39.6,41.2,'#c8281a']];
function names(t){for(const [n,r,a,b,c] of NAMES){if(t<a||t>=b)continue;const p=pr(t,a,a+.25)*(1-pr(t,b-.15,b));badge(n,W*.5,H*.76,p,c,'#fff',74);badge(r,W*.5,H*.76+92*FS,pr(t,a+.12,a+.35)*(1-pr(t,b-.15,b)),'#ffd23f','#121a24',44)}}
function rec(t){const m=60*FS,l=90*FS,y0=H*.27,y1=H*.92;g2.save();g2.strokeStyle='#fff';g2.lineWidth=7*FS;for(const [x,y,a,b] of[[m,y0,1,1],[W-m,y0,-1,1],[m,y1,1,-1],[W-m,y1,-1,-1]]){g2.beginPath();g2.moveTo(x+a*l,y);g2.lineTo(x,y);g2.lineTo(x,y+b*l);g2.stroke()}g2.font=`${46*FS}px Russo`;g2.textBaseline='middle';g2.fillStyle='#fff';g2.fillText('REC',m+84*FS,y0+52*FS);if(t%1<.6){g2.beginPath();g2.arc(m+50*FS,y0+50*FS,17*FS,0,7);g2.fillStyle='#ff2a20';g2.fill()}g2.restore()}
function overlay(t,s){g2.drawImage(R.domElement,0,0);if(s.rec)rec(t);names(t);
 if(t<1.75)badge("DO'KON • 1-QISM",W*.5,H*.2,(1-pr(t,1.0,1.12)),'#f27a9b','#fff',76);
 if(t>51.85&&t<53){_v.copy(JAR.position).project(cam);drawTag("499 000 SO'M",(_v.x+1)/2*W,(1-_v.y)/2*H,pr(t,51.85,52.1))}
 if(t>66.6)badge('DAVOMI 2-QISMDA...',W*.5,H*.2,pr(t,66.6,66.95),'#ffd23f','#121a24',78);
 caption(t)}
window.renderAt=t=>{const s=update(t);camFor(t,s);sky.position.copy(cam.position);const c=V(...s.tg[0]).lerp(V(...s.tg[1]),pr(t,s.a,s.b));sun.target.position.copy(c);sun.position.copy(c).add(s.out?V(9,20,-20):V(6,20,14));sun.intensity=2.0*flick;hemi.intensity=1.45*(.25+.75*flick);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.7,TOTAL);post.uniforms.flash.value=t>=66&&t<66.12?.3*(1-pr(t,66,66.12)):0;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t,s)};
window.__chk=t=>{const s=update(t);camFor(t,s);S.updateMatrixWorld(true);const o={tg:s.a.toFixed(1),close:!!s.cl};for(const k in A)if(A[k].r.visible){const b=bboxNDC(A[k].head,cam);if(b&&b[0]<1.6)o[k]=b}return o};
window.ready=true;
