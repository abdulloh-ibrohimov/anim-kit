// «Титаник 2.0»: ржавый Титаник поднимают со дна и превращают в технологичный ковчег. Three.js, тун + чернила (lib/kit3d.js).
// Корабль вдоль x, нос в +x, ватерлиния y=0, излом/шарнир в x=0. Каждая декорация — группа SET[имя], видна только в своих кадрах.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {setRoot,cl,pr,lerp,eo,eio,ei,eback,bump,hash,V,UP,_p,_q,_e,_s,_v,_c,Q0,ctex,toon,basic,DS,mesh,grp,box,rbox,facet,SPH,SPHs,DOD,CYL,CYLc,CONE,setSeg,shadowAll,
        makeEye,makePerson,posePerson,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
const Q=new URLSearchParams(location.search);const W=+(Q.get('w')||540),H=Math.round(W*16/9),FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const PI=Math.PI,sin=Math.sin,cos=Math.cos,ss=(t,a,b)=>eio(pr(t,a,b));

// ---------- timings ----------
const {wt,VEND}=AK.timeline(WORDS);const T={};
for(const [k,w] of [['CH0','через'],['POD','воду'],['NUZ','нужен'],['NET','нет'],['VOT','вот'],['TIT','титаник'],['STO','сто'],['RZH','ржавый'],['RAZ','разломан'],['UP','поднимаешь'],['NO','но'],['STAV','ставь'],['SHAR','шарнир'],['TEP','теперь'],
 ['LAZ','лазеры'],['ROB','роботы'],['UG','уголь'],['ZAB','забудь'],['PERV','первой'],['TERM','термо'],['MAL','маленькое'],['VTOR','вторая'],['VYD','выдаёт'],['CHI','чистую'],['TRET','третья'],['DVA','двадцать'],['KLU','клубника'],['PSH','пшеница'],['RYB','рыба'],
 ['CHET','четвёртая'],['SHT','щитом'],['VN','внутри'],['AQ','аквапарк'],['KINO','кино'],['KAZH','каждой'],['SLON','слоны'],['ZHIR','жирафы'],['KOM','комары'],['KTO','кто'],['SIR','сирена'],['VODA','вода'],['VOLN','волна'],['NEB','небоскрёбов'],['UD','удар'],['SKR','шарнир'],['DER','держит'],
 ['TISH','тишина'],['TUM','туман'],['PRM','прямо'],['ICE','айсберг'],['OP','опять'],['NUN','ну'],['NN','нет'],['NE','не'],['VSE','все'],['OG','огонь'],['LED','лёд'],['VDR','вдруг'],['GUD','гудок'],['YA','я'],['DEREVO','дерево'],['END','тонет']])T[k]=wt(w);
const TOTAL=window.TOTAL=+(VEND+2.4).toFixed(1);window.T=T;
T.BEAM=T.OG+.75;T.CRACK=T.BEAM+.75;T.LIFT=T.UP+.25;

// ---------- scene ----------
const S=new THREE.Scene();const FOV=30;const cam=new THREE.PerspectiveCamera(FOV,W/H,.3,1500);S.fog=new THREE.Fog(0xffffff,60,400);setRoot(S);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},cl:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1200,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot;uniform float cl;varying vec3 vp;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(vp);vec3 c=mix(bot,top,smoothstep(-.02,.45,d.y));float a=atan(d.x,-d.z);vec2 q=vec2(a*7.,d.y*22.);float n=ns(q)*.6+ns(q*2.2)*.3+ns(q*4.6)*.1;c=mix(c,mix(vec3(1.),bot,.35),smoothstep(.55,.58,n)*cl*smoothstep(.03,.1,d.y));gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff1dc,2.2);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.04;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe8f2ff,0xb09a80,1.2);S.add(hemi);
const ptL=new THREE.PointLight(0xffd68a,0,30,1.1);S.add(ptL);
const M={};for(const [k,c] of Object.entries({steel:0x9fb0bd,iron:0x4a525c,ironD:0x22272e,red:0xd8402f,yel:0xffc62e,white:0xf6f3ea,blue:0x3b78c9,navy:0x24365c,green:0x4d9a55,leaf:0x58b04a,brown:0x7a4a28,wood:0xb9793f,sand:0xecd49a,black:0x17191d,orange:0xe8862c,grey:0x8d939c,ele:0x8f9bb0,eleD:0x76829a,gir:0xf2c14a,girS:0xa8602a,pink:0xf09ab0,straw:0xe2303a,wheat:0xeabf4e,ice:0xdff4ff,seat:0xb5283a,coal:0x1c1a20}))M[k]=toon({color:c});
const G={cy:basic({color:0x4fe9ff}),yel:basic({color:0xffe27a}),pk:basic({color:0xff7ad0}),bl:basic({color:0x53b7ff}),gr:basic({color:0x7dffb0}),red:basic({color:0xff3b2f}),wh:basic({color:0xffffff}),or:basic({color:0xff9a2e})};
const tr=(c,o)=>basic({color:c,transparent:true,opacity:o,depthWrite:false,side:DS});const L1=m=>{m.layers.set(1);m.castShadow=false;return m};
const TXT=[];const txtT=(s,bg,fg,w=256,h=128,f=70)=>{const t=ctex(w,h,()=>{});const g=t.image.getContext('2d');t.userData={draw(){g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`${f}px Russo`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+4);t.needsUpdate=true}};TXT.push(t);return t};
const SET={};const set=n=>SET[n]=grp();

// ---------- waves & water ----------
let wA=1,wB=0,RD=null; // амплитуда, уровень моря, гигантская волна {ax,pos,H,w}
function ridge(x,z){if(!RD)return 0;const d=((RD.ax=='x'?x:z)-RD.pos)*RD.dir;const w=d>0?RD.w*.55:RD.w*1.5;return RD.H*Math.exp(-(d*d)/(w*w))}
function waveH(x,z,t){return wB+wA*(.17*sin(.35*x+.2*z-1.3*t)+.12*sin(-.27*x+.6*z+1.5*t)+.05*sin(1.3*x-1.0*z+2.4*t)+(wA>1.6?(wA-1.6)*.42*sin(.2*x-1.2*t):0))+ridge(x,z)}
const NG=210,GW=[];for(let i=0;i<=NG;i++){const u=i/NG*2-1,a=Math.abs(u);GW.push(Math.sign(u)*(a*36+Math.pow(a,5)*560))}
const wg=new THREE.BufferGeometry();const wp=new Float32Array((NG+1)*(NG+1)*3),wn=new Float32Array((NG+1)*(NG+1)*3);{const ix=[];for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const a=j*(NG+1)+i,b=a+1,c=a+NG+1,d=c+1;ix.push(a,c,b,b,c,d)}wg.setIndex(ix)}
wg.setAttribute('position',new THREE.BufferAttribute(wp,3));wg.setAttribute('normal',new THREE.BufferAttribute(wn,3));
const wU={deep:{value:new THREE.Color()},mid:{value:new THREE.Color()},lite:{value:new THREE.Color()},fogC:{value:new THREE.Color()},fogN:{value:40},fogF:{value:300},time:{value:0},sun:{value:V(0,1,0)},sunC:{value:new THREE.Color()},secN:{value:V(0,0,1)},secC:{value:1e6},
 el:{value:[0,1,2].map(()=>new THREE.Vector4(1e5,0,1,1))},ey:{value:[0,1,2].map(()=>new THREE.Vector2(1,0))},wb:{value:0},crest:{value:1e4},dmc:{value:V(0,0,0)},dms:{value:V(1,1,1)},dmk:{value:0},rk:{value:Array.from({length:8},()=>new THREE.Vector3(1e5,0,1))}};
const water=new THREE.Mesh(wg,new THREE.ShaderMaterial({side:DS,uniforms:wU,vertexShader:`varying vec3 vw,vn;void main(){vw=position;vn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 deep,mid,lite,fogC,sun,sunC,secN;uniform float fogN,fogF,time,secC;uniform vec4 el[3];uniform vec2 ey[3];uniform vec3 rk[8];uniform float wb,crest,dmk;uniform vec3 dmc,dms;varying vec3 vw,vn;
 vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
 float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=h2(i+g);o=.5+.4*sin(time*.9+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
 void main(){if(dmk>.5&&length((vw-dmc)/dms)<1.)discard;float D=distance(vw,cameraPosition);vec3 n=normalize(vn);
  float l=dot(n,normalize(vec3(sun.x,.9,sun.z)))*.5+.5;float k=(l-.86)*4.5+clamp(vw.y-wb,-1.2,1.2)*.42+(n1(vw.xz*.35)-.5)*.35+.35;k=floor(clamp(k,0.,.999)*4.)/3.;vec3 c=k<.5?mix(deep,mid,k*2.):mix(mid,lite,k*2.-1.);
  vec2 q=vw.xz+vec2(n1(vw.xz*.6+time*.2),n1(vw.zx*.6-time*.2))*.9;float v=vor(q*.55);float lw=.045+.05*n1(vw.xz*.25);float f1=smoothstep(lw,lw*.55,v)*smoothstep(46.,12.,D)*(.35+.65*smoothstep(.42,.6,n1(vw.xz*.16+3.)));c=mix(c,vec3(1.),f1*.62);
  vec3 vd=normalize(cameraPosition-vw);float sp=pow(max(dot(reflect(-normalize(sun),normalize(n+vec3((n1(vw.xz*2.2+time)-.5)*.35,0.,(n1(vw.zx*2.2-time)-.5)*.35))),vd),0.),60.);c+=sunC*smoothstep(.35,.45,sp)*.8;
  for(int i=0;i<3;i++){vec2 r=vw.xz-el[i].xy;r=vec2(r.x*ey[i].x-r.y*ey[i].y,r.x*ey[i].y+r.y*ey[i].x);float e=length(r/el[i].zw);float w=(n1(vw.xz*1.6+time*.8)-.5)*.22;c*=1.-.35*smoothstep(1.55,.9,e+w*.5);c=mix(c,vec3(1.),smoothstep(1.2,1.14,e+w)*.95+.75*smoothstep(.045,.02,abs(e-1.34-.06*sin(time*2.)+w)));}
  for(int i=0;i<8;i++){float e=distance(vw.xz,rk[i].xy)/rk[i].z;float w=(n1(vw.xz*1.3+time)-.5)*.3;c=mix(c,vec3(1.),smoothstep(1.22,1.12,e+w)*.95+.7*smoothstep(.05,.02,abs(e-1.42-.08*sin(time*1.7)+w)));}
  if(crest<999.){float hh=(vw.y-wb)/crest;float st=n1(vec2(vw.x+vw.z,vw.y*.22)*1.3);c=mix(c,mix(lite,vec3(1.),.35),smoothstep(.55,.62,st)*smoothstep(.12,.3,hh)*.55);c=mix(c,vec3(1.),smoothstep(.80,.86,hh+.16*(n1(vw.xz*.5+time*1.5)-.5)));}c=mix(c,fogC,smoothstep(fogN,fogF,D));gl_FragColor=vec4(c,1.);}`}));water.frustumCulled=false;S.add(water);
function updWater(t,cx,cz){let k=0;for(let j=0;j<=NG;j++){const z=cz+GW[j];for(let i=0;i<=NG;i++,k+=3){const x=cx+GW[i];const h=waveH(x,z,t),e=.25,hx=(waveH(x+e,z,t)-waveH(x-e,z,t))/(2*e),hz=(waveH(x,z+e,t)-waveH(x,z-e,t))/(2*e),q=1/Math.sqrt(1+hx*hx+hz*hz);wp[k]=x;wp[k+1]=h;wp[k+2]=z;wn[k]=-hx*q;wn[k+1]=q;wn[k+2]=-hz*q}}wg.attributes.position.needsUpdate=wg.attributes.normal.needsUpdate=true;wU.time.value=t;wU.wb.value=wB;wU.crest.value=RD?RD.H:1e4}

