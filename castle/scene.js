// «Средневековый замок» — storybook toon 3D in Three.js, deterministic renderAt(t)
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const Q=new URLSearchParams(location.search);
const W=+(Q.get('w')||540), H=Math.round(W*16/9), FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;

// ---------- utils ----------
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, pr=(t,a,b)=>cl((t-a)/(b-a)), lerp=(a,b,u)=>a+(b-a)*u;
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eback=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const _m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),_m3=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_v=new THREE.Vector3(),_c=new THREE.Color();

// ---------- textures ----------
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const stoneTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#8f8473';g.fillRect(0,0,w,h);const rows=8,bh=h/rows;
 for(let r=0;r<rows;r++){const off=(r%2)*.5;for(let k=-1;k<5;k++){const x=(k+off)*w/4,v=rnd();g.fillStyle=`hsl(${32+v*14},${14+v*10}%,${68+v*13}%)`;g.beginPath();g.roundRect(x+4,r*bh+4,w/4-8,bh-8,6);g.fill();
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+8,r*bh+7,w/4-20,5);g.fillStyle='rgba(70,55,40,.13)';g.fillRect(x+8,r*bh+bh-14,w/4-16,7)}}
 for(let i=0;i<1600;i++){g.fillStyle=`rgba(60,50,40,${rnd()*.12})`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*3,2+rnd()*3)}});
const woodTex=ctex(256,256,(g,w,h)=>{for(let k=0;k<8;k++){const v=rnd();g.fillStyle=`hsl(${26+v*8},${45+v*10}%,${38+v*12}%)`;g.fillRect(k*w/8,0,w/8,h);g.fillStyle='rgba(40,20,10,.5)';g.fillRect(k*w/8,0,3,h)}
 g.strokeStyle='rgba(50,25,10,.25)';for(let i=0;i<60;i++){g.lineWidth=1+rnd()*2;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+8,h*.3,x-8,h*.6,x+4,h);g.stroke()}});
const grassTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#93c95f';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const v=rnd();g.fillStyle=v<.5?`rgba(110,170,70,${.25+rnd()*.3})`:`rgba(175,215,110,${.2+rnd()*.3})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*40,6+rnd()*22,rnd()*3,0,7);g.fill()}
 g.strokeStyle='rgba(70,120,40,.5)';g.lineWidth=2;for(let i=0;i<500;i++){const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*6,y-6-rnd()*6);g.stroke()}});
const dirtTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#8a6440';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=`rgba(${rnd()<.5?60:150},${rnd()<.5?40:110},30,${rnd()*.3})`;g.fillRect(rnd()*w,rnd()*h,3+rnd()*5,2+rnd()*4)}});
const soilTex=ctex(256,512,(g,w,h)=>{const L=[['#6b4a2c',0],['#7d5634',.12],['#8f6a3e',.35],['#76583c',.6],['#5d4632',.8]];for(let i=0;i<L.length;i++){g.fillStyle=L[i][0];const y0=L[i][1]*h,y1=(i+1<L.length?L[i+1][1]:1)*h;g.beginPath();g.moveTo(0,y0);for(let x=0;x<=w;x+=16)g.lineTo(x,y0+Math.sin(x*.05+i)*6);g.lineTo(w,y1+10);g.lineTo(0,y1+10);g.fill()}
 for(let i=0;i<120;i++){g.fillStyle=`hsl(30,10%,${50+rnd()*25}%)`;g.beginPath();g.ellipse(rnd()*w,h*.1+rnd()*h*.9,3+rnd()*8,2+rnd()*5,rnd()*3,0,7);g.fill()}});
const roofTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#a8452e';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let k=0;k<9;k++){const x=(k+(r%2)*.5)*w/8,y=r*h/8;g.fillStyle=`hsl(${8+rnd()*10},60%,${44+rnd()*10}%)`;g.beginPath();g.ellipse(x,y+h/16,w/16-2,h/14,0,0,Math.PI);g.fill();g.strokeStyle='rgba(60,20,10,.4)';g.lineWidth=2;g.stroke()}});
const slateTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#4f6b8a';g.fillRect(0,0,w,h);for(let r=0;r<10;r++)for(let k=0;k<9;k++){const x=(k+(r%2)*.5)*w/8,y=r*h/10;g.fillStyle=`hsl(${208+rnd()*10},28%,${42+rnd()*12}%)`;g.fillRect(x+2,y+2,w/8-4,h/10-4)}});
const waterTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#5fb7e8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.lineCap='round';for(let i=0;i<18;i++){const x=rnd()*w,y=rnd()*h,l=14+rnd()*24;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-6,x+l,y);g.stroke()}});
const tentTex=ctex(256,64,(g,w,h)=>{for(let k=0;k<12;k++){g.fillStyle=k%2?'#f4ead6':'#c8372d';g.fillRect(k*w/12,0,w/12,h)}});
const plasterTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#f1e4c6';g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(150,120,80,${rnd()*.08})`;g.fillRect(rnd()*w,rnd()*h,4+rnd()*10,3+rnd()*6)}
 g.fillStyle='#6b4428';g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);g.fillRect(0,0,14,h);g.fillRect(w-14,0,14,h);g.fillRect(w/2-7,0,14,h);
 g.save();g.translate(w/4,h/2);g.rotate(.7);g.fillRect(-90,-6,180,12);g.restore();g.save();g.translate(3*w/4,h/2);g.rotate(-.7);g.fillRect(-90,-6,180,12);g.restore()});

function boxUV(g,w,h,d,s){const uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s)}return g}
function cylUV(g,r,h,s){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2*Math.PI*r/s,uv.getY(i)*h/s);return g}
function shapeUV(g,s){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/s,uv.getY(i)/s);return g}

// ---------- materials ----------
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o));
const basic=o=>new THREE.MeshBasicMaterial(o);
const M={stone:toon({map:stoneTex}),wood:toon({map:woodTex}),grass:toon({map:grassTex}),dirt:toon({map:dirtTex}),soil:toon({map:soilTex}),roof:toon({map:roofTex}),slate:toon({map:slateTex}),
 water:toon({map:waterTex}),plaster:toon({map:plasterTex}),tent:toon({map:tentTex}),dark:toon({color:0x2a2018}),iron:toon({color:0x4a4f57}),hole:basic({color:0x1a120c}),
 skin:toon({color:0xf2c4a0}),eyeW:basic({color:0xffffff}),iris:basic({color:0x3a2614}),pupil:basic({color:0x0c0806}),belt:toon({color:0x6b4024}),boot:toon({color:0x3b2416}),
 steel:toon({color:0xc9d2dc}),gold:toon({color:0xe8b13a}),rock:toon({color:0x9c968c}),vc:toon({vertexColors:true}),vcw:toon({vertexColors:true,color:0xffffff}),
 flame:basic({color:0xff8a1e}),flame2:basic({color:0xffe066}),white:toon({color:0xffffff}),leaf:toon({color:0xffffff}),cloud:toon({color:0xffffff,fog:false}),
 yellowFx:basic({color:0xffd23f,transparent:true,opacity:.85,depthWrite:false}),boil:toon({color:0xcdeeff,transparent:true,opacity:.8}),sack:toon({color:0xe0c48a}),
 flagR:toon({color:0xd8342c,side:THREE.DoubleSide}),flagY:toon({color:0xf2c230,side:THREE.DoubleSide}),flagB:toon({color:0x2f6fd6,side:THREE.DoubleSide})};

