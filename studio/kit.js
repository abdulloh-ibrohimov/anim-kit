// studio/kit.js — мини-движок: машина по короткому описанию. Координаты считать не надо, детали сами садятся на поверхность.
//
// const m=build({name:'Корабль',colors:{main:0x2a5a8a},parts:[
//   {id:'hull',use:'hull',args:{L:30}},                          // первая деталь — основа, стоит на земле
//   {id:'home',use:'house',on:'hull',at:'top',pos:[0,-.3]},      // pos — доли от середины к краю: [вбок, вперёд]
//   {use:'cannon',on:'hull',at:'top',pos:[0,.55],size:3},        // size — наибольший размер в метрах
//   {use:'flood',on:'home',at:'front',pos:[.8,.6],mirror:true},  // mirror — такая же с другой стороны
//   {use:'fin',on:'body',at:'ring',ring:4,pos:[45,-.8]},         // ring — по кругу; pos: [угол°, высота]
// ]});  S.add(m.g);  m.tick(t,{drive:метры,power:1});
//
// at: top bottom left right front back ring | pos: доли −1..1, а строкой '2.5' — метры | row:{n,step,axis:'x'|'y'|'z'} — ряд
// turn/tilt/roll — градусы | s — масштаб | base — чем садится (см. parts.js; 'mid' — серединой: колёса, баки, моторы) | up:true — у бортов стоять прямо, а не торчать вбок
// sink — утопить, м | lift — приподнять, м | pad:false — не подкладывать тумбу под неровность | sway:(t,c,i)=>[x,y,z] — качать саму деталь вместе с тем, что на ней
// on:'имя' ставит на все копии опоры, on:'имя#0' — на одну | ground:false у машины — не сажать на землю самой
// live:false — не оживлять, live:(u,t,c,i)=>… — своё движение | make:g=>… вместо use — своя форма кодом
import {THREE,V,PI,grp,box,freeze} from './core.js';import {M} from './mats.js';import {COL} from './tech.js';import {PARTS,ALL} from './parts.js';
const AX={top:[0,1,0],bottom:[0,-1,0],left:[-1,0,0],right:[1,0,0],front:[0,0,1],back:[0,0,-1]},BASE={down:[0,-1,0],top:[0,1,0],up:[0,1,0],back:[0,0,-1],front:[0,0,1],left:[-1,0,0],mid:[0,0,0]},OPP={left:'right',right:'left',front:'back',back:'front'};
const solid=m=>m.isMesh&&m.visible&&!(m.material.transparent&&!m.material.transmission&&m.material.blending!=1)&&m.material.blending!=2&&!m.isSprite&&m.geometry.attributes.position?.count;
export const meshes=o=>{const L=[];o.traverse(m=>solid(m)&&L.push(m));return L};
export function bbox(o,inv=null){const b=new THREE.Box3(),q=new THREE.Box3(),im=new THREE.Matrix4();o.updateWorldMatrix(true,true);const add=(g,m)=>{if(!g.boundingBox)g.computeBoundingBox();q.copy(g.boundingBox).applyMatrix4(m);if(inv)q.applyMatrix4(inv);b.union(q)};
 for(const m of meshes(o)){if(m.isInstancedMesh)for(let i=0;i<m.count;i++){m.getMatrixAt(i,im);add(m.geometry,im.premultiply(m.matrixWorld))}
  else if(!inv||m.geometry.attributes.position.count>60000)add(m.geometry,m.matrixWorld);else{const p=m.geometry.attributes.position,v=V(),w=inv.clone().multiply(m.matrixWorld);for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(w))}}return b};
