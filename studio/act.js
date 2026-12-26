// studio/act.js — живая игра: движения с замахом, весом и отдачей, мимика, губы по словам.
// Всё — чистые функции времени (кадр можно считать в любом порядке). Поза → P.pose(поза,t).
//   P.pose(live(jump,t-T0),t)                      — движение с запаздыванием головы и рук
//   P.pose(act(поза, mood(t,[[0,'calm'],[1,'fear']])),t) — поза + лицо
//   P.pose(say(поза,WORDS,t,{amp:1.2}),t)           — губы, кивки и брови по словам озвучки
import {cl,lerp,ss,PI,eo,ei,eio,eback,hash} from './core.js';
import {rest,mix,idle} from './moves.js';
const S=Math.sin,C=Math.cos;
const EZ={io:eio,out:eo,in:ei,back:eback,lin:x=>x,soft:x=>x*x*(3-2*x)};
const mir=v=>[-v[0],v[1],v[2],...(v.length>3?[-v[3],...v.slice(4)]:[])];
// обе стороны разом: h→hL,hR  d→dL,dR  p→pL,pR  f→fL,fR  g→gL,gR (задаётся правая)
export const both=o=>{const r={...o};for(const k of['h','d','p','f','e'])if(o[k]){r[k+'R']=o[k];r[k+'L']=mir(o[k]);delete r[k]}if(o.g!==undefined){r.gL=r.gR=o.g;delete r.g}return r};
// ключи [[время, что меняется, плавность]] — каждая поза наследует предыдущую
export function clip(keys){const K=[];let p={...rest(),loc:1};for(const[t,o,e]of keys){p={...p,...both(o)};K.push([t,p,EZ[e||'io']])}
 const f=t=>{if(t<=K[0][0])return{...K[0][1]};for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i];return over(a[1],b[1],b[2]((t-a[0])/(b[0]-a[0])))}return{...K[K.length-1][1]}};f.dur=K[K.length-1][0];return f}
// как mix, но пропускает u>1 — для перелёта через позу
const over=(a,b,u)=>{const o={};for(const k in b){const x=a[k]??b[k],y=b[k];o[k]=Array.isArray(y)?y.map((v,i)=>lerp(x[i]??0,v,u)):typeof y=='number'?lerp(x,y,u):y}return o};
// запаздывание: таз ведёт, голова и руки догоняют, лицо реагирует раньше тела
const G={head:['head','duck'],hand:['hL','hR','dL','dR','pL','pR','eL','eR','shrug'],face:['look','lid','brow','bt','smile','open','mw','smirk','squint','wide','br1','pk','jaw','pup']};
export function live(f,t,{head=.05,hand=.07,face=-.06}={}){const p=f(t),L={head,hand,face};for(const g in L){if(!L[g])continue;const q=f(t-L[g]);for(const k of G[g])if(k in q)p[k]=q[k]}return p}
export const act=(p,...o)=>Object.assign({},p,...o);

// ==================== ЛИЦО ====================
export const FACES={
 calm:{lid:.20,smile:.12},
 joy:{smile:.95,open:.38,jaw:.3,brow:.45,squint:.45,lid:.20,pup:1.08},
 laugh:{smile:1,open:.8,jaw:.7,brow:.5,squint:.95,lid:.66},
 wonder:{open:.42,jaw:.4,pk:.35,brow:.9,lid:.02,wide:.8,smile:.25,pup:1.14},
 shock:{open:.85,jaw:.9,pk:.30,brow:1.15,bt:.3,lid:0,wide:1,smile:-.2,pup:.68},
 fear:{open:.42,jaw:.35,mw:1.25,brow:.9,bt:1.1,lid:0,wide:1,smile:-.75,pup:.62},
 panic:{open:.95,jaw:1,mw:1.2,brow:.8,bt:1.2,lid:0,wide:1,smile:-.65,pup:.58},
 anger:{open:.16,mw:1.15,brow:-1,squint:.45,lid:.30,smile:-.65,pup:.85},
 rage:{open:.9,jaw:.9,mw:1.2,brow:-1,squint:.35,lid:.18,smile:-.5,pup:.75},
 effort:{open:.20,mw:1.35,brow:-.9,squint:.95,lid:.50,smile:-.35},
 resolve:{press:1,brow:-.65,squint:.35,lid:.28,smile:-.12,pup:.92},
 sad:{brow:.25,bt:1.2,lid:.40,smile:-.85,look:[0,-.4],pup:1.05},
 smug:{smile:.55,smirk:1.6,lid:.46,brow:-.15,br1:1.1,squint:.2},
 doubt:{smile:-.25,smirk:-.9,brow:-.3,br1:1.3,lid:.32,squint:.35},
 tired:{lid:.60,brow:.1,bt:.6,smile:-.3,open:.12},
 pain:{open:.45,mw:1.35,brow:-.6,bt:1.0,lid:.92,squint:.55,smile:-.55},
 disgust:{brow:-.7,bt:.3,lid:.42,squint:.7,smile:-.8,smirk:1.1,mw:.85},
 relief:{lid:.88,brow:.5,bt:.5,smile:.5,open:.26,pk:.4}};
