#!/usr/bin/env python3
"""Before releases.py and homes.py: python3 -I split.py index.html
One 640 KB page sometimes stopped halfway on a first visit and stayed black until a reload (25 December 2026).
The page is now small and shows its title at once; data and code are two files that browsers keep for a year.
If a file is missing once the page has finished loading, both are fetched again past the browser's cache, then the page reloads (three times at most);
running the code a second time in the same page cannot work, its constants are already declared (seen on 27 December 2026). After 14 seconds the visitor gets a button."""
import sys,re,os,json,hashlib,glob
p=sys.argv[1]; root=os.path.dirname(os.path.abspath(p)); s=open(p).read()
S7={l.split('|')[0]:l.split('|')[1:] for l in open(os.path.join(root,'tools/strings.txt')).read().strip().split('\n')}
code=re.findall(r'<script>(.*?)</script>',s,re.S)
s=re.sub(r'<script>.*?</script>\n?','',s,flags=re.S)
data=[code[0]]; big=max(range(len(code)),key=lambda i:len(code[i])); keep=[]
for line in code[big].split('\n'): (data if re.match(r'const (D|SNAP|S7|S8)=',line) else keep).append(line)
assert len(data)==5,len(data)
code[big]='\n'.join(keep)
files={'data':'\n'.join(data),'app':'\n;'.join(code[1:])+'\n;window.ML_OK=1;'}
os.makedirs(os.path.join(root,'a'),exist_ok=True)
for f in glob.glob(os.path.join(root,'a/*.js')): os.remove(f)
urls=[]
for k,v in files.items():
    u='/a/%s.%s.js'%(k,hashlib.md5(v.encode()).hexdigest()[:10]); open(root+u,'w').write(v); urls.append(u)
T=json.dumps({l:v[1] for l,v in S7.items()},ensure_ascii=False,separators=(',',':'))
R=json.dumps({'fr':'Recharger la page','en':'Reload the page','de':'Seite neu laden','es':'Recargar la página','it':'Ricarica la pagina','pt':'Recarregar a página','tr':'Sayfayı yenile','ar':'إعادة تحميل الصفحة','zh':'重新加载页面','ja':'ページを再読み込み','ko':'페이지 새로고침','hi':'पेज फिर से लोड करें','id':'Muat ulang halaman','vi':'Tải lại trang','sw':'Pakia ukurasa upya','ha':'Sake loda shafin','am':'ገጹን እንደገና ጫን'},ensure_ascii=False,separators=(',',':'))
assert set(json.loads(R))==set(S7)
guard="""<script>(function(){var U=%s,T=%s,R=%s,n=0,l;try{l=new URLSearchParams(location.search).get('lang')||(location.pathname.match(/^\/([a-z]{2})\/?$/)||[])[1]||localStorage.getItem('ML3lang')}catch(e){}l=l||(navigator.language||'').split('-')[0];if(!T[l])l='fr';window.ML_BOOT=function(){var h=document.getElementById('b-h');document.documentElement.lang=l;if(l==='ar')document.documentElement.dir='rtl';if((location.hash||'#home').split('?')[0]==='#home')h.textContent=T[l]};
function again(){if(window.ML_OK||document.readyState!=='complete')return;var c=9;try{c=+sessionStorage.getItem('MLr')||0;if(c<3)sessionStorage.setItem('MLr',c+1)}catch(e){}if(c>2)return clearInterval(W);clearInterval(W);Promise.all(U.map(function(u){return fetch(u,{cache:'reload'}).then(function(r){if(!r.ok)throw 0;return r.text()})})).then(function(){location.reload()},function(){W=setInterval(again,3000)})}
var W=setInterval(function(){if(window.ML_OK){clearInterval(W);try{sessionStorage.removeItem('MLr')}catch(e){}}else again()},1000);
setTimeout(function(){var m=document.getElementById('b-r');if(window.ML_OK||!m)return;m.textContent=R[l];m.hidden=false},14000)})()</script>"""%(json.dumps(urls),T,R)
css='\n.boot{padding:26px 28px;max-width:1320px;margin:auto}.boot h1{font-size:clamp(30px,4vw,54px);letter-spacing:-.04em;line-height:1.02;max-width:22ch;min-height:1.1em}.boot-in{max-width:38em;font-size:18px;color:#a9babb}.boot-in a{color:#ffb454}.boot i{display:block;height:min(56vh,520px);border-radius:24px;background:radial-gradient(circle at 50% 50%,#f6f0e2 0 60px,transparent 61px),repeating-radial-gradient(ellipse at 50% 50%,transparent 0 46px,#16282d 47px 48px);opacity:.5;animation:bt 1.6s ease-in-out infinite alternate}@keyframes bt{to{opacity:.9}}@media(prefers-reduced-motion:reduce){.boot i{animation:none}}\n'
k=s.index('</style>'); s=s[:k]+css+s[k:]
k=s.index('<style>'); s=s[:k]+guard+''.join('<script defer src="%s"></script>'%u for u in urls)+s[k:]
a='<main id="main" tabindex="-1"></main>'; assert a in s
s=s.replace(a,'<main id="main" tabindex="-1"><div class="boot"><h1 id="b-h">MacroLink</h1><button id="b-r" class="primary" hidden onclick="location.reload()"></button><i aria-hidden="true"></i></div></main><script>ML_BOOT()</script>')
s=s.replace('</body>','<i id="ml-end" hidden></i></body>')
open(p,'w').write(s); print(len(s.encode()),{k:len(v.encode()) for k,v in files.items()})
