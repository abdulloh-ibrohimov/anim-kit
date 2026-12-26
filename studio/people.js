// studio/people.js — люди: коренастое тело (выбор владельца), объёмное лицо с мимикой, настоящие кисти, одежда из ткани.
// const P=person({...}); S.add(P.g); P.pose({...},t);  P.hold(1,предмет)  — 0 левая (экранная), 1 правая рука
// Поза: hip:[x,y,z] lean side twist | head:[наклон,поворот,крен] | hL,hR:[x,y,z] кисть; dL,dR направление пальцев; pL,pR куда смотрит ладонь; gL,gR сжатие 0..1
//       fL,fR:[x,y,z,поворот,носок] ступни | look:[x,y] lid(0..1 закр.) brow(-1 злой..1 удивл.) bt(наклон бровей) smile(-1..1) open(0..1) mw(ширина рта)
import {THREE,V,cl,lerp,ss,PI,grp,mesh,hash,ik,boxG,uvM} from './core.js';
import {M,draw,fbm} from './mats.js';import {outline} from './look.js';
const UP=V(0,1,0);
// ---------- форма головы: точка поверхности по направлению ----------
const HD={x:.238,y:.255,z:.232};
const headR=(o={})=>{const w=o.w||1,j=o.jaw||1,h=o.h||1,ch=o.cheek??1;return d=>{const lo=ss(.1,-.75,d.y);const x=d.x*HD.x*w*(1+.085*ch*Math.exp(-(((d.y+.36)/.36)**2))-.02*lo),y=d.y*HD.y*h*(d.y<0?.97:1),z=d.z*HD.z*(1+(d.z>0?.05*Math.exp(-(((d.y+.45)/.3)**2)):.03));return V(x,y,z)}};
const COLS=(c,k)=>{const q=new THREE.Color(c);return q.multiplyScalar(k)};
// трубка переменного сечения по точкам; upd(pts,rad,flat)
export class Tube{constructor(p,mat,n=16,m=12,uvL=1,uvR=1){this.n=n;this.m=m;const c=(n+1)*(m+1),g=this.geo=new THREE.BufferGeometry();this.p=new Float32Array(c*3);this.nn=new Float32Array(c*3);const u=new Float32Array(c*2),ix=[];for(let i=0,k=0;i<=n;i++)for(let j=0;j<=m;j++,k++){u[k*2]=j/m*uvR;u[k*2+1]=i/n*uvL;if(i<n&&j<m){const a=k,b=k+m+1;ix.push(a,a+1,b,b,a+1,b+1)}}g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.BufferAttribute(this.nn,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(ix);this.o=mesh(p,g,mat);this.o.frustumCulled=false}
 // at(s)→точка, rad(s,угол)→[r по нормали, r по бинормали], ref — куда смотрит «верх» сечения
 upd(at,rad,ref=V(0,0,1),cap=.1){const n=this.n,m=this.m,P=this.p;let k=0;const T=V(),N=V(),B=V(),a=V(),b=V();for(let i=0;i<=n;i++){const s=i/n,c=at(s);a.copy(at(Math.min(1,s+.02)));b.copy(at(Math.max(0,s-.02)));T.subVectors(a,b).normalize();N.copy(ref).addScaledVector(T,-ref.dot(T));if(N.lengthSq()<1e-6)N.set(1,0,0);N.normalize();B.crossVectors(T,N);const e=Math.min(s,1-s),q=cap>0?(e<1e-6?0:Math.sqrt(1-Math.pow(1-cl(e/cap,.02,1),2))):1;for(let j=0;j<=m;j++,k+=3){const an=j/m*PI*2,r=rad(s,an),x=Math.cos(an)*r[0]*q,y=Math.sin(an)*r[1]*q;P[k]=c.x+N.x*x+B.x*y;P[k+1]=c.y+N.y*x+B.y*y;P[k+2]=c.z+N.z*x+B.z*y}}
  this.geo.attributes.position.needsUpdate=true;normals(this.geo,n,m,this.nn);return this}}
function normals(g,n,m,N){const P=g.attributes.position.array,w=m+1;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const k=(i*w+j)*3,a=(Math.min(n,i+1)*w+j)*3,b=(Math.max(0,i-1)*w+j)*3,c=(i*w+(j+1>m?1:j+1))*3,d=(i*w+(j<1?m-1:j-1))*3;const ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];let x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux;const l=Math.hypot(x,y,z)||1;N[k]=x/l;N[k+1]=y/l;N[k+2]=z/l}
 // полюса: нормаль вдоль оси
 for(const [i,s]of[[0,-1],[n,1]]){const w3=w*3,a=i*w3,b=(i+(i?-1:1))*w3;let cx=0,cy=0,cz=0,ex=0,ey=0,ez=0;for(let j=0;j<m;j++){cx+=P[a+j*3];cy+=P[a+j*3+1];cz+=P[a+j*3+2];ex+=P[b+j*3];ey+=P[b+j*3+1];ez+=P[b+j*3+2]}const x=cx-ex,y=cy-ey,z=cz-ez,l=Math.hypot(x,y,z);const r=Math.hypot(P[a]-cx/m,P[a+1]-cy/m,P[a+2]-cz/m);if(l>1e-6&&r<.012)for(let j=0;j<=m;j++){N[a+j*3]=x/l;N[a+j*3+1]=y/l;N[a+j*3+2]=z/l}}
 g.attributes.normal.needsUpdate=true}
