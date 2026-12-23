/* ---------- MacroLink 7: engine client ---------- */
const HK='home h1 lead hint expl est unu unuSub times shift shiftSub since daily seeCorr seeCal seeSim simLead mover normal movers method gold countd with against'.split(' '),NK='lead method real worst best pct stretch limit used share copied d5 d1 none play pause back upto natgas hy y10 y2 be pull pick reset cnt done jt jx jc'.split(' '),h7=k=>NK.includes(k)?(S8[lang]||S8.en)[NK.indexOf(k)]:(S7[lang]||S7.en)[HK.indexOf(k)],hm7=(k,id)=>h7(k).replace('{m}',sn(id));
for(const l in S7){if(!TD[l])continue;'ism isms hicp ukcpi snb rbnz claims eia minutes jolts'.split(' ').forEach((k,i)=>TD[l].k[k]=S7[l][HK.length+i])}
let E7,ids,indices,cutoff,R16,N16,M16;
function boot(d){E7=d;ids=d.meta.map(m=>m.id);indices=new Map(ids.map((x,i)=>[x,i]));const dec=(b,T)=>new T(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);R16=dec(d.r,Int16Array);N16=dec(d.n,Uint16Array);M16=dec(d.days.m,Int16Array);cutoff=Date.parse(d.asof+'T00:00Z')/864e5}
boot(SNAP);
const M7=id=>E7.meta[indices.get(id)],back=m=>{let x=new Date(cutoff*864e5);x.setUTCMonth(x.getUTCMonth()-m);return x/864e5};
function hist(a,b,w=horizon){let x=indices.get(a),y=indices.get(b);if(x==null||y==null)return null;let i=Math.max(x,y),j=Math.min(x,y),p=(i*(i+1)/2+j)*6+w,v=R16[p];return{r:a===b?1:v===-32768?null:v/1e4,count:N16[p],start:back(horiz[w]),end:cutoff}}
const unit=id=>M7(id).d?' '+bpU():' %',bpU=()=>lang==='fr'?'pb':'bp',conv=(id,v)=>M7(id).d?v*100:v;
const sg=(v,d)=>(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d});
const mv=(id,v)=>{let x=conv(id,v),d=M7(id).d?0:Math.abs(x)<10?1:0;if(Math.abs(x)<.5*10**-d)x=0;return sg(x,d)+unit(id)};
// A link counts when it stands clear of chance: |r| above two standard errors of its independent observations.
const clear7=(a,b,w)=>{if(a===b)return true;let z=hist(a,b,w);return z?.r!=null&&z.count>5&&Math.abs(z.r)>=2/Math.sqrt(z.count)},cross7=(a,b)=>M7(a).g!==M7(b).g;
// Real moves of the past year, one per weekday; currency crosses are rebuilt from their two legs.
function days7(id){let D=E7.days,L=D.cal.length,g=k=>{if(k==='EUR')return new Array(L).fill(0);let q=D.ids.indexOf(k);return q<0?null:Array.from({length:L},(_,j)=>{let v=M16[q*L+j];return v===-32768?null:v/1e4})};if(D.ids.includes(id)&&M7(id))return g(id);if(M7(id)?.c!=='FX')return null;let a=g(id.slice(0,3)),b=g(id.slice(3));return a&&b?a.map((x,i)=>x==null||b[i]==null?null:b[i]-x):null}
const span7=(v,e)=>{let s=0;for(let i=e-4;i<=e;i++){if(v[i]==null)return null;s+=v[i]}return s},pct7=(id,x)=>x==null?null:M7(id).d?x:(Math.exp(x)-1)*100;
function peaks7(v,sgn,k=5){let c=[];for(let e=4;e<v.length;e++){let s=span7(v,e);if(s!=null&&s*sgn>0)c.push([e,s])}c.sort((a,b)=>sgn*(b[1]-a[1]));let o=[];for(const x of c){if(o.length===k)break;if(o.every(y=>Math.abs(y[0]-x[0])>=5))o.push(x)}return o.sort((a,b)=>b[0]-a[0])}
const beta=(t,m,w=3)=>{let z=hist(t,m,w),s=M7(t).sd[w],q=M7(m).sd[w];return z.r==null||s==null||!q?null:z.r*s/q};
const S0={NDX:'Nasdaq',SPX:'S&P 500',DJI:'Dow Jones',IXIC:'Nasdaq Comp.',NKY:'Nikkei',BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',US10Y:'US 10Y',US2Y:'US 2Y',US30Y:'US 30Y',US5Y:'US 5Y',HYSPREAD:'HY spread',IGSPREAD:'IG spread',NATGAS:'Nat gas',WTI:'WTI',BRENT:'Brent',XRP:'XRP',ADA:'Cardano',DOGE:'Dogecoin',LINK:'Chainlink',BE10Y:'Breakeven 10Y',TIPS10Y:'TIPS 10Y',US3M:'US 3M'},N8={NATGAS:'natgas',HYSPREAD:'hy',US10Y:'y10',US2Y:'y2',BE10Y:'be'},sn=id=>N8[id]?h7(N8[id]):id==='GOLD'?t(73):id==='USD-BROAD'?t(65):S0[id]||get(id).t;
/* ---------- home: gravity field ---------- */
const FIELD=['NDX','SPX','NKY','EURUSD','GBPUSD','USDJPY','USDCAD','USDCHF','AUDUSD','USD-BROAD','GOLD','WTI','NATGAS','US10Y','US2Y','VIX','HYSPREAD','BTC','ETH'],QUICK=['NDX','GOLD','USD-BROAD','WTI','BTC','US10Y'],SMALL=['NDX','SPX','EURUSD','USDJPY','USD-BROAD','GOLD','WTI','US10Y','VIX','BTC','NKY'];
/* The assets on the map: the default set, or the visitor's own (kept in this browser, carried by a shared link). */
let gF=null;const phone7=()=>innerWidth<801,max7=()=>phone7()?14:24,ok7=x=>Array.isArray(x)&&(x=[...new Set(x)].filter(id=>indices.has(id)).slice(0,24)).length>1?x:null;
try{gF=ok7(JSON.parse(localStorage.getItem('ML9map')))}catch{}
const map7=()=>gF?(phone7()?gF.slice(0,14):gF):phone7()?SMALL:FIELD,quick7=()=>gF?[...new Set([gC,...gF])].slice(0,6):QUICK;
function keep7(l){gF=l;try{l?localStorage.setItem('ML9map',JSON.stringify(l)):localStorage.removeItem('ML9map')}catch{}if(l&&!l.includes(gC)){gC=l[0];gS=gDef(gC)}gTouched=true;if(hist('NDX',gC,gW)?.r==null)gW=3;gravity()}
function flip7(id){let l=map7().slice(),i=l.indexOf(id);if(i<0){if(l.length>=max7())return;l.push(id)}else{if(l.length<3)return;l.splice(i,1)}keep7(l);paint7()}
function pick7(){let d=$('#pk7');if(!d){d=document.createElement('dialog');d.id='pk7';document.body.append(d);d.onclick=e=>{if(e.target===d)d.close()}}
 d.setAttribute('aria-label',h7('pick'));d.innerHTML='<header><h2 tabindex="-1" autofocus>'+h7('pick')+'</h2><p id="pkn" aria-live="polite"></p><input type="search" id="pkq" placeholder="'+t(23)+'" aria-label="'+t(23)+'" oninput="paint7()"></header><div id="pkl"></div><footer><button class="link" onclick="keep7(null);paint7()">'+h7('reset')+'</button><button class="primary" onclick="$(\'#pk7\').close()">'+h7('done')+'</button></footer>';d.showModal();paint7();$('#pkl').scrollTop=0}
function paint7(){let on=map7(),full=on.length>=max7(),q=($('#pkq').value||'').trim().toLowerCase(),plain=x=>x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),f=document.activeElement?.dataset?.k;
 $('#pkn').textContent=h7('cnt').replace('{n}',on.length).replace('{m}',max7());
 $('#pkl').innerHTML=[['Indices',59],['FX',58],['Commodities',61],['Crypto',62],['Rates',60],['Volatility',63],['Credit',64]].map(([c,k])=>{let l=assets.filter(a=>a.c===c&&indices.has(a.id)&&(!q||plain(sn(a.id)+a.id+a.t+(a.alias||'')).includes(plain(q)))).map(a=>a.id);if(c==='FX')l.sort((a,b)=>fx9(a)-fx9(b));
  return l.length?'<h3>'+t(k)+'</h3><div>'+l.map(id=>{let y=on.includes(id);return '<button data-k="'+id+'" aria-pressed="'+y+'"'+(!y&&full?' disabled':'')+' onclick="flip7(\''+id+'\')">'+sn(id)+'</button>'}).join('')+'</div>':''}).join('')||'<p>'+t(85)+'</p>';if(f)$('#pkl [data-k="'+f+'"]')?.focus()}
