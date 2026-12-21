// «Вольт» — 2D comic-style vector puppets (Canvas 2D). logical 1080x1920
const Q=new URLSearchParams(location.search);const W=+(Q.get('w')||540),H=Math.round(W*16/9),FS=W/1080;
const cv=document.getElementById('o');cv.width=W;cv.height=H;const c=cv.getContext('2d');const g2=c;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,pr=(t,a,b)=>cl((t-a)/(b-a),0,1);
const eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,eout=x=>1-Math.pow(1-x,3),ein=x=>x*x*x;
const eback=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const hs=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const INK='#151820',TOTAL=92;let T=0,CAM={x:540,y:960,z:1};
function shade(hex,k){if(hex[0]!='#')return hex;const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=k<0?0:255,a=Math.abs(k);r=Math.round(r+(f-r)*a);g=Math.round(g+(f-g)*a);b=Math.round(b+(f-b)*a);return `rgb(${r},${g},${b})`}
const ln=(a,b,x,y)=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
function fillInk(col,lw=7){c.fillStyle=col;c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}
function circ(x,y,r,col,lw=7){c.beginPath();c.arc(x,y,r,0,7);if(col)fillInk(col,lw)}
function rr(x,y,w,h,r,col,lw=7){c.beginPath();c.roundRect(x,y,w,h,r);if(col)fillInk(col,lw)}
function ell(x,y,rx,ry,rot,col,lw=7){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,7);if(col)fillInk(col,lw)}
function poly(pts,col,lw=7){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(col)fillInk(col,lw)}
function limb(x1,y1,x2,y2,r,col){c.lineCap='round';c.strokeStyle=INK;c.lineWidth=2*r+13;ln(x1,y1,x2,y2);c.strokeStyle=col;c.lineWidth=2*r;ln(x1,y1,x2,y2);
 const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L*r*.5,ny=dx/L*r*.5;c.strokeStyle=shade(col,-.2);c.lineWidth=r*.6;ln(x1+nx,y1+ny,x2+nx,y2+ny);
 c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=r*.3;ln(x1-nx*1.1,y1-ny*1.1,x2-nx*1.1,y2-ny*1.1)}
function ik(bx,by,tx,ty,l1,l2,sg){const dx=tx-bx,dy=ty-by;let d=cl(Math.hypot(dx,dy),Math.abs(l1-l2)+1,l1+l2-.5);const th=Math.atan2(dx,dy),al=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));const a1=th+sg*al;const ex=bx+Math.sin(a1)*l1,ey=by+Math.cos(a1)*l1;return [a1,Math.atan2(tx-ex,ty-ey)]}
function bolt(s,col,lw=6){poly([[-.2,-1],[.45,-1],[.1,-.2],[.5,-.2],[-.35,1.05],[-.05,.15],[-.45,.15]].map(p=>[p[0]*s,p[1]*s]),col,lw)}

// ---------- styles ----------
const SK='#f2c29b';
const ST={
 hero:{kind:'hero',skin:SK,hair:'#5a3a22',shirt:'#f4f2ea',pants:'#8b919c',shoe:'#e8483b'},
 thief:{kind:'thief',skin:'#e7b48c',shirt:'#2b2d3a',pants:'#3d4f7a',shoe:'#22242c',glove:'#2b2d3a'},
 boss:{kind:'boss',skin:'#e3a982',shirt:'#2a3550',pants:'#2a3550',shoe:'#1a1a1a'},
 gang:{kind:'gang',skin:'#d9a07a',shirt:'#6b3d22',pants:'#30343d',shoe:'#1a1a1a',band:'#d23a3a'},
 gang2:{kind:'gang',skin:'#f0c4a0',shirt:'#3c3f48',pants:'#4a3426',shoe:'#1a1a1a',band:'#2f8fd6'},
 lady:{kind:'lady',skin:'#f3c7a6',hair:'#8a4b2a',shirt:'#9b5bd6',pants:'#4b3a6a',shoe:'#8a2b4a'},
};
function suit(t){return {helm:eback(pr(t,4.96,5.22)),gog:eback(pr(t,5.68,5.9)),glove:t>=7.92,bat:t>=31.45,boots:t>=46.43,shield:t>=53.6,jet:t>=72.52,
 ar1:t>=73.3,ar2:t>=73.62,ar3:t>=73.94,ar4:t>=74.26}}
function blink(seed){const ph=(T+seed*1.7)%3.3;return ph<.13?1-Math.abs(ph-.065)/.065:0}

// ---------- head ----------
function eye(x,y,rx,ry,lk,bl,col,wide){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();
 c.save();c.clip();const ix=x+lk[0]*rx*.4,iy=y+lk[1]*ry*.35;const ir=wide?ry*.42:ry*.62;circ(ix,iy,ir,null);c.fillStyle=col;c.fill();circ(ix,iy,ir*.55,null);c.fillStyle='#111';c.fill();
 circ(ix-ir*.35,iy-ir*.4,ir*.3,null);c.fillStyle='#fff';c.fill();
 if(bl>0){c.fillStyle=SK;c.fillRect(x-rx-2,y-ry-2,rx*2+4,(ry*2+4)*bl)}c.restore();
 if(bl>.5){c.lineWidth=5;ln(x-rx,y+ry*(2*bl-1),x+rx,y+ry*(2*bl-1))}}
function face(p,S,skin){const lk=p.look||[.3,0],bl=p.eyes=='closed'?1:blink(p.seed||0),ec=S.kind=='hero'?'#6b3d1f':S.kind=='boss'?'#4a5a2a':'#3a4a6a';
 if(p.eyes=='x'){c.lineWidth=6;c.strokeStyle=INK;for(const ex of [16,52]){ln(ex-11,-20,ex+11,2);ln(ex+11,-20,ex-11,2)}}
 else{const wide=p.eyes=='wide';const ry=wide?24:20;eye(14,-8,14,ry,lk,bl,ec,wide);eye(50,-8,15,ry+1,lk,bl,ec,wide)}
 // brows
 c.lineWidth=7;c.lineCap='round';c.strokeStyle=S.kind=='boss'?'#555':INK;const b=p.brow||'n';
 const by=p.eyes=='wide'?-44:-38;
 if(b=='angry'){ln(0,by-8,26,by+4);ln(38,by+4,66,by-10)}else if(b=='worry'){ln(0,by+2,26,by-8);ln(38,by-8,66,by+2)}else if(b=='up'){ln(0,by-6,26,by-12);ln(38,by-12,66,by-6)}else{ln(0,by-2,26,by-6);ln(38,by-6,66,by-2)}
 if(S.kind=='boss'){c.lineWidth=12;c.strokeStyle='#666';ln(-2,by-2,28,by+4);ln(36,by+4,68,by-4)}
 // nose
 c.lineWidth=5;c.strokeStyle=shade(skin,-.35);c.beginPath();c.arc(72,12,9,-1.2,1.6);c.stroke();
 // mouth
 const m=p.mouth||'smile',mx=40,my=40;c.strokeStyle=INK;c.lineWidth=6;
 if(m=='smile'){c.beginPath();c.arc(mx,my-10,18,.3,2.7);c.stroke()}
 else if(m=='grin'){c.beginPath();c.moveTo(mx-24,my-6);c.quadraticCurveTo(mx,my+34,mx+26,my-8);c.closePath();fillInk('#5a1e1e',5);c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-26,my-8,54,10);c.restore()}
 else if(m=='open'||m=='pant'||m=='o'){const r=m=='open'?[16,20]:m=='pant'?[13,17]:[9,10];ell(mx,my+2,r[0],r[1],0,'#5a1e1e',5);if(m!='o'){c.save();ell(mx,my+2,r[0],r[1],0,null);c.clip();ell(mx+2,my+r[1],r[0]*.8,r[1]*.6,0,'#e5626a',0);c.restore()}}
 else if(m=='grit'){rr(mx-22,my-8,44,20,6,'#fff',5);c.lineWidth=3;for(let i=-1;i<=1;i++)ln(mx+i*11,my-8,mx+i*11,my+12)}
 else if(m=='frown'){c.beginPath();c.arc(mx,my+16,16,-2.6,-.5);c.stroke()}
 else if(m=='smirk'){c.beginPath();c.moveTo(mx-16,my);c.quadraticCurveTo(mx+4,my+10,mx+22,my-8);c.stroke()}
 if(S.kind=='boss'){c.fillStyle='#555';c.beginPath();c.ellipse(mx+4,my-14,26,9,0,0,7);c.fill()}}
function head(C,ang,S,p){const t=S.t||0;c.save();c.translate(C[0],C[1]);c.rotate(ang);const sk=S.skin;
 if(S.kind=='lady'){circ(-50,-50,34,S.hair)}
 circ(0,0,82,sk);circ(-14,8,16,shade(sk,-.08),5);
 c.save();c.beginPath();c.arc(0,0,82,0,7);c.clip();c.fillStyle=shade(sk,-.12);c.beginPath();c.arc(-40,10,82,0,7);c.fill();c.restore();
 c.beginPath();c.arc(0,0,82,0,7);c.lineWidth=7;c.strokeStyle=INK;c.stroke();
 if(S.kind=='hero'){const su=suit(t);
  // spiky hair
  const hair=(full)=>{c.beginPath();c.moveTo(-84,0);const n=full?7:5;for(let i=0;i<=n;i++){const a=Math.PI*(1.05+.9*i/n),r=i%2?84:full?112:96;c.lineTo(Math.cos(a)*r,Math.sin(a)*r-6)}c.lineTo(60,-40);c.quadraticCurveTo(0,-60,-84,0);fillInk(S.hair,6)};
  if(su.helm<1)hair(true);else{c.beginPath();c.moveTo(-82,-5);c.lineTo(-90,20);c.lineTo(-70,12);c.lineTo(-78,38);c.lineTo(-56,22);c.closePath();fillInk(S.hair,5)}
  face(p,S,sk);
  if(su.helm>0){c.save();c.translate(0,-320*(1-su.helm));
   c.beginPath();c.arc(0,-4,94,Math.PI*1.0,Math.PI*2.02);c.quadraticCurveTo(80,-6,96,4);c.lineTo(-96,4);c.closePath();fillInk(su.ar1?'#f2f4f8':'#26c2e6');
   c.save();c.clip();c.fillStyle=su.ar1?'#ff8a1f':'#1b8fb5';c.fillRect(-10,-110,22,120);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(-30,-70,40,14,-.4,0,7);c.fill();c.restore();
   c.fillStyle=INK;for(const vx of [-58,-30,30]){c.beginPath();c.roundRect(vx-7,-78+Math.abs(vx)*.25,14,30,7);c.fill()}
   c.lineWidth=5;c.strokeStyle='#333';ln(-40,6,18,74);
   if(su.ar1){c.fillStyle='rgba(120,230,255,.9)';c.beginPath();c.arc(-60,-28,9,0,7);c.fill()}
   c.restore()}
  if(su.gog>0){c.save();c.translate(0,-240*(1-su.gog));c.lineWidth=12;c.strokeStyle='#2a2a2a';c.beginPath();c.arc(0,-4,94,Math.PI*1.18,Math.PI*1.86);c.stroke();
   c.translate(46,-80);c.rotate(.5);rr(-40,-18,80,36,16,'#ff8a1f',6);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-12,-6,18,6,0,0,7);c.fill();c.restore()}
 } else {
  face(p,S,sk);
  if(S.kind=='thief'){c.beginPath();c.arc(0,-6,90,Math.PI*1.02,Math.PI*1.98);c.closePath();fillInk('#34363f');rr(-92,-22,184,26,10,'#4a4d58',6);circ(0,-98,18,'#4a4d58',6);
   c.save();c.beginPath();c.moveTo(-2,-30);c.lineTo(76,-34);c.lineTo(78,10);c.lineTo(-4,14);c.closePath();c.fillStyle='rgba(20,20,26,.92)';c.fill();c.restore();
   eye(14,-8,13,15,p.look||[.3,0],0,'#3a4a6a',p.eyes=='wide');eye(50,-8,14,16,p.look||[.3,0],0,'#3a4a6a',p.eyes=='wide');if(p.eyes=='x'){c.lineWidth=6;for(const ex of [16,52]){ln(ex-11,-20,ex+11,2);ln(ex+11,-20,ex-11,2)}}
   c.fillStyle='rgba(60,40,30,.3)';for(let i=0;i<14;i++){c.beginPath();c.arc(20+hs(i)*50,40+hs(i+9)*30,2,0,7);c.fill()}}
  if(S.kind=='boss'){c.beginPath();c.arc(-6,10,84,Math.PI*.8,Math.PI*1.25);c.lineWidth=16;c.strokeStyle='#888';c.stroke()}
  if(S.kind=='gang'){c.beginPath();c.arc(0,-8,88,Math.PI*1.0,Math.PI*2);c.closePath();fillInk(S.band);c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.arc(-60+i*28,-40-Math.sin(i)*10,4,0,7);c.fill()}
   poly([[-86,-10],[-120,10],[-112,-24]],S.band,5)}
  if(S.kind=='lady'){c.beginPath();c.arc(0,-6,86,Math.PI*.95,Math.PI*1.9);c.quadraticCurveTo(20,-40,-80,20);fillInk(S.hair,6)}
  if(S.kind=='civ'){c.beginPath();c.arc(0,-6,86,Math.PI*1.0,Math.PI*1.95);c.quadraticCurveTo(10,-50,-84,0);fillInk(S.hair||'#3a2a1a',6)}
 }
 c.restore()}

