// «Ты решил собрать машину». Storybook toon 3D (engine from ../pirate). Every event time is taken from WORDS (voice timings),
// so a new voice re-times the whole film automatically. GUIDE rules: hero always active, each part is caused by a threat on screen,
// camera fitted to frame width (car ≈ 65%), X-ray inserts 2–3 s.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const Q=new URLSearchParams(location.search);
const W=+(Q.get('w')||540), H=Math.round(W*16/9), FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;

// ---------- utils ----------
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, pr=(t,a,b)=>cl((t-a)/(b-a)), lerp=(a,b,u)=>a+(b-a)*u;
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, ei=x=>x*x*x;
const eback=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const bump=(t,a,b)=>Math.sin(pr(t,a,b)*Math.PI);
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_c=new THREE.Color(),Q0=new THREE.Quaternion();

// ---------- timeline from the voice ----------
const clean=s=>s.replace(/[.,:!?—…«»"]/g,'').trim();
let cur=0;const wt=(stem,end=false)=>{for(let i=cur;i<WORDS.length;i++){if(clean(WORDS[i][0]).toLowerCase().startsWith(stem)){cur=i+1;return WORDS[i][end?2:1]}}console.log('MISSING '+stem);return WORDS[Math.min(cur,WORDS.length-1)][1]};
const T={};
T.FRAME=wt('рама');T.PUSH=wt('толкаешь');T.STOP0=wt('встаёт');T.ENGINE=wt('мотор');T.XR1=wt('внутри');T.ROAR=wt('мотор');T.SPIN=wt('буксуют');
T.GEAR=wt('коробку');T.XR2=wt('маленькая');T.CLIMB=wt('заползаешь');T.CACT=wt('кактус');T.HIT=wt('бах');T.STEER=wt('руль');T.DODGE=wt('объезжаешь');
T.STOPQ=wt('остановиться');T.CLIFF=wt('обрыв');T.XR3=wt('колодки');T.HALT=wt('замираешь');T.ROCKS=wt('камни');T.BONK=wt('голова');T.SPRING=wt('пружины');T.SMOOTH=wt('плывёт');
T.STEAM=wt('пар');T.RAD=wt('радиатор');T.XR4=wt('жидкость');T.DARK=wt('буря');T.BATT=wt('аккумулятор');T.LIGHT=wt('фары');T.BEAM=wt('свет');
T.BODY=wt('кузов');T.GLASS=wt('стёкла');T.RACE=wt('вперёд');T.R1=wt('горка');T.R2=wt('поворот');T.R3=wt('кочки');T.R4=wt('тормоз');T.OUT=wt('буря');
T.CONG=wt('поздравляю');T.POLICE=wt('полиция');T.ASK=wt('права');T.PUNCH=wt('водить');
const TOTAL=WORDS[WORDS.length-1][2]+2.6;T.HOR=WORDS.find(w=>clean(w[0]).toLowerCase().startsWith('горизонт'))[1];T.XR1E=Math.min(T.ROAR-.15,T.XR1+3.3);T.XR2E=Math.min(T.CLIMB-.1,T.XR2+3.3);T.XR3E=Math.min(T.HALT-.35,T.XR3+2.6);T.XR4E=T.DARK-.15;
window.TOTAL=TOTAL;

// ---------- textures ----------
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const sandTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#e8c27e';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(${200+rnd()*40},${150+rnd()*40},90,.25)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*50,6+rnd()*10,0,0,7);g.fill()}
 for(let i=0;i<900;i++){g.fillStyle=`rgba(${150+rnd()*60},${110+rnd()*40},60,.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}g.strokeStyle='rgba(170,120,60,.3)';g.lineWidth=2;for(let i=0;i<14;i++){const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y-8,w*.6,y+8,w,y);g.stroke()}});
const roadTex=ctex(128,256,(g,w,h)=>{g.fillStyle='#3a3b40';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.08})`;g.fillRect(rnd()*w,rnd()*h,2,2)}g.fillStyle='#f4f1e6';g.fillRect(w/2-5,0,10,h*.5);g.fillStyle='#e8d36a';g.fillRect(4,0,6,h);g.fillRect(w-10,0,6,h)});
const plankTex=ctex(256,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;for(let x=20;x<w;x+=64+rnd()*40){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}});
const tireTex=ctex(128,32,(g,w,h)=>{g.fillStyle='#26262a';g.fillRect(0,0,w,h);g.fillStyle='#38383e';for(let x=0;x<w;x+=8){g.fillRect(x,0,4,h)}});
const xrTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#0d2238';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,200,255,.18)';g.lineWidth=2;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();g.beginPath();g.moveTo(0,x);g.lineTo(w,x);g.stroke()}});

// ---------- materials ----------
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o)), basic=o=>new THREE.MeshBasicMaterial(o);const DS=THREE.DoubleSide;
const M={sand:toon({map:sandTex}),road:toon({map:roadTex}),rail:toon({color:0x3d4552}),railL:toon({color:0x5a6575}),tire:toon({map:tireTex}),rim:toon({color:0xd8dde3}),hub:toon({color:0xe0b23a}),
 engine:toon({color:0xd2382f}),engineD:toon({color:0x8e2420}),steel:toon({color:0xb8c2cc}),steelD:toon({color:0x6b7480}),chrome:toon({color:0xeef2f6}),
 gear:toon({color:0x4f86c6}),seat:toon({color:0x2a2a30}),seatR:toon({color:0xc8323a}),wheelS:toon({color:0x22222a}),disc:toon({color:0xa9b1ba}),caliper:toon({color:0xe0402f}),
 spring:toon({color:0xffc83a}),shock:toon({color:0x30343c}),rad:toon({color:0x9aa3ad}),radD:toon({color:0x3c4450}),fan:toon({color:0x2f3640,side:DS}),
 batt:toon({color:0x2b2d33}),battT:toon({color:0x3fa0e0}),plus:basic({color:0xe0402f}),minus:basic({color:0x111111}),lamp:basic({color:0xfff0b0}),lampOff:toon({color:0xcfd4da}),
 body:toon({color:0x2fa5a0}),bodyD:toon({color:0x1f7a77}),bodyW:toon({color:0xf3efe2}),glass:toon({color:0x9fd8ff,transparent:true,opacity:.35,depthWrite:false,side:DS}),
 beam:basic({color:0xfff2c0,transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending,side:DS}),
 wood:toon({color:0x9a6a3e}),woodD:toon({color:0x5e3d22}),woodL:toon({color:0xd9a868}),roof:toon({color:0x8a8f99,side:DS}),tin:toon({map:plankTex,color:0xa3a9b2,side:DS}),
 cactus:toon({color:0x4f9a45}),cactusD:toon({color:0x2f6f33}),spine:basic({color:0xfff6d0}),rock:toon({color:0xb07a52}),rockD:toon({color:0x8a5a3c}),
 eyeW:basic({color:0xffffff}),pupil:basic({color:0x0b0b10}),hole:basic({color:0x2a0c08}),
 cloud:toon({color:0xffffff,fog:false}),steam:toon({color:0xf4f4f4}),fire:basic({color:0xffb030}),spark:basic({color:0xffe27a}),
 xrGlass:toon({color:0x9fe0ff,transparent:true,opacity:.22,depthWrite:false,side:DS}),xrGrid:basic({map:xrTex}),hot:basic({color:0xff5a2a}),cool:basic({color:0x4ac0ff})};

// ---------- scene ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,0.05,3000);S.fog=new THREE.Fog(0xffffff,30,300);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:V(0,.2,-1)},sunCol:{value:new THREE.Color(1,.9,.6)},sunAmt:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot,sunCol,sunDir;uniform float sunAmt;varying vec3 vp;void main(){vec3 d=normalize(vp);float h=d.y;vec3 c=mix(bot,top,smoothstep(-.1,.5,h));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,600.)*3.+pow(s,8.)*.35)*sunAmt;gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff1dc,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.02;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe0f0ff,0x9fb4c8,1.2);S.add(hemi);
const mesh=(geo,mat,x=0,y=0,z=0,parent=S)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
const grp=(x=0,y=0,z=0,parent=S)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const box=(w,h,d,mat,x,y,z,parent=S)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
const rbox=(w,h,d,r,mat,x,y,z,parent=S)=>mesh(new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z,parent);
const facet=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
const SPH=new THREE.SphereGeometry(1,28,18),SPHs=new THREE.SphereGeometry(1,16,10),DOD=facet(new THREE.DodecahedronGeometry(1,0));
const CYL=new THREE.CylinderGeometry(1,1,1,14);CYL.translate(0,.5,0);const CYLc=new THREE.CylinderGeometry(1,1,1,20);
const CONE=new THREE.ConeGeometry(1,1,10);CONE.translate(0,.5,0);
function setSeg(m,a,b,r){_v.subVectors(b,a);const L=_v.length()||1e-4;m.position.copy(a);m.quaternion.setFromUnitVectors(UP,_v.multiplyScalar(1/L));m.scale.set(r,L,r)}
const shadowAll=g=>g.traverse(o=>{if(o.isMesh)o.castShadow=true});

// ============ CAR PATH (x along the desert; numerically integrated speed profile) ============
const SPK=[[0,0],[T.PUSH,0],[T.PUSH+.4,1.7],[T.STOP0+.35,0],[T.ROAR+.25,0],[T.ROAR+1.1,6],[T.SPIN-.5,6],[T.SPIN,0],[T.CLIMB-.05,0],[T.CLIMB+.8,3.6],[T.HIT-.15,4.2],[T.HIT,0],
 [T.STEER+.6,0],[T.STEER+1.4,5],[T.STOPQ,6],[T.HALT-1.4,7],[T.HALT,0],[T.ROCKS-.01,0],[T.ROCKS,4.2],[T.STEAM,4.5],[T.STEAM+.9,0],[T.DARK,0],[T.DARK+.9,4],[T.BODY-.6,4],[T.BODY,0],
 [T.RACE,0],[T.RACE+1,13],[T.R4-.35,13],[T.R4+.35,3],[T.R4+1.1,11],[T.OUT,11],[T.POLICE,8],[T.ASK-.2,0],[TOTAL+5,0]];
