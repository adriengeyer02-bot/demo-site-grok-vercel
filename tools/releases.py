#!/usr/bin/env python3
"""One light static page per release and per language: /fr/cpi, /en/nfp… and /fr/releases.
python3 tools/releases.py   (after build.py and split.py; needs playwright)
The words, reactions and past moves come from the application itself, so both always say the same thing.
No figure that ages is written here: latest numbers and firm windows stay in the application."""
import http.server,threading,functools,os,json,html,shutil,re
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));threading.Thread(target=S.serve_forever,daemon=True).start()
GET="""async l=>{lang=l;load9();for(let i=0;i<50&&!I9[l];i++)await new Promise(r=>setTimeout(r,60));if(!I9[l])throw l;
 const I=I9[l],K=Object.keys(I9.en.k),sfx={rate:'R',minutes:'M',eia:'E',claims:'C'};
 return{e:ECO[l],ui:Object.fromEntries(['same','watch','note','src','rise','fall','mix','hist'].map(k=>[k,W9(k)])),app:tt('tab'),name:langs[l][0],tz:tt('local'),usual:tt('usual'),cta:h7('seeCal'),sim:h7('seeSim'),nx:h7('countd'),
 x:{h:A13('iA',{n:n(SU14._.n,0)}),r:A13('iR'),p:A13('iP'),v:A13('iV'),m:A13('iM'),go:A13('iB'),th:[A13('iB1'),A13('iH'),A13('jM'),A13('j2'),A13('j4')],
 k:ST14.map(q=>{const v=SU14[q];return{k:q,n:nm14(q),d:A13('x_'+q),r:m18(v.r),e:A13('iE',{x:iso14(usd13(Math.round(v.e*100))),n:n(v.n,0)}),o:A13('iO',{a:pc13(v.t),b:pc13(SU14._.t)})+' '+A13('iG',{a:m18(v.h[0]),b:m18(v.h[1])}),b:[v.r,v.e],m:Object.entries(v.m).filter(z=>z[1][0]>=100).map(([i,z])=>[nm14(i),n(z[0],0),m18(z[1])])}})},
 k:K.map(k=>{const f=fam9(k),x=sfx[f]||'';return{k,n:tx('k',k),c:TDATA.cur[k],a:I.k[k][0],w:I.k[k][1],up:W9('up'+x),dn:W9('dn'+x),f:I.fam[f],m:moves9(k),src:TDATA.sources[k],past:past9(k),d:TDATA.events.filter(e=>e.k===k).map(e=>({t:e.t||'',day:e.day||'',u:e.u?1:0}))}})}}"""
