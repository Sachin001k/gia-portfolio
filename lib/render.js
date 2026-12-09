/* ===========================================================
   CMS renderer.
   Each page template (templates/*.html) wraps every editable
   section in   <!-- cms:<id> --> ... <!-- /cms:<id> -->
   The markup between the markers is the built-in fallback.
   When Supabase has a row for that id, the section is
   re-rendered from its JSON `data` by the renderer for its `type`.
=========================================================== */
const fs = require('fs');
const path = require('path');
const I = require('./icons');

/* ---------- pages ---------- */
const PAGES = {
  home: { file: 'index.html', route: '/' },
  bridge: { file: 'bridge-community.html', route: '/bridge-community' },
  research: { file: 'research-work.html', route: '/research-work' },
  percepta: { file: 'percepta.html', route: '/percepta' },
  work: { file: 'work-experience.html', route: '/work-experience' },
  contact: { file: 'contact.html', route: '/contact' },
};
const TEMPLATE_DIR = path.join(__dirname, '..', 'templates');

/* ---------- helpers ---------- */
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const arr = (v) => (Array.isArray(v) ? v : []);
const str = (v) => (v == null ? '' : String(v)).trim();
// URLs: block script URLs, escape for attributes. Relative paths are kept as-is.
const url = (u) => (/^\s*(javascript|data|vbscript):/i.test(String(u || '')) ? '#' : esc(str(u)));
const isExternal = (u) => /^https?:\/\//i.test(str(u));
const target = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : '');
// Rich text: blank line = new paragraph; inline HTML (links, <em>, <b>) is allowed.
const paras = (html, attrs = '') => String(html || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  .map((p) => `<p${attrs}>${p.replace(/\s*\n\s*/g, ' ')}</p>`).join('\n');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const slug = (s) => str(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
const icon = (name) => I[name] || I.link;

function youtubeId(u) {
  const m = str(u).match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{6,})/);
  return m ? m[1] : '';
}
function driveEmbed(u) {
  const m = str(u).match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : '';
}
const stats = (list) => (arr(list).length
  ? `<div class="stat-list">\n${arr(list).map((s) => `        <div class="stat-chip"><b>${esc(s.value)}</b>${esc(s.label)}</div>`).join('\n')}\n      </div>`
  : '');
const iframe = (u, title) => {
  const id = youtubeId(u);
  return id ? `<div class="video">
        <iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}" title="${esc(title)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>` : '';
};
const styleAttr = (s) => (str(s) ? ` style="${esc(s)}"` : '');

/* ---------- section renderers ---------- */
const R = {};

R.footer = (d) => `<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-about">
        <a class="foot-brand" href="/" aria-label="${esc(d.name)} — home">
          <span class="brand-mark">${I.brand}</span>
          <span class="brand-name">${esc(d.name)}</span>
        </a>
        <p>${esc(d.about)}</p>
      </div>
      <nav class="foot-col" aria-label="Footer">
        <h4>Explore</h4>
        <ul class="foot-links">
          <li><a href="/">Home</a></li>
          <li><a href="/bridge-community">Bridge Community</a></li>
          <li><a href="/research-work">Research Work</a></li>
          <li><a href="/percepta">Percepta</a></li>
          <li><a href="/work-experience">Work Experience</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </nav>
      <div class="foot-col">
        <h4>${esc(d.contact_heading)}</h4>
        ${str(d.email) ? `<a class="foot-mail" href="mailto:${url(d.email)}">${esc(d.email)}</a>` : ''}
        <div class="foot-social">
${arr(d.socials).map((s) => `          <a href="${url(s.url)}"${target(s.url)} aria-label="${esc(s.label)}">${icon(s.icon)}</a>`).join('\n')}
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <span>${esc(d.copyright)}</span>
      <a href="#main">Back to top &uarr;</a>
    </div>
  </div>
</footer>`;

