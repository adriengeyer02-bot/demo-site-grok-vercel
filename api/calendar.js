// MacroLink releases. Dates are the official ones kept in api/_baseline.json (reviewed once a year), so the countdown needs
// no server. This function only adds two things, at most a few times a day thanks to the CDN cache:
// - the latest payrolls, CPI and PPI from the US Bureau of Labor Statistics (public data, no key);
// - prop firm news windows read from PropRadar.
const baseline = require('./_baseline.json');
const PROPRADAR = 'https://www.propradar.tech/api/news-windows';
const BLS = 'https://api.bls.gov/publicAPI/v1/timeseries/data/';
const SERIES = [
  { k: 'nfp', id: 'CES0000000001', calc: 'diff' }, // payroll change, thousands
  { k: 'cpi', id: 'CUUR0000SA0', calc: 'yoy' },    // CPI-U, 12-month change
  { k: 'ppi', id: 'WPSFD4', calc: 'mom' },         // PPI final demand, monthly change
];

async function getJson(url, opt = {}, ms = 6000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { ...opt, signal: c.signal }); if (!r.ok) throw new Error(url + ' ' + r.status); return await r.json(); } finally { clearTimeout(t); }
}

// obs: newest first, [{ date: 'YYYY-MM-01', v }]
function figure(obs, calc) {
  const [last, prev] = obs; if (!last || !prev) return null;
  if (calc === 'diff') return last.v - prev.v;
  if (calc === 'mom') return (last.v / prev.v - 1) * 100;
  const year = obs.find((o) => o.date === Number(last.date.slice(0, 4)) - 1 + last.date.slice(4));
  return year ? (last.v / year.v - 1) * 100 : null;
}

async function blsLatest(seen) {
  const y = Number(seen.slice(0, 4)), j = await getJson(BLS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seriesid: SERIES.map((s) => s.id), startyear: String(y - 2), endyear: String(y) }) });
  if (j.status !== 'REQUEST_SUCCEEDED') throw new Error('bls ' + j.status);
  return SERIES.map((s) => {
    const raw = (j.Results.series.find((x) => x.seriesID === s.id) || {}).data || [];
    const obs = raw.filter((x) => /^M(0[1-9]|1[0-2])$/.test(x.period) && Number.isFinite(Number(x.value)) && x.value !== '').map((x) => ({ date: x.year + '-' + x.period.slice(1) + '-01', v: Number(x.value) })).sort((a, b) => b.date.localeCompare(a.date));
    const v = figure(obs, s.calc);
    return v == null ? null : { k: s.k, url: 'https://data.bls.gov/timeseries/' + s.id, calc: s.calc, value: Math.round(v * 100) / 100, period: obs[0].date, seen };
  }).filter(Boolean);
}

const firmsFrom = (pr) => pr.windows.map((w) => {
  const f = { s: w.slug, n: w.name, p: w.programme, b: w.minutesBefore, a: w.minutesAfter, x: w.effect, g: w.stage, u: w.source };
  if (w.eventsOnly) f.e = w.eventsOnly;
  if (w.flag) f.f = w.flag;
  if (w.review) f.r = 1;
  return f;
});

// Twelve hours, or until half an hour after the next figure we can read, whichever comes first.
function cacheSeconds(now, events) {
  const next = events.filter((e) => e.t && SERIES.some((s) => s.k === e.k)).map((e) => (Date.parse(e.t) - now) / 1000 + 1800).filter((s) => s > 0).sort((a, b) => a - b)[0] || Infinity;
  return Math.round(Math.max(600, Math.min(43200, next)));
}

module.exports = async function handler(req, res) {
  const seen = new Date().toISOString(), status = { bls: 'ok', propradar: 'ok' };
  const [bls, pr] = await Promise.all([
    blsLatest(seen).catch(() => { status.bls = 'error'; return []; }),
    getJson(PROPRADAR).then((j) => { if (!Array.isArray(j.windows) || !j.windows.length) throw new Error('empty'); return j; }).catch(() => { status.propradar = 'error'; return null; }),
  ]);
  const body = {
    generated: seen, checked: baseline.checked, status, events: baseline.events,
    latest: [...bls, ...baseline.latest.filter((x) => !bls.some((y) => y.k === x.k))],
    firms: pr ? firmsFrom(pr) : baseline.firms, sources: baseline.sources, cur: baseline.cur,
  };
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=' + (status.bls === 'ok' && status.propradar === 'ok' ? cacheSeconds(Date.now(), baseline.events) : 3600) + ', stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(JSON.stringify(body));
};
module.exports.figure = figure;
module.exports.cacheSeconds = cacheSeconds;
