// studio/places.js — готовые места. const P=kitchen(K); P.tick(t) каждый кадр. Внутри P: g, table, door, lamp ...
import {THREE,V,PI,cl,lerp,hash,rng,grp,mesh,box,boxG,cyl,sph,pipe,many,uvM,extr,tor} from './core.js';
import {M,draw} from './mats.js';import {spot,bulb,halo,shaft} from './look.js';import {Props,txt} from './props.js';
const put=(p,o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);p.add(o);return o};
// стена с проёмами: [x0,x1,y0,y1] — дырки; плоскость z=0, лицом к +z
export function wall(p,mat,w,h,holes=[],d=.12){const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(a=>new THREE.Vector2(...a)));for(const [a,b,c,e]of holes)s.holes.push(new THREE.Path([[a,c],[a,e],[b,e],[b,c]].map(q=>new THREE.Vector2(...q))));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d);return mesh(p,uvM(g),mat)}
const floor=(p,mat,w,d,y=0)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);return mesh(p,uvM(g),mat,0,y,0)};
// ---------- ночной город за окном: три слоя домов, снег ----------
export function city(p,{w=7,h=5,z=-3,snow=130,y=0}={}){const g=grp(p,0,y,z);const L=[];
 const sky=mesh(g,new THREE.PlaneGeometry(w*2.2,h*2),new THREE.MeshBasicMaterial({map:draw(64,256,(c,W,H)=>{const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,'#050b1e');q.addColorStop(.45,'#0c1c44');q.addColorStop(.75,'#2a3a70');q.addColorStop(1,'#6a5a78');c.fillStyle=q;c.fillRect(0,0,W,H)})}),0,h*.4,-3);sky.castShadow=sky.receiveShadow=false;
 const blk=(seed,W,H,base,win)=>draw(1024,512,(c,a,b)=>{const R=rng(seed);c.clearRect(0,0,a,b);let x=-20;while(x<a){const bw=110+R()*120,bh=b*(.42+.5*R());c.fillStyle=base;c.fillRect(x,b-bh,bw,bh);c.fillStyle='rgba(150,175,225,.75)';c.fillRect(x-3,b-bh-6,bw+6,8);for(let yy=b-bh+18;yy<b-14;yy+=26)for(let xx=x+12;xx<x+bw-18;xx+=24){const r=R();c.fillStyle=r<win?['#ffcf70','#ffb050','#ffe4a0','#ff9a50'][Math.floor(R()*4)]:'rgba(12,22,52,.9)';c.fillRect(xx,yy,13,16)}x+=bw+8+R()*26}});
 [[11,-2.2,'#24346a',.30,1.0],[23,-1.2,'#1c2a58',.42,1.1],[37,-.2,'#101a3c',.40,1.35]].forEach(([s,zz,b,wi,k],i)=>{const m=mesh(g,new THREE.PlaneGeometry(w*1.5,h*.62),new THREE.MeshBasicMaterial({map:blk(s,0,0,b,wi),transparent:true,color:new THREE.Color(k,k,k*1.05)}),(i-1)*.4,h*(.24-.10*i),zz);m.castShadow=m.receiveShadow=false;m.renderOrder=-3+i});
 const sm=new THREE.InstancedMesh(new THREE.SphereGeometry(.011,6,5),new THREE.MeshBasicMaterial({color:new THREE.Color(1.1,1.25,1.5)}),snow);sm.frustumCulled=false;g.add(sm);const o=new THREE.Object3D();
 return{g,tick:t=>{for(let i=0;i<snow;i++){const a=hash(i),b=hash(i+500),c=hash(i+900),v=.28+.25*c;const yy=h*.75-((t*v+b*h*1.2)%(h*1.2));o.position.set((a-.5)*w*.8+.10*Math.sin(t*.9+i),yy,-.6+c*(Math.abs(z)-1.2));o.scale.setScalar(.6+.9*hash(i+77));o.updateMatrix();sm.setMatrixAt(i,o.matrix)}sm.instanceMatrix.needsUpdate=true}}}
