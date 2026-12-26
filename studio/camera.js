// studio/camera.js — готовые движения камеры. Каждое возвращает кадр {p,l,fov}: где стоит, куда смотрит, угол. shoot(K,кадр,{shake,t}) ставит камеру.
// u — ход движения 0..1. Цель B — {c:[x,y,z] середина, r радиус} из frame(группа) или своя. Углы в градусах: a — вокруг (0 спереди, 90 справа), e — вверх.
import {THREE,V,PI,cl,lerp,eio,eo,ss} from './core.js';import {Fx} from './fx.js';import {bbox} from './kit.js';
const R=PI/180,S=Math.sin,C=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
// середина и радиус предмета; height — его высота
export const frame=o=>{const b=bbox(o),s=b.getSize(V()),c=b.getCenter(V());return{c:c.toArray(),r:s.length()/2,h:s.y,min:b.min.toArray(),max:b.max.toArray()}};
// расстояние, с которого шар радиуса r занимает долю fill ширины вертикального кадра
export const dist=(r,fov=40,fill=.9,asp=9/16)=>r/Math.tan(fov*R/2)/asp/fill;
const at=(c,a,e,d)=>[c[0]+S(a*R)*C(e*R)*d,c[1]+S(e*R)*d,c[2]+C(a*R)*C(e*R)*d];
export const Cam={
 // облёт вокруг
 orbit:(B,u,{a0=-40,a1=40,e=12,fov=40,fill=.9,z=1}={})=>{const d=dist(B.r,fov,fill)*z;return{p:at(B.c,lerp(a0,a1,u),e,d),l:B.c,fov}},
 // наезд: от общего к точке to
 push:(B,u,{a=25,e=10,fov=40,from=1.1,to=.35,at:q}={})=>{const k=eio(u),d=dist(B.r,fov,.9)*lerp(from,to,k),l=q?mixA(B.c,q,k):B.c;return{p:at(l,a,e,d),l,fov}},
 // показать масштаб: начинаем с лица героя, отъезжаем и поднимаемся, пока машина не войдёт целиком
 scale:(B,u,{face,a=20,e=16,fov0=38,fov1=52,d0=1.5}={})=>{const k=eio(u),d=dist(B.r,fov1,.92),P0=add(face,[S(a*R)*d0,.12,C(a*R)*d0]),P1=at(B.c,a+12,e,d),q=k*k*(1.6-.6*k);return{p:mixA(P0,P1,q),l:mixA(face,B.c,Math.min(1,k*1.15)),fov:lerp(fov0,fov1,k)}},
 // снизу вверх у земли: машина нависает
 low:(B,u,{a=30,turn=10,fov=62,near=.55,y=.7}={})=>{const d=dist(B.r,fov,.9)*near,p=at(B.c,a+turn*u,0,d);p[1]=Math.max(y,(B.min?.[1]??0)+y);return{p,l:[B.c[0],B.c[1]+B.r*.12,B.c[2]],fov}},
 // погоня: держится за целью. pos(t) — где цель
 chase:(pos,t,{back=9,h=3,side=2,look=6,fov=58,lag=.18}={})=>{const A=pos(t),L=pos(t-lag),F=pos(t+.05),d=V(...F).sub(V(...pos(t-.05)));d.y*=.3;d.normalize();const x=V(-d.z,0,d.x);return{p:[L[0]-d.x*back+x.x*side,L[1]+h-d.y*back,L[2]-d.z*back+x.z*side],l:[A[0]+d.x*look,A[1]+h*.35,A[2]+d.z*look],fov}},
 // машина едет на камеру и проходит мимо
 pass:(pos,t,{from=[3,1.2,14],fov=50,h=1.5}={})=>{const A=pos(t);return{p:from,l:[A[0],A[1]+h,A[2]],fov}},
 // кран: вертикальный подъём с поворотом вниз
 crane:(B,u,{a=20,y0=1,y1,fov=48,near=.9}={})=>{const k=eio(u),d=dist(B.r,fov,.9)*near,p=at(B.c,a,0,d);p[1]=lerp(y0,y1??B.c[1]+B.r*1.3,k);return{p,l:[B.c[0],lerp(B.c[1]*.6,B.c[1],k),B.c[2]],fov}},
 // сверху
 top:(B,u,{fov=45,spin=20,fill=.85}={})=>({p:add(B.c,[S(spin*u*R)*.01,dist(B.r,fov,fill),C(spin*u*R)*.01]),l:B.c,fov}),
 // рывок к новой точке: резкий перевод взгляда
 whip:(A,B,u)=>{const k=eo(cl(u));return{p:mixA(A.p,B.p,k),l:mixA(A.l,B.l,k),fov:lerp(A.fov,B.fov,k)+S(k*PI)*8}},
 // лицо: at — точка глаз, dir — куда смотрит лицо в градусах
 face:(eyes,u,{dir=0,a=22,d=1.35,push=.2,fov=36,up=.04}={})=>({p:at(eyes,dir+a,4,d-push*eio(u)),l:add(eyes,[0,-up,0]),fov}),
};
// поставить кадр. shake — сила тряски в метрах, ap — размытие фона
export function shoot(K,s,{t=0,shake=0,hz=14,ap=.003,focus}={}){const k=shake?Fx.shake(t,shake,hz):[0,0,0];K.cam.position.set(...add(s.p,k));K.cam.lookAt(...add(s.l,k));K.cam.fov=s.fov;K.cam.updateProjectionMatrix();K.set({focus:focus??Math.hypot(...s.p.map((v,i)=>v-s.l[i])),ap});return s}
// монтаж: [[время начала, u=>кадр]…] → cut(t) отдаёт нужный кадр
export const cut=(L,end)=>t=>{let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const a=L[i][0],b=L[i+1]?.[0]??end;return L[i][1](cl((t-a)/(b-a)),t,i)};
