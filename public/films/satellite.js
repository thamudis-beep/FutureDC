/* ============================================================
   THE SATELLITE, in metres. X along the mast, Y the long way of the
   radiator, Z to the sun. 75 m tip to tip, 30 m tall.
   Parts are merged by material: the whole machine is a dozen draws,
   and its neighbours are instances of a lighter build of itself.
   ============================================================ */
import * as T from 'three';
import {RoundedBoxGeometry} from '../vendor/three/RoundedBoxGeometry.js';
import {mergeGeometries} from '../vendor/three/BufferGeometryUtils.js';
export const WL=31,WH=18.5,GAP=6,RH=30,RD=9,HX=2,HL=11;
let seed=5;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* a phone's browser kills a page that holds too much graphics memory: there, and only there, big textures and shadow maps are halved */
export const PHONE=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600, SHADOW=PHONE?2048:4096;
export const canvas=(w,h,fn,o={})=>{const c=document.createElement('canvas'),k=PHONE&&w>=1024&&h>=1024?.5:1,x=c.getContext('2d');c.width=w*k;c.height=h*k;x.scale(k,k);fn(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;if(o.rep)t.repeat.set(...o.rep);t.anisotropy=o.an||8;return t;};

export function materials(){
  const cellDraw=(rough)=>(x,w,h)=>{const n=12,s=w/n;x.fillStyle=rough?'rgb(0,46,0)':'#0a0b0e';x.fillRect(0,0,w,h);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*s+2.2,b=j*s+2.2,q=s-4.4,k=s*.13;x.beginPath();x.moveTo(a+k,b);x.lineTo(a+q-k,b);x.lineTo(a+q,b+k);x.lineTo(a+q,b+q-k);x.lineTo(a+q-k,b+q);x.lineTo(a+k,b+q);x.lineTo(a,b+q-k);x.lineTo(a,b+k);x.closePath();
      const v=R();x.fillStyle=rough?'rgb(0,'+(34+v*14|0)+',0)':'rgb('+(5+v*3|0)+','+(8+v*4|0)+','+(20+v*12|0)+')';x.fill();
      if(!rough){x.fillStyle='rgba(120,130,150,.10)';for(let m=1;m<14;m++)x.fillRect(a+2,b+q*m/14,q-4,.8);x.fillStyle='rgba(170,180,198,.24)';for(let m=1;m<4;m++)x.fillRect(a+q*m/4-1,b+1,2,q-2);}}
    x.strokeStyle=rough?'rgb(0,66,0)':'#363a41';x.lineWidth=6;x.strokeRect(0,0,w,h);};
  const cell=canvas(1024,1024,cellDraw(false)),cellR=canvas(512,512,cellDraw(true),{data:true});
  /* brushed metal: long scratches in roughness only */
  const brush=canvas(512,512,(x,w,h)=>{x.fillStyle='rgb(0,128,0)';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=R();x.fillStyle='rgba(0,'+(v>.5?205:52)+',0,'+(.05+.12*R()).toFixed(2)+')';x.fillRect(R()*w-120,R()*h,80+R()*380,.6+R()*1.1);}},{data:true});
  const sheet=canvas(512,1024,(x,w,h)=>{x.fillStyle='#b9bcbf';x.fillRect(0,0,w,h);for(let j=0;j<18;j++){const y=j*h/18;let g=x.createLinearGradient(0,y,0,y+h/18);g.addColorStop(0,'rgba(0,0,0,.16)');g.addColorStop(.18,'rgba(255,255,255,.22)');g.addColorStop(.42,'rgba(255,255,255,.03)');g.addColorStop(.85,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.17)');x.fillStyle=g;x.fillRect(0,y,w,h/18);}
    for(let i=0;i<60;i++){x.fillStyle='rgba(70,72,78,'+(.02+.05*R()).toFixed(3)+')';x.fillRect(R()*w,R()*h,40+R()*200,6+R()*60);}});
  const sheetB=canvas(8,1024,(x,w,h)=>{for(let j=0;j<h;j++){const u=(j*18/h)%1;const v=Math.round(128+110*Math.exp(-Math.pow((u-.25)/.12,2)));x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(0,j,w,1);}},{data:true});
  const pcb=canvas(1024,512,(x,w,h)=>{x.fillStyle='#0b1411';x.fillRect(0,0,w,h);x.lineWidth=1.4;for(let i=0;i<340;i++){x.strokeStyle='rgba(120,170,140,'+(.06+.16*R()).toFixed(2)+')';let a=R()*w,b=R()*h;x.beginPath();x.moveTo(a,b);for(let k=0;k<4;k++){const l=20+R()*110,d=[[1,0],[0,1],[.7,.7],[.7,-.7]][R()*4|0],s=R()>.5?1:-1;a+=d[0]*l*s;b+=d[1]*l*s;x.lineTo(a,b);}x.stroke();}
    for(let i=0;i<1500;i++){x.fillStyle='rgba(205,180,120,'+(.15+.4*R()).toFixed(2)+')';x.beginPath();x.arc(R()*w,R()*h,1.3,0,7);x.fill();}
    for(let i=0;i<420;i++){x.fillStyle=R()>.4?'#1b1c1f':'#8c7d66';x.fillRect(R()*w,R()*h,4+R()*10,3+R()*6);}});
  const die=canvas(512,512,(x,w,h)=>{x.fillStyle='#4b5058';x.fillRect(0,0,w,h);
    /* the floor plan: arrays of cores either side of a spine of cache, memory controllers down both long edges */
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){if(j===5||j===6)continue;const a=34+i*37,b=20+j*39.6,v=70+R()*16|0;x.fillStyle='rgb('+v+','+(v+5)+','+(v+13)+')';x.fillRect(a,b,34,36);x.fillStyle='rgba(24,28,40,.42)';x.fillRect(a+3,b+3,12,30);x.fillStyle='rgba(170,180,200,.16)';for(let k=0;k<5;k++)x.fillRect(a+18,b+4+k*6.4,13,3);}
    for(let i=0;i<24;i++){x.fillStyle=i%2?'#596070':'#666d7c';x.fillRect(34+i*18.5,222,16,66);}for(let j=0;j<20;j++){x.fillStyle='#6d7480';x.fillRect(6,16+j*24,20,19);x.fillRect(486,16+j*24,20,19);}});
  const S=(c,r,m,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,vertexColors:true,...o}),P=(c,r,m,o)=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,vertexColors:true,...o});
  return {
    cell:P(0xffffff,1,.05,{map:cell,roughnessMap:cellR,clearcoat:1,clearcoatRoughness:.045,ior:1.5}),
    cellBack:S(0x33363b,.62,.35),frame:S(0xa4a7ac,.36,.95),mast:S(0xc2c5c8,.34,.9),dark:S(0x4a4e55,.40,.88),black:S(0x0d0f12,.55,.35),
    steel:S(0xc3c6ca,.62,1,{roughnessMap:brush}),lid:S(0xcfd1d4,.66,1,{roughnessMap:brush}),nickel:S(0xd9d6cf,.40,1,{roughnessMap:brush}),
    sheet:S(0xffffff,.5,.45,{map:sheet,bumpMap:sheetB,bumpScale:1.1}),
    copper:S(0xd98a5c,.28,1),gold:S(0xd8ad5a,.30,1),rubber:S(0x15171a,.62,.05),
    pcb:S(0xffffff,.42,.15,{map:pcb}),sub:S(0x10261a,.36,.1),die:P(0x8f96a3,.16,1,{map:die,iridescence:.32,iridescenceIOR:1.45,iridescenceThicknessRange:[260,260],clearcoat:.6,clearcoatRoughness:.04}),
    hbm:S(0x2a2c31,.22,.6),glass:P(0x05070c,.05,.2,{clearcoat:1,clearcoatRoughness:.03}),
    ledG:new T.MeshBasicMaterial({color:new T.Color(.3,2.2,.7)}),ledB:new T.MeshBasicMaterial({color:new T.Color(.5,1.6,2.6)})
  };
}