const bez=(pts)=>{const c=new THREE.CatmullRomCurve3(pts);return s=>c.getPoint(s)};
// гладкий изгиб A→B→C
const bend=(A,B,C,k=.09)=>{const a=A.distanceTo(B),c=B.distanceTo(C),L=a+c,kk=Math.min(k,a*.8,c*.8);return s=>{const d=s*L;if(d<a-kk)return A.clone().lerp(B,d/a);if(d>a+kk)return B.clone().lerp(C,(d-a)/c);const p=A.clone().lerp(B,(a-kk)/a),q=B.clone().lerp(C,kk/c),u=(d-a+kk)/(2*kk);return p.multiplyScalar((1-u)*(1-u)).addScaledVector(B,2*u*(1-u)).addScaledVector(q,u*u)}};
const key=(a,s)=>{const n=a.length,q=cl(s)*(n-1),i=Math.min(n-2,Math.floor(q)),u=q-i,m=j=>(a[Math.min(n-1,j+1)]-a[Math.max(0,j-1)])/2,b=u*u,c=b*u;return (2*c-3*b+1)*a[i]+(c-2*b+u)*m(i)+(3*b-2*c)*a[i+1]+(c-b)*m(i+1)};
const herm=(P,i,k,y)=>{const n=P.length,h=P[i+1][0]-P[i][0],u=cl((y-P[i][0])/h),m=j=>{const a=P[Math.max(0,j-1)],b=P[Math.min(n-1,j+1)];return(b[k]-a[k])/(b[0]-a[0])*h},b=u*u,c=b*u;return (2*c-3*b+1)*P[i][k]+(c-2*b+u)*m(i)+(3*b-2*c)*P[i+1][k]+(c-b)*m(i+1)};
// ---------- глаз ----------
const irisTex=(c)=>{const t=draw(512,512,(g,w)=>{g.fillStyle='#f6f1ea';g.fillRect(0,0,w,w);const C=new THREE.Color(c),h=(k)=>'#'+C.clone().multiplyScalar(k).getHexString();const R=w*.262,x=w/2;const q=g.createRadialGradient(x,x+R*.35,R*.1,x,x,R);q.addColorStop(0,h(2.3));q.addColorStop(.6,h(1.1));q.addColorStop(1,h(.35));g.fillStyle=q;g.beginPath();g.arc(x,x,R,0,7);g.fill();g.save();g.clip();g.globalAlpha=.3;for(let i=0;i<70;i++){const a=i/70*6.283;g.strokeStyle=i%2?'#fff':'#000';g.lineWidth=2;g.beginPath();g.moveTo(x+Math.cos(a)*R*.45,x+Math.sin(a)*R*.45);g.lineTo(x+Math.cos(a)*R*.95,x+Math.sin(a)*R*.95);g.stroke()}g.restore();g.lineWidth=R*.12;g.strokeStyle='#1c1418';g.beginPath();g.arc(x,x,R*.97,0,7);g.stroke();g.fillStyle='#0a070a';g.beginPath();g.arc(x,x,R*.52,0,7);g.fill()});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
const skinM=c=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.56,vertexColors:true});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5);outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.28)*fr*(.05+.5*dot(outgoingLight,vec3(.33)));\n#include <opaque_fragment>')};return m};
const tint=(geo,f)=>{const p=geo.attributes.position,c=new Float32Array(p.count*3),v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=f(v);c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b}geo.setAttribute('color',new THREE.BufferAttribute(c,3));return geo};
export function person(o={}){
 const skinC=new THREE.Color(o.skin??0xe8a47c),blush=new THREE.Color(o.blush??0xd8553c),SK=skinM(),flat=g=>tint(g,()=>skinC);
 const P={g:grp(null),o,parts:{}},g=P.g;const sc=o.scale||1;g.scale.setScalar(sc);
 // ---- размеры
 const fat=o.fat??1,legL=o.leg??.50,armL=o.arm??.47,D={sh:.235*(.75+.25*fat),shY:.40,hipX:.115,neckY:.47,headY:.735};
 const prof=o.prof||[[-.15,.232,.186,.0],[-.08,.258,.214,.008],[.02,.268*(.3+.7*fat),.232*fat,.02*fat],[.15,.264*fat,.236*fat,.03*fat],[.27,.250*(.5+.5*fat),.205*(.6+.4*fat),.020],[.36,.222,.172,.006],[.43,.165,.134,.0],[.49,.090,.092,.0]];
 const pf=(y,k)=>{let i=0;while(i<prof.length-2&&y>prof[i+1][0])i++;return herm(prof,i,k,y)};
 const lofts=[],loft=(mat,y0,y1,grow=0,fold=0,p=up,uv=1.4)=>{const T=new Tube(p,mat,30,40,(y1-y0),uv);T.upd(s=>V(0,lerp(y0,y1,s),pf(lerp(y0,y1,s),3)),(s,a)=>{const y=lerp(y0,y1,s),G=typeof grow=='function'?grow(s,a):grow,f=fold*Math.sin(a*3+y*31)*Math.sin(y*47+a)*.5;const e=1+.05*Math.pow(Math.sin(2*a),2);return[(pf(y,2)+G+f)*e,(pf(y,1)+G+f)*e]},V(0,0,1),0);if(p==up)lofts.push(T.o);return T.o};
 const surf=(y,x=0)=>{const r=new THREE.Raycaster(V(x,y,2),V(0,0,-1)),h=r.intersectObjects(lofts,false);return h.length?h[0].point.z+.003:front(y,x)}; // точная поверхность одежды спереди
 const body=grp(g),up=grp(body),pel=grp(body);
 // ---- одежда: верх
 const top=o.top||{},tm=top.mat||M.jersey(0xd8582c),rm=top.rib||tm;
 const pants=(o.bottom||{}).mat||M.denim();
 const y0=top.len??-.10;
 const tank=top.kind=='tank';if(tank){flat(loft(SK,-.05,.475,-.004).geometry);loft(tm,y0,.285,.007,.006);for(const s of[-1,1]){const t=new Tube(up,tm,26,12,.5,.12);const F=(y,x)=>{const a=pf(y,1),b=pf(y,2);return b*Math.sqrt(Math.max(.05,1-(x/a)**2))};t.upd(bez([V(s*.135,.25,pf(.25,3)+F(.25,.135)+.002),V(s*.128,.36,pf(.36,3)+F(.36,.128)+.004),V(s*.122,.428,.03),V(s*.128,.36,pf(.36,3)-F(.36,.128)-.004),V(s*.135,.25,pf(.25,3)-F(.25,.135)-.002)]),()=>[.011,.036],V(0,.3,1),0)}}else loft(tm,y0,.475,.006,.008);if(top.rib&&!o.coat)loft(rm,y0-.045,y0+.02,(s)=>.002+.012*Math.sin(s*PI));
 if(!o.gown)loft(pants,-.15,.05,-.016,0,pel);
 const neck=mesh(up,flat(new THREE.CylinderGeometry(.075,.085,.14,24)),SK,0,.50,0);
 const front=(y,x=0)=>{const a=pf(y,1),b=pf(y,2);return pf(y,3)+b*Math.sqrt(Math.max(.05,1-(x/a)**2))+.012};
 if(top.kind=='hoodie'){// карман-кенгуру, капюшон за спиной, шнурки
  const pk=new THREE.PlaneGeometry(1,1,16,8);{const p=pk.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);const y=.04+v*.17,w=.17*(v>0?1-.28*Math.max(0,v*2-.2):1);const x=u*2*w;p.setXYZ(i,x,y,front(y,x)+.012-.010*Math.pow(Math.max(Math.abs(u*2),Math.abs(v*2)),6))}pk.computeVertexNormals();uvM(pk)}mesh(up,pk,tm);
  for(const s of[-1,1]){const st=new Tube(up,rm,12,8,.2,.05);st.upd(bez([V(s*.128,.112,front(.112,.128)+.008),V(s*.155,.07,front(.07,.155)+.008),V(s*.165,.0,front(0,.165)+.008)]),()=>[.007,.007])}
  const hood=new Tube(up,tm,40,16,1.2,.5);hood.upd(s=>{const a=lerp(-.97*PI,.97*PI,s)-PI/2;const f=Math.max(0,Math.sin(a));return V(Math.cos(a)*.148,.470+.035*Math.max(0,-Math.sin(a))-.085*f*f,Math.sin(a)*(.125+.035*f)-.004)},(s,a)=>{const b=Math.sin(s*PI);return[.040+.045*b*b+.004*Math.sin(s*40+a*2),.030+.030*b]},UP,.07);
  const sack=new Tube(up,tm,16,18,.4,.6);sack.upd(bez([V(0,.47,-.14),V(0,.38,-.235),V(0,.27,-.235),V(0,.21,-.20)]),(s,a)=>[.05*Math.sin(PI*Math.pow(s,.8)*.95+.1)+.006,.155*Math.sin(PI*Math.pow(s*.92+.05,.75))],V(0,0,-1),.05);
  for(const s of[-1,1]){const st=new Tube(up,M.fabric(0xf0e6d6),14,8,.2,.05);st.upd(bez([V(s*.045,.425,.125),V(s*.052,.37,front(.37,.05)+.008),V(s*.050,.30,front(.30,.05)+.010),V(s*(.055+.004),.235+.02*s,front(.24,.05)+.010)]),()=>[.0075,.0075]);mesh(up,new THREE.CylinderGeometry(.009,.009,.028,10),M.brass(),s*.059,.222+.02*s,front(.23,.05)+.010)}
 }else if(top.kind=='tank'){// майка-алкоголичка: плечи голые
 }else{const c=mesh(up,new THREE.TorusGeometry(.092,.024,12,36),rm,0,.468,0);c.rotation.x=PI/2-.08;c.scale.z=1.1}
 if(top.zip){const z=new Tube(up,M.steel(),24,6,.4,.05);z.upd(s=>V(0,lerp(y0,.43,s),front(lerp(y0,.43,s))),()=>[.004,.007],V(0,0,1),.02)}
 if(top.buttons)for(let i=0;i<top.buttons;i++){const y=lerp(-.06,.36,i/(top.buttons-1)),b=mesh(up,new THREE.CylinderGeometry(.016,.016,.010,18),M.plain(top.btn??0xf0e2c4,.3),0,y,surf(y)+.002);b.rotation.x=PI/2}
 if(o.strap){for(const s of[-1,1]){const t=new Tube(up,o.strap,24,10,.6,.1);t.upd(bez([V(s*.262*fat,.03,.03),V(s*.205*fat,.07,front(.07,.205*fat)-.002),V(s*.150,.20,front(.20,.15)+.004),V(s*.132,.33,front(.33,.132)+.006),V(s*.125,.432,.05),V(s*.115,.43,-.08),V(s*.11,.34,-.20)]),()=>[.011,.027],V(0,.3,1),.03)}const bp=grp(up,0,.17,-.30);mesh(bp,boxG(.34,.40,.17,.07),o.strap);mesh(bp,boxG(.26,.17,.07,.03),o.strap,0,-.08,-.09);mesh(bp,new THREE.TorusGeometry(.04,.010,8,20,PI),o.strap,0,.20,0);mesh(bp,boxG(.20,.010,.006,.002),M.brass(),0,.005,-.126)}
 // ---- платье/халат: одна форма от талии до голени, тянется за коленями
 if(o.gown)P.gown=new Tube(body,o.gown,34,44,.62,1.7);
 if(o.apron)P.apron=1;
 // ---- руки и кисти
 P.arm=[0,1].map(i=>{const s=i?1:-1,bare=tank||top.short;const A={sl:new Tube(body,tm,34,20,.5,.4)};if(bare){A.sk=new Tube(body,SK,26,16);flat(A.sk.geo)}if(top.rib&&!bare)A.cf=new Tube(body,rm,8,20,.05,.4);
  const h=A.h=grp(body);h.scale.setScalar(o.hand||1.18);const gl=o.glove,hm=gl||SK;const F=(t)=>{if(!gl)flat(t.geo);return t};
  const palm=F(new Tube(h,hm,14,18,.1,.2));palm.upd(bez([V(0,-.03,0),V(0,.0,0),V(s*-.004,.045,0),V(s*-.004,.088,-.002)]),(q,a)=>[lerp(.030,.023,q)*(1+.10*Math.cos(a)*(q>.3?1:0)),key([.030,.040,.050,.047],q)],V(0,0,1),.16);
  A.f=[0,1,2,3].map(k=>F(new Tube(h,hm,12,10,.08,.05)));A.t=F(new Tube(h,hm,12,10,.08,.05));A.s=s;A.grip=grp(h,0,.075,.030);return A});
 const fingers=(A,c,sp=.2)=>{const s=A.s;for(let k=0;k<4;k++){const x=-s*(-.036+k*.0235),L=[.062,.070,.066,.052][k],r=[.0148,.0152,.0148,.0132][k];const cc=c*(1+.06*k),a=.15+cc*1.45,b=a+.1+cc*1.55;const B=V(x,.080-.004*Math.abs(k-1.3),0),dx=-s*(k-1.5)*sp*.16*(1-c)*-1;const p1=B.clone().add(V(dx*.03,Math.cos(a*.7)*L*.5,Math.sin(a*.7)*L*.5)),p2=p1.clone().add(V(dx*.02,Math.cos(b)*L*.5,Math.sin(b)*L*.5));A.f[k].upd(bez([B,p1,p2]),q=>[r*(1-.10*q),r*(1-.10*q)],V(0,0,1).applyAxisAngle(V(1,0,0),.3),.30)}
  // большой палец — со стороны указательного
  const X=s*.040,c2=cl(c*1.1);A.t.upd(bez([V(X*.55,.012,.010),V(X*(1.25-.25*c2),.040,.020+.012*c2),V(X*(1.35-.95*c2),.074-.004*c2,.026+.034*c2)]),q=>[.0165*(1-.12*q),.0175*(1-.12*q)],V(0,0,1),.28)};
 // ---- ноги и обувь
 P.leg=[0,1].map(i=>{const s=i?1:-1,L={sl:new Tube(body,o.socks&&o.gown?o.socks:pants,34,20,.55,.5)};if((o.bottom||{}).cuff)L.cf=new Tube(body,o.bottom.cuff,8,20,.05,.5);if((o.bottom||{}).stripe){L.st=new Tube(body,o.bottom.stripe,40,8,.5,.03);L.st.o.userData.noLine=true}
  L.f=shoe(body,o.shoe||{},s);return L});
 // ---------- ГОЛОВА ----------
 const hd=P.head=grp(body),fo=o.face||{},HR=headR(fo);const hg=new THREE.SphereGeometry(1,72,54);{const p=hg.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const q=HR(v);p.setXYZ(i,q.x,q.y,q.z)}hg.computeVertexNormals()}
 const stub=fo.stubble||0,sc2=new THREE.Color(fo.stubC??0x5a4a48);
 const faceCol=v=>{const c=skinC.clone();for(const s of[-1,1]){const d=Math.hypot(v.x-s*.150,(v.y+.062)*1.15);if(v.z>0)c.lerp(blush,.42*Math.exp(-((d/.058)**2)))}if(v.z>.1)c.lerp(blush,.12*Math.exp(-((Math.hypot(v.x,v.y+.01)/.05)**2)));if(stub&&v.z>-.05){const k=ss(-.045,-.10,v.y+.25*v.x*v.x)*ss(-.05,.06,v.z);c.lerp(sc2,stub*k*(.75+.25*hash(Math.round(v.x*400)+Math.round(v.y*400)*31)))}c.multiplyScalar(1-.10*ss(-.10,-.24,v.y));return c};
 P.skull=mesh(hd,tint(hg,faceCol),SK);
 const fz=(x,y)=>{// точка лица под (x,y)
  let d=V(x/HD.x,y/HD.y,0);let r2=d.x*d.x+d.y*d.y;if(r2>.97){d.multiplyScalar(Math.sqrt(.97/r2));r2=.97}d.z=Math.sqrt(1-r2);for(let i=0;i<4;i++){const q=HR(d.clone().normalize());d.x+=(x-q.x)/HD.x;d.y+=(y-q.y)/HD.y;const rr=Math.min(.985,d.x*d.x+d.y*d.y);d.z=Math.sqrt(1-rr)}return HR(d.normalize())};P.fz=fz;
 // уши
 for(const s of[-1,1]){const e=grp(hd,s*(HD.x*(fo.w||1)-.004),-.015,-.012);e.rotation.set(0,s*-.35,s*-.12);const a=new THREE.SphereGeometry(1,22,16);const m=mesh(e,tint(a,v=>skinC.clone().lerp(blush,.22)),SK);m.scale.set(.026,.055,.042);const b=mesh(e,tint(new THREE.TorusGeometry(.026,.007,8,20,4.4),()=>skinC.clone().multiplyScalar(.80)),SK,s*.021,.004,.004);b.rotation.set(0,s*PI/2,s>0?-.9:.9+PI*0);b.scale.y=1.25}
 // нос
 const nz=fz(0,-.028),ns=fo.nose||1;const nose=mesh(hd,tint(new THREE.SphereGeometry(1,26,20),()=>skinC.clone().lerp(blush,fo.noseRed??.24)),SK,0,-.030,nz.z+.010*ns);nose.scale.set(.036*ns,.031*ns,.036*ns);
 if(fo.bigNose){for(const s of[-1,1]){const w=mesh(hd,tint(new THREE.SphereGeometry(1,16,12),()=>skinC.clone().lerp(blush,.2)),SK,s*.026*ns,-.038,nz.z+.004);w.scale.set(.019*ns,.017*ns,.02*ns)}}
 // глаза
 const er=fo.eye??.066,ex=fo.ex??.092,ey=.022;const it=irisTex(o.iris??0x2f6f6a);
 P.eyes=[-1,1].map(s=>{const q=fz(s*ex,ey),e=grp(hd,q.x,q.y,q.z-.016);e.rotation.set(-.05,s*.30,0);const w=grp(e);w.scale.set(er*.92,er*1.08,er*.62);
  const tex=it.clone();tex.needsUpdate=true;const G=new THREE.SphereGeometry(1,36,26);{const p=G.attributes.position,u=G.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5+.5,p.getY(i)*.5*1.08/.92+.5)}
  const ball=mesh(w,G,new THREE.MeshStandardMaterial({map:tex,roughness:.12,envMapIntensity:.8,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.05}));ball.userData.line=.8;
  const lidC=v=>skinC.clone().multiplyScalar(.90).lerp(blush,.10);const lid=(dn)=>{const G=grp(w),m=mesh(G,tint(new THREE.SphereGeometry(1.055,32,12,0,PI*2,0,PI/2),lidC),SK);m.userData.noLine=true;if(dn)m.rotation.x=PI;const L=mesh(G,new THREE.TorusGeometry(1.06,dn?.022:.060,8,30,PI),M.plain(dn?0x7a4434:0x1c1012,.7));L.rotation.x=PI/2;L.userData.noLine=true;return G};
  const U=lid(0),Lw=lid(1);const hl=mesh(w,new THREE.SphereGeometry(1,12,10),new THREE.MeshBasicMaterial({color:0xffffff}),-.24,.34,.88);hl.scale.set(.13,.12,.09);hl.castShadow=false;hl.userData.noLine=true;const h2=mesh(w,new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xd8e4f4}),.22,-.26,.93);h2.scale.set(.06,.055,.045);h2.castShadow=false;h2.userData.noLine=true;return{e,tex,U,L:Lw,s,hl,h2}});
 // брови
 const hairM=M.hair(o.hair??0x4a2a1a),browM=o.brow?M.hair(o.brow):hairM,bw=fo.brow??1;P.brows=[-1,1].map(s=>{const t=new Tube(hd,browM,14,10,.1,.05);t.o.userData.line=.6;return t});
 // рот: нижняя/верхняя кромка едет, внутри зубы и язык
 const MT=draw(128,256,(c,w,h)=>{c.fillStyle='#3a0d10';c.fillRect(0,0,w,h);const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5a1416');q.addColorStop(.5,'#24060a');q.addColorStop(1,'#3a0d10');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#fbf4e6';c.fillRect(0,0,w,h*.24);c.fillStyle='rgba(120,90,80,.35)';c.fillRect(0,h*.22,w,h*.03)});MT.wrapS=MT.wrapT=THREE.ClampToEdgeWrapping;
 const mg=new THREE.PlaneGeometry(1,1,22,8),mouth=mesh(hd,mg,new THREE.MeshStandardMaterial({map:MT,roughness:.35,side:2}));mouth.castShadow=false;mouth.userData.noLine=true;mouth.frustumCulled=false;
 const tongue=new Tube(hd,M.plain(0xd0504e,.3),10,12);tongue.o.userData.noLine=true;const lip=new Tube(hd,M.plain(o.lip??0x9c4a38,.45),30,8);lip.o.userData.noLine=true;const lipB=new Tube(hd,M.plain(o.lip??0x9c4a38,.45),30,8);lipB.o.userData.noLine=true;
 const my=fo.mouthY??-.108;
 function face(p,t){const sm=p.smile??.15,op=cl(p.open||0),mw=(p.mw??1)*(.062-.016*op*(sm<0?1:.4)+.014*Math.abs(sm))*(fo.mouth||1),sk=p.smirk||0;const mid=my-.004*sm,yT=x=>{const u=x/mw;return mid+.030*sm*(u*u-.35)+.010*sk*u+op*.014*(1-u*u)},yB=x=>{const u=x/mw;return yT(x)-op*.092*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.4)),.62)};
  const a=mg.attributes.position,uv=mg.attributes.uv;for(let i=0,k=0;i<=8;i++)for(let j=0;j<=22;j++,k++){const x=(j/22*2-1)*mw*.99,yt=yT(x),yb=yB(x),y=lerp(yt,yb,i/8),q=fz(x,y);a.setXYZ(k,q.x,q.y,q.z+.0035);uv.setXY(k,j/22,1-(yt-y)/.095)}a.needsUpdate=true;mg.computeVertexNormals();mouth.visible=op>.03;tongue.o.visible=op>.28;
  if(op>.28){const yb=yB(0),w=mw*.55;tongue.upd(s=>{const x=(s*2-1)*w,q=fz(x,Math.max(yB(x)+.012,yb+.013));return V(q.x,q.y,q.z+.002)},s=>[.006,.014*op+.003],V(0,0,1),.35)}
  const ln=(T,f,r)=>T.upd(s=>{const x=(s*2-1)*mw*1.03,q=fz(x,f(x));return V(q.x,q.y,q.z+.003)},s=>[.0048,r*(.65+.5*Math.sin(s*PI))],V(0,0,1),.10);ln(lip,yT,o.lip?.0062:.0046);lipB.o.visible=op>.03;if(op>.03)ln(lipB,yB,.0062);
  const bt0=p.bt||0,lk=p.look||[0,0],bl=blinkAt(t+(o.ph||0)),lid=Math.max(p.lid??.2,bl);for(const e of P.eyes){const x=cl(lk[0],-1,1)*.15,y=cl(lk[1],-1,1)*.13;e.tex.offset.set(-x,-y);const a0=lerp(-.86,1.02,cl(lid-.10*(p.wide||0))),al=(p.squint||0);e.U.rotation.x=a0;e.hl.visible=a0<-.40;e.h2.visible=a0<.30;e.U.rotation.z=e.s*(.06-.40*Math.min(0,p.brow||0)-.18*Math.max(0,bt0));e.L.rotation.x=lerp(.98,.30,cl(al+Math.max(0,sm)*.18*op+bl*.4))}
  const br=p.brow||0,bt=p.bt||0;P.brows.forEach((b,i)=>{const s=i?1:-1,one=(p.br1&&i)?p.br1:0,h=.112+.026*Math.max(0,br)-.020*Math.max(0,-br)+.03*one,tilt=.012-.034*Math.max(0,-br)*-1*-1+bt*.02;b.upd(q=>{const x=s*lerp(.034,.150,q),y=h+er*.12+lerp(-.044*Math.max(0,-br)+.012*Math.max(0,br)*0+bt*.022,-.010+.016*Math.max(0,-br),q)+.016*Math.sin(q*PI)*(1+.4*br)-(br<0?.0:0),z=fz(x,y);return V(z.x,z.y,z.z+.007)},q=>[.0085*bw,.0135*bw*(1.1-.55*q)],V(0,0,1),.22)})}
 // ---- волосы, головные уборы, борода, очки
 const HS={hd,HR,fz,hairM,skinC,SK,up,P,o,tuft,loft,front:surf,pf,body,pel};(o.wear||[]).forEach(f=>f(HS));
 const lines=o.line??1;
 // ---------- ПОЗА ----------
 const q=new THREE.Quaternion(),q2=new THREE.Quaternion(),E=new THREE.Euler();
 const DEF={hip:[0,legL+.085,0],hL:[-.36,.66,.10],hR:[.36,.66,.10],fL:[-.125,0,0,-.14],fR:[.125,0,.02,.14]};
 P.D=D;P.legL=legL;P.armL=armL;P.fingers=fingers;P.face=face;
 P.pose=(p={},t=0)=>{const hip=p.hip||DEF.hip;E.set(p.lean||0,p.twist||0,p.side||0,'YXZ');q.setFromEuler(E);E.set((p.lean||0)*.4+(p.sit?.0:0),(p.twist||0)*.4,(p.side||0)*.4,'YXZ');q2.setFromEuler(E);const Hp=V(...hip),at=(x,y,z,Q=q)=>V(x,y,z).applyQuaternion(Q).add(Hp);const br=Math.sin(t*2.1+(o.ph||0))*.5+.5;
  up.position.copy(Hp);up.quaternion.copy(q);up.scale.set(1+.008*br,1+.006*br,1+.014*br);pel.position.copy(Hp);pel.quaternion.copy(q2);
  hd.position.copy(at(0,D.headY+.004*br-(p.duck||0)*.06,.012+(p.duck||0)*.05));const h=p.head||[0,0,0];E.set(h[0],h[1],h[2]||0,'YXZ');hd.quaternion.copy(q).multiply(q2.clone().setFromEuler(E));E.set((p.lean||0)*.4,(p.twist||0)*.4,(p.side||0)*.4,'YXZ');q2.setFromEuler(E);
  for(let i=0;i<2;i++){const s=i?1:-1,A=P.arm[i];const T=V(...(p[i?'hR':'hL']||DEF[i?'hR':'hL']));const Sh=at(s*(D.sh-.075),D.shY-.045+(p.shrug||0)*.05,0),el=p[i?'eR':'eL'];const fw=V(...(p[i?'dR':'dL']||[0,0,0]));
   const W=T;const El=ik(Sh,W,armL*.53,armL*.53,el?V(...el):V(s*.8,-.55,-.55));if(fw.lengthSq()<.01)fw.subVectors(W,El);fw.normalize();const c=bend(Sh,El,W,.11),bare=!!A.sk;
   const fold=(u,a)=>.007*Math.sin(u*34+Math.sin(a)*1.5)*Math.exp(-(((u-.52)/.16)**2))+.007*Math.sin(u*62+a)*ss(.72,.9,u)+.0025*Math.sin(u*23+a*2);const rr=u=>key(o.armR||[.086,.086,.079,.073,.069,.065],u);
   if(bare){A.sk.upd(c,u=>{const r=rr(u)*.80;return[r,r]},V(0,0,1),.08);const m=top.short?.42:.12;A.sl.o.visible=!tank;A.sl.upd(u=>c(u*m),u=>{const r=rr(u*m)*1.0+.006;return[r,r]},V(0,0,1),.12)}
   else{A.sl.upd(u=>c(u*.955),(u,a)=>{const r=rr(u)+fold(u,a);return[r,r]},V(0,0,1),.09);if(A.cf)A.cf.upd(u=>c(lerp(.90,1.0,u)),u=>{const r=.056+.006*Math.sin(u*PI);return[r,r]},V(0,0,1),.25)}
   A.h.position.copy(W).addScaledVector(fw,.022);const pn=V(...(p[i?'pR':'pL']||[-s,.0,.25]));pn.addScaledVector(fw,-pn.dot(fw));if(pn.lengthSq()<1e-4)pn.set(0,0,1);pn.normalize();const X=V().crossVectors(fw,pn);A.h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,fw,pn));fingers(A,p[i?'gR':'gL']??.28,p[i?'sR':'sL']??1)}
  const K=[],AN=[];for(let i=0;i<2;i++){const s=i?1:-1,L=P.leg[i],f=p[i?'fR':'fL']||DEF[i?'fR':'fL'];const Hj=at(s*D.hipX,-.035,0,q2);const yaw=f[3]??s*.14,pit=f[4]||0;L.f.position.set(f[0],f[1],f[2]);L.f.rotation.set(pit,yaw,0,'YXZ');const An=V(0,.10,-.035).applyEuler(L.f.rotation).add(L.f.position);const kp=p[i?'kR':'kL'];const Kn=ik(Hj,An,legL*.52,legL*.5,kp?V(...kp):V(s*.18+Math.sin(yaw)*.5,.12,1));K.push(Kn);AN.push(An);const c=bend(Hj,Kn,An,.12);const thin=o.gown?.62:1;
   L.sl.upd(c,(u,a)=>{const r=(key(o.legR||[.128,.126,.110,.102,.097,.094],u)+(o.gown?0:.006*Math.sin(u*40+a)*ss(.7,.95,u)+.006*Math.sin(u*30+Math.sin(a)*2)*Math.exp(-(((u-.5)/.14)**2))))*thin;return[r,r]},V(0,0,1),.07);
   if(L.cf)L.cf.upd(u=>c(lerp(.88,.985,u)),u=>{const r=.078+.010*Math.sin(u*PI);return[r,r]},V(0,0,1),.25);
   if(L.st){const off=V(s,0,0).applyAxisAngle(UP,yaw*.6);L.st.upd(u=>{const w=lerp(.06,.88,u);return c(w).addScaledVector(off,key(o.legR||[.128,.126,.110,.102,.097,.094],w)+.001)},()=>[.006,.013],off,.02)}}
  if(P.gown){const mk=K[0].clone().lerp(K[1],.5),ma=AN[0].clone().lerp(AN[1],.5),wk=Math.abs(K[1].x-K[0].x)*.5,wa=Math.abs(AN[1].x-AN[0].x)*.5;const e=mk.clone().lerp(ma,o.gownLen??.72);const c=bend(Hp.clone().add(o.coat?V(0,.07,pf(.07,3)):V(0,.05,.02)),mk.clone().add(V(0,.01,-.02)),e,.13),sit=cl((mk.z-Hp.z)/.22);P.gown.upd(c,(u,a)=>{const cw=o.coat?.016+.05*Math.pow(Math.sin(2*a),2)*.25*(1-u):0,w=cw+key([o.coat?pf(.07,1):.262*fat,.285*fat,wk+.165,wk*.4+wa*.6+.185],u),d=cw+key([o.coat?pf(.07,2):.232*fat,.25*fat,lerp(.19,.135,sit),.175],u),f=1+.028*Math.sin(a*9+u*2)*ss(.25,1,u);return[d*f,w*f]},V(0,sit*.8,1),0)}
  face(p,t);(P.tick||[]).forEach(f=>f(p,t));return P};
 P.hold=(i,obj,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const s=grp(P.arm[i].grip,x,y,z);s.rotation.set(rx,ry,rz);s.scale.setScalar(1/(o.hand||1.18)/sc);s.add(obj);return s};
 // инструмент в кулаке: верх инструмента — вверх, рабочая часть (+z) — вперёд по направлению пальцев
 P.tool=(i,obj,x=0,y=0,z=0)=>{const s=P.hold(i,obj,x,y,z),e=i?-1:1;s.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,e),V(e,0,0),V(0,1,0)));return s};
 P.legL=legL;P.pose({},0);if(lines)outline(g,lines);return P}