R.about = (d) => {
  const embed = driveEmbed(d.resume_url);
  const resume = str(d.resume_url)
    ? `<a class="btn" id="read-resume" href="${url(d.resume_url)}"${target(d.resume_url)} data-reader ${embed ? `data-embed="${esc(embed)}"` : `data-src="${url(d.resume_url)}"`} data-title="${esc(d.resume_title)}" data-meta="${esc(d.resume_meta)}" data-original="${url(d.resume_url)}">${I.book}${esc(d.resume_label)}</a>`
    : '';
  return `<section>
  <div class="wrap two-col">
    <div class="portrait"><img src="${url(d.photo)}" alt="${esc(d.photo_alt)}"></div>
    <div>
      <h2>${esc(d.heading)}</h2>
      ${str(d.tagline) ? `<p class="tagline">${esc(d.tagline)}</p>` : ''}
      ${paras(d.body)}
      <div class="icon-row" style="margin-top:26px;">
        ${resume}
${arr(d.links).map((l) => `        <a class="icon-btn" href="${url(l.url)}"${target(l.url)}>${icon(l.icon)}${esc(l.label)}</a>`).join('\n')}
      </div>
    </div>
  </div>
</section>`;
};

const SUITS = [['&spades;', false], ['&hearts;', true], ['&diams;', true], ['&clubs;', false]];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

R.podcast = (d) => {
  const quotes = arr(d.quotes);
  const episodes = arr(d.episodes).map((ep, i) => {
    const [suit, red] = SUITS[i % 4];
    const rank = RANKS[i % 13];
    const n = i + 1;
    const links = arr(ep.links).filter((l) => str(l.url));
    const href = links[0] ? links[0].url : '';
    const alt = str(ep.thumb_alt) || `Episode ${n} with ${str(ep.guest)}`;
    let thumb = '';
    if (str(ep.thumb)) {
      const img = `<img src="${url(ep.thumb)}" alt="${esc(alt)}" loading="lazy">`;
      if (ep.thumb_style === 'logo') thumb = `<span class="thumb logo-only">${img}</span>`;
      else if (href) thumb = `<a class="thumb" href="${url(href)}"${target(href)}>${img}</a>`;
      else thumb = `<span class="thumb">${img}</span>`;
    }
    return `      <article class="play-card${red ? ' red' : ''}">
        <span class="pip tl">${rank}<small>${suit}</small></span>
        ${thumb}
        <span class="episode-num">Episode ${n}</span>
        <span class="episode-guest">${esc(ep.guest)}</span>
        <span class="episode-org">${esc(ep.org)}</span>
        ${str(ep.org_logo) ? `<img class="org-logo" src="${url(ep.org_logo)}" alt="" loading="lazy">` : ''}
        ${links.length ? `<div class="links">${links.map((l) => `<a href="${url(l.url)}"${target(l.url)}>${I.youtube}${esc(l.label || 'Watch episode')}</a>`).join('')}</div>` : ''}
        ${str(ep.note) ? `<p class="archival">${esc(ep.note)}</p>` : ''}
        <span class="pip br">${rank}<small>${suit}</small></span>
      </article>`;
  });
  return `<section class="section-gray" id="podcast">
  <div class="wrap">
    <div class="podcast-intro">
      ${str(d.cover) ? `<img src="${url(d.cover)}" alt="${esc(d.cover_alt)}">` : ''}
      <div>
        <span class="label">${esc(d.eyebrow)}</span>
        <h2>${esc(d.title)}</h2>
        ${paras(d.intro)}
        ${str(d.stat_line) ? `<p class="stat-line">${esc(d.stat_line)}</p>` : ''}
        <div class="icon-row">
${arr(d.links).map((l) => `          <a class="icon-btn" href="${url(l.url)}"${target(l.url)}>${icon(l.icon)}${esc(l.label)}</a>`).join('\n')}
        </div>
      </div>
    </div>
${quotes.length ? `
    <div class="quotes" aria-roledescription="carousel" aria-label="Guest quotes">
      <div class="quotes-stage" aria-live="polite">
${quotes.map((q) => `          <figure class="quote">
            <blockquote>${esc(q.text)}</blockquote>
            <figcaption><b>${esc(q.name)}</b> &middot; ${esc(q.role)}</figcaption>
          </figure>`).join('\n')}
      </div>
      <div class="quote-nav">
        <button class="q-arrow" type="button" data-dir="-1" aria-label="Previous quote">${I.prev}</button>
        <div class="quote-dots"></div>
        <button class="q-arrow" type="button" data-dir="1" aria-label="Next quote">${I.next}</button>
      </div>
    </div>` : ''}

    <div class="deck">
${episodes.join('\n')}
    </div>
  </div>
</section>`;
};

