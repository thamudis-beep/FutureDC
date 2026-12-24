/* ============================================================
   THREE STAGES OF THE DATA CENTER — the cloud era, today, and AGI:
   three real places at full size, cut together. One idea to a shot.
   ============================================================ */
import * as T from 'three';
import {makeAir,landMaterials,canvas,R,reseed} from './land.js';
import {buildCampus,P} from './campus.js';
import {buildHall} from './hall.js';
import {buildCloud,HOTEL,COLO,CLOUD} from './cloud.js';
import {buildYard,yardMaterials} from './yard.js';
import {buildNext,links,PLANT} from './next.js';
import {makeSky,RE} from './earth.js';
import {SHADOW} from './satellite.js';

const GREY='#a3abba',AMBER='#e0a355',CYAN='#57c7dd';
const THESIS=[{t:'Cloud era',c:GREY,rows:['Metro data center','Regional cloud campus','Grid power','4–8 kW rack density']},{t:'Today',c:AMBER,rows:['1 GW campus','BTM and grid power','~140 kW rack density']},{t:'AGI',c:CYAN,rows:['5–10 GW campuses + edge','Nuclear and orbital compute','1 MW rack density']}];
/* the planet, seen from D radii out over a latitude and longitude; shift pushes it off centre */
const G0=[24,-52],globe=(lat,lon,D,sh=0)=>{const f=a=>a*Math.PI/180,E=(a,o)=>[Math.cos(f(a))*Math.cos(f(o)),Math.cos(f(a))*Math.sin(f(o)),Math.sin(f(a))],p=E(lat,lon),[a,o]=G0,No=[-Math.sin(f(a))*Math.cos(f(o)),-Math.sin(f(a))*Math.sin(f(o)),Math.cos(f(a))],Ea=[-Math.sin(f(o)),Math.cos(f(o)),0],Up=E(a,o),dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const d=new T.Vector3(dot(p,No),dot(p,Up),dot(p,Ea)),pole=new T.Vector3(No[2],Up[2],Ea[2]),r=new T.Vector3().crossVectors(d.clone().negate(),pole).normalize(),c=new T.Vector3(0,-RE,0).addScaledVector(r,sh*RE);return {d:d.clone(),q:c.toArray(),p:c.clone().addScaledVector(d,D*RE).toArray(),up:pole.toArray()};};
const g1=globe(30,-92,4.3,-.44),g2=globe(34,4,4.1,-.44),g3=globe(28,30,4.7,-.36),g4=globe(34,66,5.2,-.36);

