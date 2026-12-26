/* ---------- MacroLink 13: ten real charts, read like a trader ----------
   Several time frames, EMA, RSI, support and resistance, SMC marks, other markets; the player sets stop and target, then the hidden candles play.
   Prices: closed 1 h and 4 h candles from Kraken's public market data (tools/candles.json, made by tools/candles.py), read only when the game opens.
   Every mark is computed from candles closed at the moment of the decision: view14 never reads further. If one candle touches both stop and target, the stop counts. */
const N14=10,PAST14=60,NEXT14=40,RK14=[.5,1,2],TF14=[60,240,1440];let G14=null,C14=null,tm14=0,CV14=null;
const load14=()=>C14?Promise.resolve(C14):fetch('/a/candles.'+VC14+'.json').then(r=>r.ok?r.json():Promise.reject(r.status)).then(a=>C14=a.map(x=>{let p=x.p,o=[];for(let i=0;i<x.c.length;i+=4){let a=p+x.c[i],b=a+x.c[i+1];o.push([a,Math.max(a,b)+x.c[i+2],Math.min(a,b)-x.c[i+3],b]);p=b}let T=[],e=x.s*60,t=x.t;while(T.length<o.length){let w=(t-345600)%604800;if(x.m==='BTC'||x.m==='ETH'||!(w>=424800&&w+e<=597600))T.push(t);t+=e}return{...x,o,T}}));
const at14=(x,i)=>x.T[i]??x.T.at(-1)+x.s*60,end14=(x,i)=>at14(x,i)+x.s*60,dg14=x=>x.m==='BTC'?0:x.d,px14=(x,v)=>(v/10**x.d).toLocaleString(lang,{minimumFractionDigits:dg14(x),maximumFractionDigits:dg14(x)});
const atrs14=(o,k,n=20)=>{let s=0,c=0;for(let i=Math.max(1,k-n+1);i<=k;i++,c++)s+=Math.max(o[i][1],o[i-1][3])-Math.min(o[i][2],o[i-1][3]);return s/(c||1)},atr14=(x,k)=>atrs14(x.o,k);
/* Release times: 8:30 (jobs, inflation) and 14:00 (Fed) in New York; summer time ended on 1 November 2026. */
const ev14=(x,k)=>{let a=end14(x,k),b=end14(x,k+NEXT14);return['fomc','cpi','nfp'].filter(e=>PAST9[e].some(d=>{let t=Date.parse(d+'T00:00Z')/1e3+(e==='fomc'?19:13.5)*3600-(d>'2026-03-08'&&d<'2026-11-01'?3600:0);return t>=a&&t<b}))};

/* ----- candles of one time frame, as known at time T ----- */
function view14(m,tf,T){let h1=C14.find(x=>x.m===m&&x.s===60),h4=C14.find(x=>x.m===m&&x.s===240),R=[],add=(x,from)=>{for(let i=0;i<x.o.length;i++){let t=x.T[i];if(t>=from&&t+x.s*60<=T)R.push([t,x.o[i]])}};
 if(tf===60){if(h1)add(h1,0)}else{if(h4)add(h4,0);if(h1)add(h1,R.length?R.at(-1)[0]+14400:0);
  let g=[],fx=m!=='BTC'&&m!=='ETH';for(let[t,c]of R){let k=tf===240?Math.floor(t/14400):Math.floor(t/86400);if(tf===1440&&fx&&(k+4)%7===0)k++;let q=g.at(-1);if(q&&q.k===k){q.c[1]=Math.max(q.c[1],c[1]);q.c[2]=Math.min(q.c[2],c[2]);q.c[3]=c[3]}else g.push({k,t,c:c.slice()})}R=g.map(q=>[q.t,q.c])}
 return{T:R.map(r=>r[0]),o:R.map(r=>r[1])}}
