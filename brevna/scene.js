// «Три бревна»: плот из трёх брёвен превращается в пиратский корабль. Three.js, тун + чернила (lib/kit3d.js).
// Все события берутся из WORDS. Вода: CPU-волны waveH(x,z,t) + шейдер; «срез» воды (sec) показывает, что под водой.
import * as THREE from 'three';
import {setRoot,cl,pr,lerp,eo,eio,ei,eback,bump,hash,V,UP,_p,_q,_e,_s,_v,_c,Q0,ctex,toon,basic,DS,mesh,grp,box,rbox,facet,SPH,SPHs,DOD,CYL,CYLc,CONE,setSeg,shadowAll,
        makePerson,posePerson,addProp,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
const Q=new URLSearchParams(location.search);
const W=+(Q.get('w')||540), H=Math.round(W*16/9), FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const PI=Math.PI, ss=(t,a,b)=>eio(pr(t,a,b)), sin=Math.sin, cos=Math.cos;

// ---------- timings ----------
const {wt,VEND}=AK.timeline(WORDS);const T={};
for(const [k,w] of [['CAPT','капитан'],['PRAV','правда'],['TRI','три'],['MIMO','мимо'],['SOROK','сорок'],['YAD','на'],['HA','он'],['WAVE','от'],['RAZ','разъезжаются'],['SHP','уже'],['ROPE','хватаешь'],['TIE','стягиваешь'],['NAM','намертво'],
 ['SNIZ','снизу'],['LEZ','лезет'],['LOV','ловишь'],['ZAB','забиваешь'],['DOSK','досками'],['PAL','палуба'],['AK2','акула'],['MEST','стоишь'],['MAST','ставишь'],['RUB','собственная'],['GO','поехали'],
 ['ROCK','только'],['OAR','весло'],['RUL','руль'],['PASS','проскочил'],['GUST','порыв'],['KLAD','кладёт'],['KEEL','крепишь'],['KIL','киль'],['STAND','встаёт'],['NEV','неваляшка'],
 ['STORM','но'],['ZAL','заливает'],['BORT','поднимаешь'],['SMOL','щели'],['DRY','сухо'],['RIF','на'],['CAN','пушка'],['FIRE','стреляешь'],['OTD','отдача'],['VYN','выносит'],['LASH','привязываешь'],['PIR','вот'],
 ['AGAIN','и'],['SOR2','сорок'],['ZALP','залп'],['CRACK','мачта'],['REEF','летишь'],['ADM','адмирал'],['SMALL','под'],['DEEP','под'],['HR','хрясь'],['ONE','один'],['SHOT','выстрел'],['SINK','идёт'],
 ['POZ','поздравляю'],['REAL','настоящий'],['LAST','а'],['TRI2','три']])T[k]=wt(w);
const TOTAL=window.TOTAL=+(VEND+2.9).toFixed(1);window.T=T;
T.BALL=T.FIRE+.35;T.HIT=T.SHOT+.75;T.MASTHIT=T.CRACK+.1;

// ---------- textures / materials ----------
const wood=(base,dark,rows,seed)=>ctex(512,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const rh=h/rows;for(let r=0;r<rows;r++){g.fillStyle=`rgba(${hash(r+seed)>.5?'255,230,180':'40,20,5'},${.05+.13*hash(r*3+seed)})`;g.fillRect(0,r*rh,w,rh);
  g.strokeStyle=dark;g.globalAlpha=.28;g.lineWidth=1.5;for(let k=0;k<5;k++){const y=(r+.15+.7*hash(r*7+k+seed))*rh,x=hash(r*5+k)*w;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+40,y+3,x+80,y-3,x+60+120*hash(k+r),y);g.stroke()}g.globalAlpha=1;
  g.fillStyle=dark;g.fillRect(0,r*rh,w,3);const jx=hash(r*11+seed)*w;g.fillRect(jx,r*rh,3,rh);g.fillRect(jx-9,(r+.5)*rh-2,4,4);g.fillRect(jx+9,(r+.5)*rh-2,4,4)}});
const barkT=ctex(256,256,(g,w,h)=>{g.fillStyle='#8a5a34';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=hash(i)>.5?'#5a3518':'#a9784a';g.lineWidth=2+4*hash(i+9);const x=hash(i*3)*w,y=hash(i*5)*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(hash(i+2)-.5)*14,y+30+60*hash(i+4));g.stroke()}
  g.fillStyle='#6fa04a';for(let i=0;i<5;i++){g.beginPath();g.ellipse(hash(i+50)*w,hash(i+60)*h,16,9,0,0,7);g.fill()}});barkT.repeat.set(2,2);
const ringT=ctex(128,128,(g,w,h)=>{g.fillStyle='#e8bf85';g.fillRect(0,0,w,h);g.strokeStyle='#a87440';g.lineWidth=4;for(let r=10;r<64;r+=12){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}});
const galT=ctex(1024,1024,(g,w,h)=>{ // v: 0 (низ) = keel
  const Y=v=>h*(1-v);g.fillStyle='#5b2f1c';g.fillRect(0,0,w,h);for(let i=0;i<34;i++){g.fillStyle=`rgba(${i%2?'255,200,140':'20,8,0'},${.05+.08*hash(i)})`;g.fillRect(0,i*h/34,w,h/34);g.fillStyle='rgba(25,10,4,.75)';g.fillRect(0,i*h/34,w,3)}
  g.fillStyle='#2b3a37';g.fillRect(0,Y(.4),w,h*.4);g.fillStyle='rgba(120,190,150,.35)';for(let i=0;i<60;i++){g.beginPath();g.arc(hash(i)*w,Y(.38*hash(i+7)),4+9*hash(i+3),0,7);g.fill()}
  for(const [a,b,c] of [[.4,.425,'#e9c14b'],[.5,.61,'#a8262a'],[.61,.63,'#e9c14b'],[.70,.80,'#a8262a'],[.80,.82,'#e9c14b'],[.955,1,'#e9c14b']]){g.fillStyle=c;g.fillRect(0,Y(b),w,h*(b-a));g.fillStyle='rgba(25,10,4,.8)';g.fillRect(0,Y(b),w,3);g.fillRect(0,Y(a),w,3)}});
const bigT=ctex(1024,512,(g,w,h)=>{const Y=v=>h*(1-v);g.fillStyle='#b9783f';g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.fillStyle=`rgba(${i%2?'255,225,170':'50,20,0'},.12)`;g.fillRect(0,i*h/14,w,h/14);g.fillStyle='#4a2811';g.fillRect(0,i*h/14,w,4);g.fillRect(hash(i)*w,i*h/14,4,h/14);g.fillRect(hash(i+20)*w,i*h/14,4,h/14)}
  g.fillStyle='#22302f';g.fillRect(0,Y(.42),w,h*.42);g.fillStyle='#1c1a22';g.fillRect(0,Y(.8),w,h*.2);for(const v of[.42,.6,.8,.96]){g.fillStyle='#ffce4a';g.fillRect(0,Y(v+.035),w,h*.035)}});
const shirtT=ctex(64,256,(g,w,h)=>{g.fillStyle='#f7f3ea';g.fillRect(0,0,w,h);g.fillStyle='#d5342f';for(let i=0;i<8;i++)g.fillRect(0,i*32,w,16)});
const emblem=(bg,ink)=>ctex(512,512,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='rgba(90,60,30,.35)';g.lineWidth=4;for(let i=1;i<5;i++){g.beginPath();g.moveTo(i*w/5,0);g.lineTo(i*w/5,h);g.stroke()}
  g.save();g.translate(w/2,h*.44);g.fillStyle=ink;for(let i=0;i<3;i++){g.beginPath();g.roundRect(-150,88+i*36,300,28,14);g.fill()}
  g.beginPath();g.ellipse(0,0,88,80,0,0,7);g.fill();g.beginPath();g.roundRect(-48,45,96,44,12);g.fill();g.fillStyle=bg;for(const s of[-1,1]){g.beginPath();g.ellipse(s*36,8,24,27,0,0,7);g.fill()}g.beginPath();g.moveTo(0,28);g.lineTo(-11,50);g.lineTo(11,50);g.fill();for(let i=-1;i<2;i++)g.fillRect(i*22-2,62,4,24);
  g.fillStyle=ink;g.beginPath();g.moveTo(-165,-45);g.quadraticCurveTo(-70,-75,-60,-135);g.quadraticCurveTo(0,-165,60,-135);g.quadraticCurveTo(70,-75,165,-45);g.quadraticCurveTo(0,-95,-165,-45);g.fill();g.restore()});
const navyT=ctex(512,512,(g,w,h)=>{g.fillStyle='#f3ead2';g.fillRect(0,0,w,h);g.fillStyle='#c9b98f';for(let i=1;i<5;i++)g.fillRect(i*w/5,0,3,h);g.strokeStyle='#2b4c9b';g.fillStyle='#2b4c9b';g.lineWidth=26;g.beginPath();g.moveTo(256,140);g.lineTo(256,390);g.moveTo(180,200);g.lineTo(332,200);g.stroke();g.beginPath();g.arc(256,270,118,.35,PI-.35);g.stroke();g.lineWidth=16;g.beginPath();g.arc(256,115,26,0,7);g.stroke()});
const M={bark:toon({map:barkT}),ring:toon({map:ringT}),plank:toon({map:wood('#d79a58','#5e3516',4,3)}),plank2:toon({map:wood('#c98847','#5e3516',4,9)}),deck:toon({map:wood('#d8a566','#6b4320',8,5)}),mast:toon({color:0x9c6636}),dark:toon({color:0x4a2a15}),
 rope:toon({color:0xe9cf94}),iron:toon({color:0x3a4048}),ironD:toon({color:0x20242a}),gold:toon({color:0xf6c33c}),red:toon({color:0xc22f2c}),tar:toon({color:0x17161a}),gal:toon({map:galT,side:DS}),big:toon({map:bigT,side:DS}),
 shirt:toon({map:shirtT,side:DS}),sail:toon({map:navyT,side:DS}),sailP:toon({map:emblem('#fbf1d8','#1d1a20'),side:DS}),flagB:toon({map:emblem('#1b1920','#f6efe0'),side:DS}),flagN:toon({color:0x2b4c9b,side:DS}),cloth:toon({color:0xf3e6c6,side:DS}),
 rock:toon({color:0x8d8a94}),rockD:toon({color:0x5f6472}),coral:toon({color:0xff6f61}),coral2:toon({color:0xffb347}),weed:toon({color:0x3fa66a}),sharkT:toon({color:0x5d7f99}),sharkB:toon({color:0xeef4f5}),mouthR:toon({color:0xb03045}),white:toon({color:0xffffff}),glass:basic({color:0xffdf7a}),glow:basic({color:0xffc24a}),
 crate:toon({map:wood('#c08a4e','#4e2c10',3,17)}),skin:toon({color:0xe8ac7e})};

