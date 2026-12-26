/* ---------- the visitor's own day: chosen markets, hour by hour in local time, with the usual effect of each release ---------- */
const Y16=(k,o)=>Object.entries(o||{}).reduce((s,[a,b])=>s.split('{'+a+'}').join(b),(DAY[lang]||DAY.en)[DK.indexOf(k)]);
let my16=ls14('ML16my',0),d16=null,ed16=false,al16=ls14('ML16al',0)===1;my16=Array.isArray(my16)?my16.filter(m=>MK14[m]).slice(0,6):[];if(!my16.length)my16=['EURUSD','GOLD','NDX'];
// New York clock of a moment, then whether the market trades: closed from Friday 17:00 to Sunday 17:00 (18:00 for contracts), on December 25 and January 1; Bitcoin never closes.
const NY16=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',minute:'numeric',hourCycle:'h23'}),
ny16=d=>{let p=Object.fromEntries(NY16.formatToParts(d).map(q=>[q.type,q.value]));return{w:p.weekday,k:p.year+'-'+p.month+'-'+p.day,md:p.month+p.day,h:+p.hour%24}},
vol16=(m,z)=>m!=='BTC'&&(z.w==='Sat'||z.w==='Fri'&&z.h>=17||z.w==='Sun'&&z.h<(/^[A-Z]{6}$/.test(m)?17:18)||z.md==='1225'||z.md==='0101'||(z.md==='1224'||z.md==='1231')&&z.h>=17)?0:MK14[m].h[z.h];
// New York Stock Exchange calendar, read on nyse.com on 26 December 2026: closed all day, or closing at 13:00.
const US16='2027-01-01 2027-01-18 2027-02-15 2027-03-26 2027-05-31 2027-06-18 2027-07-05 2027-09-06 2027-11-25 2027-12-24'.split(' '),UE16=['2027-11-26'];
const loc16=k=>{let[y,m,d]=k.split('-').map(Number);return(h,q=0)=>new Date(y,m-1,d,h,q)},S16={},slots16=k=>S16[k]||(S16[k]=Array.from({length:48},(_,i)=>{let d=loc16(k)(i>>1,i%2*30);return{d,z:ny16(d)}})),
days16=()=>Array.from({length:8},(_,i)=>{let d=new Date();return dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()+i,12))}),
left16=k=>my16.filter(m=>slots16(k).filter(s=>+s.d>Date.now()-18e5&&vol16(m,s.z)).length>=6).length*2>=my16.length,
key16=()=>{let D=days16();return D.includes(d16)?d16:D.find(left16)||D[0]};
const ev16=k=>TDATA.events.filter(e=>evKey(e)===k),fx16=(m,e)=>MK14[m].x[e.k],open16=(m,e)=>e.t&&vol16(m,ny16(evDate(e))),x16=v=>n(v,1),
bd16=(m,q)=>'<span class="'+(q[0]>=2?'hot':q[0]<1.3?'low':'')+'">'+nm14(m)+' <b dir="ltr">× '+x16(q[0])+(q[1]<10?' <small>('+n(q[1],0)+')</small>':'')+'</b></span>',
reop16=m=>{let t=Math.ceil(Date.now()/18e5)*18e5;for(let i=0;i<400;i++,t+=18e5)if(vol16(m,ny16(new Date(t))))return new Date(t)},
wd16=d=>d.toLocaleDateString(lang,{weekday:'long'})+' '+hm(d);
function say16(k){let E=ev16(k),T=slots16(k),z=T.find(s=>s.z.h===9)?.z.k,o=[],best=null,L=[];
 E.forEach(e=>my16.forEach(m=>{let q=fx16(m,e);if(q&&open16(m,e)&&(!best||q[0]>best.q[0]))best={e,m,q}}));
 if(best&&best.q[0]>=1.3){let same=E.filter(e=>e.t===best.e.t&&fx16(best.m,e)&&fx16(best.m,e)[0]>=1.3);o.push('<b>'+Y16('rel',{t:hm(evDate(best.e)),k:same.map(e=>tx('k',e.k)).join(' + '),m:nm14(best.m),x:x16(best.q[0])})+'</b>'+(best.q[1]<10?' '+Y16('ms',{n:n(best.q[1],0)}):''))}else o.push(E.some(e=>my16.some(m=>fx16(m,e)))?Y16('rs'):E.length?'':Y16('r0'));
 E.forEach(e=>{if(!my16.some(m=>fx16(m,e))&&!L.includes(e.k))L.push(e.k)});if(L.length)o.push(Y16('nm',{k:L.map(q=>tx('k',q)).join(', ')}));
 // Busiest three hours: each market counts the same, whatever its size.
 let sc=T.map(s=>my16.reduce((a,m)=>a+vol16(m,s.z)/Math.max(...MK14[m].h),0)),b=-1,v=0;for(let i=0;i<=42;i++){let q=0;for(let j=0;j<6;j++)q+=sc[i+j];if(q>v+1e-9){v=q;b=i}}if(b>=0)o.push(Y16('hr',{a:hm(T[b].d),b:hm(T[b+6]?.d||new Date(+T[b+5].d+18e5))}));
 if(US16.includes(z))o.push(Y16('us'));if(UE16.includes(z)){let q=T.find(s=>s.z.k===z&&s.z.h===13);if(q)o.push(Y16('ue',{t:hm(q.d)}))}
 return o.filter(Boolean).map(x=>'<p>'+x+'</p>').join('')}