const ema14=(o,n)=>{let k=2/(n+1),e=null,s=0;return o.map((c,i)=>{if(i<n){s+=c[3];return i===n-1?e=s/n:null}return e=c[3]*k+e*(1-k)})};
const rsi14=(o,n=14)=>{let u=0,d=0;return o.map((c,i)=>{if(!i)return null;let x=c[3]-o[i-1][3],a=Math.max(0,x),b=Math.max(0,-x);if(i<=n){u+=a/n;d+=b/n;if(i<n)return null}else{u=(u*(n-1)+a)/n;d=(d*(n-1)+b)/n}return d?100-100/(1+u/d):100})};
/* Trend: price above a rising EMA 20, or below a falling one. */
const trend14=o=>{let e=ema14(o,20),n=o.length-1;if(n<25||e[n-5]==null)return 0;return o[n][3]>e[n]&&e[n]>e[n-5]?1:o[n][3]<e[n]&&e[n]<e[n-5]?-1:0};
/* Swing points: higher (lower) than the three candles on each side, so known only three candles later. */
const swings14=o=>{let r=[];for(let i=3;i<o.length-3;i++){let h=true,l=true;for(let j=1;j<4;j++){if(o[i][1]<=o[i-j][1]||o[i][1]<o[i+j][1])h=false;if(o[i][2]>=o[i-j][2]||o[i][2]>o[i+j][2])l=false}if(h)r.push({i,p:o[i][1],h:1});if(l)r.push({i,p:o[i][2],h:0})}return r};
function smc14(o){let n=o.length,a=atrs14(o,n-1),S=swings14(o),br=[],ob=[],H=null,L=null,d=0,q=0;
 for(let j=0;j<n;j++){while(q<S.length&&S[q].i+3<=j){if(S[q].h)H=S[q];else L=S[q];q++}
  for(let up of[1,0]){let w=up?H:L;if(!w||(up?o[j][3]<=w.p:o[j][3]>=w.p))continue;br.push({a:w.i,b:j,p:w.p,up,t:d&&d!==(up?1:-1)?'CHoCH':'BOS'});d=up?1:-1;
   let m=w.i;for(let i=w.i;i<=j;i++)if(up?o[i][2]<o[m][2]:o[i][1]>o[m][1])m=i;for(let i=Math.min(m+1,j-1);i>=Math.max(0,m-5);i--)if(up?o[i][3]<o[i][0]:o[i][3]>o[i][0]){ob.push({i,j,up,lo:o[i][2],hi:o[i][1]});break}
   if(up)H=null;else L=null}}
 let last=o[n-1][3],near=(z,k)=>z.sort((x,y)=>Math.abs((x.lo+x.hi)/2-last)-Math.abs((y.lo+y.hi)/2-last)).slice(0,k),live=ob.filter((z,i)=>ob.findIndex(y=>y.i===z.i)===i).filter(z=>{for(let i=z.j+1;i<n;i++)if(z.up?o[i][3]<z.lo:o[i][3]>z.hi)return false;return true});
 let fv=[];for(let i=1;i<n-1;i++){for(let up of[1,0]){let lo=up?o[i-1][1]:o[i+1][1],hi=up?o[i+1][2]:o[i-1][2];if(hi-lo<.3*a)continue;for(let j=i+2;j<n&&hi>lo;j++){if(up)hi=Math.min(hi,o[j][2]);else lo=Math.max(lo,o[j][1])}if(hi-lo>.12*a)fv.push({i,up,lo,hi})}}
 let eq=[];for(let h of[1,0]){let s=S.filter(w=>w.h===h);out:for(let y=s.length-1;y>0;y--)for(let x=y-1;x>=Math.max(0,y-4);x--)if(s[y].i-s[x].i>4&&Math.abs(s[y].p-s[x].p)<.18*a){let p=h?Math.max(s[x].p,s[y].p):Math.min(s[x].p,s[y].p),ok=true;for(let j=s[x].i+1;j<n;j++)if(j!==s[y].i&&(h?o[j][1]>p:o[j][2]<p)){ok=false;break}if(ok){eq.push({a:s[x].i,b:s[y].i,p,h});break out}}}
 return{br,eq,ob:[...near(live.filter(z=>z.up),2),...near(live.filter(z=>!z.up),2)],fv:near(fv,3)}}
/* Support and resistance: prices where at least two swing points meet, the two nearest on each side. */
function levels14(o){let a=atrs14(o,o.length-1),S=swings14(o).slice(-60).sort((x,y)=>x.p-y.p),g=[];for(let s of S){let q=g.at(-1);if(q&&s.p-q.v[0]<.5*a)q.v.push(s.p);else g.push({v:[s.p]})}let c=o.at(-1)[3],L=g.filter(q=>q.v.length>1).map(q=>({p:q.v.reduce((x,y)=>x+y,0)/q.v.length,n:q.v.length}));return[...L.filter(q=>q.p>=c).slice(0,2),...L.filter(q=>q.p<c).slice(-2)]}
/* Yesterday's high and low. */
const pd14=(m,T)=>{let v=view14(m,1440,T),n=v.o.length;if(n<2)return null;return v.o[T%86400?n-2:n-1]};

/* ----- the ten situations ----- */
function kind14(x,k){let o=x.o,a=atr14(x,k),hi=-1/0,lo=1/0;for(let i=k-40;i<k;i++){hi=Math.max(hi,o[i][1]);lo=Math.min(lo,o[i][2])}let c=o[k][3];return ev14(x,k).length?'news':o[k][1]-o[k][2]>2.2*a?'shock':c>hi||c<lo?'break':Math.abs(c-o[k-30][3])>5*a?'trend':'range'}
/* Kraken trades few currencies: a lone spike in a quiet hour is not what the currency market did, so those charts are left out. */
function thin14(x,k){if(x.m==='BTC'||x.m==='ETH')return false;let a=atr14(x,k);for(let i=k-50;i<=k+NEXT14;i++){let[o,h,l,c]=x.o[i];if(h-l-Math.abs(o-c)>5*a)return true}return false}
/* These four months fell far more than they rose. Each chart is drawn with a coin flip on where it ends, so that always selling is no longer a method (measured over 4,000 charts: about +0.14 risk units per trade for always selling, -0.09 for always buying). More history, with a real rise in it, would be better. */
/* 4 h charts need 45 days behind them, so that the daily chart says something. */
const from14=x=>x.s===60?PAST14:x.T.findIndex(t=>t>=x.T[0]+45*86400);
function make14(){let want=shuf10(['news','news','shock','break','break','trend','trend','trend','range','any']),L=[];for(let w of want){let up=Math.random()<.5;for(let q=0;q<4000;q++){let s=Math.floor(Math.random()*C14.length),x=C14[s],f=from14(x),k=f+Math.floor(Math.random()*(x.o.length-f-NEXT14-1));
  if(L.some(l=>C14[l.s].m===x.m&&Math.abs(at14(C14[l.s],l.k)-at14(x,k))<NEXT14*3600*(q<2500?4:1)))continue;if(L.filter(l=>C14[l.s].m===x.m).length>2||thin14(x,k)||x.o[k+NEXT14][3]>x.o[k][3]!==up)continue;if(q<3000&&w!=='any'&&kind14(x,k)!==w)continue;L.push({s,k,a:atr14(x,k),e:x.o[k][3]});break}}return L}