// ---------- ship ----------
const shU={uF:{value:-30},uT:{value:0},uLit:{value:1}};
const NOISE=`float hs2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs2(i),hs2(i+vec2(1,0)),f.x),mix(hs2(i+vec2(0,1)),hs2(i+vec2(1,1)),f.x),f.y);}`;
// kind: hull — чёрный борт, красное днище, иллюминаторы; sup — белые надстройки с окнами; fun — трубы; plain; tech — появляется только на новой части
function shipMat(kind,col=0xffffff){const m=toon({color:col,side:DS});m.onBeforeCompile=s=>{Object.assign(s.uniforms,shU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aL;varying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;');
 const body={hull:`nw=vL.y<0.?vec3(.62,.07,.06):vec3(.035,.045,.075);if(vL.y>4.05)nw=vec3(.9,.9,.86);if(vL.y>0.&&vL.y<.16)nw=vec3(.9);vec2 q=vec2(mod(vL.x,.9)-.45,vL.y);for(int i=0;i<3;i++){float d=length(q-vec2(0.,1.35+.85*float(i)));if(d<.2)nw=vec3(.75,.6,.3);if(d<.14){nw=vec3(1.,.82,.35);lit=1.;}}float pl=min(abs(mod(vL.x,3.6)-1.8),abs(mod(vL.y+.4,2.1)-1.05));if(pl<.03&&lit<.5)nw*=.55;`,
  sup:`nw=vec3(.93,.92,.88);vec2 q=vec2(mod(vL.x+vL.z,.62)-.31,mod(vL.y-4.6,1.)-.52);if(abs(q.x)<.17&&abs(q.y)<.22&&vL.y<7.4){nw=vec3(.32,.75,.95);lit=.55;}`,
  fun:`nw=vL.y>10.6?vec3(.05,.05,.07):vec3(.93,.52,.16);`,plain:`nw=diffuseColor.rgb;`,tech:`nw=diffuseColor.rgb;`,neon:`nw=diffuseColor.rgb;lit=1.;`}[kind];
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vL;uniform float uF,uT,uLit;'+NOISE).replace('#include <map_fragment>',`float lit=0.;vec3 nw;${body}
  float n=nz2(vL.xy*1.1+vL.z)*.6+nz2(vL.xy*3.7+vL.z*2.)*.4;vec3 rs=mix(vec3(.20,.075,.03),vec3(.52,.22,.07),n);rs=mix(rs,vec3(.16,.26,.2),smoothstep(.62,.7,nz2(vL.xz*.8+vL.y*1.3)));float dr=nz2(vec2(vL.x*4.,vL.y*.5));rs*=.65+.6*dr;if(lit>0.)rs=vec3(.03,.02,.02);
  float ex=vL.x+.8*(nz2(vL.yz*1.3)-.5);float nf=step(ex,uF);${kind=='tech'||kind=='neon'?'if(nf<.5)discard;':''}diffuseColor.rgb=mix(rs,nw,nf);float eg=smoothstep(.5,.0,abs(ex-uF));lit*=nf*uLit;`)
  .replace('#include <opaque_fragment>',`outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.05,lit);outgoingLight+=eg*vec3(1.9,1.0,.35);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'ship'+kind;return m}
const SM={hull:shipMat('hull'),sup:shipMat('sup'),fun:shipMat('fun'),deck:shipMat('plain',0xc08a52),white:shipMat('plain',0xeeeae0),dark:shipMat('plain',0x2a2f38),brown:shipMat('plain',0x8a5a30),tech:shipMat('tech',0x5b6b80),techW:shipMat('tech',0xdfe8f0),neon:shipMat('neon',0x4fe9ff)};
const LH=20;const shp=u=>u>.35?Math.pow(Math.max(0,1-Math.pow((u-.35)/.65,2.1)),.8):u<-.72?1-.62*Math.pow((-u-.72)/.28,2.4):1;
const topY=u=>4.6+.9*Math.pow(Math.max(0,u),3)+.4*Math.pow(Math.max(0,-u),3);
const hullP=(u,v)=>{const y=lerp(-2.4,topY(u),v);const pf=Math.min(1,Math.pow(v/.26,.5))*(1+.08*v);const low=u<-.75?lerp(cl(v*2.2-.55),1,1-pr(-u,.75,1)):1;const rake=u>.6?(v-1)*1.2*pr(u,.6,1):0;return [u*LH+rake,y,3.05*shp(u)*pf*low]};
function loft(us,jag,P=hullP,NV=16){const g=new THREE.BufferGeometry(),p=[],ix=[];const nu=us.length;for(const s of[-1,1])for(let i=0;i<nu;i++)for(let j=0;j<=NV;j++){const v=j/NV;const q=P(us[i],v);let x=q[0];if(jag&&i==jag.i)x+=jag.s*(.9*hash(j*3+(s>0?7:0)));p.push(x,q[1],s*q[2])}
 const o=(k,i,j)=>k*nu*(NV+1)+i*(NV+1)+j;for(let k=0;k<2;k++)for(let i=0;i<nu-1;i++)for(let j=0;j<NV;j++){const a=o(k,i,j),b=o(k,i+1,j),c=o(k,i+1,j+1),d=o(k,i,j+1);k?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function deckG(us,P=hullP,dy=-.18){const p=[],ix=[];us.forEach((u,i)=>{const q=P(u,1);p.push(q[0],q[1]+dy,q[2]*.98,q[0],q[1]+dy,-q[2]*.98);if(i){const a=i*2;ix.push(a-2,a,a-1,a-1,a,a+1)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const SHIP=grp(),HV=[grp(0,0,0,SHIP),grp(0,0,0,SHIP)];// 0 — корма (x<0), 1 — нос (x>0)
const PY=1.6; // высота оси шарнира
const FX=[8.6,3.1,-3.1,-8.6]; // трубы 1..4 от носа
{const parts=[{},{}];const add=(h,m,geo,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{let g=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);const mm=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz));g.applyMatrix4(mm);g.setAttribute('aL',new THREE.BufferAttribute(g.attributes.position.array.slice(),3));(parts[h][m]??=[]).push(g)};
 const bx=new THREE.BoxGeometry(1,1,1),cy=new THREE.CylinderGeometry(1,1,1,20),tor=(r,t)=>new THREE.TorusGeometry(r,t,8,28);const rg=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 const U=[rg(-1,-.035,30),rg(.035,1,34)];
 for(const h of[0,1]){add(h,'hull',loft(U[h],h?{i:0,s:1}:{i:30,s:-1}));add(h,'deck',deckG(U[h]));const sg=h?1:-1;
  // срез излома: палубы, каюты
  for(let k=0;k<6;k++)add(h,k%2?'brown':'dark',bx,sg*(1.5+.3*(k%3)),-1.6+k*1.05,0,1.6,.14,5.5);for(let k=0;k<5;k++)add(h,'white',bx,sg*(1.9+.2*(k%2)),1.2,-2.2+k*1.1,.8,6.0,.09);add(h,'dark',bx,sg*3.1,1,0,.3,6.6,5.8);
  const T1=h?[.9,12.4]:[-12.8,-.9];add(h,'sup',bx,(T1[0]+T1[1])/2,5.1,0,T1[1]-T1[0],1.1,4.9);const T2=h?[.9,11.3]:[-11.4,-.9];add(h,'sup',bx,(T2[0]+T2[1])/2,6.1,0,T2[1]-T2[0],.95,4.2);add(h,'deck',bx,(T2[0]+T2[1])/2,6.62,0,T2[1]-T2[0]+.3,.1,4.6);add(h,'deck',bx,(T1[0]+T1[1])/2,5.66,0,T1[1]-T1[0]+.3,.09,5.4);
  if(h){add(1,'sup',bx,10.6,7.05,0,1.7,.85,3.9);add(1,'white',bx,10.6,7.52,0,2.1,.1,4.9);add(1,'white',bx,11.2,6.75,0,.5,.12,5.8)}else{add(0,'sup',bx,-15.6,5.4,0,3.4,1.0,3.6);add(0,'deck',bx,-15.6,5.95,0,3.7,.1,4)}
  for(let i=0;i<5;i++)for(const s of[-1,1]){const x=sg*(2+i*1.75);add(h,'white',new THREE.SphereGeometry(1,12,8),x,6.95,s*2.25,.72,.26,.26);add(h,'brown',bx,x,7.05,s*2.25,1.2,.05,.4)}
  for(const s of[-1,1]){const us=U[h];for(let i=0;i<us.length-1;i++){if(Math.abs(us[i])<.62)continue;const a=hullP(us[i],1),b=hullP(us[i+1],1);const dx=b[0]-a[0],dz=(b[2]-a[2])*s,L=Math.hypot(dx,dz);add(h,'white',bx,(a[0]+b[0])/2,a[1]+.34,s*(a[2]+b[2])/2,L,.05,.05,0,-Math.atan2(dz,dx));add(h,'white',bx,a[0],a[1]+.17,s*a[2],.05,.36,.05)}}
  const mx=h?15.2:-14.2;add(h,'brown',cy,mx,9.4,0,.13,9.5,.13,0,0,h?.05:-.02);if(h){add(1,'brown',cy,mx+.05,9.6,0,.42,.6,.42)}
  // тех-обвес: неон по борту, рёбра брони, подводные кольца-двигатели
  for(const s of[-1,1]){const us=U[h];for(let i=0;i<us.length-1;i++){const a=hullP(us[i],.93),b=hullP(us[i+1],.93);const dx=b[0]-a[0],dz=(b[2]-a[2])*s;add(h,'neon',bx,(a[0]+b[0])/2,(a[1]+b[1])/2-.42,s*((a[2]+b[2])/2+.05),Math.hypot(dx,dz)+.02,.12,.08,0,-Math.atan2(dz,dx))}
   for(let i=0;i<4;i++){const x=sg*(3.2+i*2.9);add(h,'tech',bx,x,2.1,s*3.22,.34,3.6,.3);add(h,'neon',bx,x,2.1,s*3.4,.1,2.6,.06)}}
  if(h){add(1,'techW',new THREE.SphereGeometry(1,16,10,0,PI*2,0,PI/2),10.6,7.55,0,.75,.6,.75);add(1,'tech',bx,13.6,5.1,0,1.4,.6,1.6);add(1,'techW',cy,13.9,5.7,0,.35,.6,.35);add(1,'tech',cy,14.4,5.4,0,.13,.6,.13)}else for(const s of[-1,1])add(0,'techW',cy,-18.2,.2,s*2.4,.75,2.6,.75,0,0,PI/2)}
 FX.forEach((x,i)=>{const h=i<2?1:0;add(h,'fun',cy,x-.2,9.15,0,1.05,5.2,.86,0,0,.07);add(h,'dark',cy,x-.38,11.77,0,.92,.06,.74,0,0,.07);for(const y of[10.45,7.4])add(h,'dark',cy,x-.2-(y-9.15)*.07,y,0,1.09,.1,.9,0,0,.07)});
 for(const h of[0,1])for(const k in parts[h]){const m=mesh(mergeGeometries(parts[h][k]),SM[k],0,0,0,HV[h]);m.castShadow=m.receiveShadow=true}}
const FCOL=[0xffb52e,0x3fb4ff,0xff6ac8,0x5dffb4];const fRing=FX.map((x,i)=>{const h=HV[i<2?1:0],m=basic({color:FCOL[i]});const g=grp(x-.2,9.15,0,h);g.rotation.z=.07;for(const y of[-1,0,1]){const r=mesh(new THREE.TorusGeometry(1,.09,8,30),m,0,y*.95,0,g);r.rotation.x=PI/2;r.scale.set(1.12,.93,1.4)}const cap=mesh(CYLc,m,0,2.64,0,g);cap.scale.set(.86,.05,.7);const gl=L1(mesh(SPH,tr(FCOL[i],.28),0,2.7,0,g));gl.scale.set(1.5,1.3,1.3);return {g,gl,m}});
// шарнир
const HNG=grp(0,PY,0,SHIP);const gears=[];for(const s of[-1,1]){const g=grp(0,0,s*3.35,HNG);g.rotation.x=PI/2;mesh(CYLc,M.iron,0,0,0,g).scale.set(2.15,.5,2.15);mesh(CYLc,M.steel,0,s*.18,0,g).scale.set(1.6,.45,1.6);mesh(CYLc,G.cy,0,s*.26,0,g).scale.set(.75,.4,.75);const r=mesh(new THREE.TorusGeometry(1.75,.1,8,40),G.cy,0,s*.26,0,g);r.rotation.x=PI/2;for(let i=0;i<14;i++){const a=i/14*PI*2;const b=box(.5,.5,.42,M.iron,2.2*cos(a),0,2.2*sin(a),g);b.rotation.y=-a}for(let i=0;i<6;i++){const a=i/6*PI*2;mesh(CYLc,M.yel,1.22*cos(a),s*.36,1.22*sin(a),g).scale.set(.15,.2,.15)}shadowAll(g);gears.push(g)}
const bell=[];for(let i=0;i<7;i++){const b=box(.26,6.1,6.1+.25*(i%2),i%2?M.iron:M.ironD,(i-3)*.34,-.5,0,HNG);b.castShadow=true;bell.push(b)}
const pist=[-1,1].flatMap(s=>[4.0,-1.2].map(y=>({s,y,a:mesh(CYLc,M.yel,0,0,0,SHIP),b:mesh(CYLc,M.steel,0,0,0,SHIP)})));
// щит
const dmU={k:{value:0},t:{value:0},hit:{value:0}};const DOME=L1(new THREE.Mesh(new THREE.SphereGeometry(1,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:DS,uniforms:dmU,vertexShader:`varying vec3 p,n,v;void main(){p=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`,
 fragmentShader:`uniform float k,t,hit;varying vec3 p,n,v;float hx(vec2 q){q*=vec2(1.,1.1547);q.y+=mod(floor(q.x),2.)*.5;q=abs(fract(q)-.5);return abs(max(q.x*1.5+q.y,q.y*2.)-1.);}void main(){float r=acos(clamp(p.y,-1.,1.))/3.1416;if(r>k||p.y<-.12)discard;float f=pow(1.-abs(dot(n,v)),2.);vec2 q=vec2(atan(p.z,p.x)*5.,p.y*7.)+vec2(p.x*9.,0.);float h=smoothstep(.12,.03,hx(q));float e=smoothstep(.05,0.,k-r);float a=.07+.5*f+.28*h*(.5+.5*sin(p.x*9.-t*5.))+e+hit*(.25+.4*h);gl_FragColor=vec4(mix(vec3(.3,1.,.8),vec3(1.),e*.7+hit*.4),min(a,.85));}`})));S.add(DOME);DOME.renderOrder=30;
SHIP.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
let gap=0,hingeK=1;
function poseShip(t,o){ // o:{x,y,z,flat,rz,k}
 const X=o.x||0,Z=o.z||0;let a0=0,a1=0,y=o.y??0;if(!o.flat){const h=q=>waveH(X+q,Z,t);const h0=(h(-2)+h(2)+h(0))/3;y=h0*(o.fl??.9)+(o.y||0);const K=o.k??1;a1=cl(Math.atan((h(15)+h(8)-2*h0)/23)*K,-.42,.42);a0=cl(Math.atan((2*h0-h(-15)-h(-8))/23)*K,-.42,.42);if(o.stiff){const m=(a0+a1)/2;a0=lerp(a0,m,o.stiff);a1=lerp(a1,m,o.stiff)}}
 SHIP.position.set(X,y,Z);SHIP.rotation.set(o.rx||0,0,o.rz||0);for(const h of[0,1]){const a=(h?a1+(o.b1||0):a0+(o.b0||0));const g=HV[h];g.rotation.z=a;const c=cos(a),s=sin(a);g.position.set(PY*s+(h?gap:-gap)/2,PY-PY*c,0)}
 HNG.visible=hingeK>.01;HNG.scale.setScalar(Math.max(.001,hingeK));gears.forEach((g,i)=>g.rotation.y=(a1-a0)*2+(1-Math.min(1,hingeK))*6);bell.forEach((b,i)=>{const u=(i-3)/3;b.rotation.z=u>0?a1*u:-a0*-u*-1*-1;b.rotation.z=u>0?a1*u:a0*-u;b.position.x=(i-3)*.34});
 for(const p of pist){const a=V(-2.9,p.y-0,p.s*3.35),b=V(2.9,p.y,p.s*3.35);HV[0].updateMatrix();HV[1].updateMatrix();a.applyMatrix4(HV[0].matrix);b.applyMatrix4(HV[1].matrix);const on=hingeK>.6;p.a.visible=p.b.visible=on;const m=a.clone().lerp(b,.55);const L=(q,A,B,r)=>{_v.subVectors(B,A);const l=_v.length();q.position.copy(A).addScaledVector(_v,.5);q.quaternion.setFromUnitVectors(UP,_v.normalize());q.scale.set(r,l,r)};L(p.a,a,m,.26);L(p.b,m,b,.15)}
 SHIP.updateMatrixWorld(true)}
const onBow=(x,y,z)=>HV[1].localToWorld(V(x,y,z)),onStern=(x,y,z)=>HV[0].localToWorld(V(x,y,z));
const fTop=i=>HV[i<2?1:0].localToWorld(V(FX[i]-.4,11.9,0));

// ---------- people ----------
const HERO=makePerson({skin:0xeeb48c,shirt:0x2b4a86,pants:0x2a3040,hair:0x3a2216,iris:0x2f7fae,hat:'cap',capCol:0xf6f3ea,glove:0xf6f3ea,ph:.4});
{const b=grp(0,0,0,HERO.torso);for(const s of[-1,1])for(let i=0;i<3;i++)mesh(SPHs,M.yel,s*.28,.45-.35*i,.93,b).scale.set(.09,.065,.09);const ax=toon({color:0x3a2216});const bd=mesh(SPH,ax,0,-.1,.045,HERO.head);bd.scale.set(.115,.075,.09);HERO.mouth.position.set(0,-.07,.142)}
const NB=makePerson({skin:0xf2c19c,shirt:0xc23b30,pants:0x4b6a9c,hair:0xd9d4c8,iris:0x5a4020,ph:1.7});{const h=grp(0,.13,0,NB.head);mesh(CYLc,M.wheat,0,.02,0,h).scale.set(.31,.03,.31);mesh(CYLc,M.wheat,0,.09,0,h).scale.set(.16,.14,.16);mesh(CYLc,M.red,0,.05,0,h).scale.set(.165,.04,.165);const w=toon({color:0xe9e4d8});mesh(SPH,w,0,-.12,.05,NB.head).scale.set(.13,.1,.1);for(const s of[-1,1]){const m=mesh(SPHs,w,s*.05,-.045,.15,NB.head);m.scale.set(.06,.024,.03);m.rotation.z=-s*.3}NB.mouth.position.set(0,-.085,.15);shadowAll(NB.r)}
const mkHam=P=>{const g=grp(0,0,0,P.r);mesh(CYL,M.wood,0,-.1,0,g).scale.set(.025,.5,.025);rbox(.24,.11,.11,.02,M.iron,0,.42,0,g);shadowAll(g);return g};const HAM=mkHam(NB);
const SHV=grp(0,0,0,HERO.r);mesh(CYL,M.wood,0,0,0,SHV).scale.set(.026,1.0,.026);rbox(.26,.34,.05,.02,M.steel,0,1.1,0,SHV);shadowAll(SHV);
const BINO=grp(0,0,0,HERO.head);for(const s of[-1,1]){const m=mesh(CYLc,M.black,s*.06,.035,.26,BINO);m.rotation.x=PI/2;m.scale.set(.05,.2,.05)}
const RING=mesh(new THREE.TorusGeometry(.42,.16,10,24),toon({color:0xff5a7a}));RING.castShadow=true;
const POPC=grp();mesh(CYLc,M.red,0,0,0,POPC).scale.set(.12,.26,.12);for(let i=0;i<9;i++)mesh(SPHs,M.white,.08*cos(i*2.4),.15+.03*(i%2),.08*sin(i*2.4),POPC).scale.setScalar(.055);
const EXT=[0x3f9a6a,0xb56ac0,0xe0a030].map((c,i)=>makePerson({skin:[0xc98a5e,0xf4c8a4,0x8a5a3a][i],shirt:c,pants:0x4a4a5a,hair:[0x1c1410,0xd8a040,0x15100e][i],ph:i*.9+.3}));

// ---------- drones ----------
const DR=[];for(let i=0;i<10;i++){const g=grp();rbox(1.1,.42,.8,.14,M.white,0,0,0,g);box(.5,.12,.82,M.orange,0,.12,0,g);mesh(SPHs,G.cy,.5,-.02,0,g).scale.set(.12,.12,.22);g.rot=[];for(const a of[-1,1])for(const b of[-1,1]){const k=mesh(CYL,M.iron,0,0,0,g);setSeg(k,V(.3*a,.05,.25*b),V(.85*a,.2,.75*b),.05);const r=mesh(CYLc,M.ironD,.85*a,.27,.75*b,g);r.scale.set(.09,.12,.09);const bl=L1(mesh(CYLc,tr(0xcfe4f2,.45),.85*a,.34,.75*b,g));bl.scale.set(.5,.015,.5);g.rot.push(box(.95,.03,.08,M.iron,.85*a,.35,.75*b,g))}shadowAll(g);DR.push(g)}
const dron=(i,x,y,z,ry,s,t)=>{const g=DR[i];g.visible=true;g.position.set(x,y+.12*s*sin(t*2.3+i),z);g.rotation.set(.06*sin(t*1.7+i),ry,.08*sin(t*1.3+i*2));g.scale.setScalar(s);g.rot.forEach((r,k)=>r.rotation.y=t*31+k)};

// ---------- fx pools ----------
const ico=new THREE.IcosahedronGeometry(1,2);
const puffs=new Inst(ico,toon({color:0xffffff}),1500,true),grit=new Inst(DOD,toon({color:0xffffff}),900,true),sparks=new Inst(new THREE.SphereGeometry(1,6,4),basic({color:0xffffff}),900,true),lines=new Inst(CYLc,basic({color:0xffffff}),500,true),soft=new Inst(ico,basic({color:0xffffff,transparent:true,opacity:.3,depthWrite:false}),300,true),beams=new Inst(CYLc,basic({color:0xffffff,transparent:true,opacity:.42,depthWrite:false,side:DS}),60,true);
for(const p of[sparks,lines,soft,beams])p.m.layers.set(1);const pools=[puffs,grit,sparks,lines,soft,beams];for(const p of[puffs,grit]){p.m.castShadow=false}
const puff=(x,y,z,s,c=0xffffff)=>{if(s>.004)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.92,s),c)},spt=(x,y,z,s,c=0xffe36a)=>{if(s>.003)sparks.put(_p.set(x,y,z),Q0,_s.setScalar(s),c)},sf=(x,y,z,s,c)=>{if(s>.004)soft.put(_p.set(x,y,z),Q0,_s.setScalar(s),c)};
const _qq=new THREE.Quaternion(),_d1=new THREE.Vector3();const seg=(pool,a,b,r,c)=>{_d1.subVectors(b,a);const L=_d1.length();if(L<.001||r<.001)return;_p.copy(a).addScaledVector(_d1,.5);_qq.setFromUnitVectors(UP,_d1.multiplyScalar(1/L));pool.put(_p,_qq,_s.set(r,L,r),c)};
const spk=(t,t0,x,y,z,n=22,sp=3,dur=.5,c=0xffe36a,sz=.05)=>{const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<n;i++){const a=hash(i+11)*PI*2,b=hash(i+31)*PI,v=sp*(.4+.7*hash(i+4));spt(x+cos(a)*sin(b)*v*u,y+cos(b)*v*u-3*u*u,z+sin(a)*sin(b)*v*u,sz*(1-u/dur),c)}};
const burst=(t,t0,x,y,z,n,col,sp=2,dur=.9,size=.09,g=7,seed=0)=>{const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<n;i++){const a=hash(i+seed)*PI*2,v=sp*(.4+.8*hash(i+seed+20));grit.put(_p.set(x+cos(a)*v*u,y+(1.1*sp*hash(i+seed+40)+.6)*u-.5*g*u*u,z+sin(a)*v*u),_q.setFromEuler(_e.set(a*3+u*8,a+u*5,0)),_s.setScalar(size*(.5+hash(i+seed+60))*(1-u/dur*.6)),col)}};
const splash=(t,t0,x,y,z,n,sp,dur,size,col=0xffffff)=>{const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<n;i++){const a=hash(i+5)*PI*2,v=sp*(.3+.8*hash(i+25));puff(x+cos(a)*v*u*.9,y+sp*(.6+hash(i+45))*u-sp*.75*u*u/dur*1.1,z+sin(a)*v*u*.7,size*(.35+.75*hash(i+65))*(1-Math.pow(u/dur,2)),i%3?col:0xbfe8f5)}};

