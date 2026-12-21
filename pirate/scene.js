// «Ты — капитан: плот → пиратский корабль». Storybook toon 3D. Engine shared with ../beaver.
// GUIDE rules: hero always active; every upgrade is caused by a threat on screen; camera distance is fitted to frame WIDTH
// (subject ≈ 65% of width), medium shots are the base, close-ups only as 2–3 s inserts; window.__chk(t) checks bbox cropping.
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
const seaTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#2f86a8';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(30,${100+rnd()*50},${140+rnd()*40},.35)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*40,8+rnd()*14,0,0,7);g.fill()}
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.lineCap='round';for(let i=0;i<18;i++){const x=rnd()*w,y=rnd()*h,l=14+rnd()*26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-6,x+l,y);g.stroke()}});
const plankTex=ctex(256,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;for(let x=20;x<w;x+=64+rnd()*40){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;for(let i=0;i<14;i++){const y=rnd()*h;g.beginPath();g.moveTo(rnd()*w,y);g.lineTo(rnd()*w,y+rnd()*4);g.stroke()}for(let i=0;i<10;i++){g.fillStyle='rgba(40,25,10,.5)';g.beginPath();g.arc(rnd()*w,rnd()*h,2,0,7);g.fill()}});
const deckTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#d9a868';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle=`rgba(${120+rnd()*40},${70+rnd()*30},30,.18)`;g.fillRect(0,y,w,32);g.strokeStyle='rgba(60,35,15,.6)';g.lineWidth=3;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
 for(let k=0;k<2;k++){const x=rnd()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}});
const logTex=ctex(128,64,(g,w,h)=>{g.fillStyle='#8a5e3a';g.fillRect(0,0,w,h);g.strokeStyle='rgba(50,30,15,.5)';g.lineWidth=3;for(let y=5;y<h;y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+3);g.stroke()}});
const stripeTex=ctex(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#2a4f8f';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,8)});
const sailTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#f3ead2';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,100,70,.35)';g.lineWidth=2;for(let x=0;x<w;x+=21){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}});
const shirtTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#f4f0e4';g.fillRect(0,0,w,h);g.fillStyle='#d8c9a6';g.fillRect(18,22,30,26);g.fillStyle='#c9b8e8';g.fillRect(74,70,34,28);g.strokeStyle='rgba(90,70,50,.7)';g.lineWidth=2;g.setLineDash([5,4]);g.strokeRect(18,22,30,26);g.strokeRect(74,70,34,28)});
const flagTex=ctex(256,160,(g,w,h)=>{g.fillStyle='#16161a';g.fillRect(0,0,w,h);g.fillStyle='#f4f1e8';g.beginPath();g.ellipse(128,64,34,32,0,0,7);g.fill();g.fillRect(108,80,40,24);g.fillStyle='#16161a';g.beginPath();g.arc(114,64,9,0,7);g.arc(142,64,9,0,7);g.fill();g.fillRect(124,76,8,8);
 g.strokeStyle='#f4f1e8';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(70,110);g.lineTo(186,146);g.moveTo(186,110);g.lineTo(70,146);g.stroke()});
const sandTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#ecd59a';g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(${180+rnd()*50},${150+rnd()*40},90,.4)`;g.fillRect(rnd()*w,rnd()*h,2,2)}});
seaTex.repeat.set(1,1);

// ---------- materials ----------
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o)), basic=o=>new THREE.MeshBasicMaterial(o);
const DS=THREE.DoubleSide;
const M={sea:toon({map:seaTex}),log:toon({map:logTex}),logEnd:toon({color:0xe7c48a}),rope:toon({color:0xc9a66b}),ropeD:toon({color:0x6b5033}),
 hull:toon({map:plankTex,color:0xa0693a,side:DS}),hull2:toon({map:plankTex,color:0x8e5b31,side:DS}),stripe:toon({map:plankTex,color:0xe0b23a,side:DS}),
 deck:toon({map:deckTex,side:DS}),wood:toon({color:0x9a6a3e}),woodD:toon({color:0x5e3d22}),woodL:toon({color:0xd9a868}),mast:toon({color:0x8a5a34}),
 sail:toon({map:sailTex,side:DS}),shirtSail:toon({map:shirtTex,side:DS}),flag:toon({map:flagTex,side:DS}),
 iron:toon({color:0x2b2d33}),brass:toon({color:0xd9a83a}),steel:toon({color:0xc9d1d8}),gold:toon({color:0xffcc3a,emissive:0x553300}),
 rock:toon({color:0x4b4f58}),rockN:toon({color:0x2e3340}),foam:toon({color:0xffffff}),foamB:basic({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),
 sand:toon({map:sandTex}),palm:toon({color:0x3f9a3a}),trunk:toon({color:0x9a7146}),
 sharkT:toon({color:0x6f7f8f}),sharkB:toon({color:0xe9eef0}),tooth:toon({color:0xfffbea}),gum:toon({color:0xb83c48}),
 eyeW:basic({color:0xffffff}),pupil:basic({color:0x0b0b10}),hole:basic({color:0x120c08}),port:basic({color:0x1a120c}),win:basic({color:0xffd77a}),
 cloud:toon({color:0xffffff,fog:false}),smoke:toon({color:0xe9e6df}),fire:basic({color:0xffb030}),spark:basic({color:0xffe27a}),drop:basic({color:0xbfeaff}),
 water2:toon({color:0x3a7f95,transparent:true,opacity:.85}),rain:basic({color:0xcfe0f0,transparent:true,opacity:.55,depthWrite:false}),
 fHull:toon({map:plankTex,color:0x2b3448,side:DS}),fStripe:toon({map:plankTex,color:0xe8e2cf,side:DS}),mHull:toon({map:plankTex,color:0xc08a4a,side:DS}),mStripe:toon({map:plankTex,color:0x3f7a4a,side:DS}),
 redFlag:toon({color:0xc8323a,side:DS}),powder:toon({color:0x8a3a2a}),lamp:basic({color:0xffd27a})};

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

// ============ OCEAN (ship stays near origin; the sea flows past) ============
// SF = ship frame (heading only), SHIP = hull group inside SF (bob/pitch/roll)
const SF=grp();const SHIP=grp(0,0,0,SF);
let WAVE_A=.2,FLOW=V(0,0,0),T_NOW=0;
function waveH(x,z,t){const X=x+FLOW.x,Z=z+FLOW.z,a=WAVE_A;
 return a*(.55*Math.sin(.33*X+1.05*t)+.32*Math.sin(.21*X+.47*Z+1.5*t+1.3)+.18*Math.sin(.8*X-.62*Z+2.4*t)+.1*Math.sin(1.7*X+1.3*Z+3.1*t))}
const SEA_N=120,SEA_S=240;const seaGeo=new THREE.PlaneGeometry(SEA_S,SEA_S,SEA_N,SEA_N);seaGeo.rotateX(-Math.PI/2);
const sea=mesh(seaGeo,M.sea);sea.receiveShadow=true;const seaP=seaGeo.attributes.position,seaUV=seaGeo.attributes.uv,seaX=Float32Array.from({length:seaP.count},(_,i)=>seaP.getX(i)),seaZ=Float32Array.from({length:seaP.count},(_,i)=>seaP.getZ(i));
function updSea(t,cx,cz){const gx=Math.round(cx/2)*2,gz=Math.round(cz/2)*2;sea.position.set(gx,0,gz);
 for(let i=0;i<seaP.count;i++){const x=seaX[i]+gx,z=seaZ[i]+gz;const d=Math.hypot(x-cx,z-cz);const f=d>90?Math.max(0,1-(d-90)/30):1;seaP.setY(i,waveH(x,z,t)*f);seaUV.setXY(i,(x+FLOW.x)/9,(z+FLOW.z)/9)}
 seaP.needsUpdate=true;seaUV.needsUpdate=true;seaGeo.computeVertexNormals()}
// clouds
const cloudG=new THREE.SphereGeometry(1,12,8);
for(let i=0;i<30;i++){const a=hash(i*3)*6.28,r=400+hash(i*5)*600;const c=grp(Math.cos(a)*r,60+hash(i*7)*110,Math.sin(a)*r);for(let k=0;k<5;k++){const m=mesh(cloudG,M.cloud,(k-2)*1.3,(k%2)*.4,0,c);m.scale.set(1.3-.15*Math.abs(k-2),1-.12*Math.abs(k-2),1)}c.scale.setScalar(18+hash(i)*16)}
// island (world-fixed) with palms
const island=grp(20,0,-24);{const d=mesh(SPH,M.sand,0,-1.2,0,island);d.scale.set(7,2.2,5);for(let k=0;k<3;k++){const p=grp(-2+k*2.2,.6,(hash(k)-.5)*2,island);const tk=mesh(CYL,M.trunk,0,0,0,p);tk.scale.set(.18,4+k*.6,.18);tk.rotation.z=.15-k*.12;
 for(let j=0;j<6;j++){const l=mesh(SPHs,M.palm,0,4.1+k*.6,0,p);l.scale.set(1.8,.12,.45);l.rotation.y=j*1.05;l.position.x=Math.cos(j*1.05)*1.1-.4*k+.6;l.position.z=-Math.sin(j*1.05)*1.1;l.rotation.z=-.3}}shadowAll(island)}
// rocks (night) in ship frame
const rocks=grp(0,0,0,SF);for(let i=0;i<9;i++){const m=mesh(DOD,i%2?M.rock:M.rockN,(hash(i*3)-.2)*3.5,-.3,(i-4)*1.6+(hash(i)-.5),rocks);const s=.9+hash(i*7)*1.4;m.scale.set(s,s*(1.3+hash(i*2)),s);m.rotation.set(hash(i)*3,hash(i*2)*3,0)}
shadowAll(rocks);
// floating debris with 3 sailors (rescue)
const debris=grp(0,0,0,SF);const barrels=[];for(let i=0;i<3;i++){const b=grp((i-1)*1.4,0,(hash(i)-.5)*1.2,debris);const c=mesh(new THREE.CylinderGeometry(.32,.32,.85,14),M.wood,0,0,0,b);c.rotation.z=Math.PI/2;
 for(const x of[-.3,.3]){const r=mesh(new THREE.TorusGeometry(.33,.025,6,20),M.iron,x,0,0,b);r.rotation.y=Math.PI/2}barrels.push(b)}
for(let i=0;i<4;i++){const p=box(1.8,.08,.25,M.woodL,(hash(i*5)-.5)*4,0,(hash(i*9)-.5)*3,debris);p.rotation.y=hash(i)*3}shadowAll(debris);

// ---------- eyes (quality: sclera, iris, pupil, 2 highlights, lid, optional third eyelid) ----------
function makeEye(parent,x,y,z,s,yaw,iris,lidMat,third){const e=grp(x,y,z,parent);e.rotation.y=yaw;
 mesh(SPHs,M.eyeW,0,0,0,e).scale.setScalar(s);mesh(SPHs,iris,0,0,.32*s,e).scale.setScalar(.78*s);mesh(SPHs,M.pupil,0,0,.58*s,e).scale.setScalar(.48*s);
 mesh(SPHs,M.eyeW,.28*s,.3*s,.86*s,e).scale.setScalar(.2*s);mesh(SPHs,M.eyeW,-.22*s,-.26*s,.88*s,e).scale.setScalar(.09*s);
 const lid=mesh(SPHs,lidMat,0,0,0,e);lid.visible=false;lid.scale.setScalar(.001);e.userData={lid,s};if(third){const l3=mesh(SPHs,third,0,0,0,e);l3.visible=false;e.userData.l3=l3}return e}
function setLid(m,s,k,r=1.12){m.visible=k>.02;m.position.y=r*s*(1-k);m.scale.set(r*s,r*s*Math.max(k,.001),r*s)}

// ============ HULL BUILDER (rows of planks, rebuilt from params so it can grow on screen) ============
// P: {L,B,gun,keel,sheer,bow,deck}; u 0..1 stern→bow, v 0..1 keel→gunwale
const _h=new THREE.Vector3();
function hullW(u,v,P){const s=u*2-1;const sh=s>0?1-Math.pow(s,lerp(4,1.6,P.bow)):1-.32*Math.pow(-s,3);return P.B/2*sh*Math.pow(Math.sin(v*Math.PI/2),.55)}
function hp(u,v,side,P,out){const s=u*2-1;const x=s*P.L/2+(s>0?s*s*P.bow*P.L*.07:0);const gun=P.gun+P.sheer*s*s;const keel=P.keel+(gun-P.keel)*.5*Math.pow(Math.abs(s),3);
 return out.set(x,lerp(keel,gun,v),side*hullW(u,v,P))}
const NU=32;
function makeHull(parent,nRows,mats){const rows=[];for(let i=0;i<nRows;i++){const g=new THREE.BufferGeometry();const n=(NU+1)*2*2;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
  const idx=[];for(let sd=0;sd<2;sd++)for(let k=0;k<NU;k++){const o=sd*(NU+1)*2+k*2;if(sd)idx.push(o,o+2,o+1,o+1,o+2,o+3);else idx.push(o,o+1,o+2,o+1,o+3,o+2)}g.setIndex(idx);
  const m=mesh(g,mats(i),0,0,0,parent);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;rows.push(m)}
 const dg=new THREE.BufferGeometry();const dn=(NU+1)*2;dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(dn*3),3));dg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(dn*2),2));
 const di=[];for(let k=0;k<NU;k++){const o=k*2;di.push(o,o+1,o+2,o+1,o+3,o+2)}dg.setIndex(di);const deck=mesh(dg,M.deck,0,0,0,parent);deck.receiveShadow=true;deck.frustumCulled=false;
 const keel=mesh(new THREE.BoxGeometry(1,1,1),M.woodD,0,0,0,parent);keel.castShadow=true;
 return {rows,deck,keel,n:nRows}}