// ---------- scene, sky, lights ----------
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(40,W/H,0.3,3000);
S.fog=new THREE.Fog(0xdff1fb,170,620);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(2000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot;varying vec3 vp;void main(){float h=normalize(vp).y;gl_FragColor=vec4(mix(bot,top,smoothstep(-.02,.42,h)),1.);}`}));
sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff2dc,2.4);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);
Object.assign(sunL.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:420});sunL.shadow.bias=-0.0006;sunL.shadow.normalBias=0.04;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xd6ecff,0x7d8f55,1.15);S.add(hemi);
const fireL=new THREE.PointLight(0xff7a2a,0,140,1.2);fireL.position.set(0,8,22);S.add(fireL);
const SUN=V(-0.45,0.82,0.5).normalize();

// ---------- builders ----------
const mesh=(geo,mat,x=0,y=0,z=0,parent=S)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
const box=(w,h,d,mat,x,y,z,parent=S,s=2)=>mesh(boxUV(new THREE.BoxGeometry(w,h,d),w,h,d,s),mat,x,y,z,parent);
const grp=(x=0,y=0,z=0,parent=S)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
function cg(geo,hex){const c=new THREE.Color(hex);geo=geo.index?geo.toNonIndexed():geo;const n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo}
const tr=(geo,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{geo.scale(sx,sy,sz);if(rx)geo.rotateX(rx);if(ry)geo.rotateY(ry);if(rz)geo.rotateZ(rz);geo.translate(x,y,z);return geo};
function sqShape(o,i){const s=new THREE.Shape();s.moveTo(-o,-o);s.lineTo(o,-o);s.lineTo(o,o);s.lineTo(-o,o);s.lineTo(-o,-o);if(i){const h=new THREE.Path();h.moveTo(-i,-i);h.lineTo(-i,i);h.lineTo(i,i);h.lineTo(i,-i);h.lineTo(-i,-i);s.holes.push(h)}return s}
function flatGeo(shape,s){const g=shapeUV(new THREE.ShapeGeometry(shape),s);g.rotateX(-Math.PI/2);return g}
function prismRoof(w,h,len){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);shapeUV(g,2);return g}

// ---------- world: ground, moat ----------
const MO=33, MI=27; // moat outer/inner half-size
const outerG=mesh(flatGeo(sqShape(1400,MO),10),M.grass);
const island=mesh(flatGeo(sqShape(MI),10),M.grass);
const moatFloor=mesh(flatGeo(sqShape(MO,MI),6),M.dirt,0,-3.2,0);
const lid=mesh(flatGeo(sqShape(MO+.15,MI-.15),10),M.grass,0,.012,0);
for(const [o,len] of [[MI,MI*2],[MO,MO*2]])for(let k=0;k<4;k++){const b=box(len,3.3,.2,M.dirt,0,-1.6,0,S,3);const a=k*Math.PI/2;b.position.set(Math.sin(a)*o,-1.62,Math.cos(a)*o);b.rotation.y=a}
const water=mesh(flatGeo(sqShape(MO,MI),8),M.water,0,-0.7,0);

// clouds
const cloudGeo=mergeGeometries([0,1,2,3,4].map(i=>tr(new THREE.SphereGeometry(1,12,8),(i-2)*1.3,(i%2)*.4,0,0,0,0,1.3-.15*Math.abs(i-2),1-.12*Math.abs(i-2),1)));
for(let i=0;i<16;i++){const a=hash(i*3)*6.28,r=280+hash(i*5)*300;const c=mesh(cloudGeo,M.cloud,Math.cos(a)*r,70+hash(i*7)*70,Math.sin(a)*r);const s=10+hash(i)*10;c.scale.set(s,s*.7,s*.8);c.rotation.y=hash(i*9)*3}

// forest (instanced)
const treeTrunk=tr(new THREE.CylinderGeometry(.35,.45,2.4,7),0,1.2,0);
const treeCrown=mergeGeometries([tr(new THREE.ConeGeometry(2.3,4.2,9),0,4.0,0),tr(new THREE.ConeGeometry(1.7,3.2,9),0,5.9,0)]);
const TREES=[];for(let i=0;i<340;i++){const a=hash(i*1.7)*6.28,r=46+Math.pow(hash(i*2.3),.7)*120;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>30&&Math.abs(x)<55)continue;if(x<-25&&x>-55&&z>12&&z<40)continue;TREES.push([x,z,.8+hash(i*4.1)*.6,hash(i*8.8)])}
const trunks=new THREE.InstancedMesh(treeTrunk,toon({color:0x7a5030}),TREES.length),crowns=new THREE.InstancedMesh(treeCrown,M.leaf,TREES.length);
TREES.forEach(([x,z,s,h],i)=>{_m.compose(_p.set(x,0,z),_q.setFromEuler(_e.set(0,h*6,0)),_s.set(s,s*(.9+h*.3),s));trunks.setMatrixAt(i,_m);crowns.setMatrixAt(i,_m);crowns.setColorAt(i,_c.setHSL(.26+h*.08,.45+h*.15,.36+h*.12))});
S.add(trunks,crowns);
// rock pile
const ROCKP=[-40,24];const rocks=grp(ROCKP[0],0,ROCKP[1]);for(let i=0;i<18;i++){const s=.8+hash(i*3.3)*1.4;const m=mesh(new THREE.DodecahedronGeometry(s,0),M.rock,(hash(i)-.5)*7,s*.6+(i>12?1.4:0),(hash(i*2)-.5)*6,rocks);m.rotation.set(hash(i*4)*3,hash(i*5)*3,0)}

// village houses
function house(x,z,ry,s=1){const g=grp(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);
 box(4.4,3,3.6,M.plaster,0,1.5,0,g,4.4);const r=mesh(prismRoof(4.6,2.3,5.2),M.roof,0,3,0,g);r.rotation.y=Math.PI/2;
 box(1,1.8,.15,M.dark,0,.9,1.82,g);box(.7,.7,.12,M.dark,-1.4,1.9,1.82,g);box(.7,.7,.12,M.dark,1.4,1.9,1.82,g);box(.5,1.6,.5,M.stone,1.2,4.2,-.6,g);return g}
const HOUSES=[[-13,-13,.3],[13,-14,-.4],[-14,-2,1.6],[14,-3,-1.5],[-12,12,.1],[13,12,-.2],[-6,15,.05]].map(([x,z,r])=>house(x,z,r));

// palisade
const PAL=[];{const pts=[[3,20],[20,20],[20,-20],[-20,-20],[-20,20],[-3,20]];let L=0;const seg=[];for(let i=0;i<5;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push([a,b,l,L]);L+=l}
 for(let d=0;d<L;d+=.7){const s=seg.find(s=>d>=s[3]&&d<s[3]+s[2])||seg[4];const u=(d-s[3])/s[2];PAL.push({x:lerp(s[0][0],s[1][0],u),z:lerp(s[0][1],s[1][1],u),u:d/L,h:4.6+hash(PAL.length)*.8})}}
const logGeo=mergeGeometries([cylUV(tr(new THREE.CylinderGeometry(.33,.36,5,8),0,2.5,0),.34,5,2),cylUV(tr(new THREE.ConeGeometry(.33,.8,8),0,5.4,0),.3,.8,2)]);
const palis=new THREE.InstancedMesh(logGeo,toon({map:woodTex,color:0xffffff}),PAL.length);palis.frustumCulled=false;PAL.forEach((_,i)=>palis.setColorAt(i,_c.set(0xffffff)));S.add(palis);

// stone walls
const WH=9, SEGS=[{cx:-12.25,cz:20,lx:18.5,lz:3},{cx:12.25,cz:20,lx:18.5,lz:3},{cx:0,cz:-20,lx:43,lz:3},{cx:20,cz:0,lx:3,lz:43},{cx:-20,cz:0,lx:3,lz:43}];
const walls=SEGS.map(s=>{const m=box(s.lx,WH,s.lz,M.stone,s.cx,WH/2,s.cz,S,4);m.userData.y0=WH/2;return m});
// merlons
const MER=[];{for(const s of SEGS){const along=s.lx>s.lz;const len=along?s.lx:s.lz;const n=Math.floor(len/2.4);for(let k=0;k<=n;k++){const o=-len/2+.7+k*(len-1.4)/n;let x=along?s.cx+o:s.cx,z=along?s.cz:s.cz+o;
 const sgn=along?Math.sign(s.cz):Math.sign(s.cx);if(along)z=s.cz+sgn*1.15;else x=s.cx+sgn*1.15;if(Math.abs(x)>15.6&&Math.abs(z)>15.6)continue;if(Math.abs(x)<7.8&&z>15)continue;MER.push({x,z,ry:along?0:Math.PI/2})}}}
const merGeo=boxUV(new THREE.BoxGeometry(1.3,1.5,.7),1.3,1.5,.7,4);merGeo.translate(0,.75,0);
const merl=new THREE.InstancedMesh(merGeo,M.stone,MER.length);merl.frustumCulled=false;S.add(merl);
// corner towers
function tower(x,z,r,h,roofMat){const g=grp(x,0,z);mesh(cylUV(new THREE.CylinderGeometry(r,r*1.04,h,24),r,h,4),M.stone,0,h/2,0,g);
 for(let k=0;k<12;k++){const a=k/12*6.28;const m=mesh(merGeo,M.stone,Math.cos(a)*(r-.35),h,Math.sin(a)*(r-.35),g);m.rotation.y=-a+Math.PI/2}
 box(.25,1.6,.12,M.dark,0,h*.55,r-.02,g);box(.25,1.6,.12,M.dark,0,h*.3,r-.02,g);
 const roof=mesh(new THREE.ConeGeometry(r*1.18,r*1.5,24),roofMat,0,h+1.6+r*.75,0,g);roof.userData.y0=roof.position.y;
 const pole=mesh(new THREE.CylinderGeometry(.06,.06,2.4,5),M.dark,0,h+1.6+r*1.5+1.1,0,g);g.userData={h,roof,pole};return g}
const TOW=[[20,20],[-20,20],[20,-20],[-20,-20]].map(([x,z])=>tower(x,z,4,14,M.slate));
const GT=[[5.3,21.3],[-5.3,21.3]].map(([x,z])=>tower(x,z,2.3,12.5,M.roof));
const arch=grp(0,0,20);box(6.4,5,3,M.stone,0,8.5,0,arch,4);for(let k=0;k<3;k++)mesh(merGeo,M.stone,-2+k*2,11,1.15,arch);
// portcullis
const portc=grp(0,0,21.15);{const geos=[];for(let k=0;k<7;k++)geos.push(tr(new THREE.CylinderGeometry(.09,.09,6,6),-2.7+k*.9,3,0));for(let k=0;k<5;k++)geos.push(tr(new THREE.CylinderGeometry(.08,.08,5.8,6),0,.6+k*1.25,0,0,0,Math.PI/2));
 for(let k=0;k<7;k++)geos.push(tr(new THREE.ConeGeometry(.14,.4,6),-2.7+k*.9,-.15,0,Math.PI));mesh(mergeGeometries(geos.map(g=>g.toNonIndexed())),M.iron,0,0,0,portc)}
// drawbridge
const bridge=grp(0,.25,21.5);box(6,.4,11.8,M.wood,0,0,5.9,bridge,2);for(let k=0;k<3;k++)box(6.1,.12,.25,M.iron,0,.24,1.5+k*4.5,bridge);
const chains=[0,1].map(()=>mesh(new THREE.CylinderGeometry(.06,.06,1,5),M.iron));
// machicolation gallery
const machi=grp(0,0,0);box(7.4,1.4,1.4,M.stone,0,10.5,22.2,machi,4);for(let k=0;k<5;k++)box(.45,.9,1.4,M.stone,-3.2+k*1.6,9.4,22.2,machi,4);
for(let k=0;k<4;k++)box(1,.06,.9,M.hole,-2.4+k*1.6,9.77,22.3,machi);for(let k=0;k<4;k++)mesh(merGeo,M.stone,-3+k*2,11.2,22.65,machi);
// donjon
const donj=grp(0,0,-6);box(12,20,12,M.stone,0,10,0,donj,4);
for(let k=0;k<16;k++){const side=k>>2,o=-4.5+(k&3)*3;const m=mesh(merGeo,M.stone,0,20,0,donj);const a=side*Math.PI/2;m.position.set(Math.sin(a)*5.65+Math.cos(a)*o,20,Math.cos(a)*5.65-Math.sin(a)*o);m.rotation.y=a}
for(const [x,z] of [[6,6],[-6,6],[6,-6],[-6,-6]]){mesh(cylUV(new THREE.CylinderGeometry(1.5,1.5,4.5,14),1.5,4.5,4),M.stone,x,22,z,donj);mesh(new THREE.ConeGeometry(1.9,3,14),M.roof,x,25.7,z,donj)}
box(2,3,.2,M.hole,0,8.6,6.02,donj);for(const y of[4,13,16])for(const x of[-3,3])box(.4,1.4,.15,M.hole,x,y,6.02,donj);
const donjPole=mesh(new THREE.CylinderGeometry(.08,.08,4,5),M.dark,0,22,-6);
// donjon wooden stair
const STEPS=[];const dstair=grp(0,0,0);for(let i=0;i<14;i++){const s=box(1.1,.25,2,M.wood,11-i*.7,.25+i*.5,1.2,dstair);STEPS.push(s);if(i%3==1){const p=box(.25,.25+i*.5,.25,M.wood,11-i*.7,(.25+i*.5)/2,2.1,dstair);STEPS.push(p)}}
const landing=box(3.4,.3,2.4,M.wood,0.5,6.95,1.2,dstair);STEPS.push(landing);STEPS.push(box(.3,6.9,.3,M.wood,-1,3.45,2.2,dstair));STEPS.forEach(s=>s.userData.p0=s.position.clone());
// well & granary
const well=grp(3.6,0,5);mesh(cylUV(new THREE.CylinderGeometry(1.3,1.4,1.1,16,1,true),1.3,1.1,2),M.stone,0,.55,0,well).material=M.stone;mesh(new THREE.CylinderGeometry(1.15,1.15,.1,16),M.water,0,.9,0,well);
mesh(new THREE.TorusGeometry(1.3,.15,6,16),M.stone,0,1.1,0,well).rotation.x=Math.PI/2;for(const x of[-1.2,1.2])box(.2,2.6,.2,M.wood,x,1.3,0,well);const wr=mesh(prismRoof(3.2,1.2,2.4),M.roof,0,2.6,0,well);wr.rotation.y=Math.PI/2;
box(.5,.5,.5,M.wood,0,1.7,0,well);
const gran=grp(-4.2,0,5);for(const [x,z] of[[-2,-1.5],[2,-1.5],[-2,1.5],[2,1.5]])box(.25,3,.25,M.wood,x,1.5,z,gran);mesh(prismRoof(5.2,1.8,4),M.roof,0,3,0,gran).rotation.y=Math.PI/2;box(4.3,.3,3.3,M.wood,0,.15,0,gran);
const sackGeo=new THREE.SphereGeometry(.42,10,8);const SACKN=26;const sacks=new THREE.InstancedMesh(sackGeo,M.sack,SACKN);sacks.frustumCulled=false;gran.add(sacks);
// tents
const TENTS=[];for(let i=0;i<18;i++){const x=-48+(i%6)*19+hash(i)*5,z=58+Math.floor(i/6)*12+hash(i*3)*5;const t=mesh(cylUV(new THREE.ConeGeometry(2.8,3.8,14),2.8,3.8,8),M.tent,x,1.9,z);t.userData.x=x;TENTS.push(t)}
// flags
const flagGeo=new THREE.PlaneGeometry(2.2,1.3,10,4);flagGeo.translate(1.1,0,0);const flagP0=flagGeo.attributes.position.array.slice();
const FLAGS=[];function flag(parent,x,y,z,mat){const f=mesh(flagGeo,mat,x,y,z,parent);FLAGS.push(f);return f}
TOW.forEach(t=>flag(t,.06,t.userData.pole.position.y+.6,0,M.flagR));GT.forEach(t=>flag(t,.06,t.userData.pole.position.y+.6,0,M.flagY));const dflag=flag(S,.08,23.4,-6,M.flagB);dflag.scale.setScalar(1.4);
// ram
function makeRam(){const g=grp();for(const sx of[-1,1])for(const sz of[-1.6,1.6]){const w=mesh(new THREE.CylinderGeometry(.6,.6,.3,14),M.wood,sx*1.35,.6,sz,g);w.rotation.z=Math.PI/2}
 box(2.4,.3,4.6,M.wood,0,1.05,0,g);for(const sx of[-1,1])for(const sz of[-2,2])box(.2,2.2,.2,M.wood,sx*1.1,2.2,sz,g);const r=mesh(prismRoof(3.2,1.6,5),M.wood,0,3.3,0,g);
 const log=mesh(cylUV(new THREE.CylinderGeometry(.32,.32,6,10),.32,6,2),M.wood,0,1.9,.6,g);log.rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.42,.42,.6,10),M.iron,0,1.9,3.7,g).rotation.x=Math.PI/2;return g}
const ram=makeRam();
// ladders
function ladderGeo(L){const gs=[tr(new THREE.CylinderGeometry(.07,.07,L,5),-.38,L/2,0),tr(new THREE.CylinderGeometry(.07,.07,L,5),.38,L/2,0)];for(let y=.4;y<L;y+=.45)gs.push(tr(new THREE.CylinderGeometry(.045,.045,.76,4),0,y,0,0,0,Math.PI/2));return mergeGeometries(gs.map(g=>g.toNonIndexed()))}
const LAD_X=[-16,-9.5,9.5,16];const ladS=LAD_X.map(()=>mesh(ladderGeo(10.2),M.wood)), ladL=LAD_X.slice(0,3).map(()=>mesh(ladderGeo(15.8),M.wood));
// cannon
const cannon=grp(27,0,82);{mesh(new THREE.SphereGeometry(7,20,10,0,6.3,0,Math.PI/2),M.grass,0,-5.2,0,cannon).scale.y=.45;const c=grp(0,1.9,0,cannon);
 box(1.8,.6,3,M.wood,0,.6,0,c);for(const sx of[-1,1]){const w=mesh(new THREE.CylinderGeometry(.85,.85,.25,16),M.wood,sx*1.1,.85,.4,c);w.rotation.z=Math.PI/2}
 const brl=mesh(new THREE.CylinderGeometry(.34,.5,3.4,16),M.iron,0,1.45,.9,c);brl.rotation.x=Math.PI/2-.12;mesh(new THREE.TorusGeometry(.38,.08,6,16),M.iron,0,1.65,2.55,c);cannon.userData.c=c}
const cball=mesh(new THREE.SphereGeometry(.35,10,8),M.dark);
const flash=mesh(new THREE.SphereGeometry(1,12,8),M.flame2);
const DEB=40;const debris=new THREE.InstancedMesh(boxUV(new THREE.BoxGeometry(1,.6,.7),1,.6,.7,4),M.stone,DEB);debris.frustumCulled=false;S.add(debris);
// sight lines + dimension bar (fx layer, no outline)
const sightG=new THREE.CylinderGeometry(.07,.07,1,5);sightG.translate(0,.5,0);const sights=[0,1,2,3].map(()=>{const m=mesh(sightG,M.yellowFx);m.layers.set(1);return m});
const dimBar=grp(3.25,9.5,20);for(const [geo,z] of [[new THREE.BoxGeometry(.18,.18,3),0],[new THREE.BoxGeometry(.18,1,.18),-1.5],[new THREE.BoxGeometry(.18,1,.18),1.5]]){const m=mesh(geo,basic({color:0xffd23f}),0,0,z,dimBar)}

// ---------- people ----------
function personGeo(kind){
 const body=mergeGeometries([cg(tr(new THREE.CylinderGeometry(.2,.26,.62,8),0,1.12,0),0xffffff),cg(tr(new THREE.CylinderGeometry(.26,.33,.3,8),0,.74,0),0xffffff),
  cg(tr(new THREE.CylinderGeometry(.065,.06,.56,6),.31,1.07,0,0,0,.12),0xffffff),cg(tr(new THREE.CylinderGeometry(.065,.06,.56,6),-.31,1.07,0,0,0,-.12),0xffffff)]);
 const d=[cg(tr(new THREE.SphereGeometry(.2,12,9),0,1.62,0),0xf2c4a0),cg(tr(new THREE.SphereGeometry(.07,6,5),.345,.79,0),0xf2c4a0),cg(tr(new THREE.SphereGeometry(.07,6,5),-.345,.79,0),0xf2c4a0),
  cg(tr(new THREE.CylinderGeometry(.27,.27,.07,8),0,.88,0),0x5a3420)];
 for(const sx of[-1,1]){d.push(cg(tr(new THREE.SphereGeometry(.055,8,6),sx*.075,1.64,.155,0,0,0,1,1.15,.7),0xffffff));d.push(cg(tr(new THREE.SphereGeometry(.03,6,5),sx*.075,1.64,.2),0x111111))}
 if(kind=='enemy'){d.push(cg(tr(new THREE.SphereGeometry(.218,12,6,0,6.3,0,Math.PI/2),0,1.67,0),0x8e959e),cg(tr(new THREE.BoxGeometry(.045,.17,.04),0,1.66,.205),0x8e959e),
  cg(tr(new THREE.CylinderGeometry(.025,.025,2.3,5),.37,1.25,.06),0x6b4428),cg(tr(new THREE.ConeGeometry(.065,.26,5),.37,2.52,.06),0xb8c0c8),cg(tr(new THREE.CylinderGeometry(.3,.3,.06,12),-.37,1.05,.13,Math.PI/2),0xe0a838),cg(tr(new THREE.CylinderGeometry(.09,.09,.08,8),-.37,1.05,.17,Math.PI/2),0x8e959e))}
 else if(kind=='def'){d.push(cg(tr(new THREE.SphereGeometry(.215,12,6,0,6.3,0,Math.PI/2),0,1.66,-.01),0x8e959e),cg(tr(new THREE.TorusGeometry(.48,.025,4,14,Math.PI),.38,1.15,.05,0,0,-Math.PI/2),0x7a4a22))}
 else {d.push(cg(tr(new THREE.SphereGeometry(.21,12,6,0,6.3,0,Math.PI/2.3),0,1.66,-.02),0x5a3a1e))}
 const leg=cg(tr(new THREE.BoxGeometry(.13,.62,.15),0,-.31,0),0x3a2a1c);
 return {body,deco:mergeGeometries(d),leg}}
class Crowd{constructor(n,kind,tint,var_=.06){this.n=n;const G=personGeo(kind);this.body=new THREE.InstancedMesh(G.body,M.vcw,n);this.deco=new THREE.InstancedMesh(G.deco,M.vc,n);this.lL=new THREE.InstancedMesh(G.leg,M.vc,n);this.lR=new THREE.InstancedMesh(G.leg,M.vc,n);
  const tints=[].concat(tint);for(let i=0;i<n;i++){_c.set(tints[i%tints.length]).offsetHSL((hash(i)-.5)*var_,0,(hash(i+9)-.5)*.1);this.body.setColorAt(i,_c)}
  for(const m of this.ms()){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;S.add(m)}this.k=0}
 ms(){return[this.body,this.deco,this.lL,this.lR]}
 begin(){this.k=0}
 add(x,y,z,ry,ph=0,walk=0,o={}){if(this.k>=this.n)return;const i=this.k++,s=o.s||1,bob=walk*Math.abs(Math.sin(ph))*.07;
  _q.setFromEuler(_e.set(o.rx||0,ry,o.rz||0,'YXZ'));_m.compose(_p.set(x,y+bob,z),_q,_s.set(s,s,s));this.body.setMatrixAt(i,_m);this.deco.setMatrixAt(i,_m);
  const sw=Math.sin(ph)*.75*walk;_m2.makeRotationX(sw);_m2.setPosition(.11,.62,0);_m3.multiplyMatrices(_m,_m2);this.lL.setMatrixAt(i,_m3);_m2.makeRotationX(-sw);_m2.setPosition(-.11,.62,0);_m3.multiplyMatrices(_m,_m2);this.lR.setMatrixAt(i,_m3)}
 end(){for(const m of this.ms()){m.count=this.k;m.instanceMatrix.needsUpdate=true}}}
const RED=new Crowd(700,'enemy',[0xc8372d,0xb02a24,0xd4442f]);
const BLUE=new Crowd(140,'def',[0x2f6fd6,0x2a5fbe,0x3a7ae0]);
const VIL=new Crowd(30,'vil',[0x6aa84f,0xd9a441,0x8e6cc2,0x3f8fbf,0xc76a3a],.02);

// detailed figure (with eyes)
function makeFigure(o){const g=grp();const T=toon({color:o.tunic}),DK=toon({color:o.pants||0x4a3426});
 const legL=grp(.14,.92,0,g),legR=grp(-.14,.92,0,g);for(const L of[legL,legR]){box(.21,.86,.23,DK,0,-.43,0,L);box(.25,.17,.36,M.boot,0,-.84,.05,L)}
 mesh(new THREE.CylinderGeometry(.27,.33,.85,16),T,0,1.32,0,g);mesh(new THREE.CylinderGeometry(.33,.41,.34,16),T,0,.96,0,g);mesh(new THREE.CylinderGeometry(.34,.34,.09,16),M.belt,0,1.1,0,g);box(.12,.1,.05,M.gold,0,1.1,.34,g);
 const armL=grp(.39,1.66,0,g),armR=grp(-.39,1.66,0,g);for(const A of[armL,armR]){mesh(new THREE.CylinderGeometry(.09,.08,.68,10),T,0,-.34,0,A);mesh(new THREE.SphereGeometry(.105,12,9),M.skin,0,-.72,0,A)}
 const hd=grp(0,2.03,0,g);mesh(new THREE.SphereGeometry(.3,24,18),M.skin,0,0,0,hd);
 for(const sx of[-1,1]){const e=mesh(new THREE.SphereGeometry(.088,16,12),M.eyeW,sx*.11,.03,.235,hd);e.scale.set(1,1.18,.55);mesh(new THREE.SphereGeometry(.052,12,9),M.iris,sx*.11,.02,.27,hd).scale.z=.5;
  mesh(new THREE.SphereGeometry(.028,10,8),M.pupil,sx*.11,.02,.29,hd).scale.z=.5;mesh(new THREE.SphereGeometry(.014,6,5),M.eyeW,sx*.11+.022,.05,.3,hd);
  const b=box(.13,.032,.03,M.pupil,sx*.11,.16,.27,hd);b.rotation.z=sx*-.18;mesh(new THREE.SphereGeometry(.065,8,6),M.skin,sx*.3,0,0,hd)}
 mesh(new THREE.SphereGeometry(.048,8,6),M.skin,0,-.035,.3,hd);const mo=mesh(new THREE.TorusGeometry(.065,.014,6,12,Math.PI),M.pupil,0,-.1,.268,hd);mo.rotation.z=Math.PI;
 if(o.helmet){mesh(new THREE.SphereGeometry(.325,22,10,0,6.3,0,Math.PI/2),M.iron,0,.03,0,hd);box(.05,.24,.05,M.iron,0,-.03,.31,hd)}
 else mesh(new THREE.SphereGeometry(.318,22,12,0,6.3,0,Math.PI*.44),toon({color:o.hair||0x5a3a1e}),0,.03,-.02,hd);
 let tool=null;if(o.sword){tool=grp(0,-.74,0,armR);tool.rotation.x=-Math.PI/2;mesh(new THREE.CylinderGeometry(.035,.035,.24,6),M.belt,0,0,0,tool);box(.3,.06,.07,M.gold,0,.13,0,tool);box(.085,1.05,.025,M.steel,0,.68,0,tool);mesh(new THREE.ConeGeometry(.06,.15,4),M.steel,0,1.26,0,tool).rotation.y=Math.PI/4}
 if(o.hammer){tool=grp(0,-.74,0,armR);tool.rotation.x=-Math.PI/2;mesh(new THREE.CylinderGeometry(.04,.04,.9,6),M.wood,0,.3,0,tool);box(.22,.22,.45,M.iron,0,.78,0,tool)}
 if(o.shield){const sh=mesh(new THREE.CylinderGeometry(.42,.42,.07,18),toon({color:o.shield}),0,-.5,.18,armL);sh.rotation.x=Math.PI/2}
 g.traverse(m=>{if(m.isMesh){m.castShadow=true}});return {g,armL,armR,legL,legR,hd,tool}}
const hero=makeFigure({tunic:0x2f6fd6,hammer:true});hero.g.scale.setScalar(1.1);

// ---------- generic fx ----------
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));S.add(this.m);this.k=0}
 begin(){this.k=0}
 put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const Q0=new THREE.Quaternion();
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),1600,true);
const flameGeo=new THREE.ConeGeometry(.5,1,7);flameGeo.translate(0,.5,0);
const flamesO=new Inst(flameGeo,M.flame,500),flamesI=new Inst(flameGeo,M.flame2,500);
const arrowGeo=new THREE.CylinderGeometry(.035,.035,1.2,4);
const arrowsI=new Inst(arrowGeo,toon({color:0x6b4428}),200),arrowF=new Inst(new THREE.SphereGeometry(.16,6,5),M.flame,200);
const streams=new Inst((()=>{const g=new THREE.CylinderGeometry(.22,.3,1,8);g.translate(0,-.5,0);return g})(),M.boil,8);
function puff(x,y,z,s,col){if(s<=0.01)return;puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),col)}
function fire(x,y,z,s,t,i){if(s<=0.01)return;const f=1+.25*Math.sin(t*23+i*1.7)+.15*Math.sin(t*37+i);flamesO.put(_p.set(x,y,z),_q.setFromEuler(_e.set(Math.sin(t*9+i)*.12,i,0)),_s.set(s,s*1.8*f,s));flamesI.put(_p.set(x,y-.05,z),_q,_s.set(s*.55,s*1.1*f,s*.55))}
function arrow(a,b,u,h,isFire){if(u<=0||u>=1)return;const x=lerp(a[0],b[0],u),z=lerp(a[2],b[2],u),y=lerp(a[1],b[1],u)+h*4*u*(1-u);
 _v.set(b[0]-a[0],b[1]-a[1]+h*4*(1-2*u),b[2]-a[2]).normalize();_q.setFromUnitVectors(UP,_v);arrowsI.put(_p.set(x,y,z),_q,_s.set(1,1,1));if(isFire){_p.addScaledVector(_v,.6);arrowF.put(_p,_q,_s.set(1,1.6,1))}}
function dust(x,z,w,d,p,seed,y=0,col=0xf3ead8){if(p<=0||p>=1)return;const a=Math.sin(Math.PI*p);for(let k=0;k<14;k++){const u=hash(seed+k*1.3),side=k%4;let px,pz;
 if(side<2){px=x+(u-.5)*w;pz=z+(side?1:-1)*d/2}else{px=x+(side==2?1:-1)*w/2;pz=z+(u-.5)*d}const s=(.8+hash(seed+k)*1.1)*a;puff(px,y+.4+p*1.5*hash(seed+k*2),pz,s,col)}}

// ---------- dioramas (underground, y=-500) ----------
const DY=-500, TX=300, SX=-300;
const D1=grp(TX,DY,0);
{const soilMats=[M.soil,M.soil,M.grass,M.soil,M.soil,M.soil];
 const blk=(x0,x1,y0,y1)=>{const w=x1-x0,h=y1-y0,g=boxUV(new THREE.BoxGeometry(w,h,8),w,h,8,10);const m=new THREE.Mesh(g,soilMats);m.position.set((x0+x1)/2,(y0+y1)/2,0);D1.add(m);return m};
 blk(-11,0,-17,0);blk(4,11,-17,0);blk(0,4,-17,-3.2);D1.userData.lid=blk(0,4,-3.2,0);
 mesh(flatGeo(sqShape(300),10),M.grass,0,0,-304,D1);
 const wl=box(3,9,8,M.stone,-3,4.5,0,D1,4);for(let k=0;k<4;k++)mesh(merGeo,M.stone,-2.1,9,-3+k*2,D1).rotation.y=Math.PI/2;
 D1.userData.water=box(4,2.6,8.04,M.water,2,-1.9,0,D1,4);
 D1.userData.shaft=box(1.4,6.2,.06,M.hole,7,-3.1,4.03,D1);D1.userData.tun=box(1,1.7,.06,M.hole,0,-5.35,4.035,D1);
 D1.userData.flood=box(1,1.6,.07,M.water,0,-5.35,4.05,D1,2);D1.userData.fall=box(4,1.2,.07,M.water,2,-3.8,4.05,D1,2);D1.userData.sfill=box(1.4,1,.07,M.water,7,-3,4.05,D1,2);
 D1.userData.props=[0,1,2,3,4,5,6,7].map(k=>box(.15,1.7,.05,M.wood,0,-5.35,4.06,D1));
 mesh(new THREE.SphereGeometry(1.6,12,8,0,6.3,0,Math.PI/2),M.dirt,8.8,0,1.5,D1).scale.y=.6}
const D2=grp(SX,DY,0);
const SP={a0:Math.PI*.85,da:Math.PI/7,dy:.42,n:22};
{mesh(flatGeo(sqShape(200),10),M.grass,0,0,0,D2);mesh(new THREE.CylinderGeometry(3.6,3.6,.3,32),M.stone,0,.15,0,D2);
 mesh(cylUV(new THREE.CylinderGeometry(.48,.48,11,16),.48,11,3),M.stone,0,5.5,0,D2);
 const wallG=cylUV(new THREE.CylinderGeometry(3.4,3.4,11,32,1,true,Math.PI/2,Math.PI),3.4,11,4);mesh(wallG,toon({map:stoneTex,side:THREE.DoubleSide}),0,5.5,0,D2);
 for(let i=0;i<SP.n;i++){const a=SP.a0+i*SP.da,y=SP.dy*(i+1);const s=box(2.9,.22,1.15,M.stone,Math.cos(a)*1.9,y,Math.sin(a)*1.9,D2,3);s.rotation.y=-a}
 // clockwise arrow
 const pts=[];for(let k=0;k<=40;k++){const a=SP.a0+.4+k/40*Math.PI*1.25;pts.push(V(Math.cos(a)*2.1,SP.dy*((a-SP.a0)/SP.da+1)+2.7,Math.sin(a)*2.1))}
 const curve=new THREE.CatmullRomCurve3(pts);const tg=new THREE.TubeGeometry(curve,80,.09,6);const tube=mesh(tg,basic({color:0xffd23f}),0,0,0,D2);tube.layers.set(1);D2.userData.tube=tube;
 const head=mesh(new THREE.ConeGeometry(.28,.6,8),basic({color:0xffd23f}),0,0,0,D2);head.layers.set(1);D2.userData.head=head;D2.userData.curve=curve}
const stepY=a=>SP.dy*((a-SP.a0)/SP.da+1)+.11;
const defF=makeFigure({tunic:0x2f6fd6,helmet:true,sword:true,shield:0x2a5fbe});D2.add(defF.g);
const attF=makeFigure({tunic:0xc8372d,helmet:true,sword:true,shield:0xe0a838});D2.add(attF.g);
const MINERS=new Crowd(4,'enemy',[0xc8372d]);

// ---------- post (paper / ink) ----------
const rtC=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});rtC.depthTexture=new THREE.DepthTexture(W,H);
const rtN=new THREE.WebGLRenderTarget(W,H);const nMat=new THREE.MeshNormalMaterial();
const post=new THREE.ShaderMaterial({uniforms:{tC:{value:rtC.texture},tD:{value:rtC.depthTexture},tN:{value:rtN.texture},res:{value:new THREE.Vector2(W,H)},near:{value:.3},far:{value:3000},time:{value:0},fade:{value:0},flash:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D tC,tD,tN;uniform vec2 res;uniform float near,far,time,fade,flash;varying vec2 vUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
 float invd(vec2 uv){float d=texture2D(tD,uv).x;float z=d*2.-1.;return (far+near-z*(far-near))/(2.*near*far);}
 vec3 nrm(vec2 uv){return texture2D(tN,uv).xyz*2.-1.;}
 void main(){float px=max(1.,res.y/1920.*2.3);float bt=floor(time*8.);
  vec2 wob=(vec2(noise(vUv*res/36.+bt*7.1),noise(vUv*res/36.+bt*3.3+19.))-.5)*px*1.3;vec2 uv=vUv+wob/res;
  vec2 dx=vec2(px/res.x,0.),dy=vec2(0.,px/res.y);
  float c=invd(uv),l=invd(uv-dx),r=invd(uv+dx),u=invd(uv+dy),d=invd(uv-dy);
  float lap=(abs(l+r-2.*c)+abs(u+d-2.*c))/max(c,1e-7);float ed=smoothstep(.02,.07,lap);
  vec3 nc=nrm(uv);float en=max(max(1.-dot(nc,nrm(uv-dx)),1.-dot(nc,nrm(uv+dx))),max(1.-dot(nc,nrm(uv+dy)),1.-dot(nc,nrm(uv-dy))));
  float edn=smoothstep(.3,.6,en)*step(texture2D(tD,uv).x,.99999);
  float e=max(ed,edn);
  vec3 col=texture2D(tC,vUv).rgb;col=pow(max(col,0.),vec3(1./2.2));
  vec2 pp=vUv*vec2(res.x/res.y,1.)*1920.;float pn=fbm(pp/110.)*.55+fbm(pp/16.)*.45;float gr=hash(floor(pp*.8)+bt*.37);
  col*=.9+.11*pn;col+=(gr-.5)*.025;col=mix(col,col*vec3(1.03,.995,.93),.7);
  col=mix(col,vec3(.17,.11,.08),e*.9);
  vec2 q=vUv-.5;col*=1.-dot(q,q)*.45;col=mix(col,vec3(1.,.97,.9),flash);col*=1.-fade;
  gl_FragColor=vec4(col,1.);}`});
