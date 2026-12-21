// anim-kit: общий 3D-набор для роликов на Three.js в книжном стиле (тун + чернильные контуры + бумага).
// ES-модуль. В scene.js:  import * as THREE from 'three';  import {...} from '../lib/kit3d.js';
// Перед созданием объектов вызови setRoot(S) — mesh/grp/box/rbox/Inst по умолчанию добавляют в эту сцену.
// Подробная карта и примеры — lib/README.md. Источник кода — car/scene.js (там всё это использовано целиком).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
let ROOT=null;
export function setRoot(s){ROOT=s}

// ---------- утилиты и easing ----------
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, pr=(t,a,b)=>cl((t-a)/(b-a)), lerp=(a,b,u)=>a+(b-a)*u;
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, ei=x=>x*x*x;
const eback=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const bump=(t,a,b)=>Math.sin(pr(t,a,b)*Math.PI);
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_c=new THREE.Color(),Q0=new THREE.Quaternion();

// ---------- текстуры и материалы (toon: 3 ступени света) ----------
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const grad=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=o=>new THREE.MeshToonMaterial(Object.assign({gradientMap:grad},o)), basic=o=>new THREE.MeshBasicMaterial(o);const DS=THREE.DoubleSide;

// ---------- конструкторы (parent по умолчанию — сцена из setRoot) ----------
const mesh=(geo,mat,x=0,y=0,z=0,parent=ROOT)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
const grp=(x=0,y=0,z=0,parent=ROOT)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const box=(w,h,d,mat,x,y,z,parent=ROOT)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
const rbox=(w,h,d,r,mat,x,y,z,parent=ROOT)=>mesh(new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z,parent);
const facet=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
const SPH=new THREE.SphereGeometry(1,28,18),SPHs=new THREE.SphereGeometry(1,16,10),DOD=facet(new THREE.DodecahedronGeometry(1,0));
const CYL=new THREE.CylinderGeometry(1,1,1,14);CYL.translate(0,.5,0);const CYLc=new THREE.CylinderGeometry(1,1,1,20);
const CONE=new THREE.ConeGeometry(1,1,10);CONE.translate(0,.5,0);
function setSeg(m,a,b,r){_v.subVectors(b,a);const L=_v.length()||1e-4;m.position.copy(a);m.quaternion.setFromUnitVectors(UP,_v.multiplyScalar(1/L));m.scale.set(r,L,r)}
const shadowAll=g=>g.traverse(o=>{if(o.isMesh)o.castShadow=true});


// ---------- человек: глаза (белок, радужка, зрачок, 2 блика, веко), брови, рот, IK рук и ног ----------
// makePerson({skin,shirt,pants,hair,iris,hat:'cap'|'goggles'|undefined,capCol,vest,sleeve,glove,ph}) → P (P.r — корневая группа)
// posePerson(P,{hip,lean,side,hand:[[x,y,z],[x,y,z]],foot:[...],hp,hy,hr,mouth,brow,blink,prop,propHand},t) — координаты в системе P.r, рост ~1.75
// addProp(P,'wrench',g=>{...}) + поза {prop:'wrench'} — предмет в руке
const PM={eyeW:new THREE.MeshBasicMaterial({color:0xffffff}),pupil:new THREE.MeshBasicMaterial({color:0x0b0b10}),hole:new THREE.MeshBasicMaterial({color:0x2a0c08})};
function makeEye(parent,x,y,z,s,yaw,iris,lidMat){const e=grp(x,y,z,parent);e.rotation.y=yaw;
 mesh(SPHs,PM.eyeW,0,0,0,e).scale.setScalar(s);mesh(SPHs,iris,0,0,.32*s,e).scale.setScalar(.78*s);mesh(SPHs,PM.pupil,0,0,.58*s,e).scale.setScalar(.48*s);
 mesh(SPHs,PM.eyeW,.28*s,.3*s,.86*s,e).scale.setScalar(.2*s);mesh(SPHs,PM.eyeW,-.22*s,-.26*s,.88*s,e).scale.setScalar(.09*s);
 const lid=mesh(SPHs,lidMat,0,0,0,e);lid.visible=false;e.userData={lid,s};return e}