export class Bag{
  constructor(){this.m={};this.base=new T.Matrix4();}
  add(k,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,tint=1){const q=g.index?g.toNonIndexed():g.clone();const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z).premultiply(this.base);q.applyMatrix4(m);
    const n=q.attributes.position.count,c=new Float32Array(n*3).fill(tint);q.setAttribute('color',new T.BufferAttribute(c,3));for(const a in q.attributes)if(!['position','normal','uv','color'].includes(a))q.deleteAttribute(a);q.morphAttributes={};(this.m[k]=this.m[k]||[]).push(q);return this;}
  box(k,w,h,d,x,y,z,r,tint){return this.add(k,r&&!this.lite?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.49,h*.49,d*.49)):new T.BoxGeometry(w,h,d),x,y,z,0,0,0,tint);}
  rod(k,a,b,r,n=8,tint){const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,n,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));return this.add(k,g,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,0,0,0,tint);}
  pipe(k,pts,r,seg=40,n=10){return this.add(k,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal'),seg,r,n));}
  geos(){const o={};for(const k in this.m){o[k]=mergeGeometries(this.m[k],false);this.m[k].forEach(g=>g.dispose());o[k].computeBoundingSphere();}return o;}
}

/* eight slots along the rails */
export const SLOTS=[...Array(8)].map((_,i)=>(i<4?-1:1)*(.85+(i<4?3-i:i-4)*1.28));

/* one compute tray, open: x outward from the radiator, z along the rails, y up */
function tray(B,z,bare){
  const y=1.06;B.box('dark',2.4,.05,1.16,HX,y-.03,z,.015);[-1,1].forEach(s=>B.box('dark',2.4,.30,.035,HX,y+.10,z+s*.575,.01));
  for(let i=1;i<5;i++)B.box(i%2?'steel':'dark',2.42,.045,1.14,HX,y-.03-i*.105,z,.012);
  B.box('pcb',2.26,.018,1.06,HX,y+.012,z);
  const top=y+.021;
  const gpu=(x,zz)=>{B.box('sub',.44,.022,.44,x,top+.011,zz,.006);[[0,.215],[0,-.215],[.215,0],[-.215,0]].forEach(([a,b])=>B.box('nickel',a?.018:.448,.02,a?.448:.018,x+a,top+.03,zz+b));
    if(bare){[-1,1].forEach(s=>B.box('die',.165,.014,.098,x,top+.030,zz+s*.0515,.002));for(let i=0;i<4;i++)[-1,1].forEach(s=>B.box('hbm',.052,.02,.046,x+s*.122,top+.033,zz-.078+i*.052,.002));
      for(let i=0;i<9;i++)[-1,1].forEach(s=>B.box('gold',.012,.008,.007,x+(i-4)*.03,top+.025,zz+s*.165));}
    else{B.box('nickel',.41,.075,.41,x,top+.062,zz,.018);B.box('steel',.30,.02,.30,x,top+.105,zz,.008);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B.add('dark',new T.CylinderGeometry(.013,.013,.02,12),x+a*.175,top+.108,zz+b*.175));}};
  const cpu=(x,zz)=>{B.box('sub',.36,.022,.36,x,top+.011,zz,.006);if(bare)B.box('die',.17,.014,.17,x,top+.030,zz,.002);else{B.box('nickel',.32,.07,.32,x,top+.06,zz,.018);}
    for(let i=0;i<4;i++)[-1,1].forEach(s=>B.box('black',.055,.02,.075,x+s*.0+(-.12+i*.08),top+.012,zz+s*.215,.003));};
  [-.74,-.22].forEach(x=>[-.255,.255].forEach(zz=>gpu(HX+x,z+zz)));[-.255,.255].forEach(zz=>cpu(HX+.32,z+zz));
  /* power stages, capacitors, the fabric adapters and their cages at the outer end */
  for(let i=0;i<22;i++){const x=HX-1.04+i*.075;B.box('dark',.05,.045,.05,x,top+.022,z,.006);if(i%2)B.add('steel',new T.CylinderGeometry(.013,.013,.05,12),x,top+.025,z+.033);}
  [-.36,-.12,.12,.36].forEach(b=>{B.box('steel',.30,.075,.17,HX+.86,top+.038,z+b,.01);B.box('black',.03,.045,.13,HX+1.02,top+.038,z+b);});
  B.box('black',.05,.07,.96,HX-1.09,top+.035,z,.01);for(let i=0;i<10;i++)B.box('gold',.02,.05,.055,HX-1.12,top+.04,z-.42+i*.0933);
  /* coolant: a supply and a return down the tray and, over cold plates, jumpers block to block */
  [-1,1].forEach(s=>B.rod(s<0?'copper':'steel',[HX-1.1,top+.045,z+s*.525],[HX+.62,top+.045,z+s*.525],.021,12));
  if(!bare)[-1,1].forEach(s=>{B.pipe('rubber',[[HX-1.05,top+.05,z+s*.52],[HX-.98,top+.17,z+s*.44],[HX-.88,top+.11,z+s*.33]],.018,20,10);B.pipe('rubber',[[HX-.62,top+.11,z+s*.255],[HX-.48,top+.21,z+s*.255],[HX-.34,top+.11,z+s*.255]],.018,20,10);B.pipe('rubber',[[HX-.10,top+.11,z+s*.255],[HX+.05,top+.20,z+s*.255],[HX+.2,top+.10,z+s*.255]],.018,20,10);
    [-.88,-.62,-.34,-.10,.2].forEach(a=>B.add('gold',new T.CylinderGeometry(.026,.026,.045,14),HX+a,top+.108,z+s*(a===-.88?.33:.255)));});
  B.box('ledG',.012,.01,.012,HX+1.16,top+.09,z-.40);B.box('ledG',.012,.01,.012,HX+1.16,top+.09,z-.36);B.box('ledB',.012,.01,.012,HX+1.16,top+.09,z+.38);
}
/* the casing that closes a tray */
export function lidGeos(){const B=new Bag();const s=new T.Shape();[[-1.24,0],[1.02,0],[1.24,.13],[1.24,.27],[1.06,.40],[-1.24,.40]].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:1.13,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2});g.translate(0,0,-.565);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)*.5,p.getZ(i)*.9+p.getY(i));B.add('lid',g);
  for(let i=0;i<9;i++)B.box('lid',1.7,.026,.046,-.22,.418,-.40+i*.10,.010,.92);
  B.box('dark',.42,.012,1.0,.83,.413,0,.004);[-1,1].forEach(a=>[-1.08,-.2,.98].forEach(x=>B.add('dark',new T.CylinderGeometry(.026,.026,.02,6),x,.416,a*.51)));
  B.box('black',.012,.16,.94,1.258,.2,0);for(let i=0;i<14;i++)B.box('steel',.02,.13,.012,1.262,.2,-.42+i*.0646);
  B.box('ledG',.014,.014,.03,1.268,.31,-.46);B.box('ledB',.014,.014,.03,1.268,.31,.46);/* the slides the casing rides in on */
  [-1,1].forEach(a=>{B.box('steel',2.5,.05,.03,-1.6,.05,a*.545,.008);B.box('dark',.9,.07,.018,-.9,.05,a*.566,.006);[-2.7,-2.1,-1.5].forEach(x=>B.add('nickel',new T.CylinderGeometry(.022,.022,.05,14),x,.05,a*.545,Math.PI/2));});
  return B.geos();}

