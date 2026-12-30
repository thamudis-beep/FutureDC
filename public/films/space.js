/* ============================================================
   ORBITAL COMPUTE — the claim, why now, then one flight.
   Sunrise, footage of Starship coming back, the satellite and its
   parts, the string, the orbits; then a Starship in front of the same
   planet lets go of its load, one opens, the ring fills to a gigawatt,
   and the years follow. 63.5 s of film: 42 s at 1.5x.
   World metres: X along the string (north), Y up, Z to the sun.
   ============================================================ */
import * as T from 'three';
import {makeSky,envMap,RE} from './earth.js';
import {SHADOW,buildSat,materials,lidGeos,SLOTS,WL,WH,GAP,RH,RD,HX,HL} from './satellite.js';
import {makeStarship,makeFolding} from './starship.js';

const ALT=930000, SUN=new T.Vector3(.22,.30,1).normalize(), SUN_E=5.2, SP=520, CY=-(RE+ALT);
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const D=11, L=D+30, W=L+12;                          /* the flight begins; Starship, and the gigawatt it builds; when */
const DEAL=L+1.8, STEP=.25;                          /* the first satellite out, and the beat between two */

/* over the ground: deg back from the satellite toward night, km to the side, km up */
const over=(back,side,km)=>{const a=back*Math.PI/180,b=side*1000/RE,r=RE+km*1000;return [r*Math.sin(b),CY+r*Math.cos(b)*Math.cos(a),-r*Math.cos(b)*Math.sin(a)];};
const O=[0,0,0], C=[0,CY,0], pole=new T.Vector3(Math.cos(Math.PI/6),.5,0);
const back=new T.Vector3(-.5,.866,0).addScaledVector(pole,.20).addScaledVector(new T.Vector3(0,0,1),-.20).normalize(), right=new T.Vector3().crossVectors(back.clone().negate(),pole).normalize(), high=new T.Vector3().crossVectors(back,right);
const planet=(D,shift)=>{  const q=new T.Vector3(0,CY,0).addScaledVector(right,shift*RE);return {q:q.toArray(),p:q.clone().addScaledVector(back,D*RE).toArray()};};
const P1=planet(5.7,-.78),P2=planet(5.6,-.86),up=pole.toArray(),Y=[0,1,0];

/* a pose over the ground, looking toward the satellite, with the horizon a chosen angle below the middle of the frame */
const skim=(back,side,km,limb)=>{const p=over(back,side,km),P=new T.Vector3(...p),u=P.clone().sub(new T.Vector3(...C)),r=u.length();u.normalize();
  const el=Math.asin(P.clone().negate().normalize().dot(u)),dip=Math.acos(Math.min(1,RE/r));return {p,q:O,pitch:-dip+limb*Math.PI/180-el};};

const EYE=back.clone().multiplyScalar(141).addScaledVector(right,43).toArray();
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
  {t:L,      p:P2.p, q:P2.q, up, fov:26, exp:1.3},
  /* Starship: the eye stays beside the ship, in metres, and the planet is moved behind it (see `stage`), so nothing cuts */
  {t:L,      cut:1, p:EYE, q:EYE.map((v,i)=>v-100*back.getComponent(i)), up, fov:26, exp:1.3, ao:1.2, aoK:.7, sway:.3},
  {t:W+10.5, p:EYE, q:EYE.map((v,i)=>v-100*back.getComponent(i)), up, fov:26}
];

