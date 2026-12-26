// studio/pauk.js — «Паук»: шагающий принтер-великан на шести ногах. Рост 46 м (в ролике «200 метров»). Перёд +z.
// const p=pauk(); S.add(p.g); каждый кадр p.tick(t,{y,pitch,roll,feet,eyes,heat,feed,aim,wheel,lamp})
//   y — высота тела, pitch — нос вверх (рад), feet — [6 точек] или p.gait(путь) / p.rest, eyes 0..1, heat — жар печи и дюзы 0..3, feed 0..1 — черпаки опущены, aim — [x,y,z] куда смотрит дюза в осях машины
//   p.muzzle() — срез дюзы в мире; p.part[...] — ноги и корпус отдельно (для сцены сборки: p.show(k=>0..1))
import {THREE,V,PI,cl,lerp,ss,eback,hash,grp,mesh,box,tor,lathe,pipe,many,extr,ik,freeze} from './core.js';
import {M} from './mats.js';import {halo} from './look.js';import {Tech,drum,boltRing,strut,cable} from './tech.js';
const S=Math.sin,C=Math.cos;
export const AZ=[-38,38,-92,92,-146,146].map(a=>a*PI/180),HIP=8.4,FOOT=27,BODY=24,LA=20,LB=35;
export function pauk({main=0xe0861c,dark=0x2f3742,accent=0xe9e2d2}={}){
 const g=grp(),Y=M.armor(main,.5,9),D=M.armor(dark,.45,8),W=M.armor(accent,.4,8),Ys=M.armor(main,.5,5),ir=M.iron(0x3a3f47),st=M.steel(0xb8bcc2,.3),hz=M.hazard(2.2);
 const B=grp(g,0,BODY,0),b=grp(B),keep=[];const put=(o,x,y,z,ry=0,s=1,p=b)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);p.add(o);return o};
 // ---- корпус: тарелка с юбкой, пояс окон, палуба
 lathe(b,Y,[[0,-3.2],[5.6,-3.2],[8.2,-2.0],[9.3,-.4]],0,0,0,72);lathe(b,D,[[9.3,-.4],[9.55,-.4],[9.55,.7],[9.3,.7]],0,0,0,72);lathe(b,Y,[[9.3,.7],[8.6,2.2],[6.2,3.1],[0,3.1]],0,0,0,72);
 for(const [r,y]of[[8.3,-2.0],[8.65,2.2],[5.7,-3.2]]){const t=tor(b,ir,r,.20,0,y,0);t.rotation.x=PI/2}
 const win=[];for(let i=0;i<60;i++){const a=i/60*2*PI;if(i%5!=4)win.push([S(a)*9.56,.15,C(a)*9.56,0,a,0])}const wm=M.glow(0xffc070,1).clone();many(b,new THREE.BoxGeometry(.62,.55,.08),wm,win).castShadow=false;
 const rb=[];for(let i=0;i<72;i++){const a=i/72*2*PI;rb.push([S(a)*7.5,2.72,C(a)*7.5,0,0,0,1])}many(b,new THREE.SphereGeometry(.13,8,6),st,rb);
 for(let i=0;i<12;i++){const a=(i+.5)/12*2*PI,q=box(b,i%2?D:W,1.5,.34,2.6,S(a)*7.0,-2.75,C(a)*7.0,.10);q.rotation.set(.40,a,0,'YXZ')}
 for(let i=0;i<16;i++){const a=i/16*2*PI,r=Tech.railing({L:2.3,H:1.0});put(r,S(a)*6.0,3.1,C(a)*6.0,a)}
 // ---- плавильная печь: барабан с раскалёнными щелями
 const hot=new THREE.MeshBasicMaterial({color:0xff6a1c}),F=grp(b,0,3.1,-.4);drum(F,D,4.3,1.2,0,.6,0,'y',.15,56);drum(F,hot,3.75,3.6,0,2.6,0,'y',.05,56);keep.push(F);{const fr=grp(F);for(let i=0;i<14;i++){const a=i/14*2*PI,q=box(fr,Y,1.12,3.7,.62,S(a)*3.85,2.7,C(a)*3.85,.12);q.rotation.y=a}for(const y of[1.3,2.7,4.1])drum(fr,ir,4.12,.24,0,y,0,'y',.04,56);lathe(fr,Y,[[4.4,4.4],[4.4,5.0],[3.4,6.4],[2.2,7.0],[0,7.0]],0,0,0,56);freeze(fr)}
 const Hf=halo(B,0xff7a28,11,.5,0,5.8,0);
 const tops=[];for(const [x,z,h]of[[-2.5,-4.2,9.5],[0,-5.2,11.5],[2.5,-4.2,9.5]]){put(Tech.stack({H:h/2,r:.42}),x,3.0,z,0,2);tops.push(V(x,3+h,z))}
 for(const s of[-1,1]){put(Tech.pipes({pts:[[0,0,0],[0,2.2,0],[2.2*-s,2.2,0],[2.2*-s,.6,0]],r:.34}),s*6.4,2.6,-1.4);put(Tech.tank({R:.95,L:3.2,ax:'z'}),s*5.5,4.0,2.9);put(Tech.ladder({H:6.2,w:.7}),s*2.2,3.2,3.5+.6,0,1);const v=put(Tech.valve({R:.55}),s*4.3,5.0,-3.2,s*PI/2)}
 // ---- брюшко: бункер с песком на раме
 {const q=grp(b,0,2.2,-14.2);const m=mesh(q,new THREE.SphereGeometry(1,56,36),Y);m.scale.set(6.6,5.7,7.6);for(const z of[-4.6,-2.4,0,2.4,4.6]){const k=Math.sqrt(1-(z/7.6)**2),t=tor(q,ir,1,.05,0,0,z);t.scale.set(6.72*k,5.82*k,5)}for(let i=0;i<5;i++){const a=(i-2)*.42;pipe(q,W,Array.from({length:15},(_,j)=>{const u=lerp(-1.25,1.25,j/14);return[6.75*S(a)*C(u),5.85*C(a)*C(u),7.75*S(u)]}),.17,40)}drum(q,D,2.6,1.4,0,5.7,0,'y',.12);drum(q,ir,2.0,.5,0,6.5,0,'y',.06);for(const s of[1,-1])strut(b,ir,[s*4.2,-.5,-7],[s*4.0,-1.2,-12],.55,16);box(b,D,5.5,2.4,4.5,0,.2,-8.6,.3);put(Tech.vent?Tech.vent({w:3,h:2}):grp(),0,1.8,-21.6,PI)}
 // ---- голова-кабина с шестью глазами
 const eyeM=new THREE.MeshBasicMaterial({color:0x50e8ff}),HE=[],hd=grp(b,0,.6,9.0);{const e=extr(hd,Y,[[-1.5,-2.0],[3.6,-2.3],[5.4,-1.1],[5.7,.2],[4.5,2.1],[1.2,3.0],[-1.5,2.7]],6.4,0,0,0,.22);e.rotation.y=-PI/2;e.position.x=3.2;for(const s of[1,-1]){const q=extr(hd,D,[[-1.2,-1.4],[3.0,-1.6],[4.4,-.6],[3.5,1.4],[1,2.1],[-1.2,1.9]],.5,0,0,0,.12);q.rotation.y=-PI/2;q.position.x=s*3.45+.25}box(hd,D,6.7,.55,2.6,0,2.5,3.3,.15).rotation.x=.42;
  const wn=box(hd,M.glow(0xffc880,1).clone(),5.0,1.25,.12,0,1.35,5.10,.08);wn.rotation.x=-.56;wn.castShadow=false;hd.userData.win=wn.material;for(const x of[-1.7,0,1.7]){const q=box(hd,ir,.16,1.4,.2,x,1.35,5.12,.03);q.rotation.x=-.56}
  for(const [x,y,z,r]of[[1.15,-.30,5.62,.62],[2.45,.05,5.35,.44],[2.0,-1.25,5.2,.34]])for(const s of[1,-1]){drum(hd,ir,r*1.35,.7,s*x,y,z-.1,'z',.06,32);const q=mesh(hd,new THREE.SphereGeometry(r,28,18),eyeM,s*x,y,z+.18);q.scale.z=.5;q.castShadow=false;HE.push(halo(hd,0x50e8ff,r*4.2,.7,s*x,y,z+.7))}
  for(const s of[1,-1]){strut(hd,st,[s*2.2,2.8,.6],[s*3.3,7.2,-.6],.09);mesh(hd,new THREE.SphereGeometry(.22,12,8),M.glow(0xff4020,2.4),s*3.3,7.3,-.6).castShadow=false;for(let i=0;i<3;i++)box(hd,hz,.08,1.2,.5,s*3.72,-.6+i*.02,.2+i*1.1,.02)}
  put(Tech.label?Tech.label({text:'ПАУК',h:1.5}):grp(),0,0,0)}
 // ---- обвес: кран, радар, мачта, прожекторы, кабели
 const cr=put(Tech.crane({H:4.5,L:7}),-6.6,2.6,-3.2,0,1.25),ds=put(Tech.dish({R:1.7}),6.2,2.7,-4.6),FL=[];for(const s of[1,-1])for(const [x,z]of[[7.0,6.4],[8.8,2.2]]){const f=put(Tech.flood({w:1.5,h:1.0,beam:26,k0:7}),s*x,-.3-(z>5?.6:0),z,s*.45);f.rotation.set(.62,s*(z>5?.32:.95),0,'YXZ');FL.push(f)}
 const BC=[[8.2,2.6,3.6],[-8.2,2.6,3.6],[0,8.9,-14.4]].map(p=>put(Tech.beacon({r:.42}),...p));keep.push(cr,ds,...FL,...BC);for(const s of[1,-1])for(let i=0;i<3;i++)cable(b,[s*(2.6+i),5.4,2.6],[s*(1.6+i*.5),2.8,9.4],1.2+.3*i,.13);
 // ---- дюза на шаровой опоре: печатает вниз, а может и выстрелить
 const NZ=grp(B,0,-3.4,2.2);keep.push(NZ);const nb=grp(NZ),rg=new THREE.MeshBasicMaterial({color:0xff6a1c}),NL=12.5;mesh(b,new THREE.SphereGeometry(2.7,40,28),D,0,-3.4,2.2);drum(nb,ir,2.95,.7,0,0,0,'z',.1,48);lathe(nb,Y,[[0,0],[2.1,0],[2.35,1.0],[2.2,3.6],[1.5,5.0],[1.3,9.0],[1.7,9.4],[1.7,10.2],[.95,12.2],[.80,NL],[.45,NL],[.45,9]],0,0,0,48).rotation.x=PI/2;for(let i=0;i<5;i++){const t=tor(nb,rg,1.62-.02*i,.17,0,0,5.5+i*.72);t.castShadow=false}const lip=tor(nb,rg,.62,.13,0,0,NL+.02);lip.castShadow=false;for(let i=0;i<6;i++){const a=i/6*2*PI;strut(nb,st,[C(a)*2.35,S(a)*2.35,1],[C(a)*1.75,S(a)*1.75,9.6],.13)}for(const z of[1.2,3.5,9.8])drum(nb,ir,z>9?1.85:2.45,.34,0,0,z,'z',.05,48);for(const s of[1,-1])pipe(nb,M.rubber(),[[s*2.2,1.2,.8],[s*3.0,1.8,3],[s*2.0,1.0,6.4]],.24);freeze(nb);const Hn=halo(NZ,0xff8a38,6,.8,0,0,NL+.6);
 // ---- два роторных черпака: жрут песок
 const FD=[-1,1].map(s=>{const q=grp(B,s*5.6,-1.6,6.4),t=grp(q),bm=grp(t);const tr=Tech.truss({L:23,w:1.7,h:1.9,r:.17,mat:Y});bm.add(tr);box(bm,M.rubber(),1.15,.16,22.5,0,.55,11.4,.05);const wh=grp(t,0,0,24.2);drum(wh,D,2.1,1.5,0,0,0,'x',.1,40);for(let i=0;i<10;i++){const a=i/10*2*PI,k=grp(wh);k.rotation.x=a;const e=extr(k,Ys,[[-.95,2.0],[.75,2.0],[1.0,3.3],[.55,3.5],[-.1,2.7],[-.95,2.7]],1.7,0,0,0,.05);e.rotation.y=-PI/2;e.position.x=.85;for(const x of[-.5,0,.5])box(k,st,.2,.5,.2,x,3.4,.86,.03)}drum(wh,ir,.8,2.3,0,0,0,'x',.06);for(const x of[-1,1])box(t,D,.28,.9,3.2,x*1.05,0,23,.05);freeze(wh);freeze(bm);drum(q,ir,1.25,2.3,0,0,0,'x',.1);keep.push(q);return{q,t,wh,s}});
 // ---- ноги
 const seg=(L,w,m,kind)=>{const q=grp(g),h=w*1.15;for(const s of[1,-1]){const e=extr(q,m,[[-.3,-h*.5],[L*.10,-h*.72],[L*.45,-h*.52],[L*.93,-h*.34],[L,-h*.30],[L,h*.30],[L*.90,h*.42],[L*.30,h*.72],[-.3,h*.5]],w*.24,0,0,0,.08);e.rotation.y=-PI/2;e.position.x=s*w*.42+w*.12}box(q,D,w*.62,h*.62,L*.86,0,0,L*.48,.12);
  for(let i=0;i<6;i++)strut(q,ir,[-w*.5,h*.42*(1-i*.07),L*(.12+i*.13)],[w*.5,h*.42*(1-i*.07),L*(.12+i*.13)],.12);drum(q,ir,h*.66,w*1.35,0,0,0,'x',.12,40);drum(q,st,h*.34,w*1.55,0,0,0,'x',.06,32);for(const s of[1,-1]){const r=boltRing(q,h*.50,12,.11,0);r.rotation.y=PI/2;r.position.set(s*w*.69,0,0);box(q,hz,.06,h*.5,1.3,s*w*.70,0,L*.70,.01);pipe(q,M.rubber(),[[s*w*.35,h*.6,L*.06],[s*w*.45,h*.85,L*.35],[s*w*.3,h*.42,L*.85]],.16)}
  for(let i=0;i<4;i++){const l=box(q,M.glow(0xffb050,1.8),.34,.14,.6,0,h*(.60-.05*i),L*(.30+i*.15),.03);l.castShadow=false}return freeze(q)};
 const LG=AZ.map((a,i)=>{const T=seg(LA,2.5,Y),Q=seg(LB,1.95,i%2?W:W),Fg=grp(g),hp=grp(B,S(a)*HIP,-.4,C(a)*HIP);hp.rotation.y=a;drum(hp,D,2.0,3.6,0,0,.4,'x',.2,40);drum(hp,Y,1.35,4.1,0,0,.4,'x',.1,32);box(hp,D,2.6,2.6,2.2,0,0,-.8,.25);freeze(hp);keep.push(hp);
  drum(Fg,ir,1.15,2.6,0,2.5,0,'x',.12,32);lathe(Fg,Y,[[0,2.9],[1.1,2.9],[1.5,2.0],[2.6,1.1],[3.0,.9],[3.0,.35]],0,0,0,40);lathe(Fg,ir,[[3.15,.4],[3.25,.3],[3.25,0],[0,0]],0,0,0,40);for(let k=0;k<3;k++){const c=k/3*2*PI,e=extr(Fg,D,[[1.6,1.6],[3.2,1.3],[4.7,.55],[5.0,0],[3.4,0],[2.0,.5]],1.1,0,0,0,.08);e.geometry.translate(0,0,-.55);e.rotation.y=c-PI/2+PI/6}const hzr=tor(Fg,hz,3.02,.12,0,.62,0);hzr.rotation.x=PI/2;freeze(Fg);
  const P=Tech.piston({L:6.5,r:.44,mat:W});g.add(P);const P2=Tech.piston({L:6,r:.36,mat:Y});g.add(P2);return{a,T,Q,F:Fg,P,P2,hp}});
 freeze(b,keep);
 const rest=AZ.map(a=>[S(a)*FOOT,0,C(a)*FOOT]);
 // походка: по три ноги. d — пройденный путь, st — длина шага
 const gait=(d,sl=13,up=5)=>AZ.map((a,i)=>{const k=((d/sl/2+((i+(i>>1))%2?.5:0))%1+1)%1,f=.5;let z,y=0;if(k<f)z=sl*(.5-k/f)*1;else{const u=(k-f)/(1-f);z=sl*(-.5+ss(0,1,u));y=up*S(u*PI)}return[rest[i][0],y,rest[i][2]+z]});
 const w=V(),up=V();const at=(o,p,q,u)=>{o.position.copy(p);o.up.copy(u).transformDirection(g.matrixWorld);w.copy(q);g.localToWorld(w);o.lookAt(w)};
 const tick=(t,c={})=>{g.updateWorldMatrix(true,false);const y=c.y??BODY,ft=c.feet||rest;B.position.set(c.x||0,y+.12*S(t*.9)*(c.eyes??1),c.z||0);B.rotation.set(-(c.pitch||0)+.006*S(t*.7),c.yaw||0,c.roll||0);B.updateMatrix();
  LG.forEach((L,i)=>{const H=V(S(L.a)*(HIP+.4),-.4,C(L.a)*(HIP+.4)).applyMatrix4(B.matrix),f=V(...ft[i]),an=f.clone();an.y+=2.5;const pole=V(S(L.a)*.35,1,C(L.a)*.35).normalize(),K=ik(H,an,LA,LB,pole);at(L.T,H,K,pole);at(L.Q,K,an,V(S(L.a),.4,C(L.a)).normalize());L.F.position.copy(f);L.F.rotation.y=L.a;const u=V().subVectors(K,H).normalize(),v=V().subVectors(an,K).normalize(),n=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
   L.P.userData.between(V(S(L.a)*(HIP-.6),-2.2,C(L.a)*(HIP-.6)).applyMatrix4(B.matrix),H.clone().addScaledVector(u,LA*.52).addScaledVector(n,-1.3));L.P2.userData.between(H.clone().addScaledVector(u,LA*.60).addScaledVector(n,-1.2),K.clone().addScaledVector(v,LB*.22).addScaledVector(n,-1.0))});
  const e=c.eyes??1;eyeM.color.set(c.eyeC??0x50e8ff).multiplyScalar(.05+3.4*e);HE.forEach(h=>{h.material.opacity=e*.9;h.material.color.set(c.eyeC??0x50e8ff).multiplyScalar(.7)});wm.color.set(0xffc070).multiplyScalar(.05+1.6*e);hd.userData.win.color.set(0xffc880).multiplyScalar(.06+1.7*e);
  const q=c.heat??1;hot.color.setRGB(.05+2.2*q,.02+.62*q*(.85+.15*S(t*11)),.02+.10*q);Hf.material.opacity=cl(q*.45);const nq=c.nheat??q;rg.color.setRGB(.10+2.6*nq,.05+.85*nq,.04+.28*nq*nq);Hn.material.opacity=cl(nq*.6);
  const A=c.aim?V(...c.aim):V(0,-1,0);{NZ.quaternion.setFromUnitVectors(V(0,0,1),A.normalize())}
  FD.forEach(({t:o,wh,s},i)=>{const k=c.feed??0;o.rotation.set(lerp(-.55,Math.asin(cl((y-1.6-2.0)/24.2)),k)+.03*S(t*1.3+i)*k,s*lerp(.35,.20,k)+.10*S(t*.55+i*2)*k,0,'YXZ');wh.rotation.x=(c.wheel??t*1.6)*(1)});
  cr.userData.swing(.6+.5*S(t*.3));cr.userData.hook(.7,3+S(t*.5));ds.userData.turn(t*.7*e);FL.forEach(f=>f.userData.on((c.lamp??1)*e));BC.forEach((o,i)=>o.userData.tick(t+i*.4));BC.forEach(o=>o.visible=e>.1)};
 tick(0);
 return{g,B,tick,rest,gait,legs:LG,head:hd,NZ,feeders:FD,tops:()=>tops.map(p=>B.localToWorld(p.clone())),muzzle:()=>{g.updateMatrixWorld(true);return NZ.localToWorld(V(0,0,NL+.3))},wheel:i=>{g.updateMatrixWorld(true);return FD[i].wh.getWorldPosition(V())},NL}}