const pS=new THREE.Scene();pS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));const pC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);

// shadows on everything static
S.traverse(o=>{if(o.isMesh||o.isInstancedMesh){if(o.layers.mask===1){o.castShadow=true;o.receiveShadow=true}}});
for(const g of[outerG,island,moatFloor,lid,water])g.castShadow=false;sky.castShadow=sky.receiveShadow=false;
for(const f of[flamesO,flamesI,arrowF,puffs,streams])f.m.castShadow=false;

// ---------- sky states ----------
const SKY={day:[0x58aee6,0xe4f4fb,2.4,1.15,0xfff2dc],night:[0x0a1430,0x2a3a66,.25,.35,0x8090ff],eve:[0x3d5b9e,0xf7b27a,1.6,.8,0xffb070],dusk:[0x15192c,0x7a3c32,.6,.45,0xff8060]};
const cA=new THREE.Color(),cB=new THREE.Color();
function mixSky(ws){const tot=ws.reduce((s,w)=>s+w[1],0);let top=[0,0,0],bot=[0,0,0],si=0,hi=0,sc=[0,0,0];for(const [k,w] of ws){const s=SKY[k],f=w/tot;cA.set(s[0]);top=top.map((v,i)=>v+cA.toArray()[i]*f);cB.set(s[1]);bot=bot.map((v,i)=>v+cB.toArray()[i]*f);si+=s[2]*f;hi+=s[3]*f;cA.set(s[4]);sc=sc.map((v,i)=>v+cA.toArray()[i]*f)}
 skyU.top.value.fromArray(top);skyU.bot.value.fromArray(bot);S.fog.color.fromArray(bot);sunL.intensity=si;hemi.intensity=hi;sunL.color.fromArray(sc)}

