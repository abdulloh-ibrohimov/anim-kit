// «Ты — ящерица → дракон». Storybook toon 3D with a real X-ray mode. Engine shared with ../penguin and ../castle.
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
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_v=new THREE.Vector3(),_c=new THREE.Color(),Q0=new THREE.Quaternion();

// ---------- textures ----------
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const scaleTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const n=10,s=w/n;for(let r=0;r<n+1;r++)for(let k=0;k<n+1;k++){const x=(k+(r%2)*.5)*s,y=r*s*.75;g.fillStyle='rgba(0,0,0,.10)';g.beginPath();g.arc(x,y,s*.5,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2.5;g.beginPath();g.arc(x,y,s*.5,.1*Math.PI,.9*Math.PI);g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(x-s*.12,y-s*.15,s*.14,0,7);g.fill()}});
const bellyTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=3;for(let y=8;y<h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
const rockTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#4a403c';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(${60+rnd()*60},${50+rnd()*45},${45+rnd()*40},.5)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*40,6+rnd()*22,rnd()*3,0,7);g.fill()}for(let i=0;i<120;i++){g.fillStyle=`rgba(${90+rnd()*40},${140+rnd()*50},70,.5)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*18,4+rnd()*10,rnd()*3,0,7);g.fill()}});
const grassTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#7fb24e';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${70+rnd()*60},${130+rnd()*60},${40+rnd()*30},.45)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*24,3+rnd()*10,rnd()*3,0,7);g.fill()}for(let i=0;i<60;i++){g.fillStyle='rgba(255,240,150,.6)';g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*2,0,7);g.fill()}});
const seaTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#2f7fb8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.lineCap='round';for(let i=0;i<16;i++){const x=rnd()*w,y=rnd()*h,l=14+rnd()*26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-6,x+l,y);g.stroke()}});
const lavaTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#ff7a1a';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(${70+rnd()*40},${25+rnd()*20},20,.92)`;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+(rnd()-.5)*70,y+(rnd()-.5)*70);g.fill()}g.fillStyle='rgba(255,230,120,.7)';for(let i=0;i<40;i++){g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*4,0,7);g.fill()}});
const gridTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#0f2440';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,200,255,.35)';g.lineWidth=2;for(let k=0;k<=8;k++){g.beginPath();g.moveTo(k*32,0);g.lineTo(k*32,h);g.stroke();g.beginPath();g.moveTo(0,k*32);g.lineTo(w,k*32);g.stroke()}});
const trussTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#eaf6ff';g.fillRect(0,0,w,h);g.strokeStyle='#3a6f9a';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.moveTo(w,0);g.lineTo(0,h);g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()});
const spotTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#f2d38a';g.fillRect(0,0,w,h);for(let i=0;i<34;i++){g.fillStyle='#9a5a2a';g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+(rnd()-.5)*44,y+(rnd()-.5)*44);g.fill()}});
const barkTex=ctex(64,128,(g,w,h)=>{g.fillStyle='#8a5e3a';g.fillRect(0,0,w,h);g.strokeStyle='rgba(50,30,15,.5)';g.lineWidth=3;for(let y=6;y<h;y+=12){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+4);g.stroke()}});

