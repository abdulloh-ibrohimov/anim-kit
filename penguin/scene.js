// «Голубь в Антарктиде» — storybook toon 3D, deterministic renderAt(t). Engine shared with ../castle.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const Q=new URLSearchParams(location.search);
const W=+(Q.get('w')||540), H=Math.round(W*16/9), FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;

// ---------- utils ----------
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, pr=(t,a,b)=>cl((t-a)/(b-a)), lerp=(a,b,u)=>a+(b-a)*u;
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eback=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_v=new THREE.Vector3(),_c=new THREE.Color(),Q0=new THREE.Quaternion();

// ---------- textures ----------
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const featherTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);const n=8,s=w/n;for(let r=0;r<n+1;r++)for(let k=0;k<n+1;k++){const x=(k+(r%2)*.5)*s,y=r*s*.8;g.strokeStyle='rgba(60,60,80,.28)';g.lineWidth=3;g.beginPath();g.arc(x,y,s*.55,.15*Math.PI,.85*Math.PI);g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x,y-s*.1,s*.25,0,7);g.fill()}});
const snowTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#f4f8fc';g.fillRect(0,0,w,h);for(let i=0;i<220;i++){g.fillStyle=`rgba(${170+rnd()*40},${195+rnd()*30},235,${.12+rnd()*.18})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*60,8+rnd()*25,rnd()*3,0,7);g.fill()}
 for(let i=0;i<400;i++){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(rnd()*w,rnd()*h,2,2)}});
const iceTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#bfe3f5';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;for(let i=0;i<14;i++){g.beginPath();let x=rnd()*w,y=0;g.moveTo(x,y);while(y<h){x+=(rnd()-.5)*40;y+=20+rnd()*30;g.lineTo(x,y)}g.stroke()}g.fillStyle='rgba(120,180,220,.25)';for(let i=0;i<30;i++)g.fillRect(0,rnd()*h,w,2+rnd()*4)});
const seaTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#2a6fa8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.lineCap='round';for(let i=0;i<16;i++){const x=rnd()*w,y=rnd()*h,l=14+rnd()*26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-6,x+l,y);g.stroke()}});
const causticTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#bff0ff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=5;for(let i=0;i<26;i++){g.beginPath();g.ellipse(rnd()*w,rnd()*h,15+rnd()*30,10+rnd()*20,rnd()*3,0,7);g.stroke()}});
const winTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#d9b38c';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let k=0;k<3;k++){g.fillStyle=rnd()<.3?'#ffe39a':'#5f7d99';g.fillRect(20+k*80,20+r*60,50,38);g.fillStyle='#fff';g.fillRect(20+k*80,56+r*60,50,4)}});
const asphTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#8d8f94';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?60:170},${rnd()<.5?60:170},${rnd()<.5?70:175},.25)`;g.fillRect(rnd()*w,rnd()*h,2,2)}g.strokeStyle='rgba(60,60,60,.6)';g.lineWidth=3;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64,h);g.stroke();g.beginPath();g.moveTo(0,k*64);g.lineTo(w,k*64);g.stroke()}});
const paperTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#d8ecf7';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.25})`;g.fillRect(rnd()*w,rnd()*h,3+rnd()*12,2+rnd()*6)}});
const spotTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle='rgba(40,40,50,.55)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*9,3+rnd()*6,rnd()*3,0,7);g.fill()}});

// ---------- materials ----------
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o)), basic=o=>new THREE.MeshBasicMaterial(o);
const M={snow:toon({map:snowTex}),ice:toon({map:iceTex}),sea:toon({map:seaTex}),asph:toon({map:asphTex}),win:toon({map:winTex}),paper:toon({map:paperTex}),
 wood:toon({color:0x9a6a3e}),dark:toon({color:0x30343c}),white:toon({color:0xffffff}),eyeW:basic({color:0xffffff}),pupil:basic({color:0x0b0b10}),
 vc:toon({vertexColors:true}),rock:toon({color:0x5b6470}),surf:toon({map:causticTex,side:THREE.DoubleSide,fog:false}),bed:toon({color:0x2d5068}),
 fx:basic({color:0xffffff,transparent:true,opacity:.55,depthWrite:false}),ray:basic({color:0xdff8ff,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide}),
 heat:basic({color:0xff4a2a,transparent:true,opacity:.85,depthWrite:false}),flake:basic({color:0xffffff}),glow:basic({color:0xffd23f}),
 cloud:toon({color:0xffffff,fog:false}),seal:toon({map:spotTex,color:0x9aa1aa}),sealB:toon({color:0xd5d9de}),teeth:toon({color:0xffffff}),mouth:toon({color:0x8a2a33}),
 fat:toon({color:0xffd66b}),meat:toon({color:0xd9584e}),skinD:toon({color:0x3a3f4a}),bone:toon({color:0xf3ead4}),marrow:toon({color:0x2b1d1a}),drop:toon({color:0xe9f7ff})};

// ---------- scene ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,0.05,3000);S.fog=new THREE.Fog(0xffffff,30,300);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(2000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot;varying vec3 vp;void main(){float h=normalize(vp).y;gl_FragColor=vec4(mix(bot,top,smoothstep(-.25,.45,h)),1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff4e4,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);Object.assign(sunL.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:120});sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.02;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe0f0ff,0x9fb4c8,1.2);S.add(hemi);const SUN=V(-.5,.8,.45).normalize();
const mesh=(geo,mat,x=0,y=0,z=0,parent=S)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
const grp=(x=0,y=0,z=0,parent=S)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const box=(w,h,d,mat,x,y,z,parent=S)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
function cg(geo,hex){const c=new THREE.Color(hex);geo=geo.index?geo.toNonIndexed():geo;const n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo}
const tr=(geo,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{geo.scale(sx,sy,sz);if(rx)geo.rotateX(rx);if(ry)geo.rotateY(ry);if(rz)geo.rotateZ(rz);geo.translate(x,y,z);return geo};
const facet=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g};
function plane(w,d,mat,x,y,z,rep,parent=S){const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/rep,uv.getY(i)*d/rep);return mesh(g,mat,x,y,z,parent)}

// ---------- CITY (x=-400) ----------
const CX=-400;const city=grp(CX,0,0);
plane(80,80,M.asph,0,0,0,4,city);
for(let i=0;i<10;i++){const side=i%2?1:-1,k=Math.floor(i/2);const h=8+hash(i)*10;const b=box(6,h,6,M.win,side*(7+hash(i*3)*2),h/2,-6-k*7,city);const uv=b.geometry.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2,uv.getY(j)*h/6);b.material=toon({map:winTex,color:new THREE.Color().setHSL(.05+hash(i)*.1,.35,.75)})}
box(1.6,.08,.45,M.wood,-.9,.45,-.9,city);for(const x of[-1.55,-.25])box(.08,.45,.4,M.dark,x,.22,-.9,city);box(1.6,.4,.06,M.wood,-.9,.75,-1.1,city);
mesh(new THREE.CylinderGeometry(.05,.07,4,8),M.dark,1.6,2,-1.4,city);mesh(new THREE.SphereGeometry(.22,10,8),toon({color:0xffe9a8}),1.6,4.05,-1.4,city);
for(let i=0;i<14;i++)mesh(new THREE.SphereGeometry(.018,5,4),toon({color:0xe8c27a}),(hash(i)-.5)*.6+.2,.012,(hash(i*2)-.5)*.5+.25,city);

