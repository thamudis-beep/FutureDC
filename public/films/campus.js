/* ============================================================
   THE CAMPUS — one gigawatt, to the site plan, in metres.
   P(x,y) takes the plan's own coordinates: 1400 x 900 m, origin at
   the south-west corner, y north. North is away from the camera.
   ============================================================ */
import * as T from 'three';
import {Bag,R,reseed,mbox,place,treeBag,terrain,traffic} from './land.js';
import {car} from './yard.js';
export const P=(x,y,h=0)=>[x-700,h,450-y];
const PI=Math.PI;

/* ---------- parts ---------- */
export function cooler(lo){const n=lo?9:20,B=new Bag();B.lite=1;   /* a V-bank dry cooler, 12 x 2.4 */
  for(let i=0;i<=4;i++)[-1.1,1.1].forEach(z=>B.box('galv',.1,2.1,.1,-5.9+i*2.95,1.05,z));B.box('galv',12,.12,2.5,0,2.1,0);B.box('white',12.1,.5,2.5,0,2.4,0);
  [-1,1].forEach(s=>B.add('louvre',mbox(11.8,1.9,.12,1),0,1.15,s*.62,s*.42,0,0));for(let i=0;i<8;i++)[-.6,.6].forEach(z=>{const x=-5.15+i*1.47;B.add('white',new T.CylinderGeometry(.56,.6,.26,n,1,true),x,2.76,z);B.add('fan',new T.CircleGeometry(.55,n),x,2.74,z,-PI/2);if(!lo)B.cyl('galv',.13,.1,x,2.78,z,10);if(!lo)for(let k=0;k<3;k++)B.add('galv',new T.BoxGeometry(1.06,.02,.05),x,2.86,z,0,k*PI/3,0);});
  B.rod('pipeB',[-6.2,.7,-.9],[6.2,.7,-.9],.13,10);B.rod('pipeR',[-6.2,.7,.9],[6.2,.7,.9],.13,10);return B;}
export function rtu(){const B=new Bag();B.lite=1;B.box('conc',5.2,.3,2.6,0,.15,0);B.m3('white',5,1.7,2.4,0,1.15,0,3);B.m3('louvre',1.6,1.2,2.44,-1.5,1.15,0,1);[.4,1.7].forEach(x=>{B.add('galv',new T.CylinderGeometry(.55,.6,.22,18,1,true),x,2.1,0);B.cyl('fan',.55,.04,x,2.06,0,18);});B.box('white',1.2,.7,1.2,3.0,.6,0);return B;}
export function transformer(big=1){const B=new Bag(),s=big;B.box('conc',8*s,.3,6*s,0,.15,0);B.box('green',4.4*s,3*s,2.3*s,0,.3+1.6*s,0,.06);B.box('green',4.6*s,.2,2.5*s,0,.3+3.15*s,0);
  [-1,1].forEach(z=>{for(let i=0;i<14;i++)B.box('green',.05*s,2.3*s,1.05*s,(-1.95+i*.3)*s,.3+1.6*s,z*1.85*s);B.rod('green',[-2.1*s,.3+2.7*s,z*1.85*s],[2.1*s,.3+2.7*s,z*1.85*s],.10*s,8);B.rod('green',[-2.1*s,.3+.6*s,z*1.85*s],[2.1*s,.3+.6*s,z*1.85*s],.10*s,8);});
  [-1.3,0,1.3].forEach(x=>insul(B,[x*s,.3+3.2*s,.5*s],1.7*s,.13*s));[-1,0,1].forEach(x=>insul(B,[x*s,.3+3.2*s,-.7*s],.8*s,.09*s));B.cyl('green',.42*s,2.6*s,0,.3+4.0*s,-1.4*s,18,0,PI/2);return B;}