// ---------- shots ----------
const T0=V(0,0,0);
const SH=[
 {a:0,b:3.0,p:[[9,1.3,134],[4,2.0,139]],l:[[0,3.2,156],[0,3.4,153]],fov:38,f:[0,0,150]},
 {a:3.0,b:4.05,p:[[1.2,2.5,14.6],[1.4,2.6,15.4]],l:[[0,1.9,9.8],[0,1.95,9.8]],fov:34,f:[0,0,0]},
 {a:4.05,b:6.6,p:[[1.5,3.5,15],[16,26,48]],l:[[0,2.3,9.8],[-4,1,0]],fov:42,f:[0,0,0],e:'o'},
 {a:6.6,b:10.1,p:[[44,32,48],[34,27,52]],l:[[0,1,0],[0,2,2]],fov:42,f:[0,0,0]},
 {a:10.1,b:14.0,p:[[20,3.5,63],[14,5,55]],l:[[-3,4,20],[-2,4.5,20]],fov:42,f:[0,0,30]},
 {a:14.0,b:16.0,p:[[46,30,52],[38,26,47]],l:[[0,3,0],[0,4,0]],fov:42,f:[0,0,0]},
 {a:16.0,b:17.9,p:[[-9,15,38],[-7,15,34]],l:[[3,6.5,20],[3,7,20]],fov:40,f:[0,0,10]},
 {a:17.9,b:19.3,p:[[-30,4.5,31],[-28,4.5,30]],l:[[-12,3,24],[-12,3.2,23.5]],fov:40,f:[-12,0,25]},
 {a:19.3,b:22.3,p:[[-1,2,41],[-3,2.6,38]],l:[[-10,6.5,21],[-10,7,21]],fov:44,f:[0,0,20]},
 {a:22.3,b:23.8,p:[[12,14,36],[8,12.5,32]],l:[[0,9,20],[0,9.5,20]],fov:42,f:[0,0,20]},
 {a:23.8,b:25.8,p:[[-3,3,40],[-4,3.5,37]],l:[[-10,8.5,21],[-10,8.5,21]],fov:44,f:[-5,0,20]},
 {a:25.8,b:28.6,p:[[50,36,54],[43,31,49]],l:[[0,6,0],[0,7,0]],fov:42,f:[0,0,0]},
 {a:28.6,b:31.6,p:[[25,17.5,25.2],[24.5,17,25.6]],l:[[-12,5,22.4],[-12,4.8,22.6]],fov:42,f:[0,0,20]},
 {a:31.6,b:33.8,p:[[TX+1,DY+1.5,34],[TX+.5,DY+1,31]],l:[[TX+.5,DY-3,0],[TX+.5,DY-3.2,0]],fov:40,f:[TX,DY,0],d:1},
 {a:33.8,b:36.2,p:[[54,32,56],[47,27,51]],l:[[0,0,6],[0,0,6]],fov:42,f:[0,0,0]},
 {a:36.2,b:38.3,p:[[TX+.5,DY+1,31],[TX,DY+.8,29]],l:[[TX+.5,DY-3.2,0],[TX+.5,DY-3.4,0]],fov:40,f:[TX,DY,0],d:1},
 {a:38.3,b:41.4,p:[[9,6,52],[5,5,45]],l:[[0,6,20],[0,6,20]],fov:42,f:[0,0,20]},
 {a:41.4,b:44.1,p:[[2.8,3.6,33],[1.6,3.9,30]],l:[[0,4.2,21],[0,4.5,21]],fov:42,f:[0,0,20]},
 {a:44.1,b:46.2,p:[[4,1.6,31],[3.4,1.9,30]],l:[[0,9.8,22],[0,9.8,22]],fov:46,f:[0,0,20]},
 {a:46.2,b:47.7,p:[[15,6,32],[14,6.5,31]],l:[[0,4,23.5],[0,4,23.5]],fov:42,f:[0,0,22]},
 {a:47.7,b:49.4,p:[[-5,9,-4],[-4,8,-2]],l:[[0,1,16],[0,1,15]],fov:44,f:[0,0,5]},
 {a:49.4,b:51.9,p:[[-8,30,50],[-6,28,45]],l:[[0,9,-6],[0,11,-6]],fov:42,f:[0,0,0]},
 {a:51.9,b:55.5,p:[[10,7.5,15],[8,8,13]],l:[[2.5,5.5,0],[2,5.5,0]],fov:42,f:[0,0,0]},
 {a:55.5,b:63.7,p:[[SX+2.5,DY+8.5,10.5],[SX+4.5,DY+7.5,9.5]],l:[[SX+.9,DY+4.6,0],[SX+.9,DY+4.8,0]],fov:42,f:[SX,DY,0],d:2},
 {a:63.7,b:66.5,p:[[1,17,22],[-.5,15,20]],l:[[0,.5,4],[0,.5,4]],fov:48,f:[0,0,0]},
 {a:66.5,b:68.0,p:[[62,46,92],[52,40,82]],l:[[0,0,22],[0,0,20]],fov:42,f:[0,0,30]},
 {a:68.0,b:69.5,p:[[-17,5,39],[-16,5,38]],l:[[0,1,31],[0,.5,30.5]],fov:42,f:[0,0,30]},
 {a:69.5,b:70.8,p:[[-27,6,52],[-25,6,49]],l:[[-8,6.5,26],[-8,6,27]],fov:42,f:[-8,0,28]},
 {a:70.8,b:74.4,orbit:[.35,1.25,88,52],l:[[0,0,8],[0,0,8]],fov:42,f:[0,0,10]},
 {a:74.4,b:75.9,p:[[2.5,23.5,4.5],[3,23.8,5.5]],l:[[0,22.1,-2.2],[0,22.2,-2.2]],fov:38,f:[0,0,-5]},
 {a:75.9,b:78.0,orbit:[.55,1.05,62,34],l:[[0,8,0],[0,8,0]],fov:42,f:[0,0,0]},
 {a:78.0,b:83.6,p:[[35,3.6,94],[33.5,4,91]],l:[[6,6,22],[6,6.5,22]],fov:40,f:[10,0,50]},
];
function shotAt(t){for(const s of SH)if(t>=s.a&&t<s.b)return s;return SH[SH.length-1]}
function camFor(t){const s=shotAt(t);const u=pr(t,s.a,s.b),e=s.e=='o'?eo(u):eio(u);
 if(s.orbit){const [a0,a1,r,h]=s.orbit,a=lerp(a0,a1,e);cam.position.set(Math.sin(a)*r,h,Math.cos(a)*r)}
 else cam.position.set(lerp(s.p[0][0],s.p[1][0],e),lerp(s.p[0][1],s.p[1][1],e),lerp(s.p[0][2],s.p[1][2],e));
 const L=V(lerp(s.l[0][0],s.l[1][0],e),lerp(s.l[0][1],s.l[1][1],e),lerp(s.l[0][2],s.l[1][2],e));
 cam.fov=s.fov;cam.updateProjectionMatrix();cam.position.x+=Math.sin(t*1.3)*.08;cam.position.y+=Math.sin(t*1.7)*.06;cam.lookAt(L);return s}