function updHull(H,P,rowsK,deckK,keelK){const N=H.n;
 for(let i=0;i<N;i++){const m=H.rows[i],r=cl(rowsK-i);m.visible=r>.001;if(!m.visible)continue;const pos=m.geometry.attributes.position,uv=m.geometry.attributes.uv;
  const v0=i/N,v1=(i+1)/N;let q=0;for(let sd=0;sd<2;sd++){const side=sd?-1:1;for(let k=0;k<=NU;k++){const u=Math.min(k/NU,r);for(const v of[v0,v1]){hp(u,v,side,P,_h);pos.setXYZ(q,_h.x,_h.y,_h.z);uv.setXY(q,_h.x/1.6,v*N*.5);q++}}}
  pos.needsUpdate=true;uv.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()}
 const d=H.deck;d.visible=deckK>.001;if(d.visible){const pos=d.geometry.attributes.position,uv=d.geometry.attributes.uv;let q=0;
  for(let k=0;k<=NU;k++){const u=Math.min(k/NU,deckK);const s=u*2-1;const gun=P.gun+P.sheer*s*s;const keel=P.keel+(gun-P.keel)*.5*Math.pow(Math.abs(s),3);const v=cl((P.deck+P.sheer*s*s*.6-keel)/(gun-keel),0,1);
   hp(u,v,1,P,_h);const y=lerp(keel,gun,v);for(const sd of[1,-1]){pos.setXYZ(q,_h.x,y,sd*_h.z*.98);uv.setXY(q,_h.x/3,sd*_h.z/3);q++}}pos.needsUpdate=true;uv.needsUpdate=true;d.geometry.computeVertexNormals();d.geometry.computeBoundingSphere()}
 const k=H.keel;k.visible=keelK>.01;if(k.visible){const dep=.18+.32*P.B/2.6;k.scale.set(P.L*.82,dep*keelK,.12);k.position.set(P.L*.02,P.keel-dep*keelK/2+.02,0)}}
// a mast with up to 3 tiers of square sails; returns object for updates
function makeMast(parent,mat=M.sail){const g=grp(0,0,0,parent);const pole=mesh(CYL,M.mast,0,0,0,g);pole.castShadow=true;const yards=[],sails=[];
 for(let i=0;i<3;i++){const y=mesh(CYL,M.mast,0,0,0,g);y.rotation.x=Math.PI/2;yards.push(y);const sg=new THREE.PlaneGeometry(1,1,6,6);const s=mesh(sg,mat,0,0,0,g);s.castShadow=true;s.userData.base=Float32Array.from(sg.attributes.position.array);sails.push(s)}
 const nest=grp(0,0,0,g);{const c=mesh(new THREE.CylinderGeometry(.55,.45,.5,16,1,true),M.wood,0,.25,0,nest);c.material=toon({color:0x9a6a3e,side:DS});mesh(new THREE.CylinderGeometry(.5,.5,.06,16),M.woodD,0,0,0,nest)}shadowAll(nest);
 return {g,pole,yards,sails,nest}}
function billow(s,w,h,fill,t,ph=0){const p=s.geometry.attributes.position,b=s.userData.base;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];const f=Math.cos(x*Math.PI)*Math.cos(y*Math.PI*.9);p.setXYZ(i,x,y,f*fill*(.35+.03*Math.sin(t*5+ph+y*3)))}p.needsUpdate=true;s.geometry.computeVertexNormals();s.scale.set(w,h,Math.max(w,h)*.5)}
// mast state: H height, tiers 0..3, base sail width W
function updMast(m,x,y0,Hm,tiers,W,t,ph=0,nestK=0){m.g.position.set(x,y0,0);m.pole.scale.set(.07+Hm*.008,Hm*1.1,.07+Hm*.008);
 for(let i=0;i<3;i++){const k=cl(tiers-i);const sh=Hm*.27,yy=Hm*.2+i*sh*1.02+sh;const w=W*(1-i*.2);m.yards[i].visible=k>.01;m.sails[i].visible=k>.01;
  m.yards[i].scale.set(.04,w*1.1*eback(k),.04);m.yards[i].position.set(0,yy,-w*1.1*eback(k)/2);
  if(k>.01){m.sails[i].position.set(.05,yy-sh*.5*k,0);m.sails[i].rotation.y=Math.PI/2;billow(m.sails[i],w,sh*k*.98,.6*k,t,ph+i)}}
 m.nest.visible=nestK>.01;m.nest.position.y=Hm*.9;m.nest.scale.setScalar(eback(nestK))}

// ============ THE HERO SHIP ============
const HH=makeHull(SHIP,8,i=>i==6?M.stripe:i%2?M.hull2:M.hull);
const logs=[];for(let i=0;i<7;i++){const g=grp(0,0,0,SHIP);const c=mesh(new THREE.CylinderGeometry(.16,.16,3,14),M.log,0,0,0,g);c.rotation.z=Math.PI/2;for(const x of[-1.5,1.5]){const e=mesh(new THREE.CircleGeometry(.16,14),M.logEnd,x,0,0,g);e.rotation.y=x>0?Math.PI/2:-Math.PI/2}shadowAll(g);logs.push(g)}
const ropes=[-1.05,1.05].map(x=>{const r=mesh(new THREE.BoxGeometry(.09,.34,1),M.rope,x,0,0,SHIP);return r});
const rails=[0,1,2,3].map(i=>{const b=box(1,1,1,M.woodL,0,0,0,SHIP);b.castShadow=true;return b});
const mast1=makeMast(SHIP),mast2=makeMast(SHIP);
const shirt=mesh(new THREE.PlaneGeometry(1,1,6,6),M.shirtSail,0,0,0,SHIP);shirt.userData.base=Float32Array.from(shirt.geometry.attributes.position.array);shirt.castShadow=true;
const oar=grp(0,0,0,SHIP);{const s=mesh(CYL,M.woodL,0,0,0,oar);s.scale.set(.045,2.4,.045);s.rotation.z=Math.PI/2+.45;const bl=box(.06,.7,.28,M.woodL,0,0,0,oar);bl.position.set(-2.1,-.95,0);bl.rotation.z=.45;shadowAll(oar)}
const rudder=box(.1,1,.6,M.woodD,0,0,0,SHIP);rudder.castShadow=true;
const cabin=grp(0,0,0,SHIP);{box(1,1,1,M.wood,0,.5,0,cabin);const rf=box(1.15,.12,1.15,M.woodD,0,1.04,0,cabin);const dr=mesh(new THREE.PlaneGeometry(.32,.6),M.port,.505,.32,0,cabin);dr.rotation.y=Math.PI/2;
 for(const z of[-.32,.32]){const w=mesh(new THREE.PlaneGeometry(.18,.16),M.win,.505,.66,z,cabin);w.rotation.y=Math.PI/2}shadowAll(cabin)}
const bowsprit=mesh(CYL,M.mast,0,0,0,SHIP);bowsprit.castShadow=true;
const jibG=new THREE.BufferGeometry();jibG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));jibG.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,0,1]),2));const jib=mesh(jibG,M.sail,0,0,0,SHIP);jib.castShadow=true;jib.frustumCulled=false;
const shrouds=[];for(let i=0;i<8;i++){const r=mesh(CYL,M.ropeD,0,0,0,SHIP);shrouds.push(r)}
const ports=[],guns=[];for(let i=0;i<8;i++){const p=mesh(new THREE.PlaneGeometry(.34,.3),M.port,0,0,0,SHIP);ports.push(p);const g=grp(0,0,0,SHIP);const b=mesh(new THREE.CylinderGeometry(.075,.1,.9,12),M.iron,0,0,0,g);b.rotation.x=Math.PI/2;b.position.z=.2;mesh(new THREE.TorusGeometry(.1,.03,6,12),M.iron,0,0,.64,g);shadowAll(g);guns.push(g)}
const holeM=mesh(new THREE.CircleGeometry(.22,10),M.hole,0,0,0,SHIP);const patch=box(.75,.42,.06,M.woodL,0,0,0,SHIP);patch.castShadow=true;
const flag=mesh(new THREE.PlaneGeometry(1.3,.8,8,4),M.flag,0,0,0,SHIP);flag.userData.base=Float32Array.from(flag.geometry.attributes.position.array);
const anchor=grp(0,0,0,SF);{mesh(CYL,M.iron,0,-.7,0,anchor).scale.set(.06,1.4,.06);const a=mesh(new THREE.TorusGeometry(.45,.07,8,20,Math.PI),M.iron,0,-.7,0,anchor);a.rotation.z=Math.PI;const s=box(.7,.08,.08,M.iron,0,.55,0,anchor);
 for(const x of[-.45,.45]){const f=mesh(CONE,M.iron,x,-.7,0,anchor);f.scale.set(.1,.25,.04)}const r=mesh(new THREE.TorusGeometry(.12,.035,6,12),M.iron,0,.8,0,anchor);shadowAll(anchor)}
const chainP=new THREE.InstancedMesh(new THREE.TorusGeometry(.07,.022,5,10),M.iron,60);chainP.frustumCulled=false;SF.add(chainP);

// ============ PEOPLE (big readable eyes: sclera, iris, pupil, 2 highlights, blinking lids) ============
function tricorneGeo(){const g=new THREE.CylinderGeometry(.26,.26,.035,48,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x);const c=Math.pow(Math.max(0,Math.cos(3*a)),2);p.setXYZ(i,x*(1+.12*c),p.getY(i)+.09*c*Math.hypot(x,z)/.26,z*(1+.12*c))}g.computeVertexNormals();return g}
const TRI=tricorneGeo();
function makePerson(o){const r=grp();const mk=c=>toon({color:c});const skin=mk(o.skin),shirtM=o.shirtMap?toon({map:o.shirtMap,color:o.shirt}):mk(o.shirt),pants=mk(o.pants),boot=mk(0x2a2220),hair=mk(o.hair||0x2a1a12);
 const P={r};P.torso=mesh(SPH,shirtM,0,0,0,r);P.belly=mesh(SPHs,o.vest?mk(o.vest):shirtM,0,0,0,r);P.belt=mesh(new THREE.CylinderGeometry(1,1,1,16),mk(0x2a1c14),0,0,0,r);
 if(o.coat){P.skirt=mesh(new THREE.CylinderGeometry(.2,.27,.42,14,1,true),toon({color:o.shirt,side:DS}),0,0,0,r)}
 P.head=grp(0,0,0,r);const hd=mesh(SPH,skin,0,0,0,P.head);hd.scale.set(.15,.16,.15);mesh(SPHs,skin,0,-.01,.15,P.head).scale.set(.035,.04,.04);
 for(const s of[-1,1]){mesh(SPHs,skin,s*.148,0,0,P.head).scale.set(.03,.045,.03)}
 P.eyes=[-1,1].map(s=>makeEye(P.head,s*.058,.035,.118,.04,s*.2,basic({color:o.iris||0x3a6aa0}),skin));
 P.brows=[-1,1].map(s=>{const b=box(.06,.016,.02,hair,s*.06,.09,.14,P.head);b.rotation.z=-s*.12;return b});
 P.mouth=mesh(SPHs,M.hole,0,-.075,.135,P.head);P.mouth.scale.set(.045,.012,.02);
 if(o.beard){const b=mesh(SPH,hair,0,-.1,.06,P.head);b.scale.set(.13,.11,.11);const mu=mesh(SPHs,hair,0,-.045,.15,P.head);mu.scale.set(.07,.018,.025)}
 if(o.hat=='tri'){const h=grp(0,.1,0,P.head);mesh(TRI,mk(0x1c1a20),0,0,0,h);const cr=mesh(SPH,mk(0x1c1a20),0,.03,0,h);cr.scale.set(.15,.11,.15);const tr=mesh(new THREE.TorusGeometry(.27,.012,4,48),M.brass,0,.02,0,h);tr.rotation.x=Math.PI/2;tr.scale.set(1,1,1)}
 else if(o.hat=='band'){const b=mesh(SPH,mk(o.band),0,.04,-.005,P.head);b.scale.set(.158,.13,.158);const k=mesh(SPHs,mk(o.band),0,.03,-.16,P.head);k.scale.set(.04,.04,.03)}
 else{const hr=mesh(SPH,hair,0,.045,-.02,P.head);hr.scale.set(.155,.12,.15)}
 P.arm=[0,1].map(()=>({u:mesh(CYL,shirtM,0,0,0,r),l:mesh(CYL,o.coat?shirtM:skin,0,0,0,r),h:mesh(SPHs,skin,0,0,0,r)}));
 P.leg=[0,1].map(()=>({u:mesh(CYL,pants,0,0,0,r),l:mesh(CYL,o.coat?boot:pants,0,0,0,r),f:mesh(SPHs,boot,0,0,0,r)}));
 P.props={};shadowAll(r);P.blinkPh=o.ph||0;return P}
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_d=new THREE.Vector3(),_n=new THREE.Vector3(),_k=new THREE.Vector3();
function ik(S,T,a,b,pole,out){_d.subVectors(T,S);let d=_d.length();d=cl(d,.02,a+b-.002);_d.normalize();const ca=(a*a+d*d-b*b)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
 _n.copy(pole).addScaledVector(_d,-pole.dot(_d)).normalize();return out.copy(S).addScaledVector(_d,a*ca).addScaledVector(_n,a*sa)}