export function insul(B,a,h,r){B.cyl('porc',r*.55,h,a[0],a[1]+h/2,a[2],8);const n=Math.max(4,Math.round(h/.16));for(let i=0;i<n;i++)B.cyl('porc',r,h/n*.34,a[0],a[1]+(i+.5)*h/n,a[2],12,0,0,r*.6);B.cyl('steel',r*.6,.1,a[0],a[1]+h+.03,a[2],8);}
export function turbine(){const B=new Bag();B.lite=1;   /* one aeroderivative package: filter house, enclosure, generator, SCR and stack. Long way is z */
  B.box('conc',11,.35,34,0,.17,0);B.m3('white',4,4,9,0,2.3,-1,3);B.m3('cream',3.8,3.8,8,0,2.2,8.5,3);[-1,1].forEach(s=>{B.m3('louvre',.1,1.8,3,s*2.02,2.6,-2,1);B.box('dark',.06,2.2,1,s*2.03,1.5,2);B.box('dark',.06,2.2,1,s*1.93,1.5,8);});
  B.m3('white',7,5,5,0,8.1,-1.5,3);[[0,4.02,-4.05],[0,4.02,1.05]].forEach(([x,y,z])=>B.m3('louvre',6.6,4.2,.12,x,8.1,z,1));[-1,1].forEach(s=>B.m3('louvre',.12,4.2,4.6,s*3.56,8.1,-1.5,1));for(const x of[-3,3])for(const z of[-3.7,.7])B.rod('galv',[x,.3,z],[x,5.6,z],.13,8);B.m3('white',2.6,1.8,2.6,0,5,-1.5,3);
  B.m3('galv',3,3.4,3.4,0,2.4,-7.2,3);B.m3('white',5,8,5.6,0,4.4,-11.6,3);for(let i=0;i<4;i++)B.box('galv',5.3,.16,5.9,0,1.6+i*2,-11.6);B.cyl('galv',1.75,7.4,0,11.9,-11.6,28);B.cyl('dark',1.62,.08,0,15.62,-11.6,28);[9,12.6].forEach(y=>B.add('galv',new T.TorusGeometry(1.82,.09,6,28),0,y,-11.6,PI/2));
  /* the way up: a platform, a rail, a caged ladder */
  B.box('grate',2,.08,6.4,3.6,8.3,-11.6);for(let i=0;i<=5;i++)B.rod('yellow',[4.55,8.3,-14.7+i*1.24],[4.55,9.4,-14.7+i*1.24],.03,5);[8.9,9.4].forEach(y=>B.rod('yellow',[4.55,y,-14.8],[4.55,y,-8.5],.03,5));[-.25,.25].forEach(z=>B.rod('yellow',[4.7,.3,-12+z],[4.7,9.4,-12+z],.035,5));for(let i=0;i<22;i++)B.rod('yellow',[4.7,.6+i*.4,-12.25],[4.7,.6+i*.4,-11.75],.02,4);
  B.rod('yellow',[-3.4,.9,14],[-3.4,.9,-8],.12,10);B.rod('yellow',[-3.4,.9,-2],[-2,.9,-2],.1,8);B.rod('galv',[-4,1.4,14],[-4,1.4,-14],.16,10);B.m3('cream',3,2.8,3,4,1.7,7,3);B.m3('cream',2.4,2.4,4.4,0,1.5,15,3);return B;}
export function ess(){const B=new Bag();B.lite=1;B.box('conc',6.6,.3,3,0,.15,0);B.box('white',6.06,2.8,2.44,0,1.75,0,.04);for(let i=0;i<6;i++)[-1,1].forEach(s=>{const x=-2.5+i*1;B.box('white',.92,2.5,.04,x,1.75,s*1.235,.012);B.box('dark',.03,.36,.05,x+.36,1.8,s*1.262);B.m3('louvre',.7,.42,.03,x,.86,s*1.258,.6);if(!i)B.box('ledG',.06,.06,.02,x-.3,2.75,s*1.262);});
  [-2,-.7,.7,2].forEach(x=>{B.box('white',1.1,.34,1.9,x,3.3,0,.03);[-.45,.45].forEach(z=>{B.cyl('fan',.36,.04,x,3.48,z,16);B.add('galv',new T.TorusGeometry(.37,.025,5,18),x,3.49,z,PI/2);});});B.box('dark',.05,2.3,.9,3.05,1.7,-.6);B.box('yellow',.03,.3,.3,3.08,2.1,.6);return B;}
