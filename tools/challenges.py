"""Rules and prices of the challenges replayed in "Build your own idea": tools/challenges.json, taken from PropRadar's own files.
Run after every PropRadar data change, before a publication:  python3 -I tools/challenges.py ../propradar
Kept: forex and CFD programmes at $100,000 whose maximum loss is fixed, with rules and list price read on the official site.
Each line repeats the wording of PropRadar: if it changes there, the script stops and the numbers must be read again."""
import json,sys,os,re,subprocess
P=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__)); S=json.load(open(P+'/app/data/simulator-programmes.json')); 
# Published score, then the next one that a birthday brings (the ceiling rises with age): [date, score], so that the page stays right without a new publication.
L={l.split(' ')[0]:l for l in subprocess.run(['npx','tsx','scripts/check-score-ladder.ts','-v'],cwd=P,capture_output=True,text=True,check=True).stdout.split('\n')}
def score(f):
    l=L[f]; m=re.search(r'(\d{4}-\d\d-\d\d) \d+y \d+→(\d+)$',l); return [int(l.split(' ')[1]),*([m[1],int(m[2])] if m else [])]
# firm | programme | name | firm name | phases % | daily % | total % | winning days needed, smallest gain of such a day in % (days that only need a trade are left out: a tiny trade is enough) | target, daily, total as written
R='''ftmo|ftmo/ftmo-two-step-current|FTMO|2-Step|10,5|5|10|0,0|10% Phase 1; 5% Phase 2|5% daily equity limit|10% fixed from initial capital
fundednext|fundednext/fundednext-stellar-one-current|FundedNext|Stellar 1-Step|10|3|6|0,0|10% in one phase|3% per day|6% fixed below starting capital
fundednext|fundednext/fundednext-stellar-two-current|FundedNext|Stellar 2-Step|8,5|5|10|0,0|8% Phase 1, 5% Phase 2|5% per day|10% fixed below starting capital
fundednext|fundednext/fundednext-stellar-lite-current|FundedNext|Stellar Lite|8,4|4|8|0,0|8% Phase 1, 4% Phase 2|4% per day|8% fixed below starting capital
fxify|fxify/fxi-two-classic|FXIFY|Two Phase Classic|5,10|4|10|0,0|5% then 10%|4%|10% static
fxify|fxify/fxi-two-pro|FXIFY|Two Phase Pro|4,8|4|8|3,.5|4% then 8%|4%|8% static
fxify|fxify/fxi-three|FXIFY|Three Phase|5,5,5|5|5|0,0|5% in each evaluation phase|5%|5% static
city-traders-imperium|city-traders-imperium/cti-two-current|City Traders Imperium|2-Step|10,5|5|10|3,.5|10% then 5%|5% daily|10% static
atmos-funded|atmos-funded/atmos-2-step-standard|Atmos Funded|2-Step Standard|10,5|5|10|3,.5|10% in phase 1, 5% in phase 2|5%|10%, static
top-one-trader|top-one-trader/top-one-trader-2-step-pro|Top One Trader|2-Step PRO|8,5|4|9|3,.5|8% then 5%|4% of initial balance|9%
tradexprop|tradexprop/tradexprop-x-1-step|TradeXProp|X 1-Step|10|5|6|0,0|10%|5% (from the higher of end-of-day balance or equity)|6%
tradexprop|tradexprop/tradexprop-x-2-step|TradeXProp|X 2-Step|8,5|5|8|0,0|8% then 5%|5% (from the higher of end-of-day balance or equity)|8%
sfx-funded|sfx-funded/sfx-2-step|SFX Funded|2-Step|8,5|4|8|0,0|8% in phase 1, 5% in phase 2|4%|8%, static, from the initial balance'''
O=[]
for l in R.split('\n'):
    f,k,nm,pr,ph,d,t,md,a,b,c=l.split('|'); s=S[k]; q=s['terms']; assert (q['profitTarget'],q['maxDailyLoss'],q['maxDrawdown'])==(a,b,c),(k,q)
    rows=[(p['currency'],r) for p in s['prices'] for r in p['rows']]
    if '-v' in sys.argv: print(k,s['checkedOn'],rows)
    r=[(cu,x) for cu,x in rows if x.get('accountSize',x.get('size')) in(100000,'100000','$100,000','100K','$100K')]
    assert r,(k,rows)
    pick=min(r,key=lambda z:0 if 'x' in z else 1)
    cu,x=pick; v=x.get('price',x.get('fee',x.get('amount'))); assert v,(k,x)
    O.append([f,nm,pr,[float(z) if '.' in z else int(z) for z in ph.split(',')],float(d),float(t),[float(z) for z in md.split(',')],cu,v,s['checkedOn'],score(f)])
json.dump(O,open(here+'/challenges.json','w'),ensure_ascii=False,separators=(',',':')); print(*O,sep='\n')
