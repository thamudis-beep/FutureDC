/* ============================================================
   ORBITAL COMPUTE — the claim, why now, then one flight.
   Sunrise, footage of Starship coming back, the satellite and its
   parts, the string, the orbits; then a Starship letting go of forty,
   a gigawatt of them, and the dates. 69.5 s of film: 46 s at 1.5x.
   World metres: X along the string (north), Y up, Z to the sun.
   ============================================================ */
import * as T from 'three';
import {makeSky,envMap,RE} from './earth.js';
import {SHADOW,buildSat,materials,lidGeos,SLOTS,WL,WH,GAP,RH,RD,HX,HL} from './satellite.js';
import {makeStarship} from './starship.js';

const ALT=930000, SUN=new T.Vector3(.22,.30,1).normalize(), SUN_E=5.2, SP=520, CY=-(RE+ALT);
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const D=12.5, L=D+30, G=L+8.5, W=G+8;                  /* the flight begins; Starship; the gigawatt; when */
const DEAL=L+.9, STEP=.14;                             /* the first satellite out, and the beat between two */

/* over the ground: deg back from the satellite toward night, km to the side, km up */
const over=(back,side,km)=>{const a=back*Math.PI/180,b=side*1000/RE,r=RE+km*1000;return [r*Math.sin(b),CY+r*Math.cos(b)*Math.cos(a),-r*Math.cos(b)*Math.sin(a)];};
const O=[0,0,0], C=[0,CY,0], pole=new T.Vector3(Math.cos(Math.PI/6),.5,0);
const planet=(D,shift)=>{const d=new T.Vector3(-.5,.866,0).addScaledVector(pole,.20).addScaledVector(new T.Vector3(0,0,1),-.20).normalize(),r=new T.Vector3().crossVectors(d.clone().negate(),pole).normalize();
  const q=new T.Vector3(0,CY,0).addScaledVector(r,shift*RE);return {q:q.toArray(),p:q.clone().addScaledVector(d,D*RE).toArray()};};
const P1=planet(5.7,-.78),P2=planet(5.9,1.05),P3=planet(6.1,1.10),P4=planet(10.8,1.75),P5=planet(11.1,1.8),up=pole.toArray(),Y=[0,1,0];

/* a pose over the ground, looking toward the satellite, with the horizon a chosen angle below the middle of the frame */
const skim=(back,side,km,limb)=>{const p=over(back,side,km),P=new T.Vector3(...p),u=P.clone().sub(new T.Vector3(...C)),r=u.length();u.normalize();
  const el=Math.asin(P.clone().negate().normalize().dot(u)),dip=Math.acos(Math.min(1,RE/r));return {p,q:O,pitch:-dip+limb*Math.PI/180-el};};

const flight=[
  /* sunrise: almost still, under the title */
  {t:0,      ...skim(34,30,380,5),    fov:46, exp:2.2, bloom:.06, sway:.5},
  {t:5,      ...skim(30.6,18,393,4.7), exp:1.6},
  /* the satellite: straight in. From here to the laser the eye keeps to one side and never turns away */
  {t:D,      cut:1, p:[215,80,108], q:O, fov:40, ao:1.2, aoK:.7, sway:.5},
  {t:D+2.2,  p:[96,40,56],        q:O},
  {t:D+3.7,  p:[49,24,35],        q:[.2,0,.2]},
  /* compute */
  {t:D+5.5,  p:[10.6,7.1,11.2],   q:[2,1.4,2.4], fov:38, ao:.5, aper:.05, exp:1.12},
  {t:D+6.6,  p:[5.9,4.1,5.9],     q:[2.0,1.15,2.1], fov:36, ao:.28, aoK:.9, aper:.16, exp:1.3},
  {t:D+7.7,  p:[6.0,4.2,5.8],     q:[2.0,1.1,1.8], ao:.28, aper:.14},
  /* one pull back takes in the wing, then the radiator */
  {t:D+9.7,  p:[30,11.5,25],      q:[14,.8,0], fov:44, ao:.8, aper:0, exp:1},
  {t:D+11.1, p:[32,13,23.5],      q:[13,1.4,0]},
  {t:D+12.6, p:[25,15,17],        q:[3,4.2,0], fov:42},
  {t:D+13.8, p:[17,12.4,12],      q:[.8,4.4,.8], ao:.5},
  /* the links: in to the aperture, and back out along the beam */
  {t:D+15.4, p:[5.3,3.2,8.2],     q:[2.45,1.8,5.8], fov:38, ao:.2, aoK:.9, aper:.10},
  {t:D+16.1, p:[5.4,3.2,8.4],     q:[2.5,1.78,5.7], aper:.10},
  {t:D+17.2, p:[26,10,21],        q:[6,.9,3.2], fov:44, ao:.8, aper:0},
  /* one move from the string of ten to the orbits of thousands */
  {t:D+17.2, cut:1, p:[-170,190,250], q:[470,0,0], up:Y, fov:42, sway:.5},
  {t:D+20.6, p:[-1500,1080,840],  q:[620,-20,0], up:Y, fov:42},
  {t:D+23.8, p:[-420000,800000,60000], q:O, up:[.75,.66,0], fov:38, exp:1.05, sway:.5},
  {t:D+26.9, p:P1.p, q:P1.q, up, fov:26, exp:1.25, sway:.3},
  {t:L,      p:planet(5.6,-.86).p, q:planet(5.6,-.86).q, up, fov:26, exp:1.3},
  /* Starship, letting go */
  {t:L,      cut:1, p:[44,27,62], q:[9,3.5,4], up:Y, fov:40, exp:1.05, ao:1.2, aoK:.8, sway:.4},
  {t:G,      p:[50,24,70],        q:[11,2.5,6], up:Y},
  /* the planet again: the ring fills to a gigawatt, then the dates run under it */
  {t:G,      cut:1, p:P2.p, q:P2.q, up, fov:26, exp:1.3, sway:.3},
  {t:W-.5,   p:P3.p, q:P3.q, up, fov:26, pitch:0},
  {t:W+3,    p:P4.p, q:P4.q, up, fov:26, pitch:-.095},
  {t:W+10.5, p:P5.p, q:P5.q, up, fov:26, pitch:-.095}
];

