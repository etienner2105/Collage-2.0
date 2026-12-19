/* DL 2027 — Finitions premium, 2e lot (couche additive, aucun contenu ni gestionnaire existant modifié).
   Spotlight, Scroll reveal, 3D card hover, Page transitions, Animated gradient, Dark/Light quick toggle, Command palette (Ctrl/⌘+K),
   Custom cursor, Scroll progress, Back to top, Image lightbox, Smart notifications, Preloader, Glassmorphism, Number counter,
   Parallax, Text scramble, Infinite marquee. Se coupe via Paramètres > Animations ou « réduire les animations ». */
(function () {
  var D = document, H = D.documentElement, FINE = matchMedia('(hover: hover) and (pointer: fine)');
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var ESC = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var A = function () { return window.CKAPI || {}; };
  var fxOn = function () { return H.classList.contains('fx-on'); };
  var F2 = window.FX2 = {};
  var fold = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  /* appel d'une action existante sans la dupliquer : on simule un clic sur un bouton data-act */
  function go(act, data) { var b = D.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.act = act; Object.keys(data || {}).forEach(function (k) { b.dataset[k] = data[k]; }); D.body.appendChild(b); b.click(); b.remove(); }

  /* ===== Préloader ===== */
  var t0 = performance.now(), pre = $('#fx-pre');
  function preDone() {
    if (!pre || pre._d) return; pre._d = true; var wait = Math.max(0, (fxOn() ? 1100 : 250) - (performance.now() - t0));
    setTimeout(function () { pre.classList.add('out'); try { sessionStorage.setItem('fx-pre', '1'); } catch (e) { } setTimeout(function () { pre.remove(); }, 700); }, wait);
  }
  if (pre) { var iv = setInterval(function () { var S = A().S; if (S && (S.auth === 'ready' || S.noDb) || D.querySelector('#view > *')) { clearInterval(iv); preDone(); } }, 120); setTimeout(preDone, 3200); }

  /* ===== Barre de progression + Retour en haut ===== */
  var bar = D.createElement('div'); bar.id = 'fx-prog'; bar.setAttribute('aria-hidden', 'true'); D.body.appendChild(bar);
  var top = D.createElement('button'); top.type = 'button'; top.id = 'fx-top'; top.setAttribute('aria-label', 'Revenir en haut de la page');
  top.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" cx="22" cy="22" r="19"/><circle class="pg" cx="22" cy="22" r="19" pathLength="100"/><path d="M15 26l7-8 7 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  D.body.appendChild(top);
  top.addEventListener('click', function () { scrollTo({ top: 0, behavior: fxOn() ? 'smooth' : 'auto' }); });
  var sTick = 0;
  function onScroll() {
    if (sTick) return; sTick = requestAnimationFrame(function () {
      sTick = 0; var h = H.scrollHeight - innerHeight, p = h > 0 ? clamp(scrollY / h, 0, 1) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')'; bar.style.opacity = scrollY > 4 ? 1 : 0;
      top.classList.toggle('on', scrollY > 520); top.style.setProperty('--p', (p * 100).toFixed(1)); top.classList.toggle('hi', !!$('.dai'));
      parallax();
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

  /* ===== Parallax ===== */
  function parallax() {
    if (!fxOn()) return;
    $$('.fx-px > img').forEach(function (im) { var r = im.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; var c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; im.style.transform = 'translate3d(0,' + (c * -26).toFixed(1) + 'px,0) scale(1.12)'; });
    $$('.hero-grid').forEach(function (g) { var r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; g.style.transform = 'translate3d(0,' + (clamp((r.top - innerHeight / 2) / innerHeight, -1, 1) * 10).toFixed(1) + 'px,0)'; });
  }
  function wrapImgs(root) { $$('img.nd-img,img.hl-img', root).forEach(function (im) { if (im.parentNode.classList.contains('fx-px')) return; var w = D.createElement('div'); w.className = 'fx-px'; im.parentNode.insertBefore(w, im); w.appendChild(im); }); }

  /* ===== Spotlight + curseur personnalisé (souris uniquement) ===== */
  var sp = D.createElement('div'); sp.id = 'fx-spot'; sp.setAttribute('aria-hidden', 'true'); D.body.appendChild(sp);
  var dot = D.createElement('div'), ring = D.createElement('div'); dot.id = 'fx-dot'; ring.id = 'fx-ring'; [dot, ring].forEach(function (e) { e.setAttribute('aria-hidden', 'true'); D.body.appendChild(e); });
  var cx = -100, cy = -100, rx = -100, ry = -100, craf = 0, curOn = false, INTER = 'a,button,[data-act],[role="button"],[role="switch"],.chip,summary,label,select,.fx-heart';
  function curSync() { var on = fxOn() && FINE.matches && ls.get('dl2027-cur') !== '0'; curOn = on; H.classList.toggle('fx-cur', on); }
  function cloop() { craf = 0; rx += (cx - rx) * .2; ry += (cy - ry) * .2; dot.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)'; if (Math.abs(cx - rx) + Math.abs(cy - ry) > .3) craf = requestAnimationFrame(cloop); }
  D.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !FINE.matches || !fxOn()) return; H.style.setProperty('--sx', e.clientX + 'px'); H.style.setProperty('--sy', e.clientY + 'px'); H.classList.add('fx-sp');
    if (curSync(), curOn) { cx = e.clientX; cy = e.clientY; var t = e.target, txt = t.closest && t.closest('input:not([type=checkbox]):not([type=range]),textarea,[contenteditable="true"],.leaflet-container'); H.classList.toggle('fx-cur-hide', !!txt); ring.classList.toggle('act', !!(t.closest && t.closest(INTER))); if (!craf) craf = requestAnimationFrame(cloop); }
  }, { passive: true });
  D.addEventListener('pointerdown', function () { ring.classList.add('dn'); }); D.addEventListener('pointerup', function () { ring.classList.remove('dn'); });
  D.documentElement.addEventListener('pointerleave', function () { H.classList.remove('fx-sp'); H.classList.add('fx-cur-hide'); });
  D.documentElement.addEventListener('pointerenter', function () { H.classList.remove('fx-cur-hide'); });

  /* ===== 3D card hover (position du curseur + reflet) ===== */
  var C3 = '.news,.fiche-card', cur3 = null;
  function reset3(el) { if (!el) return; el.style.transition = 'transform .55s cubic-bezier(.22,1.2,.36,1),box-shadow .3s'; el.style.transform = ''; el.style.boxShadow = ''; var g = $('.fx-glare', el); if (g) g.style.opacity = 0; }
  D.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !FINE.matches || !fxOn()) return; var el = e.target.closest && e.target.closest(C3);
    if (el !== cur3) { reset3(cur3); cur3 = el; }
    if (!el) return; var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.transition = 'transform .08s linear,box-shadow .3s';
    el.style.transform = 'perspective(900px) translateY(-4px) rotateX(' + ((.5 - py) * 7).toFixed(2) + 'deg) rotateY(' + ((px - .5) * 9).toFixed(2) + 'deg)';
    el.style.boxShadow = '0 18px 40px rgba(24,21,120,.22)';
    var g = $('.fx-glare', el); if (!g) { g = D.createElement('i'); g.className = 'fx-glare'; g.setAttribute('aria-hidden', 'true'); el.appendChild(g); }
    g.style.opacity = 1; g.style.background = 'radial-gradient(circle at ' + (px * 100).toFixed(0) + '% ' + (py * 100).toFixed(0) + '%,rgba(255,255,255,.28),transparent 55%)';
  }, { passive: true });
  D.documentElement.addEventListener('pointerleave', function () { reset3(cur3); cur3 = null; });

  /* ===== Thème clair/sombre rapide + palette : boutons de barre ===== */
  var SUN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>';
  var isDark = function () { var t = H.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  function themeSet(m) { if (m === 'auto') H.removeAttribute('data-theme'); else H.setAttribute('data-theme', m); ls.set('dl2027-theme', m); syncThemeBtn(); }
  function themeToggle(from) {
    var next = isDark() ? 'light' : 'dark';
    if (D.startViewTransition && fxOn()) {
      var r = from ? from.getBoundingClientRect() : { left: innerWidth - 60, top: 30, width: 0, height: 0 }, x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      H.style.setProperty('--tx', x + 'px'); H.style.setProperty('--ty', y + 'px'); H.style.setProperty('--tr', R + 'px');
      try { D.startViewTransition(function () { themeSet(next); }); return; } catch (e) { }
    }
    themeSet(next);
  }
  function syncThemeBtn() { var b = $('#fx-theme'); if (b) { b.classList.toggle('dk', isDark()); b.setAttribute('aria-label', isDark() ? 'Passer en mode clair' : 'Passer en mode sombre'); } }
  function topbar() {
    var r = $('.tb-right'); if (!r || $('#fx-theme')) return;
    var k = D.createElement('button'); k.type = 'button'; k.className = 'iconbtn'; k.id = 'fx-kbtn'; k.setAttribute('aria-label', 'Ouvrir la palette de commandes (Ctrl K)'); k.innerHTML = '<span class="fx-k">⌘K</span>'; k.addEventListener('click', function () { pal(true); });
    var t = D.createElement('button'); t.type = 'button'; t.className = 'iconbtn'; t.id = 'fx-theme'; t.innerHTML = '<span class="fx-ti">' + SUN + MOON + '</span>'; t.addEventListener('click', function () { themeToggle(t); });
    r.insertBefore(t, r.firstChild); r.insertBefore(k, r.firstChild); syncThemeBtn();
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeBtn);

  /* ===== Palette de commandes ===== */
  var LAB = { tableau: 'Tableau de bord', panneaux: 'Panneaux', carte: 'Carte', tournee: 'Tournée', actus: 'Actualités', fil: 'Fil d\'actualité', videos: 'Vidéos', archives: 'Archives', docs: 'Documentation', cockpit: 'Cockpit', jeu: 'Jeux', dlai: 'DL AI' };
  var palEl = null, palSel = 0, palList = [], palFocus = null;
  function commands() {
    var c = [], tabs = {}; $$('[data-act="tab"]').forEach(function (b) { tabs[b.dataset.tab] = 1; });
    Object.keys(LAB).forEach(function (id) { if (tabs[id] || id === 'dlai' || id === 'fil' || id === 'videos') c.push({ t: 'Aller à : ' + LAB[id], k: 'Navigation', f: function () { go('tab', { tab: id }); } }); });
    try { if (window.FX3 && FX3.commands) c = c.concat(FX3.commands()); } catch (e) { }
    c.push({ t: isDark() ? 'Passer en mode clair' : 'Passer en mode sombre', k: 'Apparence', f: function () { themeToggle(null); } });
    c.push({ t: 'Mode automatique (suivre l\'appareil)', k: 'Apparence', f: function () { themeSet('auto'); } });
    c.push({ t: 'Ouvrir les paramètres', k: 'Compte', f: function () { go('settings'); } });
    c.push({ t: 'Ouvrir les notifications', k: 'Compte', f: function () { go('bell'); } });
    c.push({ t: 'Actualiser les actualités', k: 'Veille', f: function () { go('news-refresh'); } });
    if (A().S && A().S.canWrite) c.push({ t: 'Ajouter un panneau', k: 'Action', f: function () { go('add-panel'); } });
    c.push({ t: 'Rechercher dans l\'application', k: 'Action', f: function () { var g = $('#gq'); g && g.focus(); } });
    c.push({ t: 'Revenir en haut de la page', k: 'Action', f: function () { scrollTo({ top: 0, behavior: 'smooth' }); } });
    c.push({ t: (ls.get('dl2027-fx') === '0' ? 'Activer' : 'Désactiver') + ' les animations', k: 'Apparence', f: function () { ls.set('dl2027-fx', ls.get('dl2027-fx') === '0' ? '1' : '0'); location.reload(); } });
    return c;
  }
  function newsHits(q) {
    var out = []; try { var seen = {}; A().newsItems().concat(A().archiveItems()).forEach(function (x) { if (seen[x.id]) return; seen[x.id] = 1; if (fold(x.titre + ' ' + (x.source || '')).indexOf(q) >= 0) out.push({ t: x.titre, k: 'Actualité · ' + (x.source || ''), f: function () { go('news-open', { id: x.id }); } }); }); } catch (e) { }
    return out.slice(0, 5);
  }
  function score(t, q) { t = fold(t); if (t.indexOf(q) >= 0) return 100 - t.indexOf(q); var i = 0, s = 0; for (var j = 0; j < t.length && i < q.length; j++) if (t[j] === q[i]) { i++; s++; } return i === q.length ? s / 2 : -1; }
  function palRender() {
    var q = fold($('#fx-pal-q').value.trim()), all = commands();
    var base = q ? all.map(function (c) { var sc = score(c.t, q); return [c, sc >= 0 && c.k === 'Navigation' ? sc + 30 : sc]; }).filter(function (x) { return x[1] >= 0; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; }) : all;
    palList = base.concat(q.length > 1 ? newsHits(q) : []); palSel = clamp(palSel, 0, Math.max(0, palList.length - 1));
    $('#fx-pal-l').innerHTML = palList.length ? palList.map(function (c, i) { return '<li role="option" id="fx-o' + i + '" data-i="' + i + '" aria-selected="' + (i === palSel) + '"><span>' + ESC(c.t) + '</span><small>' + ESC(c.k) + '</small></li>'; }).join('') : '<li class="none">Aucun résultat. Essayez un autre mot.</li>';
    $('#fx-pal-q').setAttribute('aria-activedescendant', palList.length ? 'fx-o' + palSel : '');
    var s = $('#fx-o' + palSel); s && s.scrollIntoView({ block: 'nearest' });
  }
  function pal(open) {
    if (!open) { if (!palEl) return; var e = palEl; palEl = null; e.classList.add('out'); setTimeout(function () { e.remove(); }, fxOn() ? 180 : 0); try { palFocus && palFocus.focus(); } catch (x) { } return; }
    if (palEl) return; palFocus = D.activeElement;
    palEl = D.createElement('div'); palEl.id = 'fx-pal'; palEl.innerHTML = '<div class="fx-pal-bg"></div><div class="fx-pal-box" role="dialog" aria-modal="true" aria-label="Palette de commandes"><div class="fx-pal-in"><span aria-hidden="true">⌘</span><input id="fx-pal-q" type="text" placeholder="Que cherchez-vous ? (page, action, actualité…)" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="fx-pal-l"><kbd>Échap</kbd></div><ul id="fx-pal-l" role="listbox"></ul><p class="fx-pal-h"><kbd>↑</kbd><kbd>↓</kbd> naviguer · <kbd>Entrée</kbd> valider · <kbd>Échap</kbd> fermer</p></div>';
    D.body.appendChild(palEl); palSel = 0; palRender(); $('#fx-pal-q').focus();
    $('.fx-pal-bg', palEl).addEventListener('click', function () { pal(false); });
    $('#fx-pal-q').addEventListener('input', function () { palSel = 0; palRender(); });
    $('#fx-pal-l').addEventListener('click', function (e) { var li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
    $('#fx-pal-l').addEventListener('pointermove', function (e) { var li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== palSel) { palSel = +li.dataset.i; $$('#fx-pal-l li').forEach(function (x) { x.setAttribute('aria-selected', x === li); }); } });
  }
  function run(i) { var c = palList[i]; if (!c) return; pal(false); setTimeout(function () { c.f(); }, 30); }
  D.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); pal(!palEl); return; }
    if (!palEl) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pal(false); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + palList.length) % Math.max(1, palList.length); $$('#fx-pal-l li').forEach(function (x, i) { x.setAttribute('aria-selected', i === palSel); }); $('#fx-pal-q').setAttribute('aria-activedescendant', 'fx-o' + palSel); var s = $('#fx-o' + palSel); s && s.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); run(palSel); }
    else if (e.key === 'Tab') { e.preventDefault(); }
  }, true);

  /* ===== Lightbox ===== */
  var lb = null;
  function lightbox(img) {
    if (lb) return; var r = img.getBoundingClientRect(), src = img.currentSrc || img.src; lb = D.createElement('div'); lb.id = 'fx-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image agrandie');
    lb.innerHTML = '<div class="fx-lb-bg"></div><img alt="" referrerpolicy="no-referrer"><button type="button" class="fx-lb-x" aria-label="Fermer l\'image">✕</button>'; D.body.appendChild(lb);
    var big = $('img', lb); big.src = src; var prevFocus = D.activeElement, z = false;
    function place() {
      var w = big.naturalWidth || r.width, h = big.naturalHeight || r.height, s = Math.min(innerWidth * .94 / w, innerHeight * .88 / h, 3), W = w * s, Hh = h * s;
      big.style.width = W + 'px'; big.style.height = Hh + 'px'; big.style.left = (innerWidth - W) / 2 + 'px'; big.style.top = (innerHeight - Hh) / 2 + 'px';
      if (fxOn()) { var dx = r.left + r.width / 2 - innerWidth / 2, dy = r.top + r.height / 2 - innerHeight / 2, k = r.width / W; big.style.transition = 'none'; big.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')'; big.getBoundingClientRect(); big.style.transition = ''; requestAnimationFrame(function () { big.style.transform = ''; }); }
    }
    big.complete && big.naturalWidth ? place() : (big.onload = place); lb.classList.add('in');
    function close() { if (!lb) return; var e = lb; lb = null; D.removeEventListener('keydown', key, true); e.classList.remove('in'); setTimeout(function () { e.remove(); }, fxOn() ? 260 : 0); try { prevFocus && prevFocus.focus(); } catch (x) { } }
    function key(ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } }
    D.addEventListener('keydown', key, true); $('.fx-lb-x', lb).focus(); $('.fx-lb-x', lb).addEventListener('click', close); $('.fx-lb-bg', lb).addEventListener('click', close);
    big.addEventListener('click', function () { z = !z; big.classList.toggle('zoom', z); });
  }
  D.addEventListener('click', function (e) { var im = e.target.closest && e.target.closest('img.nd-img,.fx-px > img'); if (im && im.closest('.fiche.nd')) { e.preventDefault(); lightbox(im); } });
  function lbHint(root) { $$('img.nd-img', root).forEach(function (im) { if (!im.hasAttribute('tabindex')) { im.setAttribute('tabindex', '0'); im.setAttribute('role', 'button'); im.setAttribute('aria-label', 'Agrandir l\'image'); im.style.cursor = 'zoom-in'; im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lightbox(im); } }); } }); }

  /* ===== Notifications intelligentes ===== */
  var nb = D.createElement('div'); nb.id = 'fx-notifs'; nb.setAttribute('aria-live', 'polite'); D.body.appendChild(nb);
  F2.notify = function (o) {
    var el = D.createElement('div'); el.className = 'fx-n'; el.setAttribute('role', 'status'); var T = o.ms || 8000;
    el.innerHTML = '<div class="fx-n-b"><b>' + ESC(o.title) + '</b>' + (o.text ? '<span>' + ESC(o.text) + '</span>' : '') + '</div>' + (o.action ? '<button type="button" class="fx-n-a">' + ESC(o.action) + '</button>' : '') + '<button type="button" class="fx-n-x" aria-label="Fermer">✕</button><i class="fx-n-p" style="animation-duration:' + T + 'ms"></i>';
    nb.appendChild(el); while (nb.children.length > 3) nb.firstChild.remove();
    var done = false, tm = setTimeout(close, T); function close() { if (done) return; done = true; clearTimeout(tm); el.classList.add('out'); setTimeout(function () { el.remove(); }, 260); }
    var a = $('.fx-n-a', el); a && a.addEventListener('click', function () { try { o.fn && o.fn(); } catch (e) { } close(); }); $('.fx-n-x', el).addEventListener('click', close);
    el.addEventListener('pointerenter', function () { clearTimeout(tm); el.classList.add('hold'); }); el.addEventListener('pointerleave', function () { el.classList.remove('hold'); tm = setTimeout(close, 2500); });
    var sx = null; el.addEventListener('pointerdown', function (e) { sx = e.clientX; }); el.addEventListener('pointermove', function (e) { if (sx != null) { var d = e.clientX - sx; el.style.transform = 'translateX(' + d + 'px)'; el.style.opacity = 1 - Math.abs(d) / 220; } });
    ['pointerup', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, function (e) { if (sx == null) return; var d = e.clientX - sx; sx = null; if (Math.abs(d) > 80) close(); else { el.style.transform = ''; el.style.opacity = ''; } }); });
    return { close: close };
  };
  var SEEN = (function () { try { return JSON.parse(ls.get('dl2027-seen-news') || 'null'); } catch (e) { return null; } })();
  function checkNews() {
    var items; try { items = A().newsItems(); } catch (e) { return; } if (!items || !items.length) return;
    var ids = items.map(function (x) { return x.id; });
    if (!SEEN) { SEEN = ids; ls.set('dl2027-seen-news', JSON.stringify(ids.slice(0, 200))); return; }
    var fresh = items.filter(function (x) { return SEEN.indexOf(x.id) < 0 && Date.now() - new Date(x.date).getTime() < 7 * 864e5; });
    SEEN = SEEN.concat(ids.filter(function (i) { return SEEN.indexOf(i) < 0; })).slice(-200); ls.set('dl2027-seen-news', JSON.stringify(SEEN));
    if (fresh.length) F2.notify({ title: fresh.length === 1 ? 'Nouvelle actualité' : fresh.length + ' nouvelles actualités', text: fresh[0].titre, action: 'Voir', fn: function () { go('news-open', { id: fresh[0].id }); } });
  }
  setInterval(checkNews, 30000); setTimeout(checkNews, 4000);
  addEventListener('offline', function () { F2.notify({ title: 'Vous êtes hors ligne', text: 'Vos modifications sont gardées sur l\'appareil et partiront au retour du réseau.', ms: 6000 }); });
  addEventListener('online', function () { F2.notify({ title: 'Connexion rétablie', text: 'Synchronisation en cours.', ms: 4000 }); setTimeout(checkNews, 2000); });
  var inst = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); inst = e; if (ls.get('dl2027-inst') === '1') return; F2.notify({ title: 'Installer DL 2027', text: 'Ajoutez l\'application à votre écran d\'accueil.', action: 'Installer', ms: 12000, fn: function () { inst.prompt(); ls.set('dl2027-inst', '1'); } }); });

  /* ===== Compteurs animés ===== */
  var LAST = {};
  function counters(root) {
    $$('.tile b, .hero-grid b', root).forEach(function (el) {
      if (el.dataset.fxn) return; el.dataset.fxn = '1'; var txt = el.textContent.trim(), m = /^(\D*?)(\d[\d\s\u202f\u00a0]*)(?:([.,])(\d+))?(.*)$/.exec(txt); if (!m || el.children.length) return;
      var label = ($('.ti', el.parentNode) || el.parentNode.querySelector('span') || {}).textContent || '', key = label.trim() + '|' + (el.closest('.hero-grid') ? 'h' : 't');
      var to = parseFloat(m[2].replace(/[\s\u202f\u00a0]/g, '') + (m[4] ? '.' + m[4] : '')), from = LAST[key] != null ? LAST[key] : 0; LAST[key] = to;
      if (!fxOn() || from === to || isNaN(to)) return; var dec = m[4] ? m[4].length : 0, t1 = performance.now(), dur = 900 + Math.min(600, Math.abs(to - from) * 2);
      el.setAttribute('aria-label', txt);
      el.textContent = m[1] + from.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (m[5] || '');
      var tt = performance.now(); (function tick(t) { var p = clamp((t - tt) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3), v = from + (to - from) * e; if (!el.isConnected) return; el.textContent = p >= 1 ? txt : m[1] + v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (m[5] || ''); if (p < 1) requestAnimationFrame(tick); })(tt);
    });
  }

  /* ===== Text scramble ===== */
  var CH = '!<>-_\\/[]{}—=+*^?#·';
  function scramble(el) {
    if (!el || !fxOn() || el.children.length || el._sc) return; var txt = el.textContent; if (!txt || txt.length < 2) return; el._sc = true; el.setAttribute('aria-label', txt);
    var n = txt.length, t1 = performance.now(), dur = 520 + n * 14;
    (function tick(t) { var p = clamp((t - t1) / dur, 0, 1), k = Math.floor(p * n), out = ''; for (var i = 0; i < n; i++) { var c = txt[i]; out += (c === ' ' || i < k) ? c : CH[Math.floor(Math.random() * CH.length)]; }
      if (!el.isConnected) { el._sc = false; return; } el.textContent = p >= 1 ? txt : out; if (p < 1) requestAnimationFrame(tick); else { el._sc = false; el.removeAttribute('aria-label'); } })(t1);
  }

  /* ===== Marquee infini (dernières actualités) ===== */
  var MQ = { x: 0, el: null, hov: false, last: 0, w: 0 };
  function marquee(v) {
    var S = A().S; if (!S || S.tab !== 'tableau' || S.newsOpen) return; var host = $('.home-phrase', v); if (!host) return;
    if (MQ.el && MQ.el.isConnected) return;
    var items; try { items = A().newsItems().slice(0, 8); } catch (e) { return; } if (!items.length) return;
    var one = items.map(function (x) { return '<a href="' + ESC(A().webUrl ? A().webUrl(x.lien) : x.lien) + '" data-act="news-open" data-id="' + ESC(x.id) + '"><b>' + ESC(x.source || 'Presse') + '</b>' + ESC(x.titre) + '</a>'; }).join('<i aria-hidden="true">◆</i>');
    var el = D.createElement('div'); el.className = 'fx-mq'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Fil des dernières actualités');
    el.innerHTML = '<div class="fx-mq-t"><span>' + one + '<i aria-hidden="true">◆</i></span><span aria-hidden="true">' + one + '<i>◆</i></span></div>'; host.parentNode.insertBefore(el, host.nextSibling); MQ.el = el;
    el.addEventListener('pointerenter', function () { MQ.hov = true; }); el.addEventListener('pointerleave', function () { MQ.hov = false; }); el.addEventListener('focusin', function () { MQ.hov = true; }); el.addEventListener('focusout', function () { MQ.hov = false; });
    $$('span:last-child a', el).forEach(function (a) { a.tabIndex = -1; });
    if (!fxOn()) el.classList.add('static');
  }
  (function mloop(t) { requestAnimationFrame(mloop); var el = MQ.el; if (!el || !el.isConnected || !fxOn()) return; var tr = el.firstChild, w = tr.firstChild.offsetWidth; if (!w) return;
    var dt = Math.min(64, t - (MQ.last || t)); MQ.last = t; if (!MQ.hov && !D.hidden) MQ.x = (MQ.x + dt * .04) % w; tr.style.transform = 'translate3d(' + (-MQ.x).toFixed(1) + 'px,0,0)'; })(0);

  /* ===== Scroll reveal + transitions de page ===== */
  var io = null, lastKey = '';
  function reveal(v) {
    if (!fxOn() || !('IntersectionObserver' in window)) return;
    io = io || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var el = e.target; io.unobserve(el); el.classList.add('in'); setTimeout(function () { el.classList.remove('fx-rv', 'in'); el.style.removeProperty('--d'); }, 900); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    var tg = $$('#view > *, .dash-grid > *, .grid-list > li, .tiles > *, .charts > *', v), k = 0;
    tg.forEach(function (el) { if (el.classList.contains('fx-rv') || el._rv || el.classList.contains('fx-mq')) return; el._rv = 1; var r = el.getBoundingClientRect(); if (r.top < innerHeight * .95) return; el.classList.add('fx-rv'); el.style.setProperty('--d', (k++ % 4) * 70 + 'ms'); io.observe(el); });
    setTimeout(function () { $$('.fx-rv').forEach(function (el) { el.classList.add('in'); }); }, 3500);
  }
  function pageChange(v) {
    var S = A().S; if (!S) return; var key = S.tab + '|' + (S.newsOpen || ''); if (key === lastKey) return; var first = !lastKey; lastKey = key; if (first) return;
    if (fxOn()) { v.classList.remove('fx-pt'); void v.offsetWidth; v.classList.add('fx-pt'); setTimeout(function () { v.classList.remove('fx-pt'); }, 600); scramble($('h2', v)); scramble($('#pageTitle')); scrollTo({ top: 0 }); }
  }

  /* ===== Interrupteurs supplémentaires dans Paramètres ===== */
  function settingsExtra() {
    var s = $('.fx-set'); if (!s || $('#fx-sw-cur')) return; var row = D.createElement('div'); row.className = 'fx-row';
    row.innerHTML = '<button type="button" class="fx-sw" role="switch" id="fx-sw-cur" aria-checked="' + (ls.get('dl2027-cur') !== '0') + '"><i></i></button><label for="fx-sw-cur">Curseur personnalisé (ordinateur)</label>'; s.insertBefore(row, $('.hint', s));
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#fx-sw-cur'); if (b) setTimeout(function () { ls.set('dl2027-cur', b.getAttribute('aria-checked') === 'true' ? '1' : '0'); curSync(); }, 0); var s = e.target.closest && e.target.closest('#fx-sw-fx'); if (s) setTimeout(curSync, 0); });

  /* ===== Observation ===== */
  var pend = 0;
  function pass() {
    pend = 0; try {
      var v = $('#view'); topbar(); curSync(); if (!v) return;
      pageChange(v); wrapImgs(v); lbHint(v); counters(v); marquee(v); reveal(v); settingsExtra(); onScroll();
    } catch (e) { }
  }
  new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(pass); }).observe(D.body, { childList: true, subtree: true });
  pass(); onScroll();

  /* ===== Styles ===== */
  var css = ':root{--fx-gold:#f1a257}'
    /* préloader : voir index.html */
    + '@keyframes fxgrad{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}'
    /* dégradé animé */
    + '.fx-on .hero,.fx-on .ck-chip-home{background-size:220% 220%!important;animation:fxgrad 14s ease-in-out infinite}'
    /* verre */
    + '.fx-on .topbar{background:color-mix(in srgb,var(--bg) 70%,transparent)!important;backdrop-filter:blur(18px) saturate(1.7);-webkit-backdrop-filter:blur(18px) saturate(1.7)}.fx-on .tabbar{background:color-mix(in srgb,var(--navy-deep) 84%,transparent);backdrop-filter:blur(18px) saturate(1.6);-webkit-backdrop-filter:blur(18px) saturate(1.6)}.fx-on .pop,.fx-on .search-res,.fx-on .sheet-card{background:color-mix(in srgb,var(--surface) 86%,transparent);backdrop-filter:blur(22px) saturate(1.6);-webkit-backdrop-filter:blur(22px) saturate(1.6);border:1px solid color-mix(in srgb,var(--fg) 10%,transparent)}.fx-on .popback{backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}'
    /* progression, retour en haut */
    + '#fx-prog{position:fixed;left:0;top:0;right:0;height:3px;z-index:90;transform:scaleX(0);transform-origin:left;opacity:0;background:linear-gradient(90deg,var(--gold),#f6d77d 40%,var(--navy2,#3b3fd0));pointer-events:none;transition:opacity .25s}'
    + '#fx-top{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:35;width:48px;height:48px;border-radius:50%;border:0;padding:0;cursor:pointer;color:var(--fg);background:color-mix(in srgb,var(--surface) 80%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--shadow);opacity:0;transform:translateY(16px) scale(.8);pointer-events:none;transition:opacity .3s,transform .4s cubic-bezier(.22,1.2,.36,1);-webkit-tap-highlight-color:transparent}#fx-top.on{opacity:1;transform:none;pointer-events:auto}#fx-top.hi{bottom:calc(150px + env(safe-area-inset-bottom,0px))}#fx-top svg{width:100%;height:100%;display:block;transform:rotate(-90deg)}#fx-top svg path{transform:rotate(90deg);transform-origin:22px 22px}#fx-top .bg{fill:none;stroke:var(--line);stroke-width:2.5}#fx-top .pg{fill:none;stroke:var(--gold);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:calc(100 - var(--p,0))}#fx-top:hover{transform:translateY(-3px)}@media (min-width:768px){#fx-top{bottom:28px}#fx-top.hi{bottom:96px}}'
    /* spotlight + curseur */
    + '#fx-spot{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(420px circle at var(--sx,50%) var(--sy,50%),rgba(241,162,87,.16),transparent 62%);mix-blend-mode:soft-light}.fx-on.fx-sp #fx-spot{opacity:1}@media (hover:none),(pointer:coarse){#fx-spot,#fx-dot,#fx-ring{display:none}}:root[data-theme="dark"] #fx-spot{background:radial-gradient(460px circle at var(--sx,50%) var(--sy,50%),rgba(246,215,125,.22),transparent 62%);mix-blend-mode:screen;opacity:0}:root[data-theme="dark"].fx-on.fx-sp #fx-spot{opacity:.55}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #fx-spot{background:radial-gradient(460px circle at var(--sx,50%) var(--sy,50%),rgba(246,215,125,.22),transparent 62%);mix-blend-mode:screen}:root:not([data-theme="light"]).fx-on.fx-sp #fx-spot{opacity:.55}}'
    + '#fx-dot,#fx-ring{position:fixed;left:0;top:0;z-index:300;pointer-events:none;opacity:0;transition:opacity .2s}#fx-dot{width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#fff;mix-blend-mode:difference}#fx-ring{width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;border:1.5px solid #fff;mix-blend-mode:difference;transition:opacity .2s,width .25s cubic-bezier(.22,1.2,.36,1),height .25s cubic-bezier(.22,1.2,.36,1),margin .25s cubic-bezier(.22,1.2,.36,1),background .2s}.fx-cur.fx-sp #fx-dot,.fx-cur.fx-sp #fx-ring{opacity:1}.fx-cur-hide #fx-dot,.fx-cur-hide #fx-ring{opacity:0!important}#fx-ring.act{width:54px;height:54px;margin:-27px 0 0 -27px;background:rgba(255,255,255,.22)}#fx-ring.dn{width:26px;height:26px;margin:-13px 0 0 -13px}.fx-cur,.fx-cur *{cursor:none!important}.fx-cur input,.fx-cur textarea,.fx-cur select,.fx-cur .leaflet-container,.fx-cur .leaflet-container *{cursor:auto!important}.fx-cur.fx-cur-hide,.fx-cur.fx-cur-hide *{cursor:auto!important}'
    /* 3D */
    + '.fx-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;z-index:2}.fiche-card{position:relative}'
    /* barre : thème + palette */
    + '#fx-kbtn{width:auto;padding:0 10px}.fx-k{font:700 .78rem var(--font-body);letter-spacing:.02em;color:var(--muted)}#fx-theme .fx-ti{position:relative;display:grid;place-items:center;width:20px;height:20px}#fx-theme svg{grid-area:1/1;transition:transform .55s cubic-bezier(.22,1.2,.36,1),opacity .3s}#fx-theme svg:last-child{transform:rotate(-90deg) scale(.3);opacity:0}#fx-theme.dk svg:first-child{transform:rotate(90deg) scale(.3);opacity:0}#fx-theme.dk svg:last-child{transform:none;opacity:1}@media (max-width:480px){#fx-kbtn{display:none}#fx-theme{width:38px;height:38px;border-radius:11px}.tb-right{gap:5px}.tb-right #bell{width:38px;height:38px}.tb-right .userchip{padding-right:7px}.tb-right .userchip svg{display:none}}'
    + '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-new(root){animation:fxcircle .7s cubic-bezier(.4,0,.2,1)}@keyframes fxcircle{from{clip-path:circle(0 at var(--tx,100%) var(--ty,0))}to{clip-path:circle(var(--tr,150vmax) at var(--tx,100%) var(--ty,0))}}'
    /* palette */
    + '#fx-pal{position:fixed;inset:0;z-index:120;display:flex;justify-content:center;align-items:flex-start;padding:max(10vh,calc(env(safe-area-inset-top,0px) + 12px)) 12px 12px}.fx-pal-bg{position:absolute;inset:0;background:rgba(14,12,84,.5);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:fxfadein .2s}.fx-pal-box{position:relative;width:min(620px,100%);max-height:min(70vh,560px);display:flex;flex-direction:column;border-radius:20px;background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(26px) saturate(1.6);-webkit-backdrop-filter:blur(26px) saturate(1.6);border:1px solid color-mix(in srgb,var(--fg) 12%,transparent);box-shadow:0 30px 80px rgba(14,12,84,.45);overflow:hidden;animation:fxpal .32s cubic-bezier(.22,1.2,.36,1);transform-origin:top center}#fx-pal.out .fx-pal-box{animation:fxpalout .18s ease-in forwards}#fx-pal.out .fx-pal-bg{opacity:0;transition:opacity .18s}@keyframes fxpal{from{opacity:0;transform:translateY(-14px) scale(.95)}}@keyframes fxpalout{to{opacity:0;transform:translateY(-8px) scale(.97)}}@keyframes fxfadein{from{opacity:0}}'
    + '.fx-pal-in{display:flex;align-items:center;gap:10px;padding:0 16px;border-bottom:1px solid var(--line)}.fx-pal-in span{color:var(--muted);font-size:1.1rem}.fx-pal-in input{flex:1;min-width:0;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;min-height:56px;font-size:16px!important;padding:0!important}kbd{font:600 .7rem var(--font-body);border:1px solid var(--line);border-radius:6px;padding:2px 7px;background:var(--surface2);color:var(--muted)}#fx-pal-l{list-style:none;margin:0;padding:8px;overflow:auto;display:flex;flex-direction:column;gap:2px}#fx-pal-l li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 14px;min-height:46px;border-radius:12px;cursor:pointer}#fx-pal-l li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:.92rem}#fx-pal-l li small{color:var(--muted);font-size:.74rem;flex:none;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#fx-pal-l li[aria-selected="true"]{background:var(--navy);color:var(--on-navy)}#fx-pal-l li[aria-selected="true"] small{color:var(--on-navy-muted)}#fx-pal-l li.none{cursor:default;color:var(--muted)}.fx-pal-h{margin:0;padding:10px 16px;border-top:1px solid var(--line);font-size:.74rem;color:var(--muted);display:none}@media (min-width:768px){.fx-pal-h{display:block}}'
    /* lightbox */
    + '#fx-lb{position:fixed;inset:0;z-index:130;opacity:0;transition:opacity .26s}#fx-lb.in{opacity:1}.fx-lb-bg{position:absolute;inset:0;background:rgba(14,12,84,.88);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}#fx-lb img{position:absolute;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.5);transition:transform .5s cubic-bezier(.22,1.1,.36,1);cursor:zoom-in;max-width:none}#fx-lb img.zoom{transform:scale(1.8);cursor:zoom-out}.fx-lb-x{position:absolute;top:max(16px,env(safe-area-inset-top,0px));right:max(16px,env(safe-area-inset-right,0px));width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-size:1rem;z-index:2}'
    + '.fx-px{overflow:hidden;border-radius:var(--radius,14px)}.fx-px>img{display:block;width:100%;will-change:transform}'
    /* notifications */
    + '#fx-notifs{position:fixed;z-index:110;top:max(12px,env(safe-area-inset-top,0px));left:12px;right:12px;display:flex;flex-direction:column;gap:8px;pointer-events:none;align-items:center}@media (min-width:768px){#fx-notifs{left:auto;right:24px;top:84px;align-items:flex-end;width:380px}}.fx-n{pointer-events:auto;position:relative;overflow:hidden;width:100%;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:color-mix(in srgb,var(--surface) 84%,transparent);backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);border:1px solid color-mix(in srgb,var(--fg) 12%,transparent);box-shadow:0 14px 40px rgba(14,12,84,.28);animation:fxnin .45s cubic-bezier(.22,1.2,.36,1);touch-action:pan-y}.fx-n.out{opacity:0!important;transform:translateY(-10px) scale(.96)!important;transition:opacity .25s,transform .25s}.fx-n::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--gold),var(--navy2,#3b3fd0))}.fx-n-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding-left:4px}.fx-n-b b{font-size:.9rem}.fx-n-b span{font-size:.8rem;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.fx-n-a{min-height:38px;padding:0 14px;border-radius:99px;border:0;background:var(--accent);color:var(--accent-fg,#fff);font:700 .82rem var(--font-body);cursor:pointer}.fx-n-x{width:36px;height:36px;border:0;background:transparent;color:var(--muted);cursor:pointer;border-radius:50%}.fx-n-p{position:absolute;left:0;bottom:0;height:2px;width:100%;background:var(--gold);transform-origin:left;animation:fxnp linear forwards}.fx-n.hold .fx-n-p{animation-play-state:paused}@keyframes fxnin{from{opacity:0;transform:translateY(-16px) scale(.94)}}@keyframes fxnp{to{transform:scaleX(0)}}'
    /* marquee */
    + '.fx-mq{overflow:hidden;border-radius:14px;border:1px solid var(--line);background:var(--surface);-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}.fx-mq-t{display:flex;width:max-content;will-change:transform}.fx-mq-t>span{display:flex;align-items:center;flex:none;white-space:nowrap}.fx-mq a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 6px;color:var(--fg);text-decoration:none;font-size:.86rem;font-weight:500}.fx-mq a b{font:700 .66rem var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--gold-ink);background:var(--accent-soft);padding:2px 8px;border-radius:99px}.fx-mq a:hover{text-decoration:underline}.fx-mq i{color:var(--gold);font-size:.6rem;padding:0 14px;font-style:normal}.fx-mq.static{overflow-x:auto}'
    /* reveal + transitions */
    + '.fx-on .fx-rv{opacity:0;transform:translateY(26px) scale(.985);transition:opacity .65s ease,transform .75s cubic-bezier(.22,1.2,.36,1);transition-delay:var(--d,0ms)}.fx-on .fx-rv.in{opacity:1;transform:none}.fx-on #view.fx-pt{animation:fxpt .5s cubic-bezier(.22,1.1,.36,1)}@keyframes fxpt{from{opacity:0;transform:translateY(16px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}@media (prefers-reduced-motion:reduce){.fx-rv{opacity:1!important;transform:none!important}}';
  var s = D.createElement('style'); s.id = 'fx2-css'; s.textContent = css; D.head.appendChild(s);
})();