// поверхность как плоский список треугольников: свой луч в десятки раз быстрее, чем Raycaster по сеткам
export class Surf{constructor(L,inv=null){let n=0;const J=[];for(const m of L){const g=m.geometry,c=(g.index?g.index.count:g.attributes.position.count)/3|0;if(m.isInstancedMesh&&c*m.count>60000)continue;const N=m.isInstancedMesh?m.count:1;J.push([m,c,N]);n+=c*N}const a=this.a=new Float32Array(n*9),v=V(),im=new THREE.Matrix4();let o=0;for(const [m,c,N]of J){const g=m.geometry,p=g.attributes.position,ix=g.index;for(let k=0;k<N;k++){const w=m.matrixWorld.clone();if(m.isInstancedMesh){m.getMatrixAt(k,im);w.multiply(im)}if(inv)w.premultiply(inv);for(let i=0;i<c*3;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(w);a[o++]=v.x;a[o++]=v.y;a[o++]=v.z}}}
  for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){a[i+3+j]-=a[i+j];a[i+6+j]-=a[i+j]}}
 hit(p,d,far=1e9){const a=this.a,px=p.x,py=p.y,pz=p.z,dx=d.x,dy=d.y,dz=d.z;let best=Infinity;for(let i=0;i<a.length;i+=9){const e1x=a[i+3],e1y=a[i+4],e1z=a[i+5],e2x=a[i+6],e2y=a[i+7],e2z=a[i+8],hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,q=e1x*hx+e1y*hy+e1z*hz;if(q>-1e-12&&q<1e-12)continue;const f=1/q,sx=px-a[i],sy=py-a[i+1],sz=pz-a[i+2],u=f*(sx*hx+sy*hy+sz*hz);if(u<-1e-5||u>1.00001)continue;const kx=sy*e1z-sz*e1y,ky=sz*e1x-sx*e1z,kz=sx*e1y-sy*e1x,w=f*(dx*kx+dy*ky+dz*kz);if(w<-1e-5||u+w>1.00001)continue;const t=f*(e2x*kx+e2y*ky+e2z*kz);if(t>1e-5&&t<best)best=t}return best<far?best:null}}
