/* ===========================================================
   Admin form definitions — one entry per section `type`.
   Field types: text, textarea, richtext, url, image, video, pdf,
                select, checkbox, list (repeating group of fields)
   Keys must match what lib/render.js reads.
=========================================================== */
(function () {
  var ICONS = ['linkedin', 'github', 'instagram', 'youtube', 'spotify', 'email', 'link'];
  var RICH = 'Leave a blank line between paragraphs. Simple HTML is allowed, e.g. <a href="/percepta">link</a>, <em>italic</em>, <b>bold</b>.';
  var URL_HELP = 'Full link (https://…) or a page on this site (/percepta).';

  var f = {
    text: function (key, label, extra) { return Object.assign({ key: key, label: label, type: 'text' }, extra); },
    area: function (key, label, extra) { return Object.assign({ key: key, label: label, type: 'textarea' }, extra); },
    rich: function (key, label, extra) { return Object.assign({ key: key, label: label, type: 'richtext', help: RICH }, extra); },
    url: function (key, label, extra) { return Object.assign({ key: key, label: label, type: 'url', help: URL_HELP }, extra); },
    image: function (key, label, extra) { return Object.assign({ key: key, label: label, type: 'image' }, extra); },
    select: function (key, label, options, extra) { return Object.assign({ key: key, label: label, type: 'select', options: options }, extra); },
    list: function (key, label, item, fields, extra) { return Object.assign({ key: key, label: label, type: 'list', item: item, fields: fields }, extra); },
  };

  var links = function (key, label) {
    return f.list(key, label, 'Link', [f.text('label', 'Label'), f.url('url', 'Link'), f.select('icon', 'Icon', ICONS)]);
  };
  var stats = f.list('stats', 'Stats', 'Stat', [f.text('value', 'Number / value', { placeholder: '500+' }), f.text('label', 'Label', { placeholder: 'Students reached' })]);
  var SIZES = [{ value: '', label: 'Normal' }, { value: 'big', label: 'Big (2×2)' }, { value: 'wide', label: 'Wide (2×1)' }, { value: 'tall', label: 'Tall (1×2)' }];

  window.CMS_PAGES = [
    { id: 'home', label: 'Home', path: '/' },
    { id: 'bridge', label: 'Bridge Community', path: '/bridge-community' },
    { id: 'research', label: 'Research Work', path: '/research-work' },
    { id: 'percepta', label: 'Percepta', path: '/percepta' },
    { id: 'work', label: 'Work Experience', path: '/work-experience' },
    { id: 'contact', label: 'Contact', path: '/contact' },
    { id: 'global', label: 'Every page', path: '/' },
  ];

  window.CMS_SCHEMA = {
    footer: [
      f.text('name', 'Name'),
      f.area('about', 'Short description'),
      f.text('contact_heading', 'Contact column heading'),
      f.text('email', 'Email address'),
      f.list('socials', 'Social links', 'Social link', [f.text('label', 'Label (for screen readers)'), f.url('url', 'Link'), f.select('icon', 'Icon', ICONS)]),
      f.text('copyright', 'Copyright line'),
    ],

    about: [
      f.image('photo', 'Profile photo'),
      f.text('photo_alt', 'Photo description (alt text)'),
      f.text('heading', 'Heading'),
      f.text('tagline', 'Tagline'),
      f.rich('body', 'About text'),
      f.text('resume_label', 'Resume button label'),
      f.url('resume_url', 'Resume link', { help: 'A Google Drive file link (opens in the built-in viewer) or a PDF. Leave empty to hide the button.' }),
      f.text('resume_title', 'Resume viewer title'),
      f.text('resume_meta', 'Resume viewer subtitle'),
      links('links', 'Profile links'),
    ],

    podcast: [
      f.image('cover', 'Cover art'),
      f.text('cover_alt', 'Cover description (alt text)'),
      f.text('eyebrow', 'Small label above the title'),
      f.text('title', 'Podcast name'),
      f.rich('intro', 'Description'),
      f.text('stat_line', 'Stats line', { placeholder: '200+ subscribers · 4,700+ views' }),
      links('links', 'Platform links'),
      f.list('quotes', 'Guest quotes (carousel)', 'Quote', [f.area('text', 'Quote'), f.text('name', 'Guest'), f.text('role', 'Guest title')]),
      f.list('episodes', 'Episodes', 'Episode', [
        f.text('guest', 'Guest'),
        f.text('org', 'Guest title / organisation'),
        f.image('thumb', 'Thumbnail'),
        f.select('thumb_style', 'Thumbnail style', [{ value: 'photo', label: 'Photo (links to the episode)' }, { value: 'logo', label: 'Logo only' }]),
        f.text('thumb_alt', 'Thumbnail description (optional)', { help: 'Defaults to "Episode N with <guest>".' }),
        f.image('org_logo', 'Organisation logo (optional)'),
        f.list('links', 'Watch links', 'Watch link', [f.text('label', 'Label', { placeholder: 'Watch episode' }), f.url('url', 'YouTube link')]),
        f.text('note', 'Note (e.g. "Archival episode")'),
      ], { help: 'Card numbers and suits (A♠, 2♥ …) follow the order automatically.' }),
    ],

    banner_hero: [
      f.image('image', 'Banner photo'),
      f.text('image_alt', 'Photo description (alt text)'),
      f.text('title', 'Title'),
      f.text('caption', 'Caption'),
    ],

    story: [f.text('heading', 'Heading'), f.rich('body', 'Text')],

    portfolio: [
      f.text('heading', 'Heading'),
      f.list('logos', 'Institution logos', 'Logo', [f.image('image', 'Logo'), f.text('alt', 'Institution name')]),
      f.list('achievements', 'Achievements', 'Achievement', [f.text('title', 'Achievement'), f.text('detail', 'Place · date')]),
      f.text('press_heading', 'Press heading'),
      f.list('press', 'Press articles', 'Article', [f.text('source', 'Publication'), f.text('title', 'Headline'), f.area('summary', 'Summary'), f.url('url', 'Link')]),
    ],

    program: [
      f.text('name', 'Name'),
      f.url('url', 'Website'),
      f.image('logo', 'Logo'),
      f.text('logo_alt', 'Logo description (alt text)'),
      f.rich('intro', 'Description'),
      stats,
      f.text('button_label', 'Button label'),
      f.text('media_heading', 'Photos & videos heading'),
      f.text('media_sub', 'Photos & videos subheading'),
      f.list('videos', 'Videos', 'Video', [{ key: 'src', label: 'Video (MP4)', type: 'video' }, f.image('poster', 'Poster image'), f.text('caption', 'Caption')]),
      f.list('photos', 'Photos', 'Photo', [f.image('image', 'Photo'), f.text('caption', 'Caption'), f.select('size', 'Tile size', SIZES)]),
    ],

    club: [
      f.text('card_name', 'Card: club name'),
      f.text('card_school', 'Card: school'),
      f.text('card_est', 'Card: established line'),
      f.select('card_suit', 'Card: suit', [{ value: 'clubs', label: '♣ Clubs' }, { value: 'spades', label: '♠ Spades' }, { value: 'hearts', label: '♥ Hearts' }, { value: 'diams', label: '♦ Diamonds' }]),
      f.text('heading', 'Heading'),
      f.rich('body', 'Description'),
      stats,
    ],

    tournaments: [
      f.text('heading', 'Heading'),
      f.text('subheading', 'Subheading'),
      f.list('events', 'Tournaments', 'Tournament', [
        f.text('chip_label', 'Filter button label', { placeholder: 'Hefei 2026' }),
        f.text('key', 'Short id (letters only)', { placeholder: 'hefei', help: 'Used for the filter buttons. Must be different for each tournament.' }),
        f.text('title', 'Tournament name'),
        f.text('subtitle', 'Place · date'),
        f.select('layout', 'Layout', [{ value: 'mosaic', label: 'Mosaic (many photos)' }, { value: 'grid', label: 'Large tiles (few photos)' }]),
        f.list('photos', 'Photos', 'Photo', [f.image('image', 'Photo'), f.text('caption', 'Caption (optional)'), f.select('size', 'Tile size', SIZES)]),
      ]),
    ],

    page_hero: [f.text('title', 'Title'), f.area('subtitle', 'Subtitle')],

    paper: [
      f.text('label', 'Small label', { placeholder: 'Paper 1' }),
      f.text('title', 'Title'),
      f.list('meta', 'Details line', 'Detail', [f.text('label', 'Label', { placeholder: 'Published in' }), f.text('value', 'Value')]),
      f.rich('abstract', 'Abstract'),
      { key: 'pdf', label: 'Paper PDF', type: 'pdf', help: 'Opens in the built-in reader. Leave empty to link to the journal only.' },
      f.text('read_label', 'Read button label'),
      f.text('reader_meta', 'Reader subtitle'),
      f.url('original_url', 'Journal link'),
      f.text('original_label', 'Journal button label'),
      f.image('cover', 'Cover image'),
      f.text('journal', 'Journal name (under the cover)'),
      f.text('cover_note', 'Cover note', { placeholder: 'PDF · 18 pages · opens here' }),
    ],

    showcase: [
      f.image('logo', 'Logo'),
      f.text('logo_alt', 'Logo description'),
      f.text('eyebrow', 'Small label'),
      f.text('heading', 'Heading'),
      f.rich('body', 'Description'),
      f.area('note', 'Small print'),
      f.text('button_label', 'Button label'),
      f.url('button_url', 'Button link'),
      f.url('video_url', 'YouTube video', { help: 'Any YouTube link — it is embedded automatically.' }),
      f.text('video_title', 'Video title (for screen readers)'),
    ],

    text_block: [f.text('heading', 'Heading'), f.rich('body', 'Text')],

    image_banner: [f.image('image', 'Image'), f.text('image_alt', 'Image description (alt text)')],

    details: [f.text('heading', 'Heading'), f.list('items', 'Rows', 'Row', [f.text('term', 'Label'), f.text('value', 'Value')])],

    feature: [
      f.image('image', 'Logo / image'),
      f.text('image_alt', 'Image description'),
      f.text('heading', 'Heading'),
      f.rich('body', 'Description'),
      stats,
      f.text('button_label', 'Button label (optional)'),
      f.url('button_url', 'Button link (optional)'),
    ],

    award: [
      f.text('badge', 'Badge'),
      f.text('heading', 'Heading'),
      f.rich('body', 'Description'),
      f.text('button_label', 'Button label'),
      f.url('video_url', 'YouTube video', { help: 'Any YouTube link — it is embedded automatically.' }),
      f.text('video_title', 'Video title (for screen readers)'),
    ],

    callout: [
      f.text('heading', 'Heading'),
      f.area('intro', 'Intro'),
      f.text('card_heading', 'Box heading'),
      f.rich('card_body', 'Box text'),
      f.text('button_label', 'Button label'),
      f.url('button_url', 'Button link'),
    ],

    work_hero: [
      f.text('title', 'Title'),
      f.area('subtitle', 'Subtitle'),
      f.list('summary', 'Summary figures', 'Figure', [f.text('value', 'Value'), f.text('label', 'Label')]),
    ],

    timeline: [
      f.list('categories', 'Filter categories', 'Category', [f.text('label', 'Label', { placeholder: 'AI / ML' }), f.text('key', 'Short id', { placeholder: 'ai' })],
        { help: 'Roles are tagged with these short ids in "Categories" below.' }),
      f.list('items', 'Roles', 'Role', [
        f.text('company', 'Company'),
        f.text('role', 'Role'),
        f.image('logo', 'Logo', { help: 'Leave empty to show the first letter of the company name.' }),
        f.text('date', 'Dates', { placeholder: 'Jan – Jul 2026' }),
        f.text('duration', 'Duration', { placeholder: '7 months' }),
        f.text('location', 'Location'),
        f.text('filters', 'Categories', { help: 'Short ids from "Filter categories", separated by spaces, e.g. "ai fintech".' }),
        f.text('tags', 'Tags', { help: 'Separated by commas.' }),
        f.area('about', 'About the company'),
        f.list('metrics', 'Key figures', 'Figure', [f.text('value', 'Value'), f.text('label', 'Label')]),
        f.area('bullets', 'What I did', { help: 'One point per line.', rows: 6 }),
        f.text('button_label', 'Button label (optional)'),
        f.url('button_url', 'Button link (optional)'),
        { key: 'expanded', label: 'Show "What I did" open by default', type: 'checkbox' },
      ]),
    ],

    contact: [
      f.text('title', 'Title'),
      f.area('subtitle', 'Subtitle'),
      f.list('cards', 'Contact cards', 'Card', [
        f.text('label', 'Label'),
        f.text('value', 'Shown text'),
        f.url('url', 'Link', { help: 'For email use mailto:name@example.com' }),
        f.select('icon', 'Icon', ICONS),
      ]),
    ],
  };
})();
