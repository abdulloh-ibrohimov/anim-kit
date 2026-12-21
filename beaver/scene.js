// «Ты — белка → бобр». Storybook toon 3D. Engine shared with ../penguin and ../dragon.
// Rules from GUIDE.md: the hero is always doing something; every change is caused by a threat on screen; X-ray only as 2 short inserts.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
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

// ---------- textures ----------
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const grassTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#7fb24e';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${70+rnd()*60},${130+rnd()*60},${40+rnd()*30},.45)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*24,3+rnd()*10,rnd()*3,0,7);g.fill()}for(let i=0;i<60;i++){g.fillStyle='rgba(255,240,150,.6)';g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*2,0,7);g.fill()}});
const riverTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#3d8fa0';g.fillRect(0,0,w,h);for(let i=0;i<30;i++){g.fillStyle=`rgba(40,${110+rnd()*40},${120+rnd()*30},.35)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*40,8+rnd()*14,0,0,7);g.fill()}g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;g.lineCap='round';for(let i=0;i<16;i++){const x=rnd()*w,y=rnd()*h,l=14+rnd()*26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-6,x+l,y);g.stroke()}});
const causticTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#a8e3dc';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=5;for(let i=0;i<26;i++){g.beginPath();g.ellipse(rnd()*w,rnd()*h,15+rnd()*30,10+rnd()*20,rnd()*3,0,7);g.stroke()}});
const barkTex=ctex(64,128,(g,w,h)=>{g.fillStyle='#8a5e3a';g.fillRect(0,0,w,h);g.strokeStyle='rgba(50,30,15,.5)';g.lineWidth=3;for(let y=6;y<h;y+=12){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+4);g.stroke()}});
const furTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<700;i++){const x=rnd()*w,y=rnd()*h,l=6+rnd()*9;g.strokeStyle=`rgba(0,0,0,${.06+rnd()*.08})`;g.lineWidth=1.5+rnd();g.beginPath();g.moveTo(x,y);g.lineTo(x+l*.3,y+l);g.stroke()}for(let i=0;i<200;i++){const x=rnd()*w,y=rnd()*h;g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+7);g.stroke()}});
const scaleTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const n=12,s=w/n;for(let r=0;r<n*1.4;r++)for(let k=0;k<n+1;k++){const x=(k+(r%2)*.5)*s,y=r*s*.72;g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(x,y,s*.46,s*.4,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,s*.46,s*.4,0,.1*Math.PI,.9*Math.PI);g.stroke()}});
const pikeTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#6f8b3c';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(238,228,160,${.55+rnd()*.3})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,9+rnd()*8,4+rnd()*3,0,0,7);g.fill()}for(let i=0;i<40;i++){g.fillStyle='rgba(40,60,20,.35)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*20,5+rnd()*8,0,0,7);g.fill()}});
const mudTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#6a5034';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=`rgba(${70+rnd()*50},${50+rnd()*35},${30+rnd()*20},.5)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*20,4+rnd()*12,rnd()*3,0,7);g.fill()}});
const bedTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#4f6a4a';g.fillRect(0,0,w,h);for(let i=0;i<200;i++){g.fillStyle=`rgba(${60+rnd()*50},${80+rnd()*50},${50+rnd()*30},.5)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*14,3+rnd()*9,rnd()*3,0,7);g.fill()}});
const wolfTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h,l=8+rnd()*10;g.strokeStyle=`rgba(0,0,0,${.07+rnd()*.12})`;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*.25,y+l);g.stroke()}});

