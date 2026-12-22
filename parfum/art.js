// «Best Parfum»: рисование. Аниме-персонажи (один риг), флаконы, косметика, фоны. Всё в логических 1080x1920.
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,k)=>a+(b-a)*k,pr=(t,a,b)=>cl((t-a)/(b-a)),es=x=>{x=cl(x);return x*x*(3-2*x)},
 eo=x=>1-Math.pow(1-cl(x),3),eb=x=>{if(x<=0)return 0;if(x>=1)return 1;const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const INK='#3b1d2e';let g=null;
const F=(s)=>`${s}px Russo`;
let LP=()=>{};function P(f){LP=f;g.beginPath();f(g)}
function fs(fill,lw=6,ink=INK){if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=ink;g.lineJoin=g.lineCap='round';g.stroke()}}
function lg(x0,y0,x1,y1,...s){const G=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>G.addColorStop(i/(s.length-1),c));return G}
function rg(x,y,r,...s){const G=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>G.addColorStop(i/(s.length-1),c));return G}
function rr(x,y,w,h,r){P(c=>c.roundRect(x,y,w,h,r))}
function line(a,w,c){g.beginPath();g.moveTo(a[0],a[1]);if(a.length==6)g.quadraticCurveTo(a[2],a[3],a[4],a[5]);else for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()}
function cap(x0,y0,x1,y1,w,c){line([x0,y0,x1,y1],w+9,INK);line([x0,y0,x1,y1],w,c)}
function clipDo(f){const q=LP;g.save();g.clip();f();g.restore();P(q)} // путь восстанавливаем: canvas его не хранит в save()
function star(x,y,r,c='#fff',rot=0){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.quadraticCurveTo(0,0,Math.cos(a+Math.PI/2)*r,Math.sin(a+Math.PI/2)*r)}g.fillStyle=c;g.fill();g.restore()}
function text(s,x,y,size,c,o,ow,al='center'){g.font=F(size);g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(o){g.lineWidth=ow;g.strokeStyle=o;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}

/* ---------- флаконы ---------- */
const COL=[['#ffd9e6','#f27fa5'],['#fff0c2','#e8a93c'],['#d8ecff','#5b9fe0'],['#e9dcff','#9a74dc'],['#d6f7e6','#45b48a'],['#ffe0cc','#ee8150'],['#f4f0ea','#b9a48c'],['#ffd0d4','#cf3450'],['#4a4560','#1f1b30'],['#cdf3f5','#2ba3b4']];
function bottle(x,y,h,type,ci,lw=5,label=0){const [a,b]=COL[ci%COL.length],w=h*[.62,.5,.74,.56,.66,.44,.6,.7][type%8],bh=h*.7;g.save();g.translate(x,y);type%=8;
 const top=-bh,gold=lg(-h*.15,0,h*.15,0,'#a8752a','#ffe9a8','#d9a440','#8f5f1e');
 rr(-h*.07,top-h*.09,h*.14,h*.11,2);fs(gold,lw*.8);
 if(type==2||type==6){g.beginPath();g.arc(0,top-h*.18,h*.125,0,7);fs(type==2?rg(-h*.04,top-h*.22,h*.18,'#fff',b):gold,lw)}
 else if(type==4){P(c=>{c.moveTo(0,top-h*.33);c.quadraticCurveTo(h*.17,top-h*.16,h*.08,top-h*.07);c.lineTo(-h*.08,top-h*.07);c.quadraticCurveTo(-h*.17,top-h*.16,0,top-h*.33)});fs(gold,lw)}
 else {rr(-h*.12,top-h*.29,h*.24,h*.21,h*.03);fs(type%3?gold:lg(-h*.12,0,h*.12,0,'#2b2233','#6d6078','#2b2233'),lw)}
 P(c=>{if(type==0)c.roundRect(-w/2,top,w,bh,h*.06);else if(type==1)c.roundRect(-w/2,top,w,bh,[h*.2,h*.2,h*.04,h*.04]);
  else if(type==2)c.ellipse(0,-bh*.5,w/2,bh*.5,0,0,7);else if(type==3){c.moveTo(-w*.28,top);c.lineTo(w*.28,top);c.lineTo(w/2,0);c.lineTo(-w/2,0);c.closePath()}
  else if(type==4){c.moveTo(0,top);c.bezierCurveTo(w*.9,-bh*.75,w*.45,-bh*.1,w*.3,0);c.lineTo(-w*.3,0);c.bezierCurveTo(-w*.45,-bh*.1,-w*.9,-bh*.75,0,top)}
  else if(type==5)c.roundRect(-w/2,top,w,bh,h*.03);else if(type==6){c.moveTo(-w*.3,top);c.lineTo(w*.3,top);c.lineTo(w/2,top+bh*.3);c.lineTo(w/2,-bh*.2);c.lineTo(w*.34,0);c.lineTo(-w*.34,0);c.lineTo(-w/2,-bh*.2);c.lineTo(-w/2,top+bh*.3);c.closePath()}
  else {c.moveTo(-w*.2,top);c.quadraticCurveTo(-w*.1,-bh*.55,-w/2,-bh*.25);c.quadraticCurveTo(-w/2,0,-w*.3,0);c.lineTo(w*.3,0);c.quadraticCurveTo(w/2,0,w/2,-bh*.25);c.quadraticCurveTo(w*.1,-bh*.55,w*.2,top);c.closePath()}});
 fs(lg(0,top,0,0,a,b),0);clipDo(()=>{g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-w/2,top,w,bh*.2);g.fillStyle='rgba(60,10,50,.18)';g.fillRect(w*.22,top,w,bh);g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(-w*.38,top+bh*.1);g.lineTo(-w*.24,top+bh*.1);g.lineTo(-w*.3,-bh*.1);g.lineTo(-w*.4,-bh*.1);g.fill()});fs(null,lw);
 if(type!=4&&type!=7){rr(-w*.24,-bh*.52,w*.48,bh*.26,3);fs('rgba(255,252,240,.95)',lw*.45);if(label){text('BEST',0,-bh*.44,h*.062,'#8a5a1c');text('PARFUM',0,-bh*.345,h*.052,'#8a5a1c')}else{line([-w*.14,-bh*.43,w*.14,-bh*.43],lw*.4,'#b98a3a');line([-w*.09,-bh*.35,w*.09,-bh*.35],lw*.4,'#b98a3a')}}
 g.restore()}

