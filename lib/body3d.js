// Тело людей для всех новых роликов (выбор владельца — коренастое 'chunky'). Прямая замена makePerson/posePerson из kit3d.js:
//   import {makePerson,posePerson,stand,walk,run,WALK_V,RUN_V} from '../lib/body3d.js';   — параметры и координаты поз те же, addProp тоже работает
// Голова, лицо и шляпы — из kit3d; туловище и конечности — цельные гладкие формы. o.body:'toon'|'hero' — другие пропорции.
import * as THREE from 'three';
import {cl,lerp,eio,V,UP,toon,mesh,grp,SPH,SPHs,CYLc,rbox,makePerson as kitPerson,posePerson as kitPose,ik} from '../lib/kit3d.js';
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// профиль: [высота от таза, полуширина, полуглубина, сдвиг z]
export const STYLE={
 toon:{head:1.62,hipK:.70,leg:.60,arm:.52,shY:.40,shX:.215,hipX:.105,neckY:.47,headY:.70,neck:.062,prof:[[-.13,.10,.09,0],[-.08,.175,.145,0],[.02,.195,.158,.004],[.14,.182,.152,.012],[.28,.205,.152,.012],[.38,.205,.132,0],[.44,.145,.10,-.008],[.485,.07,.068,-.005]],
  armR:[.076,.064,.056,.05],legR:[.108,.092,.078,.072],hand:1.5,foot:1.45},
 hero:{head:1.12,hipK:1.02,leg:.90,arm:.62,shY:.50,shX:.235,hipX:.10,neckY:.58,headY:.735,neck:.062,prof:[[-.13,.09,.085,0],[-.08,.16,.125,0],[.0,.172,.13,0],[.12,.152,.115,.004],[.26,.19,.135,.016],[.39,.232,.142,.012],[.48,.218,.115,-.002],[.54,.13,.082,-.012],[.59,.066,.064,-.01]],
  armR:[.078,.066,.056,.043],legR:[.112,.092,.074,.058],hand:1.12,foot:1.12},
 chunky:{head:1.5,hipK:.60,leg:.50,arm:.47,shY:.40,shX:.235,hipX:.13,neckY:.50,headY:.68,neck:.09,prof:[[-.16,.13,.12,0],[-.10,.225,.20,.01],[.03,.275,.245,.03],[.16,.28,.25,.035],[.30,.25,.215,.02],[.41,.195,.16,.0],[.49,.10,.095,0]],
  armR:[.088,.08,.072,.066],legR:[.125,.115,.10,.094],hand:1.7,foot:1.7}};
const NR=16,NS=18;
function tubeGeo(){const g=new THREE.BufferGeometry(),n=(NS+1)*(NR+1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));const ix=[];for(let i=0;i<NS;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setIndex(ix);return g}
// гладкая конечность через сустав: кривая A→B→C со скруглённым локтем/коленом, u0..u1 — участок (рукав, предплечье)
function limb(m,A,B,C,rad,u0,u1,grow=0){const p=m.geometry.attributes.position.array,n=m.geometry.attributes.normal.array;const l1=A.distanceTo(B),l2=B.distanceTo(C),L=l1+l2,k=.085;
 const at=s=>{const d=s*L;if(d<l1-k)return A.clone().lerp(B,d/l1);if(d>l1+k)return B.clone().lerp(C,(d-l1)/l2);const a=A.clone().lerp(B,(l1-k)/l1),c=B.clone().lerp(C,k/l2),u=(d-l1+k)/(2*k);return a.multiplyScalar((1-u)*(1-u)).addScaledVector(B,2*u*(1-u)).addScaledVector(c,u*u)};
 const R=s=>{const q=s*(rad.length-1),i=Math.min(rad.length-2,Math.floor(q));return lerp(rad[i],rad[i+1],ss(0,1,q-i))+grow};
 let nx=null,k0=0;for(let i=0;i<=NS;i++){const s=lerp(u0,u1,i/NS),c=at(s),tg=at(Math.min(1,s+.02)).sub(at(Math.max(0,s-.02))).normalize();if(!nx)nx=Math.abs(tg.x)<.8?V(1,0,0):V(0,0,1);nx=nx.clone().addScaledVector(tg,-nx.dot(tg)).normalize();const by=V().crossVectors(tg,nx);const e=Math.min(i,NS-i)/NS;const r=R(s)*Math.sqrt(1-Math.pow(1-cl(e/.13,.01,1),2));for(let j=0;j<=NR;j++,k0+=3){const a=j/NR*Math.PI*2,x=Math.cos(a),y=Math.sin(a);const dx=nx.x*x+by.x*y,dy=nx.y*x+by.y*y,dz=nx.z*x+by.z*y;p[k0]=c.x+dx*r;p[k0+1]=c.y+dy*r;p[k0+2]=c.z+dz*r;n[k0]=dx;n[k0+1]=dy;n[k0+2]=dz}}
 m.geometry.attributes.position.needsUpdate=m.geometry.attributes.normal.needsUpdate=true}
