const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const dir=process.argv[2], mode=process.argv[3];const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+dir+'/index.html');await p.waitForTimeout(1500);
await p.evaluate(async()=>{await Promise.all(['72px "Bungee"','700 40px "Space Mono"','800 40px "Be Vietnam Pro"','600 40px "Be Vietnam Pro"','700 40px "Be Vietnam Pro"'].map(f=>document.fonts.load(f,'Ảnh đẹp ữ')));await document.fonts.ready;});
await p.addScriptTag({path:dir+'/promo.js'});
const N=await p.evaluate(()=>window.__promoFrames);const out=dir+'/frames';fs.mkdirSync(out,{recursive:true});
const list=mode==='preview'?[45,200,330,420,450,560,690]:Array.from({length:N},(_,i)=>i);
for(const f of list){const d=await p.evaluate(f=>window.__promo(f),f);fs.writeFileSync(path.join(out,(mode==='preview'?'p':'')+String(f).padStart(4,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'));}
console.log('frames',list.length,errs.join('\n')||'no errors');await b.close();})();