// ---------- materials ----------
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o)), basic=o=>new THREE.MeshBasicMaterial(o);
const M={grass:toon({map:grassTex}),bark:toon({map:barkTex}),leaf:toon({color:0x4f9a3a}),leaf2:toon({color:0x6bb04a}),leaf3:toon({color:0x3c7f3a}),pine:toon({color:0x2f6b3a}),
 mud:toon({map:mudTex}),bed:toon({map:bedTex}),rock:toon({color:0x7c7f84}),rockU:toon({color:0x3f5a52}),cliffG:toon({color:0x8a7a5e}),
 water:toon({map:riverTex,transparent:true,opacity:1}),surf:toon({map:causticTex,side:THREE.DoubleSide,fog:false}),
 ray:basic({color:0xd8fff4,transparent:true,opacity:.09,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),
 foam:toon({color:0xffffff}),foamB:basic({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),stick:toon({color:0x8a6a48}),wood:toon({color:0xf0cf8a}),weed:toon({color:0x3f7a3a}),snag:toon({color:0x3d3026}),
 dark:toon({color:0x2a2a30}),eyeW:basic({color:0xffffff}),pupil:basic({color:0x0b0b10}),hole:basic({color:0x140e0a}),cloud:toon({color:0xffffff,fog:false}),
 bone:toon({color:0xf6efdc}),heart:toon({color:0xd8343c}),lung:toon({color:0xf29aa7}),
 scan:basic({color:0x7ff3ff,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),
 nut:toon({color:0x9a6a3a}),nutCap:toon({color:0x6a4a2a}),bub:basic({color:0xe6fbff}),drop:basic({color:0xbfeaff}),gold:basic({color:0xffd75a}),chip:toon({color:0xe9c27a}),
 pike:toon({map:pikeTex}),pikeB:toon({color:0xe3dfaa}),fin:toon({color:0xc0683a,side:THREE.DoubleSide}),pTooth:toon({color:0xfffbea}),pIris:basic({color:0xf2c22a}),
 wolf:toon({map:wolfTex,color:0x8d939b}),wolfL:toon({map:wolfTex,color:0xe2ded6}),wolfD:toon({color:0x45484e}),gum:toon({color:0x9a2f3a}),wIris:basic({color:0xffc21a}),
 bush:toon({color:0x467f34})};
furTex.repeat.set(2,2);wolfTex.repeat.set(2,2);

// ---------- scene ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,0.02,4000);S.fog=new THREE.Fog(0xffffff,30,300);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:V(0,.2,-1)},sunCol:{value:new THREE.Color(1,.9,.6)},sunAmt:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(2000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot,sunCol,sunDir;uniform float sunAmt;varying vec3 vp;void main(){vec3 d=normalize(vp);float h=d.y;vec3 c=mix(bot,top,smoothstep(-.2,.5,h));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,600.)*3.+pow(s,8.)*.35)*sunAmt;gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff1dc,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.02;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe0f0ff,0x9fb4c8,1.2);S.add(hemi);
const mesh=(geo,mat,x=0,y=0,z=0,parent=S)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
const grp=(x=0,y=0,z=0,parent=S)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const box=(w,h,d,mat,x,y,z,parent=S)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
const tr=(geo,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{geo.scale(sx,sy,sz);if(rx)geo.rotateX(rx);if(ry)geo.rotateY(ry);if(rz)geo.rotateZ(rz);geo.translate(x,y,z);return geo};
const facet=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
function plane(w,d,mat,x,y,z,rep,parent=S){const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/rep,uv.getY(i)*d/rep);return mesh(g,mat,x,y,z,parent)}
const SPH=new THREE.SphereGeometry(1,28,18),SPHs=new THREE.SphereGeometry(1,16,10),ICO=facet(new THREE.IcosahedronGeometry(1,1)),DOD=facet(new THREE.DodecahedronGeometry(1,0));
const CYL=new THREE.CylinderGeometry(1,1,1,10);CYL.translate(0,.5,0);
const CONE=new THREE.ConeGeometry(1,1,8);CONE.translate(0,.5,0);
function setSeg(m,a,b,r){_v.subVectors(b,a);const L=_v.length()||1e-4;m.position.copy(a);m.quaternion.setFromUnitVectors(UP,_v.multiplyScalar(1/L));m.scale.set(r,L,r)}
const shadowAll=g=>g.traverse(o=>{if(o.isMesh)o.castShadow=true});

// ============ MAIN SET: river along X, south forest floor y=.5 (floods), north bank y=1.6 ============
const main=grp();
plane(800,400,M.mud,0,-1,0,8,main);
{const b=box(800,3,200,M.cliffG,0,-1,-106,main);plane(800,200,M.grass,0,.501,-106,10,main).receiveShadow=true;
 const s=plane(800,1.9,M.mud,0,-.25,-5.4,4,main);s.rotation.x=-.9;
 box(800,4,200,M.cliffG,0,-.4,107.2,main);plane(800,200,M.grass,0,1.601,107.2,10,main).receiveShadow=true;
 const n=plane(800,3.3,M.grass,0,.3,6.2,4,main);n.rotation.x=.92;n.receiveShadow=true}
const GXW=26.45;const bankY=z=>z>=7.2?1.6:z<=5.2?-1:-1+(z-5.2)*1.3;
const water=plane(400,400,M.water,GXW-200,0,0,7,main);water.receiveShadow=true;const waterD=plane(400,400,M.water,GXW+200,0,0,7,main);waterD.receiveShadow=true;
function tree(x,z,h,y0=.5,parent=main){const g=grp(x,y0,z,parent);const r=.05+h*.016;const t=mesh(CYL,M.bark,0,0,0,g);t.scale.set(r,h*.62,r);
 const cols=[M.leaf,M.leaf2,M.leaf3];for(let k=0;k<6;k++){const a=k*1.25+hash(x*1.3+z+k)*.6;const rr=h*(.19+hash(k*7+x+z)*.07);const d=k?h*.15:0;const f=mesh(ICO,cols[(k+Math.floor(hash(x*3+z)*3))%3],Math.cos(a)*d,h*(.66+(k%3)*.08)+(k?0:h*.12),Math.sin(a)*d,g);f.scale.setScalar(rr)}
 shadowAll(g);return g}
function pine(x,z,h,y0,parent=main){const g=grp(x,y0,z,parent);mesh(CYL,M.bark,0,0,0,g).scale.set(.1*h/4,h*.35,.1*h/4);for(let k=0;k<3;k++)mesh(facet(new THREE.ConeGeometry(h*.28-k*h*.06,h*.42,8)),M.pine,0,h*.35+k*h*.2+h*.2,0,g);shadowAll(g);return g}
const southTrees=[];for(let i=0;i<120;i++){const x=(hash(i*13)-.5)*160,z=-7.5-hash(i*17)*45;if(Math.abs(x)<2.2&&z>-11)continue;if(Math.abs(x-26)<2.5&&z>-10)continue;southTrees.push(tree(x,z,6+hash(i)*6))}
for(let i=0;i<90;i++){const x=(hash(i*19)-.5)*160,z=9+hash(i*23)*45;if(Math.abs(x-20.5)<3&&z<13)continue;if(hash(i*5)>.5)pine(x,z,5+hash(i)*5,1.6);else tree(x,z,6+hash(i)*5,1.6)}
const bushes=[];for(let i=0;i<9;i++){const b=mesh(ICO,M.bush,18.6+i*.45+hash(i)*.3,1.75,10.2+hash(i*3)*.8,main);b.scale.setScalar(.55+hash(i*2)*.3);b.castShadow=true;bushes.push(b)}
for(let i=0;i<40;i++){const x=(hash(i*29)-.5)*120,z=7.5+hash(i*31)*6;const m=mesh(DOD,M.rock,x,1.6,z,main);const s=.15+hash(i)*.35;m.scale.set(s*1.4,s*.7,s);m.castShadow=true}
const cloudGeo=mergeGeometries([0,1,2,3,4].map(i=>tr(new THREE.SphereGeometry(1,12,8),(i-2)*1.3,(i%2)*.4,0,0,0,0,1.3-.15*Math.abs(i-2),1-.12*Math.abs(i-2),1)));
for(let i=0;i<26;i++){const a=hash(i*3)*6.28,r=300+hash(i*5)*500;const c=mesh(cloudGeo,M.cloud,Math.cos(a)*r,70+hash(i*7)*90,Math.sin(a)*r,main);const s=16+hash(i)*14;c.scale.set(s,s*.6,s*.8)}
// the squirrel's tree with the breakable branch
const T0=tree(0,-8.6,9.5);const brBase=V(0,3.5,-8.45),brBreak=V(0,3.42,-7.05),brTip=V(0,3.3,-5.3);
{const b=mesh(CYL,M.bark,0,0,0,T0);setSeg(b,brBase.clone().sub(T0.position),brBreak.clone().sub(T0.position),.085)}
const brOut=grp(brBreak.x,brBreak.y-.5,brBreak.z-T0.position.z,T0);
{const b=mesh(CYL,M.bark,0,0,0,brOut);setSeg(b,V(0,0,0),brTip.clone().sub(brBreak),.07);shadowAll(brOut)}
// flood wave
const wave=grp(0,0,0,main);const waveSlab=box(80,1,52,M.water,-40,0,-19.5,wave);const crest=mesh(new THREE.CylinderGeometry(.55,.55,52,12),M.foam,0,0,-19.5,wave);crest.rotation.x=Math.PI/2;
// gnaw tree (fells across the river), on a root mound
const GX=26,GZ=-7.4;const mound=mesh(SPH,M.mud,GX,.5,GZ,main);mound.scale.set(1.3,.45,1.3);mound.receiveShadow=true;
const G=grp(GX,.92,GZ,main);const gLow=mesh(CYL,M.bark,0,0,0,G);gLow.scale.set(.21,.3,.21);const gWaist=mesh(CYL,M.wood,0,.3,0,G);const gUp=grp(0,.44,0,G);
{const t=mesh(new THREE.CylinderGeometry(.1,.2,14,12).translate(0,7,0),M.bark,0,0,0,gUp);const cut=mesh(new THREE.CircleGeometry(.2,14),M.wood,0,.001,0,gUp);cut.rotation.x=Math.PI/2;
 for(let k=0;k<7;k++){const a=k*1.1;const f=mesh(ICO,[M.leaf,M.leaf2,M.leaf3][k%3],Math.cos(a)*(k?1.3:0),12.2+(k%3)*.7+(k?0:1),Math.sin(a)*(k?1.3:0),gUp);f.scale.setScalar(1.6+hash(k)*.5)}
 for(let k=0;k<4;k++){const b=mesh(CYL,M.bark,0,0,0,gUp);setSeg(b,V(0,7.5+k*1.2,0),V(Math.cos(k*1.7)*1.4,8.7+k*1.2,Math.sin(k*1.7)*1.4),.05)}}
shadowAll(G);
// lodge + dam (pop in during the timelapse)
const LP=V(21,0,-2.6);const lodge=grp(LP.x,0,LP.z,main);const lodgeDome=mesh(SPH,M.mud,0,.2,0,lodge);lodgeDome.scale.set(1.9,2.2,1.9);lodgeDome.castShadow=true;
const entr=mesh(new THREE.CircleGeometry(1,24),M.hole,1.8,.95,0,lodge);entr.rotation.y=Math.PI/2;entr.scale.set(.34,.3,1);
const logM=mesh(new THREE.CylinderGeometry(.07,.07,1.1,10),M.bark,0,0,0,main);logM.castShadow=true;{const c1=mesh(new THREE.CircleGeometry(.07,10),M.wood,0,.551,0,logM);c1.rotation.x=-Math.PI/2}
const stickData=[],lodgeSticks=[];
for(let i=0;i<300;i++){const z=-6.4+hash(i*3.1)*12.6,y=-.9+Math.pow(hash(i*5.3),.8)*2.55,x=GX-.45+(hash(i*7.7)-.5)*.9*(1.2-y/2);stickData.push({p:V(x,y,z),r:new THREE.Euler((hash(i)-.5)*.5,(hash(i*2)-.5)*1.4+Math.PI/2*(hash(i*9)>.6?1:0),(hash(i*4)-.5)*.5),y})}
stickData.sort((a,b)=>(a.p.z+a.y*1.5)-(b.p.z+b.y*1.5));
for(let i=0;i<170;i++){const th=hash(i*2.3)*6.28,ph=Math.acos(1-hash(i*4.1)*1.15);const n=V(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));if(n.x>.82&&Math.abs(n.y-.33)<.25)continue;
 lodgeSticks.push({p:V(LP.x+n.x*1.95,.2+n.y*2.25,LP.z+n.z*1.95),q:new THREE.Quaternion().setFromUnitVectors(V(1,0,0),V(-n.z,hash(i)-.5,n.x).normalize()),y:n.y})}
lodgeSticks.sort((a,b)=>a.y-b.y).reverse();lodgeSticks.reverse();

// ============ UNDERWATER SET (y=UY) ============
const UY=-1000;const under=grp(0,UY,0);
const surfU=plane(400,400,M.surf,0,0,0,10,under);
plane(400,400,M.bed,0,-6,0,8,under).receiveShadow=true;
for(let i=0;i<60;i++){const s=.4+hash(i)*1.6;const m=mesh(DOD,M.rockU,(hash(i*3)-.5)*80,-6,(hash(i*5)-.5)*40,under);m.scale.set(s,s*.7,s)}
const weeds=[];for(let i=0;i<70;i++){const x=(hash(i*7)-.5)*70,z=(hash(i*11)-.5)*14-1;const h=1.2+hash(i)*2.5;const g=grp(x,-6,z,under);const w=mesh(CONE,M.weed,0,0,0,g);w.scale.set(.12,h,.05);weeds.push(g)}
const rays=[];for(let i=0;i<14;i++){const g=new THREE.ConeGeometry(.9,24,8,1,true);g.translate(0,-12,0);const m=mesh(g,M.ray,(hash(i)-.5)*40+10,0,(hash(i*2)-.5)*10-3,under);m.rotation.z=.2;m.layers.set(1);rays.push(m)}
// sunken snags around x 6..12
const snagBranches=[];
function snag(x,y,z,len,ry,rz){const g=grp(x,y,z,under);g.rotation.set(0,ry,rz);const t=mesh(CYL,M.snag,0,0,0,g);setSeg(t,V(-len/2,0,0),V(len/2,0,0),.12);
 for(let k=0;k<4;k++){const b=mesh(CYL,M.snag,0,0,0,g);const sx=-len/2+(k+.5)*len/4;const a=V(sx,0,0),e=V(sx+.4,.6+hash(k+x)*.7,(hash(k*3+x)-.5)*1.2);setSeg(b,a,e,.045);snagBranches.push(b)}return g}
const SNAGS=[snag(7.2,-3.9,-.9,4,.3,.2),snag(9.4,-3.2,.8,3.5,-.4,-.25),snag(10.6,-4.6,-.3,4.5,.9,.1),snag(5.5,-4.8,.9,3,-.8,.3),snag(12.2,-3.6,-1.1,3.2,.2,-.3)];
const stumpU=grp(30,-6,0,under);mesh(CYL,M.bark,0,0,0,stumpU).scale.set(.22,6.2,.22);for(let k=0;k<3;k++){const r=mesh(CYL,M.bark,0,0,0,stumpU);setSeg(r,V(0,.3,0),V(Math.cos(k*2.1)*.8,0,Math.sin(k*2.1)*.8),.07)}
const uWaist=mesh(CYL,M.wood,0,4.68,0,stumpU);

// ---------- eyes (quality: sclera, iris, pupil, 2 highlights, lid, optional third eyelid) ----------
function makeEye(parent,x,y,z,s,yaw,iris,lidMat,third){const e=grp(x,y,z,parent);e.rotation.y=yaw;
 mesh(SPHs,M.eyeW,0,0,0,e).scale.setScalar(s);mesh(SPHs,iris,0,0,.32*s,e).scale.setScalar(.78*s);mesh(SPHs,M.pupil,0,0,.58*s,e).scale.setScalar(.48*s);
 mesh(SPHs,M.eyeW,.28*s,.3*s,.86*s,e).scale.setScalar(.2*s);mesh(SPHs,M.eyeW,-.22*s,-.26*s,.88*s,e).scale.setScalar(.09*s);
 const lid=mesh(SPHs,lidMat,0,0,0,e);lid.visible=false;lid.scale.setScalar(.001);e.userData={lid,s};if(third){const l3=mesh(SPHs,third,0,0,0,e);l3.visible=false;e.userData.l3=l3}return e}
function setLid(m,s,k,r=1.12){m.visible=k>.02;m.position.y=r*s*(1-k);m.scale.set(r*s,r*s*Math.max(k,.001),r*s)}

// ============ THE HERO RIG (squirrel -> beaver) ============
const Mb={fur:toon({map:furTex,transparent:true}),belly:toon({map:furTex,transparent:true}),tailF:toon({map:furTex,transparent:true}),paddle:toon({map:scaleTex,transparent:true}),
 foot:toon({transparent:true}),web:toon({side:THREE.DoubleSide,transparent:true}),nose:toon({color:0x2a1c18}),tooth:toon({color:0xfffbea}),iris:basic({color:0x4a2a16}),
 l3:toon({color:0xbfe9ff,transparent:true,opacity:.5,depthWrite:false}),lid:toon({map:furTex})};
scaleTex.repeat.set(3,5);
const SKIN=[Mb.fur,Mb.belly,Mb.tailF,Mb.paddle,Mb.foot,Mb.web];
const bea=grp(),root=grp(0,0,0,bea);const skinMeshes=[],inner=[];
const sk=(geo,mat,x,y,z,parent)=>{const m=mesh(geo,mat,x,y,z,parent);skinMeshes.push(m);return m};
const inn=(geo,mat,x,y,z,parent)=>{const m=mesh(geo,mat,x,y,z,parent);inner.push(m);return m};
const torso=grp(0,.075,-.06,root);
const body=sk(SPH,Mb.fur,0,0,0,torso),belly=sk(SPH,Mb.belly,0,0,0,torso),neck=sk(SPH,Mb.fur,0,0,0,torso);
// fur tufts on the body (wet -> flat, cold -> 10x thicker)
const tuftG=grp(0,0,0,torso);const TUFT=SPHs;const tufts=[];
for(let i=0;i<80;i++){const y=1-hash(i*1.7)*1.45,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.399;const n=V(r*Math.cos(a),y,r*Math.sin(a));if(n.z>.85)continue;
 const m=sk(TUFT,Mb.fur,n.x*.86,n.y*.86,n.z*.86,tuftG);m.quaternion.setFromUnitVectors(UP,n.clone().add(V(0,0,-.5)).normalize());m.userData.k=hash(i*9.1);m.userData.n=n;tufts.push(m)}
// head
const headG=grp(0,0,0,torso);
const skull=sk(SPH,Mb.fur,0,0,0,headG);skull.scale.set(.05,.045,.052);
const cheeks=[-1,1].map(sx=>{const c=sk(SPH,Mb.belly,sx*.024,-.016,.022,headG);c.scale.set(.026,.024,.028);return c});
const snout=sk(SPH,Mb.fur,0,-.012,.042,headG);snout.scale.set(.03,.026,.033);
const nose=mesh(SPHs,Mb.nose,0,-.002,.072,headG);nose.scale.set(.0095,.0072,.0065);
const nostr=[-1,1].map(sx=>{mesh(SPHs,M.pupil,sx*.0048,-.005,.0775,headG).scale.setScalar(.0026);const v=mesh(SPHs,Mb.nose,sx*.0048,-.005,.078,headG);return v});
mesh(new THREE.BoxGeometry(.0018,.009,.002),M.pupil,0,-.015,.07,headG);
const teethG=grp(0,-.03,.063,headG);const TG=new THREE.BoxGeometry(.0062,.012,.0035);TG.translate(0,-.006,0);const teeth=[-1,1].map(sx=>mesh(TG,Mb.tooth,sx*.0034,0,0,teethG));
const roots=[-1,1].map(sx=>inn(CYL,M.bone,0,0,0,headG));
const lips=[-1,1].map(sx=>{const l=sk(SPH,Mb.belly,0,0,0,headG);return l});
const whisk=[];for(const sx of[-1,1])for(let k=0;k<3;k++){const w=mesh(CYL,M.dark,0,0,0,headG);setSeg(w,V(sx*.018,-.012+k*.004,.06),V(sx*.075,-.02+k*.012,.05-k*.006),.0007);whisk.push(w)}
const earsS=[],earsB=[],earG=[];for(const sx of[-1,1]){const g=grp(sx*.027,.034,-.012,headG);g.rotation.z=-sx*.25;earG.push(g);const e=sk(SPH,Mb.fur,0,.016,0,g);e.scale.set(.012,.017,.006);const tf=mesh(CONE,Mb.lid,0,.034,0,g);tf.scale.set(.005,.016,.004);earsS.push([e,tf]);
 const b=sk(SPH,Mb.fur,0,.004,0,g);b.scale.set(.012,.011,.007);earsB.push(b)}
const eyes=[-1,1].map(sx=>makeEye(headG,sx*.029,.012,.03,.0135,sx*.55,Mb.iris,Mb.lid,Mb.l3));
const eyeRings=[-1,1].map(sx=>{const r=sk(SPHs,Mb.belly,sx*.0285,.012,.028,headG);r.scale.setScalar(.0148);return r});
const nutM=grp(0,0,0,headG);{const n=mesh(SPH,M.nut,0,0,0,nutM);n.scale.set(.016,.019,.016);const c=mesh(SPH,M.nutCap,0,.012,0,nutM);c.scale.set(.017,.009,.017);shadowAll(nutM)}
// arms
const arms=[-1,1].map(sx=>{const s=grp(0,0,0,torso);const a=sk(CYL,Mb.fur,0,0,0,s);a.scale.set(.011,.055,.011);a.rotation.x=Math.PI;const p=sk(SPHs,Mb.foot,0,-.057,.004,s);p.scale.set(.011,.009,.013);return {s,sx}});
// hind legs + webbed feet
const legs=[-1,1].map(sx=>{const hip=grp(0,0,0,root);const th=sk(SPH,Mb.fur,0,-.005,0,hip);th.scale.set(.022,.034,.033);const kn=grp(0,-.03,.02,hip);const sh=sk(CYL,Mb.fur,0,0,0,kn);sh.scale.set(.01,.04,.01);sh.rotation.x=Math.PI+.4;
 const ft=grp(0,-.038,-.016,kn);const sole=sk(SPH,Mb.foot,0,.004,.02,ft);sole.scale.set(.015,.006,.028);
 const toes=[0,1,2,3,4].map(()=>sk(CYL,Mb.foot,0,0,0,ft));const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(4*9),3));const web=sk(geo,Mb.web,0,0,0,ft);web.frustumCulled=false;
 return {hip,th,kn,ft,sole,toes,web,sx}});
