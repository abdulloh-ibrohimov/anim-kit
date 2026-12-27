// anim-kit: общий захват кадров для любой папки ролика (2D и 3D).
// Страница ролика должна выставить window.renderAt(t) и window.ready (и, по желанию, window.TOTAL, window.__chk).
// Сервер отдаёт КОРЕНЬ репозитория, поэтому index.html может подключать ../lib/*.js.
//
//   node tools/cap.js <папка> <ширина> preview <outdir> t1,t2,...       превью PNG
//   node tools/cap.js <папка> <ширина> video <out.mp4> <f0> <f1> [fps]  кусок видео (x264 CRF 17)
//   node tools/cap.js <папка> 270 chk [шаг=0.5]                          проверка обрезки через window.__chk(t)
//   node tools/cap.js <папка> 270 sfx <out.json>                       события звука window.SFX → studio/sfx_more.py auto()
//
// В папке ролика лежит короткий cap.js-обёртка, поэтому работает и старая форма: node car/cap.js 540 preview out 1,5
// Env: GPU=1 — рендер на видеокарте (Windows/d3d11), QS='&x=1' — добавить параметры в URL, NODE_PATH=$(npm root -g) если нет playwright.
const {chromium}=require('playwright');let FF='ffmpeg';try{FF=require('ffmpeg-static')}catch(e){}
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const ROOT=path.resolve(__dirname,'..');
// three из общего места, если в папке ролика нет своих node_modules
let THREE_DIR=null;for(const d of[...(process.env.NODE_PATH||'').split(path.delimiter),path.join(ROOT,'node_modules'),path.join(ROOT,'studio/node_modules')])if(d&&fs.existsSync(path.join(d,'three/package.json'))){THREE_DIR=path.join(d,'three');break}
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.ttf':'font/ttf','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};

async function run(dir,args){
 const [W,mode,out,a,b,fpsA]=args;const fps=+(fpsA||30);
 const rel=path.relative(ROOT,path.resolve(dir)).split(path.sep).join('/');
  const srv=http.createServer((q,s)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)){s.writeHead(403);return s.end()}
  const nm=f.split(path.sep).join('/').split('/node_modules/three/')[1];if(nm&&THREE_DIR&&!fs.existsSync(f))f=path.join(THREE_DIR,nm);
  fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(0);await new Promise(r=>srv.once('listening',r));const port=srv.address().port;
 const br=await chromium.launch({args:process.env.GPU?['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-webgpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const H=Math.round(W*16/9);const p=await br.newPage({viewport:{width:+W,height:H}});
 p.on('console',m=>console.log('>',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${port}/${rel}/index.html?w=${W}${process.env.QS||''}`);await p.waitForFunction('window.ready',null,{timeout:120000});
 const el=p.locator('#o');const t0=Date.now();
 if(mode=='preview'){fs.mkdirSync(out,{recursive:true});const L=a.split(',').map(Number);
  for(const t of L){await p.evaluate(t=>window.renderAt(t),t);await el.screenshot({path:`${out}/t${t.toFixed(2)}.png`})}
  console.log('s/frame',(Date.now()-t0)/1000/L.length)}
 else if(mode=='video'){const f0=+a,f1=+b;
  const ff=spawn(FF,['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
  for(let f=f0;f<f1;f++){await p.evaluate(t=>window.renderAt(t),f/fps);const buf=await el.screenshot({type:'jpeg',quality:94});
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%60==0)console.log('frame',f,((Date.now()-t0)/1000/(f-f0+1)).toFixed(2),'s/f')}
  ff.stdin.end();await new Promise(r=>ff.on('close',r))}
 else if(mode=='len')console.log('TOTAL',await p.evaluate(()=>window.TOTAL||0));
 else if(mode=='sfx'){const L=await p.evaluate(()=>window.SFX||[]);fs.writeFileSync(out,JSON.stringify(L));console.log('звуков',L.length,'→',out)}
 else if(mode=='chk'){
  // window.__chk(t) → {tg:'имя шота', close:true если это крупная вставка, <объект>:[max|x|, max|y|] в NDC или null}
  const step=+(out||.5);const TOTAL=await p.evaluate(()=>window.TOTAL||0);if(!TOTAL)console.log('нет window.TOTAL — проверяю 0..100 с');
  let bad=0;for(let t=0;t<(TOTAL||100);t+=step){const r=await p.evaluate(t=>window.__chk?window.__chk(t):null,t);if(!r){console.log('в сцене нет window.__chk — см. car/scene.js');break}
   if(r.bad){if(r.bad.length)bad++;console.log(t.toFixed(1),r.tg||'',r.bad.length?'ПЛОХО: '+r.bad.join(', '):'ok');continue} // studio/eye.js: window.__chk=t=>({tg,...eye.look()})
   const objs=Object.entries(r).filter(([k,v])=>Array.isArray(v));const crop=!r.close&&objs.some(([k,v])=>v[0]>.95||v[1]>.95);if(crop)bad++;
   console.log(t.toFixed(1),r.tg||'',objs.map(([k,v])=>k+' '+v.join('/')).join('  '),crop?' CROP':'')}
  console.log(bad?`ПЛОХО: ${bad} точек — поправь камеру этих планов`:'камера в порядке')}
 else console.log('режим: preview | video | chk | sfx');
 await br.close();srv.close();
}
module.exports={run};
if(require.main===module){const [dir,...rest]=process.argv.slice(2);if(!dir){console.log('node tools/cap.js <папка ролика> <ширина> preview|video|chk ...');process.exit(1)}run(dir,rest)}