// ---------- materials ----------
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o)), basic=o=>new THREE.MeshBasicMaterial(o);
const M={rock:toon({map:rockTex}),grass:toon({map:grassTex}),sea:toon({map:seaTex}),lava:basic({map:lavaTex}),grid:toon({map:gridTex}),cliff:toon({color:0x5a4a44}),cliffG:toon({color:0x9a8a74}),
 dark:toon({color:0x2a2a30}),eyeW:basic({color:0xffffff}),pupil:basic({color:0x0b0b10}),vc:toon({vertexColors:true}),cloud:toon({color:0xffffff,fog:false}),
 bone:toon({color:0xf6efdc}),hollow:toon({map:trussTex}),heart:toon({color:0xd8343c}),lung:toon({color:0xf29aa7}),sac2:toon({color:0x9fe3ff}),stom:toon({color:0xc9a46a}),
 eso:toon({color:0xe8a0a0}),musc:toon({color:0xc8463e}),mouth:toon({color:0x7a2430,side:THREE.DoubleSide}),gasB:basic({color:0x9be35a}),airB:basic({color:0x8fe8ff}),
 scan:basic({color:0x7ff3ff,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),
 armor:toon({color:0xf6efdc}),flame:basic({color:0xffffff}),spark:basic({color:0xffe27a}),bomb:basic({color:0xff8a2a}),
 giraffe:toon({map:spotTex}),gDark:toon({color:0x6b4426}),quetz:toon({color:0x8d8478}),qCrest:toon({color:0xe0703a}),qBeak:toon({color:0xd9c8a0}),
 bird:toon({color:0x6b4a2f}),birdW:toon({color:0xf3efe6}),beak:toon({color:0xf3b72a}),bark:toon({map:barkTex}),leaf:toon({color:0x3f8f3a}),pine:toon({color:0x2f6b3a}),
 sand:toon({color:0xe3cf9a})};

// ---------- scene ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,0.03,4000);S.fog=new THREE.Fog(0xffffff,30,300);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:V(0,.2,-1)},sunCol:{value:new THREE.Color(1,.9,.6)},sunAmt:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(2000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot,sunCol,sunDir;uniform float sunAmt;varying vec3 vp;void main(){vec3 d=normalize(vp);float h=d.y;vec3 c=mix(bot,top,smoothstep(-.2,.5,h));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,600.)*3.+pow(s,8.)*.35)*sunAmt;gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff1dc,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.02;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe0f0ff,0x9fb4c8,1.2);S.add(hemi);
const lavaL=new THREE.PointLight(0xff6a2a,0,30,1.5);S.add(lavaL);
const mesh=(geo,mat,x=0,y=0,z=0,parent=S)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
const grp=(x=0,y=0,z=0,parent=S)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const box=(w,h,d,mat,x,y,z,parent=S)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
function cg(geo,hex){const c=new THREE.Color(hex);geo=geo.index?geo.toNonIndexed():geo;const n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo}
const tr=(geo,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{geo.scale(sx,sy,sz);if(rx)geo.rotateX(rx);if(ry)geo.rotateY(ry);if(rz)geo.rotateZ(rz);geo.translate(x,y,z);return geo};
const facet=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
function plane(w,d,mat,x,y,z,rep,parent=S){const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/rep,uv.getY(i)*d/rep);return mesh(g,mat,x,y,z,parent)}
const SPH=new THREE.SphereGeometry(1,28,18),SPHs=new THREE.SphereGeometry(1,14,10);
// cylinder between two points
const CYL=new THREE.CylinderGeometry(1,1,1,10);CYL.translate(0,.5,0);
function setSeg(m,a,b,r){_v.subVectors(b,a);const L=_v.length()||1e-4;m.position.copy(a);m.quaternion.setFromUnitVectors(UP,_v.multiplyScalar(1/L));m.scale.set(r,L,r)}

// ---------- ocean ----------
const ocean=plane(4000,4000,M.sea,200,-2.4,0,8);ocean.receiveShadow=true;
// ---------- ISLAND (origin) ----------
const isl=grp();
const islTop=mesh(new THREE.CylinderGeometry(34,37,4,56),M.cliff,0,-2,-30,isl);
{const g=new THREE.CircleGeometry(34,56);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*6);mesh(g,M.rock,0,.001,-30,isl).receiveShadow=true}
for(let i=0;i<30;i++){const a=hash(i*3)*6.28,r=36+hash(i*5)*3;const m=mesh(facet(new THREE.DodecahedronGeometry(1,0)),M.cliff,Math.cos(a)*r,-2.2,-30+Math.sin(a)*r,isl);m.scale.set(2+hash(i)*2,1+hash(i*2),2+hash(i*4)*2)}
const VOL=V(0,0,-48);
const volc=mesh(facet(new THREE.CylinderGeometry(4.2,30,27,22,3,true)),M.cliff,VOL.x,13.5,VOL.z,isl);
{const p=volc.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>-13&&y<13){p.setX(i,p.getX(i)*(1+(hash(i)-.5)*.08));p.setZ(i,p.getZ(i)*(1+(hash(i*3)-.5)*.08))}}volc.geometry.computeVertexNormals()}
const crater=mesh(new THREE.CircleGeometry(4.1,22),M.lava,VOL.x,26.6,VOL.z,isl);crater.rotation.x=-Math.PI/2;
const streams=[];for(const ph of[0,.5,-.55,2.6]){const g=grp(VOL.x,0,VOL.z,isl);g.rotation.y=ph;const a=Math.atan2(27,26);const b=box(1.6+hash(ph*9)*1.2,.25,37.5,M.lava,0,13.6,13,g);b.rotation.x=a;streams.push(b)}
const flood=mesh(new THREE.CircleGeometry(1,64),M.lava,VOL.x,.04,VOL.z,isl);flood.rotation.x=-Math.PI/2;
for(let i=0;i<24;i++){const x=(hash(i*7)-.5)*40,z=-hash(i*11)*28+2.5;if(Math.abs(x)<1.5&&z>-1.5)continue;const m=mesh(facet(new THREE.DodecahedronGeometry(1,0)),M.cliff,x,0,z,isl);const s=.2+hash(i)*.7;m.scale.set(s*1.4,s*.7,s);m.castShadow=true}
function palm(x,z,h,lean,parent){const g=grp(x,0,z,parent);let p=V(0,0,0);for(let k=0;k<6;k++){const q=V(Math.sin(lean)*k*.25*h/6*1.5,(k+1)*h/6,0);const m=mesh(CYL,M.bark,0,0,0,g);setSeg(m,p,q,.13-k*.012);p=q}
 for(let k=0;k<7;k++){const a=k/7*6.28;const lf=mesh(facet(new THREE.ConeGeometry(.35,2.4,4)),M.leaf,p.x,p.y,p.z,g);lf.geometry.translate(0,1.2,0);lf.scale.set(1,1,.2);lf.rotation.set(0,a,1.3+hash(k)*.3,'YXZ')}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
palm(-3.5,-2,4,.2,isl);palm(4.2,-4,4.6,-.25,isl);palm(-6,-7,5,.15,isl);palm(7,-1,3.8,-.3,isl);
// ---------- MAINLAND (x=MX) ----------
const MX=420;const main=grp(MX,0,0);
{const b=box(300,4,300,M.cliffG,144,-2,0,main);plane(300,300,M.grass,144,.001,0,10,main).receiveShadow=true;}
for(let i=0;i<20;i++){const m=mesh(facet(new THREE.DodecahedronGeometry(1,0)),M.cliffG,-6-hash(i)*1.5,-2.2,(hash(i*3)-.5)*120,main);m.scale.set(1.5+hash(i*2),1.5+hash(i*4),2+hash(i*5)*2)}
function pine(x,z,h,parent){const g=grp(x,0,z,parent);mesh(CYL,M.bark,0,0,0,g).scale.set(.12*h/4,h*.35,.12*h/4);for(let k=0;k<3;k++){const c=mesh(facet(new THREE.ConeGeometry(h*.28-k*h*.06,h*.42,8)),M.pine,0,h*.35+k*h*.2+h*.2,0,g)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
for(let i=0;i<70;i++){const x=hash(i*13)*120+4,z=(hash(i*17)-.5)*140;if(Math.hypot(x,z)<9||(x>50&&x<75&&Math.abs(z)<12))continue;pine(x,z,3+hash(i)*4,main)}
for(let i=0;i<30;i++){const x=hash(i*19)*60,z=(hash(i*23)-.5)*60;if(Math.hypot(x,z)<4)continue;const m=mesh(facet(new THREE.DodecahedronGeometry(1,0)),M.cliffG,x,0,z,main);const s=.2+hash(i)*.5;m.scale.set(s*1.4,s*.7,s);m.castShadow=true}
// clouds
const cloudGeo=mergeGeometries([0,1,2,3,4].map(i=>tr(new THREE.SphereGeometry(1,12,8),(i-2)*1.3,(i%2)*.4,0,0,0,0,1.3-.15*Math.abs(i-2),1-.12*Math.abs(i-2),1)));
for(let i=0;i<26;i++){const a=hash(i*3)*6.28,r=300+hash(i*5)*500;const c=mesh(cloudGeo,M.cloud,200+Math.cos(a)*r,70+hash(i*7)*90,Math.sin(a)*r);const s=16+hash(i)*14;c.scale.set(s,s*.6,s*.8)}

// ---------- X-RAY STUDIO (y=-500) ----------
const SY=-500;const studio=grp(0,SY,0);plane(40,40,M.grid,0,0,0,1.2,studio).receiveShadow=true;{const w=plane(40,20,M.grid,0,10,-3,1.2,studio);w.rotation.x=0;w.geometry.rotateX(Math.PI/2)}

// ---------- giraffe / quetzalcoatlus / birds ----------
function makeGiraffe(parent,x,z,ry){const g=grp(x,0,z,parent);g.rotation.y=ry;for(const [lx,lz] of[[-.25,-.55],[.25,-.55],[-.25,.55],[.25,.55]]){const m=mesh(CYL,M.giraffe,lx,0,lz,g);m.scale.set(.07,1.85,.07);mesh(SPHs,M.gDark,lx,.04,lz,g).scale.set(.09,.06,.11)}
 const b=mesh(SPH,M.giraffe,0,2.05,0,g);b.scale.set(.42,.38,.8);const n=mesh(CYL,M.giraffe,0,0,0,g);setSeg(n,V(0,2.2,.55),V(0,4.6,1.35),.13);
 const hd=grp(0,4.75,1.45,g);mesh(SPH,M.giraffe,0,0,.08,hd).scale.set(.15,.15,.32);for(const sx of[-1,1]){mesh(CYL,M.gDark,sx*.06,.1,-.05,hd).scale.set(.02,.18,.02);mesh(SPHs,M.gDark,sx*.06,.29,-.05,hd).scale.setScalar(.035);
  mesh(SPHs,M.eyeW,sx*.12,.06,.08,hd).scale.setScalar(.04);mesh(SPHs,M.pupil,sx*.15,.06,.1,hd).scale.setScalar(.025);mesh(SPHs,M.eyeW,sx*.16,.075,.115,hd).scale.setScalar(.008);const e=mesh(SPHs,M.giraffe,sx*.17,.14,-.08,hd);e.scale.set(.1,.035,.05)}
 mesh(SPHs,M.gDark,0,-.02,.38,hd).scale.set(.1,.09,.08);const tl=mesh(CYL,M.giraffe,0,0,0,g);setSeg(tl,V(0,2.2,-.75),V(0,1.2,-.95),.025);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
const gir1=makeGiraffe(main,-3,5,2.36);
const QX=60;const gir2=makeGiraffe(main,QX+3.2,-1.5,-.9);
const quetz=grp(QX-1.5,0,0,main);quetz.rotation.y=.7;{const g=quetz;const b=mesh(SPH,M.quetz,0,1.7,0,g);b.scale.set(.32,.34,.55);
 for(const sx of[-1,1]){const a=mesh(CYL,M.quetz,0,0,0,g);setSeg(a,V(sx*.28,1.85,.25),V(sx*.55,.95,.7),.07);const a2=mesh(CYL,M.quetz,0,0,0,g);setSeg(a2,V(sx*.55,.95,.7),V(sx*.5,0,.95),.05);
  const wf=mesh(SPH,M.quetz,sx*.45,1.6,.0,g);wf.scale.set(.08,.5,.6);wf.rotation.x=.3;const l=mesh(CYL,M.quetz,0,0,0,g);setSeg(l,V(sx*.15,1.4,-.25),V(sx*.2,0,-.35),.05)}
 const n=mesh(CYL,M.quetz,0,0,0,g);setSeg(n,V(0,1.95,.45),V(0,4.35,1.3),.1);const hd=grp(0,4.45,1.35,g);hd.rotation.x=.35;mesh(SPH,M.quetz,0,0,0,hd).scale.set(.16,.2,.3);
 const bk=mesh(new THREE.ConeGeometry(.12,1.9,10),M.qBeak,0,-.05,1.15,hd);bk.rotation.x=Math.PI/2;const cr=mesh(SPH,M.qCrest,0,.25,-.35,hd);cr.scale.set(.04,.35,.45);cr.rotation.x=-.5;
 for(const sx of[-1,1]){mesh(SPHs,M.eyeW,sx*.13,.06,.12,hd).scale.setScalar(.045);mesh(SPHs,M.pupil,sx*.165,.06,.14,hd).scale.setScalar(.026);mesh(SPHs,M.eyeW,sx*.175,.075,.16,hd).scale.setScalar(.009)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
function makeBird(){const g=grp();const r=grp(0,0,0,g);r.scale.setScalar(2.2);const b=mesh(SPH,M.bird,0,0,0,r);b.scale.set(.06,.05,.15);const hd=grp(0,.03,.14,r);mesh(SPH,M.birdW,0,0,0,hd).scale.setScalar(.048);
 const bk=mesh(new THREE.ConeGeometry(.018,.06,8),M.beak,0,-.012,.055,hd);bk.rotation.x=Math.PI/2+.5;for(const sx of[-1,1]){mesh(SPHs,M.beak,sx*.028,.012,.03,hd).scale.setScalar(.014);mesh(SPHs,M.pupil,sx*.036,.012,.036,hd).scale.setScalar(.008);const br=box(.03,.007,.012,M.dark,sx*.026,.028,.03,hd);br.rotation.z=sx*.4}
 const wings=[-1,1].map(sx=>{const p=grp(sx*.04,.02,.02,r);const w1=box(.2,.01,.11,M.bird,sx*.1,0,0,p);const p2=grp(sx*.2,0,0,p);box(.17,.009,.09,M.bird,sx*.085,0,-.01,p2);box(.05,.008,.08,M.dark,sx*.19,0,-.015,p2);return {p,p2,sx}});
 box(.09,.01,.1,M.bird,0,0,-.18,r);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData={wings};return g}
const birds=[makeBird(),makeBird(),makeBird()];

// ---------- the dragon rig ----------
const Mb={body:toon({map:scaleTex,transparent:true}),belly:toon({map:bellyTex,transparent:true}),head:toon({map:scaleTex,transparent:true}),leg:toon({map:scaleTex,transparent:true}),
 mem:toon({side:THREE.DoubleSide,transparent:true}),sac:toon({transparent:true}),wbone:toon({}),horn:toon({color:0xf1e4c8}),claw:toon({color:0x2a2420}),iris:basic({color:0xffc933}),flint:toon({color:0x8a8f99}),tooth:toon({color:0xfffbea})};
scaleTex.repeat.set(4,4);
const SKIN=[Mb.body,Mb.belly,Mb.head,Mb.leg,Mb.mem,Mb.sac];
const drag=grp(),root=grp(0,0,0,drag);
const skinMeshes=[],inner=[],boneMeshes=[];
const sk=(geo,mat,x,y,z,parent)=>{const m=mesh(geo,mat,x,y,z,parent);skinMeshes.push(m);return m};
const inn=(geo,mat,x,y,z,parent)=>{const m=mesh(geo,mat,x,y,z,parent);inner.push(m);return m};
const bn=(geo,x,y,z,parent)=>{const m=inn(geo,M.bone,x,y,z,parent);boneMeshes.push(m);return m};
const dBody=sk(SPH,Mb.body,0,.12,0,root),dBelly=sk(SPH,Mb.belly,0,.1,.01,root),dNeck=sk(SPH,Mb.body,0,0,0,root);
const hd=grp(0,0,0,root);
const skull=sk(SPH,Mb.head,0,0,0,hd);skull.scale.set(.062,.05,.072);const snout=sk(SPH,Mb.head,0,-.01,.07,hd);snout.scale.set(.044,.03,.075);
const jaw=grp(0,-.024,.0,hd);const lj=sk(SPH,Mb.belly,0,0,.065,jaw);lj.scale.set(.04,.013,.082);const mouthIn=mesh(new THREE.CircleGeometry(1,20),M.mouth,0,.012,.065,jaw);mouthIn.rotation.x=-Math.PI/2;mouthIn.scale.set(.034,.07,1);
const flints=[];for(const sx of[-1,1]){for(let k=0;k<5;k++){const z=.04+k*.022;const t=mesh(new THREE.ConeGeometry(.0045,.014,5),Mb.tooth,sx*(.03-k*.002),-.036,z,hd);t.rotation.x=Math.PI;const lt=mesh(new THREE.ConeGeometry(.004,.012,5),Mb.tooth,sx*(.027-k*.002),.01,z+.01,jaw);
 const f=mesh(new THREE.BoxGeometry(.006,.012,.016),Mb.flint,sx*(.031-k*.002),-.034,z,hd);flints.push(f)}}
const eyes=[];for(const sx of[-1,1]){const e=grp(sx*.04,.02,.035,hd);mesh(SPHs,M.eyeW,0,0,0,e).scale.setScalar(.021);mesh(SPHs,Mb.iris,sx*.008,0,.006,e).scale.setScalar(.016);const pu=mesh(SPHs,M.pupil,sx*.016,0,.011,e);pu.scale.set(.0045,.013,.0045);
 mesh(SPHs,M.eyeW,sx*.016,.007,.015,e).scale.setScalar(.0042);const lid=mesh(SPHs,Mb.head,0,0,0,e);lid.scale.set(.023,.023,.023);e.userData.lid=lid;eyes.push(e);
 const br=sk(new THREE.BoxGeometry(.032,.009,.022),Mb.head,sx*.038,.042,.032,hd);br.rotation.z=sx*-.35;mesh(SPHs,M.pupil,sx*.014,-.004,.142,hd).scale.setScalar(.005)}
const horns=[];for(const sx of[-1,1]){const h=mesh(new THREE.ConeGeometry(.012,.07,8),Mb.horn,sx*.03,.035,-.04,hd);h.geometry=h.geometry.clone();h.geometry.translate(0,.035,0);h.rotation.set(-1.95,0,sx*-.25);horns.push(h);
 const h2=mesh(new THREE.ConeGeometry(.007,.035,6),Mb.horn,sx*.055,0,-.02,hd);h2.geometry=h2.geometry.clone();h2.geometry.translate(0,.017,0);h2.rotation.set(-1.7,0,sx*-1.1);horns.push(h2)}
const dSac=sk(SPH,Mb.sac,0,0,0,root);
// back spikes and tail
const spikes=[];for(let k=0;k<6;k++){const s=mesh(new THREE.ConeGeometry(.012,.035,6),Mb.horn,0,.2,.16-k*.06,root);s.geometry=s.geometry.clone();s.geometry.translate(0,.017,0);spikes.push(s)}
const tail=[];{let parent=grp(0,.12,-.2,root);tail.push(parent);for(let k=0;k<9;k++){const r0=.055*(1-k/9.5),len=.075;const m=sk(new THREE.CylinderGeometry(r0*.82,r0,len,12),Mb.body,0,0,-len/2,parent);m.geometry.rotateX(Math.PI/2);
 const v=bn(SPHs,0,0,-len/2,parent);v.scale.setScalar(r0*.35);const s=mesh(new THREE.ConeGeometry(.01,.03,6),Mb.horn,0,r0*.8,-len/2,parent);s.geometry=s.geometry.clone();s.geometry.translate(0,.015,0);spikes.push(s);
 const nx=grp(0,0,-len,parent);tail.push(nx);parent=nx}
 const tip=mesh(new THREE.ConeGeometry(.02,.05,4),Mb.horn,0,0,-.02,parent);tip.rotation.x=-Math.PI/2;tip.scale.set(1,1,.4);spikes.push(tip)}
// hind legs
const legs=[-1,1].map(sx=>{const hip=grp(sx*.075,.1,-.13,root);const th=sk(CYL,Mb.leg,0,0,0,hip);const kn=grp(sx*.07,-.01,0,hip);const sh=sk(CYL,Mb.leg,0,0,0,kn);const ft=grp(0,-.09,.0,kn);sk(SPH,Mb.leg,0,0,.02,ft).scale.set(.025,.01,.04);
 for(let k=-1;k<=1;k++){const c=mesh(new THREE.ConeGeometry(.005,.02,5),Mb.claw,k*.012,0,.06,ft);c.rotation.x=Math.PI/2}
 const tb=bn(CYL,0,0,0,hip),sb=bn(CYL,0,0,0,kn);setSeg(th,V(0,0,0),V(sx*.07,-.01,0),.024);setSeg(tb,V(0,0,0),V(sx*.07,-.01,0),.008);setSeg(sh,V(0,0,0),V(0,-.09,.01),.02);setSeg(sb,V(0,0,0),V(0,-.09,.01),.007);return {hip,kn,ft,sx}});
// wings (front limbs). Mirror parent S, wing frame WF rotated (roll). In WF: u = +X, v = -Z.
const NT=9;
const wings=[-1,1].map(sx=>{const S=grp(sx*.08,.13,.12,root);S.scale.x=sx;const WF=grp(0,0,0,S);const arm=mesh(CYL,Mb.wbone,0,0,0,WF);const fing=[0,1,2,3].map(()=>mesh(CYL,Mb.wbone,0,0,0,WF));
 const thumb=mesh(new THREE.ConeGeometry(.006,.025,5),Mb.claw,0,0,0,WF);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NT*9),3));const mem=sk(geo,Mb.mem,0,0,0,WF);mem.frustumCulled=false;
 const ab=bn(CYL,0,0,0,WF);return {S,WF,arm,fing,thumb,mem,ab,sx}});
// internal anatomy
const spine=[];for(let k=0;k<12;k++){const sp=bn(SPHs,0,.165,-.2+k*.035,root);sp.scale.setScalar(.014);spine.push(sp)}
const ribs=[];for(let k=0;k<6;k++){const r=bn(new THREE.TorusGeometry(1,.08,6,24,Math.PI*1.5),0,.12,-.06+k*.035,root);r.rotation.z=-Math.PI/4;r.scale.setScalar(.072);ribs.push(r)}
const skullB=bn(SPH,0,0,0,hd);skullB.scale.set(.048,.036,.055);const snoutB=bn(SPH,0,-.01,.07,hd);snoutB.scale.set(.03,.018,.06);
const keelG=grp(0,.06,0,root);const keel=inn(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(.21,0),new THREE.Vector2(-.02,0),new THREE.Vector2(.12,-.05)]),{depth:.008,bevelEnabled:false}),M.bone,-.004,0,0,keelG);
keel.geometry.rotateY(-Math.PI/2);keel.geometry.translate(.004,0,0);boneMeshes.push(keel);
const muscles=[-1,1].map(sx=>{const m=inn(SPH,M.musc,sx*.04,.075,.1,root);return m});
const heartG=mergeGeometries([tr(new THREE.SphereGeometry(1,16,12),-.011,.008,0,0,0,0,.016,.016,.016),tr(new THREE.SphereGeometry(1,16,12),.011,.008,0,0,0,0,.016,.016,.016),tr(new THREE.ConeGeometry(.026,.04,16),0,-.016,0,Math.PI,0,0)]);
const heart=inn(heartG,M.heart,0,.1,.13,root);
const lungs=[-1,1].map(sx=>{const m=inn(SPH,M.lung,sx*.038,.14,.09,root);m.scale.set(.022,.018,.055);return m});
const sacs=[[-1,.11,-.07,.032],[1,.11,-.07,.032],[-1,.15,.2,.02],[1,.15,.2,.02]].map(([sx,y,z,r])=>{const m=inn(SPHs,M.sac2,sx*.05,y,z,root);m.scale.setScalar(r);return m});
const stomach=inn(SPH,M.stom,0,.075,-.02,root);stomach.scale.set(.04,.034,.05);
const esoCurve=new THREE.CatmullRomCurve3([V(0,.095,0),V(0,.12,.14),V(0,.12,.24),V(0,.105,.29)]);const eso=inn(new THREE.TubeGeometry(esoCurve,24,.007,6),M.eso,0,0,0,root);
const airCurves=[-1,1].map(sx=>new THREE.CatmullRomCurve3([V(0,.16,.3),V(sx*.04,.13,.16),V(sx*.05,.11,-.07),V(sx*.04,.145,.05),V(sx*.035,.15,.2)],true));
const plates=[];for(let k=0;k<4;k++){const p=inn(new THREE.BoxGeometry(.03,.004,.016),M.armor,0,-.03,.03+k*.026,hd);plates.push(p)}
// magnified bone (x-ray inset)
const inset=grp(0,0,0,root);{const b=inn(new THREE.CylinderGeometry(.035,.035,.22,24),M.bone,0,0,0,inset);b.rotation.z=Math.PI/2;const cap=inn(new THREE.CircleGeometry(.035,24),M.bone,.1105,0,0,inset);cap.rotation.y=Math.PI/2;
 const hole=inn(new THREE.CircleGeometry(.029,24),M.mouth,.111,0,0,inset);hole.rotation.y=Math.PI/2;inset.userData.hole=hole;const st=[];for(let k=0;k<4;k++){const s=inn(new THREE.BoxGeometry(.002,.058,.004),M.bone,.112,0,0,inset);s.rotation.x=k*Math.PI/4;st.push(s)}inset.userData.st=st}