// pose: {hip,lean,side,hand:[[x,y,z],[x,y,z]],foot:[[x,y,z],[x,y,z]],hy,hp,mouth,blink}
function posePerson(Pp,po,t){const hip=po.hip??.88,lean=po.lean??0,side=po.side??0;const q=new THREE.Quaternion().setFromEuler(_e.set(lean,0,side));
 const Hp=V(0,hip,0);const at=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(Hp);
 Pp.torso.position.copy(at(0,.3,0));Pp.torso.quaternion.copy(q);Pp.torso.scale.set(.2,.28,.15);Pp.belly.position.copy(at(0,.24,.06));Pp.belly.quaternion.copy(q);Pp.belly.scale.set(.15,.2,.1);
 Pp.belt.position.copy(at(0,.08,0));Pp.belt.quaternion.copy(q);Pp.belt.scale.set(.19,.05,.145);if(Pp.skirt){Pp.skirt.position.copy(at(0,-.08,0));Pp.skirt.quaternion.copy(q)}
 Pp.head.position.copy(at(0,.69,0));Pp.head.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(_e.set(po.hp||0,po.hy||0,0)));
 const hand=po.hand||[[-.25,.85,.05],[.25,.85,.05]],foot=po.foot||[[-.11,0,.02],[.11,0,.02]];
 for(let s=0;s<2;s++){const sx=s?1:-1,A=Pp.arm[s];const Sh=at(sx*.21,.5,0);const T=V(...hand[s]);const el=ik(Sh,T,.3,.29,V(sx*.7,-.6,-.6),new THREE.Vector3());
  setSeg(A.u,Sh,el,.058);setSeg(A.l,el,T,.052);A.h.position.copy(T);A.h.scale.setScalar(.058);
  const L=Pp.leg[s];const Hj=at(sx*.1,0,0);const F=V(...foot[s]);const kn=ik(Hj,F,.44,.43,V(0,.1,1),new THREE.Vector3());setSeg(L.u,Hj,kn,.08);setSeg(L.l,kn,F,.07);L.f.position.set(F.x,F.y+.04,F.z+.05);L.f.scale.set(.075,.06,.13)}
 const bk=po.blink??Math.max(bump((t+Pp.blinkPh)%3.3,3.05,3.3),0);for(const e of Pp.eyes)setLid(e.userData.lid,e.userData.s,bk);
 Pp.mouth.scale.set(.045,.012+.03*(po.mouth||0),.02);
 for(const k in Pp.props){const pr_=Pp.props[k];pr_.visible=po.prop==k||(po.prop2==k)}
 if(po.prop){const p=Pp.props[po.prop];if(p){const s=po.propHand??1;const T=V(...hand[s]);p.position.copy(T);const A=Pp.arm[s];const dir=T.clone().sub(A.l.position).normalize();p.quaternion.setFromUnitVectors(V(0,1,0),dir);if(po.propRot)p.rotateY(po.propRot)}}}
function addProp(Pp,name,build){const g=grp(0,0,0,Pp.r);build(g);g.visible=false;shadowAll(g);Pp.props[name]=g;return g}
const propSpy=g=>{const a=mesh(new THREE.CylinderGeometry(.03,.04,.32,10),M.brass,0,.12,0,g)};
const propHammer=g=>{mesh(CYL,M.woodL,0,-.05,0,g).scale.set(.018,.3,.018);const h=box(.06,.06,.16,M.iron,0,.25,0,g)};
const propSword=g=>{const b=box(.025,.62,.05,M.steel,0,.36,0,g);const gd=mesh(new THREE.TorusGeometry(.05,.012,5,10),M.brass,0,.04,0,g)};
const propBucket=g=>{const b=mesh(new THREE.CylinderGeometry(.13,.1,.22,12,1,true),toon({color:0x9a6a3e,side:DS}),0,.08,.1,g)};
const propCloth=g=>{const c=mesh(new THREE.PlaneGeometry(.5,.4),M.shirtSail,0,.15,0,g)};
const propRammer=g=>{mesh(CYL,M.woodL,0,-.3,0,g).scale.set(.025,1.4,.025);mesh(new THREE.CylinderGeometry(.07,.07,.14,10),M.woodD,0,1.12,0,g)};
const propTorch=g=>{mesh(CYL,M.woodL,0,-.1,0,g).scale.set(.015,.4,.015);mesh(SPHs,M.fire,0,.32,0,g).scale.setScalar(.04)};
const propPlank=g=>{box(.6,.06,.3,M.woodL,0,.1,.05,g)};

const CAP=makePerson({skin:0xe9b48c,shirt:0xb3262e,pants:0x2e2a3a,coat:1,vest:0xf2ead8,hat:'tri',beard:1,hair:0x231610,iris:0x2f6db0,ph:.4});
addProp(CAP,'spy',propSpy);addProp(CAP,'hammer',propHammer);addProp(CAP,'sword',propSword);addProp(CAP,'bucket',propBucket);addProp(CAP,'cloth',propCloth);
const SAIL=[{skin:0xd99a6e,shirt:0xffffff,shirtMap:stripeTex,pants:0x8a6a48,hat:'band',band:0xc8323a,iris:0x5a3a1a,ph:1.1},
 {skin:0xf0c7a0,shirt:0xffffff,shirtMap:stripeTex,pants:0x2f4f6f,hat:'none',hair:0xd08a3a,beard:1,iris:0x3a8a4a,ph:2.0},
 {skin:0x9a6a48,shirt:0xe8dcc0,pants:0x5a4a3a,hat:'band',band:0x2f6fbf,iris:0x2a1a10,ph:2.7}].map(o=>{const p=makePerson(o);SHIP.add(p.r);return p});
SHIP.add(CAP.r);
SAIL.forEach(p=>{addProp(p,'hammer',propHammer);addProp(p,'spy',propSpy)});
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));S.add(this.m);this.k=0}
 begin(){this.k=0}put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}

// ============ SHARK ============
const shark=grp(0,0,0,SF);const shB=grp(0,0,0,shark);
{const b=mesh(SPH,M.sharkT,0,0,0,shB);b.scale.set(1.25,.36,.38);const be=mesh(SPH,M.sharkB,.1,-.1,0,shB);be.scale.set(1.1,.26,.3);
 const df=mesh(CONE,M.sharkT,-.05,.25,0,shB);df.scale.set(.32,.62,.06);df.rotation.z=.35;
 for(const s of[-1,1]){const pf=mesh(CONE,M.sharkT,.35,-.15,s*.3,shB);pf.scale.set(.22,.5,.05);pf.rotation.set(s*1.2,0,1.9)}
 const mouth=mesh(SPHs,M.gum,1.0,-.12,0,shB);mouth.scale.set(.18,.07,.22);for(let i=0;i<8;i++){const a=(i/7-.5)*2.2;const th=mesh(CONE,M.tooth,1.0+Math.cos(a)*.15,-.09,Math.sin(a)*.2,shB);th.scale.set(.025,.06,.025);th.rotation.x=Math.PI}
 for(const s of[-1,1])makeEye(shB,.82,.06,s*.2,.055,s*Math.PI/2.4-s*.0,basic({color:0x111111}),M.sharkT)}
const shTail=grp(-1.15,0,0,shB);{const u=mesh(CONE,M.sharkT,0,0,0,shTail);u.scale.set(.25,.6,.05);u.rotation.z=2.1;const l=mesh(CONE,M.sharkT,0,0,0,shTail);l.scale.set(.2,.4,.05);l.rotation.z=1.1}
shadowAll(shark);shark.scale.setScalar(1.25);

// ============ OTHER SHIPS (static hull from the same builder) ============
function bigShip(hm,sm,L,B,nm,col){const g=grp(0,0,0);const h=makeHull(g,8,i=>i==6?sm:hm);const P={L,B,gun:1.7,keel:-1.6,sheer:.5,bow:1,deck:1.25};updHull(h,P,8,1,1);
 const masts=[];for(let i=0;i<nm;i++){const m=makeMast(g,M.sail);masts.push(m)}const cab=box(L*.18,1,B*.7,hm,-L*.36,1.75,0,g);cab.castShadow=true;
 const bs=mesh(CYL,M.mast,0,0,0,g);setSeg(bs,V(L*.5,1.9,0),V(L*.5+L*.22,3.0,0),.09);return {g,h,P,masts}}
const merch=bigShip(M.mHull,M.mStripe,10,3.4,2);S.add(merch.g);
const chests=[];for(let i=0;i<3;i++){const c=box(.6,.45,.42,M.wood,(i-1)*1.2,1.5,.3*(i%2),merch.g);const lid=box(.62,.08,.44,M.gold,0,.26,0,c);chests.push(c)}
const friga=bigShip(M.fHull,M.fStripe,16,4.6,3);S.add(friga.g);
const fPorts=[];for(let side of[1,-1])for(let i=0;i<7;i++){const x=(i-3)*1.7;const u=cl(.5+x/16);const v=.72;hp(u,v,side,friga.P,_h);const p=mesh(new THREE.PlaneGeometry(.4,.34),M.port,_h.x,_h.y,_h.z+side*.02,friga.g);p.rotation.y=side>0?0:Math.PI;
 const b=mesh(new THREE.CylinderGeometry(.08,.1,.7,10),M.iron,_h.x,_h.y,_h.z+side*.25,friga.g);b.rotation.x=Math.PI/2;fPorts.push({p,side,x:_h.x,y:_h.y,z:_h.z})}
const fFlag=mesh(new THREE.PlaneGeometry(1.4,.9),M.redFlag,0,0,0,friga.g);
const mFlag=mesh(new THREE.PlaneGeometry(1.1,.7),toon({color:0x3a7fd0,side:DS}),0,0,0,merch.g);

// ============ CUTAWAY SETS (far below the sea) ============
const UY=-600;const CUT=grp(0,UY,0);
// gun deck
const gunDeck=grp(0,0,0,CUT);{plane(8,6,M.deck,0,0,0,3,gunDeck);const wall=box(8,2.6,.2,M.wood,0,1.3,-1.6,gunDeck);const op=box(.8,.7,.25,M.port,0,.9,-1.55,gunDeck);const sky_=mesh(new THREE.PlaneGeometry(.66,.56),basic({color:0xbfe6ff}),0,.9,-1.42,gunDeck);
 const ceil=box(8,.2,6,M.woodD,0,2.6,0,gunDeck);for(let i=0;i<5;i++)box(.18,.22,6,M.woodD,(i-2)*1.6,2.45,0,gunDeck);box(.25,2.6,.25,M.woodD,-2.2,1.3,-1.3,gunDeck);box(.25,2.6,.25,M.woodD,2.2,1.3,-1.3,gunDeck);
 const ball=mesh(SPHs,M.iron,-1.3,.12,.6,gunDeck);ball.scale.setScalar(.12);const ball2=mesh(SPHs,M.iron,-1.5,.12,.75,gunDeck);ball2.scale.setScalar(.12);const lamp=mesh(SPHs,M.lamp,1.6,2.0,-1.3,gunDeck);lamp.scale.setScalar(.09)}
const cannon=grp(0,0,0,gunDeck);const carriage=box(.7,.35,1.1,M.woodD,0,.3,0,cannon);for(const x of[-.38,.38])for(const z of[-.35,.4]){const w=mesh(new THREE.CylinderGeometry(.14,.14,.08,12),M.wood,x,.14,z,cannon);w.rotation.z=Math.PI/2}
const barrel=grp(0,.62,0,cannon);{const b=mesh(new THREE.CylinderGeometry(.11,.17,1.5,16),M.iron,0,0,0,barrel);b.rotation.x=Math.PI/2;mesh(SPHs,M.iron,0,0,.78,barrel).scale.setScalar(.16);const mz=mesh(new THREE.TorusGeometry(.12,.035,6,14),M.iron,0,0,-.75,barrel)}
shadowAll(cannon);
const powder=mesh(new THREE.CylinderGeometry(.1,.1,.26,12),M.powder,0,0,0,gunDeck);powder.rotation.x=Math.PI/2;const cball=mesh(SPHs,M.iron,0,0,0,gunDeck);cball.scale.setScalar(.1);
const GUN=makePerson(SAIL[0].opts||{skin:0xd99a6e,shirt:0xffffff,shirtMap:stripeTex,pants:0x8a6a48,hat:'band',band:0xc8323a,iris:0x5a3a1a,ph:1.3});gunDeck.add(GUN.r);addProp(GUN,'rammer',propRammer);addProp(GUN,'torch',propTorch);
// hold
const hold=grp(30,0,0,CUT);{const hm=toon({map:plankTex,color:0x7a4e2c,side:DS});plankTex.repeat.set(1,1);
 const bw=mesh(new THREE.PlaneGeometry(9,3.6),hm,0,1.4,-2.62,hold);const lw=mesh(new THREE.PlaneGeometry(6,3.6),hm,-4.4,1.4,0,hold);lw.rotation.y=Math.PI/2;const rw=mesh(new THREE.PlaneGeometry(6,3.6),hm,4.4,1.4,0,hold);rw.rotation.y=-Math.PI/2;
 const cl_=box(9,.2,6,M.woodD,0,3.2,0,hold);for(let i=0;i<5;i++)box(.2,.25,6,M.woodD,(i-2)*1.8,3.0,0,hold);for(let i=0;i<5;i++)box(.18,3.6,.18,M.woodD,(i-2)*1.8+.9,1.4,-2.5,hold);
 plane(9,6,M.woodD,0,-.4,0,3,hold);for(let i=0;i<4;i++){const b=grp(-3.6+i*.75,0,1.4-(i%2)*.5,hold);mesh(new THREE.CylinderGeometry(.3,.3,.8,12),M.wood,0,.0,0,b)}const lamp=mesh(SPHs,M.lamp,1.0,2.6,-1.6,hold);lamp.scale.setScalar(.1)}
