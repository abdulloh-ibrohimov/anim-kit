// Проверка lib/body3d.js: шляпы, жилет, предмет в руке, готовые движения. QS='&variants=1'
import * as THREE from 'three';
import {setRoot,V,toon,mesh,box,rbox,CYL,addProp,makePost,renderToon} from '../lib/kit3d.js';
import {makePerson,posePerson,stand,walk,run} from '../lib/body3d.js';
const W=+(new URLSearchParams(location.search).get('w')||540),H=Math.round(W*16/9);const R=new THREE.WebGLRenderer({preserveDrawingBuffer:true});R.domElement.id='gl';document.body.appendChild(R.domElement);R.setSize(W,H);R.shadowMap.enabled=true;
const S=new THREE.Scene();setRoot(S);S.background=new THREE.Color(0xbfe3f2);const cam=new THREE.PerspectiveCamera(20,W/H,.3,200);const sun=new THREE.DirectionalLight(0xfff1dc,2.3);sun.position.set(4,14,12);S.add(sun,new THREE.HemisphereLight(0xffffff,0xb09a80,1.7));
const wood=toon({color:0x8a5a30}),st=toon({color:0x9fb0bd});
const L=[[{shirt:0xc98a3a,pants:0x4a3a2a,hat:'goggles',vest:0x5a3a24},t=>stand(t)],[{shirt:0xe8e2d2,pants:0x3a4a6a,vest:0xc23b30,buttons:1},t=>stand(t,{hand:[[-.33,.7,.1],[.45,1.35,.25]],prop:'ham'})],
 [{shirt:0x3f9a6a,pants:0x4a4a5a,hat:'cap',capCol:0xc23b30},t=>walk(.1)],[{shirt:0xf08a2a,pants:0x2a3a5a},t=>run(.12)],
 [{shirt:0x7a4ab0,pants:0x333344,glove:0x222222},t=>stand(t,{hand:[[-.38,.95,.4],[.3,1.0,.4]],prop:'ham',propHand:0,lean:.2})],[{shirt:0x2b8a9a,pants:0x4a4a5a},t=>stand(t,{hip:.5,foot:[[-.15,0,.3],[.15,0,.3]],lean:.1})]];
const PS=L.map(([o,p],i)=>{const P=makePerson({skin:0xeeb48c,hair:0x3a2216,...o});addProp(P,'ham',g=>{mesh(CYL,wood,0,-.1,0,g).scale.set(.022,.5,.022);rbox(.2,.1,.1,.02,st,0,.42,0,g)});P.r.position.set(i%2?.75:-.75,4.5-Math.floor(i/2)*2.1,0);P.r.rotation.y=[.3,-.3,1,.8,.5,1][i];return[P,p]});
for(let r=0;r<3;r++)box(6,.1,1.6,toon({color:0x9fcf8a}),0,4.45-r*2.1,0);
const PP=makePost(W,H);PP.nMat.side=THREE.DoubleSide;PP.post.uniforms.near.value=.3;PP.post.uniforms.far.value=200;const ov=document.getElementById('o');ov.width=W;ov.height=H;const g2=ov.getContext('2d');
window.TOTAL=1;window.renderAt=t=>{PS.forEach(([P,p])=>posePerson(P,p(t),t));cam.position.set(0,4,20);cam.lookAt(0,3.1,0);cam.updateMatrixWorld();renderToon(R,S,cam,PP);g2.drawImage(R.domElement,0,0)};window.ready=true;
