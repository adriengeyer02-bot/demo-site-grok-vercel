#!/usr/bin/env python3
"""MacroLink 6 -> 9. python3 -I build.py <v6 index.html> <snap.json> <baseline.json> <out.html>"""
import sys,re,json,os
here=os.path.dirname(os.path.abspath(__file__)); src,snap,base,out=sys.argv[1:5]
s=open(src).read(); SNAP=json.load(open(snap)); B=json.load(open(base))
R=lambda f:open(os.path.join(here,f)).read()
i=s.index('const D={')+8; D,e=json.JSONDecoder().raw_decode(s[i:]); old={a['id']:a for a in D['assets']}
A=[]
for m in SNAP['meta']:
    o=old.get(m['id']) or {'t':'XAU/USD','alias':'PAXG'}
    A.append({'id':m['id'],'t':o['t'],'c':m['c'],'alias':o.get('alias',''),'src':m['src']})
S7={l.split('|')[0]:l.split('|')[1:] for l in R('strings.txt').strip().split('\n')}
S8={l.split('|')[0]:l.split('|')[1:] for l in R('strings8.txt').strip().split('\n')}
import hashlib
# Texts of the 15 other languages live in /i18n/<lang>.json and are read on demand; INLINE=1 keeps everything in one file.
I9=json.loads(R('info.json')); INLINE=os.environ.get('INLINE')=='1'; V9='' if INLINE else hashlib.md5(R('info.json').encode()).hexdigest()[:8]
if not INLINE:
    os.makedirs(os.path.join(here,'../i18n'),exist_ok=True)
    for k,v in I9.items():
        if k not in('fr','en'): open(os.path.join(here,'../i18n',k+'.json'),'w').write(json.dumps(v,ensure_ascii=False,separators=(',',':')))
js=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
s=s[:i]+js({'assets':A,'langs':D['langs']})+';\nconst SNAP='+js(SNAP)+';\nconst S7='+js(S7)+';\nconst S8='+js(S8)+';\nconst I9='+js({k:v for k,v in I9.items() if INLINE or k in('fr','en')})+';\nconst V9='+js(V9)+';\nconst FC9='+js(B['forecast'])+';\nconst PAST9='+js(B['past'])+s[i+e:]
i=s.index('const TDATA=')+12; T,e=json.JSONDecoder().raw_decode(s[i:]); T.update(checked=B['checked'],events=B['events'],sources=B['sources'],cur=B['cur']); s=s[:i]+js(T)+s[i+e:]
def drop(name):
    global s
    m=re.search(r'function '+name+r'\(',s); assert m,name
    a=m.start(); k=s.index('{',s.index(')',m.end())); d=0;q=None;j=k
    while True:
        c=s[j]
        if q:
            if c=='\\': j+=1
            elif c==q: q=None
        elif c in '\'"`': q=c
        elif c=='{': d+=1
        elif c=='}':
            d-=1
            if d==0: break
        j+=1
    s=s[:a]+s[j+1:]
for f in 'scenario shock setScenario reset add edit cta simulator saveA results exportMatrix matrix markets list adjust compare csv hist quickHistory defaults valid evCard nextCard latestCard'.split():
    if re.search(r'function '+f+r'\(',s): drop(f)
    else: print('no',f)
def sub(a,b,n=1,rx=False):
    global s
    c=len(re.findall(a,s,re.S)) if rx else s.count(a); assert c>=1,(a[:80],c)
    s=re.sub(a,lambda m:b,s,count=n,flags=re.S) if rx else s.replace(a,b,n)