const FX9=['EURUSD','USDJPY','GBPUSD','AUDUSD','USDCAD','USDCHF','NZDUSD','USD-BROAD','EURJPY','GBPJPY','EURGBP','EURCHF'],fx9=id=>{let i=FX9.indexOf(id);return i<0?99:i};
let gC='NDX',gW=3,gS=null,gN=[],gRip=[],gRaf=0,gT=0,ptr={x:0,y:0};
const nice=v=>{let p=10**Math.floor(Math.log10(v)),m=v/p;return(m<1.5?1:m<3?2:m<7?5:10)*p},gMax=id=>nice(4*M7(id).sd[3]),gDef=id=>{let s=M7(id).sd[3]*2,st=M7(id).d?.05:.5;return -Math.max(st,Math.round(s/st)*st)};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function homePage(){return '<section class="next7" id="n7"></section><div class="wrap intro"><h1 id="title" tabindex="-1">'+h7('h1')+'</h1><div><p>'+h7('lead')+'</p>'+live8()+'<button class="pick7" onclick="pick7()">'+h7('pick')+'</button></div></div>'
+'<div class="gv" id="gv" dir="ltr"><canvas id="gl7" aria-hidden="true"></canvas><canvas id="ov7" aria-hidden="true"></canvas><span class="gv-side n">'+h7('against')+'</span><span class="gv-side w">'+h7('with')+'</span><div id="gvn"></div><button class="gv-c" id="gvc" aria-describedby="gvh"></button><p class="pull7" id="pull"></p></div>'
+'<div class="wrap tl7"><button id="tlb" onclick="play7()"></button><div class="tl" id="tl" dir="ltr"></div><button id="tlx" class="link" onclick="stop7()" hidden></button></div>'
+'<div class="wrap"><div class="ctl"><div class="chips" id="gq"></div><label><span>'+t(9)+'</span><input type="range" id="gs" step="any"></label><div class="pp" id="gp"></div></div><p class="fine" id="gvh">'+h7('hint')+'. '+h7('expl')+' <span id="gest"></span></p><p class="none7" id="gnone"></p><div class="share7"><button onclick="share7(this)">'+h7('share')+' ↗</button></div></div>'
+'<div class="wrap"><section class="sec real7" id="real"></section>'
+'<section class="sec"><h2>'+h7('shift')+'</h2><p>'+h7('shiftSub')+'</p>'+sinceHtml()+'<div class="shifts" id="shf"></div><div class="go"><a class="cta" href="#correlations" onclick="go(event,4)">'+h7('seeCorr')+'</a><a class="cta" href="#simulate" onclick="go(event,0)">'+h7('seeSim')+'</a></div></section><section class="sec jr7"><div><h2>'+h7('jt')+'</h2><p>'+h7('jx')+'</p><a class="cta" href="'+prUrl('/trading-journal')+'" target="_blank" rel="noopener">'+h7('jc')+' ↗</a></div>'+cal9()+'</section></div>'}
const cal9=()=>'<div class="cal9" aria-hidden="true">'+[0,2,0,-2,3,1,-2,2,0,1,-1,3,2,0,1,-3,1,2,0,1,1,1,-1,0,2].map(v=>'<i data-v="'+v+'"></i>').join('')+'</div>'
// The table is calculated once a year: the page always says when.
const live8=()=>'<span class="live old">'+t(88)+' '+date(cutoff)+'</span>';
function share7(b){let u=location.origin+location.pathname+'#home?m='+gC+'&s='+(+gS.toFixed(3))+'&w='+gW+(gF?'&a='+gF.join('.'):''),ok=()=>{b.textContent=h7('copied')+' ✓';setTimeout(()=>b.textContent=h7('share')+' ↗',2200)};if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'MacroLink',text:sn(gC)+' '+mv(gC,gS),url:u}).catch(()=>{});else navigator.clipboard?.writeText(u).then(ok).catch(()=>{})}
{let q=new URLSearchParams(location.hash.split('?')[1]||''),m=q.get('m'),v=+q.get('s'),w=+q.get('w');let own=q.get('a');if(own)gF=ok7(own.split('.'))||gF;if(indices.has(m)){gC=m;if([1,3,4].includes(w))gW=w;if(v&&Number.isFinite(v)&&Math.abs(v)<=gMax(m))gS=v}}
function real7(){let b=$('#real');if(!b)return;let v=days7(gC),sgn=gS<0?-1:1,ep=v?peaks7(v,sgn):[];if(ep.length<3){b.hidden=true;return}b.hidden=false;
 let who=[...gN].sort((a,c)=>Math.abs(c.r)-Math.abs(a.r)).map(o=>o.id).slice(0,8),cell=(id,e)=>{let d=days7(id),x=d&&span7(d,e);if(x==null)return '<td>—</td>';let sd=M7(id).sd[3]*Math.sqrt(5),p=pct7(id,x),k=Math.min(1,Math.abs(p)/sd/2.5);return '<td style="--k:'+k.toFixed(2)+'" class="'+(Math.abs(p)/sd<.15?'':p<0?'dn':'up')+'"><bdi dir="ltr">'+mv(id,p)+'</bdi></td>'};
 b.innerHTML='<h2>'+h7('real')+'</h2><p>'+hm7(sgn<0?'worst':'best',gC)+'</p><div class="scroll" tabindex="0"><table><thead><tr><th></th>'+ep.map(([e])=>'<th scope="col"><button onclick="seek7('+e+')"><span aria-hidden="true">▶</span> '+new Date(E7.days.cal[e]*864e5).toLocaleDateString(lang,{day:'numeric',month:'short',timeZone:'UTC'})+'</button></th>').join('')+'</tr></thead><tbody>'+[gC,...who].map((id,i)=>'<tr'+(i?'':' class="me"')+'><th scope="row">'+sn(id)+'</th>'+ep.map(([e])=>cell(id,e)).join('')+'</tr>').join('')+'</tbody></table></div>'}
