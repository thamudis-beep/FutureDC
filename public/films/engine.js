/* ============================================================
   FILM ENGINE — an edited film drawn live.
   A film is a world and a camera. The camera is either one unbroken
   flight (film.flight, keyed in time) or a list of shots that cut or
   dip to black; captions and dimension lines hang on the shots.
   Everything on screen is a function of film time, so any frame can
   be reached by scrubbing and rendered offline exactly the same.
   The one exception is a shot with a `clip`: footage, played by YouTube's own player
   beside its caption. If the player cannot start, the film goes on without it.

   Each frame: the sky, then the hardware, into one HDR target
   (4x MSAA) → ambient occlusion at half size → depth of field →
   bloom → tone map, grade, dither. Quality steps down on slow
   machines, and only ever on a cut, so the picture never pops.
   ============================================================ */
import * as T from 'three';

/* the sun casts twice: once over the whole machine, once at ten times the detail where the camera works close.
   Every surface reads the fine map where it exists and eases into the wide one at its border */
{const k='lights_fragment_begin',re=/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap\[ i \][^;]*?vDirectionalShadowCoord\[ i \] \)) : 1\.0;/;
 const src=T.ShaderChunk[k];if(re.test(src))T.ShaderChunk[k]=src.replace(re,(m,w)=>`if ( directLight.visible && receiveShadow ) { float shW = ${w};
  #if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
   { vec2 shA = abs( vDirectionalShadowCoord[ 1 ].xy / vDirectionalShadowCoord[ 1 ].w - .5 ); float shK = 1. - smoothstep( .42, .49, max( shA.x, shA.y ) );
     if ( shK > 0. ) shW = mix( shW, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ), shK ); }
  #endif
  directLight.color *= shW; }`);else console.error('shadow chunk changed');}

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const smoother=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
/* constant speed with soft ends: a dolly, not a slingshot */
const dolly=(x,e)=>{x=clamp(x);if(!e)return x;const k=1/(1-e);return x<e?k*x*x/(2*e):x>1-e?1-k*(1-x)*(1-x)/(2*e):k*(x-e/2);};

const FSQ='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const pass=(fragmentShader,uniforms,defines)=>new T.ShaderMaterial({vertexShader:FSQ,fragmentShader,uniforms,defines:defines||{},depthTest:false,depthWrite:false,toneMapped:false});
const U=v=>({value:v});

const AO_FS=`
uniform sampler2D tDepth; uniform mat4 pInv; uniform mat4 pMat; uniform vec2 res; uniform float radius; varying vec2 vUv;
vec3 vp(vec2 uv){ float d=texture2D(tDepth,uv).r; vec4 p=pInv*vec4(uv*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){
  float d0=texture2D(tDepth,vUv).r; if(d0>=1.){ gl_FragColor=vec4(1.,1.,0.,1.); return; }
  vec3 p=vp(vUv); vec2 e=1./res;
  vec3 r=vp(vUv+vec2(e.x,0.)),l=vp(vUv-vec2(e.x,0.)),t=vp(vUv+vec2(0.,e.y)),b=vp(vUv-vec2(0.,e.y));
  vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l, dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;
  vec3 n=normalize(cross(dx,dy));
  float pr=radius*pMat[1][1]*.5/max(-p.z,1e-4);            /* the radius on screen */
  pr=min(pr,.16); if(pr*res.y<1.2){ gl_FragColor=vec4(1.,-p.z,0.,1.); return; }
  float a0=ign(floor(gl_FragCoord.xy))*6.2831853, occ=0.;
  float asp=res.y/res.x;
  for(int i=0;i<14;i++){ float f=(float(i)+.5)/14.; float a=a0+float(i)*2.3999632; float rr=pr*f;
    vec2 q=vUv+vec2(cos(a)*asp,sin(a))*rr; vec3 s=vp(q)-p; float dd=dot(s,s);
    float c=dot(s,n)/sqrt(dd+1e-9); float w=clamp(1.-dd/(radius*radius),0.,1.);
    occ+=max(0.,c-.08)*w; }
  gl_FragColor=vec4(clamp(1.-occ/14.*2.6,0.,1.),-p.z,0.,1.);
}`;
const AOBLUR_FS=`
uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
void main(){ vec4 c=texture2D(t,vUv); float s=c.r,w=1.;
  for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(t,vUv+d*float(i)); float k=exp(-float(i*i)*.14)*step(abs(q.g-c.g),.02*abs(c.g)+.02); s+=q.r*k; w+=k; }
  gl_FragColor=vec4(s/w,c.g,0.,1.); }`;
/* half-size colour, occlusion applied, circle of confusion in alpha */
const PREP_FS=`
uniform sampler2D tCol,tDepth,tAO; uniform mat4 pInv; uniform float focus,aper,aoK; uniform vec2 res; varying vec2 vUv;
void main(){ vec3 c=min(texture2D(tCol,vUv).rgb,vec3(400.)); float d=texture2D(tDepth,vUv).r;
  float z=1e6; if(d<1.){ vec4 p=pInv*vec4(vUv*2.-1.,d*2.-1.,1.); z=-p.z/p.w; }
  float ao=mix(1.,texture2D(tAO,vUv).r,aoK); c*=ao;
  float coc=aper*(z-focus)/z; gl_FragColor=vec4(c,clamp(coc,-1.,1.)); }`;
const DOF_FS=`
uniform sampler2D t; uniform vec2 px; uniform float maxR; varying vec2 vUv;
void main(){ vec4 c0=texture2D(t,vUv); float r0=abs(c0.a); vec3 s=c0.rgb; float w=1., far=max(c0.a,0.), near=max(-c0.a,0.);
  for(int i=1;i<44;i++){ float f=sqrt(float(i)/43.); float a=float(i)*2.3999632; vec2 o=vec2(cos(a),sin(a))*f*maxR;
    vec4 q=texture2D(t,vUv+o*px); float qr=abs(q.a);
    /* a sample reaches this pixel only if its own disc does; a sharp thing in front never smears back */
    float reach=q.a>c0.a?min(qr,max(r0,-c0.a)):qr; float k=smoothstep(f-.08,f+.08,reach);
    float lum=max(q.r,max(q.g,q.b)); k*=1./(1.+lum*.02);
    s+=q.rgb*k; w+=k; near=max(near,-q.a*step(f,-q.a)); }
  gl_FragColor=vec4(s/w,clamp(max(far,near)*1.15,0.,1.)); }`;
const DOWN_FS=`
uniform sampler2D t; uniform vec2 px; uniform float first; varying vec2 vUv;
vec3 S(vec2 o){ return min(texture2D(t,vUv+o*px).rgb,vec3(300.)); }
float K(vec3 c){ return 1./(1.+max(c.r,max(c.g,c.b))*first); }
void main(){ vec3 a=S(vec2(-2,2)),b=S(vec2(0,2)),c=S(vec2(2,2)),d=S(vec2(-2,0)),e=S(vec2(0)),f=S(vec2(2,0)),g=S(vec2(-2,-2)),h=S(vec2(0,-2)),i=S(vec2(2,-2)),j=S(vec2(-1,1)),k=S(vec2(1,1)),l=S(vec2(-1,-1)),m=S(vec2(1,-1));
  vec3 q0=(j+k+l+m)*.25,q1=(a+b+d+e)*.25,q2=(b+c+e+f)*.25,q3=(d+e+g+h)*.25,q4=(e+f+h+i)*.25;
  float w0=.5*K(q0),w1=.125*K(q1),w2=.125*K(q2),w3=.125*K(q3),w4=.125*K(q4);
  gl_FragColor=vec4((q0*w0+q1*w1+q2*w2+q3*w3+q4*w4)/(w0+w1+w2+w3+w4),1.); }`;