// ---------- scene ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,0.1,3000);S.fog=new THREE.Fog(0xffffff,30,300);setRoot(S);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:V(0,.2,-1)},sunCol:{value:new THREE.Color(1,.9,.6)},sunAmt:{value:0},uw:{value:0},cloud:{value:0},ct:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,bot,sunCol,sunDir;uniform float sunAmt,uw,cloud,ct;varying vec3 vp;
 float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}
 void main(){vec3 d=normalize(vp);float h=d.y;vec3 c=mix(bot,top,smoothstep(-.02,.45,h));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(smoothstep(.9975,.998,s)*1.2+pow(s,10.)*.4)*sunAmt;
 if(h>.015){vec2 q=d.xz/(h+.3)*2.3+vec2(ct*.02,0.);float n=fb(q);float m=smoothstep(.52,.55,n)*smoothstep(.02,.1,h);float m2=smoothstep(.6,.63,fb(q+vec2(.05,-.16)));c=mix(c,mix(mix(vec3(1.),bot,.25),mix(bot,top,.35),m2*.7),m*cloud);}
 if(uw>.5&&h<.02)c=mix(vec3(.10,.42,.56),vec3(.015,.10,.22),smoothstep(.02,-.35,h));gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const sunL=new THREE.DirectionalLight(0xfff1dc,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;S.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xe0f0ff,0x9fb4c8,1.2);S.add(hemi);

// ---------- boat path ----------
const SPK=[[0,.25],[T.GO-.1,.25],[T.GO+.6,6],[T.PASS+.4,6.5],[T.GUST+.3,4],[T.STORM,3],[T.RIF-.1,3],[T.RIF+.2,0],[T.AGAIN-.1,0],[T.AGAIN+.3,5],[T.REEF,6.5],[T.DEEP+1,6.5],[T.HR,3],[T.ONE,.3],[T.POZ-.1,0],[T.POZ,4],[TOTAL+2,4]];
const key=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return lerp(K[i-1][1],K[i][1],(t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[K.length-1][1]};
const DTX=1/60,XT=[0];for(let i=1;i<(TOTAL+3)*60;i++)XT.push(XT[i-1]+key(SPK,i*DTX)*DTX);
const X0=t=>{const f=cl(t,0,TOTAL+2)*60,i=Math.floor(f);return lerp(XT[i],XT[i+1]??XT[i],f-i)};
const XRAFT2=2000;
const bx=t=>t>=T.LAST?XRAFT2-31+3*(t-T.LAST):X0(t), bz=t=>t>=T.LAST?-11:t<T.GUST?3.5*ss(t,T.OAR+.2,T.PASS+.1):0;
const XROCK=X0(T.PASS+.15), XWR=X0(T.RIF+1), XREEF=X0(T.SMALL+1.25);

// ---------- waves ----------
const AMP=[[0,.8],[T.GUST-.1,.8],[T.GUST,1.2],[T.KEEL-.06,1.2],[T.KEEL-.04,.45],[T.NEV-.12,.45],[T.NEV-.1,1.2],[T.STORM-.05,1.2],[T.STORM,3.4],[T.RIF-.12,3.4],[T.RIF-.1,.6],[T.AGAIN-.05,.6],[T.AGAIN,1.7],[T.SMALL-.02,1.5],[T.SMALL,.8],[T.POZ-.05,.9],[T.POZ,.9],[TOTAL,.8]];
let wA=1,wSw=0,wSz=0;
function setWave(t){wA=key(AMP,t);wSw=0;if(t>T.WAVE-1.2&&t<T.ROPE+1){wSz=lerp(-7,9,pr(t,T.WAVE-1.2,T.ROPE+.4));wSw=1.15*bump(t,T.WAVE-1.4,T.ROPE+.6)}}
function waveH(x,z,t){let h=wA*(.13*sin(.55*x+.25*z-1.4*t)+.09*sin(-.32*x+.85*z+1.7*t)+.045*sin(1.5*x-1.1*z+2.5*t));if(wA>2)h+=(wA-2)*.42*sin(.42*x-.12*z-1.9*t);if(wSw>0){const d=(z-wSz)/1.7;h+=wSw*Math.exp(-d*d)}return h}

// ---------- water ----------
const NG=170,GW=[];for(let i=0;i<=NG;i++){const u=i/NG*2-1,a=Math.abs(u);GW.push(Math.sign(u)*(a*13+Math.pow(a,5)*520))}
const wg=new THREE.BufferGeometry();const wp=new Float32Array((NG+1)*(NG+1)*3),wn=new Float32Array((NG+1)*(NG+1)*3);{const ix=[];for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const a=j*(NG+1)+i,b=a+1,c=a+NG+1,d=c+1;ix.push(a,c,b,b,c,d)}wg.setIndex(ix)}
wg.setAttribute('position',new THREE.BufferAttribute(wp,3));wg.setAttribute('normal',new THREE.BufferAttribute(wn,3));
const wU={deep:{value:new THREE.Color()},mid:{value:new THREE.Color()},lite:{value:new THREE.Color()},fogC:{value:new THREE.Color()},fogN:{value:40},fogF:{value:300},time:{value:0},sun:{value:V(0,1,0)},sunC:{value:new THREE.Color()},secN:{value:V(0,0,1)},secC:{value:1e6},
 el:{value:[0,1,2].map(()=>new THREE.Vector4(1e5,0,1,1))},ey:{value:[0,1,2].map(()=>new THREE.Vector2(1,0))},rk:{value:Array.from({length:8},()=>new THREE.Vector3(1e5,0,1))}};
const water=new THREE.Mesh(wg,new THREE.ShaderMaterial({side:DS,uniforms:wU,vertexShader:`varying vec3 vw,vn;void main(){vw=position;vn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 deep,mid,lite,fogC,sun,sunC,secN;uniform float fogN,fogF,time,secC;uniform vec4 el[3];uniform vec2 ey[3];uniform vec3 rk[8];varying vec3 vw,vn;
 vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
 float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=h2(i+g);o=.5+.4*sin(time*.9+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
 void main(){if(dot(vw,secN)>secC)discard;float D=distance(vw,cameraPosition);vec3 n=normalize(vn);
  float l=dot(n,normalize(vec3(sun.x,.9,sun.z)))*.5+.5;float k=(l-.86)*4.5+vw.y*.42+(n1(vw.xz*.35)-.5)*.35+.35;k=floor(clamp(k,0.,.999)*4.)/3.;vec3 c=k<.5?mix(deep,mid,k*2.):mix(mid,lite,k*2.-1.);
  vec2 q=vw.xz+vec2(n1(vw.xz*.6+time*.2),n1(vw.zx*.6-time*.2))*.9;float v=vor(q*.55);float lw=.045+.05*n1(vw.xz*.25);float f1=smoothstep(lw,lw*.55,v)*smoothstep(46.,12.,D)*(.35+.65*smoothstep(.42,.6,n1(vw.xz*.16+3.)));c=mix(c,vec3(1.),f1*.62);
  vec3 vd=normalize(cameraPosition-vw);float sp=pow(max(dot(reflect(-normalize(sun),normalize(n+vec3((n1(vw.xz*2.2+time)-.5)*.35,0.,(n1(vw.zx*2.2-time)-.5)*.35))),vd),0.),60.);c+=sunC*smoothstep(.35,.45,sp)*.8;
  for(int i=0;i<3;i++){vec2 r=vw.xz-el[i].xy;r=vec2(r.x*ey[i].x-r.y*ey[i].y,r.x*ey[i].y+r.y*ey[i].x);float e=length(r/el[i].zw);float w=(n1(vw.xz*1.6+time*.8)-.5)*.22;c*=1.-.35*smoothstep(1.55,.9,e+w*.5);c=mix(c,vec3(1.),smoothstep(1.2,1.14,e+w)*.95+.75*smoothstep(.045,.02,abs(e-1.34-.06*sin(time*2.)+w)));}
  for(int i=0;i<8;i++){float e=distance(vw.xz,rk[i].xy)/rk[i].z;float w=(n1(vw.xz*1.3+time)-.5)*.3;c=mix(c,vec3(1.),smoothstep(1.22,1.12,e+w)*.95+.7*smoothstep(.05,.02,abs(e-1.42-.08*sin(time*1.7)+w)));}
  c=mix(c,fogC,smoothstep(fogN,fogF,D));gl_FragColor=vec4(c,1.);}`}));water.frustumCulled=false;S.add(water);
// срез воды: полупрозрачная стенка с яркой кромкой по волне
const NS=90;const sg=new THREE.BufferGeometry(),sp=new Float32Array((NS+1)*6*3),sa=new Float32Array((NS+1)*6);{const ix=[];for(let i=0;i<NS;i++)for(let r=0;r<2;r++){const a=i*3+r+ (0),b=a+1,c=a+3,d=c+1;ix.push(a,b,c,c,b,d)}sg.setIndex(ix)}
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('dep',new THREE.BufferAttribute(sa,1));
const secM=new THREE.Mesh(sg,new THREE.ShaderMaterial({side:DS,transparent:true,depthWrite:false,vertexShader:`attribute float dep;varying float d;void main(){d=dep;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float d;void main(){vec3 c=mix(vec3(.16,.62,.74),vec3(.02,.16,.33),clamp(d/9.,0.,1.));float a=mix(.2,.62,clamp(d/9.,0.,1.));if(d<.09){c=vec3(.9,1.,1.);a=.95;}else if(d<.2){c=vec3(.45,.86,.92);a=.6;}gl_FragColor=vec4(c,a);}`}));secM.frustumCulled=false;secM.layers.set(1);secM.renderOrder=20;S.add(secM);
function updWater(t,cx,cz,sec){const inB=[];const hole=t>T.PAL-1.8;let k=0;const B=BOAT,by=B.position.y,cy=cos(B.rotation.y),sy=sin(B.rotation.y),bX=B.position.x,bZ=B.position.z;const L=BIG.visible?4.4:hull[0].visible?2.6:2,Bw=BIG.visible?1.5:hull[0].visible?.95:.8;
 for(let j=0;j<=NG;j++){const z=cz+GW[j];for(let i=0;i<=NG;i++,k+=3){const x=cx+GW[i];let h=waveH(x,z,t);const dc=Math.hypot(x-cam.position.x,z-cam.position.z);const fd=1-cl((dc-28)/50);h*=fd;if(hole){const dx=x-bX,dz=z-bZ;if(dx*dx+dz*dz<25){const lx=dx*cy-dz*sy,lz=dx*sy+dz*cy;const e=(lx/L)**2+(lz/Bw)**2;if(e<1&&(hull[4].visible||BIG.visible||wA<2))h=Math.min(h,by-.05)}}
  wp[k]=x;wp[k+1]=h;wp[k+2]=z;const e=.12,hx=(waveH(x+e,z,t)-waveH(x-e,z,t))/(2*e),hz=(waveH(x,z+e,t)-waveH(x,z-e,t))/(2*e),q=1/Math.sqrt(1+hx*hx+hz*hz);wn[k]=-hx*q;wn[k+1]=q;wn[k+2]=-hz*q}}
 wg.attributes.position.needsUpdate=wg.attributes.normal.needsUpdate=true;
 secM.visible=!!sec;skyU.uw.value=sec?1:0;if(sec){const nz=sec.ax=='z';wU.secN.value.set(nz?0:1,0,nz?1:0);wU.secC.value=sec.c;for(let i=0;i<=NS;i++){const u=(i/NS-.5)*110;const x=nz?cx+u:sec.c,z=nz?sec.c:cz+u;const h=waveH(x,z,t);for(let r=0;r<3;r++){const o=i*3+r,d=[0,1.2,24][r];sp[o*3]=x;sp[o*3+1]=h-d;sp[o*3+2]=z;sa[o]=d}}sg.attributes.position.needsUpdate=sg.attributes.dep.needsUpdate=true}else wU.secC.value=1e6}

// ---------- hull builder ----------
function hullFn(o){const {L,B,keel,top}=o;return (u,v)=>{const bow=pr(u,.52,1);let b=B/2*Math.pow(Math.max(0,1-Math.pow(bow,2.3)),.75);b*=lerp(o.st||.78,1,Math.min(1,u/.3));const s=Math.pow(cl(v/.5),.55)*(1-(o.tum||.1)*Math.max(0,v-.5)*2);
  const k0=keel*(1-.75*Math.pow(pr(u,.72,1),2)-.25*Math.pow(1-pr(u,0,.2),2));const y=lerp(k0,top(u),v);return V((u-.5)*L+(o.rake||.1)*L*v*Math.pow(pr(u,.6,1),1.5),y,b*s)}}
function strakeGeo(f,v0,v1,side,n=40,m=1,u0=0,u1=1){const p=[],uv=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n),v=lerp(v0,v1,j/m),q=f(u,v);p.push(q.x,q.y,q.z*side);uv.push(u*3,v)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;side>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function capGeo(f,v,n=40,u1=1){const p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const q=f(i/n*u1,v);p.push(q.x,q.y,q.z,q.x,q.y,-q.z);uv.push(q.x*.25,q.z*.25,q.x*.25,-q.z*.25);if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function sternGeo(f,v0=0,v1=1,m=14){const p=[],uv=[],ix=[];for(let j=0;j<=m;j++){const v=lerp(v0,v1,j/m),q=f(0,v);p.push(q.x,q.y,q.z,q.x,q.y,-q.z);uv.push(.2,v,.8,v);if(j<m){const a=j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const railGeo=(f,v,side,r,n=40)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>{const q=f(i/n,v);q.z*=side;return q})),n*2,r,6);
function sailGeo(w,h,bl,taper=.88){const g=new THREE.PlaneGeometry(1,1,12,12);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const ww=w*lerp(1,taper,y+.5);p.setXYZ(i,bl*(1-4*x*x*.8)*(1-Math.pow(Math.abs(y*2),2.2)*.85),(y-.5)*h,x*ww)}g.computeVertexNormals();return g} // верх в y=0, выгнут в +x
const flagGeo=(w,h)=>{const g=new THREE.PlaneGeometry(w,h,12,3);g.translate(-w/2,0,0);return g};
const flags=[];function flag(par,x,y,z,w,h,mat,amp=.12){const f=mesh(flagGeo(w,h),mat,x,y,z,par);f.userData={w,amp,z0:Float32Array.from(f.geometry.attributes.position.array)};flags.push(f);return f}
function updFlags(t){for(const f of flags){const p=f.geometry.attributes.position,b=f.userData.z0;for(let i=0;i<p.count;i++){const x=-b[i*3];p.setZ(i,f.userData.amp*(x/f.userData.w)*2*sin(x*5/f.userData.w-t*9))}p.needsUpdate=true;f.geometry.computeVertexNormals()}}

// ---------- cannon ----------
function mkCannon(par,s=1,wheels=true){const g=grp(0,0,0,par);g.scale.setScalar(s);const pts=[[0,-.75],[.07,-.74],[.09,-.68],[.05,-.64],[.17,-.6],[.19,-.5],[.17,-.2],[.19,-.17],[.155,-.12],[.13,.6],[.17,.64],[.17,.74],[.1,.76],[.09,.5]].map(a=>new THREE.Vector2(a[0],a[1]));const b=mesh(new THREE.LatheGeometry(pts,18),M.iron,0,.42,0,g);b.rotation.x=PI/2;g.userData.b=b;
 for(const x of[-1,1]){box(.09,.26,.95,M.red,x*.2,.24,-.18,g)}box(.4,.08,.9,M.red,0,.16,-.18,g);if(wheels)for(const x of[-1,1])for(const z of[-.5,.15]){const w=mesh(CYLc,M.dark,x*.29,.12,z,g);w.scale.set(.12,.07,.12);w.rotation.z=PI/2;const c=mesh(SPHs,M.gold,x*.34,.12,z,g);c.scale.setScalar(.035)}shadowAll(g);return g}

// ---------- hero boat ----------
const BOAT=grp();BOAT.rotation.order='YXZ';
const LOGR=.26;function mkLogs(par){return [0,1,2].map(i=>{const g=grp(0,0,(i-1)*.54,par);const L=4-(i==1?-.35:.1*i);const m=mesh(new THREE.CylinderGeometry(LOGR,LOGR*1.04,L,14,1,true),M.bark,0,0,0,g);m.rotation.z=PI/2;for(const s of[-1,1]){const c=mesh(new THREE.CircleGeometry(LOGR*1.02,18),M.ring,s*L/2,0,0,g);c.rotation.y=s*PI/2}
  const kn=mesh(CYL,M.bark,-1+i*.9,0,0,g);kn.scale.set(.07,.4,.07);kn.rotation.x=.7+i*2.2;shadowAll(g);return g})}
const logs=mkLogs(BOAT);
const lash=[-1.55,-.55,.55,1.55].map(x=>{const g=grp(x,0,0,BOAT);for(const d of[-.05,.05]){const c=new THREE.CatmullRomCurve3([[.3,-.6],[.3,.6],[.12,.83],[-.12,.83],[-.3,.6],[-.3,-.6],[-.12,-.83],[.12,-.83]].map(a=>V(d,a[0],a[1])),true,'catmullrom',.3);mesh(new THREE.TubeGeometry(c,60,.035,6,true),M.rope,0,0,0,g)}mesh(SPHs,M.rope,0,.33,.28,g).scale.set(.1,.07,.09);shadowAll(g);return g});
const DECKY=.36;const planks=[];for(let i=0;i<10;i++){const g=grp(0,0,0,BOAT);const m=rbox(.37,.07,1.72+.16*hash(i*3),.015,i%2?M.plank:M.plank2,0,0,0,g);m.rotation.y=(hash(i)-.5)*.06;for(const s of[-1,1])mesh(SPHs,M.ironD,.08*s,.04,.62*(i%2?1:-1),g).scale.setScalar(.022);shadowAll(g);planks.push(g)}
const pOrder=[0,9,1,8,2,7,3,5,4,6];const plankT=i=>lerp(T.LOV+.55,T.DOSK+.1,pOrder.indexOf(i)/9);
const MAST=grp(.35,DECKY,0,BOAT);{const m=mesh(new THREE.CylinderGeometry(.055,.09,4.2,12),M.mast,0,2.1,0,MAST);const y=mesh(new THREE.CylinderGeometry(.04,.04,2.3,8),M.mast,.06,3.55,0,MAST);y.rotation.x=PI/2;for(const h of[.5,3.55]){const r=mesh(new THREE.TorusGeometry(.1,.035,6,14),M.rope,0,h,0,MAST);r.rotation.x=PI/2}shadowAll(MAST)}
const SHSAIL=grp(.1,3.5,0,MAST);const shirtS=mesh(sailGeo(1.4,1.6,.45,.95),M.shirt,0,0,0,SHSAIL);const slv=[-1,1].map(s=>{const g=grp(0,-.12,s*.62,SHSAIL);const m=mesh(new THREE.CylinderGeometry(.19,.14,.75,12,1,true),M.shirt,0,-.1,s*.3,g);m.rotation.x=s*-1.15;return g});for(const s of[-1,1]){mesh(SPHs,M.rope,0,.03,s*.5,SHSAIL).scale.setScalar(.07)}shadowAll(SHSAIL);
const stays=[0,1].map(i=>mesh(CYL,M.rope,0,0,0,BOAT));
const OARP=grp(-1.95,.62,0,BOAT);{const a=mesh(CYLc,M.mast,0,0,0,OARP);a.scale.set(.035,3.0,.035);a.rotation.z=-(PI/2-.55);const b=rbox(.85,.34,.05,.02,M.plank2,-1.4,-.86,0,OARP);b.rotation.z=.55;mesh(CYL,M.dark,.02,-.3,.09,OARP).scale.set(.035,.42,.035);mesh(CYL,M.dark,.02,-.3,-.09,OARP).scale.set(.035,.42,.035);shadowAll(OARP)}
const KEEL=grp(0,-.24,0,BOAT);{const s=new THREE.Shape();s.moveTo(-1.35,0);s.lineTo(1.5,0);s.lineTo(1.05,-.72);s.lineTo(-1.0,-.72);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false});g.translate(0,0,-.045);mesh(g,toon({map:(()=>{const t=wood('#b87a40','#4e2c10',4,21);t.repeat.set(.4,.8);return t})()}),0,0,0,KEEL);const b=mesh(new THREE.CapsuleGeometry(.15,1.7,6,14),M.iron,0,-.78,0,KEEL);b.rotation.z=PI/2;for(const x of[-.7,0,.7]){const r=mesh(new THREE.TorusGeometry(.155,.025,6,16),M.ironD,x,-.78,0,KEEL);r.rotation.y=PI/2}shadowAll(KEEL)}
const hf=hullFn({L:4.9,B:2.05,keel:-.32,top:u=>.98+.32*Math.pow(pr(u,.6,1),2)+.14*Math.pow(1-pr(u,0,.3),2),st:.86,tum:-.12,rake:.09});
const HV=[.22,.4,.55,.7,.85,1];const hull=[];for(let k=0;k<5;k++){const g=grp(.18,0,0,BOAT);for(const s of[-1,1]){const m=mesh(strakeGeo(hf,HV[k],HV[k+1]+.012,s,36),toon({map:(()=>{const t=wood(k%2?'#e0aa66':'#b87a40','#5e3516',1,30+k*3+s);t.repeat.set(1,3);return t})(),side:DS}),0,0,0,g)}mesh(sternGeo(hf,Math.max(.5,HV[k]),Math.max(.5,HV[k+1]),2),toon({color:k%2?0xc98f50:0xb57a40,side:DS}),0,0,0,g);if(k==4)for(const s of[-1,1])mesh(railGeo(hf,1,s,.045),M.dark,0,0,0,g);shadowAll(g);hull.push(g)}
{const m=mesh(capGeo(hf,.52,40,.97),toon({map:M.deck.map,side:DS}),0,-.02,0,hull[0]);m.receiveShadow=true}
const tarL=[];for(let k=0;k<4;k++)for(const s of[-1,1]){const g=railGeo((u,v)=>{const q=hf(u,v);q.z+=.012;return q},HV[k+1],s,.026,36);const m=mesh(g,M.tar,.18,0,0,BOAT);tarL.push(m)}
const CAN=mkCannon(BOAT,.95);const PLAT=grp(1.02,DECKY,.05,BOAT);rbox(.8,.24,1.15,.03,M.plank2,0,.14,0,PLAT);shadowAll(PLAT);const canR=[0,1].map(()=>[mesh(CYL,M.rope,0,0,0,BOAT),mesh(CYL,M.rope,0,0,0,BOAT)]);
// финальный корабль
const BIG=grp(0,0,0,BOAT);const bf=hullFn({L:9.2,B:3.3,keel:-1.15,top:u=>1.5+.75*Math.pow(pr(u,.65,1),2)+1.0*ss(u,.32,.24),st:.82,tum:.12,rake:.1});
{for(const s of[-1,1]){mesh(strakeGeo(bf,0,1,s,60,16),M.big,0,0,0,BIG);mesh(railGeo(bf,1,s,.07,50),M.gold,0,0,0,BIG)}mesh(sternGeo(bf),M.big,0,0,0,BIG);const dk=mesh(capGeo(hullFn({L:9.2,B:3.3,keel:-1.15,top:u=>1.35,st:.82,tum:.12,rake:.1}),.86),M.deck,0,0,0,BIG);dk.material=toon({map:M.deck.map,side:DS});
 box(2.1,.1,2.5,M.deck,-3.35,1.95,0,BIG);box(.1,1.0,2.5,M.big,-2.3,1.45,0,BIG);for(const z of[-.7,0,.7]){box(.06,.5,.42,M.gold,-4.75,1.75,z,BIG);box(.09,.4,.32,M.glass,-4.76,1.75,z,BIG)}
 for(const s of[-1,1]){const l=grp(-4.6,2.95,s*1.05,BIG);mesh(CYL,M.gold,0,-.5,0,l).scale.set(.04,.5,.04);box(.24,.3,.24,M.glass,0,.12,0,l);const c=mesh(CONE,M.gold,0,.27,0,l);c.scale.set(.2,.2,.2)}
 for(const s of[-1,1])for(let i=0;i<3;i++){const q=bf(.38+i*.14,.7);const c=mesh(CYLc,M.iron,q.x,q.y,s*(q.z+.18),BIG);c.scale.set(.12,.6,.12);c.rotation.x=PI/2;const r=rbox(.42,.4,.06,.03,M.red,q.x,q.y,s*(q.z+.02),BIG)}
 for(const [x,h,k] of[[1.5,7.2,1],[-1.6,6.4,.86]]){const m=mesh(new THREE.CylinderGeometry(.09,.17,h,12),M.mast,x,1+h/2,0,BIG);for(const [y,w,sh] of[[.62,4.2,2.7],[.93,2.9,1.85]]){const Y=1+h*y,yd=mesh(new THREE.CylinderGeometry(.06,.06,w*k*1.08,8),M.mast,x+.15,Y,0,BIG);yd.rotation.x=PI/2;mesh(sailGeo(w*k,sh*k,.75,.9),y<.8&&x>0?M.sailP:M.cloth,x+.22,Y-.02,0,BIG)}
  mesh(CYLc,M.dark,x,1+h*.66,0,BIG).scale.set(.34,.2,.34);flag(BIG,x,1.15+h,0,x>0?1.7:1.1,x>0?1.0:.5,x>0?M.flagB:M.red,.16);for(const s of[-1,1])for(const d of[-.5,.1])setSeg(mesh(CYL,M.dark,0,0,0,BIG),V(x+d,1.45,s*1.45),V(x,1+h*.64,s*.2),.018)}
 const bs=mesh(CYL,M.mast,4.7,2.0,0,BIG);bs.scale.set(.1,2.6,.1);bs.rotation.z=-1.2;setSeg(mesh(CYL,M.dark,0,0,0,BIG),V(1.6,6.2,0),V(7,2.9,0),.022);setSeg(mesh(CYL,M.dark,0,0,0,BIG),V(1.6,4.6,0),V(5.9,2.45,0),.022);
 // носовая фигура — деревянная акула
 const ff=grp(5.35,1.55,0,BIG);ff.rotation.z=.35;ff.scale.setScalar(.42);mesh(SPH,M.gold,0,0,0,ff).scale.set(1.3,.42,.4);const fn=mesh(CONE,M.gold,-.1,.3,0,ff);fn.scale.set(.32,.6,.09);fn.rotation.z=.4;for(const s of[-1,1]){mesh(SPHs,M.tar,.75,.15,s*.28,ff).scale.setScalar(.08);const p=mesh(CONE,M.gold,.2,-.2,s*.3,ff);p.scale.set(.2,.6,.08);p.rotation.x=s*2.1}shadowAll(BIG)}

