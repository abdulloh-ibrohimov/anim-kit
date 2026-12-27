// «Пиццерия»: шеф выгнал героя, герой строит свою пиццерию через дорогу и обгоняет его. Библиотека studio/.
import {THREE,V,cl,lerp,ss,eio,eo,eback,pr,grp,PI,hash,box,cyl,sph} from '../studio/core.js';
import {makeLook,bulb,spot,halo} from '../studio/look.js';import {M} from '../studio/mats.js';import * as N from '../studio/nature.js';
import {Fx} from '../studio/fx.js';import {Big} from '../studio/fx2.js';import {build,pack} from '../studio/kit.js';import {BUILDS} from '../studio/builds.js';
import {ALL} from '../studio/parts.js';import {cast} from '../studio/cast.js';import * as Mv from '../studio/moves.js';import {Props,txt} from '../studio/props.js';import {Props2} from '../studio/props2.js';
import {bot} from '../studio/bots.js';import {beast} from '../studio/beasts.js';import {shoot} from '../studio/camera.js';
const q=new URLSearchParams(location.search);const W=+(q.get('w')||540),H=Math.round(W*16/9),FS=W/1080;
const o=document.getElementById('o');o.width=W;o.height=H;const g2=o.getContext('2d');
// ---------- тайминги из голоса ----------
const {wt,VEND}=AK.timeline(WORDS);const T={};
T.THROW=wt('вышвыр');T.NOONE=wt('никто');T.LEAVE=wt('оставишь');T.OVEN0=wt('печка');T.CASH=wt('касса');T.BOARD=wt('табло');T.ZERO=wt('ноль');
T.PIZZA1=wt('пицца');T.BIRDS=wt('голуби');T.LAUGH=wt('ржёт');T.TABLES=wt('столы');T.UMBR=wt('зонтики');T.WIND=wt('ветер');
T.WALLS=wt('стены');T.RAIN=wt('дождь');T.DRIP=wt('капает');T.ROOF=wt('крышу');T.HOT=wt('жарче');T.AC=wt('кондиционер');
T.F50=wt('пятьдесят');T.SLOW=wt('медленная');T.MIN20=wt('двадцать');T.STONE=wt('каменную');T.DEG=wt('четыреста');T.SEC90=wt('девяносто');
T.INSP=wt('инспектора');T.RAT=wt('крыса');T.CAT=wt('кот');T.PASS=wt('проверка');T.BLOG=wt('блогер');T.TOSS=wt('подкидываешь');T.MORN=wt('утром');T.WIN=wt('окон');
T.STAFF=wt('кассиры');T.SCREEN=wt('экраны');T.ROBOT=wt('робот');T.F501=wt('пятьсот');T.BEAT=wt('обогнал');T.COUR=wt('курьеры');T.DRONE=wt('дроны');
T.FRAN=wt('франшиза');T.STAT=wt('вокзалы');T.AIR=wt('аэропорты');T.CITY=wt('каждый');T.CONG=wt('поздравляю');T.MONTH=wt('через');T.EXBOSS=wt('бывший');T.RES=wt('смотришь');T.ASK=wt('тесто');
const TOTAL=VEND+2.6;window.TOTAL=TOTAL;
// ---------- сцена ----------
const K=makeLook(o,W,H),S=K.scene;K.cam.near=.1;K.cam.far=500;
const sk=N.sky(K,{time:'day',az:.5,clouds:.4,shadow:40,at:[0,0,0]});S.environmentIntensity*=1.15;
const world=grp(S);
N.terrain(world,{mat:M.concrete(0x8a8a86),w:400,d:400,seg:20});
const rd=ALL.road({L:200,W:10,step:20});rd.position.y=.01;world.add(rd);
for(const s of[1,-1])box(world,M.concrete(0xb8b2a6),6,.16,200,s*8,.08,0,.02);
const blds=[];[[-25,-30,9,1],[-25,8,12,2],[-26,46,9,3],[25,-36,9,4],[25,6,10,5],[25,44,12,6],[-27,-70,14,7],[27,-74,12,8]].forEach(([x,z,f,s])=>{const h=ALL.panelka({floors:f,n:2,seed:s,lit:.15});h.position.set(x,0,z);h.rotation.y=x<0?PI/2:-PI/2;world.add(h);blds.push(h)});
N.skyline(world,{r:160,H:70,a0:-PI,a1:PI,n:90,lit:.1});
// машины на дороге (пробка в конце)
const cars=[];[['legkovushka',-2.5,-14],['taxi',2.5,-6],['furgon',-2.5,-24],['avtobus',2.5,16],['legkovushka',-2.5,26]].forEach(([n,x,z],i)=>{if(!BUILDS[n])return;const m=build(BUILDS[n]);pack(m);const g=grp(world,x,0,z);g.rotation.y=x<0?0:PI;g.add(m.g);m.tick(0,{power:1});cars.push({g,m,x,z})});
const tex=(s,o2)=>{const t=txt(s,o2);t.colorSpace=THREE.SRGBColorSpace;return t};
const plate=(p,mat,w,h,x,y,z,d=.12)=>{box(p,M.steel(0x2a2a2e),w+.06,h+.06,d,x,y,z,.01);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z+d/2+.005);p.add(m);return m};
const signMat=(s,bg,fg,glow=.9)=>{const t=tex(s,{w:512,h:128,bg,fg,f:78});return new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:glow,roughness:.5})};
// ---------- пиццерия шефа (через дорогу) ----------
const BS=grp(world,-10.5,0,3);BS.rotation.y=PI/2;
{const pl=M.plaster(0xd8c8a8);box(BS,pl,8,3.4,.2,0,1.7,-3,.04);box(BS,pl,.2,3.4,5,-4,1.7,-.5);box(BS,pl,.2,3.4,5,4,1.7,-.5);box(BS,M.concrete(0x6a6460),8.2,.2,5.2,0,3.45,-.5);box(BS,M.parquet?M.parquet(0x9a6a40):pl,7.8,.04,4.8,0,.02,-.5);
 box(BS,pl,8,.85,.2,0,2.97,1.95);box(BS,pl,.4,2.6,.2,-3.8,1.3,1.95);box(BS,pl,.48,2.6,.2,1.84,1.3,1.95);box(BS,pl,.88,2.6,.2,3.56,1.3,1.95);box(BS,M.brick(0x9a4a34),5.2,.5,.22,-1,.25,1.95);
 const gl=new THREE.MeshStandardMaterial({color:0x9ab8d0,transparent:true,opacity:.18,roughness:.05,metalness:.1});box(BS,gl,5.2,2.05,.03,-1,1.52,1.96,.005);box(BS,M.steel(0x2a2a2e),5.4,.1,.12,-1,2.55,2.04);box(BS,M.steel(0x2a2a2e),5.4,.1,.12,-1,.58,2.04);
 const dr=Props.door();dr.position.set(2.6,.0,2.0);BS.add(dr);
 plate(BS,signMat('ПИЦЦА ШЕФА','#1b5e3a','#ffe9b0',1.1),6,1.1,0,3.0,2.1);box(BS,M.fabric(0x2f8a4a),8.2,.12,1.2,0,2.75,2.5);
 // столы внутри за стеклом
 for(const x of[-3,-.2]){const tb=Props.table();tb.position.set(x,0,.6);BS.add(tb)}bulb(BS,0xffd8a0,14,-1,2.6,.6,9)}