// ---------- декорации ----------
// город на берегу (1u ≈ 4 м)
const CITY=set('city');const winT=ctex(128,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<4;x++){g.fillStyle=hash(x*7+y*13)>.35?'#5c7f9e':'#ffe08a';g.fillRect(x*32+7,y*32+7,18,19)}});
box(120,1.6,34,M.sand,0,-.2,-1,CITY);box(120,.1,5,toon({color:0x59616b}),0,.64,3.4,CITY);for(let i=-14;i<14;i++)box(1.2,.03,.22,M.white,i*2.6,.71,3.4,CITY);
const BLD=[];for(let r=0;r<3;r++)for(let i=0;i<15;i++){const k=r*20+i,w=2.4+1.2*hash(k),h=((r==0?2.6:4)+(r==0?2:4.5)*hash(k+7))*(Math.abs((i-7)*4+(r%2)*1.8)<5?.8:1.15);const x=(i-7)*4+(r%2)*1.8,z=-1.6-r*4.6;if(r==0&&Math.abs(x)<2.2)continue;const tx=winT.clone();tx.needsUpdate=true;tx.repeat.set(Math.round(w/1.4),Math.round(h/3));const m=box(w,h,w,toon({map:tx,color:[0xf2c9a0,0xbfd4e6,0xe8a08a,0xd9d2c0,0xa6c8b4][k%5]}),x,.6+h/2,z,CITY);m.castShadow=m.receiveShadow=true;const rf=box(w+.25,.25,w+.25,M.iron,x,.6+h+.1,z,CITY);if(k%3==0)box(.1,1.6,.1,M.ironD,x,h+1.4,z,CITY);BLD.push(m)}
const palm=(x,z,p,s=1)=>{const g=grp(x,.6,z,p);g.scale.setScalar(s);for(let i=0;i<4;i++)mesh(CYL,M.wood,.06*i*i,i*.55,0,g).scale.set(.13-.015*i,.6,.13-.015*i);for(let i=0;i<7;i++){const a=i/7*PI*2;const l=mesh(SPHs,M.leaf,.55+.55*cos(a),2.15,.55*sin(a),g);l.scale.set(.62,.05,.17);l.rotation.set(0,-a,-.35,'YXZ')}shadowAll(g);return g};
for(let i=0;i<8;i++)palm(-15.5+i*4.4,6.8,CITY,.9);
const CARS=[];for(let i=0;i<6;i++){const g=grp(0,.72,2.4+1.9*(i%2),CITY);const c=toon({color:[0xd8402f,0xffc62e,0x3b78c9,0xf6f3ea,0x4d9a55,0x8a5bb0][i]});rbox(1.5,.38,.72,.1,c,0,.32,0,g);rbox(.8,.34,.62,.1,M.navy,-.08,.62,0,g);for(const a of[-.45,.45])for(const b of[-.34,.34]){const w=mesh(CYLc,M.black,a,.14,b,g);w.rotation.x=PI/2;w.scale.set(.16,.1,.16)}shadowAll(g);CARS.push(g)}
// берег с деревянным ковчегом (1u = 1 м)
const BEACH=set('beach');{const s=mesh(SPH,M.sand,0,-9.1,-3,BEACH);s.scale.set(60,9.15,14);s.receiveShadow=true;palm(-4.6,-5,BEACH,1.6);palm(5,-7,BEACH,1.9);for(let i=0;i<5;i++)box(1.6,.12,.24,M.wood,2.6+.1*i,.1+.12*i,-.2-.12*(i%2),BEACH).rotation.y=.2*i}
const ARK=grp();const woodT=ctex(256,256,(g,w,h)=>{g.fillStyle='#c78a4c';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle=i%2?'rgba(255,220,160,.18)':'rgba(60,30,10,.14)';g.fillRect(0,i*51,w,51);g.fillStyle='#6a4022';g.fillRect(0,i*51,w,5);g.fillRect(hash(i)*w,i*51,5,51)}});
{const aP=(u,v)=>{const s=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.6)),.7);return [u*3.1*(1+.12*v),-.6+v*1.9+.55*Math.pow(Math.abs(u),3)*v,1.35*s*Math.min(1,Math.pow(v/.5,.6))*(.8+.3*v)]};const us=Array.from({length:25},(_,i)=>-1+i/12);const g=loft(us,null,aP,10);const p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)*.45,p.getY(i)*.62);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mesh(g,toon({map:woodT,side:DS}),0,0,0,ARK);mesh(deckG(us,aP,-.12),toon({color:0xd9a566,side:DS}),0,0,0,ARK);
 rbox(2.3,1.15,1.5,.04,toon({map:woodT}),-.5,1.75,0,ARK);for(const s of[-1,1]){const r=box(2.7,.1,1.15,M.red,-.5,2.62,s*.45,ARK);r.rotation.x=s*.62}for(const x of[-1.1,-.5,.1]){const w=mesh(CYLc,M.navy,x,1.85,.76,ARK);w.rotation.x=PI/2;w.scale.set(.2,.05,.2);const q=mesh(new THREE.TorusGeometry(.21,.045,8,18),M.yel,x,1.85,.78,ARK)}
 mesh(CYL,M.brown,-2.0,1.2,0,ARK).scale.set(.07,3.2,.07);const sl=box(.05,1.7,1.7,M.white,-1.95,3.3,0,ARK);box(.06,.5,.5,M.blue,-1.93,3.1,.3,ARK);box(.06,.4,.45,M.red,-1.93,3.7,-.35,ARK);
 for(const [x,c] of [[-.05,0],[-.75,1]]){const h=grp(x,2.9,.45,ARK);}shadowAll(ARK)}
// дно океана
const DEEP=set('deep');{const g=new THREE.PlaneGeometry(260,160,130,80);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.5*sin(x*.21)+.4*sin(z*.3+x*.1)+.25*sin(x*.9+z*.7)+Math.max(0,-z-26)*.35)}g.computeVertexNormals();const m=mesh(g,toon({color:0x4d6a72}),0,-3.1,0,DEEP);m.receiveShadow=true;
 for(let i=0;i<40;i++){const r=mesh(DOD,toon({color:0x3d5560}),(hash(i)-.5)*70,-2.9,(hash(i+50)-.5)*34+(i%2?14:-14),DEEP);r.scale.set(.5+1.3*hash(i+9),.4+.9*hash(i+3),.6+hash(i+4))}
 for(let i=0;i<60;i++){const x=(hash(i+80)-.5)*60,z=4.5+9*hash(i+130),c=toon({color:[0xc85a6a,0xd98a3a,0x8a5bb0][i%3]});for(let k=0;k<3;k++){const b=mesh(CYL,c,x,-3,z,DEEP);b.scale.set(.07,.5+.7*hash(i+k),.07);b.rotation.set((k-1)*.4,0,(hash(i*k)-.5)*.8)}}}
const SUB=grp(0,0,0,DEEP);{mesh(SPH,M.yel,0,0,0,SUB).scale.set(1.5,.95,1);const d=mesh(SPH,toon({color:0x9fe0ff,transparent:true,opacity:.4,depthWrite:false}),.75,.15,0,SUB);d.scale.setScalar(.9);L1(d);rbox(.9,.5,.6,.1,M.orange,-.2,1.0,0,SUB);mesh(CYLc,M.iron,-1.5,0,0,SUB).scale.set(.3,.5,.3);for(const s of[-1,1]){const l=mesh(CYLc,M.steel,1.0,-.65,s*.6,SUB);l.rotation.z=PI/2;l.scale.set(.2,.35,.2);mesh(SPHs,G.wh,1.2,-.65,s*.6,SUB).scale.setScalar(.17)}shadowAll(SUB)}
const cone=L1(mesh(new THREE.ConeGeometry(1,1,28,1,true),tr(0xcff4ff,.16)));cone.geometry.translate(0,-.5,0);

