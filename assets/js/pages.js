/* SHARED SCRIPT of the inner pages (Catalog, Archive): the header bar, its menu and the side tab. No need to edit.
   The sections of the menu are written here once, for every inner page. The Agenda (index.html) uses the same list. */
var SITE = {
  title: "ARM5A",
  logo: "assets/img/arm5a-mark.png",
  links: [                       // [ "text", "link" ]  (link relative to the site root)
    ["Agenda",  "./"],
    ["Catalog", "catalog/"],
    ["Archive", "archive/"]
  ]
};
function $(id){ return document.getElementById(id); }
function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function buildSite(root, current, tab){
  var nav = $('site');
  var logo = el('a', 'logo tinted'); logo.href = root || './'; logo.setAttribute('aria-label', SITE.title);
  logo.style.setProperty('--m', 'url("' + new URL(root + SITE.logo, document.baseURI).href + '")');   // absolute, because a url() in a custom property is read relative to the stylesheet
  nav.appendChild(logo);
  nav.appendChild(el('span', 'site-btn sr', SITE.title));
  var mb = el('button', 'menu-btn'); mb.type = 'button'; mb.id = 'menu-btn'; mb.setAttribute('aria-label', 'Menu'); mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-controls', 'site-menu');
  mb.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 6 H16 M2 12 H16"/></svg>';
  var ul = el('ul', 'site-menu'); ul.id = 'site-menu';
  SITE.links.forEach(function(l){ var li = el('li'), a = el('a', '', l[0]); a.href = root + l[1]; if (l[1] === current) a.setAttribute('aria-current', 'page'); li.appendChild(a); ul.appendChild(li); });
  nav.appendChild(mb); nav.appendChild(ul);
  var note = el('span', 'site-note', 'site under construction..'); note.appendChild(el('i', 'cur')); nav.appendChild(note);   // idle text, top right
  var narrow = function(){ return window.matchMedia('(max-width:760px)').matches; };
  var setOpen = function(o){ if (!narrow()) { ul.hidden = false; mb.setAttribute('aria-expanded', 'false'); return; } ul.hidden = !o; mb.setAttribute('aria-expanded', o); };   // wide: the sections are always in the bar; phone: a dropdown
  mb.addEventListener('click', function(){ setOpen(ul.hidden); });
  document.addEventListener('click', function(e){ if (narrow() && !nav.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', function(){ setOpen(narrow() && mb.getAttribute('aria-expanded') === 'true'); });
  setOpen(false);
  if (tab) { var t = el('div', 'tab-side', tab); t.setAttribute('aria-hidden', 'true'); $('tabs-side').appendChild(t); } else $('tabs-side').hidden = true;
}
function applyTheme(theme){ var r = document.documentElement; if (theme === 'light' || theme === 'dark') r.setAttribute('data-theme', theme); }
function fmtTime(s){ if (!isFinite(s)) return '--:--'; s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
function parseTime(t){ var p = String(t || '0').split(':').map(Number), s = 0; for (var i = 0; i < p.length; i++) s = s * 60 + (p[i] || 0); return s; }

/* SEARCH: the magnifier icon in the top-right corner opens a field; onChange(terms) gets the list of search words (empty = show everything). */
function norm(s){ return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function buildSearch(label, onChange){
  var t = el('div', 'ag-tools'), box = el('div', 'ag-box'), q = el('input'), x = el('button', 'ag-x', '\u00d7'), cnt = el('span', 'ag-count'), b = el('button', 'srch-btn');
  q.type = 'search'; q.placeholder = 'SEARCH'; q.setAttribute('aria-label', label); q.autocomplete = 'off'; q.spellcheck = false;
  x.type = 'button'; x.hidden = true; x.setAttribute('aria-label', 'Clear search');
  b.type = 'button'; b.setAttribute('aria-label', label); b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.5" cy="7.5" r="5"/><path d="M11.3 11.3 L16 16"/></svg>';
  box.appendChild(q); box.appendChild(x); t.appendChild(box); t.appendChild(cnt); t.appendChild(b); document.body.appendChild(t);
  function terms(){ return norm(q.value).split(/\s+/).filter(Boolean); }
  function run(){ x.hidden = !q.value; onChange(terms()); }
  function open(o){ t.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (o) setTimeout(function(){ q.focus(); }, 60); else if (q.value) { q.value = ''; run(); } }
  b.addEventListener('click', function(){ open(!t.classList.contains('open')); });
  q.addEventListener('input', run);
  q.addEventListener('blur', function(){ setTimeout(function(){ if (!q.value && document.activeElement !== x && document.activeElement !== b) open(false); }, 120); });
  q.addEventListener('keydown', function(e){ if (e.key === 'Escape') { e.stopPropagation(); if (q.value) { q.value = ''; run(); } else { open(false); b.focus(); } } });
  x.addEventListener('click', function(){ q.value = ''; run(); q.focus(); });
  document.addEventListener('keydown', function(e){ var a = document.activeElement && document.activeElement.tagName; if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(a) && !t.hidden && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(true); } });   // "/" opens the search
  return { el: t, terms: terms, set: function(v){ q.value = v; t.classList.add('open'); b.setAttribute('aria-expanded', 'true'); run(); }, count: function(n){ cnt.textContent = terms().length ? (n ? n + (n === 1 ? ' result' : ' results') : 'No results') : ''; }, clear: function(){ q.value = ''; run(); }, show: function(v){ t.hidden = !v; } };
}
/* YEAR INDEX: 2026 . 2025 . ... Each year scrolls to its heading. groups = [{label, head (the element to scroll to)}] */
function buildYears(box, groups){
  box.textContent = ''; var btn = [];
  if (groups.length < 2) { box.hidden = true; return { mark: function(){} }; }
  groups.forEach(function(g, i){
    if (i) { var d = el('span', null, '\u00b7'); d.setAttribute('aria-hidden', 'true'); box.appendChild(d); }
    var b = el('button', null, g.label); b.type = 'button';
    b.addEventListener('click', function(){ if (g.before) g.before(); window.scrollTo({ top: g.head.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' }); });
    box.appendChild(b); btn.push({ b: b, g: g });
  });
  box.hidden = false;
  function mark(){ var cur = null; btn.forEach(function(x){ if (x.g.head.offsetParent === null) return; if (!cur || x.g.head.getBoundingClientRect().top <= 90) cur = x; }); btn.forEach(function(x){ x.b.classList.toggle('on', x === cur); if (x === cur) x.b.setAttribute('aria-current', 'true'); else x.b.removeAttribute('aria-current'); }); }
  window.addEventListener('scroll', mark, { passive: true }); window.addEventListener('resize', mark); mark();
  return { mark: mark };
}

/* the frame sits in the left column on a wide screen; on a phone it opens in a row right under the chosen line */
function dockPanel(detail, aside, tr, cols){
  var old = document.getElementById('in-row'); if (old) old.remove();
  if (window.matchMedia('(max-width:760px)').matches) { var r = el('tr', 'in-row'); r.id = 'in-row'; var c = el('td'); c.colSpan = cols; c.appendChild(detail); r.appendChild(c); tr.after(r); }
  else if (detail.parentNode !== aside) aside.appendChild(detail);
}
function undockPanel(detail, aside){ var r = document.getElementById('in-row'); if (r) r.remove(); if (detail.parentNode !== aside) aside.appendChild(detail); }