const F0={look:[0,0],lid:.2,brow:0,bt:0,smile:.15,open:0,mw:1,smirk:0,squint:0,wide:0,br1:0,pk:0,press:0,bite:0,jaw:0,pup:1};
export const faceOf=(n,k=1)=>over(F0,{...F0,...(typeof n=='string'?FACES[n]:n)},k);
// дорожка эмоций [[время,'имя',сила,длительность]]: моргание на смене, лёгкий перелёт, живые мелочи
export function mood(t,list){let p=faceOf(list[0][1],list[0][2]??1);for(let i=1;i<list.length;i++){const[t0,n,k=1,d=.20]=list[i];if(t<t0)break;const u=(t-t0)/d;p=over(p,faceOf(n,k),u>=1?1:eback(cl(u)));const b=(t-t0+.03)/.15;if(b>0&&b<1&&n!='shock'&&n!='panic')p.lid=Math.max(p.lid,S(b*PI))}
 p.lid=cl(p.lid);p.open=cl(p.open);const g=gaze(t);p.look=[p.look[0]+g[0],p.look[1]+g[1]];p.brow+=.05*S(t*2.7)+.04*S(t*4.9);return p}
// взгляд скачет, а не плывёт
export const gaze=(t,k=.10,seed=0)=>{const i=Math.floor(t/.62+seed),u=ss(0,.09,(t/.62+seed-i));const a=j=>[(hash(j*3.1+seed)-.5)*2*k,(hash(j*5.7+seed)-.5)*1.4*k],x=a(i-1),y=a(i);return[lerp(x[0],y[0],u),lerp(x[1],y[1],u)]};

