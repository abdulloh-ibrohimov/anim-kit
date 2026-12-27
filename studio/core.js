// studio/core.js — математика, построение форм, UV в метрах. Всё в метрах, пол y=0, «вперёд» +z.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u,pr=(t,a,b)=>cl((t-a)/(b-a));
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const eo=x=>1-Math.pow(1-x,3),ei=x=>x*x*x,eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const eback=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
export const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const rng=s=>()=>hash(s++*1.37+.5);
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI;
export const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);if(p)p.add(g);return g};
// все сетки по умолчанию бросают и ловят тень
export const mesh=(p,geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;if(p)p.add(m);return m};
// UV по большей оси нормали, в метрах: текстура не растягивается ни на какой детали. rot=1 — волокно вдоль другой оси
export function uvM(g,rot=0,ox=0,oy=0){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));let s,t;if(a>=b&&a>=c){s=z;t=y}else if(b>=c){s=x;t=z}else{s=x;t=y}if(rot){const q=s;s=t;t=q}u[i*2]=s+ox;u[i*2+1]=t+oy}
 g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g}
// что сделать прямо перед отрисовкой кадра, когда камера уже стоит (сортировка дыма)
export const PRE=new Set();
let _o=0;
// коробка со скруглённым ребром (фаска ловит блик). rot — направление волокна
export const boxG=(w,h,d,r=.006,rot=0)=>{_o+=.37;return uvM(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.49,h*.49,d*.49)),rot,_o%3,(_o*1.7)%3)};
export const box=(p,mat,w,h,d,x=0,y=0,z=0,r=.006,rot=0)=>mesh(p,boxG(w,h,d,r,rot),mat,x,y,z);
export const cyl=(p,mat,r,h,x=0,y=0,z=0,r2=r,seg=28)=>mesh(p,new THREE.CylinderGeometry(r2,r,h,seg),mat,x,y,z);
export const sph=(p,mat,r,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const m=mesh(p,new THREE.SphereGeometry(r,28,20),mat,x,y,z);m.scale.set(sx,sy,sz);return m};
export const tor=(p,mat,R,r,x=0,y=0,z=0,arc=PI*2)=>mesh(p,new THREE.TorusGeometry(R,r,12,40,arc),mat,x,y,z);
export const lathe=(p,mat,pts,x=0,y=0,z=0,seg=40)=>mesh(p,new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),seg),mat,x,y,z);
// труба по точкам со сглаженными поворотами
export const pipe=(p,mat,pts,r=.02,seg=48,tension=.18)=>mesh(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a)),false,'catmullrom',tension),seg,r,14),mat);
// много одинаковых мелочей одной отрисовкой: болты, заклёпки, кнопки
export function many(p,geo,mat,list){const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(a[3]||0,a[4]||0,a[5]||0);o.scale.setScalar(a[6]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;p.add(m);return m}
export const BOLT=(()=>{const g=new THREE.CylinderGeometry(.011,.012,.009,6);g.rotateX(PI/2);return g})();
export const RIVET=new THREE.SphereGeometry(.008,10,6);
// профиль (массив [x,y]) выдавить на глубину d
export const extr=(p,mat,pts,d,x=0,y=0,z=0,bev=.004)=>{const s=new THREE.Shape(pts.map(a=>new THREE.Vector2(a[0],a[1])));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:16});return mesh(p,uvM(g),mat,x,y,z)};
// шкура по сечениям: rows — ряды точек [x,y,z] одинаковой длины. closed — ряд замкнут, caps — заглушить концы. UV в метрах
export function skin(rows,{closed=true,caps=true,flip=false}={}){const n=rows.length,m=rows[0].length,w=closed?m+1:m,v=[],uv=[],ix=[];let L=0;for(let i=0;i<n;i++){const R=rows[i];if(i){let a=0;for(let j=0;j<m;j++)a+=Math.hypot(R[j][0]-rows[i-1][j][0],R[j][1]-rows[i-1][j][1],R[j][2]-rows[i-1][j][2]);L+=a/m}let q=0;for(let j=0;j<w;j++){const p=R[j%m];if(j){const o=R[(j-1)%m];q+=Math.hypot(p[0]-o[0],p[1]-o[1],p[2]-o[2])}v.push(...p);uv.push(q,L)}}
 for(let i=0;i<n-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j;flip?ix.push(a,a+w,a+1,a+1,a+w,a+w+1):ix.push(a,a+1,a+w,a+1,a+w+1,a+w)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(closed){const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*w,b=a+w-1,q=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,q.x,q.y,q.z);N.setXYZ(b,q.x,q.y,q.z)}}
 if(!caps)return g;const C=[[rows[0],1],[rows[n-1],-1]].map(([R,s])=>{const c=[0,1,2].map(k=>R.reduce((a,p)=>a+p[k],0)/m),V2=[...c],U=[0,0],I=[];R.forEach(p=>{V2.push(...p);U.push(p[0]+p[2],p[1])});for(let j=0;j<m;j++){const a=1+j,b=1+(j+1)%m;(s>0)!=flip?I.push(0,b,a):I.push(0,a,b)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V2,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();return q});return mergeGeometries([g,...C])}