// ---------- ANTARCTICA (origin) ----------
const iceG=plane(600,320,M.snow,0,0,-156,8);
const cliff=box(600,2,.6,M.ice,0,-1,4.3);
const seaP=plane(600,600,M.sea,0,-.75,304,6);
for(let i=0;i<26;i++){const a=hash(i*3),x=(a-.5)*260,z=20+hash(i*5)*160;const g=facet(new THREE.IcosahedronGeometry(1,1));const s=3+hash(i)*9;const m=mesh(g,M.ice,x,-.5,z);m.scale.set(s*(1+hash(i*7)),s*(.5+hash(i*9)*.8),s);m.rotation.y=hash(i*4)*3}
for(let i=0;i<14;i++){const g=facet(new THREE.ConeGeometry(1,1,6));const s=30+hash(i*2)*50;const m=mesh(g,M.snow,(hash(i)-.5)*600,0,-160-hash(i*3)*120);m.scale.set(s*1.4,s,s);m.rotation.y=hash(i)*3}
for(let i=0;i<20;i++){const g=facet(new THREE.DodecahedronGeometry(1,0));const m=mesh(g,M.snow,(hash(i*11)-.5)*14,0,-3-hash(i*13)*12);const s=.3+hash(i)*1.2;m.scale.set(s*1.6,s*.6,s)}
// clouds
const cloudGeo=mergeGeometries([0,1,2,3,4].map(i=>tr(new THREE.SphereGeometry(1,12,8),(i-2)*1.3,(i%2)*.4,0,0,0,0,1.3-.15*Math.abs(i-2),1-.12*Math.abs(i-2),1)));
for(let i=0;i<14;i++){const a=hash(i*3)*6.28,r=250+hash(i*5)*300;const c=mesh(cloudGeo,M.cloud,Math.cos(a)*r,60+hash(i*7)*60,Math.sin(a)*r);const s=12+hash(i)*10;c.scale.set(s,s*.7,s*.8)}

// ---------- STUDIO (y=-500) ----------
const SY=-500;const studio=grp(0,SY,0);plane(60,60,M.paper,0,0,0,12,studio);{const g=new THREE.PlaneGeometry(60,30);const m=mesh(g,M.paper,0,15,-4,studio)}
// fat slice diagram
const slice=grp(0,.9,0,studio);{const ring=(r0,r1,mat,z)=>{const g=new THREE.RingGeometry(r0,r1,48);const m=mesh(g,mat,0,0,z,slice);return m};
 slice.userData.feather=ring(.62,.7,M.dark,0);slice.userData.skin=ring(.58,.62,M.skinD,.001);slice.userData.fat=ring(.36,.58,M.fat,.002);slice.userData.meat=mesh(new THREE.CircleGeometry(.36,48),M.meat,0,0,.003,slice);
 mesh(new THREE.CylinderGeometry(.7,.7,.25,48),M.dark,0,0,-.13,slice).rotation.x=Math.PI/2}
// bone diagram
const bones=grp(0,.9,0,studio);{const mk=(x)=>{const g=grp(x,0,0,bones);mesh(new THREE.CylinderGeometry(.3,.3,1.6,32),M.bone,0,0,0,g).rotation.z=Math.PI/2;const inner=mesh(new THREE.CircleGeometry(.24,32),M.marrow,.801,0,0,g);inner.rotation.y=Math.PI/2;
 const cap=mesh(new THREE.CircleGeometry(.3,32),M.bone,.8,0,0,g);cap.rotation.y=Math.PI/2;for(let k=0;k<6;k++){const st=box(.02,.42,.02,M.bone,.8015,0,0,g);st.rotation.x=k*Math.PI/6}g.userData.inner=inner;return g};bones.userData.b=mk(0)}
// salt drops
const drops=[0,1,2].map(()=>mesh(new THREE.SphereGeometry(.018,8,6),M.drop));
const glands=[-1,1].map(()=>{const m=mesh(new THREE.SphereGeometry(.03,10,8),M.glow);m.scale.set(1,.55,1.6);m.layers.set(1);return m});

// ---------- UNDERWATER (y=-1000) ----------
const UY=-1000;const under=grp(0,UY,0);
const surf=plane(400,400,M.surf,0,0,0,10,under);
plane(400,400,M.bed,0,-45,0,10,under);
for(let i=0;i<30;i++){const g=facet(new THREE.DodecahedronGeometry(1,0));const s=1+hash(i)*4;const m=mesh(g,M.rock,(hash(i*3)-.5)*80,-45,(hash(i*5)-.5)*80,under);m.scale.set(s,s*.7,s)}
for(let i=0;i<8;i++){const b=box(6+hash(i)*10,2,6+hash(i*2)*10,M.ice,(hash(i*7)-.5)*60,-.9,(hash(i*9)-.5)*60,under)}
const rays=[];for(let i=0;i<10;i++){const g=new THREE.ConeGeometry(1.4,40,8,1,true);g.translate(0,-20,0);const m=mesh(g,M.ray,(hash(i)-.5)*30,0,(hash(i*2)-.5)*30-5,under);m.rotation.z=.15;m.layers.set(1);rays.push(m)}

