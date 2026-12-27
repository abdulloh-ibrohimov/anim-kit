// открытый мир: &s=open&b=forest &seed=7 &time=dusk &wx=rain &v=izba (посёлок) &hr=1 (сутки: t = час) &x &y &z камера &tx &ty &tz взгляд &up=1 сверху
import {makeLook} from '../look.js';import {World,Day,Weather} from '../open.js';import {cast} from '../cast.js';import * as Mv from '../moves.js';
export const TOTAL=8;
export default (o,W,H,q)=>{const K=makeLook(o,W,H),n=(k,d)=>+(q.get(k)??d),hr=q.has('hr');K.cam.near=.3;K.cam.far=1600;const D=hr?Day(K):null,L=World(K,{biome:q.get('b')||'forest',seed:n('seed',7),time:q.get('time')||undefined,road:q.get('road')||undefined,sky:!hr,village:q.get('v')||undefined}),w=q.get('wx')?Weather(K,q.get('wx'),{at:[0,L.h(0,0),0]}):null,P=cast.hero();K.scene.add(P.g);const y0=L.h(0,0);P.g.position.y=y0;P.g.rotation.y=2.6;
 const up=q.has('up'),c=up?[0,y0+95,85]:[n('x',-1.6),y0+n('y',2.7),n('z',7.4)],a=up?[0,0,-60]:[n('tx',1),y0+n('ty',2.1),n('tz',-12)];window.LAND=L;
 return t=>{L.tick(t);w?.tick(t);D?.tick(t,t);P.pose(Mv.fit(P,Mv.idle(t)),t);K.cam.position.set(...c);K.cam.lookAt(...a);K.cam.fov=up?60:58;K.cam.updateProjectionMatrix();const f=up?120:9;K.set({focus:f,ap:up?.0001:.0012,rad:.7});K.render(t)}}