// труба в разрезе: задняя половина цилиндра (1u = 1 м)
const panT=(a,b,n)=>ctex(256,256,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.strokeStyle=b;g.lineWidth=6;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(0,h*.62);g.lineTo(w,h*.62);g.stroke();g.fillStyle=b;for(const x of[24,w-24])for(const y of[24,h*.5,h*.74,h-24]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}g.fillStyle=n;g.fillRect(70,h*.8,116,10)});
const TR=4.0;function tube(name,a,b,n){const s=set(name);const t=panT(a,b,n);t.repeat.set(8,14);const g=new THREE.CylinderGeometry(TR,TR,34,48,1,true,PI/2,PI);mesh(g,toon({map:t,side:DS}),0,15,0,s).receiveShadow=true;for(const sx of[-1,1]){box(.5,34,.5,M.iron,sx*(TR+.15),15,.1,s);box(.1,34,.1,basic({color:n}),sx*(TR-.18),15,.3,s)}return s}
const halfDisc=(r,h,mat,y,p,r0=0)=>{const sh=new THREE.Shape();sh.absarc(0,0,r,0,PI,false);if(r0>0){sh.lineTo(-r0,0);sh.absarc(0,0,r0,PI,0,true)}else sh.lineTo(r,0);const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:32});g.rotateX(-PI/2);const m=mesh(g,mat,0,y-h,0,p);m.receiveShadow=m.castShadow=true;return m};
// 1: реактор
const R1=tube('r1','#5d6d84','#2f3b4e','#ffb52e');halfDisc(TR,.3,M.iron,0,R1);box(8.6,.3,2.2,M.iron,0,-.15,1.1,R1);for(let i=0;i<9;i++)box(.45,.02,.3,i%2?M.black:M.yel,-3.6+i*.9,.01,2.0,R1);
const FURN=grp(1.7,0,-.7,R1);rbox(2,2.3,1.6,.1,M.ironD,0,1.15,0,FURN);box(1.0,.9,.1,G.or,0,.95,.8,FURN);for(let i=0;i<4;i++)box(.07,.95,.12,M.black,-.36+.24*i,.95,.84,FURN);mesh(CYLc,M.iron,.4,2.9,0,FURN).scale.set(.3,1.4,.3);for(let i=0;i<34;i++){const r=.95*Math.sqrt(hash(i));mesh(DOD,M.coal,-2.9+r*cos(i*2.4),.15+.75*(1-r),.5+.6*r*sin(i*2.4),FURN).scale.setScalar(.17+.12*hash(i+4))}shadowAll(FURN);
const TOK=grp(0,5.4,-.3,R1);const COI=[];for(let i=0;i<14;i++){const g=grp(0,0,0,TOK);const r=mesh(new THREE.TorusGeometry(1.0,.17,10,22),i%2?M.steel:M.orange,2.15,0,0,g);box(.5,.34,.4,M.iron,3.2,0,0,g);mesh(SPHs,G.yel,3.2,.25,0,g).scale.setScalar(.11);g.rotation.y=i/14*PI*2;shadowAll(g);COI.push(g)}
const PLAS=mesh(new THREE.TorusGeometry(2.15,.42,14,60),G.yel,0,0,0,TOK);PLAS.rotation.x=PI/2;const PLH=L1(mesh(new THREE.TorusGeometry(2.15,.72,14,60),tr(0xff9a2e,.35),0,0,0,TOK));PLH.rotation.x=PI/2;const SUNB=mesh(SPH,G.yel,0,2.1,0,TOK),SUNH=[1.35,1.8].map((r,i)=>L1(mesh(SPH,tr(i?0xff8a2a:0xffc23e,.34-.1*i),0,2.1,0,TOK)));
for(const s of[-1,1]){box(.5,5,.5,M.iron,s*3.3,2.4,-.6,R1)}const CAB=[];for(const x of[-2.6,-.9,.9,2.6]){mesh(CYLc,M.ironD,x,16,-2.6+Math.abs(x)*.5,R1).scale.set(.2,18,.2);CAB.push([x,-2.35+Math.abs(x)*.5])}
// 2: вода
const R2=tube('r2','#4f8fae','#24506a','#53d0ff');halfDisc(TR,.3,M.iron,0,R2);box(8.6,.3,2.2,M.iron,0,-.15,1.1,R2);const glass=(r,h,x,y,z,p,o=.22)=>{const m=L1(mesh(CYLc,toon({color:0xcff2ff,transparent:true,opacity:o,depthWrite:false}),x,y,z,p));m.scale.set(r,h,r);for(const e of[-.5,.5]){const q=mesh(new THREE.TorusGeometry(r+.03,.07,8,28),M.steel,x,y+e*h,z,p);q.rotation.x=PI/2}return m};
mesh(CYLc,toon({color:0x3f8a72}),-2.1,1.1,-.6,R2).scale.set(1.35,2.2,1.35);glass(1.42,2.4,-2.1,1.15,-.6,R2,.18);const PIS=[-2.7,-1.5].map(x=>{const g=grp(x,3.4,-.6,R2);mesh(CYLc,M.yel,0,.4,0,g).scale.set(.42,1.1,.42);mesh(CYLc,M.steel,0,-.7,0,g).scale.set(.16,1.6,.16);shadowAll(g);return g});rbox(2.8,.5,1.4,.1,M.orange,-2.1,2.6,-.6,R2);const FLY=grp(-3.1,3.6,.5,R2);{const w=mesh(new THREE.TorusGeometry(.9,.12,8,30),M.red,0,0,0,FLY);for(let i=0;i<3;i++){const b=box(1.7,.12,.1,M.red,0,0,0,FLY);b.rotation.z=i*PI/3}}
const PXL=-.35;glass(.42,7.4,PXL,5.4,.1,R2,.12);mesh(CYLc,toon({color:0x4fb091}),PXL,5.4,.1,R2).scale.set(.36,7.4,.36);mesh(CYLc,toon({color:0x4fc3ff}),2.5,6.3,.1,R2).scale.set(.36,6.2,.36);const FILT=[0,1,2].map(i=>{const g=grp(-.3+1.35*i,10.4,-.4,R2);mesh(CYLc,[M.wheat,M.coal,M.white][i],0,0,0,g).scale.set(.5,1.8,.5);for(const y of[-1,1])mesh(CYLc,M.steel,0,y,0,g).scale.set(.62,.22,.62);shadowAll(g);return g});box(3.6,.3,.3,M.steel,1.0,11.7,-.4,R2);glass(.42,6.2,2.5,6.3,.1,R2,.2);mesh(CYLc,M.steel,2.5,3.0,.1,R2).scale.set(.55,.5,.55);
const TANK=mesh(CYLc,toon({color:0x58c8ff}),2.1,.8,-.5,R2);glass(1.3,2.3,2.1,1.15,-.5,R2,.16);const SALT=mesh(CONE,M.white,-.2,0,-1.9,R2);
// 3: ферма
const R3=tube('r3','#e6d9ee','#a98fc0','#ff6ac8');const LV=2.7,NL=9;const strawG=[];const berries=[];for(let k=0;k<NL;k++){const y=k*LV;halfDisc(TR,.22,M.white,y,R3,1.05);box(.1,.1,.1,G.pk,0,0,0,R3).visible=false;const q=mesh(new THREE.TorusGeometry(2.55,.06,6,40,PI),G.pk,0,y+LV-.36,0,R3);q.rotation.x=-PI/2;const q2=mesh(new THREE.TorusGeometry(3.5,.06,6,40,PI),G.pk,0,y+LV-.36,0,R3);q2.rotation.x=-PI/2;
 const kind=k%3;for(let r=0;r<2;r++){const rr=1.75+r*1.3;for(let i=0;i<(r?15:9);i++){const a=PI*(i+.5)/(r?15:9);const x=rr*cos(a),z=-rr*sin(a);if(kind==0||kind==1)strawG.push([kind,x,y,z,hash(i+k*20+r*7)])}}
 if(kind==2){const g=new THREE.CylinderGeometry(3.6,3.6,1.5,40,1,true,PI/2,PI);L1(mesh(g,tr(0x55c8ff,.4),0,y+.8,0,R3));const g2=new THREE.CylinderGeometry(1.5,1.5,1.5,30,1,true,PI/2,PI);L1(mesh(g2,tr(0x8fe0ff,.25),0,y+.8,0,R3));}}
{const add=(geo,mat,arr)=>{const im=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=true;im.frustumCulled=false;R3.add(im)};const mt=(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz));const lf=[],be=[],wh=[],wt_=[],pot=[];for(const [k,x,y,z,h] of strawG){pot.push(mt(x,y+.13,z,.24,.26,.24));if(k==0){for(let i=0;i<4;i++)lf.push(mt(x+.15*cos(i*1.6),y+.5,z+.15*sin(i*1.6),.2,.17,.2));for(let i=0;i<4;i++){const a=i*1.57+h*3;be.push(mt(x+.27*cos(a),y+.42+.12*(i%2),z+.27*sin(a),.1,.13,.1))}}else for(let i=0;i<5;i++){const a=i*1.26,xx=x+.13*cos(a),zz=z+.13*sin(a);wh.push(mt(xx,y+.65,zz,.02,.9,.02,.1*cos(a),0,.1*sin(a)));wt_.push(mt(xx,y+1.2,zz,.06,.2,.06))}}add(CYLc,M.brown,pot);add(ico,M.leaf,lf);add(SPHs,M.straw,be);add(CYLc,M.wheat,wh);add(SPHs,M.wheat,wt_)}
const LIFT=grp(0,0,.35,R3);mesh(CYLc,M.steel,0,-.08,0,LIFT).scale.set(1.0,.16,1.0);mesh(new THREE.TorusGeometry(.98,.05,8,40),G.cy,0,0,0,LIFT).rotation.x=PI/2;const lr=mesh(new THREE.TorusGeometry(.95,.035,8,40,PI),M.steel,0,.95,0,LIFT);lr.rotation.x=-PI/2;box(.09,30,.09,M.steel,-.98,12,-.1,R3);box(.09,30,.09,M.steel,.98,12,-.1,R3);
const BIGB=grp();mesh(SPH,M.straw,0,0,0,BIGB).scale.set(.23,.29,.23);for(let i=0;i<14;i++)mesh(SPHs,M.yel,.21*cos(i*2.4)*sin(.5+i*.16),.2-.03*i,.21*sin(i*2.4)*sin(.5+i*.16)+.02,BIGB).scale.setScalar(.018);for(let i=0;i<5;i++){const l=mesh(SPHs,M.leaf,.1*cos(i*1.26),.27,.1*sin(i*1.26),BIGB);l.scale.set(.1,.03,.05);l.rotation.y=-i*1.26}
const FISH=[];for(let i=0;i<14;i++){const g=grp();const c=toon({color:[0xff8a3a,0xffd23f,0xff5a7a,0x6ad08a][i%4]});mesh(SPHs,c,0,0,0,g).scale.set(.28,.17,.1);const tl=mesh(CONE,c,-.24,0,0,g);tl.scale.set(.14,.2,.04);tl.rotation.z=-PI/2;for(const s of[-1,1]){mesh(SPHs,G.wh,.16,.05,s*.075,g).scale.setScalar(.05);mesh(SPHs,M.black,.18,.05,s*.105,g).scale.setScalar(.025)}FISH.push(g)}
// аквапарк
const AQ=set('aqua');{const t=panT('#7fd3e8','#3d9ab8','#fff');t.repeat.set(5,5);const w=mesh(new THREE.PlaneGeometry(26,26),toon({map:t}),0,9,-6,AQ);box(26,.4,12,toon({color:0xe9dcc0}),0,-.2,-2,AQ).receiveShadow=true;}
const slC=new THREE.CatmullRomCurve3([V(-1.6,9.2,-3.6),V(1.6,8.3,-3.4),V(2.6,7.1,-1.6),V(0,6.0,-.4),V(-2.5,4.8,-1.6),V(-1.2,3.7,-3.8),V(1.7,2.8,-3.2),V(2.3,1.9,-1.2),V(.9,1.1,.1),V(-.6,.75,.4)]);
{const n=130,m=14,p=[],ix=[],rr=.72;for(let i=0;i<=n;i++){const c=slC.getPointAt(i/n),tg=slC.getTangentAt(i/n);const sd=V().crossVectors(tg,UP).normalize(),up=V().crossVectors(sd,tg);for(let j=0;j<=m;j++){const a=PI*1.06+(j/m)*PI*.88;p.push(...c.clone().addScaledVector(sd,cos(a)*rr).addScaledVector(up,sin(a)*rr+.35).toArray());if(i&&j){const k=(i)*(m+1)+j;ix.push(k-m-2,k-1,k,k-m-2,k,k-m-1)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const s=mesh(g,toon({color:0xff5aa8,side:DS}),0,0,0,AQ);s.castShadow=true;
 for(const u of[.05,.22,.4,.58,.76]){const c=slC.getPointAt(u);const q=mesh(CYL,M.yel,c.x,0,c.z,AQ);q.scale.set(.12,c.y-.3,.12)}}
const POOL=mesh(CYLc,toon({color:0x3fc4f0}),-1.0,.12,1.3,AQ);POOL.scale.set(3.3,.3,2.4);{const q=mesh(new THREE.TorusGeometry(1,.075,8,50),M.white,-1.0,.24,1.3,AQ);q.rotation.x=PI/2;q.scale.set(3.3,2.4,2)}palm(-3.5,-3.8,AQ,1.7);palm(3.6,-4.4,AQ,2.0);
// кино с голограммой
const CIN=set('cinema');{const t=panT('#2b2350','#171232','#8a5bff');t.repeat.set(5,4);mesh(new THREE.PlaneGeometry(22,16),toon({map:t}),0,6,-6,CIN);for(let r=0;r<3;r++){box(12,.5,1.6,toon({color:0x3a2f5c}),0,.5*(2-r)*.9-.25,-2.4+r*1.6,CIN);for(let i=0;i<7;i++){const x=(i-3)*1.05+(r%2)*.0,y=.45*(2-r),z=-2.3+r*1.6;rbox(.85,.85,.2,.08,M.seat,x,y+.75,z-.3,CIN);rbox(.85,.2,.7,.08,M.seat,x,y+.38,z+.05,CIN)}}mesh(CYLc,M.iron,0,4.0,0,CIN).visible=false}
const HOL=grp(0,0,0,CIN);{const hm=tr(0x4fe9ff,.5),h2=tr(0xbffbff,.75);L1(mesh(SPH,hm,0,0,0,HOL)).scale.set(2.3,.95,.95);L1(mesh(SPH,h2,.55,-.3,0,HOL)).scale.set(1.6,.68,.8);const tl=HOL.tl=grp(-2.0,.15,0,HOL);const a=L1(mesh(SPH,hm,-.5,.1,0,tl));a.scale.set(.8,.28,.3);for(const s of[-1,1]){const f=L1(mesh(SPH,hm,-1.25,.2,s*.42,tl));f.scale.set(.38,.09,.6);f.rotation.y=s*.5}HOL.fl=[-1,1].map(s=>{const g=grp(.4,-.4,s*.8,HOL);const f=L1(mesh(SPH,hm,-.2,0,s*.5,g));f.scale.set(.35,.08,.75);return g});for(const s of[-1,1])L1(mesh(SPHs,G.wh,1.6,.05,s*.62,HOL)).scale.setScalar(.12);for(let i=0;i<9;i++){const r=L1(mesh(new THREE.TorusGeometry(1,.018,6,40),h2,-1.8+i*.45,0,0,HOL));r.rotation.y=PI/2;const q=Math.sqrt(Math.max(.02,1-((-1.8+i*.45)/2.3)**2))*.99;r.scale.set(q,q,1)}}
// трап с животными (1u = 1 м)
const GANG=set('gang');{const g=new THREE.PlaneGeometry(40,30);const t=ctex(512,512,(g,w,h)=>{g.fillStyle='#141b2c';g.fillRect(0,0,w,h);g.strokeStyle='#2c3852';g.lineWidth=6;g.strokeRect(0,0,w,h);g.fillStyle='#3a4866';for(let i=0;i<8;i++){g.beginPath();g.arc(32+i*64,24,7,0,7);g.fill();g.beginPath();g.arc(32+i*64,h-24,7,0,7);g.fill()}g.fillStyle='#c9a24a';g.beginPath();g.arc(256,256,92,0,7);g.fill();g.fillStyle='#ffd66a';g.beginPath();g.arc(256,256,68,0,7);g.fill()});t.repeat.set(9,7);mesh(g,toon({map:t}),0,10,-3.6,GANG);box(40,.2,.12,G.cy,0,8.9,-3.5,GANG);box(60,.4,14,toon({color:0x8f98a2}),0,-.6,3,GANG).receiveShadow=true;
 const r=box(16,.3,3.0,M.wood,-3.0,1.25,-.9,GANG);r.rotation.z=.2;r.receiveShadow=true;for(const z of[.55]){const q=box(16,.1,.1,M.yel,-3.0,2.2,z,GANG);q.rotation.z=.2;for(let i=0;i<9;i++){const x=-10.4+i*1.85;box(.09,1,.09,M.yel,x,1.25+(x+3)*.203+.55,z,GANG)}}
 box(6.5,8.4,.2,G.yel,6.6,6.6,-3.45,GANG);for(const s of[-1,1])box(.5,9,.6,M.orange,6.6+s*3.4,6.8,-3.2,GANG);box(7.4,.6,.6,M.orange,6.6,11.1,-3.2,GANG);box(8,.35,4,M.iron,8.7,2.65,-1.6,GANG)}
const rampY=x=>1.42+(cl(x,-11,4.8)+3)*.203;
function ELE(s=1){const g=grp();const b=g.b=grp(0,0,0,g);mesh(SPH,M.ele,0,1.55,0,b).scale.set(1.15,.85,.75);const h=g.h=grp(1.15,1.95,0,b);mesh(SPH,M.ele,0,0,0,h).scale.set(.58,.62,.55);g.ears=[-1,1].map(k=>{const e=grp(-.1,.1,k*.45,h);mesh(SPH,M.eleD,-.1,-.05,k*.28,e).scale.set(.16,.55,.42);return e});for(const k of[-1,1]){makeEye(h,.4,.16,k*.32,.14,PI/2-k*.5,basic({color:0x5a3a20}),M.ele);const t=mesh(CONE,M.white,.45,-.3,k*.24,h);t.scale.set(.07,.5,.07);t.rotation.z=-1.9}g.tr=[0,1,2,3,4].map(()=>mesh(CYL,M.ele,0,0,0,h));g.leg=[0,1,2,3].map(i=>{const l=grp(i<2?.6:-.6,1.1,i%2?.36:-.36,g);mesh(CYL,M.ele,0,-1.1,0,l).scale.set(.25,1.15,.25);mesh(CYL,M.eleD,0,-1.1,0,l).scale.set(.27,.14,.27);return l});g.scale.setScalar(s);shadowAll(g);return g}
function poseEle(g,t,ph,up=0){const p=t*7+ph;g.b.position.y=.05*Math.abs(sin(p));g.b.rotation.z=.03*sin(p);g.leg.forEach((l,i)=>l.rotation.z=.38*sin(p+(i==0||i==3?0:PI)));g.ears.forEach((e,i)=>e.rotation.y=(i?-1:1)*(.3+.35*sin(t*6+ph)));let a=V(.45,-.15,0),an=-.9+up*.9;g.tr.forEach((m,i)=>{an+=lerp(-.22,.5,up)+.12*sin(t*4+i*.7+ph);const b=a.clone().add(V(cos(an)*.27,sin(an)*.27,0));setSeg(m,a,b,.17-.022*i);a=b})}
function GIR(s=1){const g=grp();const b=g.b=grp(0,0,0,g);mesh(SPH,M.gir,0,1.75,0,b).scale.set(.85,.5,.42);const n=g.n=grp(.65,1.95,0,b);const nk=mesh(CYL,M.gir,0,0,0,n);nk.scale.set(.2,2.3,.2);const h=g.h=grp(0,2.4,0,n);mesh(SPH,M.gir,.12,0,0,h).scale.set(.42,.24,.22);mesh(SPH,toon({color:0xf7dfa0}),.42,-.06,0,h).scale.set(.22,.17,.19);for(const k of[-1,1]){makeEye(h,.12,.13,k*.17,.1,PI/2-k*.9,basic({color:0x4a2c14}),M.gir);const o=mesh(CYL,M.girS,-.1,.18,k*.1,h);o.scale.set(.035,.28,.035);mesh(SPHs,M.girS,-.1,.48,k*.1,h).scale.setScalar(.065);const e=mesh(SPHs,M.gir,-.2,.1,k*.26,h);e.scale.set(.07,.06,.17)}for(let i=0;i<10;i++){const a=i*2.4;mesh(SPHs,M.girS,.6*cos(a*.7)*.9,1.75+.3*sin(a),(i%2?1:-1)*.33,b).scale.set(.15,.12,.12);if(i<6)mesh(SPHs,M.girS,.12*(i%2?1:-1),.35+.32*i,(i%3-1)*.15,n).scale.set(.1,.12,.1)}g.leg=[0,1,2,3].map(i=>{const l=grp(i<2?.5:-.5,1.5,i%2?.22:-.22,g);mesh(CYL,M.gir,0,-1.5,0,l).scale.set(.1,1.55,.1);mesh(CYL,M.girS,0,-1.5,0,l).scale.set(.12,.16,.12);return l});g.scale.setScalar(s);shadowAll(g);return g}
function poseGir(g,t,ph,dk=0){const p=t*6+ph;g.b.position.y=.05*Math.abs(sin(p));g.leg.forEach((l,i)=>l.rotation.z=.36*sin(p+(i==0||i==3?0:PI)));g.n.rotation.z=-.25-.08*sin(p)-dk;g.h.rotation.z=.2+dk*.8+.06*sin(p*2)}
function PEN(s=1){const g=grp();const b=g.b=grp(0,0,0,g);mesh(SPH,M.black,0,.48,0,b).scale.set(.27,.46,.27);mesh(SPH,M.white,.08,.42,0,b).scale.set(.22,.38,.21);for(const k of[-1,1])makeEye(b,.2,.72,k*.1,.07,PI/2-k*.4,basic({color:0x222222}),M.black);const n=mesh(CONE,M.orange,.24,.64,0,b);n.scale.set(.06,.2,.06);n.rotation.z=-PI/2;g.w=[-1,1].map(k=>{const w=grp(0,.62,k*.24,b);mesh(SPHs,M.black,0,-.2,k*.05,w).scale.set(.1,.26,.04);return w});for(const k of[-1,1])mesh(SPHs,M.orange,.1,.03,k*.12,b).scale.set(.15,.04,.09);g.scale.setScalar(s);shadowAll(g);return g}
const ELS=[ELE(1.05),ELE(.95)],GIS=[GIR(1.1),GIR(1.0)],PES=[PEN(1.6),PEN(1.45),PEN(1.3),PEN(1.5)];
function MOS(){const g=grp();const gr=toon({color:0x6b5f74});mesh(SPH,gr,0,0,0,g).scale.set(.2,.2,.2);const ab=mesh(SPH,gr,-.32,-.12,0,g);ab.scale.set(.34,.13,.13);ab.rotation.z=.4;for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(.12,.025,6,16),M.white,-.2-.14*i,-.07-.06*i,0,g);r.rotation.y=PI/2;r.rotation.x=.4}const h=g.h=grp(.24,.12,0,g);mesh(SPH,gr,0,0,0,h).scale.setScalar(.19);for(const k of[-1,1]){makeEye(h,.09,.09,k*.1,.11,PI/2-k*.5,basic({color:0xc0302a}),gr);const w=L1(mesh(SPHs,tr(0xd9f0ff,.6),-.08,.36,k*.22,g));w.scale.set(.13,.4,.03);(g.w??=[]).push(w)}const n=mesh(CONE,M.black,.16,-.05,0,h);n.scale.set(.03,.42,.03);n.rotation.z=-2.0;for(let i=0;i<4;i++){const l=mesh(CYL,gr,-.1+.12*i-.1,-.5,(i%2?1:-1)*.12,g);l.scale.set(.018,.4,.018);l.rotation.z=(i-1.5)*.25}
 const c=grp(.08,-.62,.0,g);rbox(.42,.3,.16,.04,toon({color:0xa0522d}),0,0,0,c);box(.44,.05,.17,M.yel,0,.03,0,c);const hd=mesh(new THREE.TorusGeometry(.07,.018,6,14),M.black,0,.17,0,c);const ht=mesh(CYLc,M.navy,0,.24,0,h);ht.scale.set(.13,.12,.13);mesh(CYLc,M.navy,0,.18,0,h).scale.set(.2,.025,.2);shadowAll(g);return g}
const MO=[MOS(),MOS()];
// айсберг: две половины с плоским срезом
const BERG=[0,1].map(k=>{const s=k?1:-1;const geo=new THREE.IcosahedronGeometry(1,14);const p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=.5+.5*sin(x*3.1+1)*sin(y*2.7+2)*sin(z*3.3+.5),pk=1+.5*Math.max(0,y)*Math.pow(Math.max(0,1-Math.abs(x)*1.1),1.4);const r=.78+.42*n+.1*sin(x*9+y*7)*sin(z*8+2);x*=r;y*=r*pk;z*=r;if(z*s<0){z=0}p.setXYZ(i,x*8,y*13.5,z*9.5)}
 const g0=facet(geo);const g=grp();const m=mesh(g0,toon({color:0xd3ecfb,side:DS}),0,-1.5,0,g);m.castShadow=m.receiveShadow=true;return g});
const BTN=grp();mesh(CYLc,M.iron,0,.42,0,BTN).scale.set(.16,.84,.16);rbox(.62,.16,.5,.05,M.yel,0,.88,0,BTN);const BRED=mesh(CYLc,G.red,0,1.0,0,BTN);BRED.scale.set(.18,.13,.18);shadowAll(BTN);

