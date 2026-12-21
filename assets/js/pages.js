/* SHARED SCRIPT of the inner pages (Catalog, Archive): the header bar, its menu and the side tab. No need to edit.
   The sections of the menu are written here once, for every inner page. The Agenda (index.html) uses the same list. */
var SITE = {
  title: "ARM5A",
  logo: "assets/img/arm5a-mark.png",       // the small mark (plain bar, phones)
  logoWide: "assets/img/arm5a-logo.png",   // the full logo (poster bar, wide screens)
  note: "site under construction..",   // small idle text, top right of the header (with a blinking cursor). "" = nothing. Remove at launch
  bar: "poster",                      // header style: "poster" = heavy letters with a hand-drawn line (wide screens); "plain" = the quiet bar
  links: [                       // [ "text", "link" ]  (link relative to the site root)
    ["Agenda",  "./"],
    ["Catalog", "catalog/"],
    ["Archive", "archive/"]
  ]
};
function $(id){ return document.getElementById(id); }
function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function buildSite(root, current, tab){
  SITE.root = root; SITE.here = /catalog/.test(current) ? 'catalog' : /archive/.test(current) ? 'archive' : 'agenda';
  var nav = $('site');
  if (SITE.bar === 'poster') {
    nav.classList.add('bar-poster'); document.documentElement.classList.add('bar-poster');
    if (!$('rough-svg')) {   // rough, scratchy edges for the heavy titles, closer to the logo (remove the filter line in pages.css to get clean edges)
      var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.id = 'rough-svg'; sv.setAttribute('width', '0'); sv.setAttribute('height', '0'); sv.setAttribute('aria-hidden', 'true'); sv.style.cssText = 'position:absolute;width:0;height:0';
      sv.innerHTML = '<filter id="rough" x="-4%" y="-8%" width="108%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.07 0.1" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" xChannelSelector="R" yChannelSelector="G"/></filter>';
      document.body.appendChild(sv);
    }
  }
  var logo = el('a', 'logo tinted'); logo.href = root || './'; logo.setAttribute('aria-label', SITE.title);
  logo.style.setProperty('--m', 'url("' + new URL(root + SITE.logo, document.baseURI).href + '")');   // absolute, because a url() in a custom property is read relative to the stylesheet
  logo.style.setProperty('--m2', 'url("' + new URL(root + SITE.logoWide, document.baseURI).href + '")');
  nav.appendChild(logo);
  nav.appendChild(el('span', 'site-btn sr', SITE.title));
  var mb = el('button', 'menu-btn'); mb.type = 'button'; mb.id = 'menu-btn'; mb.setAttribute('aria-label', 'Menu'); mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-controls', 'site-menu');
  mb.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 6 H16 M2 12 H16"/></svg>';
  var ul = el('ul', 'site-menu'); ul.id = 'site-menu';
  SITE.links.forEach(function(l){ var li = el('li'), a = el('a', '', l[0]); a.href = root + l[1]; if (l[1] === current) a.setAttribute('aria-current', 'page'); li.appendChild(a); ul.appendChild(li); });
  nav.appendChild(mb); nav.appendChild(ul);
  if (SITE.note) { var note = el('span', 'site-note', SITE.note); note.appendChild(el('i', 'cur')); nav.appendChild(note); }   // idle text, top right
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
/* SITE SEARCH INDEX: every event, catalogue entry and recording, read from the data files (agenda.js, catalog.js, archive.js).
   The search field filters the page you are on; the list that drops under it shows matches from the OTHER sections, each with a few specs. */
function slugOf(s){ return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function isoDate(d, y){ var g = String(d || '').replace(/\D/g, ''); if (g.length >= 8) return g.slice(0, 4) + '-' + g.slice(4, 6) + '-' + g.slice(6, 8); if (g.length === 4 && y) return y + '-' + g.slice(0, 2) + '-' + g.slice(2, 4); return String(d || ''); }
var _siteIdx = null;
function siteIndex(){
  if (_siteIdx) return _siteIdx;
  var out = [], base = SITE.root || './';
  function add(sec, title, specs, link, hay){ specs = specs.filter(Boolean); out.push({ sec: sec, title: title, specs: specs, link: link, text: norm([title].concat(specs, hay || []).join(' ')) }); }
  if (typeof AGENDA !== 'undefined') {
    var ly = '';
    AGENDA.forEach(function(b){ (Array.isArray(b) ? b : b.rows || []).forEach(function(r){
      var g = String(r[1] || '').replace(/\D/g, ''); if (g.length >= 8) ly = g.slice(0, 4);
      var tx = (r[2] && typeof TEXTS !== 'undefined' && TEXTS[r[2]]) || {}, title = String(r[0]).trim();
      add('Agenda', title, ['Agenda', isoDate(r[1], ly), tx.promoter || tx.place], base + (r[2] ? '#' + r[2] : '?q=' + encodeURIComponent(title)), [tx.lineup, tx.name, tx.credits, tx.place, [].concat(tx.text || []).join(' ')]);
    }); });
  }
  if (typeof CATALOG !== 'undefined') CATALOG.forEach(function(e){
    add('Catalog', e.artist + ' \u2014 ' + e.title, ['Catalog', e.format, e.year, e.price ? '\u20ac' + e.price : ''], base + 'catalog/#' + slugOf(e.code || e.title), [e.code, e.artist, e.type, e.text]);
  });
  if (typeof RECORDINGS !== 'undefined') RECORDINGS.forEach(function(r){
    add('Archive', r.tile || r.title, ['Archive', isoDate(r.date), r.code], base + 'archive/#' + slugOf(r.code || (r.date + ' ' + r.title)), [r.title, r.note]);
  });
  return (_siteIdx = out);
}
function buildSearch(label, onChange){
  var t = el('div', 'ag-tools'), box = el('div', 'ag-box'), q = el('input'), x = el('button', 'ag-x', '\u00d7'), cnt = el('span', 'ag-count'), b = el('button', 'srch-btn');
  q.type = 'search'; q.placeholder = 'SEARCH'; q.setAttribute('aria-label', label); q.autocomplete = 'off'; q.spellcheck = false;
  x.type = 'button'; x.hidden = true; x.setAttribute('aria-label', 'Clear search');
  b.type = 'button'; b.setAttribute('aria-label', label); b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.5" cy="7.5" r="5"/><path d="M11.3 11.3 L16 16"/></svg>';
  box.appendChild(q); box.appendChild(x); t.appendChild(box); t.appendChild(cnt); t.appendChild(b);
  var hits = el('ul', 'ag-hits'); hits.hidden = true; hits.setAttribute('role', 'listbox'); t.appendChild(hits); var act = -1;
  hits.addEventListener('mousedown', function(e){ e.preventDefault(); });       // clicking a result must not close the field first
  document.body.appendChild(t);
  function terms(){ return norm(q.value).split(/\s+/).filter(Boolean); }
  function links(){ return [].slice.call(hits.querySelectorAll('a')); }
  function mark(i){ var l = links(); if (!l.length) return; act = (i + l.length) % l.length; l.forEach(function(a, k){ a.classList.toggle('on', k === act); }); }
  function showHits(w){
    hits.textContent = ''; act = -1;
    var found = w.length ? siteIndex().filter(function(it){ return it.sec.toLowerCase() !== SITE.here && w.every(function(k){ return it.text.indexOf(k) !== -1; }); }) : [];
    if (!found.length) { hits.hidden = true; return; }
    hits.appendChild(el('li', 'ag-hh', found.length + (found.length === 1 ? ' match' : ' matches') + ' in the other sections'));
    found.slice(0, 8).forEach(function(it){
      var li = el('li'), a = el('a'); a.href = it.link; a.appendChild(el('b', null, it.title)); a.appendChild(el('span', null, it.specs.join('  \u00b7  '))); li.appendChild(a); hits.appendChild(li);
    });
    if (found.length > 8) hits.appendChild(el('li', 'ag-hh', '+ ' + (found.length - 8) + ' more: refine the search'));
    hits.hidden = false;
  }
  function run(){ x.hidden = !q.value; var w = terms(); onChange(w); showHits(w); }
  function open(o){ t.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (o) setTimeout(function(){ q.focus(); }, 60); else if (q.value) { q.value = ''; run(); } }
  b.addEventListener('click', function(){ open(!t.classList.contains('open')); });
  q.addEventListener('input', run);
  q.addEventListener('blur', function(){ setTimeout(function(){ if (!q.value && document.activeElement !== x && document.activeElement !== b) open(false); }, 120); });
  q.addEventListener('keydown', function(e){ if (e.key === 'ArrowDown') { e.preventDefault(); mark(act + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); mark(act < 0 ? -1 : act - 1); } else if (e.key === 'Enter' && act > -1) { e.preventDefault(); links()[act].click(); } if (e.key === 'Escape') { e.stopPropagation(); if (q.value) { q.value = ''; run(); } else { open(false); b.focus(); } } });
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