// ==================== ГУБЫ ПО СЛОВАМ ====================
const VI={};const vi=(s,o,w)=>[...s].forEach(c=>VI[c]={o:0,mw:1,pk:0,b:0,...o,w});
vi('ая',{o:.80,mw:1.02},2.3);vi('оё',{o:.62,pk:.75},2.3);vi('ую',{o:.30,pk:1},2.0);vi('эе',{o:.48,mw:1.16},2.0);vi('иы',{o:.28,mw:1.28},1.9);vi('й',{o:.2,mw:1.15},.6);
vi('мбп',{o:-.12,mw:.96,pr:1},1.2);vi('фв',{o:.16,b:1},1.0);vi('сзц',{o:.15,mw:1.15},.9);vi('шжщч',{o:.20,pk:.55},1.0);vi('тднлр',{o:.24,mw:1.06},.8);vi('кгх',{o:.28},.7);
const D1={1:'один',2:'два',3:'три',4:'четыре',5:'пять',6:'шесть',7:'семь',8:'восемь',9:'девять',0:'ноль'};
const LC=new WeakMap();
const letters=W=>{if(LC.has(W))return LC.get(W);const L=[];W.forEach(([w,a,b])=>{const loud=w.length>1&&w==w.toUpperCase()&&/[А-ЯЁ]/.test(w)||/!/.test(w);const q=[...w.toLowerCase().replace(/\d/g,c=>D1[c])].filter(c=>VI[c]),tot=q.reduce((s,c)=>s+VI[c].w,0)||1;let x=a;q.forEach(c=>{const d=VI[c].w/tot*(b-a);L.push({v:VI[c],c:x+d*.45,s:Math.max(.030,d*.48),loud:loud?1.22:1,w:VI[c].pr?2.6:1});x+=d})});LC.set(W,L);return L};
// форма рта в момент t: {open,mw,pk,bite,press,jaw,on} — on: 0 молчит … 1 говорит
export function lips(W,t){const L=letters(W);let o=0,m=0,k=0,b=0,pr=0,z=.10,on=0;for(const l of L){const d=t+.025-l.c;if(d>.4||d<-.4)continue;const g=l.w*Math.exp(-((d/(l.s*1.25))**2));z+=g;o+=g*l.v.o*l.loud;m+=g*(l.v.mw-1);k+=g*l.v.pk;b+=g*l.v.b;pr+=g*(l.v.pr||0);on=Math.max(on,Math.exp(-((d/.13)**2)))}return{open:cl(o/z,0,1),mw:1+m/z,pk:cl(k/z),bite:cl(b/z*1.3-.3),press:cl(pr/z),jaw:cl(o/z*.9),on}}
// ударение: сильнее на громких и длинных словах — кивок, бровь, корпус
const beat=(W,t)=>{let k=0;for(const[w,a,b]of W){if(b-a<.20)continue;const c=a+(b-a)*.35,d=t-c,l=(/!/.test(w)||w.length>2&&w==w.toUpperCase())?1:.5;if(d>-.25&&d<.5)k=Math.max(k,l*(d<0?ss(-.16,0,d):1-ss(0,.32,d)))}return k};
export function say(p,W,t,{amp=1,gest=1}={}){const m=lips(W,t),b=beat(W,t)*gest,q={...p};const base=(p.open||0)*(1-m.on);
 q.open=cl(base+m.open*amp*m.on);q.jaw=cl((p.jaw||0)*(1-m.on)+m.jaw*amp*m.on);q.mw=lerp(p.mw??1,m.mw*((p.mw??1)*.4+.6),m.on);q.pk=lerp(p.pk||0,m.pk,m.on);q.bite=m.bite*m.on;q.press=Math.max((p.press||0)*(1-m.on),m.press*m.on);q.smile=lerp(p.smile??.15,(p.smile??.15)*.7,m.on);
 const h=p.head||[0,0,0],a=S(t*1.9)*.5+S(t*3.1)*.5;q.head=[h[0]+.13*b-.04*m.on,h[1]+.05*a*m.on,(h[2]||0)+.045*S(t*2.3)*m.on];q.brow=(p.brow||0)+.30*b*((p.brow||0)<-.2?-1:1);q.lean=(p.lean||0)+.05*b;q.sq=(p.sq||0)+.018*b;return q}

// ==================== ДВИЖЕНИЯ ====================
const HAND={h:[.36,.66,.10],d:[0,0,0],p:[-1,0,.25],g:.28},FOOT={f:[.125,0,0,.14,0]};
// — бег с весом. p — номер цикла (RUN2_V·t/RUN2_T). mode: 'run' | 'panic' руки над головой | 'tired' | 'heavy' груз в руках
export const RUN2_T=.50,RUN2_V=2*.29/(.36*.50);
const stp=(p,A,h,d)=>{p=((p%1)+1)%1;if(p<d){const u=p/d;return[lerp(A,-A,u),0,u<.2?-.40*(1-u/.2):u>.55?.95*ss(.55,1,u):0]}const u=(p-d)/(1-d);return[lerp(-A,A,.35*u+.65*eio(u))-.10*S(PI*u)*(1-u),h*Math.pow(S(PI*Math.pow(u,.8)),.9),lerp(.95,-.40,ss(.1,.95,u))]};
export function run2(p,mode='run'){const M={run:[.29,.24,.36,.34],panic:[.25,.27,.36,.06],tired:[.17,.10,.52,.30],heavy:[.17,.12,.52,-.12]}[mode],[A,h,d,ln]=M,a=stp(p,A,h,d),b=stp(p+.5,A,h,d),q=p*2*PI,w=C(2*q-1.15);const am=mode=='tired'?.45:1;
 const o={loc:1,hip:[.020*S(q),.548-.040*am*w,0],sq:.045*am*w,lean:ln+.04*S(2*q),side:.05*S(q),twist:-.26*C(q)*am,head:[-ln*.75+.05*C(2*q-2.1),.20*C(q)*am,-.04*S(q)],fL:[-.085,a[1],a[0],-.03,a[2]],fR:[.085,b[1],b[0],.03,b[2]],gL:.85,gR:.85,pL:[1,0,0],pR:[-1,0,0]};
 if(mode=='panic'){const k=i=>S(p*4*PI*1.5+i*2.3);Object.assign(o,{hL:[-.46+.07*k(0),1.17+.07*k(1),.10],hR:[.46+.07*k(2),1.17+.07*k(3),.10],dL:[-.25+.5*k(0),1,.1],dR:[.25+.5*k(2),1,.1],pL:[0,0,1],pR:[0,0,1],gL:.05,gR:.05,...faceOf('panic')})}
 else if(mode=='heavy')Object.assign(o,both({h:[.22,.80,.36],d:[-.2,0,1],p:[-1,.3,0],g:.4}),faceOf('effort',.8));
 else{const u=C(q)*am,arm=(s,k)=>{const f=k*.5+.5;return{h:[s*lerp(.41,.25,f),lerp(.72,.98,f*f),lerp(-.22,.33,f)],d:[-s*.25*f,lerp(-.6,.75,f),lerp(.1,.7,f)]}};const l=arm(-1,-u),r=arm(1,u);Object.assign(o,{hL:l.h,hR:r.h,dL:l.d,dR:r.d},faceOf(mode=='tired'?'tired':'resolve'));if(mode=='tired')o.open=.5+.2*S(q*2)}
 return{...rest(),...o}}
