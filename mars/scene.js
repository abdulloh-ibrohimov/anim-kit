// «Палатка → город на Марсе». 3D-книжка (Three.js + lib/kit3d.js). Все события берутся из WORDS через wt('слово').
// Наборы (sets) стоят в одном начале координат и переключаются видимостью: A — место крушения, U — шахта в разрезе, G — комната под землёй, C — город.
import * as THREE from 'three';
import {setRoot,cl,pr,lerp,eo,eio,ei,eback,bump,hash,V,UP,_m,_q,_e,_s,_p,_v,_c,Q0,ctex,toon,basic,DS,mesh,grp,box,rbox,SPH,SPHs,DOD,CYL,CYLc,CONE,setSeg,shadowAll,
        makePerson,posePerson,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
const Q=new URLSearchParams(location.search);
const W=+(Q.get('w')||540), H=Math.round(W*16/9), FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;

// ---------- тайминги ----------
const {clean,wt}=AK.timeline(WORDS);const T={};
for(const [k,s] of Object.entries({CLOCK:'кислорода',DOOR:'дверь',AND:'и',MARS:'марсе',ALONE:'один',CRATE:'ящике',TENT:'палатка',PULL:'рывок',INFL:'надулась',BREATH:'дышишь',YET:'пока',HORZ:'горизонта',DUST:'пыли',NOSUN:'солнца',BATT:'батареи',COLD:'внутри',
 CRAWL:'выползаешь',WIPE:'чистишь',LIGHT:'свет',RIP:'палатка',STRIP:'разбираешь',BUILD:'строишь',DOME:'купол',STRONG:'крепкий',PRETTY:'красивый',TWO:'целых',BAM:'бам',MET:'метеорит',AIR:'воздух',PLUG:'затыкаешь',TABLE:'столом',UPP:'наверху',NOT:'нельзя',
 SO:'значит',DOWN:'вниз',DAY:'буришь',NIGHT:'буришь',FIND:'находишь',ICE:'лёд',ICE2:'лёд',WATER:'вода',OXY:'кислород',FOOD:'еды',CAN:'банка',PLANT:'сажаешь',POT:'картошку',WEEK:'неделя',MONTH:'месяц',SPROUT:'росток',YEAR:'через',SICK:'видеть',
 D2:'второй',D10:'десятый',ROAD:'дороги',ROBO:'роботы',LAMPS:'огни',HOR2:'горизонта',CONG:'поздравляю',CITY:'город',FALL:'тут',CRASH:'корабль',EARTH:'земли',RESC:'наконец',RADIO:'рации',HELP:'помогите',O2B:'кислорода',JAM:'дверь'}))T[k]=wt(s);
T.END=WORDS[WORDS.length-1][2];const TOTAL=T.END+4.2;window.TOTAL=TOTAL;

// ---------- текстуры ----------
const blot=(g,w,h,n,f)=>{for(let i=0;i<n;i++){g.fillStyle=f(i);g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*40,4+rnd()*10,0,0,7);g.fill()}};
const groundTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#cf7444';g.fillRect(0,0,w,h);blot(g,w,h,44,()=>`rgba(${170+rnd()*60},${80+rnd()*40},50,.25)`);for(let i=0;i<700;i++){g.fillStyle=`rgba(${120+rnd()*60},${50+rnd()*30},30,.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}});
const LAY=[['#c96f40',0],['#b45a34',3],['#9c4b2e',7],['#a9613c',11],['#85402a',15],['#6f3626',19],['#8fd4ee',23.2]];const DEEP=30;
const soilTex=ctex(1024,2048,(g,w,h)=>{const k=h/DEEP;LAY.forEach(([c,y],i)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=32)g.lineTo(x,i?y*k+Math.sin(x*.0123*Math.PI/2*1.3+i*2)*14:0);g.lineTo(w,h);g.fill()});
 for(let i=0;i<420;i++){const y=rnd()*23*k;g.fillStyle=`rgba(${60+rnd()*140},${40+rnd()*50},30,.5)`;g.beginPath();g.ellipse(rnd()*w,y,5+rnd()*22,4+rnd()*12,rnd(),0,7);g.fill()}
 for(let i=0;i<70;i++){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;const x=rnd()*w,y=(23.8+rnd()*6)*k;g.beginPath();g.moveTo(x,y);g.lineTo(x+40,y-50);g.stroke()}});soilTex.wrapT=THREE.ClampToEdgeWrapping;
const rockTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#8a4a34';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(${90+rnd()*90},${45+rnd()*40},35,.4)`;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+30+rnd()*30,y+8);g.lineTo(x+20,y+30+rnd()*20);g.fill()}});
const solTex=ctex(256,160,(g,w,h)=>{g.fillStyle='#1f4f9c';g.fillRect(0,0,w,h);g.strokeStyle='#a8d4ff';g.lineWidth=3;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
const winTex=ctex(64,256,(g,w,h)=>{g.fillStyle='#39405e';g.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=5;x<w;x+=15){g.fillStyle=rnd()<.68?(rnd()<.7?'#ffd98a':'#9fe6ff'):'#262b44';g.fillRect(x,y,9,9)}});
const winOff=ctex(64,256,(g,w,h)=>{g.fillStyle='#d9dbe2';g.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=5;x<w;x+=15){g.fillStyle='#6f86a8';g.fillRect(x,y,9,9)}});
const domeTex=ctex(256,128,(g,w,h)=>{g.fillStyle='#8fd3e6';g.fillRect(0,0,w,h);g.strokeStyle='#ffffff';g.lineWidth=6;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=32;y<=h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
const M={ground:toon({map:groundTex}),rock:toon({color:0xa9573a}),rockD:toon({color:0x7f3f2c}),white:toon({color:0xf1efe8}),gray:toon({color:0xa8b0ba}),grayD:toon({color:0x59616d}),dark:toon({color:0x2a2d35}),yel:toon({color:0xffc22e}),
 or:toon({color:0xff7a2a,side:DS}),orL:toon({color:0xffa552,side:DS}),orD:toon({color:0xc9501a,side:DS}),black:basic({color:0x10131c}),red:toon({color:0xd8402f}),teal:toon({color:0x36a9a0}),wood:toon({color:0xb98550}),
 glass:basic({color:0xbfeaff,transparent:true,opacity:.07,depthWrite:false}),pane:toon({color:0x9fe0ff,transparent:true,opacity:.4,depthWrite:false,side:DS}),shine:basic({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}),
 sol:toon({map:solTex}),dust:toon({color:0xb9683d}),ice:toon({color:0xa6e4f7}),iceD:toon({color:0x6cc3e6}),water:toon({color:0x3aa0e8}),soil:toon({color:0x5a3322}),leaf:toon({color:0x5cb544,side:DS}),leafD:toon({color:0x3d8f35,side:DS}),
 pot:toon({color:0xd9a860}),lamp:basic({color:0xfff0b8}),lampR:basic({color:0xff4030}),lampG:basic({color:0x6dff8a}),scr:basic({color:0x5ff0ff}),fire:basic({color:0xffa52a}),wall:toon({map:rockTex}),soilF:toon({map:soilTex}),shaft:toon({color:0x6b3a2a}),road:toon({color:0x4b4654}),dash:basic({color:0xffdf7a}),hull:toon({color:0xe4e6ea,side:DS})};

// ---------- сцена, небо, свет ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,.05,3000);S.fog=new THREE.Fog(0xffffff,30,300);setRoot(S);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:V(0,.2,-1)},sunCol:{value:new THREE.Color(.9,.95,1)},sunAmt:{value:0},st:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot,sunCol,sunDir;uniform float sunAmt,st;varying vec3 vp;float h1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 d=normalize(vp);vec3 c=mix(bot,top,smoothstep(-.05,.45,d.y));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,900.)*3.+pow(s,10.)*.3)*sunAmt;vec3 g=floor(d*90.);vec3 f=fract(d*90.)-.5;c+=st*step(.985,h1(g))*smoothstep(.28,.05,length(f))*smoothstep(.05,.3,d.y);gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xffeedd,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.03;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xffffff,0xb07050,1.2);S.add(hemi);
const ENV={day:{top:0xc07a4c,bot:0xf6cf9e,fog:[0xeebf8c,40,330],sun:2.3,hemi:1.25,sd:[.5,.75,.55],sa:.5},
 storm:{top:0x5e3422,bot:0x9c5a34,fog:[0x945431,4,34],sun:.5,hemi:.95,sd:[.4,.7,.5],sa:0},
 cold:{top:0x2a3a58,bot:0x4a5878,fog:[0x46587c,10,60],sun:.5,hemi:1.15,sd:[.4,.7,.6],sa:0,cool:1},
 night:{top:0x17183a,bot:0x6a3f56,fog:[0x5a3a54,30,220],sun:.9,hemi:1.05,sd:[-.4,.7,.5],sa:0,st:1,cool:1},
 pit:{top:0x17183a,bot:0x6a3f56,fog:[0x5a3a54,30,220],sun:1.6,hemi:1.75,sd:[.2,.5,.9],sa:0,st:1,cool:.7},
 room:{top:0x2a1712,bot:0x3a2018,fog:[0x3a2018,20,60],sun:1.5,hemi:1.35,sd:[.25,.75,.8],sa:0},
 dusk:{top:0x3b2a5c,bot:0xf08a5a,fog:[0xc06a62,50,330],sun:1.5,hemi:1.15,sd:[.55,.5,.7],sa:0,st:.6},
 dawn:{top:0x6f86b8,bot:0xffc592,fog:[0xf0b48c,60,360],sun:2.2,hemi:1.2,sd:[.5,.65,.6],sa:.3}};
let SUN=V(0,1,0);function setEnv(e,b,k){const mix=(p,q)=>_c.set(p).lerp(new THREE.Color(q),k);const E=ENV[e],F=ENV[b||e];if(!b)k=0;skyU.top.value.copy(mix(E.top,F.top));skyU.bot.value.copy(mix(E.bot,F.bot));S.fog.color.copy(mix(E.fog[0],F.fog[0]));S.fog.near=lerp(E.fog[1],F.fog[1],k);S.fog.far=lerp(E.fog[2],F.fog[2],k);
 sunL.intensity=lerp(E.sun,F.sun,k);hemi.intensity=lerp(E.hemi,F.hemi,k);SUN=V(...E.sd).lerp(V(...F.sd),k).normalize();skyU.sunDir.value.copy(SUN);skyU.sunAmt.value=lerp(E.sa,F.sa,k);skyU.st.value=lerp(E.st||0,F.st||0,k);const c=lerp(E.cool||0,F.cool||0,k);hemi.color.copy(mix(0xfff2e4,0xfff2e4)).lerp(new THREE.Color(0xb4ccff),c);sunL.color.set(0xffeedd).lerp(new THREE.Color(0xa8c4ff),c)}

// ---------- рельеф (A и C) ----------
const SA=grp(),SU=grp(),SG=grp(),SC=grp(),TER=grp();
const gH=(x,z)=>{const r=Math.hypot(x,z);const k=cl((r-26)/60);return .05*Math.sin(x*.5+z*.3)+.04*Math.sin(x*.9-z*.7)+k*(3*Math.sin(x*.05+1)*Math.sin(z*.06)+2*Math.sin(x*.11-z*.08))};
{const g=new THREE.PlaneGeometry(400,400,160,160);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,gH(x,z));uv.setXY(i,x/8,z/8)}g.computeVertexNormals();mesh(g,M.ground,0,0,0,TER).receiveShadow=true;
 mesh(new THREE.PlaneGeometry(4000,4000).rotateX(-Math.PI/2),toon({color:0xc56f43}),0,-2.5,0,TER)}
const HILLS=grp(0,0,0,TER);for(let i=0;i<26;i++){const a=i/26*6.28+hash(i)*.2,r=170+hash(i*3)*110,h=18+hash(i*7)*42;const m=mesh(new THREE.CylinderGeometry(.45+hash(i)*.25,1,1,9),i%2?M.rock:M.rockD,Math.sin(a)*r,h/2-3,Math.cos(a)*r,HILLS);m.scale.set(18+hash(i*5)*30,h,18+hash(i*9)*24);m.rotation.y=i}
const RK=grp(0,0,0,SA);for(let i=0;i<90;i++){const a=hash(i)*6.28,r=8+hash(i*3)*60;const x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.abs(x)<9&&z>0&&z<20)continue;const s=.15+Math.pow(hash(i*7),3)*1.9;const m=mesh(DOD,i%2?M.rock:M.rockD,x,gH(x,z)+s*.2,z,RK);m.scale.set(s*1.3,s,s);m.rotation.set(i,i*2,0);m.castShadow=true}

