// Fresh correlations without a redeploy: public daily closes are read and recomputed at most twice a day (CDN cache),
// so visits cost nothing extra. If a source is down the page keeps the copy embedded in index.html.
const { compute, FRED, CRYPTO, iso, DAY } = require('./_engine.js');
const H = { 'User-Agent': 'MacroLink (macrolink.space)' };
async function get(url, ms = 9000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: H }); if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status); return await r.text(); } finally { clearTimeout(t); }
}
async function fred(ids, from) {
  const t = await get('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + ids.join(',') + '&cosd=' + from), [h, ...rows] = t.trim().split(/\r?\n/).map((l) => l.split(',')), out = {};
  if (!/date/i.test(h[0])) throw new Error('fred format');
  h.slice(1).forEach((k, i) => { out[k] = {}; for (const r of rows) if (r[0] >= from && r[i + 1] && r[i + 1] !== '.') out[k][r[0]] = Number(r[i + 1]); });
  return out;
}
async function ecb(from) {
  const t = await get('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml', 15000), out = {};
  for (const m of t.matchAll(/<Cube time=["'](\d{4}-\d\d-\d\d)["']>(.*?)<\/Cube>\s*(?=<Cube time|<\/Cube>)/gs)) if (m[1] >= from) out[m[1]] = Object.fromEntries([...m[2].matchAll(/currency=["'](\w+)["'] rate=["']([\d.]+)["']/g)].map((x) => [x[1], Number(x[2])]));
  if (Object.keys(out).length < 900) throw new Error('ecb format');
  return out;
}
async function bitstamp(c, from) {
  const u = 'https://www.bitstamp.net/api/v2/ohlc/' + c.toLowerCase() + 'usd/?step=86400&limit=1000', out = {};
  const pages = await Promise.all([get(u), get(u + '&start=' + Date.parse(from) / 1000)]);
  const today = iso(Date.now());
  for (const p of pages) for (const x of JSON.parse(p).data.ohlc) { const d = iso(x.timestamp * 1000); if (d < today) out[d] = Number(x.close); }
  return out;
}
async function gold() {
  const j = JSON.parse(await get('https://api.kraken.com/0/public/OHLC?pair=PAXGUSD&interval=1440')), k = Object.keys(j.result).find((x) => x !== 'last'), today = iso(Date.now());
  return Object.fromEntries(j.result[k].map((x) => [iso(x[0] * 1000), Number(x[4])]).filter(([d]) => d < today));
}
async function load() {
  const from = iso(Date.now() - 1850 * DAY), codes = Object.values(FRED).map((x) => x[0]);
  // FRED answers one CSV per publication type; mixing them returns a zip file.
  const close = codes.filter((c) => /^(SP500|NASDAQ|DJIA|NIKKEI|.*CLS$|BAML)/.test(c)), other = codes.filter((c) => !close.includes(c));
  const [e, f1, f2, g, ...cr] = await Promise.all([ecb(from), fred(close, from), fred(other, from), gold(), ...CRYPTO.map((c) => bitstamp(c, from))]);
  return { ecb: e, fred: { ...f1, ...f2 }, gold: g, crypto: Object.fromEntries(CRYPTO.map((c, i) => [c, cr[i]])) };
}
module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const out = compute(await load());
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=43200, stale-while-revalidate=86400');
    res.status(200).send(JSON.stringify(out));
  } catch (err) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    res.status(200).send(JSON.stringify({ error: String(err.message || err).slice(0, 120) }));
  }
};
module.exports.load = load;
