/* DOCK: the player at the bottom of every page. No need to edit.
   - A slim bar that keeps playing while you move between pages (pages open without a reload).
   - "Expand" opens the player view: Archive (recordings) or Radio (the playlist in assets/data/radio.js).
   - Recordings come from assets/data/archive.js, the radio playlist from assets/data/radio.js.
   Pages talk to it through window.ARM5A (see the end of this file). */
(function(){
  if (window.ARM5A) return;
  var ROOT = new URL('../../', document.currentScript.src);          // the site root (this file lives in assets/js/)
  var noop = function(){};

  /* ---------- listeners of the page itself are tracked, so they can be dropped when the next page opens ---------- */
  var origWAdd = window.addEventListener, origWRem = window.removeEventListener;
  var origDAdd = document.addEventListener, origDRem = document.removeEventListener;
  var tracked = [];
  window.addEventListener = function(t, f, o){ tracked.push([window, t, f, o]); return origWAdd.call(window, t, f, o); };
  document.addEventListener = function(t, f, o){ tracked.push([document, t, f, o]); return origDAdd.call(document, t, f, o); };
  function onW(t, f, o){ origWAdd.call(window, t, f, o); }
  function onD(t, f, o){ origDAdd.call(document, t, f, o); }
  function untrack(){ tracked.forEach(function(x){ (x[0] === window ? origWRem : origDRem).call(x[0], x[1], x[2], x[3]); }); tracked = []; }

  /* ---------- small helpers ---------- */
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function abs(u){ return /^(https?:)?\/\//.test(u) ? u : new URL(u, ROOT).href; }
  function fmt(s){ if (!isFinite(s) || s == null) return '--:--'; s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
  function clock(ms){ return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); }
  function dtxt(d){ return String(d).replace(/\s*\.\s*/g, '-'); }      // "2026 . 06 . 15" shown as "2026-06-15", like the catalogue numbers
  function dateKey(d){ return String(d).replace(/\D/g, ''); }
  function recId(r){ return String(r.code || (r.date + ' ' + r.title)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function loadScript(src){ return new Promise(function(ok, bad){ var s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
  var dataLoaded = {};
  function ensureData(name, global){ if (window[global] || dataLoaded[name]) return Promise.resolve(); return (dataLoaded[name] = loadScript(abs('assets/data/' + name + '.js')).catch(noop)); }

  /* ---------- state and events ---------- */
  var S = { mode: 'archive', view: 'archive', item: null, ridx: -1 };
  var subs = { state: [], time: [], meta: [] }, pageSubs = [];
  function emit(evt, a){ subs[evt].slice().forEach(function(f){ try { f(a); } catch (e) { console.error(e); } }); }
  var audio = document.createElement('audio'); audio.id = 'arm-audio'; audio.preload = 'none'; audio.setAttribute('data-keep', '');

  /* ---------- archive ---------- */
  function archive(){ return (window.RECORDINGS || []).slice().sort(function(a, b){ return dateKey(b.date) < dateKey(a.date) ? -1 : 1; }); }
  function recItem(r){ return { id: recId(r), kind: 'archive', title: r.title, sub: dtxt(r.date), code: r.code || '', src: abs(r.src), srcAlt: r.srcAlt ? abs(r.srcAlt) : '' }; }
  function online(){ return archive().filter(function(r){ return !!r.src; }); }
  function archiveStep(d){
    var list = online(), at = -1; list.forEach(function(r, i){ if (S.item && S.item.id === recId(r)) at = i; });
    var r = list[at + d]; if (r) playRec(r);
  }

  /* ---------- radio: everybody hears the same thing at the same time ---------- */
  function R(){ return window.RADIO || { tracks: [] }; }
  function radioOn(){ return R().tracks && R().tracks.length > 0; }
  function radioSync(){ return R().tracks.every(function(t){ return t.duration > 0; }); }
  function radioPos(now){
    var T = R().tracks, total = 0; T.forEach(function(t){ total += t.duration || 0; });
    if (!radioSync()) return { i: 0, off: 0, total: 0, sync: false };
    var ep = Date.parse(R().epoch || '2026-01-01T00:00:00Z') || 0, t = (((now - ep) / 1000) % total + total) % total, i = 0;
    while (i < T.length - 1 && t >= T[i].duration) { t -= T[i].duration; i++; }
    return { i: i, off: t, total: total, sync: true };
  }
  function shows(){ return (R().shows || []).map(function(x){ var a = Date.parse(x.start); return { a: a, b: a + (x.minutes || 60) * 60000, title: x.title, by: x.by || '' }; }).filter(function(x){ return isFinite(x.a); }).sort(function(x, y){ return x.a - y.a; }); }
  function showNow(){ var n = Date.now(), r = shows().filter(function(x){ return n >= x.a && n < x.b; }); return r[0] || null; }
  function radioTitle(){ var w = showNow(); return w ? w.title : 'On air'; }      // the tracks stay secret
  function radioItem(i){ var t = R().tracks[i]; return { id: 'radio:' + i, kind: 'radio', title: radioTitle(), sub: '', hidden: true, _t: t.title, code: '', src: abs(t.src), srcAlt: '', dur: t.duration || 0 }; }

  /* ---------- playing ---------- */
  function load(item, at){
    S.item = item; S.mode = item.kind;
    audio.innerHTML = ''; audio.src = item.src;
    if (item.srcAlt) { var s = document.createElement('source'); s.src = item.srcAlt; audio.appendChild(s); }
    audio.preload = 'metadata';
    var go = function(){ audio.removeEventListener('loadedmetadata', go); if (at) { try { audio.currentTime = at; } catch (e) {} } audio.play().catch(noop); };
    audio.addEventListener('loadedmetadata', go);
    audio.load(); lastCheck = Date.now();
    media(item); emit('state'); paint();
  }
  function playRec(r, at){ if (!r.src) return; S.view = 'archive'; var it = recItem(r); if (S.item && S.item.id === it.id) { if (at != null) audio.currentTime = at; if (audio.paused) audio.play().catch(noop); return; } load(it, at || 0); }
  function startRadio(){
    return ensureData('radio', 'RADIO').then(function(){
      S.view = 'radio';
      if (!radioOn()) { paint(); return; }
      var p = radioPos(Date.now()); S.ridx = p.i; load(radioItem(p.i), p.off);
    });
  }
  function toggle(){
    if (!S.item) { if (radioOn()) startRadio(); else open(); return; }
    if (audio.paused) { if (S.item.kind === 'radio') startRadio(); else audio.play().catch(noop); } else audio.pause();
  }
  var lastCheck = 0;
  audio.addEventListener('play', function(){ emit('state'); paint(); });
  audio.addEventListener('pause', function(){ emit('state'); paint(); });
  audio.addEventListener('loadedmetadata', function(){ if (S.item && isFinite(audio.duration)) emit('meta', { id: S.item.id, duration: audio.duration }); paint(); });
  audio.addEventListener('error', function(){ if (audio.getAttribute('src')) { S.err = true; paint(); } });
  audio.addEventListener('playing', function(){ S.err = false; });
  audio.addEventListener('ended', function(){
    if (S.item && S.item.kind === 'radio') {
      var T = R().tracks, p = radioPos(Date.now()), i = p.sync ? p.i : (S.ridx + 1) % T.length;
      if (p.sync && i === S.ridx) i = (S.ridx + 1) % T.length;            // the clock has not moved on yet: take the next one
      S.ridx = i; load(radioItem(i), p.sync && i === p.i ? p.off : 0);
    } else { emit('state'); paint(); }
  });
  audio.addEventListener('timeupdate', function(){
    emit('time', audio.currentTime); paintTime();
    if (S.item && S.item.kind === 'radio' && !audio.paused && Date.now() - lastCheck > 8000) {   // keep the radio in step with the clock
      lastCheck = Date.now(); var p = radioPos(Date.now());
      if (p.sync) { if (p.i !== S.ridx) { S.ridx = p.i; load(radioItem(p.i), p.off); } else if (Math.abs(audio.currentTime - p.off) > 3) audio.currentTime = p.off; }
    }
  });
  function media(item){
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: item.kind === 'radio' ? radioTitle() : item.title, artist: item.kind === 'radio' ? (R().name || 'ARM5A Radio') : 'ARM5A Archive', album: item.sub || '' });
      navigator.mediaSession.setActionHandler('play', function(){ toggle(); });
      navigator.mediaSession.setActionHandler('pause', function(){ audio.pause(); });
      navigator.mediaSession.setActionHandler('previoustrack', item.kind === 'archive' ? function(){ archiveStep(1); } : null);
      navigator.mediaSession.setActionHandler('nexttrack', item.kind === 'archive' ? function(){ archiveStep(-1); } : null);
      navigator.mediaSession.setActionHandler('seekto', item.kind === 'archive' ? function(d){ audio.currentTime = d.seekTime; } : null);
    } catch (e) {}
  }

  /* ---------- the dock (slim bar) and the player view ---------- */
  var dock, full, ui = {}, fu = {};
  function build(){
    document.body.classList.add('dk-on');
    dock = el('div'); dock.id = 'dock'; dock.setAttribute('data-keep', ''); dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Player');
    dock.innerHTML = '<div class="dk-track" id="dk-track" role="slider" tabindex="-1" aria-label="Position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="dk-fill" id="dk-fill"></div></div>' +
      '<div class="dk-in"><button type="button" class="dk-play" id="dk-play">Play</button>' +
      '<div class="dk-now"><span class="dk-src" id="dk-src"></span><span class="dk-title" id="dk-title"></span></div>' +
      '<span class="dk-time" id="dk-time"></span>' +
      '<button type="button" class="dk-radio" id="dk-radio" aria-pressed="false">Radio</button>' +
      '<button type="button" class="dk-open" id="dk-open" aria-label="Expand the player" aria-expanded="false"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 9 L7 4 L12 9"/></svg></button></div>';
    full = el('div'); full.id = 'dk-full'; full.setAttribute('data-keep', ''); full.hidden = true; full.setAttribute('role', 'dialog'); full.setAttribute('aria-label', 'Player');
    full.innerHTML = '<div class="fl-top"><span class="fl-brand">ARM5A</span>' +
      '<div class="seg fl-seg"><button type="button" data-v="archive">Archive</button><button type="button" data-v="radio">Radio</button></div>' +
      '<button type="button" class="fl-close" id="fl-close">Close &times;</button></div>' +
      '<div class="fl-main"><p class="fl-kicker" id="fl-kicker"></p><h2 class="fl-title" id="fl-title"></h2><p class="fl-sub" id="fl-sub"></p>' +
      '<div class="fl-bar" id="fl-bar"><div class="fl-track" id="fl-track" role="slider" tabindex="0" aria-label="Position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="fl-fill" id="fl-fill"></div></div><span class="fl-time" id="fl-time"></span></div>' +
      '<div class="fl-ctl"><button type="button" id="fl-prev">Prev</button><button type="button" class="fl-play" id="fl-play">Play</button><button type="button" id="fl-next">Next</button></div>' +
      '<p class="fl-msg" id="fl-msg"></p><div class="fl-list" id="fl-list"></div></div>';
    document.body.appendChild(dock); document.body.appendChild(full); document.body.appendChild(audio);
    ['track', 'fill', 'play', 'src', 'title', 'time', 'radio', 'open'].forEach(function(k){ ui[k] = document.getElementById('dk-' + k); });
    ['kicker', 'title', 'sub', 'bar', 'track', 'fill', 'time', 'prev', 'play', 'next', 'msg', 'list', 'close'].forEach(function(k){ fu[k] = document.getElementById('fl-' + k); });
    ui.play.addEventListener('click', toggle);
    ui.radio.addEventListener('click', function(){ if (S.item && S.item.kind === 'radio') toggle(); else startRadio(); });
    ui.open.addEventListener('click', open);
    fu.close.addEventListener('click', close);
    fu.play.addEventListener('click', toggle);
    fu.prev.addEventListener('click', function(){ archiveStep(-1); });
    fu.next.addEventListener('click', function(){ archiveStep(1); });
    [].forEach.call(full.querySelectorAll('[data-v]'), function(b){ b.addEventListener('click', function(){ setView(b.dataset.v); }); });
    function seek(tr, x){ if (!S.item || S.item.kind !== 'archive' || !audio.duration) return; var r = tr.getBoundingClientRect(); audio.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * audio.duration; }
    [ui.track, fu.track].forEach(function(tr){ var drag = false;
      tr.addEventListener('pointerdown', function(e){ drag = true; tr.setPointerCapture(e.pointerId); seek(tr, e.clientX); });
      tr.addEventListener('pointermove', function(e){ if (drag) seek(tr, e.clientX); });
      tr.addEventListener('pointerup', function(){ drag = false; });
      tr.addEventListener('keydown', function(e){ if (!audio.duration || S.item.kind !== 'archive') return; if (e.key === 'ArrowRight') audio.currentTime += 10; if (e.key === 'ArrowLeft') audio.currentTime -= 10; });
    });
    onD('keydown', function(e){
      if (e.key === 'Escape' && !full.hidden) { close(); return; }
      if (e.code === 'Space' && S.item && !/^(BUTTON|INPUT|TEXTAREA|SELECT|A)$/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); toggle(); }
    });
    paint();
  }
  function setView(v){
    if (v === 'radio') { startRadio(); return; }
    S.view = 'archive'; ensureData('archive', 'RECORDINGS').then(function(){ if (S.item && S.item.kind === 'radio') audio.pause(); paint(); });
  }
  function open(){
    ensureData('archive', 'RECORDINGS').then(ensureData.bind(null, 'radio', 'RADIO')).then(function(){
      if (S.item) S.view = S.item.kind; else if (S.view === 'radio' && !radioOn()) S.view = 'archive';
      var hd = document.querySelector('.site'); full.style.top = (hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) : 0) + 'px';   // the view stops under the header, so the navigation stays
      full.hidden = false; void full.offsetHeight; full.classList.add('in'); document.documentElement.classList.add('dk-lock'); ui.open.setAttribute('aria-expanded', 'true'); paint(); fu.close.focus();
    });
  }
  var closing = null;
  function close(){
    full.classList.remove('in'); clearTimeout(closing);
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    closing = setTimeout(function(){ if (!full.classList.contains('in')) full.hidden = true; }, still ? 0 : 260);
    document.documentElement.classList.remove('dk-lock'); ui.open.setAttribute('aria-expanded', 'false'); ui.open.focus(); }

  function playing(){ return !audio.paused && !!S.item; }
  function paintTime(){
    if (!dock) return;
    var it = S.item, d = audio.duration, c = audio.currentTime, p = d ? c / d : 0, rad = it && it.kind === 'radio';
    ui.fill.style.width = (p * 100) + '%'; ui.track.setAttribute('aria-valuenow', Math.round(p * 100));
    ui.time.textContent = !it ? '' : rad ? 'LIVE' : fmt(c) + ' / ' + fmt(d);
    ui.track.style.cursor = rad ? 'default' : 'pointer';
    if (!full.hidden) {
      fu.fill.style.width = (p * 100) + '%'; fu.track.setAttribute('aria-valuenow', Math.round(p * 100));
      fu.time.textContent = !it ? '' : (rad ? 'LIVE \u00b7 ' : '') + fmt(c) + ' / ' + fmt(d);
    }
  }
  function paint(){
    if (!dock) return;
    var it = S.item, on = playing(), rad = it && it.kind === 'radio';
    ui.play.textContent = on ? 'Pause' : 'Play'; ui.play.setAttribute('aria-pressed', on);
    ui.src.textContent = !it ? '' : rad ? (R().name || 'Radio') : 'Archive';
    ui.title.textContent = !it ? (radioOn() ? 'Radio \u00b7 off' : 'Nothing playing') : (S.err ? 'File not found' : (rad ? radioTitle() : it.title));
    ui.radio.setAttribute('aria-pressed', !!(rad && on)); ui.radio.hidden = false;
    dock.classList.toggle('on', on);
    paintTime();
    if (full.hidden) return;
    [].forEach.call(full.querySelectorAll('[data-v]'), function(b){ b.setAttribute('aria-pressed', b.dataset.v === S.view); });
    var showItem = it && it.kind === S.view, radView = S.view === 'radio';
    fu.kicker.textContent = radView ? (radioOn() ? 'On air \u00b7 ' + (R().name || 'Radio') : 'Radio') : 'Archive';
    fu.title.textContent = showItem ? (S.err ? 'File not found' : (radView ? radioTitle() : it.title)) : (radView ? (radioOn() ? '' : 'Off air') : 'Choose a recording');
    fu.sub.textContent = showItem ? (radView ? (showNow() && showNow().by || '') : [it.code, it.sub].filter(Boolean).join(' \u00b7 ')) : (radView && !radioOn() ? 'The radio has no playlist yet.' : '');
    fu.bar.hidden = !showItem || radView; fu.track.style.pointerEvents = radView ? 'none' : '';
    fu.prev.hidden = fu.next.hidden = radView;
    fu.play.textContent = showItem && on ? 'Pause' : 'Play'; fu.play.hidden = radView && !radioOn();
    fu.msg.textContent = '';
    paintList(); paintTime();
  }
  function paintList(){
    var box = fu.list; box.textContent = ''; box.className = 'fl-list';
    if (S.view === 'radio') {
      var W = shows().filter(function(x){ return x.b > Date.now(); }); if (!W.length) return;
      box.className = 'fl-list shows'; box.appendChild(el('p', 'fl-h', 'Shows'));
      W.slice(0, 12).forEach(function(x){
        var d = new Date(x.a), on = Date.now() >= x.a, row = el('div', 'fl-row' + (on ? ' on' : ''));
        row.appendChild(el('span', 'a', on ? 'Now' : d.toLocaleDateString([], { day: '2-digit', month: '2-digit' }).replace(/[\/.]/g, '-') + ' \u00b7 ' + clock(x.a)));
        row.appendChild(el('span', 'b', x.title + (x.by ? ' \u2014 ' + x.by : ''))); row.appendChild(el('span', 'c', ''));
        box.appendChild(row);
      });
      return;
    }
    var L = archive(); if (!L.length) return;
    box.appendChild(el('p', 'fl-h', 'Recordings'));
    var here0 = new URL(location.href), onArchive = /\/archive\/?$|\/archive\/index\.html$/.test(here0.pathname);
    L.forEach(function(r){
      var id = recId(r), row = el('div', 'fl-row' + (S.item && S.item.id === id ? ' on' : '') + (r.src ? '' : ' off'));
      var play = el('button', 'pl'); play.type = 'button'; play.disabled = !r.src;
      play.appendChild(el('span', 'a', r.code || '\u2014')); play.appendChild(el('span', 'b', r.title)); play.appendChild(el('span', 'c', r.src ? dtxt(r.date) : 'Not online'));
      play.addEventListener('click', function(){ if (S.item && S.item.id === id) toggle(); else playRec(r); });
      var info = el('a', 'inf', 'info +'); info.href = abs('archive/') + '#' + id;
      info.addEventListener('click', function(e){
        e.preventDefault(); close();
        if (onArchive) location.hash = id; else navigate(info.href, true);
      });
      row.appendChild(play); row.appendChild(info); box.appendChild(row);
    });
  }
  var tick = null;
  function ticker(){ clearInterval(tick); tick = setInterval(function(){ if (S.item && S.item.kind === 'radio') paint(); }, 30000); }

  /* ---------- opening pages without a reload, so the sound goes on ---------- */
  var here = location.pathname + location.search;
  var loadedSrc = {}; [].forEach.call(document.scripts, function(s){ if (s.src) loadedSrc[s.src] = true; });
  function isFont(n){ return /fonts\.(googleapis|gstatic)\.com/.test(n.href || ''); }
  function pageStyles(root){ return [].filter.call(root.querySelectorAll('style, link[rel~="stylesheet"]'), function(n){ return !n.hasAttribute('data-keep') && !isFont(n); }); }
  function navigate(href, push){
    if (!full.hidden) close();                                   // going to another page from the open view: close it
    var u = new URL(href, location.href), failed = function(){ location.href = u.href; };
    return fetch(u.href, { credentials: 'same-origin' }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.text(); }).then(function(html){
      var doc = new DOMParser().parseFromString(html, 'text/html');
      // stylesheets that are files: load them first (switched off), so the page does not flash
      var olds = pageStyles(document.head), wanted = [], waits = [];
      pageStyles(doc.head).forEach(function(n){
        if (n.tagName === 'LINK') {
          var h = new URL(n.getAttribute('href'), u).href, same = olds.filter(function(o){ return o.tagName === 'LINK' && o.href === h; })[0];
          if (same) { wanted.push({ keep: same }); return; }
          var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.media = 'not all';
          waits.push(new Promise(function(ok){ l.onload = l.onerror = ok; })); document.head.appendChild(l); wanted.push({ link: l });
        } else wanted.push({ css: n.textContent });
      });
      return Promise.race([Promise.all(waits), new Promise(function(ok){ setTimeout(ok, 3000); })]).then(function(){
        // external scripts that are not loaded yet (in order), then all the inline code of the page together
        var ext = [], code = [];
        [].forEach.call(doc.querySelectorAll('script'), function(s){
          if (s.getAttribute('src')) { var a = new URL(s.getAttribute('src'), u).href; if (!loadedSrc[a]) { loadedSrc[a] = true; ext.push(a); } }
          else code.push(s.textContent);
        });
        return ext.reduce(function(p, a){ return p.then(function(){ return loadScript(a); }); }, Promise.resolve()).then(function(){
          // ---- the swap ----
          if (push) history.pushState(null, '', u.href);
          here = location.pathname + location.search;
          untrack(); subs.state = subs.state.filter(function(f){ return !pageSubs.some(function(x){ return x[1] === f; }); });
          subs.time = subs.time.filter(function(f){ return !pageSubs.some(function(x){ return x[1] === f; }); });
          subs.meta = subs.meta.filter(function(f){ return !pageSubs.some(function(x){ return x[1] === f; }); }); pageSubs = [];
          var keep = wanted.filter(function(w){ return w.keep; }).map(function(w){ return w.keep; });
          olds.forEach(function(o){ if (keep.indexOf(o) < 0) o.remove(); });
          wanted.forEach(function(w){ if (w.link) w.link.media = 'all'; else if (w.css != null) { var st = document.createElement('style'); st.textContent = w.css; document.head.appendChild(st); } });
          [].slice.call(document.body.childNodes).forEach(function(n){ if (!(n.nodeType === 1 && n.hasAttribute('data-keep'))) n.remove(); });
          var first = dock;
          [].slice.call(doc.body.childNodes).forEach(function(n){ if (n.nodeType === 1 && n.tagName === 'SCRIPT') return; document.body.insertBefore(document.importNode(n, true), first); });
          document.body.className = (doc.body.className + ' dk-on').trim();
          document.documentElement.removeAttribute('data-theme');
          document.title = doc.title;
          window.scrollTo(0, 0);
          try { (new Function(code.join('\n;\n')))(); } catch (err) { console.error(err); location.reload(); return; }
          paint();
        });
      });
    }).catch(function(err){ console.error(err); failed(); });
  }
  onD('click', function(e){
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname.indexOf(ROOT.pathname) !== 0 || !/(\/|\.html?)$/.test(u.pathname)) return;
    if (u.pathname + u.search === here) return;                       // only the #part changes: the page handles it
    e.preventDefault(); navigate(u.href, true);
  });
  onW('popstate', function(){ if (location.pathname + location.search !== here) navigate(location.href, false); });

  /* ---------- start ---------- */
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = abs('assets/css/dock.css'); css.setAttribute('data-keep', '');
  document.head.appendChild(css);
  function start(){ build(); ticker(); ensureData('radio', 'RADIO').then(paint); }
  if (document.body) start(); else onD('DOMContentLoaded', start);

  /* ---------- what a page can use ---------- */
  window.ARM5A = {
    root: ROOT.href,
    recId: recId,
    playRec: playRec,                       // playRec(recording, startSeconds)
    toggle: toggle,
    startRadio: startRadio,
    open: open, close: close,
    current: function(){ return S.item; },
    playing: playing,
    time: function(){ return audio.currentTime; },
    on: function(evt, fn){ subs[evt].push(fn); pageSubs.push([evt, fn]); }   // 'state', 'time', 'meta'; dropped when the next page opens
  };
})();
