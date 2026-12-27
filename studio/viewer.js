// studio/viewer.js — живая витрина библиотеки: люди с движениями, предметы, места, материалы.
// Страница: viewer.html (публикуется как index.html вместе с файлами библиотеки).
import {THREE,V,cl,lerp,PI,grp,mesh,box,sph,freeze} from './core.js';import {M,texStore,useBaked} from './mats.js';import {MATS,stageFloor} from './samples.js';import {makeLook,spot,bulb,GU} from './look.js';
import {cast} from './cast.js';import * as Mv from './moves.js';import {ROLES_RU} from './roles.js';import {FOLK_RU} from './folk.js';import {UNDEAD_RU} from './undead.js';import {Fight,FIGHT_RU} from './fight.js';import {Props} from './props.js';import {kitchen,podezd} from './places.js';
import {Tech} from './tech.js';import {krot} from './machines.js';import {ALL as PARTS_ALL,PARTS,PACKS} from './parts.js';import {GROW as CGROW} from './colony.js';import {WGROW} from './war.js';import {BUILDS} from './builds.js';import {Make} from './make.js';import {build,pack} from './kit.js';import {beast,KINDS} from './beasts.js';import {WORLDS,EFFECTS} from './worlds.js';import {bot,BOTS} from './bots.js';import {PROPS2_RU,PROPS2_VAR} from './props2.js';
const GROW={...CGROW,...WGROW};
const $=i=>document.getElementById(i),cv=$('o'),say=s=>{$('say').textContent=s};
const PEOPLE={hero:'Герой',granny:'Бабушка',neighbor:'Сосед',courier:'Курьер',kid:'Школьник',lady:'Соседка',builder:'Строитель',cop:'Полицейский',fireman:'Пожарный',doctor:'Врач',scientist:'Учёный',astro:'Космонавт',soldier:'Солдат',chef:'Повар',pilot:'Лётчик',sailor:'Матрос',captain:'Капитан',farmer:'Фермер',boss:'Начальник',diver:'Водолаз',miner:'Шахтёр',ninja:'Ниндзя',...ROLES_RU,...FOLK_RU,...UNDEAD_RU};
for(const k in cast)PEOPLE[k]||=k;
const MOVES={idle:'Стоит',walk:'Идёт',run:'Бежит',sit:'Сидит',phone:'В телефоне',knock:'Стучит',wave:'Машет',point:'Показывает',shout:'Орёт',fear:'Пугается',laugh:'Смеётся',think:'Думает',armsX:'Скрестил руки',hips:'Руки в боки',hammer:'Забивает',saw:'Пилит',drill:'Сверлит',carry:'Несёт коробку'};
const PROPS={cat:'Кот',door:'Дверь',elevator:'Лифт',fridge:'Холодильник',stove:'Плита',kettle:'Чайник',bike:'Велосипед',mailbox:'Почтовые ящики',meter:'Щиток',radio:'Радио',phone:'Телефон',drill:'Дрель',hammer:'Молоток',saw:'Пила',toolbox:'Ящик с инструментом',plank:'Доска',broom:'Метла',box:'Коробка',table:'Стол',chair:'Стул',stool:'Табурет',cabinet:'Тумба',wallCabinet:'Шкафчик',sink:'Мойка',shelf:'Полка',jar:'Банка',mug:'Кружка',plate:'Тарелка',pendant:'Люстра',cageLamp:'Фонарь',garland:'Гирлянда',window:'Окно',curtain:'Штора',curtainRod:'Карниз',radiator:'Батарея',clock:'Часы',calendar:'Календарь',picture:'Картина',switch:'Выключатель',plant:'Цветок',books:'Книги',mat:'Коврик',rug:'Ковёр'};
Object.assign(PROPS,PROPS2_RU);for(const k in PROPS2_VAR)PROPS[k]=PROPS2_VAR[k][2];
const BOT=Object.fromEntries(Object.entries(BOTS).map(([k,v])=>[k,v.ru[0].toUpperCase()+v.ru.slice(1)])),BACT={idle:'Стоит',walk:'Идёт',carry:'Несёт',weld:'Варит',hammer:'Стучит',drill:'Сверлит',wave:'Машет',cheer:'Радуется',point:'Показывает',push:'Толкает',fix:'Чинит',sleep:'Спит'},BMOOD={ok:'Спокоен',happy:'Рад',angry:'Злится',scared:'Боится',love:'Влюблён',dead:'Сломан'};
const names=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.name]));
const PLACES={...names(WORLDS),kitchen:'Кухня вечером',podezd:'Подъезд'},FXS=names(EFFECTS);
const MACH={krot:'Бур «Крот»',...names(BUILDS)},BEAST=Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v.ru[0].toUpperCase()+v.ru.slice(1)]));
const TECH={ni:'Танк «На испуг»',panzer:'Вражеский танк',fort:'Крепость в руинах',foldbridge:'Мост, который складывается',loco:'Брошенный паровоз',lathe:'Токарный станок',wheelset:'Вагонная ось',shell:'Снаряд',rifle:'Винтовка',drillHead:'Буровая голова',crawler:'Гусеница',arm:'Манипулятор',laser:'Лазерная пушка',turbine:'Турбина',engine:'Двигатель',crane:'Кран',gate:'Ворота',desk:'Пульт',flood:'Прожектор',gear:'Шестерня',piston:'Поршень',nozzle:'Сопло',dish:'Радар',stack:'Выхлопная труба',tank:'Цистерна',pipes:'Трубы',valve:'Вентиль',gauge:'Манометр',truss:'Ферма',container:'Контейнер',beacon:'Мигалка',deck:'Настил',railing:'Перила',ladder:'Лестница',torso:'Туловище робота',head:'Голова робота',leg:'Нога робота',cannon:'Пушка',pod:'Ракетная кассета',hull:'Корпус корабля',house:'Надстройка',funnel:'Труба корабля',mast:'Мачта',lifeboat:'Шлюпка',stage:'Ступень ракеты',nose:'Обтекатель',fin:'Стабилизатор',fuselage:'Фюзеляж',wing:'Крыло',prop:'Винт',cockpit:'Кабина пилота',cab:'Кабина грузовика',wheel:'Колесо',solar:'Солнечная панель',vent:'Решётка',hatch:'Люк',winch:'Лебёдка',panelka:'Панельный дом',tower:'Небоскрёб',bridge:'Мост',hangar:'Ангар',factory:'Завод',cooling:'Градирня',module:'Модуль станции',ring:'Кольцо станции',pad:'Стартовый стол',road:'Дорога',wreck:'Разбитый корабль',balloon:'Палатка из парашюта',rig:'Буровая',sunpanel:'Панель на ножках',reactor:'Реактор',switchbox:'Рубильник',furnace:'Печь из двигателя',brickhouse:'Кирпичный дом',glassdome:'Стеклянный купол',shelf:'Полка фермы',sprout:'Росток',shiphatch:'Люк со штурвалом'};
for(const [,R] of Object.values(PACKS))for(const k in R)TECH[k]=R[k][0];
const TABS={mach:'Машины',bots:'Роботы',beast:'Звери',tech:'Детали',fx:'Эффекты',places:'Места',people:'Люди',props:'Предметы',materials:'Материалы'};
const st={tab:'mach',mach:'robot',beast:'dragon',bot:'worker',bact:'idle',bmood:'ok',sub:{},tech:'drillHead',fx:'boom',who:'hero',move:'idle',prop:'cat',place:'snow',guest:'hero',gmove:'idle',mat:'knit'};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

