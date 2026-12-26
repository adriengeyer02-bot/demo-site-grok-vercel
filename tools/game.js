/* ---------- MacroLink 15: ten real charts of the market the player trades ----------
   Several time frames, EMA, RSI, support and resistance, SMC marks, other markets; the player sets entry (market or pending order), stop and target, then the hidden candles play.
   Prices: 15-minute candles from three open data sets (see tools/candles.py), one market and ten situations a file, in the order of time, one file read for each series.
   Hour, 4-hour and daily candles are all added up from those same 15-minute candles, so the time frames always agree.
   Every mark is computed from candles closed at the moment of the decision: view14 never reads further. If one candle touches both stop and target, the stop counts. */
const N14=10,NEXT14=80,EX14=32,SP14=[1,2,4],WY14=['ob','fvg','brk','rev','trd','liq','gut'],RK14=[.5,1,2],TF14=[15,60,240,1440];let G14=null,C14=null,tm14=0,CV14=null;
const nums14=([t,p,j,c],st)=>{let g=Object.fromEntries(j),o=[],T=[];for(let i=0;i<c.length;i+=4){let a=p+c[i],b=a+c[i+1];o.push([a,Math.max(a,b)+c[i+2],Math.min(a,b)-c[i+3],b]);p=b;if(i)t+=st*(1+(g[i/4]||0));T.push(t)}return{o,T}};
/* Times are the market's own clock (its day ends at the New York close); x.u turns them into UTC, x.z into New York time. */
const dec14=x=>({m:x.m,d:x.d,k:x.k,u:x.u,z:x.z,v:x.v,w:x.w,s:15,...nums14(x.s[15],900),H:{60:nums14(x.s[60],3600),240:nums14(x.s[240],14400),1440:nums14(x.s[1440],86400)}});
/* What this browser keeps: the market chosen, the series reached on each market, a series left half-way. */
const ls14=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},ks14=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},ID14=Object.keys(MK14),pg14=m=>({k:0,n:0,b:0,...ls14('ML15pg',{})[m]}),sv14=m=>{let s=ls14('ML15sv',{})[m];return s&&s.c===VC14&&Array.isArray(s.P)&&s.g?.L?.length===N14&&s.g.i<N14?s:null};
const put14=(k,m,v)=>{let o=ls14(k,{});if(v)o[m]=v;else delete o[m];ks14(k,o)};
/* Ten places [market, file, situation]. One market: its next file, in the order of time, so no chart ever shows what an earlier one hid. All markets: three of them, drawn. */
function plan14(m){let ten=[...Array(N14).keys()];if(m!=='mix')return ten.map(i=>[m,pg14(m).k%MK14[m].f,i]);return shuf10(shuf10(ID14.slice()).slice(0,3).flatMap((id,q)=>{let f=Math.floor(Math.random()*MK14[id].f);return shuf10(ten.slice()).slice(0,q?3:4).map(i=>[id,f,i])}))}
function load14(P){let U=[...new Set(P.map(p=>p[0]+'-'+String(p[1]).padStart(2,'0')))];return Promise.all(U.map(u=>fetch('/a/candles.'+VC14+'-'+u+'.json').then(r=>r.ok?r.json():Promise.reject(r.status)))).then(A=>{C14=P.map(p=>dec14(A[U.indexOf(p[0]+'-'+String(p[1]).padStart(2,'0'))][p[2]]))})}
/* Names a trader uses: EUR/USD, S&P 500. */
const nm14=id=>id==='mix'?A13('mX'):id==='SILVER'?A13('mAg'):id==='DAX'?'DAX':id==='SPX'?'S&P 500':/^[A-Z]{6}$/.test(id)?id.slice(0,3)+'/'+id.slice(3):nm10(id);
const at14=(x,i)=>x.T[i]-x.u,end14=(x,i)=>x.T[i]+900,dg14=x=>x.m==='BTC'?0:x.d,px14=(x,v)=>(v/10**x.d).toLocaleString(lang,{minimumFractionDigits:dg14(x),maximumFractionDigits:dg14(x)});
const atrs14=(o,k,n=20)=>{let s=0,c=0;for(let i=Math.max(1,k-n+1);i<=k;i++,c++)s+=Math.max(o[i][1],o[i-1][3])-Math.min(o[i][2],o[i-1][3]);return s/(c||1)},atr14=(x,k)=>atrs14(x.o,k);
/* Scheduled American releases in the hidden part. */
const ev14=(x,k)=>[...new Set(x.v.filter(e=>e[1]>k&&e[1]<=k+NEXT14).map(e=>e[0]))];

/* ----- candles of one time frame, as known at time T ----- */
function view14(x,tf,T){let n=0;while(n<x.o.length&&x.T[n]+900<=T)n++;if(tf===15)return{o:x.o.slice(0,n),T:x.T.slice(0,n)};
 let h=x.H[tf],o=h.o.slice(),t=h.T.slice(),e=tf*60,k=-1;for(let i=0;i<n;i++){let b=Math.floor(x.T[i]/e),c=x.o[i];if(b!==k){k=b;o.push(c.slice());t.push(b*e)}else{let q=o.at(-1);q[1]=Math.max(q[1],c[1]);q[2]=Math.min(q[2],c[2]);q[3]=c[3]}}return{o,T:t}}
const ema14=(o,n)=>{let k=2/(n+1),e=null,s=0;return o.map((c,i)=>{if(i<n){s+=c[3];return i===n-1?e=s/n:null}return e=c[3]*k+e*(1-k)})};
const rsi14=(o,n=14)=>{let u=0,d=0;return o.map((c,i)=>{if(!i)return null;let x=c[3]-o[i-1][3],a=Math.max(0,x),b=Math.max(0,-x);if(i<=n){u+=a/n;d+=b/n;if(i<n)return null}else{u=(u*(n-1)+a)/n;d=(d*(n-1)+b)/n}return d?100-100/(1+u/d):100})};
/* Trend: price above a rising EMA 20, or below a falling one. */
const trend14=o=>{let e=ema14(o,20),n=o.length-1;if(n<25||e[n-5]==null)return 0;return o[n][3]>e[n]&&e[n]>e[n-5]?1:o[n][3]<e[n]&&e[n]<e[n-5]?-1:0};
/* Swing points: higher (lower) than the three candles on each side, so known only three candles later. */
const swings14=o=>{let r=[];for(let i=3;i<o.length-3;i++){let h=true,l=true;for(let j=1;j<4;j++){if(o[i][1]<=o[i-j][1]||o[i][1]<o[i+j][1])h=false;if(o[i][2]>=o[i-j][2]||o[i][2]>o[i+j][2])l=false}if(h)r.push({i,p:o[i][1],h:1});if(l)r.push({i,p:o[i][2],h:0})}return r};
function smc14(o){let n=o.length,a=atrs14(o,n-1),S=swings14(o),br=[],ob=[],sw=[],H=null,L=null,d=0,q=0;
 for(let j=0;j<n;j++){while(q<S.length&&S[q].i+3<=j){if(S[q].h)H=S[q];else L=S[q];q++}
  for(let up of[1,0]){let w=up?H:L;if(!w)continue;if(up?o[j][3]<=w.p:o[j][3]>=w.p){if(!w.t&&(up?o[j][1]>w.p:o[j][2]<w.p)){w.t=1;sw.push({j,up,p:up?o[j][1]:o[j][2]})}continue}br.push({a:w.i,b:j,p:w.p,up,t:d&&d!==(up?1:-1)?'CHoCH':'BOS'});d=up?1:-1;
   let m=w.i;for(let i=w.i;i<=j;i++)if(up?o[i][2]<o[m][2]:o[i][1]>o[m][1])m=i;for(let i=Math.min(m+1,j-1);i>=Math.max(0,m-5);i--)if(up?o[i][3]<o[i][0]:o[i][3]>o[i][0]){ob.push({i,j,up,lo:o[i][2],hi:o[i][1]});break}
   if(up)H=null;else L=null}}
 let last=o[n-1][3],near=(z,k)=>z.sort((x,y)=>Math.abs((x.lo+x.hi)/2-last)-Math.abs((y.lo+y.hi)/2-last)).slice(0,k),live=ob.filter((z,i)=>ob.findIndex(y=>y.i===z.i)===i).filter(z=>{for(let i=z.j+1;i<n;i++)if(z.up?o[i][3]<z.lo:o[i][3]>z.hi)return false;return true});
 let fv=[];for(let i=1;i<n-1;i++){for(let up of[1,0]){let lo=up?o[i-1][1]:o[i+1][1],hi=up?o[i+1][2]:o[i-1][2];if(hi-lo<.3*a)continue;for(let j=i+2;j<n&&hi>lo;j++){if(up)hi=Math.min(hi,o[j][2]);else lo=Math.max(lo,o[j][1])}if(hi-lo>.12*a)fv.push({i,up,lo,hi})}}
 let eq=[];for(let h of[1,0]){let s=S.filter(w=>w.h===h);out:for(let y=s.length-1;y>0;y--)for(let x=y-1;x>=Math.max(0,y-4);x--)if(s[y].i-s[x].i>4&&Math.abs(s[y].p-s[x].p)<.18*a){let p=h?Math.max(s[x].p,s[y].p):Math.min(s[x].p,s[y].p),ok=true;for(let j=s[x].i+1;j<n;j++)if(j!==s[y].i&&(h?o[j][1]>p:o[j][2]<p)){ok=false;break}if(ok){eq.push({a:s[x].i,b:s[y].i,p,h});break out}}}
 return{br,eq,sw,ob:[...near(live.filter(z=>z.up),2),...near(live.filter(z=>!z.up),2)],fv:near(fv,3)}}
