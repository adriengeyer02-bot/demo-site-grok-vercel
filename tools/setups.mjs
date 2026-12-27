/* Scans the history for eight classic trade ideas, hour by hour, with the very functions that draw the marks in the game (tools/game.js), so the count and the chart always agree.
   Read and written by tools/candles.py: node tools/setups.mjs <in.json> <out.json>
   in:  {KEY:{T:[market clock, seconds],o:[[open,high,low,close],...] (15 minutes), ny:[New York hour], ok:[decision allowed], room:[80 candles follow without a hole]}}
   out: {KEY:{base:[[R buy, R sell],...], hits:[[candle, idea, direction, R, target touched, with (1) or against (-1) the 4-hour and daily trends, stop distance],...]}}
   all: every case, for the builder (tools/cases.json): [hours since the previous case, idea, direction, 4-hour trend, daily trend, other ideas seen the same way in the last four hours (bits), New York hour, stop distance, R at 1, 2 and 3 times the risk, then the same three for the opposite trade]
   Rule, the same for every idea: entry at the close of the hour, stop at 1.5 average hourly candles, target twice as far, closed after 80 candles (20 hours). If one candle touches both, the stop counts.
   No cost here: the spread is taken off by tools/candles.py and by the page. */
import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const g=fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'game.js'),'utf8'),cut=(a,b)=>{let i=g.indexOf(a);return g.slice(i,g.indexOf(b,i))};
const F=new Function(cut('const atrs14=',',atr14=')+';'+cut('const ema14=','/* Support and resistance')+cut('function levels14','/* Yesterday')+cut('const hit14=','/* Left alone')+';return{atrs14,ema14,rsi14,trend14,swings14,smc14,levels14,hit14}')();
const NEXT=80,WIN=150,I=JSON.parse(fs.readFileSync(process.argv[2])),O={};
const roll=(o,T,e)=>{let R=[],B=[],k=-1,at=[];o.forEach((c,i)=>{let b=Math.floor(T[i]/e);if(b!==k){k=b;R.push(c.slice());B.push(b*e)}else{let q=R.at(-1);q[1]=Math.max(q[1],c[1]);q[2]=Math.min(q[2],c[2]);q[3]=c[3]}at.push(R.length-1)});return{R,B,at}};
/* Candles of a slower frame as known at 15-minute candle i: the last one is still open. */
const known=(o,S,i,n)=>{let j=S.at[i],v=S.R.slice(Math.max(0,j-n+1),j),q=null;for(let k=i;k>=0&&S.at[k]===j;k--)q=q?[o[k][0],Math.max(q[1],o[k][1]),Math.min(q[2],o[k][2]),q[3]]:o[k].slice();v.push(q);return v};
const IDEAS=['trd','ob','fvg','brk','liq','asb','chh','rev'];
function play(o,i,d,r,g=2){let e=o[i][3],s=e-d*r,t=e+g*d*r;for(let j=1;j<=NEXT;j++){let h=F.hit14(o[i+j],d,s,t);if(h)return[(h.p-e)*d/r,h.w==='gTP'?1:0]}return[(o[i+NEXT][3]-e)*d/r,0]}
for(const[key,{T,o,ny,ok,room}]of Object.entries(I)){
 const H=roll(o,T,3600),H4=roll(o,T,14400),D=roll(o,T,86400),base=[],hits=[],all=[],seen={1:{},'-1':{}},r2=v=>+v.toFixed(3);let asia=null,last=-1;
 for(let i=0;i<o.length-1;i++){
  if(ny[i]>=20){if(!asia||T[i]-asia.t>6*3600)asia={h:-1/0,l:1/0,t:T[i],d:0};asia.t=T[i];asia.h=Math.max(asia.h,o[i][1]);asia.l=Math.min(asia.l,o[i][2])}
  if(H.at[i+1]===H.at[i]||(T[i]+900)%3600)continue;                 // only when an hour closes
  const h=H.at[i];if(h<WIN+5||D.at[i]<60)continue;
  const W=H.R.slice(h-WIN+1,h+1),P=W.slice(0,-1),n=W.length-1,c=W[n],p=W[n-1],a=F.atrs14(W,n);let found=[],t4,t1,tr=()=>{t4??=F.trend14(known(o,H4,i,90));t1??=F.trend14(known(o,D,i,90))};
  let lon=ny[i]>=2&&ny[i]<5&&asia&&T[i]-asia.t<9*3600;if(lon&&!asia.d){let d=c[3]>asia.h?1:c[3]<asia.l?-1:0;if(d){asia.d=1;found.push(['asb',d])}}
  if(!(a>0))continue;const use=ok[i]&&room[i];
  if(use)base.push([r2(play(o,i,1,1.5*a)[0]),r2(play(o,i,-1,1.5*a)[0]),play(o,i,1,1.5*a)[1]+play(o,i,-1,1.5*a)[1]]);
  const s=F.smc14(P),fresh=(z,up)=>[1,2,3].every(q=>up?W[n-q][2]>z.hi:W[n-q][1]<z.lo),into=(L,k)=>{let q=L.find(z=>fresh(z,z.up)&&n-z.i>4&&(z.up?c[2]<=z.hi&&c[3]>=z.lo:c[1]>=z.lo&&c[3]<=z.hi));if(q)found.push([k,q.up?1:-1])};
  into(s.ob,'ob');into(s.fv,'fvg');
  {let L=F.levels14(P),u=L.find(q=>q.p>=p[3]&&c[3]>q.p+.1*a),d=L.find(q=>q.p<=p[3]&&c[3]<q.p-.1*a);if(u)found.push(['brk',1]);else if(d)found.push(['brk',-1])}
  {let y=D.R[D.at[i]-1],day=[];for(let q=h-1;q>=0&&Math.floor(H.B[q]/86400)===Math.floor(H.B[h]/86400);q--)day.push(H.R[q]);
   if(c[2]<y[2]&&c[3]>y[2]&&day.every(q=>q[2]>=y[2]))found.push(['liq',1]);else if(c[1]>y[1]&&c[3]<y[1]&&day.every(q=>q[1]<=y[1]))found.push(['liq',-1])}
  {let r=F.rsi14(W),x=r[n],y=r[n-1];if(y<30&&x>=30)found.push(['rev',1]);else if(y>70&&x<=70)found.push(['rev',-1])}
  {let b=F.smc14(W).br.find(q=>q.b===n&&q.t==='CHoCH');if(b)found.push(['chh',b.up?1:-1])}
  {let e=F.ema14(W,20),f=F.ema14(W,50),d=e[n]>f[n]?1:-1;if((d>0?c[2]<=e[n]&&c[3]>e[n]:c[1]>=e[n]&&c[3]<e[n])&&[1,2,3,4,5,6].every(q=>(W[n-q][3]-e[n-q])*d>0)){tr();if(t4===d&&t1===d)found.push(['trd',d])}}
  for(const[k,d]of found)seen[d][k]=h;
  if(!use)continue;
  if(found.length)tr();for(const[k,d]of found){let w=IDEAS.reduce((m,x,b)=>m|(x!==k&&h-(seen[d][x]??-99)<=4?1<<b:0),0),R=q=>[1,2,3].map(g=>r2(play(o,i,q,1.5*a,g)[0]));all.push([last<0?999:h-last,IDEAS.indexOf(k),d,t4,t1,w,ny[i],Math.round(1.5*a),...R(d),...R(-d)]);last=h}
  for(const[k,d]of found){let[R,w]=play(o,i,d,1.5*a),u=[t4,t1],f=u.includes(d),g=u.includes(-d);hits.push([i,k,d,r2(R),w,g&&!f?-1:f&&!g?1:0,Math.round(1.5*a)])}
 }
 O[key]={base,hits,all};console.log(key,o.length,'hours',base.length,'hits',hits.length);
}
fs.writeFileSync(process.argv[3],JSON.stringify(O));