// ---------- galleon ----------
const GAL=grp();GAL.rotation.order='YXZ';const GL=28;const gf=hullFn({L:GL,B:7.6,keel:-3.6,top:u=>4.3+3.4*ss(u,.3,.2)+1.5*ss(u,.8,.9),st:.75,tum:.2,rake:.07});
{for(const s of[-1,1]){mesh(strakeGeo(gf,0,1,s,80,22),M.gal,0,0,0,GAL);mesh(railGeo(gf,1,s,.16,70),M.gold,0,0,0,GAL)}mesh(sternGeo(gf),M.gal,0,0,0,GAL);mesh(capGeo(hullFn({L:GL,B:7.6,keel:-3.6,top:u=>3.9,st:.75,tum:.2,rake:.07}),.9),toon({map:M.deck.map,side:DS}),0,0,0,GAL);
 box(6.6,.2,5.2,M.deck,-10.6,6.2,0,GAL);box(.2,3.4,5.2,M.gal,-7.3,4.8,0,GAL);box(4.6,.2,3.6,M.deck,11.2,4.7,0,GAL);
 for(let r=0;r<2;r++)for(let i=-2;i<3;i++){box(.15,1.0,.75,M.gold,-14.1,4.3+r*1.7,i*1.02,GAL);box(.2,.8,.55,M.glass,-14.12,4.3+r*1.7,i*1.02,GAL)}
 for(const s of[-1,0,1]){const l=grp(-14,8.4,s*2.2,GAL);mesh(CYL,M.gold,0,-1,0,l).scale.set(.09,1,.09);box(.6,.8,.6,M.glass,0,.4,0,l);mesh(CONE,M.gold,0,.8,0,l).scale.set(.5,.6,.5)}
 const ports=[];for(const v of[.555,.75])for(let i=0;i<10;i++)for(const s of[-1,1]){const q=gf(.17+i*.066,v);ports.push([q.x,q.y,s*q.z,s])}GAL.userData.ports=ports;
 const I=(g,m)=>{const k=new THREE.InstancedMesh(g,m,ports.length);k.frustumCulled=false;GAL.add(k);k.castShadow=true;return k};const hole=I(new THREE.BoxGeometry(.78,.66,.1),M.tar),lid=I(new THREE.BoxGeometry(.84,.08,.7),M.red),brl=I(new THREE.CylinderGeometry(.15,.21,1.5,12),M.iron),mz=I(new THREE.CylinderGeometry(.2,.2,.16,12),M.ironD);const mm=new THREE.Matrix4(),one=V(1,1,1);
 ports.forEach(([x,y,z,s],i)=>{hole.setMatrixAt(i,mm.compose(V(x,y,z+s*.02),Q0,one));lid.setMatrixAt(i,mm.compose(V(x,y+.48,z+s*.33),new THREE.Quaternion().setFromEuler(new THREE.Euler(s*-.35,0,0)),one));const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(s*PI/2,0,0));brl.setMatrixAt(i,mm.compose(V(x,y-.02,z+s*.55),q,one));mz.setMatrixAt(i,mm.compose(V(x,y-.02,z+s*1.27),q,one))});
 GAL.userData.masts=[[8,20,.92],[0,23,1],[-8.5,18,.8]].map(([x,h,k])=>{const g=grp(x,3,0,GAL);mesh(new THREE.CylinderGeometry(.22,.48,h,12),M.mast,0,h/2,0,g);for(const [y,w,sh] of[[.42,11,5.6],[.7,9,5.2],[.92,6.4,3.8]]){const yd=mesh(new THREE.CylinderGeometry(.16,.16,w*k*1.06,8),M.mast,.4,h*y+.4,0,g);yd.rotation.x=PI/2;mesh(sailGeo(w*k,sh*k,1.7,.9),y<.8&&y>.6?M.sail:M.cloth,.6,h*y+.35,0,g)}
  mesh(CYLc,M.dark,0,h*.47,0,g).scale.set(1,.5,1);flag(g,0,h+.8,0,4,1.5,M.flagN,.4);for(const s of[-1,1])for(const d of[-1.6,-.5,.6])setSeg(mesh(CYL,M.dark,0,0,0,g),V(d,1.2,s*3.2*k),V(0,h*.46,s*.4),.045);return g});
 const b=mesh(CYL,M.mast,14.6,5.4,0,GAL);b.scale.set(.32,7.5,.32);b.rotation.z=-1.12;const fh=grp(16.3,4.2,0,GAL);const bd=mesh(CONE,M.gold,-1.2,-.6,0,fh);bd.scale.set(.55,2.2,.5);bd.rotation.z=-.95;mesh(SPH,M.gold,.85,.75,0,fh).scale.setScalar(.42);const mn=mesh(new THREE.TorusGeometry(.42,.2,8,14),M.gold,.7,.72,0,fh);mn.rotation.y=PI/2;for(const s of[-1,1]){mesh(SPHs,M.tar,1.2,.88,s*.17,fh).scale.setScalar(.08);const wg=mesh(CONE,M.gold,-.2,.2,s*.4,fh);wg.scale.set(.4,1.6,.1);wg.rotation.set(s*.5,0,1.1)};shadowAll(GAL)}

// ---------- wreck ----------
const WRECK=grp();{const f=hullFn({L:11,B:4.4,keel:-2,top:u=>2.2+1.3*ss(u,.3,.22),st:.8,tum:.12,rake:.08});const mt=toon({map:wood('#7f7260','#2b231a',14,44),side:DS});for(const s of[-1,1]){mesh(strakeGeo(f,0,1,s,50,12),mt,0,0,0,WRECK)}mesh(sternGeo(f),mt,0,0,0,WRECK);mesh(capGeo(f,.78),toon({map:wood('#8d7d63','#2b231a',8,45),side:DS}),0,0,0,WRECK);
 for(const [x,y,z,r] of[[1.2,.6,1.98,.8],[-1.9,1.2,2.0,.55],[2.6,1.5,1.5,.45]]){const h=mesh(new THREE.CircleGeometry(r,7),M.tar,x,y,z+.12,WRECK);h.rotation.y=.12}
 const m=mesh(CYL,M.mast,.5,1.4,0,WRECK);m.scale.set(.2,4.2,.2);m.rotation.z=-.25;const m2=mesh(CYL,M.mast,1.5,5.4,0,WRECK);m2.scale.set(.17,3.4,.17);m2.rotation.set(1.9,0,-.4);const rg=mesh(sailGeo(3.2,2.4,.3,.7),M.cloth,1.1,4.2,.3,WRECK);rg.rotation.x=.3;shadowAll(WRECK)}
// ---------- rocks & reef ----------
const rockG=[0,1,2].map(k=>{const g=new THREE.IcosahedronGeometry(1,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);const n=1+.28*sin(_v.x*4.1+k*2)*cos(_v.y*3.3+k)+.18*sin(_v.z*6+k*5);p.setXYZ(i,_v.x*n,_v.y*n,_v.z*n)}return facet(g)});
const rock=(par,x,y,z,sx,sy,sz,k=0,m=M.rock)=>{const r=mesh(rockG[k%3],m,x,y,z,par);r.scale.set(sx,sy,sz);r.rotation.y=k*1.7;r.castShadow=true;return r};
const SPIRE=grp(XROCK,0,0);rock(SPIRE,0,1,0,2.0,5.6,1.9,0);rock(SPIRE,1.6,0,-1.6,1.6,2.6,1.5,1);rock(SPIRE,-.9,-.2,1.0,1.2,1.7,1,2,M.rockD);rock(SPIRE,1,1.4,7.4,1.9,6.6,1.8,2);rock(SPIRE,-.8,0,8.4,1.6,2.6,1.5,1,M.rockD);rock(SPIRE,7,0,-7,3,5,3,1);rock(SPIRE,12,0,12,4,8,3,0,M.rockD);
rock(WRECK.parent,XWR+2,-1.4,-9,3.2,2.0,2.4,0,M.rockD).name='wr';rock(S,XWR-5,-1,-9.5,2,2.2,2,1).name='wr';rock(S,XWR+7,-.6,-8,1.6,2.1,1.6,2).name='wr';const wrR=S.children.filter(o=>o.name=='wr');
const REEF=grp(XREEF,0,0);const REEFF=grp(XREEF,0,0);for(let i=0;i<15;i++){const x=(hash(i)-.5)*8,z=(hash(i+20)-.5)*6;rock(REEF,x,-2.7-.35*Math.abs(x)-.4*hash(i+3),z,1.2+hash(i+5),1.15,1.2+hash(i+6),i,i%2?M.rock:M.rockD)}rock(REEF,0,-6.5,0,7,3.6,4,1,M.rockD);rock(REEF,1,-14,0,14,7,7,2,M.rockD);
for(let i=0;i<16;i++){const x=(hash(i+40)-.5)*7,z=.6+3*hash(i+41),y=-1.95-.33*Math.abs(x);const c=grp(x,y,z,REEF);const m=[M.coral,M.coral2,M.weed][i%3];for(let k=0;k<4;k++){const q=mesh(i%3==2?CONE:CYL,m,0,0,0,c);q.scale.set(.055,.3+.25*hash(i*4+k),.055);q.rotation.set((hash(i+k*3)-.5)*1.3,0,(hash(i*2+k)-.5)*1.3);if(i%3!=2)mesh(SPHs,m,0,0,0,c).scale.setScalar(.09)}}
for(const [x,z,s,h,k] of[[0,-4.6,1.3,1.5,0],[1,4.8,1.4,1.7,1],[-1.5,-8,1.8,2.4,2],[1.5,8.6,2,2.8,0],[3,-12.5,2.5,3.6,1],[3,13,2.4,3.3,2]])rock(REEFF,x,-.4,z,s,h,s,k,k%2?M.rock:M.rockD);
const CRAB=grp(XREEF+.4,-1.5,2.2);{const c=toon({color:0xe8452f});mesh(SPH,c,0,0,0,CRAB).scale.set(.24,.15,.18);for(const s of[-1,1]){mesh(CYL,c,s*.09,.1,.06,CRAB).scale.set(.02,.14,.02);mesh(SPHs,M.white,s*.09,.27,.07,CRAB).scale.setScalar(.055);mesh(SPHs,M.tar,s*.09,.27,.12,CRAB).scale.setScalar(.026);mesh(SPHs,c,s*.34,.1,.08,CRAB).scale.set(.11,.09,.07);for(let k=0;k<3;k++){const l=mesh(CYL,c,s*.18,-.03,-.08+k*.08,CRAB);l.scale.set(.018,.22,.018);l.rotation.z=-s*2.1}}}