/* Support and resistance: prices where at least two swing points meet, the two nearest on each side. */
function levels14(o){let a=atrs14(o,o.length-1),S=swings14(o).slice(-60).sort((x,y)=>x.p-y.p),g=[];for(let s of S){let q=g.at(-1);if(q&&s.p-q.v[0]<.5*a)q.v.push(s.p);else g.push({v:[s.p]})}let c=o.at(-1)[3],L=g.filter(q=>q.v.length>1).map(q=>({p:q.v.reduce((x,y)=>x+y,0)/q.v.length,n:q.v.length}));return[...L.filter(q=>q.p>=c).slice(0,2),...L.filter(q=>q.p<c).slice(-2)]}
/* Yesterday's high and low. */
const pd14=(x,T)=>{let v=view14(x,1440,T),n=v.o.length;if(n<2)return null;return v.o[T%86400?n-2:n-1]};

/* ----- the ten situations ----- */
const make14=()=>C14.map((x,s)=>({s,k:x.k,a:atr14(x,x.k),e:x.o[x.k][3]}));
const tools14=()=>{let b=innerWidth>800?1:0,t={ema:1,rsi:b,smc:b,sr:0,se:0};try{return{...t,...JSON.parse(localStorage.getItem('ML14tools')||'{}')}}catch{}return t};
/* From the Test page to the choice of a market, then to a series. */
let K14=ls14('ML15mk','NDX');if(K14!=='mix'&&!MK14[K14])K14='NDX';
function open14(){mode13='mk';G14=null;dr13();window.scrollTo(0,0)}
function play14(m,b){go14x(m,plan14(m),b,()=>({i:0,L:make14(),bal:1e5,eq:[1e5],r:1,sp:1}))}
function back14(m,b){let s=sv14(m);if(s)go14x(m,s.P,b,()=>s.g)}
/* A series given up counts as seen: its first charts are known. */
function new14(m,b){put14('ML15sv',m);if(m!=='mix'){let p=pg14(m);put14('ML15pg',m,{...p,k:p.k+1})}play14(m,b)}
function go14x(m,P,b,f){if(b)b.disabled=true;load14(P).then(()=>{G14={...f(),mk:m,P,ph:'ask',n:0,on:tools14()};prep14();mode13='tr';dr13();window.scrollTo(0,0)}).catch(()=>{if(b){b.disabled=false;b.textContent=A13('gErr')}})}
/* What is known at the decision: time frames, trends, last swing points. */
function prep14(){let g=G14,l=g.L[g.i];if(!l)return;let x=C14[l.s],T=end14(x,l.k);l.T=T;l.tf=TF14;l.tr=TF14.map(f=>[f,trend14(view14(x,f,T).o)]);
 let o=x.o.slice(0,l.k+1),S=swings14(o);l.lo=[...S].reverse().find(s=>!s.h&&s.p<l.e&&o.slice(s.i+1).every(c=>c[2]>=s.p))?.p;l.hi=[...S].reverse().find(s=>s.h&&s.p>l.e&&o.slice(s.i+1).every(c=>c[1]<=s.p))?.p;l.d=0;g.tf=240;g.off=0;g.z=innerWidth<801?46:84}
/* Default stop: just behind the last swing point when it is at a sensible distance, else 1.5 average candles. Default target: twice the stop. */
function side14(l,d){let p=d>0?l.lo:l.hi,w=p!=null?(l.e-p)*d+.15*l.a:0;if(w<.8*l.a||w>4*l.a)w=1.5*l.a;l.d=d;l.fl=1.2*l.a;l.en=l.e;l.sl=l.e-d*w;l.tp=l.e+2*d*w}
/* More candles before deciding: the whole situation moves to the right. */
function more14(q){let g=G14,l=g.L[g.i],x=C14[l.s],t=g.tf,z=g.z;if(g.ph!=='ask')return;q=Math.min(q,EX14-(l.wt||0));if(q<1)return;l.wt=(l.wt||0)+q;l.k+=q;l.a=atr14(x,l.k);l.e=x.o[l.k][3];prep14();g.tf=t;g.z=z;keep14(q>1?'#mo14':'#mp14')}

/* ----- playing a position ----- */
/* One candle against the current stop and target; null while the position lives. */
const hit14=(c,d,sl,tp)=>(c[0]-sl)*d<=0?{p:c[0],w:'gSL'}:(d>0?c[2]<=sl:c[1]>=sl)?{p:sl,w:'gSL'}:(d>0?c[1]>=tp:c[2]<=tp)?{p:tp,w:'gTP'}:null;
/* Left alone from entry to the end, in units of risk; R and G are the distances of stop and target. */
function run14(l,d,R,G){let x=C14[l.s];for(let j=1;j<=NEXT14;j++){let h=hit14(x.o[l.k+j],d,l.e-d*R,l.e+d*G);if(h)return(h.p-l.e)*d/R}return(x.o[l.k+NEXT14][3]-l.e)*d/R}
const now14=()=>{let l=G14.L[G14.i];return C14[l.s].o[l.k+G14.n]};
/* One candle for an order that may still be waiting. A gap fills at the opening price. On the candle that fills the order only the stop counts, because the order of high and low is unknown. */
function bar14(l,c,s){if(s.f)return hit14(c,l.d,s.sl,s.tp);let up=s.en>l.e,p=up?(c[0]>=s.en?c[0]:c[1]>=s.en?s.en:null):(c[0]<=s.en?c[0]:c[2]<=s.en?s.en:null);if(p==null)return null;s.f=1;s.en=p;s.nw=1;return(l.d>0?c[2]<=s.sl:c[1]>=s.sl)?{p:l.d>0?Math.min(p,s.sl):Math.max(p,s.sl),w:'gSL'}:null}
/* The player's own order, never touched again. */
function own14(l){let x=C14[l.s],s={f:l.en===l.e,en:l.en,sl:l.sl,tp:l.tp},R=Math.abs(l.en-l.sl);for(let j=1;j<=NEXT14;j++){let h=bar14(l,x.o[l.k+j],s);if(h)return(h.p-s.en)*l.d/R}return s.f?(x.o[l.k+NEXT14][3]-s.en)*l.d/R:0}
/* Units of risk won or lost at price p, the half already taken included. */
const u14=(l,p)=>!l.d||!l.f?0:l.hf?l.hv+(p-l.en)*l.d/l.R/2:(p-l.en)*l.d/l.R,pl14=()=>{let l=G14.L[G14.i];return u14(l,now14()[3])*l.m};
const sz14=()=>G14.bal*G14.r/100,when14=(x,i)=>new Date(at14(x,i)*1e3).toLocaleDateString(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),un14=f=>new Intl.NumberFormat(lang,{style:'unit',unit:f<60?'minute':f<1440?'hour':'day',unitDisplay:'short'}).format(f<60?f:f<1440?f/60:1),col14=v=>v<0?'dn':v>0?'up':'',rr14=l=>Math.abs(l.tp-l.en)/Math.abs(l.sl-l.en),iso14=s=>'<bdi dir="ltr">'+s+'</bdi>';
function pick14(d){let g=G14,l=g.L[g.i];if(g.ph!=='ask'&&g.ph!=='set')return;if(!d){l.d=0;return start14()}side14(l,d);g.ph='set';g.off=0;g.tf=15;keep14('#go14')}
function undo14(){let g=G14;g.L[g.i].d=0;g.ph='ask';keep14('.by14 button')}
function start14(){let g=G14,l=g.L[g.i],w=$('#wy14');if(w)l.y=w.value;l.m=sz14();l.R=l.d?Math.abs(l.en-l.sl):1.5*l.a;l.G=l.d?Math.abs(l.tp-l.en):3*l.a;l.r0=l.d?rr14(l):0;l.z=l.d?own14(l)*l.m:0;l.sl0=l.ps=l.sl;l.f=!l.d||l.en===l.e;l.n0=0;l.B=run14(l,1,l.R,l.G)*l.m;l.S=run14(l,-1,l.R,l.G)*l.m;l.mv=l.hf=l.wd=l.nf=false;g.ph='run';g.n=0;g.off=0;g.pz=false;g.tf=C14[l.s].s;keep14('#pz14');clk14()}
const clk14=()=>{clearInterval(tm14);let g=G14;if(g.ph==='run'&&!g.pz)tm14=setInterval(step14,(calm()?450:300)/g.sp)};
function step14(quiet){let g=G14;if(!g||g.ph!=='run'||tab!==7||mode13!=='tr'){clearInterval(tm14);return}if(g.hold&&quiet!==true)return;g.n++;let l=g.L[g.i],h=null,nw=false;if(l.d){let s={f:l.f,en:l.en,sl:l.ps,tp:l.tp};h=bar14(l,now14(),s);if(s.nw){l.f=true;l.en=s.en;l.n0=g.n;nw=true}}if(h)return done14(h.p,h.w);if(g.n>=NEXT14)return done14(now14()[3],l.f?'gEnd':'oM');
 if(quiet===true)return;draw14();if(nw)return foot14();live14()}