const SPAN={a:[-(GAP+WL),-WH/2-1.4,.4],b:[GAP+WL,-WH/2-1.4,.4],l:'75 m · 246 ft',side:1}, TALL={a:[0,-RH/2,RD/2+1.1],b:[0,RH/2,RD/2+1.1],l:'30 m · 98 ft',side:-1,f:.86,off:58};
const shotsAt=base=>[
  {id:'dawn',  dur:5, cap:{t:'Data centers will be built in space',big:1,at:'cc',in:.2,out:4.5}, fadeIn:.7, fadeOut:.35},
  {id:'reuse', dur:6, clip:base+'films/starship.mp4', from:1.5, cap:{t:'Reusable rockets unlock new use cases',in:.3}},
  {id:'sat',   dur:3.7, cap:{t:'AI satellite',in:.4}, dims:[{...SPAN,in:.7},{...TALL,in:.9}], fadeIn:.5},
  {id:'rack',  dur:4.3, cap:{t:'Compute',d:'NVIDIA Vera Rubin NVL72.',in:.2}},
  {id:'wings', dur:2.9, cap:{t:'High-efficiency solar arrays',in:.1}},
  {id:'sheet', dur:2.8, cap:{t:'Deployable liquid radiator',d:'Rejects heat into the vacuum of space.',in:0}},
  {id:'laser', dur:3.5, cap:{t:'Laser connectivity',d:'High-speed laser links interconnect satellites and beam AI results back to Earth.',in:0}, fadeOut:.35},
  {id:'string',dur:5.6, cap:{t:'Data center constellation',d:'Satellites fly in tight formation, pooling their compute into one AI workload.',rows:[['Cluster','~10 satellites'],['Between them','~10 Tb/s'],['Backhaul','Laser links']],in:.4}, fadeIn:.5},
  {id:'orbits',dur:7.2, cap:{t:'Sun-synchronous orbits',d:'Half the fleet in dawn-dusk orbits: always in sunlight, steady power. The rest in lower shells to load-balance.',rows:[['AI constellation','Sun-synchronous, dawn-dusk','#9fe6ff'],['Starlink','Mid-inclination shells, lower','#8b96a8']],in:.5}},
  {id:'launch',dur:W-L, live:1, cap:{at:'cr',grid:{n:40,at:DEAL-L+.2,step:STEP/2},sum:[['40','AI satellites / launch'],['125 KW','/ satellite'],['5 MW','/ launch'],['1 GW','200 launches · 8,000 satellites']],on:[DEAL-L-.4,7.2,8.1,9],in:.9}},
  {id:'when',  dur:10.5, live:1, cap:{at:'when',time:[['2027','Pilot',0],['2028','Scaled production',.5],['2029','',1.5],['2030','',4],['2031','',8]],axis:'Cumulative GWs',goal:'Our estimates',in:.9,step:1}, fadeOut:1.6}
];

