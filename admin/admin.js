/* ===========================================================
   Admin panel — edit every section of the site.
   Auth + data: Supabase (keys served by /api/config).
   Content lives in public.sections; uploads go to the "media" bucket.
=========================================================== */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var db = null;
  var S = {
    user: null,
    sections: [],
    current: null, // section row being edited
    draft: null, // working copy of current.data
    visible: true,
    dirty: false,
    uploads: 0,
  };

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { append(el, x); });
    else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function clone(o) { return JSON.parse(JSON.stringify(o == null ? {} : o)); }
  function ago(iso) {
    if (!iso) return '';
    var s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  // Site paths are stored relative ("images/x.jpg"); the admin lives at /admin so make them absolute for previews.
  function preview(src) {
    src = String(src || '').trim();
    if (!src) return '';
    if (/^(https?:)?\/\//i.test(src) || src[0] === '/') return src;
    return '/' + src.split('/').map(encodeURIComponent).join('/');
  }

  var toastTimer;
  function toast(msg, kind) {
    var t = document.querySelector('.toast') || document.body.appendChild(h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }));
    t.textContent = msg;
    t.className = 'toast show ' + (kind || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = 'toast ' + (kind || ''); }, kind === 'error' ? 7000 : 3500);
  }

  function screen(title, body) {
    clear(app);
    app.appendChild(h('div', { class: 'auth-wrap' },
      h('div', { class: 'auth-card' },
        h('div', { class: 'auth-brand' }, h('span', { class: 'mark', text: '♣' }), h('span', { text: 'Site editor' })),
        h('h1', { text: title }),
        body)));
  }

  /* ---------- boot ---------- */
  function boot() {
    fetch('/api/config', { cache: 'no-store' })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.j && res.j.error || 'Config unavailable');
        db = window.supabase.createClient(res.j.supabaseUrl, res.j.supabaseAnonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
        });
        db.auth.onAuthStateChange(function (event, session) {
          if (event === 'PASSWORD_RECOVERY') return showNewPassword();
          if (event === 'SIGNED_OUT') { S.user = null; showLogin(); }
          if (event === 'TOKEN_REFRESHED' && session) S.user = session.user;
        });
        return db.auth.getSession();
      })
      .then(function (r) {
        if (/type=recovery/.test(location.hash)) return; // handled by PASSWORD_RECOVERY
        var session = r && r.data && r.data.session;
        if (session) enter(session.user);
        else showLogin();
      })
      .catch(function (err) {
        screen('Admin not configured', [
          h('p', { class: 'muted', text: 'The admin panel could not connect to Supabase: ' + err.message }),
          h('p', { class: 'muted' }, 'Add ', h('code', { text: 'SUPABASE_URL' }), ' and ', h('code', { text: 'SUPABASE_ANON_KEY' }),
            ' to the .env file (local) or to the Vercel project’s environment variables, then reload.'),
        ]);
      });
  }

  /* ---------- auth screens ---------- */
  function showLogin(message) {
    var err = h('p', { class: 'form-error', role: 'alert', text: message || '' });
    var email = h('input', { type: 'email', id: 'email', autocomplete: 'username', required: true });
    var pass = h('input', { type: 'password', id: 'password', autocomplete: 'current-password', required: true });
    var btn = h('button', { class: 'btn primary block', type: 'submit', text: 'Sign in' });
    var form = h('form', {
      onsubmit: function (e) {
        e.preventDefault();
        err.textContent = '';
        btn.disabled = true; btn.textContent = 'Signing in…';
        db.auth.signInWithPassword({ email: email.value.trim(), password: pass.value }).then(function (r) {
          btn.disabled = false; btn.textContent = 'Sign in';
          if (r.error) { err.textContent = r.error.message; return; }
          enter(r.data.user);
        });
      },
    },
    h('label', { for: 'email', text: 'Email' }), email,
    h('label', { for: 'password', text: 'Password' }), pass,
    err, btn,
    h('button', {
      class: 'link-btn', type: 'button', text: 'Forgot password?',
      onclick: function () {
        if (!email.value.trim()) { err.textContent = 'Enter your email first.'; email.focus(); return; }
        db.auth.resetPasswordForEmail(email.value.trim(), { redirectTo: location.origin + '/admin' }).then(function (r) {
          err.textContent = '';
          if (r.error) err.textContent = r.error.message;
          else toast('If that email is an admin account, a reset link is on its way.');
        });
      },
    }));
    screen('Sign in', form);
    email.focus();
  }

  function showNewPassword() {
    var err = h('p', { class: 'form-error', role: 'alert' });
    var pass = h('input', { type: 'password', id: 'newpass', autocomplete: 'new-password', minlength: 8, required: true });
    screen('Choose a new password', h('form', {
      onsubmit: function (e) {
        e.preventDefault();
        db.auth.updateUser({ password: pass.value }).then(function (r) {
          if (r.error) { err.textContent = r.error.message; return; }
          history.replaceState(null, '', '/admin');
          toast('Password updated.');
          enter(r.data.user);
        });
      },
    }, h('label', { for: 'newpass', text: 'New password (min. 8 characters)' }), pass, err,
    h('button', { class: 'btn primary block', type: 'submit', text: 'Save password' })));
    pass.focus();
  }

  function enter(user) {
    S.user = user;
    screen('Loading…', h('p', { class: 'muted', text: 'Checking access…' }));
    db.rpc('is_admin').then(function (r) {
      if (r.error) {
        var missing = /is_admin|schema cache|does not exist/i.test(r.error.message);
        return screen('Database not set up', [
          h('p', { class: 'muted', text: missing ? 'Run the SQL files in supabase/migrations in the Supabase SQL editor, then reload.' : r.error.message }),
          h('button', { class: 'btn', text: 'Sign out', onclick: function () { db.auth.signOut(); } }),
        ]);
      }
      if (!r.data) {
        db.auth.signOut();
        return showLogin('This account (' + (user.email || '') + ') is not an admin. Add it with supabase/migrations/20261208000300_cms_add_admin.sql.');
      }
      loadSections();
    });
  }

  /* ---------- data ---------- */
  function loadSections() {
    db.from('sections').select('id,page,type,label,position,visible,data,updated_at').order('position').then(function (r) {
      if (r.error) return screen('Could not load content', h('p', { class: 'muted', text: r.error.message }));
      S.sections = r.data || [];
      if (!S.sections.length) {
        return screen('No content yet', [
          h('p', { class: 'muted', text: 'The sections table is empty. Run supabase/migrations/20261208000200_cms_seed_content.sql in the Supabase SQL editor, then reload.' }),
          h('button', { class: 'btn', text: 'Reload', onclick: loadSections }),
        ]);
      }
      shell();
      var fromHash = decodeURIComponent(location.hash.slice(1));
      open(S.sections.find(function (s) { return s.id === fromHash; }) || S.sections[0], true);
    });
  }

  /* ---------- layout ---------- */
  var els = {};
  function shell() {
    clear(app);
    els.nav = h('nav', { class: 'side-nav', 'aria-label': 'Sections' });
    els.main = h('main', { class: 'editor', id: 'editor' });
    var menuBtn = h('button', {
      class: 'icon-only menu-btn', type: 'button', 'aria-label': 'Show sections', text: '☰',
      onclick: function () { document.body.classList.toggle('nav-open'); },
    });
    app.appendChild(h('div', { class: 'layout' },
      h('header', { class: 'topbar' },
        menuBtn,
        h('a', { class: 'brand', href: '/admin' }, h('span', { class: 'mark', text: '♣' }), 'Site editor'),
        h('div', { class: 'spacer' }),
        h('a', { class: 'btn ghost small', href: '/', target: '_blank', rel: 'noopener', text: 'View site ↗' }),
        h('span', { class: 'who', text: S.user && S.user.email }),
        h('button', {
          class: 'btn ghost small', type: 'button', text: 'Sign out',
          onclick: function () { if (confirmLeave()) db.auth.signOut(); },
        })),
      els.nav, els.main));
    renderNav();
  }

  function renderNav() {
    clear(els.nav);
    window.CMS_PAGES.forEach(function (p) {
      var rows = S.sections.filter(function (s) { return s.page === p.id; });
      if (!rows.length) return;
      els.nav.appendChild(h('div', { class: 'nav-group' },
        h('div', { class: 'nav-page' }, h('span', { text: p.label }),
          p.id !== 'global' ? h('a', { href: p.path, target: '_blank', rel: 'noopener', title: 'Open page', 'aria-label': 'Open ' + p.label + ' page', text: '↗' }) : null),
        rows.map(function (s) {
          return h('button', {
            type: 'button',
            class: 'nav-item' + (S.current && S.current.id === s.id ? ' active' : '') + (s.visible ? '' : ' is-hidden'),
            'aria-current': S.current && S.current.id === s.id ? 'true' : null,
            onclick: function () { open(s); },
          }, h('span', { text: s.label }), s.visible ? null : h('small', { text: 'hidden' }), S.current && S.current.id === s.id && S.dirty ? h('i', { class: 'dot', title: 'Unsaved changes' }) : null);
        })));
    });
  }

  function confirmLeave() {
    return !S.dirty || window.confirm('You have unsaved changes. Discard them?');
  }

  function open(section, force) {
    if (!section) return;
    if (!force && S.current && S.current.id === section.id) return;
    if (!force && !confirmLeave()) return;
    S.current = section;
    S.draft = clone(section.data);
    S.visible = section.visible;
    S.dirty = false;
    history.replaceState(null, '', '#' + encodeURIComponent(section.id));
    document.body.classList.remove('nav-open');
    renderEditor();
    renderNav();
    els.main.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function setDirty() {
    if (S.dirty) return updateBar();
    S.dirty = true;
    updateBar();
    renderNav();
  }

  /* ---------- editor ---------- */
  function renderEditor() {
    var s = S.current;
    var page = window.CMS_PAGES.find(function (p) { return p.id === s.page; }) || {};
    var fields = window.CMS_SCHEMA[s.type];
    clear(els.main);

    els.saveBtn = h('button', { class: 'btn primary', type: 'button', text: 'Save', onclick: save });
    els.discardBtn = h('button', {
      class: 'btn ghost', type: 'button', text: 'Discard changes',
      onclick: function () { if (confirmLeave()) open(s, true); },
    });
    els.status = h('span', { class: 'save-status' });
    var visibleToggle = h('label', { class: 'switch' },
      h('input', {
        type: 'checkbox', checked: S.visible,
        onchange: function (e) { S.visible = e.target.checked; setDirty(); },
      }),
      h('span', { class: 'track', 'aria-hidden': 'true' }),
      h('span', { text: 'Show on site' }));

    els.main.appendChild(h('div', { class: 'editor-head' },
      h('div', null,
        h('div', { class: 'crumb', text: page.label || s.page }),
        h('h1', { text: s.label })),
      h('div', { class: 'head-actions' },
        visibleToggle,
        h('button', { class: 'btn ghost', type: 'button', text: 'History', onclick: showHistory }),
        s.page !== 'global' ? h('a', { class: 'btn ghost', href: page.path, target: '_blank', rel: 'noopener', text: 'Preview ↗' }) : null)));

    var form = h('div', { class: 'form' });
    if (!fields) {
      form.appendChild(h('p', { class: 'muted', text: 'No editor is defined for section type "' + s.type + '".' }));
    } else {
      renderFields(form, fields, S.draft);
    }
    els.main.appendChild(form);
    els.main.appendChild(h('div', { class: 'savebar' }, els.status, h('div', { class: 'spacer' }), els.discardBtn, els.saveBtn));
    updateBar();
  }

  function updateBar() {
    if (!els.saveBtn) return;
    els.saveBtn.disabled = !S.dirty || S.uploads > 0;
    els.discardBtn.hidden = !S.dirty;
    els.status.textContent = S.uploads > 0 ? 'Uploading…'
      : S.dirty ? 'Unsaved changes'
        : 'Saved ' + ago(S.current.updated_at);
    els.status.className = 'save-status' + (S.dirty ? ' dirty' : '');
  }

  /* ---------- fields ---------- */
  var uid = 0;
  function emptyFor(fields) {
    var o = {};
    fields.forEach(function (f) {
      if (f.type === 'list') o[f.key] = [];
      else if (f.type === 'checkbox') o[f.key] = false;
      else if (f.type === 'select') o[f.key] = typeof f.options[0] === 'object' ? f.options[0].value : f.options[0];
      else o[f.key] = '';
    });
    return o;
  }

  function renderFields(container, fields, obj) {
    fields.forEach(function (f) { container.appendChild(field(f, obj)); });
  }

  function field(f, obj) {
    var id = 'f' + (++uid);
    var help = f.help ? h('p', { class: 'help', id: id + '-help', text: f.help }) : null;
    var describedBy = f.help ? id + '-help' : null;
    var set = function (v) { obj[f.key] = v; setDirty(); };
    var val = obj[f.key];

    switch (f.type) {
      case 'list': return listField(f, obj);

      case 'checkbox':
        return h('div', { class: 'field check' },
          h('label', { for: id },
            h('input', { type: 'checkbox', id: id, checked: !!val, onchange: function (e) { set(e.target.checked); } }),
            ' ', f.label), help);

      case 'select': {
        var opts = f.options.map(function (o) { return typeof o === 'object' ? o : { value: o, label: o }; });
        var sel = h('select', { id: id, 'aria-describedby': describedBy, onchange: function (e) { set(e.target.value); } },
          opts.map(function (o) { return h('option', { value: o.value, text: o.label, selected: (val || '') === o.value }); }));
        if (val && !opts.some(function (o) { return o.value === val; })) sel.appendChild(h('option', { value: val, text: val, selected: true }));
        return h('div', { class: 'field' }, h('label', { for: id, text: f.label }), sel, help);
      }

      case 'textarea':
      case 'richtext': {
        var ta = h('textarea', {
          id: id, 'aria-describedby': describedBy, rows: f.rows || (f.type === 'richtext' ? 7 : 3),
          oninput: function (e) { set(e.target.value); autosize(e.target); },
        });
        ta.value = val == null ? '' : (Array.isArray(val) ? val.join('\n') : String(val));
        requestAnimationFrame(function () { autosize(ta); });
        return h('div', { class: 'field' + (f.type === 'richtext' ? ' rich' : '') }, h('label', { for: id, text: f.label }), ta, help);
      }

      case 'image':
      case 'video':
      case 'pdf':
        return mediaField(f, obj, id, help, describedBy);

      default: { // text, url
        var input = h('input', {
          type: 'text', id: id, 'aria-describedby': describedBy, placeholder: f.placeholder || '',
          inputmode: f.type === 'url' ? 'url' : null, spellcheck: f.type === 'url' ? 'false' : null,
          oninput: function (e) { set(e.target.value); },
        });
        input.value = val == null ? '' : String(val);
        var row = [input];
        if (f.type === 'url') {
          row.push(h('a', {
            class: 'btn ghost small', target: '_blank', rel: 'noopener', text: 'Open ↗',
            onclick: function (e) { var u = input.value.trim(); if (!u) { e.preventDefault(); return; } e.currentTarget.href = /^[a-z]+:/i.test(u) || u[0] === '/' ? u : '/' + u; },
            href: '#',
          }));
        }
        return h('div', { class: 'field' }, h('label', { for: id, text: f.label }), h('div', { class: 'row' }, row), help);
      }
    }
  }

  function autosize(ta) {
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight + 2, 640) + 'px';
  }

  var ACCEPT = { image: 'image/*', video: 'video/mp4,video/webm', pdf: 'application/pdf' };

  function mediaField(f, obj, id, help, describedBy) {
    var wrap = h('div', { class: 'field media' });
    var thumb = h('div', { class: 'thumb ' + f.type });
    var input = h('input', {
      type: 'text', id: id, 'aria-describedby': describedBy, spellcheck: 'false', placeholder: 'Upload a file or paste a link',
      oninput: function (e) { obj[f.key] = e.target.value; setDirty(); paint(); },
    });
    input.value = obj[f.key] || '';
    var file = h('input', { type: 'file', accept: ACCEPT[f.type], hidden: true, onchange: function () { if (file.files[0]) upload(file.files[0]); } });
    var upBtn = h('button', { class: 'btn small', type: 'button', text: 'Upload', onclick: function () { file.click(); } });
    var clearBtn = h('button', {
      class: 'btn ghost small', type: 'button', text: 'Remove',
      onclick: function () { input.value = ''; obj[f.key] = ''; setDirty(); paint(); },
    });

    function paint() {
      clear(thumb);
      var src = preview(input.value);
      clearBtn.hidden = !src;
      if (!src) { thumb.appendChild(h('span', { text: 'None' })); return; }
      if (f.type === 'image') thumb.appendChild(h('img', { src: src, alt: '', loading: 'lazy', onerror: function () { thumb.classList.add('broken'); } }));
      else if (f.type === 'video') thumb.appendChild(h('video', { src: src, muted: true, preload: 'metadata' }));
      else thumb.appendChild(h('a', { href: src, target: '_blank', rel: 'noopener', text: 'PDF ↗' }));
      thumb.classList.remove('broken');
    }

    function upload(fileObj) {
      var max = 50 * 1024 * 1024;
      if (fileObj.size > max) { toast('That file is larger than 50 MB.', 'error'); return; }
      var ext = (fileObj.name.match(/\.[a-z0-9]+$/i) || [''])[0].toLowerCase();
      var base = fileObj.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file';
      var key = S.current.id.replace(/\./g, '/') + '/' + Date.now().toString(36) + '-' + base + ext;
      var sectionId = S.current.id;
      S.uploads++; updateBar();
      upBtn.disabled = true; upBtn.textContent = 'Uploading…';
      db.storage.from('media').upload(key, fileObj, { cacheControl: '31536000', upsert: false, contentType: fileObj.type || undefined })
        .then(function (r) {
          if (r.error) throw r.error;
          var pub = db.storage.from('media').getPublicUrl(r.data.path).data.publicUrl;
          if (S.current.id !== sectionId) return; // user moved on
          input.value = pub; obj[f.key] = pub; setDirty(); paint();
          toast('Uploaded. Remember to save.');
        })
        .catch(function (err) { toast('Upload failed: ' + (err.message || err), 'error'); })
        .then(function () {
          S.uploads--; updateBar();
          upBtn.disabled = false; upBtn.textContent = 'Upload';
          file.value = '';
        });
    }

    paint();
    wrap.appendChild(h('label', { for: id, text: f.label }));
    wrap.appendChild(h('div', { class: 'media-row' }, thumb, h('div', { class: 'media-controls' }, input, h('div', { class: 'row' }, upBtn, clearBtn, file))));
    if (help) wrap.appendChild(help);
    return wrap;
  }

  // Summary text for a collapsed list item.
  var LABEL_KEYS = ['title', 'company', 'guest', 'chip_label', 'label', 'name', 'term', 'source', 'text', 'caption', 'value', 'alt'];
  function itemTitle(item, f, i) {
    for (var k = 0; k < LABEL_KEYS.length; k++) {
      var v = item[LABEL_KEYS[k]];
      if (typeof v === 'string' && v.trim()) return v.trim().replace(/<[^>]+>/g, '').slice(0, 90);
    }
    var img = item.image || item.src || item.thumb;
    if (img) return String(img).split('/').pop();
    return f.item + ' ' + (i + 1);
  }

  function listField(f, obj) {
    if (!Array.isArray(obj[f.key])) obj[f.key] = [];
    var arr = obj[f.key];
    var wrap = h('fieldset', { class: 'field list' });
    var body = h('div', { class: 'list-items' });
    var openSet = new WeakSet();

    function paint() {
      clear(body);
      arr.forEach(function (item, i) {
        var imgKey = ['image', 'thumb', 'logo', 'poster'].find(function (k) { return item[k]; });
        var det = h('details', { class: 'item', open: openSet.has(item) });
        det.addEventListener('toggle', function () { if (det.open) openSet.add(item); else openSet.delete(item); });
        var titleEl = h('span', { class: 'item-title', text: itemTitle(item, f, i) });
        var ctl = function (label, text, fn, disabled) {
          return h('button', {
            class: 'icon-only', type: 'button', title: label, 'aria-label': label + ' (' + f.item.toLowerCase() + ' ' + (i + 1) + ')', text: text, disabled: disabled,
            onclick: function (e) { e.preventDefault(); e.stopPropagation(); fn(); },
          });
        };
        det.appendChild(h('summary', null,
          h('span', { class: 'num', text: String(i + 1) }),
          imgKey ? h('img', { class: 'item-thumb', src: preview(item[imgKey]), alt: '', loading: 'lazy' }) : null,
          titleEl,
          h('span', { class: 'item-ctl' },
            ctl('Move up', '↑', function () { move(i, -1); }, i === 0),
            ctl('Move down', '↓', function () { move(i, 1); }, i === arr.length - 1),
            ctl('Duplicate', '⧉', function () { var c = clone(item); arr.splice(i + 1, 0, c); openSet.add(c); setDirty(); paint(); }),
            ctl('Delete', '✕', function () {
              if (!window.confirm('Delete "' + itemTitle(item, f, i) + '"?')) return;
              arr.splice(i, 1); setDirty(); paint();
            }))));
        var inner = h('div', { class: 'item-body' });
        renderFields(inner, f.fields, item);
        // keep the summary title in sync while typing
        inner.addEventListener('input', function () { titleEl.textContent = itemTitle(item, f, i); });
        det.appendChild(inner);
        body.appendChild(det);
      });
      count.textContent = arr.length ? '(' + arr.length + ')' : '';
    }
    function move(i, d) {
      var j = i + d;
      if (j < 0 || j >= arr.length) return;
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      setDirty(); paint();
    }

    var count = h('span', { class: 'count' });
    wrap.appendChild(h('legend', null, f.label, ' ', count));
    if (f.help) wrap.appendChild(h('p', { class: 'help', text: f.help }));
    wrap.appendChild(body);
    wrap.appendChild(h('button', {
      class: 'btn small add', type: 'button', text: '+ Add ' + f.item.toLowerCase(),
      onclick: function () { var it = emptyFor(f.fields); arr.push(it); openSet.add(it); setDirty(); paint(); },
    }));
    paint();
    return wrap;
  }

  /* ---------- save ---------- */
  function save() {
    if (!S.dirty || S.uploads) return;
    var s = S.current;
    els.saveBtn.disabled = true;
    els.status.textContent = 'Saving…';
    db.from('sections').update({ data: S.draft, visible: S.visible }).eq('id', s.id)
      .select('id,page,type,label,position,visible,data,updated_at')
      .then(function (r) {
        if (r.error) throw r.error;
        if (!r.data || !r.data.length) throw new Error('Not permitted — is this account still an admin?');
        var row = r.data[0];
        var idx = S.sections.findIndex(function (x) { return x.id === row.id; });
        S.sections[idx] = row;
        if (S.current.id === row.id) {
          S.current = row;
          S.dirty = false;
          updateBar();
          renderNav();
        }
        toast('Saved — live on the site within about 30 seconds.', 'success');
      })
      .catch(function (err) {
        toast('Save failed: ' + (err.message || err), 'error');
        updateBar();
        if (/JWT|expired|session/i.test(err.message || '')) db.auth.refreshSession();
      });
  }

  /* ---------- history ---------- */
  function showHistory() {
    var s = S.current;
    var list = h('div', { class: 'history-list' }, h('p', { class: 'muted', text: 'Loading…' }));
    var dlg = h('dialog', { class: 'modal', 'aria-labelledby': 'hist-title' },
      h('div', { class: 'modal-head' },
        h('h2', { id: 'hist-title', text: 'History — ' + s.label }),
        h('button', { class: 'icon-only', type: 'button', 'aria-label': 'Close', text: '✕', onclick: function () { dlg.close(); } })),
      h('p', { class: 'muted', text: 'Every save keeps the previous version. Restoring loads it into the editor — press Save to publish it.' }),
      list);
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
    db.from('section_revisions').select('id,data,visible,saved_at').eq('section_id', s.id).order('id', { ascending: false }).limit(30)
      .then(function (r) {
        clear(list);
        if (r.error) { list.appendChild(h('p', { class: 'form-error', text: r.error.message })); return; }
        if (!r.data.length) { list.appendChild(h('p', { class: 'muted', text: 'No earlier versions yet.' })); return; }
        r.data.forEach(function (rev, i) {
          list.appendChild(h('div', { class: 'history-row' },
            h('div', null,
              h('b', { text: i === 0 ? 'Previous version' : 'Version from ' + ago(rev.saved_at) }),
              h('small', { text: (i === 0 ? 'saved ' + ago(rev.saved_at) : '') + (rev.visible ? '' : ' · hidden') })),
            h('button', {
              class: 'btn small', type: 'button', text: 'Restore',
              onclick: function () {
                if (S.current.id !== s.id) return;
                if (S.dirty && !window.confirm('Replace your unsaved changes with this version?')) return;
                S.draft = clone(rev.data); S.visible = rev.visible; S.dirty = false;
                renderEditor(); setDirty();
                dlg.close();
                toast('Version loaded — press Save to publish it.');
              },
            })));
        });
      });
  }

  /* ---------- global keys / guards ---------- */
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && S.current) { e.preventDefault(); save(); }
  });
  window.addEventListener('hashchange', function () {
    var id = decodeURIComponent(location.hash.slice(1));
    var s = S.sections.find(function (x) { return x.id === id; });
    if (s && (!S.current || S.current.id !== id)) open(s);
  });
  window.addEventListener('beforeunload', function (e) {
    if (S.dirty || S.uploads) { e.preventDefault(); e.returnValue = ''; }
  });

  if (!window.supabase || !window.CMS_SCHEMA) {
    screen('Could not load', h('p', { class: 'muted', text: 'A required script failed to load. Check your connection and reload.' }));
  } else {
    boot();
  }
})();
