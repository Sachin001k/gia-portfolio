#!/usr/bin/env node
/* End-to-end checks for the CMS, no network needed.
   1. Every section in the seed renders, and the result matches the built-in template markup
      (normalised: entities decoded, whitespace collapsed) — proves the seed + renderers
      reproduce the current site exactly.
   2. Every template marker has a seed row, and every seed row has a marker.
   3. Starts a mock Supabase REST API + the local dev server and requests every page,
      the admin panel, /api/config and /api/render, checking status codes and that edited
      content is actually served.
   4. Checks the generated seed migration is up to date with scripts/seed-content.js.
   Run:  npm run verify                                                                      */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const { PAGES, applySections, readTemplate } = require('../lib/render');
const seed = require('./seed-content');
const { buildSql, SEED_FILE } = require('./build-seed');

let failures = 0;
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => { failures++; console.log(`  ✗ ${msg}`); };

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', middot: '·', nearr: '↗', uarr: '↑', hearts: '♥', spades: '♠', diams: '♦', clubs: '♣', copy: '©' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return ENT[e] !== undefined ? ENT[e] : m;
});
const norm = (s) => decode(s).replace(/\s+/g, ' ').replace(/>\s+</g, '><').replace(/>\s+/g, '>').replace(/\s+</g, '<').trim();
const sections = (html) => {
  const out = {};
  html.replace(/<!-- cms:([\w.-]+) -->([\s\S]*?)<!-- \/cms:\1 -->/g, (_, id, body) => { out[id] = body; });
  return out;
};

function diffAt(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return `\n      template: …${a.slice(Math.max(0, i - 80), i + 80)}…\n      rendered: …${b.slice(Math.max(0, i - 80), i + 80)}…`;
}

// Known, intentional differences between hand-written markup and generated markup.
const ALLOWED = {
  'bridge.club': (s) => s.replace(/aria-label="[^"]*"(?= *>?<span class="corner)/, 'aria-label=""'),
};

console.log('\n1. Seed content renders identically to the current pages');
const byPage = {};
for (const row of seed) (byPage[row.page] = byPage[row.page] || []).push(row);
const markerIds = new Set();
for (const page of Object.keys(PAGES)) {
  const tpl = readTemplate(page);
  const rows = [...(byPage[page] || []), ...byPage.global];
  const rendered = applySections(tpl, rows);
  const a = sections(tpl);
  const b = sections(rendered);
  for (const id of Object.keys(a)) {
    markerIds.add(id);
    if (!(id in b)) { fail(`${page}: ${id} missing after render`); continue; }
    if (id === 'global.footer' && page !== 'home') continue;
    const fix = ALLOWED[id] || ((s) => s);
    const na = fix(norm(a[id]));
    const nb = fix(norm(b[id]));
    if (na === nb) ok(`${id}`);
    else fail(`${id} differs:${diffAt(na, nb)}`);
  }
}

console.log('\n2. Template markers and seed rows match');
const seedIds = new Set(seed.map((r) => r.id));
const missingSeed = [...markerIds].filter((id) => !seedIds.has(id));
const missingMarker = [...seedIds].filter((id) => !markerIds.has(id));
missingSeed.length ? fail(`markers without a seed row: ${missingSeed.join(', ')}`) : ok(`all ${markerIds.size} markers have seed rows`);
missingMarker.length ? fail(`seed rows without a marker: ${missingMarker.join(', ')}`) : ok(`all ${seedIds.size} seed rows have markers`);
const dupes = seed.map((r) => r.id).filter((id, i, all) => all.indexOf(id) !== i);
dupes.length ? fail(`duplicate ids: ${dupes}`) : ok('no duplicate ids');

console.log('\n3. Seed migration is up to date');
const onDisk = fs.existsSync(SEED_FILE) ? fs.readFileSync(SEED_FILE, 'utf8') : '';
onDisk === buildSql() ? ok(path.relative(process.cwd(), SEED_FILE)) : fail('seed migration is stale — run: npm run build:seed');

/* ---------- 4. live server against a mock Supabase ---------- */
function mockSupabase(rows) {
  return http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (req.headers.apikey !== 'test-anon-key') { res.writeHead(401); return res.end('{"message":"bad key"}'); }
    if (u.pathname !== '/rest/v1/sections') { res.writeHead(404); return res.end('[]'); }
    const pages = (u.searchParams.get('page') || '').replace(/^in\.\(|\)$/g, '').split(',');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(rows.filter((r) => pages.includes(r.page))));
  });
}
const get = (port, p) => new Promise((resolve, reject) => {
  http.get({ host: '127.0.0.1', port, path: p }, (res) => {
    let body = ''; res.setEncoding('utf8');
    res.on('data', (c) => { body += c; });
    res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
  }).on('error', reject);
});
const listen = (srv) => new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv.address().port)));

