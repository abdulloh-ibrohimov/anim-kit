// проба живой игры: QS='&s=act' — движения (0..22 с), затем крупный план с губами под озвучку
import {THREE,V,mesh,cl,lerp,ss,grp,cyl,sph,box,PI} from '../core.js';import {M} from '../mats.js';import {makeLook,spot,bulb} from '../look.js';import {cast} from '../cast.js';import * as A from '../act.js';
export const L=[['БЕГ',2.4],['ПРЫЖОК',1.7],['ИСПУГ',1.5],['ПАНИКА',2.2],['УПАЛ',2.0],['РЫЧАГ',2.0],['КНОПКА',1.3],['ВЗРЫВ',1.9],['ТРЯСЁТ',1.7],['ТОЛКАЕТ',2.0],['БРОСОК',1.4],['ПОБЕДА',2.6]];
export const ST=L.reduce((a,x)=>(a.push(a[a.length-1]+x[1]),a),[0]);const E0=ST[ST.length-1];const FC=['calm','wonder','fear','rage','smug','doubt','pain','relief','laugh'];const F1=E0+FC.length*.62;
// первые слова ролика про Марс — для проверки губ
export const W=(window.WORDS_ACT||[["НЕ", 0.21, 0.227], ["САДИТЕСЬ!", 0.265, 1.036], ["ТУТ", 1.137, 1.327], ["НИЧЕГО", 1.365, 1.668], ["НЕТ!", 1.82, 2.313], ["Поздно.", 2.878, 3.485], ["К", 3.636, 3.674], ["Марсу", 3.712, 4.016], ["летит", 4.091, 4.395], ["тысяча", 4.471, 4.698], ["человек...", 4.774, 5.381], ["и", 5.532, 5.608], ["топлива", 5.684, 6.063], ["назад", 6.113, 6.366], ["у", 6.392, 6.417], ["них", 6.442, 6.594], ["нет.", 6.67, 7.049], ["У", 7.261, 7.276], ["тебя", 7.352, 7.58], ["сто", 7.655, 7.807], ["дней,", 7.959, 8.224], ["чтобы", 8.262, 8.49], ["построить", 8.527, 8.945], ["город!", 9.02, 9.475]]);
export const TOTAL=F1+W[W.length-1][2]+.5;
export default (o,w,H)=>{const K=makeLook(o,w,H),S=K.scene;K.env(0x1a2236,[[0xffc080,5,[-3,3,2],[2,2]],[0x5a90ff,3,[4,1,1],[3,4]],[0xffffff,.7,[0,5,0],[6,6]]],.9);
 const f=mesh(S,new THREE.PlaneGeometry(40,40),M.concrete(0x4a5870));f.rotation.x=-PI/2;f.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*40);const b=mesh(S,new THREE.PlaneGeometry(60,16),M.plain(0x24344c,.9),0,6,-5);
 for(let i=-6;i<7;i++){const s=mesh(S,new THREE.BoxGeometry(.05,.012,30),new THREE.MeshBasicMaterial({color:i%2?0x2f6f9a:0x35506e}),i*1.2,.004,0);s.castShadow=false}
 spot(S,0xffd8b0,170,[-3,5,5],[0,.7,0],{ang:.8});bulb(S,0x5a9cff,26,3,2.4,-1.5);bulb(S,0xffe0c8,7,1.6,1.6,3.6);
 const h=cast.hero();S.add(h.g);
 const lev=grp(S,0,.42,.52),arm=grp(lev);cyl(arm,M.steel(),.022,.62,0,.31,0);sph(arm,M.plain(0xe02a20,.3),.055,0,.64,0);box(lev,M.hazard?M.hazard(.4):M.steel(),.34,.42,.26,0,-.21,.02,.02);
 const btn=grp(S,0,0,.46);cyl(btn,M.steel(),.20,.52,0,.26,0);const cap=cyl(btn,M.plain(0xe02a20,.3),.15,.10,0,.57,0);
 const crate=grp(S);box(crate,M.wood?M.wood(0x9a6a3a):M.plain(0x9a6a3a),1.0,1.05,1.0,0,.525,0,.03);const ball=sph(S,M.plain(0xffa020,.4),.085);
 const la=k=>lerp(.35,-.85,k),grip=k=>{const a=la(k);return[0,.42+.60*Math.cos(a),.52+.60*Math.sin(a)]};
 return t=>{let i=0;while(i<L.length&&t>=ST[i+1])i++;const u=t-ST[Math.min(i,L.length-1)],n=i<L.length?L[i][0]:null;let p,ry=.55,x=0,z=0,cz=4.6,cy=.85,fo=34,cx=0,shake=0,fol=0,lx=null;lev.visible=btn.visible=crate.visible=ball.visible=false;
  if(n=='БЕГ'){const d=u*A.RUN2_V;p=A.live(q=>A.run2at(q*A.RUN2_V),u);ry=1.15;x=d*Math.sin(ry)-3.2;z=d*Math.cos(ry)-1.4;cx=x;cz=4.6+z*.5}
  else if(n=='ПРЫЖОК')p=A.live(q=>A.jump(q-.1),u);
  else if(n=='ИСПУГ'){p=A.live(q=>A.startle(q-.3),u);p=A.act(p,A.mood(u,[[0,'calm'],[.3,'shock'],[.95,'fear']]))}
  else if(n=='ПАНИКА'){const a=u*1.9;x=Math.sin(a)*1.0;z=Math.cos(a)*1.0-1;ry=a+PI/2;p=A.live(q=>A.run2at(q*1.9*1.0*1.15,'panic'),u);cz=5}
  else if(n=='УПАЛ'){p=A.live(A.trip,u,{hand:.03});ry=1.0;x=-1;z=-.8;cz=4.6;cy=.62;fol=1}
  else if(n=='РЫЧАГ'){lev.visible=true;p=A.pull(u-.1,grip);arm.rotation.x=la(p.k);ry=0;cx=2.6;cz=3.4;}
  else if(n=='КНОПКА'){btn.visible=true;p=A.live(A.slam(.64,.44),u,{hand:0});cap.position.y=.57-.05*ss(.47,.5,u)*(1-ss(.52,.65,u));ry=0;cx=2.4;cz=3.6;shake=u>.5?Math.exp(-(u-.5)*9)*.05:0}
  else if(n=='ВЗРЫВ'){p=A.live(A.blown,u,{hand:.05});ry=-1.0;x=-.8;z=.9;cz=5;cy=.75;fol=1;shake=Math.exp(-u*5)*.06}
  else if(n=='ТРЯСЁТ'){p=A.live(A.wobble,u);ry=.15;shake=.02}
  else if(n=='ТОЛКАЕТ'){const d=u*.42;p=A.push(d);ry=1.35;x=d*Math.sin(ry)-.75;z=d*Math.cos(ry)-.1;lx=x+.35;cx=lx-.5;cz=4.9;cy=.7;crate.visible=true;crate.rotation.y=ry;crate.position.set(x+Math.sin(ry)*.92,0,z+Math.cos(ry)*.92)}
  else if(n=='БРОСОК'){p=A.live(A.toss,u,{hand:.0});ry=.8;ball.visible=true;cz=5.2}
  else if(n=='ПОБЕДА'){p=A.live(A.win,u);ry=.1}
  else if(t<F1){const j=Math.floor((t-E0)/.62);p=A.act(A.idle(t),A.mood(t,FC.map((n,k)=>[E0+k*.62,n])));ry=0;cz=1.75;cy=1.30;fo=26}
  else{const q=t-F1;const m=A.mood(q,[[0,'panic'],[1.09,'rage',.7],[1.8,'panic'],[2.6,'sad'],[3.6,'fear',.6],[5.4,'doubt'],[7.0,'resolve'],[8.6,'smug']]);p=A.say({...A.idle(q),loc:0,...A.mix({hL:[-.43,1.0+.1*Math.abs(Math.sin(q*9)),.2],hR:[.43,1.0+.1*Math.abs(Math.sin(q*9+1)),.2],dL:[-.2,1,.2],dR:[.2,1,.2],pL:[0,0,1],pR:[0,0,1],gL:.05,gR:.05,hip:[0,.585,0]},{hip:[0,.585,0]},ss(2.3,2.8,q)),...m,open:0,jaw:0},W,q,{amp:1.25});ry=0;cz=2.1;cy=1.22;fo=30}
  if(fol){const q=(i=>A[n=='УПАЛ'?'trip':'blown'](i).body[2])(Math.max(0,u-.10));lx=x+Math.sin(ry)*q+.55*ss(.1,.5,u);cx=lx;cz=5.4}h.g.position.set(x,0,z);h.g.rotation.y=ry;h.pose(p,t);
  if(n=='БРОСОК'){h.g.updateMatrixWorld(true);if(u<.50)h.arm[1].grip.getWorldPosition(ball.position);else{h.pose(A.live(A.toss,.50,{hand:0}),t);h.g.updateMatrixWorld(true);const s=h.arm[1].grip.getWorldPosition(V());h.pose(p,t);const v=u-.50;ball.position.set(s.x+Math.sin(ry)*7*v,s.y+2.2*v-4.9*v*v,s.z+Math.cos(ry)*7*v)}}
  const r=k=>Math.sin(t*83+k*9)*shake;K.set({focus:Math.hypot(cx-x,cz-z),ap:.0,exp:1.1});K.cam.position.set(cx+r(0),cy+.2+r(1),cz);K.cam.lookAt(lx!==null?lx:n=='БЕГ'?x:n=='РЫЧАГ'||n=='КНОПКА'?0:x*.5,cy,n=='РЫЧАГ'||n=='КНОПКА'?.2:0);K.cam.fov=fo;K.cam.updateProjectionMatrix();K.render(t)}}
