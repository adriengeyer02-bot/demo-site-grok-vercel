// MacroLink engine: turns daily public closes into correlations, volatility and unusual moves.
// Shared by api/markets.js (live, once or twice a day) and tools/build-snapshot.js (embedded copy).
const DAY = 864e5;
const MAJ = ['EURUSD', 'GBPUSD', 'AUDUSD', 'NZDUSD', 'USDCAD', 'USDCHF', 'USDJPY', 'EURGBP', 'EURAUD', 'EURNZD', 'EURCAD', 'EURCHF', 'EURJPY', 'GBPAUD', 'GBPNZD', 'GBPCAD', 'GBPCHF', 'GBPJPY', 'AUDNZD', 'AUDCAD', 'AUDCHF', 'AUDJPY', 'NZDCAD', 'NZDCHF', 'NZDJPY', 'CADCHF', 'CADJPY', 'CHFJPY'];
const EXO = ['SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'TRY', 'ZAR', 'MXN', 'BRL', 'CNY', 'HKD', 'SGD', 'KRW', 'INR', 'ILS', 'THB', 'IDR', 'MYR', 'PHP', 'RON', 'ISK'];
const FX = [...MAJ, ...EXO.flatMap((c) => ['USD' + c, 'EUR' + c])];
// d = differences in points (rates, spreads); otherwise log changes.
const FRED = {
  SPX: ['SP500', 'Indices'], NDX: ['NASDAQ100', 'Indices'], DJI: ['DJIA', 'Indices'], IXIC: ['NASDAQCOM', 'Indices'], NKY: ['NIKKEI225', 'Indices'],
  US3M: ['DGS3MO', 'Rates', 'd'], US2Y: ['DGS2', 'Rates', 'd'], US5Y: ['DGS5', 'Rates', 'd'], US10Y: ['DGS10', 'Rates', 'd'], US30Y: ['DGS30', 'Rates', 'd'], TIPS10Y: ['DFII10', 'Rates', 'd'], BE10Y: ['T10YIE', 'Rates', 'd'],
  WTI: ['DCOILWTICO', 'Commodities'], BRENT: ['DCOILBRENTEU', 'Commodities'], NATGAS: ['DHHNGSP', 'Commodities'],
  'USD-BROAD': ['DTWEXBGS', 'FX'], HYSPREAD: ['BAMLH0A0HYM2', 'Credit', 'd'], IGSPREAD: ['BAMLC0A0CM', 'Credit', 'd'],
  VIX: ['VIXCLS', 'Volatility'], VXN: ['VXNCLS', 'Volatility'], RVX: ['RVXCLS', 'Volatility'], GVZ: ['GVZCLS', 'Volatility'], OVX: ['OVXCLS', 'Volatility'],
};
const CRYPTO = ['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOGE', 'LINK'];
const MONTHS = [1, 3, 6, 12, 36, 60];
const MINS = [14, 44, 90, 190, 570, 950];
const ROLL = 60; // trading days in the rolling window
const PAIRS = ['NDX BTC', 'NDX US10Y', 'EURUSD NDX', 'GOLD USD-BROAD', 'GOLD US10Y', 'SPX VIX', 'USDJPY US10Y', 'WTI USDCAD', 'BTC GOLD', 'SPX WTI', 'AUDUSD NDX', 'BTC ETH', 'NDX HYSPREAD', 'GOLD NDX', 'EURUSD GBPUSD', 'USDJPY NDX'];

const iso = (t) => new Date(t).toISOString().slice(0, 10);
const dn = (d) => Date.parse(d + 'T00:00Z') / DAY;
function monthsBack(d, m) { const x = new Date(d + 'T00:00Z'), day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() - m); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return iso(x); }

// raw = { ecb:{date:{USD:..}}, fred:{ID:{date:v}}, crypto:{BTC:{date:v}}, gold:{date:v} }
function assemble(raw) {
  const S = [];
  const ecbDays = Object.keys(raw.ecb).sort();
  for (const id of FX) {
    const a = id.slice(0, 3), b = id.slice(3), m = {};
    for (const t of ecbDays) { const r = raw.ecb[t], x = a === 'EUR' ? 1 : r[a], y = b === 'EUR' ? 1 : r[b]; if (x && y) m[t] = y / x; }
    if (Object.keys(m).length > 200) S.push({ id, c: 'FX', src: 'ECB', m });
  }
  for (const [id, [code, c, d]] of Object.entries(FRED)) if (raw.fred[code]) S.push({ id, c, src: 'FRED:' + code, d: d === 'd', m: raw.fred[code] });
  S.push({ id: 'GOLD', c: 'Commodities', src: 'Kraken:PAXG', m: raw.gold });
  for (const id of CRYPTO) if (raw.crypto[id]) S.push({ id, c: 'Crypto', src: 'Bitstamp:' + id, m: raw.crypto[id] });
  return S;
}

