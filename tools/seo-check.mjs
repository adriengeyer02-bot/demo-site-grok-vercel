#!/usr/bin/env node
/**
 * SEO checks on a compiled site: redirects, status codes, canonicals, hreflang,
 * robots, sitemap, internal links, structured data. No dependency, read-only.
 *
 *   node scripts/seo-check.mjs --base http://localhost:3200            all checks
 *   node scripts/seo-check.mjs --base ... --only redirects             redirects only
 *   node scripts/seo-check.mjs --static . --base http://localhost:4300 static site (Vercel cleanUrls)
 *   options: --out <dir>  --limit <n pages>  --concurrency <n>
 *
 * Exit code: 0 no error, 1 at least one error, 2 the check itself could not run.
 * The same file is used by the three sites. What differs between sites lives in
 * scripts/seo-check.config.json (or --config); nothing is shared at run time.
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = {};
for (let i = 2; i < process.argv.length; i += 1) if (process.argv[i].startsWith('--')) { args[process.argv[i].slice(2)] = process.argv[i + 1]?.startsWith('--') === false ? process.argv[++i] : true; }
const configPath = args.config ?? join(dirname(fileURLToPath(import.meta.url)), 'seo-check.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const { origin } = config;
const base = String(args.base ?? 'http://localhost:3000').replace(/\/$/, '');
const only = args.only ?? 'all';
const out = args.out ? resolve(args.out) : null;
const limit = Number(args.limit ?? Infinity);
const concurrency = Number(args.concurrency ?? 6);
const host = new URL(base).hostname;
if (!['localhost', '127.0.0.1'].includes(host) && limit > 60) {
  console.error('On a public host, pass --limit 60 or less: this check must stay a small sample.');
  process.exit(2);
}

const findings = [];
const add = (level, check, url, detail) => findings.push({ level, check, url, detail });

/* ---------- static server that behaves like Vercel cleanUrls ---------- */
function serveStatic(root, port) {
  const types = { '.html': 'text/html; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
  const vercel = existsSync(join(root, 'vercel.json')) ? JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) : {};
  const isFile = (path) => existsSync(path) && statSync(path).isFile();
  return new Promise((done) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url, base);
      const path = decodeURIComponent(url.pathname);
      const go = (status, location) => { res.writeHead(status, { location: location + url.search }); res.end(); };
      const rule = (vercel.redirects ?? []).find((item) => item.source === path);
      if (rule) return go(rule.permanent === false ? 307 : 308, rule.destination);
      if (path.endsWith('.html')) return go(308, path.replace(/(\/index)?\.html$/, '') || '/');
      if (path !== '/' && path.endsWith('/')) return go(308, path.replace(/\/+$/, ''));
      if (path.includes('..')) { res.writeHead(400); return res.end(); }
      const file = [join(root, path), join(root, `${path}.html`), join(root, path, 'index.html')].find(isFile);
      if (!file) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end('<title>404</title>'); }
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
      return res.end(readFileSync(file));
    }).listen(port, '127.0.0.1', () => done(server));
  });
}

