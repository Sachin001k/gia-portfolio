/* Vercel function: public Supabase settings for the admin panel.
   The anon key is designed to be public — access is enforced by row level security. */
module.exports = (req, res) => {
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || '').trim();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (!supabaseUrl || !supabaseAnonKey) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'SUPABASE_URL and SUPABASE_ANON_KEY are not set.' }));
  }
  res.statusCode = 200;
  res.end(JSON.stringify({ supabaseUrl, supabaseAnonKey }));
};
