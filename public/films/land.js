/* ============================================================
   LAND — what the three places share: a sky with a sun in it, the
   light that sky throws, materials in metres, and instancing.
   ============================================================ */
import * as T from 'three';
import {Bag,canvas} from './satellite.js';
export {Bag,canvas};
let seed=11;export const R=()=>(seed=(seed*16807)%2147483647)/2147483647;export const reseed=n=>{seed=n;};
const V=(...a)=>new T.Vector3(...a);

/* one description of the air, read by the picture and by the reflections alike */
const SKY_GLSL=`uniform vec3 sun,zen,hor,glow,gnd; uniform float g1,g2,disc,cloud,stars,tm;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec3 air(vec3 d){ float h=max(d.y,0.),a=acos(clamp(dot(d,sun),-1.,1.)); vec3 c=mix(hor,zen,pow(h,.42)); c+=glow*(g1*exp(-a/.42)+g2*exp(-a/.10))*exp(-h*2.2); return c; }`;
export function makeAir(o){
  const c=k=>new T.Color(...o[k]);
  const U={sun:{value:o.sun},zen:{value:c('zen')},hor:{value:c('hor')},glow:{value:c('glow')},gnd:{value:c('gnd')},g1:{value:o.g1},g2:{value:o.g2},disc:{value:o.disc||0},cloud:{value:o.cloud||0},stars:{value:o.stars||0},tm:{value:0},ip:{value:new T.Matrix4()},camR:{value:new T.Matrix3()}};
  const sky=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader:SKY_GLSL+`uniform mat4 ip; uniform mat3 camR; varying vec2 vUv; void main(){ vec4 p=ip*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(camR*(p.xyz/p.w)); vec3 c=air(d);
      if(d.y>0.){ float a=acos(clamp(dot(d,sun),-1.,1.)); vec2 q=d.xz/(d.y+.09);
        float f=fbm(q*vec2(.55,1.5)+vec2(tm*.004,0.)),k=smoothstep(.50,.82,f+.10*fbm(q*4.))*smoothstep(.012,.16,d.y)*cloud; vec3 lit=mix(hor*1.15,glow,.30+.7*exp(-a/.7))*(.75+1.1*exp(-a/.5)); c=mix(c,mix(c,lit,.8),k*.85);
        c+=glow*disc*smoothstep(.0068,.0046,a)*(1.-k); }
      else c=mix(c,gnd,smoothstep(0.,-.03,d.y));
      gl_FragColor=vec4(c,1.); }`}));
  q.frustumCulled=false;sky.add(q);
  /* the same air in numbers, for light */
  const col=(d,out)=>{const h=Math.max(d.y,0),a=Math.acos(Math.min(1,Math.max(-1,d.dot(o.sun)))),k=Math.pow(h,.42),g=(o.g1*Math.exp(-a/.42)+o.g2*Math.exp(-a/.10))*Math.exp(-h*2.2);for(let i=0;i<3;i++)out[i]=d.y<0?o.gnd[i]:o.hor[i]*(1-k)+o.zen[i]*k+o.glow[i]*g;return out;};
  function env(renderer){const W=256,H=128,D=new Float32Array(W*H*4),d=V(),c=[0,0,0];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=((i+.5)/W-.5)*Math.PI*2,t=((j+.5)/H-.5)*Math.PI;d.set(Math.cos(t)*Math.cos(p),Math.sin(t),Math.cos(t)*Math.sin(p));col(d,c);const q=(j*W+i)*4;D[q]=c[0];D[q+1]=c[1];D[q+2]=c[2];D[q+3]=1;}
    const x=new T.DataTexture(D,W,H,T.RGBAFormat,T.FloatType);x.mapping=T.EquirectangularReflectionMapping;x.minFilter=x.magFilter=T.LinearFilter;x.needsUpdate=true;const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(x);pm.dispose();x.dispose();return rt.texture;}
  return {sky,U,env,update(t,cam){U.tm.value=t;U.ip.value.copy(cam.projectionMatrixInverse);U.camR.value.setFromMatrix4(cam.matrixWorld);}};
}