const blinkAt=t=>{const p=((t%3.7)+3.7)%3.7;return p>3.5?Math.sin((p-3.5)/.2*PI):0};
// ---------- обувь ----------
function shoe(p,o,s){const g=grp(p),k=o.k||1.0,up=o.mat||M.leather(0xeae4d8),so=M.plain(o.sole??0xf4efe4,.6),ac=o.acc?M.plain(o.acc,.5):up;const G=grp(g);G.scale.setScalar(k);
 const plan=(z)=>{const u=cl((z+.105)/.30);return .050+.022*Math.sin(Math.pow(u,1.25)*PI*.80)};
 const sole=new Tube(G,so,24,24,.3,.2);sole.upd(u=>V(s*.006*Math.sin(u*PI),.019,lerp(-.105,.195,u)),(u)=>[.019,plan(lerp(-.105,.195,u))+.005],UP,.2);
 if(o.kind=='slipper'){const t=new Tube(G,up,22,24,.3,.3);t.upd(u=>V(s*.006,.050,lerp(-.02,.188,u)),(u,a)=>[key([.055,.058,.046,.030],u)*(Math.cos(a)<0?.45:1),plan(lerp(.0,.188,u))+.003],UP,.22);if(o.pom)mesh(G,new THREE.IcosahedronGeometry(.032,3),o.pom,0,.105,.10);return g}
 const b=new Tube(G,up,26,26,.3,.3);b.upd(u=>V(s*.006*Math.sin(u*PI),key([.075,.082,.066,.052,.048],u),lerp(-.098,.185,u)),(u,a)=>[key([.062,.074,.056,.040,.034],u),plan(lerp(-.098,.185,u))-.001],UP,.2);
 const an=new Tube(G,o.kind=='boot'?up:ac,10,22,.1,.3);const hh=o.kind=='boot'?.20:.145;an.upd(u=>V(0,lerp(.07,hh,u),lerp(-.022,-.036,u)),u=>[.072+.004*Math.sin(u*9),.066+.004*Math.sin(u*9)],V(0,0,1),.12);
 if(!o.nolace){const lm=M.fabric(o.lace??0xffffff);for(let i=0;i<4;i++){const z=.040+i*.024,y=.139-i*.0135,l=new Tube(G,lm,10,8,.1,.05);l.upd(bez([V(-.036,y-.014,z),V(0,y,z+.004),V(.036,y-.014,z)]),()=>[.0075,.0075],UP,.1)}if(o.kind!='boot')for(const e of[-1,1]){const l=new Tube(G,lm,12,8);l.upd(bez([V(0,.148,.036),V(e*.034,.168,.046),V(e*.056,.132,.056),V(e*.018,.142,.044)]),()=>[.0055,.0055],UP,.06)}}
 if(o.toe){const c=new Tube(G,M.plain(o.toe,.5),12,24);c.upd(u=>V(s*.004,.042,lerp(.115,.199,u)),u=>[key([.031,.033,.026],u),plan(lerp(.115,.199,u))+.004],UP,.3)}
 return g}