/* Buttons and result while the trade lives. */
function live14(){let l=G14?.L[G14.i],p=$('#pl14');if(!l?.d||!p||!l.f||G14.ph!=='run')return;let v=pl14();p.className='pl14 '+col14(Math.round(v));p.textContent=(v>0?'+':'')+usd13(v);let o=(now14()[3]-l.en)*l.d>0,b=$('#be14'),h=$('#hf14');if(b)b.disabled=!o||(l.ps-l.en)*l.d>=0;if(h)h.disabled=!o||l.hf}
const stop14=()=>{let l=G14.L[G14.i];if(!l.f)return done14(0,'oX');if(G14.n)done14(now14()[3],'gMan')},skip14=()=>{clearInterval(tm14);while(G14.ph==='run')step14(true)};
function be14(){let l=G14.L[G14.i];if((now14()[3]-l.en)*l.d<=0)return;l.ps=l.en;l.mv=true;draw14();live14()}
function half14(){let l=G14.L[G14.i],p=now14()[3];if(l.hf||(p-l.en)*l.d<=0)return;l.hv=(p-l.en)*l.d/l.R/2;l.hf=true;l.hn=G14.n;draw14();live14()}
function pause14(){G14.pz=!G14.pz;clk14();foot14('#pz14')}
function speed14(k){G14.sp=k;clk14();foot14('.sp14 [aria-checked=true]')}
function foot14(f){let e=$('.ak14');if(!e)return;e.innerHTML=ft14();live14();if(f)$(f)?.focus({preventScroll:true})}
function done14(p,w){clearInterval(tm14);let g=G14,l=g.L[g.i],u=u14(l,p);l.nf=!!l.d&&!l.f;l.v=u*l.m;l.w=l.d?w:'';l.x=g.n;l.xp=p;g.bal+=l.v;g.eq.push(g.bal);g.ph='res';g.n=NEXT14;if(l.d&&!l.nf)save14({m:C14[l.s].m,y:l.y||'',r:+u.toFixed(2),q:judge14(l).tr,s:ses14(C14[l.s],l.T)?.[2]||'',t:Date.now()});keep15();keep14('#nx14')}
/* After each result: where to start again, or the series is over. */
function keep15(){let g=G14,m=g.mk;if(g.i+1<N14)return put14('ML15sv',m,{c:VC14,P:g.P,g:{i:g.i+1,L:g.L,bal:g.bal,eq:g.eq,r:g.r,sp:g.sp}});put14('ML15sv',m);let p=pg14(m);put14('ML15pg',m,{k:p.k+1,n:p.n+1,b:Math.max(p.b,Math.round(g.bal))})}
function next14(){let g=G14;if(g.ph!=='res')return;g.i++;g.ph='ask';g.n=0;prep14();dr13();window.scrollTo(0,0)}
/* The whole chart stays in view when the trade is prepared, runs and ends, even if the button pressed was far below. */
function keep14(f){let y=scrollY;dr13(f);scrollTo(0,y);let o=$('#oh14');if(!o)return;let t=o.getBoundingClientRect().top;if(t<0||innerWidth<801&&G14.ph!=='ask')scrollTo({top:Math.max(0,scrollY+t-10),behavior:'instant'})}
const quit14=()=>{clearInterval(tm14);open14()};
function rsk14(r){G14.r=r;keep14('.rk14 [aria-checked=true]')}
function tf14(f){G14.tf=f;G14.off=0;let se=$('#se14');if(se)se.hidden=f>60;document.querySelectorAll('.tf14 button').forEach(b=>b.setAttribute('aria-checked',+b.dataset.f===f));draw14()}
function tool14(k,b){let g=G14;g.on[k]=g.on[k]?0:1;b.setAttribute('aria-pressed',!!g.on[k]);try{localStorage.setItem('ML14tools',JSON.stringify(g.on))}catch{}draw14()}
function zoom14(q){G14.z=Math.max(24,Math.min(220,Math.round(G14.z*q)));draw14()}
function set14(k,p){let g=G14,l=g.L[g.i],a=l.a,d=l.d,far=(from,q,lo)=>from+q*Math.max(lo,Math.min(14*a,(p-from)*q));
 if(g.ph==='run'){let c=l.f?now14()[3]:l.en,m=(l.f?.1:.3)*a;if(k==='sl'){l.ps=far(c,-d,m);if((l.ps-l.sl0)*d<-.02*a)l.wd=true}else l.tp=far(c,d,m);l.mv=true;draw14();return live14()}
 /* Moving the entry pushes the stop along, never closer than the player had put it (or 1.2 average candles). */
 if(k==='en'){l.en=Math.abs(p-l.e)<.12*a?l.e:Math.max(l.e-14*a,Math.min(l.e+14*a,p));if((l.en-l.sl)*d<l.fl)l.sl=l.en-d*l.fl;if((l.tp-l.en)*d<1.2*a)l.tp=l.en+d*1.2*a}else{l[k]=far(l.en,k==='sl'?-d:d,.3*a);if(k==='sl')l.fl=Math.min(1.2*a,Math.abs(l.en-l.sl))}draw14();txt14()}
/* Entry and target stick to the marks shown on the chart when they pass close to one. */
const snap14=(k,y)=>{let p=CV14.inv(y);if(k==='sl')return p;let b=CV14.sn.map(q=>[Math.abs(CV14.Y(q)-y),q]).sort((m,n)=>m[0]-n[0])[0];return b&&b[0]<6?b[1]:p};
const nud14=(k,q)=>{let l=G14.L[G14.i];set14(k,l[k]+q*.1*l.a)};
function txt14(){let e=$('#rr14'),l=G14?.L[G14.i];if(!e||!l)return;let x=C14[l.s],m=sz14();e.innerHTML=A13('hRk',{x:'<b>'+iso14(usd13(Math.round(m)))+'</b>',y:'<b>'+iso14(usd13(Math.round(m*rr14(l))))+'</b>'})+' '+A13('hRR',{r:'<b>'+iso14(n(rr14(l),1))+'</b>'});['en','sl','tp'].forEach(k=>$('#v'+k).textContent=px14(x,l[k]));let w=l.en!==l.e,o=$('#po14');o.innerHTML=w?A13('oP',{x:'<b>'+iso14(px14(x,l.en))+'</b>'}):A13('oN');$('#mk14').hidden=!w}