// ---------- body parts ----------
function shoe(a,sa,S,p){c.save();c.translate(a[0],a[1]);c.rotate(-sa*.6);const t=S.t||0;
 if(S.kind=='hero'&&suit(t).boots){const sp=p.spring||0;if(sp>0){c.strokeStyle='#bbb';c.lineWidth=6;c.beginPath();for(let i=0;i<=8;i++){c.lineTo(10+(i%2?-14:14),30+i*sp*7)}c.stroke();rr(-10,26+sp*56,44,10,4,'#444',4)}
  rr(-26,-30,72,62,16,suit(t).ar3?'#f2f4f8':'#3a3f4a');rr(-26,18,74,16,6,'#ff8a1f',6);c.fillStyle='rgba(120,220,255,.8)';c.beginPath();c.arc(8,-4,7,0,7);c.fill()}
 else{rr(-24,-10,66,34,15,S.shoe,6);if(S.kind=='hero'){c.fillStyle='#fff';c.fillRect(-20,14,58,6);c.lineWidth=4;c.strokeStyle='#fff';ln(4,-4,20,-4)}}
 c.restore()}
function leg(h,k,a,sa,S,p,front){const t=S.t||0,su=S.kind=='hero'?suit(t):null;let col=su&&su.ar3?'#e9ecf2':S.pants;if(!front)col=shade(col,-.12);
 limb(h[0],h[1],k[0],k[1],31,col);limb(k[0],k[1],a[0],a[1],27,col);
 if(su&&su.ar3){circ(k[0],k[1],22,'#ff8a1f',6);c.lineWidth=5;c.strokeStyle='#ff8a1f';ln((k[0]+a[0])/2,(k[1]+a[1])/2-10,(k[0]+a[0])/2,(k[1]+a[1])/2+20)}
 shoe(a,sa,S,p)}
function arm(sh,el,hd,fa,S,p,front){const t=S.t||0,su=S.kind=='hero'?suit(t):null;const ar=su&&su.ar4;
 let up=S.kind=='hero'?(ar?'#e9ecf2':S.skin):S.shirt,lo=S.kind=='hero'?(ar?'#e9ecf2':S.skin):(S.kind=='lady'?S.skin:S.shirt);if(!front){up=shade(up,-.12);lo=shade(lo,-.12)}
 limb(sh[0],sh[1],el[0],el[1],25,up);limb(el[0],el[1],hd[0],hd[1],23,lo);
 if(S.kind=='hero'&&!ar){circ(sh[0],sh[1]+4,30,front?S.shirt:shade(S.shirt,-.12),6)}
 if(ar){circ(sh[0],sh[1],32,'#f2f4f8');c.lineWidth=8;c.strokeStyle='#ff8a1f';c.beginPath();c.arc(sh[0],sh[1],20,3.6,5.8);c.stroke()}
 let gc=S.kind=='hero'?(su.glove?'#ff7fb6':S.skin):(S.glove||S.skin);if(!front)gc=shade(gc,-.1);
 const cx=lerp(el[0],hd[0],.78),cy=lerp(el[1],hd[1],.78);
 if(S.kind=='hero'&&su.glove){limb(cx,cy,hd[0],hd[1],22,gc)}
 if(S.kind=='hero'&&(su.bat||ar)){c.save();c.translate(lerp(el[0],hd[0],.55),lerp(el[1],hd[1],.55));c.rotate(-fa);rr(-22,-18,44,36,8,ar?'#ff8a1f':'#2f6fe0',5);c.fillStyle=`rgba(255,${180+60*Math.sin(T*20)},60,1)`;c.fillRect(-14,-6,28,12);c.restore();
  c.lineWidth=7;c.strokeStyle='#ff9b2f';ln(lerp(el[0],hd[0],.86)-10,lerp(el[1],hd[1],.86),lerp(el[0],hd[0],.86)+10,lerp(el[1],hd[1],.86))}
 if(S.kind=='hero'&&su.shield&&front&&!(p.noShield)){c.save();c.translate(lerp(el[0],hd[0],.42),lerp(el[1],hd[1],.42));c.rotate(-fa);c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;c.lineTo(Math.cos(a)*24,Math.sin(a)*24)}c.closePath();fillInk('#2bd8ff',5);circ(0,0,8,'#fff',3);c.restore()}
 circ(hd[0],hd[1],25,gc);circ(hd[0]+14,hd[1]-10,10,gc,5);
 if(p.hold&&front)p.hold(hd,fa)}
function torso(hp,sh,L,S,p){const t=S.t||0,su=S.kind=='hero'?suit(t):null;const cx=Math.cos(L),sy=Math.sin(L);
 const pts=[[hp[0]-56*cx,hp[1]-56*sy],[hp[0]+56*cx,hp[1]+56*sy],[sh[0]+72*cx,sh[1]+72*sy],[sh[0]-72*cx,sh[1]-72*sy]];
 poly(pts,S.shirt);c.save();poly(pts,null);c.clip();c.fillStyle=shade(S.shirt,-.15);c.beginPath();c.moveTo(pts[0][0],pts[0][1]);c.lineTo(pts[0][0]+30*cx,pts[0][1]+30*sy);c.lineTo(pts[3][0]+30*cx,pts[3][1]+30*sy);c.lineTo(pts[3][0],pts[3][1]);c.fill();c.restore();poly(pts,null);c.lineWidth=7;c.strokeStyle=INK;c.stroke();
 const mx=(hp[0]+sh[0])/2,my=(hp[1]+sh[1])/2;
 c.save();c.translate(mx,my);c.rotate(L);
 if(S.kind=='hero'){if(su.ar1){rr(-58,-80,116,150,30,'#f2f4f8');c.lineWidth=8;c.strokeStyle='#ff8a1f';ln(-40,40,40,40);circ(0,-18,30,'#20262f',6);c.shadowColor='#4fe3ff';c.shadowBlur=30;bolt(26,'#ffd23f',4);c.shadowBlur=0}
  else{c.save();c.rotate(.08);bolt(46,'#ff8a1f',5);c.restore()}}
 if(S.kind=='thief'){rr(-30,10,60,40,12,shade(S.shirt,.1),5);c.lineWidth=5;c.strokeStyle='#777';ln(-14,-80,-18,-30);ln(14,-80,18,-30)}
 if(S.kind=='boss'){poly([[-16,-86],[0,-60],[16,-86]],'#fff',4);poly([[-7,-70],[7,-70],[10,0],[0,14],[-10,0]],'#d23a3a',4)}
 if(S.kind=='gang'){c.lineWidth=5;c.strokeStyle=INK;ln(-10,-86,8,40);circ(20,-30,6,'#ccc',3);circ(24,0,6,'#ccc',3)}
 c.restore()}