const spdAt=t=>{for(let i=0;i<SPK.length-1;i++)if(t<SPK[i+1][0]){const u=pr(t,SPK[i][0],SPK[i+1][0]);return lerp(SPK[i][1],SPK[i+1][1],u*u*(3-2*u))}return 0};
const DT=1/120,NX=Math.ceil((TOTAL+1)/DT);const XS=new Float32Array(NX+1);{let x=0;const JUMP=T.ROCKS;let jumped=false;for(let i=0;i<=NX;i++){const t=i*DT;if(!jumped&&t>=JUMP){x+=22;jumped=true}XS[i]=x;x+=spdAt(t)*DT}}
const xAt=t=>{const f=cl(t,0,NX*DT)/DT,i=Math.floor(f);return lerp(XS[i],XS[Math.min(i+1,NX)],f-i)};
const FRONT=1.78;
const X_HILL=xAt(T.SPIN)+FRONT-.2, X_CACT=xAt(T.HIT)+FRONT+.32, X_CACT2=xAt(T.DODGE+.4), X_CLIFF=xAt(T.HALT)+FRONT+.08, X_ROCK0=xAt(T.ROCKS)-2, X_ROCK1=xAt(T.STEAM)-3;
const X_RH=xAt(T.R1)+6, X_RT=xAt(T.R2)+4, X_RB=xAt(T.R3)+2, X_ROAD=xAt(T.CONG)-14, X_COP=xAt(T.ASK)+FRONT+2.2, X_GAR=xAt(0);
const zAt=t=>2.1*Math.sin(Math.PI*pr(t,T.DODGE-.7,T.DODGE+1.5))+(-3.2)*Math.sin(Math.PI*pr(t,T.R2-.6,T.R2+1.6));
// ground
function hill(x){return 2.4*Math.exp(-Math.pow((x-X_HILL-6.5)/4.2,2))+1.5*Math.exp(-Math.pow((x-X_RH)/3.6,2))}
function gH(x,z){const az=Math.abs(z);let h=.06*Math.sin(x*.21+z*.13)+.05*Math.sin(x*.47-z*.31);h+=cl((az-6)/25)*(2.5+2.5*Math.sin(x*.05+z*.11)+1.5*Math.sin(x*.13-z*.07));
 h+=hill(x);if(x>X_CLIFF&&x<X_CLIFF+18){const d=Math.min(x-X_CLIFF,X_CLIFF+18-x);h-=28*cl(d/1.0)}
 if(x>X_RB&&x<X_RB+14&&az<4)h+=.18*Math.abs(Math.sin((x-X_RB)*2.2));return h}
const GX0=X_GAR-60,GX1=xAt(TOTAL)+120,GZ=80;const gseg=Math.ceil((GX1-GX0)/.5);
const gGeo=new THREE.PlaneGeometry(GX1-GX0,GZ*2,gseg,64);gGeo.rotateX(-Math.PI/2);{const p=gGeo.attributes.position,uv=gGeo.attributes.uv;const col=new Float32Array(p.count*3);const dk=new THREE.Color(0x4a2c1e);for(let i=0;i<p.count;i++){const x=p.getX(i)+(GX0+GX1)/2,z=p.getZ(i);const h=gH(x,z);p.setX(i,x);p.setY(i,h);uv.setXY(i,x/7,z/7);_c.set(0xffffff).lerp(dk,cl(-h/1.2));col.set([_c.r,_c.g,_c.b],i*3)}gGeo.setAttribute('color',new THREE.BufferAttribute(col,3));gGeo.computeVertexNormals()}
const ground=mesh(gGeo,toon({map:sandTex,vertexColors:true}));
for(const [x0,sg] of[[X_CLIFF,1],[X_CLIFF+18,-1]]){const wl=box(.5,30,170,toon({color:0x8a5a3c}),x0+sg*.45,-15.2,0);for(let i=0;i<14;i++){const r=mesh(DOD,M.rockD,x0+sg*.6,-2-hash(i)*20,(hash(i*3)-.5)*30);r.scale.setScalar(1+hash(i*5)*1.5)}}ground.receiveShadow=true;
const farG=mesh(new THREE.PlaneGeometry(4000,4000).rotateX(-Math.PI/2),M.sand,0,-1.5,0);
// asphalt road at the end
const road=mesh(new THREE.PlaneGeometry(GX1-X_ROAD,7).rotateX(-Math.PI/2),M.road,(GX1+X_ROAD)/2,.03,0);{const uv=road.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i)*(GX1-X_ROAD)/14);road.material.map.repeat.set(1,1)}road.receiveShadow=true;
const roadY=x=>x>X_ROAD?.03:0;

// ============ SET PIECES ============
// garage
const garage=grp(X_GAR-1.5,0,0);{const w=mesh(new THREE.PlaneGeometry(7,4),M.tin,0,2,-4.6,garage);const rf=mesh(new THREE.PlaneGeometry(7.2,8.4),M.roof,0,4.1,-.6,garage);rf.rotation.x=-Math.PI/2+.1;
 for(const x of[-3.3,3.3])for(const z of[-4.4])box(.14,4.1,.14,M.woodD,x,2.05,z,garage);box(2.6,1,.9,M.wood,-1,.5,-4.0,garage);box(2.8,.08,1.2,M.woodL,-1,1.02,-3.95,garage);
 const board=box(2.4,1.4,.05,M.woodL,-1,2.1,-4.55,garage);for(let i=0;i<5;i++){box(.06,.5,.04,M.steelD,-1.9+i*.45,2.1+(i%2)*.3,-4.5,garage)}
 for(let i=0;i<3;i++){const tr=mesh(new THREE.TorusGeometry(.32,.12,8,18),M.tire,2.6,.13+i*.24,-3.8,garage);tr.rotation.x=Math.PI/2}const can=mesh(CYL,M.caliper,1.6,0,-4.1,garage);can.scale.set(.22,.6,.22);shadowAll(garage)}
// cacti
function makeCactus(x,z,s){const g=grp(x,gH(x,z),z);const b=mesh(CYL,M.cactus,0,0,0,g);b.scale.set(.32,2.6,.32);const tp=mesh(SPHs,M.cactus,0,2.6,0,g);tp.scale.set(.32,.3,.32);
 for(const sdx of[-1,1]){const a=grp(0,1.1+(sdx>0?.3:0),0,g);const h=mesh(CYL,M.cactus,0,0,0,a);h.scale.set(.2,.55,.2);h.rotation.z=sdx*Math.PI/2;h.position.x=0;const v=mesh(CYL,M.cactus,sdx*.55,0,0,a);v.scale.set(.2,.8,.2);mesh(SPHs,M.cactus,sdx*.55,.8,0,a).scale.set(.2,.2,.2)}
 for(let i=0;i<40;i++){const a=hash(i*3+x)*6.28,y=hash(i*7+x)*2.5;const sp=mesh(CONE,M.spine,Math.cos(a)*.32,y,Math.sin(a)*.32,g);sp.scale.set(.015,.1,.015);sp.rotation.set(Math.sin(a)*1.57,0,-Math.cos(a)*1.57)}
 const fl=mesh(SPHs,toon({color:0xff6fa8}),0,2.88,0,g);fl.scale.set(.12,.08,.12);g.scale.setScalar(s);shadowAll(g);return g}
const cact1=makeCactus(X_CACT+.3,0,1),cact2=makeCactus(X_CACT2,0,1.05);
for(let i=0;i<26;i++){const x=X_GAR+hash(i)*(GX1-X_GAR),z=(hash(i*5)>.5?1:-1)*(9+hash(i*9)*22);makeCactus(x,z,.8+hash(i*3)*.7)}
// rocks on the path (bumpy section) + scattered
const rocks=[];for(let i=0;i<46;i++){const x=lerp(X_ROCK0,X_ROCK1,i/45)+hash(i)*1.5,z=(hash(i*3)-.5)*3.6;const m=mesh(DOD,i%2?M.rock:M.rockD,x,gH(x,z),z);const s=.12+hash(i*7)*.16;m.scale.set(s*1.4,s,s*1.2);m.rotation.set(hash(i)*3,hash(i*2)*3,0);m.castShadow=true;rocks.push(m)}
for(let i=0;i<60;i++){const x=X_GAR+hash(i*11)*(GX1-X_GAR),z=(hash(i*13)>.5?1:-1)*(6+hash(i*17)*30);const m=mesh(DOD,M.rockD,x,gH(x,z),z);const s=.4+hash(i)*1.6;m.scale.set(s*1.3,s*.8,s);m.rotation.set(0,hash(i)*3,0)}
// cliff pebbles (fall when the car halts)
// police officer
// storm wall (instanced puffs)
const stormG=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),basic({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}),260);stormG.frustumCulled=false;stormG.layers.set(1);S.add(stormG);
for(let i=0;i<260;i++)stormG.setColorAt(i,_c.set(0xd9a86e).lerp(new THREE.Color(0x7a5030),hash(i*3)*.8));
function updStorm(t,cx){const d=t<T.DARK?lerp(95,35,pr(t,0,T.DARK)):t<T.RACE?-30:t<T.OUT?lerp(30,22,pr(t,T.RACE,T.OUT)):lerp(22,260,pr(t,T.OUT,T.OUT+6));
 const xs=cx-d;stormG.visible=d>-20;for(let i=0;i<260;i++){const z=(hash(i)-.5)*300,y=Math.pow(hash(i*5),1.6)*55-6,x=xs-hash(i*7)*30+Math.sin(t*.7+i)*1.5;const s=13+hash(i*9)*16+2*Math.sin(t+i);_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(i,t*.1+i,0)),_s.set(s,s*.8,s));stormG.setMatrixAt(i,_m)}stormG.instanceMatrix.needsUpdate=true;return d}

// ---------- eyes / people (from pirate) ----------
function makeEye(parent,x,y,z,s,yaw,iris,lidMat){const e=grp(x,y,z,parent);e.rotation.y=yaw;
 mesh(SPHs,M.eyeW,0,0,0,e).scale.setScalar(s);mesh(SPHs,iris,0,0,.32*s,e).scale.setScalar(.78*s);mesh(SPHs,M.pupil,0,0,.58*s,e).scale.setScalar(.48*s);
 mesh(SPHs,M.eyeW,.28*s,.3*s,.86*s,e).scale.setScalar(.2*s);mesh(SPHs,M.eyeW,-.22*s,-.26*s,.88*s,e).scale.setScalar(.09*s);
 const lid=mesh(SPHs,lidMat,0,0,0,e);lid.visible=false;e.userData={lid,s};return e}
