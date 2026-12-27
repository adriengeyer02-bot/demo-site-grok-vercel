/* ---------- before a trade: the firm's news windows, releases, market hours, stop, duplicates; then the way to the PropRadar journal ---------- */
let sz17=null,ac17=ls14('ML17ac','f')==='c'?'c':'f',ps17=(p=>Array.isArray(p)?p.filter(x=>x&&x.m in LOT11&&(x.s===1||x.s===-1)&&Number.isFinite(x.t)).slice(-20):[])(ls14('ML17ps',[]));
const H17=36e5,fn17=s=>TDATA.firms.find(f=>f.s===s)?.n||s,side17n=s=>W10(s>0?'long':'short'),
// Currencies a market answers to: both of a pair; dollars for gold, oil, US indices and Bitcoin; euro and dollar for the DAX.
rel17=(m,e)=>m==='OTHER'||(/^[A-Z]{6}$/.test(m)?m.slice(0,3)+' '+m.slice(3):m==='DAX'?'EUR USD':'USD').includes(TDATA.cur[e.k]),
acc17=f=>f.g==='a'||f.g===ac17,
open17=(m,d)=>MK14[m]?vol16(m,ny16(d))>0:m==='OTHER'||(z=>!(z.w==='Sat'||z.w==='Fri'&&z.h>=17||z.w==='Sun'&&z.h<17||z.md==='1225'||z.md==='0101'))(ny16(d)),
when17=t=>dayKey(new Date(t))===dayKey(new Date())?hm(new Date(t)):wd16(new Date(t));
// Windows of the visitor's firms that overlap a period, for a list of markets; releases of the same minute are one window.
function wins17(M,from,to){let o=[];TDATA.events.forEach(e=>{if(!e.t||!M.some(m=>rel17(m,e)))return;let T=+evDate(e);if(T<from-H17||T>to+H17)return;windowsFor(e).forEach(f=>{if(!myFirms.includes(f.s)||f.r||!acc17(f))return;let a=T-f.b*6e4,b=T+f.a*6e4;if(b<from||a>to)return;let x=o.find(q=>q.f===f&&q.T===T);if(x)x.k.push(e.k);else o.push({f,T,a,b,k:[e.k]})})});return o}
const wt17=w=>{let now=Date.now();return Y16('w1',{f:'<b>'+esc(w.f.n)+'</b>',p:esc(w.f.p.replace(w.f.n+' ','').replace(/ \(([^)]*)\)/g,', $1')),x:tx('x',w.f.x),a:'<bdi dir="ltr">'+when17(w.a)+'</bdi>',b:'<bdi dir="ltr">'+hm(new Date(w.b))+'</bdi>',k:w.k.map(k=>tx('k',k)).join(' + ')})+(w.f.f?' '+tt('conflict')+'.':'')+(w.a<=now&&w.b>=now?' <b>'+Y16('wn')+'</b>':'')+' <a href="'+esc(w.f.u)+'" target="_blank" rel="noopener">'+tt('rule')+'</a>'};
function firm17(){let N=[...new Map(TDATA.firms.map(f=>[f.s,f.n])).entries()].sort((a,b)=>a[1].localeCompare(b[1]));
 return '<div class="fm17"><label>'+Y16('fm')+'<select onchange="addF17(this.value)"><option value="">'+tt('add')+'</option>'+N.filter(([s])=>!myFirms.includes(s)).map(([s,q])=>'<option value="'+s+'">'+esc(q)+'</option>').join('')+'</select></label>'+(myFirms.length?'<div class="fc17">'+myFirms.map(s=>'<button onclick="dropF17(\''+s+'\')" aria-label="'+tt('remove')+' '+esc(fn17(s))+'">'+esc(fn17(s))+' <span aria-hidden="true">×</span></button>').join('')+'</div><div class="ac17" role="group" aria-label="'+Y16('fm')+'">'+['c','f'].map(g=>'<button aria-pressed="'+(ac17===g)+'" onclick="acct17(\''+g+'\')">'+tx('g',g)+'</button>').join('')+'</div>':'')+'<p>'+(myFirms.length?'':Y16('wf')+' ')+'<a href="'+prUrl('/guides/prop-firm-news-trading')+'" target="_blank" rel="noopener">'+Y16('wl')+'</a></p></div>'}