const UP_FS=`
uniform sampler2D t,tb; uniform vec2 px; uniform float r; varying vec2 vUv;
vec3 S(vec2 o){ return texture2D(t,vUv+o*px).rgb; }
void main(){ vec3 s=S(vec2(-1,1))+S(vec2(1,1))+S(vec2(-1,-1))+S(vec2(1,-1))+2.*(S(vec2(0,1))+S(vec2(0,-1))+S(vec2(1,0))+S(vec2(-1,0)))+4.*S(vec2(0));
  gl_FragColor=vec4(mix(texture2D(tb,vUv).rgb,s/16.,r),1.); }`;
const FINAL_FS=`
uniform sampler2D tCol,tAO,tDof,tBloom,tDepth; uniform mat4 reproj,reprojS; uniform vec3 sunS; uniform float lensK; uniform float blurK,aoK,dofK,bloomK,exposure,fade,frame,vig,sat,con; uniform vec3 tint; uniform vec2 res; varying vec2 vUv;
/* AgX (Troy Sobotka), the fit used in Filament and three.js */
vec3 agx(vec3 c){
  const mat3 S2R=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956);
  const mat3 R2S=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
  const mat3 I=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859);
  const mat3 O=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
  c=I*(S2R*max(c,0.)); c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);
  vec3 x2=c*c,x4=x2*x2; c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
  float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(con)); l=dot(c,vec3(.2126,.7152,.0722)); c=l+(c-l)*sat;
  c=O*c; c=pow(max(c,0.),vec3(2.2)); return clamp(R2S*c,0.,1.); }
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec3 c=texture2D(tCol,vUv).rgb;
  if(blurK>0.){ float z=texture2D(tDepth,vUv).r; vec4 q0=vec4(vUv*2.-1.,z*2.-1.,1.); vec4 p=z>=1.?reprojS*q0:reproj*q0; vec2 v=p.w>0.?(p.xy/p.w*.5+.5)-vUv:vec2(0.);
    float L=length(v*res); v*=min(1.,.03*res.y/max(L,1e-4)); if(L>1.2){ float j=h(gl_FragCoord.xy)-.5; vec3 s=min(c,vec3(80.)); for(int i=1;i<9;i++) s+=min(texture2D(tCol,vUv+v*(float(i)+j)/8.).rgb,vec3(80.)); c=mix(c,s/9.,smoothstep(1.2,3.,L)); } }
  c*=mix(1.,texture2D(tAO,vUv).r,aoK);
  vec4 d=texture2D(tDof,vUv); c=mix(c,d.rgb,smoothstep(.04,.3,d.a)*dofK);
  c=mix(c,texture2D(tBloom,vUv).rgb,bloomK);
  /* the sun in the lens: a veil and a fine diffraction star, gone the moment anything stands in front of it */
  if(sunS.z>0.){ float vis=0.; for(int i=0;i<12;i++){ float a=float(i)*2.4; vis+=step(1.,texture2D(tDepth,clamp(sunS.xy+vec2(cos(a),sin(a)*res.x/res.y)*.0035*sqrt(float(i)/12.),0.,1.)).r); } vis*=sunS.z/12.;
    if(vis>0.){ vec2 k=(vUv-sunS.xy)*vec2(res.x/res.y,1.); float r=length(k)+1e-4, a=atan(k.y,k.x);
      float veil=.030/(r+.045)*exp(-r*2.6)+.006*exp(-r*1.1); float ray=pow(abs(cos(a*3.+.35)),220.)*.045/(r*3.+.03)*exp(-r*7.)+pow(abs(cos(a*3.+1.9)),420.)*.02/(r*3.+.03)*exp(-r*5.);
      c+=vis*(vec3(1.,.93,.82)*veil+vec3(1.,.95,.88)*ray)*lensK; } }
  vec2 q=(vUv-.5)*vec2(res.x/res.y,1.); float v=1.-vig*smoothstep(.25,1.15,length(q));
  c=agx(c*exposure*v*tint*fade); c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
  /* one triangular dither step: no banding in the limb, no visible grain */
  float n=h(gl_FragCoord.xy+frame*17.)+h(gl_FragCoord.xy+frame*17.+91.7)-1.; c+=n/255.*1.2;
  gl_FragColor=vec4(c,1.); }`;

const TIERS=[{dpr:1.5,msaa:4,ao:1,dof:1},{dpr:1,msaa:4,ao:1,dof:1},{dpr:1,msaa:2,ao:0,dof:0},{dpr:.75,msaa:0,ao:0,dof:0}];

/* one unbroken flight. Every channel is a monotone cubic through its keys (Fritsch-Carlson), so the camera
   never overshoots a key, and speed is continuous from the first frame to the last */
function mono(ts,vs){
  const n=ts.length,d=[],m=new Array(n);for(let i=0;i<n-1;i++)d.push((vs[i+1]-vs[i])/(ts[i+1]-ts[i]));
  m[0]=d[0]||0;m[n-1]=d[n-2]||0;
  for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=ts[i]-ts[i-1],b=ts[i+1]-ts[i],w1=2*b+a,w2=b+2*a;m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]);}}
  let k=0;return t=>{if(t<=ts[0])return vs[0];if(t>=ts[n-1])return vs[n-1];if(t<ts[k])k=0;while(t>ts[k+1])k++;const h=ts[k+1]-ts[k],x=(t-ts[k])/h,x2=x*x,x3=x2*x;
    return vs[k]*(2*x3-3*x2+1)+m[k]*h*(x3-2*x2+x)+vs[k+1]*(3*x2-2*x3)+m[k+1]*h*(x3-x2);};}
/* a free cubic for position: rounder through the bends than the monotone one */
function round3(ts,vs){
  const n=ts.length,m=vs.map((v,i)=>i===0?(vs[1]-vs[0])/(ts[1]-ts[0]):i===n-1?(vs[n-1]-vs[n-2])/(ts[n-1]-ts[n-2]):((vs[i+1]-vs[i])/(ts[i+1]-ts[i])*(ts[i]-ts[i-1])+(vs[i]-vs[i-1])/(ts[i]-ts[i-1])*(ts[i+1]-ts[i]))/(ts[i+1]-ts[i-1]));
  let k=0;return t=>{if(t<=ts[0])return vs[0];if(t>=ts[n-1])return vs[n-1];if(t<ts[k])k=0;while(t>ts[k+1])k++;const h=ts[k+1]-ts[k],x=(t-ts[k])/h,x2=x*x,x3=x2*x;
    return vs[k]*(2*x3-3*x2+1)+m[k]*h*(x3-2*x2+x)+vs[k+1]*(3*x2-2*x3)+m[k+1]*h*(x3-x2);};}