R.banner_hero = (d) => `<section style="padding:0;">
  <div class="banner hero-banner">
    <img src="${url(d.image)}" alt="${esc(d.image_alt)}">
    <div class="banner-title">
      <div class="wrap">
        <h1>${esc(d.title)}</h1>
        ${str(d.caption) ? `<p>${esc(d.caption)}</p>` : ''}
      </div>
    </div>
  </div>
</section>`;

R.story = (d) => `<section class="center">
  <div class="wrap" style="max-width:760px;">
    <h2>${esc(d.heading)}</h2>
    ${paras(d.body, ' style="font-size:1.08rem;"')}
  </div>
</section>`;

R.portfolio = (d) => `<section class="section-gray">
  <div class="wrap press-strip">
    <h3>${esc(d.heading)}</h3>
    ${arr(d.logos).length ? `<div class="logo-row" style="margin-bottom:44px;">
${arr(d.logos).map((l) => `      <img class="logo-img" src="${url(l.image)}" alt="${esc(l.alt)}">`).join('\n')}
    </div>` : ''}
    ${arr(d.achievements).length ? `<ul class="achievements" style="margin-bottom:50px;">
${arr(d.achievements).map((a) => `      <li>${esc(a.title)}${str(a.detail) ? `<span>${esc(a.detail)}</span>` : ''}</li>`).join('\n')}
    </ul>` : ''}
    ${arr(d.press).length ? `<h3>${esc(d.press_heading)}</h3>
    <div class="press-grid">
${arr(d.press).map((p) => `      <a class="press-card" href="${url(p.url)}"${target(p.url)}>
        <span class="source">${esc(p.source)}</span>
        <h4>${esc(p.title)}</h4>
        <p>${esc(p.summary)}</p>
      </a>`).join('\n')}
    </div>` : ''}
  </div>
</section>`;

const SIZES = ['big', 'wide', 'tall'];
const sizeClass = (s) => (SIZES.includes(s) ? ` ${s}` : '');

R.program = (d) => {
  const name = str(d.name);
  const photos = arr(d.photos).filter((p) => str(p.image));
  const videos = arr(d.videos).filter((v) => str(v.src));
  const counts = [photos.length && plural(photos.length, 'photo'), videos.length && plural(videos.length, 'video')].filter(Boolean).join(' &middot; ');
  const media = (photos.length || videos.length) ? `
  <div class="wrap">
    <div class="bb-media">
      <div class="gg-head">
        <div>
          <h3>${esc(d.media_heading)}</h3>
          ${str(d.media_sub) ? `<p>${esc(d.media_sub)}</p>` : ''}
        </div>
        <span class="gg-count">${counts}</span>
      </div>
      ${videos.length ? `<div class="bb-videos">
${videos.map((v) => `        <figure><video controls preload="none" playsinline${str(v.poster) ? ` poster="${url(v.poster)}"` : ''}><source src="${url(v.src)}" type="video/mp4"></video>${str(v.caption) ? `<figcaption>${esc(v.caption)}</figcaption>` : ''}</figure>`).join('\n')}
      </div>` : ''}
      ${photos.length ? `<section class="gallery-group" aria-label="${esc(name)} photos">
        <div class="gallery">
${photos.map((p) => `          <button class="g-item${sizeClass(p.size)}" type="button" data-label="${esc(p.caption)}" data-caption="${esc(p.caption)}${name ? ` &middot; ${esc(name)}` : ''}"><img src="${url(p.image)}" alt="${esc(p.caption)}" loading="lazy"></button>`).join('\n')}
        </div>
        <button class="btn ghost gallery-more" type="button">Show all ${plural(photos.length, 'photo')}</button>
      </section>` : ''}
    </div>
  </div>` : '';
  return `<section>
  <div class="wrap two-col">
    <div class="photo-slot logo">${str(d.logo) ? `<img src="${url(d.logo)}" alt="${esc(d.logo_alt)}">` : ''}</div>
    <div>
      <h2>${str(d.url) ? `<a href="${url(d.url)}"${target(d.url)} style="text-decoration:none;">${esc(name)} &nearr;</a>` : esc(name)}</h2>
      ${paras(d.intro)}
      ${stats(d.stats)}
      ${str(d.url) && str(d.button_label) ? `<a class="btn" href="${url(d.url)}"${target(d.url)}>${esc(d.button_label)}${isExternal(d.url) ? I.ext : I.arrow}</a>` : ''}
    </div>
  </div>${media}
</section>`;
};

