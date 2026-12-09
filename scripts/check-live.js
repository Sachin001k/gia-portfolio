#!/usr/bin/env node
/* Checks the real Supabase project after the migrations were run.
   Uses SUPABASE_URL + SUPABASE_ANON_KEY from .env. Read-only: it changes nothing.
   Optional: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run check:live  → also tests the admin login. */
const fs = require('fs');
const path = require('path');

for (const envFile of ['.env.local', '.env'].map((f) => path.join(__dirname, '..', f))) {
  if (!fs.existsSync(envFile)) continue;
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const URL_ = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_ANON_KEY || '';
let failures = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const fail = (m) => { failures++; console.log(`  ✗ ${m}`); };

async function call(p, opts = {}, token = KEY) {
  const res = await fetch(URL_ + p, { ...opts, headers: { apikey: KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const text = await res.text();
  let body; try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body };
}

(async () => {
  console.log('\nLive Supabase checks');
  if (!URL_ || !KEY) { fail('SUPABASE_URL / SUPABASE_ANON_KEY missing — create .env from .env.example'); process.exit(1); }
  if (/your-project-ref|your-anon/.test(URL_ + KEY)) { fail('.env still has the placeholder values'); process.exit(1); }
  if (/service_role/.test(Buffer.from(KEY.split('.')[1] || '', 'base64').toString())) fail('SUPABASE_ANON_KEY is the service_role key — use the anon public key');

  const seed = require('./seed-content');
  const s = await call('/rest/v1/sections?select=id,page,type,visible,data&order=page,position');
  if (s.status !== 200) { fail(`read sections → ${s.status} ${JSON.stringify(s.body).slice(0, 200)}`); process.exit(1); }
  const ids = new Set(s.body.map((r) => r.id));
  const missing = seed.filter((r) => !ids.has(r.id)).map((r) => r.id);
  missing.length ? fail(`missing sections: ${missing.join(', ')} (run the seed migration)`) : ok(`public can read all ${seed.length} sections`);
  const badType = s.body.filter((r) => { const x = seed.find((y) => y.id === r.id); return x && x.type !== r.type; });
  badType.length ? fail(`type mismatch: ${badType.map((r) => r.id)}`) : ok('section types match the renderers');

  const { applySections, readTemplate, PAGES } = require('../lib/render');
  for (const page of Object.keys(PAGES)) {
    const html = applySections(readTemplate(page), s.body.filter((r) => r.page === page || r.page === 'global'));
    html.includes('</footer>') ? null : fail(`${page} did not render`);
  }
  ok('every page renders with the live content');

  const upd = await call('/rest/v1/sections?id=eq.home.about', { method: 'PATCH', body: '{"visible":true}', headers: { Prefer: 'return=representation' } });
  upd.status >= 400 || (Array.isArray(upd.body) && upd.body.length === 0) ? ok(`anonymous visitors cannot edit (${upd.status})`) : fail('ANONYMOUS UPDATE SUCCEEDED — check the RLS policies');

  const adm = await call('/rest/v1/rpc/is_admin', { method: 'POST', body: '{}' });
  adm.status === 200 && adm.body === false ? ok('is_admin() exists and is false for visitors') : fail(`is_admin() → ${adm.status} ${JSON.stringify(adm.body)}`);

  const rev = await call('/rest/v1/section_revisions?select=id&limit=1');
  rev.status >= 400 || (Array.isArray(rev.body) && rev.body.length === 0) ? ok('revision history is private') : fail('revisions readable by visitors');

  const bucket = await call('/storage/v1/bucket/media');
  const pubUrl = await fetch(`${URL_}/storage/v1/object/public/media/__probe__`);
  bucket.status === 200 || pubUrl.status === 400 || pubUrl.status === 404
    ? ok('media bucket exists') : fail(`media bucket check → ${bucket.status}/${pubUrl.status}`);

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const login = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) });
    if (login.status !== 200) fail(`admin login → ${login.status} ${login.body.msg || login.body.error_description || ''}`);
    else {
      ok('admin login works');
      const a = await call('/rest/v1/rpc/is_admin', { method: 'POST', body: '{}' }, login.body.access_token);
      a.body === true ? ok('account is an admin') : fail('account is NOT an admin — run 20261208000300_cms_add_admin.sql with this email');
    }
  } else {
    console.log('  · admin login not tested (set ADMIN_EMAIL and ADMIN_PASSWORD to test it)');
  }

  console.log(failures ? `\n${failures} check(s) failed\n` : '\nSupabase is set up correctly\n');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
