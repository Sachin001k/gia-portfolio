/* Vercel function: serves a page with its CMS content. Routed from vercel.json, e.g. / → /api/render?page=home */
const { renderPage, readTemplate, PAGES } = require('../lib/render');

module.exports = async (req, res) => {
  const page = (req.query && req.query.page) || new URL(req.url, 'http://localhost').searchParams.get('page');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!page || !PAGES[page]) {
    res.statusCode = 404;
    return res.end('<h1>404 - Page not found</h1>');
  }
  let html; let status;
  try {
    ({ html, status } = await renderPage(page));
  } catch (err) {
    console.error('[cms] render error:', err);
    html = readTemplate(page);
    status = 'error';
  }
  // Cached at Vercel's edge: admin edits show up within ~30 seconds.
  res.setHeader('Cache-Control', status === 'ok'
    ? 'public, max-age=0, s-maxage=30, stale-while-revalidate=600'
    : 'public, max-age=0, s-maxage=5');
  res.setHeader('X-CMS', status);
  res.statusCode = 200;
  res.end(html);
};