// tail: fluffy balls + flat scaly paddle
const tailG=grp(0,0,0,root);const tailBalls=[];for(let k=0;k<10;k++)tailBalls.push(sk(SPH,Mb.tailF,0,0,0,tailG));
const paddle=sk(SPH,Mb.paddle,0,0,0,tailG);
// internal anatomy (x-ray)
const spine=[];for(let k=0;k<9;k++){const s=inn(SPHs,M.bone,0,0,0,torso);spine.push(s)}
const ribs=[];for(let k=0;k<4;k++){const r=inn(new THREE.TorusGeometry(1,.09,6,20,Math.PI*1.4),M.bone,0,0,0,torso);ribs.push(r)}
const skullB=inn(SPH,M.bone,0,.002,.01,headG);skullB.scale.set(.036,.03,.045);const jawB=inn(SPH,M.bone,0,-.018,.035,headG);jawB.scale.set(.02,.008,.035);
const heartG=mergeGeometries([tr(new THREE.SphereGeometry(1,16,12),-.4,.3,0,0,0,0,.62,.62,.62),tr(new THREE.SphereGeometry(1,16,12),.4,.3,0,0,0,0,.62,.62,.62),tr(new THREE.ConeGeometry(1,1.5,16),0,-.6,0,Math.PI,0,0)]);
const heart=inn(heartG,M.heart,0,0,0,torso);const lungs=[-1,1].map(sx=>inn(SPH,M.lung,0,0,0,torso));
const scanP=mesh(new THREE.PlaneGeometry(1,1),M.scan,0,0,0,root);scanP.layers.set(1);
shadowAll(bea);scanP.castShadow=false;
const COL={fur:new THREE.Color(0xd2662a),bel:new THREE.Color(0xf3e2c4),bfur:new THREE.Color(0x7b4a2b),bbel:new THREE.Color(0xb08257),cold:new THREE.Color(0xa9bccb),xr:new THREE.Color(0x7fd8ff),
 foot:new THREE.Color(0x3a2a22),pad:new THREE.Color(0x6a5a52),tooth:new THREE.Color(0xfffbea),orange:new THREE.Color(0xf08a1f)};
function tailCurve(st,an){const wet=st.wet||0,pd=st.paddle||0;const pts=[];let p=V(0,0,0);const a0=lerp(lerp(.95,-.2,wet),0,pd),da=lerp(lerp(.27,.02,wet),0,pd);
 for(let k=0;k<10;k++){const a=a0+da*k+(an.tailWag||0)*Math.sin((an.t||0)*3-k*.5)*.06;const len=lerp(.042,.03,wet);p=p.clone().add(V(Math.sin((an.t||0)*2.2-k*.6)*.004*(1-wet),Math.sin(a)*len,-Math.cos(a)*len));pts.push(p)}return pts}
function poseB(st,an){const bk=st.bulk||0,sz=st.sz||1,t=an.t||0;root.scale.setScalar(sz);
 const bx=lerp(.06,.088,bk),by=lerp(.058,.074,bk),bz=lerp(.1,.13,bk),fz=.075;
 torso.rotation.set(-(an.sit||0)*1.15+(an.torsoX||0),an.torsoY||0,an.torsoZ||0);
 const shv=(an.shiver||0)*Math.sin(t*75)*.003,br=1+Math.sin(t*3)*.015;
 body.position.set(shv,.02,fz);body.scale.set(bx*br,by*br,bz);belly.position.set(shv,.006,fz+.012);belly.scale.set(bx*.85,by*.82,bz*.9);
 tuftG.position.copy(body.position);tuftG.scale.set(bx,by,bz);
 const fur=st.fur??.55;tufts.forEach(m=>{const on=m.userData.k<lerp(.5,1,cl((fur-.5)*2));const r=lerp(.12,.3,cl(fur))*(.8+.4*m.userData.k);m.visible=on&&fur>.06;m.scale.set(r,r*.75,r*1.1);m.position.copy(m.userData.n).multiplyScalar(.82+r*.4)});
 const hs=lerp(1,1.12,bk);headG.position.set(shv,.05+.012*bk+(an.headUp||0)*.02,fz+bz+.012);headG.scale.setScalar(hs);
 headG.rotation.set((an.sit||0)*1.05+(an.headX||0)+(an.nib||0)*Math.sin(t*28)*.07,an.headY||0,an.headZ||0,'YXZ');
 neck.position.set(0,.04,fz+bz*.75);neck.scale.set(bx*.75,by*.75,bz*.45);
 // face details
 const valve=st.valve||0;nostr.forEach((v,i)=>{v.scale.setScalar(.0001+.0045*valve)});
 const tl=st.teeth||0,orng=st.orange||0;teethG.scale.set(1+.45*tl,1+1.1*tl,1+.4*tl);Mb.tooth.color.copy(COL.tooth).lerp(COL.orange,orng);
 roots.forEach((r,i)=>{const sx=i?1:-1;setSeg(r,V(sx*.0047,-.031,.064),V(sx*.006,.0+.012*tl,.012-.02*tl),.0042*(1+.25*tl))});
 const lip=st.lip||0;lips.forEach((l,i)=>{const sx=i?1:-1;l.position.set(sx*lerp(.013,.0035,lip),-.033,lerp(.058,.06,lip));l.scale.set(lerp(.009,.007,lip),.008,.005)});
 const ear=st.ear||0;earG.forEach((g,i)=>{g.rotation.x=-valve*1.1-(an.earBack||0)*.8;const s=1-valve*.35;g.scale.setScalar(s)});
 earsS.forEach(([e,tf])=>{e.scale.set(.012,.017*(1-ear)+.0001,.006);e.position.y=.016*(1-ear);e.visible=ear<.98;tf.visible=ear<.6;tf.position.y=.034*(1-ear)});earsB.forEach(b=>{const k=Math.max(.001,ear);b.scale.set(.012*k,.011*k,.007*k)});
 eyes.forEach(e=>{setLid(e.userData.lid,e.userData.s,Math.max(an.blink||0,an.squint||0));setLid(e.userData.l3,e.userData.s,st.lid3||0,1.06)});
 nutM.visible=!!an.nut;nutM.position.set(0,-.045,.055);
 // arms
 arms.forEach(A=>{A.s.position.set(A.sx*bx*.62,-.01,fz+bz*.6);const ph=(an.armPh||0)+(A.sx>0?Math.PI:0);A.s.rotation.set((an.armX||0)+(an.armSw||0)*Math.sin(ph),0,A.sx*(an.armZ||0))});
 // legs
 const fs=lerp(1,1.6,st.web||0)*lerp(1,1.1,bk),web=st.web||0;
 legs.forEach(L=>{L.hip.position.set(L.sx*bx*.72,.07,-.05);const ph=(an.legPh||0)+(L.sx>0?0:Math.PI);const sw=(an.legSw||0)*Math.sin(ph);
  L.hip.rotation.set((an.legX||0)+sw,0,L.sx*(an.legZ||0));L.ft.rotation.set((an.footX||0)+(an.legSw||0)*.8*Math.sin(ph+1.3),0,0);L.ft.scale.setScalar(fs);
  const base=V(0,.004,.03),spread=lerp(.45,.7,web);const tips=[];L.toes.forEach((m,k)=>{const a=(k/4-.5)*2*spread;const tp=base.clone().add(V(Math.sin(a)*.03,0,Math.cos(a)*.03));tips.push(tp);setSeg(m,base,tp,.0034)});
  const pa=L.web.geometry.attributes.position;let n=0;for(let k=0;k<4;k++){for(const p of[base,tips[k],tips[k+1]]){_v.copy(base).lerp(p,web*.96);pa.setXYZ(n++,_v.x,_v.y,_v.z)}}pa.needsUpdate=true;L.web.geometry.computeVertexNormals();L.web.visible=web>.02});
 // tail
 const pd=st.paddle||0,wet=st.wet||0;tailG.position.set(0,.085,-.02-bz*.85);tailG.rotation.set(an.tailX||0,an.tailY||0,0);
 const pts=tailCurve(st,an);tailBalls.forEach((b,k)=>{const rr=lerp(.028+.02*Math.sin((k+1)/10*Math.PI),.011,wet)*(1-pd)+.0005;b.position.copy(pts[k]);b.scale.setScalar(rr);b.visible=pd<.97});
 const ps=Math.max(.001,pd);paddle.scale.set(.052*ps*(1+.3*bk),.011*ps,.1*ps*(1+.2*bk));paddle.position.set(0,-.004,-.09*ps*(1+.2*bk));paddle.visible=pd>.01;
 // colours: fur shade (squirrel orange -> beaver brown), wet darkens, cold tints blue
 const bn=st.brown||0;Mb.fur.color.copy(COL.fur).lerp(COL.bfur,bn);Mb.belly.color.copy(COL.bel).lerp(COL.bbel,bn);
 const dk=1-.32*wet*(1-cl((fur-.6)*3));Mb.fur.color.multiplyScalar(dk);Mb.belly.color.multiplyScalar(dk);Mb.fur.color.lerp(COL.cold,(an.cold||0)*.25);
 Mb.tailF.color.copy(Mb.fur.color).lerp(new THREE.Color(0xe08a4a),.15*(1-wet));Mb.lid.color.copy(Mb.fur.color);Mb.paddle.color.copy(COL.pad);
 Mb.foot.color.copy(Mb.fur.color).lerp(COL.foot,cl(web*1.2+bn*.5));Mb.web.color.copy(COL.foot).lerp(new THREE.Color(0x6a5048),.3);
 // x-ray
 const xr=st.xr||0;SKIN.forEach(m=>{m.opacity=1-.82*xr;m.depthWrite=xr<.5;m.color.lerp(COL.xr,xr*.85)});
 skinMeshes.forEach(m=>m.layers.set(xr>.5?2:0));inner.forEach(m=>m.visible=xr>.02);
 spine.forEach((s,k)=>{s.position.set(0,.02+by*.72,fz-bz*.85+k*bz*1.7/8);s.scale.setScalar(.0085)});
 ribs.forEach((r,k)=>{r.position.set(0,.02,fz+bz*(.05+k*.17));r.rotation.set(0,0,-Math.PI*.2);r.scale.setScalar(by*.75)});
 const hb=an.heartBeat||0;heart.position.set(0,-.002,fz+bz*.55);heart.scale.setScalar(.014*(1+.28*hb));lungs.forEach((l,i)=>{l.position.set((i?1:-1)*bx*.42,.022,fz+bz*.35);l.scale.set(bx*.32,by*.36,bz*.4)});
 roots.forEach(r=>r.visible=xr>.02);
 scanP.visible=(st.scan??-1)>=0&&st.scan<1;if(scanP.visible){scanP.position.set(0,.1,lerp(.32,-.3,st.scan));scanP.scale.set(.32,.3,1)}}

