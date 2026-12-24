// node ff.js out w h tier t1,t2,...   exact frames from the film, N browsers in parallel
const {open}=require('./lib.js');const fs=require('fs');
(async()=>{const [out,w,h,tier,ts,film]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});const T=ts.split(',').map(Number),N=Math.min(+(process.env.N||3),T.length);
await Promise.all([...Array(N)].map(async(_,k)=>{const {b,p}=await open(+w,+h,{gl:1});await p.goto('http://localhost:4321/_dev.html?tier='+tier+'&f='+(film||'space'));
 try{await p.waitForFunction('window.ok',{timeout:90000});}catch(e){console.log('BOOT',p.errs.slice(0,3).join('\n').slice(0,3000));await b.close();return;}
 for(let i=k;i<T.length;i+=N){const a=Date.now();const r=await p.evaluate(t=>film.render(t),T[i]);await p.screenshot({path:`${out}/${String(T[i].toFixed(2)).padStart(6,'0')}.png`});console.log(T[i],JSON.stringify(r),Date.now()-a+'ms');}
 if(p.errs.length)console.log(p.errs.slice(0,3).join('\n').slice(0,2500));await b.close();}));})();