function gravity(){let el=$('#gv');if(!el)return;if(gS==null)gS=gDef(gC);
 $('#gq').innerHTML=quick7().map(id=>'<button class="'+(id===gC?'on':'')+'" aria-pressed="'+(id===gC)+'" onclick="gPick(\''+id+'\')">'+sn(id)+'</button>').join('');
 $('#gp').innerHTML=[1,3,4].map(w=>'<button class="'+(w===gW?'on':'')+'" aria-pressed="'+(w===gW)+'" onclick="gW='+w+';gravity()">'+dur(w)+'</button>').join('');
 let s=$('#gs');s.min=-gMax(gC);s.max=gMax(gC);s.value=gS;s.setAttribute('aria-label',sn(gC));s.oninput=()=>{gPlay=false;gR=null;gTouched=true;gS=+s.value||1e-9;gVals();still7()};s.onchange=()=>gravity();
 let W=el.clientWidth,H=el.clientHeight,sm=W<801,set=map7().filter(x=>x!==gC&&clear7(x,gC,gW)),weak=(gF?map7():FIELD).filter(x=>x!==gC&&!clear7(x,gC,gW)&&hist(x,gC,gW)?.r!=null),box=$('#gvn');
 if(sm)set=set.slice(0,gF?14:10);$('#gnone').innerHTML=weak.length?hm7('none',gC)+' : '+weak.map(id=>'<button onclick="gPick(\''+id+'\')">'+sn(id)+'</button>').join(''):'';
 gN=set.map(id=>({id,r:hist(id,gC,gW).r}));let cx=W/2,cy=H/2,cr=sm?66:88;
 for(const sgn of[1,-1]){let g=gN.filter(o=>sgn>0?o.r>=0:o.r<0).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r)),hN=Math.ceil(g.length/2),A=g.slice(0,hN),B=g.slice(hN),ord=[];A.forEach((x,i)=>{ord.push(x);if(B[i])ord.push(B[i])});let sp=(sm?62:68)*Math.PI/180;ord.forEach((o,i)=>{let a=ord.length>1?-sp+2*sp*i/(ord.length-1):0;o.a=(sm?(sgn>0?-Math.PI/2:Math.PI/2):(sgn>0?0:Math.PI))+a*(sgn>0?1:-1)})}
 let have=new Map([...box.children].map(e=>[e.dataset.id,e]));gN.forEach(o=>{let e=have.get(o.id);if(!e){e=document.createElement('button');e.className='gv-n';e.dataset.id=o.id;e.onclick=()=>gPick(o.id);e.innerHTML='<i></i>'+sn(o.id)+'<span dir="ltr"></span>';e.style.opacity=0;box.append(e)}have.delete(o.id);o.e=e});have.forEach(e=>e.remove());
 cam7(W,H,sm);gVals();
 // Labels are laid out at the height they will reach, then dropped back onto the flat surface to find where they stand.
 let cl=lift7(cz7()),cyl=cy-cl;
 gN.forEach(o=>{o.w=o.e.offsetWidth;o.h=o.e.offsetHeight;o.L=lift7(o.z);let k=1-Math.min(1,Math.abs(o.r)),px=o.w/2+(sm?6:22);let rx=cr+o.w/2+10+k*(W/2-cr-o.w-(sm?16:Math.max(40,(W-1240)/2))),ry=cr+34+k*(H/2-cr-64);o.x=cx+Math.cos(o.a)*rx;o.y=cy+Math.sin(o.a)*ry-o.L;o.lx=px;o.x=Math.max(px,Math.min(W-px,o.x))});
 for(let q=0;q<220;q++){let hit=0;for(let i=0;i<gN.length;i++){let a=gN[i];for(let j=0;j<i;j++){let b=gN[j],dx=(a.w+b.w)/2+10-Math.abs(a.x-b.x),dy=(a.h+b.h)/2+7-Math.abs(a.y-b.y);if(dx>0&&dy>0){hit=1;let m=dy/2+.5,s1=a.y>=b.y?1:-1;a.y+=s1*m;b.y-=s1*m}}let dx=a.x-cx,dy=a.y-cyl,nx=Math.max(Math.abs(dx)-a.w/2,0),ny=Math.max(Math.abs(dy)-a.h/2,0),d=Math.hypot(nx,ny);if(d<cr+8){let push=(cr+10-d)*(dx<0?-1:1);if(sm)a.y+=(dy<0?-1:1)*(cr+10-d);else a.x+=push;hit=1}a.y=Math.max(sm?50:30,Math.min(H-50,a.y));a.x=Math.max(a.lx,Math.min(W-a.lx,a.x))}if(!hit)break}
 gN.forEach(o=>{let[x,z]=unp7(o.x,o.y+o.L),m=mem7[o.id]||(mem7[o.id]={x,z,h:0,v:0});m.tx=x;m.tz=z;if(!gl7ok||calm()){m.x=x;m.z=z}o.m=m});
 requestAnimationFrame(()=>gN.forEach(o=>o.e.style.opacity=1));$('#pull').textContent=gTouched?'':hm7('pull',gC);line7();rip();gDraw();real7()}