const holeIn=mesh(new THREE.CircleGeometry(.24,10),basic({color:0x8fd8ff}),.8,.5,-2.6,hold);
const holdWater=plane(9,5.6,M.water2,0,-.3,0,4,hold);
const pump=grp(-1.2,-.3,-1.0,hold);{mesh(CYL,M.woodD,0,0,0,pump).scale.set(.12,1.3,.12);}const pumpLever=grp(0,1.25,0,pump);{const l=mesh(CYL,M.woodL,0,0,0,pumpLever);l.scale.set(.04,1.1,.04);l.rotation.z=Math.PI/2}
const pumpOut=mesh(CYL,M.woodD,0,1.0,0,pump);pumpOut.scale.set(.06,.5,.06);pumpOut.rotation.z=-1.2;
const PUMPER=makePerson({skin:0xf0c7a0,shirt:0xffffff,shirtMap:stripeTex,pants:0x2f4f6f,hat:'none',hair:0xd08a3a,beard:1,iris:0x3a8a4a,ph:2.0});hold.add(PUMPER.r);
const CARP=makePerson({skin:0x9a6a48,shirt:0xe8dcc0,pants:0x5a4a3a,hat:'band',band:0x2f6fbf,iris:0x2a1a10,ph:2.7});hold.add(CARP.r);addProp(CARP,'hammer',propHammer);addProp(CARP,'plank',propPlank);
const holdPatch=box(.7,.5,.06,M.woodL,.8,.5,-2.55,hold);

// ---------- fx pools ----------
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),1400,true);
const drops=new Inst(new THREE.SphereGeometry(1,8,6),M.drop,600);
const chips=new Inst(new THREE.BoxGeometry(1,.35,.6),M.woodL,200);
const rings=new Inst(new THREE.TorusGeometry(1,.02,4,40).rotateX(Math.PI/2),M.foamB,80);
const rain=new Inst(new THREE.BoxGeometry(.012,.5,.012),M.rain,700);
const balls=new Inst(new THREE.SphereGeometry(.11,10,8),M.iron,20);
const sparks=new Inst(new THREE.SphereGeometry(1,6,4),M.spark,80);
const puff=(x,y,z,s,col=0xffffff)=>{if(s>.002)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),col)};
function splash(t,t0,x,y,z,k=1,n=40){const tt=t-t0;if(tt<0||tt>1.6)return;for(let i=0;i<n;i++){const a=hash(i*3+t0)*6.28,v=(1.2+hash(i*5+t0)*2.2)*k,up=(2+hash(i*7+t0)*3.5)*k;const px=x+Math.cos(a)*v*.35*tt,pz=z+Math.sin(a)*v*.35*tt,py=y+up*tt-4.9*tt*tt;if(py<y-.05)continue;
  puff(px,py,pz,(.05+.06*hash(i*11))*k*(1-tt/1.6),0xffffff)}for(let i=0;i<3;i++){const r=(.2+tt*(1.4+i*.5))*k;if(tt-i*.18>0)rings.put(_p.set(x,y+.01,z),Q0,_s.set(r,.5,r))}}
// smoke cloud from a gun muzzle (world coords, direction d)
function smoke(t,t0,x,y,z,dx,dz,k=1){const tt=t-t0;if(tt<0||tt>3)return;for(let i=0;i<14;i++){const h=hash(i*7+t0),sp=(.5+h*1.5)*k;const u=1-Math.exp(-tt*2.5);
 const px=x+dx*sp*u*1.6+(hash(i*3+t0)-.5)*.6*u,py=y+tt*.35*k+(hash(i*5)-.2)*.4*u,pz=z+dz*sp*u*1.6+(hash(i*9)-.5)*.6*u;puff(px,py,pz,(.18+.25*u+h*.15)*k*(1-pr(tt,2.2,3)),tt<.12?0xffc060:0xece8e0)}}
function splinters(t,t0,x,y,z,nx,nz,k=1){const tt=t-t0;if(tt<0||tt>1.2)return;for(let i=0;i<22;i++){const a=(hash(i*3+t0)-.5)*2.4,v=(1.5+hash(i*5)*3)*k;const px=x+(nx*Math.cos(a)-nz*Math.sin(a))*v*tt,pz=z+(nz*Math.cos(a)+nx*Math.sin(a))*v*tt,py=y+(1+hash(i*7)*3)*tt-4.9*tt*tt;
 _q.setFromEuler(_e.set(tt*9*hash(i),tt*7,i));chips.put(_p.set(px,py,pz),_q,_s.set(.12*k,.12*k,.12*k))}}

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
const ENV={day:{top:0x4fa3e0,bot:0xe9f2f0,fog:[0xd5e8ee,60,420],sun:2.3,hemi:1.15,sd:[-.5,.8,.45],sa:.2,sea:0x2f86a8},
 storm:{top:0x4a5560,bot:0x9aa6a8,fog:[0x7d8a8e,20,140],sun:.9,hemi:1.35,sd:[-.4,.8,.5],sa:0,sea:0x3d6670},
 night:{top:0x0a1430,bot:0x2a3f6e,fog:[0x1d2c52,25,200],sun:.85,hemi:.75,sd:[.4,.7,-.4],sa:.6,sea:0x1f4a6a},
 gold:{top:0x4f8fd6,bot:0xffe2b0,fog:[0xf3dcb4,60,420],sun:2.2,hemi:1.05,sd:[.6,.5,.4],sa:.4,sea:0x2f7fa0},
 sunset:{top:0x3c4f8f,bot:0xffa257,fog:[0xf5a26a,60,420],sun:2.0,hemi:.95,sd:[.85,.25,.35],sa:1,sea:0x3a6f9a},
 hold:{top:0x000000,bot:0x000000,fog:[0x1a120a,6,26],sun:.5,hemi:1.0,sd:[.3,1,.2],sa:0,sea:0x2f86a8},
 gun:{top:0x000000,bot:0x000000,fog:[0x2a1e12,8,30],sun:.9,hemi:1.2,sd:[.2,.5,1],sa:0,sea:0x2f86a8}};
let SUN=V(-.5,.8,.45).normalize();
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;hemi.intensity=e.hemi;SUN=V(...e.sd).normalize();skyU.sunDir.value.copy(SUN);skyU.sunAmt.value=e.sa;
 M.sea.color.set(k=='night'?0x6c86b0:k=='storm'?0x9fb3b8:k=='sunset'?0xffc6a8:0xffffff);
 const ins=k=='hold'||k=='gun';hemi.color.set(ins?0xffd6a0:k=='night'?0x8fa8ff:k=='sunset'?0xffc9a0:0xe0f0ff);hemi.groundColor.set(ins?0x4a3020:k=='night'?0x1a2440:0x7f8f9a);sunL.color.set(k=='sunset'||k=='gold'?0xffc080:k=='night'?0xb8ccff:ins?0xffc880:0xfff1dc)}

// ---------- timeline (from voice timings) ----------
const T_FIN1=4.6,T_RAM1=7.2,T_LOGS=8.3,T_RAILS=9.9,T_RAM2=12.0,T_ROW=13.9,T_RIP=16.45,T_MAST=17.3,T_SAIL=18.25,T_WIND=20.4,T_OAR=23.0,T_TURN=25.0,T_STORM=27.0,T_FLIP=29.2,
 T_PLANK=31.0,T_BOW=33.1,T_KEEL=34.6,T_SPL=36.85,T_DECK=39.3,T_CABIN=41.0,T_DEBRIS=43.3,T_ROPE=44.3,T_HEAVY=46.2,T_LONG=47.5,T_BSP=48.7,T_JIB=49.4,T_NIGHT=51.0,
 T_ANCH=53.45,T_TAUT=54.65,T_DAY2=56.7,T_MUP=58.4,T_NEST=59.6,T_MERCH=62.0,T_FAST=64.4,T_MAST2=65.6,T_TIER=66.6,T_CATCH=68.0,T_FRIG=69.4,T_PORTS=72.2,T_GUNS=73.6,
 T_CUT1=74.9,T_SHOT=77.0,T_HIT=79.45,T_CUT2=80.3,T_PATCH=83.4,T_BROAD=84.6,T_FLEE=86.0,T_FLAG=87.3,T_PULL=89.2,TOTAL=96.0;
// speed of the ship through the water (m/s)
const SPD=[[0,.25],[18.2,.3],[19.2,2.2],[27,1.6],[36,2.2],[51,1.2],[T_ANCH+.4,1.2],[T_TAUT+.9,0],[T_DAY2,0],[58,2.6],[T_MERCH,3],[T_TIER+1,5.5],[T_FRIG+1,3],[TOTAL,3]];
const spdAt=t=>{for(let i=0;i<SPD.length-1;i++)if(t<SPD[i+1][0]){const u=pr(t,SPD[i][0],SPD[i+1][0]);return lerp(SPD[i][1],SPD[i+1][1],eio(u))}return SPD[SPD.length-1][1]};
const headAt=t=>.7*eio(pr(t,T_TURN,T_TURN+1.6));
function flowAt(t){const f=V(0,0,0);const dt=.05;for(let s=0;s<t;s+=dt){const h=headAt(s),v=spdAt(s)*Math.min(dt,t-s);f.x+=Math.cos(h)*v;f.z-=Math.sin(h)*v}return f}
const waveAt=t=>t<T_STORM?.16:t<T_STORM+1.5?lerp(.16,1.0,eio(pr(t,T_STORM,T_STORM+1.5))):t<37?1.0:t<39.5?lerp(1.0,.3,pr(t,37,39.5)):t<T_NIGHT?.24:t<T_DAY2?.32:t<T_PULL?.26:.2;
// hero ship parameters over time
function shipP(t){const g1=eio(pr(t,T_LONG,T_LONG+1.0)),g2=eio(pr(t,65.0,65.8));
 return {L:lerp(lerp(4.6,7.2,g1),11,g2),B:lerp(lerp(2.6,3.0,g1),3.8,g2),gun:lerp(.66,1.75,g2),keel:lerp(lerp(-.7,-.9,g1),-1.6,g2),sheer:lerp(.22,.45,g2),bow:eback(pr(t,T_BOW,T_BOW+.6)),deck:lerp(.56,1.3,g2)}}
const floorAt=t=>t<40.55?.14:t<65?lerp(.14,.57,eio(pr(t,40.55,40.85))):lerp(.57,1.31,eio(pr(t,65.0,65.8)));
const mastH=t=>t<T_MUP?2.7:t<65?lerp(2.7,6.4,eback(pr(t,T_MUP,T_MUP+1.1))):lerp(6.4,9.6,eio(pr(t,65.0,65.8)));