// ---------- корабль (одинаковый в начале и в конце) ----------
const FZ=2.05; // передняя грань двери (локально)
function makeShip(par,x,z){const g=grp(x,0,z,par),b=grp(0,0,0,g);
 const prof=[[0,4.6],[.55,4.5],[.8,4.1],[1.35,2.9],[1.85,1.3],[1.95,.45],[1.7,.15],[0,.05]].map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(prof,28),M.hull,0,0,0,b);
 const band=(y0,y1,r0,r1,m)=>mesh(new THREE.CylinderGeometry(r1,r0,y1-y0,28,1,true),m,0,(y0+y1)/2,0,b);band(2.55,2.85,1.52,1.40,M.yel);band(.3,.5,1.97,1.98,M.grayD);
 mesh(CYLc,M.grayD,0,-.02,0,b).scale.set(1.2,.4,1.2);for(let i=0;i<3;i++){const a=i*2.09+.52;const l=mesh(CYL,M.gray,0,0,0,b);setSeg(l,V(Math.sin(a)*1.7,.8,Math.cos(a)*1.7),V(Math.sin(a)*2.6,-.1,Math.cos(a)*2.6),.09);mesh(CYLc,M.grayD,Math.sin(a)*2.6,0,Math.cos(a)*2.6,b).scale.set(.35,.1,.35)}
 rbox(1.25,2.0,1.0,.12,M.white,0,1.12,FZ-.5,b);rbox(1.0,1.75,.12,.06,M.gray,0,1.1,FZ,b);
 const wy=1.55;const tube=mesh(new THREE.TorusGeometry(.27,.06,10,26),M.yel,0,wy,FZ+.14,b);const tb=mesh(new THREE.CylinderGeometry(.27,.27,.16,26,1,true),toon({color:0x59616d,side:DS}),0,wy,FZ+.08,b);tb.rotation.x=Math.PI/2;const ds=mesh(new THREE.CircleGeometry(.27,26),M.black,0,wy,FZ+.065,b);const gl=mesh(new THREE.CircleGeometry(.25,26),M.glass,0,wy,FZ+.2,b);gl.layers.set(1);
 const wheel=grp(0,.95,FZ+.16,b);mesh(new THREE.TorusGeometry(.2,.035,8,22),M.red,0,0,0,wheel);for(let i=0;i<3;i++){const s=box(.38,.045,.04,M.red,0,0,0,wheel);s.rotation.z=i*Math.PI/3}
 for(const y of[.5,1.7])box(.1,.2,.12,M.grayD,-.52,y,FZ+.04,b);
 const lampM=mesh(SPHs,M.lampR,.42,1.95,FZ+.08,b);lampM.scale.setScalar(.06);
 const ant=mesh(CYL,M.grayD,.2,4.4,0,b);ant.scale.set(.03,1.1,.03);mesh(SPHs,M.red,.2,5.5,0,b).scale.setScalar(.09);
 const plates=[];for(let i=0;i<9;i++){const a=(i-4)*.42+(i<4?-.35:.35)+(i==4?.6:0);const y=1.5+(i%3)*.75;const r=lerp(1.88,1.28,(y-1.2)/1.8);const p=grp(Math.sin(a)*r,y,Math.cos(a)*r,b);p.rotation.set(-.32,a,0,'YXZ');rbox(.62,.6,.07,.03,i%3?M.white:M.yel,0,0,0,p);plates.push(p)}
 shadowAll(g);gl.castShadow=false;return {g,b,wheel,plates,lampM,wy}}
const shipA=makeShip(SA,-4.6,-3),shipB=makeShip(SC,0,0);
shipA.b.rotation.z=.07;shipA.b.position.y=-.12;
for(let i=0;i<9;i++){const a=hash(i*3)*6.28,r=2.8+hash(i)*3;const m=rbox(.5,.06,.4,.02,i%2?M.gray:M.white,-4.6+Math.sin(a)*r,.12,-4.6+Math.cos(a)*r*.6,SA);m.rotation.set(hash(i),i,hash(i*2))}

// ---------- люди в скафандрах ----------
function astro(o){const P=makePerson(Object.assign({shirt:0xf3f1ea,pants:0xf3f1ea,sleeve:0xf3f1ea,glove:o.acc,skin:0xe8b48c},o));
 P.helm=grp(0,.0,0,P.head);const gl=mesh(new THREE.SphereGeometry(.265,28,18),M.glass,0,.02,.01,P.helm);gl.layers.set(1);
 const sh=mesh(new THREE.SphereGeometry(.275,28,18,Math.PI,Math.PI),toon({color:0xf3f1ea,side:DS}),0,.02,-.045,P.helm);sh.castShadow=true; // задняя скорлупа
 const rim=mesh(new THREE.TorusGeometry(.272,.02,8,34),toon({color:o.acc}),0,.02,-.045,P.helm);
 const s1=mesh(new THREE.TorusGeometry(.235,.012,6,14,.8),M.shine,0,.03,.12,P.helm);s1.rotation.z=.5;s1.layers.set(1);
 const nk=mesh(new THREE.TorusGeometry(.17,.035,8,24),toon({color:o.acc}),0,-.2,0,P.head);nk.rotation.x=Math.PI/2;
 P.pack=grp(0,0,0,P.r);const acc=toon({color:o.acc});rbox(.36,.5,.17,.05,M.white,0,.02,-.2,P.pack);rbox(.2,.06,.02,.01,acc,0,.15,-.29,P.pack);rbox(.2,.15,.06,.02,M.gray,0,.02,.15,P.pack);mesh(SPHs,M.lampG,-.05,.04,.185,P.pack).scale.setScalar(.018);mesh(SPHs,M.lampR,.05,.04,.185,P.pack).scale.setScalar(.018);
 const a=mesh(CYL,M.grayD,.13,.25,-.2,P.pack);a.scale.set(.01,.42,.01);mesh(SPHs,acc,.13,.68,-.2,P.pack).scale.setScalar(.025);
 P.bands=[0,1,2,3].map(()=>mesh(CYLc,acc,0,0,0,P.r));P.pr={};shadowAll(P.r);gl.castShadow=s1.castShadow=false;return P}
const HERO=astro({acc:0xffb41e,hair:0x3a2416,iris:0x3f7fc0,ph:.4}),VIC=astro({acc:0x4aa3e8,hair:0xc8602a,iris:0x4a9a50,skin:0xf0c4a0,ph:1.1});
const prop=(n,f)=>{const g=grp(0,0,0,HERO.r);f(g);g.visible=false;shadowAll(g);HERO.pr[n]=g};
prop('wrench',g=>{mesh(CYL,M.gray,0,-.1,0,g).scale.set(.025,.42,.025);const t=mesh(new THREE.TorusGeometry(.06,.025,6,12,4.6),M.gray,0,.38,0,g);t.rotation.z=-.7});
prop('crowbar',g=>{mesh(CYL,M.red,0,-.25,0,g).scale.set(.024,.95,.024);const t=mesh(new THREE.TorusGeometry(.08,.024,6,12,3),M.red,.08,.7,0,g)});
prop('potato',g=>{const p=mesh(SPHs,M.pot,0,.07,.02,g);p.scale.set(.08,.11,.075);for(let i=0;i<4;i++)mesh(SPHs,M.rock,Math.sin(i*2)*.05,.06+i*.025,.085,g).scale.setScalar(.012)});
prop('can',g=>{mesh(CYL,M.red,0,-.02,0,g).scale.set(.065,.17,.065);mesh(CYL,M.gray,0,.15,0,g).scale.set(.067,.015,.067);mesh(CYL,M.yel,0,.04,0,g).scale.set(.067,.05,.067)});
prop('mug',g=>{mesh(CYL,M.teal,0,-.02,.03,g).scale.set(.055,.13,.055)});
prop('bundle',g=>{const b=mesh(SPHs,M.or,.2,.0,.05,g);b.scale.set(.3,.17,.17);for(const s of[.08,.32])mesh(new THREE.TorusGeometry(.17,.02,6,16),M.dark,s,0,.05,g).rotation.y=Math.PI/2});
// поза + полосы + ранец + предметы [[имя,рука,(dx,dy)]]; helm=false — без шлема
function pose(P,po,t,items=[],helm=true){posePerson(P,po,t);P.helm.visible=helm;P.pack.position.copy(P.torso.position);P.pack.quaternion.copy(P.torso.quaternion);
 for(let s=0;s<2;s++){const A=P.arm[s].u,L=P.leg[s].u;for(const [m,o,k,r] of[[P.bands[s],A,.55,.066],[P.bands[s+2],L,.6,.088]]){m.position.set(0,o.scale.y*k,0).applyQuaternion(o.quaternion).add(o.position);m.quaternion.copy(o.quaternion);m.scale.set(r,.05,r)}}
 for(const k in P.pr)P.pr[k].visible=false;for(const [n,h,rx=0,rz=0] of items){const g=P.pr[n];g.visible=true;g.position.set(...po.hand[h]);g.rotation.set(rx,0,rz)}}
const put=(P,x,y,z,yaw)=>{P.r.visible=true;P.r.position.set(x,y,z);P.r.rotation.set(0,yaw,0)};

// ---------- палатка ----------
const azOf=v=>Math.atan2(v.x,v.z),adif=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function makeTent(par){const g=grp(0,0,0,par),gores=[];for(let i=0;i<14;i++){const ge=new THREE.SphereGeometry(1,5,12,i/14*6.2832,6.2832/14,0,Math.PI/2);const m=mesh(ge,i%2?M.or:M.orL,0,0,0,g);const ph=(i+.5)/14*6.2832;m.userData.az=Math.atan2(-Math.cos(ph),Math.sin(ph));gores.push(m);
  const a=i/14*6.2832;const rib=mesh(new THREE.TorusGeometry(1.005,.018,5,16,Math.PI/2),M.orD,0,0,0,g);rib.rotation.y=a+Math.PI;rib.userData.az=Math.atan2(-Math.cos(a),Math.sin(a));gores.push(rib)}
 const fl=mesh(CYLc,M.orD,0,.01,0,g);fl.scale.set(1.04,.04,1.04);const dr=grp(0,0,0,g);dr.rotation.y=0;const d1=mesh(new THREE.CylinderGeometry(.42,.42,.5,18,1,false,-Math.PI/2,Math.PI),M.orD,0,0,1.0,dr);d1.rotation.set(-Math.PI/2,0,0);d1.rotation.y=0;const d2=mesh(new THREE.CircleGeometry(.34,18,0,Math.PI),M.yel,0,0,1.27,dr);
 shadowAll(g);return {g,gores,dr}}
const TENT=makeTent(SA),TENTC=makeTent(SC);
const cutGores=(tn,az)=>{for(const m of tn.gores)m.visible=az===null||adif(m.userData.az,az)>1.25;tn.dr.visible=az===null;tn.gores.forEach(m=>m.castShadow=az===null)};
// ящик
const crate=grp(-1.5,0,1.7,SA);rbox(1.0,.6,.65,.05,M.gray,0,.3,0,crate);box(1.02,.1,.67,M.yel,0,.3,0,crate);const lid=grp(0,.6,-.32,crate);rbox(1.04,.1,.68,.04,M.grayD,0,.05,.33,lid);shadowAll(crate);
// солнечные панели
const PAN=[3.7,6.3].map((x,i)=>{const g=grp(x,0,.4-i*1.2,SA);for(const s of[-.8,.8])mesh(CYL,M.grayD,s,0,-.25,g).scale.set(.05,.8,.05);const p=grp(0,.85,0,g);p.rotation.x=-Math.PI/2+.75;rbox(2.3,1.45,.07,.03,M.white,0,0,0,p);const f=mesh(new THREE.PlaneGeometry(2.2,1.35),M.sol,0,0,.045,p);
 const d=[];for(let a=0;a<10;a++)for(let b=0;b<6;b++){const m=mesh(SPHs,M.dust,-1.0+a*.222,-.58+b*.23,.05,p);m.userData={k:hash(a*7+b*13+i),a,b};d.push(m)}const l=mesh(SPHs,M.lampG,1.0,.85,.02,p);l.scale.setScalar(.07);shadowAll(g);return {g,p,d,l}});

// ---------- геодезический купол ----------
const RD=3.5;const DOMEG=grp(0,0,0,SA),dPan=[],dEdge=[];{const g=new THREE.IcosahedronGeometry(RD,2),p=g.attributes.position;const seen=new Set();const key=v=>v.toArray().map(x=>x.toFixed(1)).join();
 for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(k=>V(p.getX(i+k),p.getY(i+k),p.getZ(i+k)));const c=v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1/3);if(c.y<.15)continue;v.forEach(q=>{if(q.y<0)q.y=0});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v.flatMap(q=>q.clone().sub(c).multiplyScalar(.97).toArray())),3));bg.computeVertexNormals();const n=dPan.length;
  const isG=hash(n*3)<.4;const m=mesh(bg,isG?M.pane:hash(n*5)<.2?toon({color:0xffc22e,side:DS}):M.hull,c.x,c.y,c.z,DOMEG);m.userData={az:azOf(c),c:c.clone(),y:c.y,glass:isG};dPan.push(m);
  for(const [a,b] of[[0,1],[1,2],[2,0]]){const k=[key(v[a]),key(v[b])].sort().join('|');if(seen.has(k))continue;seen.add(k);const mid=v[a].clone().add(v[b]).multiplyScalar(.5);dEdge.push({a:v[a],b:v[b],y:mid.y,az:azOf(mid),mid})}}}