// ---------- state ----------
const ladderPose=(x,zf,L,alpha)=>{const dir=V(0,Math.sin(alpha),Math.cos(alpha));return {foot:V(x,0,zf),dir,n:V(0,-Math.cos(alpha),Math.sin(alpha)),L}};
const placeLadder=(m,P)=>{m.position.copy(P.foot);m.quaternion.setFromUnitVectors(UP,P.dir);m.visible=true};
function riseObj(o,p,depth){o.visible=p>0;o.position.y=(o.userData.y0||0)-depth*(1-eback(p))}

function update(t){
 puffs.begin();flamesO.begin();flamesI.begin();
 // ---- sky
 const night=pr(t,10.3,11)*(1-pr(t,13.8,14.2)), eve=pr(t,66.3,66.7)*(1-pr(t,70.8,71.1));
 let tl=0;if(t>=70.8&&t<74.4){tl=(.5-.5*Math.cos((t-70.8)*Math.PI*2/0.72))*(1-pr(t,73.9,74.4))}
 const dusk=pr(t,78.0,79.2);
 const nw=Math.max(night,tl);mixSky([['day',Math.max(.0001,1-nw-eve-dusk)],['night',nw],['eve',eve],['dusk',dusk]]);
 // ---- ground / moat
 const dig=pr(t,33.9,34.9);lid.position.y=.012-3.4*eio(dig);lid.visible=dig<1;
 water.visible=t>35;water.position.y=lerp(-3.2,-.7,eo(pr(t,35,36.2)));waterTex.offset.set(t*.03,t*.012);
 if(dig>0&&dig<1)for(let k=0;k<4;k++)dust(0,0,MO*2-2,MO*2-2,dig,50+k*7,0,0x9a7650);
 // ---- palisade
 const palVis=t>=6.8&&t<14.6;palis.visible=palVis;
 if(palVis){PAL.forEach((L,i)=>{const p=pr(t,6.9+L.u*2.3,7.25+L.u*2.3),ti=11.9+hash(i*3.1)*.9,b=pr(t,ti,ti+1.3),col=pr(t,13.3+hash(i)*.4,13.9+hash(i)*.4);
  const y=-5.8*(1-eback(p)),sy=L.h/5*(1-.7*col);_q.setFromEuler(_e.set((hash(i*7)-.5)*.8*col,0,(hash(i*5)-.5)*.8*col));_m.compose(_p.set(L.x,y,L.z),_q,_s.set(1,sy,1));palis.setMatrixAt(i,_m);
  palis.setColorAt(i,_c.setRGB(lerp(1,.17,b),lerp(1,.12,b),lerp(1,.1,b)));
  const fl=pr(t,ti,ti+.4)*(1-pr(t,13.4,14.1));if(fl>0&&i%2==0)fire(L.x,y+sy*5-.5,L.z,1.3*fl,t,i);
  if(p>0&&p<1&&i%6==0)puff(L.x,.3,L.z,.8*Math.sin(Math.PI*p),0xd9c9a8);
  if(b>.3&&i%5==0&&t<14.2){const sp=(t*.7+hash(i))%1;puff(L.x+sp*3,y+sy*5+sp*9,L.z+sp*1.5,(.8+sp*2.5)*(1-pr(t,13.6,14.2)),0x5b5550)}});
  palis.instanceMatrix.needsUpdate=true;palis.instanceColor.needsUpdate=true}
 fireL.intensity=(t>11.9&&t<14.1)?(pr(t,11.9,12.5)*(1-pr(t,13.5,14.1))*(60+15*Math.sin(t*20))):0;
 // ---- walls
 SEGS.forEach((s,k)=>{const p=pr(t,14.5+k*.22,15.5+k*.22);riseObj(walls[k],p,WH+.3);dust(s.cx,s.cz,s.lx+1,s.lz+1,pr(t,14.5+k*.22,16+k*.22),k*20)});
 const mVis=t>=22.6;merl.visible=mVis;if(mVis){MER.forEach((m,i)=>{const p=pr(t,22.6+(i/MER.length)*1.0,22.9+(i/MER.length)*1.0);_q.setFromEuler(_e.set(0,m.ry,0));_m.compose(_p.set(m.x,WH,m.z),_q,_s.set(1,Math.max(.001,eback(p)),1));merl.setMatrixAt(i,_m)});merl.instanceMatrix.needsUpdate=true}
 TOW.forEach((g,k)=>{const p=pr(t,26+k*.28,26.9+k*.28);riseObj(g,p,16);const rp=pr(t,26.9+k*.28,27.3+k*.28);g.userData.roof.scale.setScalar(Math.max(.001,eback(rp)));dust(g.position.x,g.position.z,8,8,pr(t,26+k*.28,27.6+k*.28),k*30+100)});
 const gp=pr(t,38.3,39.0);GT.forEach((g,k)=>{riseObj(g,gp,14);g.userData.roof.scale.setScalar(Math.max(.001,eback(pr(t,38.9,39.3))))});riseObj(arch,gp,12);dust(0,21,13,5,pr(t,38.3,39.6),300);
 for(const g of[...TOW,...GT]){g.userData.pole.visible=t>=74.4}FLAGS.forEach(f=>f.visible=t>=74.4);donjPole.visible=t>=74.4;
 if(t>=74.4){const fp=flagGeo.attributes.position,a=fp.array;for(let i=0;i<fp.count;i++){const x=flagP0[i*3];a[i*3+2]=Math.sin(x*2.2-t*7)*.25*x/2.2;a[i*3+1]=flagP0[i*3+1]+Math.sin(x*1.5-t*5)*.06*x}fp.needsUpdate=true}
 // portcullis & bridge
 portc.visible=gp>=1;let py=4.8;if(t>=42.4&&t<47.7)py=4.8*(1-eback(pr(t,42.4,42.85)));if(t>=47.7&&t<49.6)py=4.8;if(t>=49.6)py=0;if(t>=74.4&&t<78)py=4.8;portc.position.y=py;
 bridge.visible=gp>=1;let ba=0;if(t>=40.4&&t<41.4)ba=-1.45*eio(pr(t,40.4,41.3));else if(t>=49.6&&t<74.4)ba=-1.45;bridge.rotation.x=ba;
 chains.forEach((c,k)=>{c.visible=bridge.visible;const sx=k?2.8:-2.8;const a=V(sx,9.8,21.6),b=V(sx,.3,11.6).applyMatrix4(bridge.matrixWorld.compose(bridge.position,bridge.quaternion,bridge.scale));const d=b.clone().sub(a);c.position.copy(a).addScaledVector(d,.5);c.scale.set(1,d.length(),1);c.quaternion.setFromUnitVectors(UP,d.normalize())});
 const mp=pr(t,44.2,44.7);machi.visible=mp>0;machi.scale.set(1,1,1);machi.position.z=-1.6*(1-eback(mp));
 // donjon
 const dp=pr(t,49.5,50.8);riseObj(donj,dp,21);dust(0,-6,13,13,pr(t,49.5,51.4),400);
 const sp=pr(t,51.6,52.1),burn=pr(t,54.2,55.0),drop=pr(t,54.9,55.5);dstair.visible=sp>0&&t<55.5;dstair.scale.setScalar(Math.max(.001,eback(sp)));
 STEPS.forEach((s,i)=>{const h=hash(i*2.7);s.position.copy(s.userData.p0);s.position.y-=drop*drop*(6+h*3);s.rotation.set(drop*(h-.5)*2,0,drop*(hash(i)-.5)*2);if(burn>0&&i%2==0)fire(s.position.x,s.position.y+.1,s.position.z,1.1*burn*(1-drop),t,i)});
 if(burn>.2&&t<55.5)for(let k=0;k<5;k++){const q=(t*.8+k*.2)%1;puff(9-k*1.8+q*2,3+q*6,2.5+q*2,.2+q*.6,0x5b5550)}
 // well/granary
 const wp=pr(t,63.9,64.4);well.visible=wp>0;well.scale.setScalar(Math.max(.001,eback(wp)));const grp_=pr(t,64.8,65.3);gran.visible=grp_>0;gran.scale.setScalar(Math.max(.001,eback(grp_)));
 for(let i=0;i<SACKN;i++){const p=pr(t,65.0+i*.035,65.25+i*.035),row=Math.floor(i/9),k=i%9;_m.compose(_p.set(-1.5+(k%3)*1.0+(row%2)*.5,.75+row*.62,-1+Math.floor(k/3)*.95),_q.setFromEuler(_e.set(0,i,0)),_s.set(1,.8,1).multiplyScalar(Math.max(.001,eback(p))));sacks.setMatrixAt(i,_m)}sacks.instanceMatrix.needsUpdate=true;
 // tents
 TENTS.forEach((tn,i)=>{const p=t>=66.3&&t<74.6?1-pr(t,72.6+hash(i)*.8,73.2+hash(i)*.8):0;tn.visible=p>0;tn.scale.setScalar(Math.max(.001,p))});
 // cannon
 cannon.visible=t>=78;{const rec=t>80?Math.exp(-(t-80)*5)*Math.sin(Math.min(1,(t-80)*8)*Math.PI)*.9:0;cannon.userData.c.position.z=-rec;cannon.rotation.y=Math.atan2(12-27,21.5-82)}
 const mz=V(27,3.6,82).add(V(12-27,0,21.5-82).normalize().multiplyScalar(3));
 flash.visible=t>=80&&t<80.18;flash.position.copy(mz);flash.scale.setScalar(1.5+pr(t,80,80.18)*3);
 const bu=pr(t,80.02,80.62);cball.visible=bu>0&&bu<1;cball.position.set(lerp(mz.x,12,bu),lerp(mz.y,6,bu)+4*4*bu*(1-bu),lerp(mz.z,22,bu));
 if(t>80)for(let k=0;k<10;k++){const a=pr(t,80+k*.03,81.8+k*.05);if(a>0&&a<1)puff(mz.x+(hash(k)-.5)*1.5+a*(3+hash(k*2)*4),mz.y+a*3*hash(k*3),mz.z-a*1.5,(.25+.8*a)*(1-a*.6),0xbdb6ad)}
 debris.visible=t>80.62;if(debris.visible){const tt=t-80.62;for(let i=0;i<DEB;i++){const vx=(hash(i)-.5)*14,vy=4+hash(i*2)*12,vz=4+hash(i*3)*10;const y=Math.max(.3,6+vy*tt-9.8*tt*tt*.5);_m.compose(_p.set(12+vx*tt,y,21.5+vz*tt),_q.setFromEuler(_e.set(tt*hash(i)*9,tt*4,0)),_s.setScalar(.6+hash(i*4)));debris.setMatrixAt(i,_m)}debris.instanceMatrix.needsUpdate=true;
  for(let k=0;k<16;k++){const a=pr(t,80.62+k*.02,82.2);if(a<1)puff(12+(hash(k)-.5)*8*a,4+a*6*hash(k+1),23+a*5*hash(k+2),(1.5+3*a)*(1-a*.5),0xd8ccb5)}}
 // ram
 ram.visible=false;
 if(t>=17.9&&t<19.3){ram.visible=true;const hit=18.6;let z=t<hit?lerp(38,25.0,eo(pr(t,17.9,hit))):25.0+2.2*Math.sin(pr(t,hit,19.3)*Math.PI)*Math.exp(-(t-hit)*1.5);ram.position.set(-12,0,z);ram.rotation.set(0,Math.PI,0);
  if(t>hit)for(let k=0;k<8;k++){const a=pr(t,hit,hit+.7);puff(-12+(hash(k)-.5)*4*(1+a),2+a*3*hash(k*3),21.8+a*2*hash(k*4),(.5+1.5*a)*(1-a),0xd9c9a8)}}
 if(t>=68&&t<69.5){ram.visible=true;const e=68.65;let z,y=0,rx=0;if(t<e){z=lerp(52,34.5,pr(t,68,e))}else{const a=pr(t,e,69.4);z=34.5-3.5*eo(a);y=-5.5*a*a;rx=-.7*eo(a)}ram.position.set(0,y,z);ram.rotation.set(rx,Math.PI,0);
  if(t>e+.15)for(let k=0;k<12;k++){const a=pr(t,e+.15,e+.85);puff((hash(k)-.5)*5,-.6+a*4*hash(k*2),30+(hash(k*3)-.5)*4,(.6+1.4*a)*(1-a),0xe8f6ff)}}
 // ladders
 ladS.forEach(m=>m.visible=false);ladL.forEach(m=>m.visible=false);
 RED.begin();BLUE.begin();VIL.begin();arrowsI.begin();arrowF.begin();
 const phi=Math.atan2(9,25-21.5), ladderS=[];
 if((t>=19.3&&t<25.8)||(t>=28.6&&t<31.6)){LAD_X.forEach((x,k)=>{const rp=t<25.8?pr(t,19.8+k*.15,20.5+k*.15):1;const alpha=lerp(.0,Math.PI-phi,eback(rp));const P=ladderPose(x,25,10.2,alpha);placeLadder(ladS[k],P);ladderS.push(P)})}
 // ---- crowds by shot
 if(t<3.05){for(let r=0;r<14;r++)for(let c=0;c<18;c++){const i=r*18+c;const x=(c-8.5)*1.7+(hash(i)-.5)*.5,z=150+r*1.8-t*1.4+(hash(i*2)-.5)*.5;RED.add(x,0,z,Math.PI,t*7+i,1)}}
 if(t>=3&&t<6.6){for(let i=0;i<10;i++){const a=hash(i*5)*6.28+t*.25*(i%2?1:-1),r=6+hash(i)*10;VIL.add(Math.cos(a)*r,0,Math.sin(a)*r*.8+2,-a+(i%2?0:Math.PI),t*6+i,1)}}
 if(t>=10.1&&t<14){for(let i=0;i<26;i++){const x=-22+i*1.75,z=57+(i%2)*1.4;RED.add(x,0,z,Math.PI,0,0);for(let v=0;v<2;v++){const t0=11.0+hash(i*3+v)*1.5;const u=pr(t,t0,t0+1.1);arrow([x,1.8,z-.6],[PAL[Math.floor(hash(i*7+v)*PAL.length)].x*.9,3+hash(i)*2,PAL[Math.floor(hash(i*7+v)*PAL.length)].z*.95],u,10,true)}}}
 if(t>=17.9&&t<19.3){for(let k=0;k<6;k++){const sx=k%2?1:-1,o=Math.floor(k/2);RED.add(-12+sx*1.9,0,ram.position.z+.8+o*1.3-1.3,Math.PI,t*9+k,t<18.6?1:.3)}}
 if((t>=19.3&&t<25.8)||(t>=28.6&&t<31.6)){
  ladderS.forEach((P,k)=>{for(let c=0;c<2;c++){let s;if(t<25.8)s=lerp(0,7.5-c*3.2,pr(t,20.8+k*.1+c*.3,22.6+k*.1+c*.3));else s=lerp(1,8-c*3.4,pr(t,28.6+c*.3,31.2));
   let fall=t<25.8?pr(t,24.9+k*.12+c*.15,25.6+k*.12+c*.15):0;const pos=P.foot.clone().addScaledVector(P.dir,s).addScaledVector(P.n,.28);
   if(fall>0){pos.y=lerp(pos.y,.0,fall*fall);pos.z+=fall*3}RED.add(LAD_X[k],pos.y-.15,pos.z,Math.PI,t*8+k*2+c,1,{rx:fall>0?-fall*1.5:-.25})}
   RED.add(LAD_X[k]+1.2,0,27+(k%2),Math.PI+.3,0,0);RED.add(LAD_X[k]-1.4,0,28.5,Math.PI-.2,0,0)})}
 if(t>=23.6&&t<25.8){[-17.5,-13,-6.5,-11.2,6.5,11.2,13,17.5].forEach((x,i)=>{const ap=pr(t,23.6+i*.05,24);if(ap<=0)return;BLUE.add(x,WH,20.2,0,0,0);const t0=24.6+hash(i)*.4,u=pr(t,t0,t0+.5);arrow([x+.3,WH+1.6,20.8],[LAD_X[i%4],4+hash(i)*3,25],u,.6,false)})}
 if(t>=28.6&&t<31.6){for(let i=0;i<3;i++)BLUE.add(18.5+i*1.3,14,21.6+(i%2)*.6,-1.2,0,0);
  sights.forEach((sm,k)=>{const P=ladderS[k];if(!P){sm.visible=false;return}const s=lerp(1,8,pr(t,28.6,31.2));const tgt=P.foot.clone().addScaledVector(P.dir,s).addScaledVector(P.n,.28);tgt.y+=1.1;const a=V(20,15.5,23.5);const d=tgt.clone().sub(a);
   const g=pr(t,29.2+k*.12,29.7+k*.12);sm.visible=g>0;sm.position.copy(a);sm.scale.set(1,d.length()*g,1);sm.quaternion.setFromUnitVectors(UP,d.normalize())})} else sights.forEach(s=>s.visible=false);
 if(t>=44.1&&t<47.7){for(let i=0;i<9;i++){const hit=pr(t,46.6+hash(i)*.3,47.2);const x=-2.4+(i%4)*1.6+(hash(i)-.5)*.6,z0=23+Math.floor(i/4)*1.6;RED.add(x,.45,z0+hit*hit*8,hit>0?0:Math.PI,t*10+i,hit>0?1:0,{rz:Math.sin(t*20+i)*.2*hit})}
  for(let i=0;i<4;i++)BLUE.add(-2.4+i*1.6,11.2,21.7,Math.PI*0,0,0)}
 streams.begin();if(t>=46.3&&t<47.7){for(let k=0;k<4;k++){const u=pr(t,46.3+k*.06,46.7+k*.06),e=1-pr(t,47.3,47.7);if(u>0)streams.put(_p.set(-2.4+k*1.6,9.7,22.3),Q0,_s.set(e,9.3*u,e));if(u>=1)for(let j=0;j<4;j++){const q=(t*1.3+j*.25+k*.1)%1;puff(-2.4+k*1.6+(hash(j+k)-.5)*2,.6+q*3,22.6+(hash(j)-.5)*2,(.25+q*.6)*e,0xf2fbff)}}}streams.end();
 if(t>=47.7&&t<49.4){for(let i=0;i<22;i++){const st=47.7+hash(i)*.8,u=pr(t,st,st+1.2);if(u<=0)continue;RED.add((hash(i*3)-.5)*5*(1+u*2),.0,lerp(32,6,u)+(hash(i*2)-.5)*2,Math.PI,t*11+i,1)}}
 if(t>=63.7&&t<66.5){for(let i=0;i<6;i++){const a=hash(i*5)*6.28+t*.3,r=5+hash(i)*5;VIL.add(Math.cos(a)*r,0,Math.sin(a)*r*.6+9,-a,t*6+i,1)}}
 if(t>=66.5&&t<74.4){const tot=620,keep=t<72.4?tot:Math.floor(tot*(1-pr(t,72.4,73.6)));const leave=pr(t,73.2,74.4);
  for(let i=0;i<keep;i++){const ring=i%4,a=-0.15+(hash(i*1.3))*(Math.PI*1.3)-Math.PI*.15;const r=40+ring*4.5+hash(i*2)*3;let x=Math.cos(a)*r,z=Math.sin(a)*r+6;if(z<-20)z=-20-hash(i)*5;
   if(t>=68&&t<69.5&&i<8){x=(i%2?2:-2);z=ram.position.z+2+Math.floor(i/2)*1.3}RED.add(x,0,z+leave*30,Math.atan2(-x,-z)+(leave>0?Math.PI:0),t*8+i,leave>0?1:(i<8&&t>=68&&t<68.7)?1:0)}}
 if(t>=69.5&&t<70.8){LAD_X.slice(0,3).forEach((x,k)=>{const phiL=Math.atan2(9,34-21.5);const f=pr(t,69.7+k*.12,70.6+k*.12);const alpha=lerp(Math.PI-phiL,.25,f*f);const P=ladderPose(x,34,15.8,alpha);placeLadder(ladL[k],P);
  for(let c=0;c<3;c++){const s=11-c*3.6;const pos=P.foot.clone().addScaledVector(P.dir,s).addScaledVector(P.n,.28);RED.add(x,pos.y-.15,pos.z,Math.PI,t*7+c,f>0?0:1,{rx:-.3-f*1.2})}
  if(f>.6)for(let j=0;j<5;j++){const q=pr(t,69.7+k*.12+.55,70.8);puff(x+(hash(j+k)-.5)*3,-.5+q*2,40+(hash(j)-.5)*3,(1+q)*(1-q),0xe8f6ff)}})}
 if(t>=66.5){const nDef=t>=74.4?44:32;for(let i=0;i<nDef;i++){const side=i%4,o=-14+(Math.floor(i/4)%8)*4;let x,z,ry;if(side==0){x=o;z=20;ry=0}else if(side==1){x=20;z=o;ry=Math.PI/2}else if(side==2){x=-20;z=o;ry=-Math.PI/2}else{x=o;z=-20;ry=Math.PI}
  if(Math.abs(x)<4&&z>15)continue;const jump=t>=74.4?Math.abs(Math.sin(t*6+i))*.5:0;BLUE.add(x,WH+jump,z,ry,0,0)}}
 // villagers waving victory around courtyard
 if(t>=74.4&&t<78){for(let i=0;i<12;i++){const a=i/12*6.28+t*.2;VIL.add(Math.cos(a)*9,Math.abs(Math.sin(t*7+i))*.4,Math.sin(a)*6+8,-a,0,0)}}
 RED.end();BLUE.end();VIL.end();arrowsI.end();arrowF.end();
 // ---- hero
 hero.g.visible=(t>=3&&t<6.6)||(t>=47.7&&t<49.4)||(t>=74.4&&t<78);hero.armR.rotation.set(0,0,0);hero.armL.rotation.set(0,0,0);hero.legL.rotation.x=0;hero.legR.rotation.x=0;hero.hd.rotation.set(0,0,0);
 if(t>=3&&t<6.6){hero.g.position.set(0,0,9.8);hero.g.rotation.y=0;const r=eback(pr(t,5.5,5.9));hero.armR.rotation.x=-2.6*r;hero.armR.rotation.z=-.3*r;hero.hd.rotation.x=-.1*r;hero.armL.rotation.z=.15+Math.sin(t*2)*.05;
  if(t<5.5){hero.hd.rotation.y=Math.sin(t*1.5)*.15}}
 if(t>=47.7&&t<49.4){const u=pr(t,47.7,49.4);hero.g.position.set(lerp(5,0,u),0,lerp(10,0.8,u));hero.g.rotation.y=Math.PI+.3;const s=Math.sin(t*14);hero.legL.rotation.x=s*.8;hero.legR.rotation.x=-s*.8;hero.armL.rotation.x=-s*.7;hero.armR.rotation.x=s*.7}
 if(t>=74.4&&t<78){hero.g.position.set(0,20,-2.2);hero.g.rotation.y=0;const w=Math.sin(t*8);hero.armR.rotation.z=-2.6;hero.armR.rotation.x=-.2+w*.1;hero.armL.rotation.z=2.5+w*.2;hero.hd.rotation.x=-.12}
 // ---- dioramas
 const shot=shotAt(t);D1.visible=shot.d==1;D2.visible=shot.d==2;MINERS.begin();
 if(D1.visible){const prog=t<36?pr(t,31.9,33.6):1;const tx=lerp(6.5,-4.6,eio(prog));const tun=D1.userData.tun;tun.scale.x=Math.max(.01,6.5-tx+.7);tun.position.x=(tx+7)/2-.35;
  D1.userData.props.forEach((p,k)=>{const px=6-k*1.5;p.visible=px>tx+.6;p.position.x=px});
  const moat=t>36;D1.userData.lid.visible=!moat;D1.userData.water.visible=moat;
  const fl=pr(t,36.7,37.0),sp_=pr(t,37.0,37.7),up=pr(t,37.6,38.2);const fa=D1.userData.fall;fa.visible=fl>0;fa.scale.y=Math.max(.01,fl);fa.position.y=-3.2-.6*fl;
  const fd=D1.userData.flood;fd.visible=sp_>0;const x0=lerp(2,tx,sp_),x1=lerp(2,7.4,sp_);fd.scale.x=Math.max(.01,x1-x0);fd.position.x=(x0+x1)/2;
  const sf=D1.userData.sfill;sf.visible=up>0;sf.scale.y=Math.max(.01,up*5.2);sf.position.y=-6.2+up*5.2/2;
  for(let i=0;i<2;i++){let x=tx+.6+i*1.1,y=-6.2,ph=t*9+i*2,w=1,ry=-Math.PI/2;if(sp_>0){const s=eo(pr(t,37.0+i*.1,37.6));x=lerp(x,7,s);y=lerp(-6.2,-1.5,up);w=.2;ry=Math.PI/2}MINERS.add(TX+x,DY+y,3.2,ry,ph,w,{s:.8,rz:sp_>0?Math.sin(t*6+i)*.3:0})}
  MINERS.add(TX+8.2,DY+0,2.2,-.6,0,0,{s:.9})}
 MINERS.end();
 if(D2.visible){const tb=D2.userData.tube;const n=tb.geometry.index.count;const g=pr(t,57.3,58.4);tb.geometry.setDrawRange(0,Math.floor(n*g/6)*6);tb.visible=g>0;
  const hp=D2.userData.curve.getPointAt(Math.max(.001,g)),ht=D2.userData.curve.getTangentAt(Math.max(.001,g));D2.userData.head.position.copy(hp);D2.userData.head.quaternion.setFromUnitVectors(UP,ht);D2.userData.head.visible=g>0;
  const place=(F,a,dirSign,app)=>{F.g.visible=app>0;const r=1.85;F.g.position.set(Math.cos(a)*r,stepY(a),Math.sin(a)*r);const d=V(-Math.sin(a),0,Math.cos(a)).multiplyScalar(dirSign);F.g.rotation.set(0,Math.atan2(d.x,d.z),0);F.g.scale.setScalar(.95*Math.max(.001,eback(app)))};
  place(defF,SP.a0+SP.da*11.6,-1,pr(t,58.8,59.2));place(attF,SP.a0+SP.da*7.4,1,pr(t,61.9,62.3));
  // defender: swings freely (right arm on outer side)
  const sw=t>60.8?Math.sin((t-60.8)*7):0;defF.armR.rotation.set(-1.0-.9*Math.max(0,sw),0,-.4-.5*Math.abs(sw));defF.armL.rotation.set(-.6,0,.25);
  // attacker: swing blocked by newel
  const as=t>62.4?Math.min(1,(t-62.4)*5):0;const blocked=as*(1-.35*Math.max(0,Math.sin((t-62.4)*14))*pr(t,62.6,62.7));attF.armR.rotation.set(-1.2*blocked,0,1.0*blocked);attF.armL.rotation.set(-.6,0,.25);
  if(t>62.62&&t<63.3){const nw=V(SX,DY,0);for(let k=0;k<6;k++){const a=pr(t,62.62,63.1);const aa=SP.a0+SP.da*7.4;puff(SX+Math.cos(aa)*.6+(hash(k)-.5)*a*1.5,DY+stepY(aa)+2+(hash(k*2)-.2)*a*1.5,Math.sin(aa)*.6+(hash(k*3)-.5)*a,.15*(1-a),0xffe066)}}}
 puffs.end();flamesO.end();flamesI.end();dimBar.visible=t>=16.3&&t<17.9;
 // ---- shadow focus
 const f=shot.f;sunL.target.position.set(f[0],f[1],f[2]);sunL.position.set(f[0]+SUN.x*160,f[1]+SUN.y*160,f[2]+SUN.z*160);
 return shot}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('враги замок частокол острых огненные стрелы сгорает камня три метра таран лестницы зубцы стрелять башни сбоку копать ров водой затопит мост подъёмным железную решётку машикули кипяток донжоне втором этаже сжечь часовой правой мешает колодец зерно два года пришли тонет рву падают полгода уходят поздравляю построил пушки спасёт'.split(' '));