export const run2at=(z,mode)=>run2(z/(RUN2_V*RUN2_T),mode); // z — пройденный путь: ноги не скользят
// — прыжок: присел, толкнулся, полёт, приземление с просадкой. H высота, air время полёта, dz длина вперёд
export function jump(t,{H=.7,air=.62,dz=0}={}){const a=.40,b=a+air;const K=clip([[0,{...HAND,...FOOT}],[.28,{hip:[0,.40,-.05],lean:.50,h:[.40,.62,-.30],d:[.1,-.4,-1],head:[-.35,0,0],sq:.09,...faceOf('resolve')}],[a-.06,{hip:[0,.38,-.05],sq:.12}],[a+.03,{hip:[0,.645,.02],lean:-.05,h:[.44,1.18,.20],d:[.2,1,.2],f:[.12,0,0,.14,.9],sq:-.12,head:[-.25,0,0],...faceOf('joy')},'in'],[a+air*.5,{hip:[0,.60,0],lean:.10,h:[.50,1.12,.08],d:[.6,1,0],f:[.16,.20,-.10,.2,.6],sq:-.02},'out'],[b-.05,{hip:[0,.63,0],f:[.15,0,.05,.2,.1],h:[.50,1.05,.12],sq:-.07},'io'],[b+.07,{hip:[0,.385,-.02],lean:.42,h:[.46,.58,.26],d:[.4,-.4,1],f:[.17,0,.03,.24,0],sq:.17,head:[-.25,0,0]},'out'],[b+.28,{hip:[0,.612,0],lean:-.04,h:[.40,.72,.06],d:[0,0,0],sq:-.035,head:[.03,0,0]},'io'],[b+.50,{...HAND,hip:[0,.585,0],lean:0,sq:0,head:[0,0,0],...FOOT},'soft']]);
 const p=K(t),u=cl((t-a)/air);p.body=[0,H*4*u*(1-u),dz*u,0,0,0];return p}jump.dur=1.52;
