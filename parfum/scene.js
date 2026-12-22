const QW=+(new URLSearchParams(location.search).get('w')||1080),K=QW/1080,W=1080,H=1920;
const cv=document.getElementById('o');cv.width=QW;cv.height=Math.round(QW*16/9);const G0=cv.getContext('2d');g=G0;
const TOTAL=61;window.TOTAL=TOTAL;const A=i=>LINES[i].a,B=i=>LINES[i].b,wd=(i,k)=>LINES[i].w[k][1];
const env=t=>{const f=t*30,i=Math.floor(f);return lerp(ENV[i]||0,ENV[i+1]||0,f-i)};
const spk=t=>{for(const l of LINES)if(t>=l.a-.1&&t<=l.b+.15)return l.who;return''};
const mouth=(who,t)=>spk(t)==who?cl(env(t)*1.05*(.75+.25*Math.sin(t*23)),0,1):0;
const blink=(t,s=0)=>{const k=(t+s)%3.1;return k<.16?Math.abs(k-.08)/.08:1};
let IN,INb,ST,STb;
const cam=(cx,cy,z,r=0)=>{g.translate(W/2,H/2);g.rotate(r);g.scale(z,z);g.translate(-cx,-cy)};
const put=(b,x=0,y=0)=>g.drawImage(b,x,y,b.lw,b.lh);
function petals(t,n=22,al=.95){g.save();g.globalAlpha=al;for(let i=0;i<n;i++){const v=.12+.1*rnd(i),y=((rnd(i+5)+t*v)%1.1-.05)*H,x=((rnd(i+40)+t*.05+Math.sin(t*1.3+i)*.03)%1.1-.05)*W,s=12+rnd(i+9)*16;g.save();g.translate(x,y);g.rotate(t*(1+rnd(i))+i);g.scale(1,.55+.35*Math.sin(t*2+i));g.beginPath();g.moveTo(-s,0);g.bezierCurveTo(-s*.3,-s,s*.8,-s*.7,s,0);g.bezierCurveTo(s*.8,s*.7,-s*.3,s,-s,0);g.fillStyle=i%3?'#ffb7cf':'#fff0f5';g.fill();g.restore()}g.restore()}
function sparks(t,x,y,R,n=10,c='#fff',sz=26){for(let i=0;i<n;i++){const k=(t*.7+rnd(i))%1,a=rnd(i+3)*6.28,d=R*(.45+.55*rnd(i+7));star(x+Math.cos(a)*d,y+Math.sin(a)*d-k*40,sz*(.4+rnd(i+1))*Math.sin(k*Math.PI),c)}}
function rays(t,cx,cy,c1,c2,n=18){g.fillStyle=c1;g.fillRect(-50,-50,W+100,H+100);g.fillStyle=c2;for(let i=0;i<n;i++){const a=i/n*6.283+t*.15;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*2400,cy+Math.sin(a)*2400);g.lineTo(cx+Math.cos(a+3.14/n)*2400,cy+Math.sin(a+3.14/n)*2400);g.fill()}}
function speed(t,cx,cy,r=520,c=INK,n=90){const s=Math.floor(t*12);g.fillStyle=c;for(let i=0;i<n;i++){const a=(i+rnd(i+s))/n*6.283,q=r*(1+.55*rnd(i*3+s)),w=.004+.012*rnd(i+s*2);g.beginPath();g.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*1.35);g.lineTo(cx+Math.cos(a-w)*2200,cy+Math.sin(a-w)*2200);g.lineTo(cx+Math.cos(a+w)*2200,cy+Math.sin(a+w)*2200);g.fill()}}
let HT;function tone(x0,y0,x1,y1,c='rgba(210,60,110,.35)',dir=1){g.fillStyle=c;const d=26;for(let y=y0,j=0;y<y1;y+=d*.87,j++)for(let x=x0+(j%2)*d/2;x<x1;x+=d){const k=dir>0?(y-y0)/(y1-y0):1-(y-y0)/(y1-y0),r=d*.56*k;if(r>1){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}}
function sfxText(s,x,y,size,rot,p,c='#ff3f7a'){const k=eb(p);if(k<=.01)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.transform(1,0,-.18,1,0,0);text(s,0,0,size,'#fff',INK,size*.34);text(s,0,0,size,c,'#fff',size*.16);g.restore()}
function chip(name,sub,x,y,p,c){const k=eb(p);if(k<=.01)return;g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.03);g.font=F(58);const w=g.measureText(name).width+90;P(q=>{q.moveTo(-w/2-10,-52);q.lineTo(w/2+26,-52);q.lineTo(w/2,52);q.lineTo(-w/2-36,52);q.closePath()});fs(c,8);text(name,0,-10,58,'#fff',INK,12);text(sub,0,34,24,'#ffe9a8');g.restore()}

