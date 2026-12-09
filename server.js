/* Local dev server — mirrors the Vercel setup (vercel.json + api/ functions).
   Pages are rendered from templates/ with CMS content from Supabase (keys in .env). */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname);

// ---- load .env (no dependency needed)
if (!process.env.CMS_SKIP_DOTENV) {
  // .env.local first, so its values win over .env
  for (const envFile of ['.env.local', '.env'].map((f) => path.join(__dirname, f))) {
    if (!fs.existsSync(envFile)) continue;
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][\w]*)\s*=\s*(.*?)\s*$/);
      if (!m || process.env[m[1]] !== undefined) continue;
      process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}

const renderApi = require('./api/render');
const configApi = require('./api/config');
const { PAGES } = require('./lib/render');

const PORT = Number(process.env.PORT) || 8000;
const ROUTES = Object.fromEntries(Object.entries(PAGES).map(([page, p]) => [p.route, page]));
ROUTES['/index'] = 'home';
// Same redirects as vercel.json: old .html URLs → clean URLs
const REDIRECTS = Object.fromEntries(Object.values(PAGES).map((p) => [`/${p.file}`, p.route]));

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.webp': 'image/webp', '.avif': 'image/avif', '.pdf': 'application/pdf', '.mp4': 'video/mp4',
};

function notFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<h1>404 - Page not found</h1>');
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]); // image folders have spaces
  } catch {
    res.writeHead(400); return res.end();
  }

  if (REDIRECTS[urlPath] || urlPath.startsWith('/templates/')) {
    res.writeHead(307, { Location: REDIRECTS[urlPath] || '/' });
    return res.end();
  }
  if (urlPath === '/api/render') return renderApi(req, res);
  if (urlPath === '/api/config') return configApi(req, res);
  if (ROUTES[urlPath]) {
    req.url = `/api/render?page=${ROUTES[urlPath]}`;
    return renderApi(req, res);
  }
  if (urlPath === '/admin' || urlPath === '/admin/') urlPath = '/admin.html';

  let filePath = path.join(PUBLIC_DIR, urlPath);
  // Never serve anything outside the project, dotfiles (.env, .git) or server-side code.
  const rel = path.relative(PUBLIC_DIR, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).some((s) => s.startsWith('.'))
      || /^(api|lib|scripts|supabase|node_modules)(\/|$)/.test(rel)) {
    return notFound(res);
  }
  if (!path.extname(filePath) && fs.existsSync(`${filePath}.html`)) filePath += '.html';

  fs.readFile(filePath, (err, content) => {
    if (err) return notFound(res);
    const type = TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(content);
  });
});

server.listen(PORT, () => {
  const configured = process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY;
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log(`Admin panel:      http://localhost:${PORT}/admin`);
  console.log(configured ? 'CMS: content loaded from Supabase' : 'CMS: no Supabase keys in .env or .env.local — serving built-in content');
});