/* ---------- косметика (база внизу, y=0) ---------- */
function lipstick(x,y,h,c='#d8264a',up=1,lw=5){g.save();g.translate(x,y);const w=h*.3;const u=h*.34*up;
 P(k=>{k.moveTo(-w*.33,-h*.55);k.lineTo(-w*.33,-h*.62-u*.6);k.quadraticCurveTo(-w*.1,-h*.66-u,w*.33,-h*.6-u*1.05);k.lineTo(w*.33,-h*.55);k.closePath()});fs(lg(-w*.3,0,w*.3,0,c,'#ff7f92',c),lw);
 rr(-w*.4,-h*.62,w*.8,h*.2,3);fs(lg(-w*.4,0,w*.4,0,'#b27e2c','#fff0b8','#a8752a'),lw);rr(-w*.5,-h*.45,w,h*.45,h*.03);fs(lg(-w/2,0,w/2,0,'#241a2c','#75647e','#241a2c'),lw);line([-w*.5,-h*.38,w*.5,-h*.38],lw,'#e4b650');g.restore()}
function cream(x,y,h,lid=0,lw=5,c='#f6a9bf'){g.save();g.translate(x,y);const w=h*1.5;
 if(lid>0){P(k=>{k.moveTo(-w*.4,-h*.6);k.bezierCurveTo(-w*.3,-h*.95,w*.05,-h*.8,w*.02,-h*1.12);k.bezierCurveTo(w*.25,-h*.95,w*.4,-h*.8,w*.4,-h*.6);k.closePath()});fs('#fffaf2',lw);line([-w*.22,-h*.68,0,-h*.86,w*.22,-h*.7],lw*.7,'#ecd3cf')}
 rr(-w/2,-h*.6,w,h*.6,h*.14);fs(lg(0,-h*.6,0,0,'#fff',c),lw);rr(-w*.26,-h*.42,w*.52,h*.26,4);fs('#fffaf0',lw*.5);text('CREAM',0,-h*.28,h*.13,'#a8752a');
 g.save();g.translate(w*.5*lid,-h*.6-h*.75*lid);g.rotate(.5*lid);rr(-w*.53,-h*.36,w*1.06,h*.36,h*.07);fs(lg(-w/2,0,w/2,0,'#b27e2c','#fff0b8','#c9963a','#a8752a'),lw);g.restore();g.restore()}
function mascara(x,y,h,out=0,lw=5){g.save();g.translate(x,y);const w=h*.15;
 g.save();g.translate(w*2.6*out,-h*.52-h*.14*out);g.rotate(.32*out);if(out>.05){line([0,0,0,h*.34],w*.24,INK);for(let i=0;i<13;i++)line([-w*.42,h*(.12+i*.018),w*.42,h*(.11+i*.018)],lw*.8,'#241a2c')}
 rr(-w/2,-h*.48,w,h*.48,w*.3);fs(lg(-w/2,0,w/2,0,'#b27e2c','#fff0b8','#a8752a'),lw);g.restore();
 rr(-w/2,-h*.52,w,h*.52,w*.2);fs(lg(-w/2,0,w/2,0,'#4d2d86','#b18af0','#4d2d86'),lw);line([-w*.2,-h*.42,-w*.2,-h*.1],lw,'rgba(255,255,255,.6)');g.restore()}
function powder(x,y,h,op=1,lw=5){g.save();g.translate(x,y);const w=h*.62;
 if(op>.02){g.save();g.translate(0,-h*.24);g.scale(1,op);g.beginPath();g.ellipse(0,-h*.36,w,h*.36,0,0,7);fs(lg(-w,0,w,0,'#b27e2c','#fff0b8','#c08a34'),lw);g.beginPath();g.ellipse(0,-h*.36,w*.84,h*.29,0,0,7);fs(lg(-w,-h*.6,w,0,'#e8f6ff','#a9d0ee','#f5fbff'),lw*.7);line([-w*.4,-h*.28,-w*.05,-h*.5],lw*1.6,'rgba(255,255,255,.9)');g.restore()}
 g.beginPath();g.ellipse(0,-h*.12,w,h*.17,0,0,7);fs(lg(-w,0,w,0,'#a8752a','#ffe9a8','#b27e2c'),lw);g.beginPath();g.ellipse(0,-h*.17,w*.95,h*.15,0,0,7);fs('#fff2d6',lw);g.beginPath();g.ellipse(0,-h*.17,w*.74,h*.1,0,0,7);fs('#f3bfa2',lw*.7);g.restore()}
function bag(x,y,h,lw=6,part=0){g.save();g.translate(x,y);const w=h*.78; // part: 0 всё, 1 зад, 2 перед
 if(part!=2){P(c=>{c.moveTo(-w*.2,-h);c.bezierCurveTo(-w*.2,-h*1.36,w*.2,-h*1.36,w*.2,-h)});fs(null,lw*2.2);P(c=>{c.moveTo(-w*.2,-h);c.bezierCurveTo(-w*.2,-h*1.36,w*.2,-h*1.36,w*.2,-h)});fs(null,lw,'#e58aa8');
  P(c=>{c.moveTo(-w/2,-h);c.lineTo(-w*.38,-h*1.07);c.lineTo(w*.5,-h*1.07);c.lineTo(w/2,-h)});fs('#d8b9a4',lw);
  for(let i=0;i<5;i++){P(c=>{const q=-w*.4+i*w*.19;c.moveTo(q-w*.1,-h*.95);c.lineTo(q,-h*(1.12+.05*(i%2)));c.lineTo(q+w*.12,-h*.95)});fs(i%2?'#ffd3e0':'#fff',lw*.7)}}
 if(part!=1){P(c=>{c.moveTo(-w/2,-h);c.lineTo(w/2,-h);c.lineTo(w*.47,0);c.lineTo(-w*.47,0);c.closePath()});fs(lg(-w/2,0,w/2,0,'#fffaf2','#fff4e4','#f1d9c8'),0);clipDo(()=>{g.fillStyle='rgba(150,80,80,.13)';g.beginPath();g.moveTo(w*.3,-h);g.lineTo(w/2,-h);g.lineTo(w/2,0);g.lineTo(w*.36,0);g.fill();g.fillStyle='#f08fb0';g.fillRect(-w,-h*.2,w*2,h*.06)});fs(null,lw);
  text('BEST',0,-h*.62,h*.15,'#a8752a');text('PARFUM',0,-h*.45,h*.13,'#a8752a');
  g.save();g.translate(0,-h*.95);for(const s of[-1,1]){P(c=>{c.moveTo(0,0);c.bezierCurveTo(s*w*.1,-h*.13,s*w*.3,-h*.1,s*w*.26,0);c.bezierCurveTo(s*w*.3,h*.1,s*w*.1,h*.09,0,0)});fs('#f27fa5',lw*.8)}g.beginPath();g.arc(0,0,h*.035,0,7);fs('#ffb3cb',lw*.8);g.restore()}
 g.restore()}