// ---------- pose library (hand/foot targets are in the person's local frame, +z = facing) ----------
const pst=(t,o={})=>Object.assign({hip:.88+.008*Math.sin(t*2.1),hand:[[-.24,.63,.05+.015*Math.sin(t*1.7)],[.24,.63,.05]]},o);
const sw=(t,f=8)=>Math.abs(Math.sin(t*f));
const POSE={
 stand:(t)=>pst(t),
 hips:(t)=>pst(t,{hand:[[-.3,.82,.02],[.3,.82,.02]]}),
 spy:(t)=>pst(t,{hand:[[-.02,1.47,.38],[.05,1.56,.27]],prop:'spy',hp:-.04}),
 arms:(t)=>pst(t,{hand:[[-.55,1.22,.22],[.55,1.22,.22]],mouth:.5}),
 fist:(t)=>pst(t,{hand:[[-.3,.8,.05],[.22,1.62+.06*Math.sin(t*14),.32]],mouth:.6,lean:.1}),
 lurch:(t)=>pst(t,{hip:.7,lean:.35,side:.2*Math.sin(t*9),hand:[[-.6,1.1+.2*Math.sin(t*11),.2],[.6,1.2-.2*Math.sin(t*11),.15]],foot:[[-.25,0,0],[.25,0,.1]],mouth:.8}),
 lie:(t)=>{const p=t*4.2;return {hip:.24,lean:1.32,hp:-1.05,hand:[[-.22,-.12+.14*Math.sin(p+Math.PI),.62+.18*Math.cos(p+Math.PI)],[.22,-.12+.14*Math.sin(p),.62+.18*Math.cos(p)]],foot:[[-.13,.04,-.82],[.13,.04,-.84]],mouth:.3}},
 hammer:(t)=>({hip:.56,lean:.55,foot:[[-.2,0,.02],[.18,0,.2]],hand:[[-.1,.42,.56],[.14,.46+.24*sw(t,8),.48]],prop:'hammer',hp:.15}),
 tie:(t)=>({hip:.56,lean:.6,foot:[[-.2,0,.02],[.18,0,.2]],hand:[[-.12+.06*Math.sin(t*10),.35,.55],[.12-.06*Math.sin(t*10),.38+.05*Math.sin(t*10),.55]],hp:.15}),
 rope:(t)=>pst(t,{lean:-.08,hand:[[-.07,1.25-.25*Math.sin(t*6),.36],[.07,1.25+.25*Math.sin(t*6),.36]]}),
 wheel:(t)=>pst(t,{hand:[[-.21,1.02-.06*Math.sin(t*1.5),.42],[.21,1.02+.06*Math.sin(t*1.5),.42]]}),
 mast:(t)=>pst(t,{hip:.82,lean:.12,hand:[[-.02,1.22,.3],[.02,1.6,.3]],mouth:.4}),
 bail:(t)=>{const s=(t%1.1)/1.1,u=s<.5?eio(s*2):1-eio((s-.5)*2);return {hip:lerp(.62,.86,u),lean:lerp(.75,.05,u),foot:[[-.2,0,0],[.2,0,.12]],hand:[[-.12,lerp(.25,1.25,u),lerp(.5,.42,u)],[.14,lerp(.28,1.45,u),lerp(.48,.4,u)]],prop:'bucket'}},
 throwR:(t,t0)=>{const u=eio(pr(t,t0-.45,t0));return pst(t,{lean:lerp(-.15,.25,u),hand:[[-.3,1.0,.25],[lerp(.32,.3,u),lerp(1.25,1.65,u),lerp(-.38,.6,u)]],mouth:u>.9?.7:0})},
 pull:(t)=>({hip:.8,lean:-.3,foot:[[-.15,0,.25],[.15,0,-.1]],hand:[[-.06,1.0+.05*Math.sin(t*8),.48],[.06,1.05,.5]],mouth:.5}),
 swordUp:(t)=>pst(t,{hand:[[-.3,.82,.05],[.22,1.98+.04*Math.sin(t*5),.2]],prop:'sword',mouth:.6}),
 swordPt:(t)=>pst(t,{lean:.1,hand:[[-.32,.85,-.05],[.3,1.45,.62]],prop:'sword',mouth:.5}),
 duck:(t)=>({hip:.5,lean:.85,foot:[[-.2,0,.05],[.2,0,.15]],hand:[[-.1,1.12,.5],[.1,1.15,.5]],blink:.85}),
 cheer:(t)=>pst(t,{hip:.88+.04*sw(t,7),hand:[[-.35,1.98+.08*Math.sin(t*9),.08],[.35,1.98+.08*Math.sin(t*9+2),.08]],mouth:.8}),
 cheerSw:(t)=>pst(t,{hip:.88+.03*sw(t,6),hand:[[-.35,1.9+.08*Math.sin(t*8),.08],[.25,2.0+.06*Math.sin(t*8),.2]],prop:'sword',mouth:.8}),
 wave:(t)=>pst(t,{hand:[[-.24,.63,.05],[.36+.08*Math.sin(t*10),1.85,.12]],mouth:.6}),
 lookUp:(t)=>pst(t,{hp:-.65,hand:[[-.3,.82,.02],[.3,.82,.02]]}),
 point:(t)=>pst(t,{hand:[[-.3,.82,.02],[.3,1.5,.62]],mouth:.4}),
 push:(t)=>({hip:.66,lean:.65,foot:[[-.16,0,-.2+.15*Math.sin(t*6)],[.16,0,.1-.15*Math.sin(t*6)]],hand:[[-.2,.78,.62],[.2,.78,.62]]}),
 climb:(t)=>({hip:.88,lean:0,hand:[[-.08,1.6+.2*Math.sin(t*7),.25],[.08,1.6-.2*Math.sin(t*7),.25]],foot:[[-.1,.1+.15*Math.sin(t*7),.15],[.1,.1-.15*Math.sin(t*7),.15]]}),
 pump:(t,y)=>pst(t,{lean:.25,hand:[[-.08,y,.45],[.08,y,.45]]}),
};
function place(Pp,x,y,z,yaw,po,t){Pp.r.position.set(x,y,z);Pp.r.rotation.y=yaw;posePerson(Pp,po,t)}
// world→person-local helper for holding things at ship-local points
function toLocal(Pp,x,y,z){return V(x,y,z).sub(Pp.r.position).applyAxisAngle(UP,-Pp.r.rotation.y)}

// ship's wheel (appears with the cabin)
const wheel=grp(0,0,0,SHIP);{const wr=grp(0,0,0,wheel);wr.rotation.y=Math.PI/2;mesh(new THREE.TorusGeometry(.3,.03,6,20),M.woodD,0,0,0,wr);for(let i=0;i<8;i++){const s=mesh(CYL,M.woodD,0,0,0,wr);s.scale.set(.016,.42,.016);s.rotation.z=i*Math.PI/4}
 const st=box(.12,1,.12,M.woodD,-.08,-.5,0,wheel);wheel.userData.wr=wr;shadowAll(wheel)}

// ---------- update ----------
const ram=(t,t0,a,k=4)=>t>t0?a*Math.exp(-(t-t0)*k)*Math.sin((t-t0)*14):0;
let SPf=null,FL=0,HM=0,BOWX=0;
function capState(t,P,fl){const wx=-P.L/2+(P.L>8?2.6:1.8);
 if(t<2.6)return[0,0,0,t<.4?POSE.hips(t):POSE.spy(t)];
 if(t<T_RAM1-.3)return[0,0,.15,t<4.3?POSE.arms(t):POSE.point(t)];
 if(t<T_LOGS)return[0,0,0,POSE.lurch(t)];
 if(t<T_RAILS+1)return[.2,.55,0,POSE.tie(t)];
 if(t<T_ROW)return[0,.1,.3,t<T_RAM2-.2?POSE.point(t):POSE.fist(t)];
 if(t<T_RIP)return[0,.15,0,POSE.lie(t)];
 if(t<T_MAST+.2)return[-.35,.25,0,t<16.9?pst(t,{hand:[[-.12,1.2,.25],[.12,1.25,.25]],lean:.1}):pst(t,{hand:[[-.05,1.3,.35],[.4,1.5,.3]],prop:'cloth'})];
 if(t<T_WIND)return[-.4,.3,.5,t<T_SAIL+.6?POSE.rope(t):POSE.hips(t)];
 if(t<T_OAR)return[-.2,.3,-.6,POSE.point(t)];
 if(t<T_TURN)return[-1.0,0,-Math.PI/2,POSE.tie(t)];
 if(t<T_STORM){const L=toLocal(CAP,-1.47,.5,0);return[-.95,0,-Math.PI/2,pst(t,{lean:.15,hand:[[L.x-.08,L.y,L.z-.05],[L.x+.08,L.y,L.z-.05]],hy:-.3})]}
 if(t<T_PLANK)return[-.22,0,Math.PI/2,POSE.mast(t)];
 if(t<T_SPL)return[.25,.45,0,POSE.hammer(t)];
 if(t<T_DECK)return[0,.1,0,POSE.bail(t)];
 if(t<T_CABIN)return[0,0,0,POSE.hammer(t)];
 if(t<T_DEBRIS)return[.2,.2,0,POSE.hips(t)];
 if(t<T_ROPE+.05)return[.6,.7,0,POSE.throwR(t,T_ROPE)];
 if(t<T_HEAVY)return[.6,.7,0,POSE.pull(t)];
 if(t<T_NIGHT)return[wx-.45,0,Math.PI/2,POSE.wheel(t)];
 if(t<T_ANCH+.1)return[P.L/2-1.2,.55,.4,POSE.throwR(t,T_ANCH)];
 if(t<T_DAY2)return[P.L/2-1.4,.5,.4,t<T_TAUT-.3?POSE.point(t):POSE.pull(t)];
 if(t<T_MERCH)return[.35,.5,-.3,t<60.8?POSE.lookUp(t):POSE.point(t)];
 if(t<T_MAST2)return[P.L/2-1.3,.2,Math.PI/2,POSE.spy(t)];
 if(t<T_FRIG)return[wx-.45,0,Math.PI/2,POSE.wheel(t)];
 if(t<T_PORTS)return[wx-.45,0,Math.PI/2,Object.assign(POSE.wheel(t),{hy:-1.2})];
 if(t<T_CUT1)return[.3,.6,0,POSE.swordPt(t)];
 if(t<T_HIT-.3)return[.3,.8,0,POSE.spy(t)];
 if(t<T_PATCH)return[.3,.7,0,POSE.duck(t)];
 if(t<T_BROAD)return[.3,.7,0,POSE.swordUp(t)];
 if(t<T_FLEE)return[.3,.7,0,POSE.swordPt(t)];
 if(t<T_FLAG)return[.3,.7,0,POSE.cheerSw(t)];
 if(t<T_PULL)return[P.L*.06-.45,.25,Math.PI/2,POSE.rope(t)];
 return[P.L/2-1.6,.3,.5,t<91?POSE.cheerSw(t):POSE.wave(t)]}
function sailorState(i,t,P,fl){const base=[[P.L*.14,-.55,0],[P.L*.3,.45,.3],[-P.L*.12,.75,-.2]][i];
 if(i==0&&t>=60.2&&t<69.4){const u=eio(pr(t,60.2,61.4));return[P.L*.06-.3,lerp(fl,fl+HM*.9-0.05,u)-fl,0,Math.PI/2,u<1?POSE.climb(t):(t<T_MERCH?POSE.point(t):POSE.spy(t)),1]}
 let po;
 if(t<T_HEAVY+.4)po=POSE.cheer(t);
 else if(t<T_NIGHT)po=i==2?POSE.rope(t):POSE.hammer(t+i);
 else if(t<T_DAY2)po=t>T_TAUT-.2?POSE.pull(t):POSE.point(t);
 else if(t<T_MAST2)po=POSE.lookUp(t);
 else if(t<T_FRIG)po=POSE.rope(t+i);
 else if(t<T_PORTS)po=POSE.point(t);
 else if(t<T_CUT1)po=POSE.push(t+i);
 else if(t<T_HIT-.3)po=POSE.stand(t);
 else if(t<T_PATCH)po=POSE.duck(t+i);
 else if(t<T_FLEE)po=POSE.push(t+i);
 else po=POSE.cheer(t+i*.3);
 return[base[0],base[1],0,base[2],po,0]}

