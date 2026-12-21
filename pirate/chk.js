// bbox crop check: node chk.js [step]  → prints shots where the ship/captain leaves the frame (|x|or|y|>0.95) or is too small
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname,port=8800+Math.floor(Math.random()*900),step=+(process.argv[2]||.5);
const types={'.js':'text/javascript','.html':'text/html','.ttf':'font/ttf'};
const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(port);
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage({viewport:{width:270,height:480}});
 p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${port}/index.html?w=270`);await p.waitForFunction('window.ready',null,{timeout:120000});
 for(let t=0;t<96;t+=step){const r=await p.evaluate(t=>window.__chk(t),t);const f=a=>a?a.join('/'):'-';const flag=(r.ship&&(r.ship[0]>.95||r.ship[1]>.95))?' CROP':'';const small=(r.tg=='ship'&&r.ship&&r.ship[0]<.45)?' SMALL':'';
  console.log(t.toFixed(1),r.tg,'ship',f(r.ship),'cap',f(r.cap),flag+small)}
 await br.close();srv.close()})();
