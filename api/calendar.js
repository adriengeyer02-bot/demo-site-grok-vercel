// MacroLink releases. Dates are the official ones kept in api/_baseline.json (reviewed once a year), so the countdown needs
// no server. This function only adds these, at most a few times a day thanks to the CDN cache:
// - the latest payrolls, CPI, PPI and job openings from the US Bureau of Labor Statistics (public data, no key);
// - central bank rates from the BIS, euro area inflation from Eurostat, UK inflation from the ONS (free, source quoted);
// - prop firm news windows read from PropRadar.
const baseline = require('./_baseline.json');
const PROPRADAR = 'https://www.propradar.tech/api/news-windows';
const BLS = 'https://api.bls.gov/publicAPI/v1/timeseries/data/';
const SERIES = [
  { k: 'nfp', id: 'CES0000000001', calc: 'diff' }, // payroll change, thousands
  { k: 'cpi', id: 'CUUR0000SA0', calc: 'yoy' },    // CPI-U, 12-month change
  { k: 'ppi', id: 'WPSFD4', calc: 'mom' },         // PPI final demand, monthly change
  { k: 'jolts', id: 'JTS000000000000000JOL', calc: 'count' }, // job openings, thousands
];

async function getJson(url, opt = {}, ms = 6000, as = 'json') {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { ...opt, signal: c.signal }); if (!r.ok) throw new Error(url + ' ' + r.status); return await r[as](); } finally { clearTimeout(t); }
}

// obs: newest first, [{ date: 'YYYY-MM-01', v }]
function figure(obs, calc) {
  const [last, prev] = obs; if (!last || !prev) return null;
  if (calc === 'count') return last.v;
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

// Central bank rates. The BIS records a rate from the day it applies, up to a week after the decision (ECB), so an observation
// only vouches for decisions taken at least seven days before it.
const BIS = 'https://stats.bis.org/api/v2/data/dataflow/BIS/WS_CBPOL/1.0/D.US+XM+GB+JP+CA+AU+NZ+CH?lastNObservations=1&format=csv';
const BANK = { US: 'fomc', XM: 'ecb', GB: 'boe', JP: 'boj', CA: 'boc', AU: 'rba', NZ: 'rbnz', CH: 'snb' };
function csvRows(text) {
  const rows = [[]]; let cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += c; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { rows[rows.length - 1].push(cell); cell = ''; }
    else if (c === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows[rows.length - 1].push(cell);
  return rows.filter((r) => r.length > 1);
}
function ratesFrom(text) {
  const [head, ...rows] = csvRows(text), at = (n) => head.findIndex((h) => h.replace(/^\uFEFF/, '').split(':')[0] === n), a = at('REF_AREA'), d = at('TIME_PERIOD'), v = at('OBS_VALUE');
  if (a < 0 || d < 0 || v < 0) throw new Error('bis layout');
  return rows.map((r) => {
    const k = BANK[r[a].split(':')[0]], value = Number(r[v]);
    if (!k || r[v] === '' || !Number.isFinite(value) || value < -2 || value > 25 || !/^\d{4}-\d\d-\d\d$/.test(r[d])) return null;
    return { k, url: 'https://data.bis.org/topics/CBPOL', calc: 'rate', value, period: r[d], seen: new Date(Date.parse(r[d]) - 7 * 864e5).toISOString() };
  }).filter(Boolean);
}
const HICP = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_minr?format=JSON&geo=EA&coicop18=TOTAL&unit=RCH_A&lastTimePeriod=2';
function hicpFrom(j) {
  const [p, i] = Object.entries(j.dimension.time.category.index).sort((a, b) => b[0].localeCompare(a[0])).find((x) => Number.isFinite(j.value[x[1]])), t = Date.parse(j.updated);
  if (!/^\d{4}-\d\d$/.test(p) || !t) throw new Error('eurostat layout');
  return [{ k: 'hicp', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table', calc: 'yoy', value: j.value[i], period: p + '-01', seen: new Date(t).toISOString() }];
}
const ONS = 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23';
function ukFrom(j) {
  const m = j.months[j.months.length - 1], value = Number(m.value), n = new Date(m.month + ' 1, ' + m.year + ' 12:00 UTC').getUTCMonth() + 1, t = Date.parse(m.updateDate);
  if (!m.value || !Number.isFinite(value) || !n || !t) throw new Error('ons layout');
  return [{ k: 'ukcpi', url: ONS, calc: 'yoy', value, period: m.year + '-' + String(n).padStart(2, '0') + '-01', seen: new Date(t + 12 * 36e5).toISOString() }];
}
// Between the figure kept by hand and the one read online, the one that covers the most recent release wins.
function merge(base, read) {
  const by = new Map(base.map((x) => [x.k, x]));
  for (const x of read) { const b = by.get(x.k); if (!b || (Date.parse(x.seen) >= Date.parse(b.seen) && x.period >= b.period)) by.set(x.k, b && b.calc === 'rate' && b.value === x.value ? { ...x, period: b.period } : x); }
  return [...by.values()];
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
  const seen = new Date().toISOString(), status = { bls: 'ok', propradar: 'ok', bis: 'ok', eurostat: 'ok', ons: 'ok' };
  const read = (name, url, use, as) => getJson(url, {}, 6000, as).then(use).catch(() => { status[name] = 'error'; return []; });
  const [bls, pr, ...more] = await Promise.all([
    blsLatest(seen).catch(() => { status.bls = 'error'; return []; }),
    getJson(PROPRADAR).then((j) => { if (!Array.isArray(j.windows) || !j.windows.length) throw new Error('empty'); return j; }).catch(() => { status.propradar = 'error'; return null; }),
    read('bis', BIS, ratesFrom, 'text'), read('eurostat', HICP, hicpFrom), read('ons', ONS + '/data', ukFrom),
  ]);
  const body = {
    generated: seen, checked: baseline.checked, status, events: baseline.events,
    latest: merge(baseline.latest, [...bls, ...more.flat()]),
    firms: pr ? firmsFrom(pr) : baseline.firms, sources: baseline.sources, cur: baseline.cur,
  };
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=' + (status.bls === 'ok' && status.propradar === 'ok' ? cacheSeconds(Date.now(), baseline.events) : 3600) + ', stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(JSON.stringify(body));
};
module.exports.figure = figure;
module.exports.cacheSeconds = cacheSeconds;
Object.assign(module.exports, { ratesFrom, hicpFrom, ukFrom, merge });