// ---------- shark (нос в +x) ----------
const SHK=grp();const shB=grp(0,0,0,SHK),shT1=grp(-.65,0,0,SHK),shT2=grp(-.75,0,0,shT1),shJ=grp(.72,-.12,0,SHK);
{mesh(SPH,M.sharkT,.15,.04,0,shB).scale.set(1.12,.4,.38);mesh(SPH,M.sharkB,.12,-.08,0,shB).scale.set(1.02,.33,.345);mesh(SPH,M.sharkT,-.3,.02,0,shT1).scale.set(.78,.27,.24);mesh(SPH,M.sharkB,-.26,-.05,0,shT1).scale.set(.7,.22,.21);mesh(SPH,M.sharkT,-.28,.02,0,shT2).scale.set(.5,.13,.11);
 const tf=(y,l,r)=>{const f=mesh(CONE,M.sharkT,-.62,0,0,shT2);f.scale.set(.2,l,.05);f.rotation.z=r;f.position.y=y};tf(.02,.75,.65);tf(0,.5,PI-.6);const df=mesh(CONE,M.sharkT,.02,.3,0,shB);df.scale.set(.34,.78,.06);df.rotation.z=.42;for(const s of[-1,1]){const p=mesh(CONE,M.sharkT,.3,-.12,s*.26,shB);p.scale.set(.2,.75,.05);p.rotation.set(s*2.0,0,.35);
  mesh(SPHs,M.white,.78,.17,s*.225,shB).scale.setScalar(.095);mesh(SPHs,M.tar,.83,.175,s*.285,shB).scale.setScalar(.05);const br=box(.22,.04,.05,M.tar,.79,.285,s*.25,shB);br.rotation.z=-.4;for(let k=0;k<3;k++){const gl=box(.02,.2,.02,M.tar,.32-k*.08,.02,s*.37,shB);gl.rotation.z=.15}}
 mesh(SPH,M.mouthR,.12,.06,0,shJ).scale.set(.36,.1,.23);mesh(SPH,M.sharkB,.08,-.03,0,shJ).scale.set(.38,.1,.25);for(let i=0;i<9;i++){const a=-1.25+2.5*i/8;const t=mesh(CONE,M.white,.1+.34*cos(a),.03,.215*sin(a),shJ);t.scale.set(.035,.11,.035);const u=mesh(CONE,M.white,.78+.37*cos(a),-.1,.215*sin(a),shB);u.scale.set(.035,.11,.035);u.rotation.z=PI}shadowAll(SHK)}
const Xa=V(1,0,0);function shark(p,dir,t,jaw=0,s=1,sw=1){SHK.visible=true;SHK.scale.setScalar(s);SHK.position.copy(p);const d=dir.clone().normalize();const z=Math.abs(d.y)>.92?V(0,0,1):new THREE.Vector3().crossVectors(d,UP).normalize();const y=new THREE.Vector3().crossVectors(z,d).normalize();SHK.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d,y,z));shT1.rotation.y=.3*sin(t*9)*sw;shT2.rotation.y=.45*sin(t*9-1)*sw;shJ.rotation.z=-.75*jaw}

// ---------- people ----------
const brimG=(n,r0,r1,up,co)=>{const p=[],ix=[],N=60;for(let i=0;i<=N;i++){const a=i/N*2*PI,c=(1+cos(n*a))/2;const r=lerp(r1*.8,r1,Math.pow(c,1.5)),y=up*(1-Math.pow(c,co));p.push(r0*sin(a),0,r0*cos(a),r*sin(a),y,r*cos(a));if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const pts=[];for(let i=0;i<N;i++)pts.push(V(p[i*6+3],p[i*6+4],p[i*6+5]));return [g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,.011,6,true)]};
function hat(P,n,col,up,feather){const h=grp(0,.12,-.01,P.head);h.rotation.x=-.1;const [b,tr]=brimG(n,.12,.33,up,.8);mesh(b,toon({color:col,side:DS}),0,0,0,h);mesh(tr,M.gold,0,0,0,h);const c=mesh(SPH,toon({color:col}),0,.01,0,h);c.scale.set(.165,.15,.165);if(feather){const f=mesh(SPHs,toon({color:feather}),.17,.2,-.06,h);f.scale.set(.035,.2,.07);f.rotation.set(-.6,0,-.35)}P.hat=h;shadowAll(h);return h}
const HERO=makePerson({skin:0xe8ac7e,shirt:0xf7f3ea,pants:0x3b4a6b,hair:0x3a2014,iris:0x2f8f6a,ph:.4});BOAT.add(HERO.r);hat(HERO,3,0x2a2230,.17,0xe23b34);
{const hd=HERO.head,h=toon({color:0x3a2014});const be=mesh(SPH,h,0,-.105,.045,hd);be.scale.set(.128,.105,.115);const bt=mesh(CONE,h,0,-.13,.09,hd);bt.scale.set(.075,.17,.06);bt.rotation.x=PI-.25;for(const s of[-1,1]){const m=mesh(SPHs,h,s*.042,-.048,.155,hd);m.scale.set(.05,.016,.02);m.rotation.z=s*.25;const hr=mesh(SPHs,h,s*.13,-.04,-.05,hd);hr.scale.set(.045,.15,.08)}const e=mesh(new THREE.TorusGeometry(.028,.008,6,14),M.gold,.165,-.06,0,hd);HERO.mouth.position.z=.15;HERO.mouth.position.y=-.082;shadowAll(hd)}
const sash=mesh(new THREE.TorusGeometry(1,.28,6,18),M.red,0,0,0,HERO.r);const bareM=[HERO.torso,HERO.belly,HERO.arm[0].u,HERO.arm[1].u];const chest=mesh(SPHs,toon({color:0x3a2014}),0,0,0,HERO.torso);chest.position.set(0,.35,.93);chest.scale.set(.3,.2,.08);
HERO.leg.forEach(l=>{l.l.material=toon({color:0x5a3520})});
addProp(HERO,'hammer',g=>{mesh(CYL,M.mast,0,-.05,0,g).scale.set(.022,.38,.022);rbox(.24,.12,.12,.02,M.iron,0,.34,0,g)});addProp(HERO,'brush',g=>{mesh(CYL,M.mast,0,-.05,0,g).scale.set(.02,.34,.02);const b=mesh(CYL,M.tar,0,.27,0,g);b.scale.set(.05,.14,.05)});addProp(HERO,'sword',g=>{const b=rbox(.05,.8,.015,.006,toon({color:0xdfe8ee}),0,.5,0,g);mesh(SPHs,M.gold,0,.08,0,g).scale.set(.1,.03,.06)});
const ADM=makePerson({skin:0xf2c09a,shirt:0x27468f,pants:0xf0ead8,hair:0xf2f0ea,iris:0x5a4a9a,vest:0xf3e8c8,sleeve:0x27468f,ph:1.7});S.add(ADM.r);hat(ADM,2,0x1f2c55,.26,0xffffff);ADM.hat.rotation.y=PI/2;
{const hd=ADM.head,w=toon({color:0xf4f2ec});for(const s of[-1,1]){for(let k=0;k<3;k++)mesh(SPHs,w,s*(.15+.012*k),-.02-.085*k,-.02,hd).scale.set(.06,.05,.075);const m=mesh(SPHs,w,s*.055,-.045,.152,hd);m.scale.set(.065,.018,.022);m.rotation.z=-s*.35;const ck=mesh(SPHs,toon({color:0xf09a80}),s*.085,-.03,.115,hd);ck.scale.set(.032,.026,.02)}mesh(SPHs,toon({color:0xf0a58a}),0,-.005,.165,hd).scale.set(.045,.045,.05);const ch=mesh(SPH,toon({color:0xf2c09a}),0,-.13,.05,hd);ch.scale.set(.11,.06,.1);shadowAll(hd)}
const epa=[0,1].map(()=>{const g=grp(0,0,0,ADM.r);mesh(SPHs,M.gold,0,0,0,g).scale.set(.1,.035,.085);for(let i=0;i<5;i++){mesh(SPHs,M.gold,(i-2)*.035,-.05,.05,g).scale.set(.014,.05,.014)}return g});const coat=mesh(new THREE.CylinderGeometry(.19,.29,.5,16,1,true,.5,2*PI-1),toon({color:0x27468f,side:DS}),0,0,0,ADM.r);const jab=mesh(SPHs,M.white,0,0,0,ADM.r);
addProp(ADM,'sword',g=>{rbox(.045,.85,.015,.006,toon({color:0xe8eef4}),0,.5,0,g);mesh(SPHs,M.gold,0,.08,0,g).scale.set(.1,.03,.06)});
const JO=(P,su,sl)=>{P.j=[0,1].flatMap(i=>[[P.arm[i].u,.068,su],[P.arm[i].l,.057,sl],[P.leg[i].u,.088,P.leg[i].u.material],[P.leg[i].l,.079,P.leg[i].u.material]].map(([m,r,mt])=>{const q=mesh(SPHs,mt||m.material,0,0,0,P.r);q.scale.setScalar(r);q.castShadow=true;return [q,m]}))};JO(HERO);JO(ADM);const joints=P=>P.j.forEach(([q,m])=>q.position.copy(m.position));
function poseA(o,t){posePerson(ADM,o,t);joints(ADM);const q=ADM.torso.quaternion;ADM.torso.scale.set(.235,.29,.2);ADM.belly.scale.set(.2,.24,.17);ADM.belt.visible=false;[0,1].forEach(i=>{epa[i].position.copy(ADM.arm[i].u.position);epa[i].position.y+=.055;epa[i].quaternion.copy(q)});ADM.mouth.scale.multiplyScalar(1.5);coat.position.copy(V(0,-.12,-.01).applyQuaternion(q)).add(V(0,o.hip??.88,0));coat.quaternion.copy(q);jab.position.copy(V(0,.5,.15).applyQuaternion(q)).add(V(0,o.hip??.88,0));jab.scale.set(.07,.1,.05);}
const RAFT2=grp();RAFT2.rotation.order='YXZ';const logs2=mkLogs(RAFT2);
// ящики галеона
const CR=[];for(let i=0;i<7;i++){const g=grp();if(i%3==2){const b=mesh(CYLc,M.crate,0,0,0,g);b.scale.set(.32,.75,.32);for(const y of[-.25,.25]){const r=mesh(new THREE.TorusGeometry(.325,.03,6,18),M.iron,0,y,0,g);r.rotation.x=PI/2}}else{rbox(.72,.62,.62,.03,M.crate,0,0,0,g);for(const s of[-1,1])box(.76,.1,.66,M.dark,0,s*.24,0,g)}shadowAll(g);CR.push(g)}
const HATF=grp();{const [b,tr]=brimG(2,.12,.33,.26,.8);mesh(b,toon({color:0x1f2c55,side:DS}),0,0,0,HATF);mesh(tr,M.gold,0,0,0,HATF);const c=mesh(SPH,toon({color:0x1f2c55}),0,.01,0,HATF);c.scale.set(.165,.15,.165)}
const PAR=grp();{const g1=toon({color:0x35b34a}),g2=toon({color:0xffd23f});mesh(SPHs,g1,0,.1,0,PAR).scale.set(.075,.12,.075);mesh(SPHs,g1,0,.25,.02,PAR).scale.setScalar(.07);const b=mesh(CONE,M.coral2,0,.25,.075,PAR);b.scale.set(.03,.08,.03);b.rotation.x=2.1;for(const s of[-1,1]){mesh(SPHs,M.white,s*.045,.27,.05,PAR).scale.setScalar(.024);mesh(SPHs,M.tar,s*.055,.27,.066,PAR).scale.setScalar(.012);mesh(SPHs,g2,s*.07,.1,-.01,PAR).scale.set(.02,.1,.055)}const tl=mesh(SPHs,M.red,0,-.05,-.07,PAR);tl.scale.set(.03,.14,.03);tl.rotation.x=.5}

// ---------- fx ----------
const puffs=new Inst(new THREE.IcosahedronGeometry(1,2),toon({color:0xffffff}),1800,true),chips=new Inst(new THREE.BoxGeometry(1,1,1),toon({color:0xffffff}),500,true),rain=new Inst(new THREE.BoxGeometry(1,1,1),basic({color:0xcfe6f5,transparent:true,opacity:.55,depthWrite:false}),700),fire=new Inst((()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);const k=hash(Math.round(_v.x*50)*3+Math.round(_v.y*50)*7+Math.round(_v.z*50)*13)>.5?1.35:.62;p.setXYZ(i,_v.x*k,_v.y*k,_v.z*k)}return facet(g)})(),basic({color:0xffffff}),260,true),balls=new Inst(SPHs,M.ironD,40);
rain.m.layers.set(1);const POOLS=[puffs,chips,rain,fire,balls];
const puff=(x,y,z,s,c=0xffffff)=>{if(s>.004)puffs.put(_p.set(x,y,z),Q0,_s.set(s,s*.9,s),c)};
function splash(t,t0,x,y,z,s=1,n=18){n=Math.round(n*1.7);const k=t-t0;if(k<0||k>1.3)return;for(let i=0;i<n;i++){const a=i/n*2*PI+hash(i+t0),r=(.25+.9*hash(i*3+t0))*s,v=(3.2+2.8*hash(i*7+t0))*Math.sqrt(s);const h=v*k-6.5*k*k;if(h<-.3)continue;puff(x+cos(a)*r*(.35+k*1.7),y+h,z+sin(a)*r*(.35+k*1.7),Math.pow(s,.8)*.125*(1-k/1.35)*(.4+1.1*hash(i*11))*Math.min(1,k*9),i%3?0xffffff:0xbfeaf5)}}
function smoke(t,t0,x,y,z,s=1,n=14,dir=[0,0,0],life=1.8,col=0xf1ece2){const k=t-t0;if(k<0||k>life)return;const u=k/life,e=eo(u);for(let i=0;i<n;i++){const a=hash(i+t0)*6.28,b=hash(i*3+t0)-.3,f=hash(i*9+1);puff(x+(cos(a)*1.0+dir[0]*(f*2.4+.2))*(.18+e)*s,y+(b*1.0+dir[1]*f*2+.8*u)*e*s,z+(sin(a)*1.0+dir[2]*(f*2.4+.2))*(.18+e)*s,s*.4*(.4+.75*f)*Math.sin(PI*Math.pow(u,.45))*(1-u*.4),i%4?col:0xcfc6ba)}}
function boom(t,t0,x,y,z,s=1){const k=t-t0;if(k<0)return;if(k<.35)for(let i=0;i<14;i++){const a=hash(i+t0)*6.28,b=hash(i*5+t0)*3-1.2,r=eo(k/.35)*s*(.3+.9*hash(i*2));fire.put(_p.set(x+cos(a)*r,y+b*r*.7,z+sin(a)*r),Q0,_s.setScalar(s*.55*(1-k/.38)),[0xffffff,0xffe26a,0xff8a2a][i%3])}smoke(t,t0+.05,x,y,z,s*1.5,22,[0,0,0],2.0,0x8a8078)}
function debris(t,t0,x,y,z,n=16,s=1,c=0xb57a40){const k=t-t0;if(k<0||k>2)return;for(let i=0;i<n;i++){const a=hash(i*2+t0)*6.28,v=(1.5+3.5*hash(i*3+t0))*s,vy=(3+5*hash(i*5+t0))*Math.sqrt(s);const Y=y+vy*k-5.5*k*k;if(Y<-.6)continue;_q.setFromEuler(_e.set(k*9*hash(i),k*7*hash(i+3),i));chips.put(_p.set(x+cos(a)*v*k,Y,z+sin(a)*v*k),_q,_s.set(.5*s*(.4+hash(i+8)),.07*s,.13*s),i%3?c:0x7a4a22)}}
const flash1=(t,t0,p,s)=>{const k=t-t0;if(k>=0&&k<.12)fire.put(p,Q0,_s.setScalar(s*(1-k/.2)),0xfff0a0)};

