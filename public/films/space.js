/* ============================================================
   ORBITAL COMPUTE — one unbroken flight.
   Low over the night side, up through sunrise, down the string of
   satellites, along the racks, the wings and the radiator, then out
   until the whole planet is in frame.
   World metres: X along the string (north), Y up, Z to the sun.
   ============================================================ */
import * as T from 'three';
import {makeSky,envMap,RE} from './earth.js';
import {buildSat,materials,lidGeos,SLOTS,WL,WH,GAP,RH,RD,HX,HL} from './satellite.js';

const ALT=930000, SUN=new T.Vector3(.22,.30,1).normalize(), SUN_E=5.2, SP=520, CY=-(RE+ALT);
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export const H=24;                                   /* the sunrise: the music's first tutti lands here */

/* over the ground: deg back from the satellite toward night, km to the side, km up */
const over=(back,side,km)=>{const a=back*Math.PI/180,b=side*1000/RE,r=RE+km*1000;return [r*Math.sin(b),CY+r*Math.cos(b)*Math.cos(a),-r*Math.cos(b)*Math.sin(a)];};
const O=[0,0,0], C=[0,CY,0], pole=new T.Vector3(Math.cos(Math.PI/6),.5,0);
const planet=(D,shift)=>{const d=new T.Vector3(-.5,.866,0).addScaledVector(pole,.20).addScaledVector(new T.Vector3(0,0,1),-.20).normalize(),r=new T.Vector3().crossVectors(d.clone().negate(),pole).normalize();
  const q=new T.Vector3(0,CY,0).addScaledVector(r,shift*RE);return {q:q.toArray(),p:q.clone().addScaledVector(d,D*RE).toArray()};};
const P1=planet(5.7,-.62),P2=planet(5.9,1.05),P3=planet(6.2,1.10),up=pole.toArray(),Z=[0,0,1],Y=[0,1,0];

/* a pose over the ground, looking toward the satellite, with the horizon a chosen angle below the middle of the frame */
const skim=(back,side,km,limb)=>{const p=over(back,side,km),P=new T.Vector3(...p),u=P.clone().sub(new T.Vector3(...C)),r=u.length();u.normalize();
  const el=Math.asin(P.clone().negate().normalize().dot(u)),dip=Math.acos(Math.min(1,RE/r));return {p,q:O,pitch:-dip+limb*Math.PI/180-el};};