function jetpack(sh,hp,L,on){const bx=lerp(hp[0],sh[0],.55)-70*Math.cos(L),by=lerp(hp[1],sh[1],.55)-70*Math.sin(L);c.save();c.translate(bx,by);c.rotate(L);
 for(const ox of [-22,22]){rr(ox-22,-80,44,150,20,'#d9dde5');rr(ox-16,60,32,26,6,'#555',5);c.fillStyle='#ff8a1f';c.fillRect(ox-22,-40,44,12)}
 if(on>0){for(const ox of [-22,22]){const fl=(110+40*Math.sin(T*47+ox))*on;const g=c.createLinearGradient(0,86,0,86+fl);g.addColorStop(0,'#fff');g.addColorStop(.3,'#7fe8ff');g.addColorStop(1,'rgba(40,120,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(ox-16,86);c.quadraticCurveTo(ox,86+fl*1.4,ox+16,86);c.fill()}}
 c.restore()}
function person(p,S){const f=p.f||1,s=p.s||1;c.save();c.translate(p.x,p.y);if(p.rot)c.rotate(p.rot);const sq=p.sq||0;c.scale(f*s*(1+sq),s*(1-sq));
 const L=p.lean||0;const lB=p.lB||0,lF=p.lF||0,kB=p.kB||0,kF=p.kF||0;
 const legY=(l,k)=>115*Math.cos(l)+110*Math.cos(l-k);
 const hy=p.hipY!=null?p.hipY:-(Math.max(legY(lB,kB),legY(lF,kF))+26)-(p.dy||0);const hp=[0,hy];
 let sB=[lB,lB-kB],sF=[lF,lF-kF];if(p.footB)sB=ik(0,hy,p.footB[0],p.footB[1],115,110,1);if(p.footF)sF=ik(0,hy,p.footF[0],p.footF[1],115,110,1);
 const sh=[Math.sin(L)*175,hy-Math.cos(L)*175];
 let aB=[p.aB||0,(p.aB||0)+(p.eB||0)],aF=[p.aF||0,(p.aF||0)+(p.eF||0)];
 const shB=[sh[0]-14*Math.cos(L),sh[1]-14*Math.sin(L)+14],shF=[sh[0]+6*Math.cos(L),sh[1]+6*Math.sin(L)+14];
 if(p.handB)aB=ik(shB[0],shB[1],p.handB[0],p.handB[1],100,95,-1);if(p.handF)aF=ik(shF[0],shF[1],p.handF[0],p.handF[1],100,95,-1);
 const P=(o,a,l)=>[o[0]+Math.sin(a)*l,o[1]+Math.cos(a)*l];
 const kB_=P(hp,sB[0],115),aBk=P(kB_,sB[1],110),kF_=P(hp,sF[0],115),aFk=P(kF_,sF[1],110);
 const eB=P(shB,aB[0],100),hB=P(eB,aB[1],95),eF=P(shF,aF[0],100),hF=P(eF,aF[1],95);
 const hd=p.hd||0;const C=[sh[0]+Math.sin(L+hd*.3)*100,sh[1]-Math.cos(L+hd*.3)*100];
 const su=S.kind=='hero'?suit(S.t||0):null;
 if(su&&su.jet)jetpack(sh,hp,L,p.flame||0);
 arm(shB,eB,hB,aB[1],S,p,0);leg(hp,kB_,aBk,sB[1],S,p,0);leg(hp,kF_,aFk,sF[1],S,p,1);
 circ(0,hy,55,S.kind=='hero'&&su.ar3?'#e9ecf2':S.pants);
 limb(sh[0],sh[1],C[0],C[1]-40,16,S.skin);
 torso(hp,sh,L,S,p);head(C,L+hd,S,p);arm(shF,eF,hF,aF[1],S,p,1);
 c.restore();const w=q=>[p.x+f*s*q[0],p.y+s*q[1]];return {hand:w(hF),handB:w(hB),head:w(C),chest:w([(hp[0]+sh[0])/2,(hp[1]+sh[1])/2]),foot:w(aFk),hip:w(hp)}}

// ---------- poses ----------
function run(ph,amp=1){const s=Math.sin(ph),c2=Math.cos(ph);return {lF:.75*s*amp,kF:(.3+.9*Math.max(0,-c2))*amp+.2,lB:-.75*s*amp,kB:(.3+.9*Math.max(0,c2))*amp+.2,aF:-.9*s*amp,eF:1.5,aB:.9*s*amp,eB:1.5,lean:.22*amp,dy:Math.abs(c2)*22*amp}}
function stand(t,seed=0){const b=Math.sin(t*2.2+seed)*.03;return {lF:.08,lB:-.06,kF:.04,kB:.02,aF:.12+b,eF:.25,aB:-.1-b,eB:.3,lean:b*.5,hd:b}}

// ---------- vehicles & props ----------
function wheel(x,y,r,wa,fold,col='#2a2d36'){const ry=r*(1-.86*fold);c.beginPath();c.ellipse(x,y,r,ry,0,0,7);c.lineWidth=26;c.strokeStyle=INK;c.stroke();c.lineWidth=16;c.strokeStyle=col;c.stroke();
 c.lineWidth=4;c.strokeStyle='#9aa3b0';for(let i=0;i<6;i++){const a=wa+i*Math.PI/3;ln(x,y,x+Math.cos(a)*r*.86,y+Math.sin(a)*ry*.86)}circ(x,y,9,'#9aa3b0',4)}
function tube(pts,col,w=10){c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w+12;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function rotor(x,y,k,sp){if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);tube([[0,0],[0,-26]],'#555',8);c.fillStyle='rgba(200,235,255,.45)';c.beginPath();c.ellipse(0,-30,80,13,0,0,7);c.fill();c.lineWidth=3;c.strokeStyle='rgba(40,50,60,.6)';c.stroke();
 const a=Math.cos(T*sp);c.lineWidth=9;c.strokeStyle=INK;ln(-78*a,-30,78*a,-30);circ(0,-30,9,'#ff8a1f',4);c.restore()}
function bike(x,y,s,f,o){c.save();c.translate(x,y);c.scale(f*s,s);if(o.tilt)c.rotate(o.tilt);const wa=o.wa||0,fold=o.fold||0,col='#2c7be5';
 if(o.crumple){c.rotate(.15);wheel(-110,-60,72,0,.35);tube([[-110,-60],[-10,-120],[30,-60],[70,-190],[118,-50]],col);tube([[-10,-120],[-40,-200],[60,-170]],col);wheel(118,-50,72,1,.5);c.restore();return}
 const fy=-fold*34;
 if(o.rot)for(const rx of [-105,105])rotor(rx,-226,o.rot,40);
 wheel(-118,-72+fy,72,wa,fold);
 tube([[-118,-72+fy],[0,-95],[78,-215],[118,-72+fy]],col);tube([[0,-95],[-30,-215]],col);tube([[-30,-205],[78,-215]],col);tube([[-118,-72+fy],[-30,-205]],col,8);
 tube([[78,-215],[84,-262]],'#555',8);tube([[66,-262],[106,-262]],'#333',10);ell(-38,-226,36,11,0,'#222',5);
 circ(0,-95,18,'#777',5);const pa=o.pa||0;c.lineWidth=7;c.strokeStyle=INK;ln(0,-95,Math.cos(pa)*36,-95+Math.sin(pa)*36);
 if(o.drill>0){c.save();c.translate(-160,-150+fy*.5);c.scale(o.drill,o.drill);c.rotate(-.2+(o.vib||0)*Math.sin(T*90)*.05);rr(-56,-22,96,42,14,'#ffc21f');rr(-20,14,28,50,8,'#2a2a2a',6);tube([[40,0],[66,8]],'#888',8);c.fillStyle=INK;c.fillRect(-40,-10,30,8);c.restore()}
 if(o.bat>0){c.save();c.translate(20,-180);c.scale(o.bat,o.bat);rr(-56,-30,112,56,10,'#2f6fe0');c.fillStyle='#ffd23f';bolt(18,'#ffd23f',4);c.restore()}
 if(o.mot2>0){c.save();c.translate(130,-128+fy*.5);c.scale(o.mot2,o.mot2);c.rotate(.3);rr(-26,-36,52,72,12,'#ffc21f');tube([[0,30],[-6,56]],'#888',8);c.restore()}
 wheel(118,-72+fy,72,wa,fold);
 if(o.rot)for(const rx of [-178,178])rotor(rx,-200,o.rot,46),tube([[rx*.55,-180],[rx,-200]],'#555',8);
 c.restore();const w=q=>[x+f*s*q[0],y+s*q[1]];return w}
function rideHero(bx,by,s,f,t,o){const pa=o.pa||0;const p=Object.assign({x:bx+f*s*(-35),y:by,s,f,hipY:-240,lean:.42,hd:-.2,handF:[124,-262],handB:[118,-266],footF:[35+Math.cos(pa)*36,-95+Math.sin(pa)*36],footB:[35-Math.cos(pa)*36,-95-Math.sin(pa)*36]},o.p||{});return person(p,Object.assign({},ST.hero,{t}))}
function moto(x,y,s,f,o,riders=true){c.save();c.translate(x,y);c.scale(f*s,s);if(o.tilt)c.rotate(o.tilt);const wa=o.wa||0;
 wheel(-125,-62,62,wa,0,'#1d1f25');
 if(riders){person({x:-80,y:0,s:.9,f:1,hipY:-210,lean:.3,hd:-.1,handF:[60,-230],handB:[40,-215],footF:[0,-70],footB:[-10,-70],mouth:'grin',brow:'angry',look:[-.6,0],seed:3},ST.gang2);
  person({x:-15,y:0,s:.95,f:1,hipY:-200,lean:.45,hd:0,handF:[150,-235],handB:[140,-240],footF:[60,-70],footB:[50,-70],mouth:'grin',brow:'angry',seed:5},ST.gang)}
 poly([[-150,-110],[-40,-150],[60,-160],[150,-140],[160,-100],[40,-80],[-120,-80]],'#c8282e');rr(-120,-150,120,30,12,'#222',6);rr(-40,-110,90,60,10,'#666',6);tube([[-40,-70],[-180,-80]],'#aaa',12);
 tube([[130,-140],[150,-230]],'#333',10);circ(165,-130,18,'#ffe680',5);wheel(125,-62,62,wa,0,'#1d1f25');c.restore()}
function heli(x,y,s,f,o){c.save();c.translate(x,y);c.scale(f*s,s);c.rotate(o.tilt||0);const sp=o.rsp==null?1:o.rsp;
 tube([[-180,-10],[-430,-40]],'#3e4a3a',26);circ(-440,-44,40,null);c.fillStyle='rgba(200,220,230,.4)';c.fill();c.lineWidth=6;c.strokeStyle=INK;ln(-440,-44-38*Math.cos(T*30*sp),-440,-44+38*Math.cos(T*30*sp));
 poly([[-470,-40],[-450,-110],[-420,-40]],'#4f5d48');
 tube([[-150,110],[180,110]],'#333',8);tube([[-100,60],[-110,110]],'#333',8);tube([[100,60],[110,110]],'#333',8);
 c.beginPath();c.ellipse(0,0,220,95,0,0,7);fillInk('#4f5d48');c.save();c.clip();c.fillStyle='#3e4a3a';c.fillRect(-220,30,440,80);c.restore();c.beginPath();c.ellipse(0,0,220,95,0,0,7);c.lineWidth=7;c.strokeStyle=INK;c.stroke();
 c.beginPath();c.moveTo(70,-80);c.quadraticCurveTo(210,-60,215,10);c.lineTo(80,10);c.closePath();fillInk('#8fd3ff');
 if(o.boss){c.save();c.beginPath();c.moveTo(70,-80);c.quadraticCurveTo(210,-60,215,10);c.lineTo(80,10);c.closePath();c.clip();head([140,20],-.1,ST.boss,Object.assign({mouth:'grit',brow:'angry'},o.boss));c.restore();
  c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(110,-70);c.lineTo(150,-70);c.lineTo(110,0);c.lineTo(90,0);c.fill()}
 rr(-30,-130,60,40,8,'#333',6);
 c.fillStyle='rgba(30,35,40,.55)';c.beginPath();c.ellipse(0,-140,330,14,0,0,7);c.fill();c.lineWidth=9;c.strokeStyle=INK;const a=Math.cos(T*25*sp);ln(-330*a,-140,330*a,-140);circ(0,-140,12,'#666',5);
 if(o.smoke>0){for(let i=0;i<8;i++){const k=((T*1.2+i/8)%1);c.fillStyle=`rgba(60,60,60,${.5*(1-k)*o.smoke})`;c.beginPath();c.arc(-60-k*260+Math.sin(i)*30,-100-k*160,30+k*60,0,7);c.fill()}}
 c.restore()}
function drone(x,y,s,o={}){c.save();c.translate(x,y+Math.sin(T*5)*6);c.scale(s,s);c.rotate(o.tilt||0);const fr=o.fr==null?1:o.fr,ro=o.ro==null?1:o.ro,ca=o.ca==null?1:o.ca;
 if(fr>0){c.save();c.scale(fr,fr);tube([[-80,-10],[80,-10]],'#3a3f4a',10);rr(-44,-32,88,40,14,'#3a3f4a');c.fillStyle=Math.sin(T*8)>0?'#3dff7a':'#1a7a3a';c.beginPath();c.arc(30,-14,6,0,7);c.fill();c.restore()}
 for(const [i,rx] of [[0,-80],[1,80]]){const k=eback(cl(ro*2-i,0,1));if(k>0){c.save();c.translate(rx,-10);c.scale(k,k);tube([[0,0],[0,-18]],'#555',6);c.fillStyle='rgba(200,235,255,.5)';c.beginPath();c.ellipse(0,-22,52,9,0,0,7);c.fill();c.lineWidth=6;c.strokeStyle=INK;const a=Math.cos(T*50+i);ln(-50*a,-22,50*a,-22);c.restore()}}
 if(ca>0){c.save();c.translate(0,14);c.scale(ca,ca);circ(0,0,20,'#222',5);circ(4,2,9,'#d23a3a',3);c.restore()}
 c.restore()}
function bag(x,y,r=0,s=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.beginPath();c.arc(0,-18,22,Math.PI,0);c.lineWidth=7;c.strokeStyle=INK;c.stroke();rr(-34,-14,68,52,12,'#b84ac9');c.fillStyle='#ffd23f';c.fillRect(-6,0,12,10);c.restore()}
function bottle(x,y,r){c.save();c.translate(x,y);c.rotate(r);rr(-14,-30,28,60,10,'#2e9e5a',5);rr(-7,-50,14,24,4,'#2e9e5a',5);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-8,-24,5,40);c.restore()}

// ---------- FX ----------
function lightning(x1,y1,x2,y2,seed,w=8,col='#7fe8ff'){const n=10,pts=[[x1,y1]];const L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L,ny=(x2-x1)/L,fr=Math.floor(T*24);
 for(let i=1;i<n;i++){const k=i/n,o=(hs(i*7+seed+fr*13)-.5)*L*.22;pts.push([lerp(x1,x2,k)+nx*o,lerp(y1,y2,k)+ny*o])}pts.push([x2,y2]);
 c.lineJoin='round';c.lineCap='round';const dr=(lw,s)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=lw;c.strokeStyle=s;c.stroke()};
 dr(w*4,'rgba(80,200,255,.25)');dr(w*1.8,col);dr(w*.7,'#fff')}
function sparks(x,y,t0,n,seed,col='#ffe27a',spd=700,life=.7){const dt0=T-t0;if(dt0<0||dt0>life+.2)return;c.lineCap='round';
 for(let i=0;i<n;i++){const dt=dt0-hs(i+seed)*.15;if(dt<0||dt>life)continue;const a=hs(i*3+seed)*Math.PI*2,v=spd*(.4+.6*hs(i*5+seed));const px=x+Math.cos(a)*v*dt,py=y+Math.sin(a)*v*dt+700*dt*dt;
  c.strokeStyle=col;c.lineWidth=7*(1-dt/life);ln(px,py,px-Math.cos(a)*v*.03,py-(Math.sin(a)*v+1400*dt)*.03)}}
function dust(x,y,t0,n=10,seed=1,s=1){const dt=T-t0;if(dt<0||dt>.9)return;const k=dt/.9;for(let i=0;i<n;i++){const a=Math.PI+hs(i+seed)*Math.PI,v=(150+250*hs(i*2+seed))*s;c.fillStyle=`rgba(230,220,200,${.8*(1-k)})`;c.beginPath();c.arc(x+Math.cos(a)*v*eout(k),y+Math.sin(a)*v*.35*eout(k),(20+30*k)*s*(.6+hs(i)),0,7);c.fill()}}
function burst(text,x,y,p,col='#ffd23f',tc='#ff3b2f',sz=1,rot=-.12){if(p<=0||p>=1)return;const s=eback(Math.min(1,p*5))*sz*(1+.06*p),al=1-pr(p,.8,1);c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(rot);c.scale(s,s);
 const n=14;c.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?110:170+30*hs(i);c.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*.8)}c.closePath();fillInk(col,8);
 c.font='96px Russo';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=16;c.strokeStyle=INK;c.strokeText(text,0,6);c.fillStyle=tc;c.fillText(text,0,6);c.restore()}
