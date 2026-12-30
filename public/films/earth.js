/* ============================================================
   THE SKY — the Earth at true scale, ray-traced per pixel, with
   its air, the sun and the real stars. Units here are Earth radii,
   measured from the centre of the planet; the camera arrives in
   metres and is converted once, on the CPU, in double precision.
   ============================================================ */
import * as T from 'three';
import {PHONE} from './satellite.js';
export const RE=6371000;

const EARTH_FS=`
precision highp float; precision highp sampler3D;
uniform sampler2D tDay,tNight,tCloud,tWater; uniform sampler3D tNoise;
uniform vec3 o,sun; uniform float oo,px,sunE,dim,cloudT,cityK,moonK; uniform mat3 toEarth; uniform mat4 ip; uniform mat3 camR;
varying vec2 vUv;
const float PI=3.14159265;
/* scale heights a little over life so the air reads at screen size; the coefficients are cut to match, so its colour is right */
const float HR=.00190, HM=.00040, TOP=.0165; const vec3 BR=vec3(.050,.117,.286)/HR; const float BM=.022/HM; const vec3 OZ=vec3(.65,1.88,.085)*.010/HR;
float chap(float X,float h,float c){ float s=sqrt(X+h); if(c>=0.) return s/(s*c+1.)*exp(-h);
  float x0=sqrt(max(0.,1.-c*c))*(X+h); return min(2.*sqrt(x0)*exp(min(X-x0,20.))-s/(1.-s*c)*exp(-h),1e5); }
float ns(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); return textureLod(tNoise,(i+f+.5)/64.,0.).r; }
/* every octave fades out before it gets finer than a pixel: nothing in here can shimmer */
float fbm(vec3 p,float f0,float foot,int n){ float s=0.,a=.5,w=0.,f=f0; for(int i=0;i<n;i++){ float k=a*(1.-smoothstep(.22,.62,foot*f)); s+=(ns(p*f+float(i)*17.3)-.5)*k; w+=a; f*=2.13; a*=.56; } return s/w; }
void main(){
  vec4 v=ip*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(camR*(v.xyz/v.w));
  float b=dot(o,d); vec3 q=o-b*d; float r2=dot(q,q), disc=1.-r2; bool hit=disc>0.&&b<0.;
  float t=hit?-b-sqrt(disc):-b; vec3 P=hit?o+d*t:q; vec3 n=normalize(P);
  /* maps: the closest point is used off the disc as well, so derivatives stay continuous at the limb */
  vec3 e=toEarth*n; vec2 uv=vec2(atan(e.y,e.x)/(2.*PI)+.5,asin(clamp(e.z,-1.,1.))/PI+.5);
  vec2 gx=dFdx(uv),gy=dFdy(uv); gx.x-=floor(gx.x+.5); gy.x-=floor(gy.x+.5);
  vec3 col=vec3(0.); float T0=1.;
  if(hit){
    float mu=dot(n,sun), nv=max(dot(n,-d),.02), foot=t*px/nv;
    vec3 wp=vec3(ns(e*170.),ns(e*170.+31.),ns(e*170.+57.))-.5; vec2 wuv=uv+wp.xy*vec2(.0011,.0014)*(1.-smoothstep(.002,.006,foot));
    vec3 day=textureGrad(tDay,wuv,gx,gy).rgb; float water=smoothstep(.35,.65,textureGrad(tWater,uv,gx,gy).r);
    float fine=fbm(e,260.,foot,5); day*=1.+fine*mix(.55,.2,water); day=mix(vec3(dot(day,vec3(.3,.6,.1))),day,mix(.80,1.,water))*mix(vec3(.93,1.,1.04),vec3(1.),water); day=mix(day,pow(day,vec3(1.15))*1.05,water);
    /* clouds: the satellite composite carries the weather, noise carries what is finer than its pixels */
    vec2 cu=wuv+vec2(cloudT,0.); vec3 pc=e+wp*.004;
    float base=textureGrad(tCloud,cu,gx,gy).r, n1=fbm(pc,120.,foot,6);
    float cov=smoothstep(.10,.80,base+n1*1.25*smoothstep(.05,.40,base)*(1.-.5*base));
    /* relief: the same field a step toward the sun; where it is thicker there, this side is in shade */
    vec3 sT=normalize(toEarth*(sun-n*mu)); float st=.0030; vec3 e2=normalize(e+sT*st);
    vec2 u2=vec2(atan(e2.y,e2.x)/(2.*PI)+.5,asin(clamp(e2.z,-1.,1.))/PI+.5);
    float b2=textureGrad(tCloud,u2+vec2(cloudT,0.),gx,gy).r, n2=fbm(pc+sT*st,120.,foot,4), n3=fbm(pc,120.,foot,4);
    float rise=(b2+n2*.9*b2)-(base+n3*.9*base); float low=1.-smoothstep(.05,.55,mu);
    float shade=clamp(1.-rise*(1.4+3.2*low),.30,1.45);
    float cr=1.0+.0; float h=0.;
    vec3 tau=(BR+OZ)*HR*chap(cr/HR,h,mu)+BM*HM*1.1*chap(cr/HM,h,mu); vec3 sT0=exp(-tau);
    float nl=smoothstep(-.05,.10,mu)*max(mu,0.)+.012*smoothstep(-.12,.05,mu); vec3 sky=vec3(.10,.19,.38)*smoothstep(-.14,.35,mu)*.55;
    vec3 E=sunE/PI*(sT0*nl+sky*.32);
    vec3 g=day*E*(1.-.72*cov*smoothstep(0.,.2,mu));
    /* sun glint: wind-roughened water, long at grazing */
    vec3 H=normalize(sun-d); float nh=max(dot(n,H),0.), a2=.018; float den=nh*nh*(a2-1.)+1.; float D=a2/(PI*den*den); float F=.02+.98*pow(1.-max(dot(H,-d),0.),5.);
    g+=water*sT0*sunE*D*F*.25/max(nv,.12)*max(mu,0.)*(1.-cov);
    vec3 cl=vec3(.80)*E*shade; col=mix(g,cl,cov);
    /* night: city light, broken into streets where the map runs out of pixels; a trace of moonlight on the cloud */
    float nt=smoothstep(.02,-.14,mu); vec3 N=textureGrad(tNight,wuv,gx,gy).rgb; float L=max(0.,dot(N,vec3(.5,.4,.1))-.035);
    float sp=1.-smoothstep(.0006,.004,foot); float gr=mix(1.,pow(clamp(ns(e*2600.)*1.05,0.,1.),5.)*5.5*(.35+1.3*ns(e*900.)),sp);
    vec3 city=mix(vec3(1.,.50,.17),vec3(1.,.80,.52),clamp(L*2.2,0.,1.))*(L*2.2+L*L*16.)*gr*cityK;
    col+=nt*(city*(1.-.82*cov)*(1.-dim*.55)+moonK*vec3(.0060,.0088,.0150)*(day*1.5+cov*(.35+.65*cov)*shade*.62));
    col*=1.-dim*.86; T0=0.;
  }
  /* the air: single scattering along the ray */
  float rt=1.+TOP, dt=rt*rt-r2; vec3 S=vec3(0.),Tv=vec3(1.);
  if(dt>0.&&(b<0.||oo<rt*rt-1.)){ float hs=sqrt(dt); float ta=max(0.,-b-hs), tb=hit?t:-b+hs;
    float dv=0.; vec3 od=vec3(0.); float c=dot(d,sun); float phR=.0596831*(1.+c*c), gM=.78, phM=.0795775*(1.-gM*gM)/pow(1.+gM*gM-2.*gM*c,1.5);
    /* samples crowd toward the densest part of the ray */
    float mid=hit?tb:-b; float pv=ta; vec3 sR=vec3(0.),sM=vec3(0.);
    for(int i=0;i<16;i++){ float u1=float(i+1)/16.; float te; if(hit){ te=ta+(tb-ta)*(1.-(1.-u1)*(1.-u1)); } else { float w=u1*2.-1.; te=-b+hs*w*abs(w)*.55+hs*w*.45; }
      float tm=(pv+te)*.5, ds=te-pv; pv=te; vec3 x=o+d*tm; float r=length(x), hh=max(r-1.,0.), dR=exp(-hh/HR), dM=exp(-hh/HM); float m=dot(x,sun)/r;
      vec3 bR=(BR+OZ)*dR+BM*dM*1.1; od+=bR*ds*.5;
      float shd=smoothstep(-.02,.02,m+sqrt(max(0.,1.-1./(r*r)))+.008);
      vec3 tl=exp(-od-(BR+OZ)*HR*chap(1./HR,hh/HR,m)-BM*1.1*HM*chap(1./HM,hh/HM,m))*shd; od+=bR*ds*.5;
      sR+=tl*dR*ds; sM+=tl*dM*ds; }
    S=sunE*(sR*BR*phR*1.35+sM*BM*phM); Tv=exp(-od);
    if(!hit){ float km=(sqrt(r2)-1.)*6371.; float lit=smoothstep(.12,-.1,dot(n,sun)); S+=vec3(.16,.34,.13)*.011*lit*exp(-pow((km-94.)/6.5,2.)); }
  }
  S*=1.-dim*.55; col=col*Tv+S; if(!hit) T0=dot(Tv,vec3(.3333));
  /* the sun itself, and its light in the lens */
  float ca=dot(d,sun), an=acos(clamp(ca,-1.,1.)); if(!hit){ float disk=1.-smoothstep(.00455,.00485,an); col+=Tv*disk*900.*sqrt(max(0.,1.-pow(min(an/.0047,1.),2.)*.6)); }
  gl_FragColor=vec4(max(col,0.),T0);
}`;

