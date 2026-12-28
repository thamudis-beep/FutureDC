/* ============================================================
   ORBITAL COMPUTE — why now, then one unbroken flight.
   Footage of Starship coming back, then sunrise, down the string of
   satellites, along the racks, the wings and the radiator, then out
   until the whole planet is in frame. 90 s: 60 s at 1.5x.
   World metres: X along the string (north), Y up, Z to the sun.
   ============================================================ */
import * as T from 'three';
import {makeSky,envMap,RE} from './earth.js';
import {SHADOW,buildSat,materials,lidGeos,SLOTS,WL,WH,GAP,RH,RD,HX,HL} from './satellite.js';

const ALT=930000, SUN=new T.Vector3(.22,.30,1).normalize(), SUN_E=5.2, SP=520, CY=-(RE+ALT);
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const D=9;                                           /* where the footage ends and the flight begins */

/* over the ground: deg back from the satellite toward night, km to the side, km up */
const over=(back,side,km)=>{const a=back*Math.PI/180,b=side*1000/RE,r=RE+km*1000;return [r*Math.sin(b),CY+r*Math.cos(b)*Math.cos(a),-r*Math.cos(b)*Math.sin(a)];};
const O=[0,0,0], C=[0,CY,0], pole=new T.Vector3(Math.cos(Math.PI/6),.5,0);
const planet=(D,shift)=>{const d=new T.Vector3(-.5,.866,0).addScaledVector(pole,.20).addScaledVector(new T.Vector3(0,0,1),-.20).normalize(),r=new T.Vector3().crossVectors(d.clone().negate(),pole).normalize();
  const q=new T.Vector3(0,CY,0).addScaledVector(r,shift*RE);return {q:q.toArray(),p:q.clone().addScaledVector(d,D*RE).toArray()};};
const P1=planet(5.7,-.78),P2=planet(5.9,1.05),P3=planet(6.2,1.10),up=pole.toArray(),Z=[0,0,1],Y=[0,1,0];

/* a pose over the ground, looking toward the satellite, with the horizon a chosen angle below the middle of the frame */
const skim=(back,side,km,limb)=>{const p=over(back,side,km),P=new T.Vector3(...p),u=P.clone().sub(new T.Vector3(...C)),r=u.length();u.normalize();
  const el=Math.asin(P.clone().negate().normalize().dot(u)),dip=Math.acos(Math.min(1,RE/r));return {p,q:O,pitch:-dip+limb*Math.PI/180-el};};