// ---------- the bird (pigeon -> penguin) ----------
const Mb={body:toon({map:featherTex}),belly:toon({map:featherTex}),head:toon({}),neck:toon({}),wing:toon({}),leg:toon({}),beak:toon({}),beak2:toon({}),iris:basic({}),cere:toon({color:0xf4f4f4}),tail:toon({})};
featherTex.repeat.set(3,3);
const bird=grp();const bBody=mesh(new THREE.SphereGeometry(1,32,24),Mb.body,0,0,0,bird),bBelly=mesh(new THREE.SphereGeometry(1,28,20),Mb.belly,0,0,0,bird),bNeck=mesh(new THREE.SphereGeometry(1,20,14),Mb.neck,0,0,0,bird);
const bHead=grp(0,0,0,bird);mesh(new THREE.SphereGeometry(.1,24,18),Mb.head,0,0,0,bHead);
for(const sx of[-1,1]){const e=mesh(new THREE.SphereGeometry(.032,14,10),M.eyeW,sx*.058,.022,.068,bHead);mesh(new THREE.SphereGeometry(.024,12,9),Mb.iris,sx*.064,.022,.084,bHead);mesh(new THREE.SphereGeometry(.013,10,8),M.pupil,sx*.067,.022,.096,bHead);mesh(new THREE.SphereGeometry(.0065,6,5),M.eyeW,sx*.066+.005,.032,.1,bHead)}
const beakG=new THREE.ConeGeometry(.018,.07,10);beakG.rotateX(Math.PI/2);beakG.translate(0,0,.035);const bBeak=mesh(beakG,Mb.beak,0,-.012,.09,bHead);const bBeak2=mesh(beakG,Mb.beak2,0,-.02,.09,bHead);bBeak2.scale.set(.9,.6,.95);
const bCere=mesh(new THREE.SphereGeometry(.014,8,6),Mb.cere,0,0,.095,bHead);bCere.scale.set(1.3,.8,1);
function wingGeo(){const s=new THREE.Shape();s.moveTo(0,-.035);s.quadraticCurveTo(.15,-.07,.3,-.005);s.quadraticCurveTo(.15,.06,0,.04);s.lineTo(0,-.035);const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2});g.translate(0,0,-.009);g.rotateY(Math.PI/2);return g}
const wings=[-1,1].map(sx=>{const p=grp(0,0,0,bird);const m=mesh(wingGeo(),Mb.wing,0,0,0,p);for(let k=0;k<2;k++){const bar=box(.004,.012,.07,M.dark,sx*.012,.005-k*.02,-.14-k*.03,p);p.userData['bar'+k]=bar}p.userData.m=m;return p});
const legs=[-1,1].map(()=>{const p=grp(0,0,0,bird);const leg=mesh(new THREE.CylinderGeometry(.011,.011,1,6),Mb.leg,0,-.5,0,p);const feet=grp(0,-1,0,p);for(let k=-1;k<=1;k++){const tg=box(.014,.01,.06,Mb.leg,k*.018,.005,.03,feet);tg.rotation.y=k*.45}p.userData={leg,feet};return p});
const tailG=new THREE.ConeGeometry(.08,.16,10);tailG.rotateX(-Math.PI/2);tailG.translate(0,0,-.08);const bTail=mesh(tailG,Mb.tail,0,0,0,bird);
bird.traverse(o=>{if(o.isMesh){o.castShadow=true}});
const COL={pBody:new THREE.Color(0x8e9cb2),pHead:new THREE.Color(0x76839a),pBelly:new THREE.Color(0xaeb9c9),pNeck:new THREE.Color(0x5f9a86),pWing:new THREE.Color(0x9aa8bd),pLeg:new THREE.Color(0xe07a86),pBeak:new THREE.Color(0x3a3a40),pIris:new THREE.Color(0xff8a1e),
 gBody:new THREE.Color(0x1e2330),gBelly:new THREE.Color(0xfbfbf6),gNeck:new THREE.Color(0xf4b43a),gLeg:new THREE.Color(0x3b3d44),gBeak:new THREE.Color(0x15161a),gBeak2:new THREE.Color(0xf07a3a),gIris:new THREE.Color(0x3a2416),frost:new THREE.Color(0xe3f2ff)};
const mixc=(m,a,b,u,fr=0)=>{m.color.copy(a).lerp(b,u);if(fr>0)m.color.lerp(COL.frost,fr)};
// st: r round, up upright, flip, col, fat, frost; anim: flap(0..1 open), fphase, peck, shiver, swim
function poseBird(st,an){const r=st.r,up=st.up,fat=st.fat||0;
 const bs=[lerp(lerp(.17,.22,r),.22,up)*(1+.07*fat),lerp(lerp(.15,.21,r),.37,up)*(1+.05*fat),lerp(lerp(.26,.25,r),.21,up)*(1+.05*fat)];
 const by=lerp(lerp(.27,.25,r),.43,up),pitch=lerp(lerp(-.35,-.2,r),0,up);
 bBody.scale.set(...bs);bBody.position.set(0,by,0);bBody.rotation.set(pitch,0,0);
 bBelly.scale.set(bs[0]*.84,bs[1]*.88,bs[2]*.62);bBelly.position.set(0,by-bs[1]*.06,lerp(bs[2]*.42,bs[2]*.48,up));bBelly.rotation.set(pitch,0,0);
 const peck=an.peck||0;const hy=lerp(lerp(.47,.43,r),.86,up)-peck*.12,hz=lerp(lerp(.2,.15,r),.05,up)+peck*.08,hs=lerp(1,1.05,r)*lerp(1,1.15,up);
 bHead.position.set(0,hy,hz);bHead.scale.setScalar(hs);bHead.rotation.set(peck*.9+(an.headX||0),an.headY||0,0);
 bNeck.position.set(0,lerp(by,hy,.55),lerp(0,hz,.6));bNeck.scale.set(.1*hs,lerp(.13,.12,up)*hs,.1*hs);
 bBeak.scale.set(lerp(1,.8,st.col),lerp(1,.8,st.col),lerp(1,1.45,st.col));bBeak2.visible=st.col>.05;bCere.scale.setScalar(Math.max(.001,1-st.col));
 // wings
 wings.forEach((p,k)=>{const sx=k?1:-1;p.position.set(sx*bs[0]*.88,by+bs[1]*lerp(.3,.45,up),lerp(bs[2]*.25,.05,up));const fl=st.flip;
  p.userData.m.scale.set(1,lerp(1,.55,fl),lerp(1,1.1,fl)*(1+.25*up));p.userData.bar0.visible=p.userData.bar1.visible=fl<.5;
  const open=an.flap||0,ph=an.fphase||0;p.rotation.set(lerp(pitch*.7+.15,-1.4,up)+(an.swim?Math.sin(ph)*.6:0),-sx*open*1.25,sx*(open*(.4+.7*Math.sin(ph))+(an.swim?.25:0)+lerp(.05,.18,up)),'YZX')});
 // legs
 const legLen=lerp(lerp(by-bs[1]*.85,.07,r),.06,up),hipY=lerp(by-bs[1]*.75,.08,up),hipZ=lerp(.0,-.04,up);
 legs.forEach((p,k)=>{const sx=k?1:-1;p.position.set(sx*lerp(.05,.08,up),hipY,hipZ);const L=Math.max(.02,legLen);p.userData.leg.scale.y=L;p.userData.leg.position.y=-L/2;p.userData.feet.position.y=-L;p.userData.feet.scale.setScalar(lerp(1,1.7,up));p.rotation.x=an.swim?1.4:0});
 bTail.position.set(0,by+bs[1]*.1*(1-up),-bs[2]*.85);bTail.rotation.set(lerp(pitch+.25,.6,up),0,0);bTail.scale.set(lerp(1,.6,r),1,lerp(1,.35,Math.max(r*.6,up)));
 // colours
 const c=st.col,fr=st.frost||0;mixc(Mb.body,COL.pBody,COL.gBody,c,fr);mixc(Mb.head,COL.pHead,COL.gBody,c,fr);mixc(Mb.belly,COL.pBelly,COL.gBelly,c,fr);mixc(Mb.neck,COL.pNeck,COL.gNeck,c,fr*.5);mixc(Mb.wing,COL.pWing,COL.gBody,Math.max(c,st.flip*.6),fr);
 mixc(Mb.leg,COL.pLeg,COL.gLeg,Math.max(c,up),0);mixc(Mb.beak,COL.pBeak,COL.gBeak,c);Mb.beak2.color.copy(COL.gBeak2);Mb.iris.color.copy(COL.pIris).lerp(COL.gIris,c);mixc(Mb.tail,COL.pBody,COL.gBody,c,fr);
 bNeck.visible=true;bNeck.scale.multiplyScalar(lerp(1,.75,c))}

