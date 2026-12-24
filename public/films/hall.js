/* ============================================================
   INSIDE A HALL. Today: liquid-cooled racks of horizontal trays, eight
   rows of 56. Next: one-megawatt racks of vertical blades, fed at
   800 V DC. Fronts face the cold aisle the camera walks: x = 0, down -z.
   ============================================================ */
import * as T from 'three';
import {Bag,R,reseed,mbox,place} from './land.js';
const PI=Math.PI;

function rackToday(){const B=new Bag();B.lite=1;const w=.6,h=2.36,d=1.1,f=d/2;
  B.box('black',w-.02,h,d-.1,0,h/2+.03,-.05);[-1,1].forEach(s=>B.box('dark',.028,h+.04,.05,s*(w/2-.014),h/2+.04,f-.01));B.box('dark',w,.05,d,0,h+.05,0);B.box('dark',w,.07,d,0,.035,0);
  let y=.13;const tray=(k,hh)=>{B.box(k,.535,hh-.007,.03,0,y+hh/2,f-.02);y+=hh;return y-hh/2;};
  for(let i=0;i<4;i++){const c=tray('galv',.05);for(let j=0;j<6;j++){B.box('dark',.075,.036,.012,-.215+j*.086,c,f);B.box('ledG',.006,.006,.006,-.188+j*.086,c+.01,f+.008);}}
  const compute=()=>{const c=tray('mesh',.052);[-1,1].forEach(s=>{B.box('nickel',.012,.036,.030,s*.246,c,f+.008);B.box('steel',.05,.007,.012,s*.215,c-.018,f+.008);});B.box('black',.13,.026,.012,-.10,c,f-.002);for(let j=0;j<4;j++)B.box('fibA',.012,.011,.03,-.145+j*.03,c,f+.014);B.box('ledG',.007,.007,.006,.17,c+.012,f);B.box('ledB',.007,.007,.006,.185,c+.012,f);};
  for(let i=0;i<10;i++)compute();for(let i=0;i<9;i++){const c=tray('nickel',.049);[-1,1].forEach(s=>B.box('dark',.014,.034,.028,s*.246,c,f+.008));for(let j=0;j<9;j++)B.box('black',.034,.018,.01,-.18+j*.045,c,f-.001);B.box('ledA',.007,.007,.006,.222,c+.010,f);}for(let i=0;i<8;i++)compute();
  for(let i=0;i<4;i++){const c=tray('galv',.05);for(let j=0;j<6;j++)B.box('dark',.075,.036,.012,-.215+j*.086,c,f);}
  /* fibre dressed down both rails */
  [-1,1].forEach(s=>{for(let k=0;k<3;k++)B.pipe(k===1?'fibY':'fibA',[[s*(.268+k*.006),h+.3,f-.10+k*.014],[s*(.272+k*.005),h-.05,f+.02+k*.008],[s*(.272+k*.004),1.6,f+.024+k*.006],[s*.268,.75-k*.1,f+.02]],.006,18,5);});return B;}
function rackNext(){const B=new Bag();B.lite=1;const w=1.2,h=2.5,d=1.4,f=d/2;   /* four canisters of eighteen vertical blades, power above and below */
  B.box('black',w-.02,h,d-.1,0,h/2+.03,-.05);[-1,1].forEach(s=>B.box('steel',.045,h+.05,.07,s*(w/2-.022),h/2+.04,f));B.box('steel',w,.06,d,0,h+.05,0);B.box('dark',w,.08,d,0,.04,0);
  for(let c=0;c<4;c++){const y=.20+c*.515;B.box('steel',1.10,.026,.05,0,y+.498,f);for(let i=0;i<18;i++){const x=-.514+i*.0605;B.box(i%2?'mesh':'nickel',.053,.468,.034,x,y+.245,f-.014);B.box('dark',.030,.07,.026,x,y+.045,f+.012);B.box('dark',.030,.05,.026,x,y+.445,f+.012);B.cyl('pipeB',.0085,.05,x-.010,y+.12,f+.022,8,PI/2);B.cyl('pipeR',.0085,.05,x+.010,y+.12,f+.022,8,PI/2);B.box(i%6===5?'ledB':'ledG',.012,.006,.006,x,y+.39,f+.006);}}
  for(let j=0;j<8;j++){B.box('galv',.125,.12,.03,-.47+j*.134,2.36,f);B.box('orange',.05,.016,.02,-.47+j*.134,2.33,f+.012);}
  /* the manifolds: thick, one each side, with a quick connect at every canister */
  [-1,1].forEach(s=>{const k=s<0?'pipeB':'pipeR';B.rod(k,[s*.575,.12,f+.055],[s*.575,2.9,f+.055],.034,12);for(let c=0;c<4;c++){const y=.32+c*.515;B.cyl('nickel',.043,.045,s*.575,y,f+.055,14);B.pipe(k,[[s*.575,y,f+.06],[s*.555,y,f+.10],[s*.52,y,f+.05]],.015,12,8);}});return B;}