function speedLines(dir,k,seed=0){if(k<=0)return;const v=vis();c.save();c.strokeStyle=`rgba(255,255,255,${.55*k})`;c.lineCap='round';for(let i=0;i<26;i++){const y=v.y0+hs(i+seed)*(v.y1-v.y0),len=200+400*hs(i*3),ph=((T*3+hs(i*7))%1);const x=v.x1-ph*(v.x1-v.x0+len)*1.0;c.lineWidth=4+8*hs(i*5);ln(x,y,x+len*dir,y)}c.restore()}
function radial(cx,cy,k,col='rgba(255,230,120,.5)'){if(k<=0)return;const v=vis();c.save();c.fillStyle=col;c.globalAlpha=k;for(let i=0;i<36;i++){const a=i/36*Math.PI*2+Math.floor(T*10)*.03,b=a+.06;c.beginPath();c.moveTo(cx+Math.cos(a)*120,cy+Math.sin(a)*120);c.lineTo(cx+Math.cos(a)*3000,cy+Math.sin(a)*3000);c.lineTo(cx+Math.cos(b)*3000,cy+Math.sin(b)*3000);c.fill()}c.restore()}
function sweat(x,y,t0,n=3){for(let i=0;i<n;i++){const k=((T-t0)*1.6+i/n)%1;if(T<t0)return;c.save();c.globalAlpha=1-k;c.translate(x+(i-1)*40+k*30*(i-1),y-k*60+k*k*120);c.beginPath();c.moveTo(0,-18);c.quadraticCurveTo(14,4,0,10);c.quadraticCurveTo(-14,4,0,-18);fillInk('#9fe3ff',4);c.restore()}}
function stars(x,y,r){for(let i=0;i<4;i++){const a=T*5+i*Math.PI/2;c.save();c.translate(x+Math.cos(a)*r,y+Math.sin(a)*r*.35);c.beginPath();for(let j=0;j<10;j++){const aa=j*Math.PI/5,rr2=j%2?8:20;c.lineTo(Math.cos(aa)*rr2,Math.sin(aa)*rr2)}c.closePath();fillInk('#ffd23f',4);c.restore()}}
function qmark(x,y,txt='?'){c.save();c.font='120px Russo';c.textAlign='center';c.lineWidth=16;c.strokeStyle=INK;c.lineJoin='round';c.strokeText(txt,x,y);c.fillStyle='#ffd23f';c.fillText(txt,x,y);c.restore()}

// ---------- backgrounds ----------
function vis(){return {x0:CAM.x-540/CAM.z-40,x1:CAM.x+540/CAM.z+40,y0:CAM.y-960/CAM.z-40,y1:CAM.y+960/CAM.z+40}}
function sky(cols){const v=vis();const g=c.createLinearGradient(0,v.y0,0,v.y1);cols.forEach((cc,i)=>g.addColorStop(i/(cols.length-1),cc));c.fillStyle=g;c.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0)}
let HT=null;function halftone(alpha=.1,col='#000'){const v=vis();if(!HT){const o=document.createElement('canvas');o.width=o.height=22;const x=o.getContext('2d');x.fillStyle='#000';x.beginPath();x.arc(11,11,4,0,7);x.fill();HT=c.createPattern(o,'repeat')}c.save();c.globalAlpha=alpha;c.fillStyle=HT;c.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);c.restore()}
function city(scroll,par,base,seed,col,win,hmin,hmax,stride=200,lit=.35){const v=vis();const off=scroll*par;const i0=Math.floor((v.x0+off)/stride)-1,i1=Math.ceil((v.x1+off)/stride)+1;
 for(let i=i0;i<=i1;i++){const w=stride*(.72+.26*hs(i+seed)),h=lerp(hmin,hmax,hs(i*3+seed)),x=i*stride-off;c.fillStyle=col;c.fillRect(x,base-h,w,h+2000);
  if(hs(i*11+seed)>.6){c.fillRect(x+w*.4,base-h-40,8,40)}
  if(win){const cols=Math.floor(w/44),rows=Math.floor(h/60);for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){if(hs(i*97+r*13+q*7+seed)<lit){c.fillStyle=win;c.fillRect(x+14+q*44,base-h+20+r*60,22,30)}}}}}
function street(scroll,gy){const v=vis();c.fillStyle='#b9b3a8';c.fillRect(v.x0,gy-70,v.x1-v.x0,70);c.fillStyle='#8f897f';c.fillRect(v.x0,gy-70,v.x1-v.x0,10);
 c.fillStyle='#d8d2c6';c.fillRect(v.x0,gy-6,v.x1-v.x0,14);c.fillStyle='#3a3d46';c.fillRect(v.x0,gy+8,v.x1-v.x0,v.y1-gy);
 c.fillStyle='#e8e2d0';const o=scroll%240;for(let x=Math.floor(v.x0/240)*240-o;x<v.x1+240;x+=240)c.fillRect(x,gy+150,120,16);
 c.strokeStyle='#6f6a62';c.lineWidth=3;const o2=scroll%160;for(let x=Math.floor(v.x0/160)*160-o2;x<v.x1+160;x+=160)ln(x,gy-60,x-30,gy-8)}
function lamp(x,gy){tube([[x,gy-10],[x,gy-560],[x+80,gy-590]],'#2e3340',10);ell(x+90,gy-584,30,12,0,'#ffe9a0',5)}

// ---------- scenes ----------
const GY=1560;const H_=t=>Object.assign({},ST.hero,{t});
function roomBG(){sky(['#2d3f7c','#1c2650']);const v=vis();c.fillStyle='rgba(255,255,255,.04)';for(let x=-200;x<1400;x+=90)c.fillRect(x,v.y0,40,GY-v.y0);
 rr(700,560,300,380,10,'#0d1430');c.save();c.beginPath();c.rect(700,560,300,380);c.clip();c.fillStyle='#fff';for(let i=0;i<20;i++){c.beginPath();c.arc(700+hs(i)*300,560+hs(i+5)*200,3,0,7);c.fill()}circ(930,630,34,'#fff3c4',5);city(0,0,940,4,'#1a2244','#ffd76a',80,260,70,.4);c.restore();
 c.lineWidth=14;c.strokeStyle='#e8dcc0';c.strokeRect(700,560,300,380);ln(850,560,850,940);
 c.save();c.translate(230,800);c.rotate(-.05);rr(-150,-200,300,400,8,'#ffd23f');c.save();c.beginPath();c.rect(-150,-200,300,400);c.clip();radial(0,-10,1,'rgba(255,90,60,.55)');c.restore();c.globalAlpha=1;bolt(120,'#151820',6);c.font='64px Russo';c.textAlign='center';c.fillStyle='#ff3b2f';c.lineWidth=10;c.strokeStyle=INK;c.strokeText('ВОЛЬТ',0,-130);c.fillText('ВОЛЬТ',0,-130);c.restore();
 rr(60,1180,380,22,4,'#8a5a36',5);const cc=['#e84a3b','#2c7be5','#ffd23f','#3dbb6a','#9b5bd6','#ff8a1f'];for(let i=0;i<9;i++)rr(80+i*38,1080-(i%3)*10,32,100+(i%3)*10,3,cc[i%6],4);
 c.fillStyle='#7a5236';c.fillRect(v.x0,GY,v.x1-v.x0,v.y1-GY);c.strokeStyle='#5e3e28';c.lineWidth=5;for(let y=GY+60;y<v.y1;y+=70)ln(v.x0,y,v.x1,y);ell(540,GY+90,360,60,0,'#c44a4a',6)}
function comicBook(x,y,r,s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);rr(-90,-60,90,120,6,'#ff5a3c',6);rr(0,-60,90,120,6,'#2c7be5',6);c.fillStyle='#fff';c.fillRect(-80,-48,70,40);c.fillRect(10,-48,70,40);c.fillStyle='#ffd23f';c.fillRect(-80,0,30,46);c.fillRect(50,0,30,46);c.restore()}
function streetBG(scroll,tint){sky(tint||['#7fc8f0','#ffd9a8']);city(scroll,.15,GY-280,1,'#a8b6d0',null,300,700,240);city(scroll,.4,GY-60,2,'#5a6a8c','#ffe9a0',250,620,220,.25);street(scroll,GY);halftone(.06)}
const SHOTS=[];const shot=(a,b,cam,draw,zk)=>SHOTS.push({a,b,cam,draw,zk});
// 1 hook — comics -> decision
shot(0,3.05,t=>({x:540,y:1080,z:1.02+t*.03}),t=>{roomBG();radial(540,1000,pr(t,1.96,2.1)*.9);
 for(let i=0;i<6;i++){const k=(t*.35+hs(i))%1;comicBook(100+hs(i*3)*880,1500-k*1300,Math.sin(t*2+i),.6)}
 const thrown=t>=1.36,pose=eback(pr(t,1.9,2.2));
 const p=Object.assign(stand(t),{x:540,y:GY,s:1.3,look:[.2,.6],mouth:'o',eyes:'wide',brow:'up',seed:1});
 if(!thrown){p.handF=[90,-370];p.handB=[70,-360];p.hd=.25;p.hold=null}
 else{p.aF=lerp(.5,-2.75,pose);p.eF=lerp(.8,-.2,pose);p.handB=pose>.5?[60,-250]:null;p.aB=-.6;p.eB=1.2;p.mouth=t>1.96?'grin':'open';p.eyes=t>1.96?null:'wide';p.brow=t>1.96?'angry':'up';p.look=[.6,-.2];p.lean=-.08*pose;p.sq=-.04*pose}
 const r=person(p,H_(t));if(!thrown)comicBook(r.hand[0]-20,r.hand[1]-10,.1,1.3);else{const k=pr(t,1.36,2.6);comicBook(r.hand[0]+300*k,r.hand[1]-900*k+700*k*k,k*8,1.3)}
 burst('ВЖУХ!',820,840,pr(t,1.96,2.9),'#ffd23f','#ff3b2f',.9)});
// 2 costume
shot(3.05,8.93,t=>{const zk=eio(pr(t,4.8,5.2))*(1-eio(pr(t,6.9,7.4)));return {x:lerp(540,600,zk),y:lerp(1080,860,zk),z:lerp(1.05,1.3,zk)}},t=>{roomBG();
 const p=Object.assign(stand(t),{x:540,y:GY,s:1.3,mouth:t<4.9?'smile':t<7.0?'grin':'smirk',look:[.6,0],seed:2});
 if(t<4.6){p.aF=.2;p.eF=.4;p.aB=-.2;p.eB=.3;p.mouth='smile';p.look=[1,.1]}
 const hk=pr(t,4.96,5.1);p.sq=.08*Math.sin(hk*Math.PI);
 if(t>=7.6){const k=eio(pr(t,7.6,7.9));p.handF=[lerp(150,140,k),lerp(-330,-430,k)];p.handB=[lerp(40,110,k),lerp(-300,-420,k)];p.look=[.8,-.4]}
 const r=person(p,H_(t));
 burst('КЛАЦ!',330,620,pr(t,4.98,5.9),'#ffd23f','#ff3b2f',.7);if(t>=7.92)sparks(r.hand[0],r.hand[1],7.92,14,4,'#ff7fb6',600);burst('ЩЁЛК!',800,900,pr(t,7.92,8.8),'#ff7fb6','#fff',.75)});
// 3 thief snatches
shot(8.93,11.5,t=>({x:540,y:1100,z:1.0}),t=>{streetBG(0);lamp(940,GY);
 const tk=pr(t,9.0,9.7),after=t>=9.7;const tx=after?lerp(560,1450,pr(t,9.7,11.2)):lerp(-250,560,tk);
 const ly={x:700,y:GY,s:1.05,f:-1,seed:4};Object.assign(ly,stand(t,1));if(after){ly.aF=-2.6;ly.eF=-.3;ly.aB=-2.4;ly.eB=-.2;ly.mouth='open';ly.eyes='wide';ly.brow='worry';ly.dy=Math.abs(Math.sin(t*14))*20}else{ly.handF=[70,-260];ly.mouth='smile'}
 const lr=person(ly,ST.lady);if(!after)bag(lr.hand[0],lr.hand[1]+30,0,1);
 const th=Object.assign(run(t*16),{x:tx,y:GY,s:1.05,f:1,mouth:'grin',brow:'angry',look:[1,0],seed:5});if(after)th.handB=[-90,-300];const tr=person(th,ST.thief);if(after)bag(tr.handB[0]-10,tr.handB[1]+20,.4,1);
 const hp=Object.assign(stand(t),{x:200,y:GY,s:1.25,mouth:after?'open':'smile',eyes:after?'wide':null,brow:after?'worry':null,look:[1,0],seed:6});if(after){hp.aF=.6;hp.eF=1.4;hp.lean=-.1}person(hp,H_(t));
 burst('ХВАТЬ!',700,820,pr(t,9.64,10.6),'#ffd23f','#ff3b2f',.8)},1.05);
// 4 chase on foot -> out of breath
shot(11.5,14.53,t=>({x:540,y:1100,z:1.0}),t=>{const sp=t<13.3?t*850:13.3*850+300*eout(pr(t,13.3,14))+(t-13.3)*0;streetBG(sp);speedLines(-1,1-pr(t,13.0,13.6));
 const tx=lerp(950,1500,pr(t,11.5,13.8));person(Object.assign(run(t*17),{x:tx,y:GY,s:.9,mouth:'grin',look:[-1,0],hd:.2,seed:5}),ST.thief);
 const tired=pr(t,13.2,13.7);let p;if(tired<1)p=Object.assign(run(t*15,1-tired*.6),{x:400,y:GY,s:1.25,mouth:'pant',brow:'worry',look:[1,0],seed:6});
 else p={x:400,y:GY,s:1.25,lean:1.05,hd:-.9,lF:.5,kF:.7,lB:-.15,kB:.4,handF:[150,-260],handB:[120,-250],mouth:'pant',brow:'worry',look:[.6,-.6],sq:.03*Math.sin(t*12),seed:6};
 const r=person(p,H_(t));if(t>13.4)sweat(r.head[0],r.head[1]-140,13.4)});
