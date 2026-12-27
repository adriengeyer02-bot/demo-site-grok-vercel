"""Builds the situations of the trading game, one market at a time: tools/candles/<MARKET>-NN.json, ten situations a file, in the order of time, and tools/markets.json (what each market is like).
Sources (15-minute and 1-minute candles, saved by hand, never read by the site):
  Currencies and gold, 2016-2020          github.com/ejtraderLabs/historical-data                 Apache-2.0   broker clock = Eastern European Time (checked on Friday closes)
  Bitcoin, 2026                           github.com/ff137/bitstamp-btcusd-minute-data  data/updates  CC BY 4.0   UTC
  Indices, oil, gold, 2026                github.com/getdata-finance/<symbol>-15m-ohlcv-...       MIT          UTC. Six months only. Broker prices (CFD), not the official index:
                                          their daily moves were compared with the official closes (Nasdaq, S&P 500, Dow): 128 days, median gap 0.03 to 0.04 point.
                                          Two faults found and left out: Nasdaq from 12 to 17 July (2.4% too high) and the whole silver file (falls of 9 and 13% that gold does not show). Oil checked against Brent.
Every time frame is added up from the same 15-minute candles. One exception: for the indices, the daily candles older than the 15-minute file come from the daily file of the same supplier.
tools/setups.json and tools/candles/<idea>-NN.json: eight classic trade ideas, counted over the whole history by tools/setups.mjs, then ten charts a file taken at random among the cases found.
A situation is chosen only on what is known at the decision (hour, calendar, clean data), never on what follows.
Run: python3 -I tools/candles.py <folder with the CSV files, gd/ (getdata-finance clones) and week.json (five-session moves, read from the page)>"""
import glob,gzip,json,os,random,subprocess,sys,tempfile
from zoneinfo import ZoneInfo
import numpy as np, pandas as pd
src=sys.argv[1]; out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'candles'); os.makedirs(out,exist_ok=True); random.seed(20261226)
NEXT,EXTRA,HIST=80,32,130
# Release days. bls.gov (Commissioner's statement and CPI archives) and federalreserve.gov (historical materials), read on 26 December 2026; scheduled meetings only.
NFP='''2016-01-08 02-05 03-04 04-01 05-06 06-03 07-08 08-05 09-02 10-07 11-04 12-02|2017-01-06 02-03 03-10 04-07 05-05 06-02 07-07 08-04 09-01 10-06 11-03 12-08|2018-01-05 02-02 03-09 04-06 05-04 06-01 07-06 08-03 09-07 10-05 11-02 12-07|2019-01-04 02-01 03-08 04-05 05-03 06-07 07-05 08-02 09-06 10-04 11-01 12-06|2020-01-10 02-07 03-06 04-03 05-08 06-05 07-02 08-07 09-04 10-02 11-06 12-04'''
CPI='''2016-02-19 03-16 04-14 05-17 06-16 07-15 08-16 09-16 10-18 11-17 12-15|2017-01-18 02-15 03-15 04-14 05-12 06-14 07-14 08-11 09-14 10-13 11-15 12-13|2018-01-12 02-14 03-13 04-11 05-10 06-12 07-12 08-10 09-13 10-11 11-14 12-12|2019-01-11 02-13 03-12 04-10 05-10 06-12 07-11 08-13 09-12 10-10 11-13 12-11|2020-01-14 02-13 03-11 04-10 05-12 06-10 07-14 08-12 09-11 10-13 11-12 12-10'''
FOMC='''2016-01-27 03-16 04-27 06-15 07-27 09-21 11-02 12-14|2017-02-01 03-15 05-03 06-14 07-26 09-20 11-01 12-13|2018-01-31 03-21 05-02 06-13 08-01 09-26 11-08 12-19|2019-01-30 03-20 05-01 06-19 07-31 09-18 10-30 12-11|2020-01-29 04-29 06-10 07-29 09-16 11-05 12-16'''
def days(s): return [y.split()[0][:5]+d for y in s.split('|') for d in [y.split()[0][5:]]+y.split()[1:]]
past=json.load(open(os.path.join(os.path.dirname(out),'../api/_baseline.json')))['past']
NY=ZoneInfo('America/New_York'); EV=[(k,pd.Timestamp(d+(' 14:00' if k=='fomc' else ' 08:30'),tz=NY)) for k,L in(('nfp',days(NFP)+past['nfp']),('cpi',days(CPI)+past['cpi']),('fomc',days(FOMC)+past['fomc'])) for d in L]
AG={'open':'first','high':'max','low':'min','close':'last'}; HEL,UTC=ZoneInfo('Europe/Helsinki'),ZoneInfo('UTC'); T_=pd.Timestamp
FX=lambda h:h.dayofweek<4
# key: (market on the page, candles, decimals kept, clock, older daily candles or None, first and last decision day, hours of decision, night without prices, number of situations, days between two)
M={}
def ej(f,dec):
    d=pd.read_csv(f'{src}/{f}.csv',parse_dates=['Date'],index_col='Date')[list(AG)].astype(float).round().astype(int); return d