const val=(p,h)=>typeof p=='string'?+p:p*h;
export function build(spec){const old={...COL};Object.assign(COL,spec.colors||{});const warn=[],g=grp(),gi=grp(g),N={},nodes=[];
 try{
 for(const d of spec.parts){const meta=d.make?{base:d.base||'down',ru:'своя форма'}:PARTS[d.use];if(!meta||(!d.make&&!ALL[d.use])){throw Error(`нет детали «${d.use}». Есть: ${Object.keys(PARTS).join(' ')}`)}
  const tag=d.id||d.use||'своя';let PS=[null];if(d.on||nodes.length){const [a,b]=(d.on||nodes[0].id).split('#');PS=nodes.filter(n=>n.id==a&&(b==null||n.i==+b));if(!PS.length)throw Error(`«${tag}»: нет опоры «${d.on}» — опора должна идти в списке раньше`)}let I=0;for(const P of PS){
  // развернуть повторы: зеркало, ряд, кольцо
  let L=[{pos:d.pos||[0,0],at:d.at||'top',i:0,m:1}];
  if(d.row)L=Array.from({length:d.row.n},(_,i)=>({...L[0],i,off:[d.row.axis||'z',(i-(d.row.n-1)/2)*d.row.step]}));
  if(d.ring){d.at='ring';L=Array.from({length:d.ring},(_,i)=>({pos:[(d.pos?.[0]||0)+i*360/d.ring,d.pos?.[1]??0],at:'ring',i,m:1}))}
  if(d.mirror)L=L.flatMap((q,k)=>[{...q,i:k*2},{...q,i:k*2+1,m:-1,at:OPP[q.at]&&(q.at=='left'||q.at=='right')?OPP[q.at]:q.at,pos:q.at=='left'||q.at=='right'?q.pos:[typeof q.pos[0]=='string'?String(-q.pos[0]):-q.pos[0],q.pos[1]]}]);
  for(const q of L){if(PS.length>1)q.i=I;I++;const obj=d.make?(x=>{const o=grp();d.make(o,q.i,q.m);return o})():ALL[d.use](d.args||{}),u=obj.userData,b0=bbox(obj),sz=b0.getSize(V());const s=d.s||(d.size?d.size/Math.max(sz.x,sz.y,sz.z):1);const nd={id:tag,use:d.use,i:q.i,h:grp(),in:grp(),obj,u,d,meta,at:q.at,par:P};nd.h.add(nd.in);nd.in.add(obj);nd.in.scale.setScalar(s);
   if(!P){gi.add(nd.h);const ba=d.base||'down';nd.h.position.set(d.xyz?.[0]||0,(d.xyz?.[1]||0)-(ba=='down'&&d.use!='hull'?b0.min.y*s:0),d.xyz?.[2]||0);nd.h.rotation.y=(d.turn||0)*PI/180}
   else{P.h.add(nd.h);const ba=d.base||meta.base,flip=q.m<0&&meta.flip;
    // куда смотреть с опоры
    if(!P.box){P.h.updateWorldMatrix(true,true);P.box=bbox(P.in,P.h.matrixWorld.clone().invert())}const B=P.box,c=B.getCenter(V()),e=B.getSize(V()).multiplyScalar(.5);let n,o;
    if(q.at=='ring'){const a=q.pos[0]*PI/180;n=V(Math.sin(a),0,Math.cos(a));o=V(c.x,c.y+val(q.pos[1],e.y),c.z)}
    else{n=V(...AX[q.at]);let [p,r]=q.pos;if(P.flip&&!n.x)p=typeof p=='string'?String(-p):-p;o=c.clone();if(n.y){o.x+=val(p,e.x);o.z+=val(r,e.z)}else if(n.x){o.z+=val(p,e.z);o.y+=val(r,e.y)}else{o.x+=val(p,e.x);o.y+=val(r,e.y)}}
    if(q.off)o[q.off[0]]+=q.off[1];
    const R=e.length()*2+2,w2=P.h.matrixWorld;P.h.updateWorldMatrix(true,true);P.surf??=new Surf(meshes(P.in),w2.clone().invert());const nb=n.clone().negate();
    const ray=o1=>{const h=P.surf.hit(o1.clone().addScaledVector(n,R),nb,R*2+2);return h==null?null:R-h};
    let k=ray(o);if(k==null){const st=.12;for(let j=1;j<8&&k==null;j++){const o2=o.clone().lerp(c.clone().addScaledVector(n,o.clone().sub(c).dot(n)),j*st);if((k=ray(o2))!=null){warn.push(`«${tag}»${L.length>1?' №'+q.i:''}: мимо опоры, сдвинул к середине на ${(o2.distanceTo(o)).toFixed(1)} м`);o=o2}}}
    if(k==null){warn.push(`«${tag}»: не нашёл поверхности на «${P.id}» (${q.at})`);k=val(1,Math.abs(e.dot(n)))}
    // поворот: место крепления смотрит в опору
    const bv=V(...BASE[ba]),out=bv.clone().negate(),Q=new THREE.Quaternion();
    if(ba=='mid'||d.up){if(!n.y&&d.up!==true)Q.setFromAxisAngle(V(0,1,0),Math.atan2(n.x,n.z))}
    else{const sec=ba=='back'||ba=='front'||ba=='left'?V(0,1,0):V(0,0,1);const nn=flip?V(-n.x,n.y,n.z):n;let up=Math.abs(nn.dot(sec))>.9?(ba=='back'?V(0,0,nn.y>0?-1:1):V(0,1,0)):sec.clone();
     const mk=(z,y)=>{const a=z.clone().normalize(),x=y.clone().cross(a).normalize(),b=a.clone().cross(x);return new THREE.Matrix4().makeBasis(x,b,a)};const A=mk(out,sec),Bm=mk(nn,up);Q.setFromRotationMatrix(Bm.multiply(A.transpose()))}
    const X=grp(nd.h);nd.h.remove(nd.in);X.add(nd.in);X.rotation.set((d.tilt||0)*PI/180,(d.turn||0)*(q.m<0&&!flip?-1:1)*PI/180,(d.roll||0)*(q.m<0&&!flip?-1:1)*PI/180);nd.X=X;nd.h.quaternion.copy(Q);
    if(flip){const f=grp();f.scale.x=-1;nd.h.add(f);f.add(X)}
    // где у детали край, которым она садится: по повёрнутым габаритам
    nd.h.position.set(0,0,0);nd.h.updateWorldMatrix(true,true);const bb=bbox(nd.h,w2.clone().invert()),bc=bb.getCenter(V()),be=bb.getSize(V()).multiplyScalar(.5),nx=new THREE.Vector3(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z));
    const near=bc.dot(n)-be.dot(nx);
    // неровность под опорным пятном
    const ta=Math.abs(n.y)>.5?[V(1,0,0),V(0,0,1)]:[V(n.z,0,-n.x).normalize(),V(0,1,0)],ex=ta.map(a=>be.dot(V(Math.abs(a.x),Math.abs(a.y),Math.abs(a.z))));let lo=k,miss=0;const foot=d.foot||.55;
    for(const [x,y]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const at=f=>ray(o.clone().addScaledVector(ta[0],x*ex[0]*f).addScaledVector(ta[1],y*ex[1]*f)),h=at(foot);if(h!=null)lo=Math.min(lo,h);if(h==null&&at(.12)==null)miss++}
    const big=ex[0]*ex[1]*4,gap=k-lo;nd.miss=miss;let sink=d.sink??Math.min(.05,be.dot(nx)*.1);
    if(gap>.03&&gap<be.dot(nx)*2&&ba!='left'&&ba!='top'&&ba!='up'){if(gap<Math.min(.35,be.dot(nx)*.35)||d.pad===false)sink+=d.sink==null&&d.pad!==false?gap*.6:0;else{const p=grp(P.h);p.position.copy(o).addScaledVector(n,k-gap/2-.02+(d.lift||0)/2);p.quaternion.setFromUnitVectors(V(0,0,1),n);if(Math.abs(n.y)>.5)p.quaternion.setFromAxisAngle(V(1,0,0),-n.y*PI/2);box(p,M.iron(0x3a3f47),ex[0]*1.5,ex[1]*1.5,gap+.06+(d.lift||0),0,0,0,.05);nd.pad=p}}
    if(miss>2&&big>.3&&!['left','top','up'].includes(ba)&&d.use!='label')warn.push(`«${tag}»${L.length>1?' №'+q.i:''}: висит за краем опоры «${P.id}»`);
    nd.h.position.copy(o).addScaledVector(n,k-sink+(d.lift||0)-near);if(ba=='mid'&&!meta.pivot)nd.h.position.sub(bc.clone().addScaledVector(n,-bc.dot(n)));nd.flip=flip||P.flip;
    // надпись облегает поверхность
    if(d.use=='label'){nd.h.updateWorldMatrix(true,true);const M0=obj.children[0],A=M0.geometry.attributes.position,to=w2.clone().invert().multiply(M0.matrixWorld),bk=to.clone().invert(),v=V();for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i).applyMatrix4(to);const h=ray(v);if(h!=null&&Math.abs(h)<be.length())v.addScaledVector(n,h+.015);v.applyMatrix4(bk);A.setXYZ(i,v.x,v.y,v.z)}M0.geometry.computeVertexNormals();M0.geometry.computeBoundingBox();M0.geometry.computeBoundingSphere()}
    // по касательной центр детали остаётся там, куда указали, кроме крыльев и ног — у них важна точка крепления
   }
   nd.q0=nd.h.quaternion.clone();nodes.push(nd);if(!N[tag])N[tag]=nd;const lv=d.live===false?null:d.live||(meta.live&&((u,t,c,i)=>meta.live(u,t,c,i)));nd.live=lv}}}
 }finally{Object.assign(COL,old)}
 const st={drive:0,power:1,heat:0,fire:0};const eu=new THREE.Euler(),qq=new THREE.Quaternion();
 const tick=(t,c={})=>{const k={...st,...spec.state,...c};if(c.drive!=null&&k.walk==null)k.walk=true;for(const n of nodes){if(n.d.sway){n.h.quaternion.copy(n.q0).multiply(qq.setFromEuler(eu.set(...n.d.sway(t,k,n.i))))}n.live?.(n.u,t,k,n.i)}const r=spec.body?.(t,k);if(r){gi.position.y=y0+(r[0]||0);gi.rotation.set(r[1]||0,0,r[2]||0)}};let y0=0;
 g.updateMatrixWorld(true);tick(0);if(spec.ground!==false){y0=-bbox(gi).min.y;gi.position.y=y0;g.updateMatrixWorld(true)}
 const m={g,spec,nodes,warn,tick,part:(id,i=0)=>nodes.find(n=>n.id==id&&n.i==i),all:id=>nodes.filter(n=>n.id==id),
  // точка детали в мировых координатах: дуло, верх трубы. at(id,'muzzle',номер)
  at:(id,key,i=0)=>{const n=m.part(id,i),p=n.u[key]?.clone?.()||V();n.obj.updateWorldMatrix(true,false);return p.applyMatrix4(n.obj.matrixWorld)}};
 return m}
