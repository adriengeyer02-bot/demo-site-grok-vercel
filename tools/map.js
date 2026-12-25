/* ---------- MacroLink 11: real days, two shocks, positions, cards, game, full screen ---------- */
const W10=k=>((I9[lang]||I9.en).map)[k],F10=(k,o)=>Object.entries(o).reduce((s,[a,b])=>s.replace('{'+a+'}',b),W10(k));
let pos10on=false;try{pos10on=localStorage.getItem('ML10pos')==='1'}catch{}
const free10=()=>{gPlay=false;gR=null;gD=null;end10()},end10=()=>{if(!gQ&&!gG&&!gE)return;gQ=null;gG=null;gE=null;gR=null;document.body.classList.remove('gm','dg13');let b=$('#gm10');if(b)b.hidden=true};
/* What a market does right now: replayed week, real day, or estimated reaction to one or two shocks. z = height, in normal moves. */
const late10=(id,i)=>{let g=M7(id).g;return g==='E'||g==='A'||g==='N'&&PAST9.fomc.some(d=>Date.parse(d+'T00:00Z')/864e5===E7.days.cal[i])};
let gE=null;
function val10(id){let s3=M7(id).sd[3];
 if(gE){let v=id===gC||gE.done?wk10(id,gE.e):(gE.g[id]||0)*ws10(id);return{v,z:v/ws10(id)*1.35}}
 if(gQ&&!gQ.done&&id!==gC)return{v:null,z:0,hid:1};
 if(gR!=null){let d=D7(id),v=d?pct7(id,span7(d,Math.round(gR))):null;return{v,z:(v||0)/(s3*Math.sqrt(5))*1.35}}
 if(gD!=null){let d=D7(id),x=d?.[gD+(late10(id,gD)?1:0)],v=x==null?null:pct7(id,x);return{v,z:(v||0)/s3}}
 if(id===gC)return{v:gS,z:gS/(gMax(gC)/4)};
 let sd=M7(id).sd[gW]??s3;if(id===gB)return{v:gV,z:gV/(gMax(gB)/4)};
 let one=clear7(id,gC,gW),v=0;
 if(gB){let a=one?hist(id,gC,gW).r:0,b=clear7(id,gB,gW)?hist(id,gB,gW).r:0,p=clear7(gB,gC,gW)?hist(gB,gC,gW)?.r??0:0,D=1-p*p,R=(a*a+b*b-2*a*b*p)/D,k=R>1?1/Math.sqrt(R):1;v=sd*k*((a-b*p)/D*gS/(M7(gC).sd[gW]??M7(gC).sd[3])+(b-a*p)/D*gV/(M7(gB).sd[gW]??M7(gB).sd[3]))}
 else if(one)v=(beta(id,gC,gW)||0)*gS;
 return{v,z:v/sd}}
/* The wave leaves the centre and each market answers when it arrives. */
function wave10(){if(calm()||!$('#gvc'))return;let t0=performance.now();wv10={t:t0,a:.035+.085*Math.min(1,Math.abs(ctr7.z||0)/4)};gN.forEach(o=>{if(o.m)o.m.hd=o.m.h});gRip.push(t0)}
/* ---------- real days ---------- */
const DAY10=[];
function list10(){if(DAY10.length)return DAY10;let cal=E7.days.cal,add=(i,l)=>{if(i>0&&!DAY10.some(x=>x[0]===i))DAY10.push([i,l])},ext=(id,s)=>{let v=D7(id),b=-1;v.forEach((x,i)=>{if(x!=null&&(b<0||x*s>v[b]*s))b=i});return b};
 for(const k of['fomc','nfp','cpi'])add(cal.indexOf(Date.parse(PAST9[k].at(-1)+'T00:00Z')/864e5),()=>tx('k',k));
 for(const[id,s]of[['NDX',-1],['NDX',1],['GOLD',-1],['BTC',-1],['WTI',1]])add(ext(id,s),()=>F10(s>0?'best':'worst',{m:sn(id)}));return DAY10}