const clean=s=>s.replace(/[.,:!?—]/g,'').replace(/…/,'…');
const GROUPS=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cur.map(j=>WORDS[j][0]).join(' ').length;if(/[.,:!?…]$/.test(w[0])||gap>.3||cur.length>=3||len>13||!nx){GROUPS.push(cur);cur=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase().replace('…','')),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 const sp=fs*.42;let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+sp*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.205;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2;const sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);
  g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#1d130d';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':'#ffffff';if(!o.k&&o.act)g2.fillStyle='#fff3b0';g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
const TAGS=[['ДЕРЕВНЯ',3.65,6.6,[12,4.5,-9]],['ЛЕС',4.35,6.6,[-28,9,-52]],['КАМЕНЬ',4.9,6.6,[ROCKP[0],3.5,ROCKP[1]]],['ЧАСТОКОЛ',7.7,10.1,[20,5.8,6]],['3 МЕТРА',16.5,17.9,[3.25,10.2,20]],
 ['ТАРАН',18.2,19.3,()=>[ram.position.x,4.6,ram.position.z]],['ЛЕСТНИЦЫ',20.6,22.3,[-9.5,7.5,22.5]],['ЗУБЦЫ',23.0,23.8,[2,10.8,21.2]],['БАШНИ',26.9,28.6,[20,15,20]],['ВИД СБОКУ',30.6,31.6,[-9.5,6,23.5]],
 ['ПОДКОП',32.6,33.8,[TX+1.5,DY-4.2,4]],['РОВ',34.7,36.2,[30,0,12]],['ЗАТОПИТ!',37.4,38.3,[TX+3,DY-4.4,4]],['ПОДЪЁМНЫЙ МОСТ',40.5,41.4,[0,6,24]],['РЕШЁТКА',42.6,44.1,[0,6.4,21.3]],
 ['МАШИКУЛИ',44.4,46.2,[0,10.6,22.9]],['КИПЯТОК',46.8,47.7,[0,4,23]],['ДОНЖОН',50.3,51.9,[0,21,-6]],['ВХОД НА 2 ЭТАЖЕ',52.7,54.2,[0,10.2,0.1]],['ПО ЧАСОВОЙ',57.7,60.0,[SX+1.5,DY+8.2,1.8]],
 ['ПРАВАЯ РУКА',60.1,61.9,()=>{const p=V(0,0,0);defF.tool.getWorldPosition(p);return [p.x,p.y+.3,p.z]}],['МЕШАЕТ СТЕНА',62.65,63.7,[SX,DY+6.6,.5]],['КОЛОДЕЦ',64.0,66.5,[3.6,3.6,5]],['ЗЕРНО НА 2 ГОДА',65.3,66.5,[-4.2,4.6,5]],['ПУШКИ',79.6,81.6,[27,4.6,82]]];
