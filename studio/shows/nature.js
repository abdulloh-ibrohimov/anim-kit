// проверка мест и эффектов: &s=nature&p=snow|ocean|…|boom|fire|… ; картинка та же, что в витрине
import {V} from '../core.js';import {makeLook} from '../look.js';import {WORLDS,EFFECTS} from '../worlds.js';
export const TOTAL=6;
export default (o,W,H,q)=>{const K=makeLook(o,W,H),w={...WORLDS,...EFFECTS}[q.get('p')||'snow'],v=w.v;K.cam.near=.2;K.cam.far=700;const L=w.build(K),d=v.d*1.25,e=[v.t[0]+Math.sin(v.a)*d,v.t[1]+Math.sin(v.e)*d,v.t[2]+Math.cos(v.a)*d];return t=>{L.tick(t);K.cam.position.set(...e);K.cam.lookAt(...v.t);K.cam.fov=v.fov;K.cam.updateProjectionMatrix();K.set({focus:d,ap:.002,rad:.8,rays:q.get('p')=='vmist'?.5:0});K.render(t)}}