// ---------- пылинки в луче ----------
export function dust(p,n,box3,c=0xffc890){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(.0016,5,4),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(.45)}),n);m.frustumCulled=false;p.add(m);const o=new THREE.Object3D(),[x0,x1,y0,y1,z0,z1]=box3;return t=>{for(let i=0;i<n;i++){const u=(hash(i)+t*.012*(.5+hash(i+9)))%1,k=.5+.5*Math.sin(t*.7+i*1.7);o.position.set(lerp(x0,x1,hash(i+31))+.05*Math.sin(t*.4+i),lerp(y0,y1,u),lerp(z0,z1,hash(i+63))+.05*Math.cos(t*.33+i));o.scale.setScalar(.4+k);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true}}
// ==================== КУХНЯ, вечер ====================
export function kitchen(K,{light='evening'}={}){const S=K.scene,g=grp(S),T=[],H=2.45,W=3.5,D=3.4,zb=-1.6;
 // пол, потолок, стены
 const fl=floor(g,M.parquet(),W+.4,D+2.4);fl.position.z=.7;const ce=mesh(g,new THREE.PlaneGeometry(W+.4,D+2),M.plaster(0xd8ccb4),0,H,.6);ce.rotation.x=PI/2;
 const wp=M.wallpaper(0xb8935c,0x8a4a30),wx=-.25,ww=1.25,wh=1.2,wy=.86;
 const bw=grp(g,0,0,zb);wall(bw,wp,W+.3,H,[[wx-ww/2,wx+ww/2,wy,wy+wh]],.2);
 const lw=grp(g,-W/2,0,0);lw.rotation.y=PI/2;wall(lw,wp,D+2,H);const rw=grp(g,W/2,0,0);rw.rotation.y=-PI/2;const dz=.62;wall(rw,wp,D+2,H,[[dz-.52,dz+.52,0,2.07]]);
 const trim=M.wood(0x5a3018,.4),tp=(p,l,x,z,y,h=.10,d=.022)=>box(p,trim,l,h,d,x,y,z,.008);tp(bw,W,0,.011,.05);tp(lw,D+2,0,.011,.05);tp(rw,1.9,-1.35,.011,.05);for(const q of[bw,lw,rw]){box(q,M.plaster(0xe8dec8),W+2,.07,.05,0,H-.035,.025,.02)}
 // окно, подоконник, шторы, батарея, город
 const win=put(g,Props.window({w:ww,h:wh}),wx,wy,zb-.09);const ct=city(g,{z:-3.0+zb*.2,y:.55,w:6.5,h:3.4});T.push(ct.tick);
 put(g,Props.curtainRod({w:1.85}),wx,wy+wh+.12,zb+.14);const c1=put(g,Props.curtain({w:.46,h:1.62}),wx-.70,wy+wh+.11,zb+.14);const c2=put(g,Props.curtain({w:.46,h:1.62}),wx+.70,wy+wh+.11,zb+.14);c2.scale.x=-1;
 const gl=put(g,Props.garland({pts:[[-.62,.02,0],[-.31,-.12,0],[0,-.02,0],[.31,-.13,0],[.62,.02,0]],n:20}),wx,wy+wh-.02,zb+.06);T.push(gl.userData.tick);
 put(g,Props.radiator({n:10,h:.44}),wx-.05,0,zb+.10);
 put(g,Props.plant({}),wx-.46,wy,zb+.05,0,1.05);put(g,Props.radio(),wx+.40,wy,zb+.04,-.25,.92);const cat=put(g,Props.cat(),wx-.10,wy,zb+.05,.35,.95);T.push(cat.userData.tick);
 // левая стена: гарнитур, мойка, плита
 const kc=0x2f7068,L=grp(g,-W/2+.262,0,0);const lp=(o,z)=>put(L,o,0,0,z,PI/2);lp(Props.cabinet({w:.50,c:kc}),zb+.27);lp(Props.sink({w:.62,c:kc}),zb+.83);const sv=lp(Props.stove(),zb+1.41);lp(Props.cabinet({w:.62,c:kc}),zb+1.99);
 const U=grp(g,-W/2+.004,1.34,0);const up=(o,z)=>put(U,o,0,0,z,PI/2);up(Props.wallCabinet({w:.62,c:kc}),zb+.32);up(Props.wallCabinet({w:.56,c:kc,glass:1}),zb+.92);up(Props.wallCabinet({w:.62,c:kc}),zb+1.98);
 // фартук из плитки, вытяжка
 box(g,M.tile(0xd8e4da,6,.72,0x5f9a94),.012,.62,2.35,-W/2+.006,1.02,zb+1.17,.003);{const h=grp(g,-W/2,1.42,zb+1.41);extr(h,M.steel(0xb8bcc2,.3),[[-.27,0],[.27,0],[.27,.05],[.12,.26],[.12,.62],[-.12,.62],[-.12,.26],[-.27,.05]],.30,0,0,0).rotation.y=PI/2;h.children[0].position.x=0}
 const kt=put(g,Props.kettle(),-W/2+.262+.115,.745,zb+1.41+.115,-.5,1.0);T.push(t=>kt.userData.tick(t));
 const cy=.705;put(g,Props.jar({r:.045,h:.16,label:'Мука',c:0xf0e8d8}),-W/2+.14,cy,zb+.12);put(g,Props.jar({r:.04,h:.13,label:'Кофе',c:0x3a1c10,lid:0x2f6a8a}),-W/2+.14,cy,zb+.24);put(g,Props.books({n:4,seed:4}),-W/2+.10,cy,zb+1.80,PI/2);put(g,Props.plate({}),-W/2+.30,cy,zb+2.02);put(g,Props.plate({}),-W/2+.30,cy+.012,zb+2.02);put(g,Props.plate({food:'buns'}),-W/2+.30,cy+.024,zb+2.02);{const b=box(g,M.wood(0xb87a3c,.5),.02,.30,.20,-W/2+.045,cy+.15,zb+2.18,.008);b.rotation.z=-.10}
 // крючки с посудой под шкафом
 pipe(g,M.brass(),[[-W/2+.05,1.29,zb+.05],[-W/2+.05,1.29,zb+1.10]],.005,4);[[.18,.05,0xc8382c],[.36,.04,0x2f6a9a],[.56,.045,0xe0a838],[.78,.04,0xe8e0d0]].forEach(([z,r,c],i)=>{const q=grp(g,-W/2+.055,1.285,zb+z);cyl(q,M.steel(),.004,.16,0,-.08,0);if(i%2){lat(q,c,r)}else{const m=put(q,Props.mug({c,full:0}),0,-.13,0,.4);}});
 // стол, стулья, лампа
 const tx=wx+.02,tz=-.72,tb=put(g,Props.table({w:1.02,d:.60}),tx,0,tz);const ty=tb.userData.top;
 put(g,Props.mug({c:0x2f7a8a}),tx+.28,ty,tz+.12,.6);put(g,Props.plate({food:'buns'}),tx-.05,ty,tz-.10);put(g,Props.jar({r:.042,h:.12,label:'Варенье',c:0x8a1a20}),tx+.14,ty,tz-.18);put(g,Props.books({n:3,seed:7,lie:1}),tx-.46,ty,tz-.12,.2);
 const lamp=put(g,Props.pendant({l:.50}),tx+.02,H,tz+.06);
 // правая стена: холодильник, часы, календарь, дверь
 const fr=put(g,Props.fridge(),W/2-.31,0,zb+.30,-.06);put(g,Props.box({w:.30,h:.17,d:.24,label:'ГИРЛЯНДЫ'}),W/2-.32,1.45,zb+.28,-.15);put(g,Props.plant({c:0x3a6a8a,seed:9,k:1.2}),W/2-.50,1.45,zb+.36,0,.8);
 const ck=put(rw,Props.clock(),-.62,1.86,.002);put(rw,Props.calendar(),-.62,1.45,.002);put(rw,Props.switch(),-.04,1.12,.002);const dr=put(rw,Props.door({kind:'wood',num:''}),dz,0,.02);put(bw,Props.shelf({w:.62,n:5}),W/2-.95+.10,1.78,.002);put(bw,Props.picture({}),W/2-.92,1.48,.002);
 put(g,Props.rug({w:1.7,d:1.05}),.15,.0,.38,.04);
 // свет: лампа над столом (главный), луна из окна, тёплый и холодный заполняющий
 const by=H+lamp.userData.bulbY;const key=spot(g,0xffc68c,7.2,[tx+.02,by-.02,tz+.06],[tx+.02,0,tz+.10],{ang:1.32,pen:.7,decay:1,map:2048,near:.12,far:5,nb:.02});const kf=bulb(g,0xffb878,1.05,tx+.02,by-.14,tz+.30);
 const mo=spot(g,0x5a8cff,46,[wx-1.3,3.1,zb-2.6],[wx+.5,.2,.5],{ang:.42,pen:.4,map:1024,near:1,far:8});const fill=bulb(g,0x5078c8,2.2,1.1,1.7,2.3);const warm=bulb(g,0xffa058,2.0,-.85,1.45,zb+1.5);
 const sh=shaft(g,0xffb060,.10,1.0,1.55,.05);sh.position.set(tx+.02,by-.03,tz+.06);T.push(dust(g,90,[-1.2,1.1,.5,1.9,-1.3,.4]));
 K.env(0x1a1410,[[0xffa850,5,[0,3,0],[2.4,2.4]],[0x4a78e0,3,[-1,1.5,-4],[2.5,2.5]],[0xa06a3a,.8,[4,1,0],[4,3]],[0x3a6a64,.6,[-4,1,0],[4,3]],[0x30406a,.6,[0,1,5],[6,4]]],.75);
 K.set({exp:1.12,bloom:.11,rad:.34});
 return{g,table:tb,tableY:ty,tx,tz,lamp,door:dr,fridge:fr,stove:sv,kettle:kt,cat,win,clock:ck,lights:{key,kf,mo,fill,warm},W,H,D,zb,put,tick:t=>T.forEach(f=>f(t))};
 function lat(q,c,r){const m=M.ironPaint(c,.3,.1);cyl(q,m,r,.03,0,-.18,0);box(q,m,.012,.10,.016,0,-.12,0,.004)}}