const CLUB_SUITS = { clubs: '&clubs;', spades: '&spades;', hearts: '&hearts;', diams: '&diams;' };
R.club = (d) => {
  const suit = CLUB_SUITS[d.card_suit] || CLUB_SUITS.clubs;
  const letter = esc((str(d.card_name)[0] || 'B').toUpperCase());
  return `<section class="section-gray">
  <div class="wrap two-col reverse">
    <div class="club-card" role="img" aria-label="${esc([d.card_name, d.card_school, d.card_est].map(str).filter(Boolean).join(', '))}">
      <span class="corner tl">${letter}<br>${suit}</span>
      <span class="suit">${suit}</span>
      <span class="name">${esc(d.card_name)}</span>
      <span class="school">${esc(d.card_school)}</span>
      <span class="est">${esc(d.card_est)}</span>
      <span class="corner br">${letter}<br>${suit}</span>
    </div>
    <div>
      <h2>${esc(d.heading)}</h2>
      ${paras(d.body)}
      ${stats(d.stats)}
    </div>
  </div>
</section>`;
};

R.tournaments = (d) => {
  const events = arr(d.events).map((e, i) => ({ ...e, key: slug(e.key || e.chip_label || e.title || `event-${i + 1}`), photos: arr(e.photos).filter((p) => str(p.image)) }))
    .filter((e) => e.photos.length);
  const total = events.reduce((n, e) => n + e.photos.length, 0);
  const groups = events.map((e) => {
    const where = [str(e.title), str(e.subtitle).replace(/\s*·\s*/g, ', ')].filter(Boolean).join(', ');
    const n = e.photos.length;
    return `    <section class="gallery-group" data-event="${esc(e.key)}" aria-labelledby="g-${esc(e.key)}">
      <div class="gg-head">
        <div>
          <h3 id="g-${esc(e.key)}">${esc(e.title)}</h3>
          ${str(e.subtitle) ? `<p>${esc(e.subtitle)}</p>` : ''}
        </div>
        <span class="gg-count">${plural(n, 'photo')}</span>
      </div>
      <div class="gallery${e.layout === 'grid' ? ' few' : ''}" style="--cols:3">
${e.photos.map((p, j) => {
    const cap = str(p.caption);
    return `        <button class="g-item${sizeClass(p.size)}" type="button" data-label="${esc(cap || `Photo ${j + 1} of ${n}`)}" data-caption="${esc(cap ? `${cap} · ${where}` : where)}"><img src="${url(p.image)}" alt="${esc(cap || where)}" loading="lazy"></button>`;
  }).join('\n')}
      </div>
      <button class="btn ghost gallery-more" type="button">Show all ${plural(n, 'photo')}</button>
    </section>`;
  });
  return `<section>
  <div class="wrap">
    <div class="section-title"><h2>${esc(d.heading)}</h2>${str(d.subheading) ? `<p class="italic-sub">${esc(d.subheading)}</p>` : ''}</div>
    ${events.length > 1 ? `<div class="gallery-filters" role="group" aria-label="Show photos from one tournament">
      <button class="chip-btn" type="button" data-filter="all" aria-pressed="true">All tournaments <small>${total}</small></button>
${events.map((e) => `      <button class="chip-btn" type="button" data-filter="${esc(e.key)}" aria-pressed="false">${esc(e.chip_label || e.title)} <small>${e.photos.length}</small></button>`).join('\n')}
    </div>` : ''}
${groups.join('\n')}
  </div>
</section>`;
};

R.page_hero = (d) => `<section class="hero"${styleAttr(d.style)}>
  <div class="wrap">
    <h1>${esc(d.title)}</h1>
    ${str(d.subtitle) ? `<p class="sub">${esc(d.subtitle)}</p>` : ''}
  </div>
</section>`;