/* a box whose texture is laid out in metres, so a panel is a panel on every building */
export function mbox(w,h,d,s=1){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));u.setXY(i,(nx>.5?p.getZ(i)+d/2:p.getX(i)+w/2)/s,(ny>.5?p.getZ(i)+d/2:p.getY(i)+h/2)/s);}return g;}
Bag.prototype.m3=function(k,w,h,d,x,y,z,s=1,tint=1){return this.add(k,mbox(w,h,d,s),x,y,z,0,0,0,tint);};
Bag.prototype.cyl=function(k,r,h,x,y,z,n=16,rx=0,rz=0,r2=r,tint=1){return this.add(k,new T.CylinderGeometry(r2,r,h,n),x,y,z,rx,0,rz,tint);};
/* a square lattice mast or beam between two points */
Bag.prototype.truss=function(k,a,b,w,n,r=.05){const A=V(...a),B=V(...b),ax=B.clone().sub(A).normalize(),u=Math.abs(ax.y)>.9?V(1,0,0):V(0,1,0),s=V().crossVectors(ax,u).normalize(),q=V().crossVectors(s,ax);
  const c=(t,i,W=w)=>{const p=A.clone().lerp(B,t),e=[[1,1],[1,-1],[-1,-1],[-1,1]][i%4];return p.addScaledVector(s,e[0]*W/2).addScaledVector(q,e[1]*W/2).toArray();};
  for(let i=0;i<4;i++)this.rod(k,c(0,i),c(1,i),r,5);for(let j=0;j<n;j++)for(let i=0;i<4;i++){this.rod(k,c(j/n,i),c((j+1)/n,i+1),r*.6,4);this.rod(k,c(j/n,i),c(j/n,i+1),r*.6,4);}return this;};

/* put a bag's geometry in a scene: once, or at many places. A place is [x,y,z,turn,scale] */
export function place(scene,M,bag,at=[[0,0,0]],o={}){const g=bag.isBag===undefined&&bag.geos?bag.geos():bag,m=new T.Matrix4(),q=new T.Quaternion(),Y=V(0,1,0),out=[];
  for(const k in g){if(!M[k])throw new Error('no material '+k);const e=new T.InstancedMesh(g[k],M[k],at.length);at.forEach((p,i)=>{q.setFromAxisAngle(Y,p[3]||0);m.compose(V(p[0],p[1],p[2]),q,V(1,1,1).multiplyScalar(p[4]||1));e.setMatrixAt(i,m);if(o.tint)e.setColorAt(i,new T.Color().setScalar(.82+.3*R()));});
    const L=M[k].isMeshBasicMaterial;e.castShadow=!L&&o.cast!==false&&!/^(road|line|lawn|floor|grav)/.test(k);e.receiveShadow=!L;e.computeBoundingSphere();scene.add(e);out.push(e);}return out;}

/* pools of light on the ground: one soft disc, many places */
export function pools(scene,at,r,color,k){const t=canvas(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const u=i/10;g.addColorStop(u,'rgba(255,255,255,'+(Math.pow(1-u,2.2)*(1-u*u)).toFixed(3)+')');}x.fillStyle=g;x.fillRect(0,0,w,w);});
  const m=new T.MeshBasicMaterial({map:t,color:new T.Color(color).multiplyScalar(k),transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),g=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),e=new T.InstancedMesh(g,m,at.length),q=new T.Matrix4();
  at.forEach((p,i)=>e.setMatrixAt(i,q.makeScale(p[3]||r,1,p[3]||r).setPosition(p[0],(p[1]||0)+.06,p[2])));e.renderOrder=2;e.frustumCulled=false;scene.add(e);return e;}