/* The surface: a sheet seen from above at an angle. Height = move, in normal days (or normal weeks during the replay). */
const mem7={};let C7={},gl7ok=true,gTouched=false,gR=null,gPlay=false,ctr7={h:0,v:0};
const LIFT=150,Z4=4,lift7=z=>Math.max(-LIFT,Math.min(LIFT,z/Z4*LIFT)),cz7=()=>gR==null?gS/(gMax(gC)/4):(ctr7.z||0);
function cam7(W,H,sm){let p=(sm?54:47)*Math.PI/180,f=1/Math.tan(17*Math.PI/180);C7={W,H,s:Math.sin(p),c:Math.cos(p),f,a:W/H,d:4,y:Math.sin(p)*4,z:Math.cos(p)*4,u:H/2*f/4*Math.cos(p),yaw:0}}
function unp7(x,y){let n=(x/C7.W*2-1)*C7.a/C7.f,m=(1-y/C7.H*2)/C7.f,dx=n,dy=-C7.s+m*C7.c,dz=-C7.c-m*C7.s,t=-C7.y/Math.min(dy,-.05);return[dx*t,C7.z+dz*t]}
function prj7(x,y,z){let q=Math.cos(C7.yaw),k=Math.sin(C7.yaw),X=x*q+z*k,Z=-x*k+z*q,ry=y-C7.y,rz=Z-C7.z,d=-ry*C7.s-rz*C7.c,v=ry*C7.c-rz*C7.s;return[C7.W/2+C7.f/C7.a*X/d*C7.W/2,C7.H/2-C7.f*v/d*C7.H/2,d]}
// Same blend as in the shader, so that lines and labels rest on the sheet.
function hgt7(x,z){let a=.15,b=0;for(const n of B7){let d=(x-n[0])**2+(z-n[1])**2,w=Math.exp(-d/n[3]);a+=w;b+=w*n[2]}return b/a}
let B7=[];
const VS=`attribute vec2 p;uniform vec4 b[26];uniform vec4 cam;uniform vec4 cam2;uniform vec4 ext;uniform vec2 yaw;uniform vec3 rip;varying vec3 w;varying vec2 uv;
void main(){uv=p;vec2 q=mix(ext.xy,ext.zw,p);float a=.15,h=0.;for(int i=0;i<26;i++){vec2 d=q-b[i].xy;float k=b[i].w>0.?exp(-dot(d,d)/b[i].w):0.;a+=k;h+=k*b[i].z;}h/=a;
float r=length(q);for(int i=0;i<3;i++){float t=rip[i];if(t>=0.)h+=.075*(1.-t)*sin((r-t*3.2)*13.)*exp(-pow((r-t*3.2)*3.2,2.));}
w=vec3(q.x,h,q.y);vec3 c=vec3(q.x*yaw.x+q.y*yaw.y,h,-q.x*yaw.y+q.y*yaw.x);float ry=c.y-cam.z,rz=c.z-cam.w,d=-ry*cam.x-rz*cam.y,v=ry*cam.y-rz*cam.x;
gl_Position=vec4(cam2.x/cam2.y*c.x,cam2.x*v,(d-1.)*1.05-.1,d);gl_Position.z=(d-1.)/9.*2.*d-d;}`;
const FS=`#extension GL_OES_standard_derivatives:enable
precision highp float;varying vec3 w;varying vec2 uv;uniform float scale;uniform float dp;
float grid(vec2 q,float s,float t){vec2 g=abs(fract(q/s-.5)-.5)/fwidth(q/s);return 1.-smoothstep(t-.5,t+.8,min(g.x,g.y));}
void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;float h=clamp(w.y/scale,-1.,1.),m=pow(abs(h),.75);
vec3 up=vec3(.30,.86,.60),dn=vec3(1.,.42,.34),cold=vec3(.45,.62,.66),c=mix(cold,h>0.?up:dn,smoothstep(.02,.45,abs(h)));
float l=max(dot(n,normalize(vec3(-.45,.75,.5))),0.),rim=pow(1.-n.y,1.4);
vec3 base=vec3(.027,.063,.075)+c*(.05+.34*m)*(.35+.9*l)+c*rim*.30;
float g1=grid(w.xz,.13,.55*dp),g2=grid(w.xz,.65,.8*dp),iso=1.-smoothstep(0.,1.4,abs(fract(w.y*7.-.5)-.5)/max(fwidth(w.y*7.),1e-4));
vec3 o=base+c*(g1*(.11+.42*m)+g2*(.10+.3*m)+iso*.22*step(.03,abs(w.y)));
float e=smoothstep(0.,.2,uv.x)*smoothstep(0.,.2,1.-uv.x)*smoothstep(0.,.34,uv.y)*smoothstep(0.,.17,1.-uv.y);
gl_FragColor=vec4(mix(vec3(.027,.063,.075),o,e),1.);}`;
function gl7init(cv){let g=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});if(!g||!g.getExtension('OES_standard_derivatives'))return null;
 let P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){let h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.warn(g.getShaderInfoLog(h));return null}g.attachShader(P,h)}g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;g.useProgram(P);
 let nx=C7.W<801?90:170,nz=C7.W<801?120:110,v=new Float32Array((nx+1)*(nz+1)*2),ix=new Uint16Array(nx*nz*6),k=0;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){v[k++]=i/nx;v[k++]=j/nz}k=0;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i;ix.set([a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1],k);k+=6}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);let l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.enable(g.DEPTH_TEST);
 let U={};for(const n of['b','cam','cam2','ext','yaw','rip','scale','dp'])U[n]=g.getUniformLocation(P,n);return{g,U,n:ix.length}}
function gVals(){let c=$('#gvc');if(!c)return;let e=gR==null?null:Math.round(gR),x=e==null?null:pct7(gC,span7(D7(gC),e)),show=e==null?gS:x;
 ctr7.z=e==null?gS/(gMax(gC)/4):(x||0)/(M7(gC).sd[3]*Math.sqrt(5))*1.35;
 c.innerHTML='<em aria-hidden="true">↑</em><b dir="ltr">'+(show==null?'—':mv(gC,show))+'</b><small>'+sn(gC)+'</small><em aria-hidden="true">↓</em>';c.setAttribute('aria-label',sn(gC)+' '+(show==null?'':mv(gC,show)));
 gN.forEach(o=>{let sd=M7(o.id).sd[gW]??M7(o.id).sd[3];if(e==null){let b=beta(o.id,gC,gW);o.v=b==null?0:b*gS;o.z=o.v/sd}else{let d=D7(o.id);o.v=d?pct7(o.id,span7(d,e)):null;o.z=(o.v||0)/(M7(o.id).sd[3]*Math.sqrt(5))*1.35}
  o.e.style.setProperty('--c',o.r>=0?'var(--w)':'var(--n)');o.e.lastChild.textContent=o.v==null?'—':mv(o.id,o.v);o.e.setAttribute('aria-label',sn(o.id)+' : '+(o.v==null?'—':mv(o.id,o.v))+' · r '+coeff(o.r))});
 $('#gest').textContent=h7('est').replace('{p}',dur(gW));let hd=document.querySelector('#tl .hd');if(hd){hd.style.left=(e==null?100:e/(E7.days.cal.length-1)*100)+'%';hd.hidden=e==null;let q=$('#tld');q.textContent=e==null?'':h7('upto').replace('{d}',date(E7.days.cal[e]))}
 let b=$('#tlb');if(b){let w=(gPlay?'❚❚ '+h7('pause'):'▶ '+h7('play'));if(b.textContent!==w)b.textContent=w;$('#tlx').hidden=gR==null;$('#tlx').textContent=h7('back')}}
const dc7={};const D7=id=>dc7[E7.asof+id]||(dc7[E7.asof+id]=days7(id));
function line7(){let el=$('#tl');if(!el)return;let v=D7(gC);if(!v){el.innerHTML='';return}let L=v.length,s=0,p=v.map(x=>s+=x||0),lo=Math.min(...p),hi=Math.max(...p),Y=y=>46-(y-lo)/(hi-lo||1)*40,m=[],last='';E7.days.cal.forEach((d,i)=>{let D=new Date(d*864e5),k=D.getUTCMonth();if(k!==last&&i>4&&i<L-8&&(C7.W>800||k%3===0))m.push('<span style="left:'+i/(L-1)*100+'%">'+D.toLocaleDateString(lang,{month:'short',timeZone:'UTC'})+'</span>');last=k});
 el.innerHTML='<svg viewBox="0 0 '+(L-1)+' 50" preserveAspectRatio="none" aria-hidden="true"><path d="M'+p.map((y,i)=>i+' '+Y(y).toFixed(1)).join('L')+'" fill="none" stroke="#f6f0e2" stroke-opacity=".75" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><i class="hd" hidden><b id="tld"></b></i><input type="range" min="4" max="'+(L-1)+'" step="1" value="'+Math.round(gR??L-1)+'" aria-label="'+h7('play')+' · '+sn(gC)+'"><div class="mo">'+m.join('')+'</div>';
 el.querySelector('input').oninput=e=>{gPlay=false;gR=+e.target.value;gVals();still7()}}
