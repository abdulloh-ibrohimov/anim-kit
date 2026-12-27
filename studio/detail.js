// studio/detail.js — мелочь под ногами, от которой место кажется живым: камешки, ветки, листья, мусор, обломки, гильзы, стрелы.
// dress(группа,{kind:'forest|field|street|ruins|war|castle|beach|desert|snow',h,area,k}) → tick(t). k — густота. Одна строка на всё место.
import {THREE,PI,lerp,hash,uvM} from './core.js';import {M} from './mats.js';import {chunkG} from './fx.js';import * as Fl from './flora.js';
const _o=new THREE.Object3D(),_c=new THREE.Color(),_n=new THREE.Vector3(),_q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0);
// рассыпать одинаковое: size [от,до], lay — лежит плашмя с наклоном земли, up — торчит вверх с разбросом tilt
export function scatter(p,geo,mat,{n=200,area=[-12,12,-14,8],h=()=>0,size=[.6,1.4],seed=1,skip,tilt=.15,lift=0,colors,shadow=true}={}){const m=new THREE.InstancedMesh(geo,mat,n);let k=0;for(let i=0;i<n;i++){const q=j=>hash(i*3.71+j*1.37+seed*47),x=lerp(area[0],area[1],q(0)),z=lerp(area[2],area[3],q(1));if(skip&&skip(x,z))continue;const s=lerp(size[0],size[1],q(2)*q(2));_n.set(h(x-.1,z)-h(x+.1,z),.2,h(x,z-.1)-h(x,z+.1)).normalize();_q.setFromUnitVectors(UP,_n);_o.position.set(x,h(x,z)+lift*s,z);_o.rotation.set((q(3)-.5)*2*tilt,q(4)*2*PI,(q(5)-.5)*2*tilt);_o.quaternion.premultiply(_q);_o.scale.setScalar(s);_o.updateMatrix();m.setMatrixAt(k,_o.matrix);if(colors)m.setColorAt(k,_c.set(colors[Math.floor(q(6)*colors.length)]));k++}m.count=k;m.castShadow=m.receiveShadow=shadow;m.frustumCulled=false;m.userData.noLine=true;p.add(m);return m}
const G={},g=(k,f)=>G[k]||=f();
const pebble=()=>g('p',()=>chunkG(.05,3)),brick=()=>g('b',()=>uvM(new THREE.BoxGeometry(.24,.09,.12))),shard=()=>g('s',()=>{const a=chunkG(.13,8);a.scale(1.4,.45,1);return a}),
 twig=()=>g('t',()=>{const a=new THREE.CylinderGeometry(.008,.016,.6,6,4);const q=a.attributes.position;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)+.05*Math.sin(q.getY(i)*9));a.rotateZ(PI/2);a.computeVertexNormals();return uvM(a)}),
 leaf=()=>g('l',()=>{const a=new THREE.CircleGeometry(.06,7);a.scale(1,.6,1);const q=a.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,q.getX(i)*q.getX(i)*5);a.rotateX(-PI/2);a.computeVertexNormals();return a}),
 paper=()=>g('n',()=>{const a=new THREE.PlaneGeometry(.21,.28,4,4),q=a.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,.025*Math.sin(q.getX(i)*22+q.getY(i)*9));a.rotateX(-PI/2);a.computeVertexNormals();return a}),
 can=()=>g('c',()=>{const a=new THREE.CylinderGeometry(.035,.035,.12,14);a.rotateZ(PI/2);return uvM(a)}),shell=()=>g('h',()=>{const a=new THREE.CylinderGeometry(.012,.015,.08,10);a.rotateZ(PI/2);return a}),
 arrow=()=>g('a',()=>{const a=new THREE.CylinderGeometry(.009,.009,.75,6);a.translate(0,.32,0);return uvM(a)}),fletch=()=>g('f',()=>{const a=new THREE.BoxGeometry(.055,.14,.004);a.translate(0,.61,0);return a}),
 sea=()=>g('e',()=>{const a=new THREE.SphereGeometry(.05,14,6,0,PI*2,0,PI/2),q=a.attributes.position;for(let i=0;i<q.count;i++){const r=1+.08*Math.sin(Math.atan2(q.getZ(i),q.getX(i))*16);q.setX(i,q.getX(i)*r*1.2);q.setZ(i,q.getZ(i)*r);q.setY(i,q.getY(i)*.5)}a.computeVertexNormals();return a});