function money(x,y,s,a=0){g.save();g.translate(x,y);g.rotate(a);for(let i=3;i>=0;i--){g.save();g.rotate(-.3+i*.17);rr(-20*s,-175*s,84*s,175*s,5*s);fs(['#bfe8cf','#a9dcc0','#c9ecd6','#97d1b2'][i],5*s);g.beginPath();g.arc(22*s,-95*s,24*s,0,7);fs('#e8f8ee',3*s,'#3f8a66');line([-6*s,-155*s,50*s,-155*s],4*s,'#3f8a66');line([-6*s,-25*s,50*s,-25*s],4*s,'#3f8a66');g.restore()}g.restore()}

/* ---------- персонаж ---------- */
function ik(sx,sy,hx,hy,a,b,bend){let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1;const m=(a+b)*.995;if(d>m){dx*=m/d;dy*=m/d;d=m;hx=sx+dx;hy=sy+dy}const A=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)),t=Math.atan2(dy,dx)+bend*A;return[sx+Math.cos(t)*a,sy+Math.sin(t)*a,hx,hy]}
function sleeve(sx,sy,ex,ey,hx,hy,w0,w1,w2,fill,sh){ // рукав: контур по кривой плечо-локоть-кисть
 const L=[],R=[],n=16;const B=k=>{const q=1-k,cx=2*ex-(sx+hx)/2,cy=2*ey-(sy+hy)/2,mx=lerp(ex,cx,.55),my=lerp(ey,cy,.55);return[q*q*sx+2*q*k*mx+k*k*hx,q*q*sy+2*q*k*my+k*k*hy]};
 for(let i=0;i<=n;i++){const k=i/n,p=B(k),a=B(Math.max(0,k-.02)),b=B(Math.min(1,k+.02)),t=Math.atan2(b[1]-a[1],b[0]-a[0]),w=(k<.5?lerp(w0,w1,k*2):lerp(w1,w2,k*2-1))/2;L.push([p[0]+Math.sin(t)*w,p[1]-Math.cos(t)*w]);R.push([p[0]-Math.sin(t)*w,p[1]+Math.cos(t)*w])}
 const path=c=>{c.moveTo(...L[0]);L.forEach(p=>c.lineTo(...p));R.slice().reverse().forEach(p=>c.lineTo(...p));c.arc(sx,sy,w0/2,0,7)};
 P(path);fs(null,12);P(path);g.fillStyle=fill;g.fill();clipDo(()=>{g.beginPath();const S=(sx+ex+hx)/3>0?R:R;S.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.lineWidth=w1*.62;g.strokeStyle=sh;g.stroke()});
 const e=B(.52);line([e[0]-w1*.3,e[1]-4,e[0],e[1]+8,e[0]+w1*.22,e[1]-6],4,INK);return Math.atan2(hy-B(.9)[1],hx-B(.9)[0])}
function hand(x,y,a,pose,skin,sh,m=1){g.save();g.translate(x,y);g.rotate(a);g.scale(1,m);
 if(pose=='hold'){cap(8,-14,44,-30,17,skin);rr(-10,-24,46,50,20);fs(skin,6);for(let i=0;i<4;i++)cap(26,-16+i*14,50,-14+i*13,12,skin)}
 else if(pose=='fist'){rr(-10,-26,56,54,22);fs(skin,6);for(let i=0;i<3;i++)line([28,-12+i*13,45,-12+i*13],4,INK)}
 else if(pose=='thumb'){cap(18,-20,26,-62,19,skin);rr(-10,-26,58,56,20);fs(skin,6);for(let i=0;i<3;i++)line([24,-8+i*13,46,-8+i*13],4,INK)}
 else {cap(8,-18,32,-46,16,skin);for(let i=0;i<4;i++){const q=-.2+i*.15,l=[74,82,78,64][i];cap(26,-15+i*10,26+Math.cos(q)*(l-26),-15+i*10+Math.sin(q)*(l-26),13,skin)}rr(-12,-24,48,50,18);fs(skin,0);line([-10,-24,24,-25],5,INK);line([-10,26,24,26],5,INK);line([10,-6,20,4,14,16],3.5,sh)}
 g.restore()}