def gd(f,k):
    d=pd.read_csv(glob.glob(f'{src}/gd/{f}-15m-*/*.csv')[0],parse_dates=['datetime'],index_col='datetime')[list(AG)]; d.index=d.index.tz_convert(HEL).tz_localize(None)
    if f=='nas100': d=d[(d.index<'2026-07-13')|(d.index>='2026-07-18')]      # that week is about 2.4% too high in the file (official closes, S&P 500)
    return (d[d.index>='2026-03-30']*10**k).round().astype(int)
def old(f,k):
    d=pd.read_csv(glob.glob(f'{src}/gd/{f}-1d-*/*.csv')[0],parse_dates=['datetime'],index_col='datetime')[list(AG)]; d.index=d.index.tz_localize(None); d=(d*10**k).round().astype(int)
    d.index=d.index+pd.to_timedelta((d.index.dayofweek==6).astype(int),unit='D'); return d.groupby(d.index).agg(AG)      # the two Sunday hours belong to Monday
for f,m,dec,n in(('EURUSD','EURUSD',5,180),('GBPUSD','GBPUSD',5,160),('USDJPY','USDJPY',3,160),('GBPJPY','GBPJPY',3,140),('AUDUSD','AUDUSD',5,120),('USDCAD','USDCAD',5,120),('XAUUSD','GOLD',2,120)):
    M[m if m!='GOLD' else 'GOLD16']=(m,ej(f,dec),dec,HEL,None,'2016-01-10','2020-12-20',(9,19),'75min',n,7)
for f,m,k,h,ng,n,o in(('nas100','NDX',1,(10,21),'75min',60,1),('spx500','SPX',2,(10,21),'75min',40,1),('us30','DJI',1,(10,21),'75min',40,1),('ger30','DAX',1,(10,19),'285min',50,1),('usoil','WTI',2,(10,20),'75min',30,0),('xauusd','GOLD',2,(10,20),'75min',40,0)):
    M[m]=(m,gd(f,k),k,HEL,old(f,k) if o else None,'2026-04-20','2026-09-24',h,ng,n,1.1)
b=pd.read_csv(f'{src}/btc2.csv'); b=b[b.timestamp>1736208000]; b.index=pd.to_datetime(b.timestamp,unit='s'); b=(b[list(AG)]*10).round().astype(int).resample('15min').agg(AG).dropna().astype(int); M['BTC']=('BTC',b,1,UTC,None,'2026-01-01','2026-12-20',(7,21),'75min',140,2)
Q=pd.Timedelta('15min'); R=lambda f:{k:v[1].resample(f).agg(AG).dropna().astype(int) for k,v in M.items()}; D1,H1,H4=R('1D'),R('1h'),R('4h')
for k,v in M.items():
    if v[4] is not None: D1[k]=pd.concat([v[4][v[4].index<v[1].index[0].normalize()],D1[k]])
W=json.load(open(f'{src}/week.json')); WC=pd.to_datetime(W['cal'],unit='D')
def others(k,m,day):
    """Five-session moves of other markets, up to the day before."""
    if T_(day).year<2026: return [[r,round(float(100*(c.iloc[-1]/c.iloc[-6]-1)),2)] for r,q in(('EURUSD','EURUSD'),('GBPUSD','GBPUSD'),('USDJPY','USDJPY'),('GOLD','GOLD16')) if r!=m for c in [D1[q].close[D1[q].index<day]]]
    e=WC.searchsorted(day)-1
    return [] if e<5 or (day-WC[e]).days>5 else [[i,round(W['v'][i][e],3)] for i in('USD-BROAD','US10Y','NDX','VIX','GOLD','BTC') if i!=m and W['v'][i][e] is not None][:4]