/* what hangs over one rack: a power tap, two hoses with valves, the fibre drop */
function over(next){const B=new Bag();B.lite=1;const w=next?1.2:.6,z=next?.35:.12,r=next?.036:.024;
  B.box(next?'orange':'dark',w*.5,.15,.2,-w*.1,3.30,-.32);B.pipe('black',[[-w*.1,3.22,-.32],[-w*.1,2.95,-.36],[-w*.16,2.75,-.3],[-w*.16,2.46,-.3]],next?.03:.018,16,7);if(next)B.pipe('orange',[[w*.06,3.22,-.32],[w*.06,2.95,-.38],[w*.02,2.75,-.3],[w*.02,2.5,-.3]],.028,16,7);
  [['pipeB',-1],['pipeR',1]].forEach(([k,s])=>{const y=3.62;B.pipe(k,[[s*w*.22,y,z+s*.16],[s*w*.22,y-.35,z+s*.13],[s*w*.26,2.85,z],[s*w*.26,2.45,z-.05]],r,18,8);B.cyl('nickel',r*1.7,.07,s*w*.22,y-.22,z+s*.145,12);B.box('red',.09,.014,.02,s*w*.22+.03,y-.22,z+s*.145+r*2);});
  for(let k=0;k<(next?6:4);k++)B.pipe(k%2?'fibY':'fibA',[[-w*.36+k*.02,3.02,.36+k*.012],[-w*.38+k*.018,2.9,.46+k*.01],[-w*.40+k*.012,2.72,.50],[-w*.42+k*.006,2.42,.46]],.0075,14,5);return B;}

