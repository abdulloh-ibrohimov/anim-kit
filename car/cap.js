// usage: node cap.js <width> preview <outdir> t1,t2,...   |  node cap.js <width> video <out.mp4> <f0> <f1> [fps]
const {chromium}=require('playwright');let FF='ffmpeg';try{FF=require('ffmpeg-static')}catch(e){}const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const [W,mode,out,a,b,fpsA]=process.argv.slice(2);const fps=+(fpsA||30);
const root=__dirname;const port=8800+Math.floor(Math.random()*900);
const types={'.js':'text/javascript','.html':'text/html','.ttf':'font/ttf'};
const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(port);
(async()=>{const br=await chromium.launch({args:process.env.GPU?['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-webgpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const H=Math.round(W*16/9);const p=await br.newPage({viewport:{width:+W,height:H}});p.on('console',m=>console.log('>',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${port}/index.html?w=${W}${process.env.QS||""}`);await p.waitForFunction('window.ready',null,{timeout:120000});
 const el=p.locator('#o');const t0=Date.now();
 if(mode=='preview'){fs.mkdirSync(out,{recursive:true});const L=a.split(',').map(Number);for(const t of L){await p.evaluate(t=>window.renderAt(t),t);await el.screenshot({path:`${out}/t${t.toFixed(2)}.png`})}console.log('s/frame',(Date.now()-t0)/1000/L.length)}
 else{const f0=+a,f1=+b;const ff=spawn(FF,['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
  for(let f=f0;f<f1;f++){await p.evaluate(t=>window.renderAt(t),f/fps);const buf=await el.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%60==0)console.log('frame',f,((Date.now()-t0)/1000/(f-f0+1)).toFixed(2),'s/f')}
  ff.stdin.end();await new Promise(r=>ff.on('close',r))}
 await br.close();srv.close()})();