/* субтитры: фразы до 4 слов */
const CH=[];LINES.forEach(l=>{let c=[];l.w.forEach((w,i)=>{c.push(w);const nx=l.w[i+1],len=c.map(q=>q[0]).join(' ').length;if(!nx||/[.!?:]$/.test(w[0])&&nx[1]-w[2]>.12||c.length>=4||len+(nx[0]||'').length>21){CH.push({who:l.who,w:c});c=[]}})});
CH.forEach((c,i)=>{c.a=c.w[0][1]-.06;const e=c.w[c.w.length-1][2]+.45;c.b=CH[i+1]?Math.min(e,CH[i+1].w[0][1]-.06):e+.3});
const HOT=/^(best|parfum|original|yuzdan|ortiq|gap|yo'q|zo'r|topdim|kosmetika)/i;
function caption(t,y=1480){const c=CH.find(c=>t>=c.a&&t<c.b);if(!c)return;const p=eb(pr(t,c.a,c.a+.16));let s=76;g.font=F(s);const ws=c.w.map(w=>w[0].toUpperCase().replace(/[.:]$/,''));const tot=()=>ws.reduce((q,w)=>q+g.measureText(w).width,0)+(ws.length-1)*s*.32;let T=tot();if(T>930){s*=930/T;g.font=F(s);T=tot()}
 g.save();g.translate(W/2,y);g.scale(.8+.2*p,.8+.2*p);let x=-T/2;ws.forEach((w,i)=>{g.font=F(s);const ww=g.measureText(w).width,on=t>=c.w[i][1]-.03,ac=on&&t<c.w[i][2]+.06;g.save();g.translate(x+ww/2,ac?-6:0);if(ac)g.scale(1.07,1.07);text(w,0,0,s,HOT.test(w)?'#ffd84d':ac?(c.who=='A'?'#ffb3cf':'#a9dcff'):'#fff',INK,s*.3);g.restore();x+=ww+s*.32});g.restore()}

const handBottle=(h=190,type=0,ci=0)=>({back:()=>{g.save();g.translate(18,40);bottle(0,0,h,type,ci,6,1);g.restore()}});
const bagItem=(h=250)=>({back:()=>{bag(10,h*1.28,h,6)}});
const ado=(t,o={})=>person(ADO,Object.assign({eye:blink(t),mouth:mouth('A',t),turn:.7,gx:.6},o),t);
const sai=(t,o={})=>person(SAI,Object.assign({eye:blink(t,1.3),mouth:mouth('S',t),turn:-.7,gx:-.6},o),t);

/* ---------- планы ---------- */
function s_hook(t){ // вывеска -> героиня
 const k=es(pr(t,.15,1.0)),z=lerp(1.75,1.12,k)+t*.012;g.save();cam(540,lerp(570,870,k),z);put(ST);g.restore();
 g.save();sparks(t,540,lerp(960,500,k),430,14,'#fff6c8',46);g.restore();
 const e=eo(pr(t,.45,.95));g.save();ado(t,{x:lerp(-420,360,e),y:1010,s:1.18,turn:lerp(1,.35,es(pr(t,2.3,2.7))),gx:t<2.3?.9:.2,gy:t<2.3?-.7:0,brow:1,eye:blink(t)*1.12,ek:'star',hL:[-46,330],hR:t<2.35?[40,320]:[190,40],pL:'fist',pR:t<2.35?'fist':'open',aR:t<2.35?-1.9:-1.1,aL:-1.2,wind:14});g.restore();
 sfxText('VOY!',800,900,150,-.14,pr(t,A(0),A(0)+.25)*(t<2.2?1:1-pr(t,2.2,2.35)));petals(t)}