const scanP=mesh(new THREE.PlaneGeometry(1,1),M.scan,0,.13,0,root);scanP.layers.set(1);
drag.traverse(o=>{if(o.isMesh&&o!==scanP)o.castShadow=true});
const COL={lb:new THREE.Color(0x63b04a),lbel:new THREE.Color(0xe9dc8c),lmem:new THREE.Color(0x8cc56c),db:new THREE.Color(0xb3262e),dbel:new THREE.Color(0xf2b544),dmem:new THREE.Color(0xe0583e),
 xr:new THREE.Color(0x7fd8ff),wb:new THREE.Color(0x3f6b2e),wbd:new THREE.Color(0x6e1a1e),sac:new THREE.Color(0xe7e98a)};
const wingAng=(spread,i)=>lerp([96,100,104,108][i],[8,32,58,84][i],spread)*Math.PI/180;
function poseDragon(st,an){const sz=st.sz,mus=st.mus||0,hornS=lerp(.25,1,st.horn||0),neckp=st.neck||0;root.scale.setScalar(sz);
 const fly=an.fly||0,bob=an.walk?Math.abs(Math.sin(an.walk*2))*.008:0,breath=1+Math.sin((an.t||0)*2.2)*.012;
 dBody.position.set(0,.12+bob,0);dBody.scale.set((.1+.018*mus)*breath,.085*breath,.24);dBelly.position.set(0,.1+bob,.015);dBelly.scale.set(.084+.016*mus,.066,.2);
 const nl=.1*(1+neckp*.9),neckBase=V(0,.15+bob,.18),headPos=V(0,.17+bob+.07*neckp+(an.headUp||0)*.04,.2+nl+.06*neckp);if(fly){headPos.y-=.02;headPos.z+=.02}
 const mid=neckBase.clone().lerp(headPos,.5);dNeck.position.copy(mid);_v.subVectors(headPos,neckBase);dNeck.scale.set(.05,.05,_v.length()*.62);dNeck.quaternion.setFromUnitVectors(V(0,0,1),headPos.clone().sub(neckBase).normalize());
 hd.position.copy(headPos);hd.scale.setScalar(1.25);hd.rotation.set(an.headX||0,an.headY||0,an.headZ||0,'YXZ');jaw.rotation.x=an.jaw||0;
 const g=st.gas||0;dSac.position.copy(neckBase.clone().lerp(headPos,.6)).add(V(0,-.035-.012*g,0));dSac.scale.set(.025+.03*g,.018+.028*g,.03+.03*g);
 flints.forEach(f=>f.scale.setScalar(Math.max(.001,st.flint||0)));horns.forEach(h=>h.scale.setScalar(Math.max(.001,(st.horn||0)*1.2)));spikes.forEach((s,k)=>s.scale.setScalar(hornS*(k<6?1:.8)));
 const blink=an.blink||0;eyes.forEach(e=>{e.userData.lid.visible=blink>.5});
 // tail
 const tph=an.tailPh||0;tail.forEach((tg,k)=>{if(k===0){tg.rotation.set(fly?.05:.12,0,0);return}tg.rotation.y=Math.sin(tph-k*.6)*(fly?.06:.14);tg.rotation.x=fly?-.01:-.03});
 // legs
 legs.forEach(L=>{const sw=an.walk?Math.sin(an.walk*2+(L.sx>0?0:Math.PI))*.5:0;L.hip.rotation.set(fly*1.1,sw,fly*-.2*L.sx);L.kn.rotation.set(fly*-.6,0,0)});
 // wings
 const fing=st.fing||0,spread=an.spread??0,roll=an.roll??-1.25,memA=st.mem||0;
 const La=lerp(.075,.11,cl(fing*2)),Lf=[1,.95,.85,.7].map(k=>lerp(.018,.36,fing)*k);
 wings.forEach(Wg=>{Wg.S.position.set(Wg.sx*(.08+.01*mus),.13+bob,.12);Wg.WF.rotation.set(0,0,roll+(an.flap||0)*Math.sin(an.fphase||0));
  const u2=(u,v)=>V(u,0,-v);const Sp=u2(0,0);const elb=an.elbow||0;const Wp=u2(La*Math.cos(elb),La*Math.sin(elb));
  const toe=[-55,-25,5,35].map(d=>d*Math.PI/180);const k=cl(fing*3);
  const T=Lf.map((L,i)=>{const a=lerp(toe[i],wingAng(spread,i),k)+elb;return Wp.clone().add(u2(L*Math.cos(a),L*Math.sin(a)))});
  setSeg(Wg.arm,Sp,Wp,.016);setSeg(Wg.ab,Sp,Wp,.006);Wg.fing.forEach((f,i)=>setSeg(f,Wp,T[i],lerp(.007,.0055,fing)));Wg.thumb.position.copy(Wp);Wg.thumb.rotation.z=-Math.PI/2;
  const B=u2(0,.24);const Ms=[0,1,2].map(i=>T[i].clone().lerp(T[i+1],.5).lerp(Wp,.16));const M3=T[3].clone().lerp(B,.5).lerp(Wp,.2);
  const tris=[[Wp,T[0],Ms[0]],[Wp,Ms[0],T[1]],[Wp,T[1],Ms[1]],[Wp,Ms[1],T[2]],[Wp,T[2],Ms[2]],[Wp,Ms[2],T[3]],[Wp,T[3],M3],[Wp,M3,B],[Wp,B,Sp]];
  const a=Wg.mem.geometry.attributes.position;let n=0;for(const tri of tris)for(const p of tri){_v.copy(Wp).lerp(p,memA);a.setXYZ(n++,_v.x,_v.y,_v.z)}a.needsUpdate=true;Wg.mem.geometry.computeVertexNormals();Wg.mem.visible=memA>.01});
 // colours
 const rd=st.red||0;Mb.body.color.copy(COL.lb).lerp(COL.db,rd);Mb.head.color.copy(Mb.body.color);Mb.leg.color.copy(Mb.body.color);Mb.belly.color.copy(COL.lbel).lerp(COL.dbel,rd);Mb.mem.color.copy(COL.lmem).lerp(COL.dmem,rd);Mb.wbone.color.copy(COL.wb).lerp(COL.wbd,rd);Mb.sac.color.copy(COL.sac);
 // x-ray
 const xr=st.xr||0;SKIN.forEach(m=>{m.opacity=1-.8*xr;m.depthWrite=xr<.5;m.color.lerp(COL.xr,xr*.85)});Mb.wbone.color.lerp(new THREE.Color(0xf6efdc),xr);
 skinMeshes.forEach(m=>m.layers.set(xr>.5?2:0));inner.forEach(m=>m.visible=xr>.02);
 const hol=st.hol||0,zt=lerp(.45,-.75,hol);boneMeshes.forEach(m=>{m.getWorldPosition(_v);root.worldToLocal(_v);m.material=(hol>0&&_v.z>zt)?M.hollow:M.bone});
 keelG.scale.set(1,Math.max(.001,st.keel||0),1);muscles.forEach(m=>{const s=Math.max(.001,mus);m.scale.set(.03*s+.002,.035*s+.002,.07*s+.002)});
 const hb=an.heartBeat||0;heart.scale.setScalar(1+.25*hb);plates.forEach(p=>{p.material=st.armor>0?M.flame:M.armor});
 inset.visible=xr>.02&&(st.inset||0)>.01;inset.position.set(0,.36,-.02);inset.rotation.y=-.75;inset.scale.setScalar(Math.max(.001,st.inset||0));inset.userData.hole.scale.setScalar(Math.max(.001,hol));inset.userData.st.forEach(s=>s.visible=hol>.6);
 scanP.visible=(st.scan??-1)>=0&&st.scan<1;if(scanP.visible){scanP.position.set(0,.13,lerp(.5,-.8,st.scan));scanP.scale.set(.42,.42,1)}}