/* ---------- HTTP and HTML helpers ---------- */
const local = (url) => (url.startsWith(origin) ? url.slice(origin.length) || '/' : url);
async function get(path, headers = {}) {
  const response = await fetch(base + path, { redirect: 'manual', headers: { 'user-agent': 'site-seo-check', ...headers } });
  const location = response.headers.get('location');
  return { status: response.status, location: location ? location.replace(base, '').replace(origin, '') || '/' : null, headers: response.headers, body: await response.text() };
}
async function chain(path, headers) {
  const hops = [];
  let current = path;
  for (let i = 0; i < 6; i += 1) {
    const answer = await get(current, headers);
    hops.push({ url: current, status: answer.status, location: answer.location });
    if (answer.status < 300 || answer.status >= 400 || !answer.location) return { hops, last: answer, final: current };
    if (!answer.location.startsWith('/')) return { hops, last: answer, final: answer.location };
    if (hops.some((hop) => hop.url === answer.location)) return { hops, last: answer, final: current, loop: true };
    current = answer.location;
  }
  return { hops, last: null, final: current, loop: true };
}
const decode = (text) => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)].map((m) => [m[1].toLowerCase(), decode(m[2])]));
const strip = (html) => decode(html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
function parse(html) {
  const headEnd = html.indexOf('</head>');
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => ({ ...attrs(m[0]), inHead: headEnd < 0 || m.index < headEnd }));
  const robots = [...html.matchAll(/<meta\b[^>]*name="robots"[^>]*>/g)].map((m) => attrs(m[0]).content ?? '');
  const schemas = [];
  for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { schemas.push(JSON.parse(m[1])); } catch { schemas.push({ '@type': 'INVALID_JSON' }); }
  }
  const nodes = [];
  const walk = (value) => { if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === 'object') { if (value['@type']) nodes.push(value); Object.values(value).forEach(walk); } };
  schemas.forEach(walk);
  return {
    lang: html.match(/<html\b[^>]*\blang="([^"]*)"/)?.[1] ?? '',
    title: decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').trim(),
    description: attrs(html.match(/<meta\b[^>]*name="description"[^>]*>/)?.[0] ?? '').content ?? '',
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1])),
    canonical: links.filter((l) => l.rel === 'canonical'),
    alternates: links.filter((l) => l.rel === 'alternate' && l.hreflang),
    robots,
    nodes,
    anchors: [...html.matchAll(/<a\b([^>]*)>/g)].map((m) => attrs(m[1])).filter((a) => a.href),
    text: strip(html.slice(Math.max(0, html.indexOf('<body')))),
  };
}
async function pool(items, worker) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (next < items.length) { const item = items[next]; next += 1; await worker(item); }
  }));
}
const localeOf = (path) => { const first = path.split(/[/?#]/)[1]; return config.prefixes.includes(first) ? first : config.defaultLocale; };
const familyOf = (path) => { const bare = localeOf(path) === config.defaultLocale ? path : path.slice(localeOf(path).length + 1) || '/'; return config.families.find(([pattern]) => new RegExp(pattern).test(bare))?.[1] ?? 'other'; };

/* ---------- checks ---------- */
const redirectRows = [];
async function checkRedirects() {
  for (const [source, target, note = ''] of config.redirects) {
    const query = source.includes('?') ? '' : '?utm_source=controle&utm_medium=test';
    const result = await chain(source + query);
    const [first] = result.hops;
    const want = target + query;
    const page = result.last ? parse(result.last.body) : null;
    const canonical = page?.canonical[0]?.href ?? '';
    const ok = [301, 308].includes(first.status) && first.location === want && result.hops.length === 2 && result.last?.status === 200 && !canonical.includes('utm_');
    if (!ok) add('error', 'redirect', source, `${result.hops.map((h) => `${h.status} ${h.url}`).join(' -> ')}, expected one permanent hop to ${target}`);
    redirectRows.push({ source, status: first.status, location: first.location ?? '', hops: result.hops.length - 1, finalStatus: result.last?.status ?? '', canonical, expected: target, ok, note });
  }
  for (const test of config.requests ?? []) {
    const answer = await get(test.path, test.headers);
    const page = parse(answer.body);
    const wrong = answer.status !== test.status || (test.lang && page.lang !== test.lang) || (test.location !== undefined && answer.location !== test.location);
    if (wrong) add('error', 'request', test.path, `${JSON.stringify(test.headers ?? {})} gave ${answer.status} ${answer.location ?? ''} lang=${page.lang}, expected ${test.status} ${test.location ?? ''} ${test.lang ?? ''}`);
    redirectRows.push({ source: test.path, status: answer.status, location: answer.location ?? '', hops: '', finalStatus: '', canonical: page.canonical[0]?.href ?? '', expected: `${test.status} ${test.location ?? test.lang ?? ''}`, ok: !wrong, note: test.note ?? JSON.stringify(test.headers ?? {}) });
  }
}

const pages = new Map();
const sitemap = new Map();
async function checkPages() {
  const robotsTxt = (await get('/robots.txt')).body;
  if (/disallow:\s*\/\s*$/im.test(robotsTxt.split(/\n\s*\n/).find((block) => /user-agent:\s*\*/i.test(block)) ?? '')) add('info', 'robots.txt', '/robots.txt', 'the whole site is closed to crawlers');
  for (const file of config.sitemaps) {
    const answer = await get(file);
    if (answer.status !== 200) { add('error', 'sitemap', file, `status ${answer.status}`); continue; }
    for (const block of answer.body.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = decode(block[1].match(/<loc>([^<]*)<\/loc>/)?.[1] ?? '');
      if (!loc.startsWith(`${origin}/`) && loc !== origin) add('error', 'sitemap', loc, 'outside the canonical origin');
      const path = local(loc);
      if (sitemap.has(path)) add('error', 'sitemap', path, 'listed twice');
      sitemap.set(path, { lastmod: block[1].match(/<lastmod>([^<]*)/)?.[1]?.slice(0, 10) ?? '', alternates: Object.fromEntries([...block[1].matchAll(/<xhtml:link\b[^>]*>/g)].map((m) => attrs(m[0])).map((a) => [a.hreflang, a.href])) });
    }
  }
  const today = new Date().toISOString().slice(0, 10);
  const dated = [...sitemap.values()].filter((entry) => entry.lastmod);
  if (dated.length > 20 && dated.every((entry) => entry.lastmod === today)) add('error', 'sitemap', 'lastmod', 'every page carries the date of today');

  const seeds = sitemap.size ? [...sitemap.keys()] : [];
  const queue = new Set([...seeds, ...(config.seeds ?? [])]);
  const inbound = new Map();
  const load = async (path) => {
    const answer = await get(path);
    const type = answer.headers.get('content-type') ?? '';
    const page = { path, status: answer.status, location: answer.location, xRobots: answer.headers.get('x-robots-tag') ?? '', html: type.includes('text/html'), ...(type.includes('text/html') ? parse(answer.body) : {}) };
    pages.set(path, page);
    for (const anchor of page.anchors ?? []) {
      if (anchor.target === '_blank') continue; // quoted source, not navigation
      let href = anchor.href;
      if (href.startsWith(origin)) href = local(href);
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      href = href.split('#')[0];
      if (!href || (config.ignoreLinks ?? []).some((pattern) => new RegExp(pattern).test(href))) continue;
      if (!inbound.has(href)) inbound.set(href, new Set());
      inbound.get(href).add(path);
      page.out ??= [];
      page.out.push({ href, hreflang: anchor.hreflang ?? anchor.lang ?? '' });
    }
  };
  await pool([...queue].slice(0, limit), load);
  for (let round = 0; round < 6 && Number.isFinite(limit) === false; round += 1) {
    const extra = [...inbound.keys()].filter((path) => !pages.has(path));
    if (!extra.length) break;
    await pool(extra, load);
  }

  for (const page of pages.values()) page.noindex = page.html ? /noindex/.test([...(page.robots ?? []), page.xRobots].join(' ')) : false;
  for (const page of pages.values()) {
    const { path } = page;
    const sources = [...(inbound.get(path) ?? [])];
    page.inbound = sources.length;
    if (page.status >= 300 && page.status < 400) { if (sources.length) add('error', 'internal-link', path, `link to a redirect (${page.status} -> ${page.location}) from ${sources.length} page(s), e.g. ${sources[0]}`); if (sitemap.has(path)) add('error', 'sitemap', path, `redirects to ${page.location}`); continue; }
    if (page.status !== 200) { add('error', sources.length ? 'internal-link' : 'status', path, `status ${page.status}${sources.length ? `, linked from ${sources.length} page(s), e.g. ${sources[0]}` : ''}`); continue; }
    if (!page.html) continue;
    const { noindex } = page;
    const canon = page.canonical.map((item) => item.href);
    if (canon.length !== 1) add('error', 'canonical', path, `${canon.length} canonical tags`);
    else {
      if (!page.canonical[0].inHead) add('error', 'canonical', path, 'canonical outside <head>');
      if (!canon[0].startsWith(origin)) add('error', 'canonical', path, `other origin: ${canon[0]}`);
      if (/[?#]/.test(canon[0])) add('error', 'canonical', path, `parameters in ${canon[0]}`);
      if (!noindex && !path.includes('?') && local(canon[0]) !== path) add('error', 'canonical', path, `indexable but points to ${local(canon[0])}`);
    }
    if (sitemap.has(path)) {
      if (noindex && !config.closed) add('error', 'sitemap', path, 'noindex page listed');
      if (!sources.some((source) => source !== path)) add('warning', 'orphan', path, 'in the sitemap, no internal link found');
    } else if (!noindex && !path.includes('?') && !config.closed) add('warning', 'sitemap', path, 'indexable page missing from the sitemap');
    if (!page.title) add('error', 'title', path, 'empty title');
    if (page.h1.length !== 1) add(page.h1.length ? 'warning' : 'error', 'h1', path, `${page.h1.length} h1`);
    if (page.text.length < 600 && !noindex) add('warning', 'thin', path, `${page.text.length} characters of text`);
    if (/page not found|not in the current dataset|page introuvable/i.test(`${page.title} ${page.h1.join(' ')}`)) add('error', 'soft-404', path, 'not-found text served with status 200');
    const locale = localeOf(path);
    const wantLang = config.htmlLang[locale];
    if (wantLang && page.lang !== wantLang && !(config.langExceptions ?? []).some((pattern) => new RegExp(pattern).test(path))) add('warning', 'lang', path, `html lang=${page.lang}, expected ${wantLang}`);
    const seen = new Map();
    for (const alternate of page.alternates) {
      if (seen.has(alternate.hreflang)) add('error', 'hreflang', path, `${alternate.hreflang} declared twice`);
      seen.set(alternate.hreflang, alternate.href);
      if (!alternate.href.startsWith(origin)) add('error', 'hreflang', path, `other origin ${alternate.href}`);
    }
    page.hreflang = seen;
    for (const node of page.nodes) {
      const types = [node['@type']].flat();
      if (types.includes('INVALID_JSON')) add('error', 'schema', path, 'JSON-LD that does not parse');
      if (types.includes('Product') && !node.offers && !node.review && !node.aggregateRating) add('error', 'schema', path, `Product without offers, review or rating: ${node.name}`);
      if (types.includes('AggregateRating') && !(config.allowAggregateRating ?? false)) add('error', 'schema', path, 'AggregateRating found');
      for (const key of ['url', 'item', '@id']) if (typeof node[key] === 'string' && /localhost|vercel\.app/.test(node[key])) add('error', 'schema', path, `preview or local address in JSON-LD: ${node[key]}`);
    }
    // Links that leave the language of the page while its own version exists.
    if (locale !== config.defaultLocale) for (const link of page.out ?? []) {
      if (link.hreflang || localeOf(link.href) !== config.defaultLocale || link.href.includes('?')) continue;
      const own = `/${locale}${link.href === '/' ? '' : link.href}`;
      if (pages.get(own)?.status === 200 && !pages.get(own).noindex) add('warning', 'language-link', path, `links to ${link.href} although ${own} exists`);
    }
  }
  // hreflang: every declared version must exist, be indexable and point back.
  for (const page of pages.values()) {
    if (page.status !== 200 || !page.hreflang?.size || page.noindex) continue;
    const self = [...page.hreflang].filter(([lang]) => lang !== 'x-default').map(([, href]) => local(href));
    if (!page.path.includes('?') && !self.includes(page.path)) add('error', 'hreflang', page.path, 'no self reference');
    if (!page.hreflang.has('x-default')) add('warning', 'hreflang', page.path, 'no x-default');
    for (const [lang, href] of page.hreflang) {
      const other = pages.get(local(href));
      if (!other) { if (!Number.isFinite(limit)) add('warning', 'hreflang', page.path, `${lang} ${local(href)} was not reached`); continue; }
      if (other.status !== 200 || other.noindex) { add('error', 'hreflang', page.path, `${lang} ${local(href)} is ${other.status}${other.noindex ? ' noindex' : ''}`); continue; }
      if (lang !== 'x-default' && ![...(other.hreflang ?? new Map()).values()].some((back) => local(back) === page.path)) add('error', 'hreflang', page.path, `${local(href)} does not point back`);
    }
    const listed = sitemap.get(page.path)?.alternates;
    if (listed && Object.keys(listed).length) for (const [lang, href] of page.hreflang) if (local(listed[lang] ?? '') !== local(href)) add('error', 'hreflang', page.path, `sitemap and page disagree on ${lang}: ${local(listed[lang] ?? 'absent')} / ${local(href)}`);
  }
  const titles = new Map();
  for (const page of pages.values()) if (page.status === 200 && page.html && !page.noindex && !page.path.includes('?')) { const key = page.title; titles.set(key, [...(titles.get(key) ?? []), page.path]); }
  for (const [title, paths] of titles) if (paths.length > 1) add('warning', 'duplicate-title', paths[0], `${paths.length} pages share "${title.slice(0, 80)}": ${paths.slice(1, 5).join(' ')}`);
}

const matrixRows = [];
async function checkGroups() {
  for (const group of config.groups ?? []) {
    let associations = 0;
    for (const [lang, path] of Object.entries(group.pages)) {
      const answer = await get(path);
      const page = parse(answer.body);
      const map = Object.fromEntries(page.alternates.map((item) => [item.hreflang, local(item.href)]));
      const good = Object.entries(group.pages).filter(([code, target]) => map[code] === target).length;
      associations += good;
      const issues = [];
      if (answer.status !== 200) issues.push(`status ${answer.status}`);
      if (local(page.canonical[0]?.href ?? '') !== path) issues.push(`canonical ${page.canonical[0]?.href}`);
      if (good !== Object.keys(group.pages).length) issues.push(`${good} associations`);
      if (Object.keys(map).filter((code) => code !== 'x-default').length !== Object.keys(group.pages).length) issues.push('extra or missing hreflang');
      if (map['x-default'] !== group.xDefault) issues.push(`x-default ${map['x-default']}`);
      if (/noindex/.test([...page.robots, answer.headers.get('x-robots-tag') ?? ''].join(' ')) && !config.closed) issues.push('noindex');
      if (sitemap.size && !sitemap.has(path)) issues.push('not in the sitemap');
      if (page.h1.length !== 1) issues.push(`${page.h1.length} h1`);
      if (issues.length) add('error', 'group', path, `${group.name}: ${issues.join(', ')}`);
      matrixRows.push({ group: group.name, lang, path, status: answer.status, canonical: local(page.canonical[0]?.href ?? ''), xDefault: map['x-default'] ?? '', associations: good, htmlLang: page.lang, title: page.title, h1: page.h1[0] ?? '', issues: issues.join('; ') });
    }
    console.log(`${group.name}: ${associations}/${Object.keys(group.pages).length ** 2} hreflang associations`);
  }
}

/* ---------- run ---------- */
const csv = (rows) => { if (!rows.length) return ''; const keys = Object.keys(rows[0]); const cell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }; return `${[keys, ...rows.map((row) => keys.map((key) => row[key]))].map((row) => row.map(cell).join(',')).join('\n')}\n`; };
let server;
try {
  if (args.static) server = await serveStatic(resolve(String(args.static)), Number(new URL(base).port));
  if (only !== 'pages') await checkRedirects();
  if (only !== 'redirects') { await checkPages(); await checkGroups(); }
} catch (error) {
  console.error('The check could not run:', error.message, error.cause?.message ?? '');
  process.exitCode = 2;
} finally { server?.close(); }

const count = (level) => findings.filter((item) => item.level === level).length;
if (process.exitCode !== 2) {
  const groups = {};
  for (const item of findings) { const key = `${item.level} ${item.check}`; (groups[key] ??= []).push(item); }
  for (const [key, items] of Object.entries(groups).sort()) { console.log(`\n${key}: ${items.length}`); for (const item of items.slice(0, Number(args.show ?? 8))) console.log(`  ${item.url}  ${item.detail}`); }
  console.log(`\n${config.site}: ${redirectRows.filter((row) => row.ok).length}/${redirectRows.length} redirect and request tests, ${pages.size} addresses read, ${sitemap.size} in the sitemap, ${count('error')} error(s), ${count('warning')} warning(s)`);
  if (out) {
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, `${config.site}-redirects.csv`), csv(redirectRows));
    writeFileSync(join(out, `${config.site}-groups.csv`), csv(matrixRows));
    writeFileSync(join(out, `${config.site}-findings.csv`), csv(findings));
    writeFileSync(join(out, `${config.site}-pages.csv`), csv([...pages.values()].map((page) => ({ site: config.site, family: familyOf(page.path), language: localeOf(page.path), url: page.path, status: page.status, location: page.location ?? '', canonical: local(page.canonical?.[0]?.href ?? ''), hreflang: page.hreflang?.size ?? 0, robots: page.noindex ? 'noindex' : page.status === 200 ? 'index' : '', sitemap: sitemap.has(page.path) ? 'yes' : 'no', lastmod: sitemap.get(page.path)?.lastmod ?? '', internalLinks: page.inbound ?? 0, title: page.title ?? '', h1: page.h1?.[0] ?? '' })).sort((a, b) => a.url.localeCompare(b.url))));
  }
  if (count('error')) process.exitCode = 1;
}