// — вздрогнул: сжался, подпрыгнул, замер. Потом лицо веди mood()
export const startle=clip([[0,{...HAND,...FOOT}],[.07,{sq:.09,hip:[0,.53,0],shrug:.5,...faceOf('shock',.5)},'out'],[.17,{sq:-.10,hip:[0,.63,-.05],body:[0,.13,-.05,0,0,0],lean:-.16,h:[.46,.98,.20],d:[.5,.9,.3],p:[0,0,1],g:.02,f:[.16,.0,-.02,.2,.7],head:[-.10,0,0],shrug:.9,...faceOf('shock')},'out'],[.32,{sq:.10,hip:[0,.50,-.05],body:[0,0,-.10,0,0,0],f:[.18,0,0,.2,0]},'in'],[.50,{sq:0,hip:[0,.565,-.05],h:[.42,.94,.24],lean:-.14}],[1.2,{lean:-.10,shrug:.7},'soft']]);
// — споткнулся и растянулся на животе, проехал, поднял голову (вперёд ~1.5 м)
export const trip=clip([[0,{...run2(.2),loc:1}],[.12,{fL:[-.09,.10,-.22,0,1.1],fR:[.09,.03,-.10,0,.9],lean:.5,...faceOf('shock')},'out'],[.40,{body:[0,.14,.55,.75,0,0],lean:.15,h:[.40,1.12,.34],d:[.2,.8,.6],p:[0,0,1],g:.02,hip:[0,.60,0],f:[.13,.10,-.22,.1,1.0],sq:-.06,head:[-.45,0,0],...faceOf('panic')},'io'],[.58,{body:[0,-.335,1.05,1.55,0,0],lean:.03,h:[.42,1.24,.12],f:[.18,.10,-.08,.3,1.2],head:[-.25,0,0],...faceOf('pain')},'in'],[.68,{body:[0,-.25,1.25,1.48,0,.03],f:[.20,.22,-.26,.3,1.2],head:[-.55,0,0]},'out'],[.80,{body:[0,-.335,1.38,1.55,0,0],f:[.18,.06,-.04,.3,1.2],head:[-.15,0,.06]},'in'],[1.10,{body:[0,-.335,1.48,1.55,0,0]},'out'],[1.65,{lean:-.16,head:[-.95,0,.05],h:[.38,.98,.26],d:[-.2,.9,.3],...faceOf('tired')},'io'],[1.9,{},'io']]);
// — отбросило взрывом: дуга назад, удар спиной, ноги вверх, осел (назад ~2.4 м)
export function blown(t,{D=2.4,H=.6}={}){const T0=.08,A=.62,b=T0+A;const K=clip([[0,{...HAND,...FOOT}],[T0,{sq:.10,lean:.15,...faceOf('shock')},'out'],[T0+.12,{sq:-.10,lean:.45,h:[.42,.90,.42],d:[.2,.2,1],p:[0,-1,0],g:.02,f:[.16,.16,.26,.1,-.3],head:[.35,0,0],body:[0,0,0,-.55,0,.05],...faceOf('panic')},'out'],[b-.06,{lean:.30,h:[.50,1.05,.30],f:[.18,.20,.30,.2,-.2],body:[0,0,0,-1.42,0,.10]},'io'],[b+.05,{sq:0,lean:-.04,h:[.52,.86,-.10],d:[1,.3,-.2],f:[.18,.30,.34,.2,-.1],hip:[0,.56,0],head:[-.10,0,0],body:[0,0,0,-1.57,0,.04],...faceOf('pain')},'in'],[b+.20,{f:[.20,.12,.16,.3,0],lean:.12,head:[.30,0,0]},'out'],[b+.42,{f:[.20,.0,.05,.4,.1],lean:0,head:[0,0,.12]},'in'],[b+1.0,{head:[.18,.1,.16],...faceOf('tired')}]]);
 const p=K(t),u=cl((t-T0)/A),v=cl((t-b)/.30);p.body=[...p.body];p.body[1]+=H*4*u*(1-u)*(1-.15*u)-.35*ss(.35,1,u)+(v<1?.12*4*v*(1-v):0);p.body[2]-=D*(.86*u+.14*eo(cl((t-b)/.6)));return p}blown.dur=1.8;
// — рычаг: схватил, упёрся, дрожит, рванул. at(k) → точка рукояти при положении k. p.k — положение рычага
export function pull(t,at,{strain=.6,foot=.16}={}){const a=.30,b=a+strain,c=b+.20,k=t<a?0:t<b?.10*ss(a,b,t)+.012*S(t*47)*ss(a,a+.2,t):t<c?lerp(.10,1.06,ei(cl((t-b)/.20))):lerp(1.06,1,ss(0,.2,t-c));
 const g=at(k),tr=.007*S(t*61)*ss(a,b,t)*(t<b?1:0),W=ss(a,b,t),Y=ss(b,c,t),r=eio(cl(t/a)),dn=ss(c,c+.35,t);const p={...rest(),loc:0,hip:[tr,.565-.055*W-.05*Y+.05*dn,-.04-.12*W-.10*Y+.10*dn],lean:.16*(1-W)*r-.20*W-.12*Y+.26*dn*1.0,head:[.05-.10*W+.22*Y-.25*dn,0,tr*5],fL:[-.15,0,-.12*r,-.2,0],fR:[.15,0,.10+foot*r,.2,0],hL:[lerp(-.36,g[0]-.05,r),lerp(.66,g[1]-.07,r),lerp(.10,g[2]-.02,r)],hR:[lerp(.36,g[0]+.03,r),lerp(.66,g[1]+.03,r),lerp(.10,g[2]-.02,r)],dL:[.8,.15,.6],dR:[-.8,.15,.6],pL:[0,-.4,1],pR:[0,-.4,1],gL:.28+.65*r,gR:.28+.65*r,shrug:.7*W*(1-dn),sq:.05*W-.09*S(PI*cl((t-b)/.25))+.10*S(PI*cl((t-c)/.3))};
 return{...p,...mood(t,[[0,'resolve'],[a,'effort'],[b,'rage',1,.12],[c+.18,'relief',1,.25]]),k}}