/* ----- the chart ----- */
/* ICT session windows, in New York time. */
const KZ14=[[20,24,'zA','#6cbcff'],[2,5,'zL','#ffb454'],[7,10,'zN','#c9a6ff']],ny14=(x,t)=>((Math.floor((t-x.u-x.z)/3600)%24)+24)%24,ses14=(x,t)=>{let h=ny14(x,t);return KZ14.find(k=>h>=k[0]&&h<k[1])};
function draw14(){let c=$('#cv14'),g=G14;if(!c||!g?.L[g.i])return;let l=g.L[g.i],x=C14[l.s],T=end14(x,l.k+(g.ph==='ask'||g.ph==='set'?0:g.n)),V=view14(x,g.tf,T),o=V.o,W=c.clientWidth,H=c.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!W||!o.length)return;if(c.width!==W*D||c.height!==H*D){c.width=W*D;c.height=H*D}
 let q=c.getContext('2d'),ph=innerWidth<801,AX=ph?58:72,rs=g.on.rsi?Math.round(H*.2):0,AY=20,PH=H-rs-AY,cols=g.z+(ph?7:12),w=(W-AX)/cols,E=o.length-1-g.off,A=E-g.z+1,X=i=>(i-A+.5)*w,a=Math.max(0,A),pos=l.d&&g.ph!=='ask',C={u:'#5fd6a0',d:'#ff8f7e',i:'#f6f0e2',b:'#a9babb',g:'#24393f',y:'#ffb454',v:'#6cbcff'};
 q.setTransform(D,0,0,D,0,0);q.clearRect(0,0,W,H);q.font='600 '+(ph?11:12)+'px Hanken,system-ui,sans-serif';q.textBaseline='middle';
 let hi=-1/0,lo=1/0;for(let i=a;i<=Math.min(E,o.length-1);i++){hi=Math.max(hi,o[i][1]);lo=Math.min(lo,o[i][2])}let set=g.ph==='set',cs=set?l.sl:l.ps;if(pos){hi=Math.max(hi,cs,set?cs:l.sl0,l.en,l.tp);lo=Math.min(lo,cs,set?cs:l.sl0,l.en,l.tp)}let pad=(hi-lo)*.07||1;hi+=pad;lo-=pad;let Y=p=>(hi-p)/(hi-lo)*PH,R=W-AX;
 CV14={Y,inv:y=>hi-y/PH*(hi-lo),X,A,w,E,o,T:V.T,R,PH,AX,x,sn:[]};let sn=CV14.sn;
 // time axis
 {q.fillStyle=C.b;let lx=-99,f=k=>new Intl.DateTimeFormat(lang,{...k,timeZone:'UTC'}),fh=f({hour:'2-digit',minute:'2-digit'}),fw=f({weekday:'short'}),fd=f({day:'numeric',month:'short'}),key=t=>g.tf===15?Math.floor((t-x.u)/14400):g.tf===60?Math.floor((t-x.u)/86400):g.tf===240?Math.floor((t/86400-4)/7):Math.floor(t/86400/14);
  for(let i=Math.max(a,1);i<=Math.min(E,o.length-1);i++){let t=V.T[i];if(key(t)===key(V.T[i-1]))continue;let d=new Date((g.tf<240?t-x.u:t)*1e3),s=g.tf===15?(d.getUTCHours()<4?fw:fh).format(d):g.tf===60?fw.format(d):fd.format(d),ww=q.measureText(s).width,px=X(i)-ww/2;if(px<lx+14||px<0||px+ww>W-AX)continue;lx=px+ww;q.textAlign='left';q.fillText(s,px,H-AY/2+1);q.strokeStyle='rgba(36,57,63,.5)';q.lineWidth=1;q.beginPath();q.moveTo(X(i),0);q.lineTo(X(i),H-AY+3);q.stroke()}}
 // price grid
 let raw=(hi-lo)/5,m=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].map(k=>k*m).find(k=>k>=raw);q.lineWidth=1;for(let p=Math.ceil(lo/st)*st;p<hi;p+=st){let y=Math.round(Y(p))+.5;q.strokeStyle='rgba(36,57,63,.55)';q.beginPath();q.moveTo(0,y);q.lineTo(R,y);q.stroke();q.fillStyle=C.b;q.textAlign='left';if(y>8&&y<PH-6)q.fillText(px14(x,p),R+8,y)}
 q.save();q.beginPath();q.rect(0,0,R,PH);q.clip();
 let line=(x0,x1,p,col,dash=[],lw=1)=>{q.strokeStyle=col;q.lineWidth=lw;q.setLineDash(dash);q.beginPath();q.moveTo(x0,Y(p));q.lineTo(x1,Y(p));q.stroke();q.setLineDash([])},used=[],lab=(s,px,p,col,al='left',dy=0)=>{let y=Y(p)+dy,ww=q.measureText(s).width,x0=al==='right'?px-ww:al==='center'?px-ww/2:px;x0=Math.max(2,Math.min(R-ww-2,x0));if(y<7||y>PH-7||used.some(u=>x0<u[1]+3&&x0+ww>u[0]-3&&Math.abs(y-u[2])<12))return false;used.push([x0,x0+ww,y]);q.fillStyle=col;q.textAlign='left';q.fillText(s,x0,y);return true};
 if(g.on.se&&g.tf<=60){let run=null,end=i=>{if(!run)return;let x0=X(run.i)-w/2,x1=X(i)-w/2,c=run.z[3];q.fillStyle=c+'12';q.fillRect(x0,0,x1-x0,PH);q.fillStyle=c+'b0';q.fillRect(x0,PH-4,x1-x0,4);let s=A13(run.z[2]),t=q.measureText(s).width;if(t<(x1-x0)*2.2&&!used.some(u=>u[2]===PH-13&&(x0+x1)/2-t/2<u[1]+4)){let l0=(x0+x1)/2-t/2;used.push([l0,l0+t,PH-13]);q.fillStyle=c;q.textAlign='left';q.fillText(s,l0,PH-13)}run=null};
  for(let i=a;i<=Math.min(E,o.length-1);i++){let z=ses14(x,V.T[i]);if(run&&(run.z!==z||V.T[i]-V.T[i-1]>g.tf*60))end(i);if(z&&!run)run={i,z}}end(Math.min(E,o.length-1)+1)}
 let full=o.slice(0,E+1);
 if(g.on.smc&&full.length>12){let s=smc14(full),zone=(z,col,nm)=>{let x0=Math.max(0,X(z.i)-w/2);q.fillStyle=col+'26';q.fillRect(x0,Y(z.hi),R-x0,Math.max(2,Y(z.lo)-Y(z.hi)));q.strokeStyle=col+'70';q.lineWidth=1;q.strokeRect(x0,Y(z.hi),R-x0+4,Math.max(2,Y(z.lo)-Y(z.hi)));lab(nm,R-34,(z.hi+z.lo)/2,col,'right')||lab(nm,x0+5,(z.hi+z.lo)/2,col)};
  [...s.fv,...s.ob].forEach(z=>sn.push(z.lo,z.hi));s.eq.forEach(e=>sn.push(e.p));s.fv.forEach(z=>zone(z,C.v,'FVG'));s.ob.forEach(z=>zone(z,z.up?C.u:C.d,'OB'));s.br.filter(b=>b.b>=a).slice(-7).forEach(b=>{let k=b.up?C.u:C.d;line(X(b.a),X(b.b),b.p,k,b.t==='BOS'?[]:[5,4],1.2);lab(b.t,(Math.max(0,X(b.a))+X(b.b))/2,b.p,k,'center',b.up?-9:9)});
  s.sw.filter(v=>v.j>=a).slice(-4).forEach(v=>lab('Sweep',X(v.j),v.p,C.y,'center',v.up?-9:9));s.eq.forEach(e=>{line(X(e.a),R,e.p,C.y,[2,4],1.2);lab(e.h?'EQH':'EQL',X(e.b)+4,e.p,C.y,'left',e.h?-9:9)});if(g.tf<1440&&!g.off){let d=pd14(x,T);if(d){sn.push(d[1],d[2]);line(X(E-Math.min(30,g.z*.4)),R,d[1],C.b,[1,3],1.2);line(X(E-Math.min(30,g.z*.4)),R,d[2],C.b,[1,3],1.2);lab('PDH',R-4,d[1],C.b,'right',-8);lab('PDL',R-4,d[2],C.b,'right',9)}}}
 if(g.on.sr&&full.length>12)levels14(full).forEach(v=>{sn.push(v.p);line(0,R,v.p,'rgba(246,240,226,.6)',[8,5],1.3);lab(n(v.n,0)+'×',4,v.p,C.i,'left',-8)});
 let b0=o.length-1-g.n,mine=g.tf===x.s&&!set;
 if(pos&&!l.nf){let x0=g.off&&set?R*2:Math.min(R-30,X(mine&&l.f?b0+l.n0:o.length-1)+w/2),box=(p,c)=>{q.fillStyle=c;q.fillRect(x0,Math.min(Y(p),Y(l.en)),R-x0,Math.abs(Y(p)-Y(l.en)))};box(l.tp,'rgba(95,214,160,.12)');box(set?l.sl:l.sl0,'rgba(255,143,126,.13)')}
 // candles
 let bw=Math.max(1.4,w*.66);for(let i=a;i<=Math.min(E,o.length-1);i++){let[p,h,b,z]=o[i],k=z>=p?C.u:C.d,cx=X(i);q.strokeStyle=q.fillStyle=k;q.lineWidth=Math.max(1,Math.min(1.6,w*.16));q.beginPath();q.moveTo(cx,Y(h));q.lineTo(cx,Y(b));q.stroke();q.fillRect(cx-bw/2,Y(Math.max(p,z)),bw,Math.max(1.2,Math.abs(Y(p)-Y(z))))}
 let curve=(v,y,col,lw=1.7)=>{q.strokeStyle=col;q.lineWidth=lw;q.lineJoin='round';q.beginPath();let on=false;for(let i=Math.max(0,a-1);i<=Math.min(E,o.length-1);i++){if(v[i]==null){on=false;continue}if(on)q.lineTo(X(i),y(v[i]));else q.moveTo(X(i),y(v[i]));on=true}q.stroke()};
 if(g.on.ema){curve(ema14(o,20),Y,C.y);curve(ema14(o,50),Y,C.v)}
 if(g.ph!=='ask'&&g.ph!=='set'&&!g.off&&g.tf===x.s){let xx=X(o.length-1-g.n)+w/2;q.strokeStyle='rgba(169,186,187,.5)';q.setLineDash([3,4]);q.beginPath();q.moveTo(xx,0);q.lineTo(xx,PH);q.stroke();q.setLineDash([])}
 if(pos){line(0,R,l.en,C.i,[4,4],1.3);line(0,R,l.tp,C.u,[],1.6);line(0,R,cs,C.d,[],1.6)}
 // where the player got in and out
 if(pos&&mine&&l.f){let mk=(i,p,up,c)=>{let s=ph?6:7,cx=X(i),y=Y(p)+(up?4:-4),k=up?1:-1;q.fillStyle=c;q.strokeStyle='#071014';q.lineWidth=2;q.beginPath();q.moveTo(cx,y);q.lineTo(cx-s,y+k*s*1.6);q.lineTo(cx+s,y+k*s*1.6);q.closePath();q.stroke();q.fill()},dot=(i,p,c)=>{q.fillStyle=c;q.strokeStyle='#071014';q.lineWidth=2;q.beginPath();q.arc(X(i),Y(p),ph?5:6,0,7);q.stroke();q.fill()};mk(b0+l.n0,l.en,l.d>0,C.i);if(l.hf)dot(b0+l.hn,l.en+l.hv*2*l.R*l.d,C.u);if(g.ph==='res')dot(b0+l.x,l.xp,(l.xp-l.en)*l.d<0?C.d:C.u)}
 q.restore();
 let tag=(p,bg,s)=>{let y=Math.max(9,Math.min(PH-9,Y(p)));q.fillStyle=bg;q.beginPath();q.roundRect?q.roundRect(R+2,y-10,AX-4,20,5):q.rect(R+2,y-10,AX-4,20);q.fill();q.fillStyle='#0b1417';q.textAlign='left';q.fillText(s,R+8,y)};
 if(!g.off)tag(o.at(-1)[3],o.at(-1)[3]>=o.at(-1)[0]?C.u:C.d,px14(x,o.at(-1)[3]));