// ============ PIKE ============
const pike=grp();const pkHead=grp(0,0,0,pike);
{const h=mesh(SPH,M.pike,0,0,.16,pkHead);h.scale.set(.07,.068,.17);const hb=mesh(SPH,M.pikeB,0,-.025,.17,pkHead);hb.scale.set(.06,.045,.15);
 const sn=mesh(SPH,M.pike,0,-.012,.36,pkHead);sn.scale.set(.052,.022,.12);
 for(let k=0;k<7;k++)for(const sx of[-1,1]){const t=mesh(new THREE.ConeGeometry(.005,.022,5),M.pTooth,sx*(.04-k*.004),-.03,.28+k*.026,pkHead);t.rotation.x=Math.PI}
 for(const sx of[-1,1]){makeEye(pkHead,sx*.05,.028,.24,.022,sx*1.0,M.pIris,M.pike,null);const br=box(.05,.012,.03,M.dark,sx*.048,.05,.24,pkHead);br.rotation.z=sx*.45;br.rotation.y=sx*.3}}
const pkJaw=grp(0,-.035,.2,pkHead);{const j=mesh(SPH,M.pikeB,0,0,.13,pkJaw);j.scale.set(.05,.016,.15);for(let k=0;k<7;k++)for(const sx of[-1,1]){const t=mesh(new THREE.ConeGeometry(.005,.022,5),M.pTooth,sx*(.036-k*.0035),.012,.08+k*.026,pkJaw)}
 const m=mesh(SPH,M.gum,0,.006,.12,pkJaw);m.scale.set(.04,.006,.12)}
const pkSeg=[];{let par=grp(0,0,0,pike);for(let k=0;k<7;k++){const r=.075*(1-k/9)+.008;const s=mesh(SPH,M.pike,0,0,-.07,par);s.scale.set(r*.85,r,.1);const b=mesh(SPH,M.pikeB,0,-r*.4,-.07,par);b.scale.set(r*.7,r*.55,.09);
  if(k==4){const d=mesh(new THREE.ConeGeometry(.06,.14,3),M.fin,0,r+.04,-.08,par);d.scale.z=.12;d.rotation.x=-.5;const a=mesh(new THREE.ConeGeometry(.05,.1,3),M.fin,0,-r-.03,-.08,par);a.scale.z=.12;a.rotation.x=Math.PI+.5}
  pkSeg.push(par);const nx=grp(0,0,-.14,par);par=nx}
 for(const sy of[-1,1]){const f=mesh(new THREE.ConeGeometry(.07,.2,3),M.fin,0,sy*.06,-.08,par);f.scale.z=.1;f.rotation.x=sy*-2.3}pkSeg.push(par)}
for(const sx of[-1,1]){const p=mesh(new THREE.ConeGeometry(.035,.09,3),M.fin,sx*.07,-.04,.05,pike);p.scale.z=.15;p.rotation.set(-1.9,0,sx*.6)}
shadowAll(pike);
// ============ WOLF ============
const wolf=grp();const wBody=mesh(SPH,M.wolf,0,.62,0,wolf);wBody.scale.set(.17,.2,.42);const wChest=mesh(SPH,M.wolfL,0,.58,.27,wolf);wChest.scale.set(.15,.19,.2);
const wNeck=mesh(SPH,M.wolf,0,.78,.38,wolf);wNeck.scale.set(.12,.16,.16);
const wHead=grp(0,.86,.52,wolf);{const s=mesh(SPH,M.wolf,0,0,0,wHead);s.scale.set(.13,.12,.14);const ch=[-1,1].map(sx=>{const c=mesh(SPH,M.wolfL,sx*.08,-.04,.04,wHead);c.scale.set(.07,.07,.08)});
 const sn=mesh(SPH,M.wolf,0,-.035,.15,wHead);sn.scale.set(.06,.055,.13);mesh(SPHs,M.dark,0,-.012,.275,wHead).scale.set(.026,.02,.018);
 for(const sx of[-1,1]){const e=mesh(CONE,M.wolf,sx*.075,.08,-.03,wHead);e.scale.set(.045,.13,.025);e.rotation.z=-sx*.25;const ei=mesh(CONE,M.wolfD,sx*.075,.085,-.022,wHead);ei.scale.set(.025,.09,.01);ei.rotation.z=-sx*.25;
  makeEye(wHead,sx*.055,.035,.09,.019,sx*.4,M.wIris,M.wolf,null);const br=box(.05,.012,.02,M.wolfD,sx*.055,.062,.1,wHead);br.rotation.z=sx*.5}
 for(let k=0;k<4;k++)for(const sx of[-1,1]){const t=mesh(new THREE.ConeGeometry(.006,.028,5),M.pTooth,sx*(.035-k*.006),-.07,.14+k*.03,wHead);t.rotation.x=Math.PI}
 const fang=[-1,1].map(sx=>{const t=mesh(new THREE.ConeGeometry(.009,.045,6),M.pTooth,sx*.03,-.07,.22,wHead);t.rotation.x=Math.PI})}
const wJaw=grp(0,-.07,.05,wHead);{const j=mesh(SPH,M.wolfL,0,-.01,.11,wJaw);j.scale.set(.05,.022,.12);const g=mesh(SPH,M.gum,0,.008,.1,wJaw);g.scale.set(.04,.008,.1);for(let k=0;k<4;k++)for(const sx of[-1,1])mesh(new THREE.ConeGeometry(.006,.026,5),M.pTooth,sx*(.032-k*.005),.02,.09+k*.03,wJaw)}
const wLegs=[[-1,.28],[1,.28],[-1,-.3],[1,-.3]].map(([sx,z])=>{const g=grp(sx*.1,.6,z,wolf);const l=mesh(CYL,M.wolf,0,0,0,g);l.scale.set(.045,.6,.045);l.rotation.x=Math.PI;mesh(SPH,M.wolfL,0,-.6,.03,g).scale.set(.05,.035,.07);return g});
const wTail=grp(0,.7,-.4,wolf);{let p=wTail;for(let k=0;k<4;k++){const s=mesh(SPH,k==3?M.wolfD:M.wolf,0,0,-.08,p);s.scale.set(.06+k*.008,.06+k*.008,.1);const n=grp(0,0,-.13,p);n.rotation.x=.25;p=n}}
shadowAll(wolf);

// ---------- fx pools ----------
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));S.add(this.m);this.k=0}
 begin(){this.k=0}put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),900,true);
const drops=new Inst(new THREE.SphereGeometry(1,8,6),M.drop,500);drops.m.layers.set(1);
const bubs=new Inst(new THREE.SphereGeometry(1,8,6),M.bub,300);bubs.m.layers.set(1);
const golds=new Inst(new THREE.SphereGeometry(1,6,4),M.gold,60);golds.m.layers.set(1);
const chips=new Inst(new THREE.BoxGeometry(1,.35,.6),M.chip,200);
const rings=new Inst(new THREE.TorusGeometry(1,.012,4,40).rotateX(Math.PI/2),M.foamB,60);rings.m.layers.set(1);
const sticks=new Inst(new THREE.CylinderGeometry(.05,.055,1.5,6).rotateZ(Math.PI/2),M.stick,480);sticks.m.castShadow=true;
const puff=(x,y,z,s,col=0xffffff)=>{if(s>.002)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),col)};
function splash(t,t0,x,y,z,k=1,n=40){const tt=t-t0;if(tt<0||tt>1.6)return;for(let i=0;i<n;i++){const a=hash(i*3+t0)*6.28,v=(1.2+hash(i*5+t0)*2.2)*k,up=(2+hash(i*7+t0)*3.5)*k;const px=x+Math.cos(a)*v*.35*tt,pz=z+Math.sin(a)*v*.35*tt,py=y+up*tt-4.9*tt*tt;if(py<y-.05)continue;
  puff(px,py,pz,(.05+.06*hash(i*11))*k*(1-tt/1.6),0xffffff)}for(let i=0;i<3;i++){const r=(.2+tt*(1.4+i*.5))*k;if(tt-i*.18>0)rings.put(_p.set(x,y+.01,z),Q0,_s.set(r,.5,r))}}
function ripple(t,x,y,z,k=1,n=3,per=.9){for(let i=0;i<n;i++){const a=((t/per+i/n)%1);const r=(.04+a*.32)*k;rings.put(_p.set(x,y+.004,z),Q0,_s.set(r,.3,r))}}