// ---------- environments ----------
const ENV={day:{top:0x2f8fd8,bot:0xd8f0f2,fog:[0xcfeaf0,50,420],sun:2.5,hemi:1.15,sd:[.5,.75,.55],sa:.5,cl:1,w:[0x0f6fa8,0x1f9cc4,0x5fd0d8],sc:0xfff6d8,hs:0xfff8ec,hg:0x7fc4d0},
 gale:{top:0x47708f,bot:0xc3d5d6,fog:[0xb4c9cd,30,240],sun:1.7,hemi:1.15,sd:[-.4,.7,.6],sa:.1,cl:1,w:[0x1d5a7c,0x2f7f9c,0x7fbcc4],sc:0xdfeef0,hs:0xeaf4f8,hg:0x6a98a4},
 storm:{top:0x141c2e,bot:0x4c6272,fog:[0x43586a,12,110],sun:.9,hemi:1.0,sd:[.4,.8,.5],sa:0,cl:.9,w:[0x0e2a40,0x1c4a60,0x4a8492],sc:0x9fc4d0,hs:0xb6cfe4,hg:0x35566a},
 mist:{top:0x6fb6b8,bot:0xffe9c9,fog:[0xf3e2c6,18,130],sun:2.1,hemi:1.15,sd:[-.5,.55,.6],sa:.6,cl:.8,w:[0x1f7a86,0x3aa6a4,0x93dcc8],sc:0xfff0c8,hs:0xfff2dc,hg:0x8cc4b8},
 war:{top:0x3b2748,bot:0xff9d5c,fog:[0xe58a5c,30,260],sun:2.1,hemi:.95,sd:[.55,.42,.6],sa:.6,cl:1,w:[0x23335e,0x48517f,0xe08a6a],sc:0xffc58a,hs:0xffd9c0,hg:0x5a4a7a},
 gold:{top:0x3a7fc4,bot:0xffd98a,fog:[0xffdca0,60,460],sun:2.7,hemi:1.1,sd:[.6,.5,.6],sa:.8,cl:1,w:[0x14698f,0x2a9db0,0xffd890],sc:0xfff0b8,hs:0xfff0d0,hg:0x86bcc0}};
let SUN=V(.5,.75,.45),curEnv='';
function setEnv(k){const e=ENV[k];skyU.top.value.set(e.top);skyU.bot.value.set(e.bot);S.fog.color.set(e.fog[0]);S.fog.near=e.fog[1];S.fog.far=e.fog[2];sunL.intensity=e.sun;hemi.intensity=e.hemi;SUN=V(...e.sd).normalize();skyU.sunDir.value.copy(V(-e.sd[0],e.sd[1]*.45,-e.sd[2]));skyU.sunAmt.value=e.sa;skyU.cloud.value=e.cl;
 hemi.color.set(e.hs);hemi.groundColor.set(e.hg);sunL.color.set(k=='war'?0xffc490:k=='gold'?0xffe4b0:0xfff4e4);[wU.deep,wU.mid,wU.lite].forEach((u,i)=>u.value.set(e.w[i]));wU.fogC.value.set(e.fog[0]);wU.fogN.value=e.fog[1];wU.fogF.value=e.fog[2];wU.sun.value.copy(skyU.sunDir.value).normalize();wU.sunC.value.set(e.sc)}

// ---------- state ----------
const spread=t=>{let s=.02;if(t>T.WAVE&&t<T.NAM+.3){s=lerp(.02,.38,ss(t,T.RAZ-.3,T.SHP+.5));s=lerp(s,.0,ss(t,T.TIE-.1,T.NAM));}if(t>=T.NAM)s=0;return s};
const gapS=t=>.42*ss(t,T.LEZ-.1,T.LEZ+.25)*(1-ss(t,T.DOSK,T.DOSK+.25));
const heelT=t=>{ // крен
 if(t<T.KLAD-.3||t>T.STORM)return 0;const k=ss(t,T.KLAD-.25,T.KLAD+.6)*(t<T.KEEL-.05?1:.8);if(t<T.STAND-.1)return 1.05*k+.05*sin(t*3)*k;const u=t-(T.STAND-.1);return .84*Math.exp(-u*1.15)*cos(u*4.6)};
const LP=(P,x,y,z)=>{const o=P.r,a=o.rotation.y,rx=x-o.position.x,rz=z-o.position.z;return [rx*cos(a)-rz*sin(a),y-o.position.y,rx*sin(a)+rz*cos(a)]};
function galPose(t){let x,z=-7.5,y=0,p=0,r=.02*sin(t*.9),yaw=0;const B=BOAT.position.x;
 if(t<T.LEZ){x=key([[0,-31],[T.MIMO,-17],[T.YAD,1],[T.HA,7],[T.WAVE+.5,18],[T.TIE,46],[T.LEZ,80]],t)}
 else if(t>=T.AGAIN-.1&&t<T.SOR2-.05){x=lerp(-46,-25,pr(t,T.AGAIN-.1,T.SOR2));z=-3.5}
 else if(t>=T.SOR2-.05&&t<T.REEF-.1){x=lerp(-6,1,pr(t,T.SOR2,T.REEF));z=-15}
 else if(t>=T.REEF-.1&&t<T.SMALL-.05){x=-25;z=0}
 else if(t>=T.SMALL-.05&&t<T.POZ-.03){z=0;x=XREEF-13.2-6.5*Math.max(0,T.HR-t)-B;const k=t-T.HR;if(k>0){p=.07*eo(cl(k/.35))+.012*sin(k*14)*Math.exp(-k*2);y=.7*eo(cl(k/.35));r=.05*sin(k*9)*Math.exp(-k*1.5)}
  const s=pr(t,T.HIT+.3,T.POZ+.3);if(s>0){p+=.42*ei(s)*1+.1*s;y-=9*s*s+1.2*s;r+=.35*eio(s)}}
 else return null;return {x:B+x,y:y+waveH(B+x,z,t)*.4,z,p,r,yaw}}
const HOPS=(t,f)=>Math.abs(sin(t*f));
const GRIP=.62;
function heroPose(t){ // → {x,z,yaw,floor,...поза}; координаты в системе лодки
 const F=t>T.DOSK-.6?DECKY+.04:LOGR-.01;const o={x:0,z:0,yaw:PI/2,F,hip:.88,hand:[[-.26,.66,.05],[.26,.66,.05]]};
 const P=(n)=>Object.assign(o,n);const wob=sin(t*7),b=(x,y,z)=>['B',x,y,z];
 if(t<T.PRAV)return P({x:.35,hy:.12*sin(t*2),hand:[[-.33,.86,.03],[.34,1.62+.05*sin(t*5),.52]],foot:[[-.2,0,-.06],[.22,.0,.26]],hip:.85,mouth:.35+.35*HOPS(t,8),brow:.7,lean:-.08});
 if(t<T.MIMO){const k=bump(t,T.PRAV+.15,T.TRI+.7);const r=t*17;return P({x:.35,lean:-.1+.3*sin(t*6)*k,side:.18*sin(t*9)*k,hip:.84-.04*k,foot:[[-.2,.12*Math.max(0,sin(r))*k,.16*cos(r)*k],[.22,.12*Math.max(0,-sin(r))*k,-.16*cos(r)*k+.05]],hand:[[-.62,1.2+.35*sin(t*13),.1],[.62,1.2-.35*sin(t*13),.1]],mouth:.8*k+.1,brow:.9*k,hp:.25*k+.35*ss(t,T.TRI-.1,T.TRI+.25)})}
 if(t<T.WAVE-.3){const k=ss(t,T.MIMO,T.MIMO+.6);return P({x:-.1,yaw:lerp(PI/2,PI-.5+.35*pr(t,T.SOROK,T.WAVE),k),hp:-.42*k,hand:[[-.3,.7,.05],[.2,1.55,.24]],hip:.84,mouth:.7*k,brow:.9,side:.05*wob})}
 if(t<T.LEZ-.1){const s=spread(t),d=Math.min(.86,.24+.54*0+s*1.75);const pull=ss(t,T.ROPE,T.ROPE+.35),tie=ss(t,T.TIE,T.NAM);const hh=Math.sqrt(Math.max(.02,.86*.86-(d-.1)**2));
  const hy=hh*.98;const j=t>T.NAM+.12?bump(t,T.NAM+.15,T.NAM+.6)*.2:0;return P({x:.1,yaw:PI/2,hip:hy+j,foot:[[-d,j,0],[d,j,0]],hand:pull>0?[[lerp(-.6,-.32,tie),lerp(1.1,.75,tie)*lerp(.55,1,hy/.86)+.05*sin(t*18)*(1-tie),.3],[lerp(.6,.32,tie),lerp(1.1,.75,tie)*lerp(.55,1,hy/.86)-.05*sin(t*18)*(1-tie),.3]]:[[-.66,hy+.35+.12*sin(t*16),.1],[.66,hy+.35-.12*sin(t*16),.1]],mouth:t<T.ROPE?.95:.35,brow:t<T.ROPE?1:-.6,lean:.12*pull,side:.08*sin(t*11)*(1-tie),hp:t<T.ROPE?.25*sin(t*3):.1})}
 if(t<T.LOV+.05){const j=.55*HOPS(t-T.LEZ,5.2);return P({x:-.75,z:-.15,yaw:PI/2,hip:.8+j,foot:[[-.42,j+.12*sin(t*20),.05],[.42,j-.12*sin(t*20),.05]],hand:[[-.6,1.5+.1*sin(t*22),.1],[.6,1.5-.1*sin(t*22),.1]].map(h=>[h[0],h[1]+j*.6,h[2]]),mouth:1,brow:1,hp:.35})}
 if(t<T.PAL-.25){let last=null,ti=0;for(let i=0;i<10;i++){const q=plankT(i);if(q<=t+.3&&q>ti){ti=q;last=i}}const px=last==null?-1:-1.75+last*.39;const hx=cl(px-.62,-1.6,1);const hit=HOPS(t,10);const pv=lerp(-.9,hx,1);return P({x:pv,z:.1,hip:.56,lean:.62,foot:[[-.24,0,.0],[.2,0,.22]],hand:[[-.14,.3,.6],[.18,.32+.5*hit,.6]],prop:'hammer',mouth:.4,brow:-.7,hp:.05})}
 if(t<T.AK2){const k=t-T.PAL,j=.34*Math.max(0,sin(pr(t,T.PAL+.12,T.PAL+.6)*PI));return P({x:-.2,z:.1,yaw:PI/2-.3,hip:.88+j,foot:[[-.2,j,.02],[.2,j,.02]],hand:[[-.33,.86+j,.03],[.33,.86+j,.03]],mouth:j>.05?.9:.4,brow:.6})}
 if(t<T.MAST){const a=(t-T.AK2)*2.1;return P({x:-.2,z:0,yaw:PI/2-.6,hy:.9*sin(a),hp:.15,hand:[[-.36,1.02,.28],[.36,1.02+.03*wob,.28]],hip:.8,brow:.8,mouth:.35})}
 if(t<T.RUB-.35)return P({x:-.42,z:0,yaw:PI/2,hip:.74,lean:.42,foot:[[-.18,0,-.35],[.18,0,.05]],hand:[[-.1,1.0+.35*HOPS(t,4),.62],[.1,1.25-.3*HOPS(t,4),.64]],mouth:.4,brow:-.6});
 if(t<T.RUB+.45){const k=ss(t,T.RUB-.35,T.RUB+.1);return P({x:-.42,yaw:PI/2-.5,hand:[[-.2,lerp(1.0,2.0,k),.12],[.2,lerp(1.0,2.0,k),.12]],hp:-.2,mouth:.3,brow:.4})}
 if(t<T.GO-.05)return P({x:-.42,yaw:PI/2-.55,hand:[[-.3,1.12,.26],[.3,1.12,.26]],hip:.86,mouth:.35,brow:.9,side:.05*sin(t*30),hr:.1});
 if(t<T.OAR-.12)return t<T.ROCK?P({x:-.5,yaw:PI/2-.25,hand:[[-.3,.85,.03],[.3,1.95+.08*sin(t*12),.2]],lean:-.12,mouth:.9,brow:.9,foot:[[-.2,0,-.1],[.2,0,.2]]}):P({x:.75,z:.35,yaw:PI/2,hand:[[-.7,1.4+.3*sin(t*17),.1],[.7,1.4-.3*sin(t*17),.1]],mouth:1,brow:1,hip:.8,hp:.1});
 if(t<T.KLAD-.15){const s=.38*sin(pr(t,T.OAR+.2,T.PASS+.7)*PI)+.04*wob;return P({x:-1.12,z:.42,yaw:PI/2+.35,hip:.78,lean:-.05,side:-s*.5,foot:[[-.28,0,.15],[.3,0,-.1]],oar:1,mouth:t>T.PASS?1:.4,brow:t>T.PASS?.9:-.8})}
 if(t<T.KEEL-.05)return P({x:.0,z:0,yaw:PI/2,hip:.8,hang:1,mouth:1,brow:1});
 if(t<T.STAND-.05)return P({swim:1,hip:.88});
 if(t<T.STORM-.02){const h=heelT(t);return P({x:-.45,z:0,yaw:PI/2-.2,side:h*.9,hand:[[-.62,1.15+h*.5,.1],[.62,1.15-h*.5,.1]],hip:.84,mouth:.7,brow:.8,foot:[[-.26,0,0],[.26,0,0]]})}
 if(t<T.BORT-.05){const k=HOPS(t,5);return P({x:-.5,z:.1,yaw:-.3,hip:.66,lean:.45-.5*k,hand:[[-.2,lerp(.35,1.15,k),.5],[.2,lerp(.35,1.15,k),.5]],mouth:.8,brow:.9,foot:[[-.24,0,-.1],[.24,0,.1]]})}
 if(t<T.SMOL-.05){const k=ss(t,T.BORT,T.SMOL-.2);return P({x:.3,z:.35,yaw:.1,hip:lerp(.5,.86,k),lean:.35*(1-k)+.1,foot:[[-.24,0,-.1],[.24,0,.08]],hand:[[-.35,lerp(.3,1.0,k),.5],[.35,lerp(.3,1.0,k),.5]],mouth:.6,brow:-.8})}
 if(t<T.DRY-.03)return P({x:.1+.5*pr(t,T.SMOL,T.DRY),z:1.55,yaw:PI,F:-.38,hip:.8,rope:1,foot:[[-.25,.35,.2],[.25,.2,.2]],hand:[[-.3,1.75,.25],[.24+.2*sin(t*9),1.0+.08*cos(t*9),.32]],prop:'brush',mouth:.35,brow:-.3,hy:.2*sin(t*2)});
 if(t<T.RIF-.12)return P({x:-.3,z:0,yaw:PI/2-.75,hand:[[-.42,1.05,.2],[.42,1.05,.2]],hip:.85,mouth:.7,brow:.8,lean:-.1});
 if(t<T.CAN+.1)return P({x:-.4,z:.1,yaw:PI-.35,hand:[[-.3,.85,.05],[.28,1.45,.55]],mouth:.5,brow:.8,hip:.87});
 if(t<T.FIRE-.12)return P({x:.2,z:.1,yaw:PI/2,hand:[[-.4,1.35,.35],[.4,1.35,.35]],mouth:.9,brow:1,hip:.8});
 if(t<T.LASH-.05){const f=t-T.BALL;if(f<0)return P({x:.4,z:-.25,yaw:.55,hip:.8,lean:.2,hand:[[-.3,1.1,.1],[.25,.95,.55]],mouth:.4,brow:-.4});const k=eo(cl(f/.45));return P({x:lerp(.4,.55,k),z:lerp(-.25,-.5,k),yaw:.4,ride:k,hip:.55,lean:-.35+.12*sin(t*9),mouth:1,brow:1,foot:[[-.3,.25+.2*sin(t*15),.5],[.3,.25-.2*sin(t*15),.5]]})}
 if(t<T.PIR-.05){const k=HOPS(t,4);return P({x:.35,z:-.15,yaw:.75,hip:.62,lean:.35-.3*k,foot:[[-.25,0,-.2],[.2,0,.2]],hand:[[-.1,.6+.2*k,.5-.15*k],[.15,.55+.2*k,.55-.15*k]],mouth:.4,brow:-.7})}
 if(t<T.AGAIN-.08)return P({x:.72,z:.0,yaw:PI/2-.75,hip:.86,lean:-.06,foot:[[-.2,0,-.12],[.22,.02,.22]],hand:[[-.34,.86,.03],[.42,1.75+.06*sin(t*4),.35]],prop:'sword',mouth:.5+.4*HOPS(t,7),brow:.5,hy:-.1});
 if(t<T.SOR2-.03){const k=ss(t,T.AGAIN+.3,T.AGAIN+.75);return P({x:1.72,z:-.12,yaw:PI/2+2.2*k,hand:[[lerp(-.33,-.5,k),lerp(.86,1.5,k),.1],[lerp(.33,.5,k),lerp(.86,1.5,k),.1]],mouth:.5+.5*k,brow:.5+.5*k,hip:.87-.06*k})};
 if(t<T.ZALP)return P({x:-.2,z:0,yaw:PI-.35,hand:[[-.4,1.15,.3],[.4,1.15,.3]],hip:.8,mouth:.5,brow:1,hp:-.25,side:.05*wob});
 if(t<T.REEF-.08)return P({x:-.55,z:.2,yaw:PI/2-.5,hip:.48,lean:.45,foot:[[-.28,0,-.1],[.28,0,.15]],hand:[[-.16,1.02,.36],[.16,1.02,.36]],mouth:.9,brow:1,hp:.3});
 if(t<T.HR-.02)return P({x:-1.12,z:.42,yaw:PI/2+.35,hip:.76,lean:t>T.SMALL?.12:-.05,foot:[[-.28,0,.15],[.3,0,-.1]],oar:1,mouth:t>T.SMALL?.15:.9,brow:t>T.SMALL?1:-.8,hy:t<T.SMALL?.35*sin(t*5):0});
 if(t<T.POZ-.03){const f=t-(T.SHOT);return P({x:.45,z:-.65,yaw:.15,hip:f>0?.86:.74,lean:f>0?-.1:.3,hand:f>.9?[[-.4,1.9+.15*sin(t*13),.1],[.4,1.9-.15*sin(t*13),.1]]:f>0?[[-.3,.9,.1],[.3,.9,.1]]:[[-.28,1.05,.1],[.3,.9,.55]],mouth:f>0?1:.3,brow:f>0?.9:-.7})}
 return P({x:2.6,z:0,F:1.08,yaw:PI/2-.35,hip:.86,foot:[[-.2,0,-.1],[.2,0,.18]],hand:[[-.33,.87,.03],[.36,1.72+.05*sin(t*3),.38]],prop:'sword',mouth:.45,brow:.7,lean:-.06})}