function row16(m,k){let T=slots16(k),H=T.map(s=>vol16(m,s.z)),mx=Math.max(...MK14[m].h),now=Date.now(),on=H.some(Boolean),sh=k===dayKey(new Date())&&!vol16(m,ny16(new Date())),ro=sh&&reop16(m),top=null;
 ev16(k).forEach(e=>{let q=fx16(m,e);if(q&&open16(m,e)&&q[0]>=1.3&&(!top||q[0]>top[0]))top=[...q,evDate(e)]});
 return '<div class="rw16"><button class="nm16" onclick="see16(\''+m+'\')" title="'+Y16('tr',{m:nm14(m)})+'">'+nm14(m)+'</button><small class="st16">'+(ro?Y16('op',{t:wd16(ro)}):!on?Y16('cl'):top?'<bdi dir="ltr">'+hm(top[2])+' <b>× '+x16(top[0])+'</b></bdi>':'')+'</small><div class="br16" dir="ltr">'+H.map((v,i)=>{let z=KZ14.find(q=>T[i].z.h>=q[0]&&T[i].z.h<q[1]);return '<i style="height:'+(v?Math.max(4,v/mx*100):0)+'%'+(z?';background:'+z[3]:'')+'"'+(+T[i].d+18e5<now?' class="gone"':'')+'></i>'}).join('')+'</div></div>'}