function rack(B,detail){
  const n=detail?8:0;
  [HX-1.36,HX+1.36].forEach(x=>{[.52,1.80].forEach(y=>{B.box('dark',.09,.34,HL+.6,x,y,0,.012);B.box('dark',.30,.05,HL+.6,x,y+.15,0,.01);B.box('dark',.30,.05,HL+.6,x,y-.15,0,.01);});
    for(let i=0;i<=8;i++)B.box('dark',.10,1.0,.10,x,1.16,-5.6+i*1.4,.012);});
  const seams=SLOTS.map((z,i)=>z+(i<4?-.64:.64)).concat([-.21,.21]);
  seams.forEach(z=>{B.box('dark',2.9,.06,.12,HX,.40,z,.012);const cap=Math.abs(z)<.3||Math.abs(z)>5.2;if(cap)B.box('dark',2.9,.05,.06,HX,1.985,z,.012);if(detail)[-1.36,1.36].forEach(x=>{B.box('steel',.24,.02,.13,HX+x,2.02,z,.008);[-.085,.085].forEach(a=>{B.add('dark',new T.CylinderGeometry(.021,.021,.022,6),HX+x+a,2.04,z);B.add('steel',new T.CylinderGeometry(.030,.030,.006,18),HX+x+a,2.031,z);});});});
  if(detail){SLOTS.forEach((z,i)=>tray(B,z,i===4||i===5));
    /* coolant mains along the rails, a branch to every tray, and the riser out to the sheet */
    [[.36,'copper',.62],[HX+1.62,'steel',.70]].forEach(([x,k,y],j)=>{B.pipe('steel',[[x,y,-5.6],[x,y,-2.4],[x+(j?.22:-.12),y,-1.9],[x,y,-1.4],[x,y,1.4],[x+(j?.22:-.12),y,1.9],[x,y,2.4],[x,y,5.6]],.075,120,14);
      SLOTS.forEach(z=>{const s=j?1:-1;B.pipe('rubber',[[x,y+.04,z+.3],[x,y+.32,z+.32],[x-s*.12,y+.45,z+.36],[x-s*.36,y+.46,z+.4]],.028,18,10);B.add('gold',new T.CylinderGeometry(.045,.045,.09,16),x,y+.11,z+.3);B.add('nickel',new T.TorusGeometry(.078,.014,8,20),x,y,z+.3);});});
    B.add('dark',new T.CylinderGeometry(.24,.24,.9,28),HX+1.75,.42,-4.9,Math.PI/2);B.add('dark',new T.CylinderGeometry(.24,.24,.9,28),HX+1.75,.42,4.9,Math.PI/2);
    [-1,1].forEach(s=>[4.45,5.35].forEach(z=>B.add('steel',new T.TorusGeometry(.243,.016,8,28),HX+1.75,.42,s*z)));
    /* the harness: power and fibre in the gap between the halves */
    for(let i=0;i<9;i++)B.pipe(i%3?'rubber':'copper',[[HX-1.2,.62+i*.05,-.1+i*.026],[HX-.4,.66+i*.05,-.12+i*.03],[HX+.4,.60+i*.05,-.09+i*.024],[HX+1.2,.66+i*.05,-.11+i*.027]],.017,30,7);
    B.box('steel',2.3,.30,.34,HX,1.45,0,.03);B.box('black',1.7,.02,.22,HX,1.61,0,.005);
  }else{SLOTS.forEach(z=>{B.box('dark',2.4,.44,1.14,HX,.85,z);B.box('lid',2.5,.40,1.13,HX,1.28,z);});}
  /* laser terminals, fore and aft */
  [-1,1].forEach(s=>{const z=s*(HL/2+.62);B.box('dark',.75,.62,.42,HX,1.0,z,.04);B.add('steel',new T.CylinderGeometry(.27,.30,.20,detail?36:12),HX,1.42,z);B.box('steel',.10,.46,.30,HX-.20,1.72,z,.03);B.box('steel',.10,.46,.30,HX+.20,1.72,z,.03);
    B.add('nickel',new T.CylinderGeometry(.165,.175,.62,detail?40:12),HX+.10,1.78,z,0,0,Math.PI/2);B.add('black',new T.CylinderGeometry(.185,.185,.10,detail?40:12,1,true),HX+.44,1.78,z,0,0,Math.PI/2);B.add('glass',new T.CylinderGeometry(.155,.155,.02,detail?40:12),HX+.405,1.78,z,0,0,Math.PI/2);
    if(detail){const X=HX+.10,cy=1.78,q=Math.PI/2;
      B.add('dark',new T.CylinderGeometry(.192,.186,.26,48,1,true),HX+.55,cy,z,0,0,q);B.add('black',new T.CylinderGeometry(.176,.176,.262,48,1,true).scale(-1,1,1),HX+.55,cy,z,0,0,q);B.add('steel',new T.TorusGeometry(.189,.009,10,56),HX+.68,cy,z,0,q);
      B.add('nickel',new T.CylinderGeometry(.046,.046,.05,28),HX+.60,cy,z,0,0,q);for(let k=0;k<4;k++){const a=k*q+.785;B.rod('steel',[HX+.60,cy+Math.sin(a)*.04,z+Math.cos(a)*.04],[HX+.60,cy+Math.sin(a)*.178,z+Math.cos(a)*.178],.0055,8);}
      [-.14,.02,.18].forEach(a=>B.add('dark',new T.TorusGeometry(.176,.0065,8,48),X+a,cy,z,0,q));for(let k=0;k<12;k++){const a=k/12*Math.PI*2;B.add('dark',new T.CylinderGeometry(.008,.008,.012,6),X-.314,cy+Math.sin(a)*.135,z+Math.cos(a)*.135,0,0,q);}
      B.add('gold',new T.CylinderGeometry(.12,.14,.16,32),X-.38,cy,z,0,0,q);B.box('dark',.16,.13,.13,X-.40,cy+.12,z,.015);
      [-1,1].forEach(k=>{B.add('dark',new T.CylinderGeometry(.075,.075,.09,28),HX,cy,z+k*.215,q);B.add('steel',new T.CylinderGeometry(.045,.045,.02,24),HX,cy,z+k*.268,q);for(let m=0;m<6;m++){const a=m/6*Math.PI*2;B.add('nickel',new T.CylinderGeometry(.007,.007,.012,6),HX+Math.cos(a)*.058,cy+Math.sin(a)*.058,z+k*.264,q);}});
      B.add('dark',new T.TorusGeometry(.285,.016,8,64),HX,1.335,z,q);for(let k=0;k<60;k++){const a=k/60*Math.PI*2;B.add('steel',new T.BoxGeometry(.018,.045,.012),HX+Math.cos(a)*.298,1.365,z+Math.sin(a)*.298,0,-a);}
      B.box('dark',.14,.16,.12,HX+.36,1.38,z,.015);B.add('gold',new T.CylinderGeometry(.03,.03,.05,18),HX+.36,1.485,z);
      for(let k=0;k<4;k++)B.add('gold',new T.CylinderGeometry(.028,.028,.07,18),HX-.30+k*.20,.86,z+s*.24,q);for(let k=0;k<4;k++)B.pipe('rubber',[[HX-.30+k*.20,.86,z+s*.27],[HX-.30+k*.20,.80,z+s*.36],[HX-.32+k*.21,.62,z+s*.33],[HX-.34+k*.21,.50,z+s*.12]],.013,22,8);
B.pipe('rubber',[[HX-.3,1.3,z],[HX-.42,1.5,z+.1*s],[HX-.24,1.75,z+.12*s]],.02,16,8);}});
}

