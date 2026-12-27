// помощник bake_tex.py: открывает библиотеку и складывает нарисованные материалы в папку. node bake_tex.js <папка> people|kitchen|podezd|props
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');const [,,out,kind]=process.argv,ROOT=__dirname;
fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=http.createServer((q,s)=>{const p=decodeURIComponent(q.url.split('?')[0]);if(q.method=='POST'){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{const key=decodeURIComponent(q.headers['x-key']),h=path.join(out,crypto.createHash('md5').update(key).digest('hex'));fs.writeFileSync(h+'.bin',Buffer.concat(b));fs.writeFileSync(h+'.json',JSON.stringify(key));s.end()});return}
 if(p=='/')return s.writeHead(200,{'Content-Type':'text/html'}),s.end('<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><canvas id=o></canvas>');
 fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':'text/javascript'});s.end(d)})}).listen(0);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();await p.goto(`http://localhost:${srv.address().port}/`);
 await p.evaluate(async kind=>{const {texStore}=await import('/mats.js');const J=[];texStore.rec=(k,n,c,nr,ro)=>J.push(fetch('/put',{method:'POST',headers:{'x-key':encodeURIComponent(k)},body:new Blob([c,nr,ro])}));
  const q=+(kind.match(/\d$/)||[0])[0],part=(o,n)=>Object.keys(o).filter((_,i)=>i%n==q);
  if(kind.startsWith('people')){const {cast}=await import('/cast.js');for(const k of part(cast,3))cast[k]();if(!q){const {bot,BOTS}=await import('/bots.js');for(const k in BOTS)bot(k)}}
  else if(kind.startsWith('packs')){const {PACKS}=await import('/parts.js');const L=Object.values(PACKS).flatMap(([O,R])=>Object.keys(R).map(k=>O[k.replace(/_$/,'')])).filter(f=>typeof f=='function');for(const i in part(L,6))try{L[+part(L,6)[i]]()}catch(e){console.log('пропуск',e.message)}}
  else if(kind=='tech'){const {Tech}=await import('/tech.js');for(const k in Tech)Tech[k]();(await import('/machines.js')).krot()}
  else if(kind=='kit'){const {City}=await import('/city.js'),{Veh}=await import('/vehicle.js');for(const k in Veh)Veh[k]();for(const k in City)City[k]()}
  else if(kind.startsWith('builds')){const mine=o=>part(o,5);const {build}=await import('/kit.js'),{BUILDS}=await import('/builds.js'),{beast,KINDS}=await import('/beasts.js');for(const k of mine(BUILDS))build(BUILDS[k]);for(const k of mine(KINDS))beast(k)}
  else if(kind.startsWith('worlds')){const W=await import('/worlds.js'),K=(await import('/look.js')).makeLook(document.getElementById('o'),64,64);const A={...W.WORLDS,...W.EFFECTS};for(const k of part(A,10))A[k].build(K)}
  else if(kind=='props'){const {Props}=await import('/props.js');for(const k in Props)Props[k]();const V=await import('/samples.js');for(const k in V.MATS)V.MATS[k][1]();V.stageFloor()}
  else{const L=await import('/places.js'),K=await import('/look.js');L[kind](K.makeLook(document.getElementById('o'),64,64))}
  const r=await Promise.all(J);if(r.some(x=>!x.ok))throw Error('запись')},kind);await b.close();srv.close()})().catch(e=>{console.error(kind,e.message);process.exit(1)});
