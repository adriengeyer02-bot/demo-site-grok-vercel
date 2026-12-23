// MacroLink "Today" data, refreshed on its own at no cost:
// - official release dates kept in api/_baseline.json (central banks, BLS, Census),
//   replaced by FRED's own upcoming dates for US data when FRED has them (catches reschedules);
// - latest published US figures from FRED's public CSV files (no key needed);
// - prop firm news windows read from PropRadar (static JSON, rebuilt on each PropRadar deploy).
// The CDN keeps the answer for 6 hours, so this function runs a few times a day at most.
const baseline = require('./_baseline.json');

const FRED = 'https://api.stlouisfed.org/fred';
const PROPRADAR = 'https://www.propradar.tech/api/news-windows';
// FRED release ids: https://fred.stlouisfed.org/releases
const RELEASES = { nfp: 50, cpi: 10, ppi: 46, retail: 9, gdp: 53, pce: 54 };
// Series behind the "latest figures" card and how each figure is computed.
const SERIES = [
  { k: 'nfp', id: 'PAYEMS', calc: 'diff' },          // payroll change, thousands
  { k: 'cpi', id: 'CPIAUCNS', calc: 'yoy' },         // CPI-U, 12-month change
  { k: 'ppi', id: 'PPIFIS', calc: 'mom' },           // PPI final demand, monthly change
  { k: 'retail', id: 'RSAFS', calc: 'mom' },         // advance retail sales, monthly change
  { k: 'gdp', id: 'A191RL1Q225SBEA', calc: 'level' },// real GDP, annualised % change
  { k: 'pce', id: 'PCEPI', calc: 'yoy' },            // PCE price index, 12-month change
];

async function getJson(url, ms = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'MacroLink (macrolink.space)' } });
    if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

// 08:30 New York time on a given day, as an ISO UTC string (handles daylight saving).
function nyEightThirty(day) {
  for (const offset of [4, 5]) {
    const d = new Date(day + 'T' + String(8 + offset).padStart(2, '0') + ':30:00Z');
    const local = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
    if (local === '08:30') return d.toISOString().slice(0, 16) + 'Z';
  }
  return null;
}

async function fredDates(key, today) {
  const out = {};
  await Promise.all(Object.entries(RELEASES).map(async ([k, id]) => {
    const j = await getJson(FRED + '/release/dates?release_id=' + id + '&api_key=' + key + '&file_type=json&include_release_dates_with_no_data=true&realtime_start=' + today + '&sort_order=asc&limit=12');
    out[k] = (j.release_dates || []).map((r) => r.date).filter((d) => d >= today);
  }));
  return out;
}

function figure(obs, calc) {
  const v = obs.filter((o) => o.value !== '.').map((o) => ({ date: o.date, v: Number(o.value) }));
  if (!v.length) return null;
  const [last, prev] = v;
  if (calc === 'level') return { value: last.v, period: last.date };
  if (calc === 'diff' && prev) return { value: last.v - prev.v, period: last.date };
  if (calc === 'mom' && prev) return { value: (last.v / prev.v - 1) * 100, period: last.date };
  if (calc === 'yoy') {
    const year = v.find((o) => o.date === String(Number(last.date.slice(0, 4)) - 1) + last.date.slice(4));
    if (year) return { value: (last.v / year.v - 1) * 100, period: last.date };
  }
  return null;
}

async function fredCsv(ids, from) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + ids.join(',') + '&cosd=' + from, { signal: ctrl.signal, headers: { 'User-Agent': 'MacroLink (macrolink.space)' } });
    if (!r.ok) throw new Error('fred csv ' + r.status);
    const [head, ...rows] = (await r.text()).trim().split(/\r?\n/).map((l) => l.split(','));
    if (!/date/i.test(head[0])) throw new Error('fred csv format');
    // newest first, like the API answer figure() expects
    return Object.fromEntries(head.slice(1).map((id, i) => [id, rows.filter((x) => x[i + 1]).map((x) => ({ date: x[0], value: x[i + 1] })).reverse()]));
  } finally { clearTimeout(timer); }
}

async function fredLatest() {
  const from = new Date(Date.now() - 500 * 864e5).toISOString().slice(0, 10);
  // Monthly and quarterly series are asked separately: mixing them returns a zip file.
  const monthly = SERIES.filter((s) => s.k !== 'gdp'), [m, q] = await Promise.all([fredCsv(monthly.map((s) => s.id), from), fredCsv(['A191RL1Q225SBEA'], from)]);
  const all = { ...m, ...q };
  return SERIES.map((s) => { const f = figure(all[s.id] || [], s.calc); return f ? { k: s.k, series: s.id, calc: s.calc, value: Math.round(f.value * 100) / 100, period: f.period } : null; }).filter(Boolean);
}

// For a US release covered by FRED, FRED's upcoming dates replace the baseline ones up to the
// last date FRED knows; the baseline still covers the months after that.
function mergeEvents(events, fred, today) {
  if (!fred) return events;
  let out = events.slice();
  for (const [k, dates] of Object.entries(fred)) {
    if (!dates.length) continue;
    const horizon = dates[dates.length - 1];
    out = out.filter((e) => !(e.k === k && e.t && e.t.slice(0, 10) >= today && e.t.slice(0, 10) <= horizon));
    for (const day of dates) {
      const t = nyEightThirty(day);
      if (t) out.push(RELEASES[k] && (k === 'gdp' || k === 'pce') ? { k, t, u: 1, src: 'fred' } : { k, t, src: 'fred' });
    }
  }
  return out.sort((a, b) => (a.t || a.day + 'T12:00Z').localeCompare(b.t || b.day + 'T12:00Z'));
}

function firmsFrom(pr) {
  return (pr.windows || []).map((w) => {
    const f = { s: w.slug, n: w.name, p: w.programme, b: w.minutesBefore, a: w.minutesAfter, x: w.effect, g: w.stage, u: w.source };
    if (w.eventsOnly) f.e = w.eventsOnly;
    if (w.flag) f.f = w.flag;
    if (w.review) f.r = 1;
    return f;
  });
}

module.exports = async function handler(req, res) {
  const today = new Date().toISOString().slice(0, 10);
  const key = process.env.FRED_API_KEY;
  const status = { fred: 'ok', dates: key ? 'fred' : 'official-list', propradar: 'ok' };
  const [dates, latest, pr] = await Promise.all([
    key ? fredDates(key, today).catch(() => null) : null,
    fredLatest().catch(() => { status.fred = 'error'; return []; }),
    getJson(PROPRADAR).catch(() => { status.propradar = 'error'; return null; }),
  ]);
  const firms = pr && Array.isArray(pr.windows) && pr.windows.length ? firmsFrom(pr) : baseline.firms;
  if (!pr) status.propradar = 'error';
  const body = {
    generated: new Date().toISOString(),
    checked: baseline.checked,
    status,
    events: mergeEvents(baseline.events, dates, today),
    latest,
    firms,
    sources: baseline.sources,
    cur: Object.assign({ gdp: 'USD', pce: 'USD' }, baseline.cur),
  };
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  // Shorter cache when a source failed, so the next try comes sooner.
  const ok = status.fred !== 'error' && status.propradar === 'ok';
  res.setHeader('Cache-Control', ok ? 'public, s-maxage=21600, stale-while-revalidate=86400' : 'public, s-maxage=900, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(JSON.stringify(body));
};

module.exports.mergeEvents = mergeEvents;
module.exports.figure = figure;
module.exports.nyEightThirty = nyEightThirty;