await useBaked();
const K=makeLook(cv,360,480),S=K.scene;K.R.debug.checkShaderErrors=false;K.set({q:matchMedia('(pointer:coarse)').matches?.35:.6});const SKY=['sun','sc','hc','zc'];
K.R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;say('Видеокарта не справилась. Обнови страницу, она откроется в лёгком режиме.');try{sessionStorage.setItem('light','1')}catch{}});
// собрать что-то в отдельную группу со своим светом и отражениями
const mk=f=>{S.fog=null;const old=new Set(S.children),L=f(K)||{},R=grp(S);[...S.children].forEach(c=>{if(!old.has(c)&&c!==R)R.add(c)});R.visible=false;return{...L,R,env:S.environment,ei:S.environmentIntensity,fog:S.fog,sky:SKY.map(k=>GU[k].value.clone())}};
let tile=1;
const stage=mk(()=>{K.env(0x141826,[[0xffc080,5,[-3,3,2],[2,2]],[0x5a90ff,2.5,[4,1,1],[3,4]],[0xffffff,.8,[0,5,0],[6,6]],[0xa06a40,.6,[0,1,6],[6,4]]],.85);
 const fm=stageFloor();tile=1/(fm.map?.repeat?.y||1);const f=mesh(S,new THREE.PlaneGeometry(24,24),fm);f.rotation.x=-PI/2;const uv=f.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*24,uv.getY(i)*24);
 const b=mesh(S,new THREE.CylinderGeometry(7,7,9,64,1,true),new THREE.MeshStandardMaterial({color:0x1f3f4a,roughness:.95,side:THREE.BackSide}),0,4.4,0);b.castShadow=false;
 const l=spot(S,0xffd0a0,46,[-1.9,3.5,3.1],[0,.7,0],{ang:.62,pen:.9});bulb(S,0x6aa0ff,13,2.3,2,-1.5);bulb(S,0xffe0c8,3.4,1.5,1.3,3.0);bulb(S,0xffa868,4,-2.6,1.2,-2.2);return{floor:f,l}});
const rooms={},people={},props={},balls={};
const ALL={...WORLDS,...EFFECTS};
const room=n=>rooms[n]||=mk(k=>{if(ALL[n])return ALL[n].build(k);const L=(n=='kitchen'?kitchen:podezd)(k);bulb(S,0xffd2a8,n=='kitchen'?2.2:.8,.7,1.6,1.35);freeze(L.g,[L.lamp,L.door,L.fridge,L.d1,L.d2,L.lift]);return L});

// ---------- люди ----------
function person(id){if(people[id])return people[id];const P=cast[id]();const T={};
 const at=(o,x,y,z)=>{o.position.set(x,y,z);P.g.add(o);return o};
 T.sit=[at(Props.stool(),0,0,-.02)];T.carry=[at(Props.box({w:.34,h:.24,d:.26}),0,.70,.47)];
 const pg=grp(P.g),ph=Props.phone();ph.scale.setScalar(1.2);pg.add(ph);T.phone=[pg];
 for(const k of['hammer','saw','drill']){const o=Props[k]();T[k]=[P.tool(1,o,0,-.01,0)];T[k].o=o}
 return people[id]={P,T}}
const F={wave:Mv.wave,point:()=>({...Mv.point(.2,.15),look:[.4,.1],brow:.3,open:.25}),shout:Mv.shout,fear:Mv.fear,laugh:Mv.laugh,think:Mv.think,armsX:()=>({...Mv.armsX(),brow:-.4,smirk:.4}),hips:()=>({...Mv.hips(),brow:-.3,smile:.3}),hammer:Mv.hammer,saw:Mv.saw,drill:Mv.drill,knock:t=>({...Mv.knock(t),brow:-.4}),carry:()=>({...Mv.carry(),brow:.3})};
function poseOf(id,m,t){const {P}=people[id];if(Fight[m]){const f=Fight[m],p=f(f.once?t%(f.T+1.2):t);if(m=='swim')p.body[1]+=.8;return Mv.fit(P,p)}if(m=='sit')return Mv.sit(t);
 if(m=='walk')return Mv.fit(P,Mv.walk(t/Mv.WALK_T,{smile:.5}));if(m=='run')return Mv.fit(P,Mv.run(t/Mv.RUN_T));
 if(m=='phone')return Mv.fit(P,Mv.add(Mv.idle(t),Mv.phone(t,.98,.36),{smile:.5}));
 return Mv.fit(P,Mv.idle(t,F[m]?.(t)||{smile:.6}))}