const fwd=new THREE.Vector3();
function update(t,shot){for(const p of POOLS)p.begin();setWave(t);
 // boat transform
 const x=bx(t),z=bz(t);const big=t>=T.POZ-.03;const L=big?3.2:1.6,B=big?1.2:.75;
 let yaw=0;if(t<T.GUST){const e=.05;yaw=-Math.atan2(bz(t+e)-bz(t-e),Math.max(.4,X0(t+e)-X0(t-e)))}if(t>T.HR-.03&&t<T.POZ-.03)yaw=-PI/2;
 const hF=waveH(x+L*cos(yaw),z-L*sin(yaw),t),hBk=waveH(x-L*cos(yaw),z+L*sin(yaw),t),hS=waveH(x+B*sin(yaw),z+B*cos(yaw),t),hP=waveH(x-B*sin(yaw),z-B*cos(yaw),t),h0=waveH(x,z,t);
 let y=(hF+hBk+hS+hP+h0*2)/6+(big?.05:t>T.DOSK?.06:.02),pit=Math.atan2(hF-hBk,2*L)*.85,rol=-Math.atan2(hS-hP,2*B)*-.7;const knock=bump(t,T.PAL+.08,T.PAL+.4)*.16+bump(t,T.PAL+.45,T.PAL+.7)*.08;y+=knock;pit+=.05*bump(t,T.GO,T.GO+1);
 rol+=heelT(t);if(t>T.BALL&&t<T.AGAIN){const k=t-T.BALL;rol+=-.5*Math.exp(-Math.pow((k-.75)/.75,2))}if(t>T.MASTHIT&&t<T.REEF)rol+=.14*sin((t-T.MASTHIT)*9)*Math.exp(-(t-T.MASTHIT)*2);if(yaw&&t>T.SHOT&&t<T.POZ-.03)rol+=-.22*sin(cl((t-T.SHOT)/.7)*PI);if(t>T.OAR&&t<T.GUST)rol-=.25*sin(pr(t,T.OAR+.2,T.PASS+.5)*PI*2);
 BOAT.position.set(x,y,z);BOAT.rotation.set(rol,yaw,pit);
 // parts
 const s=spread(t),gs=gapS(t);logs.forEach((g,i)=>{g.visible=!big;g.position.z=(i-1)*(.54+s)+(i==2?gs:0);g.position.y=s>.05?.05*sin(t*5+i*2):0;g.rotation.y=s*(i-1)*.12*sin(t*2);g.rotation.x=i==1&&t<T.MIMO?-t*17*bump(t,T.PRAV+.15,T.TRI+.7)*.12-1.2*sin(t*3)*0:s*sin(t*4+i)*.6});
 lash.forEach((g,i)=>{const k=eback(pr(t,T.TIE+.25+i*.16,T.TIE+.65+i*.16));g.visible=k>.01&&!big&&t>T.TIE;g.scale.set(1,Math.max(.01,k),Math.max(.01,k)*(1+s*.6+gs*.28))});
 planks.forEach((g,i)=>{const t1=plankT(i),u=pr(t,t1-.6,t1);g.visible=u>0&&!big;const px=-1.75+i*.39;const e=eio(u);g.position.set(lerp(3.2-(i%3)*.8,px,e),lerp(-.1,DECKY,e)+1.9*sin(PI*Math.min(u,1))*(u<1?1:0)+(t>t1?.06*bump(t,t1,t1+.18):0)+(i>4&&i<8?knock*.5:0),lerp(i%2?2.8:-2.8,0,e));g.rotation.set((1-u)*7,(1-u)*4,0);g.scale.z=i>6?lerp(1,[.94,.8,.62][i-7],pr(t,T.BORT,T.BORT+.3)):1});
 {const u=pr(t,T.MAST+.1,T.MAST+.75);MAST.visible=u>0&&!big;const e=eback(u);let a=(1-e)*1.45;let br=t>T.MASTHIT?.3*eback(pr(t,T.MASTHIT,T.MASTHIT+.4))+.02*sin(t*8):0;MAST.rotation.z=a;MAST.rotation.x=-br;}
 {const u=pr(t,T.RUB+.12,T.RUB+.6);SHSAIL.visible=u>0;const bl=t<T.GO?.25+.1*sin(t*5):t>T.KLAD&&t<T.STAND?.9+.1*sin(t*20):lerp(.25,1,eback(pr(t,T.GO,T.GO+.3)))+.07*sin(t*7);SHSAIL.scale.set(bl,Math.max(.02,eback(u)),1);slv.forEach((g,i)=>g.rotation.set(.25*sin(t*8+i),0,(t<T.GO?.1:.75)+.2*sin(t*9+i*2)))}
 stays.forEach((m,i)=>{m.visible=t>T.MAST+.8&&!big;const top=V(0,3.5,0).applyEuler(MAST.rotation).add(MAST.position);setSeg(m,V(i?1.85:-1.85,DECKY,0),top,.016)});
 {const u=pr(t,T.OAR-.1,T.OAR+.3);OARP.visible=u>0&&!big;OARP.scale.setScalar(Math.max(.01,eback(u)));OARP.rotation.y=.6*sin(pr(t,T.OAR+.2,T.PASS+.7)*PI)*(t<T.GUST?1:0)+.06*sin(t*3)}
 {const u=pr(t,T.KEEL+.05,T.KIL+.15);KEEL.visible=t>T.KEEL&&!big;KEEL.position.y=-.24-1.7*(1-eback(u));}
 hull.forEach((g,k)=>{const t1=T.BORT+.05+k*.2,u=pr(t,t1,t1+.4);g.visible=u>0&&!big;g.position.y=-1.1*(1-eback(u));g.scale.set(1,1,1)});
 tarL.forEach((m,i)=>{const k=pr(t,T.SMOL+.1+(i>>1)*.14,T.SMOL+.6+(i>>1)*.14);m.visible=k>0&&!big;m.geometry.setDrawRange(0,Math.floor(m.geometry.index.count/6*k)*6)});
 BIG.visible=big;if(big){const u=t<T.LAST?eback(pr(t,T.POZ-.03,T.POZ+.5)):1;BIG.scale.setScalar(lerp(.72,1,u))}
 // cannon
 {const u=pr(t,T.CAN-.25,T.CAN+.4);CAN.visible=t>T.CAN-.25&&!big;const ho=V(1.02,DECKY+.27,.2);PLAT.visible=CAN.visible;let cz=ho.z,cy=ho.y,cr=0;if(u<1){const e=u;CAN.position.set(lerp(1.0,ho.x,e),lerp(3.6,ho.y,e*e)+1.2*sin(e*PI),lerp(-6.5,ho.z,e));CAN.rotation.set((1-e)*5,(1-e)*2,0)}else{const f=t-T.BALL;if(f>0&&t<T.AGAIN){const k=eo(cl(f/.4)),bk=ss(t,T.LASH,T.PIR-.2);cz=lerp(lerp(ho.z,-.62,k),ho.z,bk);const tip=k*(1-bk);cy+=.42*tip;cr=(-.55+.1*sin(f*8))*tip}const g=t-T.SHOT;if(g>0){cz-=.45*Math.exp(-g*3)*Math.min(1,g*14)}CAN.position.set(ho.x,cy,cz);CAN.rotation.set(cr,0,0)}
  const lk=pr(t,T.LASH+.3,T.PIR-.3);canR.forEach((pp,i)=>pp.forEach((m,j)=>{m.visible=lk>0&&!big;const sx=j?1:-1;setSeg(m,V(ho.x+sx*(.42+.1*i),DECKY+.42*i,.86-.05*i),V(CAN.position.x+sx*.14,CAN.position.y+.34,CAN.position.z-.35+.1*i).lerp(V(ho.x+sx*.45,DECKY,.86),1-lk),.024)}))}
 // hero
 const bare=t>T.RUB-.02&&!big;bareM.forEach(m=>m.material=bare?M.skin:M.shirt);chest.visible=bare;
 const o=heroPose(t);HERO.r.visible=true;HERO.r.rotation.set(0,o.yaw,0);HERO.r.position.set(o.x,o.F,o.z);
 if(o.oar){const e=OARP.localToWorld(V(1.02,.63,0));BOAT.worldToLocal(e);const a=LP(HERO,e.x,e.y,e.z),e2=BOAT.worldToLocal(OARP.localToWorld(V(.66,.41,0))),b=LP(HERO,e2.x,e2.y,e2.z);o.hand=[a,b]}
 if(o.hang){const r=BOAT.rotation.x,w=.3*sin(t*9);const h=V(.58,2.2,0),d=V(0,-cos(r),sin(r));HERO.r.position.copy(h).addScaledVector(d,1.98);HERO.r.rotation.set(-r,-PI/2+.5,.12*sin(t*5));o.hand=[[-.09,1.98,.06],[.09,1.96,.06]];o.hip=.88;o.lean=.05;o.foot=[[-.12-w*.4,.08,.05+w],[.12+w*.4,.08,.05-w]]}
 if(o.swim){const u=ss(t,T.KEEL,T.KIL);const rr=BOAT.rotation.x;HERO.r.position.copy(V(.9,-2.5+.06*sin(t*4),.8).applyAxisAngle(Xa,-rr));HERO.r.rotation.set(-rr,PI-.55,0);o.hand=[[-.2,1.35,.42],[.2,1.15+.3*HOPS(t,9),.42]];o.prop='hammer';o.foot=[[-.14,.1+.12*sin(t*9),-.15+.2*sin(t*9)],[.14,.1-.12*sin(t*9),-.15-.2*sin(t*9)]];o.lean=.15;o.mouth=.1;o.brow=-.6;for(let i=0;i<9;i++){const k=(t*1.2+hash(i))%1;puff(bx(t)+.95+.1*sin(k*9+i),-.75+k*.8,.35+.25*(hash(i+4)-.5),.045*(1-k*.4),0xe8fbff)}}
 if(o.rope){}
 if(o.ride){const k=o.ride;HERO.r.position.set(CAN.position.x-.05,lerp(o.F,CAN.position.y-.05,k),CAN.position.z-.42*k-.1);o.hand=[LP(HERO,CAN.position.x-.12,CAN.position.y+.5,CAN.position.z+.1),LP(HERO,CAN.position.x+.12,CAN.position.y+.5,CAN.position.z+.1)]}
 posePerson(HERO,o,t);joints(HERO);[0,4].forEach(i=>HERO.j[i][0].material=HERO.arm[0].u.material);sash.position.copy(HERO.belt.position);sash.quaternion.copy(HERO.belt.quaternion).multiply(_q.setFromAxisAngle(Xa,PI/2));sash.scale.set(.175,.135,.2);HERO.belt.visible=false;
 HERO.hat.visible=true;PAR.visible=big&&t<T.LAST+9;if(PAR.visible){if(PAR.parent!=HERO.r)HERO.r.add(PAR);PAR.position.set(-.22,(o.hip+.56),-.02);PAR.rotation.set(0,.3*sin(t*3),.08*sin(t*8))}
 // rope-pull lines
 const rl=pr(t,T.ROPE-.05,T.ROPE+.2);pullR.forEach((m,i)=>{m.visible=rl>0&&t<T.NAM+.1;if(m.visible){HERO.r.updateMatrixWorld(true);const h=HERO.arm[i%2].h.getWorldPosition(new THREE.Vector3());BOAT.worldToLocal(h);const lg=logs[i%2?0:2];/* левая рука (x<0 → +z) */const zz=lg.position.z;const e=V(i<2?1.1:.55,.2,zz);setSeg(m,h,h.clone().lerp(e,rl),.022)}});
 // galleon
 const G=galPose(t);GAL.visible=!!G&&!(big);if(G){GAL.position.set(G.x,G.y,G.z);GAL.rotation.set(G.r,G.yaw,G.p);GAL.userData.masts.forEach((m,i)=>{const k=t-T.HR-.05*i;m.rotation.z=t>T.HR-.05?(k>0?-.22*eback(cl(k/.35))+.05*sin(k*11)*Math.exp(-k*2)-(i==0?.5*ei(pr(t,T.HR+.3,T.HR+1.2)):0):0):.01*sin(t*1.3+i)})}
 // admiral
 ADM.r.visible=true;ADM.r.scale.setScalar(1);const onG=GAL.visible;RAFT2.visible=t>=T.LAST-.03;ADM.hat.visible=true;
 if(RAFT2.visible){const rx=XRAFT2,rz=0;const h=waveH(rx,rz,t);RAFT2.position.set(rx,h+.02,rz);RAFT2.rotation.set(.05*sin(t*2.1),0,.04*sin(t*1.7));if(ADM.r.parent!=RAFT2)RAFT2.add(ADM.r);const k=bump(t,T.TRI2-.1,TOTAL+.4),r=t*17;logs2[1].rotation.x=-t*2*k;ADM.r.position.set(.35,LOGR,0);ADM.r.rotation.set(0,PI/2,0);
  poseA(t<T.TRI2-.05?{hip:.85,hand:[[-.33,.86,.03],[.34,1.62+.05*sin(t*5),.52]],foot:[[-.2,0,-.06],[.22,0,.26]],mouth:.15,brow:-1,hy:.12*sin(t*2)}:{hip:.83,side:.2*sin(t*9)*k,lean:.25*sin(t*6)*k,hand:[[-.62,1.2+.35*sin(t*13),.1],[.62,1.2-.35*sin(t*13),.1]],foot:[[-.2,.12*Math.max(0,sin(r))*k,.16*cos(r)*k],[.22,.12*Math.max(0,-sin(r))*k,-.16*cos(r)*k+.05]],mouth:.9,brow:1},t)}
 else if(onG){if(ADM.r.parent!=GAL)GAL.add(ADM.r);if(t>=T.ADM-.1&&t<T.HR){ADM.r.position.set(12.4,5.6,.0);ADM.r.rotation.set(0,PI/2,0);poseA({hip:.86,lean:.15,foot:[[-.2,0,-.15],[.2,.18,.22]],hand:[[-.33,.87,.03],[.25,1.35+.12*sin(t*6),.6]],prop:'sword',mouth:.5+.5*HOPS(t,8),brow:-1},t)}
  else if(t>=T.SOR2-.1){const k=ss(t,T.ZALP-.15,T.ZALP+.05);ADM.r.position.set(3.7,3.95,2.35);ADM.r.rotation.set(0,-.1,0);poseA({hip:.88,hand:[[-.33,.87,.05],[lerp(.4,.3,k),lerp(1.85,1.15,k),lerp(.1,.6,k)]],prop:'sword',mouth:t>T.ZALP-.2?1:.3,brow:-1},t)}
  else{ADM.r.position.set(3.7,3.95,2.35);ADM.r.rotation.set(0,.15,0);const la=t>T.HA-.6?HOPS(t,9):.0;const sh=t>T.YAD-.2&&t<T.HA-.4;poseA({hip:.88+.03*la,lean:-.18*la+.08,hand:sh?[[-.3,.95,.12],[.42,1.25+.05*sin(t*9),.35]]:t>=T.HA-.6?[[-.12,.98,.25],[.12,1.0,.25]]:[[-.3,.95,.1],[.3,.95,.1]],mouth:sh?.4*HOPS(t,7):la,brow:sh?-.4:.8*la,hp:sh?.3:.25-.45*la,hr:.1*sin(t*9)*la,blink:t>T.HA&&la>.35?.75:undefined},t)}}
 else ADM.r.visible=false;
 // shark
 SHK.visible=false;const bp=BOAT.position;
 if(t>=T.SNIZ-.3&&t<T.LEZ-.05){const u=pr(t,T.SNIZ-.3,T.LEZ+.1);const a=V(bp.x-5+5.2*eio(u),bp.y-4.2+2.6*u*u,bp.z);const n=V(1.2*(1-u*u)+.1,.5+1.8*u*u,0);shark(a,n,t,.2+.7*HOPS(t,4)*u,1.25)}
 else if(t>=T.LEZ-.05&&t<T.DOSK+.55){const out=t<T.ZAB?.5*HOPS(t-T.LEZ,5.2):.12*HOPS(t,8);const dn=ei(pr(t,T.DOSK+.05,T.DOSK+.5))*2.4;const p=BOAT.localToWorld(V(.62,-.62+out-dn,.45));shark(p,V(.12,1,0).add(V(.1*sin(t*13),0,.1*cos(t*11))),t,HOPS(t,9),1.05,.6)}
 else if(t>=T.AK2-.1&&t<T.GO){const a=(t-T.AK2)*1.5+1.2,r=3.3;const p=V(bp.x+r*cos(a),0,bp.z+r*sin(a));p.y=waveH(p.x,p.z,t)-.4;shark(p,V(-sin(a),.06,cos(a)),t,.2,1.15)}
 else if(t>=T.GO&&t<T.ROCK+1){const x1=X0(T.GO)-2.4+1.6*(t-T.GO);const p=V(x1,0,1.3);p.y=waveH(p.x,p.z,t)-.12;shark(p,V(1,.45,0),t,1,1.15)}
 else if(RAFT2.visible){const a=-.05+(t-(TOTAL-1.9))*.4,r=2.75;const p=V(XRAFT2+r*1.15*cos(a),0,r*sin(a));p.y=waveH(p.x,p.z,t)-.4;shark(p,V(-sin(a),.06,cos(a)),t,.2,1.15)}
 // props
 CR.forEach((g,i)=>{const v=t>T.LEZ-.05&&t<T.GO+2;g.visible=v;if(!v)return;const a=i*.95+.4,r=2.9+1.5*hash(i+2);const X=X0(T.LOV)+r*cos(a)*1.1,Z=r*sin(a);g.position.set(X,waveH(X,Z,t)-.05,Z);g.rotation.set(.35*sin(t*1.3+i),i,.3*cos(t*1.1+i))});
 const inR=(a,b)=>t>=a&&t<b;SPIRE.visible=inR(T.ROCK-.1,T.KLAD);WRECK.visible=inR(T.RIF-.12,T.AGAIN-.08);wrR.forEach(o=>o.visible=WRECK.visible);WRECK.position.set(XWR+.5,.35,-7.6);WRECK.rotation.set(.32,.12,.12);REEF.visible=inR(T.REEF-.1,T.POZ-.03);REEFF.visible=REEF.visible&&!(shot&&shot.sec);CRAB.visible=REEF.visible;
 {const near=1-cl(Math.abs(bp.x-XREEF-.4)/1.7);CRAB.position.y=-1.42-.28*eio(cl(near*2))+.02*sin(t*9)}
 HATF.visible=inR(T.SINK+.5,T.POZ-.03);HATF.position.set(XREEF+3.5,waveH(XREEF+3.5,3,t)+.05,3);HATF.scale.setScalar(2.4);HATF.rotation.set(.2*sin(t*2),t*.6,.2);
 // ---- fx
 const sp0=key(SPK,t);const wk=big?1.5:hull[0].visible?1:.75;if(sp0>1.5&&!(yaw<-1)){for(let i=0;i<34;i++){const k=(t*1.1+hash(i))%1,sd=i%2?1:-1;const age=k*1.5;const X=(big?4.2:2.1)-age*sp0*(t<T.LAST?1:1);const w0=(big?.5:.35)+age*1.25*wk;const p=BOAT.localToWorld(V(X,0,sd*w0));puff(p.x,waveH(p.x,p.z,t)-.02,p.z,.26*wk*(1-k)*(.5+.8*hash(i+3))*Math.min(1,k*8))}
  for(let i=0;i<10;i++){const k=(t*2.2+hash(i+70))%1;const p=BOAT.localToWorld(V((big?4.5:2.2)-.6*k,0,(i%2?1:-1)*(.25+.8*k)));puff(p.x,waveH(p.x,p.z,t)+.7*wk*sin(k*PI)*cl(sp0/6),p.z,.13*wk*(1-k))}}
 if(GAL.visible){const st=t>T.HR&&t<T.POZ;if(!st)for(let i=0;i<44;i++){const k=(t*.7+hash(i+100))%1,sd=i%2?1:-1;const X=G.x+14.5-k*22,Zz=G.z+sd*(.8+3.6*Math.min(1,k*2.4)+k*1.2);puff(X,waveH(X,Zz,t)+.9*sin(Math.min(1,k*3)*PI)*(k<.33?1:0),Zz,(.5-.32*k)*(.5+.7*hash(i))*Math.min(1,k*10))}}
 if(t>T.WAVE-.5&&t<T.ROPE){splash(t,T.WAVE+.45,x+.8,h0,z-1.2,1.3,22);splash(t,T.WAVE+.7,x-1,h0,z-1,1.1,18)}
 for(let i=0;i<3;i++){splash(t,T.LEZ+i*.4,...BOAT.localToWorld(V(.62,-.1,1.15)).toArray(),.55,10)}splash(t,T.DOSK+.1,bp.x+.6,0,bp.z+1.2,.8,12);splash(t,T.PAL+.1,bp.x+.4,0,bp.z+1.1,.7,12);for(let i=0;i<10;i++)if(t>plankT(i)&&t<plankT(i)+.4)smoke(t,plankT(i),bp.x-1.75+i*.39,bp.y+DECKY+.05,bp.z+.5,.22,5,[0,0,0],.4,0xf0e0c0);
 splash(t,T.PASS-.05,XROCK-.6,.2,1.9,1.4,22);splash(t,T.PASS+.15,XROCK+.6,.2,5.4,1.4,22);
 if(inR(T.STORM-.02,T.RIF-.12)){for(let i=0;i<420;i++){const k=(t*2.1+hash(i))%1;const X=x+(hash(i+500)-.5)*18-k*2,Z=z+(hash(i+900)-.5)*18;_q.setFromEuler(_e.set(0,0,-.22));rain.put(_p.set(X,8-k*10,Z),_q,_s.set(.018,.6,.018))}
  for(const q of[T.STORM+.25,T.ZAL+.15,T.ZAL+.85,T.DRY-.15])for(let j=0;j<4;j++){const p=BOAT.localToWorld(V(-1.4+j*.95,.2,1.15));splash(t,q+j*.05,p.x,p.y-.3,p.z,1.2,12)}
  if(t<T.SMOL)for(let i=0;i<22;i++){const p=BOAT.localToWorld(V((hash(i)-.5)*3.6+.25*sin(t*5+i),DECKY+.05,(hash(i+30)-.5)*1.4+.3*sin(t*4)));puff(p.x,p.y,p.z,.13*(.6+hash(i))*(1-ss(t,T.SMOL-.5,T.SMOL)),i%2?0x8ed0dc:0xffffff)}
  if(t<T.BORT){const k=(t*.8)%1;for(let i=0;i<8;i++){const hd=HERO.arm[i%2].h.getWorldPosition(new THREE.Vector3());const u=(t*5/PI+hash(i)*.3)%1;puff(hd.x+u*.2,hd.y+.4+u*1.2-1.6*u*u,hd.z+u*2+.2*hash(i),.12*(1-u),0xbfeaf5)}}}
 if(inR(T.CAN-.3,T.AGAIN)){smoke(t,T.CAN+.38,...BOAT.localToWorld(V(1,.45,.2)).toArray(),.5,12,[0,0,0],.7,0xf0e0c0);const mz=BOAT.localToWorld(V(1.02,1.05,1.0));flash1(t,T.BALL,mz,.7);boomS(t,T.BALL,mz,1);const k=t-T.BALL;if(k>0&&k<.8)balls.put(_p.set(mz.x+0*k,mz.y+3*k-6*k*k,mz.z+22*k),Q0,_s.setScalar(.12));debris(t,T.BALL+.33,...BOAT.localToWorld(V(1,.9,-1)).toArray(),16,.6)}
 if(inR(T.ZALP-.05,T.SMALL)){const pts=GAL.userData.ports.filter(p=>p[3]>0);pts.forEach((p,i)=>{const q=T.ZALP+.05+.55*hash(i*3+1);if(t<q||t>q+2||t>T.REEF)return;const w=GAL.localToWorld(V(p[0],p[1],p[2]+1.5));flash1(t,q,w,.95);smoke(t,q,w.x,w.y,w.z,1.15,7,[0,.1,1.3],1.7);const k=t-q;if(k<.55)balls.put(_p.set(lerp(w.x,x+(hash(i)-.5)*9,k/.55),lerp(w.y,.3,k/.55)+1.6*sin(k/.55*PI),lerp(w.z,z+(hash(i+9)-.4)*8,k/.55)),Q0,_s.setScalar(.17))});
  for(let i=0;i<9;i++)splash(t,T.ZALP+.55+i*.13,x+(hash(i*2)-.5)*7+1,.0,z+(i%2?1:-1)*(1.9+2*hash(i+5)),1.6,16);const mp=MAST.localToWorld(V(0,2.3,0));if(t<T.REEF+.5){debris(t,T.MASTHIT,mp.x,mp.y,mp.z,22,.7);flash1(t,T.MASTHIT,mp,.5)}
  for(let i=0;i<18;i++){const X=XREEF+(hash(i)-.5)*6,Zz=(hash(i+4)>.5?1:-1)*(3.4+hash(i+8)*9),k=(t*.9+hash(i+2))%1;puff(X,.2+1.5*sin(k*PI),Zz,.42*(1-k))}}
 if(inR(T.HR-.05,T.POZ-.03)){for(let j=0;j<5;j++){debris(t,T.HR+j*.07,XREEF+1.5-j*2.2,.6,3.4*(j%2?1:-1)*(j/4+.2),16,1.6);splash(t,T.HR+j*.06,XREEF+2-j*2.6,0,(j%2?1:-1)*(1+j*.8),2.8,18)}
  const mz=BOAT.localToWorld(V(1.02,1.05,1.0));flash1(t,T.SHOT,mz,.9);boomS(t,T.SHOT,mz,1.3);const tg=V(XREEF-1.5,2.2,.8);const k=pr(t,T.SHOT,T.HIT);if(k>0&&k<1)balls.put(_p.copy(mz).lerp(tg,k).add(V(0,2.2*sin(k*PI),0)),Q0,_s.setScalar(.2));
  boom(t,T.HIT,tg.x,tg.y,tg.z,2.6);debris(t,T.HIT,tg.x,tg.y,tg.z,34,2);boom(t,T.HIT+.45,tg.x-6,3.5,2.5,2.2);debris(t,T.HIT+.45,tg.x-6,3.5,2.5,24,1.8);boom(t,T.HIT+.95,tg.x-13,5,-1,2.8);debris(t,T.HIT+.95,tg.x-13,5,-1,24,2);
  if(t>T.HIT+.6)for(let i=0;i<40;i++){const kk=(t*.9+hash(i))%1;const X=XREEF-1-24*hash(i+3),Zz=(hash(i+9)-.5)*9;puff(X,-.1+1.1*kk,Zz,.6*sin(kk*PI)*pr(t,T.HIT+.6,T.HIT+1.6))}}
 if(big&&t<T.LAST){for(let i=0;i<60;i++){const k=((t-T.POZ)*.33+hash(i))%1;_q.setFromEuler(_e.set(t*5+i,t*3,i));const p=V(x+(hash(i+7)-.5)*9,8.5-k*9,z+(hash(i+17)-.5)*7);if(t-T.POZ>k*0)chips.put(p,_q,_s.set(.16,.02,.1),[0xff4d3d,0xffd23f,0x3fb4e8,0x5fce6a][i%4])}}
 if(shot&&shot.sec)for(let i=0;i<40;i++){const k=(t*.35+hash(i))%1;const A=shot.sec.ax=='z';const X=bp.x+(hash(i+3)-.5)*(A?12:1),Zz=bp.z+(hash(i+5)-.5)*(A?1.5:8);puff(X+.1*sin(t*3+i),-6+k*5.6,Zz,.03+.04*hash(i+1),0xcdf3fb)}
 updFlags(t);for(const p of POOLS)p.end();
 // пена вокруг корпусов
 const E=wU.el.value,Y=wU.ey.value;E[0].set(bp.x,bp.z,big?4.7:hull[0].visible?2.65:2.15,big?1.55:hull[0].visible?1.0:.85+s);Y[0].set(cos(yaw),sin(yaw));if(GAL.visible){E[1].set(G.x+.6,G.z,14.2,3.7);Y[1].set(1,0)}else E[1].set(1e5,0,1,1);if(RAFT2.visible)E[2].set(XRAFT2,0,2.15,.88);else E[2].set(1e5,0,1,1);
 const rk=wU.rk.value;rk.forEach(r=>r.set(1e5,0,1));if(SPIRE.visible)[[0,0,2.2],[1.6,-1.6,1.7],[1,7.4,2.1],[-.8,8.4,1.8],[7,-7,3.3],[12,12,4.2]].forEach((a,i)=>rk[i].set(XROCK+a[0],a[1],a[2]));if(WRECK.visible)[[2,-9,3.6],[-5,-9.5,2.2],[7,-8,1.8],[0,-7.4,2.6],[-2.6,-7.2,2.3],[3.4,-7.6,2.2]].forEach((a,i)=>rk[i].set(XWR+a[0],a[1],a[2]));if(REEFF.visible)[[0,-4.6,1.4],[1,4.8,1.5],[-1.5,-8,2],[1.5,8.6,2.2],[3,-12.5,2.7],[3,13,2.6],[0,0,2.2]].forEach((a,i)=>rk[i].set(XREEF+a[0],a[1],a[2]))}