// — удар двумя кулаками сверху по кнопке. y — высота кнопки, z — вынос
export const slam=(y=.62,z=.42)=>clip([[0,{...HAND,...FOOT}],[.30,{hip:[0,.615,-.05],lean:-.28,h:[.17,1.52,-.02],loc:1,d:[-.2,1,-.3],p:[-.3,0,1],g:1,sq:-.07,head:[-.20,0,0],f:[.15,0,0,.2,.35],...faceOf('rage',.8)}],[.40,{lean:-.33,sq:-.09},'soft'],[.50,{hip:[0,.49,.06],lean:.62,loc:0,h:[.07,y+.03,z],d:[-.2,-.25,1],p:[-1,0,0],sq:.13,head:[-.30,0,0],f:[.17,0,0,.22,0],...faceOf('rage')},'in'],[.60,{h:[.08,y+.12,z-.02],hip:[0,.53,.04],sq:-.02},'out'],[.74,{h:[.07,y+.02,z],sq:.02}],[1.05,{hip:[0,.55,.03],lean:.45,...faceOf('smug')}]]);
// — победа: собрался, выпрыгнул с кулаком, приземлился, трясёт кулаками
export function win(t){const a=.34,A=.54,b=a+A;const K=clip([[0,{...HAND,...FOOT}],[.26,{hip:[0,.42,-.03],lean:.42,hR:[.16,.80,.34],dR:[-.3,.8,.5],gL:1,gR:1,hL:[-.24,.78,.28],dL:[.2,.8,.5],sq:.12,head:[.12,0,0],...faceOf('effort',.7)}],[a+.05,{hip:[0,.64,0],lean:-.12,twist:.15,hR:[.36,1.40,.10],dR:[0,1,.05],pR:[-1,0,.2],hL:[-.34,.74,.12],dL:[.3,.5,.8],fL:[-.12,.02,-.02,-.1,.9],fR:[.13,.22,-.06,.2,.7],sq:-.12,head:[-.32,.05,0],...faceOf('joy'),open:.8,jaw:.7},'in'],[b-.04,{fR:[.14,0,.04,.2,.1],fL:[-.14,0,0,-.2,.1]}],[b+.08,{hip:[0,.41,0],lean:.18,sq:.16,hR:[.38,1.08,.26],hL:[-.40,1.02,.24],dL:[0,1,.2],dR:[0,1,.2],pL:[1,0,.2],twist:0,head:[-.10,0,0]},'out'],[b+.28,{hip:[0,.61,0],lean:-.14,sq:-.05,hR:[.44,1.27,.10],hL:[-.44,1.27,.10],head:[-.32,0,0]},'back']]);
 const p=K(t),u=cl((t-a)/A),q=t-b-.28;p.body=[0,.42*4*u*(1-u),0,0,.0,0];if(q>0){const w=S(q*13)*Math.min(1,q*5);p.hR=[.44,1.24+.07*w,.10+.03*w];p.hL=[-.44,1.24+.07*w,.10+.03*w];p.hip=[0,.590+.018*w,0];p.sq=-.02-.022*w;p.head=[-.28+.04*w,.08*S(q*5),0]}return p}win.dur=2.6;