const SPAN={a:[-(GAP+WL),-WH/2-1.4,.4],b:[GAP+WL,-WH/2-1.4,.4],l:'75 m · 246 ft',side:1}, TALL={a:[0,-RH/2,RD/2+1.1],b:[0,RH/2,RD/2+1.1],l:'30 m · 98 ft',side:-1,f:.86,off:58};
const shotsAt=base=>[
  {id:'dawn',  dur:5, cap:{t:'Data centers will be built in space',big:1,at:'cc',in:.2,out:4.5}, fadeIn:.7, fadeOut:.35},
  {id:'reuse', dur:7.5, clip:base+'films/starship.mp4', cap:{t:'Reusable rockets unlock new use cases',in:.3}},
  {id:'sat',   dur:3.7, cap:{t:'AI satellite',in:.4}, dims:[{...SPAN,in:.7},{...TALL,in:.9}], fadeIn:.5},
  {id:'rack',  dur:4.3, cap:{t:'Compute',d:'NVIDIA Vera Rubin NVL72.',in:.2}},
  {id:'wings', dur:2.9, cap:{t:'High-efficiency solar arrays',in:.1}},
  {id:'sheet', dur:2.8, cap:{t:'Deployable liquid radiator',d:'Rejects heat into the vacuum of space.',in:0}},
  {id:'laser', dur:3.5, cap:{t:'Laser connectivity',d:'High-speed laser links interconnect satellites and beam AI results back to Earth.',in:0}, fadeOut:.35},
  {id:'string',dur:5.6, cap:{t:'Data center constellation',d:'Satellites fly in tight formation, pooling their compute into one AI workload.',rows:[['Cluster','~10 satellites'],['Between them','~10 Tb/s'],['Backhaul','Laser links']],in:.4}, fadeIn:.5},
  {id:'orbits',dur:7.2, cap:{t:'Sun-synchronous orbits',d:'Half the fleet in dawn-dusk orbits: always in sunlight, steady power. The rest in lower shells to load-balance.',rows:[['AI constellation','Sun-synchronous, dawn-dusk','#9fe6ff'],['Starlink','Mid-inclination shells, lower','#8b96a8']],in:.5}, fadeOut:.4},
  {id:'launch',dur:G-L, live:1, slide:[.24,.36,0], cap:{at:'cr',grid:{n:40,l:'AI satellites / launch',at:DEAL-L+.2,step:STEP},in:.5}, fadeIn:.5, fadeOut:.4},
  {id:'gw',    dur:W-G, slide:[.58,.46,-.42], cap:{at:'cr',sum:[['40','AI satellites / launch'],['125 KW','/ satellite'],['5 MW','/ launch'],['1 GW','200 launches · 8,000 satellites']],in:.1,step:1}, fadeIn:.5},
  {id:'when',  dur:10.5, slide:[.58,.46,-.42], cap:{at:'when',time:[['2026','Cleared','FCC approves up to 1 million satellites',0],['2027','Pilot','First launch in Q4',1],['2028','Scaled production','Launches at significant scale',10],['2030','Full scale','Thousands of launches a year',100]],goal:'GW a year: the rates Elon Musk is aiming for',in:.9,step:1.25}, fadeOut:1.6}
];