function s_walk(t,l,d){ // к двери
 const k=l/d;g.save();cam(540,1000,lerp(1.05,1.5,es(k)));put(ST);const w=l*7.5;const s=lerp(.78,.5,k);
 const dx=540;const op=es(pr(k,.45,.75));if(op>0){g.save();P(c=>c.roundRect(dx-82,722,164,688,[48,48,0,0]));g.clip();g.fillStyle=lg(0,722,0,1400,'#fffdf0','#ffe7b0');g.fillRect(dx-90,700,180,720);g.restore();g.fillStyle=rg(dx,1050,420,'rgba(255,245,190,.75)','rgba(255,245,190,0)');g.fillRect(dx-420,600,840,900)}
 ado(t,{x:lerp(330,540,es(pr(k,0,.85))),y:lerp(1660,1440,k)-1395*s,s,full:1,walk:w,bk:1,turn:0,hL:[-130+Math.sin(w)*70,600],hR:[130-Math.sin(w)*70,590],pL:'fist',pR:'fist',wind:-20});g.restore();
 sfxText('JING!',760,470,120,.1,pr(k,.55,.7));petals(t);
 const f=pr(k,.82,1);if(f>0){g.fillStyle=`rgba(255,250,230,${f})`;g.fillRect(0,0,W,H)}}
function shopWide(t,l,d,o={}){const x=lerp(560,620,l/d);g.save();cam(x,1010,1.02+.05*l/d);put(IN);sai(t,Object.assign({x:760,y:775,s:.92},o.s));counter(2250);
 for(const [q,h,ty,c] of[[1010,150,1,3],[1090,120,4,7],[920,110,2,2]])bottle(q,1246,h,ty,c,5);g.restore()}
function s_greet(t,l,d){const bow=Math.sin(pr(t,A(1)+.1,A(1)+1.3)*Math.PI);shopWide(t,l,d,{s:{tilt:-.12*bow,lean:.05*bow,smile:1.3,hL:t<wd(1,2)?[-20,330]:t<wd(1,6)-.1?[-300,300]:[-20,330],aL:t<wd(1,2)||t>=wd(1,6)-.1?-.2:-2.6,pL:'open',hR:[190,560],brow:.6,ek:'happy',eye:bow>.5?0:blink(t)}});
 const e=eo(pr(l,.2,.8));ado(t,{x:lerp(-300,235,e),y:1010,s:1.02,turn:1,gx:.9,wind:6});chip('SAIDAKBAR','SOTUVCHI',760,470,pr(t,wd(1,6),wd(1,6)+.25),'#8d2f55');const f=1-pr(l,0,.35);if(f>0){g.fillStyle=`rgba(255,250,230,${f})`;g.fillRect(0,0,W,H)}}
function adoMed(t,l,d,o={}){g.save();cam(1500+l*12,960,1.12);put(INb,0,0);g.restore();g.fillStyle='rgba(255,225,215,.22)';g.fillRect(0,0,W,H);ado(t,Object.assign({x:500,y:760,s:1.55+.05*l/d},o))}
function saiMed(t,l,d,o={}){g.save();cam(620-l*10,900,1.12);put(INb,0,0);g.restore();sai(t,Object.assign({x:560,y:730,s:1.5+.05*l/d},o))}
function s_ado1(t,l,d){const q=t>wd(2,4)-.1;adoMed(t,l,d,{ek:'happy',eye:l<.9?0:blink(t)*1.05,hL:q?[-170,560]:[-10,330],aL:q?null:-.3,hR:q?[130,300]:[160,620],pR:q?'open':'fist',aR:-1.2,pL:'open',tilt:q?.06:0,brow:q?.8:.3});chip('ADOLAT','XARIDOR',760,360,pr(t,wd(2,3),wd(2,3)+.25)*(t<wd(2,4)+.3?1:0),'#e0688d')}
function s_sai1(t,l,d){saiMed(t,l,d,{hL:[-250,250],aL:-1.9,pL:'open',hR:[170,590],pR:'fist',brow:.8,smile:1.3,turn:-.4,ek:'star'})}
function s_brands(t,l,d){ // пролёт по полкам + счётчик
 const k=es(l/d);g.save();cam(lerp(330,1420,k),lerp(760,900,k),1.42);put(IN);g.restore();sparks(t,540,900,620,16,'#fffbe0',40);
 const n=Math.round(100*eo(pr(t,wd(3,1),wd(3,3)+.2))),o=t>=wd(3,6)-.05;const u=eb(pr(t,wd(3,1),wd(3,1)+.25));
 g.save();g.translate(540,760);g.rotate(-.05);g.scale(u,u);const pl=1+.03*Math.sin(t*12);g.scale(pl,pl);text(n+(n>=100?'+':''),0,-40,300,'#fff',INK,80);text(n+(n>=100?'+':''),0,-40,300,lg(0,-180,0,110,'#fff3b8','#ffc83d','#f0862f'),'#fff',26);text('BREND',0,150,130,'#fff',INK,44);text('BREND',0,150,130,'#ff5c8f','#fff',12);g.restore();
 if(o){const q=pr(t,wd(3,7),wd(3,7)+.18);const z=lerp(2.6,1,eo(q));if(q>0){g.save();g.translate(560,1170);g.rotate(-.16);g.scale(z,z);g.globalAlpha=cl(q*2);rr(-340,-85,680,170,22);g.fillStyle='rgba(255,250,240,.94)';g.fill();g.lineWidth=16;g.strokeStyle='#d3264e';g.stroke();rr(-318,-63,636,126,14);g.lineWidth=5;g.stroke();text('ORIGINAL',0,6,118,'#d3264e');g.restore()}}}