if(pos){let mv=set||g.ph==='run',hd=(p,col,s)=>{q.textAlign='left';let t=(mv&&s?'↕ ':'')+s,ww=q.measureText(t).width+18,y=Math.max(12,Math.min(PH-12,Y(p)));q.fillStyle=col;q.beginPath();q.roundRect?q.roundRect(8,y-12,ww,24,7):q.rect(8,y-12,ww,24);q.fill();q.fillStyle='#0b1417';q.fillText(t,17,y)};if(set||!l.f)hd(l.en,C.i,A13('oE'));hd(l.tp,C.u,A13('gGoal'));hd(cs,C.d,A13('gStop'))}
 if(rs){let y=v=>PH+8+(100-v)/100*(rs-14),v=rsi14(o),cur=v[Math.min(E,o.length-1)];q.strokeStyle=C.g;q.lineWidth=1;q.beginPath();q.moveTo(0,PH+.5);q.lineTo(W,PH+.5);q.stroke();q.fillStyle='rgba(108,188,255,.07)';q.fillRect(0,y(70),R,y(30)-y(70));[70,30].forEach(k=>{q.strokeStyle='rgba(169,186,187,.4)';q.setLineDash([3,4]);q.beginPath();q.moveTo(0,y(k));q.lineTo(R,y(k));q.stroke();q.setLineDash([]);q.fillStyle=C.b;q.textAlign='left';q.fillText(k,R+8,y(k))});q.save();q.beginPath();q.rect(0,PH,R,rs);q.clip();curve(v,y,C.i,1.5);q.restore();q.fillStyle=C.i;q.textAlign='left';q.fillText('RSI 14'+(cur==null?'':'  '+Math.round(cur)),6,PH+12)}
 // cross-hair
 let h=g.hv;if(h&&h.x<R){q.strokeStyle='rgba(246,240,226,.45)';q.lineWidth=1;q.setLineDash([3,3]);q.beginPath();q.moveTo(h.x,0);q.lineTo(h.x,H-AY);if(h.y<PH){q.moveTo(0,h.y);q.lineTo(R,h.y)}q.stroke();q.setLineDash([]);if(h.y<PH)tag(CV14.inv(h.y),C.i,px14(x,CV14.inv(h.y)))}
 let z=$('#oh14'),i=h&&h.x<R?Math.max(a,Math.min(o.length-1,Math.round(h.x/w-.5+A))):Math.min(E,o.length-1),k=o[i];if(z&&k){let d=new Date((V.T[i]-(g.tf<1440?x.u:0))*1e3);z.innerHTML=(g.tf<1440?d.toLocaleString(lang,{weekday:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC':d.toLocaleDateString(lang,{weekday:'short',timeZone:'UTC'}))+(ph?'':' · O '+px14(x,k[0])+' · H '+px14(x,k[1])+' · L '+px14(x,k[2]))+' · C '+px14(x,k[3])}}
function bind14(){let c=$('#cv14');if(!c)return;let drag=null,xy=e=>{let b=c.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}},grab=p=>{let g=G14,l=g.L[g.i],run=g.ph==='run'&&l.d;if((g.ph!=='set'&&!run)||!CV14)return null;let b=[['sl',run?l.ps:l.sl],['tp',l.tp],...(run?[]:[['en',l.en]])].map(([k,v])=>[k,Math.abs(CV14.Y(v)-p.y)]).sort((m,n)=>m[1]-n[1])[0];return b[1]>(p.t?22:14)?null:b[0]};
 c.onpointerdown=e=>{let p=xy(e);p.t=e.pointerType==='touch';let k=grab(p);drag={k,x:p.x,off:G14.off};if(k){G14.hold=true;e.preventDefault()}c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{let g=G14,p=xy(e);if(!g)return;if(drag?.k)return set14(drag.k,snap14(drag.k,p.y));if(drag){g.off=Math.max(0,Math.min(Math.max(0,CV14.o.length-g.z),Math.round(drag.off+(p.x-drag.x)/CV14.w)));g.hv=null}else{g.hv=e.pointerType==='touch'?null:p;c.style.cursor=grab(p)?'ns-resize':'crosshair'}draw14()};
 c.onpointerup=c.onpointercancel=()=>{drag=null;if(G14)G14.hold=false};c.onpointerleave=()=>{if(G14&&!drag){G14.hv=null;draw14()}};
 c.addEventListener('touchstart',e=>{let t=e.touches[0],b=c.getBoundingClientRect();if(grab({x:t.clientX-b.left,y:t.clientY-b.top,t:1}))e.preventDefault()},{passive:false});
 c.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();zoom14((e.deltaY||e.deltaX)>0?1.12:.89)},{passive:false});draw14()}
addEventListener('resize',()=>{if(G14&&tab===7)draw14()});document.fonts?.ready.then(()=>{if(G14)draw14()});

/* ----- words around the chart ----- */
const lk14=(u,t)=>'<a href="https://'+u+'" target="_blank" rel="noopener">'+t+'</a>',SRC14=' <bdi dir="ltr">'+lk14('github.com/ejtraderLabs/historical-data','ejtraderLabs')+' (Apache 2.0), '+lk14('github.com/ff137/bitstamp-btcusd-minute-data','Bitstamp BTC/USD minute data, ff137')+' ('+lk14('creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'), '+lk14('github.com/getdata-finance','GetData')+' (<a href="/candle-licences.txt" target="_blank">MIT</a>)</bdi>';
const tw14=t=>A13(t>0?'tU':t<0?'tD':'tF');
/* Five-session moves of other markets, up to the day before. */
function other14(l){let r=C14[l.s].w;return r.length<2?'':'<section class="om14"><h2>'+A13('hOM')+'</h2><ul>'+r.map(([id,v])=>'<li><span>'+nm14(id)+'</span><bdi dir="ltr" class="'+col14(v)+'">'+mv10(id,v)+'</bdi></li>').join('')+'</ul></section>'}
/* The decision judged on what was visible, never on the result. The trend that counts is the one of the 4-hour and daily charts. */
function judge14(l){let t=l.tr.filter(q=>q[0]>60).map(q=>q[1]),w=t.filter(q=>q===l.d).length,a=t.filter(q=>q===-l.d).length,s=l.d>0?l.lo:l.hi;return{tr:a&&!w?-1:w&&!a?1:0,rr:l.r0,sw:s==null?0:(s-l.sl0)*l.d>0?1:-1}}
function review14(l){if(!l.d)return '';let j=judge14(l),be=100/(1+j.rr),li=(ok,x)=>'<li class="'+(ok?'y':'n')+'"><i aria-hidden="true">'+(ok?'✓':'!')+'</i><span>'+x+'</span></li>',T=l.tr.filter(q=>q[0]>60).map(([f,t])=>un14(f)+' '+tw14(t)).join(lang==='ar'?'، ':', '),ev=ev14(C14[l.s],l.k);
 return '<section class="rv14"><h2>'+A13('rv')+'</h2><ul class="hb13">'+li(j.tr>0,A13(j.tr>0?'r1':j.tr<0?'r2':'r3',{t:T}))+li(j.rr>=1.5,A13('r4',{r:iso14(n(j.rr,1)),p:pc13(be)}))+(j.sw?li(j.sw>0,A13(j.sw>0?'r5':'r6')):'')+(l.wd?li(false,A13('r7')):'')+(ev.length?li(false,A13('gE',{k:ev.map(k=>tx('k',k)).join(', ')})):'')+'</ul></section>'}
const yn14=k=>({ob:'Order block',fvg:'FVG',brk:A13('yB'),rev:A13('yR'),trd:A13('hTr'),liq:A13('yL'),gut:A13('yG')})[k]||A13('yN');
function ft14(){let g=G14,l=g.L[g.i],x=C14[l.s],P=g.ph,by=(d,c,s)=>'<button class="'+c+'" onclick="pick14('+d+')">'+s+'</button>',
 risk='<div class="rk14"><span id="rl14">'+A13('gR')+'</span><div role="radiogroup" aria-labelledby="rl14">'+RK14.map(r=>'<button role="radio" aria-checked="'+(g.r===r)+'" onclick="rsk14('+r+')"><bdi>'+n(r,1)+' %</bdi></button>').join('')+'</div></div>',
 nud=(k,s,c)=>'<div class="nd14"><span class="'+c+'">'+s+'</span><button aria-label="'+s+' −" onclick="nud14(\''+k+'\',-1)">−</button><b dir="ltr" id="v'+k+'">'+px14(x,l[k])+'</b><button aria-label="'+s+' +" onclick="nud14(\''+k+'\',1)">+</button></div>',v=P==='run'?pl14():l.v,foot;
 if(P==='ask')foot='<h2>'+A13('gQ')+'</h2><div class="by14">'+by(-1,'dn','↓ '+A13('gSell'))+by(0,'nt',A13('gWait'))+by(1,'up','↑ '+A13('gBuy'))+'</div>'+((l.wt||0)<EX14?'<div class="mo14"><span>'+A13('c1')+'</span><button id="mp14" onclick="more14(1)">+'+un14(15)+'</button><button id="mo14" onclick="more14(4)">+'+un14(60)+'</button></div>':'');
 else if(P==='set')foot='<p class="st14">'+A13('hPl')+'</p><div class="nds14">'+nud('en',A13('oE'),'')+nud('sl',A13('gStop'),'dn')+nud('tp',A13('gGoal'),'up')+'</div><p class="po14"><span id="po14"></span> <button class="link" id="mk14" hidden onclick="set14(\'en\',G14.L[G14.i].e)">'+A13('oN')+'</button></p>'+risk+'<label class="wy14">'+A13('yQ')+' <select id="wy14" onchange="G14.L[G14.i].y=this.value"><option value="">'+A13('yN')+'</option>'+WY14.map(k=>'<option value="'+k+'"'+(l.y===k?' selected':'')+'>'+yn14(k)+'</option>').join('')+'</select></label>'+'<p id="rr14" class="rr14"></p><div class="by14"><button class="nt" onclick="undo14()">'+A13('hNo')+'</button><button id="go14" class="'+(l.d>0?'up':'dn')+'" onclick="start14()">'+A13(l.d>0?'hOkB':'hOkS')+'</button></div>';
 else if(P==='run'){let b=(id,f,t,o='')=>'<button class="nt" id="'+id+'" '+o+' onclick="'+f+'()">'+t+'</button>';foot='<p class="pl14 '+(l.f?col14(Math.round(v)):'')+'" id="pl14">'+(!l.d?A13('gNo'):l.f?iso14((v>0?'+':'')+usd13(v)):A13('oW',{x:iso14(px14(x,l.en))}))+'</p>'
  +'<div class="ct14"><button id="pz14" onclick="pause14()">'+(g.pz?'▶ '+A13('pG'):'❚❚ '+A13('pP'))+'</button>'+(g.pz?'<button onclick="step14()">+'+un14(15)+'</button>':'')+'<div class="sp14" role="radiogroup" aria-label="'+A13('pS')+'">'+SP14.map(k=>'<button role="radio" aria-checked="'+(g.sp===k)+'" onclick="speed14('+k+')">×'+n(k,0)+'</button>').join('')+'</div></div>'
  +'<div class="by14 rn14">'+(!l.d?'':!l.f?b('cl14','stop14',A13('oC')):b('cl14','stop14',A13('gC'))+b('hf14','half14',A13('pH'),'disabled')+b('be14','be14',A13('hBE'),'disabled'))+b('sk14','skip14',A13('gSk'))+'</div>'+(l.d?'<p class="st14 dg14">'+A13('pD')+'</p>':'')}
 else foot='<div role="status"><p class="pl14 '+col14(l.v)+'">'+(!l.d?A13('gNo'):l.nf?A13(l.w):iso14((l.v>0?'+':'')+usd13(l.v))+' · '+A13(l.w))+'</p><p>'+A13('gAlt',{a:'<bdi dir="ltr" class="'+col14(l.B)+'">'+(l.B>0?'+':'')+usd13(l.B)+'</bdi>',b:'<bdi dir="ltr" class="'+col14(l.S)+'">'+(l.S>0?'+':'')+usd13(l.S)+'</bdi>'})+' '+A13('gD',{a:when14(x,l.k+1),b:when14(x,l.k+NEXT14)})+'</p></div><button class="primary bg10" id="nx14" onclick="next14()">'+A13(g.i+1<N14?'gNext':'gSee')+''+(lang==='ar'?' ←':' →')+'</button>';
 return foot}
function tr14(){let g=G14;if(g.i>=N14)return fin14();let l=g.L[g.i],x=C14[l.s],ev=ev14(x,l.k),P=g.ph;
 let tg=(k,s,o='')=>'<button'+o+' aria-pressed="'+!!g.on[k]+'" onclick="tool14(\''+k+'\',this)">'+s+'</button>';setTimeout(()=>{bind14();if(P==='set')txt14();if(P==='run')live14()});
 return '<div class="ch13 tr14"><div class="pr10"><span>'+A13('gN',{i:g.i+1,n:N14})+'</span><i><b style="width:'+(g.i+(P==='res'?1:0))/N14*100+'%"></b></i><button class="link" onclick="quit14()">'+W10('quit')+'</button></div><div class="hd14"><h1 id="title" tabindex="-1">'+nm14(x.m)+'</h1><p>'+iso14(usd13(g.bal))+'</p></div>'
 +'<div class="cx14t"><p class="tn14"><span>'+A13('hTr')+'</span>'+l.tr.map(([f,t])=>'<b class="'+col14(t)+'">'+un14(f)+' <i>'+(t>0?'↗':t<0?'↘':'→')+'</i> '+tw14(t)+'</b>').join('')+'</p>'+(ev.length?'<p class="ev13">'+A13('gE',{k:ev.map(k=>tx('k',k)).join(', ')})+'</p>':'')+'</div>'
 +'<div class="tb14"><div class="tf14" role="radiogroup" aria-label="'+A13('tA')+'">'+l.tf.map(f=>'<button role="radio" data-f="'+f+'" aria-checked="'+(g.tf===f)+'" onclick="tf14('+f+')">'+un14(f)+'</button>').join('')+'</div><div class="tl14">'+tg('ema','EMA')+tg('rsi','RSI')+tg('smc','SMC')+tg('sr',A13('hSR'))+tg('se',A13('zS'),' id="se14"'+(g.tf>60?' hidden':''))+'</div><div class="zm14"><button aria-label="'+A13('zOut')+'" onclick="zoom14(1.3)">−</button><button aria-label="'+A13('zIn')+'" onclick="zoom14(.77)">+</button></div></div>'
 +'<p id="oh14" dir="ltr"></p><div class="cb14" dir="ltr"><canvas id="cv14" role="img" aria-label="'+nm14(x.m)+'"></canvas></div><div class="dn14"><div class="ak14">'+ft14()+'</div>'+(P==='res'?review14(l):other14(l))+'</div>'
 +'<details class="df14"><summary>'+A13('hDf')+'</summary><dl><dt>EMA 20, EMA 50</dt><dd>'+A13('d1')+'</dd><dt>RSI</dt><dd>'+A13('d2')+'</dd><dt>BOS, CHoCH</dt><dd>'+A13('d3')+'</dd><dt>OB</dt><dd>'+A13('d4')+'</dd><dt>FVG</dt><dd>'+A13('d5')+'</dd><dt>EQH, EQL, PDH, PDL</dt><dd>'+A13('d6')+'</dd><dt>Sweep</dt><dd>'+A13('d7')+'</dd><dt>'+A13('zS')+'</dt><dd>'+A13('d8')+'</dd></dl></details><p class="wr10">'+A13('hNt')+' '+A13('gNote')+SRC14+'</p></div>'}

/* Coin-flip players: same charts, same sizes and distances, stop and target always left in place. */
function coin14(g){let T=g.L.filter(l=>l.d&&!l.nf);if(!T.length)return null;let k=0;for(let q=0;q<2000;q++){let b=1;T.forEach(l=>{b*=1+(Math.random()<.5?l.B:l.S)/l.m*l.p});if(b*1e5<g.bal)k++}return Math.round(k/20)}
/* The player's own trades, kept in this browser only. */
const trades14=()=>{try{let a=JSON.parse(localStorage.getItem('ML14tr'));return Array.isArray(a)?a:[]}catch{return[]}},save14=t=>{try{localStorage.setItem('ML14tr',JSON.stringify([...trades14(),t].slice(-1000)))}catch{}};
function wipe14(b,m){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=A13('jC');return}let k=m&&m!=='mix';if(k)ks14('ML14tr',trades14().filter(t=>t.m!==m));else try{localStorage.removeItem('ML14tr')}catch{}dr13()}
function stats14(m){let all=!m||m==='mix',A=trades14().filter(t=>all||t.m===m);if(!A.length)return '';
 let grp=(f,nm,B=A)=>{let g={};B.forEach(t=>(g[f(t)]=g[f(t)]||[]).push(t.r));return Object.entries(g).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>[nm(k),v])},sum=v=>v.reduce((a,b)=>a+b,0),row=([k,v])=>{let m=sum(v)/v.length;return '<tr><th scope="row">'+k+'</th><td>'+n(v.length,0)+'</td><td>'+pc13(100*v.filter(r=>r>.005).length/v.length)+'</td><td class="'+col14(+m.toFixed(1))+'"><bdi dir="ltr">'+(m>=.05?'+':'')+n(m,1).replace('-','−')+'</bdi></td></tr>'},tb=(h,R)=>R.length?'<table><thead><tr><th scope="col">'+h+'</th><th scope="col">'+A13('j2')+'</th><th scope="col">'+A13('j3')+'</th><th scope="col">'+A13('j4')+'</th></tr></thead><tbody>'+R.map(row).join('')+'</tbody></table>':'',Y=grp(t=>t.y,yn14),B=A.filter(t=>t.q!==undefined),c=0,E=[0,...A.map(t=>c+=t.r)],lo=Math.min(...E),hi=Math.max(...E),H=hi-lo||1,X=i=>(i/(E.length-1)*600).toFixed(1),yy=v=>(8+(hi-v)/H*84).toFixed(1);
 return '<div class="js14"><p>'+A13('jX',{n:n(A.length,0)})+' '+A13('jU')+(Math.max(...Y.map(q=>q[1].length))<20?' <b>'+A13('jW')+'</b>':'')+'</p>'+(A.length>2?'<figure class="cu15"><figcaption>'+A13('mDc')+' <b class="'+col14(+c.toFixed(1))+'"><bdi dir="ltr">'+(c>=.05?'+':'')+n(c,1).replace('-','−')+'</bdi></b></figcaption><svg dir="ltr" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true"><path class="z" d="M0 '+yy(0)+'H600"/><path class="l" d="M'+E.map((v,i)=>X(i)+' '+yy(v)).join('L')+'"/></svg></figure>':'')
 +'<div class="jt14">'+tb(A13('j1'),Y)+(all?tb(A13('jM'),grp(t=>t.m,nm14)):'')+tb(A13('zS'),grp(t=>t.s,k=>A13(k||'qO'),B))+tb(A13('hTr'),grp(t=>t.q,k=>A13(k>0?'qW':k<0?'qA':'qN'),B))+'</div><button class="link" onclick="wipe14(this,\''+(m||'')+'\')">'+A13('jD')+'</button></div>'}