// 5 bike + drill motor
shot(14.53,19.58,t=>({x:560+ (t>18?30:0),y:1100,z:lerp(1.12,1.0,pr(t,17.8,18.3))}),t=>{const go=t>=17.95;const sp=go?Math.pow(t-17.95,1.6)*900:0;streetBG(sp);speedLines(-1,pr(t,18.0,18.4));
 const bx=600,wa=sp/72,pa=go?t*14:0;const drillOn=eback(pr(t,16.6,16.85));const vib=t>17.0?1:0;
 const bw=bike(bx,GY,1.15,1,{wa,pa,drill:drillOn,vib,tilt:go?-.12*eback(pr(t,18.0,18.4))*(1-pr(t,19,19.5)):0});
 const sk=pr(t,14.6,15.1);if(sk<1){const p=Object.assign(stand(t),{x:lerp(250,560,sk),y:GY-Math.sin(sk*Math.PI)*120,s:1.15,lF:-.3*Math.sin(sk*Math.PI),mouth:'grit',brow:'angry',look:[1,0],seed:6,lean:.2});person(p,H_(t))}
 else{const holding=t>15.9&&t<16.65;const p={mouth:go?'grin':holding?'smirk':'smile',brow:go?'angry':null,look:holding?[-1,.5]:[1,0],seed:6};if(holding)p.hd=.0;
  const o={pa,p};if(holding){o.p.handF=[-20,-170];o.p.lean=.25}const r=rideHero(bx,GY,1.15,1,t,{pa,p:Object.assign(p,o.p)});
  if(holding){c.save();c.translate(r.hand[0],r.hand[1]);rr(-56,-22,96,42,14,'#ffc21f');rr(-20,14,28,50,8,'#2a2a2a',6);c.restore()}
  if(go)for(let i=0;i<5;i++){const k=(T*2+i/5)%1;c.fillStyle=`rgba(200,200,200,${.6*(1-k)})`;c.beginPath();c.arc(bw([-210,-150])[0]-k*300,bw([-210,-150])[1]-k*60,20+k*40,0,7);c.fill()}}
 burst('КЛАЦ!',300,1100,pr(t,16.67,17.3),'#ffd23f','#ff3b2f',.6);burst('ВЖЖЖ!',820,1000,pr(t,17.1,18.0),'#ff8a1f','#fff',.75)});
// 6 crowd
shot(19.58,21.0,t=>({x:600,y:1100,z:1.0}),t=>{streetBG(0,['#8fcff0','#ffe1b8']);
 const civs=[];for(let i=0;i<7;i++){civs.push({x:640+i*95,s:.85+hs(i)*.12,col:['#e84a3b','#3dbb6a','#2c7be5','#ffd23f','#9b5bd6','#ff8a1f','#5ad1c8'][i]})}
 const tk=pr(t,19.9,20.35);const tp={x:lerp(450,780,tk),y:GY-Math.sin(tk*Math.PI)*260,s:.95,rot:tk*1.4,lean:.4,aF:-2.6,aB:-2.4,lF:.0,lB:-.5,kB:.6,mouth:'grin',seed:5};if(tk<1)person(tp,ST.thief);
 for(const [i,cv2] of civs.entries()){const S={kind:'civ',skin:i%2?'#e7b48c':'#c98c63',shirt:cv2.col,pants:'#3d4458',shoe:'#222',hair:['#3a2a1a','#c9a050','#111'][i%3]};person(Object.assign(stand(t,i),{x:cv2.x,y:GY+40,s:cv2.s,f:i%2?1:-1,look:[0,0],dy:Math.abs(Math.sin(t*3+i))*6,seed:i}),S)}
 const sk=pr(t,19.6,20.0);bike(300+120*eout(sk),GY+10,1.1,1,{wa:sk*3,tilt:-.05*Math.sin(sk*Math.PI)});const r=rideHero(300+120*eout(sk),GY+10,1.1,1,t,{p:{mouth:t>20.3?'o':'grit',look:[1,-.2],brow:t>20.3?'worry':'angry',seed:6}});
 dust(380,GY,19.6,10,3);if(t>20.35){qmark(r.head[0]+80,r.head[1]-150);qmark(900,1000)}},1.1);
// 7a drone assembly
shot(21.0,23.95,t=>({x:540,y:1120,z:1.05}),t=>{streetBG(0,['#8fcff0','#ffe1b8']);for(let i=0;i<5;i++)person(Object.assign(stand(t,i),{x:700+i*110,y:GY,s:.8,f:-1,seed:i}),{kind:'civ',skin:'#d9a07a',shirt:['#e84a3b','#3dbb6a','#2c7be5','#ffd23f','#9b5bd6'][i],pants:'#3d4458',shoe:'#222',hair:'#3a2a1a'});c.fillStyle='rgba(255,255,255,.35)';const v=vis();c.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);
 bike(820,GY+20,1.0,-1,{drill:1});
 const up=eio(pr(t,23.5,23.9));const p=Object.assign(stand(t),{x:430,y:GY,s:1.3,mouth:t<22.6?'frown':'grin',brow:t<22.6?'angry':null,look:t<22.6?[1,-.3]:[.5,-.8],seed:6});
 p.handF=[lerp(150,130,up),lerp(-330,-560,up)];p.handB=[lerp(40,60,up),lerp(-320,-560,up)];if(t<22.6){p.handF=null;p.handB=null;p.aF=.5;p.eF=1.9;p.aB=-.3;p.eB=1.2;p.hd=-.1}
 const r=person(p,H_(t));const dk=pr(t,22.72,22.9),rk=pr(t,22.9,23.35),ck=eback(pr(t,23.5,23.75));
 if(t>=22.6&&t<23.9)drone(r.hand[0]-40,r.hand[1]-30,1.2,{fr:eback(dk),ro:rk,ca:ck});
 if(t>=23.9)drone(r.hand[0]-40,r.hand[1]-30-ein(pr(t,23.9,24.4))*900,1.2);
 burst('КЛАЦ!',820,900,pr(t,22.72,23.4),'#ffd23f','#ff3b2f',.6)});
// 7b rooftops
shot(23.95,25.72,t=>({x:540,y:1080,z:1.0}),t=>{const sp=(t-23.95)*900;sky(['#3a2c6a','#ff9a6a']);city(sp,.1,GY-200,7,'#5c4a8a','#ffd76a',300,800,200,.2);
 const v=vis();const gaps=[600,1500,2300];c.fillStyle='#2b2340';const roofX=x=>x;for(let i=-1;i<6;i++){const x0=i*800-((sp)%800);rr(x0,GY-20,690,1200,0,'#3b3152',6);c.fillStyle='#55486e';c.fillRect(x0+80,GY-90,90,70);c.fillRect(x0+420,GY-60,60,40);}
 const jumpK=pr(((t-23.95)*900+600)%800,560,800);
 const by=GY-20;const bxw=520;bike(bxw,by,1.0,1,{wa:sp/72,pa:t*14,drill:1});rideHero(bxw,by,1.0,1,t,{pa:t*14,p:{mouth:'grin',look:[1,-.6],brow:'angry',seed:6}});speedLines(-1,.7);
 const dx=860,dy=700;drone(dx,dy,1.2);c.save();c.globalAlpha=.35+.1*Math.sin(T*10);c.fillStyle='#ff3b2f';c.beginPath();c.moveTo(dx,dy+30);c.lineTo(dx+260,GY+200);c.lineTo(dx+60,GY+200);c.fill();c.restore();
 c.save();c.translate(dx+160,GY-60);c.rotate(T*2);c.strokeStyle='#ff3b2f';c.lineWidth=8;c.beginPath();c.arc(0,0,44,0,7);c.stroke();ln(-64,0,-24,0);ln(24,0,64,0);ln(0,-64,0,-24);ln(0,24,0,64);c.restore()});
// 8 alley shocker
function alleyBG(){sky(['#4a3a5a','#2a2236']);const v=vis();c.fillStyle='#7a3b2e';c.fillRect(v.x0,v.y0,v.x1-v.x0,GY-v.y0);c.strokeStyle='#5a2a20';c.lineWidth=4;for(let y=GY;y>v.y0;y-=50){ln(v.x0,y,v.x1,y);const o=(y/50)%2?0:60;for(let x=Math.floor(v.x0/120)*120+o;x<v.x1;x+=120)ln(x,y,x,y-50)}
 tube([[120,v.y0],[120,GY-200],[60,GY-140]],'#6a6f7a',18);rr(880,GY-260,300,260,10,'#2f6b4a');rr(870,GY-280,320,40,8,'#24543a');c.fillStyle='#2a2730';c.fillRect(v.x0,GY,v.x1-v.x0,v.y1-GY);halftone(.08)}
shot(25.72,30.58,t=>{const zk=eio(pr(t,27.6,27.9))*(1-eio(pr(t,29.1,29.4)));return {x:lerp(540,470,zk),y:lerp(1100,1000,zk),z:lerp(1.0,1.45,zk)}},t=>{alleyBG();
 const jab=eio(pr(t,27.5,27.75));const th={x:lerp(760,690,jab),y:GY,s:1.15,f:-1,lean:.15+.2*jab,lF:.3,kF:.2,lB:-.3,kB:.2,mouth:t<29.3?'grin':'o',brow:t<29.3?'angry':'worry',eyes:t>29.3?'wide':null,look:[1,0],seed:5};
 th.aF=lerp(.3,1.4,pr(t,25.9,26.3))+.2*jab;th.eF=lerp(1.2,.3,pr(t,25.9,26.3));th.aB=-.4;th.eB=.8;const tr=person(th,ST.thief);
 const sx=tr.hand[0]-40,sy=tr.hand[1];if(t>25.9){c.save();c.translate(tr.hand[0],tr.hand[1]);c.rotate(-1.4);rr(-12,-10,24,80,8,'#222',5);c.restore();if(Math.sin(T*40)>-.3)lightning(sx,sy-20,sx-20,sy+20,3,4)}
 const p=Object.assign(stand(t),{x:330,y:GY,s:1.25,mouth:t<27.5?'frown':t<29.0?'smirk':'grin',brow:t<27.5?'worry':'up',look:[1,0],seed:6});
 if(t>27.2){p.aF=1.6;p.eF=-.1;p.lean=-.05}const r=person(p,H_(t));
 if(t>27.6&&t<29.3){lightning(sx,sy,r.hand[0],r.hand[1],7,7);sparks(r.hand[0],r.hand[1],27.6,18,2,'#7fe8ff',500)}
 if(t>29.28&&t<30.4){lightning(r.hand[0],r.hand[1],r.chest[0],r.chest[1],1,5);lightning(r.chest[0],r.chest[1],r.foot[0],r.foot[1]+20,2,6);lightning(r.foot[0],GY,r.foot[0]-150,GY+260,4,5);lightning(r.foot[0],GY,r.foot[0]+160,GY+300,5,5);sparks(r.foot[0],GY,29.4,20,9,'#7fe8ff',600)}
 burst('ЗЗЗТ!',560,900,pr(t,27.6,28.5),'#7fe8ff','#151820',.7)},1.1);
// 9a battery insert (close-up)
shot(30.58,33.25,t=>({x:540,y:1100,z:1.0}),t=>{sky(['#ffd23f','#ff8a1f']);radial(540,1100,1,'rgba(255,255,255,.35)');
 c.save();c.translate(540,1150);c.rotate(-.15);c.scale(3.2,3.2);const S=H_(t<31.45?31:32);
 limb(-200,80,-40,20,19,SK);limb(-80,35,-40,20,22,'#ff7fb6');circ(0,0,46,'#ff7fb6');for(let i=0;i<4;i++)limb(10+i*4,-30+i*20,70,-46+i*24,12,'#ff7fb6');limb(-10,30,30,60,12,'#ff7fb6');
 const bk=eback(pr(t,30.95,31.45));const bx=lerp(-260,-110,bk),by=lerp(-220,48,bk);c.save();c.translate(bx,by);c.rotate(-.35);rr(-26,-20,52,40,8,'#2f6fe0',4);c.fillStyle='#ffd23f';c.fillRect(-16,-6,32,12);c.restore();
 if(t>31.45){c.lineWidth=7;c.strokeStyle=`rgba(255,${150+80*Math.sin(T*20)},40,1)`;ln(-60,10,-30,60);ln(-40,-5,-12,45);c.shadowColor='#ff8a1f';c.shadowBlur=20;c.strokeStyle='#ffb04f';c.lineWidth=4;ln(-60,10,-30,60);c.shadowBlur=0;
  for(let i=0;i<3;i++)lightning(60,-40+i*30,110+hs(i)*30,-80+i*40,i*5,2)}
 c.restore();sparks(560,1170,31.45,24,6,'#ffd23f',800);burst('КЛАЦ!',780,760,pr(t,31.45,32.3),'#fff','#ff3b2f',.75)});