const cur={};
function act(id,m,t,dt){const {P,T}=people[id],c=cur[id]||={m,from:null,u:1};if(c.m!=m){c.from=c.last;c.m=m;c.u=0}
 c.u=Math.min(1,c.u+dt/.35);let p=poseOf(id,m,t);if(c.u<1&&c.from)p=Mv.mix(c.from,p,c.u*c.u*(3-2*c.u));c.last=p;P.pose(p,t);
 for(const k in T)T[k].forEach(o=>o.visible=k==m);T.drill.o.userData.spin?.(t*40);
 const a=p.hL,b=p.hR,pg=T.phone[0];pg.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+.115,(a[2]+b[2])/2+.005);pg.rotation.set(-.22,PI,0);T.carry[0].position.y=(a[1]+b[1])/2-.10}

// ---------- предметы и образцы ----------
function fitIn(o,size=1.15){const c=grp(stage.R);c.add(o);c.updateMatrixWorld(true);const b=new THREE.Box3();const q=new THREE.Box3();o.traverse(m=>{if(!m.isMesh||m.material.blending==THREE.AdditiveBlending||m.material.isShaderMaterial||!m.geometry.attributes.position?.count)return;if(m.isInstancedMesh){m.computeBoundingBox();q.copy(m.boundingBox)}else{m.geometry.computeBoundingBox();q.copy(m.geometry.boundingBox)}b.union(q.applyMatrix4(m.matrixWorld))});const s=b.getSize(V()),m=b.getCenter(V()),k=Math.min(size/s.x,size/s.y,size/s.z);o.position.sub(V(m.x,b.min.y,m.z));c.scale.setScalar(k);c.userData.h=s.y*k;return c}
function prop(id){if(props[id])return props[id];const o=Props[id](),u=o.userData;const op=[u.open,u.d0,u.d1].filter(f=>typeof f=='function');return props[id]={o,c:fitIn(o),op,k:0,to:0}}
const TOG={drillHead:['heat',2.6,'Нагреть','Остудить'],laser:['charge',1,'Зарядить','Выключить'],flood:['on',1,'Включить','Выключить'],gate:['open',.95,'Открыть','Закрыть'],gauge:['set',.9,'Поддать','Сбросить']};
const SK=()=>st.tab=='bots'?'bot':st.tab;
const isT=s=>s=='tech'||s=='mach'||s=='beast'||s=='bots',TID=()=>st.tab=='bots'?'b:'+st.bot:st.tab=='mach'?'m:'+st.mach:st.tab=='beast'?'z:'+st.beast:st.tech,TNAME=()=>({mach:MACH,beast:BEAST,tech:TECH,bots:BOT})[st.tab][st[SK()]];
// v — скорость хода, чтобы пол ехал под ногами; dd — пройденный путь
function whole(id){const n=id.slice(2);let o,u,g;if(id=='m:krot'){const m=krot();o=m.g;u={v:1.2,live:(t,k,d)=>m.tick(t,d,t*3,1.6*k,()=>k,0)};g=['','','Завести','Заглушить']}
  else if(id[0]=='b'){const b=bot(n),c=box(b.g,M.cardboard(),.36,.28,.30,0,.42,.40,.01),ks=b.g.scale.x;o=b.g;c.visible=false;u={v:0,live:(t,k,d)=>{const a=st.bact,go=a=='walk'||a=='carry'||a=='push';u.v=go&&n!='brain'?.55*ks:0;c.visible=a=='carry';b.pose(t,{act:a,mood:st.bmood,...(go?{drive:d/ks}:{})})}};g=null}
  else if(id[0]=='m'){const m=build(BUILDS[n]);pack(m);o=m.g;const v={robot:2.2,gruzovik:3,poezd:3,legkovushka:7,sportkar:10,dzhip:6,taxi:7,policia:9,skoraya:8,furgon:6,avtobus:6,bort:6,samosval:5,meshalka:5,pozharnaya:8,ekskavator:1.4,buldozer:1.6,traktor:3,tank:3.5,mototsikl:9}[n]||0;u={v,live:(t,k,d)=>m.tick(t,{drive:v?d:t*2*k,walk:k>.5,power:.15+.85*k,fire:0})};g=['','','Завести','Заглушить']}
  else{const b=beast(n);o=b.g;const v={dog:1.3,cat:.8,rex:3.2,spider:2.4,wolf:1.6,bear:1.9,lion:1.8,horse:2.6,cow:1.7,pig:.9,elephant:2.6,croc:1.4,dragon:3,penguin:.35,chicken:.5,monkey:.9,yeti:1.9,snake:.8,octopus:.7,kraken:2,gull:0,worm:0,shark:0,whale:0,ghost:.6,golem:1.6,lavagolem:1.7,treant:1.6,turtle:.35,crab:.5,scorpion:1.2,slime:.8,slimeking:1.8,mimic:.6,beholder:.5,fish:.5,butterfly:.4,eagle:0,crow:0}[n]??1.3,w=n=='eagle'||n=='crow'||n=='gull'||n=='dragon';u={v,live:(t,k,d)=>b.pose(t,{drive:v&&!(w&&k>.5)?d:undefined,walk:n=='dragon'?false:k>.5,jaw:Math.max(0,Math.sin(t*1.3))**6*(['dog','cat','horse','cow','pig','monkey','penguin'].includes(n)?.5:.9),angry:n=='rex'||n=='spider'?.4:['yeti','monkey','penguin','chicken','elephant','kraken','snake','lion','bear'].includes(n)?Math.max(0,Math.sin(t*.5-1))**2:0,flap:w&&k>.5?1:0,up:w?k*(n=='dragon'?1.1+.25*Math.sin(t*4.2-1.6):.45):0,run:k*.25})};g=w?['','','Взлететь','Сесть']:v?['','','Пусть идёт','Остановить']:null}
  u.live(.3,1,0);const f=fitIn(o,id[0]=='b'?1.35:2.1);return props['~'+id]={o,c:f,op:[],u,k:1,to:1,g,d:0,z:f.scale.x}}