const tools14=()=>{try{let t=JSON.parse(localStorage.getItem('ML14tools'));if(t)return t}catch{}return{ema:1,rsi:innerWidth>800?1:0,smc:innerWidth>800?1:0,sr:0}};
function open14(b){if(b)b.disabled=true;load14().then(()=>{G14={i:0,L:make14(),bal:1e5,eq:[1e5],r:1,ph:'ask',n:0,on:tools14()};prep14();mode13='tr';dr13();window.scrollTo(0,0)}).catch(()=>{if(b){b.disabled=false;b.textContent=A13('gErr')}})}
/* What is known at the decision: time frames, trends, last swing points. */
function prep14(){let g=G14,l=g.L[g.i];if(!l)return;let x=C14[l.s],T=end14(x,l.k);l.T=T;l.tf=TF14.filter(f=>f>=x.s||C14.some(y=>y.m===x.m&&y.s===f&&y.T[60]+3600<=T));l.tr=TF14.filter(f=>f>=x.s).map(f=>[f,trend14(view14(x.m,f,T).o)]);
 let o=x.o.slice(0,l.k+1),S=swings14(o);l.lo=[...S].reverse().find(s=>!s.h&&s.p<l.e&&o.slice(s.i+1).every(c=>c[2]>=s.p))?.p;l.hi=[...S].reverse().find(s=>s.h&&s.p>l.e&&o.slice(s.i+1).every(c=>c[1]<=s.p))?.p;l.d=0;g.tf=x.s;g.off=0;g.z=innerWidth<801?46:84}
/* Default stop: just behind the last swing point when it is at a sensible distance, else 1.5 average candles. Default target: twice the stop. */
function side14(l,d){let p=d>0?l.lo:l.hi,w=p!=null?(l.e-p)*d+.15*l.a:0;if(w<.8*l.a||w>4*l.a)w=1.5*l.a;l.d=d;l.sl=l.e-d*w;l.tp=l.e+2*d*w}

/* ----- playing a position ----- */
/* One candle against the current stop and target; null while the position lives. */
const hit14=(c,d,sl,tp)=>(c[0]-sl)*d<=0?{p:c[0],w:'gSL'}:(d>0?c[2]<=sl:c[1]>=sl)?{p:sl,w:'gSL'}:(d>0?c[1]>=tp:c[2]<=tp)?{p:tp,w:'gTP'}:null;
/* Left alone from entry to the end, in units of risk; R and G are the distances of stop and target. */
function run14(l,d,R,G){let x=C14[l.s];for(let j=1;j<=NEXT14;j++){let h=hit14(x.o[l.k+j],d,l.e-d*R,l.e+d*G);if(h)return(h.p-l.e)*d/R}return(x.o[l.k+NEXT14][3]-l.e)*d/R}
const now14=()=>{let l=G14.L[G14.i];return C14[l.s].o[l.k+G14.n]},pl14=()=>{let l=G14.L[G14.i];return l.d?(now14()[3]-l.e)*l.d/l.R*l.m:0};
const sz14=()=>G14.bal*G14.r/100,when14=(x,i)=>new Date(at14(x,i)*1e3).toLocaleDateString(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),un14=f=>new Intl.NumberFormat(lang,{style:'unit',unit:f<1440?'hour':'day',unitDisplay:'short'}).format(f<1440?f/60:1),col14=v=>v<0?'dn':v>0?'up':'',rr14=l=>Math.abs(l.tp-l.e)/Math.abs(l.sl-l.e),iso14=s=>'<bdi dir="ltr">'+s+'</bdi>';
function pick14(d){let g=G14,l=g.L[g.i];if(g.ph!=='ask'&&g.ph!=='set')return;if(!d){l.d=0;return start14()}side14(l,d);g.ph='set';g.off=0;keep14('#go14')}
function undo14(){let g=G14;g.L[g.i].d=0;g.ph='ask';keep14('.by14 button')}
function start14(){let g=G14,l=g.L[g.i];l.m=sz14();l.R=l.d?Math.abs(l.e-l.sl):1.5*l.a;l.G=l.d?Math.abs(l.tp-l.e):3*l.a;l.r0=l.d?rr14(l):0;l.sl0=l.sl;l.ps=l.sl;l.B=run14(l,1,l.R,l.G)*l.m;l.S=run14(l,-1,l.R,l.G)*l.m;l.mv=false;g.ph='run';g.n=0;g.off=0;g.tf=C14[l.s].s;keep14('.by14 button');clearInterval(tm14);tm14=setInterval(step14,calm()?450:240)}
function step14(quiet){let g=G14;if(!g||g.ph!=='run'||tab!==7||mode13!=='tr'){clearInterval(tm14);return}g.n++;let l=g.L[g.i],h=l.d?hit14(now14(),l.d,l.ps,l.tp):null;if(h)return done14((h.p-l.e)*l.d/l.R,h.w);if(g.n>=NEXT14)return done14(l.d?(now14()[3]-l.e)*l.d/l.R:0,'gEnd');
 if(quiet===true)return;draw14();let p=$('#pl14');if(l.d&&p){let v=pl14();p.className='pl14 '+col14(v);p.textContent=(v>0?'+':'')+usd13(v);let b=$('#be14');if(b)b.disabled=l.mv||v<=0}}
