// уровни: &s=level&p=metro&seed=2&m=20 (метров от входа) | &top=1 вид сверху
import {V,PI} from '../core.js';import {makeLook,spot} from '../look.js';import {Level} from '../levels.js';
export const TOTAL=20;
export default (o,W,H,q)=>{const K=makeLook(o,W,H),L=Level(K,{style:q.get('p')||'metro',seed:+(q.get('seed')||1)}),m0=+(q.get('m')||0);K.cam.far=200;if(q.has('top')){L.top(true);const c=L.rooms.reduce((a,r)=>[a[0]+r.x,a[1]+r.z],[0,0]).map(v=>v/L.rooms.length);spot(K.scene,0xffffff,5200,[c[0]+10,44,c[1]+12],[c[0],0,c[1]],{ang:.8,far:90,near:5});return t=>{L.tick(t,c);K.cam.position.set(c[0],64,c[1]+26);K.cam.lookAt(c[0],0,c[1]);K.cam.fov=52;K.cam.updateProjectionMatrix();K.set({focus:60,ap:0});K.render(t)}}
 return t=>{const w=L.walk(m0+t*2),b=w.p;L.tick(t,[b.x,b.z]);K.cam.position.set(b.x,1.55,b.z);K.cam.lookAt(b.x+w.dir.x,1.5,b.z+w.dir.z);K.cam.fov=72;K.cam.updateProjectionMatrix();K.set({focus:4,ap:.001});K.render(t)}}