const strut=new Inst(CYL,M.grayD,400);DOMEG.add(strut.m);strut.m.castShadow=true;
const dRing=mesh(new THREE.TorusGeometry(RD,.12,8,50),M.grayD,0,.06,0,DOMEG);dRing.rotation.x=Math.PI/2;const dFloor=mesh(CYLc,toon({color:0xd8cdbd}),0,.03,0,DOMEG);dFloor.scale.set(RD,.05,RD);dFloor.receiveShadow=true;
const HD=V(-.42,.4,-.82).normalize(),HOLE=HD.clone().multiplyScalar(RD*.95);dPan.forEach(m=>m.userData.hole=m.userData.c.distanceTo(HOLE)<.85);
const DIN=grp(0,0,0,DOMEG);const pole=mesh(CYL,M.gray,1.0,0,.5,DIN);pole.scale.set(.06,3.2,.06);const bed=grp(1.9,0,-1.3,DIN);bed.rotation.y=-.6;rbox(1.0,.35,2.0,.06,M.gray,0,.2,0,bed);rbox(.95,.15,1.9,.06,M.or,0,.43,0,bed);
const tbl=grp(0,0,0,DIN);const tTop=mesh(CYLc,M.wood,0,.74,0,tbl);tTop.scale.set(.85,.07,.85);const tLeg=mesh(CYL,M.grayD,0,0,0,tbl);tLeg.scale.set(.07,.72,.07);const chair=grp(0,0,0,DIN);rbox(.5,.08,.5,.03,M.teal,0,.45,0,chair);rbox(.5,.6,.07,.03,M.teal,0,.8,-.24,chair);mesh(CYL,M.grayD,0,0,0,chair).scale.set(.05,.45,.05);
const lampIn=mesh(SPHs,M.lamp,0,2.7,0,DIN);lampIn.scale.setScalar(.14);shadowAll(DIN);
const JUNK=[];for(let i=0;i<16;i++){const k=i%4;const m=k==0?mesh(CYL,M.red,0,0,0,DIN):k==1?box(1,1,1,M.white,0,0,0,DIN):k==2?mesh(CYL,M.teal,0,0,0,DIN):box(1,1,1,M.yel,0,0,0,DIN);m.scale.set(...[[.07,.16,.07],[.22,.01,.3],[.06,.12,.06],[.18,.18,.18]][k]);JUNK.push(m)}
const METEOR=mesh(DOD,M.rockD,0,0,0,SA);METEOR.scale.setScalar(.45);

// ---------- шахта в разрезе ----------
const SW=1.35;{const pl=(x0,x1)=>{const g=new THREE.PlaneGeometry(x1-x0,DEEP);const m=mesh(g,M.soilF,(x0+x1)/2,-DEEP/2,.95,SU);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setX(i,(p.getX(i)+(x0+x1)/2+15)/15);m.receiveShadow=true};pl(-15,-SW);pl(SW,15);
 mesh(new THREE.PlaneGeometry(SW*2,DEEP),M.shaft,0,-DEEP/2,-.9,SU).receiveShadow=true;for(const s of[-1,1]){const w=mesh(new THREE.PlaneGeometry(1.85,DEEP),M.shaft,s*SW,-DEEP/2,.02,SU);w.rotation.y=-s*Math.PI/2}
 for(const s of[-1,1]){const m=mesh(new THREE.PlaneGeometry(14,40),M.ground,s*(SW+7),0,-19,SU);m.rotation.x=-Math.PI/2}mesh(new THREE.PlaneGeometry(30,40),M.ground,0,0,-20.9,SU).rotation.x=-Math.PI/2}
const plugG=new THREE.PlaneGeometry(SW*2,1),plug=mesh(plugG,M.soilF,0,0,.95,SU);const plugTop=box(SW*2,.1,1.85,M.shaft,0,0,.02,SU);
for(let i=0;i<16;i++){const s=i%2?1:-1;const m=mesh(DOD,i%3?M.rock:M.rockD,s*(SW+.6+hash(i)*2.2),-1.5-i*1.25,.95,SU);m.scale.set(.3+hash(i*3)*.35,.25+hash(i*5)*.25,.18)}
for(let i=0;i<22;i++){const s=i%2?1:-1;const m=mesh(CONE,i%3?M.ice:M.iceD,s*(SW+.2+hash(i)*2.6),-23.8-hash(i*3)*3.5,.9,SU);m.scale.set(.18+hash(i)*.16,.7+hash(i*7)*.6,.18);m.rotation.set(.5,0,-s*(.3+hash(i*9)))}
const lampsU=[];for(let i=0;i<9;i++){const l=mesh(SPHs,M.lamp,-SW+.12,-1.6-i*2.6,.5,SU);l.scale.setScalar(.09);lampsU.push(l)}
const RIG=grp(0,0,0,SU);const AUG=grp(0,0,.1,RIG);mesh(CYL,M.gray,0,-.55,0,AUG).scale.set(.07,1.5,.07);const cn=mesh(CONE,M.grayD,0,-.45,0,AUG);cn.scale.set(.32,-.5,.32);for(let i=0;i<9;i++){const f=mesh(new THREE.CylinderGeometry(.3,.3,.04,16),i%2?M.gray:M.grayD,0,-.4+i*.13,0,AUG);f.rotation.set(.3,0,0)}
rbox(.55,.42,.45,.06,M.yel,0,1.0,.1,RIG);box(.12,.14,.1,M.dark,0,1.05,.36,RIG);for(const s of[-1,1]){const h=mesh(CYL,M.dark,0,0,0,RIG);setSeg(h,V(s*.25,1.05,.1),V(s*.5,1.12,-.08),.03);box(.28,.05,.3,M.grayD,s*.3,.33,-.2,RIG)}box(.9,.06,.08,M.grayD,0,.33,-.08,RIG);shadowAll(RIG);

// ---------- комната под землёй ----------
{const f=mesh(new THREE.PlaneGeometry(12,6),toon({color:0x8d5a45}),0,0,0,SG);f.rotation.x=-Math.PI/2;f.receiveShadow=true;const bw=new THREE.PlaneGeometry(12,4.6,16,8);{const p=bw.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,hash(i*3)*.35);const n=bw.toNonIndexed();n.computeVertexNormals();const u=n.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4,u.getY(i)*1.6);mesh(n,M.wall,0,2.2,-2.6,SG).receiveShadow=true}
 for(const x of[-3.3,-.2,2.9]){box(.2,3.7,.22,M.gray,x,1.85,-2.1,SG);const l=mesh(SPHs,M.lamp,x+.0,3.0,-1.92,SG);l.scale.setScalar(.11)}box(12,.22,.22,M.gray,0,3.55,-2.1,SG);box(12,.09,.09,M.teal,0,3.2,-2.0,SG)}
const ICEM=grp(-2.5,0,-1.2,SG);const chunk=mesh(DOD,M.ice,-.75,1.95,0,ICEM);chunk.scale.set(.42,.4,.38);rbox(.9,1.1,.8,.06,M.white,-.75,.95,0,ICEM);const fun=mesh(new THREE.CylinderGeometry(.5,.3,.25,18,1,true),toon({color:0xffc22e,side:DS}),-.75,1.6,0,ICEM);
const tank=(x,m)=>{const g=grp(x,0,.1,ICEM);mesh(CYL,M.grayD,0,0,0,g).scale.set(.36,.35,.36);const w=mesh(CYL,m,0,.35,0,g);w.scale.set(.29,.1,.29);const gl=mesh(CYL,M.pane,0,.35,0,g);gl.scale.set(.33,1.3,.33);gl.layers.set(1);mesh(CYL,M.grayD,0,1.65,0,g).scale.set(.36,.12,.36);return w};const tW=tank(.2,M.water),tO=tank(1.0,toon({color:0xd6f6ff}));for(const [a,b] of[[-.35,.2],[.2,1.0]]){const c=mesh(CYL,M.gray,0,0,0,ICEM);setSeg(c,V(a,1.35+(a>0?.5:0),.1),V(b,1.75+(a>0?.1:0),.1),.05)}shadowAll(ICEM);
const PL=grp(1.1,0,-.5,SG);rbox(2.2,.5,1.0,.06,M.gray,0,.25,0,PL);box(2.0,.06,.82,M.soil,0,.5,0,PL);for(const s of[-1,1])mesh(CYL,M.grayD,s*1.0,.5,-.4,PL).scale.set(.03,1.7,.03);box(2.1,.08,.25,M.gray,0,2.2,-.4,PL);const grow=box(1.9,.04,.18,basic({color:0xff9ae0}),0,2.15,-.4,PL);shadowAll(PL);
const SHELF=grp(3.7,0,-1.6,SG);for(let i=0;i<3;i++)box(1.4,.06,.5,M.wood,0,.6+i*.6,0,SHELF);for(const s of[-1,1])box(.07,2,.5,M.grayD,s*.7,1,0,SHELF);

// ---------- город ----------
const CX=[];{for(let r=0;r<17;r++)for(let c=-9;c<=9;c++){if(!c)continue;const i=CX.length,z=-9-r*13,x=c*10.5+(hash(i*3)-.5)*2;if(Math.abs(x)>38+r*7)continue;CX.push({x,z,s:2.9+hash(i*7)*1.9,tw:hash(i*11)<.36&&r>0,h:8+hash(i*5)*15+(r>3&&r<10?10*hash(i*13):0),i})}
 const d0=CX.findIndex(c=>c.z>-16&&Math.abs(c.x)<8);CX.forEach(c=>c.d=Math.hypot(c.x,c.z+9));CX.sort((a,b)=>a.d-b.d);CX.forEach((c,i)=>{c.n=i;if(i<3)c.tw=false;c.t=i==0?T.D2-1:i==1?T.D2+.1:i<10?lerp(T.D2+.75,T.D10+.35,(i-1)/9):lerp(T.D10+.3,T.CONG-.2,Math.pow((i-10)/(CX.length-10),.8));c.l=lerp(T.LAMPS-.1,T.HOR2+1.0,cl(c.d/190))})}
const hemiG=new THREE.SphereGeometry(1,28,10,0,6.2832,0,Math.PI/2);const cDome=new Inst(hemiG,toon({map:domeTex}),320),cBase=new Inst(CYL,M.white,320),cGlow=new Inst(CYL,M.lamp,320),cTop=new Inst(SPHs,M.lamp,320),cTow=new Inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),toon({map:winOff}),200),cTowL=new Inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),basic({map:winTex}),200),cCap=new Inst(hemiG,M.white,200);
const CI=[cDome,cBase,cGlow,cTop,cTow,cTowL,cCap];CI.forEach(c=>{SC.add(c.m);c.m.castShadow=true});cGlow.m.castShadow=false;
const roads=[];for(const x of[0]){const r=grp(x,.09,0,SC);const a=mesh(new THREE.PlaneGeometry(4.6,1).rotateX(-Math.PI/2).translate(0,0,-.5),M.road,0,0,0,r);const ds=[];for(let i=0;i<46;i++){const m=mesh(new THREE.PlaneGeometry(.22,2.2).rotateX(-Math.PI/2),M.dash,0,.03,-3-i*4.6,r);ds.push(m)}roads.push({r,a,ds})}
const cross=[-15.5,-41,-67].map(z=>mesh(new THREE.PlaneGeometry(1,3.4).rotateX(-Math.PI/2),M.road,0,.1,z,SC));
function makeRover(c){const g=grp(0,0,0,SC);rbox(1.7,.7,3.0,.18,toon({color:c}),0,.95,0,g);rbox(1.5,.7,1.4,.2,M.white,0,1.5,-.2,g);rbox(1.3,.42,.1,.05,M.black,0,1.55,.5,g);const w=[];for(const s of[-1,1])for(const z of[-1.05,0,1.05]){const q=mesh(new THREE.CylinderGeometry(.42,.42,.32,14),M.dark,s*.95,.42,z,g);q.rotation.z=Math.PI/2;w.push(q)}for(const s of[-1,1])mesh(SPHs,M.lamp,s*.55,.95,1.52,g).scale.setScalar(.13);shadowAll(g);return g}
const ROV=[0xff7a2a,0x36a9a0,0xffc22e,0xd8402f,0x4aa3e8].map(makeRover);
function makeRobot(c){const g=grp(0,0,0,SC);const m=toon({color:c});rbox(.6,.62,.45,.1,m,0,.75,0,g);const h=grp(0,1.28,0,g);rbox(.62,.42,.45,.12,M.white,0,0,0,h);rbox(.5,.27,.06,.04,M.black,0,0,.22,h);for(const s of[-1,1])mesh(SPHs,M.scr,s*.12,.02,.25,h).scale.set(.05,.07,.02);mesh(CYL,M.grayD,0,.2,0,h).scale.set(.015,.2,.015);mesh(SPHs,M.lampR,0,.42,0,h).scale.setScalar(.04);const L=[-1,1].map(s=>{const l=grp(s*.16,.45,0,g);mesh(CYL,M.grayD,0,-.4,0,l).scale.set(.06,.4,.06);rbox(.2,.1,.3,.03,M.dark,0,-.4,.04,l);return l});const A=[-1,1].map(s=>{const a=grp(s*.36,.95,0,g);const q=mesh(CYL,M.grayD,0,0,0,a);setSeg(q,V(0,0,0),V(0,-.1,.4),.05);return a});rbox(.55,.4,.4,.03,M.yel,0,.95,.5,g);shadowAll(g);return {g,h,L}}
const BOT=[0x36a9a0,0xff7a2a,0x4aa3e8,0xd8402f,0x8a6ad0].map(makeRobot);

