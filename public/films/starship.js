/* Starship in orbit, nose up, letting go of its load: folded satellites out of a slot under the nose, twenty drawn for a load of forty.
   Metres; the ship stands on Y with its middle at the origin, the slot faces +Z, the tiles face away. Shape and slot are
   illustrative; the diameter (9 m) and the height (52 m) are the ship's own. */
import * as T from 'three';
import {Bag,canvas} from './satellite.js';

const R=4.5, Y0=-26, SLOT=9.2, SH=.95, HALF=.86;        /* hull radius, foot of the hull, the slot's height above the middle, its opening, its half angle */
const STEP=.62, OUT=25;                                 /* the stack's pitch, and how fast a satellite leaves (m per second of film) */
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;

function skins(){
  /* rolled steel: a weld every ring, stringer marks between, each plate its own shade */
  const steel=canvas(2048,2048,(x,w,h)=>{x.fillStyle='#b4b7ba';x.fillRect(0,0,w,h);const n=22,r=h/n;
    for(let j=0;j<n;j++){let a=rnd()*200;while(a<w+200){const l=260+rnd()*340,v=rnd();x.fillStyle=v>.5?'rgba(255,255,255,'+(v*.13).toFixed(3)+')':'rgba(30,34,42,'+((1-v)*.13).toFixed(3)+')';x.fillRect(a-200,j*r,l,r);a+=l;}
      for(let k=0;k<90;k++){x.fillStyle='rgba(40,44,52,.10)';x.fillRect(k*w/90,j*r+r*.12,1.5,r*.76);}
      x.fillStyle='rgba(28,31,38,.55)';x.fillRect(0,j*r-1.5,w,3);x.fillStyle='rgba(255,255,255,.30)';x.fillRect(0,j*r+2,w,1.5);}
    for(let i=0;i<420;i++){x.fillStyle='rgba(60,52,44,'+(.02+rnd()*.05).toFixed(3)+')';x.fillRect(rnd()*w,rnd()*h,2+rnd()*5,40+rnd()*240);}});
  const rough=canvas(1024,1024,(x,w,h)=>{x.fillStyle='rgb(0,96,0)';x.fillRect(0,0,w,h);for(let i=0;i<1900;i++){x.fillStyle='rgba(0,'+(rnd()>.5?170:50)+',0,'+(.04+rnd()*.12).toFixed(2)+')';x.fillRect(rnd()*w-80,rnd()*h,60+rnd()*300,1+rnd()*2);}},{data:true});
  /* hexagonal tiles, no two quite the same black */
  const tile=canvas(1024,1024,(x,w,h)=>{x.fillStyle='#050608';x.fillRect(0,0,w,h);const q=w/24,v=q*.866;for(let j=-1;j<h/v+1;j++)for(let i=-1;i<25;i++){const cx=(i+(j&1?.5:0))*q,cy=j*v,c=15+rnd()*11|0;x.fillStyle='rgb('+c+','+(c+1)+','+(c+4)+')';x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;x.lineTo(cx+Math.cos(a)*q*.53,cy+Math.sin(a)*q*.53);}x.fill();}},{rep:[3,9]});
  const S=(c,r,m,o)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,vertexColors:true,...o});
  return {hull:S(0xffffff,.72,.92,{map:steel,roughnessMap:rough,side:T.DoubleSide}),flap:S(0x7d8186,.95,.8,{map:steel,roughnessMap:rough,envMapIntensity:.6}),tile:S(0xffffff,.62,.08,{map:tile}),inside:S(0x24272d,.7,.5,{side:T.DoubleSide}),bell:S(0x8d8580,.34,.95,{side:T.DoubleSide}),throat:S(0x14110f,.6,.4)};
}

/* the outline: a skirt, a straight barrel, an ogive */
const wide=y=>{const n=10.5;if(y<n)return R;const u=(y-n)/(26-n);return R*Math.pow(Math.max(0,1-Math.pow(u,2.15)),.72);};
const wall=(a,b,n,from=0,len=Math.PI*2,out=0)=>{const p=[];for(let i=0;i<=n;i++){const y=a+(b-a)*i/n;p.push(new T.Vector2(Math.max(.001,wide(y)+out),y));}const g=new T.LatheGeometry(p,Math.max(8,Math.round(128*len/6.283)),from,len);
  const uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(from+uv.getX(i)*len)/6.283,(q.getY(i)-Y0)/52);return g;};