ep=lambda t:int(T_(t).timestamp())                       # market clock written as if it were UTC
def pack(d,step):
    t=[ep(x) for x in d.index]; j=[[i,(t[i]-t[i-1])//step-1] for i in range(1,len(t)) if t[i]-t[i-1]!=step]; p=int(d.open.iloc[0]); q=p; c=[]
    for o,h,l,z in d.to_numpy().tolist():
        assert h>=max(o,z) and l<=min(o,z); c+=[o-q,z-o,h-max(o,z),min(o,z)-l]; q=z
    return [t[0],p,j,c]
def make(key,t):
    m,d,dec,tz,_,_,_,_,night,_,_=M[key]; night=pd.Timedelta(night); ix=d.index; k=ix.get_indexer([t])[0]
    if k<0: return None
    day=t.normalize(); prev=D1[key].index[D1[key].index<day]
    if len(prev)<58: return None
    B=prev[-2]; i0=ix.searchsorted(B); end=k+EXTRA+NEXT
    if end>=len(ix) or (H4[key].index<B).sum()<70: return None
    w=d.iloc[i0:end+1]; gap=(w.index[1:]-w.index[:-1]); post=(ix[k+1:end+1]-ix[k:end])
    if post.max()>night: return None                                 # no weekend in the hidden part
    if (gap>night).sum()>1 or gap.max()>pd.Timedelta('54h'): return None
    if ((gap>Q)&(gap<night)).sum()>2: return None                    # holes in the feed
    rng=(w.high-w.low).to_numpy(); body=(w.open-w.close).abs().to_numpy(); a=np.median(rng)
    if a<=0 or ((rng-body)>14*a).any() or (rng==0).sum()>4: return None  # lone spikes, frozen feed
    off=lambda x:T_(x).tz_localize(tz).utcoffset(); u=off(B)
    if off(ix[end])!=u: return None
    z=-T_(t).tz_localize(tz).tz_convert('UTC').tz_convert(NY).utcoffset()
    h=lambda X:X[X.index<B].iloc[-HIST:]
    return {'m':m,'d':dec,'k':int(k-i0),'u':int(u.total_seconds()),'z':int(z.total_seconds()),'v':[[n,int(q-i0)] for n,q in EX[key] if q>k and q<=end],'w':others(key,m,day),'s':{'15':pack(w,900),'60':pack(h(H1[key]),3600),'240':pack(h(H4[key]),14400),'1440':pack(h(D1[key]),86400)}}
# Candle that holds each release, per market.
EX={k:[(n,int(v[1].index.get_indexer([e.tz_convert(v[3]).tz_localize(None).floor('15min')])[0])) for n,e in EV] for k,v in M.items()}
for f in os.listdir(out): os.remove(os.path.join(out,f))
tot=[]; NF={}; first={}
for key in [k for k in M if k!='GOLD16']+['GOLD16']:                 # gold: the 2026 files come first
    m,d,_,_,_,a,z,(h0,h1),_,n,far=M[key]; ix=d.index; ok=(ix>=a)&(ix<z)&(ix.hour>=h0)&(ix.hour<h1)&~((ix.month==12)&(ix.day>21))&~((ix.month==1)&(ix.day<4))
    if m!='BTC': ok&=ix.dayofweek<4
    best=[]
    for _ in range(1 if far>1.5 else 12):                            # short files: several draws, keep the fullest one
        C=list(ix[ok]); random.shuffle(C); got=[]; news=0; fd=pd.Timedelta(days=far); top=round(n*.25)
        for t in C:
            if len(got)==n: break
            if any(abs(t-g[0])<fd for g in got): continue
            k=ix.get_loc(t); e=any(q>k and q<=k+NEXT for _,q in EX[key])
            if e and news>=top or not e and far>1.5 and len(got)-news>=n-top: continue
            x=make(key,t)
            if not x: continue
            news+=e; got.append((t,x))
        if len(got)>len(best): best=got
        if len(best)==n: break
    best=sorted(best,key=lambda g:g[0])[:len(best)//10*10]; i=NF.get(m,0)
    for j in range(0,len(best),10):
        s=json.dumps([x for _,x in best[j:j+10]],separators=(',',':')); open(f'{out}/{m}-{i:02d}.json','w').write(s); tot.append(len(gzip.compress(s.encode()))); i+=1
    NF[m]=i; print(key,'asked',n,'kept',len(best),'with a release',sum(any(q<=x['k']+NEXT for _,q in x['v']) for _,x in best),best[0][0].date(),best[-1][0].date())
print(len(tot),'files, gzip average',sum(tot)//len(tot))
# What each market is like, measured on the same candles.
# More releases, only for the size of their candle. Weekly and ISM dates follow the usual rule (weeks with a US holiday are left out); ECB and Bank of England dates are the published ones
# (ecb.europa.eu/press/govcdec/mopo, bankofengland.co.uk/news; the November 2018 date changed after publication and is left out).
from pandas.tseries.holiday import USFederalHolidayCalendar
HOL=set(USFederalHolidayCalendar().holidays('2016','2027').date); ALL=pd.date_range('2016-01-01','2026-12-20')
ECB='2017-01-19 03-09 04-27 06-08 07-20 09-07 10-26 12-14|2018-01-25 03-08 04-26 06-14 07-26 09-13 10-25 12-13|2019-01-24 03-07 04-10 06-06 07-25 09-12 10-24 12-12|2026-02-05 03-19 04-30 06-11 07-23 09-10'
BOE='2017-02-02 03-16 05-11 06-15 08-03 09-14 11-02 12-14|2018-02-08 03-22 05-10 06-21 08-02 09-13 12-20|2019-02-07 03-21 05-02 06-20 08-01 09-19 11-07 12-19|2020-01-30 03-26 05-07 06-18 08-06 09-17 11-05 12-17'
at=lambda d,h,z=NY:pd.Timestamp(f'{d} {h}',tz=z); quiet=lambda d,n:not any((d-pd.Timedelta(days=i)).date() in HOL for i in range(n))
def nth(n):
    o=[]
    for m in pd.date_range('2016-01-01','2026-12-01',freq='MS'):
        b=[x for x in pd.date_range(m,m+pd.Timedelta(days=9)) if x.dayofweek<5 and x.date() not in HOL]; o.append(b[n-1].date())
    return o
EV2={'nfp':[e for k,e in EV if k=='nfp'],'cpi':[e for k,e in EV if k=='cpi'],'fomc':[e for k,e in EV if k=='fomc'],'ppi':[at(d,'08:30') for d in past['ppi']],
 'claims':[at(d.date(),'08:30') for d in ALL if d.dayofweek==3 and quiet(d,4)],'eia':[at(d.date(),'10:30') for d in ALL if d.dayofweek==2 and quiet(d,3)],'ism':[at(d,'10:00') for d in nth(1)],'isms':[at(d,'10:00') for d in nth(3)],
 'ecb':[at(d,'14:15' if d>'2022-07' else '13:45',ZoneInfo('Europe/Berlin')) for d in days(ECB)],'boe':[at(d,'12:00',ZoneInfo('Europe/London')) for d in days(BOE)]}
def like(key):
    m,d,dec,tz=M[key][:4]; keep=(d.index>='2016')&(d.index<'2021') if d.index[0].year<2016 else d.index>='2026'; p0=int(np.argmax(keep)); d=d[keep]; ny=pd.DatetimeIndex(d.index).tz_localize(tz,ambiguous='NaT',nonexistent='NaT').tz_convert(NY); r=(d.high-d.low)/d.open*100; g=r.groupby(ny.hour).agg(['median','size']); full=g['size'].max(); H=[round(float(g['median'][h])*1e3) if h in g.index and g['size'][h]>full*.3 else 0 for h in range(24)]
    D=d.resample('1D').agg(AG).dropna(); D=D[d.close.resample('1D').size().reindex(D.index)>=60]
    X={}; pos={k:[q for q in d.index.get_indexer([e.tz_convert(tz).tz_localize(None).floor('15min') for e in v]) if q>=0] for k,v in EV2.items()}; busy=set(q for v in pos.values() for q in v)
    for n,v in pos.items():                                          # an ordinary candle: same time of day, no release known at that minute
        w=[]
        for q in v:
            if n in('claims','eia') and any(q in pos[o] for o in pos if o!=n): continue
            w.append(q)
        if len(w)<4: continue
        t=set((ny[q].hour,ny[q].minute) for q in w); base=r[[(a,b) in t and i not in busy for i,(a,b) in enumerate(zip(ny.hour,ny.minute))]].median(); X[n]=[round(float(np.median([r.iloc[q]/base for q in w])),1),len(w)]
    A=D.iloc[:-1]; B=D.iloc[1:]; near=(B.index-A.index)<=pd.Timedelta('4D'); hi=(B.high.to_numpy()>A.high.to_numpy())&near; lo=(B.low.to_numpy()<A.low.to_numpy())&near; bh=hi&(B.close.to_numpy()<=A.high.to_numpy()); bl=lo&(B.close.to_numpy()>=A.low.to_numpy())
    return {'f':NF[m],'d':dec,'h':H,'r':round(float(((D.high-D.low)/D.open*100).median()),2),'c':round(float((d.high-d.low).median()/10**dec),dec),'e':[X.get(n,[0,0]) for n in('nfp','cpi','fomc')],'x':X,'p':[round(100*float((hi|lo)[near].mean())),round(100*float((bh.sum()+bl.sum())/(hi.sum()+lo.sum()))),int(near.sum())],'a':str(D.index[0].date()),'b':str(D.index[-1].date())}
L={k:like(k) for k in('EURUSD','GBPUSD','USDJPY','GBPJPY','AUDUSD','USDCAD','GOLD','WTI','NDX','SPX','DJI','DAX','BTC')}
open(os.path.join(out,'../markets.json'),'w').write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in L.items())+'\n}\n')
for k,v in L.items(): print(k,v)
# ----- eight trade ideas: how often they paid on the whole history, and charts to try them on -----
SCAN={}; P0={}
for key,(m,d,dec,tz,_,a,z,(h0,h1),night,_,_) in M.items():
    ix=d.index; n=len(ix); ny=[-1 if t!=t else int(t) for t in ix.tz_localize(tz,ambiguous='NaT',nonexistent='NaT').tz_convert(NY).hour]
    ok=(ix>=a)&(ix<z)&(ix.hour>=h0)&(ix.hour<h1)&~((ix.month==12)&(ix.day>21))&~((ix.month==1)&(ix.day<4))
    if m!='BTC': ok&=ix.dayofweek<4
    cs=np.concatenate([[0],np.cumsum(np.append((ix[1:]-ix[:-1])>pd.Timedelta(night),0))]); room=[int(i+NEXT<n and cs[i+NEXT]==cs[i]) for i in range(n)]
    p=int(np.argmax(ix>=T_(a)-pd.Timedelta('150D'))); P0[key]=p; SCAN[key]={k:v[p:] for k,v in dict(T=[ep(t) for t in ix],o=d.to_numpy().tolist(),ny=ny,ok=[int(x) for x in ok],room=room).items()}
with tempfile.TemporaryDirectory() as tmp:
    json.dump(SCAN,open(tmp+'/i.json','w')); subprocess.run(['node',os.path.join(out,'../setups.mjs'),tmp+'/i.json',tmp+'/o.json'],check=True); HIT=json.load(open(tmp+'/o.json'))
# Ordinary spread of a market, in the units of its file: published averages of a standard account, commission included, read on 27 December 2026.
# pepperstone.com (August 2026; Dow Jones: page read the same day, no month given), ic.com for GBP/JPY.
SPREAD=dict(EURUSD=11,GBPUSD=13,USDJPY=13,GBPJPY=18,AUDUSD=11,USDCAD=12,GOLD=23,WTI=5.5,NDX=12,SPX=50,DJI=25,DAX=13,BTC=201)
cost=lambda m,q:SPREAD[m]/max(q,1)
CASE=[]                                                              # one case of an idea at a time on a market: the previous one is over (80 candles)
for key,v in HIT.items():
    last={}
    for i,k,d,r,w,q,g in v['hits']:
        if i-last.get(k,-999)>=NEXT: last[k]=i; CASE.append((k,key,M[key][0],M[key][1].index[P0[key]+i],d,r-cost(M[key][0],g),w,q,g))
avg=lambda v:round(float(np.mean(v)),3) if len(v) else 0
base=np.array([b for v in HIT.values() for b in v['base']]); SU={'_':{'r':round(float(base[:,:2].mean()),3),'c':avg([cost(c[2],c[8]) for c in CASE]),'t':round(100*float(base[:,2].sum())/len(base)/2,1),'n':len(CASE),'a':str(min(c[3] for c in CASE).date()),'b':str(max(c[3] for c in CASE).date())}}
# Trades of the same day on several markets are not independent: how much wider the real margin is than the simple one, grouping by day.
def wide(C):
    r=np.array([c[5] for c in C]); r=r-r.mean(); g={}
    for c,x in zip(C,r): g[c[3].date()]=g.get(c[3].date(),0)+x
    return float((sum(v*v for v in g.values())/(r*r).sum())**.5)
WIDE={'_':round(wide(CASE),3)}
for k in('trd','ob','fvg','brk','liq','asb','chh','rev'):
    C=[c for c in CASE if c[0]==k]; WIDE[k]=round(max(1,wide(C)),3); R=np.array([c[5] for c in C]); mid=sorted(c[3] for c in C)[len(C)//2]; mk={}
    for c in C: mk.setdefault(c[2],[]).append(c[5])
    SU[k]={'f':0,'n':len(C),'r':avg(R),'c':avg([cost(c[2],c[8]) for c in C]),'e':round(1.96*float(R.std(ddof=1))/len(R)**.5*WIDE[k],3),'t':round(100*avg([c[6] for c in C]),1),'h':[avg([c[5] for c in C if c[3]<mid]),avg([c[5] for c in C if c[3]>=mid])],'m':{x:[len(mk[x]),avg(mk[x])] for x in('EURUSD','GBPUSD','USDJPY','GBPJPY','AUDUSD','USDCAD','GOLD','WTI','NDX','SPX','DJI','DAX','BTC') if x in mk}}
    # Charts: drawn at random, up to eight a market, one a week at most; within a market they keep the order of time.
    pool={}; random.shuffle(C)
    for _,key,m,t,d,_,_,_,g in C:
        G=pool.setdefault(m,[])
        if len(G)>=8 or any(abs(t-y[0])<pd.Timedelta(days=7 if t.year<2026 else 1.1) for y in G): continue
        x=make(key,t)
        if x: x['g']=[d,g]; G.append((t,x))
    for G in pool.values(): G.sort(key=lambda y:-y[0].timestamp())
    seq=[]
    while any(pool.values()):
        m=random.choice([m for m in pool for _ in pool[m]]); seq.append(pool[m].pop()[1])
    SU[k]['f']=min(8,len(seq)//10)
    for j in range(SU[k]['f']): open(f'{out}/{k}-{j:02d}.json','w').write(json.dumps(seq[j*10:j*10+10],separators=(',',':')))
    print(k,{q:SU[k][q] for q in('f','n','r','e','t','h')})
open(os.path.join(out,'../setups.json'),'w').write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in SU.items())+'\n}\n')
# ----- every case, for "Build your own idea" (tools/cases.json): one text a column and a market, one sign a value -----
AB=[chr(i) for i in range(35,126) if chr(i)!='\\'][:90]; IDS=('trd','ob','fvg','brk','liq','asb','chh','rev'); OUT={}
sg=lambda v:AB[min(89,max(0,int(round(v))))]; tr3=lambda v:1+int(np.sign(v or 0))
for m in('EURUSD','GBPUSD','USDJPY','GBPJPY','AUDUSD','USDCAD','GOLD','WTI','NDX','SPX','DJI','DAX','BTC'):
    rows=[r for k in(['GOLD16','GOLD'] if m=='GOLD' else [m]) for r in HIT[k]['all']]
    col=[[min(r[0],89) for r in rows],[r[1]*2+(r[2]>0) for r in rows],[tr3(r[3])*3+tr3(r[4]) for r in rows],[r[5]&15 for r in rows],[r[5]>>4 for r in rows],[r[6] for r in rows],[np.log(min(max(cost(m,r[7]),.002),1)/.002)/np.log(500)*89 for r in rows]]+[[(r[j]+1.2)/.05 for r in rows] for j in range(8,14)]
    OUT[m]=[''.join(map(sg,c)) for c in col]; print(m,len(rows),'cases, spread',round(float(np.mean([cost(m,r[7]) for r in rows])),3),'of the risk; R',[round(float(np.mean([r[j] for r in rows])),3) for j in range(8,14)],'gaps under -1.2:',sum(r[8]<-1.2 for r in rows))
open(os.path.join(out,'../cases.json'),'w').write(json.dumps({'i':IDS,'w':WIDE,'s':{k:v/10**MK for k,v in SPREAD.items() for MK in[next(q[2] for q in M.values() if q[0]==k)]},'m':OUT},separators=(',',':')))