const stop14=()=>{let g=G14,l=g.L[g.i];if(g.n)done14((now14()[3]-l.e)*l.d/l.R,'gMan')},skip14=()=>{clearInterval(tm14);while(G14.ph==='run')step14(true)};
function be14(){let l=G14.L[G14.i];if(pl14()<=0)return;l.ps=l.e;l.mv=true;$('#be14').disabled=true;draw14()}
function done14(u,w){clearInterval(tm14);let g=G14,l=g.L[g.i];l.v=l.d?u*l.m:0;l.w=l.d?w:'';l.x=g.n;g.bal+=l.v;g.eq.push(g.bal);g.ph='res';g.n=NEXT14;keep14('#nx14')}
function next14(){let g=G14;if(g.ph!=='res')return;g.i++;g.ph='ask';g.n=0;prep14();dr13();window.scrollTo(0,0)}
/* The whole chart stays in view when the trade is prepared, runs and ends, even if the button pressed was far below. */
function keep14(f){let y=scrollY;dr13(f);scrollTo(0,y);let o=$('#oh14');if(!o)return;let t=o.getBoundingClientRect().top;if(t<0)scrollTo({top:Math.max(0,y+t-10),behavior:'instant'})}
const quit14=()=>{clearInterval(tm14);G14=null;mode13='';dr13()};
function rsk14(r){G14.r=r;keep14('.rk14 [aria-checked=true]')}
function tf14(f){G14.tf=f;G14.off=0;document.querySelectorAll('.tf14 button').forEach(b=>b.setAttribute('aria-checked',+b.dataset.f===f));draw14()}
function tool14(k,b){let g=G14;g.on[k]=g.on[k]?0:1;b.setAttribute('aria-pressed',!!g.on[k]);try{localStorage.setItem('ML14tools',JSON.stringify(g.on))}catch{}draw14()}
function zoom14(q){G14.z=Math.max(24,Math.min(220,Math.round(G14.z*q)));draw14()}
function set14(k,p){let l=G14.L[G14.i],m=.3*l.a,s=k==='sl'?-l.d:l.d;l[k]=l.e+s*Math.max(m,Math.min(14*l.a,(p-l.e)*s));draw14();txt14()}
const nud14=(k,q)=>{let l=G14.L[G14.i];set14(k,l[k]+q*.1*l.a)};
function txt14(){let e=$('#rr14'),l=G14?.L[G14.i];if(!e||!l)return;let x=C14[l.s],m=sz14();e.innerHTML=A13('hRk',{x:'<b>'+iso14(usd13(Math.round(m)))+'</b>',y:'<b>'+iso14(usd13(Math.round(m*rr14(l))))+'</b>'})+' '+A13('hRR',{r:'<b>'+iso14(n(rr14(l),1))+'</b>'});$('#vsl').textContent=px14(x,l.sl);$('#vtp').textContent=px14(x,l.tp)}