// склеить неподвижное: зови после build, когда сцена готова. Движущиеся детали остаются отдельными
export function pack(m){freeze(m.g,m.nodes.filter(n=>n.live||n.d.sway).map(n=>n.h));return m}
// проверка сборки: список замечаний и размеры. deep — искать утонувшие детали (дольше)
export function check(m,{deep=true}={}){const W=[...m.warn];m.g.updateMatrixWorld(true);const b=bbox(m.g),s=b.getSize(V());let tri=0,calls=0;m.g.traverse(o=>{if(o.isMesh&&o.visible){calls++;const g=o.geometry;tri+=(g.index?g.index.count:g.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:1)}});
 if(tri>2.5e6)W.push(`тяжело: ${(tri/1e6).toFixed(1)} млн треугольников`);
 if(deep){const bx=m.nodes.map(n=>bbox(n.in)),ms=m.nodes.map(n=>meshes(n.in).filter(q=>!q.isInstancedMesh)),sf=ms.map(()=>null),DR=[[1,.03,.02],[-1,.02,.05],[.04,1,.03],[.03,.02,1],[.02,.05,-1]].map(d=>V(...d).normalize());m.nodes.forEach((n,i)=>{const pts=[];for(const q of ms[i]){const p=q.geometry.attributes.position,k=Math.max(1,Math.floor(p.count/12));for(let j=0;j<p.count;j+=k)pts.push(V().fromBufferAttribute(p,j).applyMatrix4(q.matrixWorld))}if(!pts.length)return;const st=Math.max(1,Math.floor(pts.length/22)),smp=pts.filter((_,j)=>j%st==0);m.nodes.forEach((o,j)=>{if(j==i||!bx[j].intersectsBox(bx[i]))return;let c=0;for(const p of smp){if(!bx[j].containsPoint(p))continue;let h=0;sf[j]??=new Surf(ms[j]);for(const d of DR)if(sf[j].hit(p,d)!=null)h++;if(h==5)c++}const f=c/smp.length;if(f>(o==n.par?.75:.4)&&!n.d.deepOk)W.push(`«${n.id}»${n.i?' №'+n.i:''} утонула в «${o.id}»${o.i?' №'+o.i:''} на ${Math.round(f*100)}%`)})})}
 return{W,size:[s.x,s.y,s.z].map(x=>+x.toFixed(1)),tri:Math.round(tri),calls,min:b.min,max:b.max}}