function setLid(m,s,k,r=1.12){m.visible=k>.02;m.position.y=r*s*(1-k);m.scale.set(r*s,r*s*Math.max(k,.001),r*s)}
function makePerson(o){const r=grp();const mk=c=>toon({color:c});const skin=mk(o.skin),shirtM=mk(o.shirt),pants=mk(o.pants),boot=mk(0x2a2220),hair=mk(o.hair||0x2a1a12);
 const P={r};P.torso=mesh(SPH,shirtM,0,0,0,r);P.belly=mesh(SPHs,o.vest?mk(o.vest):shirtM,0,0,0,r);P.belt=mesh(new THREE.CylinderGeometry(1,1,1,16),mk(0x2a1c14),0,0,0,r);
 P.head=grp(0,0,0,r);const hd=mesh(SPH,skin,0,0,0,P.head);hd.scale.set(.15,.16,.15);mesh(SPHs,skin,0,-.01,.15,P.head).scale.set(.035,.04,.04);
 for(const s of[-1,1]){mesh(SPHs,skin,s*.148,0,0,P.head).scale.set(.03,.045,.03)}
 P.eyes=[-1,1].map(s=>makeEye(P.head,s*.058,.035,.118,.042,s*.2,basic({color:o.iris||0x3a6aa0}),skin));
 P.brows=[-1,1].map(s=>{const b=box(.065,.018,.02,hair,s*.06,.095,.14,P.head);b.rotation.z=-s*.12;return b});
 P.mouth=mesh(SPHs,M.hole,0,-.075,.135,P.head);P.mouth.scale.set(.045,.012,.02);
 if(o.hat=='cap'){const c=mesh(new THREE.CylinderGeometry(.17,.155,.1,20),mk(o.capCol),0,.12,0,P.head);const tp=mesh(new THREE.CylinderGeometry(.2,.2,.03,24),mk(o.capCol),0,.18,.02,P.head);
  const vs=mesh(new THREE.CylinderGeometry(.13,.13,.015,16,1,false,-Math.PI/2,Math.PI),mk(0x111111),0,.08,.06,P.head);const bd=mesh(new THREE.CylinderGeometry(.172,.172,.03,20),mk(0xd8b23a),0,.09,0,P.head)}
 else if(o.hat=='goggles'){const hr=mesh(SPH,hair,0,.05,-.02,P.head);hr.scale.set(.158,.125,.155);const band=mesh(new THREE.TorusGeometry(.158,.014,6,30),mk(0x3a2a20),0,.1,0,P.head);band.rotation.x=Math.PI/2-.25;
  for(const s of[-1,1]){const g=mesh(new THREE.TorusGeometry(.04,.014,8,16),mk(0xd9a83a),s*.055,.14,.12,P.head);g.rotation.x=-.5;const l=mesh(new THREE.CircleGeometry(.035,16),toon({color:0x8fd0ff}),s*.055,.145,.128,P.head);l.rotation.x=-.5}}
 else{const hr=mesh(SPH,hair,0,.045,-.02,P.head);hr.scale.set(.155,.12,.15)}
 P.arm=[0,1].map(()=>({u:mesh(CYL,shirtM,0,0,0,r),l:mesh(CYL,o.sleeve?mk(o.sleeve):skin,0,0,0,r),h:mesh(SPHs,o.glove?mk(o.glove):skin,0,0,0,r)}));
 P.leg=[0,1].map(()=>({u:mesh(CYL,pants,0,0,0,r),l:mesh(CYL,pants,0,0,0,r),f:mesh(SPHs,boot,0,0,0,r)}));
 P.props={};shadowAll(r);P.blinkPh=o.ph||0;return P}
const _d=new THREE.Vector3(),_n=new THREE.Vector3();
function ik(S_,T_,a,b,pole,out){_d.subVectors(T_,S_);let d=_d.length();d=cl(d,.02,a+b-.002);_d.normalize();const ca=(a*a+d*d-b*b)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
 _n.copy(pole).addScaledVector(_d,-pole.dot(_d)).normalize();return out.copy(S_).addScaledVector(_d,a*ca).addScaledVector(_n,a*sa)}
function posePerson(Pp,po,t){const hip=po.hip??.88,lean=po.lean??0,side=po.side??0;const q=new THREE.Quaternion().setFromEuler(_e.set(lean,0,side));
 const Hp=V(0,hip,0);const at=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(Hp);
 Pp.torso.position.copy(at(0,.3,0));Pp.torso.quaternion.copy(q);Pp.torso.scale.set(.2,.28,.15);Pp.belly.position.copy(at(0,.24,.06));Pp.belly.quaternion.copy(q);Pp.belly.scale.set(.15,.2,.1);
 Pp.belt.position.copy(at(0,.08,0));Pp.belt.quaternion.copy(q);Pp.belt.scale.set(.19,.05,.145);
 Pp.head.position.copy(at(0,.69,0));Pp.head.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(_e.set(po.hp||0,po.hy||0,po.hr||0)));
 const hand=po.hand||[[-.25,.85,.05],[.25,.85,.05]],foot=po.foot||[[-.11,0,.02],[.11,0,.02]];
 for(let s=0;s<2;s++){const sx=s?1:-1,A=Pp.arm[s];const Sh=at(sx*.21,.5,0);const T_=V(...hand[s]);const el=ik(Sh,T_,.3,.29,V(sx*.7,-.6,-.6),new THREE.Vector3());
  setSeg(A.u,Sh,el,.058);setSeg(A.l,el,T_,.052);A.h.position.copy(T_);A.h.scale.setScalar(.06);
  const L=Pp.leg[s];const Hj=at(sx*.1,0,0);const F=V(...foot[s]);const kn=ik(Hj,F,.44,.43,V(0,.1,1),new THREE.Vector3());setSeg(L.u,Hj,kn,.08);setSeg(L.l,kn,F,.07);L.f.position.set(F.x,F.y+.04,F.z+.05);L.f.scale.set(.075,.06,.13)}
 const bk=po.blink??Math.max(bump((t+Pp.blinkPh)%3.3,3.05,3.3),0);for(const e of Pp.eyes)setLid(e.userData.lid,e.userData.s,bk);
 Pp.mouth.scale.set(.045,.012+.03*(po.mouth||0),.02);const br=po.brow||0;Pp.brows.forEach((b,i)=>{b.position.y=.095+.02*br;b.rotation.z=(i?1:-1)*(-.12-.25*Math.max(0,-br))});
 for(const k in Pp.props){Pp.props[k].visible=po.prop==k}
 if(po.prop){const p=Pp.props[po.prop];if(p){const s=po.propHand??1;const T_=V(...hand[s]);p.position.copy(T_);const A=Pp.arm[s];const dir=T_.clone().sub(A.l.position).normalize();p.quaternion.setFromUnitVectors(V(0,1,0),dir)}}}
function addProp(Pp,name,build){const g=grp(0,0,0,Pp.r);build(g);g.visible=false;shadowAll(g);Pp.props[name]=g;return g}
const HERO=makePerson({skin:0xe9b48c,shirt:0xe8822a,pants:0x2f4f7f,hat:'goggles',hair:0x3a2414,iris:0x3f8a5a,glove:0x3a2a20,ph:.4});
addProp(HERO,'wrench',g=>{mesh(CYL,M.steel,0,-.05,0,g).scale.set(.018,.3,.018);const h=mesh(new THREE.TorusGeometry(.04,.015,6,12,4.5),M.steel,0,.27,0,g)});
const COP=makePerson({skin:0xd99a6e,shirt:0x2b4a7a,pants:0x1e2a40,hat:'cap',capCol:0x1e2a40,iris:0x4a3020,hair:0x1a1a1a,ph:1.3});
addProp(COP,'baton',g=>{for(let i=0;i<6;i++){const s=mesh(CYL,i%2?M.bodyW:M.caliper,0,-.1+i*.08,0,g);s.scale.set(.022,.08,.022)}});

// ============ THE CAR (car-local: +x forward, wheels on y=0 ground) ============
const CAR=grp();const CB=grp(0,0,0,CAR);// CB = chassis body (bounces on springs); wheels stay in CAR
const WB=1.22,TRK=.8,WR=.36;const parts={};
const P=(name,build,par=CB)=>{const g=grp(0,0,0,par);build(g);shadowAll(g);parts[name]=g;g.userData.home=g.position.clone();return g};
P('frame',g=>{for(const z of[-.42,.42])box(3.3,.12,.1,M.rail,0,.5,z,g);for(const x of[-1.4,-.5,.4,1.3])box(.1,.1,.86,M.railL,x,.5,0,g);
 box(.55,.08,.55,M.seat,-.45,.62,0,g);box(.08,.6,.5,M.seat,-.73,.9,0,g);box(.06,.5,.4,M.seatR,-.69,.92,0,g)});
const wheels=[];for(const x of[WB,-WB])for(const z of[TRK,-TRK]){const w=grp(x,WR,z,CAR);const sp=grp(0,0,0,w);const tire=mesh(new THREE.CylinderGeometry(WR,WR,.26,26),M.tire,0,0,0,sp);tire.rotation.x=Math.PI/2;
 const rim=mesh(new THREE.CylinderGeometry(WR*.6,WR*.6,.27,18),M.rim,0,0,0,sp);rim.rotation.x=Math.PI/2;const hb=mesh(new THREE.CylinderGeometry(.08,.08,.29,10),M.hub,0,0,0,sp);hb.rotation.x=Math.PI/2;
 for(let i=0;i<5;i++){const s=box(.05,WR*.55,.02,M.steelD,0,0,Math.sign(z)*.14,sp);s.rotation.z=i*Math.PI/5*2;s.position.set(0,0,Math.sign(z)*.14);s.geometry.translate(0,WR*.27,0)}
 const disc=mesh(new THREE.CylinderGeometry(.24,.24,.03,20),M.disc,0,0,-Math.sign(z)*.17,w);disc.rotation.x=Math.PI/2;const cal=box(.14,.12,.08,M.caliper,.12,.14,-Math.sign(z)*.17,w);
 shadowAll(w);wheels.push({g:w,sp,disc,cal,front:x>0,z});}
const axles=[WB,-WB].map(x=>{const a=mesh(CYLc,M.steelD,x,WR,0,CAR);a.rotation.x=Math.PI/2;a.scale.set(.035,TRK*2,.035);return a});
P('engine',g=>{rbox(.62,.42,.52,.05,M.engine,1.0,.78,0,g);box(.66,.06,.56,M.engineD,1.0,.58,0,g);for(let i=0;i<4;i++){const c=mesh(CYLc,M.steel,.82+i*.12,1.04,0,g);c.scale.set(.045,.1,.045)}
 rbox(.5,.08,.36,.03,M.engineD,1.0,1.05,0,g);const ex=mesh(CYLc,M.chrome,.55,.72,.33,g);ex.rotation.z=Math.PI/2;ex.scale.set(.04,1.5,.04);const tip=mesh(CYLc,M.steelD,-.26,.72,.33,g);tip.rotation.z=Math.PI/2;tip.scale.set(.055,.12,.055)});
parts.engine.userData.exhaust=V(-.33,.72,.33);
P('gearbox',g=>{rbox(.42,.3,.34,.04,M.gear,.5,.68,0,g);for(let i=0;i<3;i++)box(.02,.32,.36,M.steelD,.36+i*.14,.68,0,g);const sh=mesh(CYLc,M.steel,-.35,.48,0,g);sh.rotation.z=Math.PI/2;sh.scale.set(.04,1.5,.04)});
P('steer',g=>{const col=mesh(CYL,M.steelD,0,0,0,g);setSeg(col,V(.55,.62,0),V(.12,1.05,0),.03);const sw=grp(.1,1.07,0,g);sw.rotation.z=-.78;const ring=mesh(new THREE.TorusGeometry(.19,.03,8,26),M.wheelS,0,0,0,sw);ring.rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){const s=box(.17,.025,.03,M.wheelS,0,0,0,sw);s.geometry.translate(.085,0,0);s.rotation.y=i*2.09}g.userData.sw=sw;const rack=mesh(CYLc,M.steel,WB-.12,.42,0,g);rack.rotation.x=Math.PI/2;rack.scale.set(.03,TRK*1.8,.03);
 box(.16,.1,.12,M.steelD,WB-.12,.42,0,g)});