const TD={place:'today',far:16000,grade:[1.42,1.42]};
/* one place as a panel of the split frame */
const LOOK=[{place:'cloud',fov:42,near:5,far:14000,ao:4,exp:1.25},{...TD,fov:46,near:8,shadow:[0,0,0,820],ao:5},{place:'next',fov:42,near:5,far:16000,ao:4,exp:1.25}];
const V3=(i,cam,tgt,o={})=>({...LOOK[i],cam,tgt,...o});
const NAMES=THESIS.map(x=>({...x,rows:[]}));
const C1=[[-10,290,380],[66,-10,-400]],D0=[P(-60,-190,150),P(500,330,0)],N0=[[-470,120,230],[60,30,-620]];
const shots=[
  /* all three at once, then one by one; from here each stage opens out of its own panel and closes back into it */
  {id:'open',dur:16.8,open:0,fadeIn:2,cap:{at:'three',eras:THESIS,in:5.5,step:2.7,lit:1,out:15.6},title:{t:'Three stages of the data center',in:.8,out:5.4},views:[
    V3(0,[[-60,70,310],[-150,92,270]],[[4,40,0],[8,30,10]]),
    V3(1,[P(60,-330,190),P(-60,-190,150)],[P(520,300,0),P(500,330,0)]),
    V3(2,[[-470,120,230],[-380,112,190]],[[60,30,-620],[70,30,-620]])]},
  /* the cloud era: one beat, over downtown and out to the edge of town */
  {id:'cloud',dur:11.4,place:'cloud',cam:[[-150,92,270],[-110,200,360],[-10,290,380]],tgt:[[8,30,10],[60,8,-180],[66,-10,-400]],fov:42,near:5,far:14000,ao:4,exp:1.25,cap:{t:'Cloud era',rows:[['Rack power','4–8 kW'],['Downtown','Carrier hotel · colocation'],['Out of town','Regional cloud campus']],in:1},
    tags:[{at:[HOTEL[0]+13,98,HOTEL[2]+18],l:'Carrier hotel',in:2,h:26},{at:[COLO[0],18,COLO[2]],l:'Colocation facility',in:3,h:44},{at:[CLOUD[0],20,CLOUD[2]+60],l:'Regional cloud campus',in:6.5,h:40}]},
  /* today */
  {id:'to-today',dur:3.6,from:0,open:1,cap:{at:'three names',eras:NAMES,in:.5,step:0,out:2.7},views:[V3(0,[C1[0],[-6,292,384]],[C1[1]]),V3(1,[P(-78,-206,154),D0[0]],[D0[1]]),V3(2,[N0[0]],[N0[1]])]},
  {id:'campus',dur:12,...TD,cam:[P(-60,-190,150),P(300,-270,112)],tgt:[P(500,330,0),P(655,330,0)],fov:46,near:8,shadow:[0,0,0,820],ao:5,cap:{t:'1 GW campus',d:'Four buildings of four liquid-cooled halls, hybrid power: grid, gas and batteries.',rows:[['Rack power','~140 kW'],['IT load','1 GW'],['Facility load','~1.2 GW · PUE ~1.2'],['Racks','~7,100']],in:1}},
  {id:'halls',dur:11,...TD,cam:[P(262,292,86),P(372,304,74)],tgt:[P(306,424,0),P(322,430,0)],fov:46,near:5,shadow:[-370,0,5,150],ao:2.4,exp:1.15,cap:{t:'One building',rows:[['Campus','4 buildings'],['Building','4 halls · 250 MW'],['Hall','~440 racks · ~62 MW'],['Total','16 halls · 1 GW']],in:1},
    tags:[0,1,2,3].map(i=>({at:P(247.5+i*55,462,5),l:'Hall '+(i+1),in:4.4+i*.45,h:46}))},
  {id:'hall',dur:13,place:'hall',cam:[[.15,1.78,2.0],[-.1,1.62,-20]],tgt:[[-.3,1.75,-9],[.15,1.6,-36]],fov:54,near:.05,far:200,shadow:[0,0,-17,24],ao:.35,aper:.02,exp:1.15,cap:{t:'Inside a hall',d:'GB200 NVL72 racks, liquid-cooled, in rows. Networking and cooling at the end of the hall.',rows:[['Per rack','~140 kW'],['Per hall','~440 racks · ~62 MW']],in:1}},
  {id:'power',dur:10,...TD,cam:[P(606,-34,24),P(770,-50,17)],tgt:[P(770,110,7),P(900,100,9)],fov:40,near:2,shadow:[180,0,340,330],ao:2.5,cap:{t:'Power',d:'Hybrid: a 345 kV grid substation and behind-the-meter gas turbines.',rows:[['Gas turbines','34 × 35 MW'],['Grid','345 kV substation']],in:.8}},
  {id:'grid',dur:6,...TD,cam:[P(96,12,3.4),P(122,17,4.2)],tgt:[P(150,100,8.5),P(170,100,8.5)],fov:50,near:1,shadow:[-560,0,350,170],ao:1.6,tags:[{at:P(172,105,15),l:'345 kV grid substation',in:.6,h:40}]},
  {id:'ess',dur:5.4,...TD,cam:[P(-14,196,10),P(40,188,7)],tgt:[P(70,250,1),P(112,250,1.5)],fov:42,near:1,shadow:[-610,0,200,130],ao:1.2,cap:{t:'ESS batteries',d:'Load shaping, ramp and backup.',rows:[['Containers','120']],in:.8}},
  /* AGI */
  {id:'to-agi',dur:3.6,from:1,open:2,cap:{at:'three names',eras:NAMES,in:.5,step:0,out:2.7},views:[V3(0,[[-60,70,310]],[[4,40,0]]),V3(1,[P(40,188,7),P(42,187,7.4)],[P(112,250,1.5)],{fov:42,near:1,shadow:[-610,0,200,130],ao:1.2}),V3(2,[[-500,124,250],N0[0]],[N0[1]])]},
  {id:'infer',dur:14,place:'globe',cam:[g1.p,g2.p],tgt:[g1.q,g2.q],up:g1.up,fov:32,exp:1.5,cap:{t:'Global inference',d:'Inference buildings in every metro, connected.',rows:[['Per building','10–50 MW'],['Racks','20–60 kW']],in:1.2}},
  {id:'orbit',dur:8,place:'globe',cam:[g3.p,g4.p],tgt:[g3.q,g4.q],up:g3.up,fov:32,exp:1.5,cap:{t:'Orbital compute',in:.8}},
  {id:'train',dur:11,place:'next',cam:[[-560,90,330],[-160,150,250]],tgt:[[-60,10,-420],[40,10,-560]],fov:42,near:5,far:16000,ao:4,exp:1.25,cap:{t:'Training campus',rows:[['Scale','5–10 GW'],['Power','Nuclear']],in:1}},
  {id:'nuke',dur:9,place:'next',cam:[[-430,42,-870],[-180,60,-850]],tgt:[[20,62,-1180],[150,74,-1180]],fov:46,near:3,far:16000,ao:4,exp:1.25,cap:{t:'Nuclear power',rows:[['Scale','5–10 GW']],in:.8}},
  {id:'mw',dur:14,place:'mw',cam:[[.62,1.42,-2.0],[.42,1.6,-5.2],[-.05,1.72,-8.2]],tgt:[[-1.35,1.40,-4.3],[-1.0,1.55,-10.5],[.1,1.62,-30]],fov:54,near:.05,far:200,shadow:[0,0,-17,26],ao:.35,aper:.02,exp:1.2,cap:{t:'1 MW racks',d:'Next-generation racks (Rubin Ultra, Feynman) at 1 MW each, liquid-cooled. Fed at 800 V DC through solid-state transformers.',rows:[['Per rack','1 MW'],['Power','800 V DC · solid-state transformers']],in:1}},
  {id:'robots',dur:9,place:'yard',cam:[[-37,2.2,6],[-28,1.9,8.6]],tgt:[[-18,1.7,-6],[-8,1.5,-3]],fov:42,near:.2,far:6000,shadow:[-12,0,-8,30],ao:.5,live:1,cap:{t:'Physical AI',d:'Robots, humanoids, autonomous vehicles, drones, served from the edge.',in:.8}},
  {id:'fleet',dur:10,place:'yard',cam:[[9,1.7,14.6],[33,2.6,13.2]],tgt:[[19,1.0,23],[17,1.4,21]],fov:44,near:.2,far:6000,shadow:[14,0,2,62],ao:.8,live:1,tags:[{at:[19.5,2.3,23],l:'Autonomous cars',in:1,h:24}]},
  /* and all three again */
  {id:'close',dur:14,cap:{at:'three',eras:THESIS,in:.5,step:2.6},fadeOut:2.6,views:[
    V3(0,[[-60,70,310],[-30,84,360]],[[4,40,0]]),V3(1,[P(-60,-190,150),P(20,-330,200)],[P(500,330,0),P(520,300,0)]),V3(2,[[-380,112,190],[-470,140,280]],[[70,30,-620],[60,30,-620]])]}
];