// 9b zap thief
shot(33.25,35.33,t=>({x:560,y:1100,z:1.0}),t=>{alleyBG();
 const hit=t>=33.75;const fly=eout(pr(t,33.75,34.4));const th={x:lerp(760,1000,fly),y:GY-Math.sin(fly*Math.PI)*120,s:1.15,f:-1,rot:fly*.3,lean:-.3*fly,aF:-2.2*fly,aB:-2.4*fly,eF:.2,lF:.5*fly,kF:.4,mouth:hit?'open':'grin',eyes:t>34.4?'x':(hit?'wide':null),brow:'worry',seed:5};
 if(t>34.4){Object.assign(th,{x:1000,y:GY,rot:0,lean:-.2,hipY:-130,lF:1.5,kF:0,lB:1.4,kB:0,aF:-.3,aB:.5,sq:.03})}
 const tr=person(th,ST.thief);if(t>34.4)stars(tr.head[0],tr.head[1]-110,80);
 const p=Object.assign(stand(t),{x:330,y:GY,s:1.25,lF:.4,lB:-.3,kB:.2,mouth:hit?'grin':'smirk',brow:'angry',look:[1,0],seed:6,aF:lerp(.6,1.55,eback(pr(t,33.3,33.6))),eF:0,lean:.1});const r=person(p,H_(t));
 if(t>33.6&&t<34.6)lightning(r.hand[0]+20,r.hand[1],tr.chest[0],tr.chest[1],11,10);sparks(tr.chest[0],tr.chest[1],33.75,24,8,'#7fe8ff',700);
 bag(lerp(tr.chest[0],560,pr(t,34.4,34.9)),lerp(tr.chest[1],GY-30,pr(t,34.4,34.9))-Math.sin(pr(t,34.4,34.9)*Math.PI)*200,t*6*(1-pr(t,34.4,34.9)),1.1);
 burst('ЗЗЗТ!',700,880,pr(t,33.7,34.6),'#7fe8ff','#151820',.8);burst('БАМ!',930,1250,pr(t,34.35,35.2),'#ffd23f','#ff3b2f',.6)},1.05);
// 10 gang moto + bike upgrade
shot(35.33,42.7,t=>({x:560,y:1060,z:.95}),t=>{const fast=t>=41.2;const sp=(t-35.33)*350+(fast?Math.pow(t-41.2,1.5)*1500:0);streetBG(sp,['#ffb47a','#ffe1b8']);speedLines(-1,fast?pr(t,41.2,41.5):.25);
 const mx=fast?lerp(1150,880,pr(t,41.4,42.6)):lerp(820,1200,pr(t,35.36,37.5));moto(mx,GY,.9,1,{wa:t*20,tilt:Math.sin(t*9)*.02});
 const bx=330;const bat=eback(pr(t,38.88,39.15)),m2=eback(pr(t,40.52,40.8));const strain=t<38.6?1:0;
 const pa=t*(strain?7:fast?22:12);const bw=bike(bx,GY,1.05,1,{wa:sp/72,pa,drill:1,bat,mot2:m2,vib:1,tilt:fast?-.14*eback(pr(t,41.2,41.6)):strain*Math.sin(t*20)*.02});
 const r=rideHero(bx,GY,1.05,1,t,{pa,p:{mouth:strain?'grit':fast?'grin':'smirk',brow:'angry',look:[1,0],seed:6,lean:strain?.55:.42}});
 if(strain&&t>36.8){sweat(r.head[0],r.head[1]-140,36.8);for(let i=0;i<4;i++){const k=(T*1.5+i/4)%1;c.fillStyle=`rgba(80,80,80,${.6*(1-k)})`;c.beginPath();c.arc(bw([-200,-160])[0]-k*120,bw([-200,-160])[1]-k*140,18+k*40,0,7);c.fill()}}
 if(fast){for(let i=0;i<3;i++)lightning(bw([-118,-72])[0],bw([-118,-72])[1],bw([-118,-72])[0]-260-hs(i)*120,bw([-118,-72])[1]+40-hs(i+3)*120,i*9,4)}
 burst('КЛАЦ!',360,820,pr(t,38.88,39.6),'#ffd23f','#ff3b2f',.55);burst('КЛАЦ!',620,1000,pr(t,40.52,41.1),'#ffd23f','#ff3b2f',.55);burst('ВЖУУХ!',760,860,pr(t,41.2,42.3),'#ff8a1f','#fff',.8)},1.05);
// 11-12 bridge wall, boots, jump
const DECK=820,WALLX=880;
function bridgeBG(){sky(['#5a6fb0','#f7b27a']);city(0,0,GY-300,9,'#8a8fb8',null,200,600,240);city(0,0,GY-60,10,'#5a5f8c','#ffe9a0',150,420,200,.2);
 c.fillStyle='#6a6e7a';c.beginPath();c.moveTo(-600,GY-40);c.lineTo(WALLX,DECK+40);c.lineTo(WALLX,DECK+100);c.lineTo(-600,GY+20);c.fill();c.strokeStyle=INK;c.lineWidth=7;c.stroke();
 tube([[-600,GY-110],[WALLX,DECK-30]],'#9aa0ad',8);for(let i=0;i<10;i++){const k=i/10;ln(lerp(-600,WALLX,k),lerp(GY-110,DECK-30,k),lerp(-600,WALLX,k),lerp(GY-40,DECK+40,k))}
 street(0,GY);rr(WALLX,DECK,1200,GY-DECK+10,0,'#a8a29a');c.strokeStyle='#8a847c';c.lineWidth=4;for(let y=DECK+90;y<GY;y+=110)ln(WALLX,y,WALLX+1200,y);for(let x=WALLX+150;x<WALLX+1200;x+=200)ln(x,DECK,x,GY);
 rr(WALLX-20,DECK-30,1300,50,0,'#7d7870');tube([[WALLX,DECK-110],[WALLX+1300,DECK-110]],'#9aa0ad',8);for(let x=WALLX;x<WALLX+1300;x+=60)ln(x,DECK-110,x,DECK-30)}
shot(42.7,45.82,t=>({x:700,y:1150,z:.78}),t=>{bridgeBG();
 const mk=pr(t,42.72,44.2);const mx=lerp(-100,WALLX,mk),my=lerp(GY-40,DECK+40,mk);if(t<44.2)moto(mx,my,.75,1,{wa:t*20,tilt:-.45});else moto(lerp(WALLX,WALLX+900,pr(t,44.2,45.2))+50,DECK-28,.75,1,{wa:t*20});
 const hk=pr(t,43.9,44.96);const hit=t>=44.96;
 if(!hit){const bx=lerp(-200,WALLX-170,hk);bike(bx,GY,1.0,1,{wa:t*25,pa:t*22,drill:1,bat:1,mot2:1});rideHero(bx,GY,1.0,1,t,{pa:t*22,p:{mouth:t>44.6?'o':'grin',eyes:t>44.6?'wide':null,brow:'up',look:[1,0],seed:6}});speedLines(-1,.6)}
 else{const sl=pr(t,45.1,45.8);bike(WALLX-170,GY,1.0,1,{crumple:1});const p={x:WALLX-60,y:lerp(GY-160,GY,eio(sl)),s:1.0,f:1,sq:-.25+.2*sl,lean:-.1,aF:-2.6,aB:-2.4,eF:-.3,eB:-.3,lF:.2,lB:-.2,mouth:'o',eyes:'x',seed:6};const r=person(p,H_(t));stars(r.head[0],r.head[1]-110,90)}
 burst('БАМ!',WALLX-60,1050,pr(t,44.96,45.8),'#ffd23f','#ff3b2f',1.0);dust(WALLX-40,GY,44.96,12,2,1.4)},1.0);
shot(45.82,50.7,t=>({x:700,y:lerp(1150,1000,eio(pr(t,48.2,49.9))),z:.78}),t=>{bridgeBG();bike(WALLX-170,GY,1.0,1,{crumple:1});moto(WALLX+780,DECK-28,.75,-1,{wa:0},true);
 const jk=pr(t,48.2,49.84);const crouch=eio(pr(t,47.8,48.2))*(1-pr(t,48.2,48.3));let p;
 if(t<48.2){p=Object.assign(stand(t),{x:620,y:GY,s:1.0,mouth:t<46.4?'frown':'grin',brow:'angry',look:t<47.4?[.3,.8]:[1,-.8],seed:6,spring:eback(pr(t,47.4,47.7))*(1-crouch*.6)});
  if(t<46.9){p.lean=.8;p.hd=.4;p.handF=[90,-60];p.handB=[60,-70]}
  if(crouch>0){p.lF=.9*crouch;p.kF=1.6*crouch;p.lB=.5*crouch;p.kB=1.4*crouch;p.lean=.4*crouch;p.aF=-.8*crouch;p.aB=-1*crouch}}
 else if(t<49.84){const x=lerp(620,WALLX+120,jk),y=lerp(GY,DECK-30,jk)-Math.sin(jk*Math.PI)*130;p={x,y,s:1.0,f:1,lF:.6,kF:1.0,lB:-.3,kB:.8,aF:-2.6,eF:-.2,aB:-2.2,eB:-.2,lean:.2,mouth:'grin',brow:'angry',look:[1,-.5],seed:6,spring:.6};
  c.save();c.setLineDash([24,20]);c.lineWidth=8;c.strokeStyle='#fff';ln(WALLX-60,GY,WALLX-60,DECK);c.setLineDash([]);c.restore()}
 else{const k=pr(t,49.84,50.1);p=Object.assign(stand(t),{x:WALLX+120,y:DECK-30,s:1.0,lF:.5*(1-k),kF:1.2*(1-k),lB:.3*(1-k),kB:1*(1-k),lean:.3*(1-k),mouth:'grin',look:[1,0],seed:6,aF:-2.6*k,eF:-.2});}
 const r=person(p,H_(t));if(t>46.8&&t<48)for(let i=0;i<3;i++){c.strokeStyle='rgba(255,80,80,.8)';c.lineWidth=5;c.beginPath();c.arc(r.foot[0],r.foot[1],40+((T*80+i*30)%90),3.6,5.8);c.stroke()}
 burst('КЛАЦ!',360,1250,pr(t,46.43,47.1),'#ffd23f','#ff3b2f',.7);burst('БОИНГ!',470,1450,pr(t,47.4,48.1),'#7fe8ff','#151820',.6);burst('БУМ!',WALLX+330,DECK-200,pr(t,49.84,50.6),'#ffd23f','#ff3b2f',.8);dust(WALLX+120,DECK-30,49.84,10,4,1.2)},1.0);
// 13 bottles + shield (on the deck)
function deckBG(){sky(['#3b4a8a','#f79a6a']);city(0,0,GY-380,12,'#6a6aa0','#ffd76a',250,700,220,.25);const v=vis();c.fillStyle='#4a6aa0';c.fillRect(v.x0,GY-380,v.x1-v.x0,400);
 tube([[-200,500],[600,GY-140],[1400,500]],'#c84a3a',14);for(let x=0;x<1300;x+=100){const y=lerp(500,GY-140,1-Math.abs(x-600)/800);ln(x,y,x,GY-140)}
 c.fillStyle='#7d7870';c.fillRect(v.x0,GY-130,v.x1-v.x0,30);tube([[v.x0,GY-130],[v.x1,GY-130]],'#9aa0ad',8);c.fillStyle='#55525a';c.fillRect(v.x0,GY,v.x1-v.x0,v.y1-GY);c.fillStyle='#e8e2d0';for(let x=-200;x<1400;x+=240)c.fillRect(x,GY+120,120,14)}