const springs=[];class Helix extends THREE.Curve{getPoint(t,o=new THREE.Vector3()){const a=t*Math.PI*2*7;return o.set(Math.cos(a)*.08,t,Math.sin(a)*.08)}}
const HELIX=new THREE.TubeGeometry(new Helix(),140,.016,5,false);
P('springs',g=>{for(const w of wheels){const sp=mesh(HELIX,M.spring,w.g.position.x,0,w.z*.72,g);const sh=mesh(CYL,M.shock,w.g.position.x,0,w.z*.72,g);springs.push({sp,sh,w})}});
P('rad',g=>{box(.08,.46,.66,M.radD,1.66,.78,0,g);for(let i=0;i<9;i++)box(.09,.04,.62,M.rad,1.67,.6+i*.045,0,g);const f=grp(1.55,.78,0,g);for(let i=0;i<5;i++){const b=box(.02,.2,.07,M.fan,0,.1,0,f);b.geometry.translate(0,.1,0);b.rotation.x=i*Math.PI*2/5}g.userData.fan=f;
 const hose=mesh(CYL,M.shock,0,0,0,g);setSeg(hose,V(1.62,.98,.2),V(1.25,1.0,.2),.03)});
P('batt',g=>{box(.26,.2,.18,M.batt,.55,.95,-.3,g);box(.27,.04,.19,M.battT,.55,1.06,-.3,g);const a=mesh(CYLc,M.plus,.48,1.1,-.3,g);a.scale.set(.025,.04,.025);const b=mesh(CYLc,M.minus,.62,1.1,-.3,g);b.scale.set(.025,.04,.025)});
const lamps=[];P('lights',g=>{for(const z of[-.52,.52]){const h=mesh(CYLc,M.steel,1.62,.98,z,g);h.rotation.z=Math.PI/2;h.scale.set(.11,.1,.11);const l=mesh(new THREE.CircleGeometry(.09,18),M.lampOff,1.675,.98,z,g);l.rotation.y=Math.PI/2;lamps.push(l);
 const bm=mesh(new THREE.ConeGeometry(.9,7,24,1,true),M.beam,1.7+3.5,.85,z,g);bm.rotation.z=Math.PI/2;bm.visible=false;l.userData.beam=bm}});
const spotA=new THREE.SpotLight(0xfff0c0,0,40,.5,.6,1.2),spotB=spotA.clone();for(const [s,z] of[[spotA,-.52],[spotB,.52]]){s.position.set(1.7,.98,z);s.target.position.set(9,0,z*1.5);CB.add(s,s.target)}
P('body',g=>{const lo=rbox(3.5,.42,1.5,.12,M.body,0,.82,0,g);const hd=rbox(1.25,.22,1.4,.1,M.body,.95,1.08,0,g);const st=box(3.52,.08,1.52,M.bodyW,0,.72,0,g);
 const rear=rbox(.9,.3,1.4,.1,M.body,-1.2,1.1,0,g);for(const z of[-.76,.76]){box(.6,.06,.08,M.bodyD,1.25,.72,z,g);box(.6,.06,.08,M.bodyD,-1.25,.72,z,g)}
 for(const z of[-.5,.5]){const p=box(.06,.62,.06,M.bodyD,.2,1.55,z*1.38,g);p.rotation.z=-.5;box(.06,.62,.06,M.bodyD,-.85,1.5,z*1.38,g)}
 const rf=rbox(1.35,.08,1.45,.04,M.bodyD,-.38,1.82,0,g);const num=box(.02,.14,.42,M.bodyW,1.76,.8,0,g)});
P('glass',g=>{const ws=mesh(new THREE.PlaneGeometry(1.35,.62),M.glass,.35,1.5,0,g);ws.rotation.y=Math.PI/2;ws.rotation.x=0;ws.rotation.order='YXZ';ws.rotation.x=-.5;ws.position.set(.36,1.52,0);
 for(const z of[-.7,.7]){const sw=mesh(new THREE.PlaneGeometry(1.1,.5),M.glass,-.33,1.52,z,g)}});
parts.body.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
CB.add(HERO.r);
const ORDER=[['frame',T.FRAME-.2],['engine',T.ENGINE],['gearbox',T.GEAR],['steer',T.STEER],['springs',T.SPRING],['rad',T.RAD],['batt',T.BATT],['lights',T.LIGHT],['body',T.BODY],['glass',T.GLASS]];

// ============ X-RAY STUDIO (far below; blue scan look via post `xt`) ============
const UY=-600;const XR=grp(0,UY,0);
const xrBack=mesh(new THREE.PlaneGeometry(40,40),M.xrGrid,0,0,-3,XR);
// 1) engine cylinder
const XE=grp(0,0,0,XR);const xeCyl=mesh(new THREE.CylinderGeometry(.55,.55,2.2,28,1,true),M.xrGlass,0,1.3,0,XE);const xeHead=mesh(new THREE.CylinderGeometry(.62,.62,.18,28),toon({color:0x6fa8d8,transparent:true,opacity:.5}),0,2.48,0,XE);
const xePlug=grp(0,2.55,0,XE);{mesh(CYLc,M.steel,0,.2,0,xePlug).scale.set(.06,.4,.06);mesh(CYLc,toon({color:0xf3efe2}),0,.45,0,xePlug).scale.set(.09,.2,.09)}
const xePiston=grp(0,0,0,XE);{mesh(new THREE.CylinderGeometry(.52,.52,.5,28),M.steel,0,0,0,xePiston);for(const y of[.12,0])mesh(new THREE.TorusGeometry(.52,.02,6,28),M.steelD,0,y,0,xePiston).rotation.x=Math.PI/2}
const xeRod=mesh(new THREE.BoxGeometry(1,1,1),M.steelD,0,0,0,XE);const xeCrank=grp(0,-1.15,0,XE);{const d=mesh(new THREE.CylinderGeometry(.55,.55,.2,28),M.gear,0,0,0,xeCrank);d.rotation.x=Math.PI/2;const sh=mesh(new THREE.CylinderGeometry(.12,.12,1.6,12),M.steel,0,0,0,xeCrank);sh.rotation.x=Math.PI/2}
const xeFlame=mesh(SPH,M.fire,0,2.0,0,XE);const xeFuel=new THREE.InstancedMesh(SPHs,M.cool,30);xeFuel.frustumCulled=false;XE.add(xeFuel);shadowAll(XE);
// 2) gears
function gearGeo(r,n,th){const s=new THREE.Shape();const td=r*.16;for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+.25)/n*Math.PI*2,a2=(i+.5)/n*Math.PI*2,a3=(i+.75)/n*Math.PI*2;
  const p=(a,rr)=>[Math.cos(a)*rr,Math.sin(a)*rr];if(i==0)s.moveTo(...p(a0,r-td));s.lineTo(...p(a1-.02,r-td));s.lineTo(...p(a1+.03,r+td));s.lineTo(...p(a2+.03,r+td));s.lineTo(...p(a3-.02,r-td));s.lineTo(...p(a0+(Math.PI*2/n),r-td))}
 const h=new THREE.Path();h.absarc(0,0,r*.2,0,Math.PI*2,true);s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false,curveSegments:4});g.translate(0,0,-th/2);return g}
const XG=grp(0,0,0,XR);const gS=mesh(gearGeo(.42,10,.25),toon({color:0xffc83a}),-.95,1.9,0,XG),gB=mesh(gearGeo(1.18,28,.25),toon({color:0x4f9ad8}),.62,.66,0,XG);
const gMot=grp(-.95,1.9,-.6,XG);{const m=mesh(CYLc,M.engine,0,0,0,gMot);m.rotation.x=Math.PI/2;m.scale.set(.32,.6,.32)}const gWheel=grp(.62,.66,.5,XG);{const t=mesh(new THREE.CylinderGeometry(.9,.9,.3,26),M.tire,0,0,.2,gWheel);t.rotation.x=Math.PI/2;const r=mesh(new THREE.CylinderGeometry(.5,.5,.32,18),M.rim,0,0,.2,gWheel);r.rotation.x=Math.PI/2}
for(const g of[gS,gB]){g.castShadow=true}
// 3) brake
const XB=grp(0,0,0,XR);const bDisc=grp(0,1.3,0,XB);{const d=mesh(new THREE.CylinderGeometry(1.1,1.1,.1,40),M.disc,0,0,0,bDisc);d.rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const h=mesh(new THREE.CylinderGeometry(.06,.06,.12,10),M.steelD,Math.cos(a)*.75,Math.sin(a)*.75,0,bDisc);h.rotation.x=Math.PI/2}
 const hb=mesh(new THREE.CylinderGeometry(.35,.35,.2,20),M.hub,0,0,0,bDisc);hb.rotation.x=Math.PI/2}
const bCal=grp(0,2.2,0,XB);{rbox(.7,.5,.6,.08,M.caliper,0,0,0,bCal)}const bPads=[-1,1].map(s=>box(.5,.32,.08,toon({color:0x3a3a40}),0,2.15,s*.2,XB));
// 4) cooling
const XC=grp(0,0,0,XR);const cEng=rbox(1.1,.9,.8,.1,M.engine,-.9,1.0,0,XC);const cRad=grp(1.0,1.2,0,XC);{box(.18,1.7,1.0,M.radD,0,0,0,cRad);for(let i=0;i<14;i++)box(.2,.04,.96,M.rad,0,-.78+i*.12,0,cRad)}
const cFan=grp(1.25,1.2,0,XC);for(let i=0;i<5;i++){const b=box(.03,.7,.22,M.fan,0,.35,0,cFan);b.geometry.translate(0,0,0);b.rotation.x=i*Math.PI*2/5}
const coolPath=new THREE.CatmullRomCurve3([V(-.4,1.35,0),V(.2,1.9,0),V(.95,1.95,0),V(.95,1.2,0),V(.95,.45,0),V(.2,.45,0),V(-.4,.7,0),V(-.9,.8,0),V(-1.2,1.0,0),V(-.9,1.25,0)],true);
const cHose=mesh(new THREE.TubeGeometry(coolPath,120,.07,8,true),M.xrGlass,0,0,0,XC);const cDots=new THREE.InstancedMesh(SPHs,basic({color:0xffffff}),90);cDots.frustumCulled=false;XC.add(cDots);for(let i=0;i<90;i++)cDots.setColorAt(i,_c.set(0xffffff));
const XSETS={e:XE,g:XG,b:XB,c:XC};

// ---------- fx pools ----------
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));S.add(this.m);this.k=0}
 begin(){this.k=0}put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),1600,true);
const sparks=new Inst(new THREE.SphereGeometry(1,6,4),M.spark,160);
const grit=new Inst(new THREE.BoxGeometry(1,1,1),toon({color:0xd8a865}),900,true);
const pebbles=new Inst(DOD,M.rockD,30);
const puff=(x,y,z,s,col=0xffffff)=>{if(s>.002)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),col)};