function update(t){T_NOW=t;WAVE_A=waveAt(t);FLOW.copy(flowAt(t));const head=headAt(t);SF.rotation.y=head;
 const P=shipP(t),fl=floorAt(t),Hm=mastH(t);SPf=P;FL=fl;HM=Hm;const hullOn=t>=T_PLANK;
 puffs.begin();drops.begin();chips.begin();rings.begin();rain.begin();balls.begin();sparks.begin();
 const ch=Math.cos(head),shh=Math.sin(head);const wh=(x,z)=>waveH(x*ch+z*shh,-x*shh+z*ch,t);const W2=(x,y,z)=>_w.set(x*ch+z*shh,y,-x*shh+z*ch);
 // ---- hull motion ----
 const Lp=hullOn?P.L*.8:3,Bp=hullOn?P.B:2.1;const hb=wh(Lp/2,0),hs=wh(-Lp/2,0),hpp=wh(0,-Bp/2),hsb=wh(0,Bp/2),h0=wh(0,0);
 let pitch=Math.atan2(hb-hs,Lp)*.85,roll=Math.atan2(hsb-hpp,Bp)*(t>T_KEEL+.6?.4:.85),y=(h0*2+hb+hs)/4;
 y+=-.15*eio(pr(t,T_HEAVY,T_HEAVY+.9))*(1-pr(t,64.5,65.5));
 y+=.4*Math.max(0,ram(t,T_RAM1,1,3))+.06*Math.abs(ram(t,T_RAM2,1,4));roll+=ram(t,T_RAM1,.32,2.5)+ram(t,T_RAM2,.05,4);
 roll+=.75*bump(t,T_FLIP,T_FLIP+1.5)*(t<T_FLIP+1.5?1:0);
 y+=.55*bump(t,T_KEEL+.1,T_KEEL+1.3);roll+=.12*bump(t,T_KEEL+.1,T_KEEL+1.3);
 pitch+=ram(t,T_TAUT,.12,2.2);roll+=ram(t,T_HIT,.1,2)-.05*bump(t,T_BROAD,T_BROAD+1.2);
 SHIP.position.set(0,y,0);SHIP.rotation.set(-roll,0,pitch,'XZY');
 // ---- raft ----
 const raftOn=t<40.9;const nLog=[2,3,4];
 for(let i=0;i<7;i++){const g=logs[i];g.visible=raftOn;if(!raftOn)continue;const z=(i-3)*.3;const extra=!nLog.includes(i);let zz=z,yy=-.02;
  if(extra){const k=[0,1,5,6].indexOf(i),u=pr(t,T_LOGS+k*.38,T_LOGS+k*.38+.45);g.visible=u>0;zz=z+Math.sign(z)*2.5*(1-eio(u));yy=-.02+.25*bump(u,.6,1)}
  g.position.set(0,yy,zz)}
 const rw=lerp(.95,2.1,eio(pr(t,T_LOGS,T_LOGS+1.6)));for(const r of ropes){r.visible=raftOn;r.scale.set(1,1,rw)}
 const rk=eback(pr(t,T_RAILS,T_RAILS+.9));const rh=.3*rk;
 [[0,1.12,3.1,.08],[0,-1.12,3.1,.08],[1.55,0,.08,2.3],[-1.55,0,.08,2.3]].forEach((d,i)=>{const b=rails[i];b.visible=raftOn&&rk>.01;b.scale.set(d[2],Math.max(rh,.001),d[3]);b.position.set(d[0],.14+rh/2,d[1])});
 // ---- hull ----
 updHull(HH,P,t<T_PLANK?0:8*pr(t,T_PLANK,T_PLANK+1.8),pr(t,T_DECK,T_DECK+1.5),eback(pr(t,T_KEEL,T_KEEL+.7)));
 hp(1,1,1,P,_h);BOWX=_h.x;
 // ---- masts & sails ----
 const m1x=hullOn?P.L*.06:.25,mk=eback(pr(t,T_MAST,T_MAST+.8));mast1.g.visible=mk>.01;
 updMast(mast1,m1x,fl,Hm*mk,3*pr(t,T_TIER,T_TIER+1.3),P.B*.95,t,0,pr(t,T_NEST,T_NEST+.9));
 const m2k=eback(pr(t,T_MAST2,T_MAST2+.8));mast2.g.visible=m2k>.01;updMast(mast2,-P.L*.24,fl,Hm*.85*m2k,3*pr(t,T_TIER+.3,T_TIER+1.6),P.B*.9,t,1.7,0);
 const sk=pr(t,T_SAIL,T_SAIL+.5)*(1-pr(t,T_TIER,T_TIER+.5));shirt.visible=sk>.01&&t<T_TIER+.5;if(shirt.visible){const fill=lerp(.1,1,pr(t,T_SAIL+.3,T_SAIL+.9))*(t>T_WIND&&t<T_OAR?1:1);
  shirt.position.set(m1x+.06,fl+Math.min(Hm,2.7)*.62,0);shirt.rotation.y=Math.PI/2;billow(shirt,1.05*sk,.85*sk,fill,t,.5)}
 // shrouds
 const shOn=t>=T_LONG+1;for(let i=0;i<8;i++){const r=shrouds[i];const mi=i>>2,sd=(i&1)?1:-1,fw=(i&2)?.5:-.5;const m=mi?mast2:mast1;const on=shOn&&m.g.visible&&(mi==0||t>T_MAST2+.8);r.visible=on;if(!on)continue;
  const mx=m.g.position.x,mh=(mi?Hm*.85*m2k:Hm*mk)*.92;hp(cl(.5+(mx+fw)/P.L),1,sd,P,_h);setSeg(r,_h.clone(),V(mx,fl+mh,0),.015)}
 // rudder oar / rudder
 const ok=eio(pr(t,T_OAR,T_OAR+1.2));oar.visible=ok>.01&&t<T_PLANK+.8;oar.position.set(-1.47-1.5*(1-ok),.5,0);oar.rotation.set(0,(t>T_TURN&&t<T_TURN+1.8?.45*bump(t,T_TURN,T_TURN+1.8):.06*Math.sin(t*1.3)),0);
 rudder.visible=t>T_PLANK+.8;if(rudder.visible){hp(0,.5,1,P,_h);const rh2=P.gun-P.keel;rudder.scale.set(.1,rh2*.85,P.B*.22);rudder.position.set(-P.L/2-P.B*.1,P.keel+rh2*.45,0)}
 // cabin + wheel
 const ck=eback(pr(t,T_CABIN,T_CABIN+1.2));cabin.visible=ck>.01;if(cabin.visible){const cs=P.L>8?1.5:1;cabin.scale.set(1.2*cs,1.0*cs*ck,P.B*.55);cabin.position.set(-P.L/2+.75*cs+.15,fl-.02,0)}
 const wk=eback(pr(t,T_CABIN+.6,T_CABIN+1.3));wheel.visible=wk>.01;wheel.position.set(-P.L/2+(P.L>8?2.6:1.8),fl+.95,0);wheel.scale.setScalar(wk);wheel.userData.wr.rotation.x=.4*Math.sin(t*1.5);
 // bowsprit + jib
 const bk=eio(pr(t,T_BSP,T_BSP+.6));bowsprit.visible=bk>.01;const tip=V(BOWX+P.L*.2*bk,P.gun+P.sheer+.8*bk,0);if(bowsprit.visible)setSeg(bowsprit,V(BOWX-.6,P.gun+P.sheer-.05,0),tip,.06);
 const jk=eback(pr(t,T_JIB,T_JIB+1.0));jib.visible=jk>.01&&bk>.5;if(jib.visible){const a=tip,b=V(m1x+.08,fl+Math.min(Hm,6)*.78,0),c=V(m1x+.6,fl+.9,0);const bb=a.clone().lerp(b,jk),cc=a.clone().lerp(c,jk);const pa=jibG.attributes.position;
  const bel=Math.sin(t*3)*.03+.25*jk;pa.setXYZ(0,a.x,a.y,0);pa.setXYZ(1,bb.x,bb.y,0);pa.setXYZ(2,cc.x,cc.y,bel);pa.needsUpdate=true;jibG.computeVertexNormals()}
 // gunports + cannons (4 per side)
 for(let i=0;i<8;i++){const sd=i<4?1:-1,k=i%4;const u=.5+((k-1.5)*.19);const vP=cl((P.deck-.32-P.keel)/(P.gun-P.keel),.3,.95);hp(u,vP,sd,P,_h);const pk=eback(pr(t,T_PORTS+k*.3+(sd<0?.15:0),T_PORTS+k*.3+.35+(sd<0?.15:0)));
  const p=ports[i];p.visible=pk>.01;p.position.set(_h.x,_h.y,_h.z+sd*.025);p.rotation.y=sd>0?0:Math.PI;p.scale.setScalar(pk);
  const gk=eio(pr(t,T_GUNS+k*.25,T_GUNS+k*.25+.6));const g=guns[i];g.visible=gk>.01;const rec=t>T_BROAD+k*.25&&sd>0?-.35*Math.exp(-(t-T_BROAD-k*.25)*4):0;
  g.position.set(_h.x,_h.y,_h.z+sd*(-.75+.75*gk+rec));g.rotation.y=sd>0?0:Math.PI;
  if(pk>.05&&pk<.95)splinters(t,T_PORTS+k*.3+(sd<0?.15:0),...W2(_h.x,_h.y+y,_h.z).toArray(),0,sd,.5)}
 // hole + patch
 hp(.42,.62,1,P,_h);const holeP=_h.clone();holeM.visible=t>T_HIT&&t<T_PATCH+.6;holeM.position.set(holeP.x,holeP.y,holeP.z+.03);holeM.scale.setScalar(eback(pr(t,T_HIT,T_HIT+.15)));
 const pkk=eback(pr(t,T_PATCH+.2,T_PATCH+.5));patch.visible=pkk>.01;patch.position.set(holeP.x,holeP.y,holeP.z+.05);patch.scale.setScalar(pkk);patch.rotation.z=.12;
 // flag
 const fk=pr(t,T_FLAG,T_FLAG+1.6);flag.visible=t>T_FLAG;if(flag.visible){flag.position.set(m1x-.7,fl+lerp(1.5,Hm*1.1-.2,eio(fk)),0);flag.rotation.y=0;const pa=flag.geometry.attributes.position,b=flag.userData.base;
  for(let i=0;i<pa.count;i++){const x=b[i*3]+.65;pa.setZ(i,Math.sin(x*4-t*8)*.12*x)}pa.needsUpdate=true;flag.geometry.computeVertexNormals()}
 // ---- people ----
 const cs=capState(t,P,fl);CAP.r.visible=true;place(CAP,cs[0],fl,cs[1],cs[2],cs[3],t);
 for(let i=0;i<3;i++){const Sx=SAIL[i];const tj=44.8+i*.42;
  if(t<T_DEBRIS-.3){Sx.r.visible=false;continue}Sx.r.visible=true;
  const st=sailorState(i,t,P,fl);
  if(t<tj+.55){const bp=barrels[i].getWorldPosition(new THREE.Vector3());SHIP.worldToLocal(bp);bp.y+=.3;const tgt=V(st[0],fl,st[1]);const u=pr(t,tj,tj+.55);const p=bp.clone().lerp(tgt,eio(u));p.y+=1.0*Math.sin(u*Math.PI);
   place(Sx,p.x,p.y,p.z,u>0?Math.PI/2*0:-.6+i*.5,u>0?pst(t,{hip:.8,hand:[[-.4,1.5,.2],[.4,1.5,.2]],foot:[[-.15,.15,-.1],[.15,.05,.1]]}):POSE.wave(t+i),t)}
  else place(Sx,st[0],fl+st[2],st[1],st[3],st[4],t);
  if(i==0)Sx.props.spy.visible=st[4].prop=='spy'}
 // ---- debris ----
 debris.visible=t>T_DEBRIS-.4&&t<T_NIGHT;if(debris.visible){const u=pr(t,T_DEBRIS-.4,T_NIGHT);debris.position.set(lerp(5,-9,u),wh(lerp(5,-9,u),3.4)-.12,3.4);barrels.forEach((b,i)=>{b.position.y=.05*Math.sin(t*2+i);b.rotation.x=.1*Math.sin(t*1.5+i)})}
 // rope during rescue
 // ---- rocks + anchor ----
 rocks.visible=t>T_NIGHT-.2&&t<T_DAY2;if(rocks.visible){let d=t<T_TAUT?lerp(11,1.35,eio(pr(t,T_NIGHT,T_TAUT))):1.35-.35*Math.exp(-(t-T_TAUT)*2)*Math.sin((t-T_TAUT)*5)-.2*(1-Math.exp(-(t-T_TAUT)*3));
  rocks.position.set(BOWX+d+2.0,0,0);for(let i=0;i<4;i++){const rp=rocks.children[i*2];W2(rocks.position.x+rp.position.x,0,rp.position.z);puff(_w.x+(hash(i+Math.floor(t*3))-.5),wh(rocks.position.x+rp.position.x,rp.position.z)+.1,_w.z+(hash(i*3+Math.floor(t*3))-.5),.25+.2*sw(t+i,3))}}
 anchor.visible=t>T_ANCH-.05&&t<T_DAY2;chainP.count=0;if(anchor.visible){const u=pr(t,T_ANCH,T_ANCH+.55);const A0=V(BOWX-1.2,P.gun+.2,1.0),A1=V(BOWX-1.0,-.1,3.4);let ap=A0.clone().lerp(A1,u);ap.y+=1.2*Math.sin(u*Math.PI);
  if(u>=1){ap.y=-.1-lerp(0,2.2,eio(pr(t,T_ANCH+.55,T_TAUT)));ap.x=BOWX-1.0-lerp(0,1.8,pr(t,T_ANCH+.55,T_TAUT))}anchor.position.copy(ap);anchor.position.y+=y*0;anchor.rotation.set(t*6*(1-u),0,u>=1?.3:0);
  splash(t,T_ANCH+.55,...W2(A1.x,0,A1.z).toArray(),1.1,40);
  const C0=V(BOWX-1.15,P.gun+y,.9*P.B/2);const tight=pr(t,T_TAUT-.1,T_TAUT+.1);const n=40;for(let i=0;i<n;i++){const s=i/(n-1);const p=C0.clone().lerp(ap,s);p.y-=(1-tight)*1.2*Math.sin(s*Math.PI)*(u>=1?1:0);
   _q.setFromEuler(_e.set(0,i%2?Math.PI/2:0,(i%2?0:Math.PI/2)));_m.compose(p,_q,_s.set(1,1,1));chainP.setMatrixAt(i,_m)}chainP.count=n;chainP.instanceMatrix.needsUpdate=true}
 if(t>T_TAUT&&t<T_TAUT+1){const p=SHIP.localToWorld(V(BOWX-1.15,P.gun,.9*P.B/2));for(let i=0;i<10;i++){const a=t-T_TAUT;sparks.put(_p.set(p.x+(hash(i)-.5)*a*2,p.y+a*(1+hash(i*3))-a*a*3,p.z+hash(i*5)*a*1.5),Q0,_s.setScalar(.03*(1-a)))}}
 // ---- shark ----
 shark.visible=(t>T_FIN1-.4&&t<T_LOGS+.2)||(t>10.6&&t<T_ROW);if(shark.visible){let p,vel=V(1,0,0);const sp=(tt)=>{
   if(tt<6.6){const a=lerp(-1.0,2.3,pr(tt,T_FIN1-.4,6.6)),r=lerp(4.2,2.6,pr(tt,T_FIN1-.4,6.6));return V(Math.cos(a)*r,-.3,Math.sin(a)*r)}
   if(tt<T_RAM1){const u=pr(tt,6.6,T_RAM1);return V(lerp(Math.cos(2.3)*2.6,1.5,u),-.3+.32*eio(u),lerp(Math.sin(2.3)*2.6,1.4,u))}
   if(tt<9){const u=pr(tt,T_RAM1,9);return V(lerp(1.5,-6,u),lerp(.02,-.35,u),lerp(1.4,4,u)+.4*Math.sin(u*9))}
   if(tt<T_RAM2){const u=eio(pr(tt,10.6,T_RAM2));return V(lerp(5.5,2.3,u),-.32,lerp(3.5,.7,u))}
   const u=pr(tt,T_RAM2,T_ROW);return V(2.3+u*5+.3*Math.sin(u*12),-.35-.1*u,.7+u*3)};
  p=sp(t);vel=sp(t+.05).sub(p);shark.position.copy(p);shark.rotation.set(t>T_RAM2&&t<T_ROW?.4*Math.sin((t-T_RAM2)*6)*Math.exp(-(t-T_RAM2)):0,Math.atan2(-vel.z,vel.x),0);shTail.rotation.y=.5*Math.sin(t*10);
  if(Math.abs(p.y)<.45){const fw=SF.localToWorld(V(p.x,0,p.z));ripple(t,fw.x,wh(p.x,p.z),fw.z,1.2,3,.7);for(let i=0;i<4;i++)puff(fw.x-vel.x*i*3,wh(p.x,p.z)+.02,fw.z-vel.z*i*3,.1)}}
 splash(t,T_RAM1,...W2(1.4,.1,1.2).toArray(),1.6,60);splash(t,T_RAM2,...W2(1.8,.1,.7).toArray(),.9,30);
 // ---- other ships ----
 merch.g.visible=t>T_MERCH-.5&&t<T_BROAD;if(merch.g.visible){const x=t<T_FAST?lerp(28,30,pr(t,T_MERCH,T_FAST)):t<T_FAST+1.2?lerp(30,34,pr(t,T_FAST,T_FAST+1.2)):t<T_FRIG?lerp(34,1.5,eio(pr(t,T_FAST+1.2,T_FRIG))):lerp(1.5,-18,pr(t,T_FRIG,T_BROAD));
  const z=-9;const w=wh(x,z);merch.g.position.copy(SF.localToWorld(V(x,w*.8-.1,z)));merch.g.rotation.set(0,head,.04*Math.sin(t*1.1));merch.masts.forEach((m,i)=>updMast(m,(i?-1:1)*2.2,1.25,6.5,3,3.0,t,i*2,0));
  mFlag.position.set(2.2-.7,1.25+6.6,0)}
 friga.g.visible=t>T_FRIG-.4&&t<TOTAL;if(friga.g.visible){let x;
  if(t<T_PORTS)x=lerp(-44,-3,eio(pr(t,T_FRIG-.4,T_PORTS+1.5)));else if(t<T_FLEE)x=lerp(lerp(-44,-3,eio(pr(T_PORTS,T_FRIG-.4,T_PORTS+1.5))),1,pr(t,T_PORTS,T_FLEE));else x=1+12*ei(pr(t,T_FLEE,TOTAL))*3;
  let z=15,ry=0;if(t>T_FLEE){const u=eio(pr(t,T_FLEE,T_FLEE+4));ry=-.9*u;z=15+18*ei(pr(t,T_FLEE,TOTAL))+3*u}
  const w=wh(x,z);friga.g.position.copy(SF.localToWorld(V(x,w*.7-.1,z)));friga.g.rotation.set(0,head+ry,.03*Math.sin(t*.9)+(t>T_BROAD?-.06*bump(t,T_BROAD+.3,T_BROAD+2):0));
  friga.masts.forEach((m,i)=>updMast(m,(1-i)*4.6,1.25,i==1?10.5:9,3,4.0,t,i*1.3,0));fFlag.position.set(-16/2-.2,3.2,0);
  // frigate shot at us
  const fsTime=T_HIT-.55;const muz=SF.localToWorld(V(x+1.0,w+1.4,z-2.4));smoke(t,fsTime,muz.x,muz.y,muz.z,0,-1,1.1);
  if(t>fsTime&&t<T_HIT){const u=pr(t,fsTime,T_HIT);const hw=SHIP.localToWorld(holeP.clone());const p=muz.clone().lerp(hw,u);p.y+=1.5*Math.sin(u*Math.PI);balls.put(p,Q0,_s.setScalar(1.3))}}
 const hw=SHIP.localToWorld(holeP.clone());splinters(t,T_HIT,hw.x,hw.y,hw.z,0,1,1.3);for(let i=0;i<5;i++)smoke(t,T_HIT,hw.x,hw.y,hw.z,0,1,.5);
 // our shots
 const gunW=k=>{const g=guns[k];return SHIP.localToWorld(g.position.clone().add(V(0,0,.65)))};
 if(t>T_SHOT-.2&&t<T_SHOT+2.6){const m=gunW(1);smoke(t,T_SHOT,m.x,m.y,m.z,0,1,1.2);if(t>T_SHOT&&t<T_SHOT+1.15){const u=pr(t,T_SHOT,T_SHOT+1.15);const tg=SF.localToWorld(V(-2,0,12.5));const p=m.clone().lerp(tg,u);p.y+=2.5*Math.sin(u*Math.PI);balls.put(p,Q0,_s.setScalar(1.3));puff(p.x,p.y,p.z,.08,0xdddddd)}
  const tg=SF.localToWorld(V(-2,0,12.5));splash(t,T_SHOT+1.15,tg.x,0,tg.z,1.4,50)}
 for(let k=0;k<4;k++){const t0=T_BROAD+k*.25;if(t>t0-.1&&t<t0+3){const m=gunW(k);smoke(t,t0,m.x,m.y,m.z,0,1,1.5);const fx=friga.g.position;const tg=V(fx.x+(k-1.5)*2.2,fx.y+1.0,fx.z-2.2);
   if(t>t0&&t<t0+.6){const u=pr(t,t0,t0+.6);const p=m.clone().lerp(tg,u);p.y+=.8*Math.sin(u*Math.PI);balls.put(p,Q0,_s.setScalar(1.3))}splinters(t,t0+.6,tg.x,tg.y,tg.z,0,-1,1.2);smoke(t,t0+.6,tg.x,tg.y,tg.z,0,-1,.6)}}
 // ---- wake + bow spray ----
 const sp=spdAt(t);if(sp>.5&&t<T_CUT1+50){for(let i=0;i<26;i++){const ph=((t*sp*.6+i*.37)%9);const sd=i%2?1:-1;const x=-(hullOn?P.L/2:1.6)-ph,z=sd*(Bp*.3+ph*.28);W2(x,0,z);puff(_w.x,wh(x,z)+.02,_w.z,(.12+.06*hash(i))*(1-ph/9)*Math.min(1,sp/2)*(1+P.L/10))}
  for(let i=0;i<10;i++){const a=(t*3+i*.3)%1,sd=i%2?1:-1;const x=BOWX-.2+a*.3,z=sd*(.2+a*.9);W2(x,0,z);puff(_w.x,wh(x,z)+.05+a*.25,_w.z,.12*(1-a)*Math.min(1,sp/2.5)*(1+P.L/12))}}
 // splashes over the raft in the storm / water inside
 if(t>T_FLIP-.6&&t<T_DECK+.3){for(let k=0;k<5;k++){const t0=T_FLIP-.6+k*1.9+hash(k)*.6;splash(t,t0,...W2(.4+(hash(k*3)-.5)*2,.4,(k%2?1:-1)*1.2).toArray(),1.4,40)}}
 if(t>T_SPL&&t<T_DECK+.2){for(let k=0;k<3;k++){const t0=T_SPL+k*.75;const tt=t-t0;if(tt>0&&tt<.9)for(let i=0;i<24;i++){const s=i/24;const px=lerp(-1.5,1.5,hash(i+k*30)),pz=1.6*(k%2?1:-1)*(1-tt*1.2),py=.9+.8*Math.sin(tt*3)-tt*tt*2;W2(px,py+y,pz);puff(_w.x,_w.y,_w.z,.12*(1-tt),0xffffff)}}}
 // ---- rain ----
 if(t>T_STORM&&t<T_DECK+1){for(let i=0;i<700;i++){const hx=(hash(i*3)-.5)*26,hz=(hash(i*7)-.5)*26,f=(t*13+hash(i*11)*20)%20;{const ry=cam.position.y+10-f;if(ry>1.2)rain.put(_p.set(cam.position.x+hx,ry,cam.position.z+hz),Q0,_s.set(1,1,1))}}}
 // ---- cutaways ----
 CUT.visible=(t>=T_CUT1&&t<T_SHOT)||(t>=T_CUT2&&t<T_PATCH);
 if(t>=T_CUT1&&t<T_SHOT){const u1=pr(t,T_CUT1+.1,T_CUT1+.7),u2=pr(t,T_CUT1+.75,T_CUT1+1.2),u3=pr(t,T_CUT1+1.3,T_CUT1+1.6),fire=T_CUT1+1.72;
  const rec=t>fire?-.45*Math.exp(-(t-fire)*3)*Math.min(1,(t-fire)*12):0;cannon.position.set(0,0,rec+(t>fire?0:0));
  const mz=V(0,.62,-.75);powder.visible=u1<1;powder.position.set(0,.62,lerp(1.6,.6,eio(u1)));cball.visible=u2>0&&u2<1;cball.position.set(0,.62,lerp(1.4,.5,eio(u2)));
  const rp=u1<1?lerp(1.9,1.1,eio(u1)):u2<1?lerp(1.9,1.3,eio(u2)):2.2;place(GUN,.55,0,u3>0?.6:1.4,u3>0?-Math.PI/2:Math.PI,u3>0?pst(t,{hand:[[-.25,.7,.1],[-.02,.95,.45]],prop:'torch',lean:.2}):pst(t,{lean:.3,hand:[[-.08,.95,.45],[.08,.95,.38]],prop:'rammer'}),t);
  if(u3<=0){const rm=GUN.props.rammer;rm.visible=true;rm.position.set(.0,.62,0);GUN.r.worldToLocal(rm.position.copy(gunDeck.localToWorld(V(0,.62,rp-1.15+.6))));rm.quaternion.setFromAxisAngle(V(1,0,0),Math.PI/2);rm.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(UP,-GUN.r.rotation.y))}
  if(t>T_CUT1+1.45&&t<fire){const w=gunDeck.localToWorld(V(0,.82,.72));for(let i=0;i<8;i++)sparks.put(_p.set(w.x+(hash(i+Math.floor(t*20))-.5)*.15,w.y+hash(i*3+Math.floor(t*20))*.2,w.z),Q0,_s.setScalar(.025))}
  const mw=gunDeck.localToWorld(V(0,.9,-1.7));smoke(t,fire,mw.x,mw.y,mw.z,0,-1,1.0);const bw=gunDeck.localToWorld(V(0,.62,.0));smoke(t,fire,bw.x,bw.y+.3,bw.z+.8,0,1,.4)}
 if(t>=T_CUT2&&t<T_PATCH){const lev=lerp(-.3,.05,pr(t,T_CUT2,T_CUT2+1.2))-lerp(0,.3,pr(t,T_CUT2+1.2,T_PATCH));holdWater.position.y=lev;
  const ph=t*5;const ly=1.25+.25*Math.sin(ph);pumpLever.rotation.z=.35*Math.sin(ph);const hl=pump.localToWorld(V(-.9,1.25-.9*Math.sin(.35*Math.sin(ph))*-1,0));
  place(PUMPER,-2.3,-.3,-1.0,Math.PI/2,POSE.pump(t,1.05+.3*Math.sin(ph)),t);
  const patched=t>T_CUT2+2.1;holdPatch.visible=patched;holeIn.visible=!patched;
  place(CARP,1.25,-.3,-1.95,Math.PI+.6,t<T_CUT2+1.6?pst(t,{hand:[[-.15,.7,.3],[.25,.85,.35]],prop:'plank',propHand:1}):t<T_CUT2+2.1?pst(t,{hand:[[-.2,.85,.6],[.2,.85,.6]],prop:'plank',propHand:1}):pst(t,{hand:[[-.15,.8,.6],[.15,.75+.25*sw(t,9),.55]],prop:'hammer',lean:.1}),t);
  if(!patched){const hw=hold.localToWorld(V(.8,.5,-2.6));for(let i=0;i<60;i++){const a=((t*2.2+i/60)%1);drops.put(_p.set(hw.x+(hash(i)-.5)*.15,hw.y-a*a*1.2+.05,hw.z+a*1.6),Q0,_s.setScalar(.06+.03*hash(i*3)))}}
  const ow=pump.localToWorld(V(.45,.8,0));for(let i=0;i<20;i++){const a=((t*2+i/20)%1);drops.put(_p.set(ow.x+a*.6,ow.y-a*a*1.5,ow.z),Q0,_s.setScalar(.05))}}
 puffs.end();drops.end();chips.end();rings.end();rain.end();balls.end();sparks.end();
 // ---- sea ----
 const vis=!CUT.visible;sea.visible=vis;SF.visible=vis;merch.g.visible&&=vis;friga.g.visible&&=vis;island.visible=vis&&t<T_STORM+.5;
 return shotAt(t)}
