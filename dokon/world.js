// «Do'kon» seriali: umumiy dunyo — do'kon xonasi, 8 qahramon (A), rekvizitlar, poza yordamchilari, kamera hisobi, ism plashkalari.
// Har qism (scene.js) shu faylni import qiladi. LINES/ENV/TOTAL — qismning lines.js faylidan (global).
import * as THREE from 'three';
import {setRoot,cl,pr,lerp,eo,eio,eback,bump,hash,V,_p,_q,_e,_s,_v,ctex,toon,basic,DS,mesh,grp,box,rbox,SPH,SPHs,CYL,CYLc,shadowAll,
        makePerson,posePerson,Inst,makePost,renderToon,bboxNDC} from '../lib/kit3d.js';
const Q=new URLSearchParams(location.search);
const W=+(Q.get('w')||540),H=Math.round(W*16/9),FS=W/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const L=LINES,PI=Math.PI,RAD=PI/180;
// ---------- sahna, yorug'lik ----------
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(40,W/H,.05,3000);S.fog=new THREE.Fog(0xdff0fa,40,160);setRoot(S);
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;void main(){float h=normalize(v).y;gl_FragColor=vec4(mix(vec3(.72,.88,.96),vec3(.12,.42,.8),smoothstep(-.05,.5,h)),1.);}`}));S.add(sky);
const sun=new THREE.DirectionalLight(0xfff1dc,2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;S.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xfff6ee,0xd9b8b0,1.35);S.add(hemi);
{const c=sun.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;c.near=1;c.far=60;c.updateProjectionMatrix()}

// ---------- xona ----------
const tile=ctex(256,256,(g,w,h)=>{g.fillStyle='#f3e6dc';g.fillRect(0,0,w,h);g.fillStyle='#e6d0c4';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2);g.strokeStyle='#c9aea0';g.lineWidth=3;g.strokeRect(0,0,w/2,h/2);g.strokeRect(w/2,h/2,w/2,h/2);g.strokeRect(0,0,w,h)});tile.repeat.set(16,12);
const stripe=ctex(128,64,(g,w,h)=>{g.fillStyle='#ffd9df';g.fillRect(0,0,w,h);g.fillStyle='#fbc9d2';g.fillRect(0,0,w/2,h)});stripe.repeat.set(3,1);
const brick=ctex(256,128,(g,w,h)=>{g.fillStyle='#2f9c98';g.fillRect(0,0,w,h);g.strokeStyle='rgba(10,60,62,.35)';g.lineWidth=3;for(let r=0;r<4;r++){g.beginPath();g.moveTo(0,r*32);g.lineTo(w,r*32);g.stroke();for(let x=(r%2)*32;x<=w;x+=64){g.beginPath();g.moveTo(x,r*32);g.lineTo(x,r*32+32);g.stroke()}}});brick.repeat.set(3,3);
const text=(w,h,bg,fg,s,size,font='Russo')=>ctex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`${size}px ${font}`;g.textAlign='center';g.textBaseline='middle';s.forEach((x,i)=>g.fillText(x,w/2,h*(i+1)/(s.length+1)))});
await document.fonts.load('80px Russo');
const M={floor:toon({map:tile}),wall:toon({map:stripe}),fac:toon({map:brick}),trim:toon({color:0xffffff}),wood:toon({color:0xc98d5b}),woodD:toon({color:0x8d5a38}),pink:toon({color:0xf27a9b}),teal:toon({color:0x2f9c98}),white:toon({color:0xfdfaf5}),dark:toon({color:0x2b2d38}),grey:toon({color:0xaeb4bf}),gold:toon({color:0xe9b949}),
 glass:toon({color:0xbfe8ff,transparent:true,opacity:.16,depthWrite:false,side:DS}),lamp:basic({color:0xfff6d8}),box:toon({color:0xd3a06a}),tape:toon({color:0xf0d9a8}),road:toon({color:0x9aa0a8}),screen:basic({color:0x7fe3ff}),red:basic({color:0xff3b2f})};
{const f=mesh(new THREE.PlaneGeometry(20,12),M.floor,0,0,1.9);f.rotation.x=-PI/2;f.receiveShadow=true;
 const st=mesh(new THREE.PlaneGeometry(120,60),M.road,0,-.03,-34);st.rotation.x=-PI/2;st.receiveShadow=true;const pv=box(20,.06,3,toon({color:0xd8d2c8}),0,-.03,-5.7);pv.receiveShadow=true}
const WH=5,ZB=-4;const rw=(x0,x1,y0,y1)=>{const a=box(x1-x0,y1-y0,.16,M.wall,(x0+x1)/2,(y0+y1)/2,ZB-.08);a.receiveShadow=true;box(x1-x0,y1-y0,.14,M.fac,(x0+x1)/2,(y0+y1)/2,ZB-.23)};
rw(-9.5,-3.95,0,WH);rw(-3.95,-2.3,0,.75);rw(-3.95,.75,2.55,WH);rw(-2.3,-2.2,0,2.55);rw(-1,-.9,0,2.55);rw(-.9,.75,0,.75);rw(.75,9.5,0,WH);
for(const s of[-1,1])box(.2,WH,12,M.pink,s*9.6,WH/2,1.9);
box(19,.16,.05,M.white,0,.08,ZB+.02).visible=false;box(5.4,.14,.06,M.white,-6.7,.07,ZB+.03);box(8.7,.14,.06,M.white,5.1,.07,ZB+.03);
for(const [a,b] of[[-3.95,-2.3],[-.9,.75]]){const x=(a+b)/2,w=b-a;mesh(new THREE.PlaneGeometry(w,1.8),M.glass,x,1.65,ZB-.15);for(const y of[.78,2.52])box(w+.08,.07,.36,M.white,x,y,ZB-.15);for(const q of[a,b])box(.07,1.8,.36,M.white,q,1.65,ZB-.15)}
const DOOR=grp(-2.2,0,ZB-.1);mesh(new THREE.PlaneGeometry(1.1,2.3),M.glass,.6,1.25,0,DOOR);for(const x of[.05,1.15])box(.1,2.5,.08,M.white,x,1.25,0,DOOR);for(const y of[.1,2.45])box(1.2,.16,.08,M.white,.6,y,0,DOOR);box(.05,.4,.18,M.gold,1.05,1.15,0,DOOR);
const SIGN=grp(.6,1.2,0,DOOR);{const a=mesh(new THREE.PlaneGeometry(.74,.36),basic({map:text(512,256,'#3fae5a','#fff',['OCHIQ'],120)}),0,0,.03,SIGN);const b=mesh(new THREE.PlaneGeometry(.74,.36),basic({map:text(512,256,'#e0302a','#fff',['YOPIQ'],125)}),0,0,-.03,SIGN);b.rotation.y=PI;box(.78,.4,.04,M.white,0,0,0,SIGN);
 for(const s of[-1,1]){const r=box(.01,.3,.01,M.dark,s*.2,.32,0,SIGN);r.rotation.z=s*.45}}
{const b=box(4.9,.9,.16,M.dark,-1.6,3.35,ZB-.4);const p=mesh(new THREE.PlaneGeometry(4.7,.76),basic({map:text(1664,256,'#2b2d38','#ffd23f',["DO'KON • KOSMETIKA"],128)}),-1.6,3.35,ZB-.49);p.rotation.y=PI;
 for(let i=0;i<9;i++){const a=box(.6,.05,1,i%2?M.white:M.pink,-4+i*.6,2.78,ZB-.75);a.rotation.x=-.35}}
// ko'cha: uylar (derazadan ko'rinadi)
[0xe8b98a,0xd98f7a,0x9fc3c9,0xe6d08e,0xb7a3cf].forEach((c,i)=>{const x=-14+i*7,h=5+hash(i)*3;box(6,h,4,toon({color:c}),x,h/2,-24);for(let k=0;k<6;k++)box(1,1.1,.1,M.teal,x-1.7+(k%3)*1.7,1.7+(k>2?2:0),-21.95)});
for(let i=0;i<5;i++){const x=-7+i*3.4;const l=mesh(new THREE.SphereGeometry(.22,16,10),M.lamp,x,3.55,-1.4);l.layers.set(1);const c=mesh(new THREE.CylinderGeometry(.08,.34,.3,16),M.pink,x,3.72,-1.4);box(.02,1.4,.02,M.dark,x,4.5,-1.4)}
// mahsulotlar
const PC=[0xf27a9b,0xffd23f,0x4ac0c0,0xb58be0,0xff8a5c,0x7ecb6f,0xfff4e6,0xe0506a];const pm=PC.map(c=>toon({color:c}));
function product(i,x,y,z,par,k=1){const g=grp(x,y,z,par),m=pm[i%8],t=i%4;if(t==0){const a=mesh(CYL,m,0,0,0,g);a.scale.set(.065,.09,.065);const b=mesh(CYL,M.white,0,.09,0,g);b.scale.set(.07,.035,.07)}
 else if(t==1){rbox(.11,.17,.07,.015,m,0,.085,0,g);const b=mesh(CYL,M.gold,0,.17,0,g);b.scale.set(.025,.06,.025)}
 else if(t==2){const a=mesh(CYL,m,0,0,0,g);a.scale.set(.045,.2,.045);const b=mesh(CYL,M.dark,0,.2,0,g);b.scale.set(.03,.05,.03)}
 else{const a=mesh(CYL,M.gold,0,0,0,g);a.scale.set(.03,.1,.03);const b=mesh(CYL,m,0,.1,0,g);b.scale.set(.023,.07,.023)}g.scale.setScalar(k);return g}
function shelf(x,w,seed,skip){const g=grp(x,0,ZB+.25);box(w,2.9,.06,M.white,0,1.45,-.2,g);for(const s of[-1,1])box(.07,2.9,.5,M.wood,s*w/2,1.45,0,g);for(let r=0;r<5;r++){const y=.12+r*.62;box(w,.05,.5,M.wood,0,y,0,g);if(r<4){const n=Math.floor(w/.24);for(let i=0;i<n;i++){if(skip&&skip(r,i))continue;product(Math.floor(hash(seed+r*31+Math.floor(i/3))*8)*1+((r+Math.floor(i/3))%4),-w/2+.17+i*.24,y+.025,.05,g,1.25)}}}box(w,.3,.1,M.pink,0,3.05,.1,g);return g}
shelf(2.35,2.5,1);shelf(4.95-.1,1.9,9);shelf(-5.6,2.6,17);
// kassa
{const g=grp(-5,0,-1.5);rbox(2.4,.95,.65,.05,M.pink,0,.48,0,g);box(2.5,.07,.75,M.white,0,.98,0,g);const sg=mesh(new THREE.PlaneGeometry(1.2,.34),basic({map:text(512,144,'#fdfaf5','#e0506a',['KASSA'],100)}),-.1,.52,.335,g);
 const m=grp(-.8,1.02,0,g);box(.5,.12,.4,M.dark,0,.06,0,m);const s=box(.46,.34,.05,M.dark,0,.36,-.08,m);s.rotation.x=-.2;const q=grp(.98,1.02,.1,g);product(1,-.12,0,0,q,1.2);product(4,.08,0,.05,q,1.3)}
// video burchagi
{const bd=mesh(new THREE.PlaneGeometry(2.9,3.4),toon({color:0xb58be0}),7.4,1.7,-3.55);bd.receiveShadow=true;box(3.1,.1,.1,M.dark,7.4,3.4,-3.55);
 const g=grp(5.95,0,-3.2);const t=mesh(new THREE.TorusGeometry(.34,.05,10,30),M.lamp,0,2.15,0,g);t.rotation.y=.7;const p=mesh(CYL,M.dark,0,0,0,g);p.scale.set(.02,1.8,.02);for(let i=0;i<3;i++){const l=box(.03,.5,.03,M.dark,Math.sin(i*2.1)*.15,.2,Math.cos(i*2.1)*.15,g);l.rotation.set(-Math.cos(i*2.1)*.6,0,Math.sin(i*2.1)*.6)}}

// ---------- QAHRAMONLAR ----------
const HS=1.32;
function actor(o){const P=makePerson(Object.assign({sleeve:o.shirt},o));const h=P.head;h.scale.setScalar(HS);P.o=o;h.children[1].scale.multiplyScalar(.78);P.eyes.forEach((e,i)=>e.position.x=(i?1:-1)*.063);if(o.fem)P.belt.visible=false;const hm=toon({color:o.hair}),br=toon({color:o.brow||o.hair});
 P.brows.forEach(b=>{b.material=br;b.scale.set(1.05,1.15,1)});P.eyes.forEach(e=>e.scale.setScalar(1.13));
 P.smile=mesh(new THREE.TorusGeometry(.042,.008,6,16,PI),toon({color:o.fem?0xc8324e:0x6a2a20}),0,-.062,.137,h);
 P.tongue=mesh(SPHs,toon({color:0xe0606a}),0,-.09,.139,h);
 if(o.fem){const bl=toon({color:0xf59a9a});for(const s of[-1,1]){const c=mesh(SPHs,bl,s*.092,-.035,.106,h);c.scale.set(.022,.013,.012);c.layers.set(1);for(let k=0;k<2;k++){const l=box(.026,.008,.01,M.dark,s*(.088+k*.012),.062-k*.017,.142-k*.008,h);l.rotation.z=s*.5}}
  P.skirt=mesh(new THREE.CylinderGeometry(.186,.32,1,22,1,true),toon({color:o.shirt,side:DS}),0,0,0,P.r)}
 P.shl=[0,1].map(i=>mesh(SPHs,P.arm[i].u.material,0,0,0,P.r));
 if(o.scarf){const m=toon({color:o.scarf});const s=mesh(SPH,m,0,.012,-.034,h);s.scale.set(.176,.188,.172);const d=mesh(SPH,m,0,-.165,-.012,h);d.scale.set(.15,.085,.13);const b=mesh(SPH,m,0,-.2,-.1,h);b.scale.set(.13,.17,.06);const kn=mesh(SPHs,toon({color:o.scarf2}),.09,-.17,.09,h);kn.scale.set(.03,.03,.03);
  const bn=mesh(new THREE.TorusGeometry(.124,.009,6,36),toon({color:o.scarf2}),0,.012,.085,h);bn.scale.set(1,1.06,1)}
 if(o.long){const L=o.long;const b=mesh(SPH,hm,0,-.03-L*.35,-.065,h);b.scale.set(.166,.155+L*.55,.115);for(const s of[-1,1]){const k=mesh(SPH,hm,s*.142,-.01-L*.4,.01,h);k.scale.set(.03,.075+L*.6,.055)}}
 if(o.quiff){for(let i=0;i<4;i++){const k=mesh(SPHs,hm,-.09+i*.06,.135,.085,h);k.scale.set(.05,.04,.06);k.rotation.z=.3}}
 if(o.fringe){for(const s of[-1,1]){const k=mesh(SPH,hm,s*.07,.125,.075,h);k.scale.set(.085,.04,.07);k.rotation.z=-s*.45}}
 if(o.glasses){const m=toon({color:0x20222c}),G=P.glasses=grp(0,0,0,h);for(const s of[-1,1]){const g=mesh(new THREE.TorusGeometry(.054,.0085,8,24),m,s*.062,.035,.166,G);g.rotation.y=s*.16;const a=box(.008,.012,.17,m,s*.135,.045,.08,G);a.rotation.y=s*.12}box(.03,.01,.01,m,0,.045,.175,G)}
 if(o.freckles){const m=basic({color:0x9a5a34});for(const s of[-1,1])for(let i=0;i<7;i++){const x=s*(.052+(i%4)*.018),y=-.022-Math.floor(i/4)*.02-(i%2)*.007;const z=.15*Math.sqrt(Math.max(0,1-(x/.15)**2-(y/.16)**2));const d=mesh(SPHs,m,x,y,z,h);d.scale.setScalar(.0062);d.layers.set(1)}}
 if(o.tie){const t=box(.05,.26,.02,toon({color:o.tie}),0,0,0,P.r);P.tie=t}
 if(o.apron){P.apron=mesh(new THREE.CylinderGeometry(.2,.274,.56,18,1,true,-.95,1.9),toon({color:o.apron,side:DS}),0,0,0,P.r);const bw=toon({color:o.apron});P.belly.material=bw}
 P.r.scale.set(o.sx||1,o.sy||1,o.sx||1);shadowAll(P.r);P.r.visible=false;return P}
const sk=0xf2c29c,sk2=0xe6b088;
const A={
 said:actor({skin:sk2,shirt:0x2c4a8a,pants:0x23262f,hair:0x1c1512,iris:0x5a3a1e,long:.02,quiff:1,tie:0xd2382f,ph:.3}),
 saloh:actor({skin:0xf7cfae,shirt:0x3c9a5f,pants:0x3a3f52,hair:0xa8642c,iris:0x4a8a4a,freckles:1,quiff:1,ph:1.1}),
 aziz:actor({skin:sk,shirt:0xf0a030,pants:0x3d5a86,hair:0x20160f,iris:0x4a2f1a,glasses:1,ph:1.9}),
 hasan:actor({skin:sk2,shirt:0x7a4fb0,pants:0x22242c,hair:0x15100d,iris:0x3a2a1a,quiff:1,sx:1.04,sy:1.2,ph:2.4}),
 farida:actor({fem:1,skin:0xf9d3b6,shirt:0x3fb0ac,pants:0x2a6f6c,hair:0x8fd6cf,brow:0x3a2418,iris:0x5a3a1e,scarf:0x8fd6cf,scarf2:0xffffff,ph:.7}),
 guli:actor({fem:1,skin:0xf7cba8,shirt:0xe0607f,pants:0x8a3048,hair:0xffa9bd,brow:0x2a1a12,iris:0x3f6a3a,scarf:0xffa9bd,scarf2:0xffe27a,apron:0xfff4e6,ph:1.5}),
 nodira:actor({fem:1,skin:sk,shirt:0x6b5bb5,pants:0x3a306a,hair:0xffd98a,brow:0x3a2a20,iris:0x4a2f1a,scarf:0xffd98a,scarf2:0xc8583a,apron:0xfff4e6,sx:1.12,ph:2.9}),
 shahzoda:actor({fem:1,skin:0xfbdcc6,shirt:0x4f86d6,pants:0x2a4a80,hair:0xd8321e,brow:0xa82a18,iris:0x3a8a5a,long:.32,fringe:1,ph:.1}),
 opa:actor({fem:1,skin:sk2,shirt:0x7a8f3f,pants:0x3f4a22,hair:0x5a4a8a,brow:0x2a1a12,iris:0x4a2f1a,scarf:0x5a4a8a,scarf2:0xe9b949,sx:1.06,ph:2.1})};
// rekvizitlar (qo'lga yopishadi)
const PHONE=grp();rbox(.1,.19,.018,.01,M.dark,0,0,0,PHONE);{const s=box(.085,.165,.006,M.screen,0,0,-.012,PHONE)}
const CAMR=grp();rbox(.17,.2,.32,.02,M.dark,0,0,0,CAMR);{const l=mesh(CYLc,M.grey,0,.01,.23,CAMR);l.rotation.x=PI/2;l.scale.set(.07,.16,.07);const g=mesh(CYLc,M.screen,0,.01,.315,CAMR);g.rotation.x=PI/2;g.scale.set(.055,.01,.055);box(.05,.05,.2,M.grey,0,.15,0,CAMR);mesh(SPHs,M.red,.06,.13,.14,CAMR).scale.setScalar(.018)}
const LIP=grp();{const a=mesh(CYL,M.gold,0,-.08,0,LIP);a.scale.set(.035,.13,.035);const b=mesh(CYL,toon({color:0xe0203f}),0,.05,0,LIP);b.scale.set(.026,.09,.026)}
const JAR=grp();{const a=mesh(CYL,pm[3],0,-.05,0,JAR);a.scale.set(.075,.09,.075);const b=mesh(CYL,M.gold,0,.04,0,JAR);b.scale.set(.08,.04,.08)}
const ITEM=product(1,0,0,0,S,1.25),ITEM2=product(2,0,0,0,S,1.25);const BAG=grp();rbox(.26,.2,.1,.03,toon({color:0x9a4a2a}),0,-.2,0,BAG);{const h=mesh(new THREE.TorusGeometry(.08,.012,6,16,PI),M.gold,0,-.1,0,BAG)}
for(const g of[PHONE,CAMR,LIP,JAR,ITEM,ITEM2,BAG])shadowAll(g);
const PROPS=[PHONE,CAMR,LIP,JAR,ITEM,ITEM2,BAG];
const BX=[0,1,2,3].map(i=>{const g=grp();const w=.54-.05*(i%2),h=.31;box(w,h,.42,M.box,0,0,0,g);box(.09,h+.006,.426,M.tape,0,0,0,g);shadowAll(g);g.traverse(o=>o.receiveShadow=true);return g});
const SP=[...Array(18)].map((_,i)=>{const g=product(i,0,0,0,S,1.3);shadowAll(g);return g});
const puffs=new Inst(new THREE.IcosahedronGeometry(1,2),toon({color:0xffffff}),300,true);

// ---------- o'yin yordamchilari ----------
const talk=(who,t)=>{for(const k in L){const [a,b,w]=L[k];if(w==who&&t>=a&&t<b){const e=ENV[k],f=(t-a)*30,i=Math.floor(f);return lerp(e[i]||0,e[i+1]||0,f-i)}}return 0};
const speaking=(who,t)=>Object.values(L).some(l=>l[2]==who&&t>=l[0]-.1&&t<l[1]);
// joylashtirish: x,z, yaw (daraja; 0 = kameraga qaraydi), po — poza, face: {ang, br, smile, eye}
function put(k,t,x,z,yaw,po={},f={}){const P=A[k];P.r.visible=true;P.r.position.set(x,po.y||0,z);P.r.rotation.y=yaw*RAD;const m=po.mouth??talk(k,t),sp=speaking(k,t);
 const beat=sp?m:0;const q=Object.assign({hip:.88+.006*Math.sin(t*2.3+P.blinkPh*3)},po,{mouth:m});q.hp=(po.hp||0)-.07*beat;q.hr=(po.hr||0)+(sp?.05*Math.sin(t*5.1):.015*Math.sin(t*1.4+P.blinkPh));q.brow=f.br||0;if(!f.eye&&po.blink===undefined)q.blink=Math.max(.17,bump((t+P.blinkPh)%3.3,3.05,3.3));posePerson(P,q,t);
 P.head.position.y+=.055;const g=f.ang??-.1;P.brows.forEach((b,i)=>{b.rotation.z=(i?1:-1)*g;b.position.y=.103+.022*(f.br||0)-(g>.15?.012:0)});
 const es=1.13*(f.eye||1);P.eyes.forEach(e=>e.scale.set(es,es*(f.sq||1),es));
 const open=m>.1;P.mouth.visible=open||!!f.o;P.tongue.visible=open&&m>.35;const mo=f.o?Math.max(m,f.o):m;P.mouth.scale.set(.03+.018*Math.min(1,mo*1.3)-(f.o?.012:0),.008+.034*mo,.02);P.tongue.scale.set(.022,.012*mo,.012);P.mouth.position.y=-.075-.008*mo;
 P.smile.visible=!P.mouth.visible;const s=f.smile??.5;P.smile.rotation.z=s>=0?PI:0;P.smile.position.y=s>=0?-.055:-.095;P.smile.scale.set(1,Math.max(.12,Math.abs(s)),1);
 P.shl.forEach((m,i)=>{m.position.copy(P.arm[i].u.position);m.scale.setScalar(.066)});const hip=q.hip,le=q.lean||0;if(P.skirt){const top=hip+.13;P.skirt.scale.set(1,top-.07,1);P.skirt.position.set(0,(top+.07)/2,0)}
 const tq=P.torso.quaternion;if(P.tie){P.tie.quaternion.copy(tq);P.tie.position.copy(P.torso.position).add(V(0,.02,.158).applyQuaternion(tq))}if(P.apron){P.apron.position.set(0,hip+.05-.28,.012);P.belly.scale.set(.13,.2,.105)}return P}
const step=(ph,run=0)=>{const a=run?.3:.2,l=run?.2:.09;return {hip:.86+(run?.05:.02)*Math.abs(Math.sin(ph)),lean:run?.24:.05,foot:[[-.1,Math.max(0,Math.cos(ph))*l,a*Math.sin(ph)],[.1,Math.max(0,-Math.cos(ph))*l,-a*Math.sin(ph)]],hand:[[-.27,run?.98:.75,.05-.24*Math.sin(ph)],[.27,run?.98:.75,.05+.24*Math.sin(ph)]]}};
// yurish: a..b vaqtda p0 -> p1; {x,z,yaw,on,ph}
function go(t,a,b,p0,p1){const u=pr(t,a,b),e=u<.5?u*u*2*.6+u*.4:1-((1-u)*(1-u)*2*.6+(1-u)*.4);const x=lerp(p0[0],p1[0],e),z=lerp(p0[1],p1[1],e),d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*e;return {x,z,yaw:Math.atan2(p1[0]-p0[0],p1[1]-p0[1])/RAD,on:u>0&&u<1,ph:d*4.6}}
const hold=(o,k,h,off=[0,0,0],rot=[0,0,0])=>{const P=A[k];P.r.updateMatrixWorld(true);o.visible=true;const p=P.arm[h].h.position.clone().add(V(...off));P.r.localToWorld(p);o.position.copy(p);o.quaternion.copy(P.r.quaternion).multiply(_q.setFromEuler(_e.set(...rot)))};
const mix=(a,b,u)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];if(x===undefined||y===undefined){o[k]=u<.5?x:y;if(o[k]===undefined)o[k]=x??y}else if(Array.isArray(x))o[k]=x.map((r,i)=>r.map((v,j)=>lerp(v,y[i][j],u)));else o[k]=lerp(x,y,u)}return o};
const REST={hand:[[-.27,.68,.06],[.27,.68,.06]]},HIPS={hand:[[-.24,.97,.1],[.24,.97,.1]]},CROSS={hand:[[.12,1.18,.24],[-.12,1.12,.25]]};
const wag=(t,s=1)=>({hand:[[-.24,.97,.1],[.22,1.42+.1*Math.sin(t*13)*s,.4+.05*Math.cos(t*13)]],lean:.12});
const rage=(t)=>({hand:[[-.42,1.4+.1*Math.sin(t*15),.22],[.42,1.4+.1*Math.sin(t*15+1.5),.22]],lean:.08});
const ANG={ang:.5,br:-.5,smile:-.9};
const steam=(t,a,b,k)=>{if(t<a||t>b)return;const P=A[k];P.r.updateMatrixWorld(true);for(let i=0;i<10;i++){const u=((t-a)*1.7+i/10)%1;if(u>.92||u<.04)continue;const s=i%2?1:-1;_p.set(s*(.2+.3*u),.06+.3*u*u+.05*hash(i),-.05*hash(i+3));P.head.localToWorld(_p);puffs.put(_p,_q.identity(),_s.setScalar(.012+.085*Math.sin(PI*Math.min(1,u*1.05+.02))),0xffffff)}};
// ---------- kamera (2-qismdan boshlab): shot {a,b,tg,az,el,vw,q,fol}; vw — ko'rinadigan kenglik, m ----------
const TH=2*Math.tan(20*RAD)*W/H;
function shots(){const SH=[];const sh=(a,b,tg,az,el,vw,o={})=>SH.push(Object.assign({a,b,tg:Array.isArray(tg[0])?tg:[tg,tg],az:[].concat(az),el,vw:[].concat(vw)},o));return {SH,sh,at:t=>SH.find(s=>t>=s.a&&t<s.b)||SH[SH.length-1]}}
function shotCam(t,s,shakes=[]){let u=pr(t,s.a,s.b);if(s.q)u=cl(u/s.q);const e=eio(u)*.75+u*.25,l=a=>a.length>1?lerp(a[0],a[1],e):a[0];const Tg=V(...s.tg[0]).lerp(V(...s.tg[1]),e);if(s.fol){const q=A[s.fol].r.position;Tg.x=q.x;Tg.z=q.z}const az=l(s.az)*RAD,el=s.el*RAD,d=l(s.vw)/TH;
 cam.position.set(Tg.x+Math.sin(az)*Math.cos(el)*d+Math.sin(t*1.3)*.012,Tg.y+Math.sin(el)*d+Math.sin(t*1.7)*.01,Tg.z+Math.cos(az)*Math.cos(el)*d);
 for(const [t0,du,a0] of shakes)if(t>=t0&&t<t0+du){const a=(1-pr(t,t0,t0+du))*a0;cam.position.y+=Math.sin(t*90)*a;cam.position.x+=Math.sin(t*71)*a}cam.lookAt(Tg);cam.updateMatrixWorld();return Tg}

// 4 klient: chaqirilganda A.c1..A.c4 qo'shiladi
function addClients(){Object.assign(A,{
 c1:actor({fem:1,skin:0xf7cba8,shirt:0xd98a3a,pants:0x7a4a1a,hair:0xf5e6c8,brow:0x2a1a12,iris:0x4a2f1a,scarf:0xf5e6c8,scarf2:0xd98a3a,ph:.4}),
 c2:actor({skin:sk2,shirt:0x5a6a7a,pants:0x2a2d36,hair:0x2a1c14,iris:0x3a2a1a,quiff:1,ph:1.2}),
 c3:actor({fem:1,skin:0xfbdcc6,shirt:0xb0407a,pants:0x5a2040,hair:0x4a2a1a,brow:0x2a1a12,iris:0x5a3a1e,long:.2,fringe:1,ph:2.2}),
 c4:actor({fem:1,skin:sk,shirt:0x4a7a5a,pants:0x2a4a32,hair:0xd0503a,brow:0x2a1a12,iris:0x3a2a1a,scarf:0xd0503a,scarf2:0xffd23f,sx:1.1,ph:.9})});}
// raqib do'kon fasadi (ko'chaning narigi tomonida)
function rival(bulbM){const RV=grp(-1.6,0,-17.6);const sir=[];let pct;{const wall=toon({color:0x8a1f3a}),gold=toon({color:0xffc83a}),cy=basic({color:0x9ff0ff});box(5.6,4.7,2,wall,0,2.35,0,RV);box(5.8,.2,2.2,gold,0,4.75,0,RV);
 for(const s of[-1,1]){box(1.5,1.7,.1,gold,s*1.75,1.35,1.0,RV);box(1.36,1.56,.12,cy,s*1.75,1.35,1.02,RV);for(let k=0;k<4;k++){const c=mesh(CYL,[M.pink,gold,M.teal,M.white][k],s*1.75-.45+k*.3,.62,1.12,RV);c.scale.set(.08,.4+.12*(k%2),.08)}
  const d=mesh(SPHs,basic({color:s<0?0xff2a20:0x2a6aff}),s*1.25,5.0,.8,RV);d.scale.set(.24,.28,.24);sir.push(d)}
 box(1.5,2.4,.1,gold,0,1.2,1.0,RV);box(1.3,2.25,.12,basic({color:0xfff3c4}),0,1.12,1.02,RV);
 mesh(new THREE.PlaneGeometry(4.6,1.05),basic({map:text(1472,336,'#1b1030','#ffd23f',['SUPER','KOSMETIKA'],150)}),0,3.75,1.08,RV);
 for(let i=0;i<20;i++){const b=mesh(SPHs,bulbM,-2.35+i%10*.522,i<10?4.36:3.14,1.1,RV);b.scale.setScalar(.055)}
 pct=grp(1.4,2.62,1.35,RV);const c=mesh(CYLc,gold,0,0,0,pct);c.rotation.x=PI/2;c.scale.set(.62,.08,.62);mesh(new THREE.CircleGeometry(.55,30),basic({map:text(300,300,'#e0302a','#ffffff',['−50%'],112)}),0,0,.05,pct)}
 return {RV,sir,pct}}
// Abduloh (raqib hojayin): qahramon + ko'zoynak (boshida SHD, qo'lda SHD2), oltin zanjir
function addAbduloh(){const black=toon({color:0x14121c}),lens=toon({color:0x1a1826}),goldM=toon({color:0xffc83a});
const mkSh=p=>{const g=grp(0,0,0,p);for(const s of[-1,1]){const l=mesh(SPHs,lens,s*.064,.035,.168,g);l.scale.set(.062,.046,.02);const a=box(.008,.014,.17,black,s*.135,.045,.08,g);a.rotation.y=s*.12;const k=mesh(SPHs,M.white,s*.064-.02,.052,.187,g);k.scale.set(.014,.006,.004);k.layers.set(1)}box(.05,.012,.012,black,0,.05,.178,g);return g};
A.abduloh=actor({skin:sk2,shirt:0xf6f1ff,pants:0xe6def5,hair:0x1c1512,iris:0x5a3a1e,quiff:1,tie:0xffc83a,ph:.3});const SHD=mkSh(A.abduloh.head),SHD2=mkSh();{const c=mesh(new THREE.TorusGeometry(.1,.012,8,26),goldM,0,-.2,.06,A.abduloh.head);c.rotation.x=1.99}
 return {black,goldM,mkSh,SHD,SHD2}}
// raqib do'kon ichi, markazi x=X0
function rivalRoom(X0,black,goldM){const RI=grp(X0,0,0);const neon=[],nM=(c)=>{const m=basic({color:c});neon.push([m,new THREE.Color(c)]);return m};let BDOOR,PCT2;{const fl=ctex(256,256,(g,w,h)=>{g.fillStyle='#4a2a6a';g.fillRect(0,0,w,h);g.fillStyle='#5d3785';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2);g.strokeStyle='#ffc83a';g.lineWidth=4;g.strokeRect(0,0,w/2,h/2);g.strokeRect(w/2,h/2,w/2,h/2)});fl.repeat.set(10,8);
 const f=mesh(new THREE.PlaneGeometry(14,11),toon({map:fl}),0,0,1.4,RI);f.rotation.x=-PI/2;f.receiveShadow=true;const wl=toon({color:0x9a3468}),wd=toon({color:0x7a2454});
 const w=box(14,5.4,.16,wl,0,2.7,-4.08,RI);w.receiveShadow=true;for(let i=0;i<14;i+=2)box(1,5.4,.02,wd,-6.5+i,2.7,-3.99,RI);for(const s of[-1,1])box(.2,5.4,11,wd,s*7,2.7,1.4,RI);box(14,.18,.06,goldM,0,.09,-3.96,RI);box(14,.1,.1,nM(0x4ff0ff),0,3.62,-3.94,RI);
 // javon
 for(let r=0;r<4;r++){const y=.35+r*.62;box(2.9,.05,.46,goldM,-.65,y,-3.74,RI);box(2.9,.02,.02,nM(0xff6ad0),-.65,y-.03,-3.5,RI);for(let i=0;i<10;i++)product(Math.floor(hash(r*7+Math.floor(i/3)+40)*8),-1.92+i*.283,y+.025,-3.7,RI,1.3)}for(const s of[-1,1])box(.07,2.75,.48,goldM,-.65+s*1.46,1.38,-3.74,RI);
 mesh(new THREE.PlaneGeometry(2.7,.55),basic({map:text(1080,220,'#1b1030','#ffd23f',['SUPER'],170)}),-.65,3.12,-3.9,RI);
 // orqa eshik
 box(1.5,2.6,.08,goldM,-3.35,1.3,-3.97,RI);box(1.24,2.42,.09,basic({color:0x1a1226}),-3.35,1.21,-3.95,RI);BDOOR=grp(-3.97,0,-3.88,RI);box(1.24,2.42,.06,toon({color:0x4a3a6a}),.62,1.21,0,BDOOR);mesh(new THREE.PlaneGeometry(.8,.22),basic({map:text(400,110,'#ffd23f','#1b1030',['OMBOR'],70)}),.62,1.75,.035,BDOOR);
 // zina
 for(let i=0;i<9;i++){const x=1.45+i*.29,h=.2*(i+1);box(.29,h,1.2,toon({color:0x5a2a78}),x,h/2,-3.35,RI).receiveShadow=true;box(.03,.03,1.2,nM(0xffd23f),x-.145,h-.015,-3.35,RI)}box(2.6,1.8,1.2,toon({color:0x5a2a78}),5.21,.9,-3.35,RI);
 const rl=box(3.05,.05,.05,goldM,2.62,1.9,-2.72,RI);rl.rotation.z=Math.atan2(.2,.29);for(let i=0;i<4;i++)box(.035,.85,.035,goldM,1.5+i*.75,.42+.15+i*.517,-2.72,RI);
 for(const s of[-1,1])box(.42,2.6,.1,toon({color:0xc2243a}),4.6+s*.55,3.1,-3.9,RI);
 // ko'rgazma tumbasi
 const st=grp(.15,0,-2.0,RI);mesh(CYLc,goldM,0,.05,0,st).scale.set(.52,.1,.52);const c=mesh(CYLc,toon({color:0xf27a9b}),0,.5,0,st);c.scale.set(.42,.82,.42);mesh(CYLc,M.white,0,.93,0,st).scale.set(.48,.05,.48);for(let i=0;i<9;i++)product(3+i,Math.cos(i*.7)*.34,.955,Math.sin(i*.7)*.34,st,1.3);mesh(CYLc,goldM,0,1.05,0,st).scale.set(.2,.2,.2);product(0,0,1.15,0,st,1.8);
 const q=mesh(new THREE.PlaneGeometry(.62,.36),basic({map:text(310,180,'#e0302a','#fff',['−50%'],100)}),0,.52,.44,st);
 for(let i=0;i<5;i++){const l=mesh(SPHs,nM(0xfff0b8),-4+i*2,4.0,-1.6,RI);l.scale.setScalar(.17);box(.02,1.3,.02,black,-4+i*2,4.7,-1.6,RI)}}
 return {RI,neon,BDOOR}}
// tekshiruvchi (6-qismdan): kulrang kostyum, mo'ylov, papka FOLD
function addInspector(){A.tek=actor({skin:sk,shirt:0x59606e,pants:0x3a3f4a,hair:0x2a2624,iris:0x3a4a5a,tie:0x7a1f2a,sx:1.08,sy:1.08,ph:2.6});const h=A.tek.head,m=toon({color:0x2a2624});for(const s of[-1,1]){const k=mesh(SPH,m,s*.034,-.043,.148,h);k.scale.set(.046,.019,.02);k.rotation.z=-s*.3}
 const FOLD=grp();rbox(.3,.4,.05,.015,toon({color:0x8a1f2a}),0,0,0,FOLD);const p=mesh(new THREE.PlaneGeometry(.22,.12),basic({map:text(330,180,'#fff6df','#8a1f2a',['HUJJAT'],72)}),0,.06,.027,FOLD);box(.05,.03,.06,M.gold,0,-.19,0,FOLD);shadowAll(FOLD);return FOLD}
export {addInspector,addAbduloh,rivalRoom,rival,addClients,shots,shotCam,A,ANG,BAG,BX,CAMR,CROSS,DOOR,FS,H,HIPS,HS,ITEM,ITEM2,JAR,L,LIP,M,PC,PHONE,PI,PROPS,Q,R,RAD,REST,S,SIGN,SP,W,WH,ZB,actor,cam,sun,hemi,sky,go,hold,mix,pm,product,puffs,put,rage,shelf,sk,sk2,speaking,steam,step,talk,text,wag};