// ---------- post (outline + paper + X-ray tint) ----------
const rtC=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});rtC.depthTexture=new THREE.DepthTexture(W,H);const rtN=new THREE.WebGLRenderTarget(W,H);const nMat=new THREE.MeshNormalMaterial();
const post=new THREE.ShaderMaterial({uniforms:{tC:{value:rtC.texture},tD:{value:rtC.depthTexture},tN:{value:rtN.texture},res:{value:new THREE.Vector2(W,H)},near:{value:.05},far:{value:3000},time:{value:0},fade:{value:0},flash:{value:0},flashCol:{value:new THREE.Color(1,1,1)},xt:{value:0},scan:{value:-1}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D tC,tD,tN;uniform vec2 res;uniform float near,far,time,fade,flash,xt,scan;uniform vec3 flashCol;varying vec2 vUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
 float invd(vec2 uv){float d=texture2D(tD,uv).x;float z=d*2.-1.;return (far+near-z*(far-near))/(2.*near*far);}
 vec3 nrm(vec2 uv){return texture2D(tN,uv).xyz*2.-1.;}
 void main(){float px=max(1.,res.y/1920.*2.3);float bt=floor(time*4.);
  vec2 wob=(vec2(noise(vUv*res/36.+bt*7.1),noise(vUv*res/36.+bt*3.3+19.))-.5)*px*1.2;vec2 uv=vUv+wob/res;vec2 dx=vec2(px/res.x,0.),dy=vec2(0.,px/res.y);
  float c=invd(uv),l=invd(uv-dx),r=invd(uv+dx),u=invd(uv+dy),d=invd(uv-dy);float lap=(abs(l+r-2.*c)+abs(u+d-2.*c))/max(c,1e-7);float ed=smoothstep(.02,.07,lap);
  vec3 nc=nrm(uv);float en=max(max(1.-dot(nc,nrm(uv-dx)),1.-dot(nc,nrm(uv+dx))),max(1.-dot(nc,nrm(uv+dy)),1.-dot(nc,nrm(uv-dy))));float edn=smoothstep(.3,.6,en)*step(texture2D(tD,uv).x,.99999);
  float e=max(ed,edn);vec3 col=texture2D(tC,vUv).rgb;col=pow(max(col,0.),vec3(1./2.2));
  vec2 pp=vUv*vec2(res.x/res.y,1.)*1920.;float pn=fbm(pp/110.)*.55+fbm(pp/16.)*.45;col*=.91+.1*pn;col=mix(col,col*vec3(1.03,.995,.94),.6);
  vec3 ink=mix(vec3(.13,.11,.12),vec3(.7,.95,1.),xt);col=mix(col,ink,e*.88);float gr=dot(col,vec3(.3,.59,.11));col=mix(col,mix(vec3(.04,.1,.2),vec3(.7,.92,1.08),gr)*1.05+col*.35,xt*.6);
  if(scan>-.5){float sl=abs(vUv.y-scan);col+=vec3(.5,.9,1.)*smoothstep(.012,0.,sl)*1.2+vec3(.2,.5,.7)*smoothstep(.08,0.,sl)*.4;}
  vec2 q=vUv-.5;col*=1.-dot(q,q)*.45;col=mix(col,flashCol,flash);col*=1.-fade;gl_FragColor=vec4(col,1.);}`});
const pS=new THREE.Scene();pS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));const pC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);

// ---------- environments ----------
const ENV={day:{top:0x3f93d8,bot:0xf6e2bc,fog:[0xf0dcb6,60,420],sun:2.4,hemi:1.1,sd:[.5,.75,.45],sa:.35},
 dusk:{top:0x5a4434,bot:0xa8774c,fog:[0x9a6c45,10,70],sun:.55,hemi:.7,sd:[.4,.6,.4],sa:0},
 clear:{top:0x4a9be0,bot:0xffe6b8,fog:[0xf5dfb4,60,420],sun:2.3,hemi:1.1,sd:[-.4,.6,.6],sa:.5},
 xray:{top:0x081a2e,bot:0x0f2a48,fog:[0x0d2238,20,80],sun:1.3,hemi:1.7,sd:[.3,.9,.6],sa:0}};
let SUN=V(.5,.75,.45).normalize(),curEnv='';
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;hemi.intensity=e.hemi;SUN=V(...e.sd).normalize();skyU.sunDir.value.copy(SUN);skyU.sunAmt.value=e.sa;
 hemi.color.set(k=='xray'?0xaee6ff:k=='dusk'?0xffc8a0:0xfff4e0);hemi.groundColor.set(k=='xray'?0x1b3a5c:k=='dusk'?0x5a3a20:0xc9a070);sunL.color.set(k=='dusk'?0xffb070:0xfff1dc)}

// ---------- poses ----------
const pst=(t,o={})=>Object.assign({hip:.88+.008*Math.sin(t*2.1),hand:[[-.24,.63,.05+.015*Math.sin(t*1.7)],[.24,.63,.05]]},o);
const sw=(t,f=8)=>Math.abs(Math.sin(t*f));
const POSE={run:t=>{const p=t*10;return {hip:.86+.04*sw(t,10),lean:.25,foot:[[-.11,.12+.12*Math.sin(p),.28*Math.cos(p)],[.11,.12-.12*Math.sin(p),-.28*Math.cos(p)]],hand:[[-.25,.85,-.22*Math.cos(p)+.05],[.25,.85,.22*Math.cos(p)+.05]],mouth:.6,brow:.6}},
 hips:t=>pst(t,{hand:[[-.3,.82,.02],[.3,.82,.02]]}),
 shade:t=>pst(t,{hand:[[-.3,.82,.02],[.06,1.62,.2]],hp:-.05,brow:-.5}),
 point:t=>pst(t,{hand:[[-.3,.82,.02],[.3,1.5,.62]],mouth:.4}),
 wrench:t=>({hip:.56,lean:.55,foot:[[-.2,0,.02],[.18,0,.2]],hand:[[-.1,.42,.56],[.14,.46+.24*sw(t,8),.48]],prop:'wrench',hp:.15}),
 push:t=>({hip:.66,lean:.65,foot:[[-.16,0,-.2+.18*Math.sin(t*7)],[.16,0,.1-.18*Math.sin(t*7)]],hand:[[-.2,.78,.62],[.2,.78,.62]]}),
 shrug:t=>pst(t,{hand:[[-.42,1.0,.2],[.42,1.0,.2]],mouth:.4,brow:.6,hr:.1}),
 stop:t=>pst(t,{hand:[[-.3,.82,.02],[.18,1.75,.45]],mouth:.5,brow:-.3}),
 copAsk:t=>pst(t,{hand:[[-.24,.63,.05],[.25,1.0,.5]],prop:'baton',mouth:.5*sw(t,7),brow:-.4})};
// seated driver (person-local; seat top ≈ .66 in car frame)
function drive(t,o={}){const steer=o.steer||0,bob=o.bob||0;const hx=.14,hy=1.03,hz=.5;const c=Math.cos(steer),s=Math.sin(steer);
 return Object.assign({hip:.7+bob,lean:-.08,foot:[[-.13,.32,.68],[.13,.32,.68]],hand:o.hand||[[-hx*c,hy-hx*s,hz],[hx*c,hy+hx*s,hz]],mouth:o.mouth||0,hy:o.hy||0,hp:o.hp||0,brow:o.brow||0},o.extra||{})}
function holdFrame(t,o={}){return Object.assign({hip:.7+(o.bob||0),lean:o.lean||-.12,foot:[[-.13,.32,.68],[.13,.32,.68]],hand:[[-.32,.62,.15],[.32,.62,.15]],mouth:o.mouth||0,brow:o.brow||0,hy:o.hy||0,hp:o.hp||0})}
function fixPose(t){return {hip:.7,lean:.45,foot:[[-.13,.32,.68],[.13,.32,.68]],hand:[[-.12,.75,.62],[.18,.78+.18*sw(t,9),.6]],prop:'wrench',hp:.2,mouth:.3}}

// ---------- car state ----------
const inst=(name,t0,t)=>{const u=pr(t,t0,t0+.55);return u};
let CST={};
function update(t){
 puffs.begin();sparks.begin();grit.begin();pebbles.begin();
 const x=xAt(t),z=zAt(t),dx=xAt(t+.05)-xAt(t-.05),dz=zAt(t+.05)-zAt(t-.05);const yaw=Math.abs(dx)>.01?Math.atan2(-dz,dx)*.9:0;
 const spd=spdAt(t);const spinning=t>=T.SPIN&&t<T.CLIMB;
 // ground contact (front/rear axle heights)
 const c=Math.cos(yaw),s=Math.sin(yaw);const gy=(lx)=>gH(x+lx*c,z-lx*s)+roadY(x+lx*c);
 const yF=gy(WB),yR=gy(-WB);let pitch=Math.atan2(yF-yR,WB*2),y=(yF+yR)/2;let roll=0,bodyY=0,bodyPitch=0,bodyRoll=0;
 const inRocks=x>X_ROCK0&&x<X_ROCK1+3&&t<T.STEAM+1;const sprung=t>=T.SPRING+.5;
 const wOff=[0,0,0,0];
 if(inRocks){for(let i=0;i<4;i++){const w=wheels[i];const wx=x+w.g.position.x;wOff[i]=.2*Math.pow(Math.abs(Math.sin(wx*2.6+w.z*3)),3)}
  if(!sprung){y+=(wOff[0]+wOff[1]+wOff[2]+wOff[3])/4*1.4;pitch+=(wOff[0]+wOff[1]-wOff[2]-wOff[3])*.35;roll+=(wOff[0]+wOff[2]-wOff[1]-wOff[3])*.45}
  else{bodyY=.02*Math.sin(t*5)}}
 if(x>X_RB&&x<X_RB+14&&t>T.R3-1){bodyY+=.03*Math.sin(t*20)}
 // impacts
 const hitK=t>T.HIT?Math.exp(-(t-T.HIT)*5)*Math.sin((t-T.HIT)*25):0;pitch+=hitK*.06;bodyPitch+=hitK*.04;
 const halt=t>T.HALT-.6&&t<T.HALT+1.2?Math.exp(-Math.max(0,t-T.HALT)*4)*Math.sin(Math.max(0,t-T.HALT)*14)*.5+bump(t,T.HALT-.6,T.HALT)*.6:0;bodyPitch-=halt*.06;
 const rr=t>=T.R4-.35&&t<T.R4+.6?bump(t,T.R4-.35,T.R4+.6):0;bodyPitch-=rr*.05;
 // engine shake
 const engOn=t>T.ENGINE+.6;if(engOn&&spd<.5){bodyY+=.006*Math.sin(t*70);bodyRoll+=.006*Math.sin(t*53)}
 if(t>T.ROAR&&t<T.ROAR+.8)bodyRoll+=.03*Math.sin(t*40)*(1-pr(t,T.ROAR,T.ROAR+.8));
 CAR.position.set(x,y,z);CAR.rotation.set(0,yaw,0,'YZX');CAR.rotation.z=pitch;CAR.rotation.x=-roll;
 CB.position.set(0,bodyY,0);CB.rotation.set(-bodyRoll,0,bodyPitch);
 // wheels: rotation + steer + bounce
 const steer=t>T.STEER?(dz!=0?cl(-dz*6,-.5,.5):0):0;
 const rot=-(x/WR)-(spinning?(t-T.SPIN)*28:0);
 for(let i=0;i<4;i++){const w=wheels[i];w.g.position.y=WR+wOff[i]*(sprung?1:0);w.sp.rotation.z=rot;w.g.rotation.y=w.front?steer:0;
  const vis=t>=T.FRAME+.35*i/3;w.g.visible=vis;if(vis&&t<T.FRAME+1.5){const u=eback(pr(t,T.FRAME+.15+i*.18,T.FRAME+.55+i*.18));w.g.position.y=WR+3*(1-u);w.g.visible=u>0}}
 axles.forEach(a=>a.visible=t>T.FRAME+1);
 // parts fly in
 for(const [nm,t0] of ORDER){const g=parts[nm];const u=eback(pr(t,t0,t0+.6));g.visible=pr(t,t0,t0+.6)>0;const h=g.userData.home;g.position.set(h.x,h.y+(1-u)*2.6,h.z);g.scale.setScalar(lerp(.6,1,u));
  if(g.visible&&t>t0+.5&&t<t0+.75){const p=CB.localToWorld(V(nm=='body'?0:.8,1.0,0));for(let i=0;i<10;i++){const a=i*.63,tt=t-t0-.5;sparks.put(_p.set(p.x+Math.cos(a)*tt*4,p.y+tt*3-tt*tt*10,p.z+Math.sin(a)*tt*4),Q0,_s.setScalar(.035))}}}
 parts.frame.visible=t>=T.FRAME-.2;
 // springs compress with the wheel offsets
 if(parts.springs.visible){for(const s of springs){const i=wheels.indexOf(s.w);const yb=WR+wOff[i]*(sprung?1:0);const top=.98+bodyY;const L=top-yb;s.sp.position.y=yb;s.sp.scale.set(1,Math.max(.05,L),1);setSeg(s.sh,V(s.w.g.position.x,yb,s.w.z*.72),V(s.w.g.position.x,top,s.w.z*.72),.03)}}
 if(parts.steer.visible)parts.steer.userData.sw.rotation.x=steer*2.2;
 if(parts.rad.visible)parts.rad.userData.fan.rotation.x=t*(t>T.RAD+.5?30:0);
 // lights
 const lightsOn=t>T.BEAM-.4;lamps.forEach(l=>{l.material=lightsOn?M.lamp:M.lampOff;l.userData.beam.visible=lightsOn&&curEnv=='dusk'});spotA.intensity=spotB.intensity=lightsOn&&curEnv=='dusk'?22:0;
 // brake glow
 const braking=(t>T.HALT-1.4&&t<T.HALT+.2)||(t>T.R4-.4&&t<T.R4+.3)||(t>T.ASK-1.5&&t<T.ASK);
 for(const w of wheels)w.cal.material=M.caliper;
 // ---- hero ----
 let hp,hroot=[-.45,.0,0],hyaw=Math.PI/2,inCar=t>=T.ENGINE+.9;
 if(!inCar){HERO.r.parent!==S&&S.add(HERO.r);
  if(t<T.FRAME){if(t>=T.HOR){const u=pr(t,T.HOR,T.FRAME-.2);HERO.r.position.set(lerp(X_GAR-6,X_GAR+.3,u),0,lerp(1.0,1.6,u));HERO.r.rotation.y=Math.PI/2;hp=u<1?POSE.run(t):POSE.point(t)}else{HERO.r.position.set(X_GAR-6,0,1.0);HERO.r.rotation.y=Math.PI/2-.35;const tb=eio(pr(t,1.3,1.8));hp=t<1.5?Object.assign(POSE.shade(t),{hy:lerp(-1.1,0,tb),hand:[[-.3,.82,.02],[.3,.82,.02]],brow:-.6,mouth:.3}):Object.assign(POSE.point(t),{hy:0,mouth:.5*sw(t,6)})}}
  else if(t<T.PUSH){const u=pr(t,T.FRAME,T.FRAME+.8);HERO.r.position.set(xAt(t)+.2,0,1.25);HERO.r.rotation.y=Math.PI;hp=POSE.wrench(t)}
  else if(t<T.STOP0+.6){const xx=xAt(t);HERO.r.position.set(xx-2.15,gH(xx-2.1,0),0);HERO.r.rotation.y=Math.PI/2;hp=POSE.push(t)}
  else if(t<T.ENGINE+.2){const xx=xAt(t);HERO.r.position.set(xx-2.0,0,.4);HERO.r.rotation.y=Math.PI/2+.3;hp=POSE.shrug(t)}
  else{const xx=xAt(t);const u=eio(pr(t,T.ENGINE+.2,T.ENGINE+.9));HERO.r.position.set(xx+lerp(1.0,-.45,u),lerp(0,.6,u)+.3*Math.sin(u*Math.PI),lerp(1.3,0,u));HERO.r.rotation.y=Math.PI/2;hp=pst(t,{hand:[[-.35,1.2,.3],[.35,1.2,.3]]})}
  posePerson(HERO,hp,t)}
 else{if(HERO.r.parent!==CB)CB.add(HERO.r);HERO.r.position.set(-.45,-.02,0);HERO.r.rotation.set(0,Math.PI/2,0);
  const bob=inRocks&&!sprung?.08*Math.abs(Math.sin(t*9)):0;const hasWheel=t>T.STEER+.4;
  if(t<T.XR1)hp=holdFrame(t,{mouth:.6,brow:.6});
  else if(t<T.SPIN)hp=holdFrame(t,{mouth:.7*sw(t,5),lean:-.25});
  else if(t<T.GEAR+.3)hp=holdFrame(t,{bob:.02*Math.sin(t*30),mouth:.4,brow:-.6,lean:.1});
  else if(t<T.CLIMB)hp=fixPose(t);
  else if(t<T.HIT)hp=holdFrame(t,{mouth:.3});
  else if(t<T.STEER)hp=holdFrame(t,{lean:.35*Math.exp(-(t-T.HIT)*3),mouth:.8,brow:.7,hp:.3*Math.exp(-(t-T.HIT)*3)});
  else if(!hasWheel)hp=fixPose(t);
  else if(t<T.BONK)hp=drive(t,{steer:steer*1.5,bob,mouth:t>T.HALT-1.4&&t<T.HALT+.5?.9:0,brow:t>T.CLIFF&&t<T.HALT+.5?.8:0});
  else if(t<T.SPRING){const bk=pr(t,T.BONK,T.BONK+.4);hp=drive(t,{bob:bob+.18*bump(t,T.BONK,T.BONK+.5),mouth:.8,brow:-.5,extra:t<T.BONK+.9?{hand:[[-.13,.98,.44],[.05,1.62,.12]]}:{}})}
  else if(t<T.SPRING+.6)hp=fixPose(t);
  else if(t<T.STEAM)hp=drive(t,{mouth:.4,extra:{hand:[[-.13,.98,.44],[.35,1.25,.3]]}});
  else if(t<T.RAD)hp=drive(t,{mouth:.6,brow:.7,hp:-.1});
  else if(t<T.RAD+.7)hp=fixPose(t);
  else if(t<T.DARK)hp=drive(t,{});
  else if(t<T.BATT+.3)hp=drive(t,{hy:-.4*Math.sin(t*2),brow:.5});
  else if(t<T.LIGHT+.6)hp=fixPose(t);
  else if(t<T.BODY)hp=drive(t,{mouth:.5});
  else if(t<T.RACE)hp=drive(t,{hy:.6*Math.sin(t*3),mouth:.6});
  else if(t<T.CONG)hp=drive(t,{steer:steer*1.5,mouth:.5+.3*sw(t,4),brow:-.4});
  else if(t<T.POLICE)hp=drive(t,{extra:{hand:[[-.13,.98,.44],[.3,1.7+.05*Math.sin(t*9),.2]]},mouth:.8});
  else if(t<T.PUNCH)hp=drive(t,{hy:-.5,mouth:.2});
  else hp=drive(t,{hy:-.15,mouth:.15,brow:.8,blink:t>T.PUNCH+1.2&&t<T.PUNCH+1.35?1:undefined});
  if(hp.blink===undefined)delete hp.blink;posePerson(HERO,hp,t)}
 // ---- cop ----
 COP.r.visible=t>T.CONG;if(COP.r.visible){COP.r.position.set(X_COP,.03,-2.1+lerp(0,.8,eio(pr(t,T.POLICE-.5,T.POLICE+.5))));COP.r.rotation.y=-Math.PI/2+.4;posePerson(COP,t<T.ASK-.2?POSE.stop(t):POSE.copAsk(t),t)}
 // ---- cacti ----
 const fallK=eio(pr(t,T.HIT+.05,T.HIT+1.1));cact1.rotation.x=-fallK*1.45;cact1.position.z=-1.1*fallK;cact1.rotation.z=t>T.HIT&&t<T.HIT+.5?.15*Math.sin((t-T.HIT)*30)*(1-pr(t,T.HIT,T.HIT+.5)):0;
 if(t>T.HIT&&t<T.HIT+.6){for(let i=0;i<20;i++){const tt=t-T.HIT,a=hash(i)*6.28;puff(X_CACT+.3+Math.cos(a)*tt*2,1.0+hash(i*3)*1.5+tt,Math.sin(a)*tt*2,.12*(1-tt/.6),0x8fd07a)}}
 // ---- dust / exhaust / spin grit ----
 if(engOn&&!CST.noEx){const ep=CB.localToWorld(parts.engine.userData.exhaust.clone());for(let i=0;i<8;i++){const a=((t*2.5+i/8)%1);puff(ep.x-a*1.5*Math.cos(yaw)-a*.3,ep.y+a*.5,ep.z+a*.4,(.06+a*.2)*(t<T.RAD?1:.6),t>T.STEAM&&t<T.RAD+.5?0xcfcfcf:0xd8d4cc)}}
 if(spinning){for(const w of wheels.filter(w=>!w.front)){const p=CAR.localToWorld(V(w.g.position.x-.3,.1,w.z));for(let i=0;i<40;i++){const a=((t*3+i/40)%1);const hx=hash(i*3);grit.put(_p.set(p.x-a*3.2-hx*.4,p.y+a*1.6-a*a*2.4+hash(i)*.2,p.z+(hash(i*7)-.5)*a*1.6),_q.setFromEuler(_e.set(i,a*5,0)),_s.setScalar(.05*(1-a*.5)),0xffffff);puff(p.x-a*2,p.y+a*.8,p.z+(hx-.5)*a,(.1+a*.35),0xe3c48a)}}}
 if(spd>2&&!CAR.userData.cut){for(const w of wheels.filter(w=>!w.front)){const p=CAR.localToWorld(V(w.g.position.x-.25,.05,w.z));for(let i=0;i<10;i++){const a=((t*1.7+i/10)%1);puff(p.x-a*2.4*c,p.y+a*.7,p.z+a*2.4*s+(hash(i)-.5)*a,(.08+a*.4)*Math.min(1,spd/6),curEnv=='dusk'?0xa58055:0xe9cf9a)}}}
 // steam
 if(t>T.STEAM-.3&&t<T.RAD+.6){const p=CB.localToWorld(V(1.1,1.1,0));const k=1-pr(t,T.RAD+.1,T.RAD+.6);for(let i=0;i<26;i++){const a=((t*1.4+i/26)%1);puff(p.x+(hash(i)-.5)*.5+a*.3,p.y+a*2.2,p.z+(hash(i*3)-.5)*.5+Math.sin(a*6+i)*.2,(.12+a*.45)*k,0xf6f6f6)}}
 // cliff pebbles
 if(t>T.HALT-.2&&t<T.HALT+2.2){for(let i=0;i<14;i++){const t0=T.HALT-.2+hash(i)*.5,tt=t-t0;if(tt<0)continue;pebbles.put(_p.set(X_CLIFF+.1+tt*.6,-tt*tt*4.9+.05,(hash(i*3)-.5)*1.6),_q.setFromEuler(_e.set(tt*5,i,tt*3)),_s.setScalar(.05+hash(i*5)*.06))}}
 // flying sand in the storm
 if(t>T.DARK-.5&&t<T.OUT+1){for(let i=0;i<500;i++){const k=(t*(9+hash(i)*7)+hash(i*3)*40)%40;const px=cam.position.x-20+k+(hash(i*5)-.5)*2,pz=cam.position.z+(hash(i*7)-.5)*30,py=cam.position.y+(hash(i*11)-.5)*14;
  grit.put(_p.set(px,py,pz),_q.setFromEuler(_e.set(0,0,-.2)),_s.set(.35,.012,.012),0xffffff)}}
 // brake sparks at the halt
 if(braking&&spd>1){for(const w of wheels){const p=CAR.localToWorld(V(w.g.position.x,.05,w.z));for(let i=0;i<4;i++){const a=((t*4+i/4)%1);puff(p.x-a*.8,p.y+a*.4,p.z,.1+a*.3,0xe9cf9a)}}}
 // ---- X-ray studio ----
 const xs=xrSet(t);XR.visible=!!xs;for(const k in XSETS)XSETS[k].visible=xs==k;
 if(xs=='e'){const a=(t-T.XR1)*Math.PI*2*1.1;const r=.45,L=1.6;const py=r*Math.cos(a)+Math.sqrt(L*L-Math.pow(r*Math.sin(a),2))-1.15;xePiston.position.y=py;xeCrank.rotation.z=-a;
  const pin=V(Math.sin(a)*r,-1.15+Math.cos(a)*r,0);setSegBox(xeRod,pin,V(0,py,0),.14);const cyc=((a/(Math.PI*2))%2+2)%2;const boom=cyc<.25?1-cyc/.25:0;xeFlame.visible=boom>.02;xeFlame.scale.set(.5*boom+.05,.3*boom+.02,.5*boom+.05);xeFlame.position.y=py+.25+.35*boom;
  let k=0;if(cyc>1.5){const u=(cyc-1.5)/.5;for(let i=0;i<30;i++){_m.compose(_p.set((hash(i)-.5)*.8*u,2.2-u*.4*hash(i*3),(hash(i*5)-.5)*.8*u),Q0,_s.setScalar(.035));xeFuel.setMatrixAt(k++,_m)}}xeFuel.count=k;xeFuel.instanceMatrix.needsUpdate=true;
  if(boom>.6){const w=XE.localToWorld(V(0,2.35,0));for(let i=0;i<10;i++)sparks.put(_p.set(w.x+(hash(i+Math.floor(t*30))-.5)*.5,w.y-hash(i*3)*.3,w.z+.2),Q0,_s.setScalar(.03))}}
 if(xs=='g'){const a=(t-T.XR2)*4.2;gS.rotation.z=a;gB.rotation.z=-a*10/28+.06;gMot.rotation.z=a;gWheel.rotation.z=-a*10/28}
 if(xs=='b'){const u=pr(t,T.XR3+.5,T.XR3E-.4);const sq=eio(u);bPads[0].position.z=lerp(.38,.1,sq);bPads[1].position.z=lerp(-.38,-.1,sq);const w=(1-eio(u))*8+.0;bDisc.rotation.z=-(t-T.XR3)*8+(t>T.XR3+.5?(Math.pow(t-T.XR3-.5,2)*4):0);bDisc.rotation.z=-integ(t);
  if(sq>.3&&u<1){const p=XB.localToWorld(V(0,2.05,0));for(let i=0;i<24;i++){const a=((t*5+i/24)%1);sparks.put(_p.set(p.x+a*1.4*(hash(i)>.5?1:-1)*.6+a*.8,p.y-a*1.2+(hash(i*3)-.5)*.3,p.z+.3+(hash(i*5)-.5)*.4),Q0,_s.setScalar(.03*(1-a)+.01))}}}
 if(xs=='c'){cFan.rotation.x=t*14;for(let i=0;i<90;i++){const u=((i/90)+(t-T.XR4)*.22)%1;const p=coolPath.getPointAt(u);const hot=u<.25||u>.78?1:u<.5?1-(u-.25)/.25:0;_m.compose(p,Q0,_s.setScalar(.075));cDots.setMatrixAt(i,_m);cDots.setColorAt(i,_c.set(0x4ac0ff).lerp(new THREE.Color(0xff4a1a),hot))}
  cDots.instanceMatrix.needsUpdate=true;cDots.instanceColor.needsUpdate=true;cEng.material=M.engine;
  const fp=XC.localToWorld(V(1.4,1.2,0));for(let i=0;i<12;i++){const a=((t*1.5+i/12)%1);puff(fp.x+a*1.6,fp.y+(hash(i)-.5)*1.2,fp.z+(hash(i*3)-.5)*.6,.06+a*.12,0xffd0a0)}}
 puffs.end();sparks.end();grit.end();pebbles.end();
 const vis=!xs;ground.visible=vis;farG.visible=vis;CAR.visible=vis;stormG.visible&&=vis;
 return shotAt(t)}
function setSegBox(m,a,b,r){_v.subVectors(b,a);const L=_v.length();m.position.copy(a).addScaledVector(_v,.5);m.quaternion.setFromUnitVectors(UP,_v.clone().normalize());m.scale.set(r,L,r*.6)}
const integ=t=>{const a=T.XR3+.5,b=T.XR3E-.4;if(t<a)return (t-T.XR3)*8;const u=pr(t,a,b);return (a-T.XR3)*8+8*(b-a)*(u-u*u*u/3)*1};
const xrSet=t=>t>=T.XR1&&t<T.XR1E?'e':t>=T.XR2&&t<T.XR2E?'g':t>=T.XR3&&t<T.XR3E?'b':t>=T.XR4&&t<T.XR4E?'c':null;

// ---------- shots (car fitted to width ≈ 65%) ----------
// tg: car (az/el relative to car heading; az 0 = car's left side, 90 = front) | pt (world p, d) | xr (studio, p/l relative) | hero (face) | cop
const SH=[];const sh=(a,b,o)=>{if(b>a+.05)SH.push(Object.assign({a,b},o))};
sh(0,T.HOR,{env:'day',tg:'pt',p:[[X_GAR-6.2,1.5,1.0],[X_GAR-6.2,1.5,1.0]],az:[78,70],el:[4,6],d:[4.4,3.8]});
sh(T.HOR,T.FRAME,{env:'day',tg:'pt',p:[[X_GAR-12,2.2,.6],[X_GAR-12,2.3,.6]],az:[86,83],el:[3,4],d:[19,17]});
sh(T.FRAME,T.PUSH,{env:'day',tg:'car',az:[35,22],el:[24,20],k:[1.5,1.4],off:[-1,0,-.6]});
sh(T.PUSH,T.ENGINE,{env:'day',tg:'car',az:[-10,5],el:[14,14],k:[1.15,1.15],ew:1.0,off:[-.6,0,0]});
sh(T.ENGINE,T.XR1,{env:'day',tg:'car',az:[55,45],el:[26,22],k:[1.0,.95]});
sh(T.XR1,T.XR1E,{env:'xray',tg:'xr',set:'e',p:[[2.2,1.6,5.2],[1.7,1.5,4.6]],l:[[0,.7,0],[0,.75,0]]});
sh(T.XR1E,T.SPIN,{env:'day',tg:'car',az:[40,25],el:[14,12],k:[1.05,1.0]});
sh(T.SPIN,T.GEAR,{env:'day',tg:'car',az:[-150,-135],el:[10,14],k:[1.05,1.0]});
sh(T.GEAR,T.XR2,{env:'day',tg:'car',az:[50,40],el:[28,26],k:[.95,.95]});
sh(T.XR2,T.XR2E,{env:'xray',tg:'xr',set:'g',p:[[-.5,1.4,7.8],[-.3,1.3,7.1]],l:[[-.1,1.2,0],[-.05,1.2,0]]});
sh(T.XR2E,T.CACT,{env:'day',tg:'car',az:[2,-6],el:[8,10],k:[1.1,1.05],ew:1});
sh(T.CACT,T.STEER,{env:'day',tg:'car',az:[62,52],el:[12,14],k:[1.15,1.1],off:[.9,0,0]});
sh(T.STEER,T.STOPQ,{env:'day',tg:'car',az:[35,60],el:[20,16],k:[1.0,1.15]});
sh(T.STOPQ,T.XR3,{env:'day',tg:'car',az:[112,108],el:[26,24],k:[1.1,1.0],ew:2.5,off:[2.2,-.6,0]});
sh(T.XR3,T.XR3E,{env:'xray',tg:'xr',set:'b',p:[[1.8,1.9,4.2],[1.4,1.8,3.6]],l:[[0,1.5,0],[0,1.55,0]]});
sh(T.XR3E,T.ROCKS,{env:'day',tg:'car',az:[122,128],el:[24,22],k:[1.15,1.1],ew:1.6,off:[1.4,-.6,0]});
sh(T.ROCKS,T.SPRING,{env:'day',tg:'car',az:[38,30],el:[10,10],k:[1.0,.95]});
sh(T.SPRING,T.STEAM,{env:'day',tg:'car',az:[-5,-15],el:[5,6],k:[1.0,1.05]});
sh(T.STEAM,T.XR4,{env:'day',tg:'car',az:[62,55],el:[22,24],k:[.9,.85]});
sh(T.XR4,T.XR4E,{env:'xray',tg:'xr',set:'c',p:[[.4,1.7,9.6],[.1,1.6,8.9]],l:[[0,1.15,0],[0,1.15,0]]});
sh(T.XR4E,T.BEAM,{env:'dusk',tg:'car',az:[30,42],el:[16,14],k:[1.0,.95]});
sh(T.BEAM,T.BODY,{env:'dusk',tg:'car',az:[115,128],el:[8,10],k:[1.05,1.1],off:[2.5,0,0],ew:2.5});
sh(T.BODY,T.RACE,{env:'dusk',tg:'car',az:[20,70],el:[18,14],k:[1.0,1.0]});
sh(T.RACE,T.R1,{env:'dusk',tg:'car',az:[-150,-160],el:[12,10],k:[1.1,1.1]});
sh(T.R1,T.R2,{env:'dusk',tg:'car',az:[10,0],el:[6,8],k:[1.25,1.3],ew:1.5});
sh(T.R2,T.R3,{env:'dusk',tg:'car',az:[140,120],el:[16,14],k:[1.15,1.15]});
sh(T.R3,T.R4,{env:'dusk',tg:'car',az:[-30,-20],el:[6,6],k:[1.0,1.0]});
sh(T.R4,T.OUT,{env:'dusk',tg:'car',az:[70,80],el:[10,10],k:[1.1,1.1]});
sh(T.OUT,T.POLICE,{env:'clear',tg:'car',az:[-140,-120],el:[16,20],k:[1.2,1.8]});
sh(T.POLICE,T.PUNCH,{env:'clear',tg:'cop',az:[122,114],el:[8,8],d:[6,5.4]});
sh(T.PUNCH,TOTAL+1,{env:'clear',tg:'hero',az:[60,52],el:[5,5],d:[2.6,2.2]});
const shotAt=t=>SH.find(s=>t>=s.a&&t<s.b)||SH[SH.length-1];
function camFor(t,s){if(s.env!=curEnv){setEnv(s.env);curEnv=s.env}const u=pr(t,s.a,s.b),e=eio(u);const L2=a=>a?lerp(a[0],a[1],e):0;
 const vf=40*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*W/H);cam.fov=40;cam.updateProjectionMatrix();
 if(s.tg=='xr'){const g=XSETS[s.set];g.updateMatrixWorld(true);cam.position.copy(g.localToWorld(V(...s.p[0]).lerp(V(...s.p[1]),e)));cam.lookAt(g.localToWorld(V(...s.l[0]).lerp(V(...s.l[1]),e)));return}
 const yaw=CAR.rotation.y;const az=L2(s.az)*Math.PI/180+yaw,el=L2(s.el)*Math.PI/180;const dir=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
 // NB: az measured so that az=90° looks at the car's front (+x)
 dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));let Tg,d;
 if(s.tg=='car'){const L=3.6+(s.ew||0),Wd=1.9,Hh=parts.body.visible?1.9:1.5;const k=s.k?L2(s.k):1;const azr=L2(s.az)*Math.PI/180;const w=(L*Math.abs(Math.sin(azr))*0+L*Math.abs(Math.cos(azr))+Wd*Math.abs(Math.sin(azr)))*k,h=(Hh+Wd*Math.sin(el)*.5)*k;
  d=Math.max(w/.65/(2*Math.tan(hf/2)),h/.62/(2*Math.tan(vf/2)));Tg=CAR.localToWorld(V(...(s.off||[0,0,0])).add(V(0,.85,0)))}
 else if(s.tg=='pt'){Tg=s.follow?CAR.localToWorld(V(...s.p[0])):V(...s.p[0]).lerp(V(...s.p[1]),e);d=L2(s.d)}
 else if(s.tg=='cop'){Tg=V(X_COP-1.7,1.1,-.7);d=L2(s.d)}
 else if(s.tg=='hero'){Tg=HERO.head.getWorldPosition(new THREE.Vector3());Tg.y-=.05;d=L2(s.d)}
 const Pc=Tg.clone().addScaledVector(dir,d);const gy=gH(Pc.x,Pc.z)+.35;if(Pc.y<gy)Pc.y=gy;
 cam.position.copy(Pc);cam.position.x+=Math.sin(t*1.3)*.02;cam.position.y+=Math.sin(t*1.7)*.015;const Lk=Tg.clone();Lk.y+=d*Math.tan(vf/2)*.12;cam.lookAt(Lk);
 const shake=(t0,du,a0)=>{if(t>=t0&&t<t0+du){const a=(1-pr(t,t0,t0+du))*a0;cam.position.y+=Math.sin(t*90)*a;cam.position.x+=Math.sin(t*71)*a}};
 shake(T.HIT,.6,.08);shake(T.HALT,.5,.05);shake(T.ROAR,.8,.03);shake(T.BONK,.4,.05);if(t>T.RACE&&t<T.OUT){cam.position.y+=Math.sin(t*31)*.02}}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('машину буря час рама колёса мотор поршень вал взрывов буксуют коробку шестерёнка руль кактус рейка обрыв колодки диск пружины амортизаторы пар радиатор аккумулятор фары кузов стёкла полиция права водить'.split(' '));
const GROUPS=[];{let cg=[];WORDS.forEach((w,i)=>{cg.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cg.map(j=>clean(WORDS[j][0])).join(' ').length;if(/[.,:!?…—»]$/.test(w[0])||gap>.3||cg.length>=3||len>13||!nx){GROUPS.push(cg);cg=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase()),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
function drawTag(text,sx,sy,p,col='#ffd23f'){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px Russo`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
 let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';g2.strokeStyle='#121a24';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();
 g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle=col;g2.fill();g2.stroke();g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
 g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle=col;g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#121a24';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
const L2W=(obj,x,y,z)=>{_v.set(x,y,z);obj.localToWorld(_v);return [_v.x,_v.y,_v.z]};
const TAGS=[['РАМА',T.FRAME+.6,T.PUSH-.1,()=>L2W(CB,-1.2,.55,.42)],['КОЛЁСА',T.FRAME+1.4,T.PUSH-.1,()=>L2W(wheels[0].g,0,.3,0)],['МОТОР',T.ENGINE+.5,T.XR1-.05,()=>L2W(CB,1.0,1.1,0)],
 ['ПОРШЕНЬ',T.XR1+.6,T.XR1E,()=>L2W(xePiston,0,.25,.5)],['КОРОБКА ПЕРЕДАЧ',T.GEAR+.6,T.XR2-.05,()=>L2W(CB,.5,.85,0)],['РУЛЬ',T.STEER+.6,T.STOPQ-.2,()=>L2W(parts.steer.userData.sw,0,0,0)],
 ['КОЛОДКИ',T.XR3+.5,T.XR3E,()=>L2W(bCal,0,.3,.3)],['ПРУЖИНЫ',T.SPRING+.5,T.SMOOTH+.8,()=>L2W(CB,WB,.55,TRK*.72)],['РАДИАТОР',T.RAD+.5,T.XR4-.05,()=>L2W(CB,1.68,1.0,0)],
 ['АККУМУЛЯТОР',T.BATT+.5,T.LIGHT+.4,()=>L2W(CB,.55,1.1,-.3)],['ФАРЫ',T.LIGHT+.6,T.BODY-.1,()=>L2W(CB,1.68,1.05,.52)],['КУЗОВ',T.BODY+.6,T.RACE-.1,()=>L2W(CB,-.4,1.9,0)]];
function tags(t){for(const [txt,a,b,anc] of TAGS){if(t<a||t>=b)continue;const A=anc();_v.set(A[0],A[1],A[2]).project(cam);if(_v.z>1)continue;drawTag(txt,cl((_v.x+1)/2*W,40*FS,W-40*FS),cl((1-_v.y)/2*H,H*.36,H*.93),pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}}
function badge(text,x,y,p,bg='#3a8fd9',fg='#ffffff',size=58){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px Russo`;const tw=g2.measureText(text).width,bw=tw+44*FS,bh=size*1.5*FS;g2.translate(x,y);g2.scale(s,s);g2.lineJoin='round';
 g2.beginPath();g2.roundRect(-bw/2,-bh/2,bw,bh,20*FS);g2.fillStyle=bg;g2.fill();g2.lineWidth=6*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle=fg;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,0,3*FS);g2.restore()}
const BADGES=[['⏳ 1 ЧАС',wt0('час')-.1,T.FRAME-.1,'#e0402f'],['3000 ВЗРЫВОВ / МИН',T.XR1+1.2,T.XR1E,'#ff8a2a','#121a24'],['×3 СИЛЫ',T.XR2+1.0,T.XR2E,'#ffc83a','#121a24'],['1 СМ',T.HALT+.1,T.ROCKS-.1,'#e0402f'],
 ['110 °C',T.STEAM+.4,T.XR4-.05,'#e0402f'],['ВСЁ РАБОТАЕТ ✓',T.R4+.6,T.OUT,'#3fae5a']];
function wt0(stem){for(const w of WORDS)if(clean(w[0]).toLowerCase().startsWith(stem))return w[1];return 0}
// build progress strip: one dot per part
function progress(t){const done=ORDER.filter(o=>t>o[1]+.4).length;if(t<T.FRAME||t>=T.CONG)return;const n=ORDER.length,r=13*FS,gp=36*FS,x0=W/2-(n-1)*gp/2,y=H*.92;g2.save();g2.lineWidth=5*FS;g2.strokeStyle='#121a24';
 for(let i=0;i<n;i++){g2.beginPath();g2.arc(x0+i*gp,y,r,0,7);g2.fillStyle=i<done?'#ffd23f':'rgba(255,255,255,.35)';g2.fill();g2.stroke()}g2.restore()}
function overlay(t){g2.drawImage(R.domElement,0,0);
 for(const [txt,a,b,bg,fg] of BADGES)if(t>=a&&t<b)badge(txt,W*.5,H*.31,pr(t,a,a+.25)*(1-pr(t,b-.2,b)),bg,fg||'#ffffff',60);
 if(t>=T.ASK&&t<T.PUNCH)badge('ПРАВА?',W*.5,H*.31,pr(t,T.ASK,T.ASK+.25),'#2b4a7a','#ffffff',74);
 tags(t);progress(t);caption(t)}
window.renderAt=(t)=>{const s=update(t);camFor(t,s);
 sky.position.copy(cam.position);updStorm(t,CAR.position.x);if(XR.visible)stormG.visible=false;
 const tgt=XR.visible?XR.localToWorld(V(0,1,0)):CAR.position.clone();sunL.position.copy(tgt).addScaledVector(SUN,60);sunL.target.position.copy(tgt);
 const sc=sunL.shadow.camera;sc.left=sc.bottom=-14;sc.right=sc.top=14;sc.near=1;sc.far=160;sc.updateProjectionMatrix();
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,TOTAL-.8,TOTAL);post.uniforms.xt.value=XR.visible?1:0;
 // scanner line on X-ray entry
 let scan=-1;for(const a of[T.XR1,T.XR2,T.XR3,T.XR4])if(t>=a&&t<a+.45)scan=1-pr(t,a,a+.45);post.uniforms.scan.value=scan;
 let fl=0;for(const a of[T.XR1,T.XR2,T.XR3,T.XR4,T.XR1E,T.XR2E,T.XR3E,T.XR4E])if(t>=a&&t<a+.12)fl=Math.max(fl,.45*(1-pr(t,a,a+.12)));if(t>=T.HIT&&t<T.HIT+.1)fl=Math.max(fl,.3);post.uniforms.flash.value=fl;
 cam.layers.enableAll();R.shadowMap.needsUpdate=true;R.setRenderTarget(rtC);R.setClearColor(0,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=nMat;sky.visible=false;const bv=lamps.map(l=>l.userData.beam.visible);lamps.forEach(l=>l.userData.beam.visible=false);R.setRenderTarget(rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;sky.visible=true;lamps.forEach((l,i)=>l.userData.beam.visible=bv[i]);
 cam.layers.enableAll();R.setRenderTarget(null);R.render(pS,pC);overlay(t)};
window.__chk=(t)=>{const s=update(t);camFor(t,s);S.updateMatrixWorld(true);if(XR.visible)return {tg:s.tg,car:null};const b=new THREE.Box3().setFromObject(CAR);let mx=0,my=0;for(let i=0;i<8;i++){_v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);mx=Math.max(mx,Math.abs(_v.x));my=Math.max(my,Math.abs(_v.y))}return {tg:s.tg,car:[+mx.toFixed(2),+my.toFixed(2)]}};
console.log("T "+JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(2)])))+" TOTAL "+TOTAL.toFixed(1));window.T=T;document.fonts.load('80px Russo').then(()=>{window.ready=true});