export default base=>({
  name:'Orbital compute', cover:'Orbital compute', rate:1.5, shots:shotsAt(base), flight, exposure:1.5, bloom:.05, sat:1.16, near:.1, far:40000, skyNear:.001, skyFar:1000,
  poster:2.3,
  shadow:[0,0,0,40], shadowNear:[2.3,1,.4,7.6], lens:1.5,
  chapters:[{n:'In space',at:'dawn'},{n:'Reusability',at:'reuse'},{n:'Satellite',at:'sat'},{n:'Constellation',at:'string'},{n:'Launch',at:'launch'},{n:'One gigawatt',at:'gw'},{n:'Timeline',at:'when'}],
  build({renderer}){
    const scene=new T.Scene(),M=materials(),sky=makeSky({renderer,base,sunDir:SUN,sunE:SUN_E,lat:30,lon:56,az:25,altitude:ALT});
    const env=envMap(renderer,SUN,ALT);scene.environment=env;scene.environmentIntensity=1;
    const sun=new T.DirectionalLight(0xfffaf2,SUN_E);sun.castShadow=true;sun.shadow.mapSize.set(SHADOW,SHADOW);scene.add(sun,sun.target);
    const sunNear=new T.DirectionalLight(0x000000,1);sunNear.castShadow=true;sunNear.shadow.mapSize.set(SHADOW,SHADOW);scene.add(sunNear,sunNear.target);
    const shine=new T.DirectionalLight(0x86a9d8,.35);shine.position.set(0,-1,.7);scene.add(shine);
    const key=new T.DirectionalLight(0xf2f5ff,1.7);key.position.set(.35,1,.2);scene.add(key);

    /* two casts on one stage: the string, and Starship. Only one is ever there */
    const fleet=new T.Group(),ship=makeStarship(M);ship.rotation.set(.12,.14,-.18,'YXZ');ship.position.set(-3,-4,0);ship.visible=false;scene.add(fleet,ship);
    const make=(g,cast)=>Object.entries(g).map(([k,geo])=>{const m=new T.Mesh(geo,M[k]);m.castShadow=cast&&!/led|glass/.test(k);m.receiveShadow=true;fleet.add(m);return m;});
    const hero=make(buildSat(true),true);
    /* the casings: closed everywhere but over the four near trays, which fly in and dock once */
    const lids=[];SLOTS.forEach((z,i)=>[1,-1].forEach(s=>lids.push({z,s,open:s===1&&i>=4?i-3:0})));
    const lm=Object.entries(lidGeos()).map(([k,g])=>{const m=new T.InstancedMesh(g,M[k],lids.length);m.castShadow=!/led/.test(k);m.receiveShadow=true;m.frustumCulled=false;fleet.add(m);return m;});
    const mat=new T.Matrix4(),mr=new T.Matrix4().makeRotationY(Math.PI),D0=D+6;let lastPull='';
    function dock(t){let key='';const pull=lids.map(l=>{if(!l.open)return 0;const a=D0+(l.open-1)*.14,u=Math.max(0,Math.min(1,(t-a)/1.35)),e=1-Math.pow(1-u,3);const v=(1-e)*(3.1+l.open*.12);key+=v.toFixed(3)+',';return v;});
      if(key===lastPull)return false;lastPull=key;lids.forEach((l,i)=>{mat.makeTranslation(HX+.02+pull[i],1.12,l.s*l.z);if(l.s<0)mat.premultiply(mr);lm.forEach(m=>m.setMatrixAt(i,mat));});lm.forEach(m=>m.instanceMatrix.needsUpdate=true);return true;}
    dock(0);

    /* the string: every neighbour is the same machine, on the same orbit */
    const ks=[];for(let k=-13;k<=14;k++)if(k)ks.push(k);const onOrbit=k=>{const a=k*SP/(RE+ALT);return new T.Vector3(Math.sin(a)*(RE+ALT),CY+Math.cos(a)*(RE+ALT),0);};
    const lite=Object.entries(buildSat(false)).map(([k,g])=>{const m=new T.InstancedMesh(g,M[k],ks.length);ks.forEach((n,i)=>{const p=onOrbit(n);mat.makeRotationZ(-n*SP/(RE+ALT)).setPosition(p);m.setMatrixAt(i,mat);});m.frustumCulled=false;fleet.add(m);return m;});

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
    beams.frustumCulled=false;beams.renderOrder=5;fleet.add(beams);

    /* from far off each machine is a glint of sun on glass: the same light, before there are pixels to show it */
    /* light at every aperture: what the detector on the far side sees */
    const ap=[];for(let k=-13;k<=14;k++)for(const s of [-1,1])for(const x of [-1,1])ap.push(...onOrbit(k).add(new T.Vector3(x*(HX+.62),1.78,s*(HL/2+.62))).toArray());
    const ag=new T.BufferGeometry();ag.setAttribute('position',new T.Float32BufferAttribute(ap,3));const apU={res:beamU.res,a:beamU.a,t:beamU.t,dpr:{value:1}};
    const aps=new T.Points(ag,new T.ShaderMaterial({uniforms:apU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'uniform vec2 res; uniform float t,dpr; varying float v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float w=.42*projectionMatrix[1][1]*res.y*.5/max(-p.z,.01); p.z+=min(.18,-p.z*.05); gl_Position=projectionMatrix*p; gl_PointSize=clamp(w*2.,4.*dpr,420.); v=min(1.,w/(3.*dpr))*.6+.10; v*=.8+.2*sin(t*2.1+position.x*.31+position.z); }',
      fragmentShader:'uniform float a; varying float v; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); float g=exp(-r*r*70.)*7.+exp(-r*7.)*.8*(1.-smoothstep(.7,1.,r)); gl_FragColor=vec4(mix(vec3(.35,.75,1.),vec3(1.),exp(-r*r*60.))*g*v*a,1.); }'}));aps.frustumCulled=false;aps.renderOrder=6;fleet.add(aps);
    const all=[0,...ks],gp=new Float32Array(all.length*3);all.forEach((k,i)=>gp.set(onOrbit(k).toArray(),i*3));const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(gp,3));
    const glU={dpr:{value:1},t:{value:0}};const glints=new T.Points(gg,new T.ShaderMaterial({uniforms:glU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'uniform float dpr,t; varying float v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float d=length(p.xyz); gl_PointSize=5.*dpr; v=smoothstep(900.,5000.,d)*(1.-smoothstep(2.5e5,9e5,d))*(1.+.35*sin(t*1.3+position.x*.01)); }',
      fragmentShader:'varying float v; void main(){ vec2 q=gl_PointCoord*2.-1.; gl_FragColor=vec4(vec3(1.,.95,.86)*v*5.*exp(-dot(q,q)*5.),1.); }'}));glints.frustumCulled=false;fleet.add(glints);

    const ai=sky.track([{inc:97.5,alt:ALT,planes:34,spread:34,per:640}],0x9fe6ff,1.,1.05);
    const sl=sky.track([{inc:53,alt:550000,planes:44,per:470},{inc:43,alt:520000,planes:22,per:440},{inc:70,alt:570000,planes:14,per:440}],0x8b96a8,.92,.37);
    const sz=new T.Vector2(),v=new T.Vector3();
    return {scene,sky:sky.scene,sun,sunNear,sunDir:SUN,moving:false,ready:sky.ready,
      near(p,s){if(s.id==='launch')return .5;let m=1e9;const k0=Math.round(p.x/SP);for(let k=k0-1;k<=k0+1;k++){const x=Math.max(0,Math.abs(p.x-k*SP)-37.2),y=Math.max(0,Math.abs(p.y)-15.2),z=Math.max(0,Math.abs(p.z)-6.6);m=Math.min(m,Math.hypot(x,y,z));}
        return Math.max(.12,Math.min(2000,m*.5));},
      sunVis(p){const y=(p.y-CY)/RE,x=p.x/RE,z=p.z/RE,b=x*SUN.x+y*SUN.y+z*SUN.z,r=Math.sqrt(x*x+y*y+z*z-b*b);return b>0?1:sm((r-1.0008)/.010);},
      far(p){return Math.max(20000,p.length()*3);},
      update(t,s,u,e,cam){renderer.getDrawingBufferSize(sz);const dpr=renderer.getPixelRatio(),d=cam.position.length();
                sky.update(t,cam,sz.x,sz.y,dpr);const on=s.id==='launch';ship.visible=on;fleet.visible=!on;if(on)ship.userData.deal(t-DEAL,STEP);this.moving=dock(t);scene.visible=d<1.2e6;
        beamU.t.value=t;beamU.res.value.copy(sz);beamU.a.value=1-sm((d-9000)/40000);apU.dpr.value=dpr;glU.t.value=t;glU.dpr.value=dpr;
        const o=on?0:sm((t-(D+23.3))/2.6);sky.U.dim.value=o;ai.set(o,t*.012,t<G?1:.05+.95*sm((t-G-.8)/5));sl.set(o,t*.012,1);
        sky.starK.value=.10+.10*o;},
      dispose(){env.dispose();sky.noise.dispose();}};
  }
});
