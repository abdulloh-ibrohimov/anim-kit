// studio/look.js — «камера»: свет, затенение в углах, ореолы ламп, размытие фона, цвет плёнки, контур у людей.
// const K=makeLook(canvas2d,W,H); K.scene, K.cam; K.set({focus,ap,bloom,exp,...}); K.render(t)
import {THREE,V,PRE} from './core.js';
const QV=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function makeLook(out,W,H,{samples=4,ao=true,dof=true}={}){
 const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,W/H,.05,120);
 const HF=THREE.HalfFloatType,rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:HF,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
 const main=rt(W,H,{samples,depthBuffer:true});main.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
 const aoA=rt(W/2,H/2),aoB=rt(W/2,H/2),comp=rt(W,H),half=rt(W/2,H/2),blur=rt(W/2,H/2);const mips=[];for(let i=1;i<=6;i++)mips.push([rt(W>>i,H>>i),rt(W>>i,H>>i)]);
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
 const pass=(frag,un)=>new THREE.ShaderMaterial({vertexShader:QV,fragmentShader:'precision highp float;varying vec2 u;'+frag,uniforms:un,depthTest:false,depthWrite:false});
 const go=(m,t)=>{qm.material=m;R.setRenderTarget(t);R.render(qs,qc)};
 const u=x=>({value:x}),px=new THREE.Vector2(1/W,1/H);
 const LIN=`uniform sampler2D D;uniform vec2 nf;float lz(vec2 p){float z=texture2D(D,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`;
 const nf=u(new THREE.Vector2(.05,120)),D=u(main.depthTexture),pj=u(new THREE.Vector2());
 const mAO=pass(LIN+`uniform vec2 pj,px;uniform float rad;vec3 P(vec2 p){p=(floor(p/px+.01)+.5)*px;float z=lz(p);return vec3((p*2.-1.)*pj*z,-z);}
 void main(){vec3 p=P(u);if(-p.z>60.){gl_FragColor=vec4(1.);return;}vec2 e=px*1.;vec3 a=P(u+vec2(e.x,0.))-p,b=p-P(u-vec2(e.x,0.)),c=P(u+vec2(0.,e.y))-p,d=p-P(u-vec2(0.,e.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 n=normalize(cross(dx,dy));
 vec2 m4=mod(floor(gl_FragCoord.xy),4.);float h=mod(m4.x*4.+m4.y*7.+floor(m4.y*.5)*2.+m4.x*m4.y*5.,16.)/16.*6.283,o=0.; // плитка 4×4: сглаживание ниже гасит её без полос
 for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,r=f*rad,an=h+float(i)*2.4;vec2 q=u+vec2(cos(an),sin(an))*r/(-p.z)/pj*.5*vec2(1.,1.);vec3 s=P(q)-p;float l=length(s)+1e-4;o+=max(0.,dot(s/l,n)-.08)*smoothstep(rad*1.6,rad*.3,l);}
 gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.1,0.,1.)),1.);}`,{D,nf,pj,px:u(px),rad:u(.34)});
 const mABl=pass(LIN+`uniform sampler2D A;uniform vec2 px;void main(){float z=lz(u),s=0.,w=0.;for(int i=-4;i<4;i++)for(int j=-4;j<4;j++){vec2 q=u+vec2(float(i)+.0,float(j)+.0)*px;float k=exp(-abs(lz(q)-z)*12./max(z*.3,.3));s+=texture2D(A,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,{D,nf,A:u(aoA.texture),px:u(px)});
 const mComp=pass(`uniform sampler2D C,A;uniform float aoK;uniform vec3 aoC;void main(){vec3 c=min(texture2D(C,u).rgb,vec3(40.));float a=mix(1.,pow(texture2D(A,u).r,1.35),aoK),l=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(.9,2.2,l));gl_FragColor=vec4(c*mix(aoC,vec3(1.),a),1.);}`,{C:u(main.texture),A:u(aoB.texture),aoK:u(1),aoC:u(new THREE.Color(.09,.045,.05))});
 const mPre=pass(`uniform sampler2D C;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)*px*2.;vec3 c=texture2D(C,u+o).rgb;float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(th,th+.9,l)/(1.+l*.06);}gl_FragColor=vec4(s*.25,1.);}`,{C:u(comp.texture),px:u(px),th:u(.95)});
 const mDn=pass(`uniform sampler2D C;uniform vec2 px;void main(){vec3 s=texture2D(C,u).rgb*4.;s+=texture2D(C,u+px*vec2(1.,1.)).rgb+texture2D(C,u+px*vec2(-1.,1.)).rgb+texture2D(C,u+px*vec2(1.,-1.)).rgb+texture2D(C,u-px).rgb;gl_FragColor=vec4(s/8.,1.);}`,{C:u(null),px:u(new THREE.Vector2())});
 const mUp=pass(`uniform sampler2D C,B;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);s+=texture2D(C,u+vec2(float(i),float(j))*px).rgb*w;}gl_FragColor=vec4(texture2D(B,u).rgb+s/16.*k,1.);}`,{C:u(null),B:u(null),px:u(new THREE.Vector2()),k:u(.92)});
 const COC=`uniform float focus,ap,mxc,asp;float coc(float z){return clamp((z-focus)/z*ap,-mxc,mxc);}`;
 const dU={focus:u(3),ap:u(.02),mxc:u(.02),asp:u(W/H)};
 const mHalf=pass(LIN+COC+`uniform sampler2D C;void main(){gl_FragColor=vec4(min(texture2D(C,u).rgb,vec3(9.)),coc(lz(u)));}`,{D,nf,C:u(comp.texture),...dU});
 // размытие: сэмпл попадает в пиксель, только если его собственный кружок достаёт
 const mBl=pass(COC+`uniform sampler2D C;void main(){vec4 c=texture2D(C,u);float h=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*1.2;vec3 s=c.rgb;float w=1.,nr=0.;for(int i=1;i<44;i++){float f=sqrt(float(i)/43.),an=float(i)*2.39996+h;vec2 o=vec2(cos(an),sin(an))*f*mxc*vec2(1.,asp);vec4 q=texture2D(C,u+o);float r=f*mxc,cc=q.a>c.a?min(q.a,max(abs(c.a)*2.,0.)):abs(q.a);float k=smoothstep(r-.0012,r+.0012,abs(cc));s+=q.rgb*k;w+=k;if(q.a<0.)nr+=k;}gl_FragColor=vec4(s/w,clamp(nr/20.,0.,1.));}`,{C:u(half.texture),...dU});
 const fin=pass(LIN+COC+`uniform sampler2D C,B,G;uniform vec2 px;uniform float exp_,bloom,t,vig,grain,sat,con,dofK,fade,flash;uniform vec3 sh,hi;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t*7.13)*43758.5);}
 void main(){vec2 d=u-.5;vec2 ca=d*dot(d,d)*.0045;vec3 c=vec3(texture2D(C,u+ca).r,texture2D(C,u).g,texture2D(C,u-ca).b);vec4 b=texture2D(B,u);float k=max(smoothstep(.0009,.0032,abs(coc(lz(u)))),b.a)*dofK;c=mix(c,b.rgb,k);
 c+=texture2D(G,u).rgb*bloom;c*=exp_;c*=1.-vig*smoothstep(.18,.95,dot(d,d)*2.1);
 c=aces(c);float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),con);c+=sh*(1.-l)*(1.-l)*.5*smoothstep(0.,.12,l+.03)+hi*l*l*.4;c=pow(max(c,0.),vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)*grain;gl_FragColor=vec4(mix(c,vec3(1.),flash)*(1.-fade),1.);}`,
 {D,nf,C:u(comp.texture),B:u(blur.texture),G:u(mips[0][1].texture),px:u(px),exp_:u(1),bloom:u(.10),t:u(0),vig:u(.55),grain:u(.022),sat:u(.98),con:u(.25),dofK:u(dof?1:0),fade:u(0),flash:u(0),sh:u(new THREE.Color(-.002,.008,.030)),hi:u(new THREE.Color(.05,.02,-.02)),...dU});
 const o2=out.getContext('2d');out.width=W;out.height=H;
 const set=o=>{for(const k in o){const v=o[k];if(k=='focus')dU.focus.value=v;else if(k=='ap')dU.ap.value=v;else if(k=='exp')fin.uniforms.exp_.value=v;else if(k=='th')mPre.uniforms.th.value=v;else if(k=='ao')mComp.uniforms.aoK.value=v;else if(k=='rad')mAO.uniforms.rad.value=v;else if(k=='sh'||k=='hi')fin.uniforms[k].value.setRGB(...v);else if(fin.uniforms[k])fin.uniforms[k].value=v}};
 function render(t=0){cam.updateMatrixWorld();if(PRE.size){S.updateMatrixWorld();PRE.forEach(f=>f(S,cam))}nf.value.set(cam.near,cam.far);const ty=Math.tan(cam.fov*Math.PI/360);pj.value.set(ty*cam.aspect,ty);
  R.setRenderTarget(main);R.setClearColor(0x05070e,1);R.clear();R.render(S,cam);if(ao){go(mAO,aoA);go(mABl,aoB)}else mComp.uniforms.aoK.value=0;go(mComp,comp);
  mPre.uniforms.C.value=comp.texture;go(mPre,mips[0][0]);for(let i=1;i<6;i++){mDn.uniforms.C.value=mips[i-1][0].texture;mDn.uniforms.px.value.set(1/mips[i-1][0].width,1/mips[i-1][0].height);go(mDn,mips[i][0])}
  let up=mips[5][0];for(let i=4;i>=0;i--){mUp.uniforms.C.value=up.texture;mUp.uniforms.B.value=mips[i][0].texture;mUp.uniforms.px.value.set(1/up.width,1/up.height);go(mUp,mips[i][1]);up=mips[i][1]}
  if(dof){go(mHalf,half);go(mBl,blur)}fin.uniforms.t.value=t%10;go(fin,null);o2.drawImage(R.domElement,0,0)}
 // отражения: маленькая комната-панорама из цветных пятен. list: [цвет, сила, [x,y,z], размер]
 function env(base,list,k=1){const pm=new THREE.PMREMGenerator(R),s=new THREE.Scene();s.background=new THREE.Color(base);for(const [c,i,p,sz]of list){const m=new THREE.Mesh(new THREE.PlaneGeometry(sz[0],sz[1]),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)}S.environment=pm.fromScene(s,.03).texture;S.environmentIntensity=k;pm.dispose()}
 // сменить размер кадра на ходу (витрина на телефоне); fx:false выключает затенение углов и размытие фона
 function resize(w,h,fx=true){w=Math.max(16,w|0);h=Math.max(16,h|0);W=w;H=h;R.setSize(w,h,false);main.setSize(w,h);comp.setSize(w,h);for(const r of[aoA,aoB,half,blur])r.setSize(w>>1,h>>1);mips.forEach(([a,b],i)=>{for(const r of[a,b])r.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1))});px.set(1/w,1/h);dU.asp.value=w/h;out.width=w;out.height=h;cam.aspect=w/h;cam.updateProjectionMatrix();ao=dof=fx;mComp.uniforms.aoK.value=fx?1:0;fin.uniforms.dofK.value=fx?1:0}
 // собрать шейдеры видимого заранее, не замораживая страницу
 const compile=()=>{R.setRenderTarget(main);const p=R.compileAsync(S,cam);R.setRenderTarget(null);return p};
 return{R,scene:S,cam,set,render,env,resize,compile,W,H}}
// ---------- контур: вывернутая оболочка, одинаковая толщина на экране ----------
const HULL=new Map();
export const hullMat=(w=1,c=0x140c10)=>{const k=w+'_'+c;if(!HULL.has(k)){const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new THREE.Color(c)},w:{value:w*.0021}},vertexShader:`uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);float k=w*clamp(-p.z,.35,9.)/projectionMatrix[1][1]*2.;p.xyz+=n*min(k,.02);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`});HULL.set(k,m)}return HULL.get(k)};
export function outline(g,w=1){const L=[];g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.noLine&&!o.material.transparent)L.push(o)});for(const o of L){const h=new THREE.Mesh(o.geometry,hullMat(o.userData.line||w));h.frustumCulled=o.frustumCulled;h.userData.noLine=h.userData.hull=true;o.add(h)}return g}
// ---------- мягкие сияния вокруг ламп и лучи ----------
let HT;const haloT=()=>HT||(HT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.18,'rgba(255,255,255,.42)');q.addColorStop(.5,'rgba(255,255,255,.10)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})());
export function halo(p,c,r,k=.5,x=0,y=0,z=0){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT(),color:new THREE.Color(c).multiplyScalar(k),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));s.scale.setScalar(r*2);s.position.set(x,y,z);p.add(s);return s}
// конус света в пыльном воздухе
export function shaft(p,c,r0,r1,h,k=.12){const g=new THREE.CylinderGeometry(r0,r1,h,40,1,true);g.translate(0,-h/2,0);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(c)},k:{value:k}},vertexShader:`varying float v,f;void main(){v=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 c;uniform float k;varying float v,f;void main(){gl_FragColor=vec4(c*k*v*v*f*f,1.);}`});const o=new THREE.Mesh(g,m);p.add(o);return o}
export function spot(p,c,i,from,to,{ang=.6,pen=.6,dist=0,decay=2,map=2048,shadow=true,bias=-.0004,nb=.03,near=.1,far=12,soft=4}={}){const l=new THREE.SpotLight(c,i,dist,ang,pen,decay);l.position.set(...from);l.target.position.set(...to);p.add(l,l.target);if(shadow){l.castShadow=true;l.shadow.mapSize.set(map,map);l.shadow.bias=bias;l.shadow.normalBias=nb;l.shadow.radius=soft;l.shadow.camera.near=near;l.shadow.camera.far=far}return l}
export const bulb=(p,c,i,x,y,z,dist=0)=>{const l=new THREE.PointLight(c,i,dist,2);l.position.set(x,y,z);p.add(l);return l};
