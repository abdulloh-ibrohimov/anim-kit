// кэш текстур: .cache/index.json + .cache/N.bin (делает cache.js). Нет кэша — всё рисуется заново, картинка та же
import {texStore} from '../studio/mats.js';
if(new URLSearchParams(location.search).has('rec')){window.__tex=[];texStore.rec=(k,n,c,nr,ro)=>{if(k)window.__tex.push([k,n,c,nr,ro])}}
else try{texStore.free=true;const r=await fetch('./.cache/index.json');if(r.ok){const L=await r.json();texStore.raw=new Map(await Promise.all(L.map(async([k,n],i)=>{const b=await(await fetch('./.cache/'+i+'.bin')).arrayBuffer(),q=n*n*4;return[k,[n,new Uint8ClampedArray(b,0,q),new Uint8ClampedArray(b,q,q),new Uint8ClampedArray(b,q*2,q)]]})))}}catch(e){console.log('кэш: '+e.message)}