function s_wow(t,l,d){const a=t<wd(4,2)-.1;if(a){rays(t,540,760,'#ff9dbd','#ffb9d0');tone(0,1250,W,H,'rgba(214,50,110,.4)');ado(t,{x:540,y:lerp(900,790,eb(pr(l,0,.3))),s:1.72,turn:.15,gx:0,brow:1.8,eye:1.25,ek:'star',mw:.8,hL:[-108,140],hR:[108,140],pL:'open',pR:'open',aL:-1.3,aR:-1.84,mouth:Math.max(.35,mouth('A',t))});speed(t,540,800,560);sfxText('100+ !!',800,300,140,.1,pr(l,.15,.4))}
 else adoMed(t,l,d,{hL:[-30,330],hR:[30,322],pL:'fist',pR:'fist',aL:-1.1,aR:-2,tilt:.07,brow:1,gy:.2})}
function s_offer(t,l,d){const q=eo(pr(t,wd(5,1)-.35,wd(5,1)+.1));saiMed(t,l,d,{hL:[lerp(-180,-235,q),lerp(600,330,q)],pL:'hold',aL:-1.2,mL:1,iL:handBottle(230,0,0),hR:[60,350],aR:3.3,pR:'open',smile:1.3,gx:-.4});const s=sTo(560,730,1.52,-235,330);sparks(t,s[0]+20,s[1]-60,190,9,'#fff',42)}
const sTo=(x,y,s,hx,hy)=>[x+hx*s,y+hy*s];
function s_spray(t,l,d){ // крупно: пшик
 rays(t,540,900,'#ffd7e6','#ffe6ef',22);tone(0,0,W,620,'rgba(255,120,165,.35)',-1);const p=pr(l,.25,.4)*(1-pr(l,.4,.55));g.save();g.translate(330,1330);g.rotate(-.06);bottle(0,p*8,720,0,0,10,1);g.restore();
 const e=l-.3;if(e>0)for(let i=0;i<46;i++){const a=-.32+rnd(i)*.62,v=eo(e/1.1)*(260+rnd(i+4)*520),x=440+Math.cos(a)*v,y=800+Math.sin(a)*v+e*30;g.globalAlpha=cl(1.3-e*.75);g.fillStyle=rg(x,y,30+e*60*rnd(i+8),'rgba(255,255,255,.95)','rgba(255,190,215,0)');g.beginPath();g.arc(x,y,30+e*60*rnd(i+8),0,7);g.fill()}g.globalAlpha=1;sparks(t,700,820,330,12,'#fff',50);sfxText('PSHHH',700,520,150,-.1,pr(l,.28,.45),'#58a8f0')}