R.paper = (d) => {
  const pdf = str(d.pdf);
  const orig = str(d.original_url);
  const readerAttrs = pdf ? ` data-reader data-src="${url(pdf)}" data-title="${esc(d.title)}" data-meta="${esc(d.reader_meta)}"${orig ? ` data-original="${url(orig)}"` : ''}` : '';
  const coverHref = pdf || orig;
  const meta = arr(d.meta).filter((m) => str(m.value));
  return `<section${styleAttr(d.style)}>
  <div class="wrap paper">
    <div>
      ${str(d.label) ? `<span class="label">${esc(d.label)}</span>` : ''}
      <h2>${esc(d.title)}</h2>
      ${meta.length ? `<p class="meta">${meta.map((m) => `<b>${esc(m.label)}:</b> ${esc(m.value)}`).join(' &nbsp;&middot;&nbsp; ')}</p>` : ''}
      ${str(d.abstract) ? `<h3>Abstract</h3>\n      ${paras(d.abstract)}` : ''}
      <div class="btn-group">
        ${pdf ? `<a class="btn"${str(d.reader_id) ? ` id="${esc(d.reader_id)}"` : ''} href="${url(pdf)}"${readerAttrs}>${I.book}${esc(d.read_label || 'Read the paper')}</a>` : ''}
        ${orig ? `<a class="btn ghost" href="${url(orig)}"${target(orig)}>${esc(d.original_label || 'View original')}${I.ext}</a>` : ''}
      </div>
    </div>
    ${str(d.cover) ? `<div class="paper-side">
      <a class="paper-cover" href="${url(coverHref)}"${pdf ? readerAttrs : target(coverHref)} aria-label="Read &lsquo;${esc(d.title)}&rsquo;">
        <span class="sheet"><img src="${url(d.cover)}" alt="" loading="lazy"></span>
        <span class="cover-foot">
          <span><b>${esc(d.journal)}</b>${str(d.cover_note) ? `<small>${esc(d.cover_note)}</small>` : ''}</span>
          <span class="cover-cta">${I.eye}Read</span>
        </span>
      </a>
    </div>` : ''}
  </div>
</section>`;
};

R.showcase = (d) => `<section class="section-gray">
  <div class="wrap">
    <div class="showcase">
      <div>
        ${str(d.logo) ? `<img class="org-logo" src="${url(d.logo)}" alt="${esc(d.logo_alt)}">` : ''}
        ${str(d.eyebrow) ? `<span class="label">${esc(d.eyebrow)}</span>` : ''}
        <h3>${esc(d.heading)}</h3>
        ${paras(d.body)}
        ${str(d.note) ? `<p class="small">${esc(d.note)}</p>` : ''}
        ${str(d.button_url) ? `<a class="btn maroon" href="${url(d.button_url)}"${target(d.button_url)}>${esc(d.button_label)}${isExternal(d.button_url) ? I.ext : I.arrow}</a>` : ''}
      </div>
      ${iframe(d.video_url, d.video_title)}
    </div>
  </div>
</section>`;

R.text_block = (d) => `<section style="padding-top:10px;">
  <div class="wrap" style="max-width:820px;">
    <h2>${esc(d.heading)}</h2>
    ${paras(d.body)}
  </div>
</section>`;

R.image_banner = (d) => `<section class="section-gray">
  <div class="wrap">
    <div class="banner" style="aspect-ratio:16/9; background:var(--white);">
      <img src="${url(d.image)}" alt="${esc(d.image_alt)}" style="object-position:center;">
    </div>
  </div>
</section>`;

R.details = (d) => `<section>
  <div class="wrap">
    <div class="section-title"><h2>${esc(d.heading)}</h2></div>
    <dl class="details">
${arr(d.items).map((it) => `      <dt>${esc(it.term)}</dt><dd>${esc(it.value)}</dd>`).join('\n')}
    </dl>
  </div>
</section>`;