async function startSite(port, env) {
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, ...env, PORT: String(port), CMS_SKIP_DOTENV: '1' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  for (let i = 0; i < 50; i++) {
    try { await get(port, '/style.css'); return { child, log: () => log }; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
  child.kill();
  throw new Error(`dev server did not start:\n${log}`);
}

async function live() {
  console.log('\n4. Local server end-to-end (mock Supabase)');
  // Edited copy of the seed: change a heading, hide a section.
  const rows = JSON.parse(JSON.stringify(seed));
  rows.find((r) => r.id === 'home.about').data.heading = 'About Me (edited in admin)';
  rows.find((r) => r.id === 'percepta.diagram').visible = false;
  const mock = mockSupabase(rows);
  const mockPort = await listen(mock);
  const probe = http.createServer(); const sitePort = await listen(probe); probe.close();
  const site = await startSite(sitePort, { SUPABASE_URL: `http://127.0.0.1:${mockPort}`, SUPABASE_ANON_KEY: 'test-anon-key' });
  try {
    for (const [page, { route }] of Object.entries(PAGES)) {
      const r = await get(sitePort, route);
      r.status === 200 && r.headers['x-cms'] === 'ok' && r.body.includes('</footer>')
        ? ok(`GET ${route} → 200 (cms: ${r.headers['x-cms']})`)
        : fail(`GET ${route} → ${r.status}, x-cms=${r.headers['x-cms']}`);
    }
    const home = await get(sitePort, '/');
    home.body.includes('<h2>About Me (edited in admin)</h2>') ? ok('edited content is served') : fail('edited heading not found on /');
    const perc = await get(sitePort, '/percepta');
    !perc.body.includes('<img src="images/percepta-pitch.jpg"') && perc.body.includes('<!-- cms:percepta.diagram hidden -->') ? ok('hidden section is removed') : fail('hidden section still rendered');
    for (const p of ['/api/render?page=bridge', '/admin', '/admin/admin.js', '/admin/schema.js', '/admin/admin.css', '/style.css', '/images/gia-headshot.jpg', '/docs/bridge-economic-behaviour.pdf']) {
      const r = await get(sitePort, p);
      r.status === 200 ? ok(`GET ${p} → 200`) : fail(`GET ${p} → ${r.status}`);
    }
    const cfg = await get(sitePort, '/api/config');
    const json = JSON.parse(cfg.body || '{}');
    cfg.status === 200 && json.supabaseUrl && json.supabaseAnonKey === 'test-anon-key' ? ok('GET /api/config returns the public Supabase settings') : fail(`/api/config → ${cfg.status} ${cfg.body}`);
    for (const p of ['/.env', '/.git/config', '/templates/index.html', '/api/render?page=nope', '/does-not-exist']) {
      const r = await get(sitePort, p);
      r.status >= 300 ? ok(`GET ${p} → ${r.status} (blocked)`) : fail(`GET ${p} → ${r.status}, expected an error`);
    }
  } finally {
    site.child.kill();
  }

  // Supabase unreachable → built-in content, still 200.
  const probe2 = http.createServer(); const deadPort = await listen(probe2); probe2.close();
  const probe3 = http.createServer(); const sitePort2 = await listen(probe3); probe3.close();
  const site2 = await startSite(sitePort2, { SUPABASE_URL: `http://127.0.0.1:${deadPort}`, SUPABASE_ANON_KEY: 'x' });
  try {
    const r = await get(sitePort2, '/');
    r.status === 200 && r.body.includes('<h2>About Me</h2>') ? ok('Supabase down → built-in content served (200)') : fail(`fallback failed: ${r.status}`);
  } finally { site2.child.kill(); }

  // Not configured at all → built-in content.
  const probe4 = http.createServer(); const sitePort3 = await listen(probe4); probe4.close();
  const site3 = await startSite(sitePort3, { SUPABASE_URL: '', SUPABASE_ANON_KEY: '' });
  try {
    const r = await get(sitePort3, '/bridge-community');
    r.status === 200 && r.headers['x-cms'] === 'not-configured' ? ok('no .env → built-in content served (200)') : fail(`unconfigured: ${r.status} ${r.headers['x-cms']}`);
    const c = await get(sitePort3, '/api/config');
    c.status === 503 ? ok('/api/config → 503 when keys are missing') : fail(`/api/config unconfigured → ${c.status}`);
  } finally { site3.child.kill(); mock.close(); }
}

live().catch((e) => fail(e.stack)).finally(() => {
  console.log(failures ? `\n${failures} check(s) failed\n` : '\nAll checks passed\n');
  process.exit(failures ? 1 : 0);
});
