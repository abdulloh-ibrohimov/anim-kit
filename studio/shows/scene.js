// Проба библиотеки: «Кто сверлит?» — 16 секунд без слов, два места, три героя.
import {THREE,V,cl,lerp,ss,eio,eo,eback,pr,grp,PI} from '../core.js';import {makeLook,bulb} from '../look.js';import {kitchen,podezd} from '../places.js';import {cast} from '../cast.js';import * as Mv from '../moves.js';import {Props} from '../props.js';
export const TOTAL=16;
export default (o,W,H,q)=>{const K=makeLook(o,W,H),S=K.scene;
 // ---- два места живут отдельно: включаем нужное
 const mk=f=>{const a=new Set(S.children);const L=f(K);const env=S.environment;const R=grp(S);[...S.children].forEach(c=>{if(!a.has(c)&&c!==R)R.add(c)});return{...L,R,env}};
 const A=mk(kitchen),B=mk(podezd);
 const h1=cast.hero(),h2=cast.hero(),gr=cast.granny(),nb=cast.neighbor();A.R.add(h1.g);B.R.add(h2.g,gr.g,nb.g);
 const ch=Props.chair();ch.position.set(A.tx,0,A.tz-.45);A.R.add(ch);h1.g.position.set(A.tx,0,A.tz-.43);const ph=Props.phone();ph.scale.setScalar(1.2);const pg=grp(h1.g);pg.add(ph);const phL=bulb(A.R,0xc8e0ff,0,A.tx,1.02,A.tz-.12);
 // второй стул и табурет — передний план
 const s2=Props.stool();s2.position.set(A.tx+.80,0,A.tz+.32);A.R.add(s2);
 const dr=Props.drill();nb.tool(1,dr,.0,-.01,0);
 const cam=(c,l,f,ap=.006,fo)=>{K.cam.position.set(...c);K.cam.lookAt(...l);K.cam.fov=f;K.cam.updateProjectionMatrix();K.set({focus:fo??Math.hypot(c[0]-l[0],c[1]-l[1],c[2]-l[2]),ap})};const L3=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
 const doorX=B.dA,zb=B.zb;
 return t=>{t=cl(t,0,TOTAL);const kit=t<5.4||(t>=9.0&&t<10.5);A.R.visible=kit;B.R.visible=!kit;S.environment=(kit?A:B).env;
  const shake=(k,f=47)=>[k*Math.sin(t*f),k*Math.sin(t*f*1.3+1),0];
  if(kit){const scare=t>=9;const typ=Mv.add(Mv.sit(t,.38,{lean:.10}),Mv.phone(t,.90,.36));
   // дрель за стеной: лампа качается, герой косится
   const br=ss(3.9,4.1,t)*(1-ss(5.2,5.4,t));let p=typ;if(!scare){p={...typ,smile:lerp(.2,.75,ss(1.6,2.2,t)*(1-br)),look:[lerp(.05*Math.sin(t*2.3),.9,br),lerp(-.55,.35,br)],brow:lerp(.1,-.55,br),head:[lerp(.24,.04,br),lerp(0,.38,br),0],lid:lerp(.36,.22,br)};if(br>0)p.hip=[p.hip[0],p.hip[1]+.0025*br*Math.sin(t*90),p.hip[2]]}
   else{const u=eback(pr(t,9.18,9.42));p=Mv.mix(typ,{...typ,...Mv.fear(t),hip:[0,.53+.05*Math.sin(PI*pr(t,9.18,9.5)),-.02],hR:[.13,.86,.33],hL:[-.13,.86,.33],dR:typ.dR,pR:typ.pR,gR:.55,dL:typ.dL,pL:typ.pL,gL:.55,look:[.95,.15],head:[-.05,.55*ss(9.4,9.7,t),0]},cl(u))}
   h1.pose(p,t);const a=p.hL,b=p.hR;pg.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+.115,(a[2]+b[2])/2+.005);pg.rotation.set(-.22,PI,0);phL.intensity=.022;const sw=.05*Math.sin(t*1.2)*.3+.03*br*Math.sin(t*38);A.lamp.rotation.z=sw;A.tick(t);
   if(t<2.9){const u=eio(pr(t,0,2.9));cam(L3([.95,1.42,2.55],[.55,1.30,1.35],u),L3([-.22,1.02,-1.0],[-.24,1.10,-1.05],u),46,.0075)}
   else if(t<5.4){const u=pr(t,2.9,5.4),k=shake(.004*br);cam([.12+k[0],1.30+k[1],.36-.10*u],[-.20+k[0],1.12+k[1],-1.05],40,.011)}
   else{const u=eo(pr(t,9,9.5)),k=shake(.006*(1-pr(t,9.18,9.6)));cam(L3([-.75,1.25,.75],[-.62,1.22,.45],u).map((v,i)=>v+k[i]),[-.16,1.08,-1.1],42,.010)}
  }else{
   // бабушка идёт к двери, стучит; дверь открывается; оба смотрят на лестницу
   const gx=doorX+.02,gz=zb+.80,wk=pr(t,5.4,7.0),sc=.9;let gp;
   if(t<7.0){const d=1.6-(t-5.4)*Mv.WALK_V*sc*.95;const x=gx+Math.max(0,d);gr.g.position.set(x,0,gz+.25*(1-ss(1.0,0,d)));gr.g.rotation.y=lerp(-PI/2,-PI,ss(6.72,7.0,t));gp=Mv.walk((t-5.4)/Mv.WALK_T,{brow:-.9,smile:-.55,bt:0,hip:[.02*Math.sin((t-5.4)/Mv.WALK_T*2*PI),.485+.014*Math.abs(Math.sin((t-5.4)/Mv.WALK_T*2*PI)),0]});gp.hL[1]-=.08;gp.hR[1]-=.08;gp.gL=gp.gR=.95}
   else{gr.g.position.set(gx-.10*ss(10,10.4,t),0,gz+.34*ss(10,10.4,t));const op=ss(10.7,11.2,t),tn=ss(12.3,12.7,t);gr.g.rotation.y=-PI-.38*op+1.45*tn;const base=Mv.idle(t,{hip:[0,.485,0],hL:[-.34,.56,.10],hR:[.34,.56,.10],brow:-1,smile:-.6});const kn={...base,...Mv.add(Mv.knock(t,3)),lean:.05,open:.25};kn.hR=[.14,1.0,.38+.08*Math.max(0,Math.sin(t*3*2*PI))];
    const yell={...base,...Mv.shout(t),...Mv.point(.35,-.1),lean:.14,open:.55+.4*Math.abs(Math.sin(t*11))};const look={...base,brow:.8,lid:.05,smile:-.3,open:.35,head:[-.12,.35,0],look:[.7,.45],hR:[.12,.92,.30],dR:[-.4,1,0],pR:[0,0,-1],gR:.5};
    gp=Mv.seq(t,[[7,kn],[10.6,{...base,hR:[.30,.60,.12]},.25],[11.2,yell,.25],[12.35,look,.3]])}
   gr.pose(gp,t);
   // герой за дверью
   const dop=eback(pr(t,10.75,11.25));B.d1.userData.open(Math.max(0,dop)*.92);h2.g.visible=t>10.4;h2.g.position.set(doorX+.10,0,zb+.0);h2.g.rotation.y=.42*(1-ss(11.8,12.2,t));const hp=Mv.idle(t,{brow:.6,smile:-.2});h2.pose(Mv.seq(t,[[10.4,{...hp,look:[0,-.2]}],[11.25,{...hp,brow:1,bt:.8,lid:0,wide:1,lean:-.12,smile:-.6,hL:[-.31,.98,.16],hR:[.31,.98,.16],dL:[-.1,1,.1],dR:[.1,1,.1],pL:[0,0,1],pR:[0,0,1],gL:.05,gR:.05},.2],[11.9,{...hp,brow:.3,br1:.8,lean:.05,hL:[-.24,1.16,.32],dL:[-.7,.6,.45],pL:[.5,0,-1],gL:.55,look:[-.8,.4],head:[-.05,-.45,0]},.28]]),t);
   // сосед на лестнице с дрелью
   const nx=-2.02,ny=.62;nb.g.position.set(nx,ny,zb+.52);nb.g.rotation.y=.62;const on=t<14.1?1:1-ss(14.1,14.35,t);const vib=.004*on*Math.sin(t*97);dr.userData.spin(t<14.1?t*60:14.1*60+(1-Math.pow(1-pr(t,14.1,14.8),3))*14);
   const np=Mv.idle(t+3,{});const wrk={...np,...Mv.drill(t),hip:[vib,.585+vib,0],smile:.8,smirk:.6,look:[-.1,-.1],brow:-.3,fL:[-.13,0,0,-.2,0],fR:[.13,0,.02,.2,0]};const caught={...wrk,hip:[0,.585,0],lid:.02,wide:1,brow:1,smile:.05,look:[.35,-.05],head:[0,.12,0]};const grin={...caught,smile:1,open:.42,lid:.18,brow:.7,bt:.6,look:[.35,-.02],head:[.04,.15,.12],shrug:.9};
   nb.pose(Mv.seq(t,[[0,wrk],[14.1,caught,.12],[14.85,grin,.22]]),t);B.tick(t);
   if(t<7.0){const u=pr(t,5.4,7);cam(L3([.30,.80,1.75],[-.45,.85,1.45],u),[gr.g.position.x-.26,.86,-.62],48,.007)}
   else if(t<9){const u=pr(t,7,9),k=shake(.006*Math.pow(Math.max(0,Math.sin(t*3*2*PI)),6));cam([doorX-1.30+.10*u+k[0],1.10+k[1],zb+.27],[doorX+.10+k[0],.97+k[1],zb+.60],52,.007)}
   else if(t>=11.42&&t<12.35){const k=shake(.006);cam([doorX+.50+k[0],1.20+k[1],zb+.16],[doorX-.10+k[0],1.02+k[1],zb+1.15],50,.008)}
   else if(t<12.35){const u=eio(pr(t,10.5,12.35)),k=shake(.004*ss(11.1,11.2,t)*(1-ss(12,12.3,t)));cam(L3([1.72,1.22,.70],[1.50,1.18,.50],u).map((v,i)=>v+k[i]),[doorX+.0,.92,zb+.56],50,.006)}
   else if(t<13.2){const u=eio(pr(t,12.35,13.2));cam(L3([-.86,1.42,1.0],[-.80,1.40,.82],u),[doorX+.02,1.0,zb+.62],48,.006)}
   else{const u=eio(pr(t,13.2,16)),k=shake(.005*on);cam(L3([-.72,1.42,1.35],[-1.02,1.60,.82],u).map((v,i)=>v+k[i]),[nx+.04+k[0],ny+1.02+k[1],zb+.55],42,.010)}
  }
  K.set({fade:Math.max(1-pr(t,0,.25),pr(t,15.7,16))});K.render(t)}}