function makeFlight(keys){
  const ts=keys.map(k=>k.t),ch=(f,g)=>(g||mono)(ts,keys.map(f)),V=n=>[0,1,2].map(i=>ch(k=>k[n][i]));
  /* the eye is held as target + direction x exp(log distance): a pull from two metres to a whole planet stays smooth */
  const rel=keys.map(k=>{const d=[0,1,2].map(i=>k.p[i]-k.q[i]),r=Math.hypot(...d);return{r:Math.log(r),d:d.map(x=>x/r)};});
  const Q=V('q'),D=[0,1,2].map(i=>round3(ts,rel.map(x=>x.d[i]))),R=mono(ts,rel.map(x=>x.r)),last={};
  const carry=(n,def)=>{let v=def;return keys.map(k=>v=k[n]??v);};
  const num={};for(const [n,def] of Object.entries({pitch:0,fov:35,aper:0,exp:1,ao:0,aoK:.85,bloom:0,roll:0,sway:1}))num[n]=mono(ts,carry(n,def));
  const fo=mono(ts,keys.map((k,i)=>Math.log(k.focus||Math.exp(rel[i].r)))),ups=keys.map(k=>k.up||[0,1,0]),UPS=[0,1,2].map(i=>mono(ts,ups.map(u=>u[i])));
  return (t,pos,tgt,up,S)=>{tgt.set(Q[0](t),Q[1](t),Q[2](t));pos.set(D[0](t),D[1](t),D[2](t)).normalize().multiplyScalar(Math.exp(R(t))).add(tgt);up.set(UPS[0](t),UPS[1](t),UPS[2](t)).normalize();
    for(const n in num)S[n]=num[n](t);S.focus=Math.exp(fo(t));};
}