CSS="""@font-face{font-family:Brico;src:url(/fonts/bricolage-latin.woff2) format('woff2');font-weight:200 800;font-display:swap}@font-face{font-family:Hanken;src:url(/fonts/hanken-latin.woff2) format('woff2');font-weight:100 900;font-display:swap}
*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;background:#071013;color:#f6f0e2;font:17px/1.6 Hanken,system-ui,sans-serif}a{color:#ffb454;text-underline-offset:4px}h1,h2,h3,.brand{font-family:Brico,Hanken,system-ui,sans-serif;letter-spacing:-.03em;line-height:1.08;text-wrap:balance}
.eco{background:#040b0d;border-bottom:1px solid #24393f;font-size:13px}.eco>div,.top,main,footer{max-width:900px;margin:auto;padding-inline:22px}.eco>div{display:flex;gap:26px}.eco a{color:#a9babb;text-decoration:none;min-height:36px;display:inline-flex;gap:7px;align-items:center;white-space:nowrap}.eco a:hover{color:#f6f0e2}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-block:18px}.brand{color:inherit;text-decoration:none;font-size:23px;font-weight:750}select{font:inherit;font-size:15px;color:inherit;background:#132429;border:1px solid #24393f;border-radius:10px;min-height:44px;padding:8px 12px;max-width:180px}
main{padding-block:34px 60px}h1{font-size:clamp(34px,6vw,60px);margin:6px 0 18px}h2{font-size:clamp(24px,3.4vw,32px);margin:56px 0 14px}.cur{color:#ffd9a3;font-weight:650;font-size:15px}.lead{font-size:21px;line-height:1.45;max-width:34em;margin:0}
.nx{background:#f6f0e2;color:#0b1417;border-radius:18px;padding:22px 26px;margin:30px 0 0}.nx small{display:block;color:#4c5a5c}.nx b{font:700 clamp(23px,3.6vw,34px)/1.15 Brico,Hanken,sans-serif;letter-spacing:-.02em}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.two section{background:#0d1b20;border-radius:18px;padding:22px 24px}.two h3{font-size:22px;margin:0 0 10px}.two ul{list-style:none;margin:0;padding:0}.two li{display:flex;justify-content:space-between;gap:14px;border-top:1px solid #24393f;padding:9px 0}.two p{color:#a9babb;margin:12px 0 0;font-size:16px}.up{color:#5fd6a0}.dn{color:#ff8f7e}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:10px 12px;border-top:1px solid #24393f;text-align:end;white-space:nowrap}th:first-child{text-align:start;font-weight:500;color:#a9babb}thead th{border:0;color:#a9babb;font-weight:500}td.plus{color:#5fd6a0}td.minus{color:#ff8f7e}tfoot{color:#a9babb}.fine{color:#a9babb;font-size:15px}
.dates{columns:2;column-gap:40px;list-style:none;padding:0;margin:0}.dates li{border-top:1px solid #24393f;padding:9px 0;break-inside:avoid}.go{display:flex;gap:12px;flex-wrap:wrap;margin-top:40px}.go a{background:#f6f0e2;color:#0b1417;text-decoration:none;font-weight:650;border-radius:999px;padding:12px 22px}.go a+a{background:#132429;color:#f6f0e2}
.list{list-style:none;padding:0;margin:34px 0 0}.list li{border-top:1px solid #24393f}.list a{display:grid;grid-template-columns:54px 1fr;gap:4px 16px;color:inherit;text-decoration:none;padding:16px 0}.list a:hover b{color:#ffb454}.list b{font-size:19px}.list span:last-child{grid-column:2;color:#a9babb}
.br>div{display:grid;grid-template-columns:1fr 1fr;gap:16px}.br a{display:grid;grid-template-rows:auto auto 1fr auto;gap:8px;background:#0d1b20;border:1px solid #24393f;border-radius:18px;padding:20px 24px;color:inherit;text-decoration:none}.br a:hover{border-color:#a9babb}.br small{color:#ffd9a3;font-weight:650;font-size:14px}.br b{font:700 22px/1.2 Brico,Hanken,sans-serif;letter-spacing:-.02em}.br span{color:#a9babb;font-size:16px}.br u{color:#ffb454;font-weight:650;text-underline-offset:4px}
.sum{margin-top:26px}.sum td:nth-child(2){font-weight:700;font-size:19px}.sum th a{color:#f6f0e2}.idea{border-top:1px solid #24393f;margin-top:44px}.idea h2{margin-top:30px}.idea .fig{font:700 34px/1.1 Brico,Hanken,sans-serif;letter-spacing:-.02em;margin:18px 0 2px}.idea table{max-width:520px}.ba{position:relative;display:block;width:150px;height:14px;margin-inline-start:auto}.ba s{position:absolute;inset:-4px auto -4px 50%;width:1px;background:#a9babb}.ba u{position:absolute;top:5px;height:4px;border-radius:4px;background:#4d666c}.ba b{position:absolute;top:1px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#ffb454}
footer{border-top:1px solid #24393f;padding-block:24px 50px;color:#a9babb;font-size:15px;display:flex;flex-wrap:wrap;gap:8px 22px}:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:6px}
@media(max-width:640px){.br>div{grid-template-columns:1fr}.two{grid-template-columns:1fr}.dates{columns:1}.eco>div{justify-content:space-between;gap:0}.eco span{display:none}.sum .ba{width:78px}.sum th,.sum td{padding-inline:6px}.sum th,.idea thead th{white-space:normal}.eco a{min-height:40px}}"""
JS="""(function(){var l=document.documentElement.lang,n=Date.now(),f=0;document.querySelectorAll('time[data-t]').forEach(function(e){var t=e.dataset.t,d=new Date(t.length>10?t:t+'T12:00Z'),li=e.closest('li');if(+d<n-36e5||li&&f>11){if(li)li.remove();return}
var o={weekday:'long',day:'numeric',month:'long',year:'numeric'};if(t.length>10){o.hour='2-digit';o.minute='2-digit'}else o.timeZone='UTC';e.textContent=d.toLocaleString(l,o);if(!f++){var b=document.getElementById('nx');b.textContent=e.textContent;b.closest('.nx').hidden=false}});if(!f)document.querySelectorAll('.when').forEach(function(e){e.hidden=true});
document.querySelectorAll('a[href="/"],a[href^="/#"]').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('ML3lang',l)}catch(e){}})});var s=document.getElementById('lg');s.onchange=function(){try{localStorage.setItem('ML3lang',s.value)}catch(e){}location.href='/'+s.value+'/'+s.dataset.p}})()"""
home=lambda l:'/' if l=='en' else '/'+l
e=lambda x:html.escape(str(x),quote=True)
import hashlib,glob
for f in glob.glob(os.path.join(ROOT,'a/*.css')): os.remove(f)
CSSU='/a/releases.%s.css'%hashlib.md5(CSS.encode()).hexdigest()[:10];open(ROOT+CSSU,'w').write(CSS)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);g=b.new_page();g.goto('http://127.0.0.1:%d/'%S.server_address[1]);g.wait_for_function('window.ML_OK===1')
    LL=g.evaluate('Object.keys(langs)');D={l:g.evaluate(GET,l) for l in LL};b.close()