function s_smell(t,l,d){ // нирвана
 g.fillStyle=lg(0,0,0,H,'#ffc3da','#ffe3ee','#fff2d9');g.fillRect(0,0,W,H);for(let i=0;i<9;i++){const x=rnd(i)*W,y=((rnd(i+3)-l*.06)%1+1)%1*H,r=70+rnd(i+6)*120;g.fillStyle=rg(x,y,r,'rgba(255,255,255,.75)','rgba(255,255,255,0)');g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 for(let i=0;i<12;i++){const x=rnd(i+20)*W,y=rnd(i+31)*H,r=(34+rnd(i)*40)*eb(pr(l,i*.03,i*.03+.3));g.save();g.translate(x,y);g.rotate(t*.3+i);for(let k=0;k<5;k++){g.rotate(1.2566);g.beginPath();g.ellipse(r*.62,0,r*.55,r*.36,0,0,7);fs(i%2?'#ff9fc0':'#fff6fa',4,'#e0688d')}g.beginPath();g.arc(0,0,r*.24,0,7);fs('#ffd84d',4,'#e0688d');g.restore()}
 const o=t>wd(6,1)-.12;const y=es(pr(l,0,.5));
 if(o){speed(t,540,820,620,'rgba(255,90,140,.8)',70)}
 ado(t,o?{x:500,y:760,s:1.66,turn:.1,gx:0,brow:1.4,eye:blink(t)*1.18,ek:'star',smile:1.4,hL:[-190,330],pL:'hold',aL:-1.4,iL:handBottle(170,0,0),hR:[185,250],pR:'thumb',aR:.05,mR:1,blush:1}:{x:520,y:760,s:1.66,turn:-.1,eye:0,ek:'peace',tilt:-.05+.03*Math.sin(t*2),brow:.8,hL:[lerp(-160,-50,y),lerp(420,222,y)],pL:'hold',aL:-.6,iL:handBottle(170,0,0),hR:[70+14*Math.sin(t*3),250],pR:'open',aR:-2.2,blush:1,mouth:mouth('A',t)*.25});
 petals(t,26);if(o){sfxText("GAP YO'Q!",560,330,150,-.07,pr(t,wd(6,1),wd(6,1)+.22));sparks(t,540,700,480,14,'#fff3a8',56)}}
function s_cosm(t,l,d){ // показ полки, затем манга-панели
 const T0=wd(7,4)-.12;if(t<T0){g.save();cam(lerp(1600,1835,es(l/(T0-(t-l)))),900,1.35);put(IN);g.restore();sai(t,{x:360,y:930,s:1.25,turn:.7,gx:.7,hR:[270,190],pR:'open',aR:-.7,mR:1,smile:1.3,brow:.6});sparks(t,760,800,380,12,'#fff',44);sfxText('KOSMETIKA',540,330,140,-.06,pr(t,wd(7,1),wd(7,1)+.2));return}
 rays(t,540,1700,'#ff9dbd','#ffb9d0');tone(0,1400,W,H,'rgba(255,255,255,.5)');rr(4,100,1072,1320,10);fs('#fff',10);const I=[[4,'POMADA','#ff8fae','#ffc2d2'],[5,'KREM','#8fc9f5','#cfe9ff'],[6,'TUSH','#b597f0','#e0d2ff'],[8,'UPA','#ffc06b','#ffe5b8']];
 const Q=[[[24,120],[620,120],[540,760],[24,760]],[[650,120],[1056,120],[1056,760],[570,760]],[[24,790],[500,790],[590,1400],[24,1400]],[[530,790],[1056,790],[1056,1400],[620,1400]]];
 I.forEach(([wi,nm,c1,c2],i)=>{const a=wd(7,wi)-.1,p=eo(pr(t,a,a+.18));if(p<=0)return;const q=Q[i],cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[2][1])/2;g.save();g.translate((i%2?1:-1)*(1-p)*700,0);P(c=>{q.forEach((v,j)=>j?c.lineTo(...v):c.moveTo(...v));c.closePath()});g.save();g.clip();g.save();g.translate(cx-540,cy-960);rays(t+i,540,960,c1,c2,14);g.restore();tone(q[3][0]-60,q[2][1]-200,q[2][0]+90,q[2][1]+10,'rgba(255,255,255,.55)');
  const m=es(pr(t,a+.1,a+.6)),b=cy+205,j=Math.sin(t*3+i)*6;if(i==0)lipstick(cx,b+j,470,'#d8264a',m,8);if(i==1)cream(cx-20,b-20+j,235,m,8,'#8fc0ee');if(i==2)mascara(cx-70,b+20+j,470,m,8);if(i==3)powder(cx,b-10+j,330,m,8);sparks(t+i,cx,cy,230,7,'#fff',40);g.restore();
  P(c=>{q.forEach((v,j)=>j?c.lineTo(...v):c.moveTo(...v));c.closePath()});fs(null,12);text(nm,cx,q[0][1]+80,78,'#fff',INK,24);g.restore()})}
