/* DL 2027 — Édition « L'espoir » : À la une, Fil chronologique, Breaking News, Mode lecture, Partage, Favoris, Fil d'Ariane,
   Pied de page, Navigation intelligente. Couche additive : aucune donnée existante n'est modifiée.
   Les contenus viennent uniquement des actualités déjà suivies par l'application (titre, source, date, lien). */
(function () {
  var D = document, H = D.documentElement;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var A = function () { return window.CKAPI || {}; };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var ESC = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fxOn = function () { return H.classList.contains('fx-on'); };
  var okUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  var LABEL = { presse: 'Presse', declaration: 'Interview / déclaration', politique: 'Politique', officiel: 'Publication officielle' };
  var TABNAME = { tableau: 'Accueil', panneaux: 'Panneaux', carte: 'Carte', tournee: 'Tournée', une: 'À la une', actus: 'Actualités', fil: 'Fil d\'actualité', archives: 'Archives', docs: 'Documentation', cockpit: 'Cockpit', dlai: 'DL AI', jeu: 'Jeux' };
  var GROUP = { tableau: 'Pilotage', panneaux: 'Terrain', carte: 'Terrain', tournee: 'Terrain', une: 'Veille', actus: 'Veille', fil: 'Veille', archives: 'Veille', docs: 'Veille', cockpit: 'Présidentielle', dlai: 'Présidentielle', jeu: 'Détente' };
  var FX3 = window.FX3 = { st: { ftype: 'all', fn: 20 } };
  function go(act, data) { var b = D.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.act = act; Object.keys(data || {}).forEach(function (k) { b.dataset[k] = data[k]; }); D.body.appendChild(b); b.click(); b.remove(); }
  var notify = function (o) { try { return window.FX2 && FX2.notify(o); } catch (e) { } };
  var paris = function (d) { return new Date(d).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); };
  var fdate = function (iso, o) { var d = new Date(String(iso).length <= 10 ? iso + 'T12:00:00' : iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', o || { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); };
  var ago = function (iso) { var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); if (m < 1) return 'à l\'instant'; if (m < 60) return 'il y a ' + m + ' min'; var h = Math.round(m / 60); if (h < 24) return 'il y a ' + h + ' h'; var j = Math.round(h / 24); return 'il y a ' + j + ' j'; };
  function all() { var seen = {}, out = []; try { A().newsItems().concat(A().archiveItems()).forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; out.push(x); } }); } catch (e) { } return out.sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); }
  function byId(id) { return all().filter(function (x) { return x.id === id; })[0]; }
  function byUrl(u) { return all().filter(function (x) { return A().webUrl && A().webUrl(x.lien) === u; })[0]; }
  var IC = { share: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>', read: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 014 4v13a3 3 0 00-3-3H2zM22 4h-6a4 4 0 00-4 4v13a3 3 0 013-3h7z"/></svg>', heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.7A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/></svg>' };

  /* ===== Partage ===== */
  FX3.share = function (o) {
    var url = o.url || location.href, data = { title: o.title || document.title, text: o.text || o.title || '', url: url };
    var copy = function () {
      var done = function () { notify({ title: 'Lien copié', text: url.length > 70 ? url.slice(0, 67) + '…' : url, ms: 3500 }); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback); else fallback();
      function fallback() { var t = D.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); done(); } catch (e) { notify({ title: 'Copie impossible', text: url }); } t.remove(); }
    };
    if (navigator.share) { navigator.share(data).catch(function (e) { if (e && e.name !== 'AbortError') copy(); }); } else copy();
  };

  /* ===== Favoris (synchronisés par compte via les réglages, copie locale conservée) ===== */
  var favKey = function () { return 'favoris-' + A().slug(A().S.me.name || ''); }, favRev = 0, META = (function () { try { return JSON.parse(ls.get('dl2027-fav-meta') || '{}'); } catch (e) { return {}; } })();
  function favSave() {
    ls.set('dl2027-fav-meta', JSON.stringify(META)); var S = A().S;
    if (S && S.me && S.me.name && S.canWrite) { var items = (FX.favGet ? FX.favGet() : []).map(function (u) { var m = META[u] || {}; return { u: u, t: m.t || '', s: m.s || '', d: m.d || '', id: m.id || '' }; }); favRev = Date.now(); A().put('reglages', favKey(), { items: items, rev: favRev }).catch(function () { }); }
  }
  if (window.FX) FX.favHook = function (u, on) { if (on) { var x = byUrl(u); if (x) META[u] = { t: x.titre, s: x.source || '', d: x.date, id: x.id }; } else delete META[u]; favSave(); updFav(); };
  function favIn() {
    try { var d = A().S.extra && A().S.extra[favKey()]; if (!d || !Array.isArray(d.items) || (d.rev || 0) <= favRev || !window.FX || !FX.favGet) return; favRev = d.rev || 0;
      var local = FX.favGet(), cloud = d.items.map(function (i) { META[i.u] = META[i.u] || { t: i.t, s: i.s, d: i.d, id: i.id }; return i.u; });
      var merged = cloud.concat(local.filter(function (u) { return cloud.indexOf(u) < 0 && true; })); if (merged.join('|') !== local.join('|')) { FX.favSet(merged); ls.set('dl2027-fav-meta', JSON.stringify(META)); updFav(); }
    } catch (e) { }
  }
  function favList() { return (FX.favGet ? FX.favGet() : []).map(function (u) { var x = byUrl(u), m = META[u] || {}; return { u: u, id: x ? x.id : m.id, t: x ? x.titre : (m.t || u), s: x ? x.source : m.s, d: x ? x.date : m.d, type: x && x.type, img: x && okUrl(x.image) }; }); }
  var favEl = null;
  function favPanel(open) {
    if (!open) { if (!favEl) return; var e = favEl; favEl = null; e.classList.add('out'); setTimeout(function () { e.remove(); }, fxOn() ? 240 : 0); return; }
    if (favEl) { favRender(); return; }
    favEl = D.createElement('div'); favEl.id = 'fx-fav'; favEl.innerHTML = '<div class="fx-fav-bg"></div><aside class="fx-fav-box" role="dialog" aria-modal="true" aria-label="Mes favoris"></aside>'; D.body.appendChild(favEl);
    $('.fx-fav-bg', favEl).addEventListener('click', function () { favPanel(false); }); favRender(); var c = $('.fx-fav-x', favEl); c && c.focus();
  }
  function favRender() {
    if (!favEl) return; var l = favList();
    $('.fx-fav-box', favEl).innerHTML = '<header><h2>Mes favoris <span>' + l.length + '</span></h2><button type="button" class="fx-fav-x" aria-label="Fermer">✕</button></header>'
      + (l.length ? '<ul>' + l.map(function (f) { return '<li><div><span class="fx-k2">' + ESC(LABEL[f.type] || 'Actualité') + '</span><b>' + ESC(f.t) + '</b><small>' + ESC(f.s || '') + (f.d ? ' · ' + ESC(fdate(f.d)) : '') + '</small></div><div class="fx-fav-a">'
        + (f.id ? '<button type="button" data-fa="open" data-id="' + ESC(f.id) + '">Ouvrir</button>' : '<a href="' + ESC(f.u) + '" target="_blank" rel="noopener noreferrer">Ouvrir ↗</a>') + '<button type="button" data-fa="share" data-u="' + ESC(f.u) + '" data-t="' + ESC(f.t) + '" aria-label="Partager">' + IC.share + '</button><button type="button" data-fa="del" data-u="' + ESC(f.u) + '" aria-label="Retirer des favoris">✕</button></div></li>'; }).join('') + '</ul>'
        : '<div class="fx-fav-empty"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.7A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/></svg><p>Aucun favori pour l\'instant.</p><small>Touchez le cœur d\'une actualité pour la retrouver ici.</small></div>')
      + (A().S.canWrite && A().S.me.name ? '<p class="fx-fav-n">Vos favoris suivent votre compte sur vos appareils.</p>' : '<p class="fx-fav-n">Vos favoris restent sur cet appareil.</p>');
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#fx-fav [data-fa], .fx-fav-x'); if (!b) return;
    if (b.classList.contains('fx-fav-x')) return favPanel(false);
    var a = b.dataset.fa; if (a === 'open') { favPanel(false); go('news-open', { id: b.dataset.id }); }
    else if (a === 'share') FX3.share({ title: b.dataset.t, url: b.dataset.u });
    else if (a === 'del') { FX.favSet(FX.favGet().filter(function (u) { return u !== b.dataset.u; })); delete META[b.dataset.u]; favSave(); favRender(); updFav(); }
  });
  function updFav() { var n = FX.favGet ? FX.favGet().length : 0; $$('.fx-favcount').forEach(function (e) { e.textContent = n; e.hidden = !n; }); }

  /* ===== Mode lecture ===== */
  var RD = { size: +ls.get('dl2027-rd-size') || 2, theme: ls.get('dl2027-rd-theme') || 'nuit' }, rdEl = null, rdPrev = null;
  function reader(x) {
    if (rdEl || !x) return; rdPrev = D.activeElement;
    var words = ((x.titre || '') + ' ' + (x.resume || '')).trim().split(/\s+/).length, sec = Math.max(10, Math.round(words / 200 * 60));
    rdEl = D.createElement('div'); rdEl.id = 'fx-read'; rdEl.setAttribute('role', 'dialog'); rdEl.setAttribute('aria-modal', 'true'); rdEl.setAttribute('aria-label', 'Mode lecture');
    rdEl.innerHTML = '<div class="rd-prog"><i></i></div><div class="rd-bar"><div class="rd-ctl"><button type="button" data-r="sm" aria-label="Réduire le texte">A−</button><button type="button" data-r="lg" aria-label="Agrandir le texte">A+</button><span class="rd-th"><button type="button" data-r="t-nuit" aria-label="Thème nuit" class="n"></button><button type="button" data-r="t-clair" aria-label="Thème clair" class="c"></button><button type="button" data-r="t-sepia" aria-label="Thème sépia" class="s"></button></span></div><div class="rd-ctl"><button type="button" data-r="share" aria-label="Partager">' + IC.share + '</button><button type="button" data-r="close" class="rd-x" aria-label="Quitter le mode lecture">✕</button></div></div>'
      + '<article class="rd-art"><p class="rd-k">' + ESC(LABEL[x.type] || 'Presse') + '</p><h1>' + ESC(x.titre) + '</h1><p class="rd-m"><b>' + ESC(x.source || '') + '</b> · ' + ESC(fdate(x.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' })) + ' · lecture ≈ ' + (sec < 60 ? sec + ' s' : Math.round(sec / 60) + ' min') + '</p>'
      + (okUrl(x.image) ? '<img src="' + ESC(x.image) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '<p class="rd-t">' + (x.resume ? ESC(x.resume) : 'La source n\'a pas fourni de résumé pour cet article.') + '</p>'
      + '<p class="rd-n">Les flux publics ne transmettent que le titre et un extrait ; le texte complet appartient au média.</p><a class="rd-l" href="' + ESC(A().webUrl(x.lien)) + '" target="_blank" rel="noopener noreferrer">Lire l\'article original ↗</a></article>';
    D.body.appendChild(rdEl); H.classList.add('fx-noscroll'); rdApply(); setTimeout(function () { rdEl && rdEl.classList.add('in'); }, 10);
    var sc = rdEl; sc.addEventListener('scroll', function () { var h = sc.scrollHeight - sc.clientHeight; $('.rd-prog i', sc).style.transform = 'scaleX(' + (h > 0 ? sc.scrollTop / h : 1) + ')'; }, { passive: true });
    sc.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; var r = b.dataset.r;
      if (r === 'close') rdClose(); else if (r === 'share') FX3.share({ title: x.titre, url: A().webUrl(x.lien) }); else if (r === 'sm') RD.size = Math.max(0, RD.size - 1); else if (r === 'lg') RD.size = Math.min(4, RD.size + 1); else if (r.indexOf('t-') === 0) RD.theme = r.slice(2);
      ls.set('dl2027-rd-size', RD.size); ls.set('dl2027-rd-theme', RD.theme); rdApply(); });
    $('.rd-x', sc).focus();
  }
  function rdApply() { if (!rdEl) return; rdEl.dataset.size = RD.size; rdEl.dataset.theme = RD.theme; $$('.rd-th button', rdEl).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.r === 't-' + RD.theme); }); }
  function rdClose() { if (!rdEl) return; var e = rdEl; rdEl = null; e.classList.remove('in'); H.classList.remove('fx-noscroll'); setTimeout(function () { e.remove(); }, fxOn() ? 280 : 0); try { rdPrev && rdPrev.focus(); } catch (x) { } }
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (rdEl) { e.preventDefault(); e.stopPropagation(); rdClose(); } else if (favEl) { e.preventDefault(); favPanel(false); } else if (alEl) { e.preventDefault(); alertForm(false); } else if (hlp) { hlp.remove(); hlp = null; } } }, true);
  function openedItem() { var S = A().S; return S && S.newsOpen ? byId(S.newsOpen) : null; }

  /* ===== Breaking News ===== */
  var bk = null, alEl = null;
  function breaking() {
    var S = A().S; if (!S || !S.me) return null; var d = S.extra && S.extra['breaking'];
    if (d && d.text && d.until && new Date(d.until) > new Date()) return { k: 'alert', id: 'a' + d.at, label: 'Alerte', text: d.text, url: okUrl(d.url), at: d.at, by: d.by };
    var n; try { n = A().newsItems()[0]; } catch (e) { }
    if (n && Date.now() - new Date(n.date).getTime() < 36 * 36e5 && Date.now() >= new Date(n.date).getTime() - 3e5) return { k: 'news', id: 'n' + n.id, label: 'À la une', text: n.titre, nid: n.id, at: n.date, src: n.source };
    return null;
  }
  function bkRender() {
    var b = breaking(), host = $('.main'); if (!host) return;
    var dis = ls.get('dl2027-bk-dis'); if (b && dis === b.id) b = null;
    if (!b) { if (bk) { bk.remove(); bk = null; } H.style.removeProperty('--fx-bk'); H.classList.remove('fx-hasbk'); favicon(false); return; }
    if (!bk) { bk = D.createElement('div'); bk.id = 'fx-bk'; bk.setAttribute('role', 'status'); host.insertBefore(bk, host.firstChild); }
    if (bk._id === b.id && bk._ago === ago(b.at)) return; bk._id = b.id; bk._ago = ago(b.at);
    bk.className = 'bk-' + b.k;
    bk.innerHTML = '<span class="bk-lab"><i></i>' + ESC(b.label) + '</span><span class="bk-txt"><span class="bk-in">' + ESC(b.text) + '</span></span><span class="bk-time">' + ESC(ago(b.at)) + '</span>'
      + (b.k === 'news' ? '<button type="button" class="bk-go" data-bk="open" data-id="' + ESC(b.nid) + '">Lire</button>' : (b.url ? '<a class="bk-go" href="' + ESC(b.url) + '" target="_blank" rel="noopener noreferrer">Voir ↗</a>' : ''))
      + '<button type="button" class="bk-x" data-bk="dis" data-id="' + ESC(b.id) + '" aria-label="Masquer ce bandeau">✕</button>';
    H.style.setProperty('--fx-bk', bk.offsetHeight + 'px'); H.classList.add('fx-hasbk'); favicon(true);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-bk]'); if (!b) return; if (b.dataset.bk === 'open') go('news-open', { id: b.dataset.id }); else { ls.set('dl2027-bk-dis', b.dataset.id); bkRender(); } });
  function alertForm(open) {
    if (!open) { if (!alEl) return; alEl.remove(); alEl = null; return; }
    if (alEl) return; var S = A().S; if (!S.canWrite) { notify({ title: 'Action réservée', text: 'Seuls les membres de l\'équipe peuvent publier une alerte.' }); return; }
    var cur = S.extra && S.extra['breaking'], active = cur && cur.text && cur.until && new Date(cur.until) > new Date();
    alEl = D.createElement('div'); alEl.id = 'fx-al'; alEl.innerHTML = '<div class="fx-fav-bg"></div><form class="fx-al-box" role="dialog" aria-modal="true" aria-label="Publier une alerte"><h2>Alerte pour toute l\'équipe</h2><p>Elle s\'affiche en bandeau en haut de l\'application, en temps réel, jusqu\'à son expiration.</p><label>Message<textarea id="al-t" maxlength="160" rows="2" required placeholder="Ex. : Réunion déplacée à 18 h, salle B">' + ESC(active ? cur.text : '') + '</textarea></label><label>Lien (facultatif)<input id="al-u" type="url" placeholder="https://…" value="' + ESC(active ? cur.url || '' : '') + '"></label><label>Durée<select id="al-d"><option value="2">2 heures</option><option value="6" selected>6 heures</option><option value="24">24 heures</option><option value="72">3 jours</option></select></label><div class="fx-al-a"><button type="submit" class="btn primary">Publier</button>' + (active ? '<button type="button" class="btn" data-al="clear">Retirer l\'alerte</button>' : '') + '<button type="button" class="btn" data-al="close">Annuler</button></div></form>';
    D.body.appendChild(alEl); $('#al-t', alEl).focus(); $('.fx-fav-bg', alEl).addEventListener('click', function () { alertForm(false); });
    $('form', alEl).addEventListener('submit', function (e) { e.preventDefault(); var t = $('#al-t').value.trim(), u = $('#al-u').value.trim(); if (!t) return; var now = Date.now();
      A().put('reglages', 'breaking', { text: t, url: okUrl(u), at: new Date(now).toISOString(), until: new Date(now + (+$('#al-d').value) * 36e5).toISOString(), by: S.me.name || '' }).then(function () { notify({ title: 'Alerte publiée', text: 'Visible par toute l\'équipe.', ms: 3500 }); ls.set('dl2027-bk-dis', ''); alertForm(false); }).catch(function () { notify({ title: 'Publication impossible', text: 'Réessayez dans un instant.' }); }); });
    alEl.addEventListener('click', function (e) { var b = e.target.closest('[data-al]'); if (!b) return; if (b.dataset.al === 'close') alertForm(false); else if (b.dataset.al === 'clear') A().put('reglages', 'breaking', { text: '', until: new Date(0).toISOString(), at: new Date().toISOString() }).then(function () { notify({ title: 'Alerte retirée', ms: 3000 }); alertForm(false); }); });
  }

  /* ===== Favicon : pastille quand un bandeau est actif ===== */
  var fav0 = null;
  function favicon(dot) {
    try {
      var link = $('link[rel="icon"][type="image/svg+xml"]'); if (!link) return; if (!fav0) fav0 = link.getAttribute('href'); if (link._dot === dot) return; link._dot = dot;
      if (!dot) { link.setAttribute('href', fav0); return; }
      var c = D.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, '#3b3fd0'); g.addColorStop(1, '#1b1888');
      x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(0, 0, 64, 64, 14) : x.rect(0, 0, 64, 64); x.fill();
      var g2 = x.createLinearGradient(0, 0, 64, 64); g2.addColorStop(0, '#f1a257'); g2.addColorStop(1, '#f6d77d'); x.strokeStyle = g2; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); x.moveTo(32, 8); x.lineTo(52, 19.5); x.lineTo(52, 44.5); x.lineTo(32, 56); x.lineTo(12, 44.5); x.lineTo(12, 19.5); x.closePath(); x.stroke();
      x.fillStyle = '#fff'; x.font = '900 20px Arial Black,Arial,sans-serif'; x.textAlign = 'center'; x.fillText('DL', 32, 39); x.fillStyle = '#ff5a4d'; x.beginPath(); x.arc(52, 12, 11, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke();
      link.setAttribute('type', 'image/png'); link.setAttribute('href', c.toDataURL('image/png'));
    } catch (e) { }
  }

  /* ===== À la une (mise en page éditoriale) & Fil chronologique ===== */
  var card = function (x, cls, big) {
    var img = okUrl(x.image), u = A().webUrl(x.lien);
    return '<article class="ed-c ' + cls + '"><a class="ed-a" href="' + ESC(u) + '" data-act="news-open" data-id="' + ESC(x.id) + '"><span class="ed-ph">' + (img ? '<img src="' + ESC(img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</span><span class="ed-b"><span class="ed-k">' + ESC(LABEL[x.type] || 'Presse') + '</span><span class="ed-h">' + ESC(x.titre) + '</span>'
      + (big && x.resume ? '<span class="ed-d">' + ESC(x.resume) + '</span>' : '') + '<span class="ed-m"><b>' + ESC(x.source || '') + '</b> · ' + ESC(fdate(x.date)) + '</span></span></a></article>';
  };
  function viewUne() {
    var items = []; try { items = A().newsItems(); } catch (e) { } if (items.length < 6) items = all(); items = items.slice(0, 30);
    if (!items.length) return head('À la une', 'Sélection éditoriale') + '<div class="empty"><p>Aucune actualité disponible pour le moment. La une se remplit dès que la veille a publié.</p></div>';
    var pref = items.filter(function (x) { return (x.type === 'declaration' || x.type === 'officiel') && okUrl(x.image); })[0] || items.filter(function (x) { return okUrl(x.image); })[0] || items[0];
    var rest = items.filter(function (x) { return x.id !== pref.id; }), side = rest.slice(0, 2), more = rest.slice(2, 5), brief = rest.slice(5, 11);
    return head('À la une', 'Édition du ' + fdate(new Date().toISOString(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }))
      + '<div class="ed-grid"><div class="ed-lead">' + card(pref, 'lead', true) + '</div><div class="ed-side">' + side.map(function (x) { return card(x, 'side', false); }).join('') + '</div></div>'
      + (more.length ? '<h3 class="ed-sec"><span>À lire aussi</span></h3><div class="ed-row">' + more.map(function (x) { return card(x, 'mid', false); }).join('') + '</div>' : '')
      + (brief.length ? '<h3 class="ed-sec"><span>En bref</span></h3><ol class="ed-brief">' + brief.map(function (x, i) { return '<li><span class="ed-n">' + String(i + 1).padStart(2, '0') + '</span><a href="' + ESC(A().webUrl(x.lien)) + '" data-act="news-open" data-id="' + ESC(x.id) + '"><b>' + ESC(x.titre) + '</b><small>' + ESC(x.source || '') + ' · ' + ESC(fdate(x.date)) + '</small></a></li>'; }).join('') + '</ol>' : '')
      + '<p class="ed-note">Sélection automatique : les contenus les plus récents, avec priorité aux interventions et aux publications officielles. Les textes appartiennent à leurs sources.</p>'
      + '<div class="ed-cta"><button type="button" class="btn" data-act="tab" data-tab="fil">Voir le fil chronologique</button><button type="button" class="btn" data-act="tab" data-tab="actus">Toutes les actualités</button></div>';
  }
  function head(t, sub) { return '<header class="ed-head"><span class="ed-eyebrow">' + ESC(sub) + '</span><h2>' + ESC(t) + '</h2></header>'; }
  function viewFil() {
    var st = FX3.st, items = all().filter(function (x) { return st.ftype === 'all' || x.type === st.ftype; }), shown = items.slice(0, st.fn), days = [], cur = null, today = paris(new Date()), yest = paris(new Date(Date.now() - 864e5));
    shown.forEach(function (x) { var k = paris(x.date); if (!cur || cur.k !== k) { cur = { k: k, l: k === today ? 'Aujourd\'hui' : k === yest ? 'Hier' : fdate(x.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }), it: [] }; days.push(cur); } cur.it.push(x); });
    var counts = {}; all().forEach(function (x) { counts[x.type] = (counts[x.type] || 0) + 1; });
    var chips = [['all', 'Tout', all().length], ['presse', 'Presse', counts.presse || 0], ['declaration', 'Interventions', counts.declaration || 0], ['politique', 'Politique', counts.politique || 0], ['officiel', 'Officiel', counts.officiel || 0]].filter(function (c) { return c[0] === 'all' || c[2]; });
    return head('Fil d\'actualité', 'Du plus récent au plus ancien')
      + '<div class="chips" role="group" aria-label="Filtrer le fil">' + chips.map(function (c) { return '<button type="button" class="chip" aria-pressed="' + (st.ftype === c[0]) + '" data-act="fx3" data-a="ftype" data-v="' + c[0] + '">' + c[1] + ' (' + c[2] + ')</button>'; }).join('') + '</div>'
      + (days.length ? '<div class="tl">' + days.map(function (d) { return '<section class="tl-day"><h3><span>' + ESC(d.l) + '</span></h3><ol>' + d.it.map(function (x) { var t = String(x.date).length > 10 ? new Date(x.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }) : ''; return '<li><span class="tl-dot" aria-hidden="true"></span><div class="tl-c"><div class="tl-m"><span class="ed-k">' + ESC(LABEL[x.type] || 'Presse') + '</span>' + (t ? '<time datetime="' + ESC(x.date) + '">' + t + '</time>' : '') + '<span>' + ESC(x.source || '') + '</span></div><a href="' + ESC(A().webUrl(x.lien)) + '" data-act="news-open" data-id="' + ESC(x.id) + '"><b>' + ESC(x.titre) + '</b></a>' + (x.resume ? '<p>' + ESC(x.resume.length > 190 ? x.resume.slice(0, 187).replace(/\s+\S*$/, '') + '…' : x.resume) + '</p>' : '') + '</div></li>'; }).join('') + '</ol></section>'; }).join('') + '</div>' + (items.length > shown.length ? '<div class="ed-cta"><button type="button" class="btn" data-act="fx3" data-a="fmore">Afficher plus (' + (items.length - shown.length) + ')</button></div>' : '')
        : '<div class="empty"><p>Aucune actualité dans cette catégorie.</p></div>');
  }
  FX3.view = function (tab) { try { A().loadArch(); } catch (e) { } return '<section class="ed">' + (tab === 'une' ? viewUne() : viewFil()) + '</section>'; };
  FX3.act = function (b) { var a = b.dataset.a; if (a === 'ftype') { FX3.st.ftype = b.dataset.v; FX3.st.fn = 20; A().render(true); } else if (a === 'fmore') { FX3.st.fn += 20; A().render(true); } };

  /* ===== Fil d'Ariane ===== */
  var cr = null;
  function crumb() {
    var S = A().S, host = $('.content'); if (!S || !host || !$('#view')) return; var tab = S.tab, key = tab + '|' + (S.newsOpen || '');
    if (tab === 'tableau' && !S.newsOpen) { if (cr) { cr.remove(); cr = null; } return; }
    if (!cr) { cr = D.createElement('nav'); cr.id = 'fx-crumb'; cr.setAttribute('aria-label', 'Fil d\'Ariane'); host.insertBefore(cr, $('#view')); }
    if (cr._k === key) return; cr._k = key; var it = '<a href="#" data-act="tab" data-tab="tableau">Accueil</a>', g = GROUP[tab]; if (g && g !== 'Pilotage') it += '<span class="cr-s" aria-hidden="true">›</span><span class="cr-g">' + ESC(g) + '</span>';
    var x = S.newsOpen ? byId(S.newsOpen) : null; it += '<span class="cr-s" aria-hidden="true">›</span>' + (x ? '<a href="#" data-act="tab" data-tab="' + ESC(tab) + '">' + ESC(TABNAME[tab] || tab) + '</a><span class="cr-s" aria-hidden="true">›</span><span class="cr-c" aria-current="page">' + ESC(x.titre) + '</span>' : '<span class="cr-c" aria-current="page">' + ESC(TABNAME[tab] || tab) + '</span>');
    cr.innerHTML = it;
  }

  /* ===== Pied de page ===== */
  function footer() {
    var host = $('.content'); if (!host || $('#fx-foot')) return; var yr = new Date().getFullYear(), f = D.createElement('footer'); f.id = 'fx-foot';
    var link = function (t, l) { return '<button type="button" data-act="tab" data-tab="' + t + '">' + l + '</button>'; };
    f.innerHTML = '<div class="ft-top"><div class="ft-brand"><span class="ft-logo">' + (window.LOGO_SVG || '') + '</span><div><b>DL 2027</b><strong class="sig">L’espoir</strong></div></div>'
      + '<nav class="ft-nav" aria-label="Plan de l\'application"><div><h4>Pilotage</h4>' + link('tableau', 'Tableau de bord') + link('panneaux', 'Panneaux') + link('carte', 'Carte') + link('tournee', 'Tournée') + '</div><div><h4>Veille</h4>' + link('une', 'À la une') + link('actus', 'Actualités') + link('fil', 'Fil d\'actualité') + link('archives', 'Archives') + '</div><div><h4>Présidentielle</h4>' + link('cockpit', 'Cockpit') + link('dlai', 'DL AI') + link('docs', 'Documentation') + link('jeu', 'Jeux') + '</div>'
      + '<div><h4>Outils</h4><button type="button" data-ft="fav">Mes favoris <span class="fx-favcount" hidden></span></button><button type="button" data-ft="pal">Palette de commandes</button><button type="button" data-ft="keys">Raccourcis clavier</button><button type="button" data-ft="share">Partager l\'application</button></div></nav></div>'
      + '<div class="ft-bot"><p>© ' + yr + ' DL 2027 · Application de suivi de l\'équipe.</p><p>Les actualités proviennent de sources publiques et renvoient vers l\'article original.</p><button type="button" data-ft="top">Haut de page ↑</button></div>';
    host.appendChild(f); updFav();
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-ft]'); if (!b) return; var a = b.dataset.ft;
    if (a === 'fav') favPanel(true); else if (a === 'pal') { var k = $('#fx-kbtn'); if (k) k.click(); else D.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })); }
    else if (a === 'keys') help(); else if (a === 'share') FX3.share({ title: 'DL 2027', text: 'DL 2027 — L’espoir', url: location.origin + location.pathname }); else if (a === 'top') scrollTo({ top: 0, behavior: fxOn() ? 'smooth' : 'auto' }); });

  /* ===== Outils d'article : lecture, partage ; partage sur les cartes ===== */
  function tools(root) {
    $$('article.nd', root).forEach(function (n) {
      if ($('.fx-tools', n)) return; var x = openedItem(); if (!x) return; var back = $('.back', n), t = D.createElement('div'); t.className = 'fx-tools';
      t.innerHTML = '<button type="button" class="btn small" data-t="read">' + IC.read + ' Mode lecture</button><button type="button" class="btn small" data-t="share">' + IC.share + ' Partager</button><button type="button" class="btn small" data-t="fav">' + IC.heart + ' Favoris <span class="fx-favcount" hidden></span></button>';
      back ? back.after(t) : n.insertBefore(t, n.firstChild); updFav();
    });
    $$('li.news', root).forEach(function (li) { if ($('.fx-share', li) || !$('.fx-heart', li)) return; var a = $('a[href]', li), b = D.createElement('button'); b.type = 'button'; b.className = 'fx-share'; b.setAttribute('aria-label', 'Partager cette actualité'); b.dataset.u = a ? a.getAttribute('href') : ''; b.innerHTML = IC.share; li.appendChild(b); });
    var row = $('.fx-favrow', root); if (row && !$('.fx-favbtn', row)) { var fb = D.createElement('button'); fb.type = 'button'; fb.className = 'btn small fx-favbtn'; fb.dataset.t = 'fav'; fb.innerHTML = IC.heart + ' Mes favoris <span class="fx-favcount" hidden></span>'; row.appendChild(fb); updFav(); }
  }
  D.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('.fx-share'); if (s) { e.preventDefault(); e.stopPropagation(); var x = byUrl(s.dataset.u); FX3.share({ title: x ? x.titre : document.title, url: s.dataset.u }); return; }
    var t = e.target.closest && e.target.closest('.fx-tools [data-t], .fx-favbtn'); if (!t) return; var k = t.dataset.t, x2 = openedItem();
    if (k === 'read') reader(x2); else if (k === 'share' && x2) FX3.share({ title: x2.titre, url: A().webUrl(x2.lien) }); else if (k === 'fav') favPanel(true);
  }, true);

  /* ===== Navigation intelligente : récents, raccourcis, barre du bas qui se range ===== */
  var REC = (function () { try { return JSON.parse(ls.get('dl2027-recent') || '[]'); } catch (e) { return []; } })(), lastTab = '';
  function track() { var S = A().S; if (!S || !S.tab || S.tab === lastTab) return; lastTab = S.tab; REC = [S.tab].concat(REC.filter(function (t) { return t !== S.tab; })).slice(0, 6); ls.set('dl2027-recent', JSON.stringify(REC)); }
  FX3.commands = function () {
    var S = A().S || {}, c = [], n = FX.favGet ? FX.favGet().length : 0;
    REC.filter(function (t) { return t !== S.tab && TABNAME[t]; }).slice(0, 3).forEach(function (t) { c.push({ t: 'Récent : ' + TABNAME[t], k: 'Récent', f: function () { go('tab', { tab: t }); } }); });
    c.push({ t: 'Mes favoris' + (n ? ' (' + n + ')' : ''), k: 'Favoris', f: function () { favPanel(true); } });
    c.push({ t: 'Partager cette page', k: 'Partage', f: function () { var x = openedItem(); FX3.share(x ? { title: x.titre, url: A().webUrl(x.lien) } : { title: document.title, url: location.href }); } });
    if (openedItem()) c.push({ t: 'Mode lecture de l\'article', k: 'Lecture', f: function () { reader(openedItem()); } });
    if (S.canWrite) c.push({ t: 'Publier une alerte (bandeau)', k: 'Breaking news', f: function () { alertForm(true); } });
    c.push({ t: 'Raccourcis clavier', k: 'Aide', f: function () { help(); } });
    return c;
  };
  var KEYS = { d: 'tableau', p: 'panneaux', c: 'carte', t: 'tournee', u: 'une', a: 'actus', f: 'fil', r: 'archives', o: 'docs', k: 'cockpit', i: 'dlai', j: 'jeu' }, gk = 0, hlp = null;
  function help() {
    if (hlp) { hlp.remove(); hlp = null; return; } hlp = D.createElement('div'); hlp.id = 'fx-help'; hlp.innerHTML = '<div class="fx-fav-bg"></div><div class="fx-al-box" role="dialog" aria-modal="true" aria-label="Raccourcis clavier"><h2>Raccourcis clavier</h2><ul>' + [['Ctrl / ⌘ + K', 'Palette de commandes'], ['/', 'Rechercher'], ['G puis D', 'Tableau de bord'], ['G puis U', 'À la une'], ['G puis A', 'Actualités'], ['G puis F', 'Fil d\'actualité'], ['G puis P', 'Panneaux'], ['G puis C', 'Carte'], ['G puis K', 'Cockpit'], ['G puis I', 'DL AI'], ['G puis V', 'Mes favoris'], ['?', 'Cette aide'], ['Échap', 'Fermer']].map(function (r) { return '<li><kbd>' + r[0] + '</kbd><span>' + r[1] + '</span></li>'; }).join('') + '</ul><button type="button" class="btn primary" data-hlp="x">Fermer</button></div>';
    D.body.appendChild(hlp); hlp.addEventListener('click', function (e) { if (e.target.classList.contains('fx-fav-bg') || e.target.dataset.hlp) { hlp.remove(); hlp = null; } }); var b = $('button', hlp); b && b.focus();
  }
  D.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return; var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); if (typing || $('#fx-pal') || rdEl) return;
    if (e.key === '?') { e.preventDefault(); help(); return; }
    var k = e.key.toLowerCase(); if (gk && Date.now() - gk < 1000) { gk = 0; if (k === 'v') { e.preventDefault(); favPanel(true); } else if (KEYS[k]) { e.preventDefault(); go('tab', { tab: KEYS[k] }); } return; }
    if (k === 'g') { gk = Date.now(); }
  });
  var lastY = 0, hid = false, mobile = matchMedia('(max-width: 767px)');
  addEventListener('scroll', function () { var tb = $('#tabbar'); if (!tb || !mobile.matches) return; var y = scrollY, atEnd = y + innerHeight >= H.scrollHeight - 80;
    if (y > lastY + 10 && y > 140 && !hid && !atEnd) { hid = true; tb.classList.add('fx-hide'); } else if ((y < lastY - 8 || y < 100 || atEnd) && hid) { hid = false; tb.classList.remove('fx-hide'); } lastY = y; }, { passive: true });

  /* ===== Observation ===== */
  var pend = 0;
  function pass() { pend = 0; try { var v = $('#view'); if (!v) return; track(); footer(); crumb(); tools(v); favIn(); bkRender(); if (!window.LOGO_SVG) { var lg = $('.brand .lg, .brand-m .lg'); if (lg) { window.LOGO_SVG = lg.outerHTML; var ft = $('.ft-logo'); if (ft) ft.innerHTML = window.LOGO_SVG; } } } catch (e) { } }
  new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(pass); }).observe(D.body, { childList: true, subtree: true });
  setInterval(function () { bkRender(); }, 60000);
  pass();

  /* ===== Styles ===== */
  var css = ''
    /* éditorial */
    + '.ed{display:flex;flex-direction:column;gap:18px}.ed-head{display:flex;flex-direction:column;gap:4px}.ed-eyebrow{font:700 .72rem var(--font-body);letter-spacing:.2em;text-transform:uppercase;color:var(--gold-ink)}.ed-head h2{margin:0;font:900 clamp(2rem,8vw,3.4rem)/1 var(--font-display);text-transform:uppercase;letter-spacing:.005em;background:var(--grad-gold);-webkit-background-clip:text;background-clip:text;color:transparent}'
    + '.ed-grid{display:grid;grid-template-columns:1fr;gap:14px;align-items:start}@media (min-width:900px){.ed-grid{grid-template-columns:1.7fr 1fr}}.ed-side,.ed-row{display:grid;gap:14px}@media (min-width:600px) and (max-width:899px){.ed-side{grid-template-columns:1fr 1fr}}@media (min-width:700px){.ed-row{grid-template-columns:repeat(3,1fr)}}'
    + '.ed-c{border-radius:var(--radius,16px);overflow:hidden;border:1px solid var(--line);background:var(--surface);box-shadow:var(--shadow);position:relative}.ed-a{display:flex;flex-direction:column;height:100%;color:inherit;text-decoration:none}.ed-ph{display:block;position:relative;background:var(--hex),linear-gradient(135deg,#3b3fd0,#1b1888);background-size:56px 98px,100% 100%;aspect-ratio:16/9;overflow:hidden}.ed-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .7s cubic-bezier(.22,1,.36,1)}.ed-a:hover .ed-ph img{transform:scale(1.05)}.ed-b{display:flex;flex-direction:column;gap:8px;padding:14px 16px 16px;min-width:0}.ed-k{align-self:flex-start;font:700 .64rem var(--font-body);letter-spacing:.1em;text-transform:uppercase;padding:3px 9px;border-radius:99px;background:rgba(241,162,87,.2);color:var(--gold-ink)}.ed-h{font:800 1.02rem/1.28 var(--font-display);overflow-wrap:anywhere}.ed-d{font-size:.9rem;line-height:1.55;color:var(--muted);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.ed-m{font-size:.78rem;color:var(--muted)}'
    + '.ed-c.lead .ed-ph{aspect-ratio:16/10}.ed-c.lead .ed-h{font-size:clamp(1.5rem,5vw,2.3rem);font-weight:900;line-height:1.12}.ed-c.lead .ed-b{padding:18px 20px 22px}.ed-c.lead::after{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--grad-gold)}@media (min-width:600px){.ed-c.side .ed-a{flex-direction:row}.ed-c.side .ed-ph{flex:0 0 38%;aspect-ratio:auto;min-height:100%}}@media (min-width:900px){.ed-c.side .ed-a{flex-direction:column}.ed-c.side .ed-ph{flex:none;aspect-ratio:16/9}}'
    + '.ed-sec{margin:10px 0 0;display:flex;align-items:center;gap:12px;font:800 .78rem var(--font-body);letter-spacing:.16em;text-transform:uppercase}.ed-sec::after{content:"";flex:1;height:2px;background:linear-gradient(90deg,var(--gold),transparent)}'
    + '.ed-brief{list-style:none;margin:0;padding:0;display:grid;gap:0;counter-reset:b}@media (min-width:700px){.ed-brief{grid-template-columns:1fr 1fr;column-gap:28px}}.ed-brief li{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid var(--line)}.ed-n{flex:none;font:900 1.7rem/1 var(--font-display);background:var(--grad-gold);-webkit-background-clip:text;background-clip:text;color:transparent;min-width:2ch}.ed-brief a{display:flex;flex-direction:column;gap:3px;color:inherit;text-decoration:none;min-width:0}.ed-brief b{font:700 .95rem/1.35 var(--font-display);overflow-wrap:anywhere}.ed-brief a:hover b{text-decoration:underline}.ed-brief small{color:var(--muted);font-size:.76rem}.ed-note{font-size:.78rem;color:var(--muted);margin:4px 0 0}.ed-cta{display:flex;gap:10px;flex-wrap:wrap}'
    /* chronologie */
    + '.tl{display:flex;flex-direction:column;gap:6px}.tl-day h3{position:sticky;top:calc(var(--fx-bk,0px) + 70px);z-index:2;margin:10px 0 8px;font:800 .8rem var(--font-body);letter-spacing:.12em;text-transform:uppercase;display:flex}.tl-day h3 span{padding:6px 14px;border-radius:99px;background:var(--navy);color:var(--on-navy);box-shadow:var(--shadow)}.tl-day ol{list-style:none;margin:0;padding:0 0 0 22px;position:relative;display:flex;flex-direction:column;gap:14px}.tl-day ol::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:2px;background:linear-gradient(180deg,var(--gold),color-mix(in srgb,var(--gold) 15%,transparent))}.tl-day li{position:relative}.tl-dot{position:absolute;left:-22px;top:6px;width:14px;height:14px;border-radius:50%;background:var(--bg);border:3px solid var(--gold);box-shadow:0 0 0 4px color-mix(in srgb,var(--gold) 20%,transparent)}.tl-c{display:flex;flex-direction:column;gap:5px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);box-shadow:var(--shadow)}.tl-m{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:.76rem;color:var(--muted)}.tl-m time{font-weight:700;color:var(--fg)}.tl-c a{color:inherit;text-decoration:none}.tl-c a b{font:700 .98rem/1.35 var(--font-display);overflow-wrap:anywhere}.tl-c a:hover b{text-decoration:underline}.tl-c p{margin:0;font-size:.86rem;line-height:1.5;color:var(--muted)}'
    /* fil d'Ariane */
    + '#fx-crumb{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:.8rem;color:var(--muted);margin:0 0 10px;min-width:0}#fx-crumb a{color:var(--muted);text-decoration:none;font-weight:600;padding:6px 2px;min-height:32px;display:inline-flex;align-items:center}#fx-crumb a:hover{color:var(--gold-ink);text-decoration:underline}.cr-s{color:var(--gold)}.cr-g{opacity:.75}.cr-c{color:var(--fg);font-weight:700;max-width:46ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    /* outils d'article */
    + '.fx-tools{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 4px}.fx-tools .btn{display:inline-flex;align-items:center;gap:7px;min-height:40px}.fx-favcount{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:var(--gold);color:#17157a;font:800 .7rem var(--font-body)}.fx-favcount[hidden]{display:none}.fx-share{position:absolute;top:10px;right:60px;z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(6px);display:grid;place-items:center;cursor:pointer;padding:0;color:var(--fg)}.fx-share:hover{color:var(--gold-ink)}li.news .news-body h3{padding-right:106px}'
    /* favoris */
    + '#fx-fav{position:fixed;inset:0;z-index:125}.fx-fav-bg{position:absolute;inset:0;background:rgba(14,12,84,.55);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:fxfadein .25s}.fx-fav-box{position:absolute;right:0;top:0;bottom:0;width:min(440px,100%);display:flex;flex-direction:column;background:color-mix(in srgb,var(--surface) 94%,transparent);backdrop-filter:blur(22px);border-left:1px solid var(--line);box-shadow:-20px 0 60px rgba(14,12,84,.4);animation:fxslide .38s cubic-bezier(.22,1.1,.36,1);padding-bottom:env(safe-area-inset-bottom,0px)}#fx-fav.out .fx-fav-box{animation:fxslideout .24s ease-in forwards}#fx-fav.out .fx-fav-bg{opacity:0;transition:opacity .24s}@keyframes fxslide{from{transform:translateX(100%)}}@keyframes fxslideout{to{transform:translateX(100%)}}@media (max-width:640px){.fx-fav-box{top:auto;height:82vh;width:100%;border-left:0;border-top:1px solid var(--line);border-radius:22px 22px 0 0;animation-name:fxup}#fx-fav.out .fx-fav-box{animation-name:fxupout}@keyframes fxup{from{transform:translateY(100%)}}@keyframes fxupout{to{transform:translateY(100%)}}}'
    + '.fx-fav-box header{display:flex;align-items:center;justify-content:space-between;padding:18px 18px 10px;padding-top:max(18px,env(safe-area-inset-top,0px))}.fx-fav-box h2{margin:0;font:800 1.25rem var(--font-display);display:flex;gap:10px;align-items:center}.fx-fav-box h2 span{font:800 .8rem var(--font-body);background:var(--gold);color:#17157a;border-radius:99px;padding:2px 9px}.fx-fav-x{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--surface2);color:var(--fg);cursor:pointer}.fx-fav-box ul{list-style:none;margin:0;padding:6px 14px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:10px}.fx-fav-box li{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}.fx-fav-box li b{display:block;font:700 .92rem/1.35 var(--font-display);margin:6px 0 3px;overflow-wrap:anywhere}.fx-fav-box li small{color:var(--muted);font-size:.76rem}.fx-k2{font:700 .62rem var(--font-body);letter-spacing:.1em;text-transform:uppercase;color:var(--gold-ink)}.fx-fav-a{display:flex;gap:8px}.fx-fav-a button,.fx-fav-a a{min-height:40px;min-width:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--surface2);color:var(--fg);font:600 .82rem var(--font-body);cursor:pointer;display:inline-grid;place-items:center;text-decoration:none}.fx-fav-a button:first-child,.fx-fav-a a:first-child{background:var(--accent-grad);color:var(--accent-fg);border-color:transparent}.fx-fav-empty{flex:1;display:grid;place-content:center;justify-items:center;gap:6px;text-align:center;color:var(--muted);padding:30px}.fx-fav-empty svg{color:var(--gold)}.fx-fav-empty p{margin:0;font-weight:700;color:var(--fg)}.fx-fav-n{margin:0;padding:12px 18px;font-size:.76rem;color:var(--muted)}'
    /* mode lecture */
    + 'html.fx-noscroll{overflow:hidden}#fx-read{position:fixed;inset:0;z-index:140;overflow:auto;opacity:0;transform:translateY(14px);transition:opacity .3s,transform .4s cubic-bezier(.22,1.1,.36,1);-webkit-overflow-scrolling:touch}#fx-read.in{opacity:1;transform:none}#fx-read[data-theme="nuit"]{background:linear-gradient(180deg,#1c1a8c,#17157a);--rf:#fff;--rm:#c3c7f4}#fx-read[data-theme="clair"]{background:#fbfbff;--rf:#12105f;--rm:#5a5f9f}#fx-read[data-theme="sepia"]{background:#f4ecd8;--rf:#3b2f1e;--rm:#7a6a50}'
    + '.rd-prog{position:sticky;top:0;height:3px;z-index:3;background:transparent}.rd-prog i{display:block;height:100%;transform:scaleX(0);transform-origin:left;background:linear-gradient(90deg,#f1a257,#f6d77d)}.rd-bar{position:sticky;top:3px;z-index:2;display:flex;justify-content:space-between;gap:8px;padding:10px max(14px,env(safe-area-inset-right,0px)) 10px max(14px,env(safe-area-inset-left,0px));padding-top:max(10px,env(safe-area-inset-top,0px));background:color-mix(in srgb,var(--rf) 4%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}.rd-ctl{display:flex;gap:8px;align-items:center}.rd-ctl button{min-width:44px;min-height:44px;border-radius:12px;border:1px solid color-mix(in srgb,var(--rf) 25%,transparent);background:transparent;color:var(--rf);font:700 .9rem var(--font-body);cursor:pointer;display:grid;place-items:center}.rd-th{display:flex;gap:6px;margin-left:6px}.rd-th button{min-width:34px;min-height:34px;border-radius:50%!important;padding:0}.rd-th .n{background:#2e2bb8!important}.rd-th .c{background:#fff!important}.rd-th .s{background:#f4ecd8!important}.rd-th button[aria-pressed="true"]{box-shadow:0 0 0 3px #f1a257}'
    + '.rd-art{max-width:680px;margin:0 auto;padding:28px max(20px,env(safe-area-inset-left,0px)) 80px;color:var(--rf);font-family:var(--font-body)}.rd-k{margin:0 0 12px;font:800 .72rem var(--font-body);letter-spacing:.18em;text-transform:uppercase;color:#f1a257}#fx-read[data-theme="clair"] .rd-k,#fx-read[data-theme="sepia"] .rd-k{color:#b25f12}.rd-art h1{margin:0 0 14px;font:900 clamp(1.7rem,6vw,2.6rem)/1.12 var(--font-display);overflow-wrap:anywhere}.rd-m{margin:0 0 22px;color:var(--rm);font-size:.86rem}.rd-art img{width:100%;border-radius:14px;margin:0 0 24px;display:block}.rd-t{margin:0 0 18px;line-height:1.75;font-size:1.12rem}#fx-read[data-size="0"] .rd-t{font-size:.95rem}#fx-read[data-size="1"] .rd-t{font-size:1.03rem}#fx-read[data-size="3"] .rd-t{font-size:1.3rem}#fx-read[data-size="4"] .rd-t{font-size:1.5rem}.rd-n{color:var(--rm);font-size:.82rem;border-left:3px solid #f1a257;padding-left:12px}.rd-l{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:99px;margin-top:14px;background:linear-gradient(95deg,#f1a257,#f6d77d);color:#17157a;text-decoration:none;font:800 .9rem var(--font-body)}'
    /* breaking */
    + '#fx-bk{position:sticky;top:0;z-index:31;display:flex;align-items:center;gap:12px;min-height:44px;padding:6px max(14px,env(safe-area-inset-right,0px)) 6px max(14px,env(safe-area-inset-left,0px));color:#fff;background:linear-gradient(95deg,#d8541d,#f1a257 60%,#f3c25c);background-size:200% 100%;animation:fxgrad 8s ease infinite;box-shadow:0 6px 18px rgba(14,12,84,.3);font-size:.88rem}#fx-bk.bk-news{background:linear-gradient(95deg,#1b1888,#2e2bb8 60%,#3b3fd0);border-bottom:2px solid #f1a257}.bk-lab{flex:none;display:inline-flex;align-items:center;gap:8px;font:900 .7rem var(--font-body);letter-spacing:.14em;text-transform:uppercase;background:#fff;color:#a3360f;padding:4px 10px;border-radius:99px}.bk-news .bk-lab{color:#2e2bb8}.bk-lab i{width:8px;height:8px;border-radius:50%;background:#e3361b;animation:fxpulse 1.4s infinite}@keyframes fxpulse{0%{box-shadow:0 0 0 0 rgba(227,54,27,.6)}100%{box-shadow:0 0 0 9px rgba(227,54,27,0)}}.bk-txt{flex:1;min-width:0;overflow:hidden;white-space:nowrap}.bk-in{display:inline-block;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}.bk-time{flex:none;opacity:.85;font-size:.76rem;display:none}@media (min-width:640px){.bk-time{display:inline}}.bk-go{flex:none;min-height:34px;padding:0 14px;border-radius:99px;border:0;background:rgba(255,255,255,.95);color:#17157a;font:800 .78rem var(--font-body);cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}.bk-x{flex:none;width:36px;height:36px;border:0;background:transparent;color:inherit;cursor:pointer;border-radius:50%;font-size:.9rem}.topbar{top:var(--fx-bk,0px)!important}'
    /* alerte + aide */
    + '#fx-al,#fx-help{position:fixed;inset:0;z-index:130;display:grid;place-items:center;padding:16px}.fx-al-box{position:relative;width:min(460px,100%);display:flex;flex-direction:column;gap:12px;padding:22px;border-radius:20px;background:var(--surface);border:1px solid var(--line);box-shadow:0 30px 80px rgba(14,12,84,.5);animation:fxpal .32s cubic-bezier(.22,1.2,.36,1)}.fx-al-box h2{margin:0;font:800 1.2rem var(--font-display)}.fx-al-box p{margin:0;color:var(--muted);font-size:.85rem}.fx-al-box label{display:flex;flex-direction:column;gap:6px;font:600 .8rem var(--font-body)}.fx-al-box textarea,.fx-al-box input,.fx-al-box select{font:500 16px var(--font-body);padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--fg)}.fx-al-a{display:flex;gap:8px;flex-wrap:wrap}.fx-al-box ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.fx-al-box li{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.88rem}'
    /* pied de page */
    + '#fx-foot{margin:36px calc(-1 * var(--pad,0px)) 0;padding:26px 0 calc(96px + env(safe-area-inset-bottom,0px));border-top:3px solid var(--gold);background:var(--hex),linear-gradient(180deg,#1e1b90,#17157a);background-size:56px 98px,100% 100%;color:#fff;border-radius:var(--radius,16px) var(--radius,16px) 0 0}@media (min-width:768px){#fx-foot{padding-bottom:26px}}.ft-top,.ft-bot{padding:0 22px;display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between}.ft-brand{display:flex;align-items:center;gap:14px}.ft-logo svg{width:46px;height:50px}.ft-brand b{display:block;font:900 1.3rem var(--font-display);letter-spacing:.08em}#fx-foot .sig,.wm .sig{font:900 .8rem var(--font-display);font-style:normal;text-transform:uppercase;letter-spacing:.16em;background:linear-gradient(95deg,#f1a257,#f6d77d,#f1a257);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fxsig 5s ease-in-out infinite}@keyframes fxsig{0%,100%{background-position:0 0}50%{background-position:100% 0}}.ft-nav{display:grid;grid-template-columns:repeat(2,minmax(130px,1fr));gap:18px 30px;flex:1;min-width:min(100%,280px)}@media (min-width:900px){.ft-nav{grid-template-columns:repeat(4,1fr);max-width:760px}}.ft-nav h4{margin:0 0 8px;font:800 .68rem var(--font-body);letter-spacing:.16em;text-transform:uppercase;color:#f6d77d}.ft-nav button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;min-height:36px;padding:0;border:0;background:none;color:#e6e8ff;font:500 .86rem var(--font-body);cursor:pointer}.ft-nav button:hover{color:#fff;text-decoration:underline}.ft-bot{margin-top:22px;padding-top:16px;border-top:1px solid rgba(255,255,255,.16);align-items:center;font-size:.76rem;color:#c3c7f4}.ft-bot p{margin:0;max-width:52ch}.ft-bot button{min-height:40px;padding:0 16px;border-radius:99px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:600 .8rem var(--font-body);cursor:pointer}'
    + '#tabbar{transition:transform .35s cubic-bezier(.22,1.1,.36,1)}#tabbar.fx-hide{transform:translateY(110%)}@media (prefers-reduced-motion:reduce){#fx-bk,.fx-fav-box,.fx-al-box{animation:none}}';
  var s = D.createElement('style'); s.id = 'fx3-css'; s.textContent = css; D.head.appendChild(s);
})();
