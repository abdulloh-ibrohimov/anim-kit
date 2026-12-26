// Витрина предметов: 12 на лист, каждый подогнан под ячейку. QS='&s=props' node studio/cap.js 1080 preview out 0,1,2,3
import {THREE,mesh,grp,box} from '../core.js';import {M} from '../mats.js';import {makeLook,spot,bulb} from '../look.js';import {Props} from '../props.js';
export const NAMES=Object.keys(Props);
export default (o,W,H,qq)=>{const L0=qq?.get('p');if(L0)NAMES.splice(0,99e9,...(L0=='2'?Object.keys(Props).slice(Object.keys(Props).indexOf('wrench')):L0.split(',')));const K=makeLook(o,W,H),S=K.scene;K.env(0x1a1c28,[[0xffc890,5,[-3,3,3],[2,2]],[0x6a98ff,2.2,[4,1,2],[3,4]],[0xffffff,.9,[0,5,1],[6,6]]],.9);
 mesh(S,new THREE.PlaneGeometry(12,14),M.plain(0x34495a,.9),0,0,-.55);spot(S,0xffd4a4,95,[-1.8,3.4,5.5],[0,0,0],{ang:.75});bulb(S,0x78a8ff,9,2.4,.5,2.6);
 const TK=[],N=12,pages=[];const cw=1.0,chh=1.16;
 for(let p=0;p*N<NAMES.length;p++){const pg=grp(S,0,0,0);pages.push(pg);for(let r=0;r<4;r++)box(pg,M.wood(0x8a5a34,.4),3.2,.04,1.0,0,1.5*chh-r*chh-.46,0,.01);
  NAMES.slice(p*N,p*N+N).forEach((n,i)=>{const c=grp(pg,(i%3-1)*cw,1.5*chh-Math.floor(i/3)*chh-.44,.05),g=Props[n]();c.add(g);g.rotation.y=-.5;if(g.userData.tick)TK.push(g.userData.tick);c.updateMatrixWorld(true);const sq=[];g.traverse(o=>{if(o.isSprite)sq.push([o,o.parent])});sq.forEach(([o])=>o.removeFromParent());const b=new THREE.Box3().setFromObject(g);sq.forEach(([o,p])=>p.add(o));const s=b.getSize(new THREE.Vector3()),k=Math.min(.86/s.x,.92/s.y,.9/s.z);const m=b.getCenter(new THREE.Vector3());c.worldToLocal(m);const lo=b.min.y-c.getWorldPosition(new THREE.Vector3()).y;c.scale.setScalar(k);g.position.x-=m.x;g.position.z-=m.z;g.position.y-=lo;})}
 K.cam.position.set(0,.25,9);K.cam.lookAt(0,0,0);K.cam.fov=30;K.cam.updateProjectionMatrix();K.set({focus:9,ap:0});
 return t=>{pages.forEach((p,i)=>p.visible=i==Math.floor(t)%pages.length);TK.forEach(f=>f(t%1+.6));K.render(t)}}