function torsoGeo(pr,y0,y1,grow=0){const N=30,M=36,p=[],ix=[];const f=(y,k)=>{let i=0;while(i<pr.length-2&&y>pr[i+1][0])i++;const u=ss(0,1,(y-pr[i][0])/(pr[i+1][0]-pr[i][0]));return lerp(pr[i][k],pr[i+1][k],u)};for(let i=0;i<=N;i++){const y=lerp(y0,y1,i/N),a=f(y,1)+grow,b=f(y,2)+grow,z=f(y,3);for(let j=0;j<=M;j++){const t=j/M*Math.PI*2,c=Math.cos(t),s=Math.sin(t),e=.86;p.push(Math.sign(c)*Math.pow(Math.abs(c),e)*a,y,Math.sign(s)*Math.pow(Math.abs(s),e)*b+z);if(i&&j){const k=i*(M+1)+j;ix.push(k-M-2,k-1,k,k-M-2,k,k-M-1)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
export function newBody(P,o,style){const st=STYLE[style],mk=c=>toon({color:c,side:THREE.DoubleSide});const skin=mk(o.skin),shirt=mk(o.shirt),pants=mk(o.pants),slv=o.sleeve?mk(o.sleeve):shirt,glove=o.glove?mk(o.glove):skin,boot=mk(0x2a2220),sole=mk(0xe9e2d2),belt=mk(0x2a1c14),gold=mk(0xffc62e);
 for(const m of[P.torso,P.belly,P.belt])m.visible=false;for(const a of P.arm)for(const k in a)a[k].visible=false;for(const a of P.leg)for(const k in a)a[k].visible=false;
 const N={st,g:grp(0,0,0,P.r)};N.up=grp(0,0,0,N.g);const pr=st.prof,top=pr[pr.length-1][0];mesh(torsoGeo(pr,-.005,top),shirt,0,0,0,N.up);if(o.vest)mesh(torsoGeo(pr,.03,st.shY-.06,.012),mk(o.vest),0,0,0,N.up);N.pel=grp(0,0,0,N.g);mesh(torsoGeo(pr,pr[0][0],.03,.004),pants,0,0,0,N.pel);mesh(torsoGeo(pr,-.005,.045,.012),belt,0,0,0,N.up);
 const zf=(y)=>{let i=0;while(i<pr.length-2&&y>pr[i+1][0])i++;const u=(y-pr[i][0])/(pr[i+1][0]-pr[i][0]);return lerp(pr[i][2]+pr[i][3],pr[i+1][2]+pr[i+1][3],u)};rbox(.07,.05,.02,.008,gold,0,.02,zf(.02)+.012,N.up);if(o.buttons)for(const s of[-1,1])for(let i=0;i<3;i++){const y=lerp(.12,st.shY-.05,i/2);mesh(SPHs,gold,s*.065,y,zf(y)-.004+(o.vest?.012:0),N.up).scale.setScalar(.017)}
 mesh(CYLc,skin,0,top+.02,-.004,N.up).scale.set(st.neck,.14,st.neck);const col=mesh(new THREE.TorusGeometry(st.neck+.022,.02,8,24),shirt,0,top-.008,-.003,N.up);col.rotation.x=Math.PI/2;
 N.arm=[0,1].map(i=>{const h=grp(0,0,0,N.g),s=i?1:-1;const pm=mesh(SPHs,glove,0,.045,0,h);pm.scale.set(.05,.062,.034);const fg=mesh(SPHs,glove,0,.095,.012,h);fg.scale.set(.046,.045,.032);const th=mesh(SPHs,glove,-s*.045,.05,.018,h);th.scale.set(.018,.04,.02);th.rotation.z=s*.6;const cf=mesh(CYLc,o.glove?glove:slv,0,.0,0,h);cf.scale.set(.042,.03,.042);h.scale.setScalar(st.hand);return {a:mesh(tubeGeo(),slv,0,0,0,N.g),h}});
 N.leg=[0,1].map(()=>{const f=grp(0,0,0,N.g);const b=mesh(SPH,boot,0,.05,.045,f);b.scale.set(.062,.05,.115);const an=mesh(CYLc,boot,0,.085,-.01,f);an.scale.set(.052,.09,.054);const s=rbox(.118,.028,.23,.013,sole,0,.014,.043,f);f.scale.setScalar(st.foot);return {a:mesh(tubeGeo(),pants,0,0,0,N.g),f}});
 N.g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});P.nb=N;return P}
const _a=new THREE.Vector3();
export function poseNew(P,po,t){kitPose(P,po,t);const N=P.nb,s=N.st,hip=(po.hip??.88)*s.leg/.88*1.0,lean=po.lean||0,side=po.side||0;const hy=hip+.085*(s.foot-1);const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(lean,0,side)),q2=new THREE.Quaternion().setFromEuler(new THREE.Euler(lean*.35,0,side*.35));const Hp=V(0,hy,0),at=(x,y,z,Q=q)=>V(x,y,z).applyQuaternion(Q).add(Hp);
 N.up.position.copy(Hp);N.up.quaternion.copy(q);N.pel.position.copy(Hp);N.pel.quaternion.copy(q2);P.head.position.copy(at(0,s.headY,0));P.head.scale.setScalar(s.head);
 const hand=po.hand||[[-.27,.72,.12],[.27,.72,.12]],foot=po.foot||[[-.11,0,.02],[.11,0,.02]];const oh=po.hip??.88,kA=s.arm/.59,kL=s.leg/.87;
 for(let i=0;i<2;i++){const sx=i?1:-1,A=N.arm[i];const oS=V(sx*.21,.5,0).applyQuaternion(q).add(V(0,oh,0));const Sh=at(sx*(s.shX-.055),s.shY-.035,0);const T=V(...hand[i]).sub(oS).multiplyScalar(kA).add(at(sx*s.shX,s.shY,0));T.x+=sx*style_w(s);if(T.y>hy+s.shY+.1)T.x+=sx*.13*(s.head-1);const E=ik(Sh,T,s.arm*.52,s.arm*.5,V(sx*.7,-.6,-.6),V());limb(A.a,Sh,E,T,s.armR,0,1);A.h.position.copy(T);A.h.quaternion.setFromUnitVectors(UP,_a.subVectors(T,E).normalize());
  const L=N.leg[i];const Hj=at(sx*s.hipX,-.045,0,q2);const F=V(foot[i][0]*(s.hipX/.1),foot[i][1]*kL,foot[i][2]*kL);const An=F.clone().add(V(0,.085*s.foot,-.01));const K=ik(Hj,An,s.leg*.49,s.leg*.47,V(sx*.08,.1,1),V());limb(L.a,Hj,K,An,s.legR,0,1);L.f.position.copy(F);const lift=cl(foot[i][1]*2.2);L.f.rotation.set(foot[i][2]<0?lift*1.1:-lift*.5,sx*.14,0)}
 // предмет в руке: kit3d ставит его к старой кисти — переносим к новой
 if(po.prop){const p=P.props[po.prop];if(p){const h=N.arm[po.propHand??1].h;p.position.copy(h.position);p.quaternion.copy(h.quaternion)}}}
const style_w=s=>s.prof[3][1]>.25?.06:0;

export function makePerson(o){const P=newBody(kitPerson(o),o,o.body||'chunky');P.brows.forEach(b=>{b.visible=o.hat!='cap';b.position.z=.112});return P}
export const posePerson=poseNew;
// ---------- готовые движения; p — номер цикла (2 шага), ступни не скользят при скорости WALK_V / RUN_V ----------
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
export const stand=(t,o={})=>Object.assign({hip:.86+.012*sin(t*3),side:.015*sin(t*1.5),hand:[[-.33,.70,.10+.02*sin(t*2)],[.33,.70,.10]],foot:[[-.12,0,0],[.12,0,.03]]},o);
// шаг: нога в опоре едет назад линейно, потом переносится по дуге — подошва не скользит
const leg=(p,A,h,duty)=>{p=((p%1)+1)%1;if(p<duty)return [lerp(A,-A,p/duty),0];const u=(p-duty)/(1-duty);return [lerp(-A,A,eio(u)*.5+u*.5),h*sin(PI*u)]};
const gait=(p,A,h,duty,o)=>{const L=leg(p,A,h,duty),Rr=leg(p+.5,A,h,duty);return Object.assign({foot:[[-.11,L[1],L[0]],[.11,Rr[1],Rr[0]]]},o,{})};
export const walk=p=>{const c=cos(p*2*PI),b=Math.abs(sin((p-.02)*2*PI));return gait(p,.36,.2,.56,{hip:.83+.035*b,side:.12*sin(p*2*PI),lean:.02,hand:[[-.40,.78,.06-.26*c],[.40,.78,.06+.26*c]],hr:-.1*sin(p*2*PI),mouth:.15,brow:.4})};
export const run=p=>{const c=cos(p*2*PI),b=Math.abs(sin((p+.08)*2*PI));return gait(p,.5,.42,.4,{hip:.80+.1*b,side:.07*sin(p*2*PI),lean:.26,hand:[[-.38,1.02,.12-.36*c],[.38,1.02,.12+.36*c]],hp:-.12,mouth:.7,brow:.8})};
// скорость, ед/с = ход стопы / время опоры; фаза: walk(t/WALK_T), run(t/RUN_T)
export const WALK_T=.72,RUN_T=.46,WALK_V=.36*2*.575/(.56*WALK_T),RUN_V=.5*2*.575/(.4*RUN_T);