function eye(x,y,s,o,C,gx,gy,kind){ // s: сторона (-1 левый), o: 0..1.3 открытость
 const w=C.ew,h=C.eh*Math.min(o,1.25);g.save();g.translate(x,y);
 if(o<.16){P(c=>{if(kind=='happy'){c.moveTo(-w,8);c.quadraticCurveTo(0,-24,w,8)}else{c.moveTo(-w,-2);c.quadraticCurveTo(0,20,w,-2)}});fs(null,9);if(C.fem)for(const k of[.55,.85])line(kind=='happy'?[s*w*k,0,s*(w*k+13),5]:[s*w*k,8,s*(w*k+10),20],5,INK);g.restore();return}
 P(c=>{c.moveTo(-w,h*.1);c.bezierCurveTo(-w*.8,-h*1.05,w*.7,-h*1.15,w,-h*.05*1);c.bezierCurveTo(w*.85,h*.8,-w*.6,h*1.0,-w,h*.1)});g.fillStyle='#fff';g.fill();
 clipDo(()=>{const ix=gx*7,iy=gy*5,iw=w*.66,ih=C.eh*.86*Math.min(1,.55+o*.45);g.beginPath();g.ellipse(ix,iy,iw,ih,0,0,7);g.fillStyle=lg(0,iy-ih,0,iy+ih,C.i0,C.i1,C.i2);g.fill();g.lineWidth=4;g.strokeStyle=C.i0;g.stroke();
  g.beginPath();g.ellipse(ix,iy-1,iw*.42,ih*.46,0,0,7);g.fillStyle='#1c0d18';g.fill();g.beginPath();g.ellipse(ix,iy+ih*.62,iw*.55,ih*.22,0,0,7);g.fillStyle='rgba(255,235,190,.6)';g.fill();
  g.fillStyle='rgba(70,30,60,.28)';g.fillRect(-w,-h*1.1,w*2,h*.52);g.fillStyle='#fff';g.beginPath();g.ellipse(ix-iw*.36,iy-ih*.42,iw*.34,ih*.27,-.3,0,7);g.fill();g.beginPath();g.arc(ix+iw*.42,iy+ih*.3,iw*.17,0,7);g.fill();if(kind=='star')star(ix+iw*.1,iy+ih*.1,iw*.5,'#fff')});
 P(c=>{c.moveTo(-w-1,h*.14);c.bezierCurveTo(-w*.8,-h*1.08,w*.7,-h*1.18,w+1,0)});fs(null,C.fem?11:9);
 if(C.fem){line([s*w,h*.0,s*(w+8),-h*.12,s*(w+14),-h*.42],7,INK);line([s*w*.8,-h*.45,s*(w+4),-h*.6,s*(w+7),-h*.85],5,INK)}
 line([-w*.45,h*.76,0,h*.86,w*.5,h*.68],3.5,'#8d5360');line([-w*.8,-h*.98-5,0,-h*1.28-6,w*.8,-h*1.02-4],3,'#a8646a');g.restore()}