// ---------- post ----------
const rtC=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});rtC.depthTexture=new THREE.DepthTexture(W,H);const rtN=new THREE.WebGLRenderTarget(W,H);const nMat=new THREE.MeshNormalMaterial();
const post=new THREE.ShaderMaterial({uniforms:{tC:{value:rtC.texture},tD:{value:rtC.depthTexture},tN:{value:rtN.texture},res:{value:new THREE.Vector2(W,H)},near:{value:.02},far:{value:4000},time:{value:0},fade:{value:0},flash:{value:0},flashCol:{value:new THREE.Color(1,1,1)},xt:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D tC,tD,tN;uniform vec2 res;uniform float near,far,time,fade,flash,xt;uniform vec3 flashCol;varying vec2 vUv;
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
  col=mix(col,vec3(.13,.11,.12),e*.88);float gr=dot(col,vec3(.3,.59,.11));col=mix(col,mix(vec3(.05,.12,.22),vec3(.75,.95,1.1),gr)*1.05+col*.25,xt*.78);
  vec2 q=vUv-.5;col*=1.-dot(q,q)*.45;col=mix(col,flashCol,flash);col*=1.-fade;gl_FragColor=vec4(col,1.);}`});
const pS=new THREE.Scene();pS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));const pC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);

// ---------- environments ----------
const ENV={day:{top:0x6fb8e6,bot:0xf2ead2,fog:[0xe6efe0,40,300],sun:2.3,hemi:1.15,sd:[-.5,.8,.45],sa:0},
 storm:{top:0x7d8c99,bot:0xd6dcd8,fog:[0xc3cdcc,25,160],sun:1.4,hemi:1.4,sd:[-.4,.8,.5],sa:0},
 murk:{top:0x9ad6c4,bot:0x0f3a33,fog:[0x23665a,1.5,13],sun:.9,hemi:1.15,sd:[.2,1,.3],sa:0},
 under:{top:0x9be2ee,bot:0x0b3550,fog:[0x1f6f82,2,17],sun:1.0,hemi:1.15,sd:[.2,1,.3],sa:0},
 deep:{top:0x3f7f8f,bot:0x04141f,fog:[0x0e3444,1.5,11],sun:.75,hemi:.95,sd:[.2,1,.3],sa:0},
 golden:{top:0x5f9fd6,bot:0xffdca8,fog:[0xf1d6a8,40,300],sun:2.2,hemi:1.05,sd:[.7,.45,.3],sa:.5},
 sunset:{top:0x3c4f8f,bot:0xffa257,fog:[0xf5a26a,60,420],sun:2.0,hemi:.95,sd:[.85,.22,.3],sa:1}};
let SUN=V(-.5,.8,.45).normalize();
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;hemi.intensity=e.hemi;SUN=V(...e.sd).normalize();skyU.sunDir.value.copy(SUN);skyU.sunAmt.value=e.sa;
 const u=k=='murk'||k=='under'||k=='deep';hemi.color.set(u?0xbff0ff:k=='sunset'?0xffc9a0:0xe0f0ff);hemi.groundColor.set(u?0x123a40:0x9f8f80);sunL.color.set(k=='sunset'||k=='golden'?0xffc080:u?0xcff6ff:0xfff1dc)}

// ---------- timeline ----------
const T_WIDE=1.5,T_SNAP=4.4,T_FALL=5.6,T_SPL=6.33,T_UND=7.4,T_PAD=11.7,T_ROCK=14.45,T_UP=15.15,T_FUR=16.1,T_THICK=18.3,T_GREASE=20.3,T_BEAD=22.85,T_FEET=24.8,T_FAST=27.9,
 T_PIKE=30.45,T_PFACE=32.5,T_DIVE=33.25,T_XR1=35.25,T_XR1E=38.85,T_VALVE=41.95,T_MISS=47.2,T_SHORE=48.6,T_WOLF=50.4,T_HOME=51.85,T_XR2=54.3,T_GNAW=57.0,T_UGNAW=60.25,
 T_TREE=63.9,T_GROW=65.3,T_DAM=69.45,T_LODGE=71.85,T_WOLF2=75.6,T_FIN=77.5,T_PULL=80.0,TOTAL=85.0;
const WLt=t=>t<5?lerp(0,.85,eio(pr(t,3.0,4.3))):lerp(.85,1.35,eio(pr(t,71.95,73.3)));
// underwater travel: piecewise speed along +x
const USP=[[24.8,.3],[27.9,.95],[30.45,.6],[33.25,.6],[35.25,.35],[38.85,.15],[47.2,.8],[48.6,0]];
const uX=t=>{let x=0;for(let i=0;i<USP.length-1;i++){const [a,v]=USP[i],b=USP[i+1][0];if(t<=a)break;x+=v*(Math.min(t,b)-a)}return x};
const SH=[
 {a:0,b:T_WIDE,env:'day',rel:1,p:[[-.45,.1,.62],[-.4,.09,.54]],l:[[0,.14,.03],[0,.14,.03]],fov:38},
 {a:T_WIDE,b:T_SNAP,env:'storm',p:[[3.6,4.4,6.4],[3.2,4.3,6.0]],l:[[-2.6,2.6,-6.4],[-2,2.8,-6.2]],fov:54},
 {a:T_SNAP,b:T_FALL,env:'storm',rel:1,p:[[-.75,-.2,.6],[-.7,-.25,.5]],l:[[0,.08,0],[0,.08,0]],fov:42},
 {a:T_FALL,b:T_SPL,env:'storm',rel:1,p:[[-.9,.05,.5],[-.9,.15,.5]],l:[[0,.1,0],[0,.1,0]],fov:46},
 {a:T_SPL,b:T_UND,env:'storm',rel:1,p:[[-1.0,.4,.7],[-.85,.35,.6]],l:[[0,.1,0],[0,.08,0]],fov:44},
 {a:T_UND,b:T_PAD,env:'murk',rel:1,p:[[.75,.15,.55],[.62,.05,.45]],l:[[0,.1,0],[0,.08,0]],fov:42},
 {a:T_PAD,b:T_ROCK,env:'murk',rel:1,p:[[.85,.12,-.12],[.78,.12,-.12]],l:[[0,.06,-.08],[0,.06,-.08]],fov:40},
 {a:T_ROCK,b:T_UP,env:'murk',rel:1,p:[[.9,-.15,.2],[.9,-.2,.2]],l:[[0,.1,0],[0,.1,0]],fov:46},
 {a:T_UP,b:T_FUR,env:'day',rel:1,p:[[-.6,.22,.6],[-.55,.2,.55]],l:[[0,.08,0],[0,.08,0]],fov:42},
 {a:T_FUR,b:T_THICK,env:'day',rel:1,p:[[-.42,.2,.5],[-.38,.18,.45]],l:[[0,.1,.06],[0,.1,.06]],fov:38},
 {a:T_THICK,b:T_GREASE,env:'day',rel:1,p:[[-.75,.25,.3],[-.65,.22,.3]],l:[[0,.1,.03],[0,.1,.03]],fov:40},
 {a:T_GREASE,b:T_BEAD,env:'day',rel:1,p:[[-.6,.3,-.25],[-.55,.28,-.2]],l:[[0,.1,.02],[0,.1,.02]],fov:40},
 {a:T_BEAD,b:T_FEET,env:'day',rel:1,p:[[-.5,.22,.45],[-.45,.2,.4]],l:[[0,.1,0],[0,.1,0]],fov:40},
 {a:T_FEET,b:T_FAST,env:'under',rel:1,p:[[.4,-.16,-.1],[.34,-.14,-.08]],l:[[0,.02,-.07],[0,.02,-.07]],fov:40},
 {a:T_FAST,b:T_PIKE,env:'under',rel:1,p:[[.95,-.12,-.05],[.9,-.12,.1]],l:[[0,.04,-.08],[0,.04,-.05]],fov:44},
 {a:T_PIKE,b:T_PFACE,env:'under',rel:1,p:[[2.5,-1.2,.3],[2.2,-1.0,.3]],l:[[0,-.9,-.1],[0,-.75,-.1]],fov:52},
 {a:T_PFACE,b:T_DIVE,env:'under',relPike:1,p:[[.32,.08,.78],[.27,.07,.7]],l:[[0,0,.28],[0,0,.28]],fov:40},
 {a:T_DIVE,b:T_XR1,env:'under',rel:1,p:[[1.7,.3,.9],[1.6,.25,.8]],l:[[0,-.05,-.5],[0,-.05,-.5]],fov:50},
 {a:T_XR1,b:T_XR1E,env:'deep',rel:1,p:[[.72,.08,.14],[.66,.08,.12]],l:[[0,.1,.1],[0,.1,.1]],fov:40},
 {a:T_XR1E,b:T_VALVE,env:'deep',rel:1,p:[[.95,.28,.75],[.85,.25,.7]],l:[[0,.1,0],[0,.1,0]],fov:44},
 {a:T_VALVE,b:T_MISS,env:'deep',rel:1,head:1,p:[[.26,.05,.42],[.23,.05,.37]],l:[[0,0,.02],[0,0,.02]],fov:34},
 {a:T_MISS,b:T_SHORE,env:'deep',rel:1,p:[[.9,.7,1.0],[.85,.75,.9]],l:[[0,0,-.3],[0,.05,-.2]],fov:50},
 {a:T_SHORE,b:T_WOLF,env:'day',p:[[21.0,1.55,5.1],[20.9,1.65,5.4]],l:[[20,1.0,6.6],[20,1.35,7.1]],fov:42},
 {a:T_WOLF,b:T_HOME,env:'day',p:[[21.0,1.75,5.5],[20.9,1.72,5.7]],l:[[20.1,1.75,8.3],[20.1,1.75,8.4]],fov:46},
 {a:T_HOME,b:T_XR2,env:'day',rel:1,p:[[.3,.28,1.1],[.25,.26,1.0]],l:[[0,.12,0],[0,.12,0]],fov:44},
 {a:T_XR2,b:T_GNAW,env:'day',rel:1,head:1,p:[[.32,.04,.26],[.29,.04,.23]],l:[[0,-.02,.01],[0,-.02,.01]],fov:36},
 {a:T_GNAW,b:T_UGNAW,env:'day',rel:1,head:1,p:[[.52,.09,.12],[.47,.08,.14]],l:[[0,-.04,-.04],[0,-.04,-.04]],fov:40},
 {a:T_UGNAW,b:T_TREE,env:'under',rel:1,head:1,p:[[.38,.05,.3],[.34,.05,.27]],l:[[0,-.03,0],[0,-.03,0]],fov:38},
 {a:T_TREE,b:T_GROW,env:'day',p:[[30.5,3.4,7.2],[30.7,3.3,7.4]],l:[[26.2,4.0,-4],[26.2,2.2,-2]],fov:60},
 {a:T_GROW,b:T_DAM,env:'day',rel:1,fix:1,p:[[1.4,.55,1.1],[2.3,.85,1.6]],l:[[0,.2,.1],[0,.35,.2]],fov:42},
 {a:T_DAM,b:T_LODGE,env:'golden',p:[[23.2,3.4,5.0],[23.3,3.3,4.8]],l:[[25.4,.7,-1.8],[25.4,.7,-1.8]],fov:50},
 {a:T_LODGE,b:T_WOLF2,env:'golden',p:[[24.5,2.2,.7],[24.4,2.1,.5]],l:[[22.3,.9,-2.6],[22.3,.9,-2.6]],fov:46},
 {a:T_WOLF2,b:T_FIN,env:'golden',p:[[20.6,2.4,3.0],[20.7,2.3,3.3]],l:[[21.2,1.5,6.9],[21.2,1.5,6.9]],fov:44},
 {a:T_FIN,b:T_PULL,env:'sunset',rel:1,p:[[-.9,.3,.55],[-.85,.28,.4]],l:[[0,.12,-.1],[0,.12,-.15]],fov:44},
 {a:T_PULL,b:TOTAL+1,env:'sunset',p:[[26,2.6,2],[36,13,11]],l:[[23,.8,-1.5],[21,0,-7]],fov:50}];
const shotAt=t=>{for(const s of SH)if(t>=s.a&&t<s.b)return s;return SH[SH.length-1]};
const XRW=[[T_XR1,T_XR1E],[T_XR2,T_GNAW]];
const xrAt=t=>{for(const [a,b] of XRW)if(t>=a&&t<b)return {x:eio(pr(t,a+.05,a+.4))*(1-eio(pr(t,b-.3,b))),scan:pr(t,a,a+.6)};return {x:0,scan:-1}};
function heartPh(t){const r0=2.33,r1=1.0,a=36.9,b=38.6;if(t<a)return t*r0;if(t<b){const u=t-a,d=b-a;return a*r0+r0*u+(r1-r0)*u*u/(2*d)}return a*r0+(r0+r1)/2*(b-a)+r1*(t-b)}

// ---------- update ----------
let DP=V(0,0,0),SZ=1,PK=V(0,0,0),PKry=0;const B0=V(0,3.37,-5.85);
function branchAng(t){return t<4.82?0:t<T_FALL?.42*eback(pr(t,4.82,5.05))+.06*Math.sin((t-4.82)*30)*Math.exp(-(t-4.82)*5):.5}
function treeShake(t){return t>3.15?.05*Math.sin((t-3.15)*9)*Math.exp(-(t-3.15)*1.2):0}
function update(t){
 const sh=shotAt(t);setEnv(sh.env);
 puffs.begin();drops.begin();bubs.begin();golds.begin();chips.begin();rings.begin();sticks.begin();
 const WL=WLt(t);water.position.y=WL;waterD.position.y=Math.min(WL,.85);const xs=xrAt(t);
 const brown=t<T_THICK?0:t<T_GROW?.45*eio(pr(t,18.4,20.2)):lerp(.45,1,eio(pr(t,66.7,68.5)));
 const st={sz:1,bulk:0,brown,wet:t<T_SPL?0:t<T_UND?.4*pr(t,T_SPL,T_UND):lerp(.4,1,pr(t,9.6,10.4)),paddle:eio(pr(t,12.25,13.7)),
  fur:t<T_SPL?.55:t<T_THICK?.08:lerp(.08,1,eio(pr(t,18.45,20.1))),web:eio(pr(t,26.35,27.8)),teeth:eio(pr(t,54.9,55.9)),orange:eio(pr(t,56.1,56.95)),
  valve:t>T_VALVE&&t<T_MISS+.6?eio(pr(t,42.2,43.4)):0,lid3:t>T_VALVE&&t<T_MISS+.6?eio(pr(t,44.9,46.4)):0,lip:t>=T_UGNAW&&t<T_TREE?eio(pr(t,62.0,62.75)):0,
  ear:eio(pr(t,66.7,68.5)),xr:xs.x,scan:xs.scan};
 st.sz=lerp(1,3,eio(pr(t,66.7,68.5)));st.bulk=eio(pr(t,66.7,68.5));
 const an={t,blink:((t*.31+.2)%1)>.965?1:0,legPh:t*9,legSw:0,armPh:t*9,armSw:0};
 let P=V(0,0,0),ry=Math.PI/2,rx=0,rz=0,set='main';
 const surfY=(wl)=>wl-.088*st.sz; // swimming at the surface: back above water
 const swimPose=(k=1)=>{an.legSw=.75*k;an.legX=.9;an.footX=-.4;an.armX=1.1;an.armZ=.1;an.tailX=-.05;an.legPh=t*8;rx=-.08};
 // ---- per segment
 T0.rotation.z=treeShake(t);brOut.rotation.x=branchAng(t);brOut.visible=t<6.4;brOut.position.y=2.92-(t>T_FALL?4.9*(t-T_FALL)**2:0);
 if(t<T_SNAP){P.copy(B0);ry=Math.PI/2;an.sit=1;an.nut=t<3.2;an.nib=t<1.0?1:0;an.armX=-1.05;an.armZ=.25;an.tailWag=1;
  an.headY=t>1.0?.95*eo(pr(t,1.0,1.3)):0;an.headX=t>1.0?-.1:0;an.earBack=t>1.05?-.4:0;
  if(t>T_WIDE){const k=pr(t,3.1,3.4);an.sit=lerp(1,.35,eio(pr(t,2.6,3.0)));an.nib=0;an.headY=.95*(1-eio(pr(t,2.6,3.0)));an.armX=lerp(-1.05,.6,eio(pr(t,2.6,3.0)));an.squint=t>3.15&&t<3.6?.6:0;an.shiver=t>3.15?.6:0}
  _v.copy(P).sub(T0.position).applyAxisAngle(V(0,0,1),T0.rotation.z).add(T0.position);P.copy(_v)}
 else if(t<T_SPL){const cling=tt=>B0.clone().sub(brBreak).applyAxisAngle(V(1,0,0),branchAng(tt)).add(brBreak);
  if(t<T_FALL){P.copy(cling(t));an.sit=.2;an.armX=.4;an.squint=.5;an.earBack=1;rx=branchAng(t)*.8;an.legX=.3;an.tailX=.3}
  else{const p0=cling(T_FALL);const tt=t-T_FALL;P.set(p0.x,p0.y-4.9*tt*tt,p0.z+tt*.4);rx=-tt*3;an.armX=-2.4;an.armZ=.9;an.legX=-.8;an.legZ=.6;an.earBack=1;an.headX=-.5;an.tailX=.8}}
 else if(t<T_UND){const u=t-T_SPL;P.set(0,surfY(WL)+.03*Math.sin(t*9)-(t>7.05?ei(pr(t,7.05,7.4))*.25:0),-5.6);ry=Math.PI/2+.3;an.armSw=1.4;an.armX=-.8;an.armPh=t*16;an.legSw=1;an.legPh=t*14;an.headX=-.5;an.squint=.4;an.earBack=1;rx=-.5}
 else if(t<T_ROCK){set='under';const sink=t<T_PAD?(t-T_UND)*.42:(T_PAD-T_UND)*.42+.15*Math.sin((t-T_PAD)*1.5);P.set(.1*Math.sin(t),UY-.7-sink,0);ry=Math.PI/2+.2*Math.sin(t*.7);
  rx=t<T_PAD?-.45+.1*Math.sin(t*5):lerp(-.45,-.9,eio(pr(t,13.6,14.3)));an.armSw=t<12.6?1.3:.4;an.armPh=t*15;an.armX=-.6;an.legSw=t<12.6?1:.6;an.legPh=t*13;an.squint=t<T_PAD?.35:0;an.headX=-.4;an.earBack=t<T_PAD?1:0;
  an.tailX=t<T_PAD?-.5*pr(t,9.6,10.6):lerp(-.5,.15,pr(t,T_PAD,12.6))+.7*eio(pr(t,13.75,14.4))}
 else if(t<T_UP){set='under';const u=pr(t,T_ROCK,T_UP);P.set(0,UY-.7-(T_PAD-T_UND)*.42+eo(u)*3.6,0);ry=Math.PI/2;rx=-1.15;an.tailX=lerp(.85,-1.0,eo(pr(t,T_ROCK,T_ROCK+.18)))+.3*Math.sin(t*20)*u;an.armX=1.4;an.legX=1.2;an.legSw=.3;an.earBack=.6}
 else if(t<T_FEET){const x=4+(t-T_UP)*.22;const pop=t<T_FUR?Math.max(0,Math.sin(pr(t,T_UP,T_UP+.6)*Math.PI))*.16:0;P.set(x,surfY(WL)+pop+.008*Math.sin(t*2.6),-1);ry=Math.PI/2;swimPose(.6);
  if(t<T_FUR){an.headX=-.35;an.squint=.3}
  else if(t<T_THICK){an.cold=eio(pr(t,16.3,16.8))*(1-pr(t,18.6,19.8));an.shiver=an.cold;an.squint=.35;an.earBack=.6}
  else if(t<T_GREASE){an.cold=1-pr(t,18.6,19.8);an.shiver=an.cold*.6;an.headY=.25*Math.sin(t*2)}
  else if(t<T_BEAD){const g=bump(t,20.4,22.8);an.headY=1.25*g;an.headX=.35*g;an.armX=lerp(1.1,-.3,g);an.armSw=.5*g;an.armPh=t*12;an.armZ=-.35*g;an.torsoZ=.18*g;an.torsoY=.25*g}
  else{an.headX=-.15;an.blink=0}}
 else if(t<T_SHORE){set='under';const x=uX(t);let y=UY-.07,z=0;
  if(t<T_PIKE){swimPose(t<T_FAST?.9:1.25);an.legPh=t*(t<T_FAST?9:15);an.legX=1.1}
  else if(t<T_DIVE){swimPose(1.1);an.legPh=t*13;an.legX=1.1;an.headY=t>31.4?-.4*bump(t,31.4,32.4):0}
  else if(t<T_XR1){const u=eio(pr(t,T_DIVE,T_XR1));y=UY-.07-u*3.2;rx=.55*bump(t,T_DIVE,T_XR1+.6)+.05;swimPose(1.3);rx=.6*bump(t,T_DIVE,T_XR1+.4);an.legPh=t*15;an.earBack=1}
  else if(t<T_MISS){y=UY-3.27+.06*Math.sin(t*1.3);swimPose(t<T_XR1E?.8:.5);an.legPh=t*(t<T_XR1E?8:5);an.legX=1.2;rx=.0;an.tailX=.08*Math.sin(t*2);
   an.heartBeat=Math.pow(Math.max(0,Math.sin(heartPh(t)*Math.PI*2)),6);an.blink=t>T_VALVE?0:an.blink;an.headY=t>T_VALVE&&t<44?-.15:0}
  else{const u=pr(t,T_MISS,T_SHORE);y=UY-3.27+eio(pr(t,47.75,48.6))*.9;z=.45*eio(pr(t,47.5,47.8));ry=Math.PI/2-.5*bump(t,47.5,48.3);swimPose(1.5);an.legPh=t*16;an.earBack=1}
  P.set(x,y,z)}
 else if(t<T_HOME){if(t<49.9){const u=eio(pr(t,T_SHORE,49.9));const z=lerp(5.95,7.45,u);P.set(20,Math.max(surfY(WL),bankY(z)),z);ry=0;rx=u<.85?-.75*bump(u,0,1.1):0;an.legSw=.8;an.legPh=t*12;an.armSw=.8;an.armPh=t*12;an.armX=.3;an.wet=1}
  else if(t<51.05){P.set(20,1.6,7.45);ry=0;an.sit=t<T_WOLF?.2:lerp(.2,.85,eio(pr(t,T_WOLF,50.7)));an.torsoZ=t<T_WOLF?.35*Math.sin(t*38)*bump(t,49.9,50.4):0;an.earBack=t>T_WOLF?1:0;an.squint=0;an.armX=-.6;an.blink=0}
  else{const u=pr(t,51.05,51.6);ry=lerp(0,Math.PI,eio(pr(t,51.0,51.2)));P.set(20,u<1?1.6+Math.sin(u*Math.PI)*.35-u*.75:surfY(WL),lerp(7.45,5.4,u));rx=.4;an.armX=-1.5;an.legX=-.6;an.earBack=1;if(t>51.6){P.y=surfY(WL);swimPose(1.3);rx=0}}}
 else if(t<T_XR2){const u=pr(t,T_HOME,T_XR2);P.set(lerp(20.6,22.8,u),surfY(WL),lerp(5.0,1.2,u));ry=Math.PI*.78;swimPose(1.2);an.headY=-.6*bump(t,52.2,53.8)}
 else if(t<T_UGNAW){P.set(GX,.9,GZ+.47);ry=Math.PI;an.sit=.5;an.armX=-.6;an.armZ=.15;an.headX=-.15;an.tailX=-.1;
  if(t>T_GNAW){an.nib=1.8;an.squint=.3;an.headY=.1*Math.sin(t*3)}}
 else if(t<T_TREE){set='under';P.set(29.55,UY-1.4,0);ry=Math.PI/2;an.sit=.35;an.armX=-.7;an.nib=1.6;swimPose(.4);an.legX=1.2;an.armX=-.8;an.squint=.2}
 else if(t<T_GROW){P.set(27.6+(t-T_TREE)*.4,surfY(WL),-3.6);ry=Math.PI*.6;swimPose(1);an.headY=-1.0*bump(t,64.1,65.6);an.earBack=t>64.9?1:0}
 else if(t<T_DAM){const strain=t<66.7,mv=t<66.7?(t-T_GROW)*.05:(66.7-T_GROW)*.05+(t<68.5?0:(t-68.5)*.9);P.set(25.2,surfY(WL),-4.6+mv);ry=0;swimPose(strain?1.6:1);an.legPh=t*(strain?18:9);an.shiver=strain?.8:0;an.squint=strain?.6:0;an.headX=.05;an.carry=1}
 else if(t<T_LODGE){const ph=(t-T_DAM)/1.2;const tri=Math.abs((ph%2)-1);P.set(25.25,surfY(WL),-5.2+10.2*(1-tri));ry=((ph%2)<1)?0:Math.PI;swimPose(1.2);an.carry=1}
 else if(t<T_WOLF2){if(t<73.4){P.set(25.6-(t-T_LODGE)*.6,surfY(WL),-2.6);ry=-Math.PI/2;swimPose(1);an.carry=t<72.6?1:0}else{const u=eio(pr(t,73.4,75.0));P.set(lerp(24.68,22.7,u),lerp(surfY(WLt(73.4)),.62,eio(pr(t,73.4,74.1))),-2.6);ry=-Math.PI/2;rx=.5*bump(t,73.4,74.6);swimPose(1.2)}}
 else if(t<T_FIN){P.set(24,surfY(WL),-1);ry=Math.PI/2;swimPose(.6)}
 else if(t<T_PULL){const em=eo(pr(t,T_FIN,78.2));P.set(23.4,surfY(WL)-.3*(1-em),-1.0);ry=Math.PI/2;swimPose(.5);an.headX=-.2;an.sit=.15*em;
  an.tailX=t<78.6?0:t<79.15?.9*eio(pr(t,78.6,79.05)):lerp(.9,-.25,eo(pr(t,79.15,79.3)))}
 else{P.set(23.4+(t-T_PULL)*.5,surfY(WL),-1.0+(t-T_PULL)*.1);ry=Math.PI/2-.1;swimPose(.9)}
 if(set=='under'&&t>=T_FEET)an.wet=1;
 DP.copy(P);SZ=st.sz;bea.position.copy(P);bea.rotation.set(rx,ry,rz,'YXZ');poseB(st,an);bea.updateMatrixWorld(true);
 // ---- log in the mouth
 logM.visible=!!an.carry||(t>=T_GROW&&t<T_DAM);if(logM.visible){_v.set(0,-.035,.075);headG.localToWorld(_v);logM.position.copy(_v);const s=t<T_DAM?1:.7;_w.set(Math.sin(ry),0,Math.cos(ry));logM.position.addScaledVector(_w,-.55*1.4*s).add(V(0,-.06,0));logM.quaternion.setFromUnitVectors(UP,_w);logM.rotateX(-.08);logM.scale.set(s*.9,s*1.4,s*.9)}
 // ---- wave
 wave.visible=t>1.2&&t<4.7;if(wave.visible){const xf=-36+(t-1.4)*20;const top=t<3.3?3.0:lerp(3.0,WL,eio(pr(t,3.3,4.6)));waveSlab.position.set(xf-40,top/2-.6,-19.5);waveSlab.scale.set(1,top+1.2,1);crest.position.set(xf-.2,top-.1,-19.5);
  for(let i=0;i<70;i++){const z=-44+i*.72,ph=hash(i)*6.28;puff(xf+.2*Math.sin(t*6+ph),top+.15+.25*Math.sin(t*8+ph),z,.45+.25*hash(i*3),0xffffff)}
  for(let i=0;i<40;i++){const a=((t*1.4+hash(i))%1);puff(xf+.5+a*1.2,top+a*1.6-a*a*2.4,-44+hash(i*7)*50,.3*(1-a)+.05,0xf4fbff)}}
 // ---- water fx around the hero
 if(t>=T_SPL&&t<T_UND+.2)splash(t,T_SPL,P.x,WL,P.z,.6,50);
 if(t>=T_SPL&&t<T_UND)for(let i=0;i<12;i++){const a=((t*2+hash(i))%1);puff(P.x+(hash(i*3)-.5)*.2,WL+a*.15,P.z+(hash(i*5)-.5)*.2,.02*(1-a),0xffffff)}
 if(t>=T_UP&&t<T_UP+1.4)splash(t,T_UP+.05,P.x,WL,P.z,.22,30);
 const atSurf=set=='main'&&Math.abs(P.y-surfY(WL))<.02;if(atSurf)ripple(t,P.x,WL,P.z,SZ,2,1.1);
 if(t>=T_BEAD&&t<T_FEET){for(let i=0;i<40;i++){const a=((t*.9+hash(i))%1);const th=hash(i*3)*6.28;const lp=V(Math.cos(th)*.06,.07+.04*Math.cos(a*3)-a*.08,.075+Math.sin(th)*.1*(1-a));torso.localToWorld(lp);if(lp.y>WL)drops.put(lp,Q0,_s.setScalar(.006+.004*hash(i*7)))}}
 if(t>=T_GREASE+.2&&t<T_BEAD){for(let i=0;i<14;i++){const a=((t*1.2+hash(i))%1);const lp=V((hash(i*3)-.5)*.1,.09+a*.04,-.02+(hash(i*5)-.2)*.12);torso.localToWorld(lp);golds.put(lp,Q0,_s.setScalar(.004*(1-a)))}}
 if(t>=T_SHORE+1.3&&t<T_WOLF+.1){for(let i=0;i<60;i++){const a=((t*2.2+hash(i))%1),th=hash(i*3)*6.28;_v.set(P.x+Math.cos(th)*(.08+a*.5),P.y+.12+a*.15-a*a*.5,P.z+Math.sin(th)*(.08+a*.5));drops.put(_v,Q0,_s.setScalar(.007))}}
 if(t>=51.6&&t<53)splash(t,51.62,20,WL,5.4,.45,30);
 if(t>=T_FIN-.1&&t<T_FIN+1.4)splash(t,T_FIN,23.4,WL,-1,.8,40);
 if(t>=79.1&&t<81)splash(t,79.18,23.4-.5*SZ,WL,-1,2.0,70);
 if(t>=T_TREE&&t<T_GROW+1.5){for(let k=0;k<6;k++)splash(t,65.0+k*.03,GX,WL,-4+k*1.8,1.3,26)}
 // ---- underwater: bubbles, rays, weeds
 const UW=set=='under';
 if(UW){for(let i=0;i<60;i++){const a=((t*.6+hash(i))%1);const lp=V((hash(i*3)-.5)*.05,.14+a*1.2*(1+hash(i)),.2-a*.25*(t>=T_FAST&&t<T_PIKE?3:1));torso.localToWorld(lp);if(lp.y<UY-.01)bubs.put(lp,Q0,_s.setScalar(.005+.006*hash(i*5)*(1-a*.5)))}
  for(let i=0;i<80;i++){const a=((t*.15+hash(i*9))%1);bubs.put(_p.set(P.x+(hash(i)-.5)*12,UY-6+a*6,(hash(i*2)-.5)*8),Q0,_s.setScalar(.012+.012*hash(i*4)))}
  rays.forEach((r,i)=>r.rotation.z=.2+.04*Math.sin(t*.5+i));weeds.forEach((w,i)=>w.rotation.z=.12*Math.sin(t*1.2+i))}
 // valves: tight bubbles from the closing nostrils
 if(t>=42.0&&t<43.4){for(let i=0;i<10;i++){const a=((t*2+hash(i))%1);_v.set(0,-.004,.08+a*.03);headG.localToWorld(_v);_v.y+=a*.08;bubs.put(_v,Q0,_s.setScalar(.003*(1-pr(t,42.6,43.4))))}}
 // ---- gnawing: chips + notch
 const notch=t<T_GNAW?0:t<T_TREE?.55*pr(t,57.2,60.2):1;gWaist.scale.set(.21*(1-.75*notch),.14,.21*(1-.75*notch));
 if((t>=T_GNAW+.1&&t<T_UGNAW)){for(let i=0;i<24;i++){const a=((t*1.6+hash(i))%1);_v.set(GX+(hash(i*3)-.5)*.3,1.25+a*.35-a*a*1.6,GZ+.2+a*.5*hash(i*5));if(_v.y>.9)chips.put(_v,_q.setFromEuler(_e.set(t*5+i,i,t*3)),_s.setScalar(.012+.008*hash(i*7)))}}
 if(UW&&t>=T_UGNAW){uWaist.scale.set(.22*(1-.5*pr(t,60.4,63.8)),.14,.22*(1-.5*pr(t,60.4,63.8)));for(let i=0;i<16;i++){const a=((t*.5+hash(i))%1);_v.set(29.7+a*.4*(hash(i*3)-.2),UY-1.25+a*.6,(hash(i*5)-.5)*.4+a*.2);chips.put(_v,_q.setFromEuler(_e.set(t+i,i,t*.7)),_s.setScalar(.01))}}
 // ---- the felled tree
 const fall=t<64.12?0:t<65.0?(Math.PI/2*.93)*Math.pow(pr(t,64.12,65.0),2.2):Math.PI/2*.93;gUp.rotation.x=fall+(t>64.0&&t<64.12?.02*Math.sin(t*80):0);
 // ---- dam + lodge (timelapse)
 const dmN=Math.floor(stickData.length*eio(pr(t,69.6,74.2)));for(let i=0;i<dmN;i++){const d=stickData[i];const pop=t>74.2?1:eback(cl((t-69.6-i/stickData.length*4.6)/.25));sticks.put(d.p,_q.setFromEuler(d.r),_s.set(pop,pop,pop))}
 const lgN=Math.floor(lodgeSticks.length*eio(pr(t,70.1,73.4)));for(let i=0;i<lgN;i++){const d=lodgeSticks[i];sticks.put(d.p,d.q,_s.setScalar(.9))}
 lodge.visible=t>70.0;lodgeDome.scale.set(1.9,Math.max(.001,2.2*eio(pr(t,70.0,72.6))),1.9);entr.visible=t>72.6;
 // ---- water transparency for the lodge cutaway
 M.water.opacity=t>=T_LODGE&&t<T_WOLF2?lerp(1,.5,pr(t,T_LODGE,T_LODGE+.4)):1;M.water.depthWrite=M.water.opacity>.9;
 // ---- pike
 pike.visible=UW&&t>=T_PIKE&&t<T_SHORE;if(pike.visible){let pp,pry=Math.PI/2,prx=0,jaw=.05,wig=8;
  if(t<T_DIVE){const u=pr(t,T_PIKE,T_DIVE);pp=V(P.x-.35+u*.3,UY-2.3+eio(u)*1.3,-.3);prx=-.6*(1-u)}
  else if(t<T_XR1){const u=pr(t,T_DIVE,T_XR1);pp=V(P.x-1.4+u*.3,lerp(UY-1.1,P.y-.1,eio(u)),.15);prx=.45*bump(t,T_DIVE,T_XR1);jaw=.5*bump(t,33.9,34.9);wig=14}
  else if(t<T_MISS){const a=(t-T_XR1)*.45;pp=V(P.x-2.2+Math.sin(a)*.6,UY-1.9+.2*Math.sin(t*.7),1.0*Math.cos(a));pry=Math.PI/2+.6*Math.cos(a+1);wig=6;if(t>T_VALVE){const u=pr(t,T_VALVE,T_MISS);pp.set(P.x-1.9+u*.4,lerp(UY-2.2,P.y+.05,u),.2*(1-u));pry=Math.PI/2}}
  else{const u=eio(pr(t,T_MISS,47.85));pp=V(P.x-1.5+u*1.35,P.y+.04,0);jaw=t<47.85?.6*pr(t,47.3,47.6):lerp(.6,.08,pr(t,47.85,47.95));wig=t<47.85?18:4;if(t>47.85)pp.x=P.x-.15-(P.x-uX(47.85))+0}
  pike.position.copy(pp);pike.rotation.set(prx,pry,0,'YXZ');pkJaw.rotation.x=jaw;pkSeg.forEach((s,k)=>{s.rotation.y=Math.sin(t*wig-k*.7)*.12*(k/7+.3)});PK.copy(pp);PKry=pry}
 // ---- wolf
 wolf.visible=set=='main'&&((t>=T_WOLF-.1&&t<T_XR2)||(t>=T_WOLF2&&t<T_FIN));if(wolf.visible){let wp,wry=Math.PI,walk=0,jaw=0,hx=0;
  if(t<T_HOME){const u=eio(pr(t,T_WOLF-.1,50.85));wp=V(20.15,1.6,lerp(10.6,9.0,u));walk=u<1?t*7:0;jaw=.45*eio(pr(t,50.6,50.85))+.05*Math.sin(t*30)*pr(t,50.8,51);hx=.3}
  else if(t<T_XR2){const u=pr(t,T_HOME,T_XR2);wp=V(lerp(20.4,24,u),1.6,lerp(8.4,7.7,u));wry=Math.PI/2+.4;walk=t*6;jaw=.15;hx=.15}
  else if(t<76.3){const u=eio(pr(t,T_WOLF2,76.2));wp=V(21.2,lerp(1.6,1.36,u),lerp(7.9,7.15,u));walk=u<1?t*6:0;hx=.45*u}
  else{const u=pr(t,76.3,T_FIN);wp=V(21.2,1.36+.24*eio(pr(t,76.3,76.6)),lerp(7.15,7.5,eio(pr(t,76.3,76.6))));wry=Math.PI+eio(pr(t,76.7,77.3))*Math.PI;if(t>77.1)wp.z+=(t-77.1)*1.2;walk=t>76.7?t*7:0;hx=-.2;jaw=.1*bump(t,76.3,76.7)}
  wolf.position.copy(wp);wolf.rotation.y=wry;wJaw.rotation.x=jaw;wHead.rotation.x=hx;wLegs.forEach((l,i)=>l.rotation.x=walk?Math.sin(walk+(i==0||i==3?0:Math.PI))*.45:0);wTail.rotation.x=-.4+.1*Math.sin(t*3);
  if(t>76.15&&t<77.2)for(let i=0;i<14;i++){const a=((t*2+hash(i))%1);_v.set(21.2+(hash(i)-.5)*.3,WL+a*.2-a*a*.4,7.0+hash(i*3)*.2);drops.put(_v,Q0,_s.setScalar(.012))}}
 // ---- visibility
 under.visible=UW;main.visible=!UW;surfU.position.y=0;
 puffs.end();drops.end();bubs.end();golds.end();chips.end();rings.end();sticks.end();
 const sc=UW?3:sh.a===T_PULL?40:sh.a===T_WIDE||sh.a===T_TREE||sh.a===T_DAM?18:Math.max(1.5,SZ*1.5);sunL.shadow.camera.left=sunL.shadow.camera.bottom=-sc;sunL.shadow.camera.right=sunL.shadow.camera.top=sc;sunL.shadow.camera.far=sc*20+40;sunL.shadow.camera.updateProjectionMatrix();
 const F=sh.a===T_PULL||sh.a===T_DAM?V(24,0,-1):sh.a===T_WIDE?V(-2,2,-6):sh.a===T_TREE?V(26,1,-1):DP;sunL.target.position.copy(F);sunL.position.copy(F).addScaledVector(SUN,sc*8+10);
 return sh}
function camFor(t,s){const u=pr(t,s.a,s.b),e=eio(u);let P,L;const k=s.fix?1:SZ;
 if(s.rel||s.relPike){const ry=s.relPike?PKry:bea.rotation.y,O=s.relPike?PK:s.head?headG.getWorldPosition(new THREE.Vector3()):DP;P=V(...s.p[0]).lerp(V(...s.p[1]),e).applyAxisAngle(UP,ry).multiplyScalar(k).add(O);L=V(...s.l[0]).lerp(V(...s.l[1]),e).applyAxisAngle(UP,ry).multiplyScalar(k).add(O)}
 else{P=V(...s.p[0]).lerp(V(...s.p[1]),e);L=V(...s.l[0]).lerp(V(...s.l[1]),e)}
 cam.position.copy(P);cam.position.x+=Math.sin(t*1.3)*.003*SZ;cam.position.y+=Math.sin(t*1.7)*.002*SZ;cam.fov=s.fov;cam.updateProjectionMatrix();cam.lookAt(L);
 const shake=(t0,d,a0)=>{if(t>=t0&&t<t0+d){const a=(1-pr(t,t0,t0+d))*a0;cam.position.y+=Math.sin(t*90)*a;cam.position.x+=Math.sin(t*71)*a}};
 shake(3.15,1.0,.12);shake(4.82,.25,.01);shake(65.0,.8,.15);shake(79.18,.4,.03)}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('белка лес воду ледяную реку плавать хвост дно весло наверху шерсть десять гуще жиром железы перепонки три щука глубину сердце сорока шестидесяти пятнадцать минут клапанами третье веко волк дом резцы оранжевыми железо стали губы дерево растёшь двадцати плотину вход бобром сам'.split(' '));
const clean=s=>s.replace(/[.,:!?—…]/g,'').trim();
const GROUPS=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cur.map(j=>clean(WORDS[j][0])).join(' ').length;if(/[.,:!?…—]$/.test(w[0])||gap>.3||cur.length>=3||len>13||!nx){GROUPS.push(cur);cur=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase()),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
const L2W=(obj,x,y,z)=>{_v.set(x,y,z);obj.localToWorld(_v);return [_v.x,_v.y,_v.z]};
const TAGS=[['ВЕСЛО',13.0,T_ROCK,()=>L2W(paddle,0,0,0)],['ЖИРОВАЯ ЖЕЛЕЗА',21.3,T_BEAD,()=>L2W(torso,0,.06,-.03)],['ПЕРЕПОНКИ',26.9,T_FAST,()=>L2W(legs[0].ft,0,.004,.04)],
 ['ЩУКА',32.55,T_DIVE,()=>L2W(pkHead,0,.08,.2)],['СЕРДЦЕ',35.7,T_XR1E,()=>L2W(heart,0,0,0)],['КЛАПАНЫ',42.7,44.4,()=>L2W(headG,0,-.004,.08)],['ТРЕТЬЕ ВЕКО',45.6,47.1,()=>L2W(eyes[1],0,0,.02)],
 ['ВОЛК',50.95,T_HOME,()=>L2W(wHead,0,.2,0)],['КОРНИ РЕЗЦОВ',55.0,56.1,()=>L2W(headG,0,0,.03)],['ЖЕЛЕЗО',56.4,T_GNAW,()=>L2W(teethG,0,-.02,0)],['ГУБЫ',62.2,T_TREE,()=>L2W(headG,0,-.034,.06)],
 ['ПЛОТИНА',70.6,T_LODGE,()=>[GX-.4,1.7,0]],['ВХОД',73.0,74.9,()=>L2W(entr,0,0,0)]];
function drawTag(text,sx,sy,p,col='#ffd23f'){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px Russo`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
 let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';g2.strokeStyle='#121a24';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();
 g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle=col;g2.fill();g2.stroke();g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
 g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle=col;g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#121a24';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
function tags(t){for(const [txt,a,b,anc] of TAGS){if(t<a||t>=b)continue;const A=anc();_v.set(A[0],A[1],A[2]).project(cam);if(_v.z>1)continue;drawTag(txt,cl((_v.x+1)/2*W,40*FS,W-40*FS),cl((1-_v.y)/2*H,H*.36,H*.93),pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}}
function badge(text,x,y,p,bg='#3a8fd9',fg='#ffffff',size=58){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px Russo`;const tw=g2.measureText(text).width,bw=tw+44*FS,bh=size*1.5*FS;g2.translate(x,y);g2.scale(s,s);g2.lineJoin='round';
 g2.beginPath();g2.roundRect(-bw/2,-bh/2,bw,bh,20*FS);g2.fillStyle=bg;g2.fill();g2.lineWidth=6*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle=fg;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,0,3*FS);g2.restore()}
function bar(label,v,p,txt){const x=W*.5,y=H*.87,bw=W*.62,bh=46*FS;g2.save();g2.globalAlpha=p;g2.font=`${40*FS}px Russo`;g2.textAlign='left';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=8*FS;g2.strokeStyle='#121a24';
 const lt=`${label} ${txt}`;g2.strokeText(lt,x-bw/2,y-48*FS);g2.fillStyle='#fff';g2.fillText(lt,x-bw/2,y-48*FS);g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.fillStyle='rgba(20,26,36,.75)';g2.fill();
 _c.setHSL(lerp(0,.55,v),.75,.55);g2.beginPath();g2.roundRect(x-bw/2+5*FS,y-bh/2+5*FS,Math.max(bh-10*FS,(bw-10*FS)*v),bh-10*FS,(bh-10*FS)/2);g2.fillStyle='#'+_c.getHexString();g2.fill();g2.lineWidth=6*FS;g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.stroke();g2.restore()}
function overlay(t){g2.drawImage(R.domElement,0,0);
 if(t>=19.0&&t<T_GREASE+.3)badge('ШЕРСТЬ ×10',W*.5,H*.31,pr(t,19.0,19.25)*(1-pr(t,T_GREASE,T_GREASE+.3)),'#3a8fd9');
 if(t>=29.0&&t<T_PIKE)badge('СКОРОСТЬ ×3',W*.5,H*.31,pr(t,29.0,29.25),'#3a8fd9');
 if(t>=36.9&&t<T_XR1E){const bpm=Math.round(t<37.2?140:lerp(140,60,eio(pr(t,37.2,38.75))));badge(`${bpm} УД/МИН`,W*.5,H*.31,pr(t,36.9,37.1),'#e0402f','#ffffff',64)}
 if(t>=39.7&&t<T_VALVE)bar('ВОЗДУХ',1-.05*pr(t,39.7,41.9),pr(t,39.7,39.95)*(1-pr(t,41.7,41.95)),'15 МИН');
 if(t>=59.0&&t<T_UGNAW)badge('ТВЁРЖЕ СТАЛИ',W*.5,H*.31,pr(t,59.0,59.25),'#f08a1f','#121a24');
 if(t>=67.6&&t<T_DAM){const kg=t<67.8?.5:lerp(.5,20,eio(pr(t,67.8,68.6)));badge(`${kg<1?'0,5':Math.round(kg)} КГ`,W*.5,H*.31,pr(t,67.6,67.85),'#8a6a3a','#ffffff',64)}
 if(t>=78.0&&t<T_PULL)badge('БОБР',W*.5,H*.31,pr(t,78.6,78.85),'#8a6a3a','#ffffff',72);
 tags(t);caption(t)}

window.renderAt=(t)=>{const sh=update(t);camFor(t,sh);if(Q.get('acam')){const c=Q.get('acam').split(',').map(Number);cam.position.set(c[0],c[1],c[2]);cam.fov=c[6]||40;cam.updateProjectionMatrix();cam.lookAt(c[3],c[4],c[5])}if(Q.get('cam')){const c=Q.get('cam').split(',').map(Number);const ry=bea.rotation.y;cam.position.copy(V(c[0],c[1],c[2]).applyAxisAngle(UP,ry).multiplyScalar(SZ).add(DP));cam.fov=c[6]||30;cam.updateProjectionMatrix();cam.lookAt(V(c[3],c[4],c[5]).applyAxisAngle(UP,ry).multiplyScalar(SZ).add(DP))}sky.position.copy(cam.position);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,84.2,85.0);post.uniforms.xt.value=xrAt(t).x;
 let fl=0;if(t>=3.15&&t<3.4)fl=.6*(1-pr(t,3.15,3.4));if(t>=T_SPL&&t<T_SPL+.15)fl=.4*(1-pr(t,T_SPL,T_SPL+.15));if(t>=T_UP&&t<T_UP+.12)fl=.35;if(t>=65.0&&t<65.2)fl=.4*(1-pr(t,65,65.2));post.uniforms.flash.value=fl;
 R.shadowMap.needsUpdate=true;cam.layers.enableAll();R.setRenderTarget(rtC);R.setClearColor(0,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=nMat;sky.visible=false;R.setRenderTarget(rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;sky.visible=true;
 R.setRenderTarget(null);R.render(pS,pC);overlay(t);};
window.__S=S;window.__dbg=()=>{const o=[];S.traverse(m=>{if(m.isMesh&&m.visible&&!m.isInstancedMesh){m.geometry.computeBoundingSphere();const s=m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld);o.push([m.name||m.material.type,s.radius.toFixed(2),s.center.x.toFixed(1),s.center.y.toFixed(1),s.center.z.toFixed(1)])}});return o};
document.fonts.load('80px Russo').then(()=>{window.ready=true});