const still7=()=>{if(calm())gDraw()};
function play7(){if(gPlay){gPlay=false}else{gPlay=true;let L=E7.days.cal.length-1;if(gR==null||gR>=L)gR=4;gTouched=true;$('#pull').textContent='';gDraw()}gVals()}
function stop7(){gPlay=false;gR=null;gravity()}
function seek7(e){gPlay=false;gR=e;let i=document.querySelector('#tl input');if(i)i.value=e;gVals();still7();$('#gv').scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})}
function gPick(id){gC=id;gS=gDef(id);gTouched=true;if(hist('NDX',id,gW)?.r==null)gW=3;gravity()}
const rip=()=>{if(!calm())gRip.push(performance.now())};
function gDraw(){cancelAnimationFrame(gRaf);let cg=$('#gl7'),cv=$('#ov7');if(!cv)return;let W=cv.clientWidth,H=cv.clientHeight,dp=Math.min(devicePixelRatio||1,2),c=cv.getContext('2d'),still=calm(),seen=true,ex;cv.width=W*dp;cv.height=H*dp;
 if(!cg.G&&gl7ok){cg.G=gl7init(cg);if(!cg.G){gl7ok=false;cg.hidden=true}}let G=cg.G,gp=Math.min(dp,W<801?2:1.5)*slow7,nf=0,tf=0;if(G){cg.width=W*gp;cg.height=H*gp;G.g.viewport(0,0,cg.width,cg.height)}
 {let a=unp7(-W*.12,-H*.02),b=unp7(-W*.12,H*1.05),x=Math.max(Math.abs(a[0]),Math.abs(b[0]));ex=[-x,Math.max(a[1],-7),x,b[1]]}
 cv.IO?.disconnect();cv.IO=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!still){cancelAnimationFrame(gRaf);pt=0;gRaf=requestAnimationFrame(f)}});cv.IO.observe(cv);
 let pt=0,lastE=-1,btn=$('#gvc'),sm=W<801;
 const spring=(m,t,k,dt)=>{let z=.42;if(gR!=null){k=420;z=.95}if(still){m.h=t;m.v=0;return}let n=Math.ceil(dt/.008);for(let i=0;i<n;i++){let q=dt/n;m.v+=((t-m.h)*k-m.v*2*z*Math.sqrt(k))*q;m.h+=m.v*q}};
 function f(now){if(!document.body.contains(cv))return;let dt=pt?Math.min(.05,(now-pt)/1e3):.016,q=still?0:now/1e3;if(pt&&!still&&slow7>.5){tf+=now-pt;if(++nf===50){if(tf/nf>26){slow7*=.7;pt=0;return gDraw()}nf=tf=0}}pt=now;
  if(gPlay){let L=E7.days.cal.length-1;gR=Math.min(L,gR+dt*4);let e=Math.round(gR);if(e!==lastE){lastE=e;gVals();let i=document.querySelector('#tl input');if(i)i.value=e}if(gR>=L){gPlay=false;gVals()}}
  let u=C7.u;spring(ctr7,lift7(ctr7.z)/u,drag7?600:75,dt);gN.forEach(o=>{let m=o.m;if(!m)return;let far=Math.hypot(m.tx,m.tz);spring(m,lift7(o.z)/u,Math.max(26,85-far*34),dt);let k=still?1:1-Math.exp(-dt*7);m.x+=(m.tx-m.x)*k;m.z+=(m.tz-m.z)*k});
  C7.yaw=still?0:(C7.yaw+((ptr.x*.16+Math.sin(q*.22)*.03)-C7.yaw)*(1-Math.exp(-dt*3)));
  B7=[[0,0,ctr7.h,sm?.16:.22],...gN.filter(o=>o.m).map(o=>[o.m.x,o.m.z,o.m.h,sm?.055:.085])];
  gRip=gRip.filter(t0=>now-t0<1900);
  if(G){let g=G.g,U=G.U,b=new Float32Array(104);B7.slice(0,26).forEach((x,i)=>b.set(x,i*4));g.clearColor(.027,.063,.075,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform4fv(U.b,b);g.uniform4f(U.cam,C7.s,C7.c,C7.y,C7.z);g.uniform4f(U.cam2,C7.f,C7.a,0,0);g.uniform4f(U.ext,...ex);g.uniform2f(U.yaw,Math.cos(C7.yaw),Math.sin(C7.yaw));let r=[-1,-1,-1];gRip.slice(-3).forEach((t0,i)=>r[i]=Math.max(0,(now-t0)/1900));g.uniform3f(U.rip,...r);g.uniform1f(U.scale,LIFT/u*.72);g.uniform1f(U.dp,gp);g.drawElements(g.TRIANGLES,G.n,g.UNSIGNED_SHORT,0)}
  c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);c.lineCap='round';
  gN.forEach((o,i)=>{let m=o.m;if(!m||!o.w)return;let v=Math.abs(o.r),col=o.r>=0?'255,190,100':'125,200,255',pts=[];
   for(let j=0;j<=16;j++){let s=j/16,x=m.x*s-m.z*Math.sin(s*Math.PI)*.10,z=m.z*s+m.x*Math.sin(s*Math.PI)*.10,p=prj7(x,hgt7(x,z)+.012,z);pts.push(p)}
   c.beginPath();pts.forEach((p,j)=>j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle='rgba('+col+','+(.22+.6*v)+')';c.lineWidth=1+5*v*v;c.stroke();
   if(!still){let n=1+Math.round(v*3);for(let j=0;j<n;j++){let s=(q*(.12+.22*v)+j/n+i*.17)%1,k=s*16,a=Math.min(15,Math.floor(k)),z=k-a,p=pts[a],r=pts[a+1];c.fillStyle='rgba('+col+','+Math.sin(s*Math.PI)+')';c.beginPath();c.arc(p[0]+(r[0]-p[0])*z,p[1]+(r[1]-p[1])*z,1.5+2.2*v,0,7);c.fill()}}
   let p=prj7(m.x,m.h,m.z),hw=o.w/2+4;o.sx=Math.max(hw,Math.min(W-hw,p[0]));o.sy=Math.max(26,Math.min(H-26,p[1]))});
  // labels that meet while the surface moves step aside
  const L7=gN.filter(o=>o.m&&o.w);for(let k=0;k<5;k++)for(let i=0;i<L7.length;i++)for(let j=0;j<i;j++){let a=L7[i],b=L7[j],dx=(a.w+b.w)/2+4-Math.abs(a.sx-b.sx),dy=(a.h+b.h)/2+3-Math.abs(a.sy-b.sy);if(dx>0&&dy>0){let q=dy/2*Math.min(1,dx/18),s=a.sy>=b.sy?1:-1;a.sy+=q*s;b.sy-=q*s}}
  L7.forEach(o=>o.e.style.transform='translate('+(o.sx-o.w/2).toFixed(1)+'px,'+(Math.max(24,Math.min(H-24,o.sy))-o.h/2).toFixed(1)+'px)');
  let p=prj7(0,ctr7.h,0);btn.style.transform='translate('+(p[0]-W/2).toFixed(1)+'px,'+(p[1]-H/2).toFixed(1)+'px)';
  if(!still&&seen&&!document.hidden)gRaf=requestAnimationFrame(f)}
 gRaf=requestAnimationFrame(f)}