// ---------- эффекты ----------
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),1500,true),flame=new Inst(new THREE.IcosahedronGeometry(1,1),basic({color:0xffffff}),260,true),grit=new Inst(new THREE.BoxGeometry(1,1,1),toon({color:0xffffff}),900,true),streak=new Inst(new THREE.BoxGeometry(1,1,1),basic({color:0xffffff,transparent:true,opacity:.75,depthWrite:false}),400,true),leaves=new Inst(new THREE.SphereGeometry(1,8,6),toon({color:0xffffff}),1100,true),spuds=new Inst(SPHs,M.pot,260);
streak.m.layers.set(1);const puff=(x,y,z,s,c=0xffffff)=>{if(s>.002)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),c)},fl=(x,y,z,s,c)=>{if(s>.002)flame.put(_p.set(x,y,z),Q0,_s.setScalar(s),c)};
const burst=(t,t0,x,y,z,n,r,dur,c,s0=.3)=>{const u=pr(t,t0,t0+dur);if(u<=0||u>=1)return;for(let i=0;i<n;i++){const a=i*2.4,q=.4+.6*hash(i*3);puff(x+Math.sin(a)*r*eo(u)*q,y+hash(i*5)*r*.45*eo(u),z+Math.cos(a)*r*eo(u)*q,s0*(.6+hash(i))*Math.sin(Math.PI*Math.min(1,u*.85+.15)),c)}};
const stormG=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),toon({color:0xffffff,fog:false}),240);stormG.frustumCulled=false;S.add(stormG);for(let i=0;i<240;i++)stormG.setColorAt(i,_c.set(0xc87a48).lerp(new THREE.Color(0x6e3820),hash(i*3)*.9));
function updStorm(t){const on=t>T.YET+.4&&t<T.NOSUN+.2;stormG.visible=on;if(!on)return;const z0=lerp(-85,-16,Math.pow(pr(t,T.YET+.4,T.NOSUN),1.3));for(let i=0;i<240;i++){const x=(hash(i)-.5)*190,y=Math.pow(hash(i*5),1.4)*44-3,z=z0-hash(i*7)*26-y*.25+Math.sin(t*2+i)*1.2;const s=7+hash(i*9)*9+Math.sin(t*2+i);_m.compose(_p.set(x+Math.sin(t+i)*2,y,z),Q0,_s.set(s,s*.85,s));stormG.setMatrixAt(i,_m)}stormG.instanceMatrix.needsUpdate=true}
const wind=(t,k,cx,cz)=>{for(let i=0;i<260*k;i++){const u=(hash(i)+t*(.9+hash(i*3)*.8))%1;const x=cx-9+u*18,z=cz+(hash(i*5)-.5)*10,y=.1+hash(i*7)*4.5+Math.sin(t*3+i)*.15;streak.put(_p.set(x,y,z),Q0,_s.set(.5,.02,.02),i%2?0xe0a070:0xb8683c)}};
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;

// ---------- позы ----------
const sn=Math.sin,sw=(t,f)=>Math.abs(sn(t*f));
const st=(t,o={})=>Object.assign({hip:.88+.008*sn(t*2.1),hand:[[-.27,.66,.05],[.27,.66,.05]],foot:[[-.13,0,.02],[.13,0,.02]]},o);
const run=(t,f=11,o={})=>{const p=t*f;return Object.assign({hip:.86+.05*sw(t,f),lean:.25,foot:[[-.11,.14+.14*sn(p),.3*Math.cos(p)],[.11,.14-.14*sn(p),-.3*Math.cos(p)]],hand:[[-.27,.95,-.25*Math.cos(p)+.08],[.27,.95,.25*Math.cos(p)+.08]],mouth:.6,brow:.6},o)};
const tug=(t,o={})=>{const k=sn(t*7);return Object.assign({hip:.76,lean:-.18-.16*k,foot:[[-.16,0,-.12],[.12,.45,.44]],hand:[[-.19,.93,.5],[.19,1.0,.5]],mouth:.7,brow:-.7,hy:-.75+.1*k,hr:.05*k},o)};
const sit=(t,o={})=>Object.assign({hip:.32,lean:-.05+.02*sn(t*3),foot:[[-.2,0,.55],[.2,0,.5]],hand:[[-.22,.5,.35],[.22,.5,.35]]},o);
let CUR={};
const DOORA=()=>shipA.b.localToWorld(V(0,0,FZ+.68));
const depthAt=t=>{const a=pr(t,T.DOWN+.15,T.ICE-.05);return .2+23.2*(a*.75+.25*a*a)};
const SBX=2.6,SBZ=11; // корабль B в городе

function update(t){const s=shotAt(t),set=s.set;CUR=s;for(const p of[puffs,flame,grit,streak,leaves,spuds,strut,...CI])p.begin();
 SA.visible=set=='A';SU.visible=set=='U';SG.visible=set=='G';SC.visible=set=='C';TER.visible=set=='A'||set=='C';HILLS.visible=TER.visible;VIC.r.visible=false;
 const cut=s.cut!==undefined?s.cut*Math.PI/180:null;
 if(set=='A')siteA(t,cut);else if(set=='U')shaft(t);else if(set=='G')room(t);else city(t,s);
 updStorm(t);for(const p of[puffs,flame,grit,streak,leaves,spuds,strut,...CI])p.end();return s}

