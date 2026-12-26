// проверка машины из builds.js: &s=kit&m=имя. t=0 три четверти, 1 спереди, 2 сбоку, 3 сверху, 4 сзади-снизу, 5.. — в движении
import {THREE,V,PI,grp} from '../core.js';import {makeLook,spot} from '../look.js';import {M} from '../mats.js';import {build,check,pack} from '../kit.js';import {BUILDS} from '../builds.js';import {cast} from '../cast.js';
export const TOTAL=8;
export default (o,W,H,q)=>{const K=makeLook(o,W,H),S=K.scene,nm=q.get('m')||'korabl';if(!BUILDS[nm])throw Error('нет машины '+nm+'; есть: '+Object.keys(BUILDS));K.env(0x2a3a52,[[0xffd8b0,5,[4,4,4],[4,4]],[0x6090ff,3,[-5,2,-2],[4,5]],[0xffffff,2.5,[0,6,0],[5,5]]],1.3);
 const T0=performance.now(),m=build(BUILDS[nm]),T1=performance.now(),r=check(m),T2=performance.now();build(BUILDS[nm]);const T3=performance.now();console.log(`${BUILDS[nm].name}: размер ${r.size.join(' × ')} м (ширина × высота × длина), ${r.tri} треугольников, ${m.nodes.length} деталей, сборка ${Math.round(T3-T2)} мс (первая с рисованием материалов ${Math.round(T1-T0)}), проверка ${Math.round(T2-T1)} мс`);r.W.length?r.W.forEach(w=>console.log('ЗАМЕЧАНИЕ '+w)):console.log('замечаний нет');
 S.add(m.g);const s=r.size,R=Math.hypot(...s)/2,c=V((r.min.x+r.max.x)/2,(r.min.y+r.max.y)/2,(r.min.z+r.max.z)/2);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(R*16,R*16),M.concrete(0x4a4e58));fl.rotation.x=-PI/2;fl.position.y=Math.min(0,r.min.y);fl.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*R*8);fl.receiveShadow=true;S.add(fl);S.background=new THREE.Color(0x141c2a);
 spot(S,0xffe0c0,R*R*22,[R*1.6,R*2.4,R*2],[0,c.y,0],{ang:.6,far:R*8});spot(S,0x6090ff,R*R*14,[-R*2,R*1.4,-R*1.5],[0,c.y,0],{shadow:false,ang:.8,far:R*8});
 if(q.get('man')!='0'){const P=cast.hero(),G=P.g||P.root||P;S.add(G);G.position.set(s[0]/2+1.4,fl.position.y,Math.min(R*.5,4));}
 pack(m);K.cam.far=R*12;K.cam.near=.2;K.cam.fov=30;const D=R/Math.tan(15*PI/180)/(W/H);
 const A=[[.65,.28],[0,.04],[PI/2,.04],[.0,1.45],[PI+.6,-.02],[.5,.12],[.5,.12],[.5,.12]];
 return t=>{const i=Math.min(7,Math.floor(t)),[a,e]=A[i];m.tick(t,i>4?{drive:(t-5)*2.3,power:1,fire:0}:{power:1});K.cam.position.set(c.x+Math.sin(a)*Math.cos(e)*D,Math.max(.6,c.y+Math.sin(e)*D),c.z+Math.cos(a)*Math.cos(e)*D);K.cam.up.set(0,1,0);K.cam.lookAt(c);K.cam.updateProjectionMatrix();K.set({focus:D,ap:.0001});K.render(t)}}
