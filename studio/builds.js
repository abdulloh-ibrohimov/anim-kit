// studio/builds.js — готовые машины, собранные движком kit.js. Удачную машину из ролика добавляй сюда: так библиотека растёт.
// Посмотреть: bash studio/see.sh имя
import {V} from './core.js';
const S=Math.sin;
export const BUILDS={
 // Ледокол-великан: 34 м, пушка, кран, шлюпки
 korabl:{name:'Корабль «Гроза»',colors:{main:0x2f6c9c,accent:0xc8541e,light:0xe8e2d4,dark:0x343a44},state:{},body:(t,c)=>c.sea?[.25*S(t*.9),.025*S(t*.8),.035*S(t*.6)]:null,parts:[
  {id:'hull',use:'hull',args:{L:34,W:8.4,H:5.2}},
  {id:'home',use:'house',on:'hull',at:'top',pos:[0,-.34],args:{w:5.6,d:8,tiers:3,h:1.9}},
  {id:'mast',use:'mast',on:'home',at:'top',pos:[0,-.1],args:{H:5.4}},
  {id:'funnel',use:'funnel',on:'hull',at:'top',pos:[.0,-.74],args:{H:6.4,r:1.0},pad:false},
  {id:'gun',use:'cannon',on:'hull',at:'top',pos:[0,.56],args:{n:2,L:3.4,r:.2},s:1.35},
  {id:'gun2',use:'cannon',on:'hull',at:'top',pos:[0,.24],args:{n:3,L:2.8,r:.17},s:1.15,lift:.7},
  {id:'crane',use:'crane',on:'hull',at:'top',pos:[.62,.02],args:{H:4.6,L:5}},
  {use:'lifeboat',on:'hull',at:'top',pos:[.80,-.24],mirror:true,s:1.1},
  {use:'lifeboat',on:'hull',at:'top',pos:[.80,-.46],mirror:true,s:1.1},
  {use:'container',on:'hull',at:'top',pos:[-.44,.04],args:{L:3},turn:90},
  {use:'dish',on:'home',at:'top',pos:[.62,.35],size:1.5},
  {use:'flood',on:'home',at:'front',pos:[.8,.93],mirror:true,size:1.1,args:{beam:12},tilt:12},
  {use:'beacon',on:'home',at:'top',pos:[.86,.7],mirror:true,s:1.6},
  {use:'winch',on:'hull',at:'top',pos:[0,.80],s:.9},
  {use:'label',on:'hull',at:'right',pos:[.44,.52],args:{text:'ГРОЗА',h:1.15},mirror:true},
 ]},
 // Ракета с мостиком: 21 м, четыре стабилизатора, боковые ускорители
 raketa:{name:'Ракета «Искра»',colors:{main:0xc8401e,accent:0xe8a030,light:0xe9e3d6,dark:0x2e343e},parts:[
  {id:'s1',use:'stage',args:{R:1.9,H:7.4}},
  {id:'s2',use:'stage',on:'s1',at:'top',args:{R:1.86,H:5,cone:.94,stripe:false}},
  {id:'nose',use:'nose',on:'s2',at:'top',args:{R:1.75,H:4.4},sink:.02},
  {id:'fin',use:'fin',on:'s1',ring:4,pos:[45,-.9],args:{L:2.7,H:4.2,t:.2,drop:.5}},
  {id:'b',use:'stage',on:'s1',at:'right',pos:[0,-.12],mirror:true,base:'mid',args:{R:.82,H:5.4,check:false}},
  {id:'bn',use:'nose',on:'b',at:'top',args:{R:.80,H:1.7}},
  {id:'main',use:'nozzle',on:'s1',at:'bottom',args:{R:.92}},
  {use:'hatch',on:'s2',at:'front',pos:[0,.1],args:{r:.62}},
  {use:'label',on:'s2',at:'front',pos:[0,-.55],args:{text:'ИСКРА',h:.95,c:'#20242c'}},
  {use:'vent',on:'s1',ring:2,pos:[0,.55],args:{w:.9,h:.6}},
  {use:'gauge',on:'s1',at:'front',pos:[.42,.25],args:{R:.22}},
  {use:'beacon',on:'s1',at:'ring',ring:3,pos:[60,.95],base:'back',s:1.5},
 ]},
 // Шагающий робот: 11 м, кабина, лазер и кран вместо рук
 robot:{name:'Робот «Дед»',colors:{main:0x3d7a56,accent:0xd8922a,light:0xe8e0d0,dark:0x30363f},state:{stride:3.4,lift:1.1},body:(t,c)=>c.walk?[.10*Math.abs(S(c.drive/3.4*Math.PI*2)),.02*S(c.drive/3.4*Math.PI*2),.03*S(c.drive/3.4*Math.PI*2)]:[0,0,0],parts:[
  {id:'hip',use:'block',args:{w:3.0,h:1.1,d:2.2,c:'dark'},xyz:[0,4.55,0]},
  {id:'leg',use:'leg',on:'hip',at:'right',pos:[0,0],mirror:true,base:'top',up:true,args:{A:2.4,B:2.5,foot:1.9,k:1.25}},
  {id:'body',use:'torso',on:'hip',at:'top',args:{w:4.2,h:3.7,d:3.0},sway:(t,c)=>[0,.10*S(c.drive/3.4*Math.PI*2)+.06*S(t*.7),0]},
  {id:'head',use:'head',on:'body',at:'top',pos:[0,.15],args:{w:2.1,h:1.6,d:1.9}},
  {id:'gun',use:'laser',on:'body',at:'right',pos:[.1,.32],args:{L:4.2,R:.62},up:true},
  {id:'arm',use:'arm',on:'body',at:'left',pos:[.1,.32],args:{A:2.0,B:1.8},s:1.7},
  {use:'pod',on:'body',at:'top',pos:[.72,-.35],mirror:true,args:{nx:3,ny:2,r:.17,L:1.6}},
  {use:'stack',on:'body',at:'back',pos:[.42,.1],mirror:true,args:{H:3.0,r:.24},up:true,base:'down'},
  {use:'vent',on:'body',at:'back',pos:[0,.1],args:{w:1.3,h:1.0}},
  {use:'beacon',on:'body',at:'top',pos:[.86,.35],mirror:true,s:1.6},
 ]},
};