const ADO={fem:1,skin:'#ffe3d1',sh:'#f3b9a5',ew:31,eh:36,i0:'#5a2a18',i1:'#a55a28',i2:'#f0b25a',hair:'#5a2c2a',hd:'#3c1a20',hl:'#c07458',coat:'#ee9ab2',cs:'#cf6d8d',sw:118,arm:[72,58,58]};
const SAI={fem:0,skin:'#f9d3b3',sh:'#e0a07c',ew:28,eh:25,i0:'#2c1710',i1:'#5e3620',i2:'#b57a42',hair:'#2a2230',hd:'#17111c',hl:'#6b6288',coat:'#fdfbff',cs:'#c9c8e2',sw:158,arm:[84,66,56]};
function person(C,p,t){p=Object.assign({x:0,y:0,s:1,turn:0,tilt:0,eye:1,mouth:0,gx:0,gy:0,brow:0,smile:1,hL:null,hR:null,pL:'open',pR:'open',lean:0,blush:.6},p);
 const f=C.fem,tn=p.turn,fx=tn*24,br=Math.sin(t*2.1+(f?0:1))*3,sway=Math.sin(t*1.7)*8+(p.wind||0);
 g.save();g.translate(p.x,p.y+br);g.scale(p.s,p.s);
 const sw=C.sw,hw=()=>{g.translate(0,150);g.rotate(p.tilt);g.translate(0,-150)};
 // волосы сзади
 if(f){g.save();hw();P(c=>{c.moveTo(-120,-60);c.bezierCurveTo(-175,120,-120,220,-185+sway,360);c.bezierCurveTo(-215+sway,450,-150+sway,500,-165+sway*1.6,560);c.bezierCurveTo(-90+sway,540,-70+sway,520,-40,430);c.lineTo(60,430);c.bezierCurveTo(80+sway,530,120+sway,540,170+sway*1.6,545);c.bezierCurveTo(150+sway,480,210+sway,430,180+sway,350);c.bezierCurveTo(125,230,170,120,120,-60);c.closePath()});fs(lg(0,-60,0,540,C.hd,C.hair,'#7c3f35'),7);g.restore()}
 // ноги
 if(p.full){const w=p.walk;for(const s of[-1,1]){const k=w!=null?Math.sin(w+(s>0?Math.PI:0)):0,u=w!=null?Math.max(0,Math.cos(w+(s>0?Math.PI:0)))*36:0,lx=s*46+k*34;
   if(f){P(c=>{c.moveTo(s*46-34,900);c.lineTo(s*46+34,900);c.lineTo(lx+26,1330-u);c.lineTo(lx+tn*34+44,1385-u);c.quadraticCurveTo(lx+tn*30,1402-u,lx-34,1392-u);c.lineTo(lx-28,1330-u);c.closePath()});fs(lg(0,900,0,1400,'#4a2a35','#7a4555'),7)}
   else{P(c=>{c.rect(s*56-48,560,96,790)});fs('#2f2b45',7);rr(s*56-52+tn*16,1340,110,52,20);fs('#241a2c',7)}}}
 // тело
 const L=p.lean;g.save();g.transform(1,0,-L,1,0,0);
 const arm=(s,h,pose)=>{const S=[s*(sw-14),236];h=h||[s*(sw+34),640];const z=cl(Math.hypot(h[0]-S[0],h[1]-S[1])/417*1.2,.62,1),E=[1,-1].map(b=>ik(S[0],S[1],h[0],h[1],212*z,205*z,b)),sc=q=>s*q[0]+q[1]*.8,e=sc(E[0])>sc(E[1])?E[0]:E[1];const a=sleeve(S[0],S[1],e[0],e[1],e[2],e[3],...C.arm,C.coat,C.cs);
  const A=(s<0?p.aL:p.aR);const an=A!=null?A:a;const it=s<0?p.iL:p.iR;if(it&&it.back){g.save();g.translate(e[2],e[3]);it.back();g.restore()}
  hand(e[2]+Math.cos(an)*6,e[3]+Math.sin(an)*6,an,pose,C.skin,C.sh,s<0?(p.mL||1):(p.mR||-1));
  // манжет
  g.save();g.translate(e[2],e[3]);g.rotate(a);rr(-26,-C.arm[2]*.56,24,C.arm[2]*1.12,8);fs(f?'#fff6ea':C.coat,6);g.restore();if(it&&it.front){g.save();g.translate(e[2],e[3]);it.front();g.restore()}};
 if(p.backArm=='L')arm(-1,p.hL,p.pL);if(p.backArm=='R')arm(1,p.hR,p.pR);
 if(f){ // пальто
  P(c=>{c.moveTo(-34,172);c.quadraticCurveTo(-60,196,-sw,214);c.bezierCurveTo(-sw-16,300,-92,380,-84,480);c.bezierCurveTo(-130,640,-165,850,-178+sway,1040);c.quadraticCurveTo(0,1075,178+sway,1040);c.bezierCurveTo(165,850,130,640,84,480);c.bezierCurveTo(92,380,sw+16,300,sw,214);c.quadraticCurveTo(60,196,34,172);c.closePath()});fs(lg(-150,200,150,1000,'#ffb6c9',C.coat,'#e487a4'),0);
  clipDo(()=>{g.fillStyle=C.cs;g.globalAlpha=.55;P(c=>{c.moveTo(sw+30,200);c.bezierCurveTo(70,320,40,420,58,500);c.bezierCurveTo(90,700,95,900,90,1100);c.lineTo(300,1100);c.closePath()});g.fill();P(c=>{c.moveTo(-84,470);c.quadraticCurveTo(-60,640,-95,900);c.lineTo(-60,900);c.quadraticCurveTo(-40,640,-84,470)});g.fill();g.globalAlpha=1});fs(null,7);
  P(c=>{c.moveTo(-40,170);c.lineTo(40,170);c.lineTo(26,330);c.lineTo(0,400);c.lineTo(-26,330);c.closePath()});fs('#fff6ea',5);line([0,240,0,390],3,'#dcbfae');for(let i=0;i<3;i++){g.beginPath();g.arc(0,255+i*44,5,0,7);fs('#ffe9a8',2.5)}
  for(const s of[-1,1]){P(c=>{c.moveTo(s*36,168);c.lineTo(s*92,206);c.lineTo(s*98,290);c.lineTo(s*70,286);c.lineTo(0,420);c.quadraticCurveTo(s*22,300,s*36,168)});fs(s>0?'#f3a3ba':'#ffc3d3',6)}
  line([4,420,8,700,2,1050],5,INK);rr(-90,456,180,46,10);fs('#d9708f',6);rr(-26,450,52,58,8);fs('#ffe39a',6);rr(-12,464,24,30,4);fs('#d9708f',4);
  if(p.badge!==0){g.beginPath();g.arc(-78,330,1,0,7)}
 }else{
  P(c=>{c.moveTo(-46,168);c.quadraticCurveTo(-90,200,-sw,218);c.bezierCurveTo(-sw-10,330,-122,460,-118,640);c.lineTo(-122,960);c.lineTo(122,960);c.lineTo(118,640);c.bezierCurveTo(122,460,sw+10,330,sw,218);c.quadraticCurveTo(90,200,46,168);c.closePath()});fs('#fdfbff',0);clipDo(()=>{g.fillStyle=C.cs;g.globalAlpha=.6;P(c=>{c.moveTo(sw+20,210);c.bezierCurveTo(90,330,100,500,92,660);c.lineTo(92,960);c.lineTo(240,960);c.closePath()});g.fill();g.globalAlpha=1});fs(null,7);
  // жилет-бордо
  P(c=>{c.moveTo(-74,200);c.lineTo(0,390);c.lineTo(74,200);c.lineTo(112,214);c.bezierCurveTo(104,300,128,420,120,650);c.lineTo(124,960);c.lineTo(-124,960);c.lineTo(-120,650);c.bezierCurveTo(-128,420,-104,300,-112,214);c.closePath()});fs(lg(-120,200,120,650,'#8d2f55','#6d1f43','#4e1433'),0);clipDo(()=>{g.fillStyle='rgba(30,0,25,.3)';P(c=>{c.moveTo(60,200);c.quadraticCurveTo(40,460,70,960);c.lineTo(160,960);c.lineTo(160,200);c.closePath()});g.fill()});fs(null,7);
  line([0,392,0,960],4,INK);for(let i=0;i<8;i++){g.beginPath();g.arc(0,430+i*56,8,0,7);fs('#ffdc82',4)}
  P(c=>{c.moveTo(-15,196);c.lineTo(15,196);c.lineTo(11,226);c.lineTo(24,350);c.lineTo(0,386);c.lineTo(-24,350);c.lineTo(-11,226);c.closePath()});fs(lg(-20,0,20,0,'#f2c25a','#d79b2e'),5);
  for(const s of[-1,1]){P(c=>{c.moveTo(s*46,160);c.lineTo(s*12,200);c.lineTo(s*50,254);c.lineTo(s*82,196);c.closePath()});fs('#fff',6)}
  rr(-106,318,84,38,8);fs('#ffe39a',5);text('SAIDAKBAR',-64,338,13,'#5c2a12');
 }
 // шея
 g.restore();
 P(c=>{const w=f?33:47;c.moveTo(-w,100);c.lineTo(-w,178);c.quadraticCurveTo(0,f?205:200,w,178);c.lineTo(w,100);c.closePath()});if(f){fs(C.skin,6);clipDo(()=>{g.fillStyle=C.sh;g.fillRect(-60,100,120,54)});P(c=>{c.moveTo(-40,166);c.quadraticCurveTo(0,188,40,166);c.lineTo(42,196);c.quadraticCurveTo(0,218,-42,196);c.closePath()});fs('#fff6ea',5)}else{fs(C.skin,6);clipDo(()=>{g.fillStyle=C.sh;g.fillRect(-60,100,120,54)})}
 // голова
 g.save();hw();
 if(!f||1)for(const s of[-1,1]){if(f)continue;g.beginPath();g.ellipse(s*102-fx*.3,24,20,30,s*.15,0,7);fs(C.skin,6);line([s*102-fx*.3,10,s*108-fx*.3,24,s*98-fx*.3,36],4,C.sh)}
 const fw=f?100:102,ch=f?142:152,jw=f?40:56;
 P(c=>{c.moveTo(-fw,-30);c.bezierCurveTo(-fw-2,44,-fw*.8,88,-jw+fx*.3,ch-22);c.quadraticCurveTo(-16+fx*.5,ch,fx*.5,ch);c.quadraticCurveTo(16+fx*.5,ch,jw+fx*.3,ch-22);c.bezierCurveTo(fw*.8,88,fw+2,44,fw,-30);c.bezierCurveTo(fw,-160,-fw,-160,-fw,-30)});fs(lg(0,-40,0,ch,C.skin,C.skin,'#ffd0bb'),0);
 clipDo(()=>{g.fillStyle=C.sh;g.globalAlpha=.55;P(c=>{c.moveTo(-110,-120);c.lineTo(110,-120);c.lineTo(110,-22);c.quadraticCurveTo(0,8,-110,-18);c.closePath()});g.fill();P(c=>{c.moveTo(110,-30);c.bezierCurveTo(84,40,84,80,30+fx*.4,ch);c.lineTo(120,ch);c.closePath()});g.fill();g.globalAlpha=1});fs(null,7);
 // щёки
 if(p.blush){g.globalAlpha=p.blush*(f?1:.5);for(const s of[-1,1]){const X=s*60+fx,Y=68;g.fillStyle=rg(X,Y,34,'rgba(255,110,130,.65)','rgba(255,110,130,0)');g.fillRect(X-40,Y-40,80,80);if(f)for(let i=-1;i<2;i++)line([X+i*11+4,Y-6,X+i*11-4,Y+7],3.5,'rgba(226,80,110,.75)')}g.globalAlpha=1}
 const ey=f?26:20;eye(-47+fx*(tn>0?1.1:.9),ey,-1,p.eye,C,p.gx,p.gy,p.ek);eye(47+fx*(tn<0?1.1:.9),ey,1,p.eye,C,p.gx,p.gy,p.ek);
 for(const s of[-1,1]){const X=s*48+fx,Y=(f?-32:-22)-p.brow*12;P(c=>{c.moveTo(X-s*26,Y+5-p.brow*2);c.quadraticCurveTo(X+s*4,Y-11,X+s*32,Y+6)});fs(null,f?6.5:12,f?'#5a2c2a':'#231a26')}
 line([fx*1.35,ey+34,fx*1.35+(tn<0?-7:7),ey+44,fx*1.35-1,ey+48],f?4:5,'#a35b52');
 // рот
 {const mx=fx*1.12,my=f?100:104,o=p.mouth,mw=(f?25:30)*(1-o*.12)*(p.mw||1);if(o<.1){P(c=>{c.moveTo(mx-mw,my-4*p.smile);c.quadraticCurveTo(mx,my+13*p.smile,mx+mw,my-4*p.smile)});fs(null,6,f?'#b03a52':'#7c3632');if(f)line([mx-8,my+15,mx,my+18,mx+8,my+15],3,'#e08a90')}
  else{const mh=10+o*32;P(c=>{c.moveTo(mx-mw,my-7);c.quadraticCurveTo(mx,my-1-4*(1-p.smile),mx+mw,my-7);c.bezierCurveTo(mx+mw*.92,my+mh*.9,mx+mw*.4,my+mh,mx,my+mh);c.bezierCurveTo(mx-mw*.4,my+mh,mx-mw*.92,my+mh*.9,mx-mw,my-7)});g.fillStyle='#8c2438';g.fill();clipDo(()=>{g.fillStyle='#fff';g.fillRect(mx-mw,my-10,mw*2,12+o*4);g.beginPath();g.ellipse(mx,my+mh*.98,mw*.62,mh*.45,0,0,7);g.fillStyle='#f5808e';g.fill()});fs(null,6,f?'#a02c46':INK)}}
 // волосы спереди
 if(f){
  for(const s of[-1,1]){P(c=>{c.moveTo(s*72,-110);c.bezierCurveTo(s*134,-70,s*122,60,s*112+sway*.4,150);c.bezierCurveTo(s*108+sway*.6,220,s*142+sway,260,s*118+sway*1.2,340);c.bezierCurveTo(s*96+sway,290,s*66+sway*.6,240,s*84+sway*.3,150);c.bezierCurveTo(s*96,80,s*98,10,s*84,-30);c.closePath()});fs(lg(0,-110,0,340,C.hair,C.hair,'#8a4a3c'),6);line([s*108,-20,s*108+sway*.2,60,s*98+sway*.4,150],5,C.hl)}
  P(c=>{c.moveTo(-122,20);c.bezierCurveTo(-158,-210,158,-210,122,20);c.bezierCurveTo(114,-20,104,-40,88,-62);c.bezierCurveTo(92,-34,86,-16,76,-2);c.bezierCurveTo(66,-40,40,-62,18,-88);c.bezierCurveTo(16,-50,-8,-22,-40,-6);c.bezierCurveTo(-32,-26,-30,-42,-32,-58);c.bezierCurveTo(-52,-34,-74,-16,-94,0);c.bezierCurveTo(-90,-20,-90,-34,-92,-46);c.bezierCurveTo(-108,-30,-118,-6,-122,20)});fs(lg(0,-150,0,10,'#6b3530',C.hair,C.hair),0);
  clipDo(()=>{P(c=>{c.moveTo(-116,-66);c.quadraticCurveTo(0,-136,116,-66);c.lineTo(100,-52);c.lineTo(84,-74);c.lineTo(60,-62);c.lineTo(42,-86);c.lineTo(14,-74);c.lineTo(-8,-92);c.lineTo(-36,-70);c.lineTo(-56,-82);c.lineTo(-80,-56);c.lineTo(-100,-62);c.closePath()});g.fillStyle=C.hl;g.fill();line([18,-150,20,-120,18,-88],4,C.hd);line([18,-150,-30,-110,-34,-58],4,C.hd);line([18,-150,70,-110,86,-62],4,C.hd)});fs(null,7);
  // заколка
  for(let i=0;i<3;i++){g.beginPath();g.arc(86+i*9,-92+i*17,9,0,7);fs('#fffaf0',4)}for(const s of[-1,1]){g.beginPath();g.arc(s*97,112,7,0,7);fs('#ffd76a',3.5)}
 }else{
  P(c=>{c.moveTo(-106,20);c.lineTo(-114,-34);c.bezierCurveTo(-140,-96,-112,-160,-66,-168);c.bezierCurveTo(-30,-206,60,-206,92,-164);c.bezierCurveTo(130,-140,134,-80,114,-34);c.lineTo(106,20);c.bezierCurveTo(98,-8,96,-26,94,-48);c.bezierCurveTo(70,-54,60,-66,52,-82);c.bezierCurveTo(30,-60,-10,-56,-44,-66);c.bezierCurveTo(-60,-58,-82,-50,-94,-46);c.bezierCurveTo(-96,-26,-98,-8,-106,20)});fs(lg(0,-190,0,0,'#3d3348',C.hair,C.hair),0);
  clipDo(()=>{P(c=>{c.moveTo(-100,-100);c.quadraticCurveTo(-10,-176,100,-110);c.lineTo(78,-104);c.lineTo(58,-124);c.lineTo(30,-112);c.lineTo(4,-134);c.lineTo(-26,-112);c.lineTo(-52,-122);c.lineTo(-76,-92);c.closePath()});g.fillStyle=C.hl;g.fill();line([-60,-168,10,-150,52,-82],4.5,C.hd);line([-70,-165,-60,-110,-44,-66],4.5,C.hd);line([0,-195,80,-150,94,-48],4.5,C.hd)});fs(null,7);
 }
 g.restore();
 g.save();g.transform(1,0,-L,1,0,0);if(p.backArm!='L')arm(-1,p.hL,p.pL);if(p.backArm!='R')arm(1,p.hR,p.pR);g.restore();
 if(p.bk){g.save();hw();P(c=>{c.moveTo(-122,20);c.bezierCurveTo(-158,-210,158,-210,122,20);c.bezierCurveTo(150,160,130,240,180+sway,360);c.bezierCurveTo(200+sway,450,150+sway,480,168+sway,550);c.bezierCurveTo(90+sway,520,60+sway,580,0+sway,556);c.bezierCurveTo(-60+sway,580,-90+sway,520,-168+sway,550);c.bezierCurveTo(-150+sway,480,-200+sway,450,-180+sway,360);c.bezierCurveTo(-130,240,-150,160,-122,20)});fs(lg(0,-150,0,560,'#6b3530',C.hair,'#7c3f35'),0);clipDo(()=>{for(let i=-3;i<4;i++)line([i*16,-140,i*52,120,i*46+sway,560],5,C.hd);P(c=>{c.moveTo(-130,-50);c.quadraticCurveTo(0,-110,130,-50);c.lineTo(100,-18);c.lineTo(66,-56);c.lineTo(30,-30);c.lineTo(0,-70);c.lineTo(-34,-32);c.lineTo(-70,-58);c.lineTo(-104,-16);c.closePath()});g.fillStyle=C.hl;g.fill()});fs(null,7);g.restore()}
 g.restore()}