R.feature = (d) => `<section class="section-gray">
  <div class="wrap two-col">
    <div class="photo-slot logo">${str(d.image) ? `<img src="${url(d.image)}" alt="${esc(d.image_alt)}">` : ''}</div>
    <div>
      <h2>${esc(d.heading)}</h2>
      ${paras(d.body)}
      ${stats(d.stats)}
      ${str(d.button_url) ? `<a class="btn" href="${url(d.button_url)}"${target(d.button_url)}>${esc(d.button_label)}${isExternal(d.button_url) ? I.ext : I.arrow}</a>` : ''}
    </div>
  </div>
</section>`;

R.award = (d) => `<section class="dark-banner">
  <div class="wrap two-col">
    <div>
      ${str(d.badge) ? `<span class="badge">${esc(d.badge)}</span>` : ''}
      <h2>${esc(d.heading)}</h2>
      ${paras(d.body)}
      ${str(d.video_url) && str(d.button_label) ? `<a class="btn" href="${url(d.video_url)}"${target(d.video_url)}>${I.youtube}${esc(d.button_label)}</a>` : ''}
    </div>
    ${iframe(d.video_url, d.video_title)}
  </div>
</section>`;

R.callout = (d) => `<section>
  <div class="wrap press-strip">
    <h3>${esc(d.heading)}</h3>
    ${str(d.intro) ? `<p style="max-width:62ch; margin:-18px auto 24px; color:var(--text-soft);">${esc(d.intro)}</p>` : ''}
    <div class="callout">
      <span class="ico">${I.email}</span>
      <div>
        <h4>${esc(d.card_heading)}</h4>
        ${paras(d.card_body)}
        ${str(d.button_url) ? `<a class="btn" href="${url(d.button_url)}"${target(d.button_url)}>${esc(d.button_label)}${isExternal(d.button_url) ? I.ext : I.arrow}</a>` : ''}
      </div>
    </div>
  </div>
</section>`;

R.work_hero = (d) => `<section class="hero" style="padding-bottom:30px;">
  <div class="wrap">
    <h1>${esc(d.title)}</h1>
    ${str(d.subtitle) ? `<p class="sub">${esc(d.subtitle)}</p>` : ''}
    ${arr(d.summary).length ? `<div class="exp-summary">