function fin14(){let g=G14,T=g.L.filter(l=>l.d&&!l.nf),W=T.filter(l=>l.v>0).length,H=T.filter(l=>l.w==='gMan'||l.mv||l.hf),hd=H.reduce((s,l)=>s+l.v-l.z,0),J=T.map(l=>[l,judge14(l)]),sum=t=>J.filter(q=>q[1].tr===t).reduce((s,q)=>s+q[0].v,0),clean=J.filter(q=>q[1].tr>0&&q[1].rr>=1.5&&q[1].sw>=0).length,m=v=>'<bdi dir="ltr" class="'+col14(Math.round(v))+'">'+(v>0?'+':'')+usd13(v)+'</bdi>';if(g.c===undefined){g.L.forEach((l,i)=>{l.p=l.m/g.eq[i]});g.c=coin14(g)}
 let lo=Math.min(...g.eq,99e3),hi=Math.max(...g.eq,101e3),X=i=>i/N14*600,Y=v=>12+(hi-v)/(hi-lo)*176,P=g.eq.map((v,i)=>X(i)+' '+Y(v).toFixed(1)).join('L'),up=g.bal>=1e5,li=(good,x)=>'<li class="'+(good?'y':'n')+'"><i aria-hidden="true">'+(good?'✓':'!')+'</i><span>'+x+'</span></li>';
 return '<div class="ch13 en13 tr14"><h1 id="title" tabindex="-1" class="'+col14(Math.round(g.bal-1e5))+'">'+A13('gF',{x:iso14(usd13(g.bal))})+'</h1><p class="lead">'+A13('gS',{w:W,t:T.length,z:N14-T.length})+'</p><div class="ax13" dir="ltr"><svg class="cv13" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path class="z" d="M0 '+Y(1e5).toFixed(1)+'H600"/><path class="f '+(up?'up':'dn')+'" d="M'+P+'L600 '+Y(1e5).toFixed(1)+'L0 '+Y(1e5).toFixed(1)+'Z"/><path class="l" d="M'+P+'"/></svg></div>'
 +(T.length?'<section><h2>'+A13('rv')+'</h2><ul class="hb13">'+li(clean>=T.length/2,A13('fQ',{a:clean,n:T.length}))+(J.some(q=>q[1].tr)?li(sum(1)>=sum(-1),A13('fT',{a:m(sum(1)),b:m(sum(-1))})):'')+(H.length?li(hd>=0,A13('gM',{n:H.length,x:m(hd)})):'')+'</ul></section>':'')
 +(g.c==null?'':'<section><h2>'+A13('luck')+'</h2><ul class="hb13">'+li(g.c>=50,A13('gL',{p:pc13(g.c)}))+'</ul></section>')
 +'<div class="bt10"><button class="primary bg10" onclick="play14(G14.mk,this)">'+A13('gAg')+'</button><button class="bg10" onclick="open14()">'+A13('mCh')+'</button><button class="bg10" onclick="send13(this,nm14(G14.mk)+\' · \'+A13(\'gShr\',{x:usd13(G14.bal)}))">'+W10('shr')+'</button></div>'
 +(stats14(g.mk)?'<section><h2>'+A13('mDs')+' · '+nm14(g.mk)+'</h2>'+stats14(g.mk)+'</section>':'')
 +bridge13(['r','c'])+'<p class="wr10">'+A13('gNote')+SRC14+'</p></div>'}