function s_buy(t,l,d){const pay=t>wd(8,8)-.35;if(!pay){const h=t>wd(8,4)-.1;adoMed(t,l,d,h?{hL:[-60,320],pL:'hold',aL:-1.2,iL:handBottle(180,0,0),hR:[70,330],pR:'open',aR:-2.5,brow:.6}:{turn:lerp(.9,-.6,es(pr(l,.2,1.3))),gx:lerp(.9,-.8,es(pr(l,.2,1.3))),ek:'star',eye:blink(t)*1.15,brow:1.3,hL:[-60,300],hR:[60,300],pL:'fist',pR:'fist',aL:-1.2,aR:-1.9});if(!h)sparks(t,540,560,520,14,'#fff3a8',50);return}
 // деньги: общий с прилавком
 const k=eo(pr(t,wd(8,8)-.3,wd(8,8)+.15)),k2=es(pr(t,B(8)+.15,B(8)+.6));g.save();cam(600,960,1.0);put(INb);g.restore();const mx=lerp(440,640,k2);sai(t,{x:850,y:690,s:1.12,hL:[lerp(-150,(620-850)/1.12,es(pr(t,B(8)-.2,B(8)+.3))),lerp(520,(1010-690)/1.12,es(pr(t,B(8)-.2,B(8)+.3)))].map((v,i)=>v+(k2?[70,-20][i]*k2:0)),pL:'open',aL:-2.9,smile:1.3,brow:.8,ek:'happy',eye:k2>.3?0:1});g.save();g.translate(0,60);counter(1200);g.restore();
 const mo={front:()=>{if(k2<.05)money(24,18,1.15,.35)}};ado(t,{x:190,y:830,s:1.22,turn:1,gx:.8,hL:[-30,340],pL:'fist',aL:-.6,hR:[lerp(120,240,k),lerp(480,170,k)],pR:'hold',aR:-.35,mR:1,iR:{back:mo.front}});if(k2>=.05)money(lerp(500,700,k2),lerp(1050,1030,k2),1.3,.35);sfxText('RAHMAT!',720,330,120,.06,pr(t,wd(9,0),wd(9,0)+.2))}
function s_pack(t,l,d,t0){ // упаковка
 const dr=pr(l,.35,1.0),give=eo(pr(t,wd(9,1)-.2,wd(9,1)+.35));g.save();cam(560,900,1.08);put(INb);g.restore();const by=1330;const bx=lerp(400,300,give),bh=lerp(430,490,give);
 const hx=lerp(bx+20,bx+20,dr),hy=lerp(700,by-bh*.62,dr*dr*(3-2*dr));
 const s=1.3,X=690,Y=640;sai(t,{x:X,y:Y,s,turn:-.4,gx:-.7,gy:give<.1?.9:0,eye:give>.5?blink(t,1):.75,smile:1.4,brow:.5,hL:dr<1?[(hx-40-X)/s,(hy-130-Y)/s]:[lerp(hx-40-X,bx+bh*.3-X,give)/s,lerp(hy-130-Y,by-bh*.75-Y,give)/s],pL:dr<1?'hold':'open',aL:dr<1?-.2:2.6,hR:[lerp(60,170,give),lerp(360,320,give)],pR:'open',aR:lerp(-2.6,-1.2,give),mR:1});
 g.save();g.translate(0,80);counter(1200);g.restore();bag(bx,by,bh,8,1);if(dr<1){g.save();g.translate(hx,hy);g.rotate(Math.sin(l*6)*.06);bottle(0,40,250,0,0,7,1);g.restore()}bag(bx,by,bh,8,2);
 if(dr>=1)sparks(t,bx,by-bh*.6,250,11,'#fff6c0',56);sfxText('SHIRR',250,560,110,-.15,pr(l,.75,.9)*(give>.3?0:1),'#58a8f0')}