function tech(id){if(id[1]==':')return props['~'+id]||whole(id);const k='~'+id;if(props[k])return props[k];let o,u;{o=PARTS_ALL[id](id=='flood'?{beam:0}:id=='gate'?{w:5,h:5}:{});u=o.userData;
  if(id=='arm')u.live=t=>u.reach(V(Math.sin(t*.8)*1.6,1.1+.8*Math.sin(t*1.1),2.3+.5*Math.cos(t*.7)),.5+.5*Math.sin(t*2));if(id=='piston')u.live=t=>u.len(2.3+.45*Math.sin(t*1.8));if(id=='crane')u.live=t=>{u.swing(.6*Math.sin(t*.5));u.hook(.6+.3*Math.sin(t*.7),2.5+1.2*Math.sin(t*.9))};if(id=='stack')u.live=t=>u.flap(.6+.35*Math.sin(t*15));if(id=='crawler')u.live=t=>u.roll(t*.7);if(id=='desk')u.live=(t)=>{u.power(1,t);u.press(t%2<.25?1:0);u.lever(0,.5+.5*Math.sin(t));u.lever(1,.5+.5*Math.sin(t*1.3+1))};if(['dish','valve'].includes(id))u.live=t=>u.turn(t*.7);if(['gear','turbine','drillHead'].includes(id))u.live=t=>u.spin(t*(id=='turbine'?7:id=='gear'?.8:2.4));if(!Tech[id]&&PARTS[id].live)u.live=t=>PARTS[id].live(u,t,{drive:t*1.4,walk:true,power:1,heat:0,fire:0,stride:1.6},0);if(GROW[id])u.live=t=>GROW[id](u,Math.min(1,(t%7)/4.5),t);if(id=='hangar'||id=='pad')u.live=t=>(u.open||u.arm)(.5-.5*Math.cos(t*.8))}
 if(u.demo)u.live=t=>u.demo(t);
 const g=TOG[id];if(g)u[g[0]](0);const f=fitIn(o,1.55);return props[k]={o,c:f,op:[],u,k:g?1:0,to:g?1:0,g}}
function ball(id){if(balls[id])return balls[id];const m=MATS[id][1](),g=new THREE.Group();const a=sph(g,m,.30,0,.86,0);box(g,m,.86,.56,.86,0,.28,0,.05);
 const sw=a.geometry.attributes.uv;if(sw){a.geometry=a.geometry.clone();const q=a.geometry.attributes.uv;let mx=0;for(let i=0;i<q.count;i++)mx=Math.max(mx,q.getX(i));if(mx<=1.01)for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*1.9,q.getY(i)*.95)}
 const c=grp(stage.R);c.add(g);c.userData.h=1.16;return balls[id]={c}}

// ---------- камера ----------
const cam={a:.45,e:.10,d:3.4,t:V(0,.72,0),A:.45,E:.10,D:3.4,T:V(0,.72,0),auto:!calm,lim:[1,6],fov:34};
function view(a,e,d,t,lim,auto=true,fov=34){Object.assign(cam,{A:a,E:e,D:d,lim,auto:auto&&!calm,fov});cam.T.set(...t);while(cam.a-cam.A>PI)cam.a-=2*PI;while(cam.A-cam.a>PI)cam.a+=2*PI}
const ROOMV={kitchen:{a:.24,e:.13,d:3.15,t:[.10,.96,-.75],box:[-1.45,1.5,.25,2.2,-1.2,2.75],pos:[.62,0,-.30],ry:-.05},podezd:{a:.0,e:.06,d:3.7,t:[.35,1.02,-1.05],box:[-.85,2.05,.2,2.3,-1.1,2.6],pos:[.62,0,-.35],ry:.05}};
for(const k in ALL)ROOMV[k]=ALL[k].v;const RID=()=>st.tab=='fx'?st.fx:st.place,big=()=>st.tab=='fx'||(st.tab=='places'&&ALL[st.place]);
const wide=()=>Math.max(1,.78/(K.cam.aspect||1)); // узкий кадр — отойти дальше
function frame(){const s=st.tab;if((s=='people'&&!people[st.who])||(s=='props'&&!props[st.prop]))return;close=false;if(s=='people'){const h=people[st.who].P.g.scale.y;view(.42,.06,3.15*wide()*(.35+.65*h),[0,.81*h,0],[.9,6])}
 else if(s=='props'){view({fridge:.55,cabinet:.35,sink:.35}[st.prop]??-.5,{rug:.65,mat:.65,plate:.5,table:.3,stove:.3,sink:.35}[st.prop]??.16,3.6*wide(),[0,props[st.prop].c.userData.h/2,0],[1,6])}
  else if(isT(s)){const p=props['~'+TID()];if(!p)return;const k=s!='tech';view(k?{raketa:.3,stancia:.9,shark:1.0,spider:.45,whale:1.0,snake:.35,croc:.8}[st[SK()]]??.62:{desk:PI-.5,gate:.3,arm:1.25,piston:1.2,crane:1.1,truss:1,container:.8}[st.tech]??.6,k?.10:.18,(s=='bots'?3.6:k?5.0:3.7)*wide(),[0,p.c.userData.h/2+(st[s]=='gull'&&k?.15:st[s]=='dragon'?.35:0),0],[1,8])}
 else if(s=='materials')view(.5,.22,3.3*wide(),[0,.56,0],[.9,6]);
 else{const r=ROOMV[RID()];view(r.a,r.e,r.d*(big()?Math.min(1.5,wide()):1),r.t,r.lim||[.7,4.2],false,r.fov||46)}}
let close=false;
const ptr=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}cam.auto=false;pinch=0});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size==1){cam.A-=dx*.008;cam.E=cl(cam.E+dy*.006,st.tab=='places'||st.tab=='fx'?-.12:-.02,1.25)}
 else{const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.D=cl(cam.D*pinch/d,...cam.lim);pinch=d}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{ptr.delete(e.pointerId);pinch=0});