sub('const {assets,shocks,langs}=D','const {assets,langs}=D')
sub(r'let lang=\'fr\',tab=5,.*?\n',"let lang='fr',tab=6,form=fields.slice();\n",rx=True)
sub(r'const val=\(a,k\)=>.*?\n','',rx=True)
sub(r'const \{ids,windows,first,bin\}=D.*?\n','/*APP7*/\n',rx=True)
sub(r"let shown=25,listKey='';\n",'',rx=True)
sub("GOLDUSD:' · '+t(73)+' NBP',GOLDPLN:' · '+t(73)+' NBP'","GOLD:' · '+t(73)")
sub(r"const baskets=\[.*?\n","const baskets=['NDX BTC GOLD SPX US10Y EURUSD','EURUSD GBPUSD USDJPY AUDUSD USDCAD USDCHF EURJPY','SPX NDX DJI IXIC NKY','US3M US2Y US5Y US10Y US30Y TIPS10Y BE10Y','WTI BRENT NATGAS GOLD','BTC ETH SOL ADA XRP DOGE LINK','VIX VXN RVX OVX GVZ','HYSPREAD IGSPREAD US10Y SPX VIX'].map(x=>x.split(' '));\n",rx=True)
sub(r"function refresh\(\)\{.*?\n","function refresh(){if(tab===3)draw11();else if(tab===4){highlight();if(editOpen)showOptions()}else if(tab===0)calc7();else if(tab===6){gravity();gBind();next7();unusual();shifts()}}\n",rx=True)
sub(r"const ROUTES=\{.*?\};","const ROUTES={home:6,test:7,today:5,correlations:4,calculators:3,simulate:0,markets:4,compare:4,assets:4,scenarios:0,portfolio:0,radar:0};",rx=True)
# correlations page
sub("btn(t(4)+' →','pair=focusPair.slice();changeTab(2)','link')","(E7.roll[a+' '+b]||E7.roll[b+' '+a]?'<div class=\"roll\"><small>'+h7('shiftSub')+'</small>'+spark(E7.roll[a+' '+b]?a+' '+b:b+' '+a,110)+'</div>':'')+btn(h7('mover')+' : '+sn(a)+' →',\"gC='\"+a+\"';gS=null;changeTab(6)\",'link')")
sub("'<p>* '+col(13)+'</p>","'<p>'+h7('method')+'</p><p>'+h7('gold')+'</p>")
sub("s==='ECB'?","s==='Kraken'?'https://www.kraken.com/prices/pax-gold':s==='Bitstamp'?'https://www.bitstamp.net/markets/'+code.toLowerCase()+'/usd/':s==='ECB'?")
sub("'rgba(17,122,110,':'rgba(176,62,44,'","'rgba(176,110,24,':'rgba(38,108,170,'")
# render
a=s.index('document.title=',s.index('\nfunction render(){')); b=s.index("if(tab===5&&tvShown)mountTV()",a)
s=s[:a]+r"""document.title='MacroLink · '+(tab===7?Z10('h'):tab===6?h7('h1'):tab===5?tt('tab'):tab===4?col(0):tab===3?Y16('nav'):t(2+tab));document.body.classList.toggle('home',tab===6);
$('#lang').innerHTML=Object.entries(langs).map(([k,v])=>opt(k,v[0],lang)).join('');
const L=i=>i===7?Z10('tab'):i===6?h7('home'):i===5?tt('tab'):i===4?col(0):i===3?Y16('nav'):t(2+i),link=(i,on)=>'<a href="#'+slug(i)+'" onclick="go(event,'+i+')"'+(on?' class="on" aria-current="page"':'')+'>'+L(i)+'</a>';
$('nav').innerHTML=[6,5,3,4,0,7].map(i=>link(i,tab===i)).join('');ui();
$('main').innerHTML=tab===6?homePage():tab===7?quizPage():tab===5?'<h1 id="title" tabindex="-1">'+Y16('h')+'</h1><p class="lead">'+Y16('l')+'</p><section id="dy16">'+dayPage()+'</section><div id="view">'+todayPage()+'</div>':tab===0?'<div id="view">'+simPage()+'</div>':(tab===4?'<h1 id="title" tabindex="-1">'+col(0)+'</h1><p class="live">'+h7('daily')+' · '+date(cutoff)+' · '+ids.length+'</p>':'<h1 id="title" tabindex="-1">'+Y16('nav')+'</h1><p class="lead">'+Y16('ld')+'</p>')+'<div id="view">'+(tab===4?corrPage():calcPage())+'</div>';
$('footer').innerHTML='MacroLink'+(tab===5?'　·　'+tt('footer'):tab===3||tab===7?'':'　·　'+h7('method')+'<br>'+col(8))+'<br><a href="'+prUrl('/')+'" target="_blank" rel="noopener">PropRadar</a>　·　<a href="'+DISCORD+'" target="_blank" rel="noopener">Discord</a>'+(app17()?'':'　·　<button class="link" onclick="install17(this)">'+Y16('ap')+'</button>');{let w=$('nav'),o=w.querySelector('.on');if(o&&w.scrollWidth>w.clientWidth)w.scrollLeft+=o.getBoundingClientRect().left-w.getBoundingClientRect().left-(w.clientWidth-o.offsetWidth)/2}live7();load9();if(tab===3)draw11();if(tab===6)loadLive();"""+s[b:]
sub("if(!h&&tab!==5){changeTab(5,false)}","if(!h&&tab!==6){changeTab(6,false)}") if "if(!h&&tab!==5){changeTab(5,false)}" in s else sub("!h&&tab!==5){changeTab(5,false)}","!h&&tab!==6){changeTab(6,false)}")
sub("LIVE=j.generated||null;paintToday()","LIVE=j.generated||null;paintToday();next7()")
# Candles of the trading game: their own file, asked for only when the game opens.
PK=sorted(f for f in os.listdir(os.path.join(here,'candles')) if f.endswith('.json')); MK=json.loads(R('markets.json')); SU=json.loads(R('setups.json')); assert PK==sorted('%s-%02d.json'%(m,i) for m,v in [*MK.items(),*((k,v) for k,v in SU.items() if k!='_')] for i in range(v['f']))
# The page says that no idea can be told apart from chance: true only while every margin holds zero.
assert all(abs(v['r']+v['c'])<v['e'] for k,v in SU.items() if k!='_'),'an idea stands out: rewrite the texts iV and iA'
VC=hashlib.md5(''.join(R('candles/'+f) for f in PK).encode()).hexdigest()[:10]; os.makedirs(os.path.join(here,'../a'),exist_ok=True)
for f in os.listdir(os.path.join(here,'../a')):
    if f.startswith(('candles.','cases.')): os.remove(os.path.join(here,'../a',f))