function days10(){let b=$('#dy10');if(b)b.innerHTML=list10().map(([i,l])=>'<button class="'+(gD===i?'on':'')+'" aria-pressed="'+(gD===i)+'" onclick="day10('+i+')"><span>'+l()+'</span><small>'+new Date(E7.days.cal[i]*864e5).toLocaleDateString(lang,{day:'numeric',month:'short',timeZone:'UTC'})+'</small></button>').join('')}
function day10(i){let d=$('#in9');if(d?.open)d.close();end10();gPlay=false;gR=null;gD=i;gTouched=true;if(tab!==6)changeTab(6);gravity();$('#gv').scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})}
function cap10(){let c=$('#cap10');if(!c)return;c.hidden=gD==null;let x=gD==null?'':F10('cap',{d:date(E7.days.cal[gD])});if(c.textContent!==x)c.textContent=x}
/* ---------- second shock ---------- */
function duo10(){let b=$('#duo10');if(!b||b.contains(document.activeElement)&&document.activeElement.type==='range')return;
 if(!gB){b.innerHTML='<button class="link" onclick="two10()">'+W10('two')+'</button>';return}
 b.innerHTML='<label>'+W10('mk')+' 2<select id="b10" onchange="two10(this.value)">'+opts7(assets.filter(a=>indices.has(a.id)&&(a.id===gB||duoOk(a.id))),gB)+'</select></label><label class="sl10"><b dir="ltr" id="v10">'+mv(gB,gV)+'</b><input type="range" step="any" min="'+-gMax(gB)+'" max="'+gMax(gB)+'" value="'+gV+'" aria-label="'+sn(gB)+'"></label><button class="link" onclick="gB=null;gravity()">'+W10('twoRm')+'</button><small>'+W10('twoN')+'</small>';
 let r=b.querySelector('input');r.oninput=()=>{free10();gV=+r.value||1e-9;$('#v10').textContent=mv(gB,gV);gVals();still7()};r.onchange=()=>{r.blur();gravity()}}
function two10(id){free10();gB=id||['WTI','US10Y','GOLD','BTC','USD-BROAD'].find(duoOk)||null;if(gB)gV=-gDef(gB);gTouched=true;shut10();gravity()}
/* ---------- side panel: a market's card, or the positions ---------- */
let pn10=null;const shut10=()=>{pn10=null;let p=$('#pn10');if(p)p.hidden=true};
function open10(html){let p=$('#pn10');p.classList.toggle('lf',pn10!=='pos'&&(gN.find(o=>o.id===pn10)?.sx||0)>C7.W/2);p.innerHTML='<button class="x9" onclick="shut10()" aria-label="'+W10('close')+'">×</button>'+html;p.hidden=false}
// Whole weeks of the past year in which the centre clearly moved: how often did the other market go the way their link suggests?
function rate10(a,m){let x=D7(a),y=D7(m),r=hist(a,m,3)?.r;if(!x||!y||!r)return null;let s=M7(m).sd[3]*Math.sqrt(5)/2,n=0,k=0;for(let e=x.length-1;e>=4;e-=5){let p=span7(y,e),q=span7(x,e);if(p==null||q==null||!q||Math.abs(pct7(m,p))<s)continue;n++;if(Math.sign(q)===Math.sign(p)*Math.sign(r))k++}return n>=10?{n,k}:null}
function card10(id){if(gQ||gE)return;pn10=id;let q=val10(id),r=hist(id,gC,gW)?.r??0,a=Math.abs(r),z=rate10(id,gC),real=gR!=null||gD!=null,c=q.v>0?'up':q.v<0?'dn':'';
 open10('<h2 tabindex="-1">'+nm10(id)+'</h2><p class="df10">'+(E10('df')[id]||E10('cl')[M7(id).c]||'')+'</p><p class="big10 '+c+'" dir="ltr">'+(q.v==null?'—':mv10(id,q.v))+'</p>'+(q.v!=null&&M7(id).d&&!simple10?'<p class="df10">'+E10('bp')+'</p>':'')+'<p>'+(gR!=null?h7('upto').replace('{d}',date(E7.days.cal[Math.round(gR)])):gD!=null?W10('real'):F10('when',{m:nm10(gC),x:'<bdi dir="ltr">'+mv10(gC,gS)+'</bdi>'}))+(gB&&!real&&id!==gB?' + '+sn(gB)+' <bdi dir="ltr">'+mv(gB,gV)+'</bdi>':'')+'</p><div class="ln10"><i><b style="width:'+Math.round(a*100)+'%"></b></i><span>'+W10(a>=.6?'s3':a>=.3?'s2':'s1')+' · '+h7(r<0?'against':'with').toLowerCase()+'</span></div>'+(z&&clear7(id,gC,3)?'<p>'+F10('rate',{n:z.n,m:nm10(gC),a:nm10(id),k:z.k})+'</p>':'')+'<div class="bt10"><button class="primary" onclick="shut10();gPick(\''+id+'\')">'+W10('ctr')+'</button>'+(TRAD.includes(M7(id).c)&&id!=='USD-BROAD'&&!p7.some(p=>p[0]===id)&&p7.length<8?'<button onclick="own10(\''+id+'\')">'+W10('own')+'</button>':'')+(id!==gB&&duoOk(id)?'<button onclick="two10(\''+id+'\')">'+W10('b2')+'</button>':'')+'</div>');$('#pn10 h2').focus({preventScroll:true})}
