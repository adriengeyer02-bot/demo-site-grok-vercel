const fs=require('fs'),{compute}=require('/home/claude/demo-site-grok-vercel/api/_engine.js');
const R=JSON.parse(fs.readFileSync('/tmp/raw.json')),ecb=JSON.parse(fs.readFileSync('/tmp/ecb.json')),g=JSON.parse(fs.readFileSync('/tmp/paxg.json'));
for(const k in R.crypto)delete R.crypto[k]['2026-12-23'];delete g['2026-12-23'];
const raw={ecb,fred:R.fred,crypto:R.crypto,gold:g};
console.time('c');const s=compute(raw);console.timeEnd('c');const j=JSON.stringify(s);fs.writeFileSync('/tmp/snap.json',j);console.log(s.asof,s.meta.length,j.length);
const r=new Int16Array(Uint8Array.from(Buffer.from(s.r,'base64')).buffer),ix=Object.fromEntries(s.meta.map((m,i)=>[m.id,i])),h=(a,b)=>[0,1,2,3,4,5].map(w=>{let i=Math.max(ix[a],ix[b]),k=Math.min(ix[a],ix[b]);return r[(i*(i+1)/2+k)*6+w]/1e4});
for(const p of Object.keys(s.roll))console.log(p,h(...p.split(' ')).map(x=>x<-1?'—':x.toFixed(2)).join(' '),s.roll[p].length);
console.log(s.meta.filter(m=>Math.abs(m.z)>1.3).map(m=>m.id+' '+m.week+' z'+m.z+' '+m.last).join(' | '));