cv.addEventListener('wheel',e=>{e.preventDefault();cam.D=cl(cam.D*Math.exp(e.deltaY*.0012),...cam.lim)},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0,1],ArrowRight:[.2,0,1],ArrowUp:[0,.12,1],ArrowDown:[0,-.12,1],'+':[0,0,.87],'=':[0,0,.87],'-':[0,0,1.15]}[e.key];if(!k)return;e.preventDefault();cam.auto=false;cam.A+=k[0];cam.E=cl(cam.E+k[1],-.02,1.25);cam.D=cl(cam.D*k[2],...cam.lim)});

// ---------- кнопки ----------
const row=(title,key,o,skip=[])=>`<p>${title}</p><div class="row" data-k="${key}">${Object.entries(o).filter(([k])=>!skip.includes(k)).map(([k,v])=>`<button data-v="${k}" aria-pressed="${st[key]==k}">${Array.isArray(v)?v[0]:v}</button>`).join('')}</div>`;
const GR={tech:{'Война':['ni','panzer','fort','foldbridge','loco','lathe','wheelset','shell','rifle'],'Колония':['wreck','balloon','rig','sunpanel','reactor','switchbox','furnace','brickhouse','glassdome','shelf','sprout','shiphatch']},
 mach:{'На дороге':['legkovushka','sportkar','dzhip','taxi','mototsikl','avtobus','furgon','bort'],'Стройка и поле':['ekskavator','buldozer','samosval','meshalka','traktor'],'Службы':['policia','skoraya','pozharnaya'],'Небо и море':['vertolet','samolet','podlodka','korabl'],'Дроны':['dron','dron_gruz','dron_boy','dron_pol'],'Огромные':['robot','krot','gruzovik','raketa','poezd','stancia','tank']},
 beast:{'Лес':['wolf','bear','fox','deer','boar','rabbit','rat','snake'],'Саванна и пустыня':['lion','elephant','monkey','croc','zebra','giraffe','rhino','camel','scorpion'],'Домашние':['chicken','dog','cat','horse','cow','pig','sheep','goat','bull'],'Море и лёд':['shark','whale','octopus','penguin','polar','turtle','crab','fish'],'Небо':['gull','eagle','crow','butterfly','pegasus','griffin'],'Древние':['rex','raptor','trike','mammoth'],'Чудища':['dragon','unicorn','kraken','yeti','worm','spider','slime','ghost','mimic','beholder'],'Боссы':['golem','lavagolem','treant','slimeking']},
 places:{'Земля':['meadow','site','highway','jungle','swamp','island','desert','cave','ruins'],'Мороз':['snow','antarctica','polarnight'],'Космос и небо':['mars','space','desertnight','orbit','clouds'],'Вода':['ocean','seabed'],'Огонь':['volcano'],'Город и базы':['city','base','lab','kitchen','podezd']},
 props:{'Инструменты':['hammer','drill','saw','toolbox','wrench','screwdriver','pliers','axe','pickaxe','shovel','chainsaw','grinder','ladder','flashlight','torch','broom','plank'],'Оружие':['blaster','plasmaRifle','launcher','sword','swordGlow','bow','shield','bomb','dynamite'],'Техника':['walkie','headset','laptop','computer','tablet','gamepad','camera','binoculars','phone','radio'],'Еда':['burger','pizza','cola','iceCream','cake','apple','watermelon','kebab','cookpot','jar','mug','plate','kettle'],'Поход и груз':['backpack','suitcase','barrel','barrelToxic','barrelFuel','crate','crateTech','tent','campfire','chest','medkit','extinguisher','rope','key','gem','trophy','bucket','map','box'],'Дорога':['sign','signDanger','signSpeed','signArrow','cone','barrier','trafficLight','tire'],'Спорт':['ball','ballBasket','ballBeach','hoop','dumbbell','barbell','skateboard','gloves','hockeyStick','surfboard','bike']},
 people:{'Соседи':['hero','granny','neighbor','courier','kid','lady'],'Профессии':['builder','cop','fireman','doctor','scientist','astro','soldier','chef','pilot','sailor','captain','farmer','boss','diver','miner','ninja'],'Эпохи':Object.keys(ROLES_RU),'Сказка и жители':Object.keys(FOLK_RU),'Зомби':Object.keys(UNDEAD_RU)},
 fx:{'Игровые':['pslash','pheal','plevel','pfireball','pice','pchain','ppoison','pslam','pshoot','pdash','pcoins','psummon','pvortex','pdissolve'],'Живая картинка':['vfire','vblaze','vsmoke','vblast','vmist','vsea','vwet','vmarks'],'Армии и толпа':['battle','parade','horde','zhorde','feast'],'Взрывы и огонь':['boom','fire','smoke','sparks','flame','debris'],'Стихии':['bolt','splash','tornado','blizzard','sandstorm','lava','quake','tsunami','meteor','nuke'],'Техно':['laser','portal','shield','holo','teleport','freeze'],'Праздник и след':['salute','confetti','tracks']}};