// прядь: изогнутая толстая капля от точки a к b (направления от центра головы); k — отступ, w — ширина
function tuft(hd,HR,mat,a,b,{lift=.03,w=.05,th=.028,tip=.12,curl=0,n=18}={}){const A=HR(V(...a).normalize()),B=HR(V(...b).normalize()),L=V(...b).length();B.multiplyScalar(L);const C=A.clone().add(B).multiplyScalar(.5);const mid=HR(C.clone().normalize()).multiplyScalar(1+lift*4);const nn=C.clone().normalize();const T=new Tube(hd,mat,n,12,A.distanceTo(B)*1.2,w*3);const sd=V().crossVectors(B.clone().sub(A),nn).normalize();mid.addScaledVector(sd,curl);T.upd(bez([A.clone().multiplyScalar(.96),mid,B]),u=>{const r=Math.pow(Math.sin(PI*Math.pow(u*.94+.03,.62)),.8)*(1-tip*0);return[th*r+.002,w*r+.002]},nn,.04);return T.o}
M.hair=(c)=>{const k='hair'+c;M._h=M._h||{};return M._h[k]||(M._h[k]=(()=>{const m=M.wood(c,.5).clone();m.normalScale.set(.8,.8);m.roughness=.75;m.map=null;m.color=new THREE.Color(c);m.normalMap=m.normalMap.clone();m.normalMap.repeat.set(.6,3);m.normalMap.rotation=PI/2;m.normalMap.needsUpdate=true;return m})())};
// ---------- причёски и головные уборы: функции для o.wear ----------
const cap=(H,mat,f,grow=1.05)=>{const g=new THREE.SphereGeometry(1,96,72),p=g.attributes.position,v=V(),K=[],ix=[],old=g.index.array;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const k=f(v);K.push(k);const q=H.HR(v).multiplyScalar(lerp(.96,typeof grow=='function'?grow(v):grow,Math.sqrt(ss(-.05,.09,k))));p.setXYZ(i,q.x,q.y,q.z)}for(let i=0;i<old.length;i+=3)if(Math.max(K[old[i]],K[old[i+1]],K[old[i+2]])>-.08)ix.push(old[i],old[i+1],old[i+2]);g.setIndex(ix);g.computeVertexNormals();return mesh(H.hd,g,mat)};
export const Hair={
 messy:H=>{const m=H.hairM;cap(H,m,v=>v.y*.95-.68*Math.max(0,v.z)+(v.z<0?-v.z*.75:0)+.12*ss(.80,1,Math.abs(v.x))-.17,1.05);const T=(a,b,o)=>tuft(H.hd,H.HR,m,a,b,o);
  // чёлка набок
  T([.25,1,.35],[-.60,.70,.86],{w:.062,lift:.050,th:.034});T([.35,1,.45],[-.20,.72,.98],{w:.066,lift:.055,th:.036});T([.42,1,.40],[.24,.74,.96],{w:.062,lift:.050,th:.034});T([.45,1,.25],[.66,.72,.76],{w:.058,lift:.045,th:.034});T([.0,1,.25],[-.95,.42,.62],{w:.058,lift:.045,th:.034});
  // вихры
  T([.1,1,-.1],[-.35,1.42,.10],{w:.050,lift:.05,th:.03});T([.2,1,-.2],[.32,1.40,-.12],{w:.052,lift:.05,th:.03});T([0,1,-.35],[.02,1.34,-.62],{w:.055,lift:.05,th:.032});
  for(const s of[-1,1]){T([s*.5,.9,.0],[s*1.02,.26,.34],{w:.044,lift:.03,th:.026});T([s*.5,.8,-.3],[s*1.08,-.02,-.22],{w:.055,lift:.03,th:.03});T([s*.4,.6,-.7],[s*.72,-.42,-.84],{w:.062,lift:.03,th:.03})}T([0,.6,-.8],[-.18,-.50,-1.04],{w:.066,lift:.03,th:.032});T([.1,.6,-.8],[.24,-.46,-1.06],{w:.062,lift:.03,th:.032})},
 bun:H=>{const m=H.hairM;cap(H,m,v=>v.y*.95-.42*Math.max(0,v.z)+(v.z<0?-v.z*.7:0)-.16,1.05);const T=(a,b,o)=>tuft(H.hd,H.HR,m,a,b,o);for(const s of[-1,1]){T([s*.04,.9,.55],[s*.98,.24,.36],{w:.062,lift:.03,th:.030});T([s*.03,.98,.32],[s*1.02,.34,-.02],{w:.060,lift:.03,th:.030});T([s*.1,1,.1],[s*.95,.30,-.45],{w:.06,lift:.03,th:.03})}
  const b=grp(H.hd,0,.262,-.085);const k=mesh(b,new THREE.SphereGeometry(.088,28,20),m);k.scale.y=.85;for(let i=0;i<5;i++){const t=new Tube(b,m,30,10,.4,.1);const r=.062+.0*i;t.upd(s=>{const a=s*PI*1.5+i*1.257;return V(Math.cos(a)*(.078-.05*s),-.03+.085*s,Math.sin(a)*(.078-.05*s))},u=>[.022*Math.sin(PI*(u*.9+.05))+.004,.022],UP,.1)}const pin=mesh(b,new THREE.CylinderGeometry(.005,.005,.24,8),M.wood(0x5a2f18),0,.01,.02);pin.rotation.set(.2,.3,PI/2-.35);mesh(pin,new THREE.SphereGeometry(.015,12,10),M.plain(0xc02a2a,.25),0,-.12,0)},
 bald:H=>{const m=H.hairM;cap(H,m,v=>(-v.y*.2+Math.min(.42,Math.abs(v.x)*.7-Math.max(0,v.z)*.9+Math.max(0,-v.z)*.9)-Math.max(0,v.y-.25)*1.6-Math.max(0,-v.y-.32)*2)-.22,1.022);for(const a of[-.3,.0,.3])tuft(H.hd,H.HR,m,[-.75,.8,-.1+a*.5],[.35,1.03,.12+a],{w:.012,th:.008,lift:.02})},
 short:H=>{cap(H,H.hairM,v=>v.y*.95-.46*Math.max(0,v.z)+(v.z<0?-v.z*.75:0)-.12,1.055)},
};
export const Wear={
 beanie:(mat,rib,pom)=>H=>{cap(H,mat,v=>v.y-.12*v.z-.22,v=>1.085+.03*ss(.5,1,v.y));const r=new Tube(H.hd,rib||mat,64,16,2.2,.25);r.upd(s=>{const a=s*PI*2;const d=V(Math.cos(a),.27+.10*Math.sin(a),Math.sin(a)).normalize();return H.HR(d).multiplyScalar(1.075)},()=>[.024,.050],V(0,0,0).set(.001,.001,.001),0);r.upd(s=>{const a=s*PI*2;const d=V(Math.cos(a),.27+.10*Math.sin(a),Math.sin(a)).normalize();return H.HR(d).multiplyScalar(1.075)},()=>[.050,.024],UP,0);if(pom)mesh(H.hd,new THREE.IcosahedronGeometry(.075,4),pom,0,.335,-.01)},
 cap:(mat,mat2)=>H=>{cap(H,mat,v=>v.y-.10*v.z-.24,v=>1.08+.02*ss(.4,1,v.y));const v=new Tube(H.hd,mat2||mat,20,20,.3,.3);v.upd(u=>V(0,lerp(.112,.070,u*u),lerp(.17,.40,u)),u=>[.011,.185*Math.sqrt(1-Math.pow(u,3)*.75)],UP,.06);mesh(H.hd,new THREE.SphereGeometry(.018,14,10),mat2||mat,0,.273,0)},
 glasses:(mat=M.brass(),y=.012,r=.074,low=0)=>H=>{const g=grp(H.hd);for(const s of[-1,1]){const q=H.fz(s*.092,y-low);const f=mesh(g,new THREE.TorusGeometry(r,.0068,10,40),mat,s*.092,y-low,q.z+.045);f.rotation.y=s*.22;const l=mesh(g,new THREE.CircleGeometry(r,36),M.glass(0xe8f4ff,.09),s*.092,y-low,q.z+.045);l.rotation.y=s*.22;l.castShadow=false;const t=new Tube(g,mat,16,8);t.upd(bez([V(s*(.092+r*.96),y-low+.01,q.z+.03),V(s*.232,y+.012,.10),V(s*.262,y+.012,-.01),V(s*.25,y-.03,-.06)]),()=>[.005,.005],UP,.05)}const b=new Tube(g,mat,12,8);const z=H.fz(0,y).z+.052;b.upd(bez([V(-.022,y-low+.004,z-.004),V(0,y-low+.016,z+.004),V(.022,y-low+.004,z-.004)]),()=>[.0058,.0058],UP,.05)},
 moustache:(k=1)=>H=>{for(const s of[-1,1]){const t=new Tube(H.hd,H.hairM,20,14,.15,.1);t.upd(u=>{const x=s*lerp(.002,.125*k,u),y=-.066-.026*Math.sin(u*PI*.8)+.040*u*u*u,q=H.fz(x,y);return V(q.x,q.y,q.z+.012)},u=>[.018*Math.sin(PI*Math.pow(u*.92+.06,.6))+.002,.027*Math.sin(PI*Math.pow(u*.92+.06,.6))+.002],V(0,0,1),.06)}},
 // шаль на плечах с узлом
 shawl:(mat)=>H=>{const u=H.up;const t=new Tube(u,mat,60,18,2.0,.6);t.upd(s=>{const a=lerp(-.93,.93,s)*PI-PI/2;const f=Math.max(0,Math.sin(a));return V(Math.cos(a)*.232*(1-.50*f*f),.375-.10*f-.02*Math.cos(a)**2+.03*Math.max(0,-Math.sin(a)),Math.sin(a)*.200+.02+.062*f)},(s,a)=>{const b=Math.sin(s*PI);return[.060+.030*b+.008*Math.sin(s*50+a*2),.046]},UP,.06);
  const bk=new Tube(u,mat,20,30,.5,.9);bk.upd(bez([V(0,.40,-.18),V(0,.26,-.255),V(0,.10,-.275),V(0,-.04,-.26)]),(s,a)=>[.018,.265*(1-.82*s)],V(0,0,-1),.04);
  mesh(u,new THREE.SphereGeometry(.045,20,16),mat,0,.262,.262).scale.set(1,.85,.8);for(const s of[-1,1]){const e=new Tube(u,mat,16,14,.3,.2);e.upd(bez([V(0,.26,.262),V(s*.05,.18,.300),V(s*.075,.075,.305)]),q=>[.016,.02+.032*q],V(0,0,1),.10);for(let i=0;i<5;i++){const f=new Tube(u,mat,8,6,.08,.05);const x=s*.075+(i-2)*.019;f.upd(bez([V(x,.085,.303),V(x+.002,.05,.306),V(x*1.02,.022,.302)]),()=>[.006,.006],V(0,0,1),.1)}}},
};
export {tuft,cap,bez,bend,key};