const boss=cast.chef();world.add(boss.g);
// ---------- лавка героя ----------
const HS=grp(world,8.4,0,0);HS.rotation.y=-PI/2;// локально: +z к дороге, x вдоль тротуара
const pop=(g,ta,d=.45)=>{const u=eback(pr(TT,ta,ta+d));g.visible=TT>=ta;g.scale.setScalar(Math.max(.001,u));return u};let TT=0;
const stove=Props.stove();stove.position.set(-1.0,0,.9);HS.add(stove);
const cnt=grp(HS,.6,0,1.55);box(cnt,M.wood(0x9a5a2c,.4),1.6,.92,.55,0,.46,0,.02);box(cnt,M.tile(0xf2ead8),1.66,.05,.6,0,.945,0,.01);
const reg=grp(cnt,.45,.97,0);box(reg,M.plastic?M.plastic(0x2a2c32):M.steel(0x2a2c32),.34,.12,.3,0,.06,0,.02);{const sc=box(reg,new THREE.MeshStandardMaterial({color:0x101418,emissive:0x40e070,emissiveIntensity:.8}),.26,.16,.02,0,.22,-.08,.01);sc.rotation.x=-.4}
const pz=Props2.pizza();pz.scale.setScalar(1.3);const pzHome=[-.2,.975,0];pz.position.set(...pzHome);cnt.add(pz);
// столы, стулья, зонтики
const terr=grp(HS,0,0,3.2),umbr=[],chairs=[];
[[-1.6,0],[0.4,.2],[2.2,-.1]].forEach(([x,z],i)=>{const g=grp(terr,x,0,z);const tb=Props.table({cloth:0xc23a34});g.add(tb);for(const s of[-1,1]){const c=Props.chair();c.position.set(s*.7,0,0);c.rotation.y=-s*PI/2;g.add(c)}
 const u=grp(g,0,0,0);cyl(u,M.steel(0xe8e8e8),.02,2.3,0,1.15,0);const can=new THREE.Mesh(new THREE.ConeGeometry(1.25,.5,12,1,true),new THREE.MeshStandardMaterial({color:i%2?0xf0ece0:0xc8302a,roughness:.7,side:2}));can.position.y=2.3;can.castShadow=true;u.add(can);umbr.push({u,can,g,i});chairs.push(g)});