export default base=>({
  name:'Orbital compute', cover:'Orbital compute', rate:1.5, shots:shotsAt(base), flight, exposure:1.5, bloom:.05, sat:1.16, near:.1, far:40000, skyNear:.001, skyFar:1000,
  poster:2.3,
  shadow:[0,0,0,40], shadowNear:[2.3,1,.4,7.6], lens:1.5,
  chapters:[{n:'In space',at:'dawn'},{n:'Reusability',at:'reuse'},{n:'Satellite',at:'sat'},{n:'Constellation',at:'string'},{n:'Starship Dispenser',at:'launch'},{n:'Timeline',at:'when'}],
  build({renderer}){
    const scene=new T.Scene(),M=materials(),sky=makeSky({renderer,base,sunDir:SUN,sunE:SUN_E,lat:30,lon:56,az:25,altitude:ALT});
    const env=envMap(renderer,SUN,ALT);scene.environment=env;scene.environmentIntensity=1;
    const sun=new T.DirectionalLight(0xfffaf2,SUN_E);sun.castShadow=true;sun.shadow.mapSize.set(SHADOW,SHADOW);scene.add(sun,sun.target);
    const sunNear=new T.DirectionalLight(0x000000,1);sunNear.castShadow=true;sunNear.shadow.mapSize.set(SHADOW,SHADOW);scene.add(sunNear,sunNear.target);
    const shine=new T.DirectionalLight(0x86a9d8,.35);shine.position.set(0,-1,.7);scene.add(shine);
    const key=new T.DirectionalLight(0xf2f5ff,1.7);key.position.set(.35,1,.2);scene.add(key);

    /* two casts on one stage: the string, and Starship with the one satellite that opens. Only one is ever there */
    const fleet=new T.Group(),ship=makeStarship(M),liteG=buildSat(false),one=makeFolding(liteG,M,{WL,GAP,RH});scene.add(fleet,ship,one);
    /* the ship leans a little and points its slot across the frame, toward us; the open satellite turns its wings to the sun */
    const basis=(o,y,z)=>{const Z=z.clone().normalize(),X=new T.Vector3().crossVectors(y,Z).normalize();o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,new T.Vector3().crossVectors(Z,X),Z));};
    {const y=high.clone().addScaledVector(right,-.15).normalize(),z=right.clone().addScaledVector(back,.42);basis(ship,y,z.addScaledVector(y,-z.dot(y)));}
    basis(one,high.clone().addScaledVector(right,-.12),back.clone().addScaledVector(right,.40).addScaledVector(high,.34));const oneQ=one.quaternion.clone(),turn=new T.Quaternion();
    /* where everything stands, in fractions of the frame, for any shape of window: f = size against the height, x and y from the middle */
    const sky3=new T.Vector3(),eye={position:sky3},goal=new T.Vector3(),mix=(a,b,k)=>a+(b-a)*k;
    function stage(t,cam){const h=Math.tan(cam.fov*Math.PI/360),asp=cam.aspect,tall=asp<1,p=cam.position;
      const globe=(f,x,y)=>{const D=1.155/(f*h);return [D,-x*D*h*asp,-y*D*h];},at=(o,x,y,z)=>o.copy(p).addScaledVector(right,x*z*h*asp).addScaledVector(high,y*z*h).addScaledVector(back,-z);
      const g=tall?[.52*asp,.34,.64]:[Math.min(.54,.33*asp),-.17,.28],A=globe(...g),B=tall?globe(.74*asp,-.12,.46):globe(Math.min(.80,.45*asp),-.45,.02),a=sm((t-L)/1.9),b=sm((t-W+.2)/2.2),v=[5.6,-.86,0].map((q,i)=>mix(mix(q,A[i],a),B[i],b));
      sky3.set(0,CY,0).addScaledVector(right,v[1]*RE).addScaledVector(high,v[2]*RE).addScaledVector(back,v[0]*RE);
      const z=52/((tall?.28:Math.min(.80,.46*asp))*2*h);at(ship.position,(tall?-.62:-.76)-1.1*(1-sm((t-L-.1)/1.7))-1.3*b,tall?.62:.02,z);ship.updateMatrixWorld();
      /* the first one out comes to the foreground and opens */
      const u=t-DEAL,zo=tall?330:230,ox=tall?.28:-.17,oy=tall?.24:-.53;at(one.position,ox,oy,zo);
      if(b>0){at(goal,mix(ox,-.4,b),mix(oy,.1,b),1/mix(1/zo,1/4000,b));one.position.copy(goal);}
      one.userData.open((u-1.5)/3.4);one.scale.setScalar(Math.max(1e-4,sm((u-1.35)/.45)*(.42+.58*sm((u-1.5)/2.4))));one.quaternion.copy(turn.setFromAxisAngle(high,.16*Math.sin((t-DEAL-5)*.16))).multiply(oneQ);
      ship.visible=b<1;one.visible=u>1.3&&b<1;
      ship.userData.deal(u,STEP,i=>{if(i)at(goal,g[1]+.02*((i*7)%5-2),g[2]+g[0]*.75*(((i*11)%19)/9-1),2600);else at(goal,ox,oy,zo);return ship.worldToLocal(goal);});}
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
    const lite=Object.entries(liteG).map(([k,g])=>{const m=new T.InstancedMesh(g,M[k],ks.length);ks.forEach((n,i)=>{const p=onOrbit(n);mat.makeRotationZ(-n*SP/(RE+ALT)).setPosition(p);m.setMatrixAt(i,mat);});m.frustumCulled=false;fleet.add(m);return m;});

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
      near(p,s){if(s.t0>=L-.01)return 5;let m=1e9;const k0=Math.round(p.x/SP);for(let k=k0-1;k<=k0+1;k++){const x=Math.max(0,Math.abs(p.x-k*SP)-37.2),y=Math.max(0,Math.abs(p.y)-15.2),z=Math.max(0,Math.abs(p.z)-6.6);m=Math.min(m,Math.hypot(x,y,z));}
        return Math.max(.12,Math.min(2000,m*.5));},
      sunVis(p){const y=(p.y-CY)/RE,x=p.x/RE,z=p.z/RE,b=x*SUN.x+y*SUN.y+z*SUN.z,r=Math.sqrt(x*x+y*y+z*z-b*b);return b>0?1:sm((r-1.0008)/.010);},
      far(p){return Math.max(20000,p.length()*3);},
      update(t,s,u,e,cam){renderer.getDrawingBufferSize(sz);const dpr=renderer.getPixelRatio(),d=cam.position.length(),on=s.t0>=L-.01;fleet.visible=!on;ship.visible=one.visible=false;
        if(on){stage(t,cam);for(const k of ['fov','matrixWorld','projectionMatrixInverse'])eye[k]=cam[k];}
        sky.update(t,on?eye:cam,sz.x,sz.y,dpr);this.moving=dock(t)||on;scene.visible=d<1.2e6;
        beamU.t.value=t;beamU.res.value.copy(sz);beamU.a.value=1-sm((d-9000)/40000);apU.dpr.value=dpr;glU.t.value=t;glU.dpr.value=dpr;
        /* the band empties as the ship comes in, and fills again as its satellites arrive */
        const o=sm((t-(D+23.3))/2.6);sky.U.dim.value=o;ai.set(o,t*.012,t<L?1:Math.max(1-sm((t-L)/1.3),.05*sm((t-DEAL-2.4)/3)+.95*Math.pow(sm((t-DEAL-3.6)/5.4),1.6)));sl.set(o,t*.012,1);
        sky.starK.value=.10+.10*o;},
      dispose(){env.dispose();sky.noise.dispose();}};
  }
});
