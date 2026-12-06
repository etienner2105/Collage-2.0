/* Widgets personnalisables de l'écran d'accueil.
   Données réelles uniquement : dates officielles vérifiées, actualités suivies par l'application (avec source, date et lien),
   anecdotes institutionnelles sourcées. Aucune citation n'est écrite par l'application : elle n'est affichée que si un titre
   publié par un média ou par Nouvelle Énergie la rapporte, avec sa source.
   Préférences : un document « widgets-<prénom> » dans les réglages (synchronisé entre appareils) + copie locale. */
(function () {
  var A = function () { return window.CKAPI || {}; };
  var e$ = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var okUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  var today = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); };
  var daysTo = function (iso) { return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(today() + 'T00:00:00Z')) / 864e5); };
  var fd = function (iso) { var d = new Date(String(iso).length <= 10 ? iso + 'T12:00:00' : iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); };
  var fshort = function (iso) { var d = new Date(String(iso).length <= 10 ? iso + 'T12:00:00' : iso); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Europe/Paris' }); };
  var SP = { nom: 'service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A15053' };
  var FACTS = [
    ['La Constitution de la Ve République a été approuvée par référendum le 28 septembre 1958 et promulguée le 4 octobre 1958.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['La première élection du président de la République au suffrage universel direct sous la Ve République a eu lieu en 1965 : Charles de Gaulle l\'a emportée au second tour face à François Mitterrand.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['Le quinquennat a été approuvé par référendum le 24 septembre 2000 ; il s\'applique depuis l\'élection présidentielle de 2002.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['Depuis la révision constitutionnelle de 2008, nul ne peut exercer plus de deux mandats présidentiels consécutifs.', 'Constitution, article 6 (Légifrance)', 'https://www.legifrance.gouv.fr'],
    ['Pour se présenter à l\'élection présidentielle, il faut recueillir 500 présentations d\'élus issues d\'au moins 30 départements ou collectivités d\'outre-mer.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['En 2002, Jean-Marie Le Pen s\'est qualifié pour le second tour de l\'élection présidentielle face à Jacques Chirac, Lionel Jospin étant éliminé au premier tour.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['Emmanuel Macron avait 39 ans lors de son élection en 2017 : il est le plus jeune président de la Ve République.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['La première cohabitation sous la Ve République a duré de 1986 à 1988 : François Mitterrand était président et Jacques Chirac Premier ministre.', 'Assemblée nationale', 'https://www.assemblee-nationale.fr'],
    ['L\'Assemblée nationale compte 577 députés. Elle siège au Palais Bourbon, construit au XVIIIe siècle pour la duchesse de Bourbon.', 'Assemblée nationale', 'https://www.assemblee-nationale.fr'],
    ['Le Sénat siège au palais du Luxembourg, construit à partir de 1615 pour Marie de Médicis. Il compte 348 sénateurs.', 'Sénat', 'https://www.senat.fr'],
    ['Le Conseil constitutionnel siège au Palais-Royal, à Paris.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['La devise « Liberté, Égalité, Fraternité » est inscrite dans la Constitution de 1958.', 'Constitution, article 2 (Légifrance)', 'https://www.legifrance.gouv.fr'],
    ['La majorité électorale est fixée à 18 ans depuis la loi du 5 juillet 1974 (elle était de 21 ans auparavant).', 'Vie publique', 'https://www.vie-publique.fr'],
    ['Les Françaises ont voté pour la première fois lors des élections municipales d\'avril 1945.', 'Vie publique', 'https://www.vie-publique.fr'],
    ['L\'hôtel de Matignon est la résidence officielle et le lieu de travail du Premier ministre.', 'Gouvernement', 'https://www.gouvernement.fr'],
    ['En 2022, douze candidats se sont présentés au premier tour de l\'élection présidentielle, le 10 avril.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['L\'élection présidentielle de 2017 a compté onze candidats au premier tour.', 'Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'],
    ['Le président de la République préside le Conseil des ministres (article 9 de la Constitution).', 'Constitution, article 9 (Légifrance)', 'https://www.legifrance.gouv.fr'],
    ['Le Sénat est renouvelé par moitié tous les trois ans ; le mandat d\'un sénateur dure six ans.', 'Sénat', 'https://www.senat.fr'],
    ['Si aucun candidat n\'obtient la majorité absolue des suffrages exprimés au premier tour de la présidentielle, un second tour oppose les deux premiers.', 'Constitution, article 7 (Légifrance)', 'https://www.legifrance.gouv.fr']
  ];
  var DEFS = [['countdown', 'Compte à rebours', 's'], ['saviez', 'Le saviez-vous ?', 's'], ['actu', 'Dernière actualité', 'm'], ['citation', 'Citation de David Lisnard', 'm'], ['calendrier', 'Prochaines dates', 'm'], ['dlbref', 'DL en bref', 'm']];
  var WG = window.WG = { edit: false };
  var key = function () { return 'widgets-' + A().slug(A().S.me.name || ''); };
  var lsKey = function () { return 'dl2027-wg-' + A().slug(A().S.me.name || ''); };
  function load() {
    var d = null; try { d = A().S.extra && A().S.extra[key()]; } catch (e) { }
    if (!d || !Array.isArray(d.order)) { try { d = JSON.parse(localStorage.getItem(lsKey()) || 'null'); } catch (e) { d = null; } }
    d = d && Array.isArray(d.order) ? d : { order: [], hidden: [], size: {} };
    var ids = DEFS.map(function (x) { return x[0]; }), order = d.order.filter(function (i) { return ids.indexOf(i) >= 0; });
    ids.forEach(function (i) { if (order.indexOf(i) < 0) order.push(i); });
    var size = {}; DEFS.forEach(function (x) { size[x[0]] = (d.size && /^[sml]$/.test(d.size[x[0]])) ? d.size[x[0]] : x[2]; });
    return { order: order, hidden: (d.hidden || []).filter(function (i) { return ids.indexOf(i) >= 0; }), size: size };
  }
  function save(p) {
    try { localStorage.setItem(lsKey(), JSON.stringify(p)); } catch (e) { }
    var S = A().S; if (S.me.name && S.canWrite) A().put('reglages', key(), { order: p.order, hidden: p.hidden, size: p.size }).catch(function () { });
    A().render(true);
  }
  var name = function (id) { return DEFS.filter(function (x) { return x[0] === id; })[0][1]; };
  /* ---------- données ---------- */
  function news() { var seen = {}, out = []; try { A().newsItems().concat(A().archiveItems()).forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; out.push(x); } }); } catch (e) { } return out.sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); }
  function quotes() {
    var out = []; news().forEach(function (x) {
      var m = /[«“"]\s*([^»”"]{18,220}?)\s*[»”"]/.exec(x.titre || ''); if (!m) return;
      var t = x.titre, who = /^(david )?lisnard\b/i.test(t) || /[»”"]\s*:?\s*(david )?lisnard\b/i.test(t); if (!who) return;
      out.push({ q: m[1], item: x });
    }); return out;
  }
  var UP = function () { var out = []; ['2027-04-18|1er tour de l\'élection présidentielle', '2027-05-02|2nd tour de l\'élection présidentielle'].forEach(function (s) { var p = s.split('|'); if (daysTo(p[0]) >= 0) out.push({ d: p[0], t: p[1], tag: 'Scrutin officiel', src: SP }); }); try { A().upcomingEvents().slice(0, 6).forEach(function (e) { out.push({ d: String(e.date).slice(0, 10), t: e.titre || 'Événement', tag: 'Agenda équipe' + (e.lieu ? ' · ' + e.lieu : '') }); }); } catch (e) { } return out.sort(function (a, b) { return a.d.localeCompare(b.d); }); };
  var link = function (x, label) { return okUrl(x) ? '<a class="wg-a" href="' + e$(x) + '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>' : ''; };
  var empty = function (t) { return '<p class="wg-empty">' + t + '</p>'; };
  /* ---------- contenus ---------- */
  var BODY = {
    countdown: function (sz) { var j = daysTo('2027-04-18'), j2 = daysTo('2027-05-02'); if (j2 < 0) return empty('Le scrutin est passé.'); var n = j > 0 ? j : j === 0 ? 0 : j2, lab = j >= 0 ? '1er tour' : '2nd tour', dt = j >= 0 ? '2027-04-18' : '2027-05-02';
      return '<div class="wg-big"><b>' + (j === 0 ? 'Jour J' : 'J-' + n) + '</b><span>avant le ' + lab + '</span></div><p class="wg-sub">' + e$(fd(dt)) + (sz !== 's' ? ' · 2nd tour le ' + e$(fd('2027-05-02')) : '') + '</p>' + (sz === 'l' ? '<p class="wg-src">Dates confirmées par le Conseil des ministres du 1er juillet 2026. ' + link(SP.url, 'service-public.gouv.fr') + '</p>' : ''); },
    saviez: function (sz) { var f = FACTS[parseInt(today().replace(/-/g, ''), 10) % FACTS.length]; return '<p class="wg-fact">' + e$(f[0]) + '</p><p class="wg-src">Source : ' + (okUrl(f[2]) ? '<a class="wg-a" href="' + e$(f[2]) + '" target="_blank" rel="noopener noreferrer">' + e$(f[1]) + ' ↗</a>' : e$(f[1])) + '</p>' + (sz === 'l' ? '<p class="wg-note">Une nouvelle anecdote chaque jour, parmi ' + FACTS.length + ' faits institutionnels vérifiables.</p>' : ''); },
    actu: function (sz) { var l = news(); if (!l.length) return empty('Aucune actualité disponible pour le moment. Elles apparaissent dès que le robot de veille a publié.'); var x = l[0];
      return '<p class="wg-ttl">' + e$(x.titre) + '</p>' + (sz !== 's' && x.resume ? '<p class="wg-sum">' + e$(x.resume) + '</p>' : '') + '<p class="wg-meta"><b>' + e$(x.source) + '</b> · ' + e$(fd(x.date)) + '</p>' + link(x.lien, 'Lire l\'article'); },
    citation: function (sz) { var q = quotes(); if (!q.length) return empty('Aucune citation récente dans les sources suivies. Rien n\'est affiché tant qu\'une source ne la rapporte pas.'); var c = q[parseInt(today().replace(/-/g, ''), 10) % q.length], x = c.item;
      return '<blockquote class="wg-q">« ' + e$(c.q) + ' »</blockquote><p class="wg-meta">David Lisnard · propos rapportés par <b>' + e$(x.source) + '</b>, ' + e$(fd(x.date)) + '</p>' + link(x.lien, 'Voir la source') + (sz !== 's' ? '<p class="wg-note">Citation reprise telle que publiée dans le titre de la source. À vérifier dans le contexte complet.</p>' : ''); },
    calendrier: function (sz) { var l = UP().slice(0, sz === 's' ? 3 : sz === 'm' ? 4 : 6); if (!l.length) return empty('Aucune date à venir.');
      return '<ul class="wg-cal">' + l.map(function (e) { var j = daysTo(e.d); return '<li><span class="wg-dt">' + e$(fshort(e.d)) + '</span><span class="wg-ev"><b>' + e$(e.t) + '</b><small>' + e$(e.tag) + (j >= 0 ? ' · ' + (j === 0 ? 'aujourd\'hui' : 'dans ' + j + ' j') : '') + '</small></span></li>'; }).join('') + '</ul>'; },
    dlbref: function (sz) { var l = news().filter(function (x) { return x.type === 'officiel' || x.type === 'declaration'; }); if (!l.length) l = news(); l = l.slice(0, sz === 's' ? 2 : sz === 'm' ? 3 : 5); if (!l.length) return empty('Aucune publication ou intervention récente dans les sources suivies.');
      return '<ul class="wg-list">' + l.map(function (x) { return '<li><span class="wg-tag">' + (x.type === 'officiel' ? 'Publication' : x.type === 'declaration' ? 'Intervention' : 'Presse') + '</span><a href="' + e$(okUrl(x.lien)) + '" target="_blank" rel="noopener noreferrer">' + e$(x.titre) + '</a><small>' + e$(x.source) + ' · ' + e$(fd(x.date)) + '</small></li>'; }).join('') + '</ul>'; }
  };
  function card(id, p, i, n) {
    var sz = p.size[id], b = function (a, l, t, dis) { return '<button type="button" class="wg-ib" data-act="wg" data-a="' + a + '" data-id="' + id + '" aria-label="' + t + '"' + (dis ? ' disabled' : '') + '>' + l + '</button>'; };
    var tools = WG.edit ? '<div class="wg-tools">' + b('up', '↑', 'Monter ' + name(id), i === 0) + b('down', '↓', 'Descendre ' + name(id), i === n - 1) + b('size', sz.toUpperCase(), 'Changer la taille de ' + name(id) + ' (actuellement ' + { s: 'petite', m: 'moyenne', l: 'grande' }[sz] + ')') + b('hide', '✕', 'Masquer ' + name(id)) + '</div>' : '';
    return '<article class="wg wg-' + id + ' wg-' + sz + (WG.edit ? ' editing' : '') + '" data-wg="' + id + '"' + (WG.edit ? ' draggable="true"' : '') + '><header><h3>' + e$(name(id)) + '</h3>' + tools + '</header><div class="wg-body">' + BODY[id](sz) + '</div></article>';
  }
  WG.view = function () {
    var p = load(), vis = p.order.filter(function (i) { return p.hidden.indexOf(i) < 0; }), hid = p.order.filter(function (i) { return p.hidden.indexOf(i) >= 0; });
    var head = '<div class="wg-head"><h2>Mes widgets</h2><div class="wg-act">' + (WG.edit ? '<button type="button" class="wg-btn" data-act="wg" data-a="reset">Réinitialiser</button><button type="button" class="wg-btn pri" data-act="wg" data-a="done">Terminer</button>' : '<button type="button" class="wg-btn" data-act="wg" data-a="edit">Personnaliser</button>') + '</div></div>';
    var add = WG.edit && hid.length ? '<div class="wg-add"><b>Widgets masqués</b><div>' + hid.map(function (i) { return '<button type="button" class="wg-btn" data-act="wg" data-a="show" data-id="' + i + '">+ ' + e$(name(i)) + '</button>'; }).join('') + '</div></div>' : '';
    var hint = WG.edit ? '<p class="wg-note">Déplacez avec ↑ ↓ (ou glissez-déposez sur ordinateur), choisissez la taille S, M ou L, ou masquez un widget. Vos choix sont enregistrés pour vous seul' + (A().S.canWrite && A().S.me.name ? ' et suivent votre compte sur vos appareils.' : ' sur cet appareil.') + '</p>' : '';
    return '<section class="wgs" aria-label="Mes widgets">' + head + hint + (vis.length ? '<div class="wg-grid">' + vis.map(function (id, i) { return card(id, p, i, vis.length); }).join('') + '</div>' : '<p class="wg-empty">Aucun widget affiché. ' + (WG.edit ? 'Ajoutez-en ci-dessous.' : 'Touchez « Personnaliser » pour en ajouter.') + '</p>') + add + '</section>';
  };
  WG.act = function (b) {
    var a = b.dataset.a, id = b.dataset.id, p = load();
    if (a === 'edit') { WG.edit = true; return A().render(true); }
    if (a === 'done') { WG.edit = false; return A().render(true); }
    if (a === 'reset') { return save({ order: DEFS.map(function (x) { return x[0]; }), hidden: [], size: {} }); }
    var vis = p.order.filter(function (i) { return p.hidden.indexOf(i) < 0; }), i = vis.indexOf(id);
    if (a === 'hide') { if (p.hidden.indexOf(id) < 0) p.hidden.push(id); }
    else if (a === 'show') { p.hidden = p.hidden.filter(function (x) { return x !== id; }); }
    else if (a === 'size') { p.size[id] = { s: 'm', m: 'l', l: 's' }[p.size[id]]; }
    else if ((a === 'up' && i > 0) || (a === 'down' && i >= 0 && i < vis.length - 1)) { var other = vis[a === 'up' ? i - 1 : i + 1], oi = p.order.indexOf(other), ii = p.order.indexOf(id); p.order[ii] = other; p.order[oi] = id; }
    else return;
    save(p);
  };
  var dragId = null;
  document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-wg]'); if (c && WG.edit) { dragId = c.dataset.wg; try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } } });
  document.addEventListener('dragover', function (e) { if (dragId && e.target.closest && e.target.closest('[data-wg]')) e.preventDefault(); });
  document.addEventListener('drop', function (e) { var c = e.target.closest && e.target.closest('[data-wg]'); if (!dragId || !c || c.dataset.wg === dragId) return; e.preventDefault(); var p = load(), from = p.order.indexOf(dragId), to = p.order.indexOf(c.dataset.wg); p.order.splice(from, 1); p.order.splice(to, 0, dragId); dragId = null; save(p); });
  document.addEventListener('dragend', function () { dragId = null; });
  var css = '.wgs{display:flex;flex-direction:column;gap:12px;margin:0 0 16px}.wg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.wg-head h2{margin:0;font:700 1.15rem var(--font-display)}.wg-act{display:flex;gap:8px;flex-wrap:wrap}.wg-btn{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;font:600 .85rem var(--font-body)}.wg-btn.pri{background:var(--accent);border-color:var(--accent);color:var(--accent-fg,#fff)}'
    + '.wg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;grid-auto-flow:dense}.wg-s{grid-column:span 1}.wg-m,.wg-l{grid-column:span 2}@media (min-width:900px){.wg-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.wg-l{grid-column:span 4}}'
    + '.wg{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0;box-shadow:var(--shadow);position:relative;overflow:hidden}.wg::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--gold),var(--navy2,#2d38a8))}.wg header{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-left:4px}.wg h3{margin:0;font:700 .72rem var(--font-body);letter-spacing:.12em;text-transform:uppercase;color:var(--gold-ink)}.wg-body{display:flex;flex-direction:column;gap:6px;padding-left:4px;min-width:0}'
    + '.wg.editing{outline:2px dashed var(--gold);outline-offset:2px;cursor:grab}.wg-tools{display:flex;gap:6px}.wg-ib{min-width:40px;min-height:40px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--fg);cursor:pointer;font:700 .9rem var(--font-body)}.wg-ib:disabled{opacity:.35}'
    + '.wg-countdown{background:linear-gradient(130deg,var(--navy-deep,#141a58),var(--navy,#1d257a) 70%,var(--navy2,#2d38a8));color:#fff;border-color:transparent}.wg-countdown h3{color:#d8cf8f}.wg-countdown .wg-ib{background:rgba(255,255,255,.15);color:#fff;border-color:rgba(255,255,255,.3)}.wg-big{display:flex;flex-direction:column}.wg-big b{font:700 clamp(2.2rem,11vw,3.4rem)/1 var(--font-display);background:linear-gradient(120deg,#fff,#d8cf8f);-webkit-background-clip:text;background-clip:text;color:transparent}.wg-big span{font-size:.82rem;color:#d9dcf5}.wg-countdown .wg-sub,.wg-countdown .wg-src{color:#d9dcf5}.wg-countdown .wg-a{color:#d8cf8f}'
    + '.wg-sub{margin:0;font-size:.85rem;color:var(--muted)}.wg-ttl{margin:0;font:700 1rem/1.35 var(--font-display);overflow-wrap:anywhere}.wg-sum{margin:0;font-size:.88rem;line-height:1.5;color:var(--muted)}.wg-meta,.wg-src,.wg-note{margin:0;font-size:.8rem;color:var(--muted);line-height:1.5}.wg-fact{margin:0;font-size:.92rem;line-height:1.5}.wg-q{margin:0;padding:2px 0 2px 12px;border-left:3px solid var(--gold);font:italic 600 1.02rem/1.45 var(--font-display);overflow-wrap:anywhere}.wg-a{color:var(--accent);font-weight:700;font-size:.85rem;text-decoration:none;min-height:32px;display:inline-flex;align-items:center}.wg-a:hover{text-decoration:underline}.wg-empty{margin:0;color:var(--muted);font-size:.88rem;line-height:1.5}'
    + '.wg-cal,.wg-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.wg-cal li{display:flex;gap:10px;align-items:center}.wg-dt{flex:none;min-width:54px;text-align:center;padding:6px 4px;border-radius:10px;background:var(--accent-soft);color:var(--accent);font:700 .78rem var(--font-body)}.wg-ev{display:flex;flex-direction:column;min-width:0}.wg-ev b{font-size:.88rem;overflow-wrap:anywhere}.wg-ev small,.wg-list small{color:var(--muted);font-size:.75rem}.wg-list li{display:flex;flex-direction:column;gap:2px}.wg-list a{font-weight:600;font-size:.9rem;line-height:1.35;color:var(--fg);text-decoration:none;overflow-wrap:anywhere}.wg-list a:hover{text-decoration:underline}.wg-tag{align-self:flex-start;font:700 .62rem var(--font-body);letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:99px;background:var(--accent-soft);color:var(--accent)}'
    + '.wg-add{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px dashed var(--line);border-radius:14px}.wg-add div{display:flex;flex-wrap:wrap;gap:8px}.wgs :focus-visible{outline:3px solid var(--gold);outline-offset:2px}';
  var st = document.createElement('style'); st.id = 'wg-css'; st.textContent = css; document.head.appendChild(st);
})();