// сечение-«яйцо»: полуширина a, полувысота b, n — квадратность
export const oval=(z,a,b=a,y=0,n=2,seg=28)=>Array.from({length:seg},(_,i)=>{const q=i/seg*2*Math.PI,c=Math.cos(q),s=Math.sin(q),f=x=>Math.sign(x)*Math.pow(Math.abs(x),2/n);return[f(c)*a,y+f(s)*b,z]});
export const merge=mergeGeometries;
export const deform=(g,f)=>{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
// двухзвенный сустав: локоть/колено
const _d=V(),_n=V();
export function ik(S,T,a,b,pole){_d.subVectors(T,S);const d=cl(_d.length(),.02,a+b-.002);_d.normalize();const ca=cl((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca);_n.copy(pole).addScaledVector(_d,-pole.dot(_d)).normalize();return S.clone().addScaledVector(_d,a*ca).addScaledVector(_n,a*sa)}
// склеить всё неподвижное в группе по материалам: сотни вызовов отрисовки → десятки. Не трогает то, что умеет двигаться
// (у предмета в userData есть функция), стекло, спрайты, рои и всё из keep. Зови один раз, когда место собрано.
export function freeze(root,keep=[]){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),K=new Set(keep),B=new Map(),dead=[];
 const live=o=>K.has(o)||o.isLight||Object.values(o.userData).some(v=>typeof v=='function');
 (function walk(o){if(o!==root&&(live(o)||!o.visible))return;if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&!o.renderOrder&&!o.customDepthMaterial){const k=o.material.uuid+(o.castShadow?1:0)+(o.receiveShadow?1:0);if(!B.has(k))B.set(k,[]);B.get(k).push(o);dead.push(o)}o.children.forEach(walk)})(root);
 for(const L of B.values()){const G=L.map(o=>{const s=o.geometry,g=new THREE.BufferGeometry(),n=s.attributes.position.count;for(const a of['position','normal','uv'])g.setAttribute(a,s.attributes[a]?new THREE.BufferAttribute(new Float32Array(n*s.attributes[a].itemSize).map((_,i)=>s.attributes[a].array[i]),s.attributes[a].itemSize):new THREE.BufferAttribute(new Float32Array(n*(a=='uv'?2:3)),a=='uv'?2:3));
   const m=inv.clone().multiply(o.matrixWorld);let ix=s.index?Array.from(s.index.array):Array.from({length:n},(_,i)=>i);if(s.drawRange.count!=Infinity)ix=ix.slice(s.drawRange.start,s.drawRange.start+s.drawRange.count);if(m.determinant()<0)for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.applyMatrix4(m);return g});
  const q=new THREE.Mesh(G.length>1?mergeGeometries(G):G[0],L[0].material);q.castShadow=L[0].castShadow;q.receiveShadow=L[0].receiveShadow;root.add(q)}
 dead.forEach(o=>{if(!o.children.length)o.parent.remove(o);else{o.geometry=new THREE.BufferGeometry();o.material=dead0}});return root}
const dead0=new THREE.MeshBasicMaterial({visible:false});
