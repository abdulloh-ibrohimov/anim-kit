// studio/moves.js — готовые движения. Каждое возвращает позу; смешивать: mix(a,b,u). Доп. поля дописывай через Object.assign.
import {cl,lerp,ss,PI,eio,eo} from './core.js';
const S=Math.sin,C=Math.cos;
// покой, от которого всё считается (для legL .50; для других ног передай hip)
export const rest=()=>({hip:[0,.585,0],lean:0,side:0,twist:0,head:[0,0,0],hL:[-.36,.66,.10],hR:[.36,.66,.10],dL:[0,0,0],dR:[0,0,0],pL:[1,0,.25],pR:[-1,0,.25],gL:.28,gR:.28,sL:1,sR:1,fL:[-.125,0,0,-.14,0],fR:[.125,0,.02,.14,0],look:[0,0],lid:.2,brow:0,bt:0,smile:.15,open:0,mw:1,smirk:0,squint:0,wide:0,shrug:0,duck:0,br1:0,body:[0,0,0,0,0,0],sq:0,pk:0,press:0,bite:0,jaw:0,pup:1,wink:0});
const full=p=>Object.assign(rest(),p);
// плавный переход между любыми позами
export function mix(a,b,u){a=full(a);b=full(b);u=cl(u);const o={};for(const k in b){const x=a[k]??b[k],y=b[k];o[k]=Array.isArray(y)?y.map((v,i)=>lerp(x[i]??v,v,u)):typeof y=='number'?lerp(x,y,u):u<.5?x:y}for(const k in a)if(!(k in b))o[k]=a[k];return o}
// цепочка [[время, поза], ...] с мягкими переходами d секунд
export function seq(t,list,d=.35){let p=list[0][1];for(let i=1;i<list.length;i++){const u=(t-list[i][0])/(list[i][2]||d);if(u<=0)break;p=mix(p,list[i][1],eio(cl(u)))}return p}
export const idle=(t,o={})=>full({hip:[.012*S(t*.9),.583+.004*S(t*2.1),0],side:.018*S(t*.9),head:[.02*S(t*1.3),.05*S(t*.7),.02*S(t*.9)],...o});
const step=(p,A,h,d)=>{p=((p%1)+1)%1;if(p<d)return[lerp(A,-A,p/d),0,p<.10?-.35*(1-p/.10):p>d-.12?.5*(p-d+.12)/.12:0];const u=(p-d)/(1-d);return[lerp(-A,A,eio(u)),h*S(PI*u),lerp(.5,-.35,u)]};
// шаг на месте: двигай P.g со скоростью WALK_V (RUN_V) вперёд; p — номер цикла: walk(t/WALK_T)
export const WALK_T=.78,WALK_V=2*.17/(.58*.78),RUN_T=.48,RUN_V=2*.26/(.38*.48);
export const walk=(p,o={})=>{const a=step(p,.17,.09,.58),b=step(p+.5,.17,.09,.58),q=p*2*PI;return full({hip:[.022*S(q),.565+.016*Math.abs(S(q)),0],side:.07*S(q),twist:.12*C(q),lean:.04,head:[0,-.10*C(q),-.05*S(q)],fL:[-.10,a[1],a[0],-.10,a[2]],fR:[.10,b[1],b[0],.10,b[2]],hL:[-.37,.68,.05-.20*C(q)],hR:[.37,.68,.05+.20*C(q)],...o})};
export const run=(p,o={})=>{const a=step(p,.26,.20,.38),b=step(p+.5,.26,.20,.38),q=p*2*PI;return full({hip:[0,.55+.06*Math.abs(S(q+.5)),0],lean:.30,twist:.22*C(q),head:[-.22,-.15*C(q),0],fL:[-.09,a[1],a[0],0,a[2]],fR:[.09,b[1],b[0],0,b[2]],hL:[-.32,.86-.08*C(q),.16-.28*C(q)],hR:[.32,.86+.08*C(q),.16+.28*C(q)],gL:.9,gR:.9,brow:.4,open:.3,...o})};
// сидит: seat — высота сиденья
export const sit=(t,seat=.38,o={})=>full({hip:[0,seat+.115,-.02],lean:.05+.01*S(t*2),head:[.02*S(t*1.1),.04*S(t*.7),0],fL:[-.13,0,.30,-.18,0],fR:[.13,0,.32,.18,0],hL:[-.20,seat+.20,.22],hR:[.20,seat+.20,.22],dL:[.2,-.3,1],dR:[-.2,-.3,1],pL:[0,-1,0],pR:[0,-1,0],...o});
// телефон перед лицом двумя руками: добавляй к sit/idle через Object.assign
export const phone=(t,y=.90,z=.36)=>({hR:[.112,y-.10,z],dR:[-.10,1,.12],pR:[-1,.0,-.35],gR:.50,hL:[-.115,y-.10+.005*S(t*9),z-.01],dL:[.12,1,.05],pL:[1,0,-.35],gL:.52+.08*S(t*9),head:[.26,0,.02*S(t)],look:[.05*S(t*2.3),-.55],lid:.34});
export const knock=(t,hz=2.6)=>{const k=Math.max(0,S(t*hz*PI*2));return{hR:[.16,1.06,.36+.09*k],dR:[-.1,.75,.5],pR:[0,-.6,1],gR:1}};
export const point=(up=0,side=0)=>({hR:[.30+side*.2,.92+up*.3,.42],dR:[side*.6,up*.7,1],pR:[-1,0,0],gR:.7});
export const wave=t=>({hR:[.44+.05*S(t*9),1.20,.14],dR:[.25*S(t*9),1,.1],pR:[0,0,1],gR:.03,smile:.9,open:.4,brow:.5});
export const shout=t=>({open:.85+.15*S(t*23),brow:-1,smile:-.5,lid:.18,head:[-.14+.02*S(t*31),0,0],lean:.10,shrug:.3});
export const fear=t=>({brow:1,bt:1,open:.45+.05*S(t*19),smile:-.7,lid:0,wide:1,hL:[-.13+.004*S(t*40),1.02,.26],hR:[.13+.004*S(t*37),1.02,.26],dL:[.4,1,-.1],dR:[-.4,1,-.1],pL:[.3,0,-1],pR:[-.3,0,-1],gL:.35,gR:.35,shrug:.8,duck:.5});
export const laugh=t=>({open:.7+.2*S(t*16),smile:1,lid:.62,squint:.8,brow:.5,head:[-.22+.05*S(t*16),0,.05],lean:-.06+.03*S(t*16),shrug:.4+.3*S(t*16)});
export const think=t=>({hR:[.09,1.06,.27],dR:[-.5,1,-.15],pR:[-.3,0,-1],gR:.72,look:[.5,.8],brow:.35,br1:.6,head:[-.06,.12,.09],smile:-.1,smirk:.5});
export const armsX=()=>({hL:[.14,.88,.27],hR:[-.14,.84,.30],dL:[1,.15,.0],dR:[-1,.15,.0],pL:[0,0,-1],pR:[0,0,-1],gL:.35,gR:.35});
export const hips=()=>({hL:[-.27,.66,.06],hR:[.27,.66,.06],dL:[.9,-.5,.3],dR:[-.9,-.5,.3],pL:[.3,-.5,-1],pR:[-.3,-.5,-1],gL:.55,gR:.55,eL:[-1,0,-.35],eR:[1,0,-.35]});
// работа инструментом: молоток, пила, дрель
export const hammer=(t,hz=1.6)=>{const p=(t*hz)%1,k=p<.62?eo(p/.62):1-ss(.62,.78,p);return{hR:[.33+.05*k,.84+.30*k,.44-.16*k],dR:[-.05+.12*k,.15+.95*k,1-.95*k],pR:[-1,0,0],gR:.9,lean:.12-.05*k,brow:-.4,look:[.2,-.4]}};
export const saw=(t,hz=1.7)=>{const k=S(t*hz*2*PI);return{hR:[.20,.74+.03*k,.34+.12*k],dR:[0,-.25,1],pR:[-1,0,0],gR:.9,hL:[-.20,.70,.42],dL:[.2,-.5,1],pL:[0,-1,0],gL:.4,lean:.26+.03*k,head:[.18,0,.05],look:[.2,-.7],brow:-.4}};
export const drill=t=>({hR:[.16+.003*S(t*70),.98,.42],dR:[0,.05,1],pR:[-1,0,0],gR:.85,hL:[-.02,.92,.42],dL:[.5,.2,1],pL:[.3,1,0],gL:.7,lean:.10,brow:-.6,squint:.6,lid:.3,smirk:.4});
export const carry=(y=.80)=>({hL:[-.21,y,.34],hR:[.21,y,.34],dL:[.2,0,1],dR:[-.2,0,1],pL:[1,.3,0],pR:[-1,.3,0],gL:.35,gR:.35,lean:-.06});
// подогнать позу под длину ног героя: M.fit(P, поза). Сидячие позы не трогай
export const fit=(P,p)=>{const d=(.50-(P.legL??.50))*1.2;p=full(p);if(!d)return p;for(const k of['hip','hL','hR'])p[k]=[p[k][0],p[k][1]-d,p[k][2]];return p};
export const add=(...a)=>Object.assign({},...a);