shot(50.7,57.72,t=>({x:600,y:1100,z:.95}),t=>{deckBG();moto(1080,GY,.85,-1,{},false);
 const thr=[[51.25,860],[51.6,1010],[51.95,930]];
 for(const [i,gx] of [[0,860],[1,1010]].map((a,i)=>[i,a[1]])){const g={x:gx,y:GY,s:.95,f:-1,mouth:t>55.6?'open':'grin',brow:t>55.6?'worry':'angry',eyes:t>55.6?'wide':null,look:[1,0],seed:8+i};Object.assign(g,stand(t,i));const k=pr(t,thr[i][0]-.3,thr[i][0]);g.aF=lerp(.2,-2.5,k)+lerp(0,3.0,pr(t,thr[i][0],thr[i][0]+.2));g.eF=-.3;person(g,i?ST.gang2:ST.gang)}
 const p=Object.assign(stand(t),{x:300,y:GY,s:1.15,mouth:t<52.6?'frown':t<55.6?'grit':'grin',brow:'angry',look:[1,-.3],seed:6,lF:.35,lB:-.3,kB:.1});const up=eio(pr(t,52.7,53.3));p.aF=lerp(.2,1.4,up);p.eF=lerp(.3,-.3,up);p.lean=-.05*up;
 const r=person(p,H_(t));
 const sh=eback(pr(t,54.72,55.0))*(1-pr(t,57.0,57.6));if(sh>0){c.save();c.translate(r.hand[0]+70,r.hand[1]-20);c.scale(sh,sh);c.globalAlpha=.85;c.beginPath();c.ellipse(0,0,70,260,0,0,7);c.fillStyle='rgba(80,220,255,.28)';c.fill();c.lineWidth=8;c.strokeStyle='#7fe8ff';c.stroke();
  c.clip();c.lineWidth=3;c.strokeStyle='rgba(200,250,255,.8)';for(let y=-280;y<280;y+=46)for(let x=-80;x<80;x+=54){c.beginPath();for(let j=0;j<6;j++){const a=j*Math.PI/3;c.lineTo(x+(y/46%2?27:0)+Math.cos(a)*24,y+Math.sin(a)*24)}c.closePath();c.stroke()}c.restore()}
 const hitX=r.hand[0]+70;for(let i=0;i<3;i++){const t0=thr[i][0],sx=thr[i][1]-60,sy=GY-330;const k=pr(t,t0,55.45);if(t<t0)continue;if(t<55.45){const x=lerp(sx,hitX+30,k),y=lerp(sy,r.hand[1]-80+i*90,k)-Math.sin(k*Math.PI)*260;bottle(x,y,t*3+i)}
  else{for(let j=0;j<9;j++){const dt=t-55.45,a=Math.PI*.6+hs(i*20+j)*Math.PI*.9,v=300+500*hs(j*3+i);const x=hitX+30+Math.cos(a)*v*dt*-1+dt*200,y=r.hand[1]-80+i*90+Math.sin(a)*v*dt*.6+600*dt*dt;if(dt>1.6)continue;c.save();c.translate(x,y);c.rotate(dt*8+j);poly([[-12,-8],[14,-4],[2,12]],'rgba(120,220,150,.9)',3);c.restore()}}}
 if(t>51.3&&t<54.7){c.fillStyle='rgba(255,255,255,.05)';const v=vis();c.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0)}
 const fl=1-pr(t,54.72,55.0);if(t>=54.72&&fl>0){c.fillStyle=`rgba(200,250,255,${fl*.8})`;const v=vis();c.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0)}
 burst('ДЗЫНЬ!',620,960,pr(t,55.45,56.5),'#7fe8ff','#151820',.85);burst('ВЖИК!',380,850,pr(t,53.6,54.4),'#ffd23f','#ff3b2f',.55)},1.1);
// 14 warehouse + drone hack
function whBG(gate){sky(['#141a33','#2c2f5a']);const v=vis();for(let i=0;i<40;i++){c.fillStyle='#fff';c.fillRect(hs(i)*1400-200,v.y0+hs(i+3)*400,3,3)}
 rr(-300,700,1700,GY-700,0,'#7d8794');c.strokeStyle='#646d7a';c.lineWidth=6;for(let x=-280;x<1400;x+=36)ln(x,700,x,GY);poly([[-300,700],[540,520],[1400,700]],'#5a6270');
 c.fillStyle='#0c0d12';c.fillRect(480,1050,460,GY-1050);const g=cl(gate,0,1);const gh=(GY-1050)*g;c.save();c.beginPath();c.rect(480,1050,460,gh);c.clip();c.fillStyle='#9aa3ae';c.fillRect(480,1050,460,gh);c.strokeStyle='#6a737e';c.lineWidth=5;for(let y=1050+gh;y>1050;y-=34)ln(480,y,940,y);c.restore();
 c.strokeStyle=INK;c.lineWidth=8;c.strokeRect(480,1050,460,GY-1050);rr(470,1020,480,36,6,'#5a6270');if(gate<1){c.fillStyle='rgba(255,230,150,.25)';c.beginPath();c.moveTo(480,GY);c.lineTo(940,GY);c.lineTo(1100,GY+400);c.lineTo(320,GY+400);c.fill()}
 circ(710,980,22,'#ffe680',5);rr(1010,1080,90,120,10,'#d23a3a');circ(1055,1120,18,Math.sin(T*12)>0?'#ff5a5a':'#7a1a1a',4);c.fillStyle='#3a3d46';c.fillRect(v.x0,GY,v.x1-v.x0,v.y1-GY)}
shot(57.72,63.25,t=>({x:600,y:1120,z:.95}),t=>{const gate=t<58.4?eio(pr(t,57.9,58.6))*0+ (t<58.5?0:1):1;const gUp=1-eio(pr(t,61.36,62.3));const gv=t<58.5?eio(pr(t,58.2,58.6)):gUp;whBG(gv);
 if(t<58.6){const bk=pr(t,57.76,58.55);person(Object.assign(run(t*15),{x:lerp(250,700,bk),y:GY,s:1.0,mouth:'grit',brow:'angry',look:[1,0],seed:11}),ST.boss)}
 const p=Object.assign(stand(t),{x:lerp(270,620,eio(pr(t,62.3,63.2))),y:GY,s:1.2,mouth:t<59.5?'frown':'smirk',brow:'angry',look:t>59.5&&t<61.4?[1,-.6]:[1,0],seed:6});if(t>62.3)Object.assign(p,run(t*10,.6));if(t>59.3&&t<60){p.aF=1.3;p.eF=0}
 person(p,H_(t));
 const dk=eio(pr(t,59.4,59.95));const dx=lerp(300,1000,dk),dy=lerp(850,1010,dk);drone(dx,dy,1.0,{tilt:Math.sin(t*3)*.05});if(t>59.95){c.lineWidth=6;c.strokeStyle='#ffd23f';ln(dx,dy+20,1030,1100)}
 if(t>60.3&&t<62.2){const ik2=eback(pr(t,60.3,60.6))*(1-pr(t,61.95,62.2));c.save();c.translate(540,800);c.scale(ik2,ik2);c.rotate(-.03);rr(-380,-230,760,460,16,'#0f5a3a',10);c.save();c.beginPath();c.rect(-380,-230,760,460);c.clip();
  c.strokeStyle='#e8c060';c.lineWidth=8;const paths=[[[-360,-150],[-120,-150],[-80,-60],[200,-60],[360,-60]],[[-360,0],[-200,0],[-160,80],[120,80],[180,0],[360,0]],[[-360,150],[0,150],[60,100],[360,100]]];
  for(const pth of paths){c.beginPath();pth.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();for(const q of pth)circ(q[0],q[1],10,'#e8c060',4)}
  rr(-60,-120,120,80,8,'#222',5);c.fillStyle='#ccc';c.font='26px Russo';c.textAlign='center';c.fillText('CPU',0,-72);
  const k=pr(t,60.5,61.8);for(const pth of paths){let L=0;const seg=[];for(let i=1;i<pth.length;i++){const d=Math.hypot(pth[i][0]-pth[i-1][0],pth[i][1]-pth[i-1][1]);seg.push(d);L+=d}for(let s2=0;s2<3;s2++){let d=((k*1.6+s2*.33)%1)*L;let i=0;while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++}const q=d/seg[i];const x=lerp(pth[i][0],pth[i+1][0],q),y=lerp(pth[i][1],pth[i+1][1],q);c.shadowColor='#7fe8ff';c.shadowBlur=30;circ(x,y,14,'#fff',0);c.shadowBlur=0}}
  c.restore();c.lineWidth=10;c.strokeStyle=INK;c.strokeRect(-380,-230,760,460);c.restore()}
 burst('БАМ!',710,1150,pr(t,58.5,59.3),'#ffd23f','#ff3b2f',.8);burst('БИП!',1060,900,pr(t,61.36,62.1),'#3dff7a','#151820',.55)},1.05);
// 15a heli takeoff
function roofNightBG(scrollY=0){sky(['#0e1430','#3a2c6a']);const v=vis();for(let i=0;i<60;i++){c.fillStyle='#fff';c.fillRect(hs(i)*1600-300,v.y0+hs(i+3)*(GY-v.y0-300),3,3)}city(0,0,GY+200,14,'#1c2244','#ffd76a',300,900,160,.35);
 rr(-400,GY,2000,1200,0,'#3b3550');c.fillStyle='#4c4566';c.fillRect(-400,GY,2000,20);circ(860,GY+60,0);c.save();c.translate(850,GY+40);c.scale(1,.25);circ(0,0,200,'#ffd23f',6);c.font='220px Russo';c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText('H',0,10);c.restore();
 tube([[100,GY],[100,GY-300]],'#555',8);circ(100,GY-300,10,Math.sin(T*6)>0?'#ff3b2f':'#5a1a1a',4)}
shot(63.25,65.5,t=>({x:700,y:lerp(1150,980,eio(pr(t,63.6,65.5))),z:.85}),t=>{roofNightBG();const up=ein(pr(t,63.64,65.6));
 heli(850+up*300,GY-140-up*700,.9,1,{tilt:-.12*up,boss:{look:[-.5,0]},rsp:1});dust(850,GY,63.64,14,5,1.5);
 person(Object.assign(stand(t),{x:330,y:GY,s:1.0,mouth:'open',eyes:'wide',brow:'worry',look:[1,-.8],seed:6,aF:1.2,eF:.3}),H_(t));bike(120,GY,.9,1,{drill:1,bat:1,mot2:1})},1.0);
// 15b bike transforms & flies
shot(65.5,72.0,t=>{const ry=eio(pr(t,69.04,70.5));return {x:lerp(540,600,ry),y:lerp(1150,950,ry),z:.9}},t=>{roofNightBG();const fold=eio(pr(t,66.36,66.96)),rot=eback(pr(t,67.92,68.4));const lift=eio(pr(t,69.04,70.2)),wob=pr(t,70,71.9);
 heli(lerp(820,900,pr(t,65.5,72))+wob*250,lerp(650,520,pr(t,65.5,72))-wob*220,.6,1,{tilt:-.15,boss:{mouth:'grin',look:[-1,.3]}});
 const by=GY-lift*500+Math.sin(t*4)*10*lift,bx=lerp(420,500,lift);const tilt=lift*(-.08+Math.sin(t*5)*.05*wob);
 bike(bx,by,1.1,1,{fold,rot,drill:1,bat:1,mot2:1,tilt});const r=rideHero(bx,by,1.1,1,t,{p:{mouth:t<69?'smirk':t<70?'grin':'grit',brow:'angry',look:t<67.9?[-.3,.7]:[1,-.7],seed:6}});
 if(t>70.2)sweat(r.head[0],r.head[1]-140,70.2);dust(bx,GY,69.04,12,6,1.4);
 burst('КЛАЦ!',300,1180,pr(t,66.36,67.0),'#ffd23f','#ff3b2f',.55);burst('ВЖУХ!',760,1250,pr(t,69.04,69.9),'#7fe8ff','#151820',.75)});
// 16a jetpack + armor + discharge
function highSkyBG(scroll){sky(['#1a2a6a','#6a5ab0','#f7a06a']);const v=vis();for(let i=0;i<8;i++){const x=((i*400-scroll*.6)%2400+2400)%2400-600,y=600+hs(i)*1400;c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(x,y,200+hs(i)*100,50,0,0,7);c.ellipse(x+100,y-30,120,50,0,0,7);c.fill()}city(scroll,.05,v.y1+50,15,'#3a3a6a','#ffd76a',100,300,90,.4)}
shot(72.0,77.25,t=>({x:600,y:1000,z:.9}),t=>{highSkyBG(t*200);const go=pr(t,75.6,76.15);
 const hx=lerp(1000,900,pr(t,72,76))+Math.sin(t*1.3)*30,hy=lerp(560,640,pr(t,72,76));const hit=t>=76.16;heli(hx,hy+(hit?eio(pr(t,76.4,77.25))*300:0),.65,1,{tilt:-.1+(hit?.15:0),boss:{mouth:hit?'open':'grin',eyes:hit?'wide':null,look:[-1,.2]},smoke:hit?1:0,rsp:hit?lerp(1,.3,pr(t,76.2,77)):1});
 const bx=380,by=1350+Math.sin(t*4)*12;bike(bx-go*60,by+go*120,1.0,1,{fold:1,rot:1,drill:1,bat:1,mot2:1});
 let r;if(go<=0){r=rideHero(bx,by,1.0,1,t,{p:{mouth:t<73.2?'grit':'grin',brow:'angry',look:[1,-.4],seed:6,flame:pr(t,73.2,73.5)*.6}})}
 else{const x=lerp(bx,700,eout(go)),y=lerp(by,1050,eout(go));const ex=hit?eback(pr(t,76.16,76.3)):0;r=person({x,y,s:1.0,f:1,lean:.5-.2*ex,lF:.4,kF:.6,lB:.1,kB:.9,aF:lerp(-.4,1.9,ex),eF:0,aB:-.5,eB:.8,mouth:'grit',brow:'angry',look:[1,-.6],seed:6,flame:1,hd:-.2},H_(t))}
 if(t>73.2&&t<75.6)sparks(r.chest[0],r.chest[1],73.3,10,13,'#7fe8ff',500,.5);
 if(hit&&t<77.0){lightning(r.hand[0]+20,r.hand[1],hx-30,hy-80,21,14);lightning(r.hand[0]+20,r.hand[1],hx+10,hy-40,23,7);sparks(hx-20,hy-60,76.2,30,17,'#7fe8ff',800)}
 burst('КЛАЦ!',260,1050,pr(t,72.52,73.2),'#ffd23f','#ff3b2f',.55);burst('БА-БАХ!',720,820,pr(t,76.16,77.2),'#7fe8ff','#151820',.95)});