function s_exit(t,l,d){const k=pr(l,0,d);g.save();cam(540,1010,lerp(1.42,1.1,es(k)));put(ST);const w=l*7.5,s=lerp(.5,.66,k);ado(t,{x:lerp(540,430,es(k)),y:lerp(1500,1580,k)-1395*s,s,full:1,walk:w,turn:-.2,gx:0,eye:0,ek:'happy',hL:[-130+Math.sin(w)*60,600],pL:'fist',hR:[150,570],pR:'fist',iR:bagItem(270),aR:1.5,wind:14});g.restore();petals(t,26);sfxText('♪',760,620,170,.2+.1*Math.sin(t*6),pr(l,.2,.4),'#ffb52e');const f=1-pr(l,0,.3);if(f>0){g.fillStyle=`rgba(255,250,230,${f})`;g.fillRect(0,0,W,H)}}
function s_final(t,l,d){const c=es(pr(t,wd(10,3)-.25,wd(10,3)+.05));g.save();cam(540,900,1.12+.03*l);put(ST);g.restore();sparks(t,540,470,430,12,'#fff6c8',44);
 ado(t,{x:430,y:1000,s:1.32,turn:lerp(.95,.1,c),gx:lerp(.9,0,c),gy:lerp(-.6,0,c),brow:1,smile:1.4,eye:blink(t,.4)*1.1,ek:'star',blush:.9,hL:[-150,250],pL:'fist',aL:-1.5,iL:bagItem(290),hR:c<.5?[70,330]:[220,20],pR:c<.5?'open':'open',aR:c<.5?-2.4:-1.0-.25*Math.sin(t*9),wind:16});petals(t,30);sfxText('TOPDIM!',770,860,124,.1,pr(t,wd(10,2),wd(10,2)+.2)*(1-pr(t,wd(10,3)-.1,wd(10,3))))}
const CT=window.CONTACT||{}; // телефон и Instagram лежат в contact.js (не в git)
function camIcon(x,y,r){rr(x-r,y-r,2*r,2*r,r*.55);fs(null,9,'#fff');g.beginPath();g.arc(x,y,r*.48,0,7);fs(null,9,'#fff');g.beginPath();g.arc(x+r*.56,y-r*.56,r*.13,0,7);fs('#fff',0)}
function phoneIcon(x,y,r){g.save();g.translate(x,y);g.rotate(-.75);line([-r*.72,r*.05,0,-r*.75,r*.72,r*.05],r*.42,'#fff');line([-r*.72,r*.05,-r*.72,r*.22],r*.66,'#fff');line([r*.72,r*.05,r*.72,r*.22],r*.66,'#fff');g.restore()}
function pill(s,y,h,size,p,fill,icon){const k=eb(p);if(k<=.01||!s)return;g.save();g.translate(540,y);g.scale(k,k);g.font=F(size);const tw=g.measureText(s).width,w=tw+h*1.35;rr(-w/2,-h/2,w,h,h/2);fs(fill,8,'#fff');icon(-w/2+h*.56,0,h*.25);text(s,h*.32,4,size,'#fff',INK,size*.2);g.restore()}
function s_end(t,l){rays(t,540,620,'#ff9dbd','#ffb3cc',20);const Y=1175;
 g.save();g.beginPath();g.rect(0,0,W,Y+30);g.clip();ado(t,{x:270,y:835,s:1.08,turn:.4,gx:.2,ek:'happy',eye:t%2.2<.7?0:1,smile:1.4,hL:[-95,330],pL:'fist',iL:bagItem(240),aL:-1.4,hR:[60,240],pR:'thumb',mR:1,aR:0,blush:.9});sai(t,{x:790,y:800,s:1.04,turn:-.4,gx:-.2,smile:1.4,hR:[190,170],pR:'open',aR:-1.1,hL:[-40,340],pL:'open',aL:-.3,brow:.6});g.restore();
 P(c=>c.rect(-10,Y,W+20,H-Y+20));fs(lg(0,Y,0,H,'#8d2f55','#4e1433'),8);line([0,Y+20,W,Y+20],7,'#e4b650');
 bottle(60,Y,150,1,1,6);bottle(1020,Y,150,4,3,6);
 const p=eb(pr(l,.05,.4));g.save();g.translate(540,330);g.scale(p,p);rr(-490,-150,980,300,44);fs(lg(0,-150,0,150,'#5e1b3e','#36102a'),12);rr(-468,-128,936,256,30);fs(null,7,'#e4b650');signText(0,8,124+2*Math.sin(t*5));g.restore();sparks(t,540,330,480,16,'#fff3b0',60);petals(t,18);
 const a=A(11)+.2,q=k=>pr(t,a+k,a+k+.25),pop=(s,y,z,c,k)=>{const e=eb(k);if(e<=0)return;g.save();g.translate(540,y);g.scale(e,e);text(s,0,0,z,c,INK,z*.3);g.restore()};
 pop('ORIGINAL ATIRLAR · KOSMETIKA',1258,50,'#fff',q(-.05));pop('ALOQA UCHUN:',1330,44,'#ffe9a8',q(.3));
 pill(CT.phone,1425,116,74,q(.4),lg(0,-58,0,58,'#4fcf92','#239a62'),phoneIcon);
 pill(CT.insta,1562,116,70,q(.8),lg(-380,0,380,0,'#8a4be0','#e8407f','#ff9a4a'),camIcon);
 pop('SIZNI KUTAMIZ!',1690,76,'#ffd84d',pr(t,wd(11,6)-.05,wd(11,6)+.2))}

