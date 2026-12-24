const {chromium}=require('playwright');
exports.open=async(w,h,opt={})=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:opt.gl?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]});
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:opt.dpr||1,reducedMotion:opt.rm?'reduce':'no-preference'});const p=await c.newPage();p.errs=[];
 p.on('pageerror',e=>p.errs.push('PE '+e));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))p.errs.push('CE '+m.text());});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 return {b,p};};