// ---------- post / окружения ----------
const PP=makePost(W,H),post=PP.post;PP.nMat.side=DS;post.uniforms.near.value=cam.near;post.uniforms.far.value=cam.far;
const ENV={day:{top:0x2f8fe0,bot:0xdff4ff,fog:[0xd2ecf8,110,520],sun:2.3,hemi:1.75,sc:0xfff1dc,hc:0xffffff,cl:1,sea:[0x0f5f9a,0x2192c4,0x6fd0e0]},
 doom:{top:0x3a3560,bot:0xff9a5e,fog:[0xd98a6a,90,420],sun:2.2,hemi:1.45,sc:0xffc890,hc:0xffe0cc,cl:.6,sea:[0x0d4468,0x1b7a96,0x59b8bc]},
 deep:{top:0x031a30,bot:0x0c4a66,fog:[0x0b4560,24,82],sun:.9,hemi:1.25,sc:0x9fe0ff,hc:0x6fc0e0,cl:0,sea:[0,0,0]},
 storm:{top:0x1f2b40,bot:0x71859a,fog:[0x6a7d90,90,330],sun:1.35,hemi:1.5,sc:0xd6e6ff,hc:0xc9d8ea,cl:.5,sea:[0x0c3350,0x1c5f7c,0x4d98a6]},
 inn:{top:0x1a2230,bot:0x3a465a,fog:[0x3a465a,60,300],sun:1.7,hemi:1.7,sc:0xfff1dc,hc:0xeaf2ff,cl:0,sea:[0,0,0]},
 dark:{top:0x0c1018,bot:0x202838,fog:[0x202838,60,300],sun:.75,hemi:.95,sc:0xffd0a0,hc:0xa8b8e0,cl:0,sea:[0,0,0]},
 fog:{top:0x93a4b0,bot:0xc3ced4,fog:[0xbac6cd,16,78],sun:.9,hemi:1.7,sc:0xf0f6ff,hc:0xeaf2f6,cl:0,sea:[0x3a5e70,0x5b8596,0x93b4bd]},
 fog2:{top:0x7d93a6,bot:0xc6d4dc,fog:[0xb9c8d1,60,210],sun:1.3,hemi:1.65,sc:0xf0f6ff,hc:0xeaf2f6,cl:.2,sea:[0x1f5672,0x3f88a0,0x86bcc6]},
 power:{top:0x141c3c,bot:0x5a7aa8,fog:[0x5a7aa8,90,330],sun:1.2,hemi:1.35,sc:0xbfe8ff,hc:0xbfd4ff,cl:.3,sea:[0x0b2c50,0x1c5c88,0x55b0c8]},
 gold:{top:0x5a7fd0,bot:0xffd6a0,fog:[0xf6cfa4,100,460],sun:2.4,hemi:1.6,sc:0xffdca8,hc:0xfff0e0,cl:1,sea:[0x1c5f8e,0x3a9cb4,0x8fd6cf]}};
const SUN=V(.35,.62,.75).normalize();
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);skyU.cl.value=e.cl;S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.color.set(e.sc);hemi.color.set(e.hc);wU.deep.value.set(e.sea[0]);wU.mid.value.set(e.sea[1]);wU.lite.value.set(e.sea[2]);wU.fogC.value.set(e.fog[0]);
 for(const c of['deep','mid','lite','fogC'])wU[c].value.convertLinearToSRGB().convertSRGBToLinear();wU.fogN.value=e.fog[1];wU.fogF.value=e.fog[2];wU.sun.value.copy(SUN);wU.sunC.value.set(e.sc)}

// ---------- кадры ----------
const SH=[];const sh=(a,b,o)=>{if(b>a+.03)SH.push(Object.assign({a,b,az:[0,0],el:[5,5]},o))};
const NOW=T.UP+1.35;
sh(0,T.NUZ-.15,{set:'city',sea:1,env:'doom',p:[[0,4.6,2],[0,4.0,3]],w:[10.5,8.6],az:[5,-3],el:[1.5,2],shk:.02});
sh(T.NUZ-.15,T.NET-.1,{set:'beach',sea:1,env:'day',p:[[-.2,1.9,-1.4],[-.2,1.8,-1.2]],w:[7.4,6.6],az:[-10,-2],el:[4,4]});
sh(T.NET-.1,T.VOT-.08,{set:'beach',sea:1,env:'day',p:[[1.0,1.55,-.3],[1.05,1.5,-.2]],w:[4.6,3.7],az:[4,8],el:[2,2]});
sh(T.VOT-.08,T.STO-.1,{set:'deep',ship:1,env:'deep',p:[[17,2.4,0],[15,3.2,0]],w:[12,19],az:[64,52],el:[1,5]});
sh(T.STO-.1,T.RAZ-.1,{set:'deep',ship:1,env:'deep',p:[[12,4.6,0],[3,4.8,0]],w:[14,16],az:[34,22],el:[8,9]});
sh(T.RAZ-.1,T.UP-.1,{set:'deep',ship:1,env:'deep',p:[[0,1.6,0],[0,1.8,0]],w:[12,17],az:[-16,10],el:[6,8]});
sh(T.UP-.1,NOW,{sea:1,ship:1,env:'day',p:[[13,3.5,0],[13,6.5,0]],w:[17,20],az:[56,50],el:[3,4],shk:.03});
sh(NOW,T.NO-.1,{sea:1,ship:1,env:'day',p:[[1,6.5,0],[1,7.5,0]],w:[27,33],az:[34,24],el:[9,12]});
sh(T.NO-.1,T.STAV-.1,{sea:1,ship:1,env:'day',p:[[.6,3.6,2],[.6,3.8,2]],w:[10.5,9.5],az:[10,6],el:[6,6]});
sh(T.STAV-.1,T.TEP-.1,{sea:1,ship:1,env:'day',p:[[0,2.8,2],[0,2.4,2]],w:[12.5,9.5],az:[-12,8],el:[8,6]});
sh(T.TEP-.1,T.LAZ-.3,{sea:1,ship:1,env:'day',p:[[1,4,0],[1,4.5,0]],w:[25,30],az:[20,32],el:[7,9]});
sh(T.LAZ-.3,T.ROB-.08,{sea:1,ship:1,env:'day',p:[[-13,4.8,1],[1,4.8,1]],w:[13,14.5],az:[20,26],el:[6,8]});
sh(T.ROB-.08,T.UG-.3,{sea:1,ship:1,env:'day',p:[[9,4.8,0],[12,5.2,0]],w:[17,20],az:[38,54],el:[6,5]});
sh(T.UG-.3,T.PERV-.1,{set:'r1',env:'dark',p:[[.2,1.5,.2],[.3,1.5,.2]],w:[5.6,4.9],az:[-8,2],el:[6,6]});
sh(T.PERV-.1,T.MAL-.1,{set:'r1',env:'dark',p:[[0,1.9,0],[0,5.0,0]],w:[6.4,8.6],az:[6,-4],el:[4,10]});
sh(T.MAL-.1,T.VTOR-.25,{set:'r1',env:'dark',p:[[0,5.0,0],[0,4.9,0]],w:[8.6,7.6],az:[-6,6],el:[14,8]});
sh(T.VTOR-.25,T.VYD-.05,{set:'r2',env:'inn',p:[[-1.5,2.0,0],[-.7,7.6,0]],w:[5.2,6.4],az:[-10,2],el:[5,3]});
sh(T.VYD-.05,T.CHI-.05,{set:'r2',env:'inn',p:[[.6,9.8,0],[1.3,8.0,0]],w:[5.8,5.6],az:[4,8],el:[2,4]});
sh(T.CHI-.05,T.TRET-.25,{set:'r2',env:'inn',p:[[1.6,2.0,0],[1.5,1.6,0]],w:[5.0,4.3],az:[8,-2],el:[4,5]});
sh(T.TRET-.25,T.KLU-.1,{set:'r3',env:'inn',p:[[0,2.2,0],[0,10.5,0]],w:[7.4,8.4],az:[-10,8],el:[6,6]});
sh(T.KLU-.1,T.PSH-.06,{set:'r3',env:'inn',p:[[.15,9.2,0],[.1,9.2,0]],w:[3.4,2.9],az:[-6,-2],el:[4,4]});
sh(T.PSH-.06,T.RYB-.06,{set:'r3',env:'inn',p:[[0,11.7,0],[0,11.9,0]],w:[5.0,4.6],az:[8,2],el:[5,5]});
sh(T.RYB-.06,T.CHET-.25,{set:'r3',env:'inn',p:[[0,14.5,0],[0,14.7,0]],w:[5.2,5.8],az:[-6,4],el:[5,4]});
sh(T.CHET-.25,T.VN-.2,{sea:1,ship:1,dome:1,env:'storm',p:[[3,6.4,0],[2,6.4,0]],w:[20,27],az:[54,42],el:[7,9]});
sh(T.VN-.2,T.KINO-.05,{set:'aqua',env:'day',p:[[.6,6.0,-1],[-.5,2.2,0]],w:[6.4,5.2],az:[10,-4],el:[7,7]});
sh(T.KINO-.05,T.KAZH-.12,{set:'cinema',env:'dark',p:[[0,2.3,-1],[0,2.5,-1]],w:[6.0,6.6],az:[-12,8],el:[6,5]});
sh(T.KAZH-.12,T.ZHIR-.05,{set:'gang',env:'day',p:[[-3.0,2.9,-.5],[-1.2,3.2,-.5]],w:[8.6,8.0],az:[14,4],el:[4,4]});
sh(T.ZHIR-.05,T.KOM-.05,{set:'gang',env:'day',p:[[1.2,4.4,-.5],[2.6,4.6,-.5]],w:[8.0,7.4],az:[-8,2],el:[2,3]});
sh(T.KOM-.05,T.KTO-.05,{set:'gang',env:'day',p:[[-5.0,3.6,.6],[-4.8,3.55,.6]],w:[3.2,2.8],az:[8,2],el:[2,2]});
sh(T.KTO-.05,T.SIR-.2,{set:'gang',env:'day',p:[[-4.4,2.5,.6],[-4.4,2.6,.6]],w:[4.2,3.6],az:[-6,4],el:[3,3],shk:.01});
sh(T.SIR-.2,T.VOLN-.2,{set:'city',sea:1,ship:1,env:'storm',p:[[1,5.2,-6],[2,7.6,-9]],w:[19,24],az:[10,18],el:[8,9],shk:.012});
sh(T.VOLN-.2,T.UD-.12,{sea:1,ship:1,env:'storm',p:[[6,7,0],[9,9,0]],w:[27,31],az:[-52,-60],el:[5,3]});
sh(T.UD-.12,T.SKR-.05,{sea:1,ship:1,dome:1,env:'storm',p:[[8,9,0],[8,13,0]],w:[27,31],az:[-62,-70],el:[7,9],shk:.08});
sh(T.SKR-.05,T.DER-.1,{sea:1,ship:1,env:'storm',p:[[0,2,2],[0,2,2]],w:[10.5,8.4],az:[-8,8],el:[4,5],shk:.05,rel:1});
sh(T.DER-.1,T.TISH-.12,{sea:1,ship:1,dome:1,env:'gold',p:[[8,6,0],[7,6.4,0]],w:[19,27],az:[66,54],el:[3,6],rel:1});
sh(T.TISH-.12,T.PRM-.1,{sea:1,ship:1,env:'fog',p:[[15,6.2,0],[16.4,6.0,0]],w:[12,4.6],az:[74,62],el:[4,3],rel:1});
sh(T.PRM-.1,T.ICE-.06,{sea:1,ship:1,env:'fog',p:[[16.9,6.0,0],[16.9,6.1,0]],w:[3.6,2.4],az:[46,58],el:[2,2],rel:1});
sh(T.ICE-.06,T.OP-.06,{sea:1,ship:1,env:'fog2',p:[[38,7.5,0],[44,8.5,0]],w:[24,26],az:[-72,-78],el:[7,7]});
sh(T.OP-.06,T.NE-.1,{sea:1,ship:1,env:'fog2',p:[[16.7,6.05,0],[16.7,6.08,0]],w:[2.0,1.45],az:[78,68],el:[1,1],rel:1});
sh(T.NE-.1,T.VSE-.12,{sea:1,ship:1,env:'fog2',p:[[17.1,5.8,0],[17.1,5.75,0]],w:[3.4,2.9],az:[34,28],el:[8,10],rel:1});
sh(T.VSE-.12,T.BEAM-.1,{sea:1,ship:1,env:'power',p:[[1,9.2,0],[2,10.5,0]],w:[23,27],az:[26,38],el:[6,5]});
sh(T.BEAM-.1,T.CRACK-.02,{sea:1,ship:1,env:'power',p:[[20,9,0],[24,9,0]],w:[30,34],az:[-46,-52],el:[8,8],shk:.05});
sh(T.CRACK-.02,T.LED-.12,{sea:1,ship:1,env:'power',p:[[36,7.5,0],[34,7.5,0]],w:[25,34],az:[-66,-74],el:[8,9],shk:.05});
sh(T.LED-.12,T.VDR-.2,{sea:1,ship:1,env:'gold',p:[[10,7,0],[8,7,0]],w:[24,29],az:[72,62],el:[5,7]});
sh(T.VDR-.2,T.GUD+.05,{sea:1,ship:1,env:'gold',p:[[16.5,6.0,0],[16.5,6.0,.2]],w:[4.0,3.4],az:[58,48],el:[3,3],rel:1});
sh(T.GUD+.05,T.YA-.2,{sea:1,ship:1,ark:1,env:'gold',p:[[5,4.2,5],[13,3.6,7]],w:[14,10.5],az:[46,40],el:[6,5]});
sh(T.YA-.2,TOTAL+1,{sea:1,ship:1,ark:1,env:'gold',p:[[18.8,2.6,9.5],[21.8,2.5,9.5]],w:[4.4,6.4],az:[30,24],el:[4,4]});
const shotAt=t=>SH.find(s=>t>=s.a&&t<s.b)||SH[SH.length-1];
const tw=2*Math.tan(FOV*PI/360)*W/H;
function camFor(t,s){setEnv(s.env);const e0=ENV[s.env];hemi.intensity=e0.hemi*(s.am??1);sunL.intensity=e0.sun*(s.am??1);
 const u=pr(t,s.a,s.b),e=eio(u)*.6+u*.4;const w=lerp(s.w[0],s.w[1],e),d=w/tw,az=lerp(s.az[0],s.az[1],e)*PI/180,el=lerp(s.el[0],s.el[1],e)*PI/180;
 const c=V(lerp(s.p[0][0],s.p[1][0],e),lerp(s.p[0][1],s.p[1][1],e)+.06*w,lerp(s.p[0][2],s.p[1][2],e));if(s.rel){const q=(c.x>6?onBow(c.x,c.y,c.z):V(c.x,c.y+SHIP.position.y,c.z));c.copy(q)}
 cam.position.set(c.x+sin(az)*cos(el)*d,c.y+sin(el)*d,c.z+cos(az)*cos(el)*d);cam.position.x+=.004*w*sin(t*1.3);cam.position.y+=.004*w*sin(t*1.7);
 if(s.sea&&s.set!='beach'){const m=waveH(cam.position.x,cam.position.z,t)+.8;if(cam.position.y<m)cam.position.y=m}
 cam.lookAt(c);const k=(t0,du,a)=>{if(t>=t0&&t<t0+du){const q=(1-pr(t,t0,t0+du))*a*w*.12;cam.position.y+=sin(t*91)*q;cam.position.x+=sin(t*73)*q}};k(T.LIFT,1.2,.12);k(T.SHAR+.1,.4,.12);k(T.ZAB+.35,.3,.12);k(T.MAL+.1,.5,.08);k(T.SHT+.3,.4,.12);k(T.UD,1.3,.2);k(T.NE+.55,.3,.1);k(T.BEAM,.6,.16);k(T.CRACK,1.3,.22);
 if(s.shk){cam.position.x+=s.shk*w*.05*sin(t*67);cam.position.y+=s.shk*w*.05*sin(t*83)}cam.updateMatrixWorld()}

// ---------- позы (система P.r: z — вперёд) ----------
const st=(t,o={})=>Object.assign({hip:.86+.01*sin(t*3),hand:[[-.27,.72,.12+.02*sin(t*2)],[.27,.72,.12]]},o);
const run=(t,o={})=>{const p=t*13;return Object.assign({hip:.84+.04*Math.abs(sin(p)),lean:.28,foot:[[-.11,Math.max(0,.2*sin(p)),.34*cos(p)],[.11,Math.max(0,-.2*sin(p)),-.34*cos(p)]],hand:[[-.27,.95,-.28*cos(p)+.1],[.27,.95,.28*cos(p)+.1]],mouth:.8,brow:1},o)};
const wave2=(t,o={})=>st(t,Object.assign({hand:[[-.42-.08*sin(t*9),1.62,.15],[.42+.08*sin(t*9),1.62,.15]],mouth:.8,brow:.8},o));
const put=(P,x,y,z,ry,sc,p,t)=>{P.r.visible=true;P.r.position.set(x,y,z);P.r.rotation.set(0,ry,0);P.r.scale.setScalar(sc);posePerson(P,p,t)};
const wdT=(g,A,B)=>{g.visible=true;const a=V(...A),b=V(...B);g.position.copy(a);g.quaternion.setFromUnitVectors(UP,b.sub(a).normalize())};
const RT=PI/2,DK=4.93;
const heroBow=(x,ry,p,t,z=0)=>{const q=onBow(x,DK,z);put(HERO,q.x,q.y,q.z,ry,.78,p,t)};
const hammer=(t,ry,x,y,z,sc)=>{const c=(t*2.6)%1,u=c<.6?eio(c/.6):1-eio((c-.6)/.4);const h=[.3,1.05+.55*u,.42-.25*u];put(NB,x,y,z,ry,sc,{hip:.84,lean:.12-.1*u,hand:[[-.2,1.0,.45],h],mouth:.5,brow:.4,hy:0},t);wdT(HAM,h,[h[0]-.02,h[1]+.25*u+.1,h[2]+.5-.45*u])};

const bergX=t=>t<T.BEAM?lerp(82,47,pr(t,T.PRM-.1,T.BEAM)):t<T.LED-.12?lerp(47,40,pr(t,T.BEAM,T.LED)):lerp(30,2,pr(t,T.LED-.12,T.VDR));
const cone1=(a,b,r)=>{cone.visible=true;_v.subVectors(b,a);const L=_v.length();cone.position.copy(a);cone.quaternion.setFromUnitVectors(V(0,-1,0),_v.normalize());cone.scale.set(r,L,r)};