const flight=[
  /* sunrise, already up, and straight down to the string */
  {t:D,      ...skim(34,30,380,5),    fov:46, exp:2.4, roll:.03, bloom:.06, sway:1.4},
  {t:D+2.4,  ...skim(29,0,430,4),     exp:1.4, roll:.02},
  {t:D+4.2,  p:[120000,98000,-250000], q:O, pitch:-.08, fov:50, exp:1.1, roll:.07},
  {t:D+5.8,  p:[1500,430,-520],   q:O, pitch:-.10, fov:52, exp:1, roll:.14, bloom:.05},
  {t:D+7.4,  p:[430,66,-6],       q:[30,-6,0], pitch:-.01, fov:50, roll:-.08, focus:120},
  /* the satellite */
  {t:D+9.4,  p:[92,40,46],        q:O, pitch:0, fov:40, roll:0, ao:1.2, aoK:.7, sway:1},
  {t:D+13,   p:[52,27,50],        q:[0,0,0], fov:40, ao:1.2},
  /* compute */
  {t:D+15.6, p:[10.6,7.2,14],     q:[2,1.4,2.6], fov:38, ao:.5, aper:.05, roll:.06, exp:1.12},
  {t:D+17.6, p:[5.0,3.4,5.4],     q:[2.1,1.15,2.5], fov:36, ao:.28, aoK:.9, aper:.16, roll:.02, exp:1.25},
  {t:D+19.6, p:[3.35,2.30,3.1],   q:[1.72,1.08,1.50], fov:34, ao:.2, aper:.24, focus:2.4, sway:.6, exp:1.35},
  {t:D+21.4, p:[3.6,2.55,2.7],    q:[1.70,1.08,.80], fov:35, ao:.2, aper:.20, focus:2.7},
  {t:D+23.2, p:[7.2,5.2,7.8],     q:[2.8,1.3,1.4], up:[0,1,.12], fov:40, ao:.4, aper:.05, focus:8.4, exp:1.1, sway:1},
  /* solar: the wing becomes the ground */
  {t:D+24.8, p:[10.4,3.5,9.6],    q:[13,1.2,1.0], up:[.45,.62,.64], fov:46},
  {t:D+26.4, p:[14,1.0,6.0],      q:[23,1.0,1.0], up:[.3,.05,.95], fov:50, ao:.4, aper:.0, roll:.10, focus:10, sway:1.5},
  {t:D+28.2, p:[22,-3.4,2.7],     q:[33,-1.2,.7], up:Z, fov:54, ao:.3, roll:-.08},
  {t:D+29.1, p:[33.5,-5.0,3.4],   q:[42,1.0,.4], up:Z, fov:54, roll:-.10, exp:1},
  {t:D+31.2, p:[41,-1,13],       q:[39,.5,0], up:[.7,.6,.4], fov:52, roll:-.08},
  {t:D+33.0, p:[38,12,24],       q:[16,1,0], up:[.1,.97,.2], fov:46, ao:.8, roll:-.06},
  /* the radiator */
  {t:D+34.3, p:[23,21,12],        q:[0,2,-.5], up:Y, fov:42, ao:.6, roll:.05, sway:1},
  {t:D+36.8, p:[10.5,15.6,5.6],   q:[0,8.5,-1.2], up:Y, fov:42, ao:.4},
  {t:D+38.9, p:[9.2,9.5,10.8],    q:[1.6,2.4,4.4], up:Y, fov:42, ao:.4, roll:.05, focus:12},
  /* the links: up to the aperture, then out along the beam to the next machine */
  {t:D+41.2, p:[4.35,2.35,7.55],  q:[2.45,1.74,6.05], up:Y, fov:38, ao:.2, aoK:.9, aper:.10, focus:2.3, roll:0, sway:.6},
  {t:D+42.8, p:[3.15,2.42,8.15],  q:[2.75,1.76,6.10], up:Y, fov:40, focus:2.2},
  {t:D+44.4, p:[1.75,2.42,7.35],  q:[5.2,1.70,6.12], up:Y, pitch:0, fov:46, aper:.05, focus:3},
  {t:D+46.4, p:[96,6.2,10.5],     q:[176,1.0,5.5], up:Y, pitch:-.13, fov:56, aper:0, focus:80, roll:.10, sway:1.4},
  {t:D+48.8, p:[405,44,46],       q:[520,-4,0], up:Y, pitch:-.03, fov:52, ao:.8, roll:-.12, focus:130},
  /* one move from the string of ten to the orbits of thousands */
  {t:D+51.8, p:[-250,300,330],    q:[560,0,0], up:Y, pitch:0, fov:42, ao:0, roll:.04, sway:1},
  {t:D+54.8, p:[-1500,1080,840],  q:[620,-20,0], up:Y, fov:42, roll:0},
  {t:D+58,   p:[-420000,800000,60000], q:O, up:[.75,.66,0], fov:38, exp:1.05, sway:.5},
  {t:D+61.2, p:P1.p, q:P1.q, up, fov:26, exp:1.25, sway:.3},
  {t:D+66,   p:planet(5.6,-.86).p, q:planet(5.6,-.86).q, up, fov:26, exp:1.3},
  {t:D+69.6, p:P2.p, q:P2.q, up, fov:26},
  {t:D+81,   p:P3.p, q:P3.q, up, fov:26}
];

const SPAN={a:[-(GAP+WL),-WH/2-1.4,.4],b:[GAP+WL,-WH/2-1.4,.4],l:'75 m · 246 ft',side:1}, TALL={a:[0,-RH/2,RD/2+1.1],b:[0,RH/2,RD/2+1.1],l:'30 m · 98 ft',side:-1,f:.86,off:58};
const shotsAt=base=>[
  {id:'reuse', dur:D, clip:base+'films/starship.mp4', cap:{t:'Reusable rockets unlock new uses of space',in:.4}},
  {id:'dawn',  dur:6, cap:{t:'Orbital data centers are one of the largest',big:1,at:'cc',in:.2,out:3.9}, fadeIn:.7},
  {id:'sat',   dur:7, cap:{t:'AI satellite',in:1.2}, dims:[{...SPAN,in:2.2},{...TALL,in:2.8}]},
  {id:'rack',  dur:10.5, cap:{t:'Compute',d:'NVIDIA Vera Rubin NVL72.',in:.6}},
  {id:'wings', dur:7.5, cap:{t:'High-efficiency solar arrays',in:.8}},
  {id:'sheet', dur:7.5, cap:{t:'Deployable liquid radiator',d:'Rejects heat into the vacuum of space.',in:.8}},
  {id:'laser', dur:9.5, cap:{t:'Laser connectivity',d:'High-speed laser links interconnect satellites and beam AI results back to Earth.',in:.8}},
  {id:'string',dur:19, cap:{t:'Data center constellation',d:'Satellites fly in tight formation, pooling their compute into one AI workload.',in:.8,rows:[
    ['Cluster','~10 satellites'],['Between them','~10 Tb/s'],['Orbit','Dawn-dusk, always in sunlight','#9fe6ff',9.6],['Starlink','Lower shells','#8b96a8',10.6]]}},
  {id:'gw',    dur:14, cap:{at:'cr',sum:[['40','AI satellites / launch'],['125 KW','/ satellite'],['5 MW','/ launch'],['1 GW','200 launches · 8,000 satellites']],in:2,step:1.3}, fadeOut:2.2}
];