function ripple(t,x,y,z,k=1,n=3,per=.9){for(let i=0;i<n;i++){const a=((t/per+i/n)%1);const r=(.04+a*.5)*k;rings.put(_p.set(x,y+.01,z),Q0,_s.set(r,.3,r))}}

// ---------- shots: camera distance FITTED to frame width (GUIDE «Бобр»): subject ≈ 65% of width ----------
// tg: ship | cap | pt (SF-local point, manual d) | abs (cutaway sets); az/el in degrees in the ship frame (az 0 = starboard broadside, 90 = from the bow)
const SHOTS=[
 {a:0,b:2.6,env:'day',tg:'cap',az:[25,12],el:[10,8],k:[1.25,1.2]},
 {a:2.6,b:6.2,env:'day',tg:'ship',az:[35,50],el:[22,28],k:[.9,1.05]},
 {a:6.2,b:8.1,env:"day",tg:"ship",az:[30,40],el:[24,28],k:[1.2,1.25]},
 {a:8.1,b:11.1,env:'day',tg:'ship',az:[-25,-12],el:[30,26],k:[1.05,1.0]},
 {a:11.1,b:13.9,env:'day',tg:'ship',az:[72,92],el:[22,24],k:[1.35,1.3]},
 {a:13.9,b:16.35,env:'day',tg:'cap',az:[35,45],el:[28,26],k:[1.3,1.3]},
 {a:16.35,b:20.4,env:'day',tg:'ship',az:[40,22],el:[16,12],k:[1,1]},
 {a:20.4,b:23.0,env:'day',tg:'ship',az:[-40,-34],el:[14,12],k:[1.25,1.35]},
 {a:23.0,b:27.0,env:'day',tg:'ship',az:[-140,-118],el:[22,18],k:[1.4,1.45]},
 {a:27.0,b:31.0,env:'storm',tg:'ship',az:[25,40],el:[12,16],k:[1.5,1.4]},
 {a:31.0,b:36.85,env:'storm',tg:'ship',az:[50,72],el:[22,10],k:[1.2,1.35]},
 {a:36.85,b:39.3,env:'storm',tg:'cap',az:[28,22],el:[18,18],k:[1.15,1.15]},
 {a:39.3,b:43.3,env:'day',tg:'ship',az:[-40,-58],el:[28,24],k:[1.15,1.15]},
 {a:43.3,b:46.2,env:'day',tg:'ship',az:[15,25],el:[28,26],k:[1.1,1.1],off:[0,0,1.7],ew:4.5},
 {a:46.2,b:51.0,env:'day',tg:'ship',az:[40,24],el:[18,15],k:[1,1]},
 {a:51.0,b:56.7,env:'night',tg:'ship',az:[112,96],el:[18,22],k:[.85,.85],off:[2.2,0,0],ew:4},
 {a:56.7,b:62.0,env:'day',tg:'ship',az:[30,16],el:[10,14],k:[1,1]},
 {a:62.0,b:65.6,env:'gold',tg:'pt',p:[[8,3,-3],[9,3,-3.2]],az:[-74,-70],el:[18,16],d:[34,33]},
 {a:65.6,b:69.4,env:'gold',tg:'ship',az:[42,20],el:[14,12],k:[1,1]},
 {a:69.4,b:72.2,env:'day',tg:'frig',az:[128,120],el:[10,10],d:[26,24]},
 {a:72.2,b:74.9,env:'day',tg:'ship',az:[8,2],el:[8,6],k:[.62,.58]},
 {a:74.9,b:77.0,env:'gun',tg:'abs',p:[[-3.3,2.1,3.4],[-3.0,2.0,3.1]],l:[[.5,.8,.3],[.5,.8,.2]],fov:46},
 {a:77.0,b:78.2,env:'day',tg:'pt',p:[[0,3,7.5],[0,3,7.5]],az:[-18,-14],el:[22,22],d:[44,44]},
 {a:78.2,b:80.3,env:'day',tg:'hole',az:[34,22],el:[10,8],d:[10,8.5]},
 {a:80.3,b:83.4,env:'hold',tg:'abs',p:[[-.4,2.5,4.7],[-.6,2.4,4.5]],l:[[-.7,.4,-1.5],[-.6,.4,-1.5]],fov:62},
 {a:83.4,b:84.5,env:'day',tg:'hole',az:[12,6],el:[6,4],d:[4.2,4.0]},
 {a:84.5,b:87.3,env:'day',tg:'pt',p:[[0,3,7.5],[1,3,9]],az:[-22,-12],el:[18,16],d:[44,48]},
 {a:87.3,b:89.2,env:'sunset',tg:'flag',az:[40,32],el:[-4,0],d:[14,13]},
 {a:89.2,b:TOTAL+1,env:'sunset',tg:'ship',az:[35,65],el:[12,20],k:[1.05,1.6]}];