function pearson(x, y) {
  const n = x.length; let a = 0, b = 0, p = 0, q = 0, r = 0;
  for (let i = 0; i < n; i++) { a += x[i]; b += y[i]; } a /= n; b /= n;
  for (let i = 0; i < n; i++) { const u = x[i] - a, v = y[i] - b; p += u * v; q += u * u; r += v * v; }
  return q && r ? p / Math.sqrt(q * r) : null;
}
const step = (s, u, v) => (s.d ? v - u : Math.log(v / u));

function compute(raw, asof) {
  const S = assemble(raw);
  if (!asof) asof = [...S.filter((s) => s.c !== 'Crypto' && s.id !== 'GOLD')].map((s) => Object.keys(s.m).sort().pop()).sort().pop();
  const starts = MONTHS.map((m) => dn(monthsBack(asof, m))), end = dn(asof), base = dn(monthsBack(asof, 60)) - 10;
  const len = end - base + 1;
  for (const s of S) { s.v = new Float64Array(len).fill(NaN); for (const [d, v] of Object.entries(s.m)) { const i = dn(d) - base; if (i >= 0 && i < len && Number.isFinite(v) && (s.d || v > 0)) s.v[i] = v; } }
  const N = S.length, R = new Int16Array((N * (N + 1) / 2) * 6).fill(-32768), C = new Uint16Array(R.length);
  const cell = (a, b) => {
    const days = []; for (let i = 0; i < len; i++) if (a.v[i] === a.v[i] && b.v[i] === b.v[i]) days.push(i);
    return MONTHS.map((_, w) => {
      const from = starts[w] - base, ds = days.filter((d) => d >= from), x = [], y = []; let gap = ds.length ? Math.max(ds[0] - from, 0) : 99;
      for (let i = 1; i < ds.length; i++) { gap = Math.max(gap, ds[i] - ds[i - 1]); x.push(step(a, a.v[ds[i - 1]], a.v[ds[i]])); y.push(step(b, b.v[ds[i - 1]], b.v[ds[i]])); }
      return { n: x.length, r: x.length >= MINS[w] && gap <= 8 ? pearson(x, y) : null };
    });
  };
  for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) cell(S[i], S[j]).forEach((z, w) => { const p = (i * (i + 1) / 2 + j) * 6 + w; C[p] = z.n; if (z.r != null) R[p] = Math.round(z.r * 1e4); });
  const meta = S.map((s) => {
    const ds = []; for (let i = 0; i < len; i++) if (s.v[i] === s.v[i]) ds.push(i);
    // sd[w]: daily standard deviation in % (or points); week: move over the last 5 closes, z: that move in "normal weeks".
    const sd = MONTHS.map((_, w) => { const d = ds.filter((i) => i >= starts[w] - base), x = []; for (let i = 1; i < d.length; i++) x.push(step(s, s.v[d[i - 1]], s.v[d[i]])); if (x.length < MINS[w]) return null; const m = x.reduce((a, b) => a + b, 0) / x.length; return +(Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1)) * (s.d ? 1 : 100)).toFixed(4); });
    const L = ds.length, wk = L > 6 ? step(s, s.v[ds[L - 6]], s.v[ds[L - 1]]) : null, week = wk == null ? null : +(s.d ? wk : (Math.exp(wk) - 1) * 100).toFixed(3);
    const per = (s.c === 'Crypto' || s.id === 'GOLD') ? 5 : 5;
    return { id: s.id, c: s.c, src: s.src, d: s.d ? 1 : 0, sd, week, z: sd[3] && wk != null ? +((s.d ? wk : wk * 100) / (sd[3] * Math.sqrt(per))).toFixed(2) : null, last: iso((ds[L - 1] + base) * DAY) };
  });
  const at = (id) => S.find((s) => s.id === id), roll = {};
  for (const p of PAIRS) {
    const [a, b] = p.split(' ').map(at); if (!a || !b) continue;
    const days = []; for (let i = 0; i < len; i++) if (a.v[i] === a.v[i] && b.v[i] === b.v[i]) days.push(i);
    const x = [], y = []; for (let i = 1; i < days.length; i++) { x.push(step(a, a.v[days[i - 1]], a.v[days[i]])); y.push(step(b, b.v[days[i - 1]], b.v[days[i]])); }
    const out = []; for (let e = x.length; e >= ROLL && out.length < 104; e -= 5) out.unshift([days[e] + base, Math.round(pearson(x.slice(e - ROLL, e), y.slice(e - ROLL, e)) * 100)]);
    roll[p] = out;
  }
  const b64 = (t) => Buffer.from(t.buffer, t.byteOffset, t.byteLength).toString('base64');
  return { asof, meta, r: b64(R), n: b64(C), roll };
}
module.exports = { compute, FRED, CRYPTO, iso, DAY };