// ---------- update ----------
function update(t){const s=shotAt(t),I=(a,b)=>t>=a&&t<b;pools.forEach(p=>p.begin());
 for(const k in SET)SET[k].visible=s.set==k;SHIP.visible=!!s.ship;water.visible=!!s.sea;DOME.visible=false;wU.dmk.value=0;cone.visible=false;RING.visible=POPC.visible=BIGB.visible=BTN.visible=ARK.visible=false;HERO.r.visible=NB.r.visible=false;EXT.forEach(p=>p.r.visible=false);DR.forEach(g=>g.visible=false);FISH.forEach(g=>g.visible=false);BERG.forEach(g=>g.visible=false);for(const g of[...ELS,...GIS,...PES,...MO])g.visible=false;SHV.visible=HAM.visible=BINO.visible=false;ptL.intensity=0;
 // --- море
 RD=null;wB=0;wA=1;
 if(t<T.NUZ-.15)RD={ax:'z',pos:lerp(-46,-25,pr(t,0,T.NUZ)),H:24+7*pr(t,0,T.NUZ),w:9,dir:1};
 else if(I(T.NUZ-.15,T.VOT-.08)){wB=-.75;wA=.8}else if(I(T.UP-.2,T.NO))wA=1.4;else if(I(T.TEP-.1,T.LAZ-.3))wA=3.3;else if(I(T.CHET-.3,T.VN))wA=1.7;
 else if(I(T.SIR-.2,T.VOLN-.2)){wA=2;wB=lerp(-.2,5.6,ss(t,T.SIR,T.VOLN-.2))}
 else if(I(T.VOLN-.2,T.TISH-.12)){wA=2.4;const p=t<T.UD?lerp(92,30,eio(pr(t,T.VOLN-.2,T.UD))*.4+.6*pr(t,T.VOLN-.2,T.UD)):t<T.SKR-.05?lerp(30,9,pr(t,T.UD,T.SKR)):t<T.DER-.1?300:lerp(-22,-60,pr(t,T.DER-.1,T.TISH));RD={ax:'x',pos:p,H:19,w:11,dir:-1}}
 else if(I(T.TISH-.12,T.VSE))wA=.5;else if(t>T.VSE)wA=.9;
 // --- корабль
 shU.uF.value=t<T.LAZ-.3?-30:t<T.ROB-.08?lerp(-21.5,5,pr(t,T.LAZ-.1,T.ROB)):t<T.UG?lerp(3,24,pr(t,T.ROB-.08,T.UG-.7)):40;gap=0;hingeK=1;
 const lit=[T.TERM,T.VYD,T.KLU,T.SHT];
 if(s.ship){let o={};
  if(s.set=='deep'){gap=5.5;hingeK=0;o={flat:1,y:-.9,rz:.0,b0:.07,b1:-.05,rx:.05}}
  else if(t<T.NO-.1){gap=5.5;hingeK=0;const u=eo(pr(t,T.LIFT-.25,NOW+.1));o={flat:1,y:lerp(-17,.6,u)+.25*sin(t*2),b0:-.10*(1-u),b1:.24*(1-pr(t,T.LIFT,NOW+1.2)),rx:.03*sin(t*3)}}
  else if(t<T.TEP-.1){gap=lerp(5.5,0,ss(t,T.NO+.9,T.SHAR-.1));hingeK=eback(pr(t,T.SHAR-.15,T.SHAR+.35));o={k:.4}}
  else if(t<T.LAZ-.3)o={k:1.5};else if(s.set=='city')o={z:-25,x:4,k:.4};
  else if(RD)o={k:1.0,fl:t<T.SKR-.05?.8:.92,b1:t<T.SKR-.05?.16*bump(t,T.UD-.1,T.SKR):t<T.DER-.1?.2*Math.min(1,eo(pr(t,T.SKR-.05,T.SKR+.5)))+.012*sin(t*43):0,b0:I(T.SKR-.05,T.DER-.1)?-.2*eo(pr(t,T.SKR-.05,T.SKR+.5))+.012*sin(t*37):0};
  else o={k:.7};
  poseShip(t,o);
  fRing.forEach((f,i)=>{let k=pr(t,lit[i],lit[i]+.3)*.8;let b=1;if(I(T.VSE-.12,T.LED-.12)){const q=pr(t,T.VSE+i*.26,T.VSE+.2+i*.26);k=.25+q*1.5;b=.3+.9*q}f.g.visible=t>T.UG&&(k>.01);f.m.color.set(FCOL[i]).multiplyScalar(b);f.gl.scale.set(1.5*k,1.3*k,1.3*k)});
  wU.el.value[0].set(SHIP.position.x,SHIP.position.z,t<T.NO?.01:21,3.2);wU.ey.value[0].set(1,0);
  if(s.sea&&t>T.NO&&!RD&&s.set!='city')for(let i=0;i<40;i++){const k=(t*.6+hash(i))%1,sd=i%2?1:-1,x=20-k*40;const z=sd*(3.3*shp(cl(x/20,-1,1))+.3+1.6*k*hash(i+4));puff(x,waveH(x,z,t)+.1,z,.5*(1-k)*(.5+hash(i+9)))}
 }else wU.el.value[0].set(1e5,0,1,1);
 if(s.dome||(I(T.SKR-.05,T.DER)&&0)){DOME.visible=true;DOME.position.set(0,SHIP.position.y+1.2,0);DOME.scale.set(24,13.2,8.4);dmU.t.value=t;dmU.k.value=t<T.VN?1.05*eo(pr(t,T.CHET+.35,T.SHT+.25)):1.05;dmU.hit.value=Math.max(bump(t,T.SHT+.3,T.SHT+.8),bump(t,T.UD-.05,T.SKR+.3),.35*bump(t,T.DER-.2,T.DER+.8));if(dmU.k.value>.5){wU.dmk.value=1;wU.dmc.value.copy(DOME.position);wU.dms.value.set(23.8,13,8.3)}}
 // === сцены ===
 if(t<T.NUZ-.15){CARS.forEach((c,i)=>{c.position.x=(i%2?1:-1)*(((i*7+t*9)%44)-22);c.rotation.y=i%2?0:PI;c.position.y=.72});put(HERO,-.5+.4*sin(t*1.4),.65,lerp(8.5,14.2,pr(t,0,T.NUZ)),.05*sin(t*3),.92,run(t,{hy:.0}),t);EXT.forEach((p,i)=>put(p,[-2.0,1.4,2.5][i],.65,lerp([6.5,7.4,5][i],[12.2,12.9,10.6][i],pr(t,0,T.NUZ)),.1*(i-1),.85,run(t+i*.21,{hand:[[-.3,1.6,.2],[.3,1.6,.2]]}),t));
  for(let i=0;i<120;i++){const x=(hash(i)-.5)*90,k=(t*.9+hash(i+7))%1;const z=RD.pos+3+4*k;spt(x,waveH(x,z-3,t)-2.5*k*k+.3,z-2,(.18+.32*hash(i+3))*(1-k*.6),0xffffff)}
  BLD.forEach((b,i)=>b.rotation.z=.012*sin(t*30+i)*pr(t,.8,2))}
 if(s.set=='beach'){ARK.visible=true;ARK.position.set(-1.0,.62,-2.2);ARK.rotation.set(0,.12,.02*sin(t*2.6*PI*2));ARK.scale.setScalar(1);hammer(t,PI-.35,-1.9,.02,-.25,1);if(t>T.NET-.2)put(NB,-.75,.02,-.5,.55,1,st(t,{hand:[[-.3,.95,.2],[.34,.98,.22]],mouth:.2,brow:t>T.NET+.4?-1:.8,hy:.25,hr:.1}),t),HAM.visible=true,wdT(HAM,[.34,.98,.22],[.5,1.5,.4]);
  const no=t>T.NET-.1;put(HERO,no?1.65:lerp(3.0,1.75,pr(t,T.NUZ-.15,T.NET-.5)),.02,.1,no?-.25:-1.3,1,no?st(t,{hand:[[-.42+.3*sin(t*11),1.18,.38],[.42-.3*sin(t*11),1.18,.38]],hy:.45*sin(t*9),brow:-.9,mouth:.5}):run(t,{hand:[[-.3,1.5,.25],[.3,1.5,.25]]}),t);
  spk(t,T.NUZ+.2,-1.75,1.25,-.9,12,1.6,.35);spk(t,T.NUZ+.6,-1.75,1.25,-.9,12,1.6,.35)}
 if(s.set=='deep'){const u=pr(t,T.VOT-.1,T.UP);const a=t<T.STO-.1?V(lerp(27,24,u*3),lerp(4.6,6.2,u*3),4.8):t<T.RAZ-.1?V(lerp(17,6,pr(t,T.STO,T.RAZ)),7.6,8.0):V(lerp(-3.4,2.6,pr(t,T.RAZ,T.UP)),5.2,7.2);SUB.position.copy(a);SUB.position.y+=.15*sin(t*2);SUB.scale.setScalar(t<T.STO-.1?1.15:.85);SUB.rotation.set(0,t<T.STO-.1?PI-.5:t<T.RAZ-.1?PI-.75:t<T.RAZ+3?1.15:0,-.18);
  const sc=SUB.scale.x;const p0=SUB.localToWorld(V(1.2,-.65,0));const tg=t<T.STO-.1?V(16,2.5,0):t<T.RAZ-.1?V(a.x-5,3.4,1):V(0,1.2,0);cone1(p0,tg,3.0);ptL.intensity=62;ptL.color.set(0xdff6ff);ptL.distance=34;ptL.position.copy(p0).lerp(tg,.45);const q=SUB.localToWorld(V(.75,-.75,0));put(HERO,q.x,q.y,q.z,SUB.rotation.y+PI/2-.5,.72*sc,st(t,{hand:[[-.3,1.1,.35],[.3,1.1,.35]],mouth:t>T.RAZ?.8:.5,brow:1,hip:.5,foot:[[-.12,.1,.3],[.12,.1,.3]]}),t);
  for(let i=0;i<90;i++){const k=(t*.08+hash(i))%1;spt((hash(i+20)-.5)*46+8,-3+20*k,(hash(i+60)-.5)*26+3,.035+.03*hash(i),0x9fd8e8)}for(let i=0;i<14;i++){const k=(t*.8+i/14)%1;sf(SUB.position.x-1.5*sc*cos(SUB.rotation.y),SUB.position.y+3*k,SUB.position.z+1.5*sc*sin(SUB.rotation.y)+.2*sin(i*3+t*4),.1+.12*k,0xd8f6ff)}
  FISH.slice(0,7).forEach((g,i)=>{g.visible=true;const x=((i*5.3-t*1.6)%34+34)%34-12;g.position.set(x,2+4*hash(i+2)+.3*sin(t*2+i),3.6+2*hash(i));g.rotation.set(0,PI+.2*sin(t*8+i),0);g.scale.setScalar(1.2)})}
 if(I(T.UP-.1,T.NO-.1)){const Y=SHIP.position.y;const xs=[-15,-9,-3.6,3.6,9,15];xs.forEach((x,i)=>{for(const sd of[-1,1]){const k=i*2+(sd>0?1:0);if(k>=10&&0)continue;const h=x<0?0:1;const p=HV[h].localToWorld(V(x+(x<0?0:0),4.7,sd*2.9));const dy=p.y+8.5;if(k<10){dron(k,p.x,Math.max(dy,9),p.z+sd*1.2,.2*i,2.1,t);seg(lines,V(p.x,Math.max(dy,9)-.4,p.z+sd*1.2),p,.09,0x2c333c)}}});
  splash(t,T.LIFT-.05,17,0,0,120,11,1.7,.62);splash(t,T.LIFT+.25,9,0,2,100,9,1.7,.55);splash(t,T.LIFT+.6,-8,0,2,110,9,1.8,.55);
  for(let i=0;i<150;i++){const h=i%2,x=(h?1:-1)*(1.5+17.5*hash(i));const sd=hash(i+3)>.5?1:-1;const b=HV[h].localToWorld(V(x,.8+3.2*hash(i+8),sd*3.1*shp(x/20)));const k=(t*1.5+hash(i+5))%1;const f=1-pr(t,NOW+.6,T.NO+.5);if(b.y>0)puff(b.x,Math.max(0,b.y*(1-k*k)),b.z+sd*.5*k,(.12+.16*hash(i+2))*f*(1-.3*k),i%3?0xd9f3fb:0xffffff)}
  for(let i=0;i<60;i++){const x=(hash(i)-.5)*42,z=(i%2?1:-1)*(3.4+2*hash(i+4));const k=(t*1.3+hash(i+1))%1;puff(x,.2+1.2*sin(k*PI),z,(.5+.8*hash(i+6))*(1-k)*pr(Y,-13,-3))}}
 if(I(T.NO-.1,T.TEP-.1)){dron(0,2.6,5.6,8.0,0,1.5,t);const g=DR[0];put(HERO,2.6,g.position.y+.42,8.0,t<T.STAV-.1?.1:-.6,1.15,t<T.STAV-.1?st(t,{hand:[[-.45+.35*sin(t*11),1.25,.4],[.45-.35*sin(t*11),1.25,.4]],hy:.4*sin(t*9),mouth:.8,brow:-.8}):st(t,{hand:[[-.3,.9,.2],[-.35,1.45,.5]],mouth:.7,brow:.6}),t);
  if(t<T.STAV-.05){dron(1,-.4,6.4,4.4,.3,1.3,t);const p=V(-.4,5.8,4.0);for(let i=0;i<3;i++)spk(t,T.NO+i*.35,0,4.5,3.4,16,2.2,.35)}
  else{dron(1,-4,7.6,3.5,.3,1.5,t);dron(2,4,7.9,3.5,-.3,1.5,t);const kk=1-pr(t,T.SHAR-.15,T.SHAR+.1);if(kk>0){hingeK=1;const y=PY+9*eio(kk);HNG.visible=true;HNG.scale.setScalar(1);HNG.position.y=y;gears.forEach(g=>g.rotation.y=kk*3);bell.forEach(b=>b.visible=kk<.02);seg(lines,V(-4,7.5,3.5),V(-1,y+1.6,3.5),.06,0x2c333c);seg(lines,V(4,7.7,3.5),V(1,y+1.6,3.5),.06,0x2c333c)}else{HNG.position.y=PY;bell.forEach(b=>b.visible=true);}
   spk(t,T.SHAR+.1,0,1.6,4.2,60,7,.7,0x7ff4ff,.11);for(let i=0;i<16;i++){const a=i/16*PI*2+t*3;spt(2.6*cos(a),PY+2.6*sin(a),3.9,.09*pr(t,T.SHAR+.1,T.SHAR+.4),0x7ff4ff)}}}
 else{HNG.position.y=PY;bell.forEach(b=>b.visible=true)}
 if(I(T.TEP-.1,T.LAZ-.3)){dron(0,3,12.5,3,.4,1.6,t);put(HERO,3,DR[0].position.y+.45,3,.6,1.2,wave2(t),t);dron(1,-9,13,-3,.8,1.5,t);
  for(let i=0;i<50;i++){const k=(t*.9+hash(i))%1;const h=onBow(20.4,1,0);puff(h.x-4*k,waveH(h.x,0,t)+4*sin(k*PI)*hash(i+2),(i%2?1:-1)*(1+4*k*hash(i+7)),(.4+.7*hash(i+5))*(1-k))}}
 if(I(T.LAZ-.3,T.UG-.3)){const f=shU.uF.value;for(let i=0;i<4;i++){const x=f+[-2.6,.5,2.4,-.6][i],y=[8.8,10.2,8.2,3.2][i],z=[7,5.6,6.6,9.4][i];dron(i,x,y,z,.2,1.25,t);const e=V(f+.1,.4+4.6*(.5+.5*sin(t*(9+i*2)+i*1.7)),3.1*shp(cl(f/20,-1,1))+.15);if(f<20.5){seg(lines,V(x,y-.35,z),e,.055,0xffffff);seg(beams,V(x,y-.35,z),e,.17,0xff3b1f);for(let k=0;k<9;k++){const u=(t*3+k/9+i*.3)%1,a=hash(k+i*9)*PI*2;spt(e.x+cos(a)*1.7*u,e.y+1.6*sin(a)*u-2*u*u,e.z+1.5*u,.1*(1-u),k%2?0xffd24a:0xff8a2a)}}}
  for(let i=0;i<26;i++){const k=(t*.9+hash(i+2))%1;puff(f-1-1.5*k,2+5*hash(i)+3*k,3.4+k,.5*hash(i+4)*(1-k),0xb06a48)}
  if(t>T.ROB-.1)for(let i=0;i<14;i++){const t0=T.ROB-.1+i*.11,u=pr(t,t0,t0+.45);if(u>0&&u<1){const X=5+i*.95;const a=V(X+5,13-i*.2,12),b=V(X,1+3*hash(i),3.25*shp(X/20));grit.put(a.lerp(b,eio(u)),_q.setFromEuler(_e.set(4*(1-u),3*(1-u),0)),_s.set(1.0,.75,.14),0xc7d4e0)}spk(t,t0+.44,5+i*.95,1+3*hash(i),3.3*shp((5+i*.95)/20)+.2,8,2.4,.3)}
  dron(5,lerp(f+4,f-3,.2),7.0,8.4,-.3,1.5,t);const g=DR[5];put(HERO,g.position.x,g.position.y+.42,g.position.z,-.3,1.15,st(t,{hand:[[-.3,.9,.25],[.4+.1*sin(t*6),1.55,.35]],mouth:.7,brow:.5}),t)}
 // --- реактор
 if(s.set=='r1'){const bye=ei(pr(t,T.ZAB+.3,T.PERV));FURN.visible=t<T.PERV;FURN.position.y=-6*bye;FURN.rotation.z=-.3*bye;const k1=pr(t,T.TERM-.45,T.MAL-.1);const on=t>T.MAL-.02;TOK.visible=t>T.PERV-.1;COI.forEach((g,i)=>{const u=eback(pr(t,T.PERV+.1+i*.075,T.PERV+.5+i*.075));g.visible=u>.02;g.position.y=(1-u)*9;g.rotation.y=i/14*PI*2+(1-u)*2});
  const fl=1+.05*sin(t*31);const pk=pr(t,T.TERM+.15,T.MAL-.1);PLAS.visible=PLH.visible=pk>0;PLAS.scale.setScalar(.6+.4*pk);PLAS.scale.z=.5+.5*pk*fl;const su=on?eback(pr(t,T.MAL,T.MAL+.45)):0;SUNB.visible=su>.01;SUNB.scale.setScalar(1.25*su*fl);SUNH.forEach((m,i)=>{m.visible=su>.01;m.scale.setScalar([1.7,2.3][i]*su*(1+.06*sin(t*19+i)))});
  ptL.color.set(0xffb45a);ptL.distance=26;ptL.position.set(0,t<T.PERV-.1?1.2:5.2,1.6);ptL.intensity=t<T.PERV-.1?26*(1-bye):34*pk+42*su;
  if(pk>0)for(let i=0;i<50;i++){const a=i/50*PI*2+t*7,r=2.15+.35*sin(i*5+t*9);sf(r*cos(a),5.4+.3*cos(i*5+t*9),-.3+r*sin(a),.13,i%2?0xffffff:0xffd24a)}
  if(on)for(let i=0;i<34;i++){const a=hash(i)*PI*2,k=(t*.9+hash(i+9))%1;spt((1.3+1.8*k)*cos(a)*cos(i),7.5+(1.3+1.8*k)*sin(i*1.7),-.3+(1+1.8*k)*sin(a)*cos(i),.07*(1-k),0xfff0a0)}
  if(on)for(const [x,z] of CAB)for(let k=0;k<7;k++){const y=7+((t*9+k*2.4)%17);spt(x,y,z+.2,.16,0xffd24a)}
  if(t<T.ZAB-.05){const c=((t-T.UG)*1.9+.2)%1,u=c<.5?eio(c/.5):1-eio((c-.5)/.5);const A=[-.2,1.1,.2],B=[.35,.35+.5*u,.45+.35*u];wdT(SHV,A,[B[0],B[1],B[2]+.3]);put(HERO,-.65,0,.5,1.15,1,{hip:.76,lean:.3,foot:[[-.2,0,-.1],[.2,0,.2]],hand:[A,[.1,.75+.2*u,.4+.1*u]],mouth:.4,brow:-1,hy:-.5},t)}
  else if(t<T.PERV-.1){const u=pr(t,T.ZAB-.05,T.ZAB+.4);put(HERO,.0,0,.7,lerp(1.15,1.0,u),1,{hip:.86,lean:-.15*sin(u*PI),foot:[[-.12,0,-.05],[.12,.75*sin(cl(u*1.3)*PI),.1+.6*sin(cl(u*1.3)*PI)]],hand:[[-.5,1.1,.1],[.5,1.2,.1]],mouth:.9,brow:-.6,hy:-.45},t);burst(t,T.ZAB+.3,1.0,.9,.4,34,0x1c1a20,3.4,.9,.13)}
  else put(HERO,-1.9,0,1.25,on?.35:.6,1,on?st(t,{hand:[[-.34,1.62,.15],[.36,1.66,.18]],mouth:1,brow:.8,hp:-.15}):st(t,{hand:[[-.28,1.0,.4],[.3,1.3,.45]],hp:-.35,mouth:.5,brow:.6}),t)}
 // --- вода
 if(s.set=='r2'){PIS.forEach((g,i)=>g.position.y=3.5+.55*sin(t*8+i*PI));FLY.rotation.z=-t*8;for(let i=0;i<46;i++){const k=(t*1.3+i/46)%1;const y=1.8+k*7.4;sf(PXL+.18*sin(i*2.1+t*3),y,.1+.14*cos(i*1.7),.24,i%3?0x3f9a7c:0x9fdcc4)}for(let i=0;i<40;i++){const k=(t*1.5+i/40)%1;sf(2.5+.16*sin(i*2.1),9.4-k*6.2,.1,.24,i%3?0x4fc3ff:0xd8f6ff)}for(let i=0;i<20;i++)spt(-2.1+1.1*sin(i*3+t),.3+((t*1.4+hash(i))%1)*1.8,.4*cos(i*2)+.2,.05,0xcff0e0);
  FILT.forEach((g,i)=>g.rotation.set(0,t*3,0));FISH.slice(0,3).forEach((g,i)=>{const k=pr(t,T.VTOR-.1+i*.25,T.VYD+.1+i*.25);g.visible=k>0&&k<1;g.position.set(PXL,1.8+7.6*k,.3);g.rotation.set(0,.4*sin(t*20),PI/2);g.scale.setScalar(1.15)});
  const f=pr(t,T.CHI-.6,T.TRET-.2);TANK.scale.set(1.24,.25+1.9*f,1.24);TANK.position.y=.05+(.25+1.9*f)/2;for(let i=0;i<20;i++){const k=(t*2.4+i/20)%1;const y=2.8-k*(2.6-1.9*f);sf(2.3+.08*sin(i),y,.1,.2,0xbdeeff)}
  SALT.scale.set(.9*pr(t,T.VTOR,T.CHI)+.2,1.2*pr(t,T.VTOR,T.CHI)+.1,.7);SALT.position.set(.1,0,-1.7);
  if(t<T.CHI-.05)put(HERO,1.2,0,.9,-1.0,1,st(t,{hand:[[-.35,1.15,.4],[.2,1.2+.12*sin(t*9),.45]],mouth:.4,brow:.3}),t);
  else{const g=pr(t,T.CHI+.2,T.CHI+.6);const h=[.02,lerp(1.05,1.42,g),.32];put(HERO,.35,0,1.0,.3,1,st(t,{hand:[[-.42,lerp(1,1.6,pr(t,T.CHI+.9,T.CHI+1.2)),.15],h],hp:-.25*g*(1-pr(t,T.CHI+.9,T.CHI+1.2)),mouth:.7,brow:.9}),t);const w=HERO.r.localToWorld(V(h[0],h[1]+.05,h[2]+.08));puff(w.x,w.y,w.z,.075,0x7fd6ff);puff(w.x,w.y+.08,w.z,.07,0xe8fbff);splash(t,T.CHI+1.0,2.1,2.2,-.2,46,3.2,1.0,.24)}}
 // --- ферма
 if(s.set=='r3'){const y=t<T.KLU?lerp(.15,8.1,ss(t,T.TRET-.1,T.KLU)):t<T.PSH-.06?8.1:t<T.RYB-.06?lerp(9.4,10.8,eo(pr(t,T.PSH-.06,T.PSH+.4))):lerp(12.2,13.5,eo(pr(t,T.RYB-.06,T.RYB+.4)));LIFT.position.y=y;ptL.color.set(0xff9ade);ptL.intensity=9;ptL.distance=16;ptL.position.set(0,y+2.2,2.6);
  let p;if(t<T.KLU-.1)p=st(t,{hand:[[-.4,1.0,.25],[.42,1.55+.06*sin(t*8),.3]],hp:-.2,mouth:.8,brow:.8});
  else if(t<T.PSH-.06){const g=pr(t,T.KLU+.25,T.KLU+.5);p=st(t,{hand:[[-.12,lerp(.95,1.1,g),.4],[.12,lerp(.95,1.1,g),.4]],mouth:g>.5?.3+.7*Math.abs(sin(t*14)):1,brow:.9});BIGB.visible=true;}
  else if(t<T.RYB-.06)p=st(t,{hand:[[-.62,1.25,.2],[.62,1.25,.2]],mouth:.6,brow:.5,hy:.4*sin(t*4)});else p=st(t,{hand:[[-.3,1.35,.5],[.3,1.35,.5]],mouth:1,brow:1,hip:.82});
  put(HERO,0,y,.45,t<T.KLU-.1?.35*sin(t*2):0,1,p,t);if(BIGB.visible){BIGB.position.set(0,y+lerp(1.02,1.16,pr(t,T.KLU+.25,T.KLU+.5)),.45+.5);BIGB.scale.setScalar(.85);burst(t,T.KLU+.5,0,y+1.4,1.1,12,0xe2303a,1.2,.6,.05)}
  FISH.forEach((g,i)=>{const lv=[2,5,8][i%3];const a=.35+((t*.35+i*.23)%1)*2.4,r=2.1+1.1*hash(i);g.visible=true;g.position.set(r*cos(a),lv*LV+.5+.6*hash(i+3),-r*sin(a));g.rotation.set(0,a+PI/2,0);g.scale.setScalar(1.15);});
  if(t>T.RYB-.06){const u=pr(t,T.RYB,T.RYB+1.0);const g=FISH[1];if(u<1){g.position.set(lerp(-1.4,1.4,u),14.6+1.4*sin(u*PI),.75);g.rotation.set(0,0,1.1-2.2*u);g.scale.setScalar(1.9)}splash(t,T.RYB-.02,-1.4,14.5,.5,16,2,.6,.12);splash(t,T.RYB+.95,1.4,14.5,.5,20,2,.6,.12)}
  for(let i=0;i<4;i++)dron(i,(i%2?1:-1)*(2.3+.4*sin(t*1.5+i)),y+1.9+.8*i-1.2,.9+.3*sin(t+i),i,.42,t)}
 // --- щит
 if(I(T.CHET-.25,T.VN-.2)){const a=fTop(3),k=pr(t,T.CHET+.1,T.CHET+.4)*(1-pr(t,T.SHT+.4,T.SHT+.9));const top=V(0,DOME.position.y+13.2,0);if(k>0){seg(lines,a,top,.22*k,0xffffff);seg(beams,a,top,.7*k,0x5dffb4)}
  for(const t0 of[T.SHT+.3,T.SHT+.75]){if(I(t0,t0+.22)){let p=V(9,40,2);const e=V(5,SHIP.position.y+13.9,1);for(let i=1;i<=7;i++){const q=p.clone().lerp(e,i/7);if(i<7)q.add(V((hash(i+Math.floor(t*20))-.5)*5,0,0));seg(lines,p,q,.2,0xffffff);seg(beams,p,q,.6,0x9fd8ff);p=q}spk(t,t0,5,SHIP.position.y+13.9,1,40,8,.5,0xbff4ff,.2)}}
  for(let i=0;i<150;i++){const k=(t*2.2+hash(i))%1;const x=(hash(i+3)-.5)*50+3,z=(hash(i+5)-.5)*30+4,y=30-32*k;if(dmU.k.value>.5&&((x/24)**2+(z/8.4)**2)<1&&y<14)continue;seg(lines,V(x,y,z),V(x-.25,y+1.5,z),.022,0xbcd4e4)}
  const q=onBow(16.2,DK,0);put(HERO,q.x,q.y,q.z,.9,1.0,wave2(t),t)}
 // --- аквапарк, кино
 if(s.set=='aqua'){const u=pr(t,T.VN-.2,T.KINO-.35);const f=.27+.73*(eio(u)*.4+u*.6);RING.visible=true;let p,q=new THREE.Quaternion(),ry;if(u<1){const c=slC.getPointAt(Math.min(1,f)),g=slC.getTangentAt(Math.min(1,f));p=c.clone().add(V(0,-.08,0));ry=Math.atan2(g.x,g.z)}else{p=V(-1.2,.5+.06*sin(t*7),1.0);ry=.4}RING.position.copy(p);RING.rotation.set(PI/2,0,0);
  put(HERO,p.x,p.y-.1,p.z,ry,.92,{hip:.12,lean:-.28,foot:[[-.16,.32,.72],[.16,.32,.72]],hand:[[-.5,1.0+.1*sin(t*12),0],[.5,1.0-.1*sin(t*12),0]],mouth:1,brow:1},t);splash(t,T.KINO-.36,-.9,.3,.8,80,4.4,1.0,.14);for(let i=0;i<30;i++){const k=(t*1.2+i/30)%1;const c=slC.getPointAt(k);puff(c.x+.2*sin(i*3),c.y-.28,c.z+.2*cos(i*5),.14,i%2?0xbfefff:0xffffff)}
  EXT.forEach((e,i)=>put(e,[-3.2,1.2,-2.6][i],-.55,[1.2,2.0,2.7][i],[.8,-.6,2.6][i],.92,wave2(t+i),t));for(let i=0;i<14;i++)puff(-1+3*cos(i*.45)*.9,.3,1.3+2.1*sin(i*.45)*.9,.05+.04*sin(t*5+i))}
 if(s.set=='cinema'){const u=pr(t,T.KINO-.1,T.KAZH);HOL.position.set(lerp(-1.6,1.1,u),3.7+.25*sin(t*2.4),.4);HOL.rotation.set(0,-.35+.2*sin(t*1.5),.12*cos(t*2.4));HOL.scale.setScalar(1.1);HOL.tl.rotation.z=.35*sin(t*4);HOL.fl.forEach((f,i)=>f.rotation.x=(i?-1:1)*.4*sin(t*4));ptL.color.set(0x5fe9ff);ptL.intensity=4;ptL.distance=16;ptL.position.set(HOL.position.x,3.0,1.6);
  for(let i=0;i<26;i++){const k=(t*.5+hash(i))%1;spt((hash(i+4)-.5)*6,1.6+3.6*k,(hash(i+6)-.5)*3,.03,0x9ff4ff)}
  const sit=(P,i,r,o)=>put(P,(i-3)*1.05,.45*(2-r)-.42,-2.2+r*1.6,0,1,Object.assign({hip:.95,lean:-.08,foot:[[-.13,.48,.55],[.13,.48,.55]],hand:[[-.3,.95,.35],[.3,.95,.35]],hp:-.4,mouth:.8,brow:1},o),t);sit(HERO,3,2,{hand:[[-.1,1.12,.36],[.12,1.12+.2*Math.abs(sin(t*6)),.36]],hy:lerp(-.4,.4,u)});sit(EXT[0],1,1,{});sit(EXT[1],2,2,{hy:.2,hand:[[-.3,1.6,.2],[.3,1.6,.2]]});sit(EXT[2],4,1,{});sit(NB,4,2,{hy:-.2});POPC.visible=true;POPC.position.copy(HERO.r.localToWorld(V(0,1.02,.42)))}
 // --- трап
 if(s.set=='gang'){const v=1.25,t0=T.KAZH;const put2=(g,x,z,f)=>{g.visible=true;const y=x>4.9?2.82:rampY(x);g.position.set(x,y,z);g.rotation.set(0,z>-.9?.06:-.06,x>4.9?0:.2)};
  if(t<T.KOM-.05){ELS.forEach((g,i)=>{const x=-2.4-i*2.9+(t-T.KAZH)*1.9;put2(g,x,-1.0+.0*i,0);poseEle(g,t,i*1.7,pr(t,T.SLON-.1,T.SLON+.3)*(i?.4:1))});GIS.forEach((g,i)=>{const x=-.7-i*2.5+(t-T.ZHIR)*2.4;g.visible=t>T.ZHIR-.06;if(g.visible){put2(g,x,-1.0,0);poseGir(g,t,i*2,x>3?.8*pr(x,2.6,3.6):0)}});if(t>T.ZHIR-.06)ELS.forEach(g=>g.visible=false);
   PES.forEach((g,i)=>{const x=(t<T.ZHIR-.06?.4:4.4)-i*.75+(t-(t<T.ZHIR-.06?T.KAZH:T.ZHIR))*1.5;put2(g,x,.25,0);g.b.rotation.x=.16*sin(t*12+i);g.w.forEach((w,k)=>w.rotation.x=(k?-1:1)*(.3+.25*sin(t*14+i)))});
   put(HERO,t<T.ZHIR-.06?-5.4:.3,-.4,1.6,-.2,1.05,st(t,{hand:[[-.3,1.05,.4],[.45+.1*sin(t*8),1.6,.2]],mouth:.8,brow:.7,hy:.4}),t);if(I(T.SLON,T.ZHIR))for(let i=0;i<16;i++){const k=(t*1.6+i/16)%1;const h=ELS[0].h.getWorldPosition(V());puff(h.x+.9+1.3*k,h.y+1.0+.7*k-1.5*k*k,h.z+.3*(hash(i)-.5),.09*(1-k*.5),0xbfefff)}}
  else{MO.forEach((g,i)=>{g.visible=true;const u=pr(t,T.KTO,T.SIR-.2);const x=-5.35+i*1.05+(t>T.KTO?.55*sin(t*7+i*2):.1*sin(t*3+i)),y=3.72+.12*sin(t*6+i*2)-(t>T.KTO?.05:0);g.position.set(x,y,.75);g.rotation.set(0,-.35,.05*sin(t*5));g.scale.setScalar(t>T.KTO?.62:.95);g.w.forEach((w,k)=>w.rotation.x=(k?-1:1)*(.5+.6*sin(t*70)))});
   if(t>T.KTO-.05){const c=sin((t-T.KTO)*13);put(HERO,-4.4,1.12-.0,1.0,.05,1.08,{hip:.84,hand:[[-.55+.3*c,1.75+.1*c,.35],[.55+.3*c,1.7-.1*c,.35]],side:.1*c,mouth:1,brow:-1,hp:-.18,hy:.3*c,foot:[[-.2,0,0],[.2,0,.1]]},t)}}}
 // --- потоп
 if(s.set=='city'&&t>T.SIR-.3){CARS.forEach((c,i)=>{c.position.set(-9+i*3.4+.4*sin(t+i),Math.max(.72,waveH(-9+i*3.4,4,t)-.25),3+1.5*(i%2));c.rotation.set(.2*sin(t*2+i),i,.25*sin(t*1.7+i))});for(let i=0;i<110;i++){const x=(hash(i)-.5)*46,z=7-17*hash(i+3);const k=(t*1.1+hash(i+5))%1;puff(x,waveH(x,z,t)+.9*sin(k*PI)*hash(i+7),z,(.35+.6*hash(i+9))*(1-k*.6))}for(let i=0;i<120;i++){const k=(t*2.2+hash(i))%1;const x=(hash(i+3)-.5)*40,z=(hash(i+5)-.5)*30+6;seg(lines,V(x,34-36*k,z),V(x-.25,35.4-36*k,z),.02,0xbcd4e4)}
  dron(0,3.2,lerp(5.5,12.5,ss(t,T.SIR,T.VOLN)),3.5,0,1.5,t);put(HERO,3.2,DR[0].position.y+.45,3.5,-.2,1.25,wave2(t,{mouth:1,brow:1}),t);if((t*4%1)<.5)sf(DR[0].position.x,DR[0].position.y-.6,3.6,.7,0xff3020)}
 BLD.forEach((b,i)=>{if(t>T.SIR-.3)b.rotation.z=0});
 // --- удар волны
 if(RD&&RD.ax=='x'){const p=RD.pos;if(t<T.SKR-.05||t>T.DER-.1)for(let i=0;i<170;i++){const z=(hash(i)-.5)*80,k=(t*.9+hash(i+7))%1;const x=p-1-5*k;puff(x,wB+RD.H*(.98-.4*k*k)+1.4*sin(k*PI),z,(.4+.7*hash(i+3))*(1-k*.6),0xf4fbff)}
  splash(t,T.UD-.05,21,SHIP.position.y+3,0,160,17,1.3,.8);splash(t,T.UD+.35,15,SHIP.position.y+6,5,120,13,1.2,.7);splash(t,T.DER-.15,18,SHIP.position.y,3,130,12,1.5,.6);
  if(I(T.VOLN-.2,T.UD)){const q=onStern(-15.6,6,0);put(HERO,q.x,q.y,q.z,RT,1.7,wave2(t),t);for(let i=0;i<100;i++){const k=(t*2.2+hash(i))%1;const x=(hash(i+3)-.5)*50,z=(hash(i+5)-.5)*40+8;seg(lines,V(x,34-36*k,z),V(x-.6,35.4-36*k,z),.022,0xbcd4e4)}}
  if(I(T.SKR-.05,T.DER-.1)){for(let j=0;j<5;j++)spk(t,T.SKR+j*.28,1.8*sin(j*2),SHIP.position.y+PY+1.5*cos(j*3),4.1,34,6,.45,j%2?0xffd24a:0xff9a2a,.1);for(let i=0;i<34;i++){const k=(t*1.7+hash(i))%1;puff((hash(i+3)-.5)*12,SHIP.position.y+5.5-6.5*k,3.6+.6*hash(i+1),.22*(1-k*.5),i%2?0xcfeefa:0xffffff)}}
  if(t>T.DER-.1){heroBow(16.2,RT-.5,wave2(t),t)}}
 // --- туман, айсберг
 const BX=bergX(t),cr=pr(t,T.CRACK,T.CRACK+1.6);if(t>T.PRM-.2){BERG.forEach((g,k)=>{g.visible=t<T.VDR-.2&&!I(T.OP-.06,T.VSE-.12);const sd=k?1:-1;const e=eo(cr);g.position.set(BX,.0-1.5*e,sd*e*(t>T.LED-.12?13:10));g.rotation.set(sd*.26*e,0,0)})}
 if(I(T.TISH-.12,T.OP-.06)){BINO.visible=t>T.TUM-.1;const b=BINO.visible;heroBow(16.7,t>T.PRM-.1?RT-.25:RT-.35*(1-pr(t,T.TUM,T.TUM+.5)),st(t,{hand:b?[[-.16,1.56,.3],[.16,1.56,.3]]:[[-.27,.72,.12],[.27,.72,.12]],brow:.3,mouth:t>T.ICE?.9:.1,hy:.15*sin(t*1.5)}),t);
  for(let i=0;i<30;i++){const x=((hash(i)*70+t*-3)%70+70)%70-10,z=(hash(i+4)-.5)*46;if(Math.abs(z)<6&&x<24)continue;sf(x,1.5+3*hash(i+2),z,3+3.5*hash(i+9),0xdde6ea)}}
 if(I(T.OP-.06,T.NE-.1))heroBow(16.7,RT-.2,st(t,{hand:t<T.NUN?[[-.32,1.55,.22],[.32,1.55,.22]]:[[-.3,.85,.2],[.3,.85,.2]],mouth:t<T.NUN?1:.25,brow:t<T.NUN?1:-1.2,hy:t>T.NUN?.3*sin((t-T.NUN)*7):0}),t);
 if(I(T.NE-.1,T.VSE-.12)){BTN.visible=true;const q=onBow(17.35,DK,0);BTN.position.copy(q);BTN.rotation.y=RT;BTN.scale.setScalar(.78);const u=pr(t,T.NE+.1,T.NE+.4),d=ei(pr(t,T.NE+.42,T.NE+.56));BRED.position.y=1.0-.07*d;const h=[.08,lerp(lerp(1.0,1.85,eo(u)),1.1,d),lerp(.2,.78,d)];heroBow(16.75,RT-.1,{hip:.84-.06*d,lean:.35*d-.1*u*(1-d),hand:[[-.35,.9,.2],h],mouth:.9,brow:-1.2,foot:[[-.18,0,-.12],[.18,0,.15]]},t);spk(t,T.NE+.56,q.x,q.y+.85,q.z,26,1.7,.4,0xff6a4a,.035)}
 if(I(T.VSE-.12,T.LED-.12)){const F=V(17,SHIP.position.y+17,0),tgt=V(BX-6,5,0);for(let i=0;i<4;i++){const a=fTop(i),k=pr(t,T.VSE+i*.26,T.VSE+.2+i*.26);if(k<=0)continue;const e=1-pr(t,T.CRACK+.7,T.CRACK+1.1);const up=a.clone().lerp(F,pr(t,T.OG-.1+i*.05,T.OG+.45));spk(t,T.VSE+i*.26,a.x,a.y,a.z,24,6,.5,FCOL[i],.16);sf(a.x,a.y+.5,a.z,1.3*k*e*(1+.2*sin(t*40+i)),FCOL[i]);if(t>T.OG-.1){seg(lines,a,up,.17*e,0xffffff);seg(beams,a,up,.55*e*(1+.15*sin(t*50+i)),FCOL[i])}}
  const c=pr(t,T.OG+.3,T.BEAM)*(1-pr(t,T.CRACK+.7,T.CRACK+1.1));sf(F.x,F.y,F.z,2.1*c*(1+.1*sin(t*44)),0x9ff4ff);puff(F.x,F.y,F.z,0);spt(F.x,F.y,F.z,1.2*c,0xffffff);if(t>T.BEAM&&c>0){const e=F.clone().lerp(tgt,pr(t,T.BEAM,T.BEAM+.12));seg(lines,F,e,.55*c,0xffffff);seg(beams,F,e,1.3*c,0x5fe9ff);seg(beams,F,e,2.0*c*(1+.12*sin(t*60)),0x3fa8ff);for(let i=0;i<30;i++){const k=(t*3+i/30)%1,a=hash(i)*PI*2;spt(tgt.x-3*k,tgt.y+6*k*sin(a),6*k*cos(a),.35*(1-k),i%2?0xffffff:0x9ff4ff)}}
  const u=t-T.CRACK;if(u>0){burst(t,T.CRACK,BX,9,0,130,0xdff4ff,13,2.2,.95,9);burst(t,T.CRACK+.1,BX-4,5,0,90,0xaad8f2,10,2.0,.7,9,200);splash(t,T.CRACK+.15,BX,1,0,150,16,2.0,.8);for(let i=0;i<40;i++){const a=hash(i)*PI*2,r=16*eo(cl(u/1.3));sf(BX+r*cos(a)*.5,6+r*sin(a)*.8,r*cos(a),2.6*(1-cl(u/1.4)),0xcff4ff)}}
  const q=onBow(16.7,DK,0);if(t<T.CRACK)put(HERO,q.x,q.y,q.z,RT-.3,1.0,st(t,{hand:[[-.3,.9,.2],[.32,1.5,.5]],mouth:1,brow:-.8}),t);else put(HERO,q.x,q.y,q.z,RT-.3,1.0,wave2(t),t)}
 // --- финал
 if(I(T.LED-.12,T.VDR-.2)){heroBow(16.7,RT-.4,wave2(t),t);for(let i=0;i<24;i++){const x=-20+((hash(i)*70-t*6)%70+70)%70,z=(i%2?1:-1)*(5.5+9*hash(i+3));grit.put(_p.set(x,waveH(x,z,t)+.1,z),_q.setFromEuler(_e.set(i,.3*t+i,i)),_s.setScalar(.35+.7*hash(i+6)),0xdff4ff)}}
 if(I(T.VDR-.2,T.GUD+.05)){const g=pr(t,T.VDR+.5,T.VDR+.75);heroBow(16.7,RT-.45,st(t,{hand:[[-.3,.9,.15],[.3,.9,.15]],hy:-.9*eio(g),brow:.4+.6*g,mouth:.2+.6*g}),t)}
 if(s.ark){ARK.visible=true;const x=t<T.YA-.2?lerp(1.0,13,pr(t,T.GUD+.05,T.YA-.2)):lerp(17.5,21.5,pr(t,T.YA-.2,TOTAL));const z=9.5;const y=waveH(x,z,t)*.8+.3;ARK.position.set(x,y,z);ARK.rotation.set(.05*sin(t*2.2),0,.06*sin(t*1.8)+.03);ARK.scale.setScalar(1);ARK.updateMatrixWorld(true);const q=ARK.localToWorld(V(1.45,1.32,.15));const c=sin(t*8);const h=[.42+.12*c,1.72,.15];put(NB,q.x,q.y,q.z,t>T.YA-.2?.45:RT-.3,.95,st(t,{hand:[[-.36,.95,.18],h],mouth:t>T.YA&&t<VEND?.3+.7*Math.abs(sin(t*13)):.5,brow:.9,hy:.12*sin(t*3),hr:.08*c}),t);wdT(HAM,h,[h[0]+.18*c,h[1]+.5,h[2]+.05]);
  MO.forEach((g,i)=>{g.visible=t>T.YA-.2;const w=ARK.localToWorld(V(-1.0+i*.9,3.2+.12*sin(t*6+i),.35));g.position.copy(w);g.rotation.set(0,-.3,0);g.scale.setScalar(.5);g.w.forEach((w,k)=>w.rotation.x=(k?-1:1)*(.5+.6*sin(t*70)))});
  for(let i=0;i<40;i++){const k=(t*1.0+hash(i))%1;const X=x+3-7*k,sd=i%2?1:-1,Z=z+sd*(.5+1.5*k);puff(X,waveH(X,Z,t)+.1+.4*sin(k*PI),Z,(.16+.3*hash(i+4))*(1-k))}
  if(t<T.YA-.1||t>T.YA+0){const u=onBow(16.9,DK,1.4);put(HERO,u.x,u.y,u.z,t>T.YA-.2?.35:-.4,.85,st(t,{hand:t>T.YA?[[-.24,1.58,.14],[.24,1.58,.14]]:[[-.3,.9,.2],[.3,.9,.2]],mouth:1,brow:1,hp:.25}),t)}
  for(let i=0;i<10;i++){const k=(t*.8+i/10)%1;if(t<T.YA-.3)sf(x-.5-1.5*k,y+3.4+1.6*k,z,.15+.35*k,0xffffff)}}
 if(s.sea){const c=s.set=='city'?0:cl((s.p[0][0]+s.p[1][0])/2,-10,36);updWater(t,s.set=='beach'?0:c,s.set=='city'?-8:s.set=='beach'?-14:2);if(s.set=='beach')water.position.y=0}
 return s}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('год воду ковчег титаник ржавый пополам шарнир лазеры броню забудь термоядерный реактор солнце океан ферма двадцать щитом аквапарк комаров сирена волна удар держит айсберг опять огонь гудок не тонет'.split(' '));KEY.delete('не');
