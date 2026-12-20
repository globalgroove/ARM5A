/* SHARED SCRIPT of the inner pages (Catalog, Archive): the header bar, its menu and the side tab. No need to edit.
   The sections of the menu are written here once, for every inner page. The agenda (index.html) keeps its own list in PAGE.site.links. */
var SITE = {
  title: "ARM5A",
  logo: "assets/img/arm5a-mark.png",
  links: [                       // [ "text", "link" ]  (link relative to the site root)
    ["Catalog", "catalog/"],
    ["Archive", "archive/"],
    ["Bunker",  "bunker/"],
    ["Info",    "info/"]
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