for f in PK: open(os.path.join(here,'../a/candles.'+VC+'-'+f),'w').write(R('candles/'+f))
CA=R('cases.json'); VO=hashlib.md5(CA.encode()).hexdigest()[:10]; open(os.path.join(here,'../a/cases.'+VO+'.json'),'w').write(CA)
OW={l.split('|')[0]:l.split('|')[1:] for l in R('own.txt').strip().split('\n')}; assert set(OW)-{'key'}==set(S7) and len({len(v) for v in OW.values()})==1
AR={l.split('|')[0]:l.split('|')[1:] for l in R('arena.txt').strip().split('\n')}; assert set(AR)-{'key'}==set(S7) and len({len(v) for v in AR.values()})==1,{k:len(v) for k,v in AR.items()}
DA={l.split('|')[0]:l.split('|')[1:] for l in R('day.txt').strip().split('\n')}; CK={l.split('|')[0]:l.split('|')[1:] for l in R('check.txt').strip().split('\n')}; assert set(CK)==set(DA) and not set(CK['key'])&set(DA['key']); DA={k:v+CK[k] for k,v in DA.items()}; assert set(DA)-{'key'}==set(S7) and len({len(v) for v in DA.values()})==1
EC={l.split('|')[0]:l.split('|')[1:] for l in R('eco.txt').strip().split('\n')}; assert set(EC)==set(S7)
BR=json.loads(R('bridge.json')); assert set(BR)==set(S7)
s=s.replace('/*APP7*/','const BRIDGE='+js(BR)+';\nconst ECO='+js(EC)+',EC=i=>(ECO[lang]||ECO.en)[i];\n'+R('app.js')+R('map.js')+R('quiz.js')+R('calc.js')+'const AK='+js(AR['key'])+',ARENA='+js({k:v for k,v in AR.items() if k!='key'})+';\n'+'const VC14='+js(VC)+',MK14='+js(MK)+',SU14='+js(SU)+',LK18='+js({q.split('|')[0]:q.split('|')[1] for q in R('ideas.txt').strip().split('\n')})+',SP20='+js(json.loads(CA)['s'])+',VO20='+js(VO)+',CH20='+js(json.loads(R('challenges.json')))+',OK20='+js(OW['key'])+',OWN='+js({k:v for k,v in OW.items() if k!='key'})+';\n'+R('game.js')+R('arena.js')+R('own.js')+'const DK='+js(DA['key'])+',DAY='+js({k:v for k,v in DA.items() if k!='key'})+';\n'+R('day.js')+R('check.js'))
# order: hoisting is fine for functions; consts used by app.js must exist first
k=s.rindex('</style><script>') if False else s.index('</style><script>'); s=s[:k]+'\n'+R('app.css')+s[k:]
sub(r'<title>.*?</title>','<title>MacroLink · Un marché bouge, lesquels suivent ?</title>',rx=True)
sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Donnez un choc au Nasdaq, à l’or ou au Bitcoin et voyez comment 103 marchés réagissent d’après leurs vrais cours. Corrélations recalculées chaque jour, annonces économiques et règles des prop firms, gratuit.">',rx=True)
sub("<div id=\"tdTop\">'+firmPicker()+'</div>","<div id=\"tdTop\"></div>"); sub("$('#tdTop').innerHTML=firmPicker();",'')
sub('<style>','<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/app.webmanifest"><meta property="og:type" content="website"><meta property="og:url" content="https://www.macrolink.space/"><meta property="og:title" content="Un marché bouge. Lesquels suivent ?"><meta property="og:description" content="Tirez le Nasdaq, l’or ou le Bitcoin vers le bas et regardez les autres marchés réagir, d’après leurs vrais cours."><meta property="og:image" content="https://www.macrolink.space/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="preload" href="/fonts/bricolage-latin.woff2" as="font" type="font/woff2" crossorigin><meta name="theme-color" content="#071013"><style>')
sub('dir="ltr" href="#today" aria-label="MacroLink"','dir="ltr" href="#home" onclick="go(event,6)" aria-label="MacroLink"')
# releases page: always the next ten releases, never an empty week
sub(r"function eventsHtml\(\)\{.*?\nconst nextEv","""function eventsHtml(){let now=Date.now(),today=dayKey(new Date()),up=TDATA.events.filter(e=>(!cur5||TDATA.cur[e.k]===cur5)&&evKey(e)>=today&&(!e.t||evDate(e)>now-3*36e5)).slice(0,all7?40:10),groups={};up.forEach(e=>(groups[evKey(e)]=groups[evKey(e)]||[]).push(e));
 return '<div class="hd5"><h2 class="dayh">'+tt('next')+'</h2>'+chips5()+'</div>'+(!myFirms.length&&up.length&&!MINOR.includes(up[0].k)?'<p class="short">'+tt('count').replace('{n}',new Set(windowsFor(up.find(e=>!MINOR.includes(e.k))||up[0]).map(f=>f.s)).size)+'</p>':'')+Object.entries(groups).map(([k,es])=>'<section class="day"><h3>'+dayLabel(k)+'</h3>'+es.map(evCard).join('')+'</section>').join('')+(all7?'':'<p class="more"><button class="on" onclick="all7=true;paintToday()">＋ '+t(24)+'</button></p>')}
let all7=false;
const nextEv""",rx=True)
sub("LATEST=[],LIVE=null","LATEST="+js(B['latest'])+",LIVE=null")
# Firms restrict high-impact news: no firm is listed next to weekly or second-tier releases.
sub("function windowsFor(e){return TDATA.firms.filter(","function windowsFor(e){return MINOR.includes(e.k)?[]:TDATA.firms.filter(")
sub("(tab===5?'　·　'+tt('footer')","(tab===5?'　·　'+tt('footer')+' + BEA, ISM, Eurostat, ONS, SNB, RBNZ.'")
s=s.replace('#65efd0','#ffb454').replace('#a78bfa','#6cbcff')
# MacroLink 8: names instead of codes, only links that stand clear of chance, real minus signs
sub("'<th scope=\"col\">'+get(a).t+'</th>'","'<th scope=\"col\">'+sn(a)+'</th>'")
sub("'<tr><th scope=\"row\">'+get(a).t+'</th>'","'<tr><th scope=\"row\">'+sn(a)+'</th>'")
sub("<h2 class=\"tick\">'+symbol(a)+' × '+symbol(b)+'</h2>","<h2>'+sn(a)+' × '+sn(b)+'</h2>")
sub("+coeff(z.r,3)+'</bdi></div>'","+coeff(z.r)+'</bdi></div>'")
sub("'<small>'+rangeText(z)+'<br>'+col(4)+' · '+n(z.count)+'　'+col(17)+' · '+mins[horizon]+'</small>","'<small>'+h7(cross7(a,b)?'d5':'d1')+' · '+(cross7(a,b)?new Intl.NumberFormat(lang,{style:'unit',unit:'week',unitDisplay:'long'}).format(z.count):n(z.count)+' '+col(4).toLowerCase())+'</small>")
sub("(Math.abs(z.r)<.3?ut('weak')","(!clear7(a,b,horizon)?hm7('none',a):Math.abs(z.r)<.3?ut('weak')")
sub("bar(dur(i),r,1,'')","bar(dur(i),r,1,'').replace(fmt(r,''),'<bdi class=\"'+(r<0?'minus':'plus')+'\">'+coeff(r)+'</bdi>')")
sub("bar(name(get(id)),z.r,1,'')","bar(sn(id),z.r,1,'').replace(fmt(z.r,''),'<bdi class=\"'+(z.r<0?'minus':'plus')+'\">'+coeff(z.r)+'</bdi>')")
sub("ids.filter(id=>id!==focusPair[0]).map(","ids.filter(id=>id!==focusPair[0]&&(get(id).c!=='FX'||WATCH.includes(id)||['EURGBP','EURJPY','GBPJPY','EURCHF'].includes(id))&&clear7(id,focusPair[0],horizon)).map(")
sub("Number(v.toFixed(d)).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d});","Number(v.toFixed(d)).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');")
sub('<td><button style="background:',"<td><button '+(!same&&r!=null&&!clear7(a,b,horizon)?'class=\"faint\" ':'')+'style=\"background:")
sub("' · '+ids.length+'</p>'","'</p>'"); sub("<p class=\"live\">'+h7('daily')+' · '+date(cutoff)+'</p>'","<p>'+live8()+'</p>'")
sub("s=v=>(v>0?'+':'')+n(v,1)","s=v=>(Number(v.toFixed(1))>0?'+':'')+n(v,1)")
sub("{let h=location.hash.slice(1);if(h in ROUTES)tab=ROUTES[h]}","{let h=location.hash.slice(1).split('?')[0];if(h in ROUTES)tab=ROUTES[h]}")
sub("function followAnchor(){let h=location.hash.slice(1)","function followAnchor(){let h=location.hash.slice(1).split('?')[0]")
sub("[[3,t(31),t(38)],[4,col(0),col(9)],[0,t(2),t(8)]]","[[3,Y16('nav'),C11('h')],[4,col(0),h7('shift')],[0,t(2),h7('seeSim')]]")
s=s.replace("'MacroLink'+","'MacroLink 20'+")
sub("function figText(x){","function figText(x){let q=fig9(x);if(q)return q;")
sub("function period(x){","function period(x){if(DAY9.includes(x.k))return per9(x);")
# December 28: language in the address, the band shared by the three sites, a plain sentence under each pair
sub("let l=localStorage.getItem('ML3lang')||","let l=new URLSearchParams(location.search).get('lang')||(location.pathname.match(/^\\/([a-z]{2})\\/?$/)||[])[1]||localStorage.getItem('ML3lang')||")
sub("document.getElementById('lang').addEventListener('change',labLocale)","document.getElementById('lang').addEventListener('change',labLocale);document.getElementById('lang').addEventListener('change',()=>{let q=lang==='en'?'/':'/'+lang;if(/^\\/([a-z]{2}\\/?)?$/.test(location.pathname))history.replaceState(null,'',q+location.hash)})")
sub('<header><a class="brand"','<div class="eco" id="eco" role="navigation"></div><header><a class="brand"')
sub("$('nav').innerHTML=","eco13();$('header nav').innerHTML="); sub("{let w=$('nav'),o=","{let w=$('header nav'),o=")
sub("function changeTab(","const ecoUrl=(h,p='')=>'https://www.'+h+(lang==='en'?'/':'/'+lang)+p;\nfunction eco13(){let e=$('#eco');e.setAttribute('aria-label',EC(2));e.innerHTML='<div><a href=\"'+ecoUrl('propradar.tech')+'\"><b>PropRadar</b> <span>Prop firms</span></a><a href=\"'+ecoUrl('capitalradar.tech')+'\"><b>CapitalRadar</b> <span>'+EC(0)+'</span></a><a href=\"#home\" onclick=\"go(event,6)\" aria-current=\"true\"><b>MacroLink</b> <span>'+EC(1)+'</span></a></div>'}\nfunction changeTab(")
sub("(E7.roll[a+' '+b]||E7.roll[b+' '+a]?'<div class=\"roll\">","(clear7(a,b,3)&&(q=>q?'<p class=\"say13\">'+F10('rate',{n:q.n,m:nm10(a),a:nm10(b),k:q.k})+'</p>':'')(rate10(b,a))||'')+(E7.roll[a+' '+b]||E7.roll[b+' '+a]?'<div class=\"roll\">")
sub("paintToday()\">＋ '+t(24)+'</button></p>')}","paintToday()\">＋ '+t(24)+'</button></p>')+'<p class=\"more\"><a class=\"link\" href=\"/'+lang+'/releases\">'+EC(4)+' →</a></p>'}")
open(out,'w').write(s); print(len(s))