const flight=[
  /* night */
  {t:0,      ...skim(55,-420,205,3),  fov:46, exp:6.5, roll:.10, bloom:.06, sway:1.6},
  {t:9,      ...skim(49,-120,215,5),  exp:6.5, roll:-.10},
  {t:17,     ...skim(42.5,180,250,6), exp:6, roll:-.05},
  {t:H,      ...skim(36.4,60,330,6),  exp:4, roll:.03},
  /* the sun is up; hold it, then dive for the string */
  {t:H+4,    ...skim(31,0,440,4),     exp:1.5, roll:.02},
  {t:H+8,    p:[160000,130000,-330000], q:O, pitch:-.08, fov:50, exp:1.1, roll:.08},
  {t:H+11.5, p:[1500,430,-520],   q:O, pitch:-.10, fov:52, exp:1, roll:.16, bloom:.05},
  {t:H+14.5, p:[556,40,-44],      q:[60,-12,0], pitch:-.02, fov:54, roll:-.12, focus:60},
  {t:H+18.5, p:[176,62,40],       q:O, pitch:0, fov:42, roll:-.10, exp:1},
  /* the satellite */
  {t:H+23,   p:[72,33,40],        q:O, fov:40, roll:0, ao:1.2, aoK:.7, sway:1},
  {t:H+28.5, p:[52,27,50],         q:[0,0,0], fov:40, ao:1.2},
  /* compute */
  {t:H+33.5, p:[10.6,7.2,14],     q:[2,1.4,2.6], fov:38, ao:.5, aper:.05, roll:.06, exp:1.12},
  {t:H+37.5, p:[5.0,3.4,5.4],     q:[2.1,1.15,2.5], fov:36, ao:.28, aoK:.9, aper:.16, roll:.02, exp:1.25},
  {t:H+42,   p:[3.35,2.30,3.1],   q:[1.72,1.08,1.50], fov:34, ao:.2, aper:.24, focus:2.4, sway:.6, exp:1.35},
  {t:H+46,   p:[3.05,2.12,1.62],  q:[1.60,1.08,.45], fov:34, ao:.2, aper:.24, focus:2.1},
  {t:H+51,   p:[7.2,5.2,7.8],     q:[2.8,1.3,1.4], fov:40, ao:.4, aper:.05, focus:8.4, exp:1.1, sway:1},
  /* solar: the wing becomes the ground */
  {t:H+55,   p:[12.5,3.0,6.4],    q:[21,1.5,1.0], up:Z, fov:50, ao:.4, aper:.0, roll:.10, focus:10, sway:1.5},
  {t:H+59,   p:[22,-3.4,2.7],     q:[33,-1.2,.7], up:Z, fov:54, ao:.3, roll:-.08},
  {t:H+62.5, p:[33.5,-5.0,3.4],   q:[42,1.0,.4], up:Z, fov:54, roll:-.14, exp:1},
  {t:H+66.5, p:[45,14,20],        q:[12,1,0], up:[0,.8,.6], fov:46, ao:.8, roll:-.18},
  /* the radiator */
  {t:H+70.5, p:[23,21,12],        q:[0,2,-.5], up:Y, fov:42, ao:.6, roll:.05, sway:1},
  {t:H+75,   p:[10.5,15.6,5.6],   q:[0,8.5,-1.2], up:Y, fov:42, ao:.4},
  {t:H+78.5, p:[9.2,9.5,10.8],    q:[1.6,2.4,4.4], up:Y, fov:42, ao:.4, roll:.05, focus:12},
  /* the links: up to the aperture, then out along the beam to the next machine */
  {t:H+82.5, p:[4.35,2.35,7.55],  q:[2.45,1.74,6.05], up:Y, fov:38, ao:.2, aoK:.9, aper:.10, focus:2.3, roll:0, sway:.6},
  {t:H+85,   p:[3.15,2.42,8.15],  q:[2.75,1.76,6.10], up:Y, fov:40, focus:2.2},
  {t:H+87.3, p:[1.75,2.42,7.35],  q:[5.2,1.70,6.12], up:Y, pitch:0, fov:46, aper:.05, focus:3},
  {t:H+90,   p:[96,6.2,10.5],     q:[176,1.0,5.5], up:Y, pitch:-.13, fov:56, aper:0, focus:80, roll:.10, sway:1.4},
  {t:H+94,   p:[405,44,46],       q:[520,-4,0], up:Y, pitch:-.03, fov:52, ao:.8, roll:-.12, focus:130},
  /* the constellation */
  {t:H+99,   p:[1150,430,430],    q:[330,0,0], up:Y, pitch:0, fov:42, ao:0, roll:.04, sway:1},
  {t:H+104,  p:[2050,1080,840],   q:[200,-20,0], up:Y, fov:42, roll:0},
  /* the planet */
  {t:H+110,  p:[300000,900000,-60000], q:O, up:[.2,.9,0], fov:38, exp:1.05, sway:.5},
  {t:H+116,  p:P1.p, q:P1.q, up, fov:26, exp:1.25, sway:.3},
  {t:H+122,  p:planet(5.5,-.62).p, q:P1.q, up, fov:26, exp:1.3},
  {t:H+127,  p:P2.p, q:P2.q, up, fov:26},
  {t:H+138,  p:P3.p, q:P3.q, up, fov:26}
];

const SPAN={a:[-(GAP+WL),-WH/2-1.4,.4],b:[GAP+WL,-WH/2-1.4,.4],l:'75 m · 246 ft',side:1}, TALL={a:[0,-RH/2,RD/2+1.1],b:[0,RH/2,RD/2+1.1],l:'30 m · 98 ft',side:-1,f:.86,off:58};
const shots=[
  {id:'night', dur:H, cap:{t:'Enter the world of orbital compute',big:1,at:'cc',in:4,out:H-13}, fadeIn:3},
  {id:'dawn',  dur:19},
  {id:'sat',   dur:12, cap:{t:'AI satellite',in:1.6}, dims:[{...SPAN,in:3},{...TALL,in:4}]},
  {id:'rack',  dur:21.5, cap:{t:'Compute',d:'NVIDIA Vera Rubin NVL72.',in:1}},
  {id:'wings', dur:14.5, cap:{t:'High-efficiency solar arrays',in:1.6}},
  {id:'sheet', dur:12, cap:{t:'Deployable liquid radiator',d:'Rejects heat into the vacuum of space.',in:1.5}},
  {id:'laser', dur:17, cap:{t:'Laser connectivity',d:'High-speed laser links interconnect satellites and beam AI results back to Earth.',in:1.6}},
  {id:'string',dur:10, cap:{t:'Data center constellation',d:'Satellites fly in tight formation, pooling their compute into one AI workload.',rows:[['Cluster','~10 satellites'],['Between them','~10 Tb/s'],['Backhaul','Laser links']],in:1.2}},
  {id:'orbits',dur:18, cap:{t:'Sun-synchronous orbits',d:'Half the fleet in dawn-dusk orbits: always in sunlight, steady power. The rest in lower shells to load-balance.',rows:[['AI constellation','Sun-synchronous, dawn-dusk','#9fe6ff'],['Starlink','Mid-inclination shells, lower','#8b96a8']],in:7}},
  {id:'gw',    dur:14, cap:{at:'cr',sum:[['40','AI satellites / launch'],['125 KW','/ satellite'],['5 MW','/ launch'],['1 GW','200 launches · 8,000 satellites']],in:1.6,step:1.3}, fadeOut:2.6}
];

