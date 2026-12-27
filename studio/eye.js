// studio/eye.js — умная камера. Смотрит кадр глазами зрителя (крошечный рендер 90×160) и находит ошибки: герой обрезан, закрыт, спиной, мелкий, что-то лезет в объектив, камера в земле.
// const eye=Eye(K,{hero:P,ground:(x,z)=>y}); eye.look({hero,want}) → {ok,bad:['лицо закрыто'],...}
// eye.fix(draw,shot,[t0,t1],{hero,want}) → новая shot(t): весь план чуть повёрнут, отодвинут или поднят так, чтобы ошибок не было. Правка одна на план, поэтому камера не дёргается.
// want: size [от,до] — доля ширины/высоты кадра (большее из двух), face — видно лицо, close — крупный план (обрезка по пояс можно), keep:[группы] — кто ещё целиком в кадре
import {THREE,V,cl} from './core.js';
export function Eye(K,{hero:H0,ground,w=90,h=160}={}){
 const R=K.R,S=K.scene,cam=K.cam,rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),buf=new Float32Array(w*h*4),fl={value:0};
 const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false,toneMapped:false});mat.onBeforeCompile=s=>{s.uniforms.fl=fl;s.fragmentShader='uniform float fl;\n'+s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor=vec4(fl,1./gl_FragCoord.w,1.,1.);')};
 const grpOf=x=>x?.g||x,skip=o=>{const m=Array.isArray(o.material)?o.material[0]:o.material;return o.userData.over||o.userData.hull||o.isSprite||!m||m.depthTest===false||m.isShaderMaterial||m.transparent&&(m.opacity<.6||m.blending!=THREE.NormalBlending)};
 const shotBuf=()=>{R.readRenderTargetPixels(rt,0,0,w,h,buf);return buf};
 const v=V(),d=V(),q=new THREE.Quaternion();
 // слои: 6 герой, 7 голова, 8 всё остальное
 function look({hero=H0,want={}}={}){S.updateMatrixWorld();cam.updateMatrixWorld();const g=grpOf(hero),hd=hero?.head,keep=(want.keep||[]).map(grpOf),old=[];const put=(o,l)=>{old.push([o,o.layers.mask]);o.layers.set(l)};
  (function walk(o,l){if(o==g)l=6;else if(o==hd)l=7;else if(keep.includes(o)&&l==8)l=9;if(o.isMesh||o.isSprite||o.isPoints||o.isLine)put(o,skip(o)?31:l);for(const c of o.children)walk(c,l)})(S,8);
  const lm=cam.layers.mask,ov=S.overrideMaterial,bg=S.background,ac=R.autoClear,sh=R.shadowMap.autoUpdate,cc=new THREE.Color(),ca=R.getClearAlpha();R.getClearColor(cc);S.overrideMaterial=mat;S.background=null;R.autoClear=false;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0,0);
  const draw=(l,f)=>{cam.layers.set(l);fl.value=f;R.render(S,cam)},out={bad:[]};
  // полный силуэт на расширенном кадре: сколько вылезает за край
  const p0=cam.projectionMatrix.clone(),pi=cam.projectionMatrixInverse.clone(),Z=1.6;cam.projectionMatrix.elements[0]/=Z;cam.projectionMatrix.elements[5]/=Z;cam.projectionMatrix.elements[8]/=Z;cam.projectionMatrix.elements[9]/=Z;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  R.clear();draw(6,1);draw(7,2);keep.length&&draw(9,3);shotBuf();let n=0,cut=0,cutHead=0,nh=0,cutKeep=0,nk=0,x0=9,x1=-9,y0=9,y1=-9;for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){const f=buf[i];if(!f)continue;const x=((k+.5)/w*2-1)*Z,y=((j+.5)/h*2-1)*Z,off=Math.abs(x)>1||Math.abs(y)>1;if(f==3){nk++;off&&cutKeep++;continue}n++;off&&cut++;if(f==2){nh++;off&&cutHead++}x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  cam.projectionMatrix.copy(p0);cam.projectionMatrixInverse.copy(pi);
  // что видно на самом деле
  R.clear();draw(6,1);draw(7,2);shotBuf();let a6=0,a7=0;for(let i=0;i<buf.length;i+=4){a6+=buf[i]==1;a7+=buf[i]==2}
  R.clear();draw(8,4);keep.length&&draw(9,3);draw(6,1);draw(7,2);shotBuf();let b6=0,b7=0,near=0,nz=1e9;const foc=g?cam.position.distanceTo((hd||g).getWorldPosition(v)):6;for(let i=0;i<buf.length;i+=4){b6+=buf[i]==1;b7+=buf[i]==2;if(buf[i]==4&&buf[i+1]<foc*.42){const py=Math.floor(i/4/w)/h;if(py>.12||buf[i+1]<foc*.12)near++}}
  S.overrideMaterial=ov;S.background=bg;R.autoClear=ac;R.shadowMap.autoUpdate=sh;R.setRenderTarget(null);R.setClearColor(cc,ca);cam.layers.mask=lm;for(const [o,m]of old)o.layers.mask=m;
  out.near=near/(w*h);
  if(g){out.cut=n?cut/n:1;out.cutHead=nh?cutHead/nh:hd?1:0;out.size=n?Math.max(Math.min(x1,1)-Math.max(x0,-1),Math.min(y1,1)-Math.max(y0,-1))/2:0;out.vis=a6+a7?(b6+b7)/(a6+a7):0;out.visHead=a7?b7/a7:hd?0:1;out.box=[x0,y0,x1,y1];
   if(hd){hd.getWorldQuaternion(q);d.set(0,0,1).applyQuaternion(q);hd.getWorldPosition(v);v.sub(cam.position).normalize();out.face=-d.dot(v)}
   const [lo,hi]=want.size||(want.close?[.4,9]:[.22,.95]),B=out.bad;if(!n)B.push('героя нет в кадре');else{if(out.cutHead>.04)B.push('голова обрезана');if(!want.close&&out.cut>.05)B.push('герой обрезан');if(out.size<lo)B.push('герой мелкий');if(out.size>hi)B.push('герой слишком крупный');if(out.vis<.6&&!want.close)B.push('герой закрыт');if(hd&&want.face!==false){if(out.visHead<.72)B.push('лицо закрыто');if(out.face<.3)B.push('герой спиной')}}
   if(nk&&cutKeep/nk>.06)B.push('обрезан предмет');out.cutKeep=nk?cutKeep/nk:0}
  if(out.near>(want.near??.10))out.bad.push('что-то в объективе');
  if(ground){const y=ground(cam.position.x,cam.position.z);if(cam.position.y<y+.12)out.bad.push('камера в земле')}
  out.ok=!out.bad.length;
  out.cost=(g?4*cl(out.cutHead*4)+(want.close?0:3*cl(out.cut*4))+3*cl((.72-out.visHead)*2)*(want.face!==false)+2*cl(.8-out.vis)+(want.face!==false&&hd?2*cl(.6-out.face):0)+2*cl(out.cutKeep*4)+(n?2*cl(Math.max(((want.size||[.22])[0]-out.size)*4,(out.size-(want.size||[0,.95])[1])*4)):6):0)+3*cl(out.near*4)+out.bad.length*.8;return out}
 const set=s=>{cam.position.set(...s.p);cam.lookAt(...s.l);if(s.fov)cam.fov=s.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
 // правка плана: a — поворот вокруг цели, k — дальше/ближе, e — выше
 const bend=(s,{a=0,k=1,e=0,dx=0,dy=0})=>{if(!a&&k==1&&!e&&!dx&&!dy)return s;const x=s.p[0]-s.l[0],y=s.p[1]-s.l[1],z=s.p[2]-s.l[2],c=Math.cos(a),n=Math.sin(a),r=Math.hypot(x,z),E=cl(Math.atan2(y,r)+e,-.3,1.35),L=Math.hypot(x,y,z)*k,ux=(x*c+z*n)/(r||1),uz=(z*c-x*n)/(r||1),l=[s.l[0]+uz*dx,s.l[1]+dy,s.l[2]-ux*dx];const p=[l[0]+ux*Math.cos(E)*L,l[1]+Math.sin(E)*L,l[2]+uz*Math.cos(E)*L];if(ground)p[1]=Math.max(p[1],ground(p[0],p[2])+.35);return{...s,p,l}};
 function fix(draw,shot,[t0,t1],{hero=H0,want={},n=3,log,tries=60}={}){const T=Array.from({length:n},(_,i)=>t0+(t1-t0)*(i+.5)/n);let calls=0;const test=m=>{let c=0,B=new Set();for(const t of T){draw(t);set(bend(shot(t),m));const r=look({hero:typeof hero=='function'?hero(t):hero,want});calls++;c+=r.cost;r.bad.forEach(x=>B.add(x))}return{c:c/n+Math.abs(m.a||0)*.35+Math.abs(Math.log(m.k||1))*.5+Math.abs(m.e||0)*.4+(Math.abs(m.dx||0)+Math.abs(m.dy||0))*.2,B:[...B],m}};
  let best=test({}),first=best.B;const steps=[['a',[.3,-.3]],['k',[1.2,1/1.2]],['e',[.16,-.12]],['dy',[.25,-.25]],['dx',[.35,-.35]]];
  for(let g=0,sc=1;g<6&&best.B.length&&calls<tries*n;g++){let b=best;for(const [k,L]of steps)for(const s of L){const m={...best.m};m[k]=k=='k'?cl((m.k||1)*Math.pow(s,sc),.35,3.2):(m[k]||0)+s*sc;const r=test(m);if(r.c<b.c-.01)b=r}if(b==best){if(g<2&&sc<2){sc=2.4;continue}break}best=b;sc=g?1:sc}
  // застрял — обойти кругом
  if(best.B.length)for(const a of[.8,-.8,1.5,-1.5,2.3,-2.3,3.1])for(const e of[0,.35]){const r=test({a,e,k:best.m.k||1});if(r.c<best.c)best=r;if(!r.B.length){best=r;break}}
  const f=t=>bend(shot(t),best.m);f.was=first;f.left=best.B;f.m=best.m;log&&console.log(`план ${t0.toFixed(1)}–${t1.toFixed(1)}: ${first.length?first.join(', '):'чисто'}${first.length?' → '+(best.B.length?'осталось: '+best.B.join(', '):'исправлено'):''}`);return f}
 // весь ролик: cuts [[t0,t1,shot,{hero,want}]…] → shot(t). Планы правятся один раз при запуске
 function film(draw,cuts,o={}){const F=cuts.map(([a,b,s,x])=>[a,b,x?.free?s:fix(draw,s,[a,b],{...o,...x})]);const f=t=>{let c=F[0];for(const q of F)if(t>=q[0])c=q;return c[2](t)};f.plans=F;return f}
 return{look,fix,film,set,bend}}
