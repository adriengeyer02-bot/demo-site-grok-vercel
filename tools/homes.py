#!/usr/bin/env python3
"""Last step of all: python3 -I tools/homes.py   (after build.py, split.py and releases.py; can be run again safely)
One home address per language: / in English, /fr, /de... The application is the same file; only the words that
search engines and link previews read before the code starts are written in the language of the address.
Also writes sitemap.xml and robots.txt."""
import os,re,html
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SITE='https://www.macrolink.space'
rd=lambda f:open(os.path.join(ROOT,f),encoding='utf-8').read()
def wr(f,t):
    with open(os.path.join(ROOT,f),'w',encoding='utf-8') as o:o.write(t)
S7={l.split('|')[0]:l.split('|') for l in rd('tools/strings.txt').strip().split('\n')};LL=list(S7)
ID={q.split('|')[0]:q.split('|')[1] for q in rd('tools/ideas.txt').strip().split('\n')}
e=lambda x:html.escape(x,quote=True)
home=lambda l:'/' if l=='en' else '/'+l
ALT=''.join('<link rel="alternate" hreflang="%s" href="%s%s">'%(q,SITE,home(q)) for q in LL)+'<link rel="alternate" hreflang="x-default" href="%s/">'%SITE
base=rd('index.html')
base=re.sub(r'<link rel="alternate" hreflang=[^>]*>','',base)
base=re.sub(r'<p class="boot-in">.*?</p>','',base)
def one(t,rx,new):
    t,n=re.subn(rx,lambda m:new,t,count=1,flags=re.S);assert n==1,rx;return t
for l in LL:
    title,desc=S7[l][2],S7[l][3];url=SITE+home(l)
    more=re.search(r'<h1>(.*?)</h1>',rd(l+'/releases.html')).group(1)
    t=one(base,r'<html [^>]*>','<html lang="%s"%s>'%(l,' dir="rtl"' if l=='ar' else ''))
    t=one(t,r'<title>.*?</title>','<title>MacroLink · %s</title>'%e(title))
    t=one(t,r'<link rel="canonical"[^>]*>','<link rel="canonical" href="%s">'%url+ALT)
    t=one(t,r'<meta name="description"[^>]*>','<meta name="description" content="%s">'%e(desc))
    t=one(t,r'<meta property="og:url"[^>]*>','<meta property="og:url" content="%s">'%url)
    t=one(t,r'<meta property="og:title"[^>]*>','<meta property="og:title" content="%s">'%e(title))
    t=one(t,r'<meta property="og:description"[^>]*>','<meta property="og:description" content="%s">'%e(desc))
    t=one(t,r'<h1 id="b-h">.*?</h1>','<h1 id="b-h">%s</h1><p class="boot-in">%s <a href="/%s/releases">%s</a> <a href="/%s/trade-ideas">%s</a></p>'%(e(title),e(desc),l,more,l,ID[l]))
    wr('index.html' if l=='en' else l+'/index.html',t)
P=sorted(f[:-5] for f in os.listdir(os.path.join(ROOT,'en')) if f.endswith('.html') and f!='index.html')
row=lambda path,alts:'<url><loc>%s%s</loc>%s</url>\n'%(SITE,path,''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s%s"/>'%(q,SITE,p) for q,p in alts))
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
A=[(q,home(q)) for q in LL]+[('x-default','/')]
sm+=''.join(row(home(l),A) for l in LL)
for k in P:
    A=[(q,'/%s/%s'%(q,k)) for q in LL]+[('x-default','/en/'+k)];sm+=''.join(row('/%s/%s'%(l,k),A) for l in LL)
wr('sitemap.xml',sm+'</urlset>\n');wr('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: %s/sitemap.xml\n'%SITE)
print(len(LL),'homes,',len(LL)*(len(P)+1),'addresses in the sitemap')
