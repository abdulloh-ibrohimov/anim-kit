// studio/machines.js — собранные целиком машины: образцы, как складывать детали из tech.js. Для нового ролика собирай новую.
// const k=krot(); S.add(k.g); каждый кадр k.tick(t, путь, угол бура, нагрев 0..3, i=>яркость прожектора, дрожь 0..1)
import {THREE,V,PI,grp,hash,box,mesh,lathe,freeze} from './core.js';import {M,draw} from './mats.js';import {Tech,COL,drum,boltRing,strut,cable} from './tech.js';
// «Крот»: бур на гусеницах, 11 м до мостика, 16 до верхних прожекторов. CY — ось бура, DY — пол мостика
export const CY=5.6,DY=10.9;
export function krot(){const g=grp(),st=grp(g),Y=M.armor(COL.main,.55),D=M.armor(COL.dark,.5),A=M.armor(COL.accent,.55),ir=M.iron(0x3a3f47);const put=(o,x,y,z,ry=0,s=1,p=st)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);p.add(o);return o};
 // ход
 const cr=[-1,1].map(s=>put(Tech.crawler({L:5.4,H:1.2,W:.86}),s*4.0,0,-1.2,0,3,g));
 box(st,D,5.4,1.7,15.5,0,3.2,-1.2,.12);for(const s of[-1,1])for(const z of[-6,-1.2,3.6]){box(st,ir,1.6,1.1,1.8,s*3.0,2.8,z,.1)}
 // корпус
 box(st,Y,6.8,4.7,11.4,0,6.2,-1.5,.28);box(st,D,7.0,.55,11.6,0,4.15,-1.5,.08);box(st,A,7.0,.42,11.6,0,8.0,-1.5,.08);for(const z of[-6.9,-3.0,.9,4.0])box(st,ir,7.15,4.9,.34,0,6.2,z,.06);
 for(const s of[-1,1])for(let i=0;i<5;i++)box(st,ir,.10,.09,2.6,s*3.44,4.8+i*.22,-5.0,.02);
 // щит и ворот
 lathe(st,Y,[[4.0,-1.4],[4.7,-1.4],[4.95,-1.0],[4.95,.7],[4.7,1.1],[4.0,1.1]],0,CY,5.6,72).rotation.x=PI/2;drum(st,ir,4.75,.5,0,CY,4.3,'z',.1,64);const br=boltRing(st,4.98,30,.10,0);br.position.set(0,CY,6.72);for(let i=0;i<10;i++){const a=i/10*2*PI+.31;const b=box(st,i%2?M.hazard():ir,1.5,.22,1.9,Math.cos(a)*4.98,CY+Math.sin(a)*4.98,5.5,.05);b.rotation.z=a-PI/2}
 const rg=put(Tech.gear({R:4.55,n:52,d:.55,holes:0}),0,CY,7.25,0,1,g),head=put(Tech.drillHead({R:4.35,L:8.2}),0,CY,8.2,0,1,g);
 // поршни подачи
 const ps=[];for(const s of[-1,1])for(const [y,r]of[[4.95,.30],[6.9,.30]]){const p=Tech.piston({L:2.6,r});g.add(p);ps.push([p,V(s*3.95,y,.6),V(s*4.15,y,4.5)]);box(st,ir,.9,.8,.7,s*3.7,y,.35,.08)}
 // шестерни на бортах
 const gs=[];for(const s of[-1,1]){for(const [R,n,z,y,k]of[[1.45,26,-2.7,6.35,1],[.78,14,-.46,6.62,-26/14],[.60,11,-4.70,6.9,-26/11]]){const q=grp(g,s*3.62,y,z);q.rotation.y=PI/2;const e=Tech.gear({R,n,d:.36,holes:R>1?6:4});q.add(e);gs.push([e,k,k<0?PI/n:0])}}
 // надпись
 const dec=draw(1024,320,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f6efe0';c.font='900 270px "Arial Black","DejaVu Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('КРОТ',w/2,h/2+10);c.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){c.globalAlpha=.5*hash(i+5);c.beginPath();c.arc(hash(i)*w,hash(i+.3)*h,1+5*hash(i+.6)**3,0,7);c.fill()}});
 for(const s of[-1,1]){const m=mesh(g,new THREE.PlaneGeometry(3.3,1.05),new THREE.MeshStandardMaterial({map:dec,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}),s*3.42,5.05,-1.05);m.rotation.y=s*PI/2;m.castShadow=false}
 // рубка под мостиком, мостик
 box(st,D,5.6,2.3,3.0,0,9.6,3.0,.16);const wn=M.glow(0xffb860,1.5);for(let i=0;i<5;i++)box(st,wn,.72,.62,.06,-1.9+i*.95,9.75,4.52,.03).castShadow=false;box(st,ir,5.0,.12,.16,0,10.12,4.55,.02);box(st,ir,5.0,.12,.16,0,9.38,4.55,.02);
 put(Tech.deck({w:6.6,d:3.6}),0,DY,4.4);for(const x of[-2.6,2.6])strut(st,ir,[x,8.6,4.4],[x,DY,6.0],.12,12);put(Tech.railing({L:6.5}),0,DY+.02,6.12);for(const s of[-1,1])put(Tech.railing({L:3.4}),s*3.22,DY+.02,4.42,PI/2);
 const desk=put(Tech.desk({w:1.35}),0,DY+.02,5.42,0,1,g);
 // энергоблок за мостиком
 const en=put(Tech.engine({n:4,s:1.25}),0,8.55,-.7,0,1.25,g);const tb=[-1,1].map(s=>put(Tech.turbine({R:1.15,L:1.9}),s*2.35,10.0,-3.6,0,1,g));for(const s of[-1,1]){box(st,ir,1.5,.5,1.3,s*2.35,8.75,-3.6,.06);put(Tech.tank({R:.62,L:2.6,ax:'z'}),s*3.0,9.3,-.2);for(const z of[-1,.8])box(st,ir,.9,.35,.2,s*3.0,8.65,z,.03)}
 // мачта с прожекторами
 for(const s of[-1,1]){const t=put(Tech.truss({L:7.4,w:.62,r:.055}),s*1.55,8.5,-5.6);t.rotation.x=-PI/2}for(const y of[12.6,15.6]){const t=put(Tech.truss({L:7.6,w:.55,r:.045}),-3.8,y,-5.5,PI/2)}const fl=[];[[15.6,3],[12.6,4]].forEach(([y,n],j)=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(j?2.05:2.5),f=put(Tech.flood({w:1.25,h:.85,beam:15,c:0xffdca8,k0:7}),x,y+.1,-5.05,0,1,g);f.rotation.set(.16,x*.05,0);fl.push(f)}});
 for(const s of[-1,1]){const f=put(Tech.flood({w:.75,h:.5,beam:9,c:0xffe6c0}),s*3.3,DY-.35,6.35,0,1,g);f.rotation.set(.12,s*.10,0);fl.push(f)}
 const bc=[[-3.8,16.1,-5.5],[3.8,16.1,-5.5],[-3.2,DY+.68,6.1],[3.2,DY+.68,6.1]].map(p=>put(Tech.beacon(),...p,0,p[1]>12?1.8:1,g));
 // трубы выхлопа, тарелка, кран
 const sk=[-.75,.75].map(x=>put(Tech.stack({H:5.2,r:.36}),x,8.6,-4.6,0,1,g));const ds=put(Tech.dish({R:.95}),0,15.95,-5.5,0,1,g);const cn=put(Tech.crane({H:4.6,L:6}),-2.2,8.5,-7.3+.9,0,.95,g);
 // трубопроводы и мелочь по бортам
 for(const s of[-1,1]){put(Tech.pipes({pts:[[0,0,0],[0,2.6,0],[0,2.6,4.4],[0,.6,4.4]],r:.20}),s*3.75,5.4,-6.6,0);put(Tech.pipes({pts:[[0,0,0],[0,0,7.5]],r:.13,mat:M.armor(COL.red,.4,2)}),s*3.72,8.5,-6.4);const l=put(Tech.ladder({H:6.6,w:.55}),s*3.62,4.3,3.0,s*PI/2);put(Tech.valve({R:.36}),s*3.85,5.1,2.0,s*PI/2);put(Tech.gauge({R:.22}),s*3.55,5.8,2.0,s*PI/2)}
 cable(st,[-1.5,15.4,-5.4],[-3.1,DY+.5,3],1.0,.04);cable(st,[1.5,15.4,-5.4],[3.1,DY+.5,3],1.3,.04);cable(st,[0,12.4,-5.4],[1.2,10.8,2.2],.8,.05);
 freeze(st);
 return{g,cr,rg,head,desk,en,tb,fl,bc,sk,ds,cn,
  // время, путь, угол бура, нагрев, свет (массив 0..1)
  tick(t,d,a,ht,on,vib=0){cr.forEach(c=>c.userData.roll(d/3));head.userData.spin(a);head.userData.heat(ht);rg.userData.spin(-a);gs.forEach(([e,k,o])=>e.userData.spin(a*.8*k+o));const w=.18*Math.sin(t*3.1)*(vib?1:.4);ps.forEach(([p,A,B],i)=>{p.userData.between(A,B.clone().add(V(0,0,w*(i%2?1:-1)*.6)))});en.userData.tick(t);tb.forEach(x=>x.userData.spin(t*9));fl.forEach((f,i)=>f.userData.on(on(i)));bc.forEach((b,i)=>b.userData.tick(t+i*.4));sk.forEach((s,i)=>s.userData.flap(.55+.35*Math.sin(t*17+i*2)));ds.userData.turn(t*.8);cn.userData.swing(-.5+.12*Math.sin(t*.7));cn.userData.hook(.8,1.6+.1*Math.sin(t))}}}