export default base=>({
  name:'Orbital compute', shots, flight, exposure:1.5, bloom:.05, sat:1.16, near:.1, far:40000, skyNear:.001, skyFar:1000,
  poster:7.5,
  music:{src:base+'films/space.mp3',narrated:base+'films/space-narrated.mp3',gain:.85,fadeOut:.6},
  shadow:[0,0,0,40], shadowNear:[2.3,1,.4,7.6], lens:1.5,
  chapters:[{n:'Approach',at:'night'},{n:'Satellite',at:'sat'},{n:'Compute',at:'rack'},{n:'Solar',at:'wings'},{n:'Radiator',at:'sheet'},{n:'Laser links',at:'laser'},{n:'Constellation',at:'string'},{n:'Orbits',at:'orbits'},{n:'One gigawatt',at:'gw'}],
  build({renderer}){
    const scene=new T.Scene(),M=materials(),sky=makeSky({renderer,base,sunDir:SUN,sunE:SUN_E,lat:30,lon:56,az:25,altitude:ALT});
    const env=envMap(renderer,SUN,ALT);scene.environment=env;scene.environmentIntensity=1;
    const sun=new T.DirectionalLight(0xfffaf2,SUN_E);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);scene.add(sun,sun.target);
    const sunNear=new T.DirectionalLight(0x000000,1);sunNear.castShadow=true;sunNear.shadow.mapSize.set(4096,4096);scene.add(sunNear,sunNear.target);
    const shine=new T.DirectionalLight(0x86a9d8,.35);shine.position.set(0,-1,.7);scene.add(shine);
    const key=new T.DirectionalLight(0xf2f5ff,1.7);key.position.set(.35,1,.2);scene.add(key);

    const make=(g,cast)=>Object.entries(g).map(([k,geo])=>{const m=new T.Mesh(geo,M[k]);m.castShadow=cast&&!/led|glass/.test(k);m.receiveShadow=true;scene.add(m);return m;});
    const hero=make(buildSat(true),true);
    /* the casings: closed everywhere but over the four near trays, which fly in and dock once */
    const lids=[];SLOTS.forEach((z,i)=>[1,-1].forEach(s=>lids.push({z,s,open:s===1&&i>=4?i-3:0})));
    const lm=Object.entries(lidGeos()).map(([k,g])=>{const m=new T.InstancedMesh(g,M[k],lids.length);m.castShadow=!/led/.test(k);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;});
    const mat=new T.Matrix4(),mr=new T.Matrix4().makeRotationY(Math.PI),D0=H+45.2;let lastPull='';
    function dock(t){let key='';const pull=lids.map(l=>{if(!l.open)return 0;const a=D0+(l.open-1)*.55,u=Math.max(0,Math.min(1,(t-a)/3.4)),e=1-Math.pow(1-u,3);const v=(1-e)*(3.1+l.open*.12);key+=v.toFixed(3)+',';return v;});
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
        beamU.t.value=t;beamU.res.value.copy(sz);beamU.a.value=sm((t-(H+9))/4)*(1-sm((d-9000)/40000));apU.dpr.value=dpr;glU.t.value=t;glU.dpr.value=dpr;
        const o=sm((t-(H+110))/5);sky.U.dim.value=o;ai.set(o,t*.012);sl.set(o,t*.012);
        sky.starK.value=.10+.26*(1-sm((t-H+3)/6))+.10*o;},
      dispose(){env.dispose();sky.noise.dispose();}};
  }
});
