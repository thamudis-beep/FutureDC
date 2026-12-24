/* ============================================================
   WHAT COMES NEXT — a training campus with its own nuclear plant, at
   dusk; and the planet it serves, seen whole. Metres on the ground,
   Earth radii above it.
   ============================================================ */
import * as T from 'three';
import {Bag,R,reseed,canvas,place,pools,treeBag,terrain,traffic} from './land.js';
import {building,ROOF,COOL,TRF,rtu,cooler,transformer,lampPost,wires,pylon,BW,BD} from './campus.js';
import {car} from './yard.js';
const PI=Math.PI;

/* hall centres: five across, four deep, a wide road down the middle of each */
export const HALLS=[];for(let r=0;r<4;r++)for(let c=0;c<5;c++)HALLS.push([-780+c*390,0,-150-r*170]);
export const PLANT=[0,0,-1180];
export function buildNext(scene,M,air){
  reseed(13);terrain(scene,M,air,{at:[60,-600,1400,960],r0:3000,r1:8500,h:760,seed:7,trees:1500,pal:[[.12,.15,.07],[.22,.20,.11],[.24,.18,.12],[.07,.095,.045]]});const G=new Bag(),LP=[],PL=[];
  G.m3('grav',2300,.3,860,30,-.10,-400,1);for(let r=0;r<5;r++){const z=-62-r*170;G.m3('road',2300,.2,14,30,.05,z,1);for(let i=0;i<190;i++)G.box('line',4,.02,.2,-1110+i*12,.17,z);for(let i=0;i<46;i++){LP.push([-1100+i*50,0,z+8,PI/2]);PL.push([-1100+i*50,.1,z+5,21]);}}
  for(let c=0;c<6;c++){const x=-940+c*390;G.m3('road',14,.2,1000,x,.065,-420,1);for(let i=0;i<16;i++)LP.push([x+8,0,-i*62+30,0]),PL.push([x+5,.1,-i*62+30,21]);}
  G.m3('road',26,.2,1500,-160,.08,-560,1);G.m3('lawn',2400,.3,150,30,-.06,60,1);
  const {B,Rf}=building(),off=L=>HALLS.flatMap(c=>L.map(p=>[p[0]+c[0],p[1],p[2]+c[2],p[3]]));
  for(const s of[-1,1])B.add('wash',new T.PlaneGeometry(BW,11),0,6.7,s*(BD/2+.9),0,s>0?0:PI,0);B.add('wash',new T.PlaneGeometry(BD,11),-BW/2-.7,6.7,0,0,-PI/2,0);
  for(let i=0;i<22;i++)B.box('winC',7.2,1.0,.1,-BW/2+5+i*10,10.0,BD/2+.50);
  place(scene,M,B,HALLS);place(scene,M,Rf,HALLS);place(scene,M,rtu(),off(ROOF.filter((_,i)=>i%2)),{tint:1});place(scene,M,cooler(1),off(COOL.filter((_,i)=>i%4<3)),{tint:1});place(scene,M,transformer(.95),off(TRF));
  /* the plant: containments, turbine halls, two natural-draught towers, the switchyard */
  const [px,,pz]=PLANT,dome=x=>{const z=pz+30;G.cyl('conc',24,44,x,22,z,72);G.add('conc',new T.SphereGeometry(24,72,24,0,PI*2,0,PI/2).scale(1,.72,1),x,44,z);G.add('cream',new T.TorusGeometry(24.2,.7,8,72),x,44,z,PI/2);for(let i=0;i<12;i++){const a=i/12*PI*2;G.box('cream',1.6,43,1.6,x+Math.cos(a)*24.2,21.5,z+Math.sin(a)*24.2);}G.add('wash',new T.CylinderGeometry(24.6,24.6,40,72,1,true),x,20,z);
    G.m3('panel',46,26,36,x+34,13,z+16,6);G.m3('panel',30,20,30,x-36,10,z+10,6);G.m3('panel',62,30,40,x,15,z+62,6);G.m3('wall',62.5,4,40.5,x,29,z+62,6);G.add('wash',new T.PlaneGeometry(62,28),x,14,z+82.6);for(let i=0;i<7;i++)G.box('winC',6,2,.2,x-27+i*9,21,z+82.4);G.cyl('white',2.2,62,x+27,31,z-8,24);[18,34,50,61].forEach(y=>G.add('galv',new T.TorusGeometry(2.35,.12,6,24),x+27,y,z-8,PI/2));G.add('ledR',new T.SphereGeometry(.7,10,8),x+27,63,z-8);};
  [-330,-150,30].forEach(x=>dome(px+x));
  for(const x of[330,560]){const p=[];for(let i=0;i<=40;i++){const y=i/40*150,u=(y-112)/112;p.push(new T.Vector2(31*Math.sqrt(1+1.15*u*u)+0,y+6));}G.add('tower',new T.LatheGeometry(p,96),px+x,0,pz);G.add('towerIn',new T.LatheGeometry(p.map(q=>new T.Vector2(q.x-1.1,q.y)),96),px+x,0,pz);for(let i=0;i<48;i++){const a=i/48*PI*2,b=a+PI/48,r=46;G.rod('conc',[px+x+Math.cos(a)*r,0,pz+Math.sin(a)*r],[px+x+Math.cos(b)*45.6,6.5,pz+Math.sin(b)*45.6],.5,6);G.rod('conc',[px+x+Math.cos(a)*r,0,pz+Math.sin(a)*r],[px+x+Math.cos(b-PI/24)*45.6,6.5,pz+Math.sin(b-PI/24)*45.6],.5,6);}G.add('conc',new T.TorusGeometry(31.9,.8,8,96),px+x,156,pz,PI/2);for(let i=0;i<4;i++)G.add('ledR',new T.SphereGeometry(1,8,6),px+x+Math.cos(i*PI/2+.6)*33,157.5,pz+Math.sin(i*PI/2+.6)*33);G.add('wash',new T.CylinderGeometry(39,46.6,60,96,1,true),px+x,36,pz);}
  G.m3('grav',1200,.3,330,px+80,-.05,pz+40,1);for(let i=0;i<20;i++)PL.push([px-420+i*32,.1,pz+130,26],[px-420+i*32,.1,pz-10,26]);
  place(scene,M,G);place(scene,M,lampPost(10),LP);pools(scene,PL,20,[1,.72,.44],.26);place(scene,M,transformer(2.4),[-360,-300,-180,-120,0,60].map(x=>[px+x,0,pz+140]));
  const TW=[...Array(8)].map((_,i)=>[px+780+i*230,0,pz+120-i*16,PI/2]);place(scene,M,pylon(),TW);const wp=[];for(let i=0;i<7;i++)for(const y of[30,37,44])for(const s of[-1,1]){const w=(y===37?9:7)*s,a=TW[i],b=TW[i+1];wp.push([[a[0],y-2.6,a[2]+w],[b[0],y-2.6,b[2]+w]]);}wires(scene,wp,8);
  const tr=[[],[],[]];for(let i=0;i<620;i++){const e=R(),x=-1500+R()*3000,z=e<.45?70+R()*130:e<.8?-880-R()*110:-1400-R()*420;if(Math.abs(x+160)<24||(z>-1080&&z<-800&&Math.abs(x)>1300))continue;tr[i%3].push([x,0,z,R()*6,1.2+R()*1.6]);}tr.forEach((a,i)=>place(scene,M,treeBag(91+i*9),a,{tint:1}));
  /* vapour: soft billows rising, widening and thinning, drawn as one instanced card */
  const tex=canvas(128,128,x=>{for(let i=0;i<26;i++){const a=R()*6.3,r=R()*34,q=14+R()*22,g=x.createRadialGradient(64+Math.cos(a)*r,64+Math.sin(a)*r,0,64+Math.cos(a)*r,64+Math.sin(a)*r,q);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}});
  const N=46,q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);const s=[];for(const x of[330,560])for(let i=0;i<N;i++)s.push(px+x,pz,i/N,R());q.setAttribute('s',new T.InstancedBufferAttribute(new Float32Array(s),4));q.instanceCount=N*2;
  const U={t:{value:0},map:{value:tex}},v=new T.Mesh(q,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:'attribute vec4 s; uniform float t; varying vec2 vUv; varying float vA,vH; void main(){ float u=fract(s.z+t*.009),r=26.+u*120.; vec3 c=vec3(s.x+u*u*330.+(s.w-.5)*30.*(1.+u),150.+u*330.,s.y+(fract(s.w*7.)-.5)*30.*(1.+u)); float a=s.w*6.3+t*.03*(s.w-.5); vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy; vec4 m=viewMatrix*vec4(c,1.); m.xy+=p*r; vUv=position.xy*.5+.5; vA=smoothstep(0.,.05,u)*pow(1.-u,1.5); vH=u; gl_Position=projectionMatrix*m; }',
    fragmentShader:'uniform sampler2D map; varying vec2 vUv; varying float vA,vH; void main(){ float a=texture2D(map,vUv).a*vA*.62; vec3 c=mix(vec3(.30,.24,.24),vec3(.52,.33,.26),smoothstep(.0,.7,vH)); gl_FragColor=vec4(c*a,a); }'}));v.frustumCulled=false;v.renderOrder=4;scene.add(v);
  const go=traffic(scene,M,car('sedan',1).geos(),[...[0,1,2,3].flatMap(r=>{const z=-62-r*170;return [{a:[-1100,z+3],b:[1160,z+3],n:9,v:12},{a:[1160,z-3],b:[-1100,z-3],n:9,v:12}];}),{a:[-154,180],b:[-154,-1100],n:14,v:15},{a:[-166,-1100],b:[-166,180],n:14,v:15}],.24);
  return {update(t){U.t.value=t;go(t);}};
}