function siteA(t,cut){
 // палатка
 const inf=pr(t,T.PULL+.25,T.INFL+.05);const tOn=t>T.PULL&&t<T.DOME+.1;TENT.g.visible=tOn;if(tOn){const e=eback(inf),wb=.05*sn((t-T.INFL)*11)*Math.exp(-Math.max(0,t-T.INFL)*2.5)*(inf>=1);const st_=t>T.HORZ&&t<T.LIGHT?.02*sn(t*17):0;const rp=t>T.RIP?.035*sn(t*24):0;TENT.g.scale.set(2.05*lerp(.35,1,e)-wb+st_,Math.max(.12,1.95*lerp(.06,1,e)+wb*2+rp),2.05*lerp(.35,1,e)+wb-st_);if(t>T.STRIP)TENT.g.scale.multiplyScalar(1-.0*t);cutGores(TENT,cut)}
 if(t>T.PULL+.2&&t<T.INFL+.6)burst(t,T.PULL+.25,0,.1,0,26,3.2,1.3,0xd98a5c,.3);
 // ящик
 crate.visible=t<T.DOME;const lo=eback(pr(t,T.CRATE-.1,T.CRATE+.35));lid.rotation.x=-1.9*lo;
 // корабль: обшивка улетает
 shipA.plates.forEach((p,i)=>{const u=pr(t,T.STRIP+.15+i*.14,T.STRIP+.95+i*.14);if(!p.userData.h)p.userData.h={p:p.position.clone(),r:p.rotation.clone()};const h=p.userData.h;p.visible=u<1;p.position.copy(h.p);p.rotation.copy(h.r);if(u>0){const w=V(4.6,1.5,3).lerp(h.p,1-u);p.position.lerp(V(4.6-h.p.x*.2,1.2,3),eio(u));p.position.y+=sn(Math.PI*u)*2.2;p.rotation.x+=u*6;p.rotation.z+=u*4}});
 shipA.wheel.rotation.z=t<T.CRATE?.22*sn(t*7):0;shipA.lampM.visible=(t*2.5)%1<.55;
 if(t<5){for(let i=0;i<14;i++){const u=(t*.35+i/14)%1;puff(-4.9+sn(i*2)*.5+u*2.2,3.4+u*5,-4+sn(i)*.4,.25+u*.8,_c.set(0x5a4a48).lerp(new THREE.Color(0xc89070),u).getHex())}}
 // панели
 PAN.forEach((p,i)=>{p.g.visible=t>T.YET;const wipe=pr(t,T.WIPE-.15,T.LIGHT-.05);for(const m of p.d){const {k,a,b}=m.userData;const inS=pr(t,T.NOSUN-.4+k*1.2,T.NOSUN+.3+k*1.2);const w=i?pr(t,T.LIGHT-.3,T.LIGHT):cl((wipe*1.25-a/10)*8);const q=inS*(1-w);m.visible=q>.01;m.scale.set(.17*q,.17*q,.05*q);if(w>.02&&w<.98&&!i)puff(...p.p.localToWorld(m.position.clone().multiplyScalar(1).add(V(0,-.2*w,.2+w*.5))).toArray(),.09,0xc87a4c)}
  p.l.material=t>T.NOSUN+.8&&t<T.LIGHT?M.lampR:M.lampG});
 // купол
 const dB=t>T.BUILD;DOMEG.visible=dB;if(dB){for(const e of dEdge){const t0=T.BUILD+.05+e.y/RD*.95;const u=eo(pr(t,t0,t0+.35));if(u<=0||(cut!==null&&adif(e.az,cut)<1.2&&e.y<RD*.93))continue;if(t>=T.BAM&&e.mid.distanceTo(HOLE)<.62)continue;_v.subVectors(e.b,e.a);const L=_v.length();_q.setFromUnitVectors(UP,_v.normalize());strut.put(_p.copy(e.a),_q,_s.set(.045,L*u,.045))}
  for(let i=0;i<dPan.length;i++){const m=dPan[i],d=m.userData;const t0=T.DOME+.15+d.y/RD*.9+hash(i)*.25;const u=eback(pr(t,t0,t0+.4));m.visible=u>0&&!(cut!==null&&adif(d.az,cut)<1.3&&d.y<RD*.95)&&!(d.hole&&t>=T.BAM);m.scale.setScalar(Math.max(u,.01));m.position.copy(d.c).multiplyScalar(1+(1-Math.min(u,1))*.8);m.castShadow=cut===null&&!d.glass}
  strut.m.castShadow=cut===null;dRing.scale.setScalar(eback(pr(t,T.BUILD,T.BUILD+.4)));dFloor.visible=t>T.DOME;DIN.visible=t>T.STRONG}
 // метеорит(ы)
 const mt=pr(t,T.BAM-.95,T.BAM);METEOR.visible=mt>0&&mt<1;const O=HD.clone().multiplyScalar(RD);const D0=V(4,34,-8);if(METEOR.visible){METEOR.position.copy(D0.clone().lerp(O,mt));METEOR.rotation.set(t*9,t*7,0);for(let i=0;i<24;i++){const p=METEOR.position.clone().lerp(D0,i*.012+.01);fl(p.x+sn(t*40+i)*.1,p.y,p.z,.55*(1-i/26),i<8?0xfff0a0:i<15?0xffa52a:0xe0502a)}}
 if(t>T.BAM&&t<T.BAM+1.2){burst(t,T.BAM,O.x,O.y,O.z,26,2.6,1.0,0xf0c8a0,.35);const u=pr(t,T.BAM,T.BAM+.4);if(u<1)for(let i=0;i<14;i++)fl(O.x+sn(i*2.4)*2*u,O.y+Math.cos(i*3)*1.6*u,O.z+Math.cos(i*2.4)*2*u,.6*(1-u),i%2?0xffe27a:0xff8a2a)}
 if(t>T.UPP-.2)for(let k=0;k<7;k++){const a=T.UPP-.1+k*.27,u=pr(t,a,a+.6);const G=V(-12+k*4.3,0,-9-hash(k)*9),F=G.clone().add(V(-14,26,-8));if(u>0&&u<1){const P0=F.clone().lerp(G,u);for(let i=0;i<14;i++){const p=P0.clone().lerp(F,i*.014);fl(p.x,p.y,p.z,.6*(1-i/15),i<4?0xfff0a0:i<8?0xffa52a:0xe0502a)}}burst(t,a+.6,G.x,.2,G.z,14,3,1.2,0xd98a5c,.6)}
 // мебель
 const plugU=eio(pr(t,T.PLUG+.1,T.TABLE+.12));const tb0=V(-.35,0,-.15);if(t<T.PLUG){tbl.position.copy(tb0);tbl.quaternion.identity()}else{const qf=new THREE.Quaternion().setFromUnitVectors(UP,HD);const pf=HD.clone().multiplyScalar(RD*.93-.74);tbl.position.copy(tb0).lerp(pf,plugU);tbl.position.y+=.35*sn(Math.PI*plugU);tbl.quaternion.identity().slerp(qf,plugU)}
 tLeg.visible=plugU<.9;chair.visible=t<T.BAM+.2;chair.position.set(.5,0,-.85);chair.rotation.y=-.9;
 const suck=t>T.BAM+.25&&t<T.TABLE+.1;JUNK.forEach((m,i)=>{if(!suck){m.visible=t<T.BAM+.25&&i<5;m.position.set(-.65+i*.16,.78,-.25+.2*sn(i*4));m.rotation.set(0,i,0);return}m.visible=true;const u=((t-T.BAM)*(.75+.3*hash(i))+hash(i*7))%1;const a=V((hash(i*3)-.2)*3,.3+hash(i*5)*2,(hash(i*9)-.3)*2.6);m.position.copy(a).lerp(HOLE.clone().multiplyScalar(1.06),u*u);m.rotation.set(t*7+i,t*5,i)});
 if(suck)for(let i=0;i<70;i++){const u=(t*(1.2+hash(i))+hash(i*3))%1;const a=V((hash(i*5)-.4)*4.5,.2+hash(i*7)*2.4,(hash(i*11)-.35)*4);_p.copy(a).lerp(HOLE,u*u);_v.copy(HOLE).sub(a).normalize();streak.put(_p,_q.setFromUnitVectors(V(1,0,0),_v),_s.set(.35,.014,.014),0xffffff)}
 if(t>T.HORZ+.6&&t<T.LIGHT&&cut===null)wind(t,pr(t,T.HORZ+.6,T.NOSUN+.3)*(1-pr(t,T.LIGHT-.3,T.LIGHT)),2,2);
 // -------- герой --------
 const D=DOORA();const P=HERO;
 if(t<T.CRATE-.75){put(P,D.x+.02,0,D.z-.02,Math.PI);if(t>=T.ALONE-.1)pose(P,st(t,{hy:.9*sn((t-T.ALONE)*5),hand:[[-.36,1.0,.2],[.36,1.0,.2]],mouth:.5,brow:.8}),t);else pose(P,tug(t),t);}
 else if(t<T.PULL-.05){put(P,-1.5,0,2.55,Math.PI);P.r.position.x+=.0;const u=pr(t,T.CRATE,T.TENT-.1);if(u<=0)pose(P,{hip:.72,lean:.55,hand:[[-.3,.6,.52],[.3,.6,.52]],mouth:.4,brow:.3,hy:.0},t);
  else if(t<T.TENT-.1){const k=sn(t*13);put(P,-1.5,0,2.5,Math.PI);pose(P,{hip:.7,lean:.7,hand:[[-.2,.6+.16*k,.6],[.2,.6-.16*k,.6]],mouth:.5,brow:-.3},t)}else{put(P,-1.3,0,2.7,lerp(Math.PI,Math.PI*.18,eio(pr(t,T.TENT-.1,T.TENT+.25))));pose(P,st(t,{hand:[[-.25,1.15+.1*sw(t,9),.42],[.25,1.15+.1*sw(t,9),.42]],mouth:.8,brow:.8}),t,[['bundle',0]])}}
 else if(t<T.BREATH-.35){const u=pr(t,T.PULL,T.PULL+.35);put(P,1.6+.5*eo(u),0,2.5,-2.4);const back=-.45*bump(t,T.PULL,T.PULL+1.1);pose(P,t<T.INFL?{hip:.8,lean:back-.05,hy:.9,foot:[[-.2,0,.2],[.2,0,-.2]],hand:[[-.1,1.0-.1*u,.45-.35*u],[.14,1.05-.1*u,.4-.35*u]],mouth:.8,brow:.7}:run(t,12,{hand:[[-.4,1.75,.1],[.4,1.75,.1]],lean:0,hy:.9}),t);if(t<T.INFL){const h=P.r.localToWorld(V(0,1,.2));for(let i=0;i<14;i++){const q=h.clone().lerp(V(.7,.3,.9),i/14);grit.put(q,Q0,_s.set(.06,.03,.06),0xffd23f)}}}
 else if(t<T.YET+.55){put(P,.1,.03,-.15,.25);const b=sn(pr(t,T.BREATH-.1,T.YET-.1)*Math.PI);const y=t>T.YET-.05;pose(P,sit(t,{hip:.33+.05*b,lean:-.05-.16*b,mouth:y?.1:.3+.6*b,brow:y?-.8:.6,hp:-.25*b,hy:y?.7*sn((t-T.YET)*7):0,blink:b>.55?1:undefined,hand:y?undefined:[[-.3+.0,.45,.3],[.12,.72+.05*b,.22]].map(a=>a)}),t,[],false);if(!P)return}
 else if(t<T.COLD-.15){const back=t>T.NOSUN-.15;if(!back){put(P,1.9,0,1.6,Math.PI*.98);pose(P,st(t,{lean:-.2*pr(t,T.HORZ,T.DUST+.6),hand:[[-.35,1.2+.3*pr(t,T.HORZ,T.DUST),.2],[.35,1.2+.3*pr(t,T.HORZ,T.DUST),.2]],foot:[[-.15,0,-.1*sn(t*9)],[.15,0,.1*sn(t*9)]],hy:.6}),t)}else{put(P,2.0,0,1.9,2.2);pose(P,run(t,12,{lean:.45,hand:[[-.1,1.4,.35],[.15,1.45,.35]],brow:-.8}),t);P.r.position.x-=.8*pr(t,T.NOSUN,T.COLD)}}
 else if(t<T.CRAWL-.15){put(P,.1,.03,-.15,.2+.015*sn(t*60));pose(P,sit(t,{hip:.3,lean:.2+.01*sn(t*70),foot:[[-.12,0,.36],[.12,0,.36]],hand:[[.14+.01*sn(t*63),.66,.2],[-.14+.01*sn(t*57),.6,.22]],mouth:.25+.2*sw(t,30),brow:.8,hp:.1,hr:.03*sn(t*55)}),t,[],false);for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;puff(.2+u*.4,.92+u*.22,.32+u*.15,.055*sn(Math.PI*u),0xe4f2ff)}for(let i=0;i<170;i++){const a=(hash(i)-.5)*3.4+Math.PI+.2,y=hash(i*3)*1.6;const r=1.98*Math.sqrt(Math.max(0,1-Math.pow(y/1.95,2)));puff(sn(a)*r,y,Math.cos(a)*r,.02+.045*Math.pow(hash(i*7),2),0xe8f6ff)}}
 else if(t<T.WIPE-.2){const u=pr(t,T.CRAWL-.15,T.WIPE-.2);put(P,lerp(2.0,3.1,u),-.12,2.0,1.45);const p=t*9;P.r.rotation.x=0;pose(P,{hip:.5,lean:1.1,foot:[[-.14,0,-.45+.15*sn(p)],[.14,0,-.45-.15*sn(p)]],hand:[[-.2,.14,.75+.18*sn(p)],[.2,.14,.75-.18*sn(p)]],hp:-.7,hy:-.3,mouth:.5,brow:-.7},t)}
 else if(t<T.RIP-.2){const wp=pr(t,T.WIPE-.15,T.LIGHT-.05);const lit=t>T.LIGHT-.05;const px=lerp(2.95,4.35,wp);put(P,px,0,1.45,lit?.35:Math.PI);pose(P,lit?st(t,{hip:.88+.12*sw(t-T.LIGHT,7),foot:[[-.15,.13*sw(t-T.LIGHT,7),0],[.15,.13*sw(t-T.LIGHT,7),0]],hand:[[-.42,1.85,.1],[.42,1.85,.1]],mouth:1,brow:.8}):{hip:.8,lean:.4,hand:[[-.2+.24*sn(t*15),.98,.62],[.2+.24*sn(t*15),1.05,.66]],mouth:.4,brow:-.6,hy:-.5},t);if(lit)P.r.position.y=.12*sw(t-T.LIGHT,7)}
 else if(t<T.STRIP-.25){const u=pr(t,T.RIP-.2,T.STRIP-.25);put(P,1.25,0,2.15,Math.PI+.35);const k=sn(t*18);const alt=u>.55;pose(P,{hip:.8,lean:.3,hand:[[-.24,alt?.6:1.3+.03*k,.52],[.26,alt?1.5:.9+.03*k,.5]],foot:[[-.2,0,-.25],[.2,0,.05]],mouth:.9,brow:.8,hy:-.8+.3*sn(t*8)},t);
  for(let j=0;j<4;j++){const a=[.1,.75,1.2,-.35][j],y=[1.25,.8,1.5,.9][j];if(u<j*.2)continue;const n=V(sn(a),.35,Math.cos(a)).normalize();const r=2.08*Math.sqrt(1-Math.pow(y/2,2));for(let i=0;i<9;i++){const q=(t*2.4+hash(i+j*9))%1,w=.5*q;puff(sn(a)*r+n.x*q*1.5+(hash(i*3+j)-.5)*w,y+n.y*q*1.5+(hash(i*5+j)-.5)*w,Math.cos(a)*r+n.z*q*1.5+(hash(i*7+j)-.5)*w,.03+.32*q*(1-q),0xffffff)}}}
 else if(t<T.BUILD-.05){const Q1=V(-2.4,0,-.7);put(P,Q1.x,0,Q1.z,-2.35);const k=sw(t,8);pose(P,{hip:.84,lean:.12-.3*k,hand:[[-.15,1.25,.45-.2*k],[.18,1.35+.12*k,.45-.2*k]],foot:[[-.2,0,-.2],[.2,0,.1]],mouth:.6,brow:-.6,hy:.7},t,[['wrench',1,.9]])}
 else if(t<T.STRONG-.1){put(P,2.1,0,3.35,Math.PI+.35);const k=sw(t,9);pose(P,{hip:.86,lean:.1,hand:[[-.2,1.2,.45],[.22,1.3+.4*k,.4]],mouth:.4,brow:.2,hy:-.7},t,[['wrench',1,.7]]);if(k>.85)for(let i=0;i<6;i++)fl(1.95+sn(i)*.2,1.35+Math.cos(i*2)*.2,2.95,.03,0xffe27a)}
 else if(t<T.TWO-.1){put(P,2.35,0,3.3,t<T.PRETTY-.05?Math.PI+.4:.5);pose(P,t<T.PRETTY-.05?{hip:.87,lean:.08,hand:[[-.27,.7,.05],[.2,1.35,.36+.12*sw(t,9)]],mouth:.2,brow:.3,hy:-.9}:st(t,{hand:[[-.33,.86,.02],[.33,.86,.02]],lean:-.1,mouth:.3,brow:.5,blink:t>T.PRETTY+.25&&t<T.PRETTY+.7?1:0}),t)}
 else if(t<T.BAM+.05){put(P,.5,.08,-.85,-.9);P.r.rotation.y=-.75;pose(P,{hip:.52,lean:-.35,foot:[[-.1,.8,.82],[.12,.83,.84]],hand:[[-.3,.75,-.1],[.18,.95+.1*sw(t,2.5),.26]],mouth:.15+.2*sw(t,2.5),brow:t>T.BAM-.6?.9:.3,hy:t>T.BAM-.6?.7:.35,hp:t>T.BAM-.6?-.35:0,blink:t<T.BAM-.65?.55:0},t,[['mug',1]],false)}
 else if(t<T.PLUG){ // держится за столб, тело летит к дыре
  const grip=V(.98,1.15,.5),dir=grip.clone().sub(HOLE).normalize();const u=pr(t,T.BAM+.05,T.BAM+.4);const q=new THREE.Quaternion().setFromUnitVectors(UP,dir);const roll=new THREE.Quaternion().setFromAxisAngle(UP,1.0+.12*sn(t*9));q.multiply(roll);P.r.visible=true;P.r.quaternion.copy(q);P.r.position.copy(grip).addScaledVector(dir,-1.93);P.r.position.y+=.06*sn(t*13);
  const p=t*13;pose(P,{hip:.88,hand:[[-.07,1.9,.05],[.07,1.96,.05]],foot:[[-.14,.05+.1*sn(p),.15*sn(p)],[.14,.05-.1*sn(p),-.15*sn(p)]],mouth:1,brow:.9,hp:-.25},t)}
 else if(t<T.UPP-.15){const q=pr(t,T.PLUG,T.TABLE+.1);const h=V(HD.x,0,HD.z).normalize();const yaw=azOf(h);const tp=tbl.position.clone().addScaledVector(h,-.75);if(t<T.TABLE+.75){put(P,lerp(.3,h.x*2.05,eio(q)),0,lerp(.5,h.z*2.05,eio(q)),yaw);const p=t*13;pose(P,{hip:.76,lean:.35,foot:[[-.18,.04,-.25+.2*sn(p)*(q<1)],[.18,.04,-.05-.2*sn(p)*(q<1)]],hand:[[-.35,1.15,.55],[.35,1.15,.55]],mouth:.7,brow:-.8,hy:.9},t)}else{put(P,h.x*2.2,0,h.z*2.2,yaw+Math.PI);pose(P,{hip:.74,lean:-.22,foot:[[-.2,0,.3],[.2,0,.25]],hand:[[-.4,1.1,-.15],[.12,1.42,.17]],mouth:.6*sw(t,6),brow:.7,hp:-.1},t)}}
 else{put(P,2.9,0,4.0,.4);const u=pr(t,T.NOT,T.NOT+.3);pose(P,st(t,{hip:.8,lean:-.1,foot:[[-.2,0,.12*sn(t*10)],[.2,0,-.12*sn(t*10)]],hand:u<1&&t<T.NOT?[[-.2,1.55,.3],[.2,1.6,.3]]:[[-.27,.7,.05],[.27,1.0-.3*sw(t,6),.42]],hp:t<T.NOT?-.35:.3,hy:t<T.NOT?.5*sn(t*4):0,mouth:.6,brow:t<T.NOT?.8:-.6}),t)}
}