function setLid(m,s,k,r=1.12){m.visible=k>.02;m.position.y=r*s*(1-k);m.scale.set(r*s,r*s*Math.max(k,.001),r*s)}
function makePerson(o){const r=grp();const mk=c=>toon({color:c});const skin=mk(o.skin),shirtM=mk(o.shirt),pants=mk(o.pants),boot=mk(0x2a2220),hair=mk(o.hair||0x2a1a12);
 const P={r};P.torso=mesh(SPH,shirtM,0,0,0,r);P.belly=mesh(SPHs,o.vest?mk(o.vest):shirtM,0,0,0,r);P.belt=mesh(new THREE.CylinderGeometry(1,1,1,16),mk(0x2a1c14),0,0,0,r);
 P.head=grp(0,0,0,r);const hd=mesh(SPH,skin,0,0,0,P.head);hd.scale.set(.15,.16,.15);mesh(SPHs,skin,0,-.01,.15,P.head).scale.set(.035,.04,.04);
 for(const s of[-1,1]){mesh(SPHs,skin,s*.148,0,0,P.head).scale.set(.03,.045,.03)}
 P.eyes=[-1,1].map(s=>makeEye(P.head,s*.058,.035,.118,.042,s*.2,basic({color:o.iris||0x3a6aa0}),skin));
 P.brows=[-1,1].map(s=>{const b=box(.065,.018,.02,hair,s*.06,.095,.14,P.head);b.rotation.z=-s*.12;return b});
 P.mouth=mesh(SPHs,PM.hole,0,-.075,.135,P.head);P.mouth.scale.set(.045,.012,.02);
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

// ---------- пулы эффектов: в начале update(t) — pool.begin(), в конце — pool.end() ----------
class Inst{constructor(geo,mat,n,col=false){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=n;if(col)for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(0xffffff));ROOT.add(this.m);this.k=0}
 begin(){this.k=0}put(p,q,s,col){if(this.k>=this.n)return;_m.compose(p,q,s);this.m.setMatrixAt(this.k,_m);if(col!==undefined)this.m.setColorAt(this.k,_c.set(col));this.k++}
 end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}

// ---------- пост-обработка: контуры по глубине и нормалям, бумага, виньетка, рентген (xt), линия сканера (scan), вспышка, затемнение ----------
// const PP=makePost(W,H);  каждый кадр: PP.post.uniforms.time.value=t; ... renderToon(R,S,cam,PP,{hide:[sky]})
// Объекты в слое 1 (obj.layers.set(1)) не получают контур и не пишут нормали.
export function makePost(W,H){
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
return {rtC,rtN,nMat,post,pS,pC}}
export function renderToon(R,S,cam,PP,{hide=[]}={}){
 cam.layers.enableAll();R.shadowMap.needsUpdate=true;R.setRenderTarget(PP.rtC);R.setClearColor(0,1);R.clear();R.render(S,cam);
 cam.layers.set(0);S.overrideMaterial=PP.nMat;const vis=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);R.setRenderTarget(PP.rtN);R.clear();R.render(S,cam);S.overrideMaterial=null;hide.forEach((o,i)=>o.visible=vis[i]);
 cam.layers.enableAll();R.setRenderTarget(null);R.render(PP.pS,PP.pC)}

// ---------- камера в вертикальном кадре (урок «Бобр») ----------
// Дистанция, при которой объект шириной w и высотой h занимает kw ширины и kh высоты кадра (fov — вертикальный, в градусах).
export function fitDist(w,h,fov,aspect,kw=.65,kh=.62){const vf=fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*aspect);return Math.max(w/kw/(2*Math.tan(hf/2)),h/kh/(2*Math.tan(vf/2)))}
// Для window.__chk: max |x| и |y| углов bounding box объекта в экранных координатах (NDC, край кадра = 1).
// Считаются только ВИДИМЫЕ меши (невидимые детали «на потом» и аддитивные лучи света не в счёт).
export function bboxNDC(obj,cam){cam.updateMatrixWorld();obj.updateMatrixWorld(true);const b=new THREE.Box3(),tb=new THREE.Box3();
 obj.traverseVisible(o=>{if(!o.isMesh||o.material.blending==THREE.AdditiveBlending)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();tb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);b.union(tb)});
 if(b.isEmpty())return null;const v=new THREE.Vector3();let mx=0,my=0;for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);mx=Math.max(mx,Math.abs(v.x));my=Math.max(my,Math.abs(v.y))}return [+mx.toFixed(2),+my.toFixed(2)]}

export {cl,pr,lerp,eo,eio,ei,eback,bump,hash,V,UP,_m,_q,_e,_s,_p,_v,_w,_c,Q0,
 ctex,grad,toon,basic,DS,mesh,grp,box,rbox,facet,SPH,SPHs,DOD,CYL,CYLc,CONE,setSeg,shadowAll,
 makeEye,setLid,makePerson,ik,posePerson,addProp,Inst};