const L=new Map(),pl=(c,r=.8,m=0,s)=>{const k=[c,r,m,s]+'';if(!L.has(k))L.set(k,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:s?2:0}));return L.get(k)};
export const KINDS=['forest','field','street','ruins','war','castle','beach','desert','snow'];
export function dress(p,{kind='field',h=()=>0,area=[-12,12,-16,7],k=1,seed=1,skip}={}){if(!KINDS.includes(kind))throw Error('нет места '+kind+'; есть: '+KINDS);const T=[],o={h,area,skip},S=(geo,mat,n,e={})=>scatter(p,geo,mat,{...o,n:Math.round(n*k),seed:seed+n,...e}),F=(f,n,e={})=>{const r=f(p,{h,area,skip,n:Math.round(n*k),seed,...e});if(typeof r=='function')T.push(r);else if(r?.tick)T.push(r.tick)};
 const is=(...a)=>a.includes(kind),rock=M.rock(is('desert','beach')?0xa08058:is('snow')?0x7a8290:0x6e6a64);
 S(pebble(),rock,is('street')?120:500,{size:[.4,2.2],tilt:1.5});
 if(is('forest','field','castle')){F(Fl.grass,is('forest')?2600:5200);S(twig(),M.wood(0x4a3420),is('forest')?160:40,{size:[.5,1.6],lift:.02})}
 if(is('field','castle'))F(Fl.flowers,110);
 if(is('forest')){F(Fl.mushrooms,26);S(leaf(),pl(0xffffff,.85,0,1),700,{colors:[0x8a5a24,0xa8722c,0x6a4a20,0x7a7a30],size:[.6,1.7],lift:.015,tilt:.5,shadow:false})}
 if(is('street')){S(leaf(),pl(0xffffff,.85,0,1),150,{colors:[0x8a5a24,0xc08a30],size:[.6,1.5],lift:.012,tilt:.4});S(paper(),pl(0xd8d4c8,.9,0,1),22,{lift:.02});S(can(),pl(0xffffff,.35,.6),14,{colors:[0xc83028,0x2868b8,0xb8bcc0],size:[.9,1.1],lift:.035,tilt:.05})}
 if(is('ruins','war')){S(shard(),M.concrete(0x807c76),260,{size:[.4,3],tilt:1.2});S(brick(),pl(0xffffff,.9),130,{colors:[0x8a3a28,0x9a4a32,0x6a3024],size:[.8,1.1],tilt:.6,lift:.05});S(paper(),pl(0xc8c0ac,.9,0,1),kind=='ruins'?26:8,{lift:.03})}
 if(is('war')){S(shell(),pl(0xc89a40,.3,.9),260,{size:[.8,1.6],lift:.015});S(twig(),M.wood(0x2a2420),70,{size:[.8,2.4],tilt:.5,lift:.05})}
 if(is('castle')){const e={n:26,size:[.9,1.1],tilt:.45,seed:9};S(arrow(),M.wood(0x9a7a4a),26,{...e,seed:seed+9});S(fletch(),pl(0xe8e0d0,.8,0,1),26,{...e,seed:seed+9})}
 if(is('beach')){S(sea(),pl(0xffffff,.5),90,{colors:[0xf4e8d8,0xe8b8a0,0xd8a8b8,0xf0d8a0],size:[.6,1.8],lift:.01});S(twig(),M.wood(0x9a8a70),30,{size:[.7,2.6],lift:.02})}
 if(is('desert'))S(twig(),M.wood(0x8a7450),60,{size:[.5,1.8],lift:.02});
 if(is('snow'))S(twig(),M.wood(0x3a2a1c),40,{size:[.5,1.5],tilt:.6,lift:.03});
 return t=>T.forEach(f=>f(t))}