const hub14=()=>{let y=78,s=[[0,-14],[0,-20],[1,9],[0,-22],[1,12],[1,10],[0,-16],[0,-19],[1,14],[0,-12]].map(([d,v],i)=>{let a=y;y+=v;let t=Math.min(a,y),X=14+i*20;return '<g class="'+(d?'d':'u')+'"><path d="M'+X+' '+(t-7)+'V'+(Math.max(a,y)+6)+'"/><rect x="'+(X-6)+'" y="'+t+'" width="12" height="'+Math.abs(v)+'"/></g>'}).join('');return '<article class="tr14"><div class="ar13 cx14" aria-hidden="true"><svg viewBox="0 -45 260 145">'+s+'<path class="qm" d="M212 -40V95"/><text x="238" y="38" text-anchor="middle">?</text></svg></div><div><h2>'+A13('gT')+'</h2><p>'+A13('gX')+'</p><p class="mk15">'+ID14.map(nm14).join(lang==='ar'?'، ':', ')+'</p><div class="bt10"><button class="primary bg10" onclick="open14()">'+A13('mQ')+'</button>'+(sv14(K14)?'<button class="bg10" onclick="back14(\''+K14+'\',this)">'+nm14(K14)+' · '+A13('mRs',{i:sv14(K14).g.i+1})+'</button>':'')+'</div></div></article>'};