let drag7=false,slow7=1;
function gBind(){let el=$('#gv');if(!el)return;el.onpointermove=e=>{if(e.pointerType==='touch'&&!drag7)return;let b=el.getBoundingClientRect();ptr={x:(e.clientX-b.left)/b.width-.5,y:0}};el.onpointerleave=()=>ptr={x:0,y:0};
 let c=$('#gvc'),y0=null,s0=0,m=1,live=()=>{gPlay=false;gR=null;gTouched=true;$('#pull').textContent=''};
 c.onpointerdown=e=>{m=gMax(gC);live();y0=e.clientY;s0=gS;drag7=true;c.setPointerCapture(e.pointerId);gVals()};
 c.onpointermove=e=>{if(y0==null)return;gS=Math.max(-m,Math.min(m,s0+(y0-e.clientY)/LIFT*m))||1e-9;$('#gs').value=gS;gVals();still7()};
 c.onpointerup=c.onpointercancel=()=>{if(y0==null)return;y0=null;drag7=false;gravity()};
 c.onkeydown=e=>{let d={ArrowUp:1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();live();m=gMax(gC);gS=Math.max(-m,Math.min(m,gS+d*m/20))||1e-9;$('#gs').value=gS;gVals();real7();still7()}}
/* ---------- home: next release, unusual moves, shifting links ---------- */
const evPick=()=>TDATA.events.filter(x=>x.t&&evKey(x)===dayKey(new Date()));
function next7(){let b=$('#n7');if(!b)return;let e=nextEv();if(!e){b.hidden=true;return}b.hidden=false;let d=evDate(e),now=Date.now(),same=TDATA.events.filter(x=>x.t===e.t),U=['day','hour','minute','second'].map(u=>new Intl.NumberFormat(lang,{style:'unit',unit:u,unitDisplay:'short'}).formatToParts(2).filter(p=>p.type==='unit').map(p=>p.value).join('')),cnt=new Set(same.flatMap(x=>windowsFor(x).map(f=>f.s))).size,today=evPick().filter(x=>evDate(x)<=now),after=TDATA.events.filter(x=>x.t>e.t&&evDate(x)>now).slice(0,Math.max(2,4-today.length)),li=x=>'<li'+(evDate(x)<=now?' class="gone"':'')+'><small>'+(evKey(x)===dayKey(new Date())?tt('today'):evDate(x).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'short'}))+' <bdi dir="ltr">'+hm(evDate(x))+'</bdi>'+(evDate(x)<=now?' · '+tt('done'):'')+'</small><b>'+tx('k',x.k)+'</b>'+i9(x)+'</li>';
 b.innerHTML='<div class="wrap"><div class="nx"><small>'+h7('countd')+' · <strong>'+dayLabel(evKey(e))+' <bdi dir="ltr">'+hm(d)+'</bdi></strong></small><h2>'+same.map(x=>'<span>'+tx('k',x.k)+i9(x)+'</span>').join(' + ')+'</h2></div><div class="cd" dir="ltr" role="timer">'+U.map((u,i)=>'<span><b id="cd'+i+'">–</b>'+u+'</span>').join('')+'</div><a class="cta" href="#today" onclick="go(event,5)">'+(cnt?tt('show')+' ('+cnt+')':h7('seeCal'))+'</a><ul>'+today.map(li).join('')+after.map(li).join('')+'</ul></div>';tick7()}
function tick7(){let e=nextEv();if(!$('#cd0')||!e)return;let s=Math.max(0,Math.floor((evDate(e)-Date.now())/1e3)),v=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];if(!s)return next7();v.forEach((x,i)=>{let q=$('#cd'+i),z=i?String(x).padStart(2,'0'):String(x);if(q.textContent!==z)q.textContent=z})}
setInterval(()=>{if(tab===6&&!document.hidden)tick7()},1000);
const WATCH=['SPX','NDX','DJI','NKY','US2Y','US10Y','US30Y','BE10Y','HYSPREAD','VIX','GOLD','WTI','NATGAS','USD-BROAD','EURUSD','GBPUSD','USDJPY','USDCHF','AUDUSD','USDCAD','NZDUSD','USDTRY','USDZAR','USDMXN','USDCNY','EURNOK','BTC','ETH','SOL','XRP','DOGE'];
function unusual(){}
function spark(p,H=74){let v=E7.roll[p];if(!v||v.length<8)return '';let W=260,X=i=>i/(v.length-1)*W,Y=r=>H/2-r/100*(H/2-4),l=v[v.length-1][1],c=l<0?'var(--n)':'var(--w)';return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="M0 '+H/2+'H'+W+'" stroke="#36505a" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M'+v.map((q,i)=>X(i).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('L')+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'}
function shifts(){let L=Object.keys(E7.roll).filter(p=>E7.roll[p].length>50&&!cross7(...p.split(' '))).map(p=>{let v=E7.roll[p],now=v[v.length-1][1]/100,old=v[Math.max(0,v.length-51)][1]/100;return{p,now,old,z:Math.abs(Math.atanh(now)-Math.atanh(old)),d:Math.abs(now-old),s:v[Math.max(0,v.length-51)][0]}}).filter(o=>o.z>2*Math.sqrt(2/57)).sort((a,b)=>b.d-a.d).slice(0,4);
 $('#shf').innerHTML=L.map(o=>{let[a,b]=o.p.split(' ');return '<button onclick="setBasket([\''+a+'\',\''+b+'\',...baskets[0].filter(x=>![\''+a+'\',\''+b+'\'].includes(x))]);changeTab(4)"><strong>'+sn(a)+' × '+sn(b)+'</strong>'+spark(o.p)+'<span class="ab"><span>'+new Date(o.s*864e5).toLocaleDateString(lang,{month:'short',year:'numeric',timeZone:'UTC'})+'<b class="'+(o.old<0?'minus':'plus')+'"><bdi>'+coeff(o.old)+'</bdi></b></span><span style="text-align:end">'+date(cutoff)+'<b class="'+(o.now<0?'minus':'plus')+'"><bdi>'+coeff(o.now)+'</bdi></b></span></span></button>'}).join('')}