// ---------- fx pools ----------
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));S.add(this.m);this.k=0}
 begin(){this.k=0}put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const puffs=new Inst(new THREE.IcosahedronGeometry(1,1),toon({color:0xffffff}),900,true);puffs.m.castShadow=false;
const flames=new Inst(new THREE.IcosahedronGeometry(1,1),M.flame,700,true);flames.m.layers.set(1);
const sparks=new Inst(new THREE.BoxGeometry(1,1,1),M.spark,200);sparks.m.layers.set(1);
const bombs=new Inst(new THREE.IcosahedronGeometry(1,0),M.bomb,80);
const bubs=new Inst(new THREE.SphereGeometry(1,8,6),M.gasB,120);
const airs=new Inst(new THREE.SphereGeometry(1,8,6),M.airB,120);
const puff=(x,y,z,s,col)=>{if(s>.002)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),col)};

// ---------- post ----------
const rtC=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});rtC.depthTexture=new THREE.DepthTexture(W,H);const rtN=new THREE.WebGLRenderTarget(W,H);const nMat=new THREE.MeshNormalMaterial();
const post=new THREE.ShaderMaterial({uniforms:{tC:{value:rtC.texture},tD:{value:rtC.depthTexture},tN:{value:rtN.texture},res:{value:new THREE.Vector2(W,H)},near:{value:.03},far:{value:4000},time:{value:0},fade:{value:0},flash:{value:0},flashCol:{value:new THREE.Color(1,1,1)},sep:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D tC,tD,tN;uniform vec2 res;uniform float near,far,time,fade,flash,sep;uniform vec3 flashCol;varying vec2 vUv;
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
  col=mix(col,vec3(.13,.11,.12),e*.88);float gr=dot(col,vec3(.3,.59,.11));col=mix(col,vec3(gr*1.12,gr*.95,gr*.72),sep);
  vec2 q=vUv-.5;col*=1.-dot(q,q)*.45;col=mix(col,flashCol,flash);col*=1.-fade;gl_FragColor=vec4(col,1.);}`});
const pS=new THREE.Scene();pS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));const pC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
for(const o of[islTop,volc])o.castShadow=true;

// ---------- environments ----------
const ENV={day:{top:0x5fb2e8,bot:0xf3ecd8,fog:[0xf0ead8,60,700],sun:2.4,hemi:1.15,sd:[-.5,.8,.45],sa:0},
 erupt:{top:0x5e4a63,bot:0xffa36a,fog:[0xe8a07a,50,420],sun:1.9,hemi:1.0,sd:[-.6,.55,.5],sa:.3},
 xray:{top:0x0b1c33,bot:0x16365c,fog:[0x112a48,6,30],sun:1.2,hemi:1.6,sd:[-.4,.9,.5],sa:0},
 sunset:{top:0x3c4f8f,bot:0xffa257,fog:[0xf5a26a,80,800],sun:2.0,hemi:.9,sd:[.9,.18,-.35],sa:1},
 dusk:{top:0x2c2d55,bot:0xff8a4a,fog:[0xd97a5a,60,500],sun:1.6,hemi:.85,sd:[.6,.3,-.6],sa:.6},
 past:{top:0x8fb3cc,bot:0xf1e3c4,fog:[0xeadcc0,40,300],sun:2.3,hemi:1.2,sd:[-.5,.8,.45],sa:0}};
let SUN=V(-.5,.8,.45).normalize();
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;hemi.intensity=e.hemi;SUN=V(...e.sd).normalize();skyU.sunDir.value.copy(SUN);skyU.sunAmt.value=e.sa;
 hemi.color.set(k=='xray'?0xaee6ff:k=='erupt'||k=='dusk'?0xffc9a0:0xe0f0ff);hemi.groundColor.set(k=='xray'?0x1b3a5c:0x9f8f80);sunL.color.set(k=='sunset'||k=='dusk'?0xffb070:k=='erupt'?0xffc090:0xfff1dc)}

// ---------- timeline ----------
const T_ERUPT=2.23,T_OV=4.95,T_SHORE=8.65,T_HEAVY=12.72,T_XB=14.35,T_WING=20.62,T_KEEL=28.45,T_HEART=36.15,T_LAVA=44.2,T_JUMP=45.93,T_FLY=48.2,T_LAND=50.3,T_GAS=54.6,T_SPARK=60.85,T_FIRE=64.92,T_ARM=67.42,T_GROW=71.3,T_QZ=76.18,T_EPIC=82.3,T_FIN=84.68,TOTAL=89.6;
const ST=V(0,SY,0),MP=V(MX,0,0),QP=V(MX+QX,0,0);
const SH=[
 {a:0,b:T_ERUPT,env:'day',rel:1,p:[[.75,.28,1.0],[.68,.26,.92]],l:[[0,.12,.05],[0,.12,.05]],fov:38},
 {a:T_ERUPT,b:T_OV,env:'erupt',p:[[2,1.2,8],[3,3,16]],l:[[0,10,-40],[0,16,-48]],fov:50},
 {a:T_OV,b:T_SHORE,env:'day',p:[[14,150,95],[10,120,78]],l:[[0,0,-22],[0,0,-20]],fov:42},
 {a:T_SHORE,b:T_HEAVY,env:'erupt',rel:1,p:[[.9,.45,-1.1],[.8,.5,-.95]],l:[[0,.05,1.0],[0,.1,1.0]],fov:42},
 {a:T_HEAVY,b:T_XB,env:'erupt',rel:1,p:[[1.1,.3,.55],[1.0,.28,.5]],l:[[0,.1,-.1],[0,.1,-.1]],fov:38},
 {a:T_XB,b:T_WING,env:'xray',rel:1,p:[[1.0,.45,1.1],[.9,.42,1.0]],l:[[0,.15,.12],[0,.15,.12]],fov:40},
 {a:T_WING,b:T_KEEL,env:'erupt',rel:1,p:[[1.0,.4,1.2],[1.3,.55,1.5]],l:[[0,.18,-.05],[0,.25,-.1]],fov:40},
 {a:T_KEEL,b:T_HEART,env:'xray',rel:1,p:[[.75,.12,.95],[.68,.14,.85]],l:[[0,.11,.08],[0,.11,.08]],fov:40},
 {a:T_HEART,b:T_LAVA,env:'xray',rel:1,p:[[.85,.3,.8],[.75,.28,.7]],l:[[0,.13,.16],[0,.13,.16]],fov:40},
 {a:T_LAVA,b:T_JUMP,env:'erupt',rel:1,p:[[1.3,.4,-.6],[1.2,.38,-.5]],l:[[0,.06,-.5],[0,.06,-.5]],fov:42},
 {a:T_JUMP,b:T_FLY,env:'erupt',track:[1.6,.4,.5],tl:[0,0,.3],fov:44},
 {a:T_FLY,b:T_LAND,env:'day',track:[1.2,.4,-1.2],tl:[0,0,.6],fov:44},
 {a:T_LAND,b:T_GAS,env:'day',rel:1,p:[[1.1,.22,1.1],[1.0,.2,1.0]],l:[[0,.7,0],[0,.75,0]],fov:46},
 {a:T_GAS,b:T_SPARK,env:'xray',rel:1,p:[[.9,.3,.75],[.8,.28,.68]],l:[[0,.11,.14],[0,.11,.14]],fov:40},
 {a:T_SPARK,b:T_FIRE,env:'day',rel:1,p:[[.5,.26,.9],[.45,.25,.82]],l:[[0,.16,.33],[0,.16,.33]],fov:36},
 {a:T_FIRE,b:T_ARM,env:'day',rel:1,p:[[1.6,.4,1.2],[1.8,.45,1.3]],l:[[0,.55,.4],[0,.6,.4]],fov:46},
 {a:T_ARM,b:T_GROW,env:'xray',rel:1,p:[[.5,.3,1.0],[.45,.28,.92]],l:[[0,.15,.33],[0,.15,.33]],fov:36},
 {a:T_GROW,b:T_QZ,env:'day',rel:1,p:[[1.6,.55,2.4],[1.7,.6,2.6]],l:[[0,.25,0],[0,.35,0]],fov:44},
 {a:T_QZ,b:T_EPIC,env:'past',p:[[QP.x+4,2.2,12],[QP.x+3.5,2.5,10.5]],l:[[QP.x+.5,2.6,0],[QP.x+.5,2.8,0]],fov:42},
 {a:T_EPIC,b:T_FIN,env:'sunset',track:[1.9,.3,.6],tl:[0,0,.3],fov:44},
 {a:T_FIN,b:TOTAL+1,env:'dusk',p:[[6,30.5,-20],[4,29.6,-24]],l:[[0,28.6,-41],[0,28.4,-41]],fov:40},
];
const shotAt=t=>{for(const s of SH)if(t>=s.a&&t<s.b)return s;return SH[SH.length-1]};
const xrAt=t=>{for(const [a,b] of[[T_XB,T_WING],[T_KEEL,T_LAVA],[T_GAS,T_SPARK],[T_ARM,T_GROW]])if(t>=a&&t<b)return {x:eio(pr(t,a+.15,a+.75)),scan:pr(t,a+.1,a+.8)};return {x:0,scan:-1}};
let heartPhase=0;
function heartPh(t){// integral of rate: rate 1.6Hz until 38.4, ramps to 10Hz by 40.2
 const r0=1.6,r1=10,a=38.4,b=40.3;if(t<a)return t*r0;if(t<b){const u=t-a,d=b-a;return a*r0+r0*u+(r1-r0)*u*u/(2*d)}return a*r0+(r0+r1)/2*(b-a)+r1*(t-b)}

// ---------- update ----------
let DP=V(0,0,0),SZ=1;
function update(t){
 const sh=shotAt(t);setEnv(sh.env);post.uniforms.sep.value=sh.env=='past'?.75:0;
 puffs.begin();flames.begin();sparks.begin();bombs.begin();bubs.begin();airs.begin();
 const xs=xrAt(t);
 const st={sz:1,fing:eio(pr(t,22.0,24.3)),mem:eio(pr(t,24.9,26.9)),mus:eio(pr(t,32.4,33.9)),keel:eio(pr(t,30.95,31.9)),hol:eio(pr(t,15.9,18.6)),
  gas:eio(pr(t,58.9,60.5))*(1-eio(pr(t,66.15,66.6))),flint:eback(pr(t,61.6,62.4)),horn:eio(pr(t,72.8,75.6)),red:eio(pr(t,72.8,75.6)),neck:eio(pr(t,72.8,75.6)),
  xr:xs.x,scan:xs.scan,inset:t>=T_XB&&t<T_WING?eback(pr(t,15.5,15.9)):0,armor:t>69.55&&t<T_GROW?1:0};
 st.sz=lerp(1,9,eio(pr(t,72.8,75.6)));
 const an={t,tailPh:t*2.2,roll:-1.25,spread:0,blink:((t*.37)%1)>.97?1:0};
 let P=V(0,0,0),ry=0,rx=0,rz=0;
 // ---- per segment
 if(t<T_OV){P.set(0,0,0);ry=.15;if(t>T_ERUPT){an.headY=eo(pr(t,T_ERUPT+.1,T_ERUPT+.5))*.9;an.headX=-.15;an.blink=0}}
 else if(t<T_SHORE){P.set(0,0,1)}
 else if(t<T_HEAVY){P.set(0,0,3.45);const b=Math.max(0,Math.sin(pr(t,9.1,9.9)*Math.PI));P.z+=b*.12;an.walk=b*3;an.headX=-.6*eio(pr(t,11.2,11.8))+b*.3}
 else if(t<T_XB){P.set(0,-.012,0);ry=.4;an.headX=.15}
 else if(t<T_WING){P.copy(ST);ry=0}
 else if(t<T_KEEL){P.set(0,0,0);ry=-.35;const lift=eio(pr(t,22,24.8));an.roll=lerp(-1.25,-.32,lift)+Math.sin(t*1.3)*.04;an.spread=lerp(.08,.86,eio(pr(t,24.7,26.9)));an.headY=.75*eio(pr(t,22.2,23))*(1-eio(pr(t,27.6,28.2)));an.headX=.2;
  if(t>27.3){const f=pr(t,27.3,28.3);an.flap=.35*Math.sin(f*Math.PI);an.fphase=t*9}}
 else if(t<T_HEART){P.copy(ST);ry=-.55}
 else if(t<T_LAVA){P.copy(ST);ry=0;an.heartBeat=Math.pow(Math.max(0,Math.sin(heartPh(t)*Math.PI*2)),6)}
 else if(t<T_JUMP){P.set(0,0,3.45);an.headY=Math.sin(pr(t,44.4,45.4)*Math.PI)*1.1;an.roll=-1.2}
 else if(t<T_FLY){const u0=46.32;if(t<u0){const k=pr(t,T_JUMP,u0);P.set(0,0,3.45+k*.6);an.walk=t*8}else{const tt=t-u0;const open=eio(pr(t,47.15,47.5));P.set(0,-2.6*tt*tt*(1-open)-open*(1.6-2.4*eio(pr(t,47.5,48.2))),4.05+tt*2.6);
   rx=lerp(.6,-.1,open)*(tt>0?1:0);an.fly=1;an.roll=lerp(-1.0,.05,open);an.spread=open;an.flap=open*.65;an.fphase=t*16;an.headX=-.1}
  ry=0}
 else if(t<T_LAND){const k=pr(t,T_FLY,T_LAND);P.set(MX-12+12*eo(k),lerp(2.4,0,eio(pr(t,49.3,T_LAND))),0);ry=Math.PI/2;const land=eio(pr(t,49.95,T_LAND));an.fly=1-land;an.roll=lerp(.05,-1.25,land);an.spread=1-land;an.flap=.6*(1-land);an.fphase=t*15;rx=-.08*(1-land)}
 else if(t<T_GAS){P.copy(MP);ry=Math.PI/2+.3;an.headX=-.75;an.headY=Math.sin(t*1.2)*.4;an.blink=0}
 else if(t<T_SPARK){P.copy(ST);ry=0}
 else if(t<T_FIRE){P.copy(MP);ry=Math.PI/2;an.jaw=t<63.45?.42*eio(pr(t,61.2,61.7)):t<64.0?.42*(1-pr(t,63.45,63.53)):.3*Math.max(0,Math.sin(pr(t,64.0,64.35)*Math.PI))*(t<64.07?1:1);an.headX=.05;an.blink=0}
 else if(t<T_ARM){P.copy(MP);ry=Math.PI/2+.35;an.headX=-.55*eio(pr(t,65,65.6));an.headUp=1;an.jaw=.65*eio(pr(t,66.2,66.4));an.roll=lerp(-1.25,-.5,eio(pr(t,66.2,66.5)));an.spread=.4*eio(pr(t,66.2,66.5))}
 else if(t<T_GROW){P.copy(ST);ry=0;an.jaw=.55;an.headX=-.1}
 else if(t<T_QZ){P.copy(MP);ry=Math.PI/2+.25;const op=eio(pr(t,74.2,75.4));an.roll=lerp(-1.25,-.15,op);an.spread=op;an.headX=-.2*op;an.jaw=.25*op}
 else if(t<T_EPIC){P.set(MX+200,0,0)}
 else if(t<T_FIN){const k=t-T_EPIC;P.set(180+k*11,22+Math.sin(k*1.5)*.6,0);ry=Math.PI/2;an.fly=1;an.roll=.05;an.spread=1;an.flap=.55;an.fphase=t*7;an.headX=-.05;if(t>82.95)an.jaw=.6}
 else {const k=eio(pr(t,T_FIN,85.9));P.set(0,lerp(31,26.55,k),lerp(-37,-41.2,k));ry=0;const land=eio(pr(t,85.6,86.3));an.fly=1-land;an.roll=lerp(.05,-1.25,land);an.spread=1-land;an.flap=.6*(1-land);an.fphase=t*7;an.headX=-.1;
  if(t>87.35)an.jaw=.6*Math.sin(pr(t,87.35,88.4)*Math.PI);an.headUp=1}
 DP.copy(P);SZ=st.sz;drag.position.copy(P);drag.rotation.set(rx,ry,rz,'YXZ');poseDragon(st,an);drag.updateMatrixWorld(true);
 // ---- volcano, lava
 const R=lerp(27,52,Math.pow(pr(t,T_ERUPT,T_JUMP+.2),1.6))+(t>T_JUMP+.2?pr(t,T_JUMP+.2,60)*3:0);flood.scale.setScalar(t<T_ERUPT?.001:R);lavaTex.offset.set(t*.01,-t*.03);
 const isIsl=Math.abs(DP.x)<100&&DP.y>-100||sh.a===T_OV||sh.a===T_FIN;
 lavaL.intensity=isIsl&&t>T_ERUPT?3:0;lavaL.position.set(0,1.5,VOL.z+R-1.5);
 if(t>T_ERUPT){for(let i=0;i<60;i++){const life=6,a=((t*.22+hash(i))%1);const x=VOL.x+(hash(i*3)-.5)*6+a*life*2.2,y=27+a*life*4.5,z=VOL.z+(hash(i*5)-.5)*6+a*life*1.2;puff(x,y,z,(1+a*6)*(t<T_ERUPT+.6?pr(t,T_ERUPT,T_ERUPT+.6):1),a<.12?0xffb07a:0x7a6f70)}}
 if(t>T_ERUPT&&t<T_OV+1){for(let i=0;i<50;i++){const te=T_ERUPT+hash(i)*1.6,tt=t-te;if(tt<0||tt>3)continue;const th=hash(i*3)*6.28,v=6+hash(i*5)*8;const x=VOL.x+Math.cos(th)*v*.5*tt,z=VOL.z+Math.sin(th)*v*.5*tt+tt*2,y=27+v*1.5*tt-4.9*tt*tt;if(y<0)continue;bombs.put(_p.set(x,y,z),Q0,_s.setScalar(.5+hash(i*7)*.6))}
  for(let i=0;i<24;i++){const a=pr(t,T_ERUPT,T_ERUPT+2.4);puff(VOL.x+Math.cos(i)*a*14,27+a*12+hash(i)*6,VOL.z+Math.sin(i)*a*10,(3+hash(i)*4)*eo(a)*(1-pr(t,T_OV,T_OV+1)*.5),0x5a4a4a)}}
 // ---- birds
 const bOn=(t>=T_LAND-.3&&t<T_ARM);birds.forEach((b,i)=>{b.visible=bOn;if(!bOn)return;const C=V(MX,1.9,0);let a=t*.8+i*2.09,r=1.6+i*.25,h=C.y+i*.35+Math.sin(t*1.3+i)*.15;let p=V(C.x+Math.cos(a)*r,h,C.z+Math.sin(a)*r);let yaw=-a,bank=.45;
  if(t>66.4){const f=t-66.4;const d=V(Math.cos(a),0,Math.sin(a));p.addScaledVector(d,f*f*6+f*3);p.y+=f*3;yaw=Math.atan2(d.x,d.z);bank=0}else yaw=Math.atan2(-Math.sin(a),Math.cos(a));
  b.position.copy(p);b.rotation.set(0,yaw,bank,'YXZ');const ph=Math.sin(t*(t>66.4?18:7)+i);b.userData.wings.forEach(w=>{w.p.rotation.z=w.sx*ph*.55;w.p2.rotation.z=w.sx*ph*.3})});
 // ---- x-ray internals: gas bubbles / air flow
 if(st.xr>.3&&t>=T_GAS&&t<T_SPARK){const on=pr(t,56.4,56.9);for(let i=0;i<40;i++){const a=((t*.5+hash(i))%1);_v.copy(esoCurve.getPoint(a));const ang=hash(i*3)*6.28;_v.x+=Math.cos(ang)*.004;if(t<58.6&&a>.3)continue;root.localToWorld(_v);bubs.put(_v,Q0,_s.setScalar(.006*SZ*on))}
  for(let i=0;i<30;i++){const a=t*1.5+i;_v.set(Math.cos(a)*.025*hash(i),.075+Math.sin(a*1.3)*.02,-.02+Math.sin(a)*.03*hash(i*2));root.localToWorld(_v);bubs.put(_v,Q0,_s.setScalar(.005*on))}}
 if(st.xr>.3&&t>=40.8&&t<T_LAVA){const on=pr(t,40.8,41.2);for(let i=0;i<80;i++){const c=airCurves[i%2];const a=((t*.45+hash(i))%1);_v.copy(c.getPoint(a));root.localToWorld(_v);airs.put(_v,Q0,_s.setScalar(.0055*on))}}
 // ---- sparks
 const sparkAt=(t0,n)=>{const tt=t-t0;if(tt<0||tt>.6)return;for(let i=0;i<n;i++){const d=V(hash(i)-.5,hash(i*2)*.8,.6+hash(i*3)*.6).normalize();_v.set((hash(i*5)-.5)*.05,-.035,.08);hd.localToWorld(_v);const w=d.transformDirection(hd.matrixWorld);_v.addScaledVector(w,tt*.5*(.5+hash(i*7))*SZ);_v.y-=tt*tt*.4*SZ;sparks.put(_v,Q0,_s.setScalar(.006*SZ*(1-tt/.6)))}};
 sparkAt(63.5,40);sparkAt(64.1,28);sparkAt(66.25,30);
 // ---- fire
 const fireWin=[[66.3,67.45],[82.95,84.68],[87.4,88.4]];
 const mouth=V(0,-.022,.14);hd.localToWorld(mouth);const fdir=V(0,-.15,1).transformDirection(hd.matrixWorld);
 for(const [f0,f1] of fireWin){if(t<f0||t>f1+1)continue;const N=260,life=.8;for(let i=0;i<N;i++){const a=((t/life+hash(i))%1),te=t-a*life;if(te<f0||te>f1)continue;
   const spd=2.6*SZ,sp=(hash(i*3)-.5)*.35,sp2=(hash(i*5)-.5)*.35;_v.copy(fdir).applyAxisAngle(UP,sp).add(V(0,sp2,0)).normalize();
   const pos=mouth.clone().addScaledVector(_v,a*spd);pos.y+=a*a*.25*SZ;const s=(.018+a*.14)*SZ*(1-pr(a,.75,1)*.6);const col=a<.15?0xfff4b0:a<.4?0xffc23a:a<.7?0xff6a1a:0xb3262e;flames.put(pos,Q0,_s.setScalar(s),col)}}
 if(sh.a===T_FIRE)post.uniforms.flashCol.value.set(1,.85,.5);
 // ---- visibility
 studio.visible=sh.env=='xray';main.visible=Math.abs(cam.position.x-MX)<500||true;
 puffs.end();flames.end();sparks.end();bombs.end();bubs.end();airs.end();
 const f=sh.track||sh.rel?DP:sh.l?V(...sh.l[0]):DP;const sc=sh.env=='xray'?1.5:sh.a===T_OV?80:Math.max(4,SZ*3);sunL.shadow.camera.left=sunL.shadow.camera.bottom=-sc;sunL.shadow.camera.right=sunL.shadow.camera.top=sc;sunL.shadow.camera.far=sc*20+40;sunL.shadow.camera.updateProjectionMatrix();
 const F=sh.a===T_FIN?V(0,27,-41):sh.a===T_QZ?QP:f;sunL.target.position.copy(F);sunL.position.copy(F).addScaledVector(SUN,sc*8+10);
 return sh}
function camFor(t,s){const u=pr(t,s.a,s.b),e=eio(u);let P,L;
 const ry=drag.rotation.y;if(s.track){P=DP.clone().add(V(...s.track).applyAxisAngle(UP,ry).multiplyScalar(SZ));L=DP.clone().add(V(...s.tl).applyAxisAngle(UP,ry).multiplyScalar(SZ))}
 else if(s.rel){P=V(...s.p[0]).lerp(V(...s.p[1]),e).applyAxisAngle(UP,ry).multiplyScalar(SZ).add(DP);L=V(...s.l[0]).lerp(V(...s.l[1]),e).applyAxisAngle(UP,ry).multiplyScalar(SZ).add(DP)}
 else{P=V(...s.p[0]).lerp(V(...s.p[1]),e);L=V(...s.l[0]).lerp(V(...s.l[1]),e)}
 cam.position.copy(P);cam.position.x+=Math.sin(t*1.3)*.004*SZ;cam.position.y+=Math.sin(t*1.7)*.003*SZ;cam.fov=s.fov;cam.updateProjectionMatrix();cam.lookAt(L);
 const shake=(t0,d,k)=>{if(t>=t0&&t<t0+d){const a=(1-pr(t,t0,t0+d))*k;cam.position.y+=Math.sin(t*90)*a;cam.position.x+=Math.sin(t*71)*a}};
 shake(T_ERUPT,1.2,.05);shake(66.3,.6,.03*SZ);shake(63.5,.2,.01)}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('ящерица лава океан триста километров летать тяжёлый кости полыми распорки минус треть крылья десять перепонка мыши сила киль мышцы сердце шестисот лёгкие насквозь прыгаешь летишь земля страшный хищные птицы оружие метан мешке кремниевые искра огонь бронёй растёшь одиннадцати метров семьдесят миллионов кетцалькоатль драконом огонь'.split(' '));
const clean=s=>s.replace(/[.,:!?—…]/g,'');
const GROUPS=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cur.map(j=>WORDS[j][0]).join(' ').length;if(/[.,:!?…]$/.test(w[0])||gap>.3||cur.length>=3||len>13||!nx){GROUPS.push(cur);cur=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase()),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
const L2W=(obj,x,y,z)=>{_v.set(x,y,z);obj.localToWorld(_v);return [_v.x,_v.y,_v.z]};
const TAGS=[['ПОЛЫЕ КОСТИ',16.2,T_WING,()=>L2W(root,0,.4,-.02)],['ПАЛЬЦЫ ×10',23.6,25.0,()=>{wings[1].fing[0].getWorldPosition(_v);return [_v.x,_v.y,_v.z]}],['ПЕРЕПОНКА',26.3,T_KEEL,()=>L2W(wings[0].WF,.12,0,-.12)],
 ['КИЛЬ',31.4,33.3,()=>L2W(root,0,.03,.12)],['МЫШЦЫ',33.4,T_HEART,()=>L2W(root,.04,.08,.12)],['СЕРДЦЕ',38.15,40.8,()=>L2W(root,0,.1,.13)],['ВОЗДУШНЫЕ МЕШКИ',40.9,T_LAVA,()=>L2W(root,.05,.12,-.07)],
 ['ЛАВА',44.4,T_JUMP,()=>[0,.3,VOL.z+flood.scale.x]],['МЕТАН',57.95,T_SPARK,()=>L2W(root,0,.075,-.02)],['ГАЗОВЫЙ МЕШОК',59.6,T_SPARK,()=>{dSac.getWorldPosition(_v);return [_v.x,_v.y,_v.z]}],
 ['КРЕМНИЙ',62.1,T_FIRE,()=>L2W(hd,.03,-.034,.08)],['БРОНЯ',69.9,T_GROW,()=>L2W(hd,0,-.03,.06)],['РАЗМАХ 11 М',75.3,T_QZ,()=>{wings[1].fing[0].getWorldPosition(_v);return [_v.x,_v.y,_v.z]}],
 ['ЖИРАФ',73.4,75.2,()=>L2W(gir1,0,5.1,1.45)],['КЕТЦАЛЬКОАТЛЬ',81.1,T_EPIC,()=>L2W(quetz,0,4.6,1.4)]];
function drawTag(text,sx,sy,p,col='#ffd23f'){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px Russo`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
 let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';g2.strokeStyle='#121a24';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();
 g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle=col;g2.fill();g2.stroke();g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
 g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle=col;g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#121a24';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
function tags(t){for(const [txt,a,b,anc] of TAGS){if(t<a||t>=b)continue;const A=anc();_v.set(A[0],A[1],A[2]).project(cam);if(_v.z>1)continue;drawTag(txt,cl((_v.x+1)/2*W,40*FS,W-40*FS),cl((1-_v.y)/2*H,H*.34,H*.93),pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}}
function badge(text,x,y,p,bg='#3a8fd9',fg='#ffffff',size=58){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px Russo`;const tw=g2.measureText(text).width,bw=tw+44*FS,bh=size*1.5*FS;g2.translate(x,y);g2.scale(s,s);g2.lineJoin='round';
 g2.beginPath();g2.roundRect(-bw/2,-bh/2,bw,bh,20*FS);g2.fillStyle=bg;g2.fill();g2.lineWidth=6*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle=fg;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,0,3*FS);g2.restore()}
function bar(t,label,v,p){const x=W*.5,y=H*.87,bw=W*.62,bh=46*FS;g2.save();g2.globalAlpha=p;g2.font=`${40*FS}px Russo`;g2.textAlign='left';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=8*FS;g2.strokeStyle='#121a24';
 const lt=`${label} ${Math.round(v*100)}%`;g2.strokeText(lt,x-bw/2,y-48*FS);g2.fillStyle='#fff';g2.fillText(lt,x-bw/2,y-48*FS);g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.fillStyle='rgba(20,26,36,.75)';g2.fill();
 _c.setHSL(lerp(0,.3,(1-v)/.33),.85,.55);g2.beginPath();g2.roundRect(x-bw/2+5*FS,y-bh/2+5*FS,Math.max(bh-10*FS,(bw-10*FS)*v),bh-10*FS,(bh-10*FS)/2);g2.fillStyle='#'+_c.getHexString();g2.fill();g2.lineWidth=6*FS;g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.stroke();g2.restore()}
function overlay(t){g2.drawImage(R.domElement,0,0);
 if(t>=T_OV+.3&&t<T_SHORE){_v.set(0,0,-20).project(cam);const sx=(_v.x+1)/2*W,sy=(1-_v.y)/2*H;const ex=W*.82,ey=H*.36;const p=eio(pr(t,T_OV+.4,T_OV+1.6));g2.save();g2.setLineDash([22*FS,16*FS]);g2.lineWidth=9*FS;g2.strokeStyle='#121a24';g2.beginPath();g2.moveTo(sx,sy);g2.lineTo(lerp(sx,ex,p),lerp(sy,ey,p));g2.stroke();
  g2.lineWidth=5*FS;g2.strokeStyle='#ffd23f';g2.stroke();g2.restore();badge('300 КМ',ex,ey-60*FS,pr(t,T_OV+1.4,T_OV+1.7),'#ffd23f','#121a24')}
 if(t>=12.95&&t<T_WING)bar(t,'ВЕС',1-.33*eio(pr(t,19.33,20.0)),pr(t,12.95,13.2)*(1-pr(t,T_WING-.2,T_WING)));
 if(t>=38.2&&t<T_LAVA){const bpm=Math.round(t<38.4?96:t<40.3?lerp(96,600,eio(pr(t,38.4,40.3))):600);badge(`${bpm} УД/МИН`,W*.5,H*.31,pr(t,38.2,38.45),'#e0402f','#ffffff',64)}
 if(t>=52.85&&t<T_GAS)badge('ОПАСНОСТЬ',W*.5,H*.31,pr(t,52.85,53.1),'#e0402f');
 if(t>=79.4&&t<T_EPIC)badge('70 МЛН ЛЕТ НАЗАД',W*.5,H*.31,pr(t,79.4,79.65),'#8a6a3a');
 if(t>=12.95&&t<T_XB)badge('ТЯЖЁЛЫЙ',W*.5,H*.31,pr(t,13.5,13.75),'#8a6a3a');
 tags(t);caption(t)}

window.renderAt=(t)=>{const sh=update(t);camFor(t,sh);sky.position.copy(cam.position);
 post.uniforms.time.value=t;post.uniforms.fade.value=pr(t,88.5,89.6);
 let fl=0;if(t>=T_ERUPT&&t<T_ERUPT+.25)fl=.85*(1-pr(t,T_ERUPT,T_ERUPT+.25));if(t>=66.3&&t<66.5)fl=.5*(1-pr(t,66.3,66.5));if(t>=63.5&&t<63.6)fl=.3;post.uniforms.flash.value=fl;
 if(t<66)post.uniforms.flashCol.value.set(1,.92,.75);
 R.shadowMap.needsUpdate=true;cam.layers.enableAll();R.setRenderTarget(rtC);R.setClearColor(0,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=nMat;sky.visible=false;R.setRenderTarget(rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;sky.visible=true;
 R.setRenderTarget(null);R.render(pS,pC);overlay(t);};
window.__S=S;window.__R=()=>{};document.fonts.load('80px Russo').then(()=>{window.ready=true});