export function makeSky({renderer,base,sunDir,sunE,lat,lon,az=0,altitude}){
  const scene=new T.Scene(), TL=new T.TextureLoader(), waits=[];
  const load=(u,srgb)=>{let ok;waits.push(new Promise((a,b)=>{ok=a;}));const t=TL.load(base+u,()=>{const i=t.image;if(PHONE&&i.width>2048){const c=document.createElement('canvas');c.width=2048;c.height=2048*i.height/i.width;c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c;t.needsUpdate=true;}ok();},undefined,()=>ok());if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;};
  const N=64,nd=new Uint8Array(N*N*N);{let s=9241;for(let i=0;i<nd.length;i++){s=(s*1664525+1013904223)>>>0;nd[i]=s>>>24;}}
  const noise=new T.Data3DTexture(nd,N,N,N);noise.format=T.RedFormat;noise.minFilter=noise.magFilter=T.LinearFilter;noise.wrapS=noise.wrapT=noise.wrapR=T.RepeatWrapping;noise.unpackAlignment=1;noise.needsUpdate=true;
  const f=lat*Math.PI/180,l=lon*Math.PI/180,sf=Math.sin(f),cf=Math.cos(f),sl=Math.sin(l),cl=Math.cos(l);
  /* world X is north, Y is up, Z is east at the satellite's ground point */
  const No=new T.Vector3(-sf*cl,-sf*sl,cf),Ea=new T.Vector3(-sl,cl,0),ca=Math.cos(az*Math.PI/180),sa=Math.sin(az*Math.PI/180);   /* az turns the sun's side south of east: the season */
  const M0=new T.Matrix4().makeBasis(No.clone().multiplyScalar(ca).addScaledVector(Ea,sa),new T.Vector3(cf*cl,cf*sl,sf),Ea.clone().multiplyScalar(ca).addScaledVector(No,-sa)), pole=new T.Vector3(cf,sf,0);
  const U={tDay:{value:load('img/earth/day4k.jpg',true)},tNight:{value:load('img/earth/night4k.jpg',true)},tCloud:{value:load('img/earth/clouds4k.jpg')},tWater:{value:load('img/earth/water.png')},tNoise:{value:noise},
    o:{value:new T.Vector3()},oo:{value:0},sun:{value:sunDir.clone()},px:{value:.001},sunE:{value:sunE},dim:{value:0},cityK:{value:1},moonK:{value:1},cloudT:{value:0},toEarth:{value:new T.Matrix3()},ip:{value:new T.Matrix4()},camR:{value:new T.Matrix3()}};

  /* stars: the Yale bright stars, true positions, brightness and colour, plus a faint field thickest along the Milky Way */
  const sg=new T.BufferGeometry(), su={o:U.o,k:{value:1},dpr:{value:1}};
  waits.push(fetch(base+'films/stars.json').then(r=>r.json()).then(a=>{
    const p=[],c=[];const push=(x,y,z,m,bv)=>{p.push(x,y,z);const L=Math.pow(10,-.4*(m-1.5));const w=Math.max(-.3,Math.min(1.8,bv));const r=w<.4?.72+.5*w:1,g=w<.4?.82+.35*w:1-.18*(w-.4),b=w<.4?1:Math.max(.42,1-.45*(w-.4));c.push(r,g,b,L);};
    for(let i=0;i<a.length;i+=4){const ra=a[i]*Math.PI/180,de=a[i+1]*Math.PI/180;push(Math.cos(de)*Math.cos(ra),Math.sin(de),Math.cos(de)*Math.sin(ra),a[i+2],a[i+3]);}
    let s=77;const R=()=>(s=(s*16807)%2147483647)/2147483647;const gx=new T.Vector3(-.0548,.4941,-.8677).normalize(),gz=new T.Vector3(-.868,.456,.198).normalize();gx.addScaledVector(gz,-gx.dot(gz)).normalize();const gy=new T.Vector3().crossVectors(gz,gx),q=new T.Vector3();
    for(let i=0;i<9000;i++){const L=R()*Math.PI*2,B=(R()+R()+R()-1.5)*(i%3?.42:2);q.set(0,0,0).addScaledVector(gx,Math.cos(L)*Math.cos(B)).addScaledVector(gy,Math.sin(L)*Math.cos(B)).addScaledVector(gz,Math.sin(B)).normalize();push(q.x,q.y,q.z,6.2+R()*1.9,.3+R()*.9);}
    sg.setAttribute('position',new T.Float32BufferAttribute(p,3));sg.setAttribute('c',new T.Float32BufferAttribute(c,4));}));
  const stars=new T.Points(sg,new T.ShaderMaterial({uniforms:su,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:'attribute vec4 c; uniform float k,dpr; varying vec3 vC; void main(){ gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.); float s=clamp(1.7+c.a*1.5,1.7,3.6)*dpr; gl_PointSize=s*1.6; vC=c.rgb*min(c.a,2.2)*k*3.2/(s*s)*dpr*dpr; }',
    fragmentShader:'varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); gl_FragColor=vec4(vC*exp(-r*3.6)*(1.-smoothstep(.7,1.,r)),1.); }'}));
  stars.frustumCulled=false;stars.renderOrder=0;scene.add(stars);

  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:EARTH_FS,
    depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor}));
  quad.frustumCulled=false;quad.renderOrder=1;scene.add(quad);

  /* orbits: every point is one place on a circle, moved along it on the GPU and hidden when the planet is in the way */
  const tracks=[];
  function track(spec,color,size,op){
    const pl=[],pr=[],q=new T.Quaternion(),e=new T.Euler(),ax=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),pole),zz=new T.Vector3(0,0,1).applyQuaternion(ax);
    ax.premultiply(new T.Quaternion().setFromUnitVectors(zz,new T.Vector3(0,0,1)));
    const a=new T.Vector3(),b=new T.Vector3();
    spec.forEach(s=>{for(let p=0;p<s.planes;p++){const raan=s.spread!=null?(s.planes>1?s.spread*(p/(s.planes-1)-.5)*Math.PI/180:0):p/s.planes*Math.PI*2;e.set(s.inc*Math.PI/180,raan,0,'YXZ');q.setFromEuler(e).premultiply(ax);a.set(1,0,0).applyQuaternion(q);b.set(0,0,1).applyQuaternion(q);
      for(let k=0;k<s.per;k++){pl.push(a.x,a.y,a.z,b.x);pr.push(b.y,b.z,1+s.alt/RE,k/s.per*Math.PI*2+p*2.399);}}});
    const n=pl.length/4;for(let i=n-1,h=5;i>0;i--){h=(h*16807)%2147483647;const j=h%(i+1);for(const v of [pl,pr])for(let c=0;c<4;c++){const x=v[i*4+c];v[i*4+c]=v[j*4+c];v[j*4+c]=x;}}   /* shuffled, so a part of the fleet is spread over all of its planes */
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('A',new T.Float32BufferAttribute(pl,4));g.setAttribute('B',new T.Float32BufferAttribute(pr,4));
    const u={o:U.o,pole:{value:pole},tm:{value:0},a:{value:0},col:{value:new T.Color(color)},sz:{value:size},dpr:su.dpr};
    const m=new T.Points(g,new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      vertexShader:'attribute vec4 A,B; uniform vec3 o,pole; uniform float tm,sz,dpr; varying float vA; void main(){ vec3 a=A.xyz,b=vec3(A.w,B.x,B.y); float r=B.z,p=B.w+tm*pow(r,-1.5); vec3 P=(a*cos(p)+b*sin(p))*r; float fade=mix(.10,1.,smoothstep(.04,.42,length(P-pole*dot(P,pole)))); vec3 d=P-o; float L=length(d); d/=L; float bb=dot(o,d),k=dot(o,o)-bb*bb; vA=(bb<0.&&-bb<L)?smoothstep(1.,1.012,sqrt(k)):1.; vA*=smoothstep(.02,.5,L)*fade; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(P-o),1.); gl_PointSize=sz*dpr*4.; }',
      fragmentShader:'uniform vec3 col; uniform float a; varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); gl_FragColor=vec4(col*a*vA*exp(-r*4.6)*(1.-smoothstep(.75,1.,r)),1.); }'}));
    m.frustumCulled=false;m.renderOrder=3;m.visible=false;scene.add(m);const h={set(v,t,k){m.visible=v>.003;g.setDrawRange(0,Math.ceil(n*k));u.a.value=v*op;u.tm.value=t;}};tracks.push(h);return h;
  }
  const rz=new T.Matrix4(),mm=new T.Matrix4(),cy=(RE+altitude);
  return {scene,U,pole,track,starK:su.k,ready:Promise.all(waits),noise,
    update(t,cam,W,H,dpr){const p=cam.position,x=p.x/RE,y=(p.y+cy)/RE,z=p.z/RE;U.o.value.set(x,y,z);U.oo.value=x*x+y*y+z*z-1;U.px.value=2*Math.tan(cam.fov*Math.PI/360)/H;U.ip.value.copy(cam.projectionMatrixInverse);U.camR.value.setFromMatrix4(cam.matrixWorld);
      rz.makeRotationZ(t*.00107);mm.multiplyMatrices(M0,rz);U.toEarth.value.setFromMatrix4(mm);U.cloudT.value=t*2e-6;su.dpr.value=dpr;}};
}