export default base=>({name:'Three stages of the data center',shots,exposure:1,bloom:.055,grade:[1.26,1.2],near:.1,far:8000,skyNear:.001,skyFar:1000,poster:3,music:{src:base+'films/footprint.mp3',gain:.85,fadeOut:.6},
  stages:[{n:'Cloud era',c:GREY,at:'cloud'},{n:'Today',c:AMBER,at:'campus'},{n:'AGI',c:CYAN,at:'infer'}],
  chapters:[{n:'Then and next',at:'open'},{n:'Cloud era',at:'cloud'},{n:'1 GW campus',at:'campus'},{n:'Data halls',at:'halls'},{n:'Power',at:'power'},{n:'Inference',at:'infer'},{n:'Training',at:'train'},{n:'1 MW racks',at:'mw'},{n:'Physical AI',at:'robots'},{n:'All three',at:'close'}],
  build({renderer}){
    const M=Object.assign(landMaterials(),yardMaterials());
    const rf=(em)=>canvas(1024,256,(x,w,h)=>{x.fillStyle=em?'#000':'#14171b';x.fillRect(0,0,w,h);const n=16,s=w/n;for(let i=0;i<n;i++){if(!em){x.fillStyle='#3a4048';x.fillRect(i*s,0,2,h);}for(let j=0;j<18;j++){const y=6+j*13.6;if(em){x.fillStyle=R()>.3?'#3fe58a':'#58b8ff';x.fillRect(i*s+6+(j%3)*3,y+4,5,3);x.fillStyle='rgba(120,190,255,.25)';x.fillRect(i*s+18,y+5,34,2);}else{x.fillStyle=j>6&&j<11?'#565d66':'#262b31';x.fillRect(i*s+4,y,s-8,11);}}}});
    M.rackF=new T.MeshStandardMaterial({map:rf(0),emissiveMap:rf(1),emissive:0xffffff,emissiveIntensity:2.2,roughness:.5,metalness:.4,vertexColors:true});[M.rackF.map,M.rackF.emissiveMap].forEach(t=>t.repeat.set(3.5,1));
    M.mesh=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:.75,vertexColors:true,map:canvas(256,64,(x,w,h)=>{x.fillStyle='#5c6269';x.fillRect(0,0,w,h);x.fillStyle='#0b0d10';for(let j=0;j<10;j++)for(let i=0;i<43;i++){x.beginPath();x.arc(i*6+(j%2)*3,j*6.4+3,2.1,0,7);x.fill();}})});
    M.nickel=new T.MeshStandardMaterial({color:0xcfcac0,roughness:.34,metalness:1,vertexColors:true});
    M.lampH=new T.MeshBasicMaterial({color:new T.Color(1.6,1.0,.5)});M.pond=new T.MeshStandardMaterial({color:0x0c1518,roughness:.06,metalness:.1,vertexColors:true});
    M.winC=new T.MeshBasicMaterial({color:new T.Color(1.5,1.9,2.3)});M.tower=new T.MeshStandardMaterial({color:0xb9b2a6,roughness:.95,vertexColors:true});M.towerIn=new T.MeshStandardMaterial({color:0x5b564e,roughness:1,vertexColors:true,side:T.BackSide});
    const light=(c,i,sz=SHADOW)=>{const l=new T.DirectionalLight(new T.Color(...c),i);l.castShadow=true;l.shadow.mapSize.set(sz,sz);return l;};
    const places={};
    {const sunD=new T.Vector3(-.80,.23,.36).normalize(),air=makeAir({sun:sunD,zen:[.05,.15,.46],hor:[.80,.62,.50],glow:[3.0,1.45,.55],gnd:[.15,.13,.09],g1:.40,g2:1.2,disc:60,cloud:.9}),scene=new T.Scene();
      scene.environment=air.env(renderer);scene.environmentIntensity=.85;scene.fog=new T.FogExp2(new T.Color(.72,.56,.46),.00013);const sun=light([1,.70,.42],8.5);scene.add(sun,sun.target);
      places.today={scene,air,sun,sunDir:sunD,vis:1,c:buildCampus(scene,M,air)};}
    const room=(next)=>{const sunD=new T.Vector3(.10,1,.16).normalize(),air=makeAir({sun:sunD,zen:next?[.62,.72,.85]:[.80,.84,.88],hor:next?[.07,.09,.13]:[.12,.13,.15],glow:[.3,.3,.3],gnd:[.12,.13,.14],g1:.2,g2:0}),scene=new T.Scene();scene.environment=air.env(renderer);scene.environmentIntensity=.9;scene.fog=new T.FogExp2(new T.Color(.30,.36,.44),.006);
      const sun=light([.92,.96,1],1.5);scene.add(sun,sun.target);buildHall(scene,M,next);return {scene,air,sun,sunDir:sunD,vis:0};};
    places.hall=room(false);places.mw=room(true);
    const dusk=(o)=>{const sunD=new T.Vector3(...o.sun).normalize(),air=makeAir({...o,sun:sunD}),scene=new T.Scene();scene.environment=air.env(renderer);scene.environmentIntensity=o.env;scene.fog=new T.FogExp2(new T.Color(...o.fog),o.fd);const mD=new T.Vector3(...o.moon).normalize(),sun=light(o.mc,o.mi);scene.add(sun,sun.target);return {scene,air,sun,sunDir:mD,vis:0};};
    places.cloud=dusk({sun:[-.55,-.045,-.83],zen:[.022,.055,.17],hor:[.30,.26,.32],glow:[1.5,.60,.26],gnd:[.045,.045,.055],g1:.35,g2:.35,cloud:.9,env:1.25,fog:[.20,.19,.27],fd:.00030,moon:[.5,.7,.45],mc:[.55,.70,1],mi:.55});places.cloud.c=buildCloud(places.cloud.scene,M,places.cloud.air);
    places.next=dusk({sun:[.45,-.02,-.89],zen:[.016,.045,.15],hor:[.34,.24,.26],glow:[2.0,.78,.28],gnd:[.04,.04,.05],g1:.42,g2:.6,cloud:1,env:1.25,fog:[.22,.17,.21],fd:.00022,moon:[-.5,.62,.6],mc:[.55,.70,1],mi:.55});places.next.c=buildNext(places.next.scene,M,places.next.air);
    places.yard=dusk({sun:[.50,.24,-.62],zen:[.10,.24,.55],hor:[.78,.80,.84],glow:[1.8,1.35,.85],gnd:[.22,.21,.20],g1:.40,g2:.8,disc:50,cloud:.8,env:1.0,fog:[.66,.68,.72],fd:.00030,moon:[.50,.42,-.40],mc:[1,.86,.68],mi:5});places.yard.c=buildYard(places.yard.scene,M,places.yard.air);
    const sunG=globe(-14,-152,1).d,sky=makeSky({renderer,base,sunDir:sunG,sunE:5.2,lat:G0[0],lon:G0[1],az:0,altitude:0}),net=links(sky,1),sz=new T.Vector2(),
      ai=sky.track([{inc:97.5,alt:930000,planes:14,spread:34,per:300}],0x9fe6ff,1,1.0);
    places.globe={scene:new T.Scene(),air:{sky:sky.scene,update(t,cam){renderer.getDrawingBufferSize(sz);const d=renderer.getPixelRatio();sky.update(t,cam,sz.x,sz.y,d);sky.starK.value=.2;sky.U.cityK.value=7;sky.U.moonK.value=5;const a=shots.find(s=>s.id==='infer'),b=shots.find(s=>s.id==='orbit'),k=Math.min(1,Math.max(0,(t-a.t0-.8)/2.5)),o=Math.min(1,Math.max(0,(t-b.t0-.3)/2));net.update(t,k*(1-.55*o),cam,sz.y,d);ai.set(o,t*.012);}},sunDir:sunG,vis:0};
    let c=places.cloud;
    const W={scene:c.scene,sky:c.air.sky,sun:c.sun,sunDir:c.sunDir,moving:false,ready:sky.ready,scenes:Object.values(places).flatMap(p=>[p.scene,p.air.sky]),sunVis:()=>c.vis,
      /* one shadow map for the whole film: it is redrawn at every cut that uses it, so the place on screen takes it from the last */
      cut(s){c=places[s.place];if(s.shadow&&!c.sun.shadow.map){const from=Object.values(places).find(p=>p.sun&&p.sun.shadow.map);if(from){c.sun.shadow.map=from.sun.shadow.map;from.sun.shadow.map=null;}}W.scene=c.scene;W.sky=c.air.sky;W.sun=c.sun;W.sunDir=c.sunDir;},
      update(t,s,u,e,cam){c.air.update(t,cam);W.moving=false;if(c.c&&c.c.update)c.c.update(t);
        if(s.place==='today'){const h=s.id==='halls'?Math.min(1,Math.max(0,(t-s.t0-1.2)/3)):0,k=h*h*(3-2*h);c.c.lid.forEach(m=>{m.position.y=k*90;m.visible=k<.98;});W.moving=s.id==='halls'&&(h>0&&h<1||h!==c.h);c.h=h;}},dispose(){sky.noise.dispose();}};
    return W;
  }});