FIX=lambda t:re.sub(r'<button[^>]*>(?:▶ )?(.*?)</button>',r'\1',t).replace(' tabindex="0"','')
# label | title | description of the page on the eight trade ideas (figures: tools/setups.json, through the application)
ID={q[0]:q[1:] for q in (x.split('|') for x in open(ROOT+'/tools/ideas.txt',encoding='utf-8').read().strip().split('\n'))};assert set(ID)==set(LL)
CASES=str(json.load(open(ROOT+'/tools/setups.json'))['_']['n']);assert all(CASES in re.sub(r'(?<=\d)[.,\s](?=\d)','',v[2]) for v in ID.values()),'tools/ideas.txt gives another number of cases'
def ideas(l):
    x=D[l]['x'];bar=lambda b:'<span class="ba" dir="ltr" aria-hidden="true"><s></s><u style="left:%.1f%%;width:%.1f%%"></u><b style="left:%.1f%%"></b></span>'%(50+(b[0]-b[1])*500,b[1]*1000,50+b[0]*500)
    top='<div class="scroll"><table class="sum"><thead><tr><th scope="col">%s</th><th scope="col">%s</th><th></th></tr></thead><tbody>%s</tbody></table></div>'%(e(x['th'][0]),e(x['th'][1]),''.join('<tr><th scope="row"><a href="#%s">%s</a></th><td>%s</td><td>%s</td></tr>'%(k['k'],e(k['n']),k['r'],bar(k['b'])) for k in x['k']))
    one=lambda k:'<section class="idea" id="%s"><h2>%s</h2><p>%s</p><p class="fig">%s</p><p class="fine">%s. %s</p><p>%s</p>%s</section>'%(k['k'],e(k['n']),e(k['d']),k['r'],e(x['th'][1]),k['e'],k['o'],'<div class="scroll"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>'%(''.join('<th scope="col">%s</th>'%e(q) for q in x['th'][2:]),''.join('<tr><th scope="row">%s</th><td>%s</td><td>%s</td></tr>'%(e(q[0]),e(q[1]),q[2]) for q in k['m'])) if k['m'] else '')
    page(l,'trade-ideas',ID[l][1],ID[l][2],'<h1>%s</h1><p class="lead">%s.</p>%s<p class="fine">%s</p><p class="fine">%s %s</p>%s<div class="go"><a href="%s#test">%s</a><a href="/%s/releases">%s</a></div>'%(e(ID[l][1]),e(x['h']),top,e(x['r']),e(x['p']),e(x['m']),''.join(map(one,x['k'])),home(l),e(x['go']),l,e(D[l]['e'][4]))+bridge(l))
def page(l,path,title,desc,body):
    d=D[l];u=lambda h:'https://www.'+h+('/' if l=='en' else '/'+l)
    alt=''.join('<link rel="alternate" hreflang="%s" href="https://www.macrolink.space/%s/%s">'%(q,q,path) for q in LL)+'<link rel="alternate" hreflang="x-default" href="https://www.macrolink.space/en/%s">'%path
    lg=''.join('<option value="%s"%s>%s</option>'%(q,' selected' if q==l else '',e(D[q]['name'])) for q in LL)
    out=('<!doctype html><html lang="%s"%s><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>%s | MacroLink</title><meta name="description" content="%s"><link rel="canonical" href="https://www.macrolink.space/%s/%s">%s<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:image" content="https://www.macrolink.space/og.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#071013"><link rel="stylesheet" href="%s"></head><body>'%(l,' dir="rtl"' if l=='ar' else '',e(title),e(desc),l,path,alt,e(title),e(desc),CSSU)
     +'<div class="eco" role="navigation" aria-label="%s"><div><a href="%s"><b>PropRadar</b> <span>Prop firms</span></a><a href="%s"><b>CapitalRadar</b> <span>%s</span></a><a href="%s"><b>MacroLink</b> <span>%s</span></a></div></div>'%(e(d['e'][2]),u('propradar.tech'),u('capitalradar.tech'),e(d['e'][0]),home(l),e(d['e'][1]))
     +'<div class="top"><a class="brand" href="%s">MacroLink</a><select id="lg" data-p="%s" aria-label="Language">%s</select></div><main>%s</main>'%(home(l),path,lg,body)
     +'<footer><a href="/%s/releases">%s</a><a href="/%s/trade-ideas">%s</a><a href="%s#today">%s</a><a href="%s">PropRadar</a><a href="%s">CapitalRadar</a></footer><script>%s</script></body></html>'%(l,e(d['e'][4]),l,e(ID[l][0]),home(l),e(d['app']),u('propradar.tech'),u('capitalradar.tech'),JS))
    os.makedirs(os.path.join(ROOT,l),exist_ok=True);open(os.path.join(ROOT,l,path+'.html'),'w').write(out)