// ==================== ПОДЪЕЗД ====================
export function podezd(K,{num=['27','28'],fl:FL='5'}={}){const S=K.scene,g=grp(S),T=[],H=2.6,zb=-1.4,W=4.6;
 const low=M.paint(0x3f7f86,.32,.9),hi=M.plaster(0xd4ccb8),st=M.terrazzo();
 const two=(p,w,holes=[])=>{wall(p,low,w,1.36,holes.map(([a,b,c,e])=>[a,b,c,Math.min(e,1.36)]).filter(h=>h[2]<1.36).map(h=>h[3]>=1.36?[h[0],h[1],h[2],1.36]:h),.14);const u=grp(p,0,1.36,0);wall(u,hi,w,H-1.36+1.4,holes.filter(h=>h[3]>1.36).map(([a,b,c,e])=>[a,b,Math.max(0,c-1.36),e-1.36]),.14);const stp=[];return u};
 const f=floor(g,st,3.4,4.2);f.position.set(.65,0,.7);
 // задняя стена с двумя дверями (дверь перекрывает швы стены)
 const bw=grp(g,0,0,zb);const dA=-.10,dB=1.42,dw=.50;const seg=(a,b)=>{const q=grp(bw,(a+b)/2,0,0);two(q,b-a);box(q,M.plain(0x24484c,.4),b-a,.035,.004,0,1.36,.002,.001);box(q,M.plain(0x4a2a20,.5),b-a,.11,.018,0,.055,.009,.004)};seg(-3.9,dA-dw);seg(dA+dw,dB-dw);seg(dB+dw,2.5);for(const x of[dA,dB]){const q=grp(bw,x,2.05,0);wall(q,hi,dw*2,H-2.05+1.4,[],.14)}
 const d1=put(bw,Props.door({kind:'quilt',num:num[0]}),dA,0,-.02),d2=put(bw,Props.door({kind:'metal',num:num[1]}),dB,0,-.02);
 // за дверью темнота прихожей
 for(const x of[dA,dB]){box(bw,M.plain(0x1c1410,.9),1.0,2.05,.02,x,1.02,-.9,.002)}
 put(g,Props.mat(),dA,0,zb+.34);put(g,Props.mat({w:.55}),dB,0,zb+.32,.05);
 // правая стена: ящики, щиток
 const rw=grp(g,2.3,0,0);rw.rotation.y=-PI/2;two(rw,5);box(rw,M.plain(0x24484c,.4),5,.035,.004,0,1.36,.002,.001);box(rw,M.plain(0x4a2a20,.5),5,.11,.018,0,.055,.009,.004);put(rw,Props.mailbox({}),-.42,1.02,.004);put(g,Props.meter(),(dA+dB)/2,1.62,zb+.004,0,.92);
 // объявление, номер этажа
 const nt=mesh(rw,new THREE.PlaneGeometry(.24,.32),M.pic(txt('ОБЪЯВЛЕНИЕ\n\nВоды не будет\nдо весны',{w:384,h:512,f:42,bg:'#f0ead8'}),{r:.85}),.55,1.42,.004);nt.rotation.z=-.04;const en=mesh(bw,new THREE.PlaneGeometry(.30,.30),M.pic(draw(256,256,(c,w)=>{c.clearRect(0,0,w,w);c.fillStyle='rgba(150,40,30,.88)';c.font='bold 210px "DejaVu Sans"';c.textAlign='center';c.textBaseline='middle';c.fillText(FL,w/2,w/2+10)}),{transparent:true,r:.8}),-.98,1.92,.003);en.castShadow=false;
 // стена напротив (за камерой) с лифтом
 const zf=2.85,fw2=grp(g,0,0,zf);fw2.rotation.y=PI;const fA=grp(fw2,0,0,0);two(fA,7);box(fA,M.plain(0x24484c,.4),7,.035,.004,0,1.36,.002,.001);box(fA,M.plain(0x4a2a20,.5),7,.11,.018,0,.055,.009,.004);const lift=put(fw2,Props.elevator({fl:FL}),-.35,0,.05);const lf=bulb(g,0xffb070,1.6,.1,2.0,zf-.8);
 // лестница вверх (влево вдоль стены) и вниз (ближе к камере)
 const ns=9,rh=.155,rd=.25,x0=-1.02,sw=1.02;const step=(x,y,z)=>{box(g,st,rd+.03,.045,sw,x-rd/2,y-.022,z,.010);box(g,M.paint(0x6a6058,.6,.4),.025,rh,sw,x-.006,y-rh/2-.02,z,.004)};
 for(let i=0;i<ns;i++){step(x0-i*rd,(i+1)*rh,zb+.52);}for(let i=0;i<7;i++)step(x0-i*rd-.0,-(i)*rh-.0,zb+1.78);
 const und=extr(g,M.plaster(0xb8b0a0),[[0,0],[-ns*rd,ns*rh],[-ns*rd,ns*rh-.16],[-.12,-.10],[0,-.10]],sw,x0+.0,-.03,zb+.01,0);
 // перила
 const rail=(x1,y1,x2,y2,z,n)=>{const m=M.ironPaint(0x2c5a54,.4,1);const k=grp(g,0,0,z);for(let i=0;i<=n;i++){const u=i/n,x=lerp(x1,x2,u),y=lerp(y1,y2,u);box(k,m,.018,.74,.018,x,y+.37,0,.003,1);if(i<n){const x3=lerp(x1,x2,(i+.5)/n),y3=lerp(y1,y2,(i+.5)/n);tor(k,m,.052,.006,x3,y3+.40,0)}}const a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1);for(const h of[.10,.70]){const b=box(k,m,l,.014,.026,(x1+x2)/2,(y1+y2)/2+h,0,.003);b.rotation.z=a}const hr=box(k,M.wood(0x8a4420,.25),l+.10,.042,.062,(x1+x2)/2,(y1+y2)/2+.765,0,.018);hr.rotation.z=a;return k};
 rail(x0-.02,.10,x0-ns*rd+.1,ns*rh,zb+1.05,10);rail(x0+.02,0,x0-6*rd,-6*rh,zb+1.24,8);const po=cyl(g,M.ironPaint(0x2c5a54,.4,1),.028,.92,x0+.02,.46,zb+1.145);sph(g,M.wood(0x8a4420,.25),.045,x0+.02,.95,zb+1.145);
 // левая площадка с окном
 const lx=x0-ns*rd,ly=ns*rh;box(g,st,1.2,.08,2.6,lx-.6,ly-.0,zb+1.3,.01);const lw=grp(g,lx-1.0,ly,zb+1.0);lw.rotation.y=PI/2;wall(lw,low,3.2,.9,[],.14);{const u=grp(lw,0,.9,0);wall(u,hi,3.2,2.4,[[-.05,.95,0,1.2]],.14)}
 // стены лестничного пролёта ниже пола
 {const a=grp(g,lx-1.0,-1.7,.75);a.rotation.y=PI/2;wall(a,low,4.6,1.7+ly,[],.1);const b=grp(g,-2.2,-1.7,zf);b.rotation.y=PI;wall(b,low,2.6,1.7,[],.1);const c=grp(g,x0+.0,-1.7,1.4);c.rotation.y=-PI/2;wall(c,low,3.0,1.66,[],.1)}
 const wn=put(lw,Props.window({w:1.0,h:1.2}),.45,.9,-.05);const ct=city(lw,{z:-2.6,y:.5,w:6,h:3.2,snow:80});T.push(ct.tick);
 // потолок-марш, трубы, лампа, велосипед, коробки
 const ce=mesh(g,new THREE.PlaneGeometry(3.6,4.4),hi,.75,H,.7);ce.rotation.x=PI/2;const pm=M.paint(0xb8b2a2,.4,.9);for(const [x,r]of[[2.12,.045],[2.01,.028]]){pipe(g,pm,[[x,0,zb+.10],[x,H+.2,zb+.10]],r,4);for(const y of[.4,1.7])tor(g,M.steel(),r+.008,.008,x,y,zb+.10).rotation.x=PI/2}pipe(g,pm,[[-3.6,2.36,zb+.05],[2.2,2.36,zb+.05]],.022,4);pipe(g,M.plain(0x24242a,.5),[[-3.6,2.28,zb+.02],[.3,2.30,zb+.02],[.66,2.1,zb+.02]],.008,20);
 const lampX=.66,cl2=put(bw,Props.cageLamp({}),lampX,2.24,.0);
 put(g,Props.bike(),1.55,.0,zb+2.35,1.30,1.0);put(g,Props.box({w:.36,h:.26,d:.30}),.66,0,zb+.24,.12);put(g,Props.box({w:.24,h:.17,d:.20,label:'НЕ МОЁ'}),.64,.262,zb+.24,-.2);put(g,Props.broom(),.98-.10,0,zb+.12).rotation.z=.10;put(g,Props.plant({c:0x7a4a34,seed:5,k:1.3}),1.99,0,zb+.42,0,1.4);
 // свет
 const key=spot(g,0xffbe78,12.5,[lampX,2.24,zb+.20],[lampX-.15,0,zb+1.05],{ang:1.36,pen:.8,decay:1,near:.10,far:6,nb:.02});const kf=bulb(g,0xffa858,1.4,lampX,2.1,zb+.55);const mo=spot(g,0x5a90ff,60,[lx-3.0,ly+2.9,zb+1.6],[.2,.2,zb+1.1],{ang:.40,pen:.5,map:1024,near:1.6,far:9});const fill=bulb(g,0x5a80c8,3.4,-.6,1.6,2.0);const fw=bulb(g,0xffc890,2.0,1.5,1.4,1.5);const fs=bulb(g,0xffb070,1.6,-1.25,2.0,zb+1.35);const fd=bulb(g,0xffb878,.9,-.75,1.35,zb+.75);
 T.push(dust(g,80,[-1,1.8,.3,2.2,zb+.2,.6]));
 K.env(0x10161a,[[0xffb060,5,[.6,3,-1],[1.6,1.6]],[0x4a80f0,3,[-4,2,0],[2.4,2.4]],[0x3f7f86,.7,[0,.6,-4],[6,2]],[0x3f7f86,.6,[4,1,0],[4,3]],[0x28385a,.7,[0,1,5],[6,4]]],.75);K.set({exp:1.12,bloom:.11,rad:.34});
 return{g,d1,d2,lift,lamp:cl2,lights:{key,kf,mo,fill,fw},dA,dB,zb,put,H,tick:t=>T.forEach(f=>f(t))}}