export function buildSat(detail){
  const B=new Bag();B.lite=!detail;seed=detail?91:17;
  /* wings: fourteen by eight panels each, every one a hair out of true, so light breaks across them */
  const NX=14,NY=8,pw=WL/NX,ph=WH/NY;
  [-1,1].forEach(sd=>{for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const x=sd*(GAP+(i+.5)*pw),y=-WH/2+(j+.5)*ph,rx=(R()-.5)*.011,ry=(R()-.5)*.011,t=.86+.28*R();
      B.add('cell',new T.PlaneGeometry(pw-.035,ph-.035),x,y,.362,rx,ry,0,t);if(detail)B.add('cellBack',new RoundedBoxGeometry(pw-.03,ph-.03,.03,1,.006),x,y,.32,rx,ry,0,.8+.4*R());}
    if(!detail)B.box('cellBack',WL,WH,.03,sd*(GAP+WL/2),0,.31);
    for(let i=0;i<=NX;i++)B.box('frame',.045,WH,.07,sd*(GAP+i*pw)-(i===NX?sd*.022:i?0:-sd*.022),0,.265);
    for(let j=0;j<=NY;j++)if(detail||j%2===0)B.box('frame',WL,.04,.06,sd*(GAP+WL/2),-WH/2+j*ph+(j===0?.02:j===NY?-.02:0),.262);
    if(detail)for(let j=0;j<4;j++)[0,1].forEach(q=>B.rod(q?'copper':'rubber',[sd*GAP,-WH/2+(j*2+1)*ph+.3+q*.05,.285],[sd*(GAP+WL-.4),-WH/2+(j*2+1)*ph+.3+q*.05,.285],.012,6));});
  /* the mast: a three-longeron truss on the sun face, from the hub to just short of each tip */
  [-1,1].forEach(sd=>{const a=HX+1.6,b=GAP+WL-.25,n=26,st=(b-a)/n,V=[[-.6,.62],[.6,.62],[0,1.34]],sg=detail?10:5;
    V.forEach(([y,z])=>B.rod('mast',[sd*a,y,z],[sd*b,y,z],.05,sg));
    for(let i=0;i<=n;i++){const x=sd*(a+i*st);for(let k=0;k<3;k++){const p=V[k],q=V[(k+1)%3];B.rod('mast',[x,p[0],p[1]],[x,q[0],q[1]],.028,detail?8:4);if(i<n){const m=i%2?[p,q]:[q,p];if(detail||k===0)B.rod('mast',[x,m[0][0],m[0][1]],[x+sd*st,m[1][0],m[1][1]],.02,detail?6:4);}
        if(detail)B.add('dark',new T.SphereGeometry(.072,12,8),x,p[0],p[1]);}
      if(detail&&x*sd>GAP&&i%2)[-.6,.6].forEach(y=>B.rod('dark',[x,y,.36],[x,y,.62],.03,8));}
    if(detail){const q=Math.PI/2,x=sd*(GAP-.62),z=.86;   /* the rotary joint that keeps the wing on the sun: a geared ring, two drives, the power crossing it */
      B.add('dark',new T.CylinderGeometry(.98,.98,.13,72),x,0,z,0,0,q);B.add('steel',new T.CylinderGeometry(.90,.90,.22,72),x,0,z,0,0,q);B.add('nickel',new T.TorusGeometry(.93,.022,10,96),x+sd*.075,0,z,0,q);
      for(let k=0;k<96;k++){const t=k/96*Math.PI*2;B.add('steel',new T.BoxGeometry(.10,.045,.026),x,Math.cos(t)*1.0,z+Math.sin(t)*1.0,-t+q*0);}
      for(let k=0;k<20;k++){const t=k/20*Math.PI*2;B.add('dark',new T.CylinderGeometry(.022,.022,.03,6),x+sd*.12,Math.cos(t)*.80,z+Math.sin(t)*.80,0,0,q);}
      [[.75,.98],[-.75,.98]].forEach(([y,r])=>{B.box('dark',.34,.22,.24,x-sd*.12,y*1.45,z+.42,.03);B.add('steel',new T.CylinderGeometry(.09,.09,.26,28),x-sd*.36,y*1.45,z+.42,0,0,q);});
      for(let k=0;k<7;k++){const y=-.36+k*.12;B.pipe(k%3===1?'copper':'rubber',[[sd*(a+.15),y,1.42],[sd*(a+.5),y*1.15,1.60],[x-sd*.35,y*1.3,1.62],[x-sd*.10,y*1.3,1.45]],.024,30,8);B.add('gold',new T.CylinderGeometry(.036,.036,.09,16),sd*(a+.19),y,1.43,0,0,q);}
      B.box('dark',.10,1.2,.10,sd*(GAP+.05),0,.42,.012);}
    B.box('dark',.34,1.5,1.05,sd*(a-.05),0,.9,.05);B.box('steel',.12,1.7,1.2,sd*(a+.12),0,.92,.04);});
  /* the radiator: twelve panels on hinges, a header down each long edge, a boom up the middle */
  const NP=12,h=RH/NP;for(let i=0;i<NP;i++){const y=-RH/2+(i+.5)*h,ty=(R()-.5)*.004;[-1,1].forEach(s=>B.add('sheet',new T.PlaneGeometry(RD-.24,h-.05),s*.045,y,0,0,s*Math.PI/2+ty,0,.93+.12*R()));B.box('frame',.05,h-.05,RD-.24,0,y,0);
    if(detail&&i<NP-1)[-3.4,-1.2,1.2,3.4].forEach(z=>B.box('dark',.13,.14,.30,0,y+h/2,z,.012));}
  [-1,1].forEach(s=>{B.rod('steel',[0,-RH/2,s*(RD/2-.06)],[0,RH/2,s*(RD/2-.06)],.06,detail?14:6);B.box('dark',.12,.10,RD,0,s*(RH/2-.05),0,.012);});
  B.rod('mast',[.10,-RH/2+.1,0],[.10,RH/2-.1,0],.075,detail?14:6);B.rod('mast',[-.10,-RH/2+.1,0],[-.10,RH/2-.1,0],.075,detail?14:6);
  if(detail)[-1,1].forEach(s=>{const z=s*(RD/2-.06);
    /* a U-bend and a union at every panel, so a leak costs one panel and not the sheet */
    for(let i=0;i<NP;i++){const y=-RH/2+(i+.5)*h;[-1,1].forEach(f=>{B.pipe('steel',[[f*.05,y-.40,z],[f*.105,y-.32,z-s*.02],[f*.105,y+.32,z-s*.02],[f*.05,y+.40,z]],.022,26,10);[-.3,.3].forEach(k=>B.add('nickel',new T.CylinderGeometry(.034,.034,.065,14),f*.105,y+k,z-s*.02));B.box('dark',.04,.11,.075,f*.10,y,z-s*.02,.008);});}
    /* the feed from the racks: a pump, a valve and two flexible risers into the header */
    [-1,1].forEach(f=>{B.add('dark',new T.CylinderGeometry(.17,.17,.44,32),f*.42,.62,s*4.02,Math.PI/2);[-.2,0,.2].forEach(k=>B.add('steel',new T.TorusGeometry(.172,.012,8,36),f*.42,.62,s*4.02+k));B.add('nickel',new T.CylinderGeometry(.09,.09,.12,24),f*.42,.62,s*4.30,Math.PI/2);
      B.pipe('steel',[[f*.42,.62,s*4.34],[f*.40,.66,s*4.42],[f*.26,.72,s*4.45],[f*.08,.74,s*4.44]],.05,24,12);B.pipe('rubber',[[f*.42,.80,s*3.9],[f*.50,1.05,s*3.75],[f*.56,.98,s*3.5],[f*.58,.68,s*3.3]],.036,24,10);B.add('gold',new T.CylinderGeometry(.055,.055,.08,20),f*.42,.82,s*3.9);B.add('nickel',new T.TorusGeometry(.085,.016,10,28),f*.07,.74,z,0,Math.PI/2);});});
  /* one rack on each face */
  rack(B,detail);B.base.makeRotationY(Math.PI);rack(B,detail);B.base.identity();
  return B.geos();
}