export function landMaterials(){
  const noise=(x,w,h,n,a,lo,hi)=>{for(let i=0;i<n;i++){const v=lo+R()*(hi-lo)|0;x.fillStyle='rgba('+v+','+v+','+v+','+a+')';const s=1+R()*R()*26;x.beginPath();x.arc(R()*w,R()*h,s,0,7);x.fill();}};
  const panel=canvas(512,512,(x,w,h)=>{x.fillStyle='#d4d7da';x.fillRect(0,0,w,h);for(let i=0;i<24;i++){const a=i*w/24;x.fillStyle='rgba(0,0,0,.10)';x.fillRect(a,0,5,h);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(a+5,0,3,h);}x.fillStyle='rgba(20,24,30,.55)';x.fillRect(0,0,3,h);x.fillRect(0,h-3,w,3);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(40,40,40,0)');g.addColorStop(1,'rgba(60,54,46,.10)');x.fillStyle=g;x.fillRect(0,0,w,h);});
  const louvre=canvas(256,256,(x,w,h)=>{x.fillStyle='#555b62';x.fillRect(0,0,w,h);for(let j=0;j<16;j++){const y=j*16,g=x.createLinearGradient(0,y,0,y+16);g.addColorStop(0,'#8c9299');g.addColorStop(.45,'#5b6168');g.addColorStop(.6,'#15181c');g.addColorStop(1,'#1b1f24');x.fillStyle=g;x.fillRect(0,y,w,16);}x.fillStyle='#777d84';x.fillRect(0,0,6,h);});
  const roof=canvas(1024,1024,(x,w,h)=>{x.fillStyle='#b9b8b3';x.fillRect(0,0,w,h);noise(x,w,h,700,.035,60,200);x.strokeStyle='rgba(70,70,66,.32)';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();}for(let i=0;i<=2;i++){x.beginPath();x.moveTo(0,i*512);x.lineTo(w,i*512);x.stroke();}});
  const road=canvas(1024,1024,(x,w,h)=>{x.fillStyle='#46474a';x.fillRect(0,0,w,h);noise(x,w,h,1600,.05,20,150);for(let i=0;i<26000;i++){const v=40+R()*90|0;x.fillStyle='rgba('+v+','+v+','+v+',.35)';x.fillRect(R()*w,R()*h,1.6,1.6);}});
  const grav=canvas(1024,1024,(x,w,h)=>{x.fillStyle='#86847e';x.fillRect(0,0,w,h);noise(x,w,h,1500,.05,60,210);for(let i=0;i<50000;i++){const v=80+R()*130|0;x.fillStyle='rgba('+v+','+(v*.96|0)+','+(v*.88|0)+',.5)';x.fillRect(R()*w,R()*h,1.4,1.4);}});
  const field=(a,b,sd)=>canvas(1024,1024,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=R()>.5?b:'rgba(0,0,0,.035)';x.globalAlpha=.03+.07*R();const r=6+R()*R()*110,X=R()*w,Y=R()*h;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){x.beginPath();x.ellipse(X+dx,Y+dy,r,r*(.4+.6*R()),R()*3,0,7);x.fill();}}x.globalAlpha=1;for(let i=0;i<30000;i++){const v=R();x.fillStyle=v>.5?'rgba(255,240,200,.05)':'rgba(0,0,0,.09)';x.fillRect(R()*w,R()*h,1.5,2.5);}});
  const lawn=field('#54603a','#8f8c52'),dirt=field('#8b7c61','#b9a884');
  const tile=canvas(512,512,(x,w,h)=>{x.fillStyle='#c4c7ca';x.fillRect(0,0,w,h);noise(x,w,h,200,.03,120,255);x.strokeStyle='rgba(60,66,74,.55)';x.lineWidth=3;x.strokeRect(0,0,w,h);});
  const gt=canvas(256,256,(x,w,h)=>{x.fillStyle='#202327';x.fillRect(0,0,w,h);x.fillStyle='#6d737a';for(let i=0;i<8;i++){x.fillRect(i*32,0,7,h);x.fillRect(0,i*32,w,4);}});
  const leaf=canvas(256,256,(x,w,h)=>{x.fillStyle='#5d5d5d';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=30+R()*R()*225|0;x.fillStyle='rgba('+v+','+v+','+(v*.86|0)+',.75)';x.beginPath();x.ellipse(R()*w,R()*h,1.5+R()*3.5,1+R()*1.8,R()*3,0,7);x.fill();}});
  const wrap=(t,s)=>{t.repeat.set(1/s,1/s);return t;};
  const S=(c,r,m,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,vertexColors:true,...o}),E=(r,g,b,o)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b),...o});
  return {panel:S(0xe9ebec,.55,.25,{map:wrap(panel,6)}),wall:S(0x3b4149,.6,.3,{map:wrap(panel,6)}),louvre:S(0xffffff,.6,.5,{map:wrap(louvre,2)}),roof:S(0xffffff,.92,0,{map:wrap(roof,40)}),conc:S(0xaaa79f,.9,0),
    road:S(0xffffff,.88,0,{map:wrap(road,34)}),grav:S(0xffffff,1,0,{map:wrap(grav,26)}),lawn:S(0xffffff,1,0,{map:wrap(lawn,140)}),dirt:S(0xffffff,1,0,{map:wrap(dirt,520)}),line:S(0xe8e6dc,.8,0,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    steel:S(0xb9bdc1,.42,.85),galv:S(0x9aa0a5,.5,.8),dark:S(0x2b2f34,.55,.5),black:S(0x101215,.6,.25),white:S(0xe4e6e6,.42,.12),cream:S(0xcfc9ba,.55,.15),green:S(0x5d6f66,.55,.2),porc:S(0x6a5a50,.28,.05),copper:S(0xc98256,.35,.95),
    fan:S(0x1a1d21,.5,.5),glass:new T.MeshPhysicalMaterial({color:0x0a0f15,roughness:.06,metalness:.3,clearcoat:1,clearcoatRoughness:.03,vertexColors:true}),tree:S(0x6f8248,1,0,{map:leaf}),bark:S(0x4a3d30,1,0),tyre:S(0x121315,.9,0),floor:S(0xffffff,.32,.05,{map:tile}),grate:S(0xffffff,.55,.6,{map:gt}),
    yellow:S(0xe0b032,.5,.1),orange:S(0xe06a28,.42,.15),blue:S(0x2f5f98,.5,.2),red:S(0xb0382c,.5,.1),pipeB:S(0x3d6f9e,.38,.5),pipeR:S(0xa9493c,.38,.5),
    lampW:E(6,5.6,4.9),lampC:E(4.2,5,6),lampA:E(6,3.3,1.1),ledG:E(.3,2.2,.7),ledB:E(.5,1.6,2.8),ledA:E(3,1.5,.3),fibY:S(0xe8c13a,.45,.05),fibA:S(0x2fb3a8,.45,.05)};
}

