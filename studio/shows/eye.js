// проверка умной камеры: &s=eye&k=wall|cut|back|lens|small|ground, &fix=1 — после правки
import {THREE,grp,mesh} from '../core.js';import {makeLook} from '../look.js';import {M} from '../mats.js';import * as N from '../nature.js';import {cast} from '../cast.js';import * as Mv from '../moves.js';import {Eye} from '../eye.js';
export const TOTAL=4;
export default(o,W,H,q)=>{const K=makeLook(o,W,H),S=K.scene,k=q.get('k')||'wall',h=(x,z)=>.5*N.f3(x*.1,1,z*.1)-.25;K.cam.near=.05;K.cam.far=500;const s=N.sky(K,{time:'day'});N.terrain(S,{h,mat:M.sand(0x6a7a48),w:120,d:120,seg:100});const P=cast.builder();P.g.position.y=h(0,0);S.add(P.g);
 const B=(x,y,z,w,a,d)=>mesh(S,new THREE.BoxGeometry(w,a,d),M.wood(),x,y,z);let sh={p:[1.2,1.6,4.6],l:[0,.95,0],fov:42};
 if(k=='wall'){B(.7,.8,2,.9,2.4,.15);B(-1.6,.5,-1,1,1,1)}if(k=='cut')sh={p:[.8,1.2,2.6],l:[.5,1.5,0],fov:36};if(k=='back')sh={p:[-1.8,1.7,-4.2],l:[0,.9,0],fov:42};if(k=='lens')B(1.15,1.3,3.9,.18,.5,.12);if(k=='small')sh={p:[4,5,24],l:[0,.9,0],fov:42};if(k=='ground')sh={p:[1,-.4,4.4],l:[0,.9,0],fov:42};
 const draw=t=>{P.pose(Mv.fit(P,Mv.idle(t,{})),t);s.tick(t)},eye=Eye(K,{hero:P,ground:h}),t0=performance.now(),f=q.get('fix')?eye.fix(draw,()=>sh,[0,4],{log:true}):()=>sh;if(q.get('fix'))console.log('мс',Math.round(performance.now()-t0));
 return t=>{draw(t);eye.set(f(t));if(!q.get('fix'))console.log(JSON.stringify(eye.look().bad));K.set({focus:4,ap:.001});K.render(t)}};