// стены, крыша, вывеска, кондиционер
const walls=[],pl=M.plaster(0xf0dcc0);const wb=grp(HS);
[[0,1.5,-2.2,5.4,3,.2],[-2.7,1.5,0,.2,3,4.6],[2.7,1.5,0,.2,3,4.6]].forEach(a=>{const g=grp(wb,a[0],0,a[2]);box(g,pl,a[3],a[4],a[5],0,a[1],0,.03);box(g,M.brick(0x9a4a34),a[3]+.02,.5,a[5]+.02,0,.25,0,.02);walls.push(g)});
const front=grp(wb,0,0,2.3);{box(front,pl,5.4,.7,.2,0,2.65,0,.03);box(front,pl,.5,3,.2,-2.45,1.5,0);box(front,pl,.5,3,.2,2.45,1.5,0);box(front,M.brick(0x9a4a34),5.42,.5,.22,0,.25,0);const gl=box(front,M.glass(),4.4,1.8,.04,0,1.4,0,.005)}walls.push(front);
const roof=grp(HS,0,3,0);box(roof,M.concrete(0x6a6460),5.8,.25,5,0,.12,0,.03);plate(roof,signMat('ПИЦЦА','#c8302a','#fff4d0',1.3),3.4,.85,0,.75,2.4);
const ac=grp(HS,2.86,2.2,-.6);box(ac,M.ironPaint?M.ironPaint(0xf0f0ee,.2,.05):pl,.3,.5,.9,0,0,0,.04);for(let i=0;i<5;i++)box(ac,M.steel(0x8a9096),.02,.42,.02,.16,0,-.36+i*.18);
const lamps=[];[-1.2,1.2].forEach(x=>{const p=Props.pendant();p.position.set(x,2.98,.3);HS.add(p);lamps.push(p)});const inL=bulb(HS,0xffd2a0,0,0,2.4,.6,9);
// каменная печь-купол
const dome=grp(HS,-1.4,0,-.9);{box(dome,M.brick(0x8a4030),1.5,.9,1.5,0,.45,0,.03);const dm=sph(dome,M.brick(0xb05a3c),.75,0,.9,0,1,.8,1);const mouth=box(dome,new THREE.MeshStandardMaterial({color:0x200800,emissive:0xff5010,emissiveIntensity:1.1}),.5,.32,.06,0,1.08,.72,.08);
 cyl(dome,M.steel(0x3a3a3e),.09,.9,0,1.9,-.2)}const domeL=bulb(HS,0xff7a28,0,-1.4,1.1,.1,4);const fireFx=Fx.fire(HS,{at:[-1.4,.98,-.9],n:30,h:.45,r:.22,on:x=>x>=T.STONE?1:0});
// инспектор, крыса, кот, блогер, кассиры, робот, экраны
const insp=cast.boss();HS.add(insp.g);const tab=Props2.tablet();insp.hold(1,tab,0,0,0,0,0,0);
const rat=grp(HS);{const m=M.fabric(0x6a6466);sph(rat,m,.07,0,.06,0,1,.8,1.6);sph(rat,m,.04,0,.08,.11,1,1,1.2);cyl(rat,M.fabric(0xd89a9a),.006,.2,0,.05,-.18).rotation.x=PI/2;sph(rat,M.plain?M.plain(0x0):m,.008,.02,.1,.15)}
const cat=Props.cat();HS.add(cat);
const blog=cast.lady({});HS.add(blog.g);const ph=Props.phone();blog.hold(1,ph,0,0,0,0,0,0);
const cashA=cast.lady({}),cashB=cast.courier({});HS.add(cashA.g,cashB.g);
const rob=bot('worker');HS.add(rob.g);
const scr=[];for(let i=0;i<3;i++){const t=tex(['МАРГАРИТА  390','ПЕППЕРОНИ  450','4 СЫРА  490'][i],{w:512,h:256,bg:'#1c2a44',fg:'#ffd23f',f:50});const m=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.1});const s=grp(HS,-1.3+i*1.3,2.3,-2.1);plate(s,m,1.1,.55,0,0,0,.05);scr.push(s)}
const itb=Props.table({cloth:0xc23a34});itb.position.set(.55,0,2.0);itb.rotation.y=PI/2;HS.add(itb);const dough=grp(HS);cyl(dough,M.plain?M.plain(0xf2e2c0):pl,.22,.02,0,0,0);
// голуби (чайки)
const birds=[0,1,2].map(i=>{const b=beast('gull');b.g.scale.multiplyScalar(.7);world.add(b.g);return b});
// герой
const hero=cast.hero();world.add(hero.g);const apron=grp(world);box(apron,M.fabric(0xf4f0e8),.5,.6,.02,0,0,0,.01);
// очередь
const qMk=[()=>cast.granny(),()=>cast.neighbor(),()=>cast.kid(),()=>cast.builder(),()=>cast.doctor(),()=>cast.farmer(),()=>cast.sailor(),()=>cast.courier(),()=>cast.lady(),()=>cast.cop()];
const queue=qMk.map(f=>{const p=f();world.add(p.g);return p});
// дроны и мопед
const drones=[0,1,2].map(i=>{const m=build(BUILDS.dron_gruz);pack(m);const g=grp(world);g.add(m.g);return{g,m}});
// вывески франшизы
const fr=[];blds.forEach((b,i)=>{for(let k=0;k<2;k++){const s=grp(world);plate(s,signMat('ПИЦЦА','#c8302a','#fff4d0',1.6),5,1.4,0,0,0,.2);const x=b.position.x,z=b.position.z+(k?-6:6);s.position.set(x+(x<0?7:-7),4+k*6,z);s.rotation.y=x<0?PI/2:-PI/2;fr.push(s)}});
const conf=Big.confetti(world,{at:[6.4,3.2,0],t0:T.CONG,n:500,v:9,life:5});
const n0=world.children.length;const rain=Fx.fall(world,{kind:'rain',box:[2,14,0,12,-6,6],n:800,wind:[-.6,0,0]});const rainM=world.children.slice(n0);
// ---------- удобные функции ----------
const hw=(x,y,z)=>{HS.updateMatrixWorld();return HS.localToWorld(V(x,y,z)).toArray()};const bw=(x,y,z)=>{BS.updateMatrixWorld();return BS.localToWorld(V(x,y,z)).toArray()};
const putL=(P,x,z,ry)=>{P.g.position.set(...hw(x,0,z));P.g.rotation.y=-PI/2+ry};// ry в локальных осях лавки (0 = лицом к дороге)
const L3=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
// ---------- оверлей ----------
const KEY=new Set('шеф пиццерии печка касса табло ноль голуби столы зонтики стены дождь крышу кондиционер пятьдесят каменную четыреста девяносто инспектора крыса кот блогер очередь кассиры экраны робот обогнал дроны франшиза пиццерий резюме тесто'.split(' '));
const {caption,drawTag,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY});
const fmt=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,' ');
function myScore(t){if(t<T.PIZZA1+.4)return 0;if(t<T.BIRDS+.6)return 1;if(t<T.F50)return 0;if(t<T.MORN)return 50;if(t<T.F501)return lerp(50,480,pr(t,T.MORN,T.F501-.3));if(t<T.FRAN)return 501;return 501+999499*Math.pow(pr(t,T.FRAN,T.CONG),2.2)}
function board(t){const a=pr(t,T.BOARD-.1,T.BOARD+.3)*(1-pr(t,T.MONTH-.3,T.MONTH));if(a<=0)return;const p=eback(pr(t,T.BOARD-.1,T.BOARD+.35));const w=W*.78,h=150*FS,x=(W-w)/2,y=H*.285;g2.save();g2.globalAlpha=a;g2.translate(W/2,y+h/2);g2.scale(p,p);g2.translate(-W/2,-(y+h/2));
 g2.fillStyle='rgba(16,18,24,.88)';g2.beginPath();g2.roundRect(x,y,w,h,24*FS);g2.fill();g2.lineWidth=5*FS;g2.strokeStyle='#ffd23f';g2.stroke();
 const me=myScore(t),him=t>T.CONG?Math.max(0,500-500*pr(t,T.CONG,T.CONG+1.2)):500;const lead=me>him;
 g2.textAlign='center';g2.textBaseline='middle';g2.font=`${34*FS}px Russo`;g2.fillStyle='#9fd8a8';g2.fillText('ШЕФ',x+w*.25,y+h*.28);g2.fillStyle='#ffb0a0';g2.fillText('ТЫ',x+w*.75,y+h*.28);
 const bump=n=>1+.25*Math.exp(-(t-n)*6)*(t>=n);g2.font=`${62*FS}px Russo`;g2.fillStyle=lead?'#c8c8c8':'#fff';g2.fillText(fmt(him),x+w*.25,y+h*.66);
 g2.save();const sc=bump(T.F501)*bump(T.F50);g2.translate(x+w*.75,y+h*.66);g2.scale(sc,sc);g2.fillStyle=lead?'#ffd23f':'#fff';g2.fillText(fmt(me),0,0);g2.restore();
 g2.fillStyle='#ffd23f';g2.font=`${30*FS}px Russo`;g2.fillText('ПИЦЦ В ДЕНЬ',W/2,y+h*.66);g2.restore()}