let seen7=null;try{seen7=JSON.parse(localStorage.getItem('ML8seen'))}catch{}
const mat7=()=>{let o={};FIELD.forEach((a,i)=>FIELD.slice(0,i).forEach(b=>{let r=hist(a,b,1)?.r;if(r!=null)o[a+' '+b]=Math.round(r*100)}));return o};
function sinceHtml(){try{localStorage.setItem('ML8seen',JSON.stringify({asof:E7.asof,m:mat7()}))}catch{}if(!seen7||!seen7.m||seen7.asof>=E7.asof)return '';let m=mat7(),L=Object.keys(m).filter(k=>k in seen7.m).map(k=>[k,seen7.m[k]/100,m[k]/100]).sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1])).slice(0,3);return '<div class="since"><strong>'+h7('since')+' · '+date(Date.parse(seen7.asof)/864e5)+' ('+dur(1)+')</strong>'+L.map(([k,a,b])=>'<span>'+k.split(' ').map(sn).join(' × ')+' <bdi dir="ltr">'+coeff(a)+' → <b class="'+(b<0?'minus':'plus')+'">'+coeff(b)+'</b></bdi></span>').join('')+'</div>'}
/* ---------- simulate: your portfolio, real reactions ---------- */
const TRAD=['FX','Indices','Commodities','Crypto'],POS=()=>assets.filter(a=>TRAD.includes(a.c)&&a.id!=='USD-BROAD');
let p7=[['NDX',1,50],['GOLD',1,30],['BTC',1,20]],mv7='NDX',sh7=null;try{let x=JSON.parse(localStorage.getItem('ML7port'));if(Array.isArray(x)&&x.length&&x.every(q=>indices.has(q[0])&&Math.abs(q[1])===1&&Number.isFinite(q[2])))p7=x.slice(0,8)}catch{}
const opts7=(list,sel)=>['Indices','Commodities','Crypto','FX','Rates','Credit','Volatility'].map(c=>{let o=list.filter(a=>a.c===c);return o.length?'<optgroup label="'+t(58+cats.indexOf(c))+'">'+o.map(a=>opt(a.id,sn(a.id)===a.t?a.t:sn(a.id),sel)).join('')+'</optgroup>':''}).join('');
const hit7=(m,s)=>p7.map(([id,d,w])=>({id,v:(clear7(id,m,3)?beta(id,m)||0:0)*s*d*w/100}));
let lim7=10;try{let x=+localStorage.getItem('ML8lim');if(x>0&&x<=100)lim7=x}catch{}
function worst7(){let L=E7.days.cal.length,P=p7.map(([id,d,w])=>[days7(id),d*w/100,id]);if(P.some(x=>!x[0]))return null;let b=null;for(let e=4;e<L;e++){let s=0;for(const[v,k,id]of P){let x=span7(v,e);if(x==null){s=null;break}s+=pct7(id,x)*k}if(s!=null&&(!b||s<b[1]))b=[e,s]}return b}
function vol7(){let s=0;p7.forEach(([a,d,w])=>p7.forEach(([b,e,q])=>{let r=hist(a,b,3).r;s+=d*w/100*e*q/100*(r??0)*M7(a).sd[3]*M7(b).sd[3]}));return Math.sqrt(Math.max(0,s))}
function simPage(){if(sh7==null)sh7=gDef(mv7);let sel=assets.filter(a=>indices.has(a.id));return '<h1 id="title" tabindex="-1">'+t(6)+'</h1><p class="lead">'+h7('simLead')+'</p><div class="what"><div>'+card('<label>'+h7('mover')+'<select id="m7" onchange="mv7=this.value;sh7=null;repaint7()">'+opts7(sel,mv7)+'</select></label><label class="pad"><b dir="ltr" id="s7v"></b><input type="range" step="any" id="s7" min="'+-gMax(mv7)+'" max="'+gMax(mv7)+'" value="'+sh7+'" oninput="sh7=+this.value;calc7()" aria-label="'+sn(mv7)+'"></label>')
+card(row(title(10)+'<small>'+h7('pct')+'</small>','')+p7.map(([id,d,w],i)=>'<div class="posr"><select aria-label="'+t(25)+' '+(i+1)+'" onchange="set7('+i+',0,this.value)">'+opts7(POS(),id)+'</select><select aria-label="'+t(11)+' / '+t(12)+'" onchange="set7('+i+',1,+this.value)">'+opt(1,t(11),d)+opt(-1,t(12),d)+'</select><input type="number" min="0" max="5000" inputmode="decimal" aria-label="'+t(13)+'" value="'+w+'" oninput="set7('+i+',2,Math.max(0,+this.value||0),1)"><button aria-label="'+t(22)+' '+sn(id)+'" onclick="p7.splice('+i+',1);repaint7()" '+(p7.length<2?'disabled':'')+'>×</button></div>').join('')+(p7.length<8?btn('＋ '+t(14),"p7.push(['EURUSD',1,10]);repaint7()",'on'):''))+'</div><div>'+card('<span class="tag" id="o7t"></span><div class="big" id="o7"></div><div id="c7"></div><p class="short" id="v7"></p>','hero pl')+card('<h2>'+h7('stretch')+'</h2><div class="wst" id="w7"></div><label class="lim">'+h7('limit')+'<input type="number" min="0.1" max="100" step="0.5" inputmode="decimal" value="'+lim7+'" oninput="let v=+this.value;if(v>0&&v<=100){lim7=v;try{localStorage.setItem(\'ML8lim\',v)}catch{};calc7()}"></label>','pl')+card('<h2>'+h7('movers')+'</h2><div class="stress" id="x7"></div>','pl')+'</div></div><p class="fine">'+h7('est').replace('{p}',dur(3))+'</p>'}
function set7(i,j,v,soft){p7[i][j]=v;soft?calc7():repaint7()}function repaint7(){$('#view').innerHTML=simPage();calc7()}
const bar7=(l,v,mx)=>bar(l,v,mx,' %').replace(fmt(v,' %'),'<bdi dir="ltr" class="'+(Math.abs(v)<.05?'':v<0?'minus':'plus')+'">'+sg(Math.abs(v)<.05?0:v,1)+' %</bdi>');
function calc7(){if(!$('#o7'))return;try{localStorage.setItem('ML7port',JSON.stringify(p7))}catch{}let c=hit7(mv7,sh7),T=c.reduce((s,x)=>s+x.v,0),mx=Math.max(...c.map(x=>Math.abs(x.v)),.01);$('#s7v').textContent=mv(mv7,sh7);$('#o7t').textContent=t(10)+' · '+sn(mv7)+' '+mv(mv7,sh7);$('#o7').innerHTML='<bdi dir="ltr" class="'+(T<0?'minus':'plus')+'">'+sg(T,1)+' %</bdi>';$('#c7').innerHTML=c.map(x=>bar7(sn(x.id),x.v,mx)).join('');$('#v7').innerHTML=h7('normal')+' : <b dir="ltr">± '+n(vol7(),1)+' %</b>';
 let W=worst7(),use=x=>{let p=Math.max(0,-x)/lim7*100;return '<span class="use'+(p>=100?' over':'')+'"><i style="width:'+Math.min(100,p)+'%"></i></span><small>'+h7('used').replace('{p}',Math.round(p).toLocaleString(lang)+' %')+'</small>'};
 $('#w7').innerHTML=W?'<b class="big"><bdi dir="ltr" class="'+(W[1]<0?'minus':'plus')+'">'+sg(W[1],1)+' %</bdi></b><small>'+[E7.days.cal[W[0]-4],E7.days.cal[W[0]]].map(date).join(' → ')+'</small>'+use(W[1]):'—';
 let l=['NDX','GOLD','BTC','WTI','USD-BROAD','EURUSD','US10Y'].map(id=>{let s=gDef(id);return{id,s,v:hit7(id,s).reduce((a,x)=>a+x.v,0)}}),q=Math.max(...l.map(x=>Math.abs(x.v)),.01);$('#x7').innerHTML=l.map(x=>'<button class="tile" onclick="mv7=\''+x.id+'\';sh7=null;repaint7()">'+bar7(sn(x.id)+' <bdi dir="ltr">'+mv(x.id,x.s)+'</bdi>',x.v,q)+'</button>').join('')}
/* ---------- fresh numbers without a redeploy ---------- */
function live7(){}
addEventListener('resize',()=>{if(tab===6){clearTimeout(gT);gT=setTimeout(gravity,180)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tab===6)gDraw()});

/* ---------- releases: one compact line each, with the last published figure ---------- */
const MINOR=['claims','eia','minutes','jolts'],at9=e=>e.t?evDate(e):new Date(e.day+'T00:00Z'),late8=x=>TDATA.events.some(e=>e.k===x.k&&at9(e)>new Date(x.seen||0)&&at9(e)<Date.now());
const last8=k=>{let x=LATEST.find(x=>x.k===k);if(x&&late8(x))x=null;return x?'<a class="last8" href="'+esc(x.url||'https://fred.stlouisfed.org/series/'+x.series)+'" target="_blank" rel="noopener"><b dir="ltr">'+figText(x)+'</b><small>'+period(x)+'</small></a>':'<span class="last8"></span>'};
function evCard(e){let d=evDate(e),now=Date.now(),past=d&&d<now,ws=windowsFor(e),mine=ws.filter(f=>myFirms.includes(f.s)),id=e.k+(e.t||e.day),open=openEv===id,cnt=new Set(ws.map(f=>f.s)).size;
 return '<article class="ev8'+(past?' past':'')+'"><span class="tm">'+(d?'<b dir="ltr">'+hm(d)+'</b>'+(e.u?'<small>'+tt('usual')+'</small>':''):'<small>'+tt('noTime')+'</small>')+'</span><span class="cur">'+TDATA.cur[e.k]+'</span><span class="nm"><strong>'+tx('k',e.k)+'</strong>'+i9(e)+(e.n==='strategy'?'<small>'+tt('strategy')+'</small>':'')+(past?'<small>'+tt('done')+'</small>':'')+'</span>'+last8(e.k)+(MINOR.includes(e.k)?'<a class="link vr8" href="'+TDATA.sources[e.k]+'" target="_blank" rel="noopener">'+tt('src')+'</a>':'<button class="link" aria-expanded="'+open+'" id="ev-'+id+'" onclick="toggleEv(\''+id+'\')">'+(open?tt('hide'):tt('show')+' ('+cnt+')')+'</button>')+(mine.length||open?'<div class="wx">'+(mine.length?'<ul class="wins">'+mine.map(f=>winRow(e,f)).join('')+'</ul>':'')+(open?'<ul class="wins">'+ws.filter(f=>!myFirms.includes(f.s)).map(f=>winRow(e,f)).join('')+'</ul><p class="short"><a href="'+TDATA.sources[e.k]+'" target="_blank" rel="noopener">'+tt('src')+'</a>'+(e.k==='ppi'||e.k==='retail'?' · '+tt('varies'):'')+'</p>':'')+'</div>':'')+'</article>'}
