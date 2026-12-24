// bursts of consecutive frames at 30 fps: single-frame reversals = flicker, block second difference = pop
const {open}=require('./lib.js');const fs=require('fs');
(async()=>{const [out,film,t0,t1,step,W,H]=process.argv.slice(2);const N=+(process.env.N||4);const T=[];for(let t=+t0;t<+t1;t+=+step)T.push(t);const rows=[];const errs=[];
await Promise.all([...Array(N)].map(async(_,k)=>{const {b,p}=await open(+W||640,+H||360,{gl:1});await p.goto('http://localhost:4321/_dev.html?tier='+(process.env.TIER||1)+'&f='+film);await p.waitForFunction('window.ok',{timeout:120000});
 while(T.length){const t=T.shift();const r=await p.evaluate(async t0=>{const cv=film.renderer.domElement,gl=film.renderer.getContext(),w=cv.width,h=cv.height,px=new Uint8Array(w*h*4),F=[];
   for(let i=0;i<5;i++){film.render(t0+i/30);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);const L=new Float32Array(w*h);for(let j=0;j<w*h;j++)L[j]=px[j*4]*.21+px[j*4+1]*.72+px[j*4+2]*.07;F.push(L);}
   let fl=0,mx=0;const bx=32,by=18,bl=F.map(()=>new Float32Array(bx*by));const acc=new Float32Array(bx*by);
   for(let j=0;j<w*h;j++){const B=((j/w|0)*by/h|0)*bx+((j%w)*bx/w|0);for(let i=0;i<5;i++)bl[i][B]+=F[i][j];let s=0;for(let i=1;i<4;i++){const a=F[i][j]-F[i-1][j],c=F[i][j]-F[i+1][j];if(a*c>0){const q=Math.min(Math.abs(a),Math.abs(c));if(q>22)s++;}}if(s>1){fl++;acc[B]++;}}
   const n=w*h/(bx*by);let pop=0;for(let i=1;i<4;i++)for(let q=0;q<bx*by;q++)pop=Math.max(pop,Math.abs(bl[i+1][q]-2*bl[i][q]+bl[i-1][q])/n);let hb=0;acc.forEach((v,q)=>{if(v>acc[hb])hb=q;});
   return [t0,fl/(w*h)*100,pop,[(hb%bx+.5)/bx,1-((hb/bx|0)+.5)/by].map(x=>+x.toFixed(2)),acc[hb]/n];},t);
  rows.push(r);fs.writeFileSync(out,JSON.stringify(rows.sort((a,b)=>a[0]-b[0])));}
 errs.push(...p.errs);await b.close();}));console.log('DONE',rows.length,errs.slice(0,3));})();