export function makeStarship(M){
  const g=new T.Group(),K={...M,...skins()},B=new Bag();
  /* the hull in three bands, the middle one open at the slot (the lathe starts at +Z) */
  B.add('hull',wall(Y0,SLOT-SH/2,30));B.add('hull',wall(SLOT-SH/2,SLOT+SH/2,1,HALF,Math.PI*2-2*HALF));B.add('hull',wall(SLOT+SH/2,26,64));
  B.add('tile',wall(Y0+.4,25.6,90,Math.PI*.52,Math.PI*.96,.045));
  /* the lips of the slot, the guides inside it, a dark bay behind */
  const arc=(y,r,t)=>{const p=[];for(let i=0;i<=30;i++){const a=-HALF+2*HALF*i/30;p.push([Math.sin(a)*r,y,Math.cos(a)*r]);}B.pipe('steel',p,t,60,8);};
  [-1,1].forEach(k=>{arc(SLOT+k*(SH/2+.02),R+.03,.075);B.box('steel',.16,SH+.2,.22,k*Math.sin(HALF)*(R+.02),SLOT,Math.cos(HALF)*(R+.02),.04);});
  B.add('inside',new T.CylinderGeometry(4.2,4.2,15.4,64,1,true),0,2.2,0);[-5.5,9.88].forEach(y=>B.add('inside',new T.CylinderGeometry(4.2,4.2,.08,64),0,y,0));
  [-1,1].forEach(k=>{B.box('steel',.22,13,.30,k*3.62,3.1,1.2,.03);B.box('steel',.22,13,.30,k*3.62,3.1,-1.2,.03);B.box('steel',.14,.10,4.6,k*3.55,SLOT-.32,1.7,.02);});
  B.box('ledB',5.6,.03,.05,0,9.78,2.7);
  /* flaps: two aft, two forward, thin wedges on a hinge fairing, tiled behind */
  const flap=(pts,x,y,k)=>{const S=new T.Shape();pts.forEach(([a,b],i)=>i?S.lineTo(a*k,b):S.moveTo(a*k,b));S.closePath();[['flap',.0,.20],['tile',-.13,.13]].forEach(([m,z,d])=>{const e=new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:m==='flap',bevelSize:.05,bevelThickness:.05,bevelSegments:2});e.attributes.uv.array.forEach((v,i,a)=>a[i]=v*.05);B.add(m,e,x*k,y,-.9+z,0,k*.20,0);});};
  [-1,1].forEach(k=>{flap([[0,0],[4.0,.5],[4.3,2.2],[2.1,9.6],[0,11]],R-.25,Y0+1.2,k);flap([[0,0],[2.5,.5],[2.7,1.6],[1.1,5.4],[0,6]],wide(16)-.55,14.6,k);
    B.pipe('steel',[[k*(R+.02),Y0+1,-.8],[k*(R+.02),Y0+6.5,-.8],[k*(R+.02),Y0+12.4,-.8]],.42,30,18);B.pipe('steel',[[k*(wide(14.4)+.0),14.4,-.8],[k*(wide(17.6)-.05),17.6,-.8],[k*(wide(20.8)-.1),20.8,-.8]],.27,24,16);});
  /* six engines: three wide bells for vacuum, three short ones between */
  const bell=(r0,r1,h)=>{const p=[];for(let i=0;i<=18;i++){const u=i/18;p.push(new T.Vector2(r0+(r1-r0)*Math.pow(u,.55),-h*u));}return new T.LatheGeometry(p,48);};
  for(let i=0;i<6;i++){const v=i%2===0,a=i*Math.PI/3+.5,r=v?2.75:1.25,x=Math.cos(a)*r,z=Math.sin(a)*r;B.add('bell',bell(.28,v?1.18:.64,v?2.5:1.5),x,Y0+(v?1.7:1.0),z);B.add('throat',new T.CylinderGeometry(.27,.27,.1,24),x,Y0+(v?1.7:1.0),z);}
  B.add('inside',new T.CylinderGeometry(4.4,4.4,.1,64),0,Y0+2.2,0);
  Object.entries(B.geos()).forEach(([k,q])=>{const m=new T.Mesh(q,K[k]);m.castShadow=!/led/.test(k);m.receiveShadow=true;g.add(m);});

  /* one satellite, folded flat: the wings doubled over the bus, the radiator pleated under it */
  const panel=M.cell.clone();panel.envMapIntensity=.22;panel.clearcoat=.25;panel.color.set(0x9fb4e6);K.panel=panel;const F=new Bag();F.box('dark',6.5,.10,2.7,0,0,0,.02);[-1,1].forEach(k=>F.box('frame',6.6,.20,.09,0,.01,k*1.36,.02));[-1,1].forEach(k=>F.box('frame',.09,.20,2.7,k*3.28,.01,0,.02));
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)F.add('panel',new T.PlaneGeometry(1.02,1.24),(i-2.5)*1.07,.115,(j-.5)*1.29,-Math.PI/2,0,0,.95+.4*rnd());
  F.add('sheet',new T.PlaneGeometry(6.3,2.5),0,-.075,0,Math.PI/2);for(let i=0;i<7;i++)F.box('steel',.05,.04,2.5,(i-3)*.95,-.085,0);
  [-1,1].forEach(k=>{F.add('nickel',new T.CylinderGeometry(.13,.13,.34,24),k*2.6,.02,1.46,Math.PI/2);F.add('glass',new T.CylinderGeometry(.11,.11,.02,24),k*2.6,.02,1.64,Math.PI/2);F.box('gold',.34,.12,.08,k*.7,.02,1.42,.01);});
  const N=20,load=Object.entries(F.geos()).map(([k,q])=>{const m=new T.InstancedMesh(q,K[k],N);m.receiveShadow=true;m.frustumCulled=false;g.add(m);return m;});
  const jit=[...Array(N)].map(()=>[rnd()-.5,rnd()-.5,rnd()-.5]),m=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion(),p=new T.Vector3(),one=new T.Vector3(1,1,1);
  /* a = seconds since the first release, step = seconds between two, to(i) = where a satellite is bound, in the ship's own
     axes. The stack climbs one place for every one that goes. The first is bound for the foreground, the rest for orbit */
  g.userData.deal=(a,step,to)=>{for(let i=0;i<N;i++){const u=a-i*step;let k=1;
      if(u<0){p.set(0,SLOT-(i-Math.max(0,a/step))*STEP,.35);e.set(0,0,0);}
      else{const j=jit[i],c=Math.max(0,u-.3),v=Math.min(1,u/(i?3.1:1.7)),w=i?v*v*v:v*v*(3-2*v);p.set(j[0]*c,SLOT+j[1]*c*.5,.35+OUT*(u<.2?u*u/.4:u-.1));e.set(j[1]*c*.12,j[0]*c*.14,j[2]*c*.10);p.lerp(to(i),w);k=Math.max(1e-4,Math.min(1,(1-v)/.12));}
      m.compose(p,q.setFromEuler(e),one.setScalar(k));load.forEach(x=>x.setMatrixAt(i,m));}
    load.forEach(x=>x.instanceMatrix.needsUpdate=true);};
  return g;
}

