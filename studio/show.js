// studio/show.js — витрина библиотеки. QS='&s=mats' node studio/cap.js 540 preview out 0
const q=new URLSearchParams(location.search);const W=+(q.get('w')||540),H=Math.round(W*16/9);
import('./shows/'+(q.get('s')||'scene')+'.js').then(m=>{window.TOTAL=m.TOTAL;return m.default(document.getElementById('o'),W,H,q)}).then(f=>{window.renderAt=t=>f(t);window.ready=true}).catch(e=>{console.log('ERR',e.stack);window.renderAt=()=>{throw e};window.ready=true});