/* ---------- фоны ---------- */
function mk(w,h,k,f){const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const o=g;g=c.getContext('2d');g.scale(k,k);f(w,h);g=o;c.lw=w;c.lh=h;return c}
function blur(src,r){const c=document.createElement('canvas');c.width=src.width/2;c.height=src.height/2;const x=c.getContext('2d');x.filter=`blur(${r*src.width/src.lw/2}px)`;x.drawImage(src,0,0,c.width,c.height);c.lw=src.lw;c.lh=src.lh;return c}
function shelfUnit(x,y,w,h,rows,seed,kind){ // арка с подсветкой
 P(c=>{c.moveTo(x-22,y+h);c.lineTo(x-22,y+w*.28);c.bezierCurveTo(x-22,y-w*.2,x+w+22,y-w*.2,x+w+22,y+w*.28);c.lineTo(x+w+22,y+h);c.closePath()});fs(lg(x,0,x+w,0,'#b27e2c','#ffe9a8','#d9a440','#a8752a'),6);
 P(c=>{c.moveTo(x,y+h);c.lineTo(x,y+w*.3);c.bezierCurveTo(x,y-w*.12,x+w,y-w*.12,x+w,y+w*.3);c.lineTo(x+w,y+h);c.closePath()});fs(lg(0,y,0,y+h,'#fff6df','#ffe3cf','#f9c9c4'),5);
 const rh=(h-w*.12)/rows;for(let r=0;r<rows;r++){const by=y+w*.12+rh*(r+1)-16;g.fillStyle=rg(x+w/2,by-rh*.45,w*.6,'rgba(255,255,255,.95)','rgba(255,240,200,0)');g.fillRect(x+3,by-rh+14,w-6,rh-16);
  const top=r==0?w*.1:0;let q=x+20+top,i=0;while(q<x+w-34-top){const s=seed+r*31+i*7.3,H=rh*(.5+.24*rnd(s));if(kind=='cos'){const k=Math.floor(rnd(s+1)*4);if(k==0){lipstick(q+18,by,H*.85,['#d8264a','#ef6d86','#a51f46','#f08a5a'][i%4],1,3.5);q+=44}else if(k==1){cream(q+H*.38,by,H*.5,0,3.5,['#f6a9bf','#b7d8f4','#cdb8f0','#b8e6cc'][(i+r)%4]);q+=H*.82}else if(k==2){mascara(q+12,by,H,0,3.5);q+=36}else{powder(q+H*.36,by,H*.62,1,3.5);q+=H*.8}}
   else{bottle(q+H*.3,by,H,Math.floor(rnd(s+2)*8),Math.floor(rnd(s+3)*10),3.6);q+=H*.68+4}i++}
  rr(x-4,by,w+8,16,4);fs(lg(0,by,0,by+16,'#fff0b8','#c08a34'),4)}}