function shaft(t){const d=depthAt(t);const p=plugG.attributes.position,u=plugG.attributes.uv;for(let i=0;i<4;i++){const top=i<2;p.setY(i,top?-d:-DEEP);u.setXY(i,(p.getX(i)+15)/15,top?1-d/DEEP:0)}p.needsUpdate=u.needsUpdate=true;plugG.computeBoundingSphere();plugTop.position.y=-d-.05;plugTop.material=d>23?M.ice:M.shaft;
 lampsU.forEach((l,i)=>l.visible=-l.position.y<d-1);const hit=t>=T.ICE-.05;const j=hit?0:.015*sn(t*70);RIG.position.set(j,-d+.55,0);AUG.rotation.y=hit?0:t*22;RIG.visible=true;
 put(HERO,j,-d+.55+.34,-.32,0);const day=t<T.DOWN+.1;
 if(!hit)pose(HERO,{hip:.8+.012*sn(t*66),lean:.12,foot:[[-.3,.02,.1],[.3,.02,.1]],hand:[[-.5,.79,.24],[.5,.79,.24]],mouth:t>T.NIGHT?.2:.6,brow:t>T.NIGHT?.2:-.4,hr:t>T.NIGHT?.12*sn(t*3):.02*sn(t*50),blink:t>T.NIGHT&&t<T.FIND?.5:undefined},t);
 else pose(HERO,{hip:.84,lean:-.05,foot:[[-.3,.02,.1],[.3,.02,.1]],hand:[[-.42,1.55+.06*sn(t*9),.2],[.42,1.55-.06*sn(t*9),.2]],mouth:1,brow:.9,hp:.1},t);
 if(!hit)for(let i=0;i<34;i++){const q=(t*2.3+hash(i))%1;const a=hash(i*3)*6.28;const c=d>21?0xa6dcf0:[0xc96f40,0x9c4b2e,0x85402a][i%3];puff(sn(a)*.9*q+.0,-d+.15+q*(1.1-q)*1.8,.2+Math.cos(a)*.6*q,.05+.1*hash(i*7),c)}
 else for(let i=0;i<26;i++){const q=pr(t,T.ICE-.05,T.ICE+1.1);const a=hash(i*3)*6.28;grit.put(_p.set(sn(a)*1.2*eo(q),-d+.2+q*(1.4-q*1.2)*3*hash(i*5),.3+Math.cos(a)*.5*q),_q.setFromEuler(_e.set(i+t*5,i,0)),_s.setScalar(.1*(1-q)+.01),0xc8f2ff)}
 // ночь/день наверху — экскаваторная куча у входа
 for(let i=0;i<16;i++)puff((i%2?1:-1)*(SW+.7+hash(i)*1.3),.1+hash(i*3)*.4*pr(t,T.DOWN,T.NIGHT),.2-hash(i*7)*1.2,.45,0xb9643c)}

const plantAt=(x,y,z,h,i,t)=>{if(h<.02)return;const n=6;for(let k=0;k<n;k++){const a=k*2.4+i,yy=y+h*(.25+.75*k/n),r=h*.3*(1.1-k/n*.6),sx=sn(a)*r,cz=Math.cos(a)*r;_q.setFromEuler(_e.set(Math.cos(a)*.5,0,-sn(a)*.5+.05*sn(t*2+i)));leaves.put(_p.set(x+sx,yy,z+cz),_q,_s.set(h*.2,h*.06,h*.2),k%2?0x4fae3c:0x79cc52)}leaves.put(_p.set(x,y+h*.45,z),Q0,_s.set(.025,h*.5,.025),0x3d8f35);if(h>.7)leaves.put(_p.set(x,y+h*1.05,z),Q0,_s.setScalar(.06),0xf2ecff)};
function room(t){const P=HERO;const yr=t>=T.YEAR-.1;chunk.visible=t<T.OXY+.6;const mel=pr(t,T.ICE2,T.OXY);chunk.scale.set(.42*(1-mel*.7),.4*(1-mel*.7),.38*(1-mel*.7));chunk.position.y=1.95-mel*.25;chunk.rotation.y=t;tW.scale.y=.05+1.15*pr(t,T.ICE2+.3,T.WATER+.4);tO.scale.y=.05+1.15*pr(t,T.WATER+.4,T.OXY+.7);
 if(t<T.FOOD-.3){for(let i=0;i<26;i++){const q=(t*1.3+hash(i))%1;const o=i%2;const L=(o?tO:tW).scale.y;puff(-2.5+(o?1.0:.2)+(hash(i*3)-.5)*.35,.4+q*L,-1.1+.27,.035,0xffffff)}for(let i=0;i<8;i++){const q=(t*2+i/8)%1;puff(-3.25,1.5-q*.2,-.75,.03,0x9fe0ff)}
  put(P,-1.75,0,.25,.1);const ox=t>T.OXY-.15;const b=ox?sn(pr(t,T.OXY-.1,T.FOOD-.35)*Math.PI):0;if(ox)pose(P,st(t,{lean:-.18*b,hp:-.35*b,hand:[[-.55,1.35*b+.6*(1-b),.0],[.55,1.35*b+.6*(1-b),.0]],mouth:.3+.6*b,brow:.8,blink:b>.4?1:0}),t,[],false);else{const k=pr(t,T.WATER-.1,T.WATER+.5);P.r.rotation.y=lerp(-.7,.1,k);pose(P,st(t,{hand:[[-.27,.9,.3],[.2,lerp(1.15,1.52,k),.32]],hp:-.15*k,mouth:.6,brow:.7,hr:.05*sn(t*6)}),t,[['mug',1,-.6*k]],false)}return}
 // еда и картошка
 const PX=1.1,PZ=-.5;grow.visible=t>T.PLANT;
 if(t<T.PLANT-.15){put(P,2.75,0,-.3,-.15);const k=pr(t,T.CAN-.1,T.CAN+.25);pose(P,st(t,{hand:[[-.27,.95,.2],[.22,1.3+.06*sw(t,9)*k,.42]],hp:.12,hr:.15*k,mouth:.2+.3*k,brow:.9*k-.4,hy:.25}),t,[['can',1,k*2.7]],false);if(k>=1){const q=pr(t,T.CAN+.3,T.CAN+.75);puff(2.92,1.15-q*1.1,.12,.02,0xd8402f)}}
 else if(t<T.WEEK-.1){put(P,PX,0,PZ-.98,0);const k=pr(t,T.POT-.2,T.POT+.35);const pat=t>T.POT+.35;pose(P,{hip:.82,lean:.5,hand:pat?[[-.16,.66+.1*sw(t,9),.85],[.16,.66+.1*sw(t+.17,9),.85]]:[[-.2,.75,.7],[.08,lerp(1.15,.6,k),lerp(.45,.85,k)]],mouth:.15,brow:pat?.2:.7,hp:.05},t,pat?[]:[['potato',1]],false)}
 else if(t<T.YEAR-.1){const sp=t>T.SPROUT-.05;const mo=t>T.MONTH-.05;put(P,PX+.0,0,PZ-.95,0);const h=.36*eback(pr(t,T.SPROUT-.05,T.SPROUT+.3));plantAt(PX,.52,PZ+.15,h,2,t);if(!sp){puff(PX,.53,PZ+.15,.12,0x5a3322);pose(P,mo?{hip:.62,lean:.45,hand:[[-.13,.98,.62],[.13,.98,.62]],foot:[[-.15,0,-.05],[.15,0,-.05]],hp:.15,hr:.12*sn(t*2),brow:.1,blink:.55,mouth:.05}:{hip:.68,lean:.5,hand:[[-.4,.72,.6],[.4,.72,.6]],foot:[[-.15,0,-.05],[.15,0,-.05]],hp:-.05,brow:.7,mouth:.1,blink:0},t,[],false)}
  else{const j=sw(t-T.SPROUT,8);P.r.position.y=.16*j;pose(P,{hip:.88,lean:.05,hand:[[-.4,1.8,.15],[.4,1.8,.15]],foot:[[-.15,.05,0],[.15,.05,0]],mouth:1,brow:.9,hp:.15},t,[],false);for(let i=0;i<12;i++){const q=pr(t,T.SPROUT,T.SPROUT+.6);fl(PX+sn(i*.52)*.7*eo(q),.75+Math.cos(i*.52)*.6*eo(q),PZ+.25,.035*(1-q),0xffe27a)}}}
 else{for(let i=0;i<74;i++){const back=i<50;const x=PX+(back?(i%17-8)*.36:(hash(i)<.5?-1:1)*(.65+hash(i*3)*1.0)),z=back?-2.1+Math.floor(i/17)*.35:PZ+.0+hash(i*5)*1.3;plantAt(x,back?0:.0,z,(back?1.5+hash(i*3)*1.1:.6+hash(i*3)*.5)*eback(pr(t,T.YEAR-.1+hash(i)*.25,T.YEAR+.3+hash(i)*.25)),i,t)}
  for(let i=0;i<150;i++){const l=Math.floor(Math.pow(hash(i),1.8)*5),a=hash(i*3)*6.28,r=(1-l/5.5)*.75*Math.sqrt(hash(i*7)),s=i%2?1:-1;const u=eback(pr(t,T.YEAR+hash(i)*.3,T.YEAR+.35+hash(i)*.3));_q.setFromEuler(_e.set(i,i*2,0));const q=.075+.03*hash(i*9);spuds.put(_p.set(PX+s*.95+sn(a)*r,.06+l*.13,PZ+1.25+Math.cos(a)*r*.6),_q,_s.set(q*u,q*1.35*u,q*u))}
  put(P,PX,0,PZ+.95,0);const k=pr(t,T.SICK-.1,T.SICK+.3);pose(P,st(t,{hand:[[-.3,.9,.1],[lerp(.2,.38,k),lerp(1.3,1.25,k),lerp(.4,.5,k)]],hy:-.65*k,hr:-.12*k,hp:-.1*k,lean:-.1*k,mouth:k?.1+.3*sw(t,8):.2,brow:-.9*k,blink:k>.5?.75:.35}),t,[['potato',1]],false)}
 PL.visible=!yr}

