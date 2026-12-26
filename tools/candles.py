"""USD/JPY is left out: too few trades on Kraken.
Kraken public OHLC -> tools/candles.json. Closed candles only. python3 -I candles.py <out> <raw files saved from the public endpoint...>"""
import json,re,sys
NAME={'EURUSD':'EURUSD','PAXGUSD':'GOLD','GBPUSD':'GBPUSD','XBTUSD':'BTC','ETHUSD':'ETH'}
DEC={'EURUSD':5,'GBPUSD':5,'GOLD':2,'BTC':1,'ETH':2}
def weekend(t,n):
    w=(t-4*86400)%604800                            # seconds since Monday 00:00 UTC; same rule in game.js
    return w>=4*86400+79200 and w+n<=6*86400+79200
out=[]
for f in sys.argv[2:]:
    j=json.load(open(f)); u=j['metadata'].get('url') or j['metadata'].get('sourceURL') or ''; raw=re.sub(r'<[^>]+>','',j['rawHtml']); d=json.loads(raw)
    assert not d['error'],d['error']
    pair,step=re.search(r'pair=(\w+)&(?:amp;)?interval=(\d+)',json.dumps(j['metadata'])).groups(); step=int(step); m=NAME[pair]; k=10**DEC[m]
    rows=next(v for q,v in d['result'].items() if q!='last'); last=d['result']['last']
    rows=[r for r in rows if r[0]<=last]            # the running candle is not closed
    t0=rows[0][0]; assert all(r[0]==t0+i*step*60 for i,r in enumerate(rows)),m
    if m not in('BTC','ETH'):                       # currencies and gold: Kraken stays open at the weekend, but almost nobody trades
        rows=[r for r in rows if not weekend(r[0],step*60)]
    I=lambda x:round(float(x)*k); c=[]; p=I(rows[0][1]); first=p; z=0
    for r in rows:
        o,h,l,q=map(I,r[1:5]); assert h>=max(o,q) and l<=min(o,q); c+= [o-p,q-o,h-max(o,q),min(o,q)-l]; p=q; z+= r[7]==0
    out.append({'m':m,'s':step,'t':t0,'d':DEC[m],'p':first,'c':c}); print(m,step,len(rows),'empty',z,rows[0][1],rows[-1][4])
out.sort(key=lambda x:(x['s'],x['m'])); s=json.dumps(out,separators=(',',':')); open(sys.argv[1],'w').write(s); print(len(s))
