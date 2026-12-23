// anim-kit: общий 2D-оверлей для любых роликов (2D Canvas и 3D Three.js).
// Обычный <script> (не модуль): кладёт в window объект AK. Подключать в index.html ДО scene.js:
//   <script src="words.js"></script><script src="../lib/overlay.js"></script>
//
//   const {clean,wt,wt0,TOTAL_FROM}=AK.timeline(WORDS);   // события по словам голоса
//   const {caption,drawTag,badge,bar}=AK.overlay({g2,W,H,FS,WORDS,KEY});
//
// wt('мотор')     — начало СЛЕДУЮЩЕГО слова, начинающегося на «мотор» (идёт по тексту вперёд, вызывать по порядку сценария);
// wt('мотор',true)— его конец; wt0('час') — первое такое слово с начала текста (не двигает курсор).
// overlay({...,maxLen:17}) — не собирать группу длиннее 17 знаков (для длинных слов, напр. узбекских)
// caption(t)      — субтитры: группы по 2–3 слова, ЗАГЛАВНЫМИ, на H*0.2, ключевые слова (KEY) красные, текущее чуть крупнее.
// drawTag(text,sx,sy,p,col) — жёлтая плашка с ножкой к точке (sx,sy) в пикселях экрана, p∈[0..1] — появление (pop).
// badge(text,x,y,p,bg,fg,size) — крупная надпись-бейдж по центру (x,y).
// bar(label,v,p,txt) — полоска-шкала внизу кадра (v∈[0..1]).
(function(){
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, pr=(t,a,b)=>cl((t-a)/(b-a));
const eback=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const clean=s=>s.replace(/[.,:!?—…«»"]/g,'').trim();

function timeline(WORDS){
 let cur=0;
 const wt=(stem,end=false)=>{for(let i=cur;i<WORDS.length;i++){if(clean(WORDS[i][0]).toLowerCase().startsWith(stem)){cur=i+1;return WORDS[i][end?2:1]}}console.log('MISSING '+stem);return WORDS[Math.min(cur,WORDS.length-1)][1]};
 const wt0=stem=>{for(const w of WORDS)if(clean(w[0]).toLowerCase().startsWith(stem))return w[1];console.log('MISSING '+stem);return 0};
 const VEND=WORDS[WORDS.length-1][2];
 return {clean,wt,wt0,VEND};
}

function overlay({g2,W,H,FS,WORDS,KEY,font='Russo',maxLen=0}){
 const GROUPS=[];{let cg=[];WORDS.forEach((w,i)=>{cg.push(i);const nx=WORDS[i+1];const gap=nx?nx[1]-w[2]:9;const len=cg.map(j=>clean(WORDS[j][0])).join(' ').length;if(/[.,:!?…—»]$/.test(w[0])||gap>.3||cg.length>=3||len>13||!nx||(maxLen&&len+1+clean(nx[0]).length>maxLen)){GROUPS.push(cg);cg=[]}})}
 function caption(t){let gi=-1;for(let i=0;i<GROUPS.length;i++){const g=GROUPS[i],a=WORDS[g[0]][1],nx=GROUPS[i+1],b=nx?Math.min(WORDS[nx[0]][1],WORDS[g[g.length-1]][2]+.6):WORDS[g[g.length-1]][2]+1.2;if(t>=a-.05&&t<b){gi=i;break}}
  if(gi<0)return;const g=GROUPS[gi],a0=WORDS[g[0]][1];const pop=eback(pr(t,a0-.05,a0+.12));let fs=84*FS;g2.font=`${fs}px ${font}`;
  const words=g.map(i=>({w:clean(WORDS[i][0]).toUpperCase(),k:KEY.has(clean(WORDS[i][0]).toLowerCase()),on:t>=WORDS[i][1]-.03,act:t>=WORDS[i][1]-.03&&t<WORDS[i][2]+.05}));
  let tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1);if(tw>W*.9){fs*=W*.9/tw;g2.font=`${fs}px ${font}`;tw=words.reduce((s,o)=>s+g2.measureText(o.w).width,0)+fs*.42*(words.length-1)}
  const y=H*.2;let x=W/2-tw/2;g2.save();g2.translate(W/2,y);g2.scale(.75+.25*pop,.75+.25*pop);g2.translate(-W/2,-y);g2.textBaseline='middle';g2.lineJoin='round';
  for(const o of words){const ww=g2.measureText(o.w).width;g2.save();const cx=x+ww/2,sc=o.act?1.07:1;g2.translate(cx,y);g2.scale(sc,sc);g2.translate(-cx,-y);g2.globalAlpha=o.on?1:0;g2.lineWidth=fs*.2;g2.strokeStyle='#121a24';g2.strokeText(o.w,x,y);g2.fillStyle=o.k?'#ff3b2f':(o.act?'#fff3b0':'#ffffff');g2.fillText(o.w,x,y);g2.restore();x+=ww+fs*.42}g2.restore()}
 function drawTag(text,sx,sy,p,col='#ffd23f'){const s=eback(p);if(s<=.01)return;g2.save();const fs=50*FS;g2.font=`${fs}px ${font}`;const tw=g2.measureText(text).width,bw=tw+50*FS,bh=78*FS;
  let bx=cl(sx-bw/2,24*FS,W-24*FS-bw),by=sy-bh-70*FS;g2.translate(sx,sy);g2.scale(s,s);g2.translate(-sx,-sy);g2.lineJoin='round';g2.strokeStyle='#121a24';g2.lineWidth=7*FS;g2.beginPath();g2.moveTo(cl(sx,bx+20*FS,bx+bw-20*FS),by+bh);g2.lineTo(sx,sy);g2.stroke();
  g2.beginPath();g2.arc(sx,sy,11*FS,0,7);g2.fillStyle=col;g2.fill();g2.stroke();g2.fillStyle='rgba(0,0,0,.25)';g2.beginPath();g2.roundRect(bx+6*FS,by+8*FS,bw,bh,22*FS);g2.fill();
  g2.beginPath();g2.roundRect(bx,by,bw,bh,22*FS);g2.fillStyle=col;g2.fill();g2.lineWidth=6*FS;g2.stroke();g2.fillStyle='#121a24';g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,bx+bw/2,by+bh/2+3*FS);g2.restore()}
 function badge(text,x,y,p,bg='#3a8fd9',fg='#ffffff',size=58){const s=eback(p);if(s<=.01)return;g2.save();g2.font=`${size*FS}px ${font}`;const tw=g2.measureText(text).width,bw=tw+44*FS,bh=size*1.5*FS;g2.translate(x,y);g2.scale(s,s);g2.lineJoin='round';
  g2.beginPath();g2.roundRect(-bw/2,-bh/2,bw,bh,20*FS);g2.fillStyle=bg;g2.fill();g2.lineWidth=6*FS;g2.strokeStyle='#121a24';g2.stroke();g2.fillStyle=fg;g2.textAlign='center';g2.textBaseline='middle';g2.fillText(text,0,3*FS);g2.restore()}
 function bar(label,v,p,txt){const lerp=(a,b,k)=>a+(b-a)*k;const x=W*.5,y=H*.87,bw=W*.62,bh=46*FS;g2.save();g2.globalAlpha=p;g2.font=`${40*FS}px ${font}`;g2.textAlign='left';g2.textBaseline='middle';g2.lineJoin='round';g2.lineWidth=8*FS;g2.strokeStyle='#121a24';
  const lt=`${label} ${txt}`;g2.strokeText(lt,x-bw/2,y-48*FS);g2.fillStyle='#fff';g2.fillText(lt,x-bw/2,y-48*FS);g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.fillStyle='rgba(20,26,36,.75)';g2.fill();
  g2.beginPath();g2.roundRect(x-bw/2+5*FS,y-bh/2+5*FS,Math.max(bh-10*FS,(bw-10*FS)*v),bh-10*FS,(bh-10*FS)/2);g2.fillStyle=`hsl(${lerp(25,195,v)},90%,55%)`;g2.fill();g2.lineWidth=6*FS;g2.beginPath();g2.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2);g2.stroke();g2.restore()}
 return {GROUPS,caption,drawTag,badge,bar};
}
window.AK=Object.assign(window.AK||{},{timeline,overlay,clean,eback});
})();