/* ----- the choice of a market: what it is like, and the player's own record on it ----- */
const GR14=[['gFx',['EURUSD','GBPUSD','USDJPY','GBPJPY','AUDUSD','USDCAD']],['gIx',['NDX','SPX','DJI','DAX']],['gMt',['GOLD','SILVER','WTI']],['gCr',['BTC']]];
function pk14(){let bt=id=>{let p=pg14(id),f=MK14[id]?.f;return '<button aria-pressed="'+(K14===id)+'" data-m="'+id+'" onclick="sel14(\''+id+'\')"><span>'+nm14(id)+'</span>'+(f&&p.n?'<small dir="ltr">'+n(Math.min(p.n,f),0)+'/'+n(f,0)+'</small>':'')+'</button>'};
 return '<div class="ch13 tr14 pk15"><div class="tp15"><h1 id="title" tabindex="-1">'+A13('mQ')+'</h1><button class="link" onclick="mode13=\'\';dr13();window.scrollTo(0,0)">'+W10('quit')+'</button></div><p class="lead">'+A13('mL')+'</p><div class="mg15"><div class="ml15">'+GR14.map(([t,L])=>'<section><h2>'+A13(t)+'</h2><div>'+L.map(bt).join('')+'</div></section>').join('')+'<section class="mx15"><div>'+bt('mix')+'</div></section></div><section class="mp15" id="mp15" aria-live="polite">'+one14(K14)+'</section></div></div>'}
function sel14(m){K14=m;ks14('ML15mk',m);document.querySelectorAll('.ml15 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));let e=$('#mp15');e.innerHTML=one14(m);if(innerWidth<801){let y=e.getBoundingClientRect().top;scrollTo({top:scrollY+y-12,behavior:calm()?'instant':'smooth'})}}
/* A price distance as traders say it: pips, dollars, points. */
const ds14=(m,v)=>/^[A-Z]{6}$/.test(m)&&m!=='SILVER'?n(v*(m.endsWith('JPY')?100:1e4),1)+' pips':['NDX','SPX','DJI','DAX'].includes(m)?n(v,v<10?1:0)+' pts':new Intl.NumberFormat(lang,{style:'currency',currency:'USD',currencyDisplay:'narrowSymbol',maximumFractionDigits:v>50?0:2,minimumFractionDigits:v>50?0:2}).format(v);
/* Minutes to add to a New York time to get the reader's own. */
const lo14=()=>{let d=new Date(),p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d).map(q=>[q.type,+q.value]));return{d:((d.getHours()*60+d.getMinutes()-p.hour*60-p.minute)%1440+1440)%1440,h:p.hour%24}};
function hours14(m){let H=MK14[m].h,q=lo14(),mx=Math.max(...H),hm=t=>new Date(t*6e4).toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',timeZone:'UTC',...(lang==='ar'?{hourCycle:'h23'}:{})}),B=H.map((v,h)=>({v,h,t:(h*60+q.d)%1440})).sort((a,b)=>a.t-b.t),z=h=>KZ14.find(k=>h>=k[0]&&h<k[1]);
 return '<h3>'+A13('mH')+'</h3><p>'+A13('mHx')+'</p><div class="hr15" dir="ltr" role="img" aria-label="'+A13('mH')+'">'+B.map((b,i)=>'<i'+(b.h===q.h?' class="now"':'')+' title="'+hm(b.t)+(b.v?' : '+n(b.v/1e3,2)+' %':'')+'"><b style="height:'+Math.round(b.v/mx*100)+'%;'+(z(b.h)?'background:'+z(b.h)[3]:'')+'"></b>'+(i%6?'':'<u>'+hm(b.t)+'</u>')+'</i>').join('')+'</div><p class="lg15">'+KZ14.map(k=>'<span><i style="background:'+k[3]+'"></i>'+A13(k[2])+' <bdi dir="ltr">'+hm((k[0]*60+q.d)%1440)+'–'+hm((k[1]*60+q.d)%1440)+'</bdi></span>').join('')+(H[q.h]?'<span><i class="now"></i>'+A13('mHn')+'</span>':'')+'</p>'}
function one14(m){let s=sv14(m),p=pg14(m),k=MK14[m],S=stats14(m),dt=d=>new Date(d+'T00:00Z').toLocaleDateString(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),
 bt='<div class="bt10">'+(s?'<button class="primary bg10" onclick="back14(\''+m+'\',this)">'+A13('mRs',{i:s.g.i+1})+'</button><button class="bg10" onclick="new14(\''+m+'\',this)">'+A13('mNw')+'</button>':'<button class="primary bg10" onclick="play14(\''+m+'\',this)">'+A13('gGo')+'</button>')+'</div>',
 h='<div class="hd15"><div><h2>'+nm14(m)+'</h2><p>'+(k?A13('mS',{i:n(p.k%k.f+1,0),n:n(k.f,0)})+'. '+A13('mSx'):A13('mXx'))+(p.b?' '+A13('mDb',{x:iso14(usd13(p.b))}):'')+'</p></div>'+bt+'</div>';
 let file='<section class="fl15"><h3>'+A13('mDs')+'</h3>'+(S||'<p>'+A13('mD0')+'</p>')+'</section>';if(!k)return h+file;
 let ev=['nfp','cpi','fomc'].map((e,i)=>[e,...k.e[i]]).filter(e=>e[2]);
 return h+'<div class="id15"><div>'+hours14(m)+'</div><div><dl><dt>'+A13('mR')+'</dt><dd dir="ltr">'+n(k.r,1)+' %</dd><dt>'+A13('mC')+'</dt><dd dir="ltr">'+ds14(m,k.c)+'</dd></dl></div>'
 +'<div><h3>'+A13('mE')+'</h3><ul>'+ev.map(e=>'<li><span>'+tx('k',e[0])+'</span><bdi dir="ltr"><b>× '+n(e[1],1)+'</b> ('+n(e[2],0)+')</bdi></li>').join('')+'</ul><p>'+A13('mEx')+'</p></div><div><h3>'+A13('mP')+'</h3><p class="bg15">'+A13('mPx',{a:'<b>'+pc13(k.p[0])+'</b>',b:'<b>'+pc13(k.p[1])+'</b>'})+'</p><p>'+A13('mN',{a:dt(k.a),b:dt(k.b)})+'</p></div></div>'+file}