const save10=()=>{try{localStorage.setItem('ML7port',JSON.stringify(p7));localStorage.setItem('ML10pos',pos10on?'1':'0');localStorage.setItem('ML8lim',lim7)}catch{}};
function own10(id){p7.push([id,1,10]);pos10on=true;save10();pos10()}
function pos10(){end10();pn10='pos';pos10on=true;save10();
 open10('<h2 tabindex="-1">'+W10('posT')+'</h2><p>'+W10('posX')+'</p>'+p7.map(([id,d,w],i)=>'<div class="rw10"><select aria-label="'+W10('mk')+' '+(i+1)+'" onchange="row10('+i+',0,this.value)">'+opts7(POS(),id)+'</select><select aria-label="'+W10('long')+' / '+W10('short')+'" onchange="row10('+i+',1,+this.value)">'+opt(1,W10('long'),d)+opt(-1,W10('short'),d)+'</select><input type="number" min="0" max="5000" inputmode="decimal" aria-label="'+t(13)+'" value="'+w+'" oninput="row10('+i+',2,Math.max(0,+this.value||0))"><button aria-label="'+F10('rm',{m:sn(id)})+'" onclick="p7.splice('+i+',1);save10();pos10()" '+(p7.length<2?'disabled':'')+'>×</button></div>').join('')+(p7.length<8?'<button class="link" onclick="p7.push([\'EURUSD\',1,10]);save10();pos10()">＋ '+W10('add')+'</button>':'')+'<label class="lm10">'+W10('limIn')+'<input type="number" min="0.1" max="100" step="0.5" inputmode="decimal" value="'+lim7+'" oninput="let v=+this.value;if(v>0&&v<=100){lim7=v;save10();gVals()}"></label><div class="bt10"><button onclick="pos10on=false;save10();shut10();gVals()">'+W10('off')+'</button></div>');gVals();still7()}
function row10(i,j,v){p7[i][j]=v;save10();gVals()}
function acc10(){let b=$('#acc10');if(!b)return;b.hidden=!pos10on||!!gQ;if(b.hidden)return;let T=p7.reduce((s,[id,d,w])=>s+(val10(id).v||0)*d*w/100,0),u=Math.max(0,-T)/lim7*100;if(Math.abs(T)<.05)T=0;
 b.className='acc10'+(u>=100?' over':'');b.innerHTML='<small>'+W10('acc')+'</small><b dir="ltr" class="'+(T<0?'dn':T>0?'up':'')+'">'+sg(T,1)+' %</b><i><u style="width:'+Math.min(100,u)+'%"></u></i><small>'+F10('lim',{p:Math.round(u).toLocaleString(lang)+' %'})+'</small>'}