// penguin crowd (instanced, vertex coloured)
const pengGeo=mergeGeometries([cg(tr(new THREE.SphereGeometry(1,14,10),0,.43,0,0,0,0,.22,.37,.2),0x1e2330),cg(tr(new THREE.SphereGeometry(1,12,9),0,.4,.08,0,0,0,.18,.32,.13),0xfbfbf6),
 cg(tr(new THREE.SphereGeometry(.115,12,9),0,.86,.04),0x1e2330),cg(tr(new THREE.SphereGeometry(.04,8,6),.075,.8,.08),0xf4b43a),cg(tr(new THREE.SphereGeometry(.04,8,6),-.075,.8,.08),0xf4b43a),
 cg(tr(new THREE.ConeGeometry(.018,.1,8),0,.84,.18,Math.PI/2),0x15161a),cg(tr(new THREE.SphereGeometry(.026,8,6),.05,.88,.13),0xffffff),cg(tr(new THREE.SphereGeometry(.026,8,6),-.05,.88,.13),0xffffff),
 cg(tr(new THREE.SphereGeometry(.014,6,5),.055,.88,.152),0x0b0b10),cg(tr(new THREE.SphereGeometry(.014,6,5),-.055,.88,.152),0x0b0b10),
 cg(tr(new THREE.BoxGeometry(.04,.34,.11),.22,.45,0,0,0,.25),0x1e2330),cg(tr(new THREE.BoxGeometry(.04,.34,.11),-.22,.45,0,0,0,-.25),0x1e2330),
 cg(tr(new THREE.BoxGeometry(.09,.03,.14),.07,.015,.06),0x3b3d44),cg(tr(new THREE.BoxGeometry(.09,.03,.14),-.07,.015,.06),0x3b3d44)]);
const PENG=new THREE.InstancedMesh(pengGeo,M.vc,700);PENG.frustumCulled=false;PENG.castShadow=true;PENG.receiveShadow=true;S.add(PENG);let pk=0;
const addPeng=(x,y,z,ry,s=1,rz=0,rx=0)=>{if(pk>=700)return;_q.setFromEuler(_e.set(rx,ry,rz,'YXZ'));_m.compose(_p.set(x,y,z),_q,_s.set(s,s,s));PENG.setMatrixAt(pk++,_m)};
// fish & krill
const fishGeo=mergeGeometries([cg(tr(new THREE.SphereGeometry(1,10,8),0,0,0,0,0,0,.04,.07,.2),0xbcd3e6),cg(tr(new THREE.ConeGeometry(.06,.09,4),0,0,-.23,-Math.PI/2,0,0,.3,1,1),0x8fb1cc),cg(tr(new THREE.SphereGeometry(.012,6,5),.03,.02,.12),0x0b0b10),cg(tr(new THREE.SphereGeometry(.012,6,5),-.03,.02,.12),0x0b0b10)]);
const FISH=new THREE.InstancedMesh(fishGeo,M.vc,220);FISH.frustumCulled=false;S.add(FISH);
const KRILL=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),toon({color:0xff8a8a}),500);KRILL.frustumCulled=false;S.add(KRILL);
// leopard seal
const seal=grp();{const b=mesh(new THREE.SphereGeometry(1,28,18),M.seal,0,0,0,seal);b.scale.set(.5,.45,1.7);const bl=mesh(new THREE.SphereGeometry(1,24,16),M.sealB,0,-.12,.1,seal);bl.scale.set(.42,.36,1.5);
 const hd=grp(0,.05,1.75,seal);mesh(new THREE.SphereGeometry(1,24,16),M.seal,0,.05,0,hd).scale.set(.36,.3,.48);const up_=mesh(new THREE.SphereGeometry(1,20,12,0,6.3,0,Math.PI/2),M.seal,0,0,.35,hd);up_.scale.set(.3,.16,.42);
 const jaw=grp(0,-.06,.15,hd);const lj=mesh(new THREE.SphereGeometry(1,20,12,0,6.3,Math.PI/2,Math.PI/2),M.sealB,0,0,.2,jaw);lj.scale.set(.28,.16,.42);mesh(new THREE.CircleGeometry(.25,20),M.mouth,0,.001,.2,jaw).rotation.x=-Math.PI/2;
 for(let k=0;k<7;k++){const a=(k/6-.5)*2.2;const tt=mesh(new THREE.ConeGeometry(.025,.08,5),M.teeth,Math.sin(a)*.22,-.03,.35+Math.cos(a)*.22,hd);tt.rotation.x=Math.PI;const tb=mesh(new THREE.ConeGeometry(.022,.07,5),M.teeth,Math.sin(a)*.2,.03,.2+Math.cos(a)*.2,jaw)}
 for(const sx of[-1,1]){mesh(new THREE.SphereGeometry(.06,12,9),M.pupil,sx*.2,.17,.32,hd);mesh(new THREE.SphereGeometry(.018,6,5),M.eyeW,sx*.21+.01,.2,.36,hd);const f=mesh(new THREE.SphereGeometry(1,12,8),M.seal,sx*.55,-.15,.7,seal);f.scale.set(.5,.05,.18);f.rotation.y=sx*.5}
 for(const sx of[-1,1]){const f=mesh(new THREE.SphereGeometry(1,12,8),M.seal,sx*.15,0,-1.85,seal);f.scale.set(.22,.05,.4);f.rotation.y=sx*.4}seal.userData={jaw};seal.traverse(o=>{if(o.isMesh)o.castShadow=true})}
// fx pools
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));S.add(this.m);this.k=0}
 begin(){this.k=0}put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),900,true);
const flakes=new Inst(new THREE.IcosahedronGeometry(1,0),M.flake,1400);flakes.m.layers.set(1);
const streaks=new Inst(new THREE.BoxGeometry(.012,.012,1),M.fx,160);streaks.m.layers.set(1);
const heats=new Inst((()=>{const g=new THREE.ConeGeometry(.03,.12,6);g.translate(0,.06,0);return g})(),M.heat,40);heats.m.layers.set(1);
const bubbles=new Inst(new THREE.SphereGeometry(1,8,6),toon({color:0xe8fbff,transparent:true,opacity:.8}),300);
const heatDisc=mesh(new THREE.CircleGeometry(1,40),basic({color:0xff7a2a,transparent:true,opacity:.35,depthWrite:false}));heatDisc.rotation.x=-Math.PI/2;heatDisc.layers.set(1);
const puff=(x,y,z,s,col)=>{if(s>.002)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),col)};