const pullR=[0,1,2,3].map(()=>mesh(CYL,M.rope,0,0,0,BOAT));
function boomS(t,t0,p,s){const f=BOAT.rotation.y<-1?[-1.2,.15,0]:[0,.15,1.4];smoke(t,t0,p.x,p.y,p.z,.8*s,20,f,1.6)}

// ---------- shots ----------
// tg: функция → мировая точка; az: 0 = с борта (+z), 90 = с носа (+x); d — дистанция; dy — подъём точки взгляда; sec — срез воды
const SHT=[];const sh=(a,b,o)=>{if(b>a+.04)SHT.push(Object.assign({a,b,el:[6,6]},o))};
const onB=(x,y,z)=>()=>V(BOAT.position.x+x,BOAT.position.y*.6+y,BOAT.position.z+z), onG=(x,y,z)=>()=>GAL.localToWorld(V(x,y,z)), wP=(x,y,z)=>()=>V(x,y,z), face=(P,dy=0)=>()=>P.head.getWorldPosition(new THREE.Vector3()).add(V(0,dy,0));
sh(0,T.PRAV-.1,{env:'day',tg:onB(.1,1.5,-.3),az:[64,72],el:[2,4],d:[6.4,5.6]});
sh(T.PRAV-.1,T.MIMO-.05,{env:'day',tg:onB(0,.75,0),az:[52,40],el:[24,30],d:[12.2,11.2]});
sh(T.MIMO-.05,T.YAD-.1,{env:'day',tg:onB(.6,4.0,-3),az:[28,8],el:[3,5],d:[15,17]});
sh(T.YAD-.1,T.HA-.1,{env:'day',tg:face(ADM,-.35),az:[22,12],el:[-14,-10],d:[4.6,4.0]});
sh(T.HA-.1,T.WAVE-.2,{env:'day',tg:face(ADM,-.08),az:[-14,-8],el:[-8,-6],d:[2.9,2.5]});
sh(T.WAVE-.2,T.SHP-.2,{env:'day',tg:onB(0,.7,0),az:[58,48],el:[20,24],d:[9.4,8.6]});
sh(T.SHP-.2,T.ROPE-.1,{env:'day',tg:onB(.1,.75,0),az:[88,84],el:[5,7],d:[7.2,5.9]});
sh(T.ROPE-.1,T.SNIZ-.3,{env:'day',tg:onB(.2,.8,0),az:[62,46],el:[16,18],d:[7.8,7.6]});
sh(T.SNIZ-.3,T.LEZ-.05,{env:'day',tg:onB(0,-1.1,0),az:[6,2],el:[1,1],d:[13,11],sec:{ax:'z',c:1.1}});
sh(T.LEZ-.05,T.LOV+.1,{env:'day',tg:onB(-.05,1.05,.15),az:[34,46],el:[12,12],d:[7.6,7]});
sh(T.LOV+.1,T.ZAB-.05,{env:'day',tg:onB(.2,.9,0),az:[40,30],el:[22,24],d:[10.5,10]});
sh(T.ZAB-.05,T.PAL-.3,{env:'day',tg:onB(.1,.6,0),az:[52,60],el:[26,24],d:[8,7.4]});
sh(T.PAL-.3,T.AK2-.1,{env:'day',tg:onB(0,1.0,0),az:[52,44],el:[14,12],d:[10.4,9.8]});
sh(T.AK2-.1,T.MAST-.05,{env:'day',tg:onB(0,.5,0),az:[40,62],el:[36,30],d:[12.5,11.5]});
sh(T.MAST-.05,T.RUB-.4,{env:'day',tg:onB(.1,1.9,0),az:[48,40],el:[8,8],d:[10,10]});
sh(T.RUB-.4,T.GO-.1,{env:'day',tg:onB(-.1,1.9,0),az:[50,42],el:[5,6],d:[10.4,9.8]});
sh(T.GO-.1,T.ROCK-.05,{env:'day',tg:onB(-.4,1.5,0),az:[56,44],el:[7,8],d:[11.5,12.5]});
sh(T.ROCK-.05,T.OAR-.15,{env:'day',tg:onB(2,2.1,.2),az:[-78,-82],el:[9,8],d:[12.5,11.5]});
sh(T.OAR-.15,T.PASS-.3,{env:'day',tg:onB(-1.3,1.1,0),az:[-30,-48],el:[12,12],d:[8.8,9.2]});
sh(T.PASS-.3,T.GUST-.05,{env:'day',tg:onB(-.2,1.9,0),az:[80,70],el:[14,12],d:[14,13]});
sh(T.GUST-.05,T.KEEL-.05,{env:'gale',tg:onB(0,1.1,.9),az:[70,78],el:[9,8],d:[10.5,10]});
sh(T.KEEL-.05,T.STAND-.1,{env:'gale',tg:onB(0,-.45,-.1),az:[84,87],el:[1,1],d:[8.6,7.8],sec:{ax:'x',c0:2.12}});
sh(T.STAND-.1,T.NEV-.1,{env:'gale',tg:onB(0,.6,0),az:[88,88],el:[2,2],d:[11.5,11.5],sec:{ax:'x',c0:2.12}});
sh(T.NEV-.1,T.STORM-.02,{env:'gale',tg:onB(0,1.4,0),az:[64,58],el:[8,8],d:[9.6,9]});
sh(T.STORM-.02,T.BORT-.08,{env:'storm',tg:onB(-.1,1.1,0),az:[42,34],el:[14,14],d:[9.4,8.6]});
sh(T.BORT-.08,T.SMOL-.05,{env:'storm',tg:onB(.2,.85,0),az:[46,34],el:[16,14],d:[9.4,9]});
sh(T.SMOL-.05,T.DRY-.05,{env:'storm',tg:onB(.4,.85,.8),az:[20,28],el:[6,6],d:[5.6,5.2]});
sh(T.DRY-.05,T.RIF-.12,{env:'storm',tg:onB(0,1.2,0),az:[46,42],el:[12,12],d:[8,7.4]});
sh(T.RIF-.12,T.CAN-.3,{env:'mist',tg:()=>V(XWR-.2,1.9,-4.5),az:[24,14],el:[8,8],d:[17,15.5]});
sh(T.CAN-.3,T.FIRE-.12,{env:'mist',tg:onB(.5,1.4,-.2),az:[36,44],el:[15,15],d:[10,9]});
sh(T.FIRE-.12,T.OTD-.1,{env:'mist',tg:onB(.75,1.15,-.1),az:[36,42],el:[11,11],d:[10,9.6]});
sh(T.OTD-.1,T.LASH-.1,{env:'mist',tg:onB(.5,1.1,-.5),az:[122,132],el:[14,12],d:[8.4,7.8]});
sh(T.LASH-.1,T.PIR-.1,{env:'mist',tg:onB(.6,.85,.1),az:[50,40],el:[24,20],d:[6.6,6]});
sh(T.PIR-.1,T.AGAIN-.08,{env:'mist',tg:onB(.7,1.55,0),az:[58,48],el:[-2,0],d:[6.4,5.2]});
sh(T.AGAIN-.08,T.SOR2-.05,{env:'war',tg:onB(-1,3.3,-.8),az:[72,70],el:[3,4],d:[13,12]});
sh(T.SOR2-.05,T.ZALP-.05,{env:'war',tg:onB(-.5,3.8,-4),az:[24,14],el:[5,5],d:[19,18]});
sh(T.ZALP-.05,T.CRACK-.05,{env:'war',tg:onG(1,3.6,3),az:[34,28],el:[2,2],d:[17,16]});
sh(T.CRACK-.05,T.REEF-.1,{env:'war',tg:onB(0,1.75,0),az:[62,54],el:[10,10],d:[10.6,10]});
sh(T.REEF-.1,T.ADM-.1,{env:'war',tg:onB(3,1.8,0),az:[-80,-84],el:[13,11],d:[14,13]});
sh(T.ADM-.1,T.ADM+.75,{env:'war',tg:face(ADM,-.3),az:[60,54],el:[4,3],d:[4.8,4.3]});
sh(T.ADM+.75,T.SMALL-.08,{env:'war',tg:onB(-3,3.0,0),az:[72,68],el:[7,7],d:[17,17]});
sh(T.SMALL-.08,T.DEEP-.1,{env:'war',tg:onB(.1,-.1,0),az:[2,-2],el:[1,1],d:[13,12.5],sec:{ax:'z',c:3.2}});
sh(T.DEEP-.1,T.HR-.03,{env:'war',tg:()=>V(lerp(XREEF-9,XREEF-6,ss(SH_t,T.DEEP,T.HR)),-.3,0),az:[4,0],el:[1,1],d:[42,33],sec:{ax:'z',c:4.4}});
sh(T.HR-.03,T.ONE-.05,{env:'war',tg:wP(XREEF-3,4.5,0),az:[48,44],el:[6,7],d:[33,31]});
sh(T.ONE-.05,T.HIT-.25,{env:'war',tg:onB(-1.2,1.6,0),az:[72,78],el:[12,10],d:[9.5,9]});
sh(T.HIT-.25,T.POZ-.03,{env:'war',tg:wP(XREEF-7,4.2,0),az:[40,26],el:[8,10],d:[38,44]});
sh(T.POZ-.03,T.REAL-.1,{env:'gold',tg:onB(.8,3.7,0),az:[52,40],el:[4,7],d:[19,21]});
sh(T.REAL-.1,T.LAST-.03,{env:'gold',tg:onB(2.5,2.5,0),az:[60,48],el:[2,3],d:[10.8,9.6]});
sh(T.LAST-.03,TOTAL+1,{env:'gold',tg:()=>V(XRAFT2+.1,1.45,-.3),az:[64,70],el:[4,9],d:[6.8,9.6]});
let SH_t=0;const shotAt=t=>SHT.find(s=>t>=s.a&&t<s.b)||SHT[SHT.length-1];
const SHAKES=[[T.LEZ,.8,.05],[T.PAL+.1,.4,.05],[T.PASS,.5,.06],[T.ZAL,1.4,.05],[T.BALL,.5,.09],[T.CAN+.38,.3,.06],[T.ZALP+.05,.9,.09],[T.MASTHIT,.5,.1],[T.HR,.9,.5],[T.SHOT,.4,.08],[T.HIT,.9,.35],[T.HIT+.45,.6,.3],[T.HIT+.95,.7,.35]];
function camFor(t,s){SH_t=t;if(s.env!=curEnv){setEnv(s.env);curEnv=s.env}const u=pr(t,s.a,s.b),e=lerp(u,eio(u),.5),L=a=>lerp(a[0],a[1],e);S.updateMatrixWorld(true);const Tg=s.tg();const az=L(s.az)*PI/180,el=L(s.el)*PI/180,d=L(s.d);cam.fov=40;cam.updateProjectionMatrix();
 const P=Tg.clone().add(V(sin(az)*cos(el),sin(el),cos(az)*cos(el)).multiplyScalar(d));if(!s.sec){const m=waveH(P.x,P.z,t)+.45;if(P.y<m)P.y=m}if(s.sec)P.y=.22;P.x+=sin(t*1.3)*.004*d;P.y+=sin(t*1.7)*.003*d;
 for(const [a,du,am] of SHAKES)if(t>=a&&t<a+du){const k=(1-pr(t,a,a+du))*am;P.y+=sin(t*95)*k;P.x+=sin(t*73)*k;P.z+=cos(t*83)*k}
 cam.position.copy(P);cam.lookAt(Tg);if(s.env=='storm')cam.rotateZ(.035*sin(t*2.3));return Tg}