BR=json.load(open(os.path.join(ROOT,'tools/bridge.json')))
def bridge(l):
    b=BR[l];u=lambda h,p:'https://www.'+h+('' if l=='en' else '/'+l)+p
    return '<section class="br"><h2>%s</h2><div>%s</div></section>'%(e(b['title']),''.join('<a href="%s"><small>%s</small><b>%s</b><span>%s</span><u>%s</u></a>'%(h,s,e(b[k]),e(b[k+'Text']),e(b[k+'Go'])) for k,s,h in [('n','PropRadar',u('propradar.tech','/prop-firm-rules')),('c','CapitalRadar',u('capitalradar.tech',''))]))
n=0
for l in LL:
    shutil.rmtree(os.path.join(ROOT,l),ignore_errors=True);d=D[l];ui=d['ui']
    for k in d['k']:
        side=lambda up:'<section><h3>%s</h3><ul>%s</ul><p>%s</p></section>'%(e(k['up' if up else 'dn']),''.join('<li><span>%s</span><b class="%s">%s</b></li>'%(q,'up' if z>0 else 'dn' if z<0 else '',('↑ ' if z>0 else '↓ ' if z<0 else '↕ ')+e(ui['rise' if z>0 else 'fall' if z<0 else 'mix'])) for q,z in [(m[0],m[1] if up else -m[1]) for m in k['m']]),k['f'][0 if up else 1])
        past=FIX(k['past']).replace('<h3>','<h2>').replace('</h3>','</h2>').replace('<p>','<p class="fine">')
        dates=''.join('<li><time data-t="%s" datetime="%s">%s</time></li>'%(x['t'] or x['day'],x['t'] or x['day'],(x['t'] or x['day']).replace('T',' ').replace('Z',' UTC')) for x in k['d'])
        t=d['e'][3].replace('{k}',k['n'])
        page(l,k['k'],t,re.sub('<.*?>','',k['a'])+' '+d['e'][6],
          '<span class="cur">%s</span><h1>%s</h1><p class="lead">%s</p><div class="nx when" hidden><small>%s</small><b id="nx"></b></div><h2>%s</h2><div class="two">%s%s</div><p><strong>%s.</strong> %s</p>%s<h2>%s</h2><p>%s</p><p class="fine">%s <a href="%s" rel="noopener">%s ↗</a></p><section class="when"><h2>%s</h2><p class="fine">%s</p><ul class="dates">%s</ul></section><div class="go"><a href="%s#today">%s</a><a href="%s#simulate">%s</a></div>'
          %(k['c'],e(k['n']),k['a'],e(d['nx']+' · '+d['e'][8]),e(t),side(1),side(0),e(ui['same']),k['f'][2],past,e(ui['watch']),k['w'][:1].upper()+k['w'][1:],e(ui['note']),e(k['src']),e(ui['src']),e(d['e'][7]),e(d['e'][8]),dates,home(l),e(d['cta']),home(l),e(d['sim']))+bridge(l));n+=1
    page(l,'releases',d['e'][4],d['e'][6],'<h1>%s</h1><p class="lead">%s</p><ul class="list">%s</ul>'%(e(d['e'][4]),e(d['e'][6]),''.join('<li><a href="/%s/%s"><span class="cur">%s</span><b>%s</b><span>%s</span></a></li>'%(l,k['k'],k['c'],e(k['n']),k['a']) for k in d['k'])));n+=1
for l in LL: ideas(l);n+=1
print(n,'pages',sum(os.path.getsize(os.path.join(ROOT,l,f)) for l in LL for f in os.listdir(os.path.join(ROOT,l)))//1024,'KB')

# The sitemap and the homes come next: python3 -I tools/homes.py