/* one whole satellite that can fold: the wings close like a fan and roll up, the radiator pleats. f: 1 folded, 0 open */
export function makeFolding(geos,M,{WL,GAP,RH}){
  const g=new T.Group(),u={wing:{value:1},roll:{value:1},fin:{value:1}},w=(WL/14).toFixed(4),h=(RH/12).toFixed(4),G=GAP.toFixed(2);
  const head='uniform float wing,roll,fin;\nvec4 fold(vec3 p){ float a=abs(p.x)-'+G+',b=abs(p.y)-2.2; if(a>0.){ float m=mod(a,'+w+'*2.); return vec4(a,'+w+'-abs(m-'+w+'),(m<'+w+'?1.:-1.)*sign(p.x),1.); } if(b>0.&&abs(p.x)<.3){ float m=mod(b,'+h+'*2.); return vec4(b,'+h+'-abs(m-'+h+'),(m<'+h+'?1.:-1.)*sign(p.y),2.); } return vec4(0.); }\n';
  Object.entries(geos).forEach(([k,geo])=>{const m=M[k].clone();if(k==='cell'){m.envMapIntensity=.18;m.clearcoat=.15;m.color.multiplyScalar(1.5);}m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=head+s.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{ vec4 f=fold(position); if(f.w==1.&&position.z<.5){ float t=wing*1.5*f.z,c=cos(t),n=sin(t); objectNormal.xz=vec2(c*objectNormal.x-n*objectNormal.z,n*objectNormal.x+c*objectNormal.z); } if(f.w==2.){ float t=fin*1.5*f.z,c=cos(t),n=sin(t); objectNormal.xy=vec2(c*objectNormal.x-n*objectNormal.y,n*objectNormal.x+c*objectNormal.y); } }')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{ vec4 f=fold(position); if(f.w==1.){ transformed.x=sign(position.x)*('+G+'+f.x*cos(wing*1.5)); if(position.z<.5){ transformed.z+=sin(wing*1.5)*f.y; transformed.y*=mix(1.,.15,roll); } } if(f.w==2.){ transformed.y=sign(position.y)*(2.2+f.x*cos(fin*1.5)); transformed.x+=sin(fin*1.5)*f.y*.8; } }');};
    m.customProgramCacheKey=()=>'fold';const x=new T.Mesh(geo,m);x.frustumCulled=false;g.add(x);});
  const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  g.userData.open=o=>{u.roll.value=1-sm(o/.4);u.wing.value=1-sm((o-.18)/.62);u.fin.value=1-sm((o-.45)/.55);};return g;
}