function drawTag(text,sx,sy,p){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px Russo`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
 let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';
 g2.strokeStyle='#22170f';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle='#ffd23f';g2.fill();g2.stroke();
 g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
 g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle='#ffd23f';g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#22170f';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
function tags(t){for(const [txt,a,b,anc] of TAGS){if(t<a||t>=b)continue;const A=typeof anc=='function'?anc():anc;_v.set(A[0],A[1],A[2]).project(cam);if(_v.z>1)continue;
 const sx=(_v.x+1)/2*W,sy=(1-_v.y)/2*H;drawTag(txt,cl(sx,40*FS,W-40*FS),cl(sy,H*.3,H*.93),pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}}
function bigText(text,y,p,col='#ffd23f',size=120){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px Russo`;g2.textAlign='center';g2.textBaseline='middle';g2.translate(W/2,y);g2.scale(s,s);g2.lineJoin='round';g2.lineWidth=size*FS*.2;g2.strokeStyle='#1d130d';g2.strokeText(text,0,0);g2.fillStyle=col;g2.fillText(text,0,0);g2.restore()}
function overlay(t){g2.drawImage(R.domElement,0,0);
 if(t>=70.9&&t<74.4){const m=1+Math.min(5,Math.floor(pr(t,70.9,73.9)*6));bigText(`${m} ${m==1?'МЕСЯЦ':m<5?'МЕСЯЦА':'МЕСЯЦЕВ'}`,H*.33,pr(t,70.9,71.15)*(1-pr(t,74.2,74.4)),'#ffd23f',96)}
 tags(t);caption(t);
 if(t>=74.7&&t<77.9){} }

// ---------- render ----------
window.renderAt=(t)=>{const shot=update(t);camFor(t);sky.position.copy(cam.position);
 // camera shake on cannon impact & ram hits
 if(t>80.62&&t<81.4){const k=(1-pr(t,80.62,81.4))*.35;cam.position.x+=Math.sin(t*90)*k;cam.position.y+=Math.cos(t*77)*k}
 if(t>18.6&&t<19){const k=(1-pr(t,18.6,19))*.15;cam.position.y+=Math.sin(t*80)*k}
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,81.7,83.0);post.uniforms.flash.value=(t>=80&&t<80.25?.5*(1-pr(t,80,80.25)):0);
 R.shadowMap.needsUpdate=true;cam.layers.enableAll();R.setRenderTarget(rtC);R.setClearColor(0x000000,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=nMat;sky.visible=false;R.setRenderTarget(rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;sky.visible=true;
 R.setRenderTarget(null);R.render(pS,pC);overlay(t);};
document.fonts.load(`80px Russo`).then(()=>{window.ready=true});