function interior(w,h){g.fillStyle=lg(0,0,0,h,'#f7c6c9','#f5b2bd','#d98aa0');g.fillRect(0,0,w,h);
 for(let i=0;i<w/70;i++){g.fillStyle=i%2?'rgba(255,255,255,.13)':'rgba(150,40,80,.05)';g.fillRect(i*70,0,70,h)}
 g.fillStyle='#fff3e6';g.fillRect(0,0,w,130);line([0,132,w,132],7,INK);line([0,112,w,112],4,'#d9a440');
 for(let i=0;i<w/150;i++){const x=75+i*150;g.beginPath();g.ellipse(x,100,34,12,0,0,7);fs('#fffbe0',4);g.fillStyle=lg(0,100,0,700,'rgba(255,248,200,.5)','rgba(255,248,200,0)');g.beginPath();g.moveTo(x-26,104);g.lineTo(x+26,104);g.lineTo(x+110,700);g.lineTo(x-110,700);g.fill()}
 for(let i=0;i<5;i++)shelfUnit(50+i*430,330,370,1000,6,i*97+5,i==4?'cos':0);
 g.fillStyle=lg(0,1480,0,h,'#f8e3d8','#d9a9a5');g.fillRect(0,1480,w,h-1480);line([0,1480,w,1480],7,INK)}