const shotAt=t=>SHOTS.find(s=>t>=s.a&&t<s.b)||SHOTS[SHOTS.length-1];
let curEnv='';
function shipBox(){const P=SPf;const hullOn=T_NOW>=T_PLANK;const back=hullOn?-P.L/2-.3:-1.6,front=hullOn?BOWX+(bowsprit.visible?P.L*.2:0):1.6;const wid=hullOn?P.B:2.1;
 const top=Math.max(FL+1.9,mast1.g.visible?FL+HM*eback(pr(T_NOW,T_MAST,T_MAST+.8)):0);return {cx:(back+front)/2,len:front-back,wid,top,bot:hullOn?-.4:-.25}}
function camFor(t,s){if(s.env!=curEnv){setEnv(s.env);curEnv=s.env}const u=pr(t,s.a,s.b),e=eio(u);const L2=a=>a?lerp(a[0],a[1],e):0;
 const vf=(s.fov||40)*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*W/H);
 if(s.tg=='abs'){cam.position.copy(CUT.localToWorld(V(...s.p[0]).lerp(V(...s.p[1]),e).add(s.env=='hold'?V(30,0,0):V(0,0,0))));cam.fov=s.fov;cam.updateProjectionMatrix();cam.lookAt(CUT.localToWorld(V(...s.l[0]).lerp(V(...s.l[1]),e).add(s.env=='hold'?V(30,0,0):V(0,0,0))));return}
 const az=L2(s.az)*Math.PI/180,el=L2(s.el)*Math.PI/180,k=s.k?L2(s.k):1;let T,d;const dir=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
 if(s.tg=='ship'){const b=shipBox();const w=(b.len*Math.abs(Math.cos(az))+b.wid*Math.abs(Math.sin(az))+(s.ew||0))*k,h=(b.top-b.bot+b.wid*Math.sin(el)*.5)*k;
  d=Math.max(w/.65/(2*Math.tan(hf/2)),h/.62/(2*Math.tan(vf/2)));T=V(b.cx,(b.top+b.bot)/2,0).add(V(...(s.off||[0,0,0])));T.y+=SHIP.position.y*.5}
 else if(s.tg=='cap'){T=CAP.torso.getWorldPosition(new THREE.Vector3());SF.worldToLocal(T);T.y+=.25;const w=1.55*k;d=w/.65/(2*Math.tan(hf/2))}
 else if(s.tg=='hole'){T=V(0,0,0);hp(.42,.62,1,SPf,T);T.add(SHIP.position);d=L2(s.d)}
 else if(s.tg=='flag'){T=V(SPf.L*.06-.5,FL+HM*.95,0).add(SHIP.position);d=L2(s.d)}
 else if(s.tg=='frig'){T=friga.g.position.clone();SF.worldToLocal(T);T.y=4.5;d=L2(s.d)}
 else {T=V(...s.p[0]).lerp(V(...s.p[1]),e);d=L2(s.d)}
 const Pc=T.clone().addScaledVector(dir,d);{const pw=SF.localToWorld(Pc.clone());const wy=waveH(pw.x,pw.z,t)+.6;if(Pc.y<wy)Pc.y=wy}
 const Lk=T.clone();Lk.y+=d*Math.tan(vf/2)*.1;cam.position.copy(SF.localToWorld(Pc));cam.position.x+=Math.sin(t*1.3)*.02;cam.position.y+=Math.sin(t*1.7)*.015;
 cam.fov=s.fov||40;cam.updateProjectionMatrix();cam.lookAt(SF.localToWorld(Lk));
 const shake=(t0,du,a0)=>{if(t>=t0&&t<t0+du){const a=(1-pr(t,t0,t0+du))*a0;cam.position.y+=Math.sin(t*90)*a;cam.position.x+=Math.sin(t*71)*a}};
 shake(T_RAM1,.8,.12);shake(T_RAM2,.4,.05);shake(T_TAUT,.6,.08);shake(T_HIT,.6,.1);shake(T_BROAD,1.2,.12);shake(28.0,.4,.05)}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('капитан пиратского бревна акула бортики мачту руль шторм досками нос киль палубой каюту моряков парус скалы якорь гнездо золотом мачта яруса фрегат пушки пять полтора борт помпы тонну плотник залп флаг легенду'.split(' '));
const clean=s=>s.replace(/[.,:!?—…]/g,'').trim();
const GROUPS=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cur.map(j=>clean(WORDS[j][0])).join(' ').length;if(/[.,:!?…—]$/.test(w[0])||gap>.3||cur.length>=3||len>13||!nx){GROUPS.push(cur);cur=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase()),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
const L2W=(obj,x,y,z)=>{_v.set(x,y,z);obj.localToWorld(_v);return [_v.x,_v.y,_v.z]};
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
const TAGS=[['МАЧТА',18.0,T_WIND,()=>L2W(mast1.g,0,HM*.9,0)],['РУЛЬ',24.4,T_STORM,()=>L2W(oar,-2.1,-.8,0)],['НОС',33.3,34.5,()=>L2W(SHIP,BOWX,SPf.gun,0)],['КИЛЬ',34.8,36.6,()=>L2W(HH.keel,0,-.4,0)],
 ['КАЮТА',41.9,43.2,()=>L2W(cabin,0,1.1,0)],['ВТОРОЙ ПАРУС',49.8,50.95,()=>{const a=jibG.attributes.position;return L2W(SHIP,(a.getX(0)+a.getX(1)+a.getX(2))/3,(a.getY(0)+a.getY(1)+a.getY(2))/3,0)}],
 ['ЯКОРЬ',53.6,55.0,()=>L2W(anchor,0,.6,0)],['ВОРОНЬЕ ГНЕЗДО',60.6,61.95,()=>L2W(mast1.nest,0,.5,0)],['ЗОЛОТО',63.5,65.5,()=>L2W(chests[1],0,.4,0)],['ФРЕГАТ',71.0,72.15,()=>L2W(friga.g,0,6,0)],
 ['ПУШКИ',74.0,74.85,()=>L2W(guns[1],0,.2,.4)],['ПОМПА',80.7,82.3,()=>L2W(pumpLever,-.5,0,0)],['ПЛОТНИК',82.6,83.35,()=>L2W(CARP.head,0,.3,0)]];
function overlay(t){g2.drawImage(R.domElement,0,0);
 if(t>=14.9&&t<16.35)badge('7 ДНЕЙ',W*.5,H*.31,pr(t,14.9,15.15)*(1-pr(t,16.1,16.35)),'#3a8fd9');
 if(t>=20.9&&t<22.9)badge('ВЕТЕР ➜',W*.5,H*.31,pr(t,20.9,21.15)*(1-pr(t,22.6,22.9)),'#5aa9e6','#121a24');
 if(t>=55.3&&t<56.65)badge('1 МЕТР',W*.5,H*.31,pr(t,55.3,55.5)*(1-pr(t,56.4,56.65)),'#e0402f');
 if(t>=75.4&&t<77.0)badge('ЯДРО 5 КГ',W*.5,H*.31,pr(t,75.4,75.6),'#2b2d33','#ffd23f',64);
 if(t>=77.2&&t<78.2)badge('1,5 КМ',W*.5,H*.31,pr(t,77.2,77.4)*(1-pr(t,78.0,78.2)),'#3a8fd9','#ffffff',64);
 if(t>=81.3&&t<83.4)badge('1 ТОННА / МИН',W*.5,H*.31,pr(t,81.3,81.5),'#3a8fd9','#ffffff',58);
 if(t>=90.4&&t<TOTAL)badge('ЛЕГЕНДА',W*.5,H*.31,pr(t,92.2,92.5),'#16161a','#ffd23f',74);
 tags(t);caption(t)}
window.renderAt=(t)=>{const sh=update(t);camFor(t,sh);if(Q.get('acam')){const c=Q.get('acam').split(',').map(Number);cam.position.set(c[0],c[1],c[2]);cam.fov=c[6]||40;cam.updateProjectionMatrix();cam.lookAt(c[3],c[4],c[5])}
 sky.position.copy(cam.position);updSea(t,cam.position.x*.5,cam.position.z*.5);
 const tgt=CUT.visible?cam.position.clone():SHIP.getWorldPosition(new THREE.Vector3());const ext=Math.max(12,(SPf?SPf.L:4)+8);sunL.position.copy(tgt).addScaledVector(SUN,80);sunL.target.position.copy(tgt);
 const sc=sunL.shadow.camera;sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.near=1;sc.far=200;sc.updateProjectionMatrix();
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,95.1,96.0);post.uniforms.xt.value=0;
 let fl=0;for(const t0 of[28.0,30.25,33.9])if(t>=t0&&t<t0+.3)fl=Math.max(fl,.55*(1-pr(t,t0,t0+.3))*(1+Math.sin((t-t0)*60))*.5);
 if(t>=T_HIT&&t<T_HIT+.15)fl=.35;if(t>=T_CUT1+1.72&&t<T_CUT1+1.9)fl=.6*(1-pr(t,T_CUT1+1.72,T_CUT1+1.9));for(let k=0;k<4;k++){const t0=T_BROAD+k*.25;if(t>=t0&&t<t0+.1)fl=Math.max(fl,.3)}
 post.uniforms.flash.value=fl;
 R.shadowMap.needsUpdate=true;cam.layers.enableAll();R.setRenderTarget(rtC);R.setClearColor(0,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=nMat;sky.visible=false;R.setRenderTarget(rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;sky.visible=true;
 R.setRenderTarget(null);R.render(pS,pC);overlay(t)};
// bbox crop check (GUIDE): projected extents of the ship and the captain for the current shot
window.__chk=(t)=>{const sh=update(t);camFor(t,sh);S.updateMatrixWorld(true);cam.updateMatrixWorld(true);const ext=o=>{if(!o.visible)return null;const b=new THREE.Box3();o.traverseVisible(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry){m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);b.union(bb)}});
  let mx=0,my=0;for(let i=0;i<8;i++){_v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);mx=Math.max(mx,Math.abs(_v.x));my=Math.max(my,Math.abs(_v.y))}return [+mx.toFixed(2),+my.toFixed(2)]};
 return {tg:sh.tg,ship:CUT.visible?null:ext(SHIP),cap:CUT.visible?null:ext(CAP.r)}};
document.fonts.load('80px Russo').then(()=>{window.ready=true});