const fallU=t=>pr(t,T.FALL-.1,T.CRASH+.35);
function city(t,s){const night=0;TENTC.g.visible=t<T.FALL-.12;TENTC.g.position.set(-2.1,0,13.2);TENTC.g.scale.set(1.15,1.1,1.15);cutGores(TENTC,null);
 for(const c of CX){const u=eback(pr(t,c.t,c.t+.5));if(u<=0)continue;const lit=t>c.l;if(c.t>T.D2-.5&&c.d<75)burst(t,c.t,c.x,.3,c.z,9,c.s*1.7,.9,0xd98a5c,.8);
  if(c.tw){const w=c.s*.8;_p.set(c.x,-.2,c.z);_s.set(w,c.h*u,w);(lit?cTowL:cTow).put(_p,Q0,_s);cCap.put(_p.set(c.x,c.h*u-.2,c.z),Q0,_s.set(w*.5,w*.35,w*.5));if(lit)cTop.put(_p.set(c.x,c.h*u+w*.35,c.z),Q0,_s.setScalar(.3))}
  else{_q.setFromAxisAngle(UP,c.i);cBase.put(_p.set(c.x,-.2,c.z),_q,_s.set(c.s*1.04,.9*Math.min(1,u),c.s*1.04));cDome.put(_p.set(c.x,.6,c.z),_q,_s.set(c.s*u,c.s*.85*u,c.s*u));if(lit){cGlow.put(_p.set(c.x,.18,c.z),_q,_s.set(c.s*1.055,.3,c.s*1.055));cTop.put(_p.set(c.x,.6+c.s*.86,c.z),Q0,_s.setScalar(.24))}}}
 const ru=eio(pr(t,T.ROAD-.15,T.ROAD+.9));roads.forEach(r=>{r.r.visible=ru>0;r.r.position.z=8;r.a.scale.z=Math.max(.01,ru*215);r.ds.forEach((m,i)=>m.visible=-m.position.z<ru*215)});cross.forEach((m,i)=>{const u=eio(pr(t,T.ROAD+.2+i*.15,T.ROAD+.9+i*.15));m.visible=u>0;m.scale.x=Math.max(.01,u*110)});
 for(let i=0;i<70;i++){const z=6-Math.floor(i/2)*5.6,l=T.LAMPS-.1+i*.018;if(t>T.ROAD+.5){const x=(i%2?1:-1)*2.7;grit.put(_p.set(x,.9,z),Q0,_s.set(.08,1.8,.08),0x59616d);if(t>l)cTop.put(_p.set(x,1.9,z),Q0,_s.setScalar(.2))}}
 ROV.forEach((g,i)=>{const on=t>T.ROAD+.45+i*.12;g.visible=on&&t<T.FALL-.1;const dir=i%2?1:-1;const z=i%2?-75+((t-T.ROAD)*13+i*17)%78:-2-((t-T.ROAD)*13+i*15)%80;g.position.set(dir*1.15,.1+.03*sn(t*14+i),z);g.rotation.y=dir>0?0:Math.PI;if(on&&g.visible)for(let k=0;k<3;k++)puff(dir*1.15+(k-1)*.5,.25,z-dir*(1.8+k*.5),.22,0xd9966c)});
 BOT.forEach((b,i)=>{const u=eback(pr(t,T.ROBO-.15+i*.08,T.ROBO+.25+i*.08));b.g.visible=u>0&&t<T.FALL-.1;const p=(t-T.ROBO)*1.5;const side=i%2?1:-1;b.g.position.set(side*(3.7+(i>>1)*1.25),.04*sw(t+i,8),lerp(7.5,3,i/4)-p*.0+sn(t*.7+i)*.6);b.g.scale.setScalar(Math.max(.01,u*1.25));b.g.rotation.y=-side*.35+.2*sn(t*2+i);b.L[0].rotation.x=.6*sn(t*8+i);b.L[1].rotation.x=-.6*sn(t*8+i);b.h.rotation.z=.12*sn(t*5+i)});
 // корабль с Земли
 const fu=fallU(t);shipB.g.visible=t>=T.FALL-.12;const A=V(-13,34,-42),B=V(SBX,-.1,SBZ);const land=t>=T.CRASH+.35;const e=fu*fu*.35+fu*.65;shipB.g.position.copy(A).lerp(B,e);shipB.b.rotation.set(land?0:1.0*(1-fu)+.1,0,land?.09+.05*sn((t-T.CRASH)*18)*Math.exp(-(t-T.CRASH-.35)*4):.5*(1-fu));shipB.wheel.rotation.z=t>T.HELP?.25*sn(t*9):0;shipB.lampM.visible=(t*2.5)%1<.55;
 if(shipB.g.visible&&!land)for(let i=0;i<34;i++){const p=shipB.g.position.clone().lerp(A,i*.013);const k=i/34;fl(p.x+sn(t*50+i*3)*.5,p.y+1+sn(t*43+i)*.5,p.z+Math.cos(t*47+i*2)*.5-1,1.5*(1-k),i<9?0xfff0a0:i<20?0xffa52a:0xe0502a)}
 if(land){burst(t,T.CRASH+.33,SBX,.2,SBZ+.5,46,7,1.5,0xd98a5c,.7);for(let i=0;i<14;i++){const u=(t*.4+i/14)%1;puff(SBX-.6+sn(i*2)*.4-u*1.6,3.6+u*4.5,SBZ-1,.22+u*.7,_c.set(0x5a4a48).lerp(new THREE.Color(0xc8a090),u).getHex())}}
 // жертва в иллюминаторе
 if(t>T.EARTH-.3){VIC.r.visible=true;shipB.b.updateMatrixWorld(true);const j=.02*sn(t*11);const wp=shipB.b.localToWorld(V(j,shipB.wy-1.60,FZ-.02));VIC.r.position.copy(wp);VIC.r.quaternion.copy(shipB.b.getWorldQuaternion(new THREE.Quaternion()));const tk=t>T.HELP-.05&&t<T.END;pose(VIC,{hip:.88,hand:[[-.2,.9,-.2],[.2,.9,-.2]],mouth:tk?.35+.65*sw(t,9):.3,brow:1,hr:.1*sn(t*3),hy:.15*sn(t*2.3),hp:-.02,blink:0},t,[],false);VIC.pack.visible=false;[VIC.torso,VIC.belly,VIC.belt,...VIC.arm.flatMap(a=>[a.u,a.l,a.h]),...VIC.leg.flatMap(a=>[a.u,a.l,a.f]),...VIC.bands].forEach(m=>m.visible=false);VIC.head.children.forEach(c=>{if(c.geometry&&c.geometry.type=='TorusGeometry')c.visible=false});VIC.head.scale.setScalar(1.18)}
 // герой
 const P=HERO;const door=V(SBX,0,SBZ+FZ+.75);
 if(t<T.CONG-.1){P.r.visible=false}else if(t<0){put(P,1.55,0,12.6,Math.PI-.25);const k=sw(t,5);pose(P,st(t,{hip:.88+.03*k,hand:[[-.4,1.35+.35*k,.35],[.4,1.35+.35*sw(t+.3,5),.35]],hy:-.3+.3*sn(t*2),mouth:.6,brow:.7}),t)}
 else if(t<T.FALL-.12){put(P,.75,0,13.4,-.05);const k=sw(t-T.CONG,6);P.r.position.y=.14*k*(t<T.CITY+1);pose(P,{hip:.88,lean:-.05,hand:[[-.45,1.82,.1],[.45,1.82,.1]],foot:[[-.17,.03,0],[.17,.03,0]],mouth:.9,brow:.8},t)}
 else if(t<T.EARTH-.35){put(P,-1.5,0,15.6,2.45);const l=pr(t,T.CRASH+.2,T.CRASH+.45);pose(P,{hip:.88-.2*bump(t,T.CRASH+.3,T.CRASH+.9),lean:-.2-.15*l,hand:[[-.25,1.45,.3],[.25,1.5,.3]],foot:[[-.18,0,.1],[.18,0,-.1]],mouth:.9,brow:.9,hp:land?0:-.3,hy:.3},t)}
 else if(t<T.RADIO-.35){const u=eio(pr(t,T.EARTH-.35,T.RESC+.2));const x=lerp(-3.4,door.x-1.55,u),z=lerp(17.5,door.z+.75,u);put(P,x,0,z,u<1?2.35:.75);const k=sw(t,8);if(u<1)pose(P,run(t,13,{hand:[[-.4,1.7,.1],[.4,1.7,.1]]}),t);else{P.r.position.y=.12*k;pose(P,{hip:.88,hand:[[-.42+.12*sn(t*12),1.82,.1],[.42+.12*sn(t*12),1.82,.1]],foot:[[-.15,.04,0],[.15,.04,0]],mouth:1,brow:.8,lean:-.05},t)}}
 else if(t<T.HELP-.2){put(P,door.x-1.55,0,door.z+.75,.75);pose(P,st(t,{hand:[[-.27,.7,.05],[.27,1.5,.1]],hr:-.22,mouth:.05,brow:.4,hy:.12*sn(t*3),blink:0}),t)}
 else if(t<T.JAM-.1){put(P,door.x+1.0,0,door.z+.35,Math.PI-.5);pose(P,st(t,{lean:.15,hand:[[-.3,.85,.05],[.3,.85,.05]],mouth:.1,brow:.8}),t)}
 else{const a=T.END+.35,b=T.END+1.5;put(P,door.x+1.05,0,door.z+.85,lerp(-2.3,.12,eio(pr(t,T.END+.1,T.END+.5))));const sg=bump(t,a,b),up=eback(pr(t,b-.1,b+.35));if(t<T.END+.1)pose(P,st(t,{hand:[[-.3,.75,.05],[.3,.8,.05]],mouth:.1,brow:.6,hy:.3}),t);else{const w=t>b+.9?.5:0;pose(P,st(t,{hip:.88-.05*sg,lean:.12*sg-.04,hp:.25*sg,hand:[[-.36,lerp(.7,1.32,up),lerp(.1,.36,up)],[.38,lerp(.7,1.12,up),lerp(.1,.3,up)]],mouth:.55*sg+.12,brow:-.35*sg+.4*up,hr:.12*up,blink:sg>.5?1:undefined}),t,up>0?[['potato',0],['crowbar',1,.15,.12]]:[])}}
}