// ---------- post ----------
const rtC=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});rtC.depthTexture=new THREE.DepthTexture(W,H);const rtN=new THREE.WebGLRenderTarget(W,H);const nMat=new THREE.MeshNormalMaterial();
const post=new THREE.ShaderMaterial({uniforms:{tC:{value:rtC.texture},tD:{value:rtC.depthTexture},tN:{value:rtN.texture},res:{value:new THREE.Vector2(W,H)},near:{value:.05},far:{value:3000},time:{value:0},fade:{value:0},flash:{value:0},tint:{value:new THREE.Color(1,1,1)}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D tC,tD,tN;uniform vec2 res;uniform float near,far,time,fade,flash;uniform vec3 tint;varying vec2 vUv;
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
  col=mix(col,vec3(.13,.11,.12),e*.88);col*=tint;vec2 q=vUv-.5;col*=1.-dot(q,q)*.45;col=mix(col,vec3(1.),flash);col*=1.-fade;gl_FragColor=vec4(col,1.);}`});
const pS=new THREE.Scene();pS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));const pC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
S.traverse(o=>{if((o.isMesh||o.isInstancedMesh)&&o.layers.mask===1){o.castShadow=o.castShadow||false;o.receiveShadow=true}});
for(const m of[city,studio,under])m.traverse(o=>{if(o.isMesh&&o.layers.mask===1)o.castShadow=true});
for(const o of S.children)if(o.isMesh&&o.parent===S&&o!==sky)o.castShadow=true;iceG.castShadow=seaP.castShadow=false;

// ---------- environments ----------
const ENV={city:{top:0x78bde8,bot:0xf3e9d6,fog:[0xf3e9d6,25,140],sun:2.4,hemi:1.1},storm:{top:0xb9c9d9,bot:0xeef3f7,fog:[0xe9eff4,3,30],sun:1.2,hemi:1.5},ice:{top:0x5fb2e8,bot:0xeef8fc,fog:[0xeef8fc,60,500],sun:2.5,hemi:1.15},
 under:{top:0x86d8f2,bot:0x0a2a4c,fog:[0x175889,2,40],sun:1.1,hemi:1.0},deep:{top:0x2c6f9e,bot:0x04162b,fog:[0x0b2a4a,4,30],sun:.9,hemi:.8},studio:{top:0xd8ecf7,bot:0xd8ecf7,fog:[0xd8ecf7,40,300],sun:2.0,hemi:1.3},night:{top:0x081530,bot:0x26365e,fog:[0x253556,4,42],sun:.55,hemi:.7}};
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;hemi.intensity=e.hemi;
 hemi.color.set(k=='under'||k=='deep'?0x9fe0ff:k=='night'?0x8fa6d8:0xe0f0ff);hemi.groundColor.set(k=='under'||k=='deep'?0x0d3150:0x9fb4c8)}

// ---------- shots ----------
const US=V(0,UY,0),ST=V(0,SY,0);
const SH=[
 {a:0,b:2.25,env:'city',p:[[CX+.75,.3,1.15],[CX+.6,.28,.95]],l:[[CX,.25,0],[CX,.24,0]],fov:38,f:[CX,0,0]},
 {a:2.25,b:3.0,env:'city',p:[[CX+.7,.35,1.3],[CX+1.0,.5,2.0]],l:[[CX,.3,0],[CX,1.3,0]],fov:42,f:[CX,0,0]},
 {a:3.0,b:4.15,env:'storm',p:[[1.2,.42,1.6],[1.0,.4,1.35]],l:[[0,.25,0],[0,.25,0]],fov:40,f:[0,0,0]},
 {a:4.15,b:7.1,env:'storm',p:[[2.2,.9,3.4],[1.6,.7,2.6]],l:[[0,.35,0],[0,.32,0]],fov:40,f:[0,0,0]},
 {a:7.1,b:9.5,env:'storm',p:[[.55,.4,.95],[.48,.38,.8]],l:[[0,.36,0],[0,.36,0]],fov:38,f:[0,0,0]},
 {a:9.5,b:14.35,env:'storm',p:[[1.6,.55,.95],[1.45,.6,1.2]],l:[[0,.3,0],[0,.32,0]],fov:40,f:[0,0,0]},
 {a:14.35,b:17.15,env:'studio',p:[[.1,SY+1.0,4.6],[.1,SY+.95,4.2]],l:[[.1,SY+.6,0],[.1,SY+.6,0]],fov:40,f:[0,SY,0]},
 {a:17.15,b:22.9,env:'storm',p:[[.95,.5,.95],[.8,.48,.8]],l:[[0,.32,0],[0,.32,0]],fov:36,f:[0,0,0]},
 {a:22.9,b:24.95,env:'storm',p:[[1.4,.5,1.8],[1.25,.5,1.6]],l:[[0,.32,0],[0,.32,0]],fov:40,f:[0,0,0]},
 {a:24.95,b:29.15,env:'under',p:[[0,UY-6,9],[1.5,UY-6.5,7]],l:[[0,UY-4,0],[0,UY-4.5,0]],fov:44,f:[0,UY-8,0]},
 {a:29.15,b:31.3,env:'ice',p:[[1.6,.6,4.6],[1.3,.6,4.2]],l:[[0,.45,2.6],[0,.5,2.6]],fov:40,f:[0,0,3]},
 {a:31.3,b:33.95,env:'ice',p:[[1.1,.55,3.9],[.95,.55,3.7]],l:[[0,.4,2.6],[0,.42,2.6]],fov:40,f:[0,0,3]},
 {a:33.95,b:37.95,env:'studio',p:[[.1,SY+1.0,4.6],[.1,SY+.95,4.2]],l:[[.1,SY+.6,0],[.1,SY+.6,0]],fov:40,f:[0,SY,0]},
 {a:37.95,b:39.9,env:'ice',p:[[2.4,.75,3.3],[2.2,.8,3.1]],l:[[0,.5,2.6],[0,.5,2.6]],fov:40,f:[0,0,3]},
 {a:39.9,b:43.4,env:'under',track:1,fov:46,f:[0,UY-6,0]},
 {a:43.4,b:46.3,env:'deep',p:[[.4,UY-7.6,5.5],[.3,UY-7.7,4.8]],l:[[.6,UY-8.3,-3],[.6,UY-8.3,-3]],fov:44,f:[0,UY-8,0]},
 {a:46.3,b:50.9,env:'under',p:[[0,UY-6.5,2.2],[0,UY-6.5,1.8]],l:[[0,UY-2.2,0],[0,UY-2.2,0]],fov:50,f:[0,UY-4,0]},
 {a:50.9,b:55.8,env:'deep',p:[[.3,UY-2,1.2],[.2,UY-2.4,.8]],l:[[0,UY-14,0],[0,UY-14,0]],fov:52,f:[0,UY-6,0]},
 {a:55.8,b:60.4,env:'studio',p:[[.75,SY+1.05,1.35],[.6,SY+1.0,1.15]],l:[[0,SY+.85,0],[0,SY+.85,0]],fov:34,f:[0,SY,0]},
 {a:60.4,b:67.6,env:'night',orbit:[.5,1.4,9,6.5,2.5],l:[[0,.4,-60],[0,.4,-60]],fov:42,f:[0,0,-60]},
 {a:67.6,b:70.1,env:'ice',p:[[.5,.9,5.0],[.7,.95,4.6]],l:[[0,.7,2.6],[0,.7,2.6]],fov:38,f:[0,0,3]},
 {a:70.1,b:72.7,env:'ice',p:[[2.2,.9,5.6],[2.0,.9,5.3]],l:[[0,.6,2.8],[0,.6,2.8]],fov:42,f:[0,0,3]},
 {a:72.7,b:73.45,env:'ice',p:[[2.6,.8,6.8],[2.6,.6,6.9]],l:[[0,.3,4],[0,-.2,5]],fov:42,f:[0,0,4]},
 {a:73.45,b:77.1,env:'under',track:2,fov:46,f:[0,UY-4,0]},
];
const shotAt=t=>{for(const s of SH)if(t>=s.a&&t<s.b)return s;return SH[SH.length-1]};

// ---------- state ----------
let birdAnim={};
function birdState(t){return {r:eio(pr(t,9.7,11.7)),fat:eio(pr(t,15.0,16.6)),flip:eio(pr(t,31.6,33.4)),up:eio(pr(t,38.1,39.6)),col:eio(pr(t,46.4,47.8)),frost:t<9.6?pr(t,4.3,9.3)*.55:0}}
function update(t){
 const sh=shotAt(t);setEnv(sh.env);post.uniforms.tint.value.setRGB(1,1,1);
 puffs.begin();flakes.begin();streaks.begin();heats.begin();bubbles.begin();pk=0;
 const st=birdState(t);let an={};let bp=V(0,0,0),bry=0,brx=0,brz=0;
 // texture density x4
 featherTex.repeat.setScalar(lerp(3,12,eio(pr(t,18.3,21.3))));
 // ---- per shot bird placement
 const s=sh;
 if(t<2.25){bp.set(CX,0,0);bry=.5;an.peck=Math.max(0,Math.sin(t*9))*.9*(t<1.9?1:0);an.headY=Math.sin(t*3)*.2}
 else if(t<3.0){const u=pr(t,2.25,3.0);bp.set(CX,eo(u)*1.5,0);bry=u*12;brz=u*3;an.flap=1;an.fphase=t*40}
 else if(t<4.15){const u=pr(t,3.0,3.35);bp.set(0,(1-u)*(1-u)*2.5,0);bry=.6;if(t>3.35){an.headY=Math.sin(t*12)*.3*(1-pr(t,3.35,4));for(let k=0;k<10;k++){const a=pr(t,3.35,4);puff(Math.cos(k)*a*.4,.03+a*.15*hash(k),Math.sin(k)*a*.4,.04*(1-a)+.01,0xffffff)}}else{an.flap=1;an.fphase=t*30}}
 else if(t>=14.35&&t<17.15){bp.set(-.45,SY,0);bry=.5}
 else if(t<29.15){bp.set(0,0,0);bry=.35;if(s.a===9.5)bry=Math.PI/2-.1;if(t<9.5){bp.x+=Math.sin(t*61)*.004;brz=Math.sin(t*47)*.03}}
 else if(t<33.95){bp.set(0,0,2.6);bry=.3;if(t<31.3){const h=Math.max(0,Math.sin((t-29.3)*5));bp.y=h*.25;an.flap=1;an.fphase=t*35;bp.z-=pr(t,29.3,31.2)*.3}else{an.flap=t<32?pr(t,31.3,31.6):Math.max(0,1-pr(t,33.2,33.7))*.6;an.fphase=t*8}}
 else if(t<37.95){bp.set(-.45,SY,0);bry=.5}
 else if(t<39.9){bp.set(0,0,2.6);bry=Math.PI/2-.2}
 else if(t<43.4){const u=t-39.9;bp.set(-6+u*4.2,UY-6+Math.sin(u*2)*.3,0);bry=Math.PI/2;brx=Math.PI/2*.92;an.swim=1;an.fphase=t*16;for(let k=0;k<16;k++){const a=((t*2+k/16)%1);puff(bp.x-a*2.5,bp.y+.1+a*.4*hash(k),bp.z+(hash(k*2)-.5)*.3,.03*(1-a)+.01,0xe8fbff)}}
 else if(t<46.3){bp.set(-.5+(t-43.4)*.15,UY-8,0);bry=Math.PI/2;brx=1.3;an.swim=1;an.fphase=t*10}
 else if(t<50.9){const u=pr(t,46.3,50.9);bp.set(lerp(-3.5,3.5,u),UY-2.2,0);bry=Math.PI/2;brx=Math.PI/2*.95;an.swim=1;an.fphase=t*12}
 else if(t<55.8){const u=pr(t,50.9,55.8);bp.set(lerp(-2.5,2.5,u),UY-5,-.3);bry=Math.PI/2;brx=Math.PI/2*.95;an.swim=1;an.fphase=t*12}
 else if(t<60.4){bp.set(0,SY,0);bry=.0}
 else if(t<67.6){bp.set(lerp(-4.2,0,eio(pr(t,61,67))),0,-60+lerp(1.6,0,eio(pr(t,61,67))));bry=Math.PI}
 else if(t<70.1){bp.set(0,0,2.6);bry=.35;an.flap=pr(t,68.4,68.7)*(1-pr(t,69.6,70));an.fphase=t*14;an.headX=-.15}
 else if(t<72.7){const u=pr(t,70.5,71.5),f=pr(t,71.5,71.95);bp.set(0,Math.sin(u*Math.PI)*.5*(1-f),2.6+u*.6);bry=.25;an.flap=u>0&&f<1?1:0;an.fphase=t*40;brx=f*1.35;if(t>71.9)for(let k=0;k<10;k++){const a=pr(t,71.9,72.6);puff(Math.cos(k)*a*.5,.05+a*.25*hash(k),3.5+Math.sin(k)*a*.5,(.09*(1-a)+.02),0xffffff)}}
 else if(t<73.45){const u=pr(t,72.7,73.3);bp.set(0,lerp(0,1.0,Math.sin(u*Math.PI*.6))-u*u*2.4,lerp(3.6,5.6,u));bry=0;brx=u*1.6;if(t>73.2)for(let k=0;k<12;k++){const a=pr(t,73.2,73.45);puff(Math.cos(k)*.6*a,-.7+a*.6*hash(k),5.7+Math.sin(k)*.5*a,.12*(1-a)+.03,0xffffff)}}
 else {const u=t-73.45;bp.set(-5+u*5,UY-4+Math.sin(u*2.5)*.5,lerp(1,-1,pr(t,73.45,77)));bry=Math.PI/2-.3;brx=Math.PI/2*.92;an.swim=1;an.fphase=t*18;for(let k=0;k<20;k++){const a=((t*2.5+k/20)%1);puff(bp.x-a*3,bp.y+.1+a*.5*hash(k),bp.z+(hash(k*2)-.5)*.3,.035*(1-a)+.01,0xe8fbff)}}
 bird.position.copy(bp);bird.rotation.set(brx,bry,brz,'YXZ');
 // posture: underwater swim uses penguin shape horizontally -> rotate around body centre
 poseBird(st,an);
 const bscale=t<2.25?1:t<9.5?1:1;bird.scale.setScalar(bscale);
 // ---- shot-specific visuals
 // heat arrows while rounding
 if(t>=9.5&&t<14.35){const amt=1-st.r*.85;const pts=[[0,.5,.25],[0,.12,0],[.18,.33,-.15],[-.18,.33,-.15],[0,.3,-.3]];pts.forEach((p,k)=>{for(let j=0;j<3;j++){const ph=((t*1.3+j/3+k*.17)%1);const d=V(p[0],p[1]-.25,p[2]).normalize();_q.setFromUnitVectors(UP,d);heats.put(_p.set(p[0]+d.x*ph*.25,p[1]+d.y*ph*.25,p[2]+d.z*ph*.25).applyAxisAngle(UP,bry),_q.premultiply(new THREE.Quaternion().setFromAxisAngle(UP,bry)),_s.setScalar(amt*(1-ph)*1.3+.001))}})}
 // fat slice
 slice.visible=t>=14.35&&t<17.15;if(slice.visible){const f=eio(pr(t,15.0,16.6));slice.position.set(.38,.6,.2);slice.scale.setScalar((eback(pr(t,14.4,14.8))||.001)*.55);slice.rotation.y=-.3;slice.userData.fat.scale.setScalar(1);
  const r0=lerp(.56,.36,f);slice.userData.fat.geometry.dispose();slice.userData.fat.geometry=new THREE.RingGeometry(r0,.58,48);slice.userData.meat.scale.setScalar(r0/.36)}
 bones.visible=t>=33.95&&t<37.95;if(bones.visible){bones.position.set(.36,.62,.2);bones.scale.setScalar((eback(pr(t,34.0,34.4))||.001)*.45);bones.userData.b.userData.inner.scale.setScalar(Math.max(.001,1-eio(pr(t,35.2,36.0))));bones.rotation.y=-.5}
 // glands + salt drops
 const gv=t>=57.9&&t<60.4;glands.forEach((g,k)=>{g.visible=gv;if(gv){const sx=k?1:-1;const hs=bHead.scale.x;g.position.set(sx*.07*hs,bHead.position.y+SY+.055*hs,.08*hs);g.scale.set(1,.55,1.6).multiplyScalar(eback(pr(t,58.0,58.4))||.001)}});
 drops.forEach((d,k)=>{const ph=((t-59.3)*1.2+k/3)%1;d.visible=t>59.3&&t<60.4;d.position.set(0,bHead.position.y+SY-.03*bHead.scale.x-ph*.4,.24*bHead.scale.x);d.scale.setScalar(1-ph*.3)});
 // seal
 seal.visible=t>=43.4&&t<55.8;if(seal.visible){let p,ry=0,rx=0,jaw=.2;if(t<46.3){const u=pr(t,43.4,46.3);p=V(lerp(2.4,1.1,eo(u)),UY-8.8,lerp(-9,-3,eo(u)));ry=Math.atan2(bird.position.x-p.x,bird.position.z-p.z);jaw=.25+.35*Math.max(0,Math.sin((t-44.5)*3))}
  else if(t<50.9){const u=pr(t,46.3,50.9);p=V(lerp(2.6,.6,u),UY-10.5,lerp(1.5,-.5,u));ry=-1.2;rx=-.6;jaw=.15}else{const u=pr(t,50.9,55.8);p=V(lerp(-1.5,2,u),UY-11,lerp(-1,.5,u));ry=1.1+u*.5;jaw=.1}
  seal.position.copy(p);seal.rotation.set(rx,ry,Math.sin(t*2)*.05,'YXZ');seal.userData.jaw.rotation.x=jaw}
 // fish & krill (underwater)
 let fk=0,kk=0;const fc=sh.env=='under'||sh.env=='deep';
 if(fc){const C=t<29.15?V(0,UY-4.5,0):V(4,UY-6,-3);const NF=t<29.15?180:t<43.4?70:0;for(let i=0;i<NF;i++){const a=t*.6+i*.37,rr=1.2+hash(i)*1.8,hy=(hash(i*3)-.5)*2;let x=C.x+Math.cos(a)*rr*1.4,z=C.z+Math.sin(a)*rr,y=C.y+hy+Math.sin(t*2+i)*.2;
   if(t>=39.9&&t<43.4){const dx=x-bird.position.x;if(Math.abs(dx)<2){y+=Math.sign(y-bird.position.y||1)*(2-Math.abs(dx))*.6}}
   _q.setFromEuler(_e.set(0,-a,0));_m.compose(_p.set(x,y,z),_q,_s.setScalar(1.2));FISH.setMatrixAt(fk++,_m)}
  if(t<29.15)for(let i=0;i<500;i++){const x=(hash(i)-.5)*5+Math.sin(t*.5+i)*.3,y=UY-3+(hash(i*2)-.5)*2.5+Math.sin(t+i*.3)*.15,z=(hash(i*3)-.5)*4+2;_m.compose(_p.set(x-2,y,z),Q0,_s.set(.025,.025,.06));KRILL.setMatrixAt(kk++,_m)}}
 FISH.count=fk;FISH.instanceMatrix.needsUpdate=true;KRILL.count=kk;KRILL.instanceMatrix.needsUpdate=true;
 rays.forEach((r,i)=>{r.visible=fc;r.material.opacity=sh.env=='deep'?.05:.12});
 // huddle
 heatDisc.visible=false;
 if(t>=60.4&&t<67.6){const N=560;for(let i=0;i<N;i++){const rr=Math.sqrt(i/N)*6.5,a=i*2.39996+t*(.08+.25/(1+rr));const x=Math.cos(a)*rr,z=-60+Math.sin(a)*rr;if(Math.hypot(x-bird.position.x,z-bird.position.z)<.45)continue;addPeng(x,0,z,-a+Math.PI,1,Math.sin(t*3+i)*.05)}
  heatDisc.visible=t>65.6;heatDisc.position.set(0,.02,-60);heatDisc.scale.setScalar(2.5*eback(pr(t,65.6,66.2)));heatDisc.material.opacity=.35+.1*Math.sin(t*6)}
 // colony in final ice shots
 if(t>=67.6&&t<73.45){for(let i=0;i<60;i++){const x=(hash(i)-.5)*30,z=-4-hash(i*2)*25;addPeng(x,0,z,hash(i*3)*6,1,Math.sin(t*3+i)*.06)}}
 PENG.count=pk;PENG.instanceMatrix.needsUpdate=true;
 // snow & wind
 const storm=sh.env=='storm'||sh.env=='night';const light=sh.env=='ice'||sh.env=='city'&&false;
 if(storm||sh.env=='ice'){const n=storm?1300:300,F=V(...sh.f),wind=storm?6:1;for(let i=0;i<n;i++){const bx=6,by=4;const x=F.x+(((hash(i)*2*bx+t*wind*(.8+hash(i*5)*.4))%(2*bx))-bx),y=F.y+((hash(i*2)*by-t*(.6+hash(i*3)*.5))%by+by)%by,z=F.z+.3-hash(i*3)*7;const ss=.004+hash(i*7)*.006;flakes.put(_p.set(x,y,z),Q0,_s.set(ss*(storm?2.5:1),ss,ss))}
  if(storm)for(let i=0;i<80;i++){const ph=(t*1.8+hash(i))%1;const x=F.x-4+ph*8,y=F.y+.05+hash(i*2)*2,z=F.z+(hash(i*3)-.5)*5;
   let dy=0;if(t>=22.9&&t<24.95&&Math.abs(z)<.6){const dx=x-0;dy=Math.max(0,.5-Math.abs(dx))*.9*Math.sign(y-.3)}
   _q.setFromEuler(_e.set(0,Math.PI/2,0));streaks.put(_p.set(x,y+dy,z),_q,_s.set(1,1,.5+hash(i)*.8))}}
 // underwater bubbles
 if(fc)for(let i=0;i<120;i++){const F=V(...sh.f);const y=F.y-4+((hash(i)*8+t*(.6+hash(i*2)))%8);bubbles.put(_p.set(F.x+(hash(i*3)-.5)*10+Math.sin(t*2+i)*.1,y,F.z+(hash(i*4)-.5)*10),Q0,_s.setScalar(.02+hash(i*5)*.04))}
 city.visible=sh.env=='city';studio.visible=sh.env=='studio';under.visible=fc;
 puffs.end();flakes.end();streaks.end();heats.end();bubbles.end();
 const f=sh.f;sunL.target.position.set(f[0],f[1],f[2]);sunL.position.set(f[0]+SUN.x*40,f[1]+SUN.y*40,f[2]+SUN.z*40);
 if(fc)post.uniforms.tint.value.setRGB(.88,.97,1.05);
 return sh}
function camFor(t,s){const u=pr(t,s.a,s.b),e=eio(u);let P,L;
 if(s.orbit){const [a0,a1,r,h0,h1]=s.orbit,a=lerp(a0,a1,e);const C=V(...s.l[0]);P=V(C.x+Math.sin(a)*r,lerp(h0,h1,e),C.z+Math.cos(a)*r);L=C}
 else if(s.track){const b=bird.position;P=V(b.x+(s.track==1?-1.2:-.6),b.y+.5,b.z+2.4);L=V(b.x+.3,b.y,b.z)}
 else{P=V(...s.p[0]).lerp(V(...s.p[1]),e);L=V(...s.l[0]).lerp(V(...s.l[1]),e)}
 cam.position.copy(P);cam.position.x+=Math.sin(t*1.3)*.01;cam.position.y+=Math.sin(t*1.7)*.008;cam.fov=s.fov;cam.updateProjectionMatrix();cam.lookAt(L);
 if(t>=3.33&&t<3.6){const k=(1-pr(t,3.33,3.6))*.03;cam.position.y+=Math.sin(t*90)*k}
 if(t>=71.9&&t<72.2){const k=(1-pr(t,71.9,72.2))*.03;cam.position.y+=Math.sin(t*90)*k}}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('голубь антарктиду минус сорок сто замёрзнешь круглым тепла жира перья плотными чешуя четыре гуще продувает еды рыба криль бесполезно ласты полые кости тяжёлыми нырять торпеда тридцать пять леопард белое брюхо светлым чёрная спина тёмной невидимым соль железа зима шестьдесят тысячам центре поздравляю пингвином летать быстрее'.split(' '));
const clean=s=>s.replace(/[.,:!?—]/g,'');
const GROUPS=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cur.map(j=>WORDS[j][0]).join(' ').length;if(/[.,:!?…]$/.test(w[0])||gap>.3||cur.length>=3||len>13||!nx){GROUPS.push(cur);cur=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase().replace('…','')),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
const BA=()=>[bird.position.x,bird.position.y,bird.position.z];
const TAGS=[['ГОЛУБЬ',.9,2.25,()=>[CX,.72,0]],['100 КМ/Ч',5.6,7.1,()=>[-.6,.9,.3]],['КРУГЛЫЙ',10.9,14.35,()=>[0,.62,0]],['ЖИР',16.0,17.15,()=>[.5,SY+.85,.2]],['×4 ГУЩЕ',20.8,22.9,()=>[0,.47,0]],['НЕ ПРОДУВАЕТ',23.9,24.95,()=>[0,.62,0]],
 ['РЫБА',27.4,29.15,()=>[2,UY-3.3,-.5]],['КРИЛЬ',27.8,29.15,()=>[-2.2,UY-2.2,2]],['ЛАСТЫ',33.0,33.95,()=>[.25,.42,2.7]],['ПОЛЫЕ',34.3,35.6,()=>[.5,SY+.75,.2]],['ТЯЖЁЛЫЕ',36.0,37.95,()=>[.5,SY+.75,.2]],['ЛАПЫ НАЗАД',38.6,39.9,()=>[0,.15,2.55]],
 ['35 КМ/Ч',41.4,43.4,()=>{const b=BA();return [b[0],b[1]+.3,b[2]]}],['МОРСКОЙ ЛЕОПАРД',45.0,46.3,()=>[seal.position.x,seal.position.y+.8,seal.position.z]],['НЕВИДИМКА',54.9,55.8,()=>{const b=BA();return [b[0],b[1]+.3,b[2]]}],
 ['СОЛЕВАЯ ЖЕЛЕЗА',58.4,60.4,()=>{const g=glands[1].position;return [g.x,g.y,g.z]}],['ВНУТРИ +37°',65.9,67.6,()=>[0,1.2,-60]],['ПИНГВИН',69.2,70.1,()=>[0,1.15,2.6]]];
function drawTag(text,sx,sy,p,col='#ffd23f'){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px Russo`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
 let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';g2.strokeStyle='#121a24';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();
 g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle=col;g2.fill();g2.stroke();g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
 g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle=col;g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#121a24';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
function tags(t){for(const [txt,a,b,anc] of TAGS){if(t<a||t>=b)continue;const A=anc();_v.set(A[0],A[1],A[2]).project(cam);if(_v.z>1)continue;drawTag(txt,cl((_v.x+1)/2*W,40*FS,W-40*FS),cl((1-_v.y)/2*H,H*.34,H*.93),pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}}
function badge(text,x,y,p,bg='#3a8fd9',fg='#ffffff',size=58){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px Russo`;const tw=g2.measureText(text).width,bw=tw+44*FS,bh=size*1.5*FS;g2.translate(x,y);g2.scale(s,s);g2.lineJoin='round';
 g2.beginPath();g2.roundRect(-bw/2,-bh/2,bw,bh,20*FS);g2.fillStyle=bg;g2.fill();g2.lineWidth=6*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle=fg;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,0,3*FS);g2.restore()}
function warmth(t){if(t<7.3||t>=25)return;const p=pr(t,7.3,7.6)*(1-pr(t,24.7,25));let v=1-.85*eio(pr(t,7.4,9.3));v+=.25*eio(pr(t,10.5,12.5))+.25*eio(pr(t,15.2,16.6))+.3*eio(pr(t,19,22.5));v=cl(v);
 const x=W*.5,y=H*.87,bw=W*.62,bh=46*FS;g2.save();g2.globalAlpha=p;g2.font=`${40*FS}px Russo`;g2.textAlign='left';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=8*FS;g2.strokeStyle='#121a24';g2.strokeText('ТЕПЛО',x-bw/2,y-48*FS);g2.fillStyle='#fff';g2.fillText('ТЕПЛО',x-bw/2,y-48*FS);
 g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.fillStyle='rgba(20,26,36,.75)';g2.fill();_c.setHSL(lerp(0,.3,v),.85,.55);g2.beginPath();g2.roundRect(x-bw/2+5*FS,y-bh/2+5*FS,Math.max(bh-10*FS,(bw-10*FS)*v),bh-10*FS,(bh-10*FS)/2);g2.fillStyle='#'+_c.getHexString();g2.fill();
 g2.lineWidth=6*FS;g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.stroke();g2.restore()}
function overlay(t){g2.drawImage(R.domElement,0,0);
 if(t>=4.3&&t<29.15&&!(t>=14.35&&t<17.15)&&!(t>=24.95))badge('−40°C',W*.2,H*.3,pr(t,4.3,4.55));
 if(t>=7.1&&t<9.5){const sec=Math.max(0,300-Math.floor((t-7.1)*45));badge(`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`,W*.8,H*.3,pr(t,7.2,7.45),'#e0402f')}
 if(t>=61.8&&t<67.6)badge('−60°C',W*.2,H*.3,pr(t,61.8,62.05),'#1f5fae');
 warmth(t);tags(t);caption(t)}

window.renderAt=(t)=>{const sh=update(t);camFor(t,sh);sky.position.copy(cam.position);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,75.9,77.0);post.uniforms.flash.value=(t>=2.95&&t<3.15?.8*(1-pr(t,2.95,3.15)):0);
 R.shadowMap.needsUpdate=true;cam.layers.enableAll();R.setRenderTarget(rtC);R.setClearColor(0,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=nMat;sky.visible=false;R.setRenderTarget(rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;sky.visible=true;
 R.setRenderTarget(null);R.render(pS,pC);overlay(t)};
document.fonts.load('80px Russo').then(()=>{window.ready=true});
