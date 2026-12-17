/* DL 2027 — Finitions interactives (micro-animations).
   Couche purement additive : aucun contenu, aucune donnée, aucun gestionnaire existant n'est modifié.
   Tout se désactive depuis Paramètres > Animations, et automatiquement si l'appareil demande « réduire les animations ».
   Effets : Liquid Heart, Skeleton, Toggle squash & stretch, Segmented control, Morphing button, Hold to confirm,
   Expanding search, Magnetic button, Menu transform-origin, Velocity tilt. */
(function () {
  var D = document, H = D.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)'), FINE = matchMedia('(hover: hover) and (pointer: fine)');
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var FX = window.FX = { on: false };
  function sync() { FX.on = ls.get('dl2027-fx') !== '0' && !RM.matches; H.classList.toggle('fx-on', FX.on); }
  sync(); RM.addEventListener && RM.addEventListener('change', sync);
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ESC = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- 1. Segmented control : pastille qui glisse ---------- */
  var PREV = {};
  function oneRow(g, bs) { var t = bs[0].offsetTop; return bs.every(function (b) { return Math.abs(b.offsetTop - t) < 4; }); }
  function place(g, animate) {
    var ind = g._fxInd, on = g.querySelector('button[aria-pressed="true"]'); if (!ind) return;
    if (!on || !on.offsetWidth) { ind.style.opacity = 0; return; }
    var l = on.offsetLeft, t = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight;
    ind.style.opacity = 1; ind.style.transition = animate ? '' : 'none';
    ind.style.transform = 'translate(' + l + 'px,' + t + 'px)'; ind.style.width = w + 'px'; ind.style.height = h + 'px';
    g._fxPos = { l: l, t: t, w: w, h: h };
  }
  function segs(root) {
    var cnt = {};
    $$('.seg, .chips', root).forEach(function (g) {
      var bs = $$(':scope > button[aria-pressed]', g); if (bs.length < 2 || g.classList.contains('fx-seg')) return;
      if (!g.offsetWidth || !oneRow(g, bs)) return;
      var k = (bs[0].dataset.act || '') + '|' + (bs[0].dataset.m || bs[0].dataset.f || '') + '|' + g.className, n = cnt[k] = (cnt[k] || 0) + 1; k += '#' + n;
      g.classList.add('fx-seg'); var ind = D.createElement('i'); ind.className = 'fx-ind'; ind.setAttribute('aria-hidden', 'true'); g.insertBefore(ind, g.firstChild); g._fxInd = ind; g._fxKey = k;
      var p = PREV[k];
      if (p && FX.on) { ind.style.transition = 'none'; ind.style.transform = 'translate(' + p.l + 'px,' + p.t + 'px)'; ind.style.width = p.w + 'px'; ind.style.height = p.h + 'px'; ind.getBoundingClientRect(); requestAnimationFrame(function () { place(g, true); PREV[k] = g._fxPos; }); }
      else { place(g, false); PREV[k] = g._fxPos; }
    });
  }
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { $$('.fx-seg').forEach(function (g) { place(g, false); }); }, 120); });

  /* ---------- 2. Toggle squash & stretch ---------- */
  function sw(on, label, id) { return '<button type="button" class="fx-sw" role="switch" id="' + id + '" aria-checked="' + on + '"><i></i></button><label for="' + id + '">' + ESC(label) + '</label>'; }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.fx-sw'); if (!b) return;
    var on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on);
    b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
    if (b.id === 'fx-sw-fx') { ls.set('dl2027-fx', on ? '1' : '0'); sync(); }
    if (b.id === 'fx-sw-fav') { FX.favOnly = on; favFilter(); }
  });
  D.addEventListener('animationend', function (e) { if (e.target.classList && e.target.classList.contains('fx-sw')) e.target.classList.remove('go'); });
  function settingsSwitch(root) {
    var sh = $('#sheetBody', root || D); if (!sh || !$('[data-act="theme"]', sh) || $('.fx-set', sh)) return;
    var s = D.createElement('div'); s.className = 'set-sec fx-set'; s.innerHTML = '<h3>Animations</h3><div class="fx-row">' + sw(ls.get('dl2027-fx') !== '0', 'Effets visuels et animations', 'fx-sw-fx') + '</div><p class="hint" style="margin:0">Désactive les animations (cœur liquide, inclinaison, aimant…) si tu préfères une interface plus statique. Elles se coupent aussi seules si ton appareil demande de réduire les animations.</p>';
    var anchor = $$('.set-sec', sh)[1]; anchor ? anchor.parentNode.insertBefore(s, anchor.nextSibling) : sh.appendChild(s);
  }

  /* ---------- 3. Liquid heart (favoris d'actualités, enregistrés sur l'appareil) ---------- */
  var HEART = 'M16 28.5C16 28.5 2.5 20 2.5 10.6 2.5 6.3 5.8 3.2 9.6 3.2c2.5 0 4.9 1.3 6.4 3.7 1.5-2.4 3.9-3.7 6.4-3.7 3.8 0 7.1 3.1 7.1 7.4C29.5 20 16 28.5 16 28.5z';
  var FAV = (function () { try { return JSON.parse(ls.get('dl2027-fav') || '[]'); } catch (e) { return []; } })();
  var isFav = function (k) { return FAV.indexOf(k) >= 0; };
  FX.favGet = function () { return FAV.slice(); };
  FX.favSet = function (arr) { FAV = arr.slice(); ls.set('dl2027-fav', JSON.stringify(FAV)); $$('.fx-heart').forEach(function (h) { var on = isFav(h.dataset.k); h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris'); }); favFilter(); };
  function heartSvg(on) {
    var wave = 'M0 5Q4 1 8 5T16 5T24 5T32 5T40 5T48 5T56 5T64 5V44H0Z', dr = '';
    for (var i = 0; i < 7; i++) { var a = (i / 7) * Math.PI * 2 + .4, d = 15 + (i % 3) * 4; dr += '<circle cx="16" cy="14" r="' + (2.2 + (i % 2)) + '" style="--dx:' + (Math.cos(a) * d).toFixed(1) + 'px;--dy:' + (Math.sin(a) * d).toFixed(1) + 'px"/>'; }
    return '<svg viewBox="-8 -8 48 48" width="28" height="28" aria-hidden="true" focusable="false"><defs><clipPath id="fxc"><path d="' + HEART + '"/></clipPath></defs><g class="hb"><path class="ho" d="' + HEART + '"/><g clip-path="url(#fxc)"><g class="lv"><path class="w1" d="' + wave + '"/><path class="w2" d="' + wave + '"/></g></g></g><g class="dr" filter="url(#fxgoo)">' + dr + '</g></svg>';
  }
  function heartBtn(key) { var b = D.createElement('button'); b.type = 'button'; b.className = 'fx-heart'; b.dataset.k = key; var on = isFav(key); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris'); b.innerHTML = heartSvg(on); return b; }
  function hearts(root) {
    $$('li.news', root).forEach(function (li) { if ($('.fx-heart', li)) return; var a = $('a[href]', li); if (a) li.appendChild(heartBtn(a.getAttribute('href'))); });
    $$('article.nd', root).forEach(function (n) { if ($('.fx-heart', n)) return; var a = $('a.btn.primary[href]', n); if (a) n.insertBefore(heartBtn(a.getAttribute('href')), n.firstChild); });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.fx-heart'); if (!b) return; e.preventDefault(); e.stopPropagation();
    var k = b.dataset.k, on = !isFav(k); if (on) FAV.push(k); else FAV = FAV.filter(function (x) { return x !== k; }); ls.set('dl2027-fav', JSON.stringify(FAV));
    $$('.fx-heart').forEach(function (h) { if (h.dataset.k === k) { h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris'); } });
    b.classList.remove('beat', 'splash'); void b.offsetWidth; if (FX.on) b.classList.add(on ? 'splash' : 'beat'); favFilter(); try { FX.favHook && FX.favHook(k, on); } catch (x) { }
  }, true);
  function favFilter() {
    var list = $('ul.grid-list'); if (!list || !$('li.news', list)) return;
    var any = false, lis = $$('li.news', list);
    lis.forEach(function (li) { var a = $('a[href]', li), keep = !FX.favOnly || (a && isFav(a.getAttribute('href'))); li.style.display = keep ? '' : 'none'; if (keep) any = true; });
    var m = $('.fx-nofav'); if (FX.favOnly && !any) { if (!m) { m = D.createElement('div'); m.className = 'empty fx-nofav'; m.innerHTML = '<p>Aucun favori pour l\'instant. Touche le cœur d\'une actualité pour la garder ici.</p>'; list.parentNode.insertBefore(m, list.nextSibling); } } else if (m) m.remove();
  }
  function favSwitch(root) {
    var ch = $$('.chips', root).filter(function (c) { return $('[data-act="news-filter"]', c); })[0]; if (!ch || $('.fx-favrow', ch.parentNode) || !$('li.news', root)) return;
    var r = D.createElement('div'); r.className = 'fx-row fx-favrow'; r.innerHTML = sw(!!FX.favOnly, 'Favoris uniquement', 'fx-sw-fav'); ch.parentNode.appendChild(r);
  }

  /* ---------- 4. Skeleton : états de chargement ---------- */
  function skeleton(root) {
    $$('.empty p', root).forEach(function (p) {
      if (!/^Chargement/.test(p.textContent.trim()) || p.parentNode.querySelector('.skels')) return;
      var s = D.createElement('div'); s.className = 'skels fx-sk'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<div class="skel" style="height:92px"></div><div class="skel" style="height:92px"></div><div class="skel" style="height:92px"></div>'; p.parentNode.appendChild(s);
    });
  }

  /* ---------- 5. Morphing button ---------- */
  D.addEventListener('click', function (e) {
    if (!FX.on) return; var b = e.target.closest && e.target.closest('.btn.primary'); if (!b || b.disabled || b.classList.contains('fx-morph')) return;
    var f = b.form; if (f && !(b.type === 'submit' && f.checkValidity())) return;
    if (!(b.type === 'submit' || /^log-|^add-|^tour-|^evt-save|^push-/.test(b.dataset.act || ''))) return;
    b.style.setProperty('--fx-w', b.offsetWidth + 'px'); b.classList.add('fx-morph');
    setTimeout(function () { b.classList.remove('fx-morph'); }, 900);
  });

  /* ---------- 6. Hold to confirm ---------- */
  var HOLD = '[data-act="del-panel-ok"],[data-act="evt-del-ok"],[data-act="logout"]', ht = null;
  function hint(b) {
    var old = $('.fx-hint'); old && old.remove(); var r = b.getBoundingClientRect(), h = D.createElement('div'); h.className = 'fx-hint'; h.setAttribute('role', 'status'); h.textContent = 'Maintenez appuyé pour confirmer';
    h.style.left = clamp(r.left + r.width / 2, 110, innerWidth - 110) + 'px'; h.style.top = Math.max(8, r.top - 38) + 'px'; D.body.appendChild(h); setTimeout(function () { h.remove(); }, 1600);
    b.classList.remove('fx-shake'); void b.offsetWidth; b.classList.add('fx-shake');
  }
  function holdStop(b) { if (ht) { cancelAnimationFrame(ht.raf); ht = null; } if (b) { b.classList.remove('fx-holding'); b.style.removeProperty('--fx-p'); } }
  D.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest(HOLD); if (!b || e.button > 0) return; holdStop(ht && ht.b);
    var t0 = performance.now(), DUR = 750; b.classList.add('fx-holding'); ht = { b: b };
    (function tick(t) { if (!ht || ht.b !== b || !D.body.contains(b)) return; var p = clamp((t - t0) / DUR, 0, 1); b.style.setProperty('--fx-p', p);
      if (p >= 1) { holdStop(b); b._fxOk = true; if (navigator.vibrate) try { navigator.vibrate(18); } catch (x) { } b.click(); return; } ht.raf = requestAnimationFrame(tick); })(t0);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { D.addEventListener(ev, function (e) { if (ht && (ev !== 'pointerleave' || (e.target === ht.b))) holdStop(ht.b); }, true); });
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(HOLD); if (!b) return;
    if (b._fxOk || e.detail === 0) { b._fxOk = false; return; }
    e.stopImmediatePropagation(); e.preventDefault(); hint(b);
  }, true);
  D.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest(HOLD)) e.preventDefault(); });

  /* ---------- 7. Menu : transform-origin dynamique + fermeture animée ---------- */
  var lastTrig = null, snap = null;
  D.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('[data-act="bell"],[data-act="more"],[data-act="settings"],[data-act="profile"],.profile,.userchip,.iconbtn'); if (t) lastTrig = t.getBoundingClientRect(); }, true);
  function menus() {
    var w = $('#popwrap'), p = $('#pop'); if (!w || !p) return;
    if (!w.hidden) {
      var r = p.getBoundingClientRect(), desk = innerWidth >= 768, ox, oy;
      if (desk && lastTrig) { ox = clamp(lastTrig.left + lastTrig.width / 2 - r.left, 0, r.width); oy = clamp(lastTrig.top + lastTrig.height / 2 - r.top, -20, r.height); } else { ox = r.width / 2; oy = r.height; }
      p.style.transformOrigin = ox + 'px ' + oy + 'px'; p.classList.toggle('fx-spring', !!FX.on);
      if (!w._fxOpen) { w._fxOpen = true; if (FX.on) { p.classList.remove('fx-in'); void p.offsetWidth; p.classList.add('fx-in'); } }
      snap = { html: p.innerHTML, cls: p.className, r: r, origin: p.style.transformOrigin };
    } else if (w._fxOpen) {
      w._fxOpen = false;
      if (FX.on && snap) { var g = D.createElement('div'); g.className = snap.cls + ' fx-ghost'; g.innerHTML = snap.html; g.setAttribute('aria-hidden', 'true'); var s = g.style; s.position = 'fixed'; s.left = snap.r.left + 'px'; s.top = snap.r.top + 'px'; s.width = snap.r.width + 'px'; s.height = snap.r.height + 'px'; s.right = s.bottom = 'auto'; s.margin = 0; s.transformOrigin = snap.origin; s.zIndex = 46; D.body.appendChild(g); setTimeout(function () { g.remove(); }, 200); }
    }
  }

  /* ---------- 8 & 9. Magnetic button / Velocity tilt (souris uniquement) ---------- */
  var MAG = '.btn.primary,.dai-send,.iconbtn,.userchip,.ck-chip-home', TILT = '.tile,.hero,.dai-it,.jx-card,.ck-card,.card', cur = null, st = { vx: 0, vy: 0, x: 0, y: 0, t: 0 }, tilts = [], raf = 0, magEl = null;
  function release(el) { if (!el) return; el.style.transition = 'transform .5s cubic-bezier(.22,1.2,.36,1)'; el.style.transform = ''; setTimeout(function () { if (el.style.transform === '') el.style.transition = ''; }, 520); tilts = tilts.filter(function (t) { return t.el !== el; }); }
  function loop() {
    raf = 0; st.vx *= .88; st.vy *= .88;
    tilts.forEach(function (t) {
      var ry = clamp(st.vx * .3, -6, 6), rx = clamp(-st.vy * .3, -6, 6);
      t.rx += (rx - t.rx) * .16; t.ry += (ry - t.ry) * .16;
      t.el.style.transform = (t.base || '') + ' perspective(800px) rotateX(' + t.rx.toFixed(2) + 'deg) rotateY(' + t.ry.toFixed(2) + 'deg)';
    });
    if (tilts.length && (Math.abs(st.vx) > .05 || Math.abs(st.vy) > .05 || tilts.some(function (t) { return Math.abs(t.rx) + Math.abs(t.ry) > .05; }))) raf = requestAnimationFrame(loop);
  }
  D.addEventListener('pointermove', function (e) {
    if (!FX.on || e.pointerType !== 'mouse' || !FINE.matches) return;
    var dt = Math.max(8, e.timeStamp - (st.t || e.timeStamp - 16)); st.vx = st.vx * .6 + ((e.clientX - st.x) / dt * 16) * .4; st.vy = st.vy * .6 + ((e.clientY - st.y) / dt * 16) * .4; st.x = e.clientX; st.y = e.clientY; st.t = e.timeStamp;
    var el = e.target.closest && e.target.closest(TILT);
    if (el && el.closest('.leaflet-container,.popwrap,.sheet')) el = null;
    if (el !== cur) { release(cur); cur = el; if (el) { el.style.transition = 'transform .12s ease-out'; tilts.push({ el: el, rx: 0, ry: 0, base: el.matches('.news,.fiche-card') ? 'translateY(-2px)' : '' }); } }
    if (cur && !raf) raf = requestAnimationFrame(loop);
    var m = e.target.closest && e.target.closest(MAG);
    if (m !== magEl) { if (magEl) { magEl.style.transition = 'translate .45s cubic-bezier(.22,1.4,.36,1)'; magEl.style.translate = ''; } magEl = m; }
    if (m) { var r = m.getBoundingClientRect(); m.style.transition = 'translate .12s ease-out'; m.style.translate = clamp((e.clientX - r.left - r.width / 2) * .18, -7, 7).toFixed(1) + 'px ' + clamp((e.clientY - r.top - r.height / 2) * .28, -5, 5).toFixed(1) + 'px'; }
  }, { passive: true });
  D.addEventListener('pointerleave', function () { release(cur); cur = null; if (magEl) { magEl.style.translate = ''; magEl = null; } }, true);
  D.addEventListener('pointerdown', function () { if (cur) { release(cur); cur = null; } });

  /* ---------- 10. Barre de recherche extensible ---------- */
  D.addEventListener('focusin', function (e) { if (e.target.id === 'gq') $('#searchbox').classList.add('fx-open'); });
  D.addEventListener('focusout', function (e) { if (e.target.id === 'gq') $('#searchbox').classList.remove('fx-open'); });

  /* ---------- observation du rendu (idempotente) ---------- */
  var pend = 0;
  function pass() {
    pend = 0;
    try { var v = $('#view'), sb = $('#sheetBody'), pp = $('#pop'); [v, sb, pp].forEach(function (r) { if (r) { segs(r); } });
      if (v) { hearts(v); favSwitch(v); skeleton(v); favFilter(); } settingsSwitch(D); menus(); } catch (e) { }
  }
  new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(pass); }).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-pressed'] });
  D.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="fxgoo"><feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"/></filter></defs></svg>');
  pass();

  /* ---------- styles ---------- */
  var css = ':root{--fx-heart:#e0405a;--fx-ease:cubic-bezier(.22,1.2,.36,1)}'
    /* skeleton */
    + '.skel{position:relative;overflow:hidden;background:var(--surface2)!important;border-radius:12px;animation:none!important}.skel::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(100deg,transparent 20%,color-mix(in srgb,var(--fg) 8%,transparent) 50%,transparent 80%);animation:fxsk 1.5s ease-in-out infinite}.skel:nth-child(2)::after{animation-delay:.12s}.skel:nth-child(3)::after{animation-delay:.24s}@keyframes fxsk{to{transform:translateX(100%)}}@media (prefers-reduced-motion:reduce){.skel::after{animation:none}}'
    + '.fx-on .news-img,.fx-on .nd-img,.fx-on .hl-img{background:linear-gradient(100deg,var(--surface2) 30%,var(--line) 50%,var(--surface2) 70%);background-size:220% 100%;animation:fxbg 1.6s linear infinite}@keyframes fxbg{to{background-position:-220% 0}}.fx-sk{margin-top:8px}'
    /* segmented */
    + '.fx-seg{position:relative}.fx-seg>button{position:relative;z-index:1}.fx-ind{position:absolute;left:0;top:0;z-index:0;border-radius:10px;background:var(--navy);box-shadow:0 4px 12px rgba(24,21,120,.22);transition:transform .38s var(--fx-ease),width .38s var(--fx-ease),height .38s var(--fx-ease),opacity .2s;pointer-events:none}.chips.fx-seg .fx-ind{border-radius:99px}.fx-seg>button[aria-pressed="true"]{background:transparent!important;border-color:transparent!important;color:var(--on-navy)!important}.fx-seg>button{transition:color .25s,border-color .25s}'
    /* toggle squash & stretch */
    + '.fx-row{display:flex;align-items:center;gap:12px;min-height:44px}.fx-row label{font-weight:600;font-size:.92rem;cursor:pointer}.fx-sw{position:relative;flex:none;width:54px;height:32px;border-radius:99px;border:0;padding:0;cursor:pointer;background:var(--line);transition:background .3s;-webkit-tap-highlight-color:transparent}.fx-sw i{position:absolute;left:3px;top:3px;width:26px;height:26px;border-radius:99px;background:#fff;box-shadow:0 2px 6px rgba(24,21,120,.3);transform-origin:center;transition:transform .45s var(--fx-ease)}.fx-sw[aria-checked="true"]{background:var(--navy)}.fx-sw[aria-checked="true"] i{transform:translateX(22px);box-shadow:0 2px 6px rgba(24,21,120,.3),0 0 0 2px var(--gold)}'
    + '.fx-on .fx-sw.go i{animation:fxsq .5s var(--fx-ease)}.fx-on .fx-sw[aria-checked="true"].go i{animation-name:fxsq2}@keyframes fxsq{0%{width:26px}35%{width:40px;height:23px;top:4px}70%{width:24px;height:28px;top:2px}100%{width:26px}}@keyframes fxsq2{0%{width:26px;transform:translateX(0)}35%{width:40px;height:23px;top:4px;transform:translateX(10px)}70%{width:24px;height:28px;top:2px;transform:translateX(22px)}100%{width:26px;transform:translateX(22px)}}.fx-sw:active i{width:32px}.fx-sw[aria-checked="true"]:active i{width:32px;transform:translateX(16px)}.fx-sw:focus-visible{outline:3px solid var(--gold);outline-offset:2px}'
    /* liquid heart */
    + 'li.news{position:relative}.fx-heart{position:absolute;top:10px;right:10px;z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(6px);display:grid;place-items:center;cursor:pointer;padding:0;color:var(--fx-heart);-webkit-tap-highlight-color:transparent;transition:transform .2s,box-shadow .2s}.fx-heart:hover{box-shadow:0 4px 14px rgba(224,64,90,.28)}.fx-heart:active{transform:scale(.9)}article.nd>.fx-heart{position:absolute;top:12px;right:12px}article.nd{position:relative}.fx-heart svg{overflow:visible;display:block}.fx-heart .ho{fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}.fx-heart .lv{transform:translateY(40px);transition:transform .9s var(--fx-ease)}.fx-heart[aria-pressed="true"] .lv{transform:translateY(0)}.fx-heart .w1,.fx-heart .w2{fill:currentColor}.fx-heart .w2{opacity:.55;transform:translateY(-1.5px)}.fx-heart .dr circle{fill:currentColor;opacity:0;transform-origin:16px 14px}'
    + '.fx-on .fx-heart[aria-pressed="true"] .w1{animation:fxw 2.4s linear infinite}.fx-on .fx-heart[aria-pressed="true"] .w2{animation:fxw 3.4s linear infinite reverse}@keyframes fxw{to{transform:translateX(-32px)}}.fx-heart:not([aria-pressed="true"]) .lv{transition-duration:.5s}.fx-on .fx-heart.splash .hb{animation:fxbeat .75s var(--fx-ease)}.fx-on .fx-heart.beat .hb{animation:fxbeat2 .4s ease}.fx-on .fx-heart.splash .dr circle{animation:fxdrop .75s cubic-bezier(.2,.8,.3,1) both}@keyframes fxbeat{0%{transform:scale(.8,1.15)}30%{transform:scale(1.25,.85)}55%{transform:scale(.92,1.1)}100%{transform:scale(1)}}@keyframes fxbeat2{50%{transform:scale(.85)}}@keyframes fxdrop{0%{opacity:1;transform:translate(0,0) scale(1)}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.2)}}.fx-heart .hb{transform-box:fill-box;transform-origin:center}'
    + 'li.news .news-body h3{padding-right:46px}'
    /* morphing button */
    + '.btn.primary{position:relative;transition:border-radius .3s var(--fx-ease),width .3s var(--fx-ease),transform .15s,background .3s,border-color .2s}.fx-on .btn:active,.fx-on .chip:active,.fx-on .dai-chip:active{transform:scale(.97)}.fx-on .btn.primary.fx-morph{color:transparent!important;pointer-events:none;border-radius:99px;animation:fxmorph .9s var(--fx-ease)}.btn.primary.fx-morph::before{content:"";position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;animation:spin .6s linear 1}.btn.primary.fx-morph::after{content:"";position:absolute;left:50%;top:50%;width:10px;height:5px;margin:-5px 0 0 -5px;border:solid #fff;border-width:0 0 2.5px 2.5px;transform:rotate(-45deg) scale(0);animation:fxchk .35s var(--fx-ease) .5s forwards}@keyframes fxmorph{0%{transform:scale(1)}25%{transform:scale(.9,1.06)}100%{transform:scale(1)}}@keyframes fxchk{to{transform:rotate(-45deg) scale(1)}}.btn.primary.fx-morph::before{animation:spin .5s linear 1 forwards,fxfade .1s .48s forwards}@keyframes fxfade{to{opacity:0}}'
    /* hold */
    + '[data-act="del-panel-ok"],[data-act="evt-del-ok"],[data-act="logout"]{position:relative;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}[data-act="del-panel-ok"]::before,[data-act="evt-del-ok"]::before,[data-act="logout"]::before{content:"";position:absolute;inset:0;background:var(--bad);opacity:.22;transform:scaleX(var(--fx-p,0));transform-origin:left;pointer-events:none}.fx-holding{border-color:var(--bad)!important}.fx-on .fx-shake{animation:fxshake .4s}@keyframes fxshake{20%{transform:translateX(-5px)}45%{transform:translateX(5px)}70%{transform:translateX(-3px)}}.fx-hint{position:fixed;z-index:70;transform:translateX(-50%);background:var(--fg);color:var(--bg);padding:8px 14px;border-radius:99px;font-size:.82rem;font-weight:600;white-space:nowrap;box-shadow:var(--shadow);animation:fxhint .25s var(--fx-ease)}@keyframes fxhint{from{opacity:0;transform:translate(-50%,6px) scale(.9)}}'
    /* menu */
    + '.fx-on .pop.fx-in{animation:fxmenu .38s var(--fx-ease) both}@keyframes fxmenu{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:none}}.fx-on .popback{animation:fxfadein .25s}@keyframes fxfadein{from{opacity:0}}.fx-ghost{animation:fxmenuout .18s ease-in forwards!important;pointer-events:none;overflow:hidden}@keyframes fxmenuout{to{opacity:0;transform:scale(.88)}}@media (max-width:767px){.fx-on .pop.fx-in{animation-name:fxsheet}.fx-ghost{animation-name:fxsheetout!important}@keyframes fxsheet{from{transform:translateY(40%);opacity:.4}to{transform:none;opacity:1}}@keyframes fxsheetout{to{transform:translateY(60%);opacity:0}}}'
    /* recherche */
    + '.searchbox{transition:width .4s var(--fx-ease)}.searchbox .si{transition:color .25s,transform .4s var(--fx-ease)}.searchbox.fx-open .si{color:var(--accent)}.fx-on .searchbox.fx-open .si{transform:translateY(-50%) scale(1.15)}.searchbox input{transition:box-shadow .3s,border-color .3s}.fx-on .searchbox.fx-open input{box-shadow:0 6px 24px rgba(24,21,120,.14);border-color:var(--accent)}.fx-on .search-res:not([hidden]){animation:fxmenu .3s var(--fx-ease) both;transform-origin:top center}'
    + '@media (min-width:768px){.fx-on .searchbox{justify-self:end;width:min(100%,250px)}.fx-on .searchbox.fx-open{width:100%}.fx-on .searchbox kbd{transition:opacity .2s}.fx-on .searchbox.fx-open kbd{opacity:0}}'
    + '@media (hover:none){.fx-heart:hover{box-shadow:none}}';
  var s = D.createElement('style'); s.id = 'fx-css'; s.textContent = css; D.head.appendChild(s);
})();