// ---------- overlay ----------
const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
const KEY=new Set('капитан бревна галеон пушек смеётся разъезжаются шпагате канат акула досками палуба мачту рубаха поехали скалы руль проскочил набок киль неваляшка шторм борта смолой сухо пушка отдача канатами пират сорок залп трещит риф мелкая огромный хрясь выстрел дну настоящий адмирала'.split(' '));
const {caption,drawTag,badge}=AK.overlay({g2,W,H,FS,WORDS,KEY});
const L2=(o,x,y,z)=>()=>o.localToWorld(V(x,y,z));
const TAGS=[['1',T.TRI-.25,T.MIMO-.1,L2(logs[0],1.2,.26,0)],['2',T.TRI-.0,T.MIMO-.1,L2(logs[1],-.7,.26,0)],['3',T.TRI+.25,T.MIMO-.1,L2(logs[2],1.5,.26,0)],['40 ПУШЕК',T.SOROK,T.YAD-.15,L2(GAL,3,2.6,4)],['КАНАТ',T.ROPE+.3,T.SNIZ-.4,L2(BOAT,1.0,.3,.4)],['ПАЛУБА',T.PAL-.1,T.AK2-.12,L2(BOAT,.9,.4,.4)],['МАЧТА',T.MAST+.45,T.RUB-.42,L2(MAST,0,2.6,0)],['ПАРУС ИЗ РУБАХИ',T.RUB+.5,T.GO-.12,L2(MAST,.4,2.6,.2)],
 ['РУЛЬ',T.OAR+.3,T.PASS-.35,L2(OARP,-.9,-.5,0)],['КИЛЬ',T.KIL-.35,T.STAND-.15,L2(KEEL,.3,-.6,.1)],['ТЯНЕТ ВНИЗ',T.STAND+.15,T.NEV-.15,L2(KEEL,.3,-.78,.1)],['БОРТА',T.BORT+.55,T.SMOL-.1,L2(BOAT,.5,.85,1.05)],['СМОЛА',T.SMOL+.3,T.DRY-.1,L2(BOAT,-.5,.62,1.02)],['ПУШКА',T.CAN+.35,T.FIRE+.2,L2(CAN,0,.6,.3)],['КАНАТЫ',T.LASH+.65,T.PIR-.15,L2(BOAT,1.3,.6,.6)],
 ['ОСАДКА 1 М',T.SMALL+.35,T.DEEP-.15,L2(KEEL,-.6,-.7,.1)],['ОСАДКА 4 М',T.DEEP+.5,T.HR-.6,L2(GAL,7,-3,1.5)]];
function tags(t){for(const [txt,a,b,anc] of TAGS){if(t<a||t>=b)continue;const v=anc().project(cam);if(v.z>1)continue;drawTag(txt,cl((v.x+1)/2*W,50*FS,W-50*FS),cl((1-v.y)/2*H,H*.36,H*.92),pr(t,a,a+.22)*(1-pr(t,b-.12,b)))}}
const BADGES=[['40 : 1',T.SOR2+.3,T.ZALP-.08,'#e0402f','#ffffff',110],['ХА-ХА-ХА!',T.HA+.25,T.WAVE-.25,'#2b4c9b','#ffffff',84],['СУХО!',T.DRY,T.RIF-.15,'#3fae5a','#ffffff',90],['ЗАЛП!',T.ZALP,T.CRACK-.08,'#ff8a2a','#121a24',110],['ХРЯСЬ!',T.HR,T.ONE-.1,'#ffd23f','#121a24',130]];
function overlay(t){g2.drawImage(R.domElement,0,0);tags(t);for(const [x,a,b,bg,fg,sz] of BADGES)if(t>=a&&t<b){g2.save();g2.translate(W*.5,H*.3);g2.rotate(-.05+.02*sin(t*20));badge(x,0,0,pr(t,a,a+.22)*(1-pr(t,b-.12,b)),bg,fg,sz);g2.restore()}caption(t)}
const post=makePost(W,H);post.nMat.side=DS;post.post.uniforms.near.value=cam.near;post.post.fragmentShader=post.post.fragmentShader.replace('float e=max(ed,edn);','float nr=1./max(max(max(l,r),max(u,d)),c);float e=max(ed,edn)*(1.-smoothstep(55.,120.,nr));');
window.renderAt=t=>{const s=shotAt(t);update(t,s);const Tg=camFor(t,s);const sec=s.sec?{ax:s.sec.ax,c:s.sec.c??BOAT.position.x+s.sec.c0}:null;updWater(t,s.tg==null?0:Tg.x,Tg.z,sec);sky.position.copy(cam.position);skyU.ct.value=t;wU.time.value=t;
 if(sec){S.fog.near=300;S.fog.far=900}else{S.fog.near=ENV[s.env].fog[1];S.fog.far=ENV[s.env].fog[2]}
 const d=cam.position.distanceTo(Tg),r=cl(d*.75,8,34);sunL.position.copy(Tg).addScaledVector(SUN,90);sunL.target.position.copy(Tg);const sc=sunL.shadow.camera;sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=1;sc.far=200;sc.updateProjectionMatrix();
 const U=post.post.uniforms;U.time.value=t;U.fade.value=pr(t,TOTAL-.35,TOTAL)*.0;let fl=0;for(const [a,k] of[[T.STORM+.3,.7],[T.ZAL+.5,.6],[T.SMOL+.25,.5],[T.BALL,.35],[T.HR,.6],[T.HIT,.7],[T.POZ-.03,.9]])if(t>=a&&t<a+.16)fl=Math.max(fl,k*(1-pr(t,a,a+.16)));U.flash.value=fl;
 renderToon(R,S,cam,post,{hide:[sky]});overlay(t)};
window.__chk=t=>{const s=shotAt(t);update(t,s);camFor(t,s);S.updateMatrixWorld(true);const close=!HERO.r.visible||/ADM|XREEF/.test(s.tg.toString())||s.d[0]>16;return {tg:s.env+' d'+s.d[0],close,hero:bboxNDC(HERO.r,cam)}};
console.log('T '+JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,+v.toFixed(2)])))+' TOTAL '+TOTAL);
document.fonts.load('80px Russo').then(()=>{window.ready=true});