/* ---------- the planet: hubs, and light between them ---------- */
const HUB=[[32.4,-99.7],[39,-77.5],[33.4,-112.1],[53.5,-113.5],[-23.5,-46.6],[53.3,-6.2],[59.9,10.7],[24.5,54.4],[19.1,72.9],[1.35,103.8],[35.7,139.7],[-33.9,151.2]],
 CITY=[[40.7,-74],[34.05,-118.2],[41.9,-87.6],[29.8,-95.4],[25.8,-80.2],[43.7,-79.4],[49.3,-123.1],[19.4,-99.1],[4.7,-74.1],[-12,-77],[-34.6,-58.4],[-33.4,-70.7],[51.5,-.1],[48.9,2.4],[52.5,13.4],[40.4,-3.7],[41.9,12.5],[59.3,18.1],[52.2,21],[41,28.9],[30,31.2],[6.5,3.4],[-1.3,36.8],[-26.2,28],[24.7,46.7],[28.6,77.2],[12.97,77.6],[13.8,100.5],[-6.2,106.8],[14.6,121],[22.3,114.2],[31.2,121.5],[39.9,116.4],[37.6,127],[25,121.5],[34.7,135.5],[-37.8,145],[-36.8,174.8]],
 ARC=[[0,1],[0,2],[0,3],[1,3],[1,4],[1,5],[5,6],[5,7],[6,7],[7,8],[8,9],[9,10],[9,11],[2,10],[0,4],[1,6],[7,9],[4,5]];
