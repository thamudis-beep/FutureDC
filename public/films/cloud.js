/* ============================================================
   THE CLOUD ERA — a city at blue hour with two data centers downtown,
   and a regional cloud campus past the edge of town. Metres.
   ============================================================ */
import * as T from 'three';
import {Bag,R,reseed,canvas,mbox,place,pools,treeBag,terrain,traffic} from './land.js';
import {lampPost,transformer,rtu,insul} from './campus.js';
import {car} from './yard.js';
const PI=Math.PI;
export const HOTEL=[-26,0,43],COLO=[124,0,46],CLOUD=[60,0,-1010];

/* a facade in metres: one bay is 3.6 m, one storey 3.9 m, 24 bays by 24 storeys to a tile; some rooms are lit */
export function facades(M){const N=24,mk=(wall,glass,lit,strip,trim)=>{reseed(41+lit*100|0);const rooms=[...Array(N*N)].map(()=>[R(),R(),R(),R()]),fl=[...Array(N)].map(()=>R()),d=e=>canvas(2048,2048,(x,w,h)=>{const s=w/N;x.fillStyle=e?'#000':wall;x.fillRect(0,0,w,h);
      for(let j=0;j<N;j++){const floor=fl[j];if(!e&&strip){x.fillStyle=trim;x.fillRect(0,j*s,w,s*.20);}for(let i=0;i<N;i++){const [a,b,c,q]=rooms[j*N+i],on=a<lit||(floor<.12&&a<.85),X=i*s+(strip?2:s*.22),Y=j*s+s*(strip?.22:.2),W=strip?s-4:s*.56,H=s*(strip?.70:.62),n=strip?3:2;
        for(let k=0;k<n;k++){const x0=X+k*W/n+1.2,ww=W/n-2.4;if(e){if(!on||(k&&R()<.12))continue;const v=.22+.78*b*b,z=c>.38?[255,198,128]:c>.12?[255,232,200]:[196,220,255],g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'rgb('+z.map(p=>Math.min(255,p*v*1.25)|0)+')');g.addColorStop(.35,'rgb('+z.map(p=>p*v*.72|0)+')');g.addColorStop(1,'rgb('+z.map(p=>p*v*.30|0)+')');x.fillStyle=g;x.fillRect(x0,Y,ww,H);if(q>.55){x.fillStyle='rgba(0,0,0,.72)';x.fillRect(x0,Y,ww,H*(q-.4));}x.fillStyle='rgba(0,0,0,.55)';x.fillRect(x0+ww*(q*.6),Y+H*.62,ww*.35,H*.38);}
          else{x.fillStyle=glass;x.fillRect(x0,Y,ww,H);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(x0,Y,ww,H*.3);}}}}});
    const map=d(0),em=d(1);[map,em].forEach(t=>t.repeat.set(1/(N*3.6),1/(N*3.9)));return new T.MeshStandardMaterial({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:1.15,roughness:.30,metalness:.35,vertexColors:true});};
  M.fcA=mk('#4a525c','#10161e',.26,1,'#59626d');M.fcB=mk('#8a7f70','#141a22',.22,0);M.fcC=mk('#1b222b','#0a1017',.34,1,'#141a22');M.brick=mk('#94523a','#11161c',.08,0);
  M.wash=new T.MeshBasicMaterial({map:canvas(64,128,(x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'#fff');g.addColorStop(.35,'#555');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,h);}),color:new T.Color(.62,.50,.34),transparent:true,blending:T.AdditiveBlending,depthWrite:false});}