/* ----- the chart ----- */
function draw14(){let c=$('#cv14'),g=G14;if(!c||!g?.L[g.i])return;let l=g.L[g.i],x=C14[l.s],T=end14(x,l.k+(g.ph==='ask'||g.ph==='set'?0:g.n)),V=view14(x.m,g.tf,T),o=V.o,W=c.clientWidth,H=c.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!W||!o.length)return;if(c.width!==W*D||c.height!==H*D){c.width=W*D;c.height=H*D}
 let q=c.getContext('2d'),ph=innerWidth<801,AX=ph?58:72,rs=g.on.rsi?Math.round(H*.2):0,PH=H-rs,cols=g.z+(ph?7:12),w=(W-AX)/cols,E=o.length-1-g.off,A=E-g.z+1,X=i=>(i-A+.5)*w,a=Math.max(0,A),pos=l.d&&g.ph!=='ask',C={u:'#5fd6a0',d:'#ff8f7e',i:'#f6f0e2',b:'#a9babb',g:'#24393f',y:'#ffb454',v:'#6cbcff'};
 q.setTransform(D,0,0,D,0,0);q.clearRect(0,0,W,H);q.font='600 '+(ph?11:12)+'px Hanken,system-ui,sans-serif';q.textBaseline='middle';
 let hi=-1/0,lo=1/0;for(let i=a;i<=Math.min(E,o.length-1);i++){hi=Math.max(hi,o[i][1]);lo=Math.min(lo,o[i][2])}if(pos){hi=Math.max(hi,l.sl0??l.sl,l.sl,l.tp);lo=Math.min(lo,l.sl0??l.sl,l.sl,l.tp)}let pad=(hi-lo)*.07||1;hi+=pad;lo-=pad;let Y=p=>(hi-p)/(hi-lo)*PH,R=W-AX;
 CV14={Y,inv:y=>hi-y/PH*(hi-lo),X,A,w,E,o,T:V.T,R,PH,AX,x};
 // price grid
 let raw=(hi-lo)/5,m=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].map(k=>k*m).find(k=>k>=raw);q.lineWidth=1;for(let p=Math.ceil(lo/st)*st;p<hi;p+=st){let y=Math.round(Y(p))+.5;q.strokeStyle='rgba(36,57,63,.55)';q.beginPath();q.moveTo(0,y);q.lineTo(R,y);q.stroke();q.fillStyle=C.b;q.textAlign='left';if(y>8&&y<PH-6)q.fillText(px14(x,p),R+8,y)}
 q.save();q.beginPath();q.rect(0,0,R,PH);q.clip();
 let line=(x0,x1,p,col,dash=[],lw=1)=>{q.strokeStyle=col;q.lineWidth=lw;q.setLineDash(dash);q.beginPath();q.moveTo(x0,Y(p));q.lineTo(x1,Y(p));q.stroke();q.setLineDash([])},used=[],lab=(s,px,p,col,al='left',dy=0)=>{let y=Y(p)+dy,ww=q.measureText(s).width,x0=al==='right'?px-ww:al==='center'?px-ww/2:px;x0=Math.max(2,Math.min(R-ww-2,x0));if(y<7||y>PH-7||used.some(u=>x0<u[1]+3&&x0+ww>u[0]-3&&Math.abs(y-u[2])<12))return false;used.push([x0,x0+ww,y]);q.fillStyle=col;q.textAlign='left';q.fillText(s,x0,y);return true};
 let full=o.slice(0,E+1);
 if(g.on.smc&&full.length>12){let s=smc14(full),zone=(z,col,nm)=>{let x0=Math.max(0,X(z.i)-w/2);q.fillStyle=col+'26';q.fillRect(x0,Y(z.hi),R-x0,Math.max(2,Y(z.lo)-Y(z.hi)));q.strokeStyle=col+'70';q.lineWidth=1;q.strokeRect(x0,Y(z.hi),R-x0+4,Math.max(2,Y(z.lo)-Y(z.hi)));lab(nm,R-34,(z.hi+z.lo)/2,col,'right')||lab(nm,x0+5,(z.hi+z.lo)/2,col)};
  s.fv.forEach(z=>zone(z,C.v,'FVG'));s.ob.forEach(z=>zone(z,z.up?C.u:C.d,'OB'));s.br.filter(b=>b.b>=a).slice(-7).forEach(b=>{let k=b.up?C.u:C.d;line(X(b.a),X(b.b),b.p,k,b.t==='BOS'?[]:[5,4],1.2);lab(b.t,(Math.max(0,X(b.a))+X(b.b))/2,b.p,k,'center',b.up?-9:9)});
  s.eq.forEach(e=>{line(X(e.a),R,e.p,C.y,[2,4],1.2);lab(e.h?'EQH':'EQL',X(e.b)+4,e.p,C.y,'left',e.h?-9:9)});if(g.tf<1440&&!g.off){let d=pd14(x.m,T);if(d){line(X(E-Math.min(30,g.z*.4)),R,d[1],C.b,[1,3],1.2);line(X(E-Math.min(30,g.z*.4)),R,d[2],C.b,[1,3],1.2);lab('PDH',R-4,d[1],C.b,'right',-8);lab('PDL',R-4,d[2],C.b,'right',9)}}}
 if(g.on.sr&&full.length>12)levels14(full).forEach(v=>{line(0,R,v.p,'rgba(246,240,226,.6)',[8,5],1.3);lab(n(v.n,0)+'×',4,v.p,C.i,'left',-8)});
 if(pos){let i0=o.length-1-(g.tf===x.s&&g.ph!=='set'?g.n:0),x0=g.off&&g.ph==='set'?R*2:Math.min(R-30,X(i0)+w/2),sl=l.sl0??l.sl;q.fillStyle='rgba(95,214,160,.12)';q.fillRect(x0,Math.min(Y(l.tp),Y(l.e)),R-x0,Math.abs(Y(l.tp)-Y(l.e)));q.fillStyle='rgba(255,143,126,.13)';q.fillRect(x0,Math.min(Y(sl),Y(l.e)),R-x0,Math.abs(Y(sl)-Y(l.e)))}
 // candles
 let bw=Math.max(1.4,w*.66);for(let i=a;i<=Math.min(E,o.length-1);i++){let[p,h,b,z]=o[i],k=z>=p?C.u:C.d,cx=X(i);q.strokeStyle=q.fillStyle=k;q.lineWidth=Math.max(1,Math.min(1.6,w*.16));q.beginPath();q.moveTo(cx,Y(h));q.lineTo(cx,Y(b));q.stroke();q.fillRect(cx-bw/2,Y(Math.max(p,z)),bw,Math.max(1.2,Math.abs(Y(p)-Y(z))))}
 let curve=(v,y,col,lw=1.7)=>{q.strokeStyle=col;q.lineWidth=lw;q.lineJoin='round';q.beginPath();let on=false;for(let i=Math.max(0,a-1);i<=Math.min(E,o.length-1);i++){if(v[i]==null){on=false;continue}if(on)q.lineTo(X(i),y(v[i]));else q.moveTo(X(i),y(v[i]));on=true}q.stroke()};
 if(g.on.ema){curve(ema14(o,20),Y,C.y);curve(ema14(o,50),Y,C.v)}
 if(g.ph!=='ask'&&g.ph!=='set'&&!g.off&&g.tf===x.s){let xx=X(o.length-1-g.n)+w/2;q.strokeStyle='rgba(169,186,187,.5)';q.setLineDash([3,4]);q.beginPath();q.moveTo(xx,0);q.lineTo(xx,PH);q.stroke();q.setLineDash([])}
 if(pos){line(0,R,l.e,C.b,[4,4],1.2);line(0,R,l.tp,C.u,[],1.6);line(0,R,g.ph==='set'?l.sl:l.ps,C.d,[],1.6)}
 q.restore();
 let tag=(p,bg,s)=>{let y=Math.max(9,Math.min(PH-9,Y(p)));q.fillStyle=bg;q.beginPath();q.roundRect?q.roundRect(R+2,y-10,AX-4,20,5):q.rect(R+2,y-10,AX-4,20);q.fill();q.fillStyle='#0b1417';q.textAlign='left';q.fillText(s,R+8,y)};
 if(!g.off)tag(o.at(-1)[3],o.at(-1)[3]>=o.at(-1)[0]?C.u:C.d,px14(x,o.at(-1)[3]));
 if(pos){let hd=(p,col,s)=>{q.textAlign='left';let ww=q.measureText(s).width+18+(g.ph==='set'?12:0),y=Math.max(12,Math.min(PH-12,Y(p)));q.fillStyle=col;q.beginPath();q.roundRect?q.roundRect(8,y-12,ww,24,7):q.rect(8,y-12,ww,24);q.fill();q.fillStyle='#0b1417';q.fillText((g.ph==='set'?'↕ ':'')+s,17,y)};hd(l.tp,C.u,A13('gGoal'));hd(g.ph==='set'?l.sl:l.ps,C.d,A13('gStop'))}
 if(rs){let y=v=>PH+8+(100-v)/100*(rs-14),v=rsi14(o),cur=v[Math.min(E,o.length-1)];q.strokeStyle=C.g;q.lineWidth=1;q.beginPath();q.moveTo(0,PH+.5);q.lineTo(W,PH+.5);q.stroke();q.fillStyle='rgba(108,188,255,.07)';q.fillRect(0,y(70),R,y(30)-y(70));[70,30].forEach(k=>{q.strokeStyle='rgba(169,186,187,.4)';q.setLineDash([3,4]);q.beginPath();q.moveTo(0,y(k));q.lineTo(R,y(k));q.stroke();q.setLineDash([]);q.fillStyle=C.b;q.textAlign='left';q.fillText(k,R+8,y(k))});q.save();q.beginPath();q.rect(0,PH,R,rs);q.clip();curve(v,y,C.i,1.5);q.restore();q.fillStyle=C.i;q.textAlign='left';q.fillText('RSI 14'+(cur==null?'':'  '+Math.round(cur)),6,PH+12)}
 // cross-hair
 let h=g.hv;if(h&&h.x<R){q.strokeStyle='rgba(246,240,226,.45)';q.lineWidth=1;q.setLineDash([3,3]);q.beginPath();q.moveTo(h.x,0);q.lineTo(h.x,H);if(h.y<PH){q.moveTo(0,h.y);q.lineTo(R,h.y)}q.stroke();q.setLineDash([]);if(h.y<PH)tag(CV14.inv(h.y),C.i,px14(x,CV14.inv(h.y)))}
 let z=$('#oh14'),i=h&&h.x<R?Math.max(a,Math.min(o.length-1,Math.round(h.x/w-.5+A))):Math.min(E,o.length-1),k=o[i];if(z&&k){let d=new Date(V.T[i]*1e3);z.innerHTML=(g.tf<1440?d.toLocaleString(lang,{weekday:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC':d.toLocaleDateString(lang,{weekday:'short',timeZone:'UTC'}))+(ph?'':' · O '+px14(x,k[0])+' · H '+px14(x,k[1])+' · L '+px14(x,k[2]))+' · C '+px14(x,k[3])}}
function bind14(){let c=$('#cv14');if(!c)return;let drag=null,xy=e=>{let b=c.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}},grab=p=>{let g=G14,l=g.L[g.i];if(g.ph!=='set'||!CV14)return null;let a=Math.abs(CV14.Y(l.sl)-p.y),b=Math.abs(CV14.Y(l.tp)-p.y);return Math.min(a,b)>16?null:a<b?'sl':'tp'};
 c.onpointerdown=e=>{let p=xy(e),k=grab(p);drag={k,x:p.x,off:G14.off};if(k)e.preventDefault();c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{let g=G14,p=xy(e);if(!g)return;if(drag?.k)return set14(drag.k,CV14.inv(p.y));if(drag){g.off=Math.max(0,Math.min(Math.max(0,CV14.o.length-g.z),Math.round(drag.off+(p.x-drag.x)/CV14.w)));g.hv=null}else{g.hv=e.pointerType==='touch'?null:p;c.style.cursor=grab(p)?'ns-resize':'crosshair'}draw14()};
 c.onpointerup=c.onpointercancel=()=>{drag=null};c.onpointerleave=()=>{if(G14&&!drag){G14.hv=null;draw14()}};
 c.addEventListener('touchstart',e=>{let t=e.touches[0],b=c.getBoundingClientRect();if(grab({x:t.clientX-b.left,y:t.clientY-b.top}))e.preventDefault()},{passive:false});
 c.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();zoom14((e.deltaY||e.deltaX)>0?1.12:.89)},{passive:false});draw14()}
addEventListener('resize',()=>{if(G14&&tab===7)draw14()});document.fonts?.ready.then(()=>{if(G14)draw14()});

/* ----- words around the chart ----- */
const tw14=t=>A13(t>0?'tU':t<0?'tD':'tF');
/* Five-session moves of other markets, up to the day before. */
function other14(l){let x=C14[l.s],day=Math.floor(l.T/86400),cal=E7.days.cal,e=-1;for(let i=0;i<cal.length;i++)if(cal[i]<day)e=i;if(e<5||day-cal[e]>5)return '';let r=['USD-BROAD','US10Y','NDX','VIX','GOLD','BTC'].filter(id=>id!==x.m).map(id=>[id,wk10(id,e)]).filter(q=>q[1]!=null).slice(0,4);return r.length<2?'':'<section class="om14"><h2>'+A13('hOM')+'</h2><ul>'+r.map(([id,v])=>'<li><span>'+nm10(id)+'</span><bdi dir="ltr" class="'+col14(v)+'">'+mv10(id,v)+'</bdi></li>').join('')+'</ul></section>'}
/* The decision judged on what was visible, never on the result. */
function judge14(l){let t=l.tr.map(q=>q[1]),w=t.filter(q=>q===l.d).length,a=t.filter(q=>q===-l.d).length,s=l.d>0?l.lo:l.hi;return{tr:a&&!w?-1:w&&!a?1:0,rr:l.r0,sw:s==null?0:(s-l.sl0)*l.d>0?1:-1}}
function review14(l){if(!l.d)return '';let j=judge14(l),be=100/(1+j.rr),li=(ok,x)=>'<li class="'+(ok?'y':'n')+'"><i aria-hidden="true">'+(ok?'✓':'!')+'</i><span>'+x+'</span></li>',T=l.tr.map(([f,t])=>un14(f)+' '+tw14(t)).join(lang==='ar'?'، ':', '),ev=ev14(C14[l.s],l.k);
 return '<section class="rv14"><h2>'+A13('rv')+'</h2><ul class="hb13">'+li(j.tr>0,A13(j.tr>0?'r1':j.tr<0?'r2':'r3',{t:T}))+li(j.rr>=1.5,A13('r4',{r:iso14(n(j.rr,1)),p:pc13(be)}))+(j.sw?li(j.sw>0,A13(j.sw>0?'r5':'r6')):'')+(ev.length?li(false,A13('gE',{k:ev.map(k=>tx('k',k)).join(', ')})):'')+'</ul></section>'}
function tr14(){let g=G14;if(g.i>=N14)return fin14();let l=g.L[g.i],x=C14[l.s],ev=ev14(x,l.k),P=g.ph,by=(d,c,s)=>'<button class="'+c+'" onclick="pick14('+d+')">'+s+'</button>',
 risk='<div class="rk14"><span id="rl14">'+A13('gR')+'</span><div role="radiogroup" aria-labelledby="rl14">'+RK14.map(r=>'<button role="radio" aria-checked="'+(g.r===r)+'" onclick="rsk14('+r+')"><bdi>'+n(r,1)+' %</bdi></button>').join('')+'</div></div>',
 nud=(k,s,c)=>'<div class="nd14"><span class="'+c+'">'+s+'</span><button aria-label="'+s+' −" onclick="nud14(\''+k+'\',-1)">−</button><b dir="ltr" id="v'+k+'">'+px14(x,l[k])+'</b><button aria-label="'+s+' +" onclick="nud14(\''+k+'\',1)">+</button></div>',v=P==='run'?pl14():l.v,foot;
 if(P==='ask')foot='<h2>'+A13('gQ')+'</h2><div class="by14">'+by(-1,'dn','↓ '+A13('gSell'))+by(0,'nt',A13('gWait'))+by(1,'up','↑ '+A13('gBuy'))+'</div>';
 else if(P==='set')foot='<p class="st14">'+A13('hPl')+'</p><div class="nds14">'+nud('sl',A13('gStop'),'dn')+nud('tp',A13('gGoal'),'up')+'</div>'+risk+'<p id="rr14" class="rr14"></p><div class="by14"><button class="nt" onclick="undo14()">'+A13('hNo')+'</button><button id="go14" class="'+(l.d>0?'up':'dn')+'" onclick="start14()">'+A13(l.d>0?'hOkB':'hOkS')+'</button></div>';
 else if(P==='run')foot='<p class="pl14 '+col14(v)+'" id="pl14" dir="ltr">'+(l.d?(v>0?'+':'')+usd13(v):A13('gNo'))+'</p><div class="by14">'+(l.d?'<button class="nt" onclick="stop14()">'+A13('gC')+'</button><button class="nt" id="be14" disabled onclick="be14()">'+A13('hBE')+'</button>':'')+'<button class="nt" onclick="skip14()">'+A13('gSk')+'</button></div>';
 else foot='<div role="status"><p class="pl14 '+col14(l.v)+'">'+(l.d?iso14((l.v>0?'+':'')+usd13(l.v))+' · '+A13(l.w):A13('gNo'))+'</p><p>'+A13('gAlt',{a:'<bdi dir="ltr" class="'+col14(l.B)+'">'+(l.B>0?'+':'')+usd13(l.B)+'</bdi>',b:'<bdi dir="ltr" class="'+col14(l.S)+'">'+(l.S>0?'+':'')+usd13(l.S)+'</bdi>'})+' '+A13('gD',{a:when14(x,l.k+1),b:when14(x,l.k+NEXT14)})+'</p></div><button class="primary bg10" id="nx14" onclick="next14()">'+A13(g.i+1<N14?'gNext':'gSee')+''+(lang==='ar'?' ←':' →')+'</button>';
 let tg=(k,s)=>'<button aria-pressed="'+!!g.on[k]+'" onclick="tool14(\''+k+'\',this)">'+s+'</button>';setTimeout(()=>{bind14();if(P==='set')txt14()});
 return '<div class="ch13 tr14"><div class="pr10"><span>'+A13('gN',{i:g.i+1,n:N14})+'</span><i><b style="width:'+(g.i+(P==='res'?1:0))/N14*100+'%"></b></i><button class="link" onclick="quit14()">'+W10('quit')+'</button></div><div class="hd14"><h1 id="title" tabindex="-1">'+nm10(x.m)+'</h1><p>'+iso14(usd13(g.bal))+'</p></div>'
 +'<div class="cx14t"><p class="tn14"><span>'+A13('hTr')+'</span>'+l.tr.map(([f,t])=>'<b class="'+col14(t)+'">'+un14(f)+' <i>'+(t>0?'↗':t<0?'↘':'→')+'</i> '+tw14(t)+'</b>').join('')+'</p>'+(ev.length?'<p class="ev13">'+A13('gE',{k:ev.map(k=>tx('k',k)).join(', ')})+'</p>':'')+'</div>'
 +'<div class="tb14"><div class="tf14" role="radiogroup" aria-label="'+un14(x.s)+'">'+l.tf.map(f=>'<button role="radio" data-f="'+f+'" aria-checked="'+(g.tf===f)+'" onclick="tf14('+f+')">'+un14(f)+'</button>').join('')+'</div><div class="tl14">'+tg('ema','EMA')+tg('rsi','RSI')+tg('smc','SMC')+tg('sr',A13('hSR'))+'</div><div class="zm14"><button aria-label="'+A13('zOut')+'" onclick="zoom14(1.3)">−</button><button aria-label="'+A13('zIn')+'" onclick="zoom14(.77)">+</button></div></div>'
 +'<p id="oh14" dir="ltr"></p><div class="cb14" dir="ltr"><canvas id="cv14" role="img" aria-label="'+nm10(x.m)+'"></canvas></div><div class="dn14"><div class="ak14">'+foot+'</div>'+(P==='res'?review14(l):other14(l))+'</div>'
 +'<details class="df14"><summary>'+A13('hDf')+'</summary><dl><dt>EMA 20, EMA 50</dt><dd>'+A13('d1')+'</dd><dt>RSI</dt><dd>'+A13('d2')+'</dd><dt>BOS, CHoCH</dt><dd>'+A13('d3')+'</dd><dt>OB</dt><dd>'+A13('d4')+'</dd><dt>FVG</dt><dd>'+A13('d5')+'</dd><dt>EQH, EQL, PDH, PDL</dt><dd>'+A13('d6')+'</dd></dl></details><p class="wr10">'+A13('hNt')+' '+A13('gNote')+'</p></div>'}

/* Coin-flip players: same charts, same sizes and distances, stop and target always left in place. */
function coin14(g){let T=g.L.filter(l=>l.d);if(!T.length)return null;let k=0;for(let q=0;q<2000;q++){let b=1;T.forEach(l=>{b*=1+(Math.random()<.5?l.B:l.S)/l.m*l.p});if(b*1e5<g.bal)k++}return Math.round(k/20)}
function fin14(){let g=G14,T=g.L.filter(l=>l.d),W=T.filter(l=>l.v>0).length,H=T.filter(l=>l.w==='gMan'||l.mv),hd=H.reduce((s,l)=>s+l.v-(l.d>0?l.B:l.S),0),J=T.map(l=>[l,judge14(l)]),sum=t=>J.filter(q=>q[1].tr===t).reduce((s,q)=>s+q[0].v,0),clean=J.filter(q=>q[1].tr>0&&q[1].rr>=1.5&&q[1].sw>=0).length,m=v=>'<bdi dir="ltr" class="'+col14(Math.round(v))+'">'+(v>0?'+':'')+usd13(v)+'</bdi>';if(g.c===undefined){g.L.forEach((l,i)=>{l.p=l.m/g.eq[i]});g.c=coin14(g)}
 let lo=Math.min(...g.eq,99e3),hi=Math.max(...g.eq,101e3),X=i=>i/N14*600,Y=v=>12+(hi-v)/(hi-lo)*176,P=g.eq.map((v,i)=>X(i)+' '+Y(v).toFixed(1)).join('L'),up=g.bal>=1e5,li=(good,x)=>'<li class="'+(good?'y':'n')+'"><i aria-hidden="true">'+(good?'✓':'!')+'</i><span>'+x+'</span></li>';
 return '<div class="ch13 en13 tr14"><h1 id="title" tabindex="-1" class="'+col14(Math.round(g.bal-1e5))+'">'+A13('gF',{x:iso14(usd13(g.bal))})+'</h1><p class="lead">'+A13('gS',{w:W,t:T.length,z:N14-T.length})+'</p><div class="ax13" dir="ltr"><svg class="cv13" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path class="z" d="M0 '+Y(1e5).toFixed(1)+'H600"/><path class="f '+(up?'up':'dn')+'" d="M'+P+'L600 '+Y(1e5).toFixed(1)+'L0 '+Y(1e5).toFixed(1)+'Z"/><path class="l" d="M'+P+'"/></svg></div>'
 +(T.length?'<section><h2>'+A13('rv')+'</h2><ul class="hb13">'+li(clean>=T.length/2,A13('fQ',{a:clean,n:T.length}))+(J.some(q=>q[1].tr)?li(sum(1)>=sum(-1),A13('fT',{a:m(sum(1)),b:m(sum(-1))})):'')+(H.length?li(hd>=0,A13('gM',{n:H.length,x:m(hd)})):'')+'</ul></section>':'')
 +(g.c==null?'':'<section><h2>'+A13('luck')+'</h2><ul class="hb13">'+li(g.c>=50,A13('gL',{p:pc13(g.c)}))+'</ul></section>')
 +'<div class="bt10"><button class="primary bg10" onclick="open14(this)">'+A13('gAg')+'</button><button class="bg10" onclick="G14=null;mode13=\'ch\';new13();dr13();window.scrollTo(0,0)">'+A13('cT')+'</button><button class="bg10" onclick="send13(this,A13(\'gShr\',{x:usd13(G14.bal)}))">'+W10('shr')+'</button></div>'+bridge13(['r','c'])+'<p class="wr10">'+A13('gNote')+'</p></div>'}
const hub14=()=>{let y=78,s=[[0,-14],[0,-20],[1,9],[0,-22],[1,12],[1,10],[0,-16],[0,-19],[1,14],[0,-12]].map(([d,v],i)=>{let a=y;y+=v;let t=Math.min(a,y),X=14+i*20;return '<g class="'+(d?'d':'u')+'"><path d="M'+X+' '+(t-7)+'V'+(Math.max(a,y)+6)+'"/><rect x="'+(X-6)+'" y="'+t+'" width="12" height="'+Math.abs(v)+'"/></g>'}).join('');return '<article class="tr14"><div class="ar13 cx14" aria-hidden="true"><svg viewBox="0 -45 260 145">'+s+'<path class="qm" d="M212 -40V95"/><text x="238" y="38" text-anchor="middle">?</text></svg></div><div><h2>'+A13('gT')+'</h2><p>'+A13('gX')+'</p><button class="primary bg10" onclick="open14(this)">'+A13('gGo')+'</button></div></article>'};