const {caption,drawTag,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY});
const TAGS=[['3800 МЕТРОВ',T.STO,T.RAZ-.15,[8,3,2]],['ШАРНИР',T.SHAR+.35,T.TEP-.15,[0,PY,3.6]],['БРОНЯ',T.ROB+.5,T.UG-.35,[9,3.5,3]],['РЕАКТОР',T.TERM+.5,T.MAL-.1,[1.8,5.6,1.6]],['СОЛЁНАЯ',T.VTOR+.25,T.VYD-.1,[PXL,5.2,.4]],['ФИЛЬТРЫ',T.VYD,T.CHI-.1,[1.0,10.6,0]],['ЧИСТАЯ',T.CHI+.3,T.TRET-.3,[2.3,1.5,.6]],
 ['20 ЭТАЖЕЙ',T.DVA,T.KLU-.15,[1.6,9,1]],['ЩИТ',T.SHT+.1,T.VN-.3,[7,10,6]],['ГОЛОГРАММА',T.KINO+.2,T.KAZH-.15,[.4,4.2,.6]],['БЕЗ БИЛЕТА',T.KOM+.1,T.KTO-.05,[-4.8,2.75,.8],'#ff6a5a'],['300 МЕТРОВ',T.NEB,T.UD-.15,[40,15,0]]];