${arr(d.summary).map((s) => `      <div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('\n')}
    </div>` : ''}
  </div>
</section>`;

const keys = (v) => (Array.isArray(v) ? v : String(v || '').split(/[\s,]+/)).map(slug).filter((k) => k !== 'item');

R.timeline = (d) => {
  const items = arr(d.items);
  const cats = arr(d.categories).map((c) => ({ key: slug(c.key || c.label), label: c.label }))
    .map((c) => ({ ...c, n: items.filter((it) => keys(it.filters).includes(c.key)).length }))
    .filter((c) => c.n);
  const used = {};
  const li = items.map((it) => {
    let id = `more-${slug(str(it.company).split(/\s+/)[0])}`;
    used[id] = (used[id] || 0) + 1;
    if (used[id] > 1) id += `-${used[id]}`;
    const open = !!it.expanded;
    const tags = (Array.isArray(it.tags) ? it.tags : String(it.tags || '').split(',')).map(str).filter(Boolean);
    const bullets = (Array.isArray(it.bullets) ? it.bullets : String(it.bullets || '').split('\n')).map(str).filter(Boolean);
    const logo = str(it.logo)
      ? `<div class="tl-logo"><img src="${url(it.logo)}" alt="${esc(it.company)}"></div>`
      : `<div class="tl-logo mono" aria-hidden="true">${esc((str(it.company)[0] || '•').toUpperCase())}</div>`;
    return `      <li class="tl-item" data-filters="${esc(keys(it.filters).join(' '))}">
        <div class="tl-date"><b>${esc(it.date)}</b>${str(it.duration) ? `<span>${esc(it.duration)}</span>` : ''}</div>
        <article class="tl-card">
          <div class="tl-head">
            ${logo}
            <div>
              <h2>${esc(it.company)}</h2>
              <div class="tl-role">${esc(it.role)}</div>
            </div>
          </div>
          <div class="tl-meta">${str(it.location) ? `<span class="pill">${I.pin}${esc(it.location)}</span>` : ''}${str(it.date) ? `<span class="pill">${I.clock}${esc(it.date)}</span>` : ''}${tags.map((t) => `<span class="pill tag">${esc(t)}</span>`).join('')}</div>
          ${str(it.about) ? `<p class="tl-about">${esc(it.about)}</p>` : ''}
          ${arr(it.metrics).length ? `<div class="metrics">${arr(it.metrics).map((m) => `<div class="metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
          ${bullets.length || str(it.button_url) ? `<button class="tl-toggle" type="button" aria-expanded="${open}" aria-controls="${id}">What I did ${I.chevron}</button>
          <div class="tl-more${open ? ' open' : ''}" id="${id}">
            <div>
              ${bullets.length ? `<ul>${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
              ${str(it.button_url) ? `<a class="btn" href="${url(it.button_url)}"${target(it.button_url)}>${esc(it.button_label)}${isExternal(it.button_url) ? I.ext : I.arrow}</a>` : ''}
            </div>
          </div>` : ''}
        </article>
      </li>`;
  });
  return `<section style="padding-top:30px;">
  <div class="wrap">
    ${cats.length > 1 ? `<div class="exp-filters" role="group" aria-label="Filter by field"><button class="chip-btn" type="button" data-filter="all" aria-pressed="true">All <small>${items.length}</small></button>${cats.map((c) => `<button class="chip-btn" type="button" data-filter="${esc(c.key)}" aria-pressed="false">${esc(c.label)} <small>${c.n}</small></button>`).join('')}</div>` : ''}
    <ol class="timeline">
${li.join('\n')}
    </ol>
  </div>
</section>`;
};

R.contact = (d) => `<section class="hero">
  <div class="wrap">
    <h1>${esc(d.title)}</h1>
    ${str(d.subtitle) ? `<p class="sub">${esc(d.subtitle)}</p>` : ''}
    <div class="contact-grid">
${arr(d.cards).map((c) => {
    const href = c.icon === 'email' && str(c.url) && !/^mailto:/i.test(c.url) ? `mailto:${str(c.url)}` : c.url;
    return `      <a class="contact-card" href="${url(href)}"${target(href)}>${icon(c.icon)}<div><b>${esc(c.label)}</b><span>${esc(c.value)}</span></div></a>`;
  }).join('\n')}
    </div>
  </div>
</section>`;

/* ---------- page assembly ---------- */
const MARKER = /<!-- cms:([\w.-]+) -->[\s\S]*?<!-- \/cms:\1 -->/g;

/** Replace every marked section that has a row; rows: [{id,type,visible,data}] */
function applySections(html, rows) {
  const byId = new Map(arr(rows).map((r) => [r.id, r]));
  return html.replace(MARKER, (whole, id) => {
    const row = byId.get(id);
    if (!row) return whole;
    if (row.visible === false) return `<!-- cms:${id} hidden -->`;
    const fn = R[row.type];
    if (!fn) return whole;
    try {
      return `<!-- cms:${id} -->\n${fn(row.data || {})}\n<!-- /cms:${id} -->`;
    } catch (err) {
      console.error(`[cms] render failed for ${id}:`, err);
      return whole;
    }
  });
}

function readTemplate(page) {
  const p = PAGES[page];
  if (!p) return null;
  return fs.readFileSync(path.join(TEMPLATE_DIR, p.file), 'utf8');
}

/** Fetch published sections for a page (+ global ones) from Supabase. Returns [] when not configured. */
async function fetchSections(page, env = process.env) {
  const base = str(env.SUPABASE_URL).replace(/\/+$/, '');
  const key = str(env.SUPABASE_ANON_KEY);
  if (!base || !key) return { rows: [], status: 'not-configured' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const q = `${base}/rest/v1/sections?select=id,type,visible,data&page=in.(${encodeURIComponent(page)},global)`;
    const res = await fetch(q, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`Supabase responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return { rows: await res.json(), status: 'ok' };
  } catch (err) {
    console.error('[cms] could not load sections, serving built-in content:', err.message);
    return { rows: [], status: 'error' };
  } finally {
    clearTimeout(timer);
  }
}

async function renderPage(page, env) {
  const html = readTemplate(page);
  if (html == null) return null;
  const { rows, status } = await fetchSections(page, env);
  return { html: applySections(html, rows), status, sections: rows.length };
}

module.exports = { PAGES, R, applySections, readTemplate, fetchSections, renderPage, esc, youtubeId };