export function buildHall(scene,M,next){
  reseed(5);const rw=next?1.5:.6,cols=next?26:56,L=cols*rw,g=(next?rackNext():rackToday()).geos(),aisle=next?1.65:1.28,dp=next?1.4:1.1,at=[],ov=[];
  /* rows come in pairs, front to front; only the pair the camera walks between is built in full */
  const RX=[];for(let a=-2;a<=1;a++){const c=a*(2*aisle+2*dp+(next?1.9:1.3));RX.push([c-aisle-dp/2,PI/2],[c+aisle+dp/2,-PI/2]);}
  const bk=[];RX.forEach(([x,ry],q)=>{for(let i=0;i<cols;i++){const z=-(i+.5)*rw,p=[x,0,z,ry];(q===4||q===5?at:bk).push(p);if(q>2&&q<7)ov.push(p);}});{const L=new Bag();L.box('black',rw-.03,2.4,dp-.05,0,1.22,0);L.box('dark',rw-.01,.06,dp,0,2.45,0);place(scene,M,L,bk);}
  place(scene,M,g,at);place(scene,M,over(next),ov,{cast:false});
  const B=new Bag();B.lite=1;const W=next?46:34,x0=-W/2-aisle-1.5,H=next?6.2:5.4;
  B.m3('floor',W+14,.2,L+34,-3,-.1,-L/2,.6);B.m3('wall',W+14,.2,L+34,-3,H+.6,-L/2,6);
  RX.forEach(([x,ry])=>{const s=ry>0?1:-1;   /* s: which way the fronts face */
    B.box('grate',.42,.03,L+1,x+s*.42,3.0,-L/2);[-1,1].forEach(q=>B.box('galv',.025,.11,L+1,x+s*.42+q*.21,3.05,-L/2));
    for(let k=0;k<9;k++){const p=[];for(let i=0;i<=24;i++)p.push([x+s*.42-.16+k*.04+.014*Math.sin(i*1.7+k*2),3.035+(k%3)*.017,1-(L+2)*i/24]);B.pipe(k%3===1?'fibY':'fibA',p,.013,72,5);}
    B.box(next?'orange':'galv',next?.16:.12,next?.20:.16,L+1.4,x-s*.32,3.45,-L/2);B.box('lampC',.012,.02,L,x-s*.32+s*(next?.086:.066),3.45,-L/2);
    [['pipeB',-.16],['pipeR',.16]].forEach(([k,o])=>{const z=x+s*(next?.35:.12)*1;B.rod(k,[z+o*s*1,3.70,1.4],[z+o*s,3.70,-L-2.4],next?.12:.085,14);for(let i=0;i<=L/3;i++)B.cyl('galv',next?.135:.10,.05,z+o*s,3.70,-i*3,14,PI/2);});
    for(let i=0;i<=L/2.4;i++){const z=-i*2.4;B.rod('galv',[x+.62,2.98,z],[x+.62,H+.5,z],.008,4);B.rod('galv',[x-.62,2.98,z],[x-.62,H+.5,z],.008,4);B.box('galv',1.3,.045,.045,x,2.965,z);B.box('galv',1.3,.045,.045,x,3.90,z);}});
  /* ceiling: light lines over every cold aisle, ducts and beams between */
  for(let a=-2;a<=1;a++){const c=a*(2*aisle+2*dp+(next?1.9:1.3));for(let i=0;i<L/2.4;i++){B.box('lampW',.16,.03,1.9,c,4.28,-1.2-i*2.4);B.box('white',.26,.07,2.0,c,4.33,-1.2-i*2.4);B.rod('galv',[c,4.35,-.5-i*2.4],[c,H+.5,-.5-i*2.4],.006,4);}}
  for(let i=0;i<=L/6+1;i++)B.box('dark',W+14,.34,.22,-3,H+.35,3-i*6);
  /* the far end: cooling units in line, their mains, the network row, a lit door */
  const ze=-L-6;B.m3('panel',W+14,H+.6,.3,-3,(H+.6)/2,ze-5.5,6);B.m3('panel',W+14,H+.6,.3,-3,(H+.6)/2,16,6);[-1,1].forEach(s=>B.m3('panel',.3,H+.6,L+34,-3+s*(W+14)/2,(H+.6)/2,-L/2,6));
  for(let i=0;i<(next?12:14);i++){const x=-W/2-1+i*(next?3.4:2.5);B.box('white',next?2.2:1.5,2.3,1.2,x,1.2,ze-1.5,.03);B.box('black',next?1.9:1.2,.5,.03,x,1.95,ze-.88);B.box('ledB',.32,.16,.02,x-.25,2.0,ze-.86);B.box('ledG',.03,.03,.02,x+.3,2.05,ze-.86);B.m3('louvre',next?1.9:1.2,1.1,.03,x,.85,ze-.88,.8);
    B.rod('pipeB',[x-.35,2.3,ze-1.5],[x-.35,3.7,ze-1.5],.11,12);B.rod('pipeR',[x+.35,2.3,ze-1.5],[x+.35,4.2,ze-1.5],.11,12);[-.35,.35].forEach(o=>{B.cyl('nickel',.16,.1,x+o,2.7,ze-1.5,16);B.add('red',new T.TorusGeometry(.12,.014,6,20),x+o,2.95,ze-1.28);});}
  B.rod('pipeB',[-W/2-5,3.7,ze+3.6],[W/2+2,3.7,ze+3.6],.24,18);B.rod('pipeR',[-W/2-5,4.25,ze+3.6],[W/2+2,4.25,ze+3.6],.24,18);B.rod('pipeB',[-W/2-5,3.7,ze-1.5],[W/2+2,3.7,ze-1.5],.24,18);B.rod('pipeR',[-W/2-5,4.25,ze-1.5],[W/2+2,4.25,ze-1.5],.24,18);
  B.box('lampW',.7,.16,.04,0,2.75,ze-5.3);B.box('white',1.9,2.4,.1,0,1.2,ze-5.3);B.box('glass',.7,1.6,.12,-.45,1.35,ze-5.28);B.box('glass',.7,1.6,.12,.45,1.35,ze-5.28);
  if(next){/* the solid-state transformers at the near end, medium voltage in, 800 V DC out */
    for(let i=0;i<8;i++){const x=-20+i*4.6;if(Math.abs(x)<2)continue;B.box('white',3.2,2.6,1.4,x,1.3,3.4,.03);for(let k=0;k<4;k++){B.box('dark',.03,2.2,.03,x-1.15+k*.78,1.3,2.69);B.m3('louvre',.6,.5,.03,x-1.17+k*.78,.55,2.69,.6);B.box('ledG',.03,.03,.02,x-1.17+k*.78,2.2,2.69);}B.box('orange',.16,1.0,.2,x,3.1,3.2);}}
  place(scene,M,B,[[0,0,0]]);
  return {L,H,aisle};
}