const MON=[['12 МЕСЯЦЕВ',T.NUZ-.1,T.VOT-.1,'#3a8fd9'],['11 МЕСЯЦЕВ',T.UP,T.NO,'#3a8fd9'],['10 МЕСЯЦЕВ',T.NO,T.LAZ-.3,'#3a8fd9'],['9 МЕСЯЦЕВ',T.LAZ-.3,T.UG-.3,'#2f9c8a'],['8 МЕСЯЦЕВ',T.UG-.3,T.VTOR-.25,'#2f9c8a'],['6 МЕСЯЦЕВ',T.VTOR-.25,T.TRET-.25,'#d89a1c'],['5 МЕСЯЦЕВ',T.TRET-.25,T.CHET-.25,'#d89a1c'],['3 МЕСЯЦА',T.CHET-.25,T.VN-.2,'#e07a22'],['2 МЕСЯЦА',T.VN-.2,T.SIR-.2,'#e0532f'],['0',T.SIR-.2,T.VOLN-.2,'#d5281f']];
// четыре трубы загораются по очереди
function funnels(t){const on=[T.TERM+.3,T.CHI,T.KLU,T.SHT+.1];if(t<T.UG-.3||t>T.VN-.2)return;const a=pr(t,T.UG-.3,T.UG);const cols=['#ffb52e','#3fb4ff','#ff6ac8','#5dffb4'];g2.save();g2.globalAlpha=a;g2.lineJoin='round';for(let i=0;i<4;i++){const x=W*.5+(i-1.5)*92*FS,y=H*.835,k=pr(t,on[i],on[i]+.3),p=1+.35*Math.sin(k*PI);g2.save();g2.translate(x,y);g2.scale(p,p);g2.rotate(.08);g2.beginPath();g2.roundRect(-26*FS,-52*FS,52*FS,104*FS,8*FS);g2.fillStyle=k>0?cols[i]:'#56606c';g2.fill();g2.lineWidth=7*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle='#121a24';g2.fillRect(-26*FS,-52*FS,52*FS,24*FS);if(k>0){g2.font=`${38*FS}px Russo`;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(i+1,0,14*FS)}g2.restore()}g2.restore()}
function overlay(t){g2.drawImage(R.domElement,0,0);for(const [x,a,b,bg] of MON)if(t>=a&&t<b)badge(x,W*.5,H*.115,pr(t,a,a+.25),bg,'#ffffff',t<a+.8?54+18*(1-pr(t,a+.3,a+.8)):54);
 for(const [x,a,b,p,c] of TAGS){if(t<a||t>=b)continue;_v.set(...p);_v.project(cam);drawTag(x,cl((_v.x+1)/2*W,60*FS,W-60*FS),cl((1-_v.y)/2*H,H*.36,H*.76),pr(t,a,a+.25)*(1-pr(t,b-.12,b)),c)}funnels(t);caption(t)}
window.renderAt=t=>{const s=update(t);camFor(t,s);pools.forEach(p=>p.end());sky.position.copy(cam.position);const tg=V(...s.p[1]);if(s.rel)tg.y+=SHIP.position.y;sunL.position.copy(tg).addScaledVector(SUN,70);sunL.target.position.copy(tg);const sc=sunL.shadow.camera,r=Math.min(30,Math.max(6,s.w[0]*1.0));sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=1;sc.far=170;sc.updateProjectionMatrix();
 const U=post.uniforms;U.time.value=t;U.fade.value=pr(t,TOTAL-.6,TOTAL);let fl=0;U.flashCol.value.setRGB(1,1,1);const F=(t0,d,k)=>{if(t>=t0&&t<t0+d)fl=Math.max(fl,k*(1-pr(t,t0,t0+d)))};F(T.NUZ-.15,.25,.8);F(T.VOT-.08,.3,.9);F(T.MAL,.35,.8);F(T.SHT+.3,.2,.7);F(T.SHT+.75,.15,.5);F(T.UD-.02,.3,.7);F(T.BEAM,.25,.8);F(T.CRACK,.5,1);U.flash.value=fl;
 renderToon(R,S,cam,PP,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=update(t);camFor(t,s);S.updateMatrixWorld(true);return {tg:s.env,hero:null}};
console.log('T '+JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(2)])))+' TOTAL '+TOTAL);document.fonts.load('80px Russo').then(()=>{TXT.forEach(t=>t.userData.draw());window.ready=true});