export function links(sky,cy){
  const e=([a,o])=>{const f=a*PI/180,l=o*PI/180;return new T.Vector3(Math.cos(f)*Math.cos(l),Math.cos(f)*Math.sin(l),Math.sin(f));},H=HUB.map(e),C=CITY.map(e);
  const all=ARC.map(([a,b])=>[H[a],H[b],1]);C.forEach(c=>{let b=H[0];H.forEach(h=>{if(h.dot(c)>b.dot(c))b=h;});all.push([b,c,.45]);});
  const A=[],B=[],Q=[],N=56;all.forEach(([a,b,k],i)=>{for(let n=0;n<N;n++)for(const [u,s] of[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){A.push(a.x,a.y,a.z);B.push(b.x,b.y,b.z);Q.push((n+u)/N,s,(i*.618)%1,k);}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('b',new T.Float32BufferAttribute(B,3));g.setAttribute('q',new T.Float32BufferAttribute(Q,4));
  const U={o:sky.U.o,E:sky.U.toEarth,t:{value:0},a:{value:0},px:{value:.001}},HID='float vis(vec3 P){ vec3 d=P-o; float L=length(d); d/=L; float bb=dot(o,d),k=dot(o,o)-bb*bb; return (bb<0.&&-bb<L)?smoothstep(.996,1.002,sqrt(k)):1.; }';
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'attribute vec3 b; attribute vec4 q; uniform vec3 o; uniform mat3 E; uniform float t,px; varying float vY,vU,vV; varying vec2 vK;'+HID+`vec3 at(float u,float w){ vec3 a=position; float s=sin(w); vec3 p=(a*sin((1.-u)*w)+b*sin(u*w))/s; return (p*(1.0015+w*.13*4.*u*(1.-u)))*E; }
      void main(){ float w=acos(clamp(dot(position,b),-1.,1.)),u=q.x; vec3 P=at(u,w),P2=at(min(u+.01,1.),w),P1=at(max(u-.01,0.),w); vec4 V=vec4(mat3(viewMatrix)*(P-o),1.); vec3 ax=mat3(viewMatrix)*(P2-P1); vec3 sd=normalize(cross(ax,V.xyz)); float r=-V.z*px*3.2; V.xyz+=sd*q.y*r; vY=q.y; vU=u; vK=q.zw; vV=vis(P); gl_Position=projectionMatrix*V; }`,
    fragmentShader:'uniform float t,a; varying float vY,vU,vV; varying vec2 vK; void main(){ float g=exp(-vY*vY*9.)+.18*exp(-vY*vY*2.2),d=0.; for(int i=0;i<2;i++){ float x=vU-fract(t*(.10+.05*vK.x)+vK.x*3.+float(i)*.5)*1.3+.15; d+=exp(-x*x*(x>0.?9000.:260.)); } vec3 c=mix(vec3(1.,.62,.26),vec3(1.,.90,.72),min(1.,d)); gl_FragColor=vec4(c*g*(.34+2.6*d)*vK.y*vV*a,1.); }'}));m.frustumCulled=false;m.renderOrder=4;sky.scene.add(m);
  const p=[],s=[];H.forEach(h=>{p.push(h.x,h.y,h.z);s.push(1);});C.forEach(h=>{p.push(h.x,h.y,h.z);s.push(.45);});const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(p,3));pg.setAttribute('s',new T.Float32BufferAttribute(s,1));
  const pt=new T.Points(pg,new T.ShaderMaterial({uniforms:{...U,dpr:{value:1}},transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute float s; uniform vec3 o; uniform mat3 E; uniform float t,px,dpr; varying float v;'+HID+'void main(){ vec3 P=position*1.0015*E; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(P-o),1.); gl_PointSize=(10.+16.*s)*dpr; v=vis(P)*(.4+.6*s); }',fragmentShader:'uniform float a; varying float v; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); gl_FragColor=vec4((vec3(1.,.93,.8)*exp(-r*r*60.)*5.+vec3(1.,.55,.2)*exp(-r*5.)*.7*(1.-smoothstep(.7,1.,r)))*v*a,1.); }'}));pt.frustumCulled=false;pt.renderOrder=5;sky.scene.add(pt);
  return {update(t,k,cam,H,dpr){U.t.value=t;U.a.value=k;U.px.value=2*Math.tan(cam.fov*PI/360)/H;pt.material.uniforms.dpr.value=dpr;m.visible=pt.visible=k>.002;}};
}