function re17(q){if(tab===5){paint16();paintToday()}else if(tab===3){$('#view').innerHTML=calcPage();draw11()}if(q)$(q)?.focus()}
function addF17(s){if(s&&!myFirms.includes(s)){myFirms.push(s);saveFirms()}re17('.fm17 select')}
function dropF17(s){myFirms=myFirms.filter(x=>x!==s);saveFirms();re17('.fm17 select')}
function acct17(g){ac17=g;ks14('ML17ac',g);re17('.ac17 [aria-pressed=true]')}
function side17(v){c11.sd=v;save11();document.querySelectorAll('.sd17 button').forEach((b,i)=>b.setAttribute('aria-pressed',(i?-1:1)===v));checks17()}
function dur17(v){c11.du=v;save11();document.querySelectorAll('.du17 button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===v));checks17()}
const winList17=k=>{let W=wins17(my16,+loc16(k)(0),+loc16(k)(24)-1).filter(w=>w.b>Date.now()).sort((a,b)=>a.a-b.a);return W.length?'<ul class="ck17">'+W.slice(0,6).map(w=>'<li class="bad">'+wt17(w)+'</li>').join('')+'</ul>':''};
function checks17(){let u=$('#ck17');if(!u)return;let m=c11.mk,now=Date.now(),end=now+(c11.du||4)*H17,o=[],add=(c,t)=>o.push([c,t]),K=MK14[m];
 // 1. News windows of the firms
 let W=wins17([m],now,end).sort((a,b)=>a.a-b.a);
 myFirms.forEach(s=>{let w=W.filter(q=>q.f.s===s),R=TDATA.firms.filter(f=>f.s===s);if(w.length)w.slice(0,3).forEach(q=>add('bad',wt17(q)));else if(!R.some(acc17))add('inf',Y16('wz',{f:'<b>'+esc(fn17(s))+'</b>'}));else add('ok',Y16('w0',{f:'<b>'+esc(fn17(s))+'</b>'}))});
 // 2. Releases during the trade
 let E=TDATA.events.filter(e=>rel17(m,e)&&(e.t?+evDate(e)>=now-6e5&&+evDate(e)<=end:e.day>=dayKey(new Date())&&e.day<=dayKey(new Date(end)))),big=0;
 E.forEach(e=>{let q=K&&fx16(m,e),t=e.t?'<bdi dir="ltr">'+when17(+evDate(e))+'</bdi>':tt('noTime');if(q&&q[0]>=1.3){big++;add('wrn',Y16('n1',{t,k:tx('k',e.k),x:x16(q[0])}))}else if(!MINOR.includes(e.k)){big++;add('inf',t+', '+tx('k',e.k))}});if(!big)add('ok',Y16('n0'));
 // 3. Market hours: closed now, or closed for six hours or more during the trade
 if(m!=='OTHER'){let step=18e5,t=Math.floor(now/step)*step;if(!open17(m,new Date(now))){for(let i=0;i<400&&!open17(m,new Date(t));i++)t+=step;add('wrn',Y16('c1',{t:wd16(new Date(t))}))}
  else for(t+=step;t<=end;t+=step)if([0,2,4,6].every(h=>!open17(m,new Date(t+h*H17)))){add('wrn',Y16('c2',{t:wd16(new Date(t))}));break}}
 // 4. Stop against an ordinary candle
 if(K&&c11.st>0){let r=c11.st/(K.c*u11(m));add(r<1.5?'wrn':'ok',Y16('s1',{n:n(r,1),x:'<bdi dir="ltr">'+ds14(m,K.c)+'</bdi>'})+(r<1.5?' '+Y16('s2'):''))}
 // 5. Open positions that repeat or offset this one
 ps17.forEach(p=>{if(p.m===m){if(m!=='OTHER')add('wrn',Y16('p3'));return}let r=indices.has(p.m)&&indices.has(m)?hist(m,p.m,3)?.r:null;if(r==null||Math.abs(r)<.5||!clear7(m,p.m,3))return;let same=r*p.s*c11.sd>0;add(same?'wrn':'inf',Y16(same?'p1':'p2',{a:nl11(m)+' ('+side17n(c11.sd)+')',b:nl11(p.m)+' ('+side17n(p.s)+')',r:'<bdi dir="ltr">'+coeff(r)+'</bdi>'}))});
 let rk={bad:0,wrn:1,inf:2,ok:3};u.innerHTML=[...new Map(o.map(x=>[x[1],x])).values()].sort((a,b)=>rk[a[0]]-rk[b[0]]).map(([c,t])=>'<li class="'+c+'">'+t+'</li>').join('')}
/* Positions the visitor says are open; the journal link carries them after the # sign, which browsers never send to a server. */
function take17(){ps17.push({m:c11.mk,s:c11.sd,l:sz17?.l??null,r:sz17?Math.round(sz17.r*100)/100:null,st:c11.st>0?c11.st:null,t:Date.now()});ps17=ps17.slice(-20);sp17()}
function sp17(){ks14('ML17ps',ps17);let e=$('#ps17');if(e)e.innerHTML=pos17();checks17()}
function dropP17(i){ps17.splice(i,1);sp17()}
const jr17=p=>{let d=new Date(p.t),z=x=>String(x).padStart(2,'0');return prUrl('/trading-journal')+'#trade='+encodeURIComponent(JSON.stringify({symbol:nl11(p.m),side:p.s>0?'long':'short',date:dayKey(d),time:z(d.getHours())+':'+z(d.getMinutes()),risk:p.r,size:p.l}))};
function pos17(){return ps17.length?'<h2>'+Y16('opn')+'</h2><ul>'+ps17.map((p,i)=>{let w=wins17([p.m],Date.now(),Date.now()+24*H17)[0];return '<li><div><strong>'+nl11(p.m)+'</strong> <span class="'+(p.s>0?'up':'dn')+'">'+side17n(p.s)+'</span> <span>'+(p.l?n(p.l,2)+' '+Z10('lots')[p.l<2?0:1]+', ':'')+when17(p.t)+'</span>'+(w?'<p class="bad">'+wt17(w)+'</p>':'')+'</div><a class="link" href="'+esc(jr17(p))+'" target="_blank" rel="noopener">'+Y16('jr')+'</a><button class="link" onclick="dropP17('+i+')">'+Y16('rm')+'</button></li>'}).join('')+'</ul><p class="short">'+Y16('ox')+'</p>':''}
/* The app: installed by the browser itself; the service worker only shows the alert on phones and keeps no page. */
let ip17=null;const app17=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip17=e});
function install17(b){if(ip17){ip17.prompt();ip17=null;return}let e=b.nextElementSibling;if(e?.className==='hint17')return e.remove();b.insertAdjacentHTML('afterend','<p class="hint17" role="status">'+Y16('aph')+'</p>')}
function sw17(){try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js')}catch{}}
function note17(e,t){let T=+evDate(e),w=wins17([...my16,...ps17.map(p=>p.m)],T-1,T+1),txt=[t,...w.slice(0,3).map(q=>{let d=document.createElement('i');d.innerHTML=wt17({...q,f:{...q.f,u:''}}).replace(/<a .*$/,'');return d.textContent.trim()})].join('\n'),o={body:txt,icon:'/icon-192.png',tag:e.t};
 try{if(Notification.permission!=='granted')return;navigator.serviceWorker?.getRegistration().then(r=>{if(r)r.showNotification('MacroLink',o);else new Notification('MacroLink',o)}).catch(()=>{})}catch{}}
if(al16)sw17();
setInterval(()=>{if(tab===3&&!document.hidden)checks17()},3e4);