const tagAt=(text,p3,a,b,t,col)=>{if(t<a||t>b)return;const v=V(...p3).project(K.cam);drawTag(text,(v.x*.5+.5)*W,(-v.y*.5+.5)*H,pr(t,a,a+.25)*(1-pr(t,b-.15,b)),col)};
const bd=(text,a,b,t,y=.5,bg='#e8483b',sz=86)=>{if(t<a||t>b)return;badge(text,W*.5,H*y,eback(pr(t,a,a+.3))*(1-pr(t,b-.15,b)),bg,'#fff',sz*FS)};
// ---------- позы ----------
const idle=(t,o2={})=>Mv.idle(t,o2);
function heroAt(t){// где герой и что делает
 if(t<T.LEAVE+.2){// вылетает из двери шефа и сидит на тротуаре
  const u=pr(t,T.THROW,T.THROW+.7),fly=Math.sin(PI*u);const p0=bw(2.6,0,2.2),p1=bw(2.4,0,4.6);hero.g.position.set(lerp(p0[0],p1[0],eo(u)),.5*fly,lerp(p0[2],p1[2],eo(u)));hero.g.rotation.y=PI/2+PI;
  const sitP={...Mv.sit(t,.02,{}),hip:[0,.16,-.05],lean:-.1,brow:-.2,open:.3,look:[-.2,.4],hL:[-.3,.2,-.2],hR:[.3,.2,-.2]};
  const ang={...sitP,brow:-1,squint:.6,smile:-.4,look:[.6,.3],head:[.05,.4,0]};
  hero.pose(u<1?{...Mv.fear(t),lean:-.3,hip:[0,.5,0]}:Mv.seq(t,[[0,sitP],[T.NOONE-.2,ang,.4]]),t);return}
 if(t<T.OVEN0){const u=pr(t,T.LEAVE,T.OVEN0);hero.g.position.set(...L3(bw(2.4,0,4.6),hw(.2,0,3.2),eio(u)));hero.g.rotation.y=PI/2+PI*(1-u)*.0-PI;hero.pose(Mv.walk(t/Mv.WALK_T,{brow:-.8}),t);return}
 // в лавке: за прилавком лицом к дороге
 let x=.2,z=.9,ry=0,p=idle(t,{smile:.5});
 if(t<T.PIZZA1){p={...idle(t),...Mv.hammer(t,1.2),smile:.4}}
 else if(t<T.LAUGH){p={...idle(t),hR:[.25,1.0,.45],hL:[-.2,1.0,.45],smile:.7};if(t>T.BIRDS+.3)p={...p,...Mv.fear(t)}}
 else if(t<T.WIND){p=Mv.seq(t,[[0,{...idle(t),brow:-.8,smile:-.5,look:[-.6,.2]}],[T.TABLES,{...idle(t),...Mv.carry(.8),smile:.6},.3]]);x=lerp(.2,-.6,pr(t,T.TABLES,T.UMBR));z=lerp(.9,2.6,pr(t,T.TABLES,T.UMBR))}
 else if(t<T.WALLS){const u=pr(t,T.WIND+.4,T.WALLS);x=lerp(-.6,1.5,u);z=2.8;ry=PI/2;p=Mv.run(t/Mv.RUN_T,{...Mv.fear(t)})}
 else if(t<T.ROOF){p=Mv.seq(t,[[0,{...idle(t),...Mv.hammer(t,1.6)}],[T.RAIN,{...idle(t),...Mv.fear(t),look:[0,.8]},.3]]);x=.4;z=1.0}
 else if(t<T.F50){x=.2;z=.9;const fan=Math.sin(t*14);p=Mv.seq(t,[[0,{...idle(t),smile:.6}],[T.HOT,{...idle(t),hR:[.25+.06*fan,1.25,.3],dR:[0,1,.2],pR:[0,0,1],gR:.1,open:.6,brow:.6,smile:-.4,lid:.3}],[T.AC+.3,{...idle(t),smile:1,lid:.5,brow:.4},.4]])}
 else if(t<T.STONE){x=.7;z=.7;ry=-.6;p={...idle(t),...Mv.armsX(),brow:-.6,smile:-.4,look:[-.7,0]};p.hip=[p.hip[0],p.hip[1]+.01*Math.abs(Math.sin(t*6)),p.hip[2]]}
 else if(t<T.INSP){x=.2;z=.3;ry=-.9;p=Mv.seq(t,[[0,{...idle(t),hR:[.2,.9,.6],hL:[-.1,.9,.6],smile:.8}],[T.SEC90-.2,{...idle(t),hR:[.25,1.0,.5],hL:[-.1,1.0,.5],smile:1,open:.5,brow:.6},.3]])}
 else if(t<T.BLOG){x=.2;z=-.7;ry=0;p=Mv.seq(t,[[0,{...idle(t),smile:.2,brow:.3}],[T.RAT,{...idle(t),...Mv.fear(t)},.2],[T.PASS,{...idle(t),smile:1,brow:.5},.3]])}
 else if(t<T.MORN){x=0;z=1.0;const k=pr(t,T.TOSS,T.MORN);p={...idle(t),hR:[.18,1.15+.2*Math.max(0,Math.sin(k*PI*3)),.4],hL:[-.18,1.15+.2*Math.max(0,Math.sin(k*PI*3)),.4],dL:[0,1,0],dR:[0,1,0],pL:[0,0,1],pR:[0,0,1],gL:.1,gR:.1,smile:1,look:[0,.9]}}
 else if(t<T.CONG){x=.5;z=.6;ry=0;p={...idle(t),hR:[.2,.95,.5],hL:[-.2,.95,.5],smile:.9}}
 else if(t<T.MONTH){x=0;z=3.6;ry=0;p={...idle(t),hL:[-.42,1.4,.1],hR:[.42,1.4,.1],dL:[0,1,0],dR:[0,1,0],pL:[0,0,1],pR:[0,0,1],gL:1,gR:1,smile:1,open:.7+.2*Math.sin(t*9),brow:.7}}
 else{x=-.25;z=2.0;ry=PI/2+.2;p={...Mv.sit(t,.38,{}),smile:.1,brow:t>T.ASK-.3?.9:.2,br1:t>T.ASK-.3?.9:0,smirk:t>T.ASK?.7:0,look:[.6,.1],hR:[.1,.82,.35],hL:[-.1,.82,.35]}}
 putL(hero,x,z,ry);hero.pose(p,t)}