function pins16(k){let G={},W=wins17(my16,+loc16(k)(0),+loc16(k)(24)),at=d=>(d.getHours()*60+d.getMinutes())/14.4,last=-99,gap=innerWidth<801?17:6,o='';ev16(k).filter(e=>e.t).forEach(e=>{let p=at(evDate(e));G[p]=G[p]||[];G[p].push(e)});
 Object.keys(G).map(Number).sort((a,b)=>a-b).forEach(p=>{let E=G[p],w=Math.max(0,...E.flatMap(e=>my16.map(m=>fx16(m,e)&&open16(m,e)?fx16(m,e)[0]:0))),l=p-last>=gap;if(l)last=p;let z=W.filter(q=>q.T===+evDate(E[0])),bf=Math.max(0,...z.map(q=>q.f.b)),af=Math.max(0,...z.map(q=>q.f.a));if(z.length)o+='<s style="left:calc('+(p-bf/14.4)+'% - 3px);width:calc('+(bf+af)/14.4+'% + 6px)"></s>';o+='<i class="'+(w>=2?'hot':'')+'" style="left:'+p+'%" title="'+hm(evDate(E[0]))+' '+E.map(e=>tx('k',e.k)).join(' + ').replace(/"/g,'')+'">'+(l?'<b'+(p>94?' class="r"':p<6?' class="l"':'')+'>'+hm(evDate(E[0]))+'</b>':'')+'</i>'});
 return o+(k===dayKey(new Date())?'<u style="left:'+at(new Date())+'%"></u>':'')}
function list16(k){let E=ev16(k);return E.length?'<ul class="ls16">'+E.map(e=>{let d=evDate(e),b=my16.map(m=>{let q=fx16(m,e);return q&&open16(m,e)?bd16(m,q):''}).join('');return '<li'+(d&&d<Date.now()?' class="past"':'')+'><span class="tm" dir="ltr">'+(d?hm(d):'—')+'</span><strong>'+tx('k',e.k)+'</strong>'+i9(e)+'<div>'+b+'</div></li>'}).join('')+'</ul>':''}
function dayPage(){let k=key16(),D=days16(),wk=q=>{let d=loc16(q)(12);return '<button aria-pressed="'+(q===k)+'" onclick="d16=\''+q+'\';paint16();$(\'.dy16 [aria-pressed=true]\').focus()"><span>'+(q===D[0]?tt('today'):d.toLocaleDateString(lang,{weekday:'short'}))+'</span><b>'+n(d.getDate(),0)+'</b><i class="'+(ev16(q).some(e=>my16.some(m=>fx16(m,e)&&open16(m,e)&&fx16(m,e)[0]>=2))?'hot':'')+'"></i></button>'};
 let hs=[0,3,6,9,12,15,18,21],ht=h=>loc16(k)(h).toLocaleTimeString(lang,{hour:'numeric',...(lang==='ar'?{hourCycle:'h23'}:{})});
 return '<div class="dy16">'+D.map(wk).join('')+'</div><div class="tx16"><h2>'+loc16(k)(12).toLocaleDateString(lang,{weekday:'long',day:'numeric',month:'long'})+'</h2>'+say16(k)+'</div>'
 +firm17()+winList17(k)+'<div class="ch16"><div class="ov16" dir="ltr">'+pins16(k)+'</div>'+my16.map(m=>row16(m,k)).join('')+'<div class="ax16" dir="ltr">'+hs.map(h=>'<span style="left:'+h/.24+'%">'+ht(h)+'</span>').join('')+'</div></div>'
 +'<p class="lg15">'+KZ14.map(q=>'<span><i style="background:'+q[3]+'"></i>'+A13(q[2])+'</span>').join('')+'<span>'+Y16('cf')+'</span></p>'+list16(k)
 +'<div class="bt16"><button class="primary go17" onclick="changeTab(3)">'+Y16('see')+'</button><button class="link" id="ed16" aria-expanded="'+ed16+'" onclick="ed16=!ed16;paint16();$(\'#ed16\').focus()">'+(ed16?Y16('ok'):Y16('ed'))+'</button><button class="link" onclick="icsAll16()">'+Y16('ics')+'</button><label class="al16"><input type="checkbox"'+(al16?' checked':'')+' onchange="alert16(this.checked)"> '+Y16('al')+'</label></div><p class="short" id="ax16"'+(al16?'':' hidden')+'>'+Y16('alx')+'</p>'
 +(ed16?'<div class="pk16" role="group" aria-label="'+Y16('my')+'"><p class="short">'+Y16('mx')+'</p>'+Object.keys(MK14).map(m=>'<button aria-pressed="'+my16.includes(m)+'"'+((my16.includes(m)?my16.length<2:my16.length>5)?' disabled':'')+' onclick="pick16(\''+m+'\')">'+nm14(m)+'</button>').join('')+'</div>':'')
 +'<details class="ft16"><summary>'+A13('hDf')+'</summary><p class="short">'+Y16('ft')+'</p></details>'}
function paint16(){let e=$('#dy16');if(e)e.innerHTML=dayPage()}
function pick16(m){if(!my16.includes(m)&&my16.length>5)return;my16=my16.includes(m)?my16.filter(x=>x!==m):Object.keys(MK14).filter(x=>x===m||my16.includes(x));ks14('ML16my',my16);paint16();[...document.querySelectorAll('.pk16 button')].find(b=>b.textContent===nm14(m))?.focus()}
function see16(m){K14=m;ks14('ML15mk',m);changeTab(7);open14()}
// All remaining releases of the chosen currency in one calendar file; weekly and second-tier figures stay out.
function icsAll16(){let z=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,''),q=x=>String(x).replace(/[\\;,]/g,'\\$&'),E=TDATA.events.filter(e=>!MINOR.includes(e.k)&&(!cur5||TDATA.cur[e.k]===cur5)&&at9(e)>Date.now()),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MacroLink//EN'];
 E.forEach(e=>{let s=evDate(e),w=e.t||e.day,c=x=>x.replace(/-/g,''),nm=q(tx('k',e.k)+' ('+TDATA.cur[e.k]+')');L.push('BEGIN:VEVENT','UID:'+e.k+'-'+w.replace(/[^\dA-Z]/g,'')+'@macrolink.space','DTSTAMP:'+z(new Date()),...(s?['DTSTART:'+z(s),'DTEND:'+z(new Date(+s+18e5))]:['DTSTART;VALUE=DATE:'+c(e.day),'DTEND;VALUE=DATE:'+c(new Date(Date.parse(e.day+'T00:00Z')+864e5).toISOString().slice(0,10))]),'SUMMARY:'+nm,'URL:https://www.macrolink.space/#today',...(s?['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+nm,'TRIGGER:-PT15M','END:VALARM']:[]),'END:VEVENT')});
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[...L,'END:VCALENDAR'].join('\r\n')+'\r\n'],{type:'text/calendar'}));a.download='macrolink'+(cur5?'-'+cur5:'')+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
/* Alert ten minutes before a release: tab title, short sound and, if the browser allows it, a notification. Nothing leaves the page. */
let ac16=null,rung16=ls14('ML16rg','');
function alert16(v){al16=v;ks14('ML16al',v?1:0);$('#ax16').hidden=!v;if(v){beep16(.04);try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch{}sw17()}watch16()}
function beep16(g){try{ac16=ac16||new(window.AudioContext||window.webkitAudioContext)();ac16.resume();[0,.22,.44].forEach((t,i)=>{let o=ac16.createOscillator(),a=ac16.createGain(),s=ac16.currentTime+t;o.frequency.value=i===2?880:660;a.gain.setValueAtTime(g,s);a.gain.exponentialRampToValueAtTime(.0001,s+.2);o.connect(a).connect(ac16.destination);o.start(s);o.stop(s+.2)})}catch{}}
let ti16='';
function watch16(){let e=al16&&TDATA.events.find(x=>x.t&&!MINOR.includes(x.k)&&evDate(x)>Date.now()),m=e?Math.ceil((evDate(e)-Date.now())/6e4):99;
 if(document.title!==ti16)base16=document.title;
 if(m<=60){let k=TDATA.events.filter(x=>x.t===e.t&&!MINOR.includes(x.k)).map(x=>tx('k',x.k)).join(' + '),t=Y16('alm',{n:n(m,0),k});ti16=t;document.title=t;if(m<=10&&rung16!==e.t){rung16=e.t;ks14('ML16rg',e.t);beep16(.25);note17(e,t)}}else if(ti16){document.title=base16;ti16=''}}
let base16=document.title,mn16=0;setInterval(()=>{watch16();let m=Math.floor(Date.now()/3e5);if(m!==mn16){mn16=m;if(tab===5&&!ed16&&!document.hidden&&!$('#dy16')?.contains(document.activeElement))paint16()}},15e3);