GR.tech={...Object.fromEntries(Object.entries(PACKS).map(([n,[,R]])=>[n,Object.keys(R)])),...GR.tech};
const FULL={tech:TECH,mach:MACH,beast:BEAST,places:PLACES,props:PROPS,people:PEOPLE,fx:FXS},KEY={tech:'tech',mach:'mach',beast:'beast',places:'place',props:'prop',people:'who',fx:'fx'};
{const O=Object.keys(PLACES).filter(k=>k.startsWith('ow_')),Vl=Object.keys(PLACES).filter(k=>k.startsWith('vl_'));const P=p=>Object.keys(PLACES).filter(k=>k.startsWith(p));GR.places={'Открытый мир':O,'Посёлки':Vl,'Город':P('ct_'),'Комнаты':P('in_'),'Подземелья':P('lv_'),'Пустошь':['wasteland'],...GR.places}}
for(const t in GR){const seen2=new Set(Object.values(GR[t]).flat()),rest=Object.keys(FULL[t]).filter(k=>!seen2.has(k));for(const g in GR[t])GR[t][g]=GR[t][g].filter(k=>FULL[t][k]);if(rest.length)GR[t][t=='props'?'Дом':t=='tech'?'Машины и здания':'Ещё']=rest}
const subOf=t=>{if(!GR[t])return null;const g=st.sub[t];return GR[t][g]?g:Object.keys(GR[t]).find(g=>GR[t][g].includes(st[KEY[t]]))};
const only=t=>Object.fromEntries(GR[t][subOf(t)].map(k=>[k,FULL[t][k]]));
const secs=t=>`<p>Раздел</p><div class="row secs" data-k="sub">${Object.keys(GR[t]).map(g=>`<button data-v="${g}" aria-pressed="${subOf(t)==g}">${g}</button>`).join('')}</div>`;
const N={bots:Object.keys(BOT).length,mach:Object.keys(MACH).length,beast:Object.keys(BEAST).length,people:Object.keys(PEOPLE).length,props:Object.keys(PROPS).length,places:Object.keys(PLACES).length,tech:Object.keys(TECH).length,fx:Object.keys(FXS).length,materials:Object.keys(MATS).length};
const MK=()=>row('Сломать','wr',Make.WRECK)+row('Построить','bl',Make.BUILD);
// поиск по всей библиотеке: по началу слов, без ё и регистра
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е'),nm=v=>Array.isArray(v)?v[0]:v.name||v;let IDX;
const SYN={vfire:'огонь пламя',vblaze:'огонь пламя',flame:'огонь',fire:'пламя костёр пожар',boom:'бах',nuke:'взрыв ядерный',meteor:'взрыв',vsea:'море океан',vwet:'лужи дождь',battle:'бой война армия',parade:'армия солдаты',horde:'армия толпа',feast:'толпа праздник'};const index=()=>IDX||=[...Object.entries(FULL).flatMap(([t,O])=>Object.entries(O).map(([k,v])=>({t,k,n:nm(v),x:(Array.isArray(v)?v.slice(1).filter(q=>typeof q=='string').join(' '):'')+' '+(SYN[k]||'')}))),...Object.entries(BOT).map(([k,v])=>({t:'bots',k,n:nm(v),x:'робот'})),...Object.entries(MATS).map(([k,v])=>({t:'materials',k,n:nm(v),x:'материал'})),...Object.entries({...MOVES,...FIGHT_RU}).map(([k,v])=>({t:'move',k,n:nm(v),x:'движение'}))].map(e=>({...e,a:norm(e.n),b:norm(e.x+' '+e.k)}));
const search=q=>{const W=norm(q).split(/\s+/).filter(Boolean),hit=(s,w)=>s.startsWith(w)?3:s.includes(' '+w)||s.includes('«'+w)?2:w.length>2&&s.includes(w)?1:0;return index().map(e=>({e,r:W.reduce((r,w)=>{const s=Math.max(hit(e.a,w)*2,hit(e.b,w));return s&&r?r+s:0},1)})).filter(x=>x.r).sort((a,b)=>b.r-a.r).slice(0,40).map(x=>x.e)};
const TN={...TABS,move:'Движения'};
function found(q){const L=search(q),g={};L.forEach(e=>(g[e.t]||=[]).push(e));$('tabs').hidden=true;$('lists').innerHTML=L.length?Object.entries(g).map(([t,l])=>`<p>${TN[t]}</p><div class="row" data-k="found">${l.map(e=>`<button data-v="${e.k}" data-t="${t}">${e.n}</button>`).join('')}</div>`).join(''):'<p>Ничего не нашлось. Попробуй короче: «замок», «огонь».</p>'}
$('q').addEventListener('input',e=>{const q=e.target.value.trim();if(q)found(q);else{$('tabs').hidden=false;ui()}});
function pick(t,k){$('q').value='';$('tabs').hidden=false;if(t=='move'){st.tab='people';st.move=k}else{st.tab=t;st[{...KEY,bots:'bot',materials:'mat'}[t]]=k;if(GR[t])st.sub[t]=Object.keys(GR[t]).find(g=>GR[t][g].includes(k))}ui();document.querySelectorAll('#lists [aria-pressed=true],#tabs [aria-pressed=true]').forEach(b=>{const r=b.parentNode;r.scrollLeft=b.offsetLeft-r.offsetLeft-60});go(true)}
function ui(){$('tabs').innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-v="${k}" aria-pressed="${st.tab==k}">${v} ${N[k]}</button>`).join('');
 $('lists').innerHTML=(GR[st.tab]?secs(st.tab):'')+{bots:()=>row('Кто','bot',BOT)+row('Что делает','bact',BACT)+row('Настроение','bmood',BMOOD)+MK(),mach:()=>row('Машина','mach',only('mach'))+MK(),beast:()=>row('Зверь','beast',only('beast')),tech:()=>row('Деталь','tech',only('tech'))+MK(),fx:()=>row('Эффект','fx',only('fx')),people:()=>row('Кто','who',only('people'))+row('Что делает','move',MOVES)+row('Бой и трюки','move',FIGHT_RU),props:()=>row('Предмет','prop',only('props'))+MK(),places:()=>row('Место','place',only('places'))+(ROOMV[st.place].pos?row('Кого поставить','guest',{none:'Никого',...PEOPLE}):'')+(st.guest=='none'||!ROOMV[st.place].pos?'':row('Что делает','gmove',MOVES,['walk','run'])+row('Бой и трюки','gmove',FIGHT_RU,['march','charge','swim','crawl'])),materials:()=>row('Материал','mat',MATS)}[st.tab]();
 document.querySelectorAll('.row').forEach(r=>{const b=r.querySelector('[aria-pressed=true]');if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-60})}
function acts(){const L=[];if(st.tab=='people')L.push(['close',close?'В полный рост':'Лицо крупно']);if(st.tab=='props'&&props[st.prop]?.op.length)L.push(['open',props[st.prop].to?'Закрыть':'Открыть']);if(isT(st.tab)){const p=props['~'+TID()];if(p?.g)L.push(['tog',p.g[p.to?3:2]])}if(st.tab=='places'&&!big())L.push(['doors',doors?'Закрыть двери':'Открыть двери']);$('acts').innerHTML=L.map(([k,v])=>`<button data-v="${k}">${v}</button>`).join('')}
let doors=0,doorK=0,busy=0;const warm=new Set();
$('acts').addEventListener('click',e=>{const v=e.target.dataset.v;if(v=='open')props[st.prop].to^=1;if(v=='tog')props['~'+TID()].to^=1;if(v=='doors')doors^=1;if(v=='close'){const h=people[st.who].P.g.scale.y;if(close)frame();else{close=true;view(.18,.02,1.35*wide(),[0,1.14*h-(.5-people[st.who].P.legL)*1.2*h,0],[.7,6],false)}}acts()});
$('tabs').addEventListener('click',e=>{const v=e.target.dataset.v;if(!v)return;st.tab=v;try{history.replaceState(null,'','#'+v)}catch{}ui();go(true)});
$('lists').addEventListener('click',e=>{const b=e.target.closest('button'),k=b?.closest('.row')?.dataset.k;if(!k)return;if(k=='found')return pick(b.dataset.t,b.dataset.v);if(k=='wr'||k=='bl')return make(k,b.dataset.v);if(k=='sub'){const t=st.tab;st.sub[t]=b.dataset.v;const L=GR[t][b.dataset.v];if(!L.includes(st[KEY[t]]))st[KEY[t]]=L[0];ui();return go(true)}st[k]=b.dataset.v;document.querySelectorAll(`[data-k=${k}] button`).forEach(x=>x.setAttribute('aria-pressed',x==b));if(k=='guest'||k=='place'){const s=b.parentNode.scrollLeft;ui();document.querySelector(`[data-k=${k}]`).scrollLeft=s}go(!['move','gmove','guest','bact','bmood'].includes(k))});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS[h]&&h!=st.tab){st.tab=h;ui();go(true)}});
// собрать нужное (первый раз занимает секунды, поэтому сначала пишем, что происходит) и показать
const paint=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f,0));setTimeout(f,120)});
async function go(reframe){const id=++busy,s=st.tab;const need=[];if(s=='people'&&!people[st.who])need.push([PEOPLE[st.who],()=>person(st.who)]);if(s=='props'&&!props[st.prop])need.push([PROPS[st.prop],()=>prop(st.prop)]);if(isT(s)&&!props['~'+TID()])need.push([TNAME(),()=>tech(TID())]);if(s=='fx'&&!rooms[st.fx])need.push([FXS[st.fx],()=>room(st.fx)]);if(s=='materials'&&!balls[st.mat])need.push([MATS[st.mat][0],()=>ball(st.mat)]);
 if(s=='places'){if(!rooms[st.place])need.push([PLACES[st.place],()=>room(st.place)]);if(st.guest!='none'&&!people[st.guest])need.push([PEOPLE[st.guest],()=>person(st.guest)])}
 for(const [n,f]of need){say(`Собираю: ${n.toLowerCase()}…`);await paint();try{f()}catch(e){console.log('ERR',e.stack);say(`Не получилось собрать: ${n.toLowerCase()}`);return}if(id!=busy)return}
 // память: держим три последних места и двенадцать предметов, остальное выбрасываем
 const drop=(o,cur,max,kill)=>{if(o[cur]){const v=o[cur];delete o[cur];o[cur]=v}const L=Object.keys(o);for(const k of L.slice(0,Math.max(0,L.length-max)))if(k!=cur){kill(o[k]);delete o[k];for(const w of[...warm])if(w.split('|').includes(k))warm.delete(w)}};
 const free=g=>{g.removeFromParent();g.traverse(m=>{m.geometry?.dispose?.();m.dispose?.();if(m.shadow?.map){m.shadow.map.dispose();m.shadow.map=null}})};
 const hold=k=>{const g=people[k]?.P.g;if(g)stage.R.add(g)};
 if(s=='places'||s=='fx')drop(rooms,RID(),3,r=>{for(const k in people)hold(k);r.env?.dispose?.();free(r.R)});if(s=='props')drop(props,st.prop,12,p=>free(p.c));if(isT(s))drop(props,'~'+TID(),12,p=>free(p.c));if(s=='people'||s=='places')drop(people,s=='people'?st.who:st.guest,8,p=>free(p.P.g));
 // видимость
 const pl=s=='places',R=pl||s=='fx'?rooms[RID()]:stage;for(const r of[stage,...Object.values(rooms)]){r.R.visible=r==R;
  // карты теней скрытых мест освобождаем: по 60 МБ каждая, иначе память кончается
  r.R.traverse(o=>{if(!o.isLight||!o.castShadow)return;if(o.shadow.mapSize.x>2048)o.shadow.mapSize.set(2048,2048);if(r!=R&&o.shadow.map){o.shadow.map.dispose();o.shadow.map=null;o.shadow.mapPass?.dispose();o.shadow.mapPass=null}})}S.environment=R.env;S.environmentIntensity=R.ei;S.fog=R.fog;SKY.forEach((k,i)=>GU[k].value.copy(R.sky[i]));K.set({rays:s=='fx'&&st.fx=='vmist'?.5:0});K.cam.near=big()?.2:.05;K.cam.far=big()?1600:120;K.cam.updateProjectionMatrix();K.set(pl&&st.place=='kitchen'?{exp:1.12,bloom:.11}:{exp:1.06,bloom:.10});K.set({rad:big()?.8:.34});if(s=='fx')T=0;
 const who=s=='people'?st.who:pl&&ROOMV[st.place].pos?st.guest:'';for(const k in people){const g=people[k].P.g;if(k==who){R.R.add(g);const r=ROOMV[st.place];g.position.set(...(pl?r.pos:[0,0,0]));g.rotation.y=pl?r.ry:0;g.visible=true}else g.visible=false}
 for(const k in props)props[k].c.visible=s=='props'&&k==st.prop||isT(s)&&k=='~'+TID();for(const k in balls)balls[k].c.visible=s=='materials'&&k==st.mat;
 if(reframe)frame();acts();
 // шейдеры собираем заранее и в фоне, иначе первый показ места замирает
 const key=(pl||s=='fx'?RID():'stage')+'|'+(who||'')+'|'+(s=='props'?st.prop:isT(s)?'~'+TID():s=='materials'?st.mat:'');if(!warm.has(key)){warm.add(key);say('Готовлю свет…');try{await Promise.race([K.compile(),new Promise(r=>setTimeout(r,9000))])}catch{}if(id!=busy){warm.delete(key);return}}
 say('Крути пальцем, приближай двумя');ready=true}

// ---------- кадр ----------
let light=0;try{light=+sessionStorage.getItem('light')||0}catch{}
let ready=false,q=light?.6:1,slow=0,last=0,T=0,cw=0,ch=0,fx=!light,seen=0;
function size(){const r=cv.parentNode.getBoundingClientRect();cw=r.width;ch=r.height;if(cw<20||ch<20)return;const d=Math.min(devicePixelRatio||1,2),k=Math.min(d,Math.sqrt(1.1e6/(cw*ch)))*q;K.resize(cw*k,ch*k,fx)}
const ro=new ResizeObserver(()=>{size();if(ready)frame()});ro.observe(cv.parentNode);
const eye=V();
function draw(dt){T+=dt;const s=st.tab,pl=s=='places';if(cam.auto)cam.A+=dt*.22;const k=1-Math.exp(-dt*7);cam.a=lerp(cam.a,cam.A,k);cam.e=lerp(cam.e,cam.E,k);cam.d=lerp(cam.d,cam.D,k);cam.t.lerp(cam.T,k);
 eye.set(Math.sin(cam.a)*Math.cos(cam.e),Math.sin(cam.e),Math.cos(cam.a)*Math.cos(cam.e)).multiplyScalar(cam.d).add(cam.t);
 if(pl||s=='fx'){const b=ROOMV[RID()].box;eye.set(cl(eye.x,b[0],b[1]),cl(eye.y,b[2],b[3]),cl(eye.z,b[4],b[5]))}else eye.y=Math.max(.08,eye.y);
 K.cam.position.copy(eye);K.cam.lookAt(cam.t);if(K.cam.fov!=cam.fov){K.cam.fov=cam.fov;K.cam.updateProjectionMatrix()}K.set({focus:eye.distanceTo(cam.t),ap:big()?.0015:pl?.005:.004});
 const who=s=='people'?st.who:pl&&ROOMV[st.place].pos?st.guest:'',m=pl?st.gmove:st.move;if(people[who])act(who,m,T,dt);
 const v=s=='people'?{walk:Mv.WALK_V,run:Mv.RUN_V}[m]||0:0;stage.floor.position.z=(stage.floor.position.z-v*dt*(people[who]?.P.g.scale.y||1))%tile;
 if(s=='props'){const p=props[st.prop];if(p&&!making(p)){p.k=lerp(p.k,p.to,1-Math.exp(-dt*6));p.op.forEach(f=>f(p.k));const u=p.o.userData;u.tick?.(T);u.spin?.(T*30)}}
 if(isT(s)){const p=props['~'+TID()];if(p&&!making(p)){p.k=lerp(p.k,p.to,1-Math.exp(-dt*5));if(p.u.v){const w=p.u.v*dt*(p.to?1:0);p.d+=w;stage.floor.position.z=(stage.floor.position.z-w*p.z)%tile}p.u.live?.(T,p.k,p.d);p.u.tick?.(T);if(p.g?.[0])p.u[p.g[0]](p.k*p.g[1])}}
 if(s=='fx')rooms[st.fx]?.tick(T);
 if(pl&&rooms[st.place]){const r=rooms[st.place];r.tick(T);doorK=lerp(doorK,doors,1-Math.exp(-dt*5));for(const d of[r.door,r.fridge,r.d1,r.d2,r.lift])d?.userData.open?.(doorK*.95)}
 K.render(T)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000||.016),raw=now-last;last=now;if(!ready||cw<20)return;draw(dt);
 // держим плавность: если кадры долгие — уменьшаем разрешение, в крайнем случае выключаем тяжёлые эффекты
 if(++seen<8)return;slow=raw>48?slow+1:Math.max(0,slow-.5);if(slow>14){slow=0;seen=0;if(q>.55)q*=.8;else if(fx)fx=false;else return;size()}}
window.__v={tex:texStore,st,cam,go,ui,draw,K,size,step:(n=20)=>{for(let i=0;i<n;i++)draw(.05)},snap(){cam.a=cam.A;cam.e=cam.E;cam.d=cam.D;cam.t.copy(cam.T)}};
// построить и сломать то, что на сцене
function make(kind,mode){const s=st.tab,p=s=='props'?props[st.prop]:props['~'+TID()];if(!p)return;p.u?.live?.(T,p.k,p.d);try{p.mk?.free();p.mk=Make(p.o,{max:1500})}catch(e){console.log('ERR',e.stack);return}p.mt=T;p.mm=[kind,mode]}
function making(p){if(!p?.mk)return false;const t=T-p.mt,[k,m]=p.mm;if(k=='bl'?t>3.4:t>({burn:9,sink:9,slice:7})[m]||t>6){p.mk.free();p.mk=null;return false}k=='bl'?p.mk.build(t/3,{from:m}):p.mk.wreck(t-.15,{mode:m,...(m=='sink'?{breakUp:p.mk.size.z>p.mk.size.y*1.3?1:0,speed:.14}:{})});return true}
const h0=location.hash.slice(1);if(TABS[h0])st.tab=h0;ui();size();await go(true);cam.a=cam.A;cam.d=cam.D;cam.t.copy(cam.T);requestAnimationFrame(loop);
