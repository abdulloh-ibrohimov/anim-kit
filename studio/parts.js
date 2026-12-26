// studio/parts.js — паспорт каждой детали: как крепится, что умеет, зачем. Новую деталь допиши сюда, иначе движок и каталог её не увидят.
// base — каким местом садится на поверхность: down (низом), back (спиной, смотрит наружу), left (растёт вбок от борта), up (подвес), mid (центром)
// live(u,t,c,i) — как деталь живёт сама. u — её userData, c — состояние машины {drive метры, power 0..1, heat 0..3, spin угол, fire 0..1}, i — номер в ряду
import {V} from './core.js';import {Tech} from './tech.js';import {Veh} from './vehicle.js';import {City} from './city.js';
const S=Math.sin,P=(ru,base,live,o={})=>({ru,base,live,...o});
export const PARTS={
 // корпуса — с них начинают
 hull:P('корпус корабля: борта, палуба, фальшборт, якоря, винты','down',(u,t,c)=>u.spin(c.drive*2.2),{root:1}),
 stage:P('ступень ракеты: цилиндр с поясами и шахматкой','down',null,{root:1}),
 torso:P('туловище робота с реактором','down',(u,t,c)=>u.core(c.power*(.8+.2*S(t*4))),{root:1}),
 block:P('короб с фаской: корпус, тумба, подложка','down',null,{root:1}),
 can:P('цилиндр: бак, башня, основание','down',null,{root:1}),
 house:P('надстройка ярусами с горящими окнами и мостиком','down',null,{root:1}),
 container:P('морской контейнер','down',null,{root:1}),
 crawler:P('гусеница','down',(u,t,c)=>u.roll(c.drive),{root:1}),
 fuselage:P('фюзеляж самолёта с окнами','down',null,{root:1}),
 cab:P('кабина грузовика: стёкла, фары, решётка','down',null,{root:1}),
 // постройки
 panelka:P('панельный дом: балконы, окна горят, подъезды','down',null,{root:1}),
 tower:P('небоскрёб со шпилем','down',(u,t)=>u.tick(t),{root:1}),
 bridge:P('подвесной мост вдоль z','down',(u,t)=>u.tick(t),{root:1}),
 hangar:P('ангар с воротами: открывать live:(u,t)=>u.open(k)','down',null,{root:1}),
 factory:P('завод: цеха, трубы; дым из userData.tops','down',null,{root:1}),
 cooling:P('градирня; пар из userData.top','down',null,{root:1}),
 module:P('модуль космической станции вдоль z','mid',null,{root:1}),
 ring:P('жилое кольцо станции, вращается','back',(u,t)=>u.spin(t*.18),{root:1}),
 pad:P('стартовый стол с башней; рукава userData.arm(k)','down',(u,t)=>u.tick(t),{root:1}),
 road:P('дорога с разметкой и фонарями; свет в userData.lamps','down',null,{root:1}),
 // ход
 wheel:P('большое колесо','left',(u,t,c)=>u.roll(c.drive),{flip:0}),
 leg:P('нога шагающей машины: сама шагает от drive','top',(u,t,c,i)=>{const w=c.stride||2.2,k=((c.drive/w+(i%2?.5:0)+(i>>1)*.25)%1+1)%1,st=c.duty||.58;if(!c.walk)return u.step(0,0);if(k<st)u.step(w*st*(.5-k/st),0);else{const q=(k-st)/(1-st);u.step(w*st*(-.5+q*q*(3-2*q)),Math.sin(q*Math.PI)*(c.lift||.75),0,Math.sin(q*Math.PI*2)*.25)}}),
 prop:P('воздушный винт','back',(u,t,c)=>u.spin(t*22*c.power)),
 nozzle:P('сопло ракеты, пламя вешать на Fx.flame','up',null),
 turbine:P('турбина в кольце','mid',(u,t,c)=>u.spin(t*9*c.power)),
 // крылья и плоскости
 wing:P('крыло с огнём на конце','left',(u,t)=>u.tick(t),{flip:1}),
 fin:P('стабилизатор, киль','back',null),
 solar:P('солнечная панель','left',null,{flip:1}),
 // верх
 nose:P('носовой обтекатель','down',null),
 head:P('голова робота: глаза, челюсть','down',(u,t,c)=>{u.eyes(c.power);u.look(.25*S(t*.7),.05*S(t*.9))}),
 cockpit:P('кабина под стеклом, герой помещается','down',null),
 funnel:P('дымовая труба корабля; дым из userData.top','down',null),
 stack:P('выхлопная труба с крышкой; дым из userData.top','down',(u,t,c,i)=>u.flap((.55+.35*S(t*17+i*2))*c.power)),
 mast:P('мачта: антенны, радар, огни','down',(u,t)=>{u.turn(t*1.3);u.tick(t)}),
 dish:P('тарелка радара','down',(u,t)=>u.turn(t*.8)),
 crane:P('башенный кран с крюком','down',(u,t,c,i)=>{u.swing(.5*S(t*.35+i));u.hook(.6+.25*S(t*.4+i),1.8+.5*S(t*.6))}),
 arm:P('манипулятор с захватом','down',(u,t,c,i)=>u.reach(V(1.6*S(t*.7+i),1.4+.6*S(t*.9+i*2),2.4),.5+.5*S(t*1.4+i))),
 beacon:P('мигалка','down',(u,t,c,i)=>u.tick(t+i*.45)),
 lifeboat:P('спасательная шлюпка на балках','down',null),
 winch:P('лебёдка с тросом','down',(u,t,c)=>u.spin(c.drive)),
 // оружие и свет
 cannon:P('орудийная башня: сама водит стволами','down',(u,t,c,i)=>{u.aim(.45*S(t*.5+i),.18+.12*S(t*.6+i));u.fire(c.fire||0)}),
 pod:P('ракетная кассета','down',(u,t,c)=>u.tips(c.fire||0)),
 laser:P('лазерная пушка; дуло в userData.muzzle','mid',(u,t,c)=>u.charge(c.power*(.6+.3*S(t*5))),{pivot:1}),
 flood:P('прожектор с лучом','back',(u,t,c)=>u.on(c.power)),
 drillHead:P('буровая голова остриём наружу','back',(u,t,c)=>{u.spin(c.spin??t*3);u.heat(c.heat||0)}),
 // начинка
 engine:P('двигатель с цилиндрами и ремнём','down',(u,t,c)=>u.tick(t*c.power)),
 gear:P('шестерня','back',(u,t,c,i)=>u.spin((c.spin??t)*(i%2?-1:1))),
 piston:P('гидроцилиндр: userData.between(A,B)','back',(u,t,c,i)=>u.len(2.3+.35*S(t*2+i*1.6))),
 tank:P('цистерна','mid',null),
 vent:P('решётка с жаром внутри','back',(u,t,c)=>u.glow(c.power*(.6+.15*S(t*9)))),
 hatch:P('люк с вентилем','back',null),
 valve:P('вентиль','back',null),
 gauge:P('манометр','back',(u,t,c)=>u.set(.35+.4*c.power+.04*S(t*13))),
 pipes:P('трубопровод по точкам pts','mid',null),
 desk:P('пульт с экранами и красной кнопкой','down',(u,t,c)=>u.power(c.power,t)),
 // обвес
 deck:P('настил из решётки','down',null),
 railing:P('перила','down',null),
 ladder:P('лестница','down',null),
 truss:P('решётчатая ферма вдоль z','back',null),
 gate:P('шахтные ворота','down',null),
 label:P('надпись краской: text, h','back',null),
};
export const ALL={...Tech,...Veh,...City};