export function lampPost(h=9){const B=new Bag();B.cyl('galv',.09,h,0,h/2,0,8,0,0,.05);B.rod('galv',[0,h-.1,0],[1.5,h+.15,0],.04,6);B.box('dark',.9,.1,.32,1.7,h+.14,0,.03);B.box('lampW',.7,.03,.22,1.7,h+.075,0);return B;}

/* ---------- a building: 220 x 90 x 12, four halls. Local origin at its centre on the ground ---------- */
export const BW=220,BD=90,BH=12;
export function building(open){const B=new Bag(),Rf=new Bag();
  const walls=b=>{for(const s of[-1,1]){b.m3('panel',BW,BH-1.2,.5,0,BH/2+.6,s*BD/2,6);b.m3('panel',.5,BH-1.2,BD,s*BW/2,BH/2+.6,0,6);b.box('conc',BW+.5,1.2,.7,0,.6,s*BD/2);b.box('conc',.7,1.2,BD+.5,s*BW/2,.6,0);}
    /* the long faces: a pilaster every ten metres, intake louvres, a dark band under the parapet */
    for(const s of[-1,1]){for(let i=0;i<=22;i++)b.box('white',.5,BH+.9,.6,-BW/2+i*10,BH/2+.45,s*(BD/2+.42));b.m3('wall',BW,1.5,.3,0,BH-.4,s*(BD/2+.30),6);for(let i=0;i<22;i++)if(i%11!==5)b.m3('louvre',7.6,3.4,.3,-BW/2+5+i*10,7.2,s*(BD/2+.28),1);}
    for(let i=0;i<9;i++)b.m3('louvre',.3,3.6,6.6,BW/2+.28,6.6,-40+i*10,1);};
  walls(B);
  /* the front: a glazed entrance, dock doors under canopies, stair doors with a light over each */
  const z=BD/2;for(const x of[-55,55]){B.box('glass',9,7,.4,x,4.6,z+.35);for(let i=0;i<=6;i++)B.box('dark',.12,7,.5,x-4.5+i*1.5,4.6,z+.4);[1.2,3.4,8].forEach(y=>B.box('dark',9.2,.14,.52,x,y,z+.4));B.box('white',11,.35,4.4,x,8.4,z+2.2,.05);B.box('lampW',9,.04,.2,x,8.2,z+3.6);}
  for(let i=0;i<8;i++){const x=(i<4?-100:72)+i%4*7;B.m3('white',4.2,4.6,.25,x,3.7,z+.32,1.1);B.box('black',4.9,.5,.5,x,6.25,z+.4);B.box('black',.4,4.6,.5,x-2.3,3.7,z+.4);B.box('black',.4,4.6,.5,x+2.3,3.7,z+.4);B.box('lampW',.5,.12,.3,x+2.9,6.6,z+.6);}
  B.box('white',36,.3,3,-89.5,7.1,z+1.7,.05);B.box('white',36,.3,3,82.5,7.1,z+1.7,.05);
  for(const s of[-1,1])for(let i=0;i<12;i++){const x=-104+i*19;B.box('dark',1.1,2.2,.12,x,2.3,s*(z+.31));B.box('lampW',.34,.14,.22,x,3.8,s*(z+.42));}
  /* roof: membrane, parapet, plant in rows, a pipe rack down the spine, a screened penthouse */
  Rf.m3('roof',BW,.5,BD,0,BH,0,1);for(const s of[-1,1]){Rf.box('white',BW+1,1.1,.6,0,BH+.55,s*(z+.1));Rf.box('white',.6,1.1,BD+1,s*(BW/2+.1),BH+.55,0);}
  for(let i=0;i<4;i++){Rf.m3('wall',16,3.4,9,-82.5+i*55,BH+1.9,-28,6);Rf.m3('louvre',15.6,2,9.1,-82.5+i*55,BH+2,-28,1);}
  for(const q of[-6,-4.8])Rf.rod(q===-6?'pipeB':'pipeR',[-104,BH+1.5,q],[104,BH+1.5,q],.32,10);for(let i=0;i<22;i++)Rf.box('galv',.2,1.5,3,-104+i*9.9,BH+.8,-5.4);
  Rf.box('galv',.9,.2,80,-108.5,BH+.7,0);for(let i=0;i<30;i++)Rf.box('grate',1,.06,2.4,-27,BH+.35,-36+i*2.5);
  return {B,Rf};}