// 16b plaza landing
function plazaBG(){sky(['#f7a06a','#ffd9a8']);city(0,0,GY-220,17,'#b48a8a','#fff1b0',300,700,260,.2);const v=vis();c.fillStyle='#c9b9a6';c.fillRect(v.x0,GY-220,v.x1-v.x0,v.y1-GY+220);c.strokeStyle='#ad9c88';c.lineWidth=4;for(let i=-10;i<20;i++)ln(540+i*60,GY-220,540+i*240,v.y1);for(let y=GY-200;y<v.y1;y+=60+ (y-GY)*.2)ln(v.x0,y,v.x1,y)}
shot(77.25,79.32,t=>({x:560,y:1060,z:.9}),t=>{plazaBG();const lk=eio(pr(t,77.3,78.4));heli(640,lerp(700,GY-140,lk)+(t>78.4?Math.sin((t-78.4)*20)*6*(1-pr(t,78.4,79)):0),.85,1,{tilt:.05*(1-lk),boss:{mouth:'frown',eyes:t>78.4?'x':'wide',look:[0,0]},smoke:.6,rsp:lerp(.3,.05,lk)});
 dust(640,GY,78.4,16,8,1.8);const hk=eio(pr(t,77.4,78.6));const fl=1-pr(t,78.6,78.9);
 const p=Object.assign(stand(t),{x:lerp(230,260,hk),y:lerp(900,GY,hk),s:1.05,mouth:'grin',brow:'angry',look:[1,0],seed:6,flame:fl});if(hk<1){p.lF=.3;p.kF=.5;p.lB=.1;p.kB=.6}if(t>78.7){p.aF=-.3;p.handB=[60,-260];p.handF=[70,-250]}person(p,H_(t));
 burst('БУМ!',820,1200,pr(t,78.4,79.2),'#ffd23f','#ff3b2f',.9)},1.0);
// 17 finale
shot(79.32,TOTAL,t=>({x:560,y:lerp(1060,980,pr(t,79.3,91)),z:lerp(.95,1.08,eio(pr(t,79.3,91)))}),t=>{sky(['#3a2c6a','#d0507a','#ffb05a']);circ(560,1250,260,null);c.fillStyle='#ffd76a';c.fill();
 city(0,0,GY+120,19,'#2a1f44','#ffb85a',300,700,190,.3);city(0,0,GY+400,20,'#1b1430','#ff9a4a',200,500,150,.25);
 for(let i=0;i<5;i++){const x=(200+i*180+T*40)%1300-100,y=700+hs(i)*200+Math.sin(T*3+i)*10;c.lineWidth=5;c.strokeStyle='#2a1f44';c.beginPath();c.moveTo(x-20,y);c.quadraticCurveTo(x-10,y-12+Math.sin(T*10+i)*8,x,y);c.quadraticCurveTo(x+10,y-12+Math.sin(T*10+i)*8,x+20,y);c.stroke()}
 bike(880,1500+Math.sin(t*3)*14,.75,1,{fold:1,rot:1,drill:1,bat:1,mot2:1});drone(250,1050+Math.sin(t*2.3)*20,1.1);
 const pose=eback(pr(t,86.72,87.1));const p={x:560,y:1330+Math.sin(t*2)*16,s:1.2,f:1,lean:.05,lF:.15,kF:.25,lB:-.1,kB:.4,aF:lerp(.4,-2.8,pose),eF:lerp(.6,-.2,pose),aB:-.4,eB:.9,handB:pose>.5?[60,-250]:null,mouth:'grin',brow:pose>.5?'angry':null,look:[-.3+.3*pose,.2],seed:6,flame:.8,hd:-.05};const r=person(p,H_(t));
 if(Math.sin(T*7)>.2)lightning(r.chest[0]-40,r.chest[1]-60,r.chest[0]-90,r.chest[1]-120,31,3);if(Math.sin(T*5+1)>.4)lightning(r.hand[0],r.hand[1],r.hand[0]+50,r.hand[1]+40,33,3);
 radial(r.chest[0],r.chest[1],pr(t,86.72,87.0)*.6*(1-pr(t,90.5,91.5)),'rgba(255,240,180,.35)');
 const pk=eback(pr(t,84.1,84.5))*(1-eio(pr(t,86.5,86.8)));if(pk>0){c.save();c.translate(820,1520);c.rotate(.12);c.scale(pk,pk);rr(-170,-210,340,400,6,'#fff',8);c.save();c.beginPath();c.rect(-145,-185,290,300);c.clip();c.fillStyle='#7fc8f0';c.fillRect(-145,-185,290,300);person(Object.assign(stand(8),{x:0,y:230,s:.6,mouth:'grin',seed:6}),H_(8.5));c.restore();c.strokeStyle=INK;c.lineWidth=5;c.strokeRect(-145,-185,290,300);c.font='38px Russo';c.textAlign='center';c.fillStyle='#333';c.fillText('ДЕНЬ 1',0,160);c.restore()}
 const lg=eback(pr(t,87.6,88.1));if(lg>0){c.save();c.translate(560,1610);c.scale(lg,lg);c.rotate(-.04);c.font='170px Russo';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=26;c.strokeStyle=INK;c.strokeText('ВОЛЬТ',0,0);const g=c.createLinearGradient(0,-80,0,80);g.addColorStop(0,'#ffe27a');g.addColorStop(1,'#ff8a1f');c.fillStyle=g;c.fillText('ВОЛЬТ',0,0);c.translate(-300,0);bolt(70,'#7fe8ff',8);c.restore()}});

// ---------- overlay ----------
const KEY=new Set('супергероем костюм велошлем очки перчатки вор мотор пятьдесят дрон электрошокер перчатки-то резиновые батарею шокер мотоцикле аккумулятор второй сто двадцать стену магниты пружины четыре бутылки щита стекло складе сигнализации ворота вертолёте винта ранец мощности разряд спасён легенда'.split(' '));
const clean=s=>s.replace(/[.,:!?—…]/g,'').trim();
const GROUPS=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cur.map(j=>clean(WORDS[j][0])).join(' ').length;if(/[.,:!?…—]$/.test(w[0])||gap>.3||cur.length>=3||len>13||!nx){GROUPS.push(cur);cur=[]}})}
function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
 if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px Russo`;
 const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase()),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
 let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px Russo`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
 const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
 for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
function drawTag(text,sx,sy,p,col='#ffd23f'){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px Russo`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
 let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';g2.strokeStyle='#121a24';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();
 g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle=col;g2.fill();g2.stroke();g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
 g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle=col;g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#121a24';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
function badge(text,x,y,p,bg='#3a8fd9',fg='#ffffff',size=58){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px Russo`;const tw=g2.measureText(text).width,bw=tw+44*FS,bh=size*1.5*FS;g2.translate(x,y);g2.scale(s,s);g2.lineJoin='round';
 g2.beginPath();g2.roundRect(-bw/2,-bh/2,bw,bh,20*FS);g2.fillStyle=bg;g2.fill();g2.lineWidth=6*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle=fg;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,0,3*FS);g2.restore()}
function bar(label,v,p,txt){const x=W*.5,y=H*.87,bw=W*.62,bh=46*FS;g2.save();g2.globalAlpha=p;g2.font=`${40*FS}px Russo`;g2.textAlign='left';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=8*FS;g2.strokeStyle='#121a24';
 const lt=`${label} ${txt}`;g2.strokeText(lt,x-bw/2,y-48*FS);g2.fillStyle='#fff';g2.fillText(lt,x-bw/2,y-48*FS);g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.fillStyle='rgba(20,26,36,.75)';g2.fill();
 g2.beginPath();g2.roundRect(x-bw/2+5*FS,y-bh/2+5*FS,Math.max(bh-10*FS,(bw-10*FS)*v),bh-10*FS,(bh-10*FS)/2);g2.fillStyle=`hsl(${lerp(25,195,v)},90%,55%)`;g2.fill();g2.lineWidth=6*FS;g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.stroke();g2.restore()}
const ws=(x,y)=>[((x-CAM.x)*CAM.z+540)*FS,((y-CAM.y)*CAM.z+960)*FS];
// [text,a,b,x,y] in logical SCREEN coords
const TAGS=[['ВЕЛОШЛЕМ',5.0,6.5,540,560],['ОЧКИ',5.75,6.9,600,470],['ПЕРЧАТКИ',8.0,8.9,700,900],['МОТОР',16.75,17.9,330,1180],['ДРОН',23.15,24.0,700,640],
 ['РЕЗИНА',27.75,29.1,560,1000],['БАТАРЕЯ',31.5,33.1,430,1200],['АККУМУЛЯТОР',38.95,40.3,330,1010],['МОТОР №2',40.6,41.5,520,1180],['БОТИНКИ',46.5,48.0,560,1430],
 ['ЩИТ',53.65,54.7,420,1130],['СИГНАЛИЗАЦИЯ',59.95,60.3,960,1040],['ВИНТЫ',68.0,69.2,520,1080],['РЕАКТИВНЫЙ РАНЕЦ',72.6,73.9,280,1090],['БРОНЯ',73.95,75.4,450,1000]];
function overlay(t){c.setTransform(1,0,0,1,0,0);
 for(const [txt,a,b,x,y] of TAGS){if(t<a||t>=b)continue;drawTag(txt,x*FS,y*FS,pr(t,a,a+.25)*(1-pr(t,b-.12,b)))}
 const bp=(a,b)=>pr(t,a,a+.3)*(1-pr(t,b-.15,b));
 if(t>=18.1&&t<19.55)badge('50 КМ/Ч',W*.5,H*.3,bp(18.1,19.55),'#ff8a1f');
 if(t>=41.2&&t<42.65)badge('120 КМ/Ч',W*.5,H*.3,bp(41.2,42.65),'#e8483b');
 if(t>=48.7&&t<50.6){const [sx,sy]=ws(WALLX-60,(GY+DECK)/2);badge('4 М',sx-110*FS,sy,bp(48.7,50.6),'#2c7be5')}
 if(t>=74.2&&t<75.7){const v=eio(pr(t,74.3,75.5));bar('МОЩНОСТЬ',v,pr(t,74.2,74.4)*(1-pr(t,75.5,75.7)),Math.round(v*100)+'%')}
 caption(t)}

// ---------- main ----------
const SHK=[[44.96,.6,26],[34.4,.3,12],[49.84,.4,16],[55.45,.4,14],[58.5,.3,12],[76.16,.8,22],[78.4,.5,18],[16.67,.2,8],[69.04,.3,10],[1.96,.25,10]];
window.renderAt=function(t){T=t;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);let si=SHOTS.findIndex(s=>t>=s.a&&t<s.b);if(si<0)si=SHOTS.length-1;const S=SHOTS[si];const lt=t;
 CAM=S.cam(lt);const punch=1+.05*(1-eout(pr(t,S.a,S.a+.35)))*(si>0?1:0);CAM={x:CAM.x,y:CAM.y+(S.dy==null?-60:S.dy),z:CAM.z*punch*(S.zk||1.25)};
 let sx=0,sy=0;for(const [a,d,amp] of SHK){if(t>=a&&t<a+d){const k=(1-(t-a)/d)*amp;sx+=Math.sin(t*93)*k;sy+=Math.cos(t*71)*k}}
 c.setTransform(FS*CAM.z,0,0,FS*CAM.z,FS*(540-CAM.x*CAM.z+sx),FS*(960-CAM.y*CAM.z+sy));c.lineJoin='round';c.lineCap='round';
 S.draw(lt);
 c.setTransform(1,0,0,1,0,0);const fl=si>0?1-pr(t,S.a,S.a+.14):0;if(fl>0){c.fillStyle=`rgba(255,255,255,${fl*.55})`;c.fillRect(0,0,W,H)}
 // vignette
 const g=c.createRadialGradient(W/2,H/2,W*.45,W/2,H/2,H*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,W,H);
 overlay(t);const fo=pr(t,TOTAL-1.2,TOTAL-.1);if(fo>0){c.fillStyle=`rgba(0,0,0,${fo})`;c.fillRect(0,0,W,H)}}
document.fonts.load('80px Russo').then(()=>{window.renderAt(0);window.ready=true},1.0);