/* what the hardware sees around it: black above, the sun, the planet's lit side below. Used for reflections and ambient light */
export function envMap(renderer,sunDir,altitude,floor=.03){
  const W=512,H=256,D=new Float32Array(W*H*4),o=1+altitude/RE,d=new T.Vector3(),n=new T.Vector3();
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const ph=((i+.5)/W-.5)*Math.PI*2,th=((j+.5)/H-.5)*Math.PI;d.set(Math.cos(th)*Math.cos(ph),Math.sin(th),Math.cos(th)*Math.sin(ph));
    let r=floor,g=floor*1.02,b=floor*1.08;const bb=o*d.y,k2=o*o-bb*bb,disc=1-k2;
    if(disc>0&&bb<0){const t=-bb-Math.sqrt(disc);n.copy(d).multiplyScalar(t);n.y+=o;const mu=n.dot(sunDir),L=Math.max(0,mu)*1.25+.02*Math.max(0,Math.min(1,(mu+.12)/.2)),h=Math.pow(1+Math.min(0,-n.dot(d))*-1,1);const cl=.5+.5*Math.sin(n.x*37+Math.sin(n.z*29)*2)*Math.sin(n.z*41+n.x*13);
      r=L*(.12+.34*cl)+.004;g=L*(.17+.33*cl)+.005;b=L*(.30+.28*cl)+.009;}
    else{const km=(Math.sqrt(k2)-1)*6371;if(bb<0&&km<120){const e=Math.exp(-km/22),m=Math.max(0,Math.min(1,(d.dot(sunDir)+.35)/.9));r+=.5*e*m*m*(1+m);g+=.8*e*m*m;b+=1.3*e*m;}
      const c=d.dot(sunDir),a=Math.acos(Math.min(1,c));r+=70*Math.exp(-a*a/.0016)+1.2*Math.exp(-a/.16);g+=68*Math.exp(-a*a/.0016)+1.15*Math.exp(-a/.16);b+=64*Math.exp(-a*a/.0016)+1.05*Math.exp(-a/.16);
      /* one soft strip light high on the camera side, as a cinematographer would hang it: it draws the edges of the metal */
      const u=Math.max(0,d.x*.42+d.y*.88-d.z*.22),w=Math.pow(u,14)*2.6;r+=w;g+=w*1.02;b+=w*1.07;
      const u2=Math.max(0,-d.x*.52+d.y*.62-d.z*.59),w2=Math.pow(u2,9)*1.5;r+=w2*.96;g+=w2;b+=w2*1.08;}
    const q=(j*W+i)*4;D[q]=r;D[q+1]=g;D[q+2]=b;D[q+3]=1;}
  const t=new T.DataTexture(D,W,H,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
  const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(t);pm.dispose();t.dispose();return rt.texture;
}
