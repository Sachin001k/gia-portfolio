# Admin panel setup (Supabase)

The site at `/admin` edits every section of every page. Content is stored in Supabase.
Until the steps below are done, the site keeps showing its built-in content.

## 1. Run the migrations

Supabase dashboard → **SQL Editor** → run each file in order:

| File | What it does |
|------|--------------|
| `migrations/20261208000100_cms_schema.sql` | Tables, security rules, revision history, `media` storage bucket |
| `migrations/20261208000200_cms_seed_content.sql` | Loads the site's current content (23 sections) |
| `migrations/20261208000300_cms_add_admin.sql` | Makes an account an admin; **edit the email first** (see step 2) |

All three files are safe to run again. Re-running the seed does not overwrite edits made in the admin panel.

(With the Supabase CLI instead: `supabase link --project-ref <ref>` then `supabase db push`. Edit the email in the third file first.)

## 2. Create the admin login

1. **Authentication → Users → Add user → Create new user.** Enter an email and password, and tick *Auto Confirm User*.
2. Put that email in `20261208000300_cms_add_admin.sql` and run it. The final `select` should list the email.
3. Recommended: **Authentication → Sign In / Providers → Email**, turn off *Allow new users to sign up*. (Strangers who sign up still could not edit, but this keeps the user list clean.)
4. For "Forgot password?": under **Authentication → URL Configuration**, set *Site URL* to the live domain and add `https://<your-domain>/admin` and `http://localhost:8000/admin` to *Redirect URLs*.

## 3. Add the keys

From **Project Settings → API**, copy the Project URL and the `anon` public key.

- **Local:** copy `.env.example` to `.env` and fill in both values, then `npm run dev`.
- **Vercel:** Project → Settings → Environment Variables. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` for Production and Preview, then redeploy.

The anon key is meant to be public: row-level security only lets admins change anything. Never use the `service_role` key here.

## How it works

- `templates/*.html` are the pages. Each editable section sits between `<!-- cms:<id> -->` markers, and the markup between the markers is the fallback.
- `api/render.js` (Vercel function) loads the page's rows from `public.sections` and re-renders each section with `lib/render.js`. Pages are cached at the edge for 30 seconds, so saved edits go live within about 30 seconds.
- If Supabase is unreachable or not configured, the built-in markup is served instead, so the site never goes down because of the CMS.
- Uploads go to the public `media` bucket. Each save keeps the previous version in `section_revisions` (admin → **History**).

## Checks

`npm run verify`: renders the seed and checks it matches the current pages exactly. It then starts the dev server against a mock Supabase and requests every route, including fallback and blocked paths.

When changing the content structure: edit `scripts/seed-content.js`, run `npm run build:seed`, then re-run the seed migration.