function signText(x,y,s){g.save();g.shadowColor='rgba(255,200,90,.95)';g.shadowBlur=s*.35;text('BEST PARFUM',x,y,s,'#ffdf8a','#6b3d10',s*.1);g.restore();g.font=F(s);g.textAlign='center';g.textBaseline='middle';g.fillStyle=lg(0,y-s*.4,0,y+s*.4,'#fffbe2','#ffd569','#d9942e');g.fillText('BEST PARFUM',x,y)}
function counter(w){rr(-20,1240,w+40,60,8);fs(lg(0,1240,0,1300,'#fff','#f3dfe2'),7);for(let i=0;i<w/120;i++)line([i*120,1250,i*120+40,1270,i*120+30,1290],3,'rgba(180,140,160,.5)');g.fillStyle=lg(0,1300,0,1920,'#8d2f55','#4e1433');g.fillRect(-20,1300,w+40,660);line([-20,1303,w+20,1303],7,INK);
 for(let i=0;i<w/270+1;i++){rr(20+i*270,1350,230,440,18);fs(lg(0,1350,0,1790,'#a63d68','#5e1b3e'),6);rr(34+i*270,1364,202,412,12);fs(null,4,'#e4b650')}line([-20,1318,w+20,1318],8,'#e4b650')}
function street(w,h){g.fillStyle=lg(0,0,0,900,'#6fb8f0','#bfe3fb','#ffe6d8');g.fillRect(0,0,w,h);
 for(let i=0;i<7;i++){const x=rnd(i+2)*w,y=60+rnd(i+9)*300;g.fillStyle='rgba(255,255,255,.95)';for(let k=0;k<7;k++){g.beginPath();g.arc(x-110+k*38,y-Math.sin(k/6*3.1)*42,34+rnd(k+i)*22,0,7);g.fill()}}
 // соседи
 for(const [x,W,H,c] of[[-60,260,900,'#e8c9a8'],[w-200,280,820,'#cfd8e8']]){g.fillStyle=c;g.fillRect(x,1400-H,W,H);P(k=>k.rect(x,1400-H,W,H));fs(null,6);for(let r=0;r<4;r++)for(let q=0;q<2;q++){rr(x+40+q*110,1450-H+r*180,70,110,6);fs(lg(0,0,0,1400,'#bfe3fb','#7fa8cc'),5)}}
 const X=150,W=w-300; // фасад
 P(c=>c.rect(X,330,W,1080));fs(lg(X,0,X+W,0,'#ffd9de','#fff0ea','#f3bcc6'),8);
 P(c=>{c.moveTo(X-26,330);c.lineTo(X+W+26,330);c.lineTo(X+W,270);c.lineTo(X,270);c.closePath()});fs('#fff6ea',7);
 rr(X+30,370,W-60,190,20);fs(lg(0,370,0,560,'#5e1b3e','#36102a'),8);rr(X+44,384,W-88,162,14);fs(null,5,'#e4b650');signText(X+W/2,466,W*.128);
 for(const [x,ww] of[[X+36,W*.34],[X+W*.64-10,W*.34]]){rr(x,700,ww,560,14);fs('#e4b650',7);rr(x+14,714,ww-28,532,8);fs(lg(0,714,0,1246,'#fff3cf','#ffd2c4'),5);clipDo(()=>{for(let r=0;r<3;r++){const by=880+r*170;for(let i=0;i<Math.floor(ww/62);i++)bottle(x+44+i*60,by,104+20*rnd(i+r*9+x),Math.floor(rnd(i*3+r+x)*8),Math.floor(rnd(i+r*5+x+1)*10),3.6);rr(x,by,ww,14,2);fs('#d9a440',4)}g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(x+ww*.55,714);g.lineTo(x+ww*.8,714);g.lineTo(x+ww*.3,1250);g.lineTo(x+ww*.05,1250);g.fill()})}
 // дверь
 const dx=X+W*.5;rr(dx-W*.125,700,W*.25,710,[60,60,0,0]);fs('#e4b650',7);rr(dx-W*.105,722,W*.21,688,[48,48,0,0]);fs(lg(0,722,0,1400,'#fff0c4','#ffc9b8'),6);
 // навес
 for(let i=0;i<14;i++){const q=W/14;P(c=>{c.moveTo(X+i*q,585);c.lineTo(X+(i+1)*q,585);c.lineTo(X-20+(i+1)*(W+40)/14,690);c.arc(X-20+(i+.5)*(W+40)/14,690,(W+40)/28,0,Math.PI);c.closePath()});fs(i%2?'#fff6ea':'#ee7f9f',6)}
 // тротуар
 g.fillStyle=lg(0,1410,0,h,'#f2dcd2','#c9a5ac');g.fillRect(0,1410,w,h);line([0,1410,w,1410],7,INK);for(let i=0;i<4;i++)line([0,1470+i*i*36+i*40,w,1470+i*i*36+i*40],4,'rgba(100,50,70,.35)');for(let i=-6;i<16;i++)line([w/2+(i-5)*120,1410,w/2+(i-5)*300,h],4,'rgba(100,50,70,.3)');
 for(const x of[X+W*.33,X+W*.67]){P(c=>{c.moveTo(x-44,1330);c.lineTo(x+44,1330);c.lineTo(x+32,1430);c.lineTo(x-32,1430);c.closePath()});for(let k=0;k<16;k++){g.beginPath();g.arc(x+(rnd(k)-.5)*120,1290-rnd(k+5)*130,30,0,7);fs(k%3?'#6fbf7c':'#f79ab8',4)}P(c=>{c.moveTo(x-44,1330);c.lineTo(x+44,1330);c.lineTo(x+32,1430);c.lineTo(x-32,1430);c.closePath()});fs('#fff',6)}
 // ветви сакуры-миндаля
 for(const s of[0,1]){for(let k=0;k<70;k++){const a=rnd(k+s*99),b=rnd(k*2+s*51),x=s?w-a*300:a*300,y=b*300*(1-a*.6);g.beginPath();g.arc(x,y,24+rnd(k)*24,0,7);g.fillStyle=['#ffc4d6','#ffdbe6','#f79ab8'][k%3];g.fill()}}}