export default base=>({
  name:'Orbital compute', cover:'Orbital compute', rate:1.5, shots:shotsAt(base), flight, exposure:1.5, bloom:.05, sat:1.16, near:.1, far:40000, skyNear:.001, skyFar:1000,
  poster:D+2.3,
  shadow:[0,0,0,40], shadowNear:[2.3,1,.4,7.6], lens:1.5,
  chapters:[{n:'Reusability',at:'reuse'},{n:'Satellite',at:'sat'},{n:'Compute',at:'rack'},{n:'Solar',at:'wings'},{n:'Radiator',at:'sheet'},{n:'Laser links',at:'laser'},{n:'Constellation',at:'string'},{n:'One gigawatt',at:'gw'}],
  build({renderer}){
    const scene=new T.Scene(),M=materials(),sky=makeSky({renderer,base,sunDir:SUN,sunE:SUN_E,lat:30,lon:56,az:25,altitude:ALT});
    const env=envMap(renderer,SUN,ALT);scene.environment=env;scene.environmentIntensity=1;
    const sun=new T.DirectionalLight(0xfffaf2,SUN_E);sun.castShadow=true;sun.shadow.mapSize.set(SHADOW,SHADOW);scene.add(sun,sun.target);
    const sunNear=new T.DirectionalLight(0x000000,1);sunNear.castShadow=true;sunNear.shadow.mapSize.set(SHADOW,SHADOW);scene.add(sunNear,sunNear.target);
    const shine=new T.DirectionalLight(0x86a9d8,.35);shine.position.set(0,-1,.7);scene.add(shine);
    const key=new T.DirectionalLight(0xf2f5ff,1.7);key.position.set(.35,1,.2);scene.add(key);

    const make=(g,cast)=>Object.entries(g).map(([k,geo])=>{const m=new T.Mesh(geo,M[k]);m.castShadow=cast&&!/led|glass/.test(k);m.receiveShadow=true;scene.add(m);return m;});
    const hero=make(buildSat(true),true);
    /* the casings: closed everywhere but over the four near trays, which fly in and dock once */
    const lids=[];SLOTS.forEach((z,i)=>[1,-1].forEach(s=>lids.push({z,s,open:s===1&&i>=4?i-3:0})));
    const lm=Object.entries(lidGeos()).map(([k,g])=>{const m=new T.InstancedMesh(g,M[k],lids.length);m.castShadow=!/led/.test(k);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;});
    const mat=new T.Matrix4(),mr=new T.Matrix4().makeRotationY(Math.PI),D0=D+20.4;let lastPull='';
    function dock(t){let key='';const pull=lids.map(l=>{if(!l.open)return 0;const a=D0+(l.open-1)*.35,u=Math.max(0,Math.min(1,(t-a)/2.1)),e=1-Math.pow(1-u,3);const v=(1-e)*(3.1+l.open*.12);key+=v.toFixed(3)+',';return v;});
      if(key===lastPull)return false;lastPull=key;lids.forEach((l,i)=>{mat.makeTranslation(HX+.02+pull[i],1.12,l.s*l.z);if(l.s<0)mat.premultiply(mr);lm.forEach(m=>m.setMatrixAt(i,mat));});lm.forEach(m=>m.instanceMatrix.needsUpdate=true);return true;}
    dock(0);

    /* the string: every neighbour is the same machine, on the same orbit */
    const ks=[];for(let k=-13;k<=14;k++)if(k)ks.push(k);const onOrbit=k=>{const a=k*SP/(RE+ALT);return new T.Vector3(Math.sin(a)*(RE+ALT),CY+Math.cos(a)*(RE+ALT),0);};
    const lite=Object.entries(buildSat(false)).map(([k,g])=>{const m=new T.InstancedMesh(g,M[k],ks.length);ks.forEach((n,i)=>{const p=onOrbit(n);mat.makeRotationZ(-n*SP/(RE+ALT)).setPosition(p);m.setMatrixAt(i,mat);});m.frustumCulled=false;scene.add(m);return m;});

    /* laser links, aperture to aperture: a hard core, a soft sheath, bursts of traffic in both directions */
    const links=[];
    for(let k=-13;k<14;k++)for(const s of [-1,1]){const zt=s*(HL/2+.62),A=onOrbit(k).add(new T.Vector3(HX+.42,1.78,zt)),B=onOrbit(k+1).add(new T.Vector3(-HX-.42,1.78,zt));
      links.push([A,B,(k*7.31+s*3.7+200)%1,s]);}
    {links.push([new T.Vector3(HX,.30,-(HL/2+.62)),new T.Vector3(...over(9,300,0)),.37,1]);}   /* and one down to the ground */
    const SG=40,bp=[],bb=[],ba=[];links.forEach(([A,B,h,s])=>{for(let i=0;i<SG;i++)for(const [e,sd] of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){bp.push(A.x,A.y,A.z);bb.push(B.x,B.y,B.z);ba.push((i+e)/SG,sd,h,s);}});
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(bp,3));bg.setAttribute('b',new T.Float32BufferAttribute(bb,3));bg.setAttribute('q',new T.Float32BufferAttribute(ba,4));
    const beamU={t:{value:0},res:{value:new T.Vector2(1,1)},a:{value:0}};
    const beams=new T.Mesh(bg,new T.ShaderMaterial({uniforms:beamU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:`attribute vec3 b; attribute vec4 q; uniform vec2 res; varying vec4 vQ; varying float vL,vW,vD,vS; void main(){
        vec4 A=modelViewMatrix*vec4(position,1.),B=modelViewMatrix*vec4(b,1.); float n=-.02; vL=distance(position,b); float a0=0.,a1=1.;
        if(A.z>n){ a0=(n-A.z)/(B.z-A.z); A=mix(A,B,a0); } if(B.z>n){ a1=(n-A.z)/(B.z-A.z); B=mix(A,B,a1); }
        vec3 ab=B.xyz-A.xyz; float L=length(ab); vec3 ax=ab/L; float c=clamp(-dot(A.xyz,ax),0.,L),h=max(length(A.xyz+ax*c),.25); float s0=asinh(-c/h),s1=asinh((L-c)/h); float u=clamp((c+h*sinh(mix(s0,s1,q.x)))/L,0.,1.); if(q.x<=0.)u=0.; if(q.x>=1.)u=1.;
        vec4 V=mix(A,B,u); vec3 sd=normalize(cross(ax,V.xyz)+vec3(1e-6)); vD=-V.z;
        float pxw=-V.z*2./(projectionMatrix[1][1]*res.y); float r=max(.036,pxw*2.6), core=max(.008,pxw*.85); vS=core/r; vW=mix(.16,1.,clamp(.008/core,0.,1.)); V.xyz+=sd*q.y*r; vQ=q; vQ.x=mix(a0,a1,u); gl_Position=projectionMatrix*V; gl_Position.z=max(gl_Position.z,-gl_Position.w*.9999); }`,
      fragmentShader:`uniform float t,a; varying vec4 vQ; varying float vL,vW,vD,vS; float g(float x,float s){ return exp(-x*x/(s*s)); }
        void main(){ float y=vQ.y; float core=g(y,vS),sh=g(y,.55)*.16*(1.-smoothstep(.2,.32,vS)); float x=vQ.x*vL, tr=0.;
          for(int i=0;i<3;i++){ float f=float(i); float per=2.6+1.7*fract(vQ.z*7.+f*.37), ph=fract(t/per+vQ.z*3.1+f*.41); float d=(vQ.w>0.?ph:1.-ph)*(vL+90.)-45.; tr+=g(x-d,9.+5.*f); }
          float I=(.30+2.4*min(tr,1.6))*(core+sh); vec3 c=mix(vec3(.30,.72,1.),vec3(.86,.95,1.),core*.8); gl_FragColor=vec4(c*I*a*vW,1.); }`}));
    beams.frustumCulled=false;beams.renderOrder=5;scene.add(beams);

    /* from far off each machine is a glint of sun on glass: the same light, before there are pixels to show it */
    /* light at every aperture: what the detector on the far side sees */
    const ap=[];for(let k=-13;k<=14;k++)for(const s of [-1,1])for(const x of [-1,1])ap.push(...onOrbit(k).add(new T.Vector3(x*(HX+.62),1.78,s*(HL/2+.62))).toArray());
    const ag=new T.BufferGeometry();ag.setAttribute('position',new T.Float32BufferAttribute(ap,3));const apU={res:beamU.res,a:beamU.a,t:beamU.t,dpr:{value:1}};
    const aps=new T.Points(ag,new T.ShaderMaterial({uniforms:apU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'uniform vec2 res; uniform float t,dpr; varying float v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float w=.42*projectionMatrix[1][1]*res.y*.5/max(-p.z,.01); p.z+=min(.18,-p.z*.05); gl_Position=projectionMatrix*p; gl_PointSize=clamp(w*2.,4.*dpr,420.); v=min(1.,w/(3.*dpr))*.6+.10; v*=.8+.2*sin(t*2.1+position.x*.31+position.z); }',
      fragmentShader:'uniform float a; varying float v; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); float g=exp(-r*r*70.)*7.+exp(-r*7.)*.8*(1.-smoothstep(.7,1.,r)); gl_FragColor=vec4(mix(vec3(.35,.75,1.),vec3(1.),exp(-r*r*60.))*g*v*a,1.); }'}));aps.frustumCulled=false;aps.renderOrder=6;scene.add(aps);
    const all=[0,...ks],gp=new Float32Array(all.length*3);all.forEach((k,i)=>gp.set(onOrbit(k).toArray(),i*3));const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(gp,3));
    const glU={dpr:{value:1},t:{value:0}};const glints=new T.Points(gg,new T.ShaderMaterial({uniforms:glU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'uniform float dpr,t; varying float v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float d=length(p.xyz); gl_PointSize=5.*dpr; v=smoothstep(900.,5000.,d)*(1.-smoothstep(2.5e5,9e5,d))*(1.+.35*sin(t*1.3+position.x*.01)); }',
      fragmentShader:'varying float v; void main(){ vec2 q=gl_PointCoord*2.-1.; gl_FragColor=vec4(vec3(1.,.95,.86)*v*5.*exp(-dot(q,q)*5.),1.); }'}));glints.frustumCulled=false;scene.add(glints);

    const ai=sky.track([{inc:97.5,alt:ALT,planes:34,spread:34,per:640}],0x9fe6ff,1.,1.05);
    const sl=sky.track([{inc:53,alt:550000,planes:44,per:470},{inc:43,alt:520000,planes:22,per:440},{inc:70,alt:570000,planes:14,per:440}],0x8b96a8,.92,.37);
    const sz=new T.Vector2(),v=new T.Vector3();
    return {scene,sky:sky.scene,sun,sunNear,sunDir:SUN,moving:false,ready:sky.ready,
      near(p){let m=1e9;const k0=Math.round(p.x/SP);for(let k=k0-1;k<=k0+1;k++){const x=Math.max(0,Math.abs(p.x-k*SP)-37.2),y=Math.max(0,Math.abs(p.y)-15.2),z=Math.max(0,Math.abs(p.z)-6.6);m=Math.min(m,Math.hypot(x,y,z));}
        return Math.max(.12,Math.min(2000,m*.5));},
      sunVis(p){const y=(p.y-CY)/RE,x=p.x/RE,z=p.z/RE,b=x*SUN.x+y*SUN.y+z*SUN.z,r=Math.sqrt(x*x+y*y+z*z-b*b);return b>0?1:sm((r-1.0008)/.010);},
      far(p){return Math.max(20000,p.length()*3);},
      update(t,s,u,e,cam){renderer.getDrawingBufferSize(sz);const dpr=renderer.getPixelRatio(),d=cam.position.length();
                sky.update(t,cam,sz.x,sz.y,dpr);this.moving=dock(t);scene.visible=d<1.2e6;
        beamU.t.value=t;beamU.res.value.copy(sz);beamU.a.value=sm((t-(D+4.6))/2)*(1-sm((d-9000)/40000));apU.dpr.value=dpr;glU.t.value=t;glU.dpr.value=dpr;
        const o=sm((t-(D+57.4))/3);sky.U.dim.value=o;ai.set(o,t*.012);sl.set(o,t*.012);
        sky.starK.value=.10+.10*o;},
      dispose(){env.dispose();sky.noise.dispose();}};
  }
});