function nextCard(){let now=Date.now(),e=nextEv();if(!e)return '';let d=evDate(e),same=TDATA.events.filter(x=>x.t===e.t),mine=windowsFor(e).filter(f=>myFirms.includes(f.s));
 return '<section class="card next" aria-label="'+tt('next')+'"><div><p>'+dayLabel(evKey(e))+' · <bdi dir="ltr">'+hm(d)+'</bdi></p><h2>'+same.map(x=>'<span>'+tx('k',x.k)+i9(x)+'</span>').join(' + ')+'</h2></div><div class="big">'+rel(d-now)+'</div>'+(mine.length?'<ul class="wins">'+mine.map(f=>winRow(e,f)).join('')+'</ul>':'')+'</section>'}
function latestCard(){return ''}

/* ---------- releases explained: previous, expected, and what usually happens above or below ---------- */
const DAY9=['claims','eia','fomc','ecb','boe','boj','boc','rba','rbnz','snb'],W9=k=>(I9[lang]||I9.en).ui[k],
FAM9={cpi:'infl',ppi:'infl',pce:'infl',hicp:'infl',ukcpi:'infl',nfp:'growth',retail:'growth',gdp:'growth',ism:'growth',isms:'growth',jolts:'growth',claims:'claims',eia:'eia',minutes:'minutes'},fam9=k=>FAM9[k]||'rate';
const per9=x=>{let d=new Date(x.period+'T12:00Z').toLocaleDateString(lang,{day:'numeric',month:'long',year:'numeric'});return x.calc==='count'||x.calc==='mb'?W9('week').replace('{d}',d):d},r9=v=>new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(v);
function fig9(x){let v=x.value,big=(q,d)=>new Intl.NumberFormat(lang,{notation:'compact',minimumFractionDigits:d,maximumFractionDigits:d}).format(q);
 return x.calc==='rate'?(x.k==='fomc'?r9(v-.125)+'–'+r9(v+.125):r9(v))+' %':x.calc==='index'?n(x.value,1):x.calc==='mb'?(v>0?'+':'')+n(v,1)+' M bbl':x.calc==='count'?(v>=1000?big(v*1e3,2):n(v*1e3,0)):''}
const i9=e=>'<button type="button" class="i9" onclick="event.stopPropagation();info9(\''+e.k+'\',\''+(e.t||e.day)+'\')" aria-haspopup="dialog" aria-label="'+esc(W9('btn').replace('{k}',tx('k',e.k)))+'">i</button>';
/* 1 up, -1 down, 0 mixed, when the figure is above expectations */
function moves9(k){let f=fam9(k),c=TDATA.cur[k],us=c==='USD';
 if(f==='eia')return[['WTI',-1],['CAD',-1]];
 if(f==='claims')return[[c,-1],[W9('rates'),-1],[sn('GOLD'),1],[W9('stocks'),0]];
 let st=k==='boj'?'Nikkei':us?'Nasdaq':W9('stocks');
 return[[c,1],[W9('rates')+(us?'':' ('+c+')'),1],...(us?[[sn('GOLD'),-1]]:[]),[st,f==='growth'?0:-1]]}
function info9(k,when){let e=TDATA.events.find(x=>x.k===k&&(x.t||x.day)===when);if(!e)return;let d=$('#in9');if(!d){d=document.createElement('dialog');d.id='in9';document.body.append(d);d.onclick=q=>{if(q.target===d)d.close()}}
 let I=I9[lang]||I9.en,f=fam9(k),past=at9(e)<Date.now(),x=LATEST.find(q=>q.k===k),fc=FC9.find(q=>q.k===k&&q.until===when&&!past),sfx={rate:'R',minutes:'M',eia:'E',claims:'C'}[f]||'',mv=moves9(k),w=evDate(e);if(x&&late8(x))x=null;
 let side=(up)=>'<section class="'+(up?'up9':'dn9')+'"><h3>'+W9((up?'up':'dn')+sfx)+'</h3><ul>'+mv.map(([l,s])=>{let z=up?s:-s;return '<li><span>'+l+'</span><b class="'+(z>0?'plus':z<0?'minus':'')+'"><i aria-hidden="true">'+(z>0?'↑':z<0?'↓':'↕')+'</i> '+W9(z>0?'rise':z<0?'fall':'mix')+'</b></li>'}).join('')+'</ul><p>'+I.fam[f][up?0:1]+'</p></section>';
 d.setAttribute('aria-labelledby','in9t');if(!I9[lang])d.lang='en',d.dir='ltr';else d.removeAttribute('lang'),d.removeAttribute('dir');
 d.innerHTML='<div class="in9"><header><div><small>'+TDATA.cur[k]+' · '+dayLabel(evKey(e))+(w?' <bdi dir="ltr">'+hm(w)+'</bdi>':'')+'</small><h2 id="in9t" tabindex="-1" autofocus>'+tx('k',k)+'</h2></div><button class="x9" onclick="$(\'#in9\').close()" aria-label="'+W9('close')+'">×</button></header><p class="lead9">'+I.k[k][0]+'</p>'
 +'<div class="fg9"><div><small>'+W9(past?'res':'prev')+'</small>'+(x?'<b><bdi>'+figText(x)+'</bdi></b><span>'+period(x)+'</span>':'<span>'+W9(k==='minutes'?'noFig':'none')+'</span>')+'</div>'
 +(k==='minutes'||past?'':'<div><small>'+W9('fc')+'</small>'+(fc?'<b><bdi>≈ '+figText(fc)+'</bdi></b><span><a href="'+fc.url+'" target="_blank" rel="noopener">'+W9('model').replace('{d}',per9({period:fc.asof}))+'</a></span>':'<span>'+W9('cons')+'</span>')+'<button class="link" onclick="cons9()">'+W9('see')+' →</button></div>')+'</div>'
 +'<div class="sc9">'+side(1)+side(0)+'</div><p class="eq9"><strong>'+W9('same')+'.</strong> '+I.fam[f][2]+'</p><p class="eq9"><strong>'+W9('watch')+(lang==='fr'?' :':':')+'</strong> '+I.k[k][1]+'</p><p class="nt9">'+W9('note')+' <a href="'+esc((x&&x.url)||TDATA.sources[k])+'" target="_blank" rel="noopener">'+W9('src')+' ↗</a></p></div>';
 d.showModal();d.scrollTop=0}
function cons9(){$('#in9').close();if(tab!==5)changeTab(5);showTV();$('#tvbox').scrollIntoView({block:'center'})}