export function createFilm(host,film){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new T.WebGLRenderer({antialias:false,alpha:false,stencil:false,powerPreference:'high-performance'});
  renderer.toneMapping=T.NoToneMapping; renderer.autoClear=false; renderer.info.autoReset=false;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap; renderer.shadowMap.autoUpdate=false;
  const gl=renderer.getContext(); let soft=false;
  try{const x=gl.getExtension('WEBGL_debug_renderer_info');soft=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));}catch(e){}
  const cv=renderer.domElement; cv.className='film-cv'; host.appendChild(cv);
  const camera=new T.PerspectiveCamera(35,1,.1,1000), skyCam=new T.PerspectiveCamera(35,1,1,1e6);
  const quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1), quad=new T.Mesh(new T.PlaneGeometry(2,2)); quad.frustumCulled=false;

  let tier=Math.max(0,Math.min(3,film.tier??(soft?1:0))), want=tier, W=2, H=2, dpr=1;
  let rt=null, aoA,aoB,half,dofT, bl=[], up=[];
  const HF=T.HalfFloatType, opt={type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
  const mk=(w,h,o)=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{...opt,...o});
  function freeTargets(){[rt,aoA,aoB,half,dofT,...bl,...up].forEach(r=>{if(r){if(r.depthTexture)r.depthTexture.dispose();r.dispose();}});bl=[];up=[];rt=null;}
  function alloc(){
    freeTargets(); const q=TIERS[tier]; dpr=film.dpr||Math.min(devicePixelRatio||1,q.dpr);
    const w=host.clientWidth||1280,h=host.clientHeight||720; renderer.setPixelRatio(dpr); renderer.setSize(w,h,false);
    W=Math.floor(w*dpr); H=Math.floor(h*dpr);
    const dt=new T.DepthTexture(W,H,T.FloatType); dt.minFilter=dt.magFilter=T.NearestFilter;
    rt=mk(W,H,{depthBuffer:true,samples:q.msaa,depthTexture:dt});
    const hw=W>>1,hh=H>>1; aoA=mk(hw,hh); aoB=mk(hw,hh); half=mk(hw,hh); dofT=mk(hw,hh);
    let bw=hw,bh=hh; for(let i=0;i<6&&bh>8;i++){bl.push(mk(bw,bh));if(i)up.push(mk(bl[i-1].width,bl[i-1].height));bw>>=1;bh>>=1;}
  }
  const M={
    ao:pass(AO_FS,{tDepth:U(null),pInv:U(new T.Matrix4()),pMat:U(new T.Matrix4()),res:U(new T.Vector2()),radius:U(1)}),
    aob:pass(AOBLUR_FS,{t:U(null),d:U(new T.Vector2())}),
    prep:pass(PREP_FS,{tCol:U(null),tDepth:U(null),tAO:U(null),pInv:U(new T.Matrix4()),focus:U(10),aper:U(0),aoK:U(0),res:U(new T.Vector2())}),
    dof:pass(DOF_FS,{t:U(null),px:U(new T.Vector2()),maxR:U(14)}),
    down:pass(DOWN_FS,{t:U(null),px:U(new T.Vector2()),first:U(0)}),
    up:pass(UP_FS,{t:U(null),tb:U(null),px:U(new T.Vector2()),r:U(.6)}),
    fin:pass(FINAL_FS,{con:U(1.22),sunS:U(new T.Vector3()),lensK:U(1),tDepth:U(null),reproj:U(new T.Matrix4()),reprojS:U(new T.Matrix4()),blurK:U(0),tCol:U(null),tAO:U(null),tDof:U(null),tBloom:U(null),aoK:U(0),dofK:U(0),bloomK:U(.06),exposure:U(1),fade:U(1),frame:U(0),vig:U(.32),sat:U(1.12),tint:U(new T.Vector3(1,1,1)),res:U(new T.Vector2())})};
  const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1); white.needsUpdate=true;
  function blit(m,target){quad.material=m;renderer.setRenderTarget(target);renderer.render(quad,quadCam);}

  /* ---------------- world and edit ---------------- */
  const world=film.build({T,renderer,host,RM,soft});          /* {scene, sky, sun, update(t,shot,u), ready} */
  const shots=film.shots; let acc=0; shots.forEach((s,i)=>{s.i=i;s.t0=acc;acc+=s.dur;s.t1=acc;});
  const total=acc;
  const v3=a=>new T.Vector3(...a);
  /* a shot with `views` is a split frame: each view is a place with its own camera, all of them live */
  if(!film.flight)shots.flatMap(s=>s.views?s.views.map(v=>Object.assign(v,{id:s.id,t0:s.t0,t1:s.t1,dur:s.dur})):[s]).forEach(s=>{s.P=s.cam.map(v3);s.Q=s.tgt.map(v3);s.UP=v3(s.up||[0,1,0]);s.UP2=s.up2?v3(s.up2):s.UP;
    s.cp=s.P.length>2?new T.CatmullRomCurve3(s.P,false,'centripetal'):null;s.cq=s.Q.length>2?new T.CatmullRomCurve3(s.Q,false,'centripetal'):null;
    s.F=[].concat(s.fov||35);s.FO=s.focus==null?null:[].concat(s.focus);s.AP=[].concat(s.aper||0);s.EX=[].concat(s.exp||1);});
  const at=(a,u)=>a.length>1?a[0]+(a[1]-a[0])*u:a[0];
  const lerpP=(P,c,u,o)=>c?c.getPoint(u,o):P.length>1?o.lerpVectors(P[0],P[1],u):o.copy(P[0]);
  const shotAt=t=>{t=clamp(t,0,total-1e-4);for(const s of shots)if(t<s.t1)return s;return shots[shots.length-1];};
  const pos=new T.Vector3(),tgt=new T.Vector3(),upv=new T.Vector3(),off=new T.Vector3(),sph=new T.Spherical();
  const look={y:0,p:0,gy:0,gp:0},lean={x:0,y:0,gx:0,gy:0},playingOrHeld=()=>playing||held;
  let cur=null,shadowDirty=true;

  const fl=film.flight?makeFlight(film.flight):null, S={fov:35,focus:10,aper:0,exp:1,ao:0,aoK:.85,bloom:film.bloom??.05};
  const qT=new T.Quaternion(),qI=new T.Quaternion(),rollQ=new T.Quaternion(),fwd=new T.Vector3(),pvNow=new T.Matrix4(),pvPrev=new T.Matrix4(),rvNow=new T.Matrix4(),rvPrev=new T.Matrix4();
  /* the sky is at infinity: it blurs with the camera's rotation and nothing else */
  const rot=o=>o.copy(camera.matrixWorldInverse).setPosition(0,0,0).premultiply(camera.projectionMatrix);
  const XAX=new T.Vector3(1,0,0),sunP=new T.Vector3();
  function aim(t,s){
    const u=clamp((t-s.t0)/s.dur),e=s.ease==='smooth'?smooth(u):dolly(u,s.soft??.12); let roll=0;
    if(fl){fl(t,pos,tgt,upv,S);roll=S.roll||0;S.bloom=S.bloom||film.bloom||.05;}
    else{lerpP(s.P,s.cp,e,pos);lerpP(s.Q,s.cq,e,tgt);upv.lerpVectors(s.UP,s.UP2,e).normalize();
      S.fov=at(s.F,e);S.focus=s.FO?at(s.FO,e):pos.distanceTo(tgt);S.aper=at(s.AP,e);S.exp=at(s.EX,e);S.ao=s.ao||0;S.aoK=s.aoK??.85;S.bloom=s.bloom??film.bloom??.05;}
    const asp=W/H;let fov=S.fov;if(asp<1.6)fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.min(2.4,1.6/asp))*180/Math.PI;   /* keep the width on narrow screens */
    if(Math.abs(look.y)+Math.abs(look.p)>1e-4){qT.setFromUnitVectors(upv,T.Object3D.DEFAULT_UP);qI.copy(qT).invert();
      off.subVectors(pos,tgt).applyQuaternion(qT);sph.setFromVector3(off);sph.theta+=look.y;sph.phi=clamp(sph.phi+look.p,.12,3.0);off.setFromSpherical(sph).applyQuaternion(qI);pos.addVectors(tgt,off);}
    camera.fov=skyCam.fov=fov;camera.aspect=skyCam.aspect=asp;camera.up.copy(upv);camera.position.copy(pos);camera.lookAt(tgt);if(S.pitch)camera.quaternion.multiply(rollQ.setFromAxisAngle(XAX,S.pitch));
    /* the pilot: a breath of drift in the hands, and the pointer leans the view while the film flies */
    if(!RM){const w=S.sway??1,a=w*.0022;rollQ.setFromEuler(new T.Euler(a*(Math.sin(t*.71)+.6*Math.sin(t*1.63+1)),a*(Math.sin(t*.53+2)+.6*Math.sin(t*1.37)),roll+a*Math.sin(t*.61+4)-lean.x*.05));camera.quaternion.multiply(rollQ);
      rollQ.setFromEuler(new T.Euler(-lean.y*.055,-lean.x*.10,0));camera.quaternion.multiply(rollQ);}
    else if(roll){rollQ.setFromEuler(new T.Euler(0,0,roll));camera.quaternion.multiply(rollQ);}
    camera.near=world.near?world.near(pos):s.near||.1;camera.far=world.far?world.far(pos):s.far||film.far||4000;
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    return [s,u,e];
  }
  function pose(t,s,fresh){
    /* where the camera was a 1/96 s earlier: a 180-degree shutter at 48 frames, whatever the machine's own rate */
    const blurOn=TIERS[tier].dof&&!RM&&playingOrHeld();
    if(blurOn){aim(Math.max(fl?0:s.t0,t-1/96),fl?shotAt(Math.max(0,t-1/96)):s);   /* never back across a cut */
      pvPrev.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);rot(rvPrev);}
    const r=aim(t,s); pvNow.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);rot(rvNow);if(!blurOn){pvPrev.copy(pvNow);rvPrev.copy(rvNow);}
    skyCam.near=film.skyNear||10;skyCam.far=film.skyFar||1e6;skyCam.position.copy(camera.position);skyCam.quaternion.copy(camera.quaternion);skyCam.updateProjectionMatrix();skyCam.updateMatrixWorld(true);
    if(fresh){const first=!cur;if(world.cut)world.cut(s);const sh=s.shadow||(first&&film.shadow);if(world.sun&&sh){shadowDirty=true;for(const [L,sq] of [[world.sun,sh],[world.sunNear,film.shadowNear]]){if(!L||!sq)continue;const sh=sq,c=L.shadow.camera,q=sh[3];L.target.position.set(sh[0],sh[1],sh[2]);L.position.copy(L.target.position).addScaledVector(world.sunDir,q*4);
        c.left=c.bottom=-q;c.right=c.top=q;c.near=.1;c.far=q*8;c.updateProjectionMatrix();L.target.updateMatrixWorld();L.updateMatrixWorld();L.shadow.normalBias=q*.0012;L.shadow.bias=-.0003;}}}
    return r;
  }
  function fadeAt(t,s){let f=1;const a=t-s.t0,b=s.t1-t;if(s.fadeIn)f=Math.min(f,smooth(a/s.fadeIn));if(s.fadeOut)f=Math.min(f,smooth(b/s.fadeOut));return f;}
  let frameNo=0;
  function draw(t){
    if(!rt)alloc();
    const s=shotAt(t),fresh=s!==cur;renderer.info.reset();ui.classList.toggle('in-clip',!!s.clip);
    if(s.clip){renderer.setRenderTarget(null);renderer.setClearColor(0,1);renderer.clear();chrome(t,s);return;}
    if(s.views)split(t,s,fresh);else{view(t,s,fresh,null,1);cur=s;}
    chrome(t,s);
  }
  /* the split frame: equal panels, side by side, or stacked on an upright screen. Each is a window on its place's full
     picture, so a panel that opens (`open`) or closes (`from`) meets the shot beside it without a jump */
  const OPEN=1.4;let seen=new Set();
  function panels(s,a){const n=s.views.length,o=s.open!=null?smooth((a-s.dur+OPEN)/(OPEN-.05)):0,f=s.from!=null?1-smooth(a/OPEN):0,k=Math.max(o,f),i=o>f?s.open:s.from,w=1/n+(1-1/n)*k;let x=0;
    return s.views.map((v,j)=>{const d=k?j===i?w:(1-w)/(n-1):1/n,r=[x,x+d,k];x+=d;return r;});}
  function split(t,s,fresh){
    if(fresh){seen=new Set();renderer.setScissorTest(false);}const a=t-s.t0,P=panels(s,a),up=H>W;
    renderer.setRenderTarget(null);renderer.setClearColor(0,1);renderer.clear();
    s.views.forEach((v,j)=>{const [x0,x1,k]=P[j];if(x1-x0<.004)return;
      /* the one being named, or about to open, is lit; the others wait */
      const c=s.cap,st=c&&c.lit?a-c.in-.5:-1,on=st<0||st>=c.step*s.views.length?1:smooth((st-j*c.step+.3)/.6)*smooth(((j+1)*c.step-st+.3)/.6),nx=s.open!=null&&!(c&&c.lit)?s.open:-1,go=nx<0||nx===j?1:1-smooth((a-OPEN)/.6);
      if(world.cut)world.cut(v);view(t,v,!seen.has(j),{x0,x1,up,gap:1-k},.42+.58*Math.min(on,go));seen.add(j);});
    renderer.setScissorTest(false);renderer.setViewport(0,0,W/dpr,H/dpr);cur=s;
  }
  function crop(w){for(const r of [rt,aoA,aoB,half,dofT]){r.scissorTest=!!w;if(!w)continue;const m=.5*(w.x1-w.x0)+.02,a=Math.max(0,.5-m),b=Math.min(1,.5+m);
    w.up?r.scissor.set(0,Math.floor(a*r.height),r.width,Math.ceil((b-a)*r.height)):r.scissor.set(Math.floor(a*r.width),0,Math.ceil((b-a)*r.width),r.height);}}
  function view(t,s,fresh,win,lit){
    const [,u,e]=pose(t,s,fresh); world.update(t,s,u,e,camera);crop(null);
    if(world.sun&&(shadowDirty||s.live||world.moving)){renderer.shadowMap.needsUpdate=true;shadowDirty=false;}
    const q=TIERS[tier],dofOn=q.dof&&S.aper>.004,aoOn=q.ao&&S.ao>0;
    renderer.setRenderTarget(rt);renderer.setClearColor(0,1);renderer.clear(true,true,false);if(win){crop(win);renderer.setRenderTarget(rt);}
    if(world.sky)renderer.render(world.sky,skyCam);
    renderer.clearDepth();renderer.render(world.scene,camera);
    const pInv=camera.projectionMatrixInverse;
    if(aoOn){const a=M.ao.uniforms;a.tDepth.value=rt.depthTexture;a.pInv.value.copy(pInv);a.pMat.value.copy(camera.projectionMatrix);a.res.value.set(aoA.width,aoA.height);a.radius.value=S.ao;blit(M.ao,aoA);
      M.aob.uniforms.t.value=aoA.texture;M.aob.uniforms.d.value.set(1/aoA.width,0);blit(M.aob,aoB);M.aob.uniforms.t.value=aoB.texture;M.aob.uniforms.d.value.set(0,1/aoA.height);blit(M.aob,aoA);}
    const aoTex=aoOn?aoA.texture:white,aoK=aoOn?S.aoK:0;
    const p=M.prep.uniforms;p.tCol.value=rt.texture;p.tDepth.value=rt.depthTexture;p.tAO.value=aoTex;p.pInv.value.copy(pInv);p.aoK.value=aoK;
    p.focus.value=S.focus;p.aper.value=dofOn?S.aper:0;blit(M.prep,half);
    if(dofOn){const d=M.dof.uniforms;d.t.value=half.texture;d.px.value.set(1/half.width,1/half.height);d.maxR.value=half.height*.021;blit(M.dof,dofT);}
    const src=dofOn?dofT:half;
    bl.forEach((b,i)=>{const d=M.down.uniforms,a=i?bl[i-1]:src;d.t.value=a.texture;d.px.value.set(1/a.width,1/a.height);d.first.value=i?0:1;blit(M.down,b);});
    let x=bl[bl.length-1];for(let i=up.length-1;i>=0;i--){const d=M.up.uniforms;d.t.value=x.texture;d.tb.value=bl[i].texture;d.px.value.set(1/x.width,1/x.height);d.r.value=.62;blit(M.up,up[i]);x=up[i];}
    const f=M.fin.uniforms;f.tCol.value=rt.texture;f.tAO.value=aoTex;f.aoK.value=aoK;f.tDof.value=dofOn?dofT.texture:half.texture;f.dofK.value=dofOn?1:0;f.tBloom.value=x.texture;f.bloomK.value=S.bloom;f.tDepth.value=rt.depthTexture;f.reproj.value.copy(pvNow).invert().premultiply(pvPrev);f.reprojS.value.copy(rvNow).invert().premultiply(rvPrev);f.blurK.value=pvNow.equals(pvPrev)?0:1;
    f.exposure.value=(film.exposure||1)*S.exp;f.fade.value=fadeAt(t,shotAt(t))*lit;f.frame.value=(frameNo++)%64;f.res.value.set(W,H);{const g=s.grade||film.grade;if(g){f.con.value=g[0];f.sat.value=g[1];}}f.sunS.value.set(0,0,0);f.lensK.value=(film.lens||1)/((film.exposure||1)*S.exp);if(world.sunDir&&world.sunVis){const k=world.sunVis(pos);if(k>0){const w=sunP.copy(world.sunDir).applyQuaternion(qI.copy(camera.quaternion).invert());if(w.z<-.05){const h=Math.tan(camera.fov*Math.PI/360),x=w.x/-w.z/(h*camera.aspect),y=w.y/-w.z/h,m=Math.max(Math.abs(x),Math.abs(y));if(m<1.5)f.sunS.value.set(x*.5+.5,y*.5+.5,k*smooth((1.5-m)/.5));}}}
    if(win){const cw=W/dpr,ch=H/dpr,L=win.up?ch:cw,g=win.gap*1.5,a=win.up?1-win.x1:win.x0,b=win.up?1-win.x0:win.x1,o=((a+b)/2-.5)*L;
      renderer.setScissorTest(true);if(win.up){renderer.setViewport(0,o,cw,ch);renderer.setScissor(0,a*L+g,cw,(b-a)*L-2*g);}else{renderer.setViewport(o,0,cw,ch);renderer.setScissor(a*L+g,0,(b-a)*L-2*g,ch);}}
    blit(M.fin,null);
  }

  /* ---------------- captions, dimensions, controls: DOM over the picture ---------------- */
  const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const ui=document.createElement('div'),$0=q=>ui.querySelector(q);ui.className='film-ui'+(RM?' rm':'')+(film.cover?' cover':'');
  ui.innerHTML='<svg class="film-svg" aria-hidden="true"></svg><div class="film-caps"></div>'+
    '<div class="film-start"><button class="film-play" data-a="start" aria-label="Play the film"><svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg></button><p class="film-load">Loading</p><p class="film-gpu">This browser is drawing without a graphics card, so the film will run slowly. Turn on hardware acceleration in the browser settings.</p></div>'+
    '<div class="film-bar"><button data-a="toggle" aria-label="Play or pause"><svg viewBox="0 0 24 24"><path class="pl" d="M8 5l12 7-12 7z"/><path class="pa" d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg></button>'+
    '<div class="film-track" role="slider" aria-label="Film position" tabindex="0">'+film.chapters.map((c,i)=>'<button class="film-ch" data-ch="'+i+'"><i><b></b></i><span>'+esc(c.n)+'</span></button>').join('')+'</div>'+
    (film.music&&film.music.narrated?'<button class="film-nar" data-a="narrate" aria-label="Narration" aria-pressed="false"><span>Narration</span><i></i></button>':'')+
    '<div class="film-rate" role="group" aria-label="Speed">'+[1,1.5,2].map(r=>'<button data-a="rate" data-r="'+r+'">'+r+'×</button>').join('')+'</div>'+
    (film.music?'<button data-a="mute" aria-label="Sound on or off"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="on" d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="off" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>':'')+
    '<button data-a="full" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
  if(film.stages)ui.insertAdjacentHTML('beforeend','<nav class="film-stages" aria-label="Stages">'+film.stages.map(x=>'<button data-a="stage" data-at="'+x.at+'" style="--e:'+x.c+'">'+esc(x.n)+'</button>').join('')+'</nav>');
  if(film.cover)$0('.film-start').insertAdjacentHTML('afterbegin','<h1>'+esc(film.cover)+'</h1>');
  host.appendChild(ui); if(soft)ui.classList.add('soft');
  const $=q=>ui.querySelector(q),caps=$('.film-caps'),svg=$('.film-svg'),chEls=[...ui.querySelectorAll('.film-ch')],rateEls=[...ui.querySelectorAll('.film-rate button')],stEls=[...ui.querySelectorAll('.film-stages button')];
  film.chapters.forEach((c,i)=>{const a=shots.find(s=>s.id===c.at),n=film.chapters[i+1],b=n&&shots.find(s=>s.id===n.at);c.t0=a.t0;c.t1=b?b.t0:total;chEls[i].style.flexGrow=c.t1-c.t0;});
  /* captions are all laid out once, up front, so none of them ever reflows on screen */
  const capEls=shots.map(s=>{if(!s.cap)return null;const c=s.cap,d=document.createElement('div');d.className='film-cap '+(c.at||'bl')+(c.big?' big':'');
    const era=x=>'<section style="--e:'+x.c+'"><h2>'+esc(x.t)+'</h2>'+x.rows.map(q=>'<p>'+esc(q)+'</p>').join('')+'</section>';
    d.innerHTML=(c.era?era(c.era):'')+(c.eras?c.eras.map(era).join(''):'')+(c.t?'<h2>'+esc(c.t)+'</h2>':'')+(c.d?'<p>'+esc(c.d)+'</p>':'')+(c.rows?'<dl>'+c.rows.map(r=>'<div>'+(r[2]?'<s style="background:'+r[2]+'"></s>':'')+'<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>').join('')+'</dl>':'')+(c.sum?'<ul>'+c.sum.map(r=>'<li><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></li>').join('')+'</ul>':'');
    caps.appendChild(d);return {d,big:!!c.big,rows:c.rows&&c.rows.some(r=>r[3])?[...d.querySelectorAll('dl div')]:null,items:c.sum?[...d.querySelectorAll('li')]:c.eras?[...d.querySelectorAll('section')]:null};});
  const titles=shots.filter(s=>s.title).map(s=>{const d=document.createElement('div');d.className='film-cap cc big';d.innerHTML='<h2>'+esc(s.title.t)+'</h2>';caps.appendChild(d);return {s,d};});
  const NS='http://www.w3.org/2000/svg',el=(k,a)=>{const n=document.createElementNS(NS,k);for(const x in a)n.setAttribute(x,a[x]);return n;};
  const dims=[];shots.forEach(s=>(s.dims||[]).forEach(d=>{const g=el('g',{opacity:0}),l=el('line',{}),a=el('line',{}),b=el('line',{}),t=el('text',{'text-anchor':'middle'});t.textContent=d.l;g.append(l,a,b,t);svg.appendChild(g);dims.push({s,d,g,l,a,b,t,A:v3(d.a),B:v3(d.b)});}));
  const tags=[];shots.forEach(s=>(s.tags||[]).forEach(d=>{const g=el('g',{opacity:0}),l=el('line',{}),t=el('text',{'text-anchor':d.anc||'middle'});t.textContent=d.l;g.append(l,t);svg.appendChild(g);tags.push({s,d,g,l,t,A:v3(d.at)});}));
  const n1=new T.Vector3(),n2=new T.Vector3();
  const set=(n,o)=>{for(const k in o)n.setAttribute(k,o[k].toFixed?o[k].toFixed(1):o[k]);};
  function chrome(t,s){
    const a=t-s.t0,b=s.t1-t,cw=host.clientWidth,ch=host.clientHeight;
    if(film.stages){let k=-1;if(!s.views)film.stages.forEach((x,i)=>{if(shots.find(q=>q.id===x.at).t0<=s.t0)k=i;});stEls.forEach((x,i)=>x.classList.toggle('on',i===k));ui.classList.toggle('in-stage',k>=0);}
    capEls.forEach((c,i)=>{if(!c)return;const on=shots[i]===s,del=shots[i].cap.in??.7,o=on?Math.min(smooth((a-del)/.8),smooth(((shots[i].cap.out?shots[i].cap.out-a:b)-.15)/(c.big?1.4:.55))):0;c.d.style.opacity=o;c.d.style.visibility=o>0?'visible':'hidden';
      c.d.style.transform=RM?'none':'translateY('+((1-smooth((a-del)/1.1))*10).toFixed(2)+'px)';if(c.rows)c.rows.forEach((x,k)=>x.style.opacity=on?smooth((a-(shots[i].cap.rows[k][3]||0))/.7):0);if(c.items)c.items.forEach((x,k)=>x.style.opacity=on?smooth((a-del-.5-k*(shots[i].cap.step??1.2))/.7):0);});
    titles.forEach(({s:q,d})=>{const o=q===s?Math.min(smooth((a-q.title.in)/.8),smooth((q.title.out-a)/1)):0;d.style.opacity=o;d.style.visibility=o>0?'visible':'hidden';});
    dims.forEach(m=>{const del=m.d.in??1.2,o=m.s===s?Math.min(smooth((a-del)/.4),smooth((b-.2)/.5)):0;m.g.setAttribute('opacity',o.toFixed(3));if(!o)return;
      const k=smooth((a-del)/1.3),fp=m.d.f??.5;n1.lerpVectors(m.A,m.B,.5-.5*k).project(camera);n2.lerpVectors(m.A,m.B,.5+.5*k).project(camera);if(n1.z>1||n2.z>1){m.g.setAttribute('opacity',0);return;}
      const x1=(n1.x+1)/2*cw,y1=(1-n1.y)/2*ch,x2=(n2.x+1)/2*cw,y2=(1-n2.y)/2*ch,L=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/L,ny=(x2-x1)/L,sg=m.d.side||1;
      set(m.l,{x1,y1,x2,y2});set(m.a,{x1:x1-nx*6,y1:y1-ny*6,x2:x1+nx*6,y2:y1+ny*6});set(m.b,{x1:x2-nx*6,y1:y2-ny*6,x2:x2+nx*6,y2:y2+ny*6});
      set(m.t,{x:x1+(x2-x1)*fp+nx*(m.d.off||20)*sg,y:y1+(y2-y1)*fp+ny*(m.d.off||20)*sg+5});});
    tags.forEach(m=>{const del=m.d.in??1.1,o=m.s===s?Math.min(smooth((a-del)/.7),smooth((b-.2)/.5)):0;m.g.setAttribute('opacity',o.toFixed(3));if(!o)return;n1.copy(m.A).project(camera);
      if(n1.z>1||Math.abs(n1.x)>.97||Math.abs(n1.y)>.95){m.g.setAttribute('opacity',0);return;}const x=(n1.x+1)/2*cw,y=(1-n1.y)/2*ch,h=m.d.h||34;set(m.l,{x1:x,y1:y,x2:x,y2:y-h});set(m.t,{x,y:y-h-7});});
    film.chapters.forEach((c,i)=>{const f=clamp((t-c.t0)/(c.t1-c.t0));chEls[i].querySelector('b').style.transform='scaleX('+f.toFixed(4)+')';chEls[i].classList.toggle('on',t>=c.t0&&t<c.t1);});
  }

  /* ---------------- footage ----------------
     The owner's own player, muted, with nothing laid over it. While it runs it is the clock; while it loads the film waits,
     and after `WAIT` seconds without a picture it goes on without one */
  const clipS=shots.find(s=>s.clip),WAIT=3,READ=4.5;let yt=null,ytUp=false,ytState=-1,ytDead=false,ytWarm=false,ytWait=0,ytOn=false;
  if(clipS&&!film.fast){const box=document.createElement('div');box.className='film-clip';box.innerHTML='<div></div>';host.insertBefore(box,ui);
    const make=()=>{if(dead)return;yt=new YT.Player(box.firstChild,{videoId:clipS.clip.id,width:'100%',height:'100%',playerVars:{controls:0,mute:1,playsinline:1,rel:0,disablekb:1,fs:0,iv_load_policy:3,start:Math.floor(clipS.clip.at),origin:location.origin},events:{
      onReady(){if(dead)return;ytUp=true;yt.mute();if(!ytOn){ytWarm=true;yt.seekTo(clipS.clip.at,true);yt.playVideo();}},onError(){ytDead=true;},
      /* once ahead of time, unseen, so that the picture is there the moment it is wanted */
      onStateChange(e){ytState=e.data;if(ytState===1&&ytWarm&&!ytOn){ytWarm=false;yt.pauseVideo();yt.seekTo(clipS.clip.at,true);}else if(ytState===2&&ytOn&&playing&&host.classList.contains('clip-live'))pauseIt();}}});};
    if(window.YT&&YT.Player)make();else{const was=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{if(was)was();make();};
      if(!document.querySelector('script[data-yt]')){const j=document.createElement('script');j.src='https://www.youtube.com/iframe_api';j.dataset.yt=1;j.onerror=()=>{ytDead=true;j.remove();};document.head.appendChild(j);}}}
  else ytDead=true;
  /* returns how far the film moves this frame */
  function clipTick(s,raw,dt){
    const want=!!(s.clip&&playing&&!document.hidden);
    if(!want){if(ytOn){ytOn=false;if(yt&&ytUp)yt.pauseVideo();}ytWait=0;ui.classList.remove('waiting');host.classList.remove('clip-live');return dt*rate;}
    /* no footage to be had: its line stands alone, as a title, for as long as it takes to read */
    if(ytDead){if(!ui.classList.contains('no-clip')){ui.classList.add('no-clip');ui.classList.remove('waiting');}return time<s.t1-READ?s.t1-READ-time:dt*rate;}
    if(ytUp&&!ytOn){ytOn=true;ytWarm=false;yt.mute();yt.setPlaybackRate(rate);yt.seekTo(clipS.clip.at+(time-s.t0),true);yt.playVideo();ytState=-1;}
    if(ytUp&&ytState===1){ytWait=0;ui.classList.remove('waiting');host.classList.add('clip-live');const c=yt.getCurrentTime()-clipS.clip.at+s.t0,n=time+dt*rate;return (Math.abs(c-n)>.6&&c>=s.t0-.5&&c<s.t1+1?Math.max(s.t0,c):n)-time;}
    ui.classList.add('waiting');ytWait+=Math.min(raw,.25);if(ytWait>WAIT){ytDead=true;ytOn=false;if(ytUp)yt.pauseVideo();}return 0;}

  /* ---------------- playback ---------------- */
  const RATES=[1,1.5,2];let rate=1;try{rate=RATES.find(r=>r===+localStorage.getItem('film-rate'))||1;}catch(e){}
  let time=0,playing=false,started=false,ready=false,dead=false,raf=0,last=0,idle=0,held=false,slowN=0,slowT=0,ended=false;
  /* two complete mixes, the score alone and the score with a narrator, on the same clock: switching between them is a crossfade */
  const mu=film.music,tracks=mu?[mu.src,mu.narrated].map(src=>src&&{src,a:null,vol:0}):[]; let muted=false,narrate=!!(mu&&mu.narrated);
  const recall=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},keep=(k,v)=>{try{localStorage.setItem(k,+v);}catch(e){}};
  if(mu){muted=recall('film-muted')==='1';if(recall('film-narration')==='0')narrate=false;}
  const track=()=>{const q=tracks[narrate?1:0];if(q&&!q.a){q.a=new Audio();q.a.preload='auto';q.a.src=q.src;q.a.volume=0;}if(q)q.a.playbackRate=rate;return q;};track();
  const aT=()=>time+(mu.offset||0),sound=()=>{const q=track();if(!q)return;q.a.currentTime=aT();const p=q.a.play();if(p)p.catch(()=>{});},hush=()=>tracks.forEach(q=>q&&q.a&&q.a.pause());
  function audioTick(dt){if(!mu)return;const now=track(),tail=clamp((total-time)/(mu.fadeOut||3));
    tracks.forEach(q=>{if(!q||!q.a)return;const goal=q===now&&playing&&!muted?tail*(mu.gain||.9):0;q.vol+=(goal-q.vol)*(1-Math.exp(-dt*(playing?5:9)));q.a.volume=clamp(q.vol);
      if(q===now&&playing){if(q.a.readyState>1&&Math.abs(q.a.currentTime-aT())>.22*rate)q.a.currentTime=aT();}else if(!q.a.paused&&q.vol<.01)q.a.pause();});}
  function setNarration(v){narrate=v;keep('film-narration',v);if(playing)sound();sync();}
  function setMuted(v){muted=v;keep('film-muted',v);sync();}
  function play(){if(!ready){started=true;return;}if(ended||time>=total-.05){time=0;ended=false;}started=true;playing=true;look.gy=look.gp=0;if(mu)sound();sync();}
  function pauseIt(){playing=false;sync();}
  function seek(t,still){time=clamp(t,0,total-.01);ended=false;look.y=look.p=look.gy=look.gp=0;started=true;ytWait=0;if(ytOn&&shotAt(time).clip)yt.seekTo(clipS.clip.at+time-clipS.t0,true);if(mu)track().a.currentTime=aT();if(!still)sync();}
  function sync(){ui.classList.toggle('playing',playing);ui.classList.toggle('started',started);ui.classList.toggle('ready',ready);ui.classList.toggle('muted',muted);ui.classList.toggle('narrated',narrate);if($('.film-nar'))$('.film-nar').setAttribute('aria-pressed',narrate);ui.classList.toggle('ended',ended);rateEls.forEach((b,i)=>{b.classList.toggle('on',RATES[i]===rate);b.setAttribute('aria-pressed',RATES[i]===rate);});poke();}
  /* on a phone only the current speed shows, and tapping it goes to the next */
  function setRate(r){rate=r===rate?RATES[(RATES.indexOf(r)+1)%RATES.length]:r;if(mu)track();if(ytOn)yt.setPlaybackRate(rate);keep('film-rate',rate);sync();}
  function poke(){idle=0;ui.classList.remove('quiet');}
  function loop(now){
    if(dead||held)return;raf=requestAnimationFrame(loop);const raw=last?(now-last)/1000:0;last=now;const dt=Math.min(raw,.25);
    if(!ready)return;
    const mv=clipTick(shotAt(time),raw,dt);
    if(playing){const a=shotAt(time);time+=mv;if(time>=total){time=total-.001;ended=true;playing=false;sync();if(film.onEnd)film.onEnd();}
      if(raw<.5&&!document.hidden&&!shotAt(time).views&&!shotAt(time).clip){slowT+=raw;slowN++;if(slowT>2.5){const f=slowN/slowT;if(f<26&&tier===want&&want<3)want++;slowT=0;slowN=0;}}
      if(want!==tier&&(film.flight?want>tier&&shotAt(time)!==a:shotAt(time)!==a)){tier=want;alloc();}}
    idle+=dt;if(idle>2.6&&playing)ui.classList.add('quiet');
    const k=1-Math.exp(-dt*6);look.y+=(look.gy-look.y)*k;look.p+=(look.gp-look.p)*k;const kl=1-Math.exp(-dt*1.8);lean.x+=((playing?lean.gx:0)-lean.x)*kl;lean.y+=((playing?lean.gy:0)-lean.y)*kl;
    audioTick(dt);draw(started?time:film.poster??0);
  }
  let drag=null;
  const on=(n,e,f,o)=>{n.addEventListener(e,f,o);offs.push(()=>n.removeEventListener(e,f,o));};const offs=[];
  on(cv,'pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture(e.pointerId);});
  on(host,'pointerleave',()=>{lean.gx=lean.gy=0;});
  on(cv,'pointermove',e=>{poke();if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect();lean.gx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);lean.gy=clamp((e.clientY-r.top)/r.height*2-1,-1,1);}if(!drag||!started)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>6){if(playing)pauseIt();look.gy-=dx*.004;look.gp=clamp(look.gp-dy*.003,-1.2,1.2);}});
  on(cv,'pointerup',()=>{if(drag&&drag.m<6&&ready){playing?pauseIt():play();}drag=null;});on(cv,'pointercancel',()=>{drag=null;});
  on(ui,'click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='start')play();else if(a==='toggle')playing?pauseIt():play();else if(a==='rate')setRate(+b.dataset.r);else if(a==='stage')seek(shots.find(s=>s.id===b.dataset.at).t0);
    else if(a==='mute')setMuted(!muted);else if(a==='narrate')setNarration(!narrate);
    else if(a==='full'){document.fullscreenElement?document.exitFullscreen():host.requestFullscreen&&host.requestFullscreen().catch(()=>{});}
    else if(b.dataset.ch){const c=film.chapters[+b.dataset.ch],r=b.getBoundingClientRect();seek(e.detail?c.t0+(c.t1-c.t0)*clamp((e.clientX-r.left)/r.width-.06):c.t0);if(!playing)play();}});
  on(ui,'pointermove',poke);
  on(window,'keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea'))return;if(e.key===' '){e.preventDefault();playing?pauseIt():play();}
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const i=film.chapters.findIndex(c=>time>=c.t0&&time<c.t1),n=clamp(i+(e.key==='ArrowRight'?1:-1),0,film.chapters.length-1);seek(film.chapters[n].t0);}
    else if(e.key==='m'&&mu)setMuted(!muted);else if(e.key==='n'&&mu&&mu.narrated)setNarration(!narrate);else if(e.key==='f')$('[data-a=full]').click();});
  on(document,'visibilitychange',()=>{last=0;if(!mu)return;if(document.hidden)hush();else if(playing)sound();});
  let rz=0;const ro=new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!dead&&rt){alloc();if(!raf)draw(time);}},60);});ro.observe(host);

  /* everything is compiled, uploaded and drawn once behind the loading state: the first pass through the film never hitches */
  const boot=(async()=>{alloc();sync();await world.ready;if(dead)return;
    await Promise.all([renderer.compileAsync(world.scene,camera),world.sky?renderer.compileAsync(world.sky,skyCam):0]);if(dead)return;
    if(!film.fast)for(const s of shots){draw(s.t0+s.dur*.5);await new Promise(r=>setTimeout(r));if(dead)return;}
    if(document.fonts)await document.fonts.ready;frameNo=0;draw(film.poster??0);time=0;ready=true;ui.querySelector('.film-load').textContent='';const go=started;sync();raf=requestAnimationFrame(loop);if(go)play();})();
  boot.catch(e=>{console.error(e);ui.classList.add('failed');$('.film-load').textContent='The film could not start in this browser.';});

  return {play,pause:pauseIt,seek,boot,total,shots,world,renderer,camera,
    /* offline: stop the clock and draw one exact frame */
    render(t){held=true;cancelAnimationFrame(raf);time=t;started=true;ui.classList.add('started','ready','offline');draw(t);return {id:shotAt(t).id,calls:renderer.info.render.calls,tris:renderer.info.render.triangles};},
    get time(){return time;},get playing(){return playing;},get tier(){return tier;},
    dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);offs.forEach(f=>f());ro.disconnect();if(yt&&yt.destroy)yt.destroy();const cb=host.querySelector('.film-clip');if(cb)cb.remove();host.classList.remove('clip-live');tracks.forEach(q=>{if(q&&q.a){q.a.pause();q.a.removeAttribute('src');q.a.load();}});
      freeTargets();Object.values(M).forEach(m=>m.dispose());white.dispose();
      (world.scenes||[world.scene,world.sky]).forEach(s=>s&&s.traverse(o=>{if(o.geometry)o.geometry.dispose();[].concat(o.material||[]).forEach(m=>{for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose();});}));if(world.dispose)world.dispose();renderer.dispose();renderer.forceContextLoss();cv.remove();ui.remove();}};
}