/* its rooftop units, coolers and transformers: places, so every one is an instance */
export const ROOF=[];for(let i=0;i<22;i++)for(const z of[9,17,25,33])if(i%6!==5)ROOF.push([-103+i*9.8,BH+.25,z,0]);
export const COOL=[];for(let r=0;r<20;r++)for(let c=0;c<4;c++)COOL.push([BW/2+24+c*15,0,-39+r*4.1,0]);
export const TRF=[];for(let r=0;r<9;r++)TRF.push([-BW/2-15,0,-38+r*9.5,PI/2]);

/* a data hall from the air: rows of racks with lit fronts, eight rows of 56 to a hall */
function hallRows(){const B=new Bag();const g=(x,z,s)=>{for(const q of[-1,1]){B.box('black',1.1,2.5,16.8,x,1.4,z+q*10.6);B.add('rackF',new T.PlaneGeometry(16.8,2.5),x+s*.56,1.4,z+q*10.6,0,s*PI/2,0);}B.box('grate',1,.1,38.4,x,3.5,z);B.box('lampC',.10,.05,38,x+s*1.6,4.6,z);B.rod('fibY',[x-.3,3.62,z-19],[x-.3,3.62,z+19],.06,5);B.rod('pipeB',[x+.35,3.9,z-19],[x+.35,3.9,z+21],.13,6);B.rod('pipeR',[x-.1,3.9,z-19],[x-.1,3.9,z+21],.13,6);};
  for(let r=0;r<8;r++)g(-21.7+r*6.2,-15,r%2?-1:1);
  for(let i=0;i<9;i++){B.box('white',2,2.3,1.2,-20+i*5,1.3,12,.04);B.rod('pipeB',[-20+i*5-.4,2.4,12],[-20+i*5-.4,3.9,6],.12,6);}B.rod('pipeB',[-26,3.9,6],[26,3.9,6],.28,10);B.rod('pipeR',[-26,4.6,6.6],[26,4.6,6.6],.28,10);return B;}

function gantry(B,x,y,w){[-w/2,w/2].forEach(q=>B.truss('galv',[x,0,y+q],[x,15,y+q],1.0,9,.07));B.truss('galv',[x,14.4,y-w/2],[x,14.4,y+w/2],1.0,10,.07);}
export function pylon(){const B=new Bag(),L=(y,w)=>[[-w,y,-w],[w,y,-w],[w,y,w],[-w,y,w]],lv=[[0,4.2],[12,2.9],[22,1.8],[30,1.1],[37,1.1],[44,1.0],[50,.15]];for(let i=0;i<lv.length-1;i++){const a=L(...lv[i]),b=L(...lv[i+1]);for(let k=0;k<4;k++){B.rod('galv',a[k],b[k],.11,5);B.rod('galv',a[k],b[(k+1)%4],.06,4);B.rod('galv',a[(k+1)%4],b[k],.06,4);B.rod('galv',b[k],b[(k+1)%4],.06,4);}}
  for(const y of[30,37,44])for(const s of[-1,1]){const w=y===37?9:7;for(const q of[-1,1])B.rod('galv',[0,y,q],[s*w,y+.4,0],.07,4),B.rod('galv',[0,y+3,q*.8],[s*w,y+.4,0],.06,4);insul(B,[s*w,y-2.6,0],2.9,.16);}return B;}
export function wires(scene,pairs,sag=9){const p=[];for(const [a,b] of pairs){const N=28;let q=null;for(let i=0;i<=N;i++){const u=i/N,v=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*sag*u*(1-u),a[2]+(b[2]-a[2])*u];if(q)p.push(...q,...v);q=v;}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const l=new T.LineSegments(g,new T.LineBasicMaterial({color:0x2a2c30,transparent:true,opacity:.75}));scene.add(l);return l;}



