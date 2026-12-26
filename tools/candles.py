"""Builds the situations of the trading game: tools/candles/NN.json, ten situations a file.
Sources (15-minute and 1-minute candles, saved by hand, never read by the site):
  EURUSD, GBPUSD, USDJPY, XAUUSD  github.com/ejtraderLabs/historical-data   Apache-2.0   broker clock = Eastern European Time (checked on Friday closes)
  BTC from 7 January 2025         github.com/ff137/bitstamp-btcusd-minute-data  data/updates, CC BY 4.0   UTC
Every time frame is added up from the same 15-minute candles. A situation is chosen only on what is known at the decision (hour, calendar, clean data), never on what follows.
Run: python3 -I tools/candles.py <folder with EURUSD.csv, GBPUSD.csv, USDJPY.csv, XAUUSD.csv, btc2.csv>"""
import json,os,random,sys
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
AG={'open':'first','high':'max','low':'min','close':'last'}
M={}
for s,m,dec,f in(('EURUSD','EURUSD',5,1),('GBPUSD','GBPUSD',5,1),('USDJPY','USDJPY',3,1),('XAUUSD','GOLD',2,1)):
    d=pd.read_csv(f'{src}/{s}.csv',parse_dates=['Date'],index_col='Date')[list(AG)].astype(float).round().astype(int); M[m]=(d,dec,ZoneInfo('Europe/Helsinki'))
b=pd.read_csv(f'{src}/btc2.csv'); b=b[b.timestamp>1736208000]; b.index=pd.to_datetime(b.timestamp,unit='s'); b=(b[list(AG)]*10).round().astype(int).resample('15min').agg(AG).dropna().astype(int); M['BTC']=(b,1,ZoneInfo('UTC'))
# What each market shows on screen: decimals kept.
DEC={'EURUSD':5,'GBPUSD':5,'USDJPY':3,'GOLD':2,'BTC':1}
Q=pd.Timedelta('15min'); D1={m:v[0].resample('1D').agg(AG).dropna().astype(int) for m,v in M.items()}; H1={m:v[0].resample('1h').agg(AG).dropna().astype(int) for m,v in M.items()}; H4={m:v[0].resample('4h').agg(AG).dropna().astype(int) for m,v in M.items()}
ep=lambda t:int(pd.Timestamp(t).timestamp())                       # broker clock written as if it were UTC
def pack(d,step):
    t=[ep(x) for x in d.index]; j=[[i,(t[i]-t[i-1])//step-1] for i in range(1,len(t)) if t[i]-t[i-1]!=step]; p=int(d.open.iloc[0]); q=p; c=[]
    for o,h,l,z in d.to_numpy().tolist():
        assert h>=max(o,z) and l<=min(o,z); c+=[o-q,z-o,h-max(o,z),min(o,z)-l]; q=z
    return [t[0],p,j,c]
def make(m,t):
    d,dec,tz=M[m]; ix=d.index; k=ix.get_indexer([t])[0]
    if k<0: return None
    day=t.normalize(); prev=D1[m].index[D1[m].index<day]
    if len(prev)<HIST+10: return None
    B=prev[-2]; i0=ix.searchsorted(B); end=k+EXTRA+NEXT
    if end>=len(ix): return None
    w=d.iloc[i0:end+1]; gap=(w.index[1:]-w.index[:-1]); post=(ix[k+1:end+1]-ix[k:end])
    if post.max()>pd.Timedelta('75min'): return None                # no weekend in the hidden part
    if (gap>pd.Timedelta('75min')).sum()>1 or gap.max()>pd.Timedelta('51h'): return None
    rng=(w.high-w.low).to_numpy(); body=(w.open-w.close).abs().to_numpy(); a=np.median(rng)
    if a<=0 or ((rng-body)>14*a).any() or (rng==0).sum()>4: return None  # lone spikes, frozen feed
    off=lambda x:pd.Timestamp(x).tz_localize(tz).utcoffset(); u=off(B)
    if off(ix[end])!=u: return None
    utc=pd.Timestamp(t).tz_localize(tz).tz_convert('UTC'); z=-utc.tz_convert(NY).utcoffset()
    ev=[[n,q] for n,q in EX[m] if q>k and q<=end]
    ev=[[n,int(q-i0)] for n,q in ev]; o=[]
    if m!='BTC':
        for r in('EURUSD','GBPUSD','USDJPY','GOLD'):
            if r!=m:
                c=D1[r].close; c=c[c.index<day]; o.append([r,round(float(100*(c.iloc[-1]/c.iloc[-6]-1)),2)])
    h=lambda X:X[X.index<B].iloc[-HIST:]
    return {'m':m,'d':DEC[m],'k':int(k-i0),'u':int(u.total_seconds()),'z':int(z.total_seconds()),'v':ev,'w':o,'s':{'15':pack(w,900),'60':pack(h(H1[m]),3600),'240':pack(h(H4[m]),14400),'1440':pack(h(D1[m]),86400)}}
# Candle that holds each release, per market.
EX={m:[(n,int(d.index.get_indexer([e.tz_convert(tz).tz_localize(None).floor('15min')])[0])) for n,e in EV] for m,(d,_,tz) in M.items()}
N={'EURUSD':54,'GOLD':66,'GBPUSD':36,'USDJPY':36,'BTC':48}; ALL=[]
for m,n in N.items():
    d,_,tz=M[m]; ix=d.index
    if m=='BTC': ok=(ix>='2026-01-01')&(ix<'2026-12-20')&(ix.hour>=7)&(ix.hour<21)
    else: ok=(ix>='2016-01-10')&(ix<'2020-12-20')&(ix.dayofweek<4)&(ix.hour>=9)&(ix.hour<19)&~((ix.month==12)&(ix.day>21))&~((ix.month==1)&(ix.day<4))
    C=list(ix[ok]); random.shuffle(C); got=[]; news=0; far=pd.Timedelta('3D' if m=='BTC' else '9D')
    for t in C:
        if len(got)==n: break
        if any(abs(t-g[0])<far for g in got): continue
        k=M[m][0].index.get_loc(t); e=any(q>k and q<=k+NEXT for _,q in EX[m])
        if e and news>=round(n*.25) or not e and len(got)-news>=n-round(n*.25): continue
        x=make(m,t)
        if not x: continue
        news+=e; got.append((t,x))
    assert len(got)==n,(m,len(got)); ALL.append([x for _,x in got]); print(m,n,'with a release',news)
P=[[] for _ in range(sum(N.values())//10)]; i=0
for L in ALL:
    for x in L: P[i%len(P)].append(x); i+=1
for f in os.listdir(out): os.remove(os.path.join(out,f))
tot=0
import gzip
for i,p in enumerate(P):
    assert len(p)==10; s=json.dumps(p,separators=(',',':')); open(f'{out}/{i:02d}.json','w').write(s); tot+=len(gzip.compress(s.encode()))
print(len(P),'files, gzip average',tot//len(P))
