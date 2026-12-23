/* ---------- position size in plain words: account, risk, stop -> lots, then what a losing streak does ---------- */
const C11=(k,o)=>Object.entries(o||{}).reduce((s,[a,b])=>s.replace('{'+a+'}',b),((I9[lang]||I9.en).calc)[k]);
// Dollars per pip (or per dollar on the ounce) for one lot: contract sizes, not prices. Anything else is typed by the user.
const LOT11={EURUSD:10,GBPUSD:10,AUDUSD:10,NZDUSD:10,GOLD:100,OTHER:0};
let c11={acc:100000,rk:.5,mk:'EURUSD',st:25,pv:10,dl:5,tl:10};try{let s=JSON.parse(localStorage.getItem('ML11calc'));if(s&&s.mk in LOT11)Object.keys(c11).forEach(k=>{if(k==='mk'||Number.isFinite(s[k]))c11[k]=s[k]})}catch{}
function calcPage(){let f=(k,l,o)=>'<label>'+l+'<input type="number" inputmode="decimal" min="0" step="any" value="'+c11[k]+'" oninput="set11(\''+k+'\',this.valueAsNumber)"></label>',m=c11.mk;
 return '<section class="sz11"><div class="in11"><label>'+C11('mk')+'<select onchange="mk11(this.value)">'+Object.keys(LOT11).map(k=>opt(k,k==='OTHER'?C11('oth'):sn(k),m)).join('')+'</select></label>'+f('acc',C11('acc'))+f('st',C11(m==='GOLD'?'stg':m==='OTHER'?'sto':'st'))+(m==='OTHER'?f('pv',C11('pv')):'')
 +'<div class="rk11">'+f('rk',C11('rk'))+'<div>'+[.25,.5,1,2].map(v=>'<button data-v="'+v+'" onclick="set11(\'rk\','+v+',1)">'+n(v,2)+' %</button>').join('')+'</div></div></div>'
 +'<div class="out11" aria-live="polite"><p class="big11" id="lot11" dir="auto"></p><p id="los11"></p><p class="fine">'+C11('note')+'</p></div></section>'
 +'<section class="str11"><h2>'+C11('sk')+'</h2><div class="bars11" id="bar11" dir="ltr" aria-hidden="true"></div><p class="hit11" id="hit11" role="status"></p><div class="lim11">'+f('dl',C11('dl'))+f('tl',C11('tl'))+'</div></section>'
 +'<details class="old11" ontoggle="if(this.open)calc()"><summary>'+C11('more')+'</summary>'+calculators()+'</details>'}
function mk11(v){c11.mk=v;c11.st=v==='GOLD'?10:v==='OTHER'?50:25;save11();$('#view').innerHTML=calcPage();draw11();$('.in11 select').focus()}
function save11(){try{localStorage.setItem('ML11calc',JSON.stringify(c11))}catch{}}
function set11(k,v,f){c11[k]=v;if(f)$('.rk11 input').value=v;save11();draw11()}
function draw11(){if(!$('#lot11'))return;let{acc,rk,mk,st,dl,tl}=c11,pv=mk==='OTHER'?c11.pv:LOT11[mk],ok=[acc,rk,st,pv].every(x=>Number.isFinite(x)&&x>0)&&rk<=100&&acc<=1e10,usd=x=>G10('usd',{x:n(x,x<100?2:0)});
 document.querySelectorAll('.rk11 button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===rk));
 // Rounded down to 0.01 lot, so the loss at the stop never exceeds the chosen risk.
 let lots=ok?Math.floor(acc*rk/100/(st*pv)*100+1e-9)/100:0;$('#lot11').innerHTML=ok?(lots>=.01?'<b>'+n(lots,2)+'</b> '+Z10('lots')[lots<2?0:1]:'<b>&lt; 0,01</b> '.replace('0,01',n(.01,2))+Z10('lots')[0]):'—';$('#los11').textContent=ok&&lots>=.01?C11('los',{x:usd(lots*st*pv)}):'';
 let good=[rk,dl,tl].every(x=>Number.isFinite(x)&&x>0)&&rk<=100,at=x=>Math.ceil(x/rk-1e-9),q=at(tl),d=Math.min(at(dl),q),N=Math.min(q,40),h=$('#hit11'),b=$('#bar11');if(!good){b.innerHTML='';h.textContent='—';return}
 b.style.setProperty('--d',Math.min(100,dl/tl*100)+'%');b.innerHTML=(dl<tl?'<u></u>':'')+Array.from({length:N},(_,i)=>'<i class="'+(i+1>=q?'end':i+1>=d?'day':'')+'" style="height:'+Math.min(100,(i+1)*rk/tl*100)+'%"></i>').join('');
 h.innerHTML='<span class="day">'+C11('hd',{a:n(d,0)})+'</span><span class="end">'+C11('ht',{b:n(q,0)})+'</span>'}