/* ---------- game: five real weeks ---------- */
const N10=5,rnd=a=>a[Math.floor(Math.random()*a.length)],wk10=(id,e)=>{let d=D7(id),x=d&&span7(d,e);return x==null?null:pct7(id,x)},ws10=id=>M7(id).sd[3]*Math.sqrt(5);
function game10(){free10();shut10();gG={n:0,ok:0,seen:[]};document.body.classList.add('gm');next10();$('#st10').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})}
function next10(){if(!gG)return;if(gG.n>=N10)return over10();let L=E7.days.cal.length;for(let q=0;q<400;q++){let m=rnd(['NDX','GOLD','BTC','WTI','US10Y']),e=4+Math.floor(Math.random()*(L-4)),x=wk10(m,e);if(x==null||Math.abs(x)<1.1*ws10(m))continue;let c=map7().filter(id=>id!==m&&clear7(id,m,3)&&Math.abs(wk10(id,e)??0)>.45*ws10(id)&&!gG.seen.includes(m+id));if(!c.length)continue;let id=rnd(c);gG.seen.push(m+id);gG.n++;gB=null;gC=m;gW=3;gS=gDef(m);gD=null;gPlay=false;gR=e;gTouched=true;gQ={id,e,up:wk10(id,e)>0,done:false};ask10();gravity();return}over10()}
const quit10=()=>'<button class="link" onclick="stop7()">'+W10('quit')+'</button>';
function box10(h){let b=$('#gm10');b.hidden=false;b.innerHTML=h}
function ask10(){box10('<small>'+gG.n+' / '+N10+'</small><p>'+F10('ask',{m:nm10(gC),x:'<bdi dir="ltr">'+mv10(gC,wk10(gC,gQ.e))+'</bdi>',a:'<b>'+nm10(gQ.id)+'</b>'})+'</p><div class="bt10"><button class="up" onclick="ans10(true)">↑ '+W10('up')+'</button><button class="dn" onclick="ans10(false)">↓ '+W10('dn')+'</button></div>'+quit10())}
function ans10(up){if(!gQ||gQ.done)return;let ok=up===gQ.up;if(ok)gG.ok++;gN.forEach(o=>{if(o.m)o.m.wt=0});gQ.done=true;gVals();if(!calm()){wave10()}still7();
 box10('<small>'+gG.n+' / '+N10+'</small><p><b>'+W10(ok?'yes':'no')+'</b> '+F10('ans',{a:nm10(gQ.id),v:'<bdi dir="ltr">'+mv10(gQ.id,wk10(gQ.id,gQ.e))+'</bdi>',d:h7('upto').replace('{d}',date(E7.days.cal[gQ.e]))})+'</p><div class="bt10"><button class="primary" id="nx10" onclick="next10()">'+W10('next')+'</button></div>'+quit10());$('#nx10').focus({preventScroll:true})}
function over10(){let{n,ok}=gG;box10('<p class="sc10">'+F10('end',{k:ok,n})+'</p><p>'+W10('endX')+'</p><div class="bt10"><button class="primary" onclick="game10()">'+W10('again')+'</button><button onclick="shr10(this,'+ok+','+n+')">'+W10('shr')+'</button></div>'+quit10())}
function shr10(b,k,n){let x=F10('shrT',{k,n}),u=location.origin+location.pathname;if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:x,url:u}).catch(()=>{});else navigator.clipboard?.writeText(x+' '+u).then(()=>{b.textContent=h7('copied')+' ✓'}).catch(()=>{})}
/* ---------- full screen (a fixed layer, so that phones without the browser feature get it too) ---------- */
function full10(on=!document.body.classList.contains('fs10')){document.body.classList.toggle('fs10',on);let b=$('#fsb');if(b)b.textContent=W10(on?'exit':'full');if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(tab===6)requestAnimationFrame(gravity)}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('fs10'))full10(false)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;if(pn10)shut10();else if(document.body.classList.contains('fs10'))full10(false)});