// ---------- шоты: p — точка внимания (или функция), az 0 = с +z, 90 = с +x ----------
const SH=[];const sh=(a,b,o)=>{if(b>a+.04)SH.push(Object.assign({a,b},o))};
const heroP=(dy=.95)=>()=>HERO.r.position.clone().add(V(0,dy,0)),headP=(dy=0)=>()=>HERO.head.getWorldPosition(new THREE.Vector3()).add(V(0,dy,0));
const doorA=[-4.5,1.15,-.25];
sh(0,T.AND-.1,{set:'A',env:'day',p:[doorA,doorA],az:[62,48],el:[8,8],d:[6.6,5.9]});
sh(T.AND-.1,T.ALONE-.1,{set:'A',env:'day',f:headP(-.05),az:[95,88],el:[2,4],d:[2.6,2.3],close:1});
sh(T.ALONE-.1,T.CRATE-.75,{set:'A',env:'day',p:[[-4.5,1.6,-1],[-4.2,3,-1]],az:[30,24],el:[10,20],d:[13,34],o:1});
sh(T.CRATE-.75,T.PULL-.05,{set:'A',env:'day',p:[[-1.4,.95,2.2],[-1.3,1.0,2.4]],az:[112,62],el:[10,8],d:[6.2,6.4]});
sh(T.PULL-.05,T.BREATH-.35,{set:'A',env:'day',p:[[.8,.9,1.2],[.7,1.0,1.0]],az:[18,28],el:[12,14],d:[10.5,11.5]});
sh(T.BREATH-.35,T.YET+.55,{set:'A',env:'day',cut:15,p:[[.1,.75,0],[.1,.8,0]],az:[12,18],el:[8,6],d:[6.2,4.9]});
sh(T.YET+.55,T.NOSUN-.15,{set:'A',env:'day',env2:'storm',ek:[T.DUST-.2,T.NOSUN+.3],p:[[1.2,2.0,0],[1.2,1.6,0]],az:[12,6],el:[5,5],d:[15,13]});
sh(T.NOSUN-.15,T.COLD-.15,{set:'A',env:'storm',p:[[2.5,.95,1.0],[2.3,.95,1.0]],az:[25,32],el:[12,14],d:[10.4,9.8]});
sh(T.COLD-.15,T.CRAWL-.15,{set:'A',env:'cold',cut:10,p:[[.1,.7,0],[.1,.72,0]],az:[8,16],el:[7,6],d:[5.2,4.2]});
sh(T.CRAWL-.15,T.WIPE-.2,{set:'A',env:'storm',p:[[2.6,.55,2.0],[3.3,.6,2.0]],az:[38,30],el:[9,10],d:[5.8,5.8]});
sh(T.WIPE-.2,T.RIP-.2,{set:'A',env:'storm',env2:'day',ek:[T.LIGHT-.12,T.LIGHT+.25],p:[[3.6,1.0,.9],[3.9,1.15,.9]],az:[62,38],el:[16,12],d:[6.8,7.4]});
sh(T.RIP-.2,T.STRIP-.25,{set:'A',env:'day',p:[[.6,1.05,1.2],[.6,1.05,1.2]],az:[52,40],el:[8,8],d:[8.4,7.8]});
sh(T.STRIP-.25,T.BUILD-.05,{set:'A',env:'day',p:[[-3.3,1.5,-1.6],[-3.1,1.5,-1.4]],az:[40,30],el:[8,10],d:[11,11.5]});
sh(T.BUILD-.05,T.STRONG-.1,{set:'A',env:'day',p:[[.2,1.7,0],[.2,1.7,0]],az:[22,42],el:[14,18],d:[18.5,19]});
sh(T.STRONG-.1,T.TWO-.1,{set:'A',env:'day',p:[[1.9,1.2,2.8],[1.5,1.4,2.4]],az:[60,42],el:[7,8],d:[6.6,9.5]});
sh(T.TWO-.1,T.BAM-.95,{set:'A',env:'day',cut:20,p:[[.0,.95,-.6],[.0,.95,-.6]],az:[-2,8],el:[10,9],d:[7.0,6.4]});
sh(T.BAM-.95,T.BAM+.42,{set:'A',env:'day',p:[[-.8,3.0,0],[-.6,2.4,0]],az:[-68,-74],el:[8,8],d:[22,18]});
sh(T.BAM+.42,T.PLUG,{set:'A',env:'day',cut:20,p:[[-.05,1.3,-.8],[-.05,1.3,-.8]],az:[24,14],el:[10,10],d:[9.0,8.4]});
sh(T.PLUG,T.UPP-.15,{set:'A',env:'day',cut:20,p:[[-.4,1.25,-1.2],[-.95,1.25,-1.9]],az:[34,26],el:[9,7],d:[8.4,6.6]});
sh(T.UPP-.15,T.SO-.15,{set:'A',env:'day',p:[[1.6,2.2,2.5],[1.6,2.2,2.5]],az:[16,10],el:[4,5],d:[13,12]});
const rigP=(dy,dx=0)=>()=>V(dx,HERO.r.position.y+dy,0);
sh(T.SO-.15,T.NIGHT-.1,{set:'U',env:'day',f:rigP(.5),az:[-20,-12],el:[16,8],d:[12.5,11]});
sh(T.NIGHT-.1,T.ICE-.05,{set:'U',env:'pit',f:rigP(.5),az:[12,18],el:[7,5],d:[11,9.5]});
sh(T.ICE-.05,T.ICE2-.2,{set:'U',env:'pit',f:rigP(.55),az:[8,-6],el:[5,4],d:[7,10.5]});
sh(T.ICE2-.2,T.FOOD-.3,{set:'G',env:'room',p:[[-2.3,1.15,-.6],[-2.1,1.15,-.4]],az:[14,4],el:[7,6],d:[7.6,7.0]});
sh(T.FOOD-.3,T.PLANT-.15,{set:'G',env:'room',p:[[2.95,1.1,-.6],[2.85,1.1,-.4]],az:[-4,6],el:[6,5],d:[6.2,5.4]});
sh(T.PLANT-.15,T.WEEK-.1,{set:'G',env:'room',p:[[1.1,1.0,-.8],[1.1,1.0,-.8]],az:[24,14],el:[14,12],d:[6.2,5.4]});
sh(T.WEEK-.1,T.YEAR-.1,{set:'G',env:'room',p:[[1.1,1.0,-.7],[1.1,1.05,-.7]],az:[-6,4],el:[8,8],d:[5.6,5.2]});
sh(T.YEAR-.1,T.D2-.25,{set:'G',env:'room',p:[[1.1,1.05,.2],[1.1,1.1,.2]],az:[-8,6],el:[7,6],d:[7.4,6.2]});
sh(T.D2-.25,T.ROAD-.15,{set:'C',env:'dawn',env2:'dusk',ek:[T.D10,T.ROAD+1],p:[[0,2.4,-7],[0,3,-14]],az:[8,3],el:[13,19],d:[62,68]});
sh(T.ROAD-.15,T.LAMPS-.2,{set:'C',env:'dusk',p:[[0,1.6,3],[0,1.7,1]],az:[16,-6],el:[12,12],d:[17,19]});
sh(T.LAMPS-.2,T.CONG-.1,{set:'C',env:'dusk',env2:'night',ek:[T.LAMPS,T.HOR2+.8],p:[[0,3,-16],[0,3,-46]],az:[-6,8],el:[14,24],d:[46,86]});
sh(T.CONG-.1,T.FALL-.12,{set:'C',env:'night',p:[[-.1,1.5,13],[-.2,2.0,12]],az:[-10,8],el:[4,7],d:[9.0,13]});
sh(T.FALL-.12,T.EARTH-.35,{set:'C',env:'night',p:[[-3.2,11,4],[.9,2.6,12]],az:[-10,-6],el:[1,5],d:[34,19],ez:1});
sh(T.EARTH-.35,T.RADIO-.35,{set:'C',env:'dawn',p:[[.9,1.7,13.2],[1.6,1.7,13.2]],az:[-22,-10],el:[6,6],d:[14,11]});
sh(T.RADIO-.35,T.HELP-.2,{set:'C',env:'dawn',f:headP(-.12),az:[42,34],el:[2,3],d:[2.9,2.5],close:1});
sh(T.HELP-.2,T.JAM-.1,{set:'C',env:'dawn',p:[[SBX-.12,1.5,SBZ+FZ],[SBX-.12,1.5,SBZ+FZ]],az:[-10,2],el:[2,1],d:[3.3,2.3],close:1});
sh(T.JAM-.1,TOTAL+1,{set:'C',env:'dawn',p:[[SBX+.6,1.2,SBZ+FZ+.4],[SBX+.75,1.2,SBZ+FZ+.6]],az:[18,8],el:[6,5],d:[7.4,6.5]});
function shotAt(t){return SH.find(s=>t>=s.a&&t<s.b)||SH[SH.length-1]}
let LOOK=V(0,0,0);
function camFor(t,s){const u=pr(t,s.a,s.b),e=s.ez?eio(pr(t,s.a+.35,T.CRASH+.4)):u*u*(3-2*u);const L=a=>lerp(a[0],a[1],e);setEnv(s.env,s.env2,s.ek?pr(t,...s.ek):0);const az=L(s.az)*Math.PI/180,el=L(s.el)*Math.PI/180,d=L(s.d);S.updateMatrixWorld(true);
 const Tg=s.f?s.f():V(...s.p[0]).lerp(V(...s.p[1]),e);LOOK.copy(Tg);const P=Tg.clone().add(V(sn(az)*Math.cos(el),sn(el),Math.cos(az)*Math.cos(el)).multiplyScalar(d));if(TER.visible)P.y=Math.max(P.y,gH(P.x,P.z)+.35);cam.position.copy(P);cam.position.x+=sn(t*1.3)*.004*d;cam.position.y+=sn(t*1.7)*.003*d;
 const Lk=Tg.clone();Lk.y+=d*Math.tan(20*Math.PI/180)*.13;cam.lookAt(Lk);
 const shake=(t0,du,a0)=>{if(t>=t0&&t<t0+du){const a=(1-pr(t,t0,t0+du))*a0*d*.1;cam.position.y+=sn(t*90)*a;cam.position.x+=sn(t*71)*a}};
 shake(T.INFL-.3,.4,.05);shake(T.NOSUN-.15,4,.012);shake(T.BAM,.8,.22);shake(T.TABLE+.1,.35,.09);shake(T.ICE-.05,.4,.08);shake(T.CRASH+.33,.8,.2);if(s.set=='U'&&t<T.ICE){cam.position.x+=sn(t*67)*.012}if(t>T.UPP)for(let k=0;k<6;k++)if(s.set=='A')shake(T.UPP+.5+k*.27,.25,.05)}

// ---------- оверлей ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('кислорода заклинило марсе один палатка рывок пыли шестьдесят свет купол бам метеорит дыру вниз лёд вода кислород банка картошку росток город корабль помогите'.split(' '));
const {caption,drawTag,badge,bar}=AK.overlay({g2,W,H,FS,WORDS,KEY});
const TAGS=[['КУПОЛ',T.DOME+.9,T.STRONG-.12,()=>V(.6,3.4,.6)],['ДЫРА',T.AIR-.1,T.PLUG-.05,()=>HOLE.clone()],['ЛЁД',T.ICE+.15,T.ICE2-.25,()=>V(1.9,-23.9,1)],
 ['ВОДА',T.WATER-.1,T.FOOD-.35,()=>V(-2.3,1.1,-.8)],['КИСЛОРОД',T.OXY,T.FOOD-.35,()=>V(-1.5,1.55,-.8)],['ТВОЯ ПАЛАТКА',T.CONG+.7,T.CITY+.7,()=>V(-2.1,1.15,13.2)]];
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const BADGES=[[t=>'O2  '+mmss(2400-t*1.0+.99),.0,T.CRATE-.8,'#e0402f'],[()=>'−60 °C',T.COLD+.1,T.CRAWL-.2,'#3a7fd0'],[t=>'ДЕНЬ '+Math.round(t<T.MONTH?lerp(1,7,pr(t,T.WEEK-.05,T.WEEK+.6)):lerp(8,30,pr(t,T.MONTH,T.MONTH+.8))),T.WEEK-.1,T.SPROUT-.08,'#ffc83a','#121a24'],[()=>'ГОД СПУСТЯ',T.YEAR,T.SICK+.9,'#3fae5a'],[t=>'O2  '+mmss(2400-(t-T.HELP)+.99),T.HELP-.1,TOTAL,'#e0402f']];
function overlay(t){g2.drawImage(R.domElement,0,0);for(const [f,a,b,bg,fg] of BADGES)if(t>=a&&t<b){const u=a<=0?1:pr(t,a,a+.22);badge(f(t),W*.5,H*.3,u*(1-pr(t,b-.12,b)),bg,fg||'#fff',62)}
 if(t>T.BATT-.3&&t<T.COLD-.15){const v=lerp(.6,.05,pr(t,T.BATT-.2,T.COLD-.2));bar('БАТАРЕЯ',v,1,Math.round(v*100)+'%')}if(t>T.WIPE&&t<T.RIP-.2){const v=lerp(.04,1,eo(pr(t,T.LIGHT-.1,T.LIGHT+.6)));bar('БАТАРЕЯ',v,1,Math.round(v*100)+'%')}
 if(t>T.DOWN&&t<T.ICE2-.25){const d=Math.round(depthAt(t)*5);badge('ГЛУБИНА '+d+' М',W*.5,H*.86,1,'#2a2d35','#ffd23f',52)}
 if(t>T.D2&&t<T.CONG-.1){let n=CX.filter(c=>t>c.t+.1).length;if(t<T.D10+.05)n=Math.min(n,t<T.D2+.75?2:9);else if(t<T.ROAD-.2)n=10; // счётчик совпадает со словами «второй», «десятый»
 badge('КУПОЛОВ: '+n,W*.5,H*.3,pr(t,T.D2,T.D2+.2),'#ffd23f','#121a24',56)}
 for(const [x,a,b,f] of TAGS){if(t<a||t>=b)continue;const A=f();_v.copy(A).project(cam);if(_v.z>1)continue;drawTag(x,cl((_v.x+1)/2*W,40*FS,W-40*FS),cl((1-_v.y)/2*H,H*.4,H*.93),pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}caption(t)}
window.renderAt=t=>{const s=update(t);camFor(t,s);sky.position.copy(cam.position);const wide=s.set=='C'&&s.d[0]>30;const k=wide?70:s.d[0]>12?16:9;const tg=LOOK;sunL.position.copy(tg).addScaledVector(SUN,90);sunL.target.position.copy(tg);const sc=sunL.shadow.camera;sc.left=sc.bottom=-k;sc.right=sc.top=k;sc.near=1;sc.far=220;sc.updateProjectionMatrix();sunL.castShadow=s.env!='storm';
 const U=post.uniforms;U.time.value=t;U.fade.value=pr(t,TOTAL-.7,TOTAL);let f=0;if(t>=T.BAM&&t<T.BAM+.2)f=.85*(1-pr(t,T.BAM,T.BAM+.2));if(t>=T.LIGHT-.05&&t<T.LIGHT+.3)f=.55*(1-pr(t,T.LIGHT-.05,T.LIGHT+.3));if(t>=T.CRASH+.33&&t<T.CRASH+.5)f=.6*(1-pr(t,T.CRASH+.33,T.CRASH+.5));U.flash.value=f;U.flashCol.value.set(1,.96,.86);
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=update(t);camFor(t,s);S.updateMatrixWorld(true);return {tg:s.set,close:!!s.close,hero:HERO.r.visible?bboxNDC(HERO.r,cam):null}};
window.T=T;console.log('T '+JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(2)])))+' TOTAL '+TOTAL.toFixed(1));document.fonts.load('80px Russo').then(()=>{window.ready=true});