/* the land itself: level where we build, fields around it, hills at the end of it. One mesh, coloured in metres;
   its haze is the sky's own colour in that direction, so there is no seam at the horizon.
   o: at [cx,cz,hx,hz] the level ground · r0,r1 where hills start and stand · h their height · pal four soils */
const vn=(()=>{const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};return (x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;};})();
const FOG=`{ float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth); vec3 dr=normalize(vW-cameraPosition); gl_FragColor.rgb=mix(gl_FragColor.rgb,air(normalize(vec3(dr.x,max(dr.y,0.)+.015,dr.z)))*haze,ff); }`;
export function terrain(scene,M,air,o){
  const [cx,cz,hx,hz]=o.at,NA=320,rad=[0];for(let r=120;r<17000;r*=1.052)rad.push(r);const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  const out=(x,z)=>Math.hypot(Math.max(0,Math.abs(x-cx)-hx),Math.max(0,Math.abs(z-cz)-hz)),H=(x,z)=>{const d=out(x,z),r=Math.hypot(x-cx,z-cz),q=o.seed||0;let a=1,f=1/2600,s=0;for(let i=0;i<6;i++){const n=vn(x*f+q*7+i*13,z*f+q*3-i*7);s+=a*(1-Math.abs(2*n-1))*(i<2?1:.8);a*=.47;f*=2.07;}return -.12+sm(160,1700,d)*(14*vn(x/700+q,z/700)-5)+sm(o.r0,o.r1,r)*o.h*Math.pow(s/1.75,2.1);};
  const p=[],ix=[];rad.forEach((r,j)=>{for(let i=0;i<NA;i++){const a=i/NA*Math.PI*2,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;p.push(x,H(x,z),z);}if(j)for(let i=0;i<NA;i++){const a=(j-1)*NA+i,b=(j-1)*NA+(i+1)%NA,c=a+NA,d=b+NA;ix.push(a,b,c,b,d,c);}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({roughness:1,metalness:0}),U={...air.U,fA:{value:new T.Color(...o.pal[0])},fB:{value:new T.Color(...o.pal[1])},fC:{value:new T.Color(...o.pal[2])},fD:{value:new T.Color(...o.pal[3])},box:{value:new T.Vector4(cx,cz,hx,hz)},haze:{value:o.haze||1}};delete U.ip;delete U.camR;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW; uniform vec3 fA,fB,fC,fD; uniform vec4 box; uniform float haze;\n'+SKY_GLSL+`
      vec3 soil(){ vec2 w=vW.xz; float d=length(max(abs(w-box.xy)-box.zw,0.)),fw=length(fwidth(w));
        vec2 q=mat2(.978,.208,-.208,.978)*w/vec2(430.,300.); q.x+=h2(vec2(floor(q.y),3.))*.8; vec2 c=floor(q),f=fract(q); float a=h2(c),b=h2(c+17.3),e=min(min(f.x,1.-f.x)*430.,min(f.y,1.-f.y)*300.);
        float big=fbm(w/620.),mid=fbm(w/70.+9.),fin=mix(.5,n2(w/1.7)*.6+n2(w/.5)*.4,1.-smoothstep(.3,2.5,fw));
        vec3 k=mix(fA,fB,smoothstep(.15,.85,a)); if(b>.70) k=mix(k,fC,.8); float dir=b>.5?w.x*.978-w.y*.208:w.x*.208+w.y*.978;
        k*=1.+.11*sin(dir*.62)*(1.-smoothstep(.8,4.5,fw))+.05*sin(dir*.071+a*6.); k*=.80+.40*mid;
        float lane=smoothstep(3.+fw,3.,e),hedge=smoothstep(11.+fw,7.,e)*step(.35,a)*(.6+.8*mid); k=mix(k,fD*.42,clamp(hedge,0.,1.)*.85); k=mix(k,fC*1.15,lane*.7);
        vec3 wild=mix(fD,fA,smoothstep(.36,.66,big+.25*(mid-.5))); wild=mix(wild,fD*.45,smoothstep(.52,.66,mid)*smoothstep(8.,60.,vW.y));
        float h=smoothstep(14.,70.,vW.y+40.*(big-.5)); k=mix(k,wild*(.72+.56*mid),max(h,1.-smoothstep(40.,130.,d))); return k*(.80+.40*fin); }`)
      .replace('#include <color_fragment>','diffuseColor.rgb=soil();')
      .replace('#include <fog_fragment>',FOG);};
  const e=new T.Mesh(g,m);e.receiveShadow=true;e.frustumCulled=false;scene.add(e);
  /* copses, thicker along the low ground, in the same haze */
  const FM=new T.MeshStandardMaterial({color:new T.Color(...o.pal[3]).multiplyScalar(.9),roughness:1,vertexColors:true});FM.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(instanceMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW; uniform float haze;\n'+SKY_GLSL).replace('#include <fog_fragment>',FOG);};
  if(o.trees){const at=[[],[]];for(let n=0,k=0;n<o.trees&&k<o.trees*30;k++){const a=R()*6.283,r=Math.pow(R(),.8)*o.r0*1.15,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,d=out(x,z);if(d<90||vn(x/260+5,z/260)<.62||(o.keep&&o.keep(x,z)))continue;at[n%2].push([x,H(x,z)-.5,z,R()*6,1.3+R()*1.8]);n++;}at.forEach((L,i)=>place(scene,{...M,treeF:FM},treeBag(131+i*7,1),L,{tint:1,cast:false}));}
  return H;}

/* traffic: every car on the road shares one set of matrices. A lane is {a:[x,z],b:[x,z],n,v} */
export function traffic(scene,M,geos,lanes,y=.1){const L=[];lanes.forEach(l=>{const dx=l.b[0]-l.a[0],dz=l.b[1]-l.a[1],len=Math.hypot(dx,dz),q=Math.atan2(-dz,dx);for(let i=0;i<l.n;i++)L.push({l,o:(i+.15+.7*R())*len/l.n,len,ux:dx/len,uz:dz/len,m:new T.Matrix4().makeRotationY(q)});});
  const at=new T.InstancedBufferAttribute(new Float32Array(L.length*16),16);at.setUsage(T.DynamicDrawUsage);const pal=[0xe6e8ea,0xb4b8bb,0x16191d,0x5f656b,0x7a1f1c,0x22405f,0xd8d8d4],cs=L.map(()=>new T.Color(pal[R()*pal.length|0]));
  for(const k in geos){const e=new T.InstancedMesh(geos[k],k==='paint'?M.carP:M[k],L.length);e.instanceMatrix=at;if(k==='paint')cs.forEach((c,i)=>e.setColorAt(i,c));e.frustumCulled=false;e.receiveShadow=false;scene.add(e);}
  return t=>{L.forEach((c,i)=>{const s=(c.o+t*c.l.v)%c.len;c.m.setPosition(c.l.a[0]+c.ux*s,y,c.l.a[1]+c.uz*s).toArray(at.array,i*16);});at.needsUpdate=true;};}

/* a tree is five leaning clumps on a trunk; three sorts are enough */
export function treeBag(sd,lo){reseed(sd);const B=new Bag();if(!lo)B.rod('bark',[0,0,0],[.1,2.6,.1],.16,6);const n0=lo?4:11;for(let i=0;i<n0;i++){const g=new T.IcosahedronGeometry(lo?1.5:1,lo?1:3),p=g.attributes.position,nr=g.attributes.normal,u=g.attributes.uv,r=1+R()*.9,q=R()*6,a=R()*6.3,o=R()*1.5,ox=Math.cos(a)*o,oz=Math.sin(a)*o,oy=lo?1.5+R()*2.2:3+R()*2.7;
    for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),b=.13*Math.sin(x*5+q)*Math.sin(y*6+q*2)*Math.sin(z*5+q)+(lo?0:.075*Math.sin(x*15+q)*Math.sin(y*17)*Math.sin(z*16+q)+.045*Math.sin(x*31)*Math.sin(y*29+q)*Math.sin(z*33)),w=1+b;p.setXYZ(k,x*r*w,y*r*w*.85,z*r*w);const nx=x*r+ox*.8,ny=y*r+(oy-3.6)*.7+.25,nz=z*r+oz*.8,L=Math.hypot(nx,ny,nz)||1;nr.setXYZ(k,nx/L,ny/L,nz/L);u.setXY(k,(x+z*.6)*1.1+q,(y+z*.5)*1.1);}
    B.add(lo?'treeF':'tree',g,ox,oy,oz,0,0,0,.62+.6*R());}return B;}