/* ---------- монтаж ---------- */
const SH=[[0,s_hook],[B(0)+.12,s_walk],[A(1)-.45,s_greet],[A(2)-.15,s_ado1],[A(3)-.12,s_sai1],[wd(3,1)-.12,s_brands],[A(4)-.18,s_wow],[A(5)-.15,s_offer],[B(5)+.2,s_spray],[A(6)-.75,s_smell],[A(7)-.2,s_cosm],[A(8)-.25,s_buy],[LINES[9].w[0][2]+.2,s_pack],[B(9)+.15,s_exit],[A(10)-.15,s_final],[A(11)-.2,s_end],[TOTAL+1,null]];
window.SHOTS=SH.map(s=>s[0]);const NOCAP=new Set([s_end]);
function wipe(p){ // диагональная манга-шторка: p 0..1..2
 const x=lerp(-1700,1700,p/2);g.save();g.translate(540+x,960);g.transform(1,0,-.35,1,0,0);g.fillStyle=INK;g.fillRect(-900,-1000,1800,2000);g.fillStyle='#ff86ab';g.fillRect(-860,-1000,1720,2000);g.fillStyle='#fff';g.fillRect(-900,-1000,26,2000);g.fillRect(874,-1000,26,2000);g.restore()}
const WIPES=new Set([10,15]);
window.renderAt=t=>{g=G0;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(0,0,W,H);let i=0;while(i<SH.length-2&&t>=SH[i+1][0])i++;const [a,f]=SH[i],b=SH[i+1][0],l=t-a;
 g.save();const pu=1+.035*Math.pow(1-cl(l/.22),2);cam(540,960,pu);f(t,l,b-a);g.restore();
 if(!NOCAP.has(f)){caption(t,f==s_cosm&&t>wd(7,4)-.12?1500:1490)}
 for(const w of WIPES){const c=SH[w][0],q=(t-c)/.24+1;if(q>0&&q<2)wipe(q)}
 if(![1,2,10,13,15].includes(i)&&l<.07){g.fillStyle=`rgba(255,255,255,${.55*(1-l/.07)})`;g.fillRect(0,0,W,H)}
 g.fillStyle=(()=>{const G=g.createRadialGradient(540,900,700,540,960,1300);G.addColorStop(0,'rgba(60,0,50,0)');G.addColorStop(1,'rgba(60,0,50,.28)');return G})();g.fillRect(0,0,W,H)};
document.fonts.load('40px Russo').then(()=>{const k=Math.max(.6,K*1.3);IN=mk(2250,1920,k,interior);INb=blur(IN,7);ST=mk(1080,1920,k*1.2,street);window.ready=true;renderAt(0)});