// ---------- кадры ----------
let SH=[];const sh=(a,f)=>SH.push([a,f]);
sh(0,u=>({p:bw(5.4,1.6,8.6),l:bw(2.4,1.0,3.2),fov:44}));
sh(T.NOONE+.15,u=>({p:L3(bw(2.2,.75,3.1),bw(2.25,.72,3.4),u),l:bw(2.4,.62,4.6),fov:40,ap:.012}));
sh(T.LEAVE+.35,u=>({p:bw(6.5,3.2,13),l:L3(bw(2.4,1.0,4.6),hw(.2,1.0,3.2),eio(u)),fov:60}));sh(T.OVEN0,u=>({p:L3(hw(3.6,2.2,9.5),hw(2.6,2.0,8.2),eio(u)),l:hw(0,1.0,1.4),fov:46}));
sh(T.BOARD-.2,u=>({p:L3(hw(5.5,3.2,11),hw(5,3.0,10.5),u),l:L3(hw(0,1.2,1.2),hw(-2,1.5,2),u),fov:52}));
sh(T.PIZZA1,u=>({p:L3(hw(1.6,1.6,3.6),hw(1.3,1.7,3.2),u),l:hw(.4,1.15,1.4),fov:42}));
sh(T.BIRDS+.2,u=>({p:hw(3.2,1.2,4.8),l:L3(hw(.6,1.4,1.5),hw(-1,3.5,6),eio(pr(u,.2,1))),fov:50}));
sh(T.LAUGH-.1,u=>({p:L3(bw(-.4,1.6,4.2),bw(-.6,1.6,3.6),u),l:bw(-1,1.4,1.2),fov:42}));
sh(T.TABLES,u=>({p:L3(hw(4.8,2.6,9),hw(3.6,2.3,8.4),eio(u)),l:hw(0,1.0,2.4),fov:50}));
sh(T.WIND,u=>({p:hw(-3.5,1.6,8.5),l:L3(hw(.5,1.6,3),hw(3,3.4,5),u),fov:56}));
sh(T.WALLS,u=>({p:L3(hw(6,3.6,9.5),hw(5,3.2,8.8),u),l:hw(0,1.4,0),fov:54}));
sh(T.DRIP-.1,u=>({p:hw(1.0,1.45,2.3),l:hw(.4,1.0,1.55),fov:40,ap:.01}));
sh(T.ROOF,u=>({p:L3(hw(5,5,10),hw(4,4,9),u),l:hw(0,2,0),fov:52}));
sh(T.HOT,u=>({p:L3(hw(.6,1.5,3.6),hw(.5,1.45,3.0),u),l:hw(.2,1.25,.9),fov:44}));
sh(T.AC,u=>({p:hw(-.6,1.6,1.8),l:hw(2.7,2.1,-.6),fov:50}));
sh(T.F50,u=>({p:L3(hw(1.8,1.6,4.0),hw(1.4,1.6,3.6),u),l:hw(-.6,1.0,.6),fov:46}));
sh(T.STONE,u=>({p:L3(hw(1.6,1.8,2.6),hw(.8,1.5,1.8),eio(u)),l:hw(-1.4,1.0,-.8),fov:48}));
sh(T.DEG-.1,u=>({p:L3(hw(-.7,1.5,1.4),hw(-.9,1.4,1.0),u),l:hw(-1.4,1.05,-.4),fov:44,ap:.008}));
sh(T.SEC90-.4,u=>({p:hw(.6,1.5,2.6),l:hw(-.8,1.1,.0),fov:46}));
sh(T.INSP,u=>({p:L3(hw(2.2,1.7,3.6),hw(1.8,1.6,3.2),u),l:hw(.6,1.1,.6),fov:50}));
sh(T.RAT-.05,u=>{const rx=lerp(-2.0,1.8,pr(lerp(T.RAT-.05,T.CAT,u),T.RAT-.2,T.CAT+.3));return{p:hw(rx-1.1,.45,1.3),l:hw(rx,.12,.4),fov:44}});sh(T.CAT,u=>({p:hw(-1.0,.65,1.05),l:hw(1.5,.3,.4),fov:46}));
sh(T.PASS,u=>({p:hw(2.0,1.5,3.0),l:hw(1.4,1.2,.4),fov:44}));
sh(T.BLOG,u=>({p:L3(hw(-1.6,1.5,3.4),hw(-1.2,1.5,2.9),u),l:hw(.2,1.4,1.0),fov:46}));
sh(T.MORN,u=>({p:L3(bw(-1.5,1.6,-.4),bw(-1.0,1.6,.4),u),l:L3(hw(6,1.4,4),hw(-2,1.4,4),u),fov:50}));
sh(T.WIN,u=>({p:bw(-.2,1.6,3.6),l:bw(-.6,1.6,1.4),fov:40}));
sh(T.STAFF,u=>({p:L3(hw(1.4,1.6,4.0),hw(.8,1.6,3.6),u),l:hw(0,1.8,-1.2),fov:54}));
sh(T.ROBOT,u=>({p:hw(.7,1.5,-.1),l:hw(-.4,.6,-1.3),fov:50}));
sh(T.F501-.1,u=>({p:L3(hw(6,3,12),hw(8,4,14),u),l:hw(0,2,0),fov:54}));
sh(T.COUR,u=>({p:L3([6,2.2,-30],[5,2.4,-26],u),l:[0,1.2,-10],fov:46}));
sh(T.DRONE,u=>({p:L3(hw(4,3,10),hw(2,6,14),u),l:L3(hw(0,4,0),[0,12,-30],eio(u)),fov:56}));
sh(T.FRAN,u=>({p:L3([0,26,46],[0,80,95],eio(u)),l:L3([0,6,0],[0,0,-30],eio(u)),fov:54,ap:.0006}));
sh(T.CONG,u=>({p:L3(hw(.4,2.4,10),hw(.2,2.3,8.8),u),l:hw(0,2.3,3.6),fov:48}));
sh(T.MONTH-.1,u=>({p:L3(hw(.6,1.7,5.0),hw(.6,1.6,4.5),u),l:hw(.6,1.0,2.0),fov:48}));
sh(T.RES-.2,u=>({p:L3(hw(1.3,1.3,3.1),hw(1.2,1.28,2.9),u),l:hw(-.25,1.1,2.0),fov:40,ap:.01}));
sh(T.ASK+.9,u=>({p:hw(.0,1.25,3.1),l:hw(1.35,1.1,2.0),fov:40,ap:.01}));
const shotAt=t=>{let i=0;while(i<SH.length-1&&t>=SH[i+1][0])i++;const a=SH[i][0],b=SH[i+1]?.[0]??TOTAL;return SH[i][1](cl((t-a)/(b-a)))};
// ---------- кадр ----------
function update(t){TT=t;sk.tick(t);
 // лавка по шагам
 pop(stove,T.OVEN0);stove.visible=t>=T.OVEN0&&t<T.STONE;pop(cnt,T.CASH);
 const pzOn=t>=T.PIZZA1&&t<T.BIRDS+2.6;pz.visible=pzOn||(t>=T.TABLES&&t<T.WIND+1.5)||(t>=T.DRIP-.5&&t<T.F50);
 if(t<T.BIRDS+.4||t>=T.TABLES){if(pz.parent!==cnt){cnt.add(pz)}pz.position.set(...pzHome);pz.rotation.set(0,0,0)}
 terr.visible=t>=T.TABLES;umbr.forEach(({u,can,g,i})=>{pop(g,T.TABLES+i*.18,.4);const w=pr(t,T.WIND+.1+i*.1,T.WIND+1.8+i*.1);u.position.set(w*6+w*w*4,w*5,-w*2);u.rotation.set(w*3,w*2,w*5)});
 walls.forEach((g,i)=>{g.visible=t>=T.WALLS+i*.12&&t<T.FRAN+99;g.scale.set(1,Math.max(.001,eback(pr(t,T.WALLS+i*.12,T.WALLS+i*.12+.45))),1)});
 roof.visible=t>=T.ROOF;roof.position.y=3+8*(1-eo(pr(t,T.ROOF,T.ROOF+.5)));pop(ac,T.AC);lamps.forEach(l=>l.visible=t>=T.ROOF);inL.intensity=t>=T.ROOF?14:0;
 // печь
 pop(dome,T.STONE);domeL.intensity=t>=T.STONE?8+2*Math.sin(t*13):0;fireFx(t);
 // экраны и кассиры
 scr.forEach((s,i)=>{s.visible=t>=T.SCREEN+i*.15;s.scale.setScalar(Math.max(.001,eback(pr(t,T.SCREEN+i*.15,T.SCREEN+i*.15+.35))))});
 const staff=t>=T.STAFF&&t<T.CONG;cashA.g.visible=cashB.g.visible=staff;if(staff){putL(cashA,1.0,1.0,0);putL(cashB,.0,1.0,0);cashA.pose(idle(t,{smile:.8,hR:[.2,1.0,.4]}),t);cashB.pose(idle(t+1,{smile:.7,...Mv.wave(t)}),t)}
 rob.g.visible=t>=T.ROBOT&&t<T.CONG;if(rob.g.visible){rob.g.position.set(...[-.4,0,-1.3]);rob.g.rotation.y=.3;rob.pose(t,{act:'fix',mood:'happy'})}
 // инспектор, крыса, кот
 insp.g.visible=t>=T.INSP-.2&&t<T.BLOG;if(insp.g.visible){const u=pr(t,T.INSP-.2,T.INSP+1.2);putL(insp,lerp(1.6,1.5,u),lerp(4.5,2.2,u),PI);insp.pose(Mv.seq(t,[[0,Mv.walk(t/Mv.WALK_T,{brow:-.8,smile:-.5})],[T.INSP+1.2,idle(t,{brow:-.9,smile:-.6,hR:[.2,1.0,.35],look:[-.3,-.4]}),.3],[T.RAT+.2,idle(t,{...Mv.fear(t)}),.2],[T.PASS,idle(t,{smile:.6,brow:.3,...Mv.point(.3,0)}),.3]]),t)}
 rat.visible=t>=T.RAT-.2&&t<T.CAT+.5;{const u=pr(t,T.RAT-.2,T.CAT+.3);rat.position.set(lerp(-2.0,1.8,u),0,.4);rat.rotation.y=PI/2;rat.scale.setScalar(2.2)}
 cat.visible=t>=T.CAT-.3&&t<T.BLOG;{const u=eo(pr(t,T.CAT-.3,T.CAT+.25));cat.position.set(lerp(2.4,1.5,u),.25*Math.sin(PI*u),.4);cat.rotation.y=-PI/2;cat.userData.tick?.(t)}
 // блогер
 blog.g.visible=t>=T.BLOG-.3&&t<T.MORN;if(blog.g.visible){putL(blog,-1.0,2.6,PI-.5);blog.pose(idle(t,{...Mv.phone(t,1.25,.35),smile:.8}),t)}
 dough.visible=t>=T.TOSS&&t<T.MORN;{const k=pr(t,T.TOSS,T.MORN),h=Math.max(0,Math.sin(k*PI*3));dough.position.set(0,1.35+.9*h,1.4);dough.rotation.set(.2,t*14,0)}
 // голуби
 birds.forEach((b,i)=>{const t0=T.BIRDS-.5+i*.25,u=pr(t,t0,t0+3.2);b.g.visible=t>t0&&t<t0+3.2;const a=hw(-4+i,4.5+i*.5,6),m=hw(1.0,1.15,1.55),e=hw(2-i,7+i,10);const k=u<.4?u/.4:1;const p=u<.4?L3(a,m,eio(k)):L3(m,e,eio((u-.4)/.6));b.g.position.set(...p);b.g.rotation.y=PI*.6+i*.3;b.pose(t,{flap:1,up:1})});
 if(t>=T.BIRDS+.4&&t<T.TABLES){const b=birds[0];if(pz.parent!==b.g){b.g.add(pz);pz.position.set(0,-.12,0);pz.scale.setScalar(1.3/.7)}}
 // шеф
 boss.g.visible=t<T.STAFF||(t>=T.MONTH&&t<TOTAL+1)||t>=T.MORN&&t<T.STAFF;
 if(t<T.OVEN0){boss.g.position.set(...bw(2.6,0,2.4));boss.g.rotation.y=PI/2;boss.pose(Mv.seq(t,[[0,idle(t,{...Mv.shout(t),hR:[.3,1.0,.5],hL:[-.3,1.0,.5]})],[T.THROW+.6,idle(t,{...Mv.shout(t),...Mv.point(.1,0)}),.3],[T.NOONE+.3,idle(t,{...Mv.armsX(),smirk:.8,brow:-.4})]]),t)}
 else if(t<T.TABLES){boss.g.position.set(...bw(-1,0,1.4));boss.g.rotation.y=PI/2;boss.pose(idle(t,{...Mv.laugh(t),hL:[-.3,.7,.2]}),t)}
 else if(t>=T.MORN&&t<T.STAFF){boss.g.position.set(...bw(-.6,0,1.6));boss.g.rotation.y=PI/2;boss.pose(idle(t,{brow:.9,bt:1,open:.5,smile:-.8,wide:1,look:[0,.1]}),t)}
 else if(t>=T.MONTH){const u=pr(t,T.MONTH,T.EXBOSS+.8);putL(boss,lerp(2.4,1.35,u),2.0,-PI/2-.2);boss.pose(u<1?Mv.walk(t/Mv.WALK_T,{brow:.6,smile:-.4}):{...Mv.sit(t,.38,{}),brow:t>T.ASK?1:.7,bt:1,smile:-.6,open:t>T.ASK?.4:.1,wide:t>T.ASK?1:0,look:[-.4,.0],hR:[.12,.85,.4],hL:[-.12,.85,.4]},t)}
 else boss.g.visible=false;
 // герой и фартук
 heroAt(t);hero.g.visible=!(t>=T.FRAN&&t<T.CONG);
 apron.visible=t<T.LEAVE+.2;{const u=pr(t,T.THROW,T.THROW+1.2),a=bw(2.6,1.4,2.4),b=bw(2.5,.42,4.7);apron.position.set(...L3(a,b,eio(u)));apron.position.y+=1.2*Math.sin(PI*u);apron.rotation.set(1.2*u,0,3*u)}
 // очередь
 const qOn=t>=T.MORN&&t<T.STAFF;queue.forEach((p,i)=>{p.g.visible=qOn;if(!qOn)return;putL(p,3.4+i*1.0,3.6,PI/2+.15*Math.sin(i*2.3));p.pose(Mv.fit(p,idle(t+i,{look:[.3*Math.sin(i),.1]})),t)});
 // дождь, дроны, машины
 {const on=t>=T.RAIN&&t<T.ROOF+.6;rainM.forEach(m=>m.visible=on);if(on)rain(t)}
 drones.forEach(({g,m},i)=>{g.visible=t>=T.DRONE-.2&&t<T.FRAN+1;const u=pr(t,T.DRONE-.2+i*.25,T.FRAN+1);g.position.set(...L3(hw(-1+i,3.6,0),[-6+i*4,14+i*2,-60],eio(u)));m.tick(t,{power:1})});
 
 fr.forEach((s,i)=>{const a=T.FRAN+.15+i*.12;s.visible=t>=a&&t<T.CONG;s.scale.setScalar(Math.max(.001,eback(pr(t,a,a+.3))))});
 itb.visible=t>=T.MONTH;
 conf(t)}