export function buildCloud(scene,M,air){
  reseed(9);facades(M);terrain(scene,M,air,{at:[60,-330,1250,1080],r0:3200,r1:9000,h:700,seed:3,trees:1200,pal:[[.12,.15,.07],[.21,.19,.11],[.23,.18,.12],[.07,.095,.045]]});const G=new Bag(),LP=[],PL=[],lanes=[];
  /* the street grid: blocks 104 x 84, streets 20 wide; tallest to the south-east, two storeys at the edge of town */
  const bx=124,bz=104,nx=9,nz=6,X1=nx*bx+bx/2,Z0=-bz-9,Z1=(nz+1)*bz;G.m3('road',2*X1,.3,Z1-Z0,0,-.12,(Z0+Z1)/2,1);
  for(let i=-nx;i<=nx;i++){const x=i*bx-62;lanes.push({a:[x+3,Z1],b:[x+3,Z0],n:7,v:9},{a:[x-3,Z0],b:[x-3,Z1],n:7,v:9});}for(let j=-1;j<=nz;j++){const z=j*bz-9;lanes.push({a:[-X1,z+3],b:[X1,z+3],n:22,v:10},{a:[X1,z-3],b:[-X1,z-3],n:22,v:10});}
  for(let i=-nx;i<=nx;i++)for(let j=-1;j<nz+1;j++){const cx=i*bx,cz=j*bz+43;G.m3('conc',104,.34,84,cx,.05,cz,1);
    for(const s of[-1,1])for(let k=0;k<4;k++){LP.push([cx-39+k*26,.2,cz+s*40.6,s>0?-PI/2:PI/2]);PL.push([cx-39+k*26,.22,cz+s*43.5]);}
    for(let k=0;k<22;k++)G.box('line',2.4,.02,.16,cx-52+k*5.6,.05,cz-52);for(let k=0;k<16;k++)G.box('line',.16,.02,2.4,cx-62,.05,cz-42+k*5.6);
    const two=i===0||i===1;if(two&&j===0)continue;if(two&&(j===1||j===2)){G.m3('lawn',98,.3,78,cx,.14,cz,1);G.m3('conc',98,.3,6,cx,.17,cz,1);G.m3('conc',6,.3,78,cx,.18,cz,1);continue;}
    const tall=Math.exp(-((i-3.6)**2/7+(j-3.2)**2/4)),low=Math.max(.32,1-Math.max(0,Math.abs(i)-4)*.22)*(j<0?.45:1),lots=R()>.4?[[-26,0,46,70],[27,0,44,66]]:[[-30,-18,38,40],[-30,22,36,34],[22,0,56,72]];
    lots.forEach(([ox,oz,w,d])=>{const h=(14+R()*30)*low+tall*(70+R()*190),kk=['fcA','fcB','fcC'][h>90?(R()*2|0)*2:R()*3|0],x=cx+ox,z=cz+oz,t=.7+R()*.5,H=Math.max(2,Math.round(h/3.9))*3.9+4.6;
      const W0=h>90?w*.86:w,D0=h>90?d*.72:d;if(h>90){G.m3(kk,w,19.5,d,x,9.9,z,1,t);G.box('dark',w+.4,1,d+.4,x,19.9,z);}G.m3(kk,W0,H,D0,x,H/2,z,1,t);G.box('dark',W0+.4,1.2,D0+.4,x,H+.5,z);G.box('glass',w+.5,3.6,d+.5,x,2.2,z);G.box('lampA',w*.5,.05,.2,x,3.9,z+d/2+.4);
      if(h>90){for(let q=0;q<=6;q++)for(const s of[-1,1]){G.box('dark',.5,H-20,.5,x-W0/2+q*W0/6,H/2+10,z+s*(D0/2+.2));G.box('dark',.5,H-20,.5,x+s*(W0/2+.2),H/2+10,z-D0/2+q*D0/6);}const W=W0*.74,D=D0*.72,q=Math.round((14+R()*30)/3.9)*3.9;G.m3(kk,W,q,D,x,H+q/2,z,1,t);G.box('dark',W*.5,5,D*.5,x,H+q+2.5,z);if(R()>.4){G.cyl('galv',.3,30,x,H+q+18,z,8,0,0,.1);G.add('ledR',new T.SphereGeometry(.7,8,6),x,H+q+33,z);}}
      else for(let a=0;a<5;a++)G.box(a%2?'galv':'dark',3+R()*4,1.6+R()*1.6,3+R()*4,x+(R()-.5)*w*.65,H+1.9,z+(R()-.5)*d*.65);});}
  /* houses beyond the grid */
  {const h=new Bag();h.lite=1;h.box('cream',11,5,8,0,2.5,0);h.add('dark',new T.CylinderGeometry(.01,6.6,3,4,1).rotateY(PI/4).scale(1.25,1,.95),0,6.5,0);for(const s of[-1,1])for(const x of[-3,0,3])h.box('lampH',1.3,1.2,.06,x,2.6,s*4.02);const at=[];for(let i=0;i<900;i++){const s=R()>.5?1:-1,x=s*(X1+30+(R()*30|0)*26),z=-300+(R()*34|0)*30;if(Math.abs(x)>1960||Math.abs(z+430)<50)continue;at.push([x+R()*6,-.1,z+R()*6,(R()*4|0)*PI/2]);}place(scene,M,h,at,{tint:1});}
  /* the carrier hotel: eighteen floors of brick, 40 x 50 x 72, plant and generators on the roof */
  const [hx,,hz]=HOTEL;G.m3('brick',40,66,50,hx-0+0,37.6,hz,1,1.05);G.box('conc',41,5,51,hx,2.6,hz);for(let i=0;i<6;i++){G.box('glass',4.6,3.4,.4,hx-16.3+i*6.5,2.5,hz+25.6);G.box('lampW',3.6,.06,.2,hx-16.3+i*6.5,4.6,hz+25.9);}[8,38,70.8].forEach(y=>G.box('cream',41,.9,51,hx,y,hz));
  for(let i=0;i<=7;i++)for(const s of[-1,1]){G.box('brickT',.9,62,.6,hx-20+i*5.7,39,hz+s*25.2);G.box('brickT',.6,62,.9,hx+s*20.2,39,hz-25+i*7.1);}
  for(let i=0;i<3;i++)G.m3('louvre',11,5,7,hx-12+i*12,74,hz-12,1);for(let i=0;i<4;i++){G.box('white',7,3,3,hx-12+i*8,73,hz+8,.1);G.cyl('galv',.35,4,hx-14+i*8,75.5,hz+8,10);}G.truss('galv',[hx+13,71,hz+18],[hx+13,96,hz+18],1.6,12,.07);[80,87,92].forEach((y,i)=>G.cyl('white',1.1-.2*i,.5,hx+13,y,hz+19.4,20,PI/2));G.add('ledR',new T.SphereGeometry(.5,8,6),hx+13,96.6,hz+18);
  /* the colocation facility: 60 x 40 x 16, no windows but the lobby, diesels in the yard */
  const [cx,,cz]=COLO;G.m3('panel',60,16,40,cx,8.2,cz,6,.75);G.box('dark',60.6,1.4,40.6,cx,16.2,cz);for(let i=0;i<=6;i++)G.box('wall',.5,16,.5,cx-30+i*10,8.2,cz+20.2);G.box('glass',14,5,.5,cx-18,2.9,cz+20.2);G.box('lampW',13,.08,.3,cx-18,5.6,cz+20.8);G.box('wall',18,.6,4,cx-18,6,cz+21.8,.05);G.add('wash',new T.PlaneGeometry(38,15),cx+10,8,cz+20.35);
  for(let i=0;i<8;i++){const x=cx-26+i*7.4;G.box('white',5.4,3,2.2,x,2,cz-26,.08);G.m3('louvre',.1,2,1.8,x-2.72,2,cz-26,1);G.cyl('galv',.2,3,x+1.8,4.6,cz-26,10);}
  place(scene,M,rtu(),[...Array(12)].map((_,i)=>[cx-22+i%6*9,16.6,cz-8+(i/6|0)*14,0]));
  /* past the edge of town: a highway, fields, and the regional campus, four buildings behind a fence */
  const Q=CLOUD;G.m3('road',5000,.2,26,0,-.05,-430,1);[-12,-.3,.3,12].forEach(z=>G.box('line',5000,.02,.2,0,.07,-430+z));lanes.push({a:[-2400,-424],b:[2400,-424],n:44,v:27},{a:[-2400,-420.5],b:[2400,-420.5],n:30,v:31},{a:[2400,-436],b:[-2400,-436],n:44,v:27},{a:[2400,-439.5],b:[-2400,-439.5],n:30,v:31});for(let i=0;i<30;i++){LP.push([-870+i*60,0,-430,PI/2]);PL.push([-870+i*60,.1,-430,24]);}
  G.m3('lawn',900,.3,620,Q[0],-.08,Q[2],1);G.m3('road',18,.2,620,Q[0]+0,.06,Q[2],1);G.m3('road',640,.2,12,Q[0],.05,Q[2]+190,1);G.m3('road',640,.2,12,Q[0],.05,Q[2]-10,1);
  const S=[[-130,90],[130,90],[-130,-110],[130,-110]];for(const [x,z] of S){const X=Q[0]+x,Z=Q[2]+z;G.m3('panel',180,17,86,X,8.6,Z,6);G.m3('wall',180.4,3,86.4,X,15.6,Z,6);G.m3('roof',179,.4,85,X,17.2,Z,1);for(let i=0;i<=18;i++)G.box('white',.5,17.6,.6,X-90+i*10,8.8,Z+43.3);for(let i=0;i<18;i++)if(i%6)G.m3('louvre',7,4.5,.3,X-85+i*10,8.5,Z+43.2,1);
    G.box('glass',18,8,.6,X-75,4.6,Z+43.3);G.box('lampW',17,.1,.3,X-75,8.9,Z+43.9);G.add('wash',new T.PlaneGeometry(180,14),X,7.5,Z+43.7);G.add('wash',new T.PlaneGeometry(86,14),X+(x>0?-90.3:90.3),7.5,Z,0,x>0?-PI/2:PI/2,0);
    for(let i=0;i<10;i++){const g=X-80+i*17;G.box('white',11,3.6,3.4,g,2,Z-50,.08);G.cyl('galv',.3,3,g+4,5,Z-50,10);}for(let i=0;i<7;i++){LP.push([X-84+i*28,0,Z+52,PI/2]);PL.push([X-84+i*28,.12,Z+50,17]);}}
  place(scene,M,rtu(),S.flatMap(([x,z])=>[...Array(48)].map((_,i)=>[Q[0]+x-82+i%16*11,17.4,Q[2]+z-26+(i/16|0)*24,0])),{tint:1});
  for(let i=0;i<4;i++){const x=Q[0]-330+i*16;G.truss('galv',[x,0,Q[2]+60],[x,13,Q[2]+60],1,8,.08);G.truss('galv',[x,0,Q[2]+100],[x,13,Q[2]+100],1,8,.08);G.truss('galv',[x,12.5,Q[2]+60],[x,12.5,Q[2]+100],1,14,.08);for(let k=0;k<4;k++)insul(G,[x,9.4-3,Q[2]+66+k*9],3,.26);}place(scene,M,transformer(2),[[Q[0]-300,0,Q[2]+30]]);
  place(scene,M,G);place(scene,M,lampPost(8),LP);pools(scene,PL,13,[1,.62,.30],.34);
  const go=traffic(scene,M,car('sedan',1).geos(),lanes,.12);
  const tr=[[],[]];for(let i=0;i<420;i++){const x=-1100+R()*2300,z=-1380+R()*1040;if(Math.abs(z+430)<34||(Math.abs(x-Q[0])<330&&Math.abs(z-Q[2])<205))continue;tr[i%2].push([x,0,z,R()*6,1.3+R()*1.6]);}for(let i=-nx;i<=nx;i++)for(let j=0;j<nz;j++)for(let k=0;k<4;k++)tr[k%2].push([i*bx-46+k*30,.2,j*bz+43+38.6,R()*6,.75+R()*.4]);for(const i of[0,1])for(const j of[1,2])for(let k=0;k<26;k++){const x=(R()-.5)*90,z=(R()-.5)*70;if(Math.abs(x)>6&&Math.abs(z)>6)tr[k%2].push([i*bx+x,.25,j*bz+43+z,R()*6,.9+R()*.5]);}tr.forEach((a,i)=>place(scene,M,treeBag(61+i*9),a,{tint:1}));
  return {update:go};
}
