import {THREE,V,grp,mesh,sph,box} from '../core.js';import {M} from '../mats.js';import {makeLook,spot,bulb} from '../look.js';
export default (o,W,H)=>{const K=makeLook(o,W,H),S=K.scene;
 const L=[M.wood(),M.parquet(),M.planks(),M.paint(0x3f7f78),M.plaster(),M.concrete(),M.terrazzo(),M.tile(),M.wallpaper(),M.steel(),M.ironPaint(),M.brass(),M.fabric(0xd8582c),M.jersey(0xd8582c),M.knit(0x7a4a9a),M.rib(0x2c3f63),M.denim(),M.floral(),M.quilt(),M.leather(),M.snow(),M.cardboard(),M.chrome(),M.ceramic()];
 L.forEach((m,i)=>{const x=(i%4-1.5)*.62,y=2.9-Math.floor(i/4)*.58;box(S,m,.5,.5,.12,x,y,0,.02);sph(S,m,.13,x+.08,y-.06,.14)});
 box(S,M.plain(0x30343c,.9),6,8,.1,0,0,-.2);
 K.env(0x0a1220,[[0xffb060,6,[-3,3,2],[2,2]],[0x4a80ff,2.5,[4,1,1],[3,4]],[0xffffff,.5,[0,5,0],[6,6]]],.7);
 spot(S,0xffc080,60,[-2,4,3.5],[0,1.4,0],{ang:.8});bulb(S,0x4a80ff,14,3,1,2.5);
 K.cam.position.set(0,1.45,6);K.cam.lookAt(0,1.45,0);K.cam.fov=36;K.cam.updateProjectionMatrix();K.set({focus:6,ap:.0});return t=>K.render(t)}
