// «До ядерной войны год»: разрез земли под домом, бункер строится на глазах. Three.js, тун + чернила (lib/kit3d.js).
// Мир: плоскость среза z=0, земля и комнаты уходят в -z, камера смотрит с +z. Уровень земли y=0, пол бункера y=FL.
import * as THREE from 'three';
import {setRoot,cl,pr,lerp,eo,eio,ei,eback,bump,hash,V,UP,_p,_q,_e,_s,_v,_c,Q0,ctex,toon,basic,DS,mesh,grp,box,rbox,SPH,SPHs,DOD,CYL,CYLc,CONE,setSeg,shadowAll,
        makeEye,makePerson,posePerson,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
const Q=new URLSearchParams(location.search);const W=+(Q.get('w')||540),H=Math.round(W*16/9),FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const PI=Math.PI,sin=Math.sin,cos=Math.cos,ss=(t,a,b)=>eio(pr(t,a,b));

// ---------- timings ----------
const {wt,VEND}=AK.timeline(WORDS);const T={};
for(const [k,w] of [['YEAR','год'],['USP','успей'],['HVAT','хватаешь'],['DIG','копаешь'],['METR','метре'],['DZ','дзынь'],['BET','бетон'],['STR','странно'],['LAD','ладно'],['LEV','копаешь'],
 ['RAIN','ливень'],['YAMA','яма'],['BALK','балки'],['ZAL','заливаешь'],['SVER','сверху'],['RAD1','задержит'],['SNIZ','снизу'],['KROV','кровать'],['NAS','насос'],['VYK','выкачиваешь'],['SOS','прямо'],
 ['ZAKR','закрываешь'],['ZAD','задыхаешься'],['TRUB','тянешь'],['FILT','фильтр'],['DARK','света'],['PED','крутишь'],['LAMP','лампочка'],['VENT','вентилятор'],['TASH','тащишь'],['TUSH','тушёнку'],['GRE','гречку'],['NIGHT','ночью'],['HRU','хруст'],['RATS','крысы'],['OTB','отбиваешься'],['CAT','теперь'],['KOT','кот'],
 ['HIT','главная'],['RAY','радиация'],['POV','поэтому'],['BEND','делаешь'],['ZAST','застрянет'],['SIR','сирена'],['KOTA','хватаешь'],['JUMP','прыгаешь'],['STUCK','люк'],['BEAT','бьёшь'],['SLAM','захлопнул'],
 ['FLASH','вспышка'],['BOOM','удар'],['HOUSE','дом'],['CRK','балки'],['OUT','свет'],['PED2','крутишь'],['HOLD','держит'],['WAIT','ждёшь'],['THOU','падает'],['SIL','тишина'],['VDR','и'],['K1','тук'],['K2','тук'],['K3','тук'],['NOT','но'],['BELOW','снизу'],['GR','внучок'],['Y62','шестьдесят'],['END','кончился']])T[k]=wt(w);
const TOTAL=window.TOTAL=+(VEND+2.8).toFixed(1);window.T=T;
T.OPEN=T.BELOW+1.25;            // крышка в полу поднимается
T.REV=T.Y62-.1;                 // открывается разрез дедова бункера

// ---------- geometry of the world ----------
const FL=-3.5,CE=-1.3,XL=-3.2,XR=2.2,PA=3,PB=4.4,HA=.9,HB=2.1,ZB=-4.2,GB=-7.0; // комната, шурф справа (PA..PB), первый люк (HA..HB), дедов пол GB

// ---------- textures / materials ----------
const soilT=ctex(1024,1024,(g,w,h)=>{g.fillStyle='#9a6a42';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle=['#7d5232','#b07f52','#8a5c38','#6e4629'][i%4];g.globalAlpha=.5;g.beginPath();g.ellipse(hash(i)*w,hash(i+500)*h,6+26*hash(i+9),3+8*hash(i+5),hash(i+3)*3,0,7);g.fill()}
 g.globalAlpha=1;for(let i=0;i<46;i++){const x=60+hash(i+70)*(w-120),y=60+hash(i+90)*(h-120),r=9+22*hash(i+11);g.fillStyle=['#b9ae9f','#94897c','#cdbf9f'][i%3];g.beginPath();g.ellipse(x,y,r,r*.68,hash(i)*3,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#4b3222';g.stroke()}});
const concT=ctex(512,512,(g,w,h)=>{g.fillStyle='#aeb3b5';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.fillStyle=i%2?'rgba(255,255,255,.12)':'rgba(40,50,60,.1)';g.beginPath();g.ellipse(hash(i)*w,hash(i+40)*h,8+40*hash(i+4),6+14*hash(i+8),0,0,7);g.fill()}
 g.strokeStyle='rgba(50,58,66,.55)';g.lineWidth=4;g.strokeRect(0,0,w,h);g.fillStyle='rgba(50,58,66,.6)';for(const [x,y] of [[40,40],[w-40,40],[40,h-40],[w-40,h-40]]){g.beginPath();g.arc(x,y,8,0,7);g.fill()}});
const oldT=ctex(512,512,(g,w,h)=>{g.fillStyle='#7f8a78';g.fillRect(0,0,w,h);for(let i=0;i<110;i++){g.fillStyle=i%2?'rgba(210,220,180,.14)':'rgba(30,40,20,.16)';g.beginPath();g.ellipse(hash(i+7)*w,hash(i+47)*h,8+40*hash(i+4),6+20*hash(i+8),0,0,7);g.fill()}g.strokeStyle='rgba(30,40,30,.7)';g.lineWidth=5;for(let i=0;i<5;i++){let x=hash(i+3)*w,y=hash(i+13)*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(hash(i*5+k)-.5)*110;y+=40*hash(i*7+k);g.lineTo(x,y)}g.stroke()}});
const wallT=ctex(512,512,(g,w,h)=>{g.fillStyle='#8fc7b8';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#a3d6c8':'#84bcae';g.fillRect(i*64,0,64,h)}g.fillStyle='#f3e7b8';for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(i*64+32,j*64+(i%2?32:8),6,0,7);g.fill()}});
const paperT=ctex(512,512,(g,w,h)=>{g.fillStyle='#d8a24a';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle='#b8642e';g.beginPath();g.arc(i*64+32,j*64+32,22,0,7);g.fill();g.fillStyle='#f3d48a';g.beginPath();g.arc(i*64+32,j*64+32,11,0,7);g.fill()}});
const woodT=ctex(256,256,(g,w,h)=>{g.fillStyle='#c48a50';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=i%2?'rgba(255,220,160,.15)':'rgba(60,30,10,.12)';g.fillRect(0,i*64,w,64);g.fillStyle='#6a4022';g.fillRect(0,i*64,w,4);g.fillRect(hash(i)*w,i*64,4,64)}});
const roofT=ctex(256,256,(g,w,h)=>{g.fillStyle='#c4523c';g.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=-1;i<5;i++){g.fillStyle=hash(i*7+j)>.5?'#d6654b':'#b34632';g.beginPath();g.roundRect(i*64+(j%2)*32,j*64,60,70,14);g.fill();g.strokeStyle='#6e2218';g.lineWidth=4;g.stroke()}});
const rugT=ctex(512,320,(g,w,h)=>{g.fillStyle='#8c1f2a';g.fillRect(0,0,w,h);g.strokeStyle='#f0c766';g.lineWidth=12;g.strokeRect(22,22,w-44,h-44);g.strokeStyle='#1f2b4d';g.lineWidth=16;g.strokeRect(50,50,w-100,h-100);for(let k=0;k<3;k++){g.save();g.translate(w*(.27+.23*k),h/2);g.rotate(PI/4);g.fillStyle='#f0c766';g.fillRect(-42,-42,84,84);g.fillStyle='#1f2b4d';g.fillRect(-27,-27,54,54);g.fillStyle='#d8433b';g.fillRect(-13,-13,26,26);g.restore()}});
const txtT=(s,bg,fg,w=256,h=256,f=90)=>{const t=ctex(w,h,()=>{});const g=t.image.getContext('2d');t.userData={draw(){g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#22262c';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.fillStyle=fg;g.font=`${f}px Russo`;g.textAlign='center';g.textBaseline='middle';s.split('\n').forEach((l,i,a)=>g.fillText(l,w/2,h/2+(i-(a.length-1)/2)*f*1.05));t.needsUpdate=true}};TXT.push(t);return t};const TXT=[];
// материал с UV из мировых координат: любой масштаб коробки без растяжения, швы не видны
function wmat(map,k,layers){const m=toon({map});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vWN;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*objectNormal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vWN;').replace('#include <map_fragment>',`vec3 an=abs(normalize(vWN));vec2 wu=an.z>.5?vW.xy:(an.x>.5?vW.zy:vW.xz);vec4 tx=texture2D(map,wu*${k.toFixed(3)});
  ${layers?'float wy=vW.y+.12*sin(vW.x*1.7)+.07*sin(vW.x*4.3);tx.rgb*=wy>-.32?vec3(.52,.42,.36):wy>-1.9?vec3(1.):wy>-3.45?vec3(1.12,.86,.66):vec3(.78,.72,.80);':''}diffuseColor*=tx;`)};m.customProgramCacheKey=()=>'w'+k+layers;return m}
const M={soil:wmat(soilT,.17,true),conc:wmat(concT,.62,false),old:wmat(oldT,.4,false),wall:toon({map:wallT}),paper:wmat(paperT,.55,false),wood:wmat(woodT,.8,false),beam:toon({color:0x9b6334}),roof:toon({map:roofT}),grass:toon({color:0x79b84a}),grass2:toon({color:0x5f9c3f}),hill:toon({color:0x6fa86a}),
 iron:toon({color:0x4a525c}),ironD:toon({color:0x22272e}),steel:toon({color:0x9fb0bd}),red:toon({color:0xd8402f}),yel:toon({color:0xffc62e}),white:toon({color:0xf6f3ea}),blue:toon({color:0x3b78c9}),green:toon({color:0x4d9a55}),brown:toon({color:0x7a4a28}),mud:toon({color:0x6f4a2e}),glassB:toon({color:0x9fdcff}),
 water:toon({color:0x3fa3dc,transparent:true,opacity:.66,depthWrite:false}),waterT:toon({color:0xbfeaff}),dark:basic({color:0x120d0c}),bulb:basic({color:0xffe680}),bulbO:toon({color:0x6d6a60}),black:toon({color:0x17191d}),rat:toon({color:0x6b6470}),pink:toon({color:0xe99a9a}),cat:toon({color:0xf08a2c}),catW:toon({color:0xfff1dc}),beard:toon({color:0xf2f0ea}),hairH:toon({color:0x4a2a18}),
 ray:basic({color:0xb6ff2e}),eyeG:basic({color:0xffe14a})};

// ---------- scene ----------
const S=new THREE.Scene();const FOV=28;const cam=new THREE.PerspectiveCamera(FOV,W/H,.5,1200);S.fog=new THREE.Fog(0xffffff,60,400);setRoot(S);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},cl:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot;uniform float cl;varying vec3 vp;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(vp);vec3 c=mix(bot,top,smoothstep(-.02,.4,d.y));vec2 q=vec2(d.x/abs(d.z+.001)*9.,d.y*26.);float n=ns(q)*.6+ns(q*2.2)*.3+ns(q*4.6)*.1;c=mix(c,mix(vec3(1.),bot,.35),smoothstep(.55,.58,n)*cl*smoothstep(.03,.1,d.y));gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff1dc,2.2);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe8f2ff,0xb09a80,1.2);S.add(hemi);
const lampL=new THREE.PointLight(0xffd68a,0,11,1.1);lampL.position.set(-.5,-1.85,-1.1);S.add(lampL);
const grL=new THREE.PointLight(0xffb45a,0,12,1.1);grL.position.set(.4,-4.6,-1.4);S.add(grL);

// ---------- earth: коробки вокруг полостей ----------
const cube=new THREE.BoxGeometry(1,1,1);
const B=(mat,x0,x1,y0,y1,z0=ZB,z1=0)=>{const m=mesh(cube,mat);m.castShadow=m.receiveShadow=true;m.S=(a,b,c,d,e=z0,f=z1)=>{const ok=b-a>.004&&d-c>.004;m.visible=ok;if(ok){m.position.set((a+b)/2,(c+d)/2,(e+f)/2);m.scale.set(b-a,d-c,f-e)}};m.S(x0,x1,y0,y1);return m};
B(M.soil,-45,XL,-3.5,0);B(M.soil,PB,45,-3.5,0);B(M.soil,-45,-4.2,-16,-3.5);B(M.soil,5.2,45,-16,-3.5);B(M.soil,-4.2,5.2,-16,GB);
B(M.soil,-45,45,-16,-.02,ZB-1.5,ZB);                                            // задняя стенка полостей
B(M.old,-4.2,5.2,FL-.4,FL,ZB,-.03);                                             // тот самый бетон: потолок деда = наш пол
const patch=B(M.soil,PA,PB,FL-.4,FL,-.03,0),covA=B(M.soil,-4.2,PA,GB,FL,-.03,0),covB=B(M.soil,PA,PB,GB,FL-.4,-.03,0),covC=B(M.soil,PB,5.2,GB,FL,-.03,0);
const dig1=B(M.soil,PA,PB,FL,0),dig2=B(M.soil,XL,PA,FL,0);
const sepU=B(M.soil,XR,PA,-1.5,0),sepL=B(M.soil,XR,PA,FL,-1.5),capL=B(M.soil,XL,HA,-1,0),capR=B(M.soil,HB,XR,-1,0),plugH=B(M.soil,HA,HB,CE,0);
const roofL=B(M.conc,XL,HA,CE,-1),roofR=B(M.conc,HB,XR,CE,-1),roofH=B(M.conc,HA,HB,CE,-1,ZB,.004),wL=B(M.conc,XL,XL+.18,FL,CE),wR=B(M.conc,XR-.18,XR,FL,CE),wBk=B(M.conc,XL,XR,FL,CE,ZB,ZB+.12),tunR=B(M.conc,XR-.18,PA+.02,-1.65,-1.5),tunBk=B(M.conc,XR,PB,FL,-1.5,ZB,ZB+.12),shW=B(M.conc,PB-.18,PB,FL,-.05),shL=B(M.conc,PA,PA+.16,-1.5,-.05);
// surface
const gnd=mesh(new THREE.PlaneGeometry(900,420),M.grass,0,-.01,ZB-210);gnd.rotation.x=-PI/2;gnd.receiveShadow=true;
const gl=box(40.5,.14,-ZB,M.grass,-24.75,.05,ZB/2),gr=box(39.5,.14,-ZB,M.grass,25.25,.05,ZB/2);gl.receiveShadow=gr.receiveShadow=true;
const hills=grp();for(let i=0;i<14;i++){const h=mesh(SPH,M.hill,(i-6.5)*34+20*hash(i),-4,-190-60*hash(i+4),hills);h.scale.set(30+22*hash(i+2),12+13*hash(i+7),20)}
const trees=grp();for(let i=0;i<16;i++){const x=(i%2?1:-1)*(9+hash(i)*22),z=-7-hash(i+5)*26,g=grp(x,0,z,trees),s=.9+.7*hash(i+3);mesh(CYL,M.brown,0,0,0,g).scale.set(.16*s,1.4*s,.16*s);for(let k=0;k<3;k++)mesh(CONE,M.grass2,0,(1+k*.85)*s,0,g).scale.set((1.25-.28*k)*s,1.5*s,(1.25-.28*k)*s)}shadowAll(trees);
const town=grp();for(let i=0;i<5;i++){const x=[-17,-24,16,23,31][i],g=grp(x,0,-17-5*hash(i),town);box(5,3,4,toon({color:[0xe8d49a,0xc9dbe8,0xe9b8a0,0xd9e0b4,0xd0c2e0][i]}),0,1.5,0,g);const r=mesh(new THREE.CylinderGeometry(0,3.9,2,4),M.red,0,4,0,g);r.rotation.y=PI/4}shadowAll(town);

// ---------- house (срез, спереди открыт): каждый кусок отдельно, чтобы его снесло ----------
const HX0=-4.5,HX1=5.5,HM=.5,HTOP=3.4,APEX=6.2;const house=grp(),frag=[];
const fr=(m)=>{m.castShadow=m.receiveShadow=true;m.userData={p:m.position.clone(),r:m.rotation.clone(),i:frag.length};frag.push(m);return m};
for(let i=0;i<8;i++)for(let j=0;j<3;j++)fr(box(1.25,HTOP/3,.16,M.wall,HX0+.625+i*1.25,HTOP/3*(j+.5)+.1,ZB+.1,house));
for(let j=0;j<3;j++)for(let k=0;k<3;k++)for(const s of[0,1])fr(box(.2,HTOP/3,1.4,M.white,s?HX1:HX0,HTOP/3*(j+.5)+.1,-.7-1.4*k,house));
for(let i=0;i<5;i++)fr(box(2,.18,4.2,M.wood,HX0+1+i*2,HTOP+.18,ZB/2,house));
{const L=Math.hypot(HX1-HM+.5,APEX-HTOP),a=Math.atan2(APEX-HTOP,HX1-HM+.5);for(const s of[-1,1])for(let k=0;k<4;k++)for(let z=0;z<2;z++){const u=(k+.5)/4;const m=fr(box(L/4,.2,2.3,M.roof,HM+s*(1-u)*(HX1-HM+.5),HTOP+.3+u*(APEX-HTOP),-1.05-2.3*z+.3,house));m.rotation.z=-s*a;m.userData.r=m.rotation.clone()}}
{const g=new THREE.Shape();g.moveTo(HX0,0);g.lineTo(HX1,0);g.lineTo(HM,APEX-HTOP);const m=fr(mesh(new THREE.ShapeGeometry(g),toon({color:0xe9cf9a,side:DS}),0,HTOP+.25,ZB+.15,house))}
fr(box(.7,1.6,.7,M.red,3.3,5.6,-2.4,house));
{const w=fr(grp(-1.9,1.9,ZB+.22,house));box(1.5,1.3,.1,M.white,0,0,0,w);box(1.25,1.05,.12,M.glassB,0,0,.02,w);box(.08,1.1,.16,M.white,0,0,.02,w);box(1.3,.08,.16,M.white,0,0,.02,w);
 const sf=fr(grp(-2.4,.12,-2.6,house));rbox(2.1,.5,.9,.1,M.blue,0,.35,0,sf);rbox(2.1,.8,.3,.1,M.blue,0,.75,-.4,sf);for(const s of[-1,1])rbox(.3,.7,.95,.1,M.blue,s*1.05,.45,0,sf);
 const tv=fr(grp(5.0,.12,-2.6,house));box(.7,.6,.9,M.brown,0,.3,0,tv);rbox(.2,.7,1.1,.05,M.black,0,1,0,tv);const pc=fr(grp(.6,2.2,ZB+.22,house));box(1.0,.8,.06,M.brown,0,0,0,pc);box(.8,.6,.08,M.yel,0,0,.01,pc);mesh(SPHs,M.red,.1,.05,.05,pc).scale.set(.2,.2,.03);
 const lp=fr(grp(.2,HTOP,-1.8,house));mesh(CYL,M.ironD,0,-.7,0,lp).scale.set(.02,.7,.02);const sh=mesh(new THREE.ConeGeometry(.38,.34,16,1,true),toon({color:0xffa93a,side:DS}),0,-.78,0,lp)}
const floorG=grp();const fA=B(M.wood,HX0,HA,0,.14),fH1=B(M.wood,HA,HB,0,.14),fC=B(M.wood,HB,PA,0,.14),fH2=B(M.wood,PA,PB,0,.14),fE=B(M.wood,PB,HX1,0,.14);
const fence=grp(6.4,0,0);for(let i=0;i<7;i++){const p=box(.09,1.1,.3,M.white,0,.6,-.35-.6*i,fence);const c=mesh(CONE,M.white,0,1.14,-.35-.6*i,fence);c.scale.set(.08,.2,.16)}for(const y of[.4,.85])box(.06,.1,4,M.white,0,y,-2.1,fence);shadowAll(fence);
const ruins=grp();for(let i=0;i<26;i++){const m=box(.3+1.1*hash(i),.12+.3*hash(i+3),.3+.6*hash(i+6),i%3?M.black:M.beam,HX0-1+hash(i+9)*12,.2+.15*hash(i+2),-.5-3.2*hash(i+8),ruins);m.rotation.set(0,hash(i)*3,(hash(i+1)-.5)*.9)}for(const x of[-4.3,5.3]){box(.3,1.3,.3,M.black,x,.7,-3.6,ruins)}shadowAll(ruins);

// ---------- bunker parts ----------
const posts=[];for(const x of[-2.9,-1.05,.65,1.95]){const m=mesh(cube,M.beam);m.castShadow=true;posts.push([m,x])}const cross=[-1,1].map(()=>{const m=mesh(cube,M.beam);m.castShadow=true;return m});
const ladder=(x,y0,y1,z)=>{const g=grp(x,0,z);for(const s of[-1,1])box(.07,y1-y0,.07,M.iron,s*.24,(y0+y1)/2,0,g);for(let y=y0+.2;y<y1;y+=.3)box(.46,.05,.05,M.iron,0,y,0,g);shadowAll(g);return g};
const lad1=ladder(1.5,FL,.1,-2.6),lad2=ladder(3.75,FL,.1,-2.6);
const mkLid=(x)=>{const g=grp(x-.62,.16,-1.5);rbox(1.26,.13,1.7,.05,M.iron,.62,0,0,g);const w=mesh(new THREE.TorusGeometry(.24,.04,8,20),M.red,.62,.14,0,g);w.rotation.x=PI/2;box(.46,.04,.04,M.red,.62,.14,0,g);for(let i=0;i<4;i++)mesh(SPHs,M.steel,.15+.94*(i%2),.07,-.65+1.3*(i>>1),g).scale.setScalar(.05);shadowAll(g);return g};
const lid1=mkLid(1.5),lid2=mkLid(3.7);
const bed=grp(-1.6,FL,-1.6);rbox(2.0,.2,.95,.06,M.white,0,.42,0,bed);rbox(1.35,.12,1.0,.05,M.red,.3,.53,0,bed);rbox(.42,.16,.7,.06,M.white,-.75,.58,0,bed);box(2.05,.1,1,M.brown,0,.3,0,bed);for(const s of[-1,1]){box(.09,.75+(s<0?.2:0),1,M.brown,s*1.04,.42,0,bed)}shadowAll(bed);
const pump=grp(.35,FL,-1.2);rbox(.7,.42,.5,.08,M.red,0,.3,0,pump);const pw=mesh(CYLc,M.steel,.42,.32,0,pump);pw.rotation.z=PI/2;pw.scale.set(.17,.16,.17);mesh(CYL,M.ironD,-.1,.5,0,pump).scale.set(.08,.25,.08);shadowAll(pump);
const HP=[[.35,FL+.5,-1.2],[.9,-2.6,-1],[1.35,-1.4,-1],[1.45,.35,-.9],[2.6,.55,-.8],[4.6,1.1,-.8],[6.1,1.55,-.9]].map(p=>V(...p)),hoseC=new THREE.CatmullRomCurve3(HP);const hose=mesh(new THREE.TubeGeometry(hoseC,60,.07,8),M.yel);
const pipe=grp(-2.35,0,-1.9);const pipeS=mesh(CYL,M.steel,0,-2.2,0,pipe);const pipeT=mesh(CYLc,M.steel,0,1,0,pipe);pipeT.scale.set(.3,.1,.3);const filt=grp(0,-2.35,0,pipe);rbox(.75,.55,.6,.07,M.green,0,0,0,filt);for(let i=0;i<4;i++)box(.6,.035,.03,M.black,0,-.15+.1*i,.31,filt);shadowAll(pipe);
const fan=grp(-2.35,-2.35,-1.45);const fanR=grp(0,0,.08,fan);mesh(new THREE.TorusGeometry(.36,.03,8,26),M.steel,0,0,0,fan);for(let i=0;i<4;i++){const b=mesh(SPHs,M.yel,.17*cos(i*PI/2),.17*sin(i*PI/2),0,fanR);b.scale.set(.15,.08,.02);b.rotation.z=i*PI/2}mesh(SPHs,M.red,0,0,.02,fanR).scale.setScalar(.07);
const bulb=grp(-.5,CE,-1.3);mesh(CYL,M.black,0,-.35,0,bulb).scale.set(.015,.35,.015);const bulbS=mesh(SPHs,M.bulb,0,-.45,0,bulb);bulbS.scale.set(.1,.13,.1);const bsk=mesh(CYL,M.ironD,0,-.36,0,bulb);bsk.scale.set(.05,.08,.05);
const bike=grp(-.9,FL,-1.35);{const sg=(a,b,r,m)=>{const s=mesh(CYL,m,0,0,0,bike);setSeg(s,V(...a),V(...b),r)};sg([-.35,.03,-.25],[-.35,.03,.25],.04,M.black);sg([.55,.03,-.25],[.55,.03,.25],.04,M.black);sg([-.35,.03,0],[0,.42,0],.045,M.red);sg([.55,.03,0],[0,.42,0],.045,M.red);sg([0,.42,0],[-.14,.92,0],.045,M.red);sg([0,.42,0],[.42,1.05,0],.045,M.red);sg([.42,1.05,-.22],[.42,1.05,.22],.03,M.black);rbox(.3,.08,.22,.04,M.black,-.14,.95,0,bike)}
const fly=grp(.55,.42,0,bike);mesh(new THREE.TorusGeometry(.3,.045,8,28),M.steel,0,0,0,fly);for(let i=0;i<3;i++){const b=box(.58,.03,.03,M.yel,0,0,0,fly);b.rotation.z=i*PI/3}shadowAll(bike);
const crank=[0,1].map(()=>mesh(CYL,M.steel,0,0,0,bike));
const shelf=grp(1.1,FL,-3.55);for(const y of[.1,.75,1.4])box(1.9,.07,.55,M.brown,0,y,0,shelf);for(const s of[-1,1])box(.08,1.9,.55,M.brown,s*.95,.95,0,shelf);
const goods=[];for(let i=0;i<21;i++){const row=(i/7)|0,g=grp(-.78+.26*(i%7),.14+.65*row,.05,shelf);if(row==0){mesh(CYL,M.glassB,0,0,0,g).scale.set(.09,.34,.09);mesh(CYL,M.blue,0,.34,0,g).scale.set(.04,.07,.04)}else if(row==1){mesh(CYL,i%2?M.steel:M.yel,0,0,0,g).scale.set(.1,.2,.1);mesh(CYL,M.red,0,.05,0,g).scale.set(.104,.1,.104);if(i%2){mesh(CYL,M.yel,0,.21,0,g).scale.set(.1,.2,.1)}}else{const s=mesh(SPHs,M.white,0,.15,0,g);s.scale.set(.12,.17,.12);mesh(CYL,M.brown,0,.28,0,g).scale.set(.04,.06,.04)}goods.push(g)}shadowAll(shelf);
const crate=grp();rbox(.7,.45,.5,.03,M.wood,0,0,0,crate);for(let i=0;i<4;i++)mesh(CYL,i%2?M.red:M.blue,-.22+.15*i,.2,0,crate).scale.set(.06,.22,.06);shadowAll(crate);
const tally=mesh(new THREE.PlaneGeometry(1.3,.75),new THREE.MeshBasicMaterial({map:ctex(512,300,(g,w,h)=>{g.strokeStyle='#23303a';g.lineWidth=11;g.lineCap='round';for(let k=0;k<14;k++){const c=(k/5)|0,i=k%5,x=40+c*165;if(i<4){g.beginPath();g.moveTo(x+i*28,60);g.lineTo(x+i*28+(hash(k)-.5)*10,200);g.stroke()}else{g.beginPath();g.moveTo(x-20,180);g.lineTo(x+110,80);g.stroke()}}}),transparent:true,depthWrite:false}),-.7,-2.3,ZB+.16);tally.layers.set(1);
const siren=grp(-6.6,0,-1.6);mesh(CYL,M.iron,0,0,0,siren).scale.set(.09,3.6,.09);const sirH=grp(0,3.7,0,siren);for(const s of[-1,1]){const c=mesh(new THREE.ConeGeometry(.42,.7,18,1,true),toon({color:0xd8402f,side:DS}),s*.42,0,0,sirH);c.rotation.z=s*PI/2;mesh(SPHs,M.dark,s*.5,0,0,sirH).scale.set(.1,.22,.22)}const sirB=mesh(SPHs,basic({color:0xff3020}),0,.36,0,sirH);sirB.scale.set(.18,.2,.18);mesh(CYL,M.ironD,0,.1,0,sirH).scale.set(.2,.14,.2);shadowAll(siren);
const mudG=grp();for(let i=0;i<13;i++)mesh(DOD,M.mud,-1.1+.24*i-.35,0,.45*(hash(i)-.5),mudG).scale.set(.34+.12*hash(i+2),.3+.1*hash(i+4),.4);
const waterB=mesh(cube,M.water),waterTop=mesh(cube,M.waterT);

// ---------- grandpa's bunker ----------
const GP=grp();{const b=(...a)=>{const m=B(...a);GP.add(m);return m};b(M.paper,-4.2,5.2,GB,FL-.4,ZB,ZB+.1);b(M.wood,-4.2,5.2,GB,GB+.1,ZB,-.03);b(M.old,-4.2,-4.0,GB,FL-.4,ZB,-.03);b(M.old,5.0,5.2,GB,FL-.4,ZB,-.03);
 const y=GB+.1;const rug=mesh(new THREE.PlaneGeometry(2.6,1.6),toon({map:rugT}),2.5,y+1.95,ZB+.14,GP);const ac=grp(2.4,y,-2.2,GP);rbox(1.2,.45,1,.12,M.green,0,.35,0,ac);rbox(1.2,1.1,.3,.12,M.green,0,.8,-.45,ac);for(const s of[-1,1])rbox(.28,.7,1,.1,M.green,s*.62,.45,0,ac);
 const tv=grp(4.1,y,-2.2,GP);box(.9,.6,.6,M.brown,0,.3,0,tv);rbox(1,.75,.6,.08,M.brown,0,.98,0,tv);rbox(.6,.5,.08,.1,M.glassB,-.1,1,.3,tv);for(const s of[-1,1]){const a=mesh(CYL,M.steel,0,1.35,0,tv);a.scale.set(.02,.6,.02);a.rotation.z=s*.5}for(let k=0;k<2;k++)mesh(SPHs,M.yel,.34,1.1-.2*k,.31,tv).scale.setScalar(.05);
 const sh=grp(-2.9,y,-3.4,GP);for(let r=0;r<4;r++){box(2,.07,.55,M.brown,0,.1+.65*r,0,sh);if(r<4)for(let i=0;i<8;i++){const c=[M.red,M.green,M.yel,M.steel][(i+r)%4];mesh(CYL,c,-.84+.24*i,.14+.65*r,.05,sh).scale.set(.09,.3,.09);mesh(CYL,M.white,-.84+.24*i,.44+.65*r,.05,sh).scale.set(.095,.04,.095)}}for(const s of[-1,1])box(.08,2.6,.55,M.brown,s,1.25,0,sh);
 const cal=mesh(new THREE.PlaneGeometry(1.0,1.0),toon({map:txtT('1962','#f7f0dc','#c22f2c',256,256,96)}),-.75,y+2.0,ZB+.14,GP);const sam=grp(-.75,y,-2.6,GP);mesh(CYL,M.brown,0,0,0,sam).scale.set(.5,.6,.5);mesh(SPH,M.yel,0,.95,0,sam).scale.set(.24,.3,.24);mesh(CYL,M.yel,0,1.2,0,sam).scale.set(.12,.16,.12);
 const lp=grp(1.5,FL-.4,-1.6,GP);mesh(CYL,M.black,0,-.5,0,lp).scale.set(.015,.5,.015);mesh(new THREE.ConeGeometry(.45,.3,18,1,true),toon({color:0xe8742c,side:DS}),0,-.55,0,lp);mesh(SPHs,M.bulb,0,-.66,0,lp).scale.setScalar(.12);shadowAll(GP)}
const FHX=.55,FHZ=-1.25;const lad3=ladder(FHX,GB+.1,FL-.1,FHZ-.35);const lidF=grp(FHX-.55,FL+.05,FHZ);{const d=mesh(CYLc,M.green,.55,.03,0,lidF);d.scale.set(.55,.1,.55);const r=mesh(new THREE.TorusGeometry(.2,.035,8,20),M.yel,.55,.12,0,lidF);r.rotation.x=PI/2;shadowAll(lidF)}const holeF=mesh(CYLc,M.dark,FHX,FL+.012,FHZ);holeF.scale.set(.5,.02,.5);

// ---------- people, cat, rats ----------
const HERO=makePerson({skin:0xf0b78c,shirt:0xe8622c,pants:0x33507c,hair:0x4a2a18,iris:0x3f8a4a,glove:0xf0c04a,ph:.4});
const tuft=grp(0,.13,.06,HERO.head);for(let i=0;i<4;i++){const c=mesh(CONE,M.hairH,-.06+.04*i,0,0,tuft);c.scale.set(.035,.1,.035);c.rotation.set(.6,0,.4-.25*i)}
const hBeard=grp(0,-.09,.06,HERO.head);mesh(SPH,M.hairH,0,-.05,.02,hBeard).scale.set(.125,.13,.09);mesh(CONE,M.hairH,0,-.1,.03,hBeard).scale.set(.09,-.2,.07);HERO.mouth.renderOrder=2;
const skinM=HERO.head.children[0].material,SK0=new THREE.Color(0xf0b78c),SKB=new THREE.Color(0x6f8fe0);
const NB=makePerson({skin:0xf2c19c,shirt:0x9a6bc4,pants:0xd8c9a0,hair:0x8a8a8a,iris:0x5a4020,ph:1.7});const nbHat=grp(0,.13,0,NB.head);mesh(CYLc,M.yel,0,.02,0,nbHat).scale.set(.3,.03,.3);mesh(CYLc,M.yel,0,.09,0,nbHat).scale.set(.16,.14,.16);
const GD=makePerson({skin:0xe6b492,shirt:0x6d7b4a,pants:0x3c3a34,hair:0xf2f0ea,iris:0x4f86b8,vest:0x5a4632,ph:2.2});const gB=grp(0,-.1,.09,GD.head);{const b1=mesh(SPH,M.beard,0,-.03,.02,gB);b1.scale.set(.14,.1,.08);const b2=mesh(CONE,M.beard,0,0,.05,gB);b2.scale.set(.15,-1.25,.09);for(const s of[-1,1]){const m=mesh(SPHs,M.beard,s*.055,.05,.075,gB);m.scale.set(.07,.028,.04);m.rotation.z=-s*.35}}
{const h=grp(0,.11,0,GD.head);mesh(CYLc,M.brown,0,.05,0,h).scale.set(.165,.13,.165);rbox(.3,.1,.08,.03,toon({color:0xa8794e}),0,.03,.15,h);for(const s of[-1,1])rbox(.06,.2,.14,.03,toon({color:0xa8794e}),s*.17,-.05,0,h)}GD.brows.forEach(b=>b.scale.set(1.35,1.9,1.5));shadowAll(GD.r);
const tools={};const shov=tools.shovel=grp(0,0,0,HERO.r);mesh(CYL,M.beam,0,0,0,shov).scale.set(.028,1.05,.028);box(.2,.04,.04,M.beam,0,0,0,shov);{const b=rbox(.26,.34,.04,.02,M.steel,0,1.18,0,shov)}shadowAll(shov);
const pan=tools.pan=grp(0,0,0,HERO.r);mesh(CYL,M.black,0,0,0,pan).scale.set(.028,.36,.028);{const d=mesh(CYLc,M.ironD,0,.55,0,pan);d.rotation.x=PI/2;d.scale.set(.22,.06,.22)}shadowAll(pan);
const wd=(n,A,Bp)=>{const g=tools[n];g.visible=true;const a=V(...A),b=V(...Bp);g.position.copy(a);g.quaternion.setFromUnitVectors(UP,b.sub(a).normalize())};
const CAT=grp();{const c=CAT;c.body=mesh(SPH,M.cat,0,.24,0,c);c.belly=mesh(SPHs,M.catW,0,.22,.08,c);c.head=grp(0,.47,.1,c);mesh(SPH,M.cat,0,0,0,c.head).scale.set(.17,.145,.15);for(const s of[-1,1]){const e=mesh(CONE,M.cat,s*.1,.09,0,c.head);e.scale.set(.06,.13,.04);e.rotation.z=-s*.25;const i=mesh(CONE,M.pink,s*.1,.1,.02,c.head);i.scale.set(.035,.08,.03);i.rotation.z=-s*.25}
 c.eyes=[-1,1].map(s=>makeEye(c.head,s*.07,.02,.115,.045,s*.25,basic({color:0x55c23f}),M.cat));mesh(SPHs,M.catW,0,-.05,.13,c.head).scale.set(.07,.045,.04);mesh(SPHs,M.pink,0,-.025,.165,c.head).scale.set(.02,.015,.015);
 c.paw=[-1,1].map(s=>{const p=mesh(CYL,M.catW,s*.07,0,.11,c);p.scale.set(.04,.22,.04);return p});c.tail=[0,1,2,3].map(()=>mesh(CYL,M.cat,0,0,0,c));c.hel=mesh(new THREE.SphereGeometry(.185,20,10,0,PI*2,0,PI/2),M.green,0,.035,0,c.head);shadowAll(c)}
function poseCat(x,y,z,ry,t,fat=1,sc=1.15){CAT.visible=true;CAT.position.set(x,y,z);CAT.rotation.set(0,ry,0);CAT.scale.setScalar(sc);CAT.body.scale.set(.17*fat,.25*(1+.1*(fat-1)),.17*fat);CAT.belly.scale.set(.11*fat,.17,.11*fat);CAT.belly.position.z=.08*fat;CAT.paw.forEach((p,i)=>p.position.z=.11*fat);CAT.head.rotation.set(.05*sin(t*2),.25*sin(t*1.3),.06*sin(t*1.9));
 let a=V(0,.08,-.14*fat);for(let i=0;i<4;i++){const an=.9+i*.5+.25*sin(t*4-i*.7);const b=a.clone().add(V(.1*sin(t*3-i),.14*sin(an),-.14*cos(an)));setSeg(CAT.tail[i],a,b,.035);a=b}for(const e of CAT.eyes){const k=bump((t+.8)%2.7,2.5,2.7);e.userData.lid.visible=k>.02;e.userData.lid.scale.set(.052,.052*Math.max(k,.001),.052)}}
const RT=[];for(let i=0;i<11;i++){const g=grp();mesh(SPHs,M.rat,0,.12,0,g).scale.set(.12,.12,.2);mesh(SPHs,M.rat,0,.15,.2,g).scale.set(.075,.07,.11);mesh(SPHs,M.pink,0,.14,.31,g).scale.setScalar(.022);for(const s of[-1,1]){mesh(SPHs,M.pink,s*.06,.22,.16,g).scale.set(.045,.05,.015);mesh(SPHs,M.eyeG,s*.045,.18,.27,g).scale.setScalar(.024)}const tl=mesh(CYL,M.pink,0,.08,-.16,g);tl.scale.set(.016,.34,.016);tl.rotation.x=-1.25;shadowAll(g);RT.push(g)}

// ---------- fx pools ----------
const puffs=new Inst(new THREE.IcosahedronGeometry(1,2),toon({color:0xffffff}),900,true),grit=new Inst(DOD,toon({color:0xffffff}),700,true),sparks=new Inst(new THREE.SphereGeometry(1,6,4),basic({color:0xffe36a}),200),
 drops=new Inst(CYLc,basic({color:0xcfe9ff,transparent:true,opacity:.6,depthWrite:false}),700),rays=new Inst(CYLc,M.ray,200),glow=new Inst(new THREE.IcosahedronGeometry(1,2),basic({color:0xffffff}),260,true);
drops.m.layers.set(1);rays.m.layers.set(1);const pools=[puffs,grit,sparks,drops,rays,glow];
const puff=(x,y,z,s,c=0xffffff)=>{if(s>.004)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.92,s),c)};const gl_=(x,y,z,s,c)=>{if(s>.004)glow.put(_p.set(x,y,z),Q0,_s.set(s,s,s),c)};
const burst=(t,t0,x,y,z,n,col,sp=2,dur=.9,size=.09,g=7,seed=0)=>{const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<n;i++){const a=hash(i+seed)*PI*2,v=sp*(.4+.8*hash(i+seed+20));grit.put(_p.set(x+cos(a)*v*u,y+(1.1*sp*hash(i+seed+40)+.6)*u-.5*g*u*u,z+sin(a)*v*u*.5),_q.setFromEuler(_e.set(a*3+u*8,a+u*5,0)),_s.setScalar(size*(.5+hash(i+seed+60))*(1-u/dur*.6)),col)}};
const dust=(t,t0,x,y,z,n,sp=1.4,dur=1,size=.35,col=0xd9c3a0)=>{const u=pr(t,t0,t0+dur);if(u<=0||u>=1)return;for(let i=0;i<n;i++){const a=hash(i+3)*PI*2,r=sp*eo(u)*(.4+.7*hash(i+7));puff(x+cos(a)*r,y+.3*r+.1,z+sin(a)*r*.5,size*(.5+.6*hash(i))*sin(PI*Math.pow(u,.6)),col)}};
const spk=(t,t0,x,y,z,n=22,sp=3,dur=.5)=>{const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<n;i++){const a=hash(i+11)*PI,v=sp*(.4+.7*hash(i+4));sparks.put(_p.set(x+cos(a)*v*u,y+sin(a)*v*u-3*u*u,z+.3*hash(i)),Q0,_s.setScalar(.045*(1-u/dur)))}};
function ray(x0,y0,x1,y1,t,ph=0,z=-.6){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);const q=new THREE.Quaternion().setFromUnitVectors(UP,V(dx/L,dy/L,0));for(let k=0;k<L;k+=.55){const u=((k+t*4.5+ph)%L)/L;const s=Math.min(1,u*8,(1-u)*8);rays.put(_p.set(x0+dx*u,y0+dy*u,z),q,_s.set(.045*s,.34*s,.045*s))}}

// гриб: fireball + ножка + шляпка, u — секунды от взрыва
const MX=-13,MZ=-120;
function mushroom(u){if(u<0)return;const g=eo(cl(u/3.4)),h=5+27*g;const hot=cl(1.2-u/3.6);const col=k=>_c2.set(0x6b5148).lerp(_c3.set(k),hot).getHex();
 for(let i=0;i<30;i++){const y=h*(i/30),w=(3.2+2.6*Math.pow(1-i/30,2)*2+1.2*sin(i*1.3+u*3))*(.5+.5*g);puff(MX+sin(i*2.4+u)*1.4,y,MZ+cos(i*1.7)*2,w,col(i%3?0xff9a3c:0xffd25a))}
 for(let i=0;i<54;i++){const a=i*2.399,r=(5+13*g)*Math.sqrt(hash(i+5));puff(MX+cos(a+u*.3)*r,h+4*g+(1-r/20)*7*g*(hash(i)-.15)*1.6,MZ+sin(a+u*.3)*r*.7,(4+3.2*hash(i+9))*(.4+.7*g),col([0xff7a2c,0xffb347,0xffe07a][i%3]))}
 for(let i=0;i<40;i++){const a=i/40*PI*2,r=6+34*g;puff(MX+cos(a)*r,1.5,MZ+sin(a)*r*.6,(2.4+2*hash(i))*(1-.5*g),col(0xe0b080))}}
const _c2=new THREE.Color(),_c3=new THREE.Color();

// ---------- post ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;post.uniforms.near.value=cam.near;post.uniforms.far.value=cam.far;

// ---------- environments ----------
const ENV={day:{top:0x3f9be0,bot:0xdff2ff,fog:[0xd5ecf8,90,420],sun:2.2,hemi:1.7,sc:0xfff1dc,hc:0xffffff,cl:1,gr:0x79b84a},
 storm:{top:0x36465a,bot:0x8496a6,fog:[0x7d8d9c,50,260],sun:1.0,hemi:1.5,sc:0xcfe0ff,hc:0xc9d8ea,cl:.5,gr:0x5c8a4c},
 eve:{top:0x4a4f9a,bot:0xffb98a,fog:[0xe8b090,90,400],sun:1.8,hemi:1.55,sc:0xffc890,hc:0xffe2cc,cl:.8,gr:0x74a04a},
 night:{top:0x0b1230,bot:0x2b3c6e,fog:[0x22305a,60,300],sun:.35,hemi:.55,sc:0x9fb4ff,hc:0x8fa6e6,cl:.15,gr:0x3f6648},
 red:{top:0x4a1420,bot:0xe0603a,fog:[0xb8482f,50,260],sun:1.5,hemi:.95,sc:0xff9a70,hc:0xffc0a8,cl:.3,gr:0x7a7a3c},
 blast:{top:0xb8400f,bot:0xffd070,fog:[0xffb055,90,420],sun:2.4,hemi:1.2,sc:0xffc070,hc:0xffd9a0,cl:0,gr:0xb08a3c},
 ash:{top:0x4c4642,bot:0x9a8a78,fog:[0x8a7c6e,40,240],sun:.75,hemi:.95,sc:0xffe0c0,hc:0xd8ccc0,cl:.4,gr:0x5a5148}};
const SUN=V(-.3,.5,.9).normalize();
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);skyU.cl.value=e.cl;S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;sunL.color.set(e.sc);hemi.intensity=e.hemi;hemi.color.set(e.hc);M.grass.color.set(e.gr);M.hill.color.set(e.gr).lerp(_c.set(e.fog[0]),.35);M.grass2.color.set(e.gr).multiplyScalar(.78)}

// ---------- poses (система P.r: z — вперёд) ----------
const mix3=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];
const st=(t,o={})=>Object.assign({hip:.86+.01*sin(t*3),hand:[[-.27,.72,.12+.02*sin(t*2)],[.27,.72,.12]]},o);
const run=(t,o={})=>{const p=t*13;return Object.assign({hip:.84+.04*Math.abs(sin(p)),lean:.28,foot:[[-.11,Math.max(0,.2*sin(p)),.34*cos(p)],[.11,Math.max(0,-.2*sin(p)),-.34*cos(p)]],hand:[[-.27,.95,-.28*cos(p)+.1],[.27,.95,.28*cos(p)+.1]],mouth:.6,brow:.5},o)};
function digP(t,f=1.9){const c=(t*f)%1,u=c<.45?eio(c/.45):1-eio((c-.45)/.55);const A=mix3([-.12,1.15,.25],[-.3,.95,.12],u),Bp=mix3([.1,.0,.62],[.42,1.35,.75],1-u);const A2=mix3(A,Bp,.45);wd('shovel',A,Bp);return {hip:.74+.08*(1-u),lean:.42*u+.05,foot:[[-.2,0,-.12],[.2,0,.16]],hand:[A,A2],mouth:.35,brow:-.6,hp:.15*u}}
const pedal=(t,sp=9,o={})=>{const p=t*sp;return Object.assign({hip:.98+.015*sin(p*2),lean:.38,foot:[[-.12,.36+.15*sin(p),.0+.15*cos(p)],[.12,.36-.15*sin(p),.0-.15*cos(p)]],hand:[[-.2,1.09,.42],[.2,1.09,.42]],mouth:.4,brow:-.5},o)};
function swing(t,f=2.6){const c=sin(t*f*PI);const h=[.42-.42*c,1.0,.5];wd('pan',h,[h[0]+.12-.62*c,h[1]+.3-.32*Math.abs(c),h[2]+.35]);return {hip:.8,lean:.12,side:-.12*c,foot:[[-.24,0,-.05+.1*Math.max(0,c)],[.24,0,.1]],hand:[[-.4,1.0,.25],h],mouth:.8,brow:-.8}}
const lift=t=>st(t,{hand:[[-.3,1.72,.2],[.3,1.72,.2]],mouth:.4,brow:-.4});
const carry=t=>{const r=run(t*.75);r.hand=[[-.3,.92,.42],[.3,.92,.42]];r.lean=.08;return r};

// ---------- hero script: возвращает {x,y,z,ry,p} ----------
const RT90=PI/2;
function heroAt(t){for(const k in tools)tools[k].visible=false;const F=FL;
 if(t<T.YEAR)return {x:-6.6+2*pr(t,0,T.YEAR),y:.12,z:-1.4,ry:RT90,p:run(t,{mouth:1,brow:1})};
 if(t<T.HVAT){const u=pr(t,T.YEAR+.1,T.HVAT);return {x:-6.3+.2*sin(t),y:.12,z:-1.4,ry:lerp(.2,.9,ss(t,T.USP,T.USP+.6)),p:st(t,{hand:[[-.24,1.42,.18],[.24,1.42,.18]],mouth:.9,brow:1,hy:.3*sin(t*7),hp:-.08})}}
 if(t<T.DIG-.25){wd('shovel',[.3,.9,.15],[.1,1.6,-.6]);return {x:lerp(-5.6,2.6,pr(t,T.HVAT,T.DIG-.25)),y:.14,z:-1.1,ry:RT90,p:run(t,{hand:[[-.3,.95,-.28*cos(t*13)],[.3,.9,.15]]})}}
 if(t<T.DZ){return {x:3.62,y:d1(t),z:-1.15,ry:.55,p:digP(t,2.3)}}
 if(t<T.LAD){if(t<T.DZ+.35){const p=digP(T.DZ-.02);const s=.05*sin(t*80)*(1-pr(t,T.DZ,T.DZ+.35));p.hand[0][0]+=s;p.mouth=1;p.brow=1;return {x:3.62+s,y:F,z:-1.15,ry:.55,p}}
  const k=Math.abs(sin((t-T.BET)*7));wd('shovel',[-.3,.85,.3],[-.1,-.1,.5]);return {x:3.62,y:F,z:-1.15,ry:.3,p:{hip:.48,lean:.42,foot:[[-.22,0,-.05],[.2,0,.2]],hand:[[-.3,.72,.3],[.14,.12+.16*k,.55]],hp:.35,hy:.2*sin(t*4),mouth:.2,brow:.7}}}
 if(t<T.LEV-.1){wd('shovel',[-.38,1.0,.2],[-.4,0,.25]);return {x:3.5,y:F,z:-1.15,ry:-.5,p:st(t,{hand:[[-.38,1.0,.2],[.46,1.12,.2]],hr:.18,brow:.7,mouth:.3})}}
 if(t<T.RAIN)return {x:x2(t)+.55,y:F,z:-1.15,ry:-1.2,p:digP(t,3.2)};
 if(t<T.BALK-.3){const u=ss(t,T.YAMA,T.YAMA+.8);return {x:-.5,y:F-.02,z:-1.15,ry:.25*sin(t*2),p:st(t,{hand:[[-.5-.1*sin(t*9),1.55+.2*sin(t*11),.2],[.5+.1*sin(t*9),1.55-.2*sin(t*11),.2]],side:.12*sin(t*7),mouth:1,brow:1,hip:.86})}}
 if(t<T.ZAL)return {x:-.2,y:F,z:-1.15,ry:.2,p:lift(t)};
 if(t<T.SVER)return {x:-1.2+1.2*pr(t,T.ZAL,T.SVER),y:F,z:-1.15,ry:.9,p:Object.assign(digP(t,2.6),{})};
 if(t<T.SNIZ)return {x:0,y:F,z:-1.1,ry:.1,p:st(t,{hand:[[-.3,.88,.05],[.18,1.55+.08*sin(t*8),.4]],hp:-.3,mouth:.4,brow:.4})};
 if(t<T.NAS-.35){const y=Math.max(F,wl(t)-.38);const f=pr(t,T.KROV-.4,T.KROV);if(t<T.KROV-.4)return {x:-1.0,y:F,z:-1.0,ry:.5,p:st(t,{hand:[[-.4,1.3,.3],[.4,1.3,.3]],foot:[[-.12,.25*Math.abs(sin(t*9)),.1],[.12,.25*Math.abs(cos(t*9)),.1]],mouth:1,brow:1})};
  const c=sin(t*5);wd('shovel',[-.05,1.12,.2],[.5+.1*c,.25,.45+.3*c]);return {x:bedX(t)+.1,y:y+.55,z:-1.5,ry:RT90-.55,p:{hip:.18,lean:.1+.12*c,foot:[[-.14,.05,.72],[.14,.05,.72]],hand:[[-.05,1.0,.2],[.2,.7,.32+.14*c]],mouth:.7,brow:1}}}
 if(t<T.ZAKR){return {x:-.35,y:F,z:-1.0,ry:1.05,p:st(t,{hip:.7,lean:.42,hand:[[-.12,.72+.1*sin(t*16),.55],[.2,.72-.1*sin(t*16),.55]],mouth:.7,brow:t>T.VYK?.6:-.5})}}
 if(t<T.ZAD-.25)return {x:1.5,y:lerp(-2.2,-2.0,pr(t,T.ZAKR,T.ZAD-.3)),z:-2.2,ry:PI*.12,p:{hip:.86,foot:[[-.14,.1,-.2],[.14,.3,-.2]],hand:[[-.3,1.95,.1],[.3,1.95,.1]],hp:-.35,mouth:.3,brow:-.4}};
 if(t<T.TRUB)return {x:.1,y:F,z:-1.0,ry:.1,p:st(t,{hip:.72+.03*sin(t*12),lean:.2,hand:[[-.07,1.24,.17],[.07,1.24,.17]],foot:[[-.2,0,0],[.2,0,.1]],mouth:1,brow:1,hr:.15*sin(t*9)})};
 if(t<T.DARK)return {x:-1.75,y:F,z:-1.2,ry:-.9,p:t<T.FILT-.4?lift(t):st(t,{hand:[[-.25,1.25+.05*sin(t*18),.5],[.2,1.2,.5]],mouth:.3,brow:-.4})};
 if(t<T.PED-.1)return {x:-1.6+.4*pr(t,T.DARK,T.PED),y:F,z:-1.1,ry:.5+.8*sin(t*3),p:st(t,{hand:[[-.35,1.15,.45+.1*sin(t*6)],[.35,1.15,.45-.1*sin(t*6)]],mouth:.5,brow:1})};
 if(t<T.TASH-.1)return {x:-1.04,y:F,z:-1.35,ry:RT90,p:pedal(t,11,{hy:-.75,mouth:.75,brow:t>T.LAMP?.5:-.5})};
 if(t<T.NIGHT){const c=pr(t,T.TASH-.1,T.NIGHT)*3,k=c%1,go=k<.6;return {x:go?lerp(-2.6,.3,k/.6):lerp(.3,-2.6,(k-.6)/.4),y:F,z:-.8,ry:go?RT90-.35:-RT90+.35,p:go?carry(t):run(t),carry:go}}
 if(t<T.RATS){return {x:-1.6,y:F,z:-1.4,ry:.7,p:st(t,{hip:.62,lean:.2,foot:[[-.2,0,-.1],[.2,0,.15]],hand:[[-.2,1.1,.3],[.25,1.0,.35]],hy:.7*sin(t*5),brow:1,mouth:.25})}}
 if(t<T.CAT)return {x:-.6+.5*sin(t*3),y:F+.25*Math.abs(sin(t*6))*(t<T.OTB?1:.2),z:-.75,ry:.5*sin(t*4),p:swing(t)};
 if(t<T.HIT)return {x:-1.5,y:F,z:-1.4,ry:.75,p:st(t,{hand:[[-.3,.88,.05],[.2,1.42,.3+.02*sin(t*9)]],mouth:.4,brow:.6})};
 if(t<T.POV)return {x:-.5+(-1.4)*ss(t,T.RAY,T.RAY+.6),y:F,z:-1.2,ry:RT90-.4,p:t<T.RAY?st(t,{hand:[[-.3,.88,.05],[.2,1.72,.35]],mouth:.6,brow:.3}):st(t,{hand:[[-.1,1.5,.4],[.25,1.35,.45]],hip:.68,lean:-.12,mouth:1,brow:1})};
 if(t<T.ZAST)return {x:lerp(.9,3.2,ss(t,T.BEND-.4,T.ZAST-.3)),y:F,z:-1.3,ry:RT90-.3,p:digP(t,3)};
 if(t<T.SIR)return {x:.6,y:F,z:-1.2,ry:.45,p:st(t,{hand:[[-.42,1.35,.2],[.42,1.55+.08*sin(t*12),.2]],mouth:.8,brow:.6})};
 if(t<T.JUMP){const u=pr(t,T.KOTA-.25,T.JUMP);if(t<T.KOTA-.25)return {x:-6.2,y:.12,z:-1.4,ry:.3,p:st(t,{hand:[[-.24,1.42,.18],[.24,1.42,.18]],mouth:1,brow:1,hy:.5*sin(t*8)})};return {x:lerp(-5.8,3.4,u),y:.14,z:-1.1,ry:RT90,p:run(t*1.15,{mouth:1,brow:1,hand:[[-.27,.95,-.28*cos(t*15)],t>T.KOTA+.35?[.12,1.05,.4]:[.3,1.0,.35]]}),cat:t>T.KOTA+.35}}
 if(t<T.STUCK-.05){const u=pr(t,T.JUMP,T.STUCK-.05);return {x:3.7,y:lerp(.5,-2.3,ei(u)),z:-1.2,ry:.3,p:{hip:.86,foot:[[-.2,.2,.1],[.2,.1,-.1]],hand:[[-.35,1.9,.1],[.12,1.05,.35]],mouth:1,brow:1},cat:true}}
 if(t<T.FLASH){const o={x:3.7,y:-2.02,z:-1.75,ry:.35};if(t<T.BEAT-.1){const j=.04*sin(t*50);o.p={hip:.86,foot:[[-.14,.1,-.2],[.14,.3,-.2]],hand:[[-.28,1.93+j,.1],[.28,1.93-j,.1]],hp:-.3,mouth:1,brow:-1}}
   else if(t<T.SLAM+.1){const c=Math.abs(sin((t-T.BEAT)*2*PI*1.25));wd('pan',[.3,1.35+.25*c,.25],[.2,2.1+.4*c,.2]);o.p={hip:.86,foot:[[-.14,.1,-.2],[.14,.3,-.2]],hand:[[-.28,1.9,.1],[.3,1.35+.25*c,.25]],hp:-.3,mouth:1,brow:-1}}
   else o.p={hip:.8,foot:[[-.14,.1,-.2],[.14,.3,-.2]],hand:[[-.3,1.3,.3],[.3,1.3,.3]],mouth:.5,brow:.8};return o}
 if(t<T.PED2-.1){const s=.12*sin(t*14);return {x:-1.9+s*.4,y:F,z:-.75,ry:.35,p:st(t,{hip:.55,lean:.35,foot:[[-.26,0,-.05],[.26,0,.15]],hand:[[-.17,1.32,.12],[.17,1.32,.12]],hr:s,mouth:1,brow:1})}}
 if(t<T.WAIT)return {x:-1.04,y:F,z:-1.35,ry:RT90,p:pedal(t,t>T.HOLD?10:16,{hy:-.75,mouth:t>T.HOLD?1:.7,brow:t>T.HOLD?.7:-1,hand:t>T.HOLD+.1?[[-.45,1.85+.1*sin(t*14),.1],[.2,1.09,.42]]:[[-.2,1.09,.42],[.2,1.09,.42]]})};
 if(t<T.SIL)return {x:-1.04,y:F,z:-1.35,ry:RT90,p:pedal(t,3.2,{hy:-.7,lean:.3,mouth:.1,brow:.1,hp:.12+.08*sin(t*2)})};
 const kn=[T.K1,T.K2,T.K3].reduce((s,a)=>s+bump(t,a,a+.18),0);
 if(t<T.NOT)return {x:1.65,y:F+.05*kn,z:-1.5,ry:.35,p:st(t,{hand:[[-.3,.9,.2],[.24,1.4,.12]],hp:-.3,hy:.35+.2*sin(t*1.5),brow:1,mouth:.2+.4*kn})};
 if(t<T.OPEN){const u=ss(t,T.BELOW-.1,T.BELOW+.35);return {x:1.65+.05*u,y:F,z:-1.5,ry:lerp(.35,-.95,u),p:st(t,{hand:[[-.28,.9+.3*u,.25],[.26,1.1+.1*u,.35]],hp:lerp(-.3,.45,u),hy:.3*(1-u),brow:1,mouth:.2+.7*u,lean:-.1*u})}}
 wd('pan',[.4,1.2,.3],[.95,1.72,.3]);return {x:1.75,y:F,z:-1.6,ry:-.75,p:st(t,{hip:.8,lean:-.14,foot:[[-.2,0,-.1],[.2,0,.15]],hand:[[-.3,1.25,.35],[.4,1.2+.02*sin(t*22),.3]],mouth:t>T.END?1:.6,brow:1,hp:.18})}}

// ---------- world functions ----------
const d1=t=>lerp(0,FL,cl(pr(t,T.DIG-.15,T.DZ-.05)));
const x2=t=>lerp(PA,XL,Math.pow(pr(t,T.LAD+.35,T.RAIN+.5),.85));
const wl=t=>{const up=ss(t,T.SNIZ-.15,T.KROV+.7),dn=pr(t,T.VYK,T.ZAKR-.1);return FL+.78*up*(1-dn)+(up>.02&&dn<.98?.04*sin(t*3):0)};
const bedX=t=>-1.5+1.2*sin((t-T.KROV)*1.15)*pr(t,T.KROV-.3,T.KROV+.6);
let ST={};
function update(t){pools.forEach(p=>p.begin());ST={};const boomed=t>=T.HOUSE;const after=t>=T.BOOM;const pre=t<T.YEAR;
 // --- earth state
 const fin=t>=T.BEND+.7,built=t>=T.ZAL;const D1=d1(t),X2=x2(t);
 const oldState=pre;dig1.S(PA,PB,FL,t<T.DZ&&!oldState?D1:FL);dig2.S(XL,X2,FL,t<T.RAIN+.6?0:FL);if(oldState){dig1.S(PA,PB,FL,0);dig2.S(XL,PA,FL,0)}
 patch.visible=t<T.DZ-.4;
 const bu=ss(t,T.ZAL,T.SVER-.1),rf=ss(t,T.ZAL+.25,T.SVER),cp=t>=T.SVER?pr(t,T.SVER,T.SVER+.75):0,tn=ss(t,T.BEND-.4,T.BEND+.7);
 wL.S(XL,XL+.18,FL,lerp(FL,CE,bu));wR.S(XR-.18,XR,lerp(FL,CE,built?tn*.92:0),lerp(FL,CE,bu));wBk.S(XL,XR,FL,lerp(FL,CE,bu));roofL.S(XL,lerp(XL,HA,rf),CE,-1);roofR.S(lerp(XR,HB,rf),XR,CE,-1);
 sepU.S(XR,PA,lerp(0,-1.5,bu),0);if(bu<=0)sepU.visible=false;sepL.S(XR,PA,FL,lerp(FL,-1.5,bu)*(1)+0);if(tn>0)sepL.S(lerp(XR,PA,tn),PA,FL,-1.5);if(bu<=0)sepL.visible=false;
 const drop=(1-eo(cp))*2.2;for(const [m,a,b] of[[capL,XL,HA],[capR,HB,XR]]){m.S(a,b,-1,-1+cp);if(cp<=0)m.visible=false}
 if(cp>0&&cp<1)for(let i=0;i<60;i++){const u=(t*2.4+hash(i))%1;grit.put(_p.set(lerp(XL,HA,hash(i+4)),lerp(-.05,-1+cp,u),-.15-.5*hash(i+8)),_q.setFromEuler(_e.set(i,t*5,0)),_s.setScalar(.09+.09*hash(i)),0x7d5232)}
 plugH.S(HA,HB,CE,lerp(CE,0,ss(t,T.POV,T.BEND)));if(t<T.POV)plugH.visible=false;roofH.visible=t>=T.POV+.35;tunR.S(XR-.18,lerp(XR,PA+.02,tn),-1.65,-1.5);tunBk.S(XR,lerp(XR,PB,tn),FL,-1.5);shW.S(PB-.18,PB,FL,lerp(FL,-.05,ss(t,T.BEND,T.ZAST-.4)));shL.S(PA,PA+.16,-1.5,lerp(-1.5,-.05,ss(t,T.BEND,T.ZAST-.4)));if(tn<=0)tunR.visible=tunBk.visible=shW.visible=shL.visible=false;
 // reveal
 const rv=eio(pr(t,T.REV,T.REV+.9));const cb=lerp(FL,GB,rv);covA.S(-4.2,PA,GB,cb);covB.S(PA,PB,GB,Math.min(FL-.4,cb));covC.S(PB,5.2,GB,cb);GP.visible=lad3.visible=t>=T.REV-.05;grL.intensity=t>=T.REV?13*rv:0;
 if(rv>0&&rv<1)for(let i=0;i<46;i++)puff(lerp(-4.2,5.2,i/45),cb+.1*sin(i),.05,.2+.18*hash(i),i%2?0x9a6a42:0xc9a070);
 // --- house & floor
 const dayOpen=t>=T.DIG-.25&&!pre;fH2.visible=!dayOpen;fH1.visible=t<T.LAD+1||t>=T.POV+.3;floorG.visible=true;ruins.visible=t>=T.CRK;house.visible=t<T.HOUSE+3.2;trees.visible=town.visible=t<T.BOOM+1.2;fence.visible=t<T.BOOM+1.3;
 const tb=t-(T.HOUSE-.05);for(const m of frag){const i=m.userData.i,dl=.35*(m.userData.p.x-HX0)/10+.1*hash(i),u=Math.max(0,tb-dl);const sk=after&&u==0?.03*sin(t*60+i):0;m.position.copy(m.userData.p);m.position.x+=sk;m.rotation.copy(m.userData.r);if(u>0){const v=9+12*hash(i+2);m.position.x+=v*u+6*u*u;m.position.y+=(5+7*hash(i+4))*u-4*u*u;m.position.z+=(hash(i+6)-.5)*9*u;m.rotation.x+=u*5*(hash(i)-.5);m.rotation.z-=u*(3+5*hash(i+1));m.rotation.y+=u*4*(hash(i+3)-.5)}}
 // --- bunker items
 const pu=i=>eback(pr(t,T.BALK-.15+i*.14,T.BALK+.25+i*.14));posts.forEach(([m,x],i)=>{const u=pu(i);m.visible=u>.01&&t<T.YEAR+999&&!pre;const sh=t>=T.CRK&&t<T.PED2?.03*sin(t*50+i):0;m.position.set(x+sh,FL+(CE-FL)*u/2,-3.1+(i%2)*.0);m.scale.set(.2,(CE-FL)*u,.2)});cross.forEach((m,i)=>{const u=eback(pr(t,T.BALK+.3+i*.1,T.BALK+.7+i*.1));m.visible=u>.01;m.position.set(-.45,CE-.12-(t>=T.CRK&&t<T.HOLD?.03*Math.abs(sin(t*23)):0),-3.1+i*.6);m.scale.set(5.2*u,.2,.2)});
 lad1.visible=t>=T.ZAL&&t<T.POV;lad2.visible=t>=T.BEND+.5;
 lid1.visible=t>=T.SVER&&t<T.POV;lid1.rotation.z=t<T.ZAKR?1.9:lerp(1.9,0,ei(pr(t,T.ZAKR+.1,T.ZAKR+.8)));if(t>=T.TASH&&t<T.HIT)lid1.rotation.z=t<T.NIGHT?1.9:0;if(t>=T.HIT)lid1.rotation.z=lerp(0,1.9,ss(t,T.HIT,T.RAY));
 lid2.visible=t>=T.BEND+.4;{let a=1.9;if(t>=T.STUCK-.25)a=lerp(1.9,.42,eo(pr(t,T.STUCK-.25,T.STUCK+.1)))+(t<T.BEAT?.05*sin(t*45):-.05*Math.abs(sin((t-T.BEAT)*2*PI*1.25)));if(t>=T.SLAM)a=lerp(.4,0,ei(pr(t,T.SLAM,T.SLAM+.18)));if(t>=T.BEND+.4&&t<T.SIR)a=lerp(1.9,0,pr(t,T.ZAST-.3,T.ZAST));if(t>=T.SIR&&t<T.STUCK-.25)a=1.9;lid2.rotation.z=a}
 const W0=wl(t),wet=W0>FL+.03&&t>=T.SNIZ-.2&&t<T.ZAKR;waterB.visible=waterTop.visible=wet;if(wet){waterB.position.set((XL+XR)/2,(FL+W0)/2,ZB/2);waterB.scale.set(XR-XL-.36,W0-FL,-ZB-.06);waterTop.position.set((XL+XR)/2,W0,-.06);waterTop.scale.set(XR-XL-.36,.06,.05);
  if(t<T.NAS)for(let i=0;i<12;i++){const u=(t*1.6+hash(i))%1;puff(lerp(XL+.4,XR-.4,hash(i+3)),lerp(FL,W0+.25,u),-.5-hash(i)*1.4,.1*sin(PI*u)+.03,0xbfeaff)}}
 bed.visible=t>=T.SVER+.6&&!pre;{const f=wet&&W0>FL+.4;bed.position.set(t>=T.SNIZ&&t<T.ZAKR?bedX(Math.min(t,T.NAS)):-1.5,f?W0-.38:FL,t>=T.ZAKR?-3.3:-1.6);bed.rotation.z=f?.09*sin(t*2.6):0;if(t>=T.ZAKR)bed.position.x=-2.0}
 pump.visible=t>=T.NAS-.3&&t<T.ZAKR+.0;pump.scale.setScalar(Math.max(.01,eback(pr(t,T.NAS-.3,T.NAS+.05))));pump.rotation.z=t>T.VYK?.03*sin(t*50):0;const hu=pr(t,T.NAS-.1,T.VYK+.1);hose.visible=hu>0&&t<T.ZAKR;hose.geometry.setDrawRange(0,Math.floor(60*hu)*8*6);
 // jet to the neighbour
 NB.r.visible=t>=T.SVER&&t<T.ZAKR;if(NB.r.visible){const h=t>T.SOS?1:0,k=pr(t,T.SOS,T.SOS+.25);NB.r.position.set(8.7+.35*eo(pr(t,T.SOS,T.SOS+.5)),.12,-1.3);NB.r.rotation.y=-RT90+.75;posePerson(NB,h?st(t,{lean:-.25*k,hand:[[-.5,1.45+.15*sin(t*15),.3],[.5,1.45+.15*cos(t*15),.3]],foot:[[-.2,0,.2],[.2,.2*Math.abs(sin(t*9)),-.1]],mouth:1,brow:1}):st(t,{hand:[[-.2,1.0,.4],[.2,1.02+.03*sin(t*5),.4]],mouth:.1}),t);const hf=pr(t,T.SOS+.05,T.SOS+1.1);nbHat.position.set(0,.13+1.6*sin(PI*hf*.6)*(hf>0?1:0),-1.5*hf);nbHat.rotation.x=-6*hf;
  if(t>T.SOS-.3){for(let i=0;i<46;i++){const u=((i/46)+t*2.2)%1;const reach=pr(t,T.SOS-.3,T.SOS);if(u>reach)continue;puff(lerp(6.15,8.72,u),1.55+.55*u-.98*u*u+.03*sin(i*3),lerp(-.9,-1.15,u),.1+.12*u,i%3?0x7cc8f0:0xffffff)}if(k>0)for(let i=0;i<26;i++){const u=.25+.75*((t*1.8+hash(i))%1),a=hash(i+5)*PI*2;puff(8.85+cos(a)*1.2*u,1.2+(sin(a)+.6)*u*1.1-1.4*u*u,-1.35,.1*(1-u)+.02,0xd6f0ff)}}}
 const pp=ss(t,T.TRUB,T.FILT-.2);pipe.visible=pp>0;pipeS.scale.set(.13,lerp(.05,3.25,pp),.13);pipeT.visible=t>=T.TRUB;pipeT.position.y=-2.2+lerp(.05,3.25,pp);if(t>=T.HOUSE+.3){pipeS.scale.y=2.75;pipeT.position.y=.55}filt.visible=t>=T.FILT-.15;filt.scale.setScalar(Math.max(.01,eback(pr(t,T.FILT-.15,T.FILT+.25))));fan.visible=t>=T.FILT;
 const on=t>=T.LAMP-.25&&t<T.OUT||t>=T.PED2+.45;let li=on?1:0;if(t>=T.CRK&&t<T.OUT)li=hash(Math.floor(t*14))>.4?1:.2;if(t>=T.PED2+.45&&t<T.HOLD)li=hash(Math.floor(t*12))>.45?1:.25;if(t>=T.NIGHT&&t<T.RATS)li=.0;bulb.visible=t>=T.DARK-.4;bulb.rotation.z=t>=T.BOOM&&t<T.HOLD+1?.4*sin(t*7):.04*sin(t*2);bulbS.material=li>.3?M.bulb:M.bulbO;lampL.intensity=bulb.visible?8.5*li:0;fanR.rotation.z=on?t*(t<T.WAIT?16:7):0;
 bike.visible=t>=T.DARK-.4;bike.position.z=t>=T.SIL?-2.7:-1.35;const spd=t<T.TASH?11:t<T.HOLD?16:t<T.SIL?3.2:0;const riding=t>=T.PED&&t<T.TASH||t>=T.PED2-.1&&t<T.SIL;fly.rotation.z=riding?-t*spd*1.6:0;crank.forEach((c,i)=>{const p=riding?t*spd:.6;const s=i?-1:1;setSeg(c,V(.06,.42,s*.1),V(.06+.15*cos(p)*s,.42+.15*sin(p)*s,s*.1),.025)});
 shelf.visible=t>=T.TASH-.1;goods.forEach((g,i)=>{const row=(i/7)|0,t0=[T.TASH+.45,T.TUSH+.1,T.GRE+.1][row]+(i%7)*.06;let u=eback(pr(t,t0,t0+.25));if(t>=T.WAIT)u=hash(i+2)>.55?1:0;g.visible=u>.01;g.scale.setScalar(Math.max(.01,u));g.rotation.z=t>=T.BOOM&&t<T.HOLD?.12*sin(t*37+i):0});
 tally.visible=t>=T.WAIT;
 // mud / rain
 mudG.visible=t>=T.RAIN&&t<T.BALK+.35;if(mudG.visible){const u=ss(t,T.YAMA-.1,T.YAMA+1.1)*(1-pr(t,T.BALK-.1,T.BALK+.35));mudG.scale.y=1.9;mudG.position.set(-.35,FL-.6+1.0*u,-.62)}
 const rain=t>=T.RAIN-.1&&t<T.SVER+.4;if(rain){for(let i=0;i<330;i++){const u=(t*2.1+hash(i))%1;const x=-6+13*hash(i+3)+.6*u;drops.put(_p.set(x,8-13*u*1.0,.25+2.2*hash(i+9)),_q.setFromEuler(_e.set(0,0,.07)),_s.set(.012,.5,.012))}
  if(t<T.ZAL+.4)for(let i=0;i<34;i++){const L=i%2,u=(t*1.5+hash(i))%1;puff((L?XL+.12:PA-.6)+(L?.5:-.5)*u*hash(i+2),lerp(-.1,FL+.2,u*u),-.3-.8*hash(i+5),.13+.14*hash(i),i%3?0x7a5232:0x5f3e26)}}
 // digging dirt
 if(t>=T.DIG&&t<T.DZ)for(let k=0;k<3;k++){const t0=T.DIG+Math.floor((t-T.DIG)*2.3-k)/2.3+.1;burst(t,t0,3.8,d1(t0)+.7,-.7,16,0x8a5c38,3.4,1.1,.14,7,k*9)}
 if(t>=T.LEV&&t<T.RAIN)for(let k=0;k<3;k++){const t0=T.LEV+Math.floor((t-T.LEV)*3.2-k)/3.2;burst(t,t0,x2(t0)+.1,FL+1.1,-.6,16,0x8a5c38,3,1,.14,7,k*9)}
 if(t>=T.POV+.3&&t<T.ZAST)for(let k=0;k<3;k++){const t0=T.POV+Math.floor((t-T.POV)*3-k)/3;burst(t,t0,lerp(1.3,3.4,ss(t0,T.BEND-.4,T.ZAST-.3)),FL+.9,-.6,14,0x8a5c38,2.6,.9,.12,7,k*9)}
 spk(t,T.DZ,3.75,FL+.06,-.55,40,4.2,.6);spk(t,T.BET+.25,3.8,FL+.1,-.5,10,2);dust(t,T.HVAT+.55,3.7,.2,-.8,14,1.6,.9);posts.forEach(([m,x],i)=>dust(t,T.BALK-.05+i*.14,x,FL,-2.4,6,.7,.5,.2));dust(t,T.SVER+.6,-1,.1,-.4,24,3.4,.9,.3);dust(t,T.SLAM+.1,3.7,.2,-.6,18,1.7,.9);spk(t,T.SLAM+.15,3.7,.1,-.4,26,3.6);for(let k=0;k<3;k++)spk(t,T.BEAT+.2+.4*k,3.75,-.1,-1,12,2.6,.35);dust(t,T.ZAKR+.75,1.5,.2,-.6,14,1.4,.8);
 // rays
 const R1=t>=T.RAD1&&t<T.SNIZ;if(R1)for(let i=0;i<7;i++){const x=-4+i*1.05;ray(x-.7,6.5,x,-.55-.25*hash(i),t,i*.4,.12)}
 if(t>=T.RAY&&t<T.POV+.35)for(let i=0;i<5;i++){const x=HA+.12+i*.22;ray(x+.0,7,x,FL+.1,t,i*.35)}
 if(t>=T.ZAST-.55&&t<T.SIR){for(let i=0;i<5;i++){const x=PA+.25+i*.2;ray(x,7,x,FL+.08,t,i*.35)}for(let i=0;i<2;i++)ray(3.1,FL+.5+.5*i,2.35,FL+.6+.5*i,t*.35,i*.4)}
 // rats
 RT.forEach((g,i)=>{g.visible=t>=T.HRU-.1&&t<T.CAT+.6;if(!g.visible)return;const s=i%2?1:-1,z=-.5-1.9*hash(i+2);let x=s*(1.0+1.1*hash(i))-.5,y=FL,ry=-s*RT90;if(t<T.RATS){x=1.1-.8+.17*i;y=FL+[.14,.79,1.44][i%3];ry=.2*sin(t*8+i);g.position.set(x,y,-3.2);g.rotation.set(0,ry,0);return}
  const u=t-T.RATS;x=lerp(s*3,x,eo(cl(u*1.8)))+.18*sin(t*7+i);y=FL+.28*Math.abs(sin(t*9+i*2));const kt=T.OTB+.1+.14*i;if(t>kt){const v=t-kt;x+=s*7*v;y+=5*v-6*v*v;g.rotation.set(v*9,ry,v*7)}else g.rotation.set(0,ry+.4*sin(t*6+i),0);g.position.set(x,y,z);g.visible=Math.abs(x+.5)<2.75||t<kt&&x>XL&&x<XR;if(x<XL+.2||x>XR-.2)g.visible=false;if(t>kt)spk(t,kt,s*1.2-.5,FL+.5,-1,8,2,.25)});
 // --- hero
 const h=heroAt(t);HERO.r.position.set(h.x,h.y,h.z);HERO.r.rotation.y=h.ry;posePerson(HERO,h.p,t);HERO.r.visible=!(t>=T.FLASH&&t<T.CRK-.02);hBeard.visible=t>=T.WAIT;const bl=t>=T.ZAKR+.7&&t<T.DARK?ss(t,T.ZAKR+.7,T.ZAD+.6)*(1-pr(t,T.FILT,T.FILT+.5)):0;skinM.color.copy(SK0).lerp(SKB,bl*.8);if(bl>.3&&t<T.TRUB)for(let i=0;i<5;i++){const u=(t*1.3+i/5)%1;puff(h.x+.35+.3*u,FL+1.45+.5*u,-.6,.06*(1-u)+.02,0xffffff)}
 crate.visible=!!h.carry;if(h.carry){crate.position.set(h.x+.42,h.y+.98,h.z+.16);crate.rotation.y=-.3}
 // --- cat
 CAT.visible=false;CAT.hel.visible=t>=T.KOT-.1;if(t>=T.CAT&&t<T.HIT){const u=pr(t,T.CAT,T.CAT+.5);poseCat(lerp(2.4,.2,eo(u)),FL+1.1*sin(PI*u)*(u<1?1:0),-1.0,-.15,t,1,1.7)}
 else if(t>=T.HIT&&t<T.SIR)poseCat(-2.6,FL,-1.6,.5,t);else if(t>=T.SIR&&t<T.FLASH){if(h.cat){const o=V(.12,.98,.42).applyAxisAngle(UP,h.ry);poseCat(h.x+o.x,h.y+o.y-.1,h.z+o.z+.12,.2,t,1,.95)}else if(t<T.KOTA+.35)poseCat(-1.6,.14,-1.0,.4,t);else poseCat(2.6,FL,-1.1,.7,t)}
 else if(t>=T.CRK&&t<T.WAIT)poseCat(.5,FL+.08*Math.abs(sin(t*13))*(t<T.PED2?1:0),-1.0,-.3,t);else if(t>=T.WAIT)poseCat(t>=T.SIL?-.5:1.65,FL,-.9,t>=T.SIL?.7:-.25,t,1.75,1.25);
 // --- siren
 siren.visible=t>=T.HIT-.1&&t<T.BOOM+1.2;const sr=t>=T.SIR-.1&&t<T.BOOM;sirB.material.color.set(sr&&sin(t*16)>0?0xffee88:0xc02010);sirH.scale.setScalar(sr?1+.07*sin(t*30):1);if(sr&&t<T.KOTA)for(let k=0;k<3;k++){const u=(t*1.6+k/3)%1;for(let i=0;i<9;i++)for(const s of[-1,1]){const a=(i/8-.5)*1.6;rays.put(_p.set(-6.6+s*(.9+1.6*u)*cos(a),3.7+(.9+1.6*u)*sin(a),-1.4),_q.setFromEuler(_e.set(0,0,s*a)),_s.set(.03*(1-u),.24,.03*(1-u)))}}
 // --- blast
 if(pre)mushroom(t+.9);if(t>=T.BOOM-.02&&t<T.CRK)mushroom((t-T.BOOM)*1.05+.05);if(t>=T.BOOM){const u=t-T.BOOM-.55;if(u>0&&t<T.CRK)for(let i=0;i<70;i++){const x=-34+36*u+3*hash(i);puff(x-6*hash(i+3),.4+5.5*Math.pow(hash(i+7),1.6),-.6-14*hash(i+5),.8+1.2*hash(i),[0xe8b26a,0xc98a4a,0xfff0c0][i%3])}}
 if(t>=T.CRK&&t<T.HOLD+.4){for(let i=0;i<40;i++){const u=(t*1.1+hash(i))%1;grit.put(_p.set(lerp(XL+.2,XR-.2,hash(i+2)),lerp(CE,FL,u*u),-.4-2*hash(i+6)),Q0,_s.setScalar(.03+.05*hash(i)),0xb9b2a6)}for(let i=0;i<10;i++){const u=(t*.8+hash(i+30))%1;puff(lerp(XL+.3,XR-.3,hash(i+12)),CE-.1-.6*u,-.8,.16*sin(PI*u),0xcfc6b6)}}
 if(t>=T.YEAR&&t<T.HVAT)for(let k=0;k<4;k++){const X=-34+13*k,u=(t-T.YEAR+.5)*(.5+.13*k),hh=26*u*u+8*u;for(let i=0;i<70;i++){const q=i/70;puff(X+8*q*q*hh/40,q*hh,-150,.8+1.3*(1-q)+.3*hash(i),q>.93?0xffa02a:0xffffff)}puff(X+8*hh/40+.2,hh+1.4,-150,1.15,0xd8402f)}
 // --- floor hatch and grandpa
 const kn=[T.K1,T.K2,T.K3,T.BELOW+.7,T.BELOW+.88,T.BELOW+1.06].map(a=>bump(t,a,a+.16)*(t>=a&&t<a+.16?1:0)).reduce((a,b)=>a+b,0);holeF.visible=lidF.visible=t>=T.WAIT;const op=eback(pr(t,T.OPEN,T.OPEN+.5));lidF.position.y=FL+.05+.1*kn;lidF.rotation.z=op*1.95;if(t>=T.SIL&&kn>.1)for(let i=0;i<8;i++)puff(FHX+cos(i*.8)*.65,FL+.12,FHZ+sin(i*.8)*.5,.1*kn,0xd8cdb8);dust(t,T.OPEN,FHX,FL+.1,FHZ,20,1.4,1.1,.3,0xd8d0b8);
 GD.r.visible=t>=T.OPEN;if(t>=T.OPEN){const u=eo(pr(t,T.OPEN+.15,T.OPEN+1.1));const sp=t>=T.GR&&t<T.END+.75?Math.abs(sin(t*13)):0;GD.r.position.set(FHX,lerp(FL-2.0,FL-.62,u)+.02*sin(t*3),FHZ);GD.r.rotation.y=lerp(-.25,.42,ss(t,T.GR-.4,T.GR+.1));posePerson(GD,{hip:.88,hand:[[-.42,.86,.25],t>T.Y62?[.34,1.35+.05*sin(t*7),.42]:[.42,.86,.25]],mouth:sp,brow:.8,hr:.1*sin(t*2.2),hy:.12*sin(t*1.7)},t)}
 ST.h=h;return shotAt(t)}

// ---------- shots: p — точка в кадре, w — ширина кадра в метрах, az/el — градусы ----------
const SH=[];const sh=(a,b,o)=>{if(b>a+.03)SH.push(Object.assign({a,b,az:[0,0],el:[5,5]},o))};
sh(0,T.YEAR,{env:'blast',p:[[-4,6],[-3.2,5.4]],w:[23,17],az:[4,3],el:[1,1]});
sh(T.YEAR,T.HVAT,{env:'day',p:[[-6.4,1.7],[-6.4,1.5]],w:[4.6,3.0],az:[8,4],el:[3,3]});
sh(T.HVAT,T.DIG-.25,{env:'day',p:[[-3.0,1.9],[1.4,1.7]],w:[9,8],az:[8,-4],el:[4,5]});
sh(T.DIG-.25,T.DZ-.12,{env:'day',p:[[3.2,.6],[3.4,-2.2]],w:[7,4.6],az:[-8,-3],el:[7,6]});
sh(T.DZ-.12,T.LAD,{env:'day',p:[[3.65,-2.75],[3.6,-2.8]],w:[3.3,2.7],az:[-5,4],el:[6,10],shk:.03});
sh(T.LAD,T.RAIN,{env:'day',p:[[2.7,-2.0],[.4,-1.9]],w:[4.6,8.0],az:[6,-3],el:[6,6]});
sh(T.RAIN,T.BALK-.3,{env:'storm',p:[[-.3,-1.0],[-.4,-2.3]],w:[9.4,4.6],az:[4,-5],el:[7,7]});
sh(T.BALK-.3,T.SVER,{env:'storm',p:[[-.4,-1.9],[-.4,-2.0]],w:[7.6,7.2],az:[-8,6],el:[7,7]});
sh(T.SVER,T.SNIZ,{env:'eve',p:[[-.4,-.5],[-.3,-.7]],w:[7.8,8.6],az:[6,0],el:[6,6]});
sh(T.SNIZ,T.NAS-.35,{env:'eve',p:[[-.6,-2.1],[-.6,-2.0]],w:[6.4,6.0],az:[-10,8],el:[9,8]});
sh(T.NAS-.35,T.SOS-.35,{env:'eve',p:[[.2,-2.2],[1.8,-.9]],w:[5.0,8.0],az:[-6,0],el:[7,6]});
sh(T.SOS-.35,T.ZAKR-.02,{env:'eve',p:[[7.8,1.3],[8.2,1.3]],w:[4.6,4.2],az:[-14,-8],el:[4,4]});
sh(T.ZAKR-.02,T.ZAD-.25,{env:'eve',p:[[1.4,-.7],[1.4,-1.0]],w:[5.2,4.4],az:[8,4],el:[10,8]});
sh(T.ZAD-.25,T.TRUB,{env:'night',am:.75,p:[[.1,-2.35],[.1,-2.3]],w:[2.9,2.3],az:[-4,4],el:[4,4]});
sh(T.TRUB,T.DARK,{env:'eve',p:[[-1.5,-1.4],[-1.7,-1.5]],w:[7.2,5.0],az:[8,2],el:[6,6]});
sh(T.DARK,T.PED-.1,{env:'night',am:.25,p:[[-1.2,-2.4],[-1.2,-2.4]],w:[4,3.6],az:[4,0],el:[4,4]});
sh(T.PED-.1,T.TASH-.1,{env:'night',p:[[-1.1,-2.4],[-1.3,-2.2]],w:[3.8,4.8],az:[-10,6],el:[6,6]});
sh(T.TASH-.1,T.NIGHT,{env:'eve',p:[[-.5,-2.0],[-.3,-2.0]],w:[6.6,6.0],az:[7,-6],el:[6,6]});
sh(T.NIGHT,T.RATS,{env:'night',am:.45,p:[[-.6,-2.2],[-.2,-2.3]],w:[5.0,4.0],az:[-3,5],el:[5,5]});
sh(T.RATS,T.CAT,{env:'night',p:[[-.5,-2.2],[-.5,-2.1]],w:[5.4,5.8],az:[8,-6],el:[8,8],shk:.02});
sh(T.CAT,T.HIT,{env:'night',p:[[-.5,-2.5],[-.65,-2.5]],w:[4.0,3.5],az:[-3,3],el:[5,5]});
sh(T.HIT,T.POV,{env:'eve',p:[[.0,-1.7],[.2,-1.5]],w:[6.4,7.0],az:[4,-2],el:[6,6]});
sh(T.POV,T.SIR,{env:'eve',p:[[1.6,-1.5],[1.8,-1.5]],w:[7.0,6.8],az:[-6,4],el:[6,6]});
sh(T.SIR,T.KOTA-.05,{env:'red',p:[[-6.4,2.6],[-6.3,2.3]],w:[5.6,4.6],az:[8,4],el:[2,2],shk:.015});
sh(T.KOTA-.05,T.JUMP,{env:'red',p:[[-4.8,1.6],[2.6,1.2]],w:[6.6,6.2],az:[6,-4],el:[4,5]});
sh(T.JUMP,T.STUCK-.05,{env:'red',p:[[3.6,-.2],[3.6,-1.4]],w:[5.4,5.2],az:[-6,-4],el:[6,6]});
sh(T.STUCK-.05,T.FLASH,{env:'red',p:[[3.65,-.7],[3.65,-.75]],w:[3.7,3.4],az:[-8,5],el:[2,4]});
sh(T.FLASH,T.BOOM,{env:'red',p:[[-3,4.6],[-3,4.8]],w:[19,20],az:[3,3],el:[1,1]});
sh(T.BOOM,T.HOUSE-.1,{env:'blast',p:[[-4,6.2],[-3,5.6]],w:[25,21],az:[4,3],el:[1,1],shk:.12});
sh(T.HOUSE-.1,T.CRK,{env:'blast',p:[[1.2,2.0],[1.8,1.4]],w:[13.5,14.5],az:[4,6],el:[4,4],shk:.1});
sh(T.CRK,T.PED2-.1,{env:'ash',am:.6,p:[[-.7,-2.2],[-.8,-2.25]],w:[5.6,4.4],az:[-5,4],el:[6,6],shk:.07});
sh(T.PED2-.1,T.WAIT,{env:'ash',am:.6,p:[[-1.0,-2.3],[-.8,-2.2]],w:[3.6,4.8],az:[-10,5],el:[6,6],shk:.02});
sh(T.WAIT,T.SIL,{env:'ash',p:[[-.4,-2.0],[-.4,-2.2]],w:[6.4,4.6],az:[-6,4],el:[6,6]});
sh(T.SIL,T.NOT,{env:'ash',am:.8,p:[[.9,-2.3],[1.0,-2.3]],w:[4.2,3.6],az:[3,7],el:[5,5]});
sh(T.NOT,T.OPEN,{env:'ash',am:.8,p:[[.8,-2.5],[.8,-2.7]],w:[4.0,3.6],az:[5,1],el:[9,12]});
sh(T.OPEN,T.REV,{env:'ash',p:[[.8,-2.45],[.85,-2.4]],w:[4.2,3.5],az:[2,-3],el:[8,6]});
sh(T.REV,TOTAL+1,{env:'ash',p:[[.8,-2.5],[.5,-3.9]],w:[3.8,10.2],az:[-3,0],el:[6,4],ez:1.9});
const shotAt=t=>SH.find(s=>t>=s.a&&t<s.b)||SH[SH.length-1];let curEnv='';
const vf=FOV*PI/180,tw=2*Math.tan(vf/2)*W/H;
function camFor(t,s){if(s.env!=curEnv){setEnv(s.env);curEnv=s.env}const e0=ENV[s.env];hemi.intensity=e0.hemi*(s.am??1);sunL.intensity=e0.sun*(s.am??1);
 const u=pr(t,s.a,s.ez?s.a+s.ez:s.b),e=eio(u)*.75+u*.25;const zk=s.zk??(s.p[1][1]<-.2&&s.w[1]>4.9&&!s.ez?.87:1),w=lerp(s.w[0],s.w[1],e)*zk,d=w/tw,az=lerp(s.az[0],s.az[1],e)*PI/180,el=lerp(s.el[0],s.el[1],e)*PI/180;
 const y0_=s.p[1][1],x=lerp(s.p[0][0],s.p[1][0],e),y=lerp(s.p[0][1],s.p[1][1],e)+(y0_<-.2?.1:.06)*w;const c=V(x,y,-1);cam.position.set(x+sin(az)*cos(el)*d,Math.max(y+sin(el)*d,y>0?.4:-99),-1+cos(az)*cos(el)*d);cam.position.x+=.01*w*sin(t*1.3)*.4;cam.position.y+=.004*w*sin(t*1.7);
 cam.near=.5;cam.lookAt(c);const k=(t0,du,a)=>{if(t>=t0&&t<t0+du){const q=(1-pr(t,t0,t0+du))*a*w*.12;cam.position.y+=sin(t*91)*q;cam.position.x+=sin(t*73)*q}};k(T.DZ,.5,.12);k(T.SVER+.6,.4,.08);k(T.ZAKR+.78,.35,.1);k(T.SLAM+.12,.4,.16);k(T.BOOM,2.4,.16);for(const a of[T.K1,T.K2,T.K3])k(a,.15,.05);k(T.OPEN,.35,.08);
 if(s.shk){cam.position.x+=s.shk*w*.05*sin(t*67);cam.position.y+=s.shk*w*.05*sin(t*83)}cam.updateMatrixWorld()}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('ядерной войны год дзынь бетон ливень балки радиацию радиация вода насос соседа люк задыхаешься фильтр педали крысы сковородкой кот прямой поворотом сирена заело захлопнул вспышка удар держит тысячу тук снизу шестьдесят второй'.split(' '));
const {caption,drawTag,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY});
const TAGS=[['БЕТОН?!',T.BET,T.LAD-.05,[3.9,FL-.15,0]],['БАЛКИ',T.BALK+.35,T.ZAL+.1,[-1.05,-2.2,-3]],['БЕТОН 30 СМ',T.ZAL+.55,T.SVER+.05,[-1.6,-1.15,0]],['1 МЕТР ЗЕМЛИ',T.SVER+.7,T.SNIZ-.1,[-1.4,-.5,0]],['НАСОС',T.NAS+.05,T.SOS-.4,[.35,FL+.4,-1]],['ФИЛЬТР',T.FILT+.1,T.DARK,[-2.35,-2.3,-1.6]],
 ['СВЕТ',T.LAMP+.05,T.VENT+.1,[-.5,-1.75,-1.2]],['ВОЗДУХ',T.VENT+.1,T.TASH-.15,[-2.3,-2.35,-1.4]],['ОХРАНА',T.KOT,T.HIT-.05,[.2,FL+1.05,-1]],['ПОВОРОТ',T.BEND+.6,T.ZAST-.1,[2.8,-2.6,-.4]],['СТОП',T.ZAST,T.SIR-.05,[3.7,FL+.15,-.3],'#b6ff2e']];
const MON=[['12 МЕСЯЦЕВ',T.YEAR,T.RAIN,'#3a8fd9'],['10 МЕСЯЦЕВ',T.RAIN,T.SNIZ,'#3a8fd9'],['8 МЕСЯЦЕВ',T.SNIZ,T.ZAKR,'#2f9c8a'],['6 МЕСЯЦЕВ',T.ZAKR,T.TASH-.1,'#d89a1c'],['4 МЕСЯЦА',T.TASH-.1,T.HIT,'#e07a22'],['2 МЕСЯЦА',T.HIT,T.SIR,'#e0532f'],['1 МЕСЯЦ',T.SIR,T.FLASH,'#d5281f'],['0',T.FLASH,T.CRK,'#111111'],['+ 14 ДНЕЙ',T.WAIT,TOTAL,'#5b6470']];
const BADGES=[['÷ 1000',T.THOU+.1,T.SIL-.1,'#4aa84f','#ffffff',84]];
function overlay(t){g2.drawImage(R.domElement,0,0);for(const [x,a,b,bg] of MON)if(t>=a&&t<b)badge(x,W*.5,H*.115,pr(t,a,a+.25),bg,'#ffffff',t<a+.8?54+18*(1-pr(t,a+.3,a+.8)):54);
 for(const [x,a,b,bg,fg,sz] of BADGES)if(t>=a&&t<b)badge(x,W*.5,H*.31,pr(t,a,a+.25)*(1-pr(t,b-.2,b)),bg,fg,sz);
 for(const [x,a,b,p,c] of TAGS){if(t<a||t>=b)continue;_v.set(...p).project(cam);drawTag(x,cl((_v.x+1)/2*W,60*FS,W-60*FS),cl((1-_v.y)/2*H,H*.36,H*.86),pr(t,a,a+.25)*(1-pr(t,b-.12,b)),c)}caption(t)}
window.renderAt=t=>{const s=update(t);camFor(t,s);pools.forEach(p=>p.end());sky.position.copy(cam.position);const tg=V(s.p[1][0],s.p[1][1],-1);sunL.position.copy(tg).addScaledVector(SUN,50);sunL.target.position.copy(tg);const sc=sunL.shadow.camera,r=Math.min(20,Math.max(8,s.w[0]*.9));sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=1;sc.far=140;sc.updateProjectionMatrix();
 const U=post.uniforms;U.time.value=t;U.fade.value=pr(t,TOTAL-.7,TOTAL);let fl=0;U.flashCol.value.setRGB(1,1,1);if(t>=T.YEAR&&t<T.YEAR+.3)fl=1-pr(t,T.YEAR,T.YEAR+.3);if(t>=T.FLASH+.05&&t<T.BOOM)fl=t<T.FLASH+.2?pr(t,T.FLASH+.05,T.FLASH+.2):lerp(1,.86,pr(t,T.FLASH+.2,T.BOOM));if(t>=T.BOOM&&t<T.BOOM+.6)fl=.86*(1-pr(t,T.BOOM,T.BOOM+.6));if(t>=T.DZ&&t<T.DZ+.1)fl=.35;U.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=update(t);camFor(t,s);S.updateMatrixWorld(true);return {tg:s.env,hero:HERO.r.visible&&!(t>=T.SOS-.35&&t<T.ZAKR)?bboxNDC(HERO.r,cam):null}};
console.log('T '+JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(2)])))+' TOTAL '+TOTAL);document.fonts.load('80px Russo').then(()=>{TXT.forEach(t=>t.userData.draw());window.ready=true});