function overlay(t){caption(t);board(t);
 bd('20 МИН',T.MIN20,T.STONE,t,.42,'#3a3c46');bd('400°',T.DEG,T.DEG+1.6,t,.42,'#e8483b',110);bd('90 СЕК',T.SEC90,T.SEC90+1.3,t,.42,'#2f9a6a',100);
 bd('КОТ НА ЗАРПЛАТЕ',T.CAT,T.PASS,t,.42,'#3a6ab0',64);bd('ПРОВЕРКА ✓',T.PASS,T.BLOG,t,.42,'#2f9a6a',72);bd('ОБОГНАЛ!',T.BEAT,T.COUR,t,.43,'#e8483b',100);
 bd('ВОКЗАЛЫ',T.STAT,T.AIR,t,.45,'#c8302a',80);bd('АЭРОПОРТЫ',T.AIR,T.CITY,t,.45,'#c8302a',80);bd('КАЖДЫЙ ГОРОД',T.CITY,T.CONG,t,.45,'#c8302a',80);
 tagAt('ПЕЧКА',hw(-1,.9,.9),T.OVEN0,T.OVEN0+1.6,t);tagAt('КАССА',hw(1.05,1.25,1.55),T.CASH,T.CASH+1.6,t);tagAt('КОНДИЦИОНЕР',hw(2.8,2.5,-.6),T.AC,T.AC+1.2,t);tagAt('РЕЗЮМЕ',hw(.3,.95,2.0),T.RES,T.RES+1.4,t,'#ffd23f')}
window.renderAt=t=>{t=cl(t,0,TOTAL-1e-3);update(t);const s=shotAt(t);const shake=(t>T.THROW&&t<T.THROW+.5?.05:0)+(t>T.WIND&&t<T.WIND+.8?.03:0);
 const fill=(t>=T.WALLS&&t<T.CONG)?1:0;S.environmentIntensity=1.15*(t>=T.RAIN&&t<T.ROOF?.7:1);
 shoot(K,s,{t,shake,ap:s.ap??.003});K.set({rad:.8,fade:Math.max(1-pr(t,0,.25),pr(t,TOTAL-.8,TOTAL))});K.render(t);overlay(t)};
console.log('T '+JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(2)])))+' TOTAL '+TOTAL.toFixed(1));
document.fonts.load('80px Russo').then(()=>{window.ready=true});