// — пол трясётся: ловит равновесие
export const wobble=(t,k=1)=>{const a=S(t*7.3)*k,b=S(t*5.1+1)*k;return{...rest(),loc:1,hip:[.05*a,.50+.02*b,0],side:-.18*a,lean:.10+.14*b,twist:.12*b,head:[-.08*b,0,.16*a],hL:[-.48,.92+.16*a,.14+.10*b],hR:[.48,.92-.16*a,.14-.10*b],dL:[-1,.2+.5*a,.2],dR:[1,.2-.5*a,.2],pL:[0,-1,0],pR:[0,-1,0],gL:.04,gR:.04,fL:[-.21,.035*Math.max(0,a),.04,-.25,0],fR:[.21,.035*Math.max(0,-a),-.04,.25,0],sq:.03*S(t*14)*k,...faceOf('fear')}};
// — толкает тяжёлое: d — пройденный путь, y — высота упора
export const push=(d,y=.86)=>{const A=.17,p=d/(2*A/.62),a=stp(p,A,.07,.62),b=stp(p+.5,A,.07,.62),q=p*4*PI;return{...rest(),loc:0,hip:[0,.475-.02*C(q),-.24],lean:.70+.03*S(q),head:[.10+.06*S(q),0,.03*S(q/2)],hL:[-.20,y,.40],hR:[.20,y,.40],dL:[0,1,.35],dR:[0,1,.35],pL:[0,0,1],pR:[0,0,1],gL:.02,gR:.02,shrug:.7,sq:.03*C(q),fL:[-.13,a[1],a[0]-.36,-.15,.35+a[2]*.4],fR:[.13,b[1],b[0]-.36,.15,.35+b[2]*.4],...faceOf('effort')}};
// — бросок правой: замах корпусом, выпуск в p.k==1 (t≈.52)
export function toss(t){const K=clip([[0,{...HAND,...FOOT,gR:.9}],[.34,{hip:[-.03,.53,-.10],twist:-.75,lean:-.12,side:.10,hR:[.42,1.05,-.16],dR:[.2,1,-.5],hL:[-.22,1.00,.38],dL:[.1,.5,1],fL:[-.15,.08,.16,-.1,-.3],fR:[.15,0,-.12,.4,0],head:[-.05,.65,0],sq:.05,...faceOf('resolve')}],[.42,{twist:-.82},'soft'],[.54,{hip:[-.02,.55,.12],twist:.45,lean:.32,side:-.06,hR:[.14,1.16,.44],dR:[-.1,.4,1],hL:[-.38,.72,-.12],dL:[-.2,-.5,-.6],fL:[-.15,0,.24,-.1,0],fR:[.14,.02,-.16,.3,.9],head:[-.15,-.35,0],sq:-.06,gR:.0,...faceOf('rage')},'in'],[.72,{twist:.85,lean:.52,hR:[-.10,.66,.38],dR:[-.5,-.6,.5],hip:[0,.50,.15],sq:.05,head:[-.35,-.6,0]},'out'],[1.15,{...HAND,twist:0,lean:0,side:0,hip:[0,.585,.05],fR:[.125,0,.08,.14,0],fL:[-.125,0,.10,-.14,0],head:[0,0,0],sq:0,...faceOf('smug')}]]);const p=K(t);p.k=t>.52?1:0;return p}toss.dur=1.15;
// — обернулся: сперва глаза, потом голова, потом корпус. from,to — угол g.rotation.y. → [поза, угол]
export function turn(t,from,to,d=.55){const D=to-from,e=ss(0,.10,t),h=eio(cl((t-.05)/(d*.55))),b=eio(cl((t-.16)/d)),w=S(PI*cl((t-.16)/d)),s=Math.sign(D);return[{...rest(),head:[.10*S(PI*cl(t/(d*.6))),cl((h-b)*D,-1.1,1.1),0],look:[cl(s*(e-h)*1.3,-1,1),0],lid:.2+.8*S(PI*cl((t-.04)/.16)),hip:[0,.585-.035*w,0],sq:.03*w,twist:cl((h-b)*D*.35,-.4,.4),fL:[-.125,.07*w*(s>0?1:.3),0,-.14,0],fR:[.125,.07*w*(s>0?.3:1),.02,.14,0]},from+D*b]}
// — тяжело дышит после бега
export const pant=(t,k=1)=>{const b=S(t*9);return{...rest(),loc:0,hip:[0,.53,-.10],lean:.62+.05*b*k,hL:[-.17,.47,.16],hR:[.17,.47,.16],dL:[.2,-.6,.8],dR:[-.2,-.6,.8],pL:[.2,-1,-.6],pR:[-.2,-1,-.6],gL:.35,gR:.35,shrug:.5+.4*b*k,head:[-.38-.05*b*k,0,0],...faceOf('tired'),open:.45+.18*b,jaw:.4+.2*b,sq:.015*b}};
export {mix,idle,rest};