export function buildCampus(scene,M,air){
  reseed(3);terrain(scene,M,air,{at:[0,20,860,700],r0:3000,r1:9000,h:620,seed:1,trees:1500,pal:[[.17,.19,.075],[.33,.27,.12],[.36,.25,.15],[.095,.12,.05]],keep:(x,z)=>Math.abs(z-662)<40||Math.abs(x+100)<26});const G=new Bag();
  /* the road in: a highway along the south edge, and the turn-off */
  G.m3('road',9000,.3,25,0,-.10,662,1);[-12,-.35,.35,12].forEach(q=>G.box('line',9000,.02,.2,0,.07,662+q));for(let i=0;i<420;i++)[-6,6].forEach(q=>G.box('line',4,.02,.16,-2500+i*12,.07,662+q));G.m3('road',24,.3,150,-100,-.08,580,1);
  /* the open ground by the gate: a storm-water pond */
  G.add('conc',new T.TorusGeometry(1,.03,6,72).scale(74,46,14),-236,.02,275,PI/2);G.add('pond',new T.CircleGeometry(1,72).scale(74,46,1),-236,.12,275,-PI/2);
  const slab=(k,x0,y0,x1,y1,h,s=1)=>G.m3(k,x1-x0,.4,y1-y0,(x0+x1)/2-700,h-.2,450-(y0+y1)/2,s);
  slab('lawn',-20,-20,1420,920,.0);slab('grav',0,0,300,196,.03);for(const [x,y] of[[330,445],[870,445],[330,665],[870,665]])slab('grav',x-158,y-64,x+194,y+62,.035);slab('lawn',-20,-60,1420,-20,.02);slab('lawn',480,250,1400,370,.05);slab('lawn',480,735,1400,900,.05);
  const roads=[[588,-60,612,920],[-20,340,1420,356],[-20,560,1420,574],[-20,860,1420,874],[-20,-14,1420,0],[330,0,342,340],[1180,0,1194,874],[186,340,196,874],[0,300,330,308]];roads.forEach((r,i)=>slab('road',...r,.10+i*.012));
  roads.slice(0,4).forEach(([a,b,c,d])=>{const v=d-b>c-a,L=v?d-b:c-a;for(let i=0;i<L;i+=9)v?G.box('line',.18,.02,4,(a+c)/2-700,.17,450-(b+i+2)):G.box('line',4,.02,.18,a+i+2-700,.17,450-(b+d)/2);[0,1].forEach(q=>v?G.box('line',.14,.02,L,(q?c-.7:a+.7)-700,.17,450-(b+d)/2):G.box('line',L,.02,.14,(a+c)/2-700,.17,450-(q?d-.7:b+.7)));});
  /* parking at the south gate, and the admin building with the control room */
  slab('road',640,262,800,326,.13);for(let i=0;i<50;i++)[272,300].forEach(y=>G.box('line',.12,.02,5,645+i*3-700,.17,450-y));
  G.m3('panel',60,8,24,...(p=>[p[0],4,p[2]])(P(860,295)),6);G.box('glass',50,5,.4,160,4,450-295+12.1);G.box('white',63,.5,27,160,8.2,155,.05);for(let i=0;i<=20;i++)G.box('dark',.1,5,.5,135+i*2.5,4,167.2);
  /* the fence */
  for(const [a,b,c,d] of[[-20,-20,1420,-20],[-20,920,1420,920],[-20,-20,-20,920],[1420,-20,1420,920]]){const n=Math.hypot(c-a,d-b)/6|0;for(let i=0;i<=n;i++){const p=P(a+(c-a)*i/n,b+(d-b)*i/n);G.box('dark',.07,2.6,.07,p[0],1.3,p[2]);}[.3,1.3,2.5].forEach(h=>G.rod('dark',P(a,b,h),P(c,d,h),.02,4));}
  /* gas island: pads, fire road, fuel header on its rack, control building, metering skid, fire-water tank */
  slab('conc',600+16,8,1176,214,.06);slab('road',616,100,1176,112,.12);for(const y of[96,116])for(let i=0;i<36;i++)G.box('galv',.2,3,.2,622+i*15.5-700,1.5,450-y);[96,116].forEach(y=>[0,.5,1.1].forEach((q,i)=>G.rod(i?'galv':'yellow',P(620,y+q-.5,3.1),P(1172,y+q-.5,3.1),i?.16:.24,8)));
  G.m3('panel',30,7,14,...(p=>[p[0],3.6,p[2]])(P(1150,205)),6);G.cyl('white',11,13,...(p=>[p[0],6.6,p[2]])(P(1225,60)),48);G.add('white',new T.ConeGeometry(11.2,1.8,48),...(p=>[p[0],14,p[2]])(P(1225,60)));
  /* substation: gravel, buses on steel, breakers in rows, two main transformers, a control house */
  slab('conc',150,60,196,150,.08);
  for(let i=0;i<5;i++)gantry(G,P(30+i*52,0)[0],450-100,46);for(const y of[82,100,118]){for(let i=0;i<4;i++)G.rod('steel',P(30+i*52,y,13),P(82+i*52,y,13),.09,8);G.rod('steel',P(14,y,7),P(262,y,7),.10,8);for(let i=0;i<11;i++){G.cyl('galv',.13,4.4,...P(20+i*24,y,2.2),8);insul(G,P(20+i*24,y,4.4),2.5,.2);}}
  for(let i=0;i<8;i++)for(const y of[36,50,64]){const p=P(28+i*31,y);G.box('galv',1.5,1.7,1,p[0],.9,p[2]);insul(G,[p[0],1.7,p[2]],3,.26);G.cyl('steel',.22,2.6,p[0],5.0,p[2],12,PI/2);insul(G,[p[0],1.7,p[2]-2.4],2.7,.2);G.box('galv',.2,1.7,.2,p[0],.85,p[2]-2.4);G.rod('steel',[p[0],4.6,p[2]-2.4],[p[0],7,p[2]-18+(y-50)*.4],.05,5);}
  G.m3('panel',24,5,10,...(p=>[p[0],2.6,p[2]])(P(60,160)),6);
  /* battery yard: MV rows between the containers */
  slab('grav',2,202,166,298,.05);for(let i=0;i<10;i++)G.box('cream',3.4,2.3,2,P(10+i*16,250)[0],1.2,200,.05);
  for(const [x,y] of[[330,445],[870,445],[330,665],[870,665]]){slab('conc',x-150,y-46,x-112,y+46,.07);slab('conc',x+118,y-46,x+182,y+46,.07);slab('road',x-112,y-62,x+190,y-47,.09);slab('road',x+110,y-47,x+118,y+47,.09);
    for(let i=0;i<7;i++)G.m3('cream',3.6,3,10,x-700-117,1.6,450-y-36+i*12,3);for(let i=0;i<20;i+=2){[['pipeB',4.4],['pipeR',5]].forEach(([k,h])=>G.rod(k,[x-700+110,h,450-y-39+i*4.1],[x-700+124,h,450-y-39+i*4.1],.2,8));}[['pipeB',4.4],['pipeR',5]].forEach(([k,h])=>[124,139,154,169].forEach(q=>G.rod(k,[x-700+q-.1,h-3.4,450-y-41],[x-700+q-.1,h-3.4,450-y+41],.18,8)));
    for(let i=0;i<7;i++)G.box('galv',.25,4.4,.25,x-700+114,2.2,450-y-40+i*13);}
  place(scene,M,G);
  const C=[[330,445],[870,445],[330,665],[870,665]].map(([x,y])=>P(x,y));
  const {B,Rf}=building();const g=B.geos();place(scene,M,g,C);
  const rf=Rf.geos();place(scene,M,rf,C.slice(1));const lid=place(scene,M,rf,[C[0]]);
  const off=(L,cs)=>cs.flatMap(c=>L.map(p=>[p[0]+c[0],p[1],p[2]+c[2],p[3]]));
  const rg=rtu().geos();place(scene,M,rg,off(ROOF,C.slice(1)),{tint:1});lid.push(...place(scene,M,rg,off(ROOF,[C[0]]),{tint:1}));
  place(scene,M,cooler(),off(COOL,C),{tint:1});place(scene,M,transformer(.95),off(TRF,C));
  /* inside building A, for when its roof comes away */
  const In=new Bag();In.m3('floor',BW-1,.3,BD-1,0,.05,0,2.4);for(let i=1;i<4;i++)In.m3('white',.4,BH-1.6,BD-8,-BW/2+i*55,BH/2-.6,-3,6);In.m3('white',BW-1,5.2,.3,0,2.8,14.6,6);for(let i=0;i<4;i++)for(let k=0;k<2;k++)In.box('glass',3,2.4,.36,-82.5+i*55-10+k*20,1.5,14.6);
  /* the electrical galleries in front of the halls: switchgear, UPS and their busway */
  for(let r=0;r<4;r++)for(let i=0;i<34;i++)if(i%9!==4)In.box(r%2?'cream':'white',4.2,2.4,1.3,-104+i*6.3,1.4,19+r*6,.03);for(let r=0;r<4;r++){In.box('galv',206,.22,.3,0,4,19+r*6);In.box('lampW',200,.05,.12,0,5,22+r*6);}
  const inside=[...place(scene,M,In,[C[0]]),...place(scene,M,hallRows(),[0,1,2,3].map(i=>[C[0][0]-82.5+i*55,.15,C[0][2]-3]))];
  const TB=[];for(let r=0;r<2;r++)for(let i=0;i<17;i++)TB.push([...P(632+i*32,r?62:158),r?PI:0]);place(scene,M,turbine(),TB,{tint:1});
  const ES=[];for(let r=0;r<12;r++)for(let i=0;i<10;i++)ES.push([...P(12+i*16,205+r*7.6+(r>5?3:0)),0]);place(scene,M,ess(),ES,{tint:1});
  place(scene,M,transformer(2.6),[[...P(172,82)],[...P(172,128)]]);
  /* the line in: towers marching off to the west and south */
  const TW=[...Array(9)].map((_,i)=>[...P(-90-i*240,100-i*34),PI/2-.14]);place(scene,M,pylon(),TW);const wp=[];for(let i=-1;i<8;i++)for(const y of[30,37,44])for(const s of[-1,1]){const w=(y===37?9:7)*s,b=TW[i+1],e=i<0?[P(30,0)[0],0,350+w*2.0]:TW[i];wp.push([[e[0]+(i<0?0:w*.14),i<0?14.6:y-2.6,e[2]+(i<0?0:w)],[b[0]+w*.14,y-2.6,b[2]+w]]);}wires(scene,wp,8);
  const LP=[];for(let i=0;i<22;i++){LP.push([...P(585,-20+i*43),PI]);LP.push([...P(615,0+i*43),0]);}for(let i=0;i<26;i++)LP.push([...P(20+i*54,359),PI/2],[...P(20+i*54,577),PI/2]);place(scene,M,lampPost(),LP);
  const tr=[[],[],[]];for(let i=0;i<520;i++){const e=R();let x,y;if(e<.42){x=-120+R()*1640;y=930+R()*160;}else if(e<.62){x=1430+R()*150;y=-60+R()*1000;}else if(e<.8){x=470+R()*920;y=742+R()*110;if(Math.abs(x-600)<24||Math.abs(x-1187)<16)continue;}else{x=820+R()*340;y=262+R()*70;if(x<900&&y>270)continue;}tr[i%3].push([...P(x,y),R()*6.3,1.1+R()*1.3]);}
  tr.forEach((a,i)=>place(scene,M,treeBag(31+i*7),a,{tint:1}));
  /* cars in the lot, and on the road */
  const PK=[];for(let i=0;i<48;i++)for(const y of[272,300,312])if(R()>.32)PK.push([...P(646.5+i*3,y,.16),PI/2]);const cg=car('sedan',1).geos();[M.paint0,M.paint1,M.paint2].forEach((m,i)=>place(scene,{...M,paint:m},cg,PK.filter((_,k)=>k%3===i)));
  const go=traffic(scene,M,cg,[{a:[-2400,658],b:[2400,658],n:34,v:27},{a:[-2400,652.5],b:[2400,652.5],n:22,v:31},{a:[2400,666],b:[-2400,666],n:34,v:27},{a:[2400,671.5],b:[-2400,671.5],n:22,v:31},{a:[-104,650],b:[-104,-470],n:7,v:11},{a:[-96,-470],b:[-96,650],n:7,v:11}],.2);
  return {lid,inside,C,update:go};
}
