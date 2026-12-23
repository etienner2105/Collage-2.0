/* Onglet « Argumentation » : bibliothèque des prises de position de David Lisnard.
   Données : arguments.js (fiches rédigées à partir de sources datées) + arguments-auto.json (veille automatique : interventions détectées,
   à qualifier). Rien n'est inventé ; une citation « rapportée » n'est pas encore confirmée mot pour mot. */
(function () {
  var A = window.ARG || { items: [], themes: [] };
  var BASE = 'https://raw.githubusercontent.com/etienner2105/Collage-2.0/data/';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var okUrl = function (u) { return /^https:\/\//i.test(u || '') ? u : ''; };
  var TYPES = { programme: 'Programme', interview: 'Interview', discours: 'Discours', video: 'Vidéo', article: 'Article de presse', tribune: 'Tribune', officiel: 'Site officiel', presse: 'Presse' };
  var STAT = { programme: ['Programme officiel', 'Mesure publiée dans le programme de Nouvelle Énergie'], interview: ['Déclaration', 'Annoncée en interview, discours ou meeting'], piste: ['Piste évoquée', 'Idée avancée, non formalisée'] };
  var st = window.ARGU_ST = { mode: 'fiches', q: '', theme: '', type: '', statut: '', per: '', sort: 'recent', open: null, auto: null, autoErr: '', loading: false };
  var ARGU = window.ARGU = {};
  var byId = {}; A.items.forEach(function (a) { byId[a.id] = a; a._t = fold([a.titre, a.sujet, a.position, a.theme, (a.argumentation || []).join(' '), (a.propositions || []).map(function (p) { return p.texte; }).join(' '), (a.citations || []).map(function (c) { return c.texte; }).join(' '), (a.sources || []).map(function (s) { return s.media + ' ' + s.titre; }).join(' ')].join(' ')); });
  function fd(iso) { if (!iso) return 'date non précisée'; var d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso); return isNaN(d) ? 'date non précisée' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); }
  function days(iso) { var d = new Date(iso + 'T12:00:00'); return isNaN(d) ? 9999 : (Date.now() - d.getTime()) / 864e5; }

  function css() {
    if (document.getElementById('ag-css')) return;
    var s = document.createElement('style'); s.id = 'ag-css';
    s.textContent = [
      '.ag-modes{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 0}.ag-modes::-webkit-scrollbar{display:none}',
      '.ag-themes{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0 4px;-webkit-overflow-scrolling:touch}.ag-themes::-webkit-scrollbar{display:none}.ag-themes .chip{flex:none;white-space:nowrap}',
      '.ag-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.ag-filters select{min-width:0;width:100%}',
      '.ag-new{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0 6px;scroll-snap-type:x proximity}.ag-new::-webkit-scrollbar{display:none}',
      '.ag-new button{flex:none;width:250px;max-width:78vw;scroll-snap-align:start;text-align:left;border:1px solid var(--line);border-radius:var(--radius);background:linear-gradient(160deg,var(--accent-soft),var(--surface));color:inherit;font:inherit;padding:12px;display:flex;flex-direction:column;gap:6px;cursor:pointer}',
      '.ag-new b{font:700 .92rem/1.3 var(--font-display);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
      '.ag-badge{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:99px;font:700 .68rem/1 var(--font-body);letter-spacing:.04em;text-transform:uppercase;background:var(--grad-gold,#f6d77d);color:#17157a}',
      '.ag-badge.v{background:var(--accent-soft);color:var(--accent)}',
      '.ag-meta{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:.8rem;color:var(--muted)}',
      '.ag-sec{border:1px solid var(--line);border-radius:var(--radius);background:var(--surface);padding:14px;display:flex;flex-direction:column;gap:8px}',
      '.ag-sec h3{margin:0;font:700 1rem var(--font-display)}.ag-sec p,.ag-sec li{margin:0;line-height:1.55;overflow-wrap:anywhere}.ag-sec ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px}',
      '.ag-prop{list-style:none;padding:0!important;margin:0}.ag-prop li{display:flex;flex-direction:column;gap:4px;padding:10px;border:1px solid var(--line);border-radius:12px}',
      '.ag-q{border-left:3px solid var(--gold,#f1a257);padding:6px 0 6px 12px;display:flex;flex-direction:column;gap:5px}.ag-q q{font-style:italic;quotes:"« " " »"}.ag-q small{color:var(--muted)}',
      '.ag-warn{border:1px dashed var(--gold,#f1a257);border-radius:12px;padding:10px 12px;font-size:.88rem;line-height:1.5;background:var(--accent-soft)}',
      '.ag-src{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px;border:1px solid var(--line);border-radius:12px}.ag-src>span{min-width:0;flex:1 1 200px;font-size:.9rem;overflow-wrap:anywhere}',
      '.ag-src a.btn{flex:none}',
      '.ag-leg{display:flex;gap:6px;flex-wrap:wrap;font-size:.78rem}',
      '.ag-hist li{color:var(--muted)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function loadAuto() {
    if (st.loading || (st.last && Date.now() - st.last < 120000)) return; st.loading = true; st.last = Date.now();
    try { var c = JSON.parse(localStorage.getItem('dl2027-arg-auto') || 'null'); if (c && c.items) st.auto = c; } catch (e) { }
    fetch(BASE + 'arguments-auto.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { if (!j || !Array.isArray(j.items)) throw new Error('format'); st.auto = j; st.autoErr = ''; try { localStorage.setItem('dl2027-arg-auto', JSON.stringify(j)); } catch (e) { } })
      .catch(function (e) { if (!st.auto) st.autoErr = String(e.message) === 'HTTP 404' ? 'La veille n’a pas encore produit de données.' : 'Veille momentanément indisponible.'; })
      .then(function () { st.loading = false; if (window.CKAPI && CKAPI.render && CKAPI.S.tab === 'docs') CKAPI.render(true); });
  }
  function autoItems() { return (st.auto && st.auto.items) || []; }
  function srcTypes(a) { var o = {}; (a.sources || []).forEach(function (s) { o[s.type] = 1; }); return o; }
  function filtered() {
    var q = fold(st.q.trim()).split(/\s+/).filter(Boolean);
    var out = A.items.filter(function (a) {
      if (st.theme && a.theme !== st.theme) return false;
      if (st.type && !srcTypes(a)[st.type]) return false;
      if (st.statut && !(a.propositions || []).some(function (p) { return p.statut === st.statut; })) return false;
      if (st.per) { var d = days(a.date || ''); if (st.per === '30' && d > 30) return false; if (st.per === '90' && d > 90) return false; if (st.per === '2026' && String(a.date || '').slice(0, 4) !== '2026') return false; }
      return q.every(function (w) { return a._t.indexOf(w) >= 0; });
    });
    out.sort(function (a, b) { if (st.sort === 'theme') return A.themes.indexOf(a.theme) - A.themes.indexOf(b.theme) || String(b.date).localeCompare(String(a.date)); if (st.sort === 'az') return a.titre.localeCompare(b.titre, 'fr'); return String(b.date || '').localeCompare(String(a.date || '')); });
    return out;
  }
  function modes() {
    var n = autoItems().length, b = function (k, l) { return '<button type="button" class="chip" data-act="arg-mode" data-m="' + k + '" aria-pressed="' + (st.mode === k) + '">' + l + '</button>'; };
    return '<div class="ag-modes" role="group" aria-label="Rubriques">' + b('fiches', 'Prises de position (' + A.items.length + ')') + b('veille', 'Veille automatique' + (n ? ' (' + n + ')' : '')) + b('reperes', 'Repères chiffrés') + '</div>';
  }
  ARGU.modes = modes;
  function card(a) {
    var props = (a.propositions || []).length, rec = days(a.date || '') <= 14;
    return '<li class="fiche-card"><button type="button" data-act="arg-open" data-id="' + esc(a.id) + '"><span class="fiche-body"><span class="ag-meta"><span class="tag">' + esc(a.theme) + '</span>' + (rec ? '<span class="ag-badge">Récent</span>' : '') + '</span><h3>' + esc(a.titre) + '</h3><p>' + esc(a.position) + '</p>'
      + '<span class="ag-meta"><span>' + esc(fd(a.date)) + '</span><span>· ' + props + ' proposition' + (props > 1 ? 's' : '') + '</span><span>· ' + (a.sources || []).length + ' source' + ((a.sources || []).length > 1 ? 's' : '') + '</span></span></span></button></li>';
  }
  function viewList() {
    css(); var list = filtered(), cnt = function (t) { return A.items.filter(function (a) { return a.theme === t; }).length; };
    var chip = function (k, l, n) { return '<button type="button" class="chip" data-act="arg-theme" data-t="' + esc(k) + '" aria-pressed="' + (st.theme === k) + '">' + esc(l) + ' (' + n + ')</button>'; };
    var sel = function (id, lab, opts, cur) { return '<select id="' + id + '" aria-label="' + lab + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var nprop = A.items.reduce(function (n, a) { return n + (a.propositions || []).length; }, 0);
    var fresh = A.items.filter(function (a) { return days(a.date || '') <= 14; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 6);
    var body;
    if (st.sort === 'theme') { var cur = null; body = ''; list.forEach(function (a) { if (a.theme !== cur) { if (cur !== null) body += '</ul>'; cur = a.theme; body += '<h3 class="theme-h">' + esc(cur) + '</h3><ul class="grid-list">'; } body += card(a); }); if (cur !== null) body += '</ul>'; }
    else body = '<ul class="grid-list">' + list.map(card).join('') + '</ul>';
    var filt = st.q || st.theme || st.type || st.statut || st.per;
    return '<div class="pagehead"><h2>Argumentation</h2></div>' + modes()
      + '<p class="hint" style="margin:0">' + A.items.length + ' fiches, ' + nprop + ' propositions, toutes rattachées à une source datée. Mise à jour le ' + fd(A.maj) + '. Les positions sont celles de David Lisnard telles que rapportées par ses sources : ce n’est ni un avis, ni une vérification des faits.</p>'
      + (fresh.length && !filt ? '<div><h3 style="margin:6px 0">À la une des prises de parole récentes</h3><div class="ag-new">' + fresh.map(function (a) { return '<button type="button" data-act="arg-open" data-id="' + esc(a.id) + '"><span class="ag-meta"><span class="ag-badge">Récent</span><span>' + esc(fd(a.date)) + '</span></span><b>' + esc(a.titre) + '</b><span class="ag-meta">' + esc(a.theme) + '</span></button>'; }).join('') + '</div></div>' : '')
      + '<div class="panel" style="gap:10px"><div class="toolbar"><input id="ag-q" type="search" placeholder="Rechercher un mot, une mesure, une citation" aria-label="Rechercher dans les prises de position" value="' + esc(st.q) + '"></div>'
      + '<div class="ag-themes">' + chip('', 'Tous les thèmes', A.items.length) + A.themes.filter(function (t) { return cnt(t) > 0; }).map(function (t) { return chip(t, t, cnt(t)); }).join('') + '</div>'
      + '<div class="ag-filters">' + sel('ag-type', 'Type d’intervention', [['', 'Tous les types'], ['programme', 'Programme'], ['interview', 'Interviews'], ['discours', 'Discours et meetings'], ['video', 'Vidéos'], ['article', 'Articles de presse'], ['tribune', 'Tribunes']], st.type)
      + sel('ag-statut', 'Statut des propositions', [['', 'Tous les statuts'], ['programme', 'Programme officiel'], ['interview', 'Déclarations'], ['piste', 'Pistes évoquées']], st.statut)
      + sel('ag-per', 'Période', [['', 'Toutes les dates'], ['30', '30 derniers jours'], ['90', '90 derniers jours'], ['2026', 'Année 2026']], st.per)
      + sel('ag-sort', 'Classement', [['recent', 'Plus récentes d’abord'], ['theme', 'Par thématique'], ['az', 'Ordre alphabétique']], st.sort) + '</div>'
      + '<div class="ag-leg"><span class="tag">Programme officiel</span><span class="tag">Déclaration</span><span class="tag">Piste évoquée</span><span class="muted">· ' + list.length + ' fiche' + (list.length > 1 ? 's' : '') + (filt ? ' <button type="button" class="btn small" data-act="arg-reset">Réinitialiser</button>' : '') + '</span></div></div>'
      + (list.length ? body : '<div class="empty"><p>Aucune fiche ne correspond à cette recherche.</p></div>');
  }
  function srcOf(a, id) { return (a.sources || []).filter(function (s) { return s.id === id; })[0]; }
  function srcLink(a, id) { var s = srcOf(a, id); return s && okUrl(s.url) ? ' <a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.media || 'source') + '</a>' + (s.date ? ' (' + esc(fd(s.date)) + ')' : '') : ''; }
  function viewFiche(a) {
    css();
    var props = (a.propositions || []).map(function (p) { var m = STAT[p.statut] || STAT.piste; return '<li><span class="ag-meta"><span class="tag" title="' + esc(m[1]) + '">' + esc(m[0]) + '</span></span><span>' + esc(p.texte) + '</span><small class="muted">Source :' + (srcLink(a, p.source) || ' voir les sources') + '</small></li>'; }).join('');
    var figs = (a.chiffres || []).map(function (c) { return '<li>' + esc(c.texte) + ' <small class="muted">Source :' + (srcLink(a, c.source) || ' voir les sources') + '</small></li>'; }).join('');
    var cits = (a.citations || []).map(function (c) { return '<div class="ag-q"><q>' + esc(c.texte) + '</q><small>' + esc(c.contexte || '') + ' ·' + (srcLink(a, c.source) || '') + '</small><small><b>Citation rapportée</b> : à confirmer mot pour mot sur la source.</small></div>'; }).join('');
    var srcs = (a.sources || []).map(function (s) { return '<div class="ag-src"><span><b>' + esc(s.media || 'Source') + '</b> · ' + esc(TYPES[s.type] || s.type) + ' · ' + esc(fd(s.date)) + '<br>' + esc(s.titre || '') + '</span>' + (okUrl(s.url) ? '<a class="btn primary small" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">Voir la source</a>' : '') + '</div>'; }).join('');
    var hist = (a.historique || []).length ? '<ul class="ag-hist">' + a.historique.map(function (h) { return '<li><b>' + esc(fd(h.date)) + '</b> : ' + esc(h.texte) + '</li>'; }).join('') + '</ul>' : '<p class="muted">Aucune évolution de position enregistrée à ce jour. Si une mesure est précisée ou modifiée, l’ancienne version sera conservée ici.</p>';
    var sec = function (t, h) { return h ? '<section class="ag-sec"><h3>' + t + '</h3>' + h + '</section>' : ''; };
    return '<div class="fiche"><button type="button" class="btn small back" data-act="arg-back">← Toutes les prises de position</button>'
      + '<div><span class="tag">' + esc(a.theme) + '</span><h2 style="margin:8px 0 4px">' + esc(a.titre) + '</h2><div class="ag-meta"><span>Intervention la plus récente : ' + esc(fd(a.date)) + '</span></div></div>'
      + sec('Le sujet', '<p>' + esc(a.sujet) + '</p>') + sec('La position de David Lisnard', '<p>' + esc(a.position) + '</p>')
      + sec('Son argumentation', (a.argumentation || []).length ? '<ul>' + a.argumentation.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')
      + sec('Ses propositions concrètes', props ? '<ul class="ag-prop">' + props + '</ul>' : '') + sec('Chiffres et exemples', figs ? '<ul>' + figs + '</ul><p class="muted">Seuls les chiffres présents dans une source sont repris, avec l’auteur qui les avance.</p>' : '')
      + sec('Ses citations', cits) + sec('Sources', srcs)
      + ((a.aVerifier || []).length ? '<section class="ag-warn"><b>À vérifier</b><ul style="margin:6px 0 0;padding-left:18px">' + a.aVerifier.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' : '')
      + sec('Historique des positions', hist) + '</div>';
  }
  function viewVeille() {
    css(); loadAuto(); var it = autoItems().slice();
    var q = fold(st.q.trim()).split(/\s+/).filter(Boolean);
    it = it.filter(function (x) { return (!st.theme || x.theme === st.theme) && q.every(function (w) { return fold(x.titre + ' ' + x.media + ' ' + x.theme).indexOf(w) >= 0; }); });
    var list = it.slice(0, 120).map(function (x) {
      var nw = Date.now() - new Date(x.detecte || x.date).getTime() < 7 * 864e5;
      return '<li class="fiche-card"><a style="display:flex;flex-direction:column;gap:8px;padding:14px;color:inherit;text-decoration:none;width:100%" href="' + esc(okUrl(x.url)) + '" target="_blank" rel="noopener noreferrer"><span class="ag-meta">' + (nw ? '<span class="ag-badge">Nouveau</span>' : '') + '<span class="ag-badge v">À qualifier</span><span class="tag">' + esc(x.theme || 'Thème à déterminer') + '</span></span><h3>' + esc(x.titre) + '</h3><span class="ag-meta"><span>' + esc(x.media || '') + '</span><span>· ' + esc(TYPES[x.type] || 'Presse') + '</span><span>· ' + esc(fd(String(x.date).slice(0, 10))) + '</span></span></a></li>';
    }).join('');
    var chip = function (k, l) { return '<button type="button" class="chip" data-act="arg-theme" data-t="' + esc(k) + '" aria-pressed="' + (st.theme === k) + '">' + esc(l) + '</button>'; };
    return '<div class="pagehead"><h2>Argumentation</h2></div>' + modes()
      + '<div class="ag-warn"><b>Veille automatique.</b> Toutes les trois heures, un robot repère les nouvelles prises de parole de David Lisnard (flux publics de presse et site de Nouvelle Énergie), les classe par thème d’après leurs mots-clés et écarte les doublons. Ce sont des <b>interventions détectées, pas encore des fiches</b> : le thème est une estimation et personne n’en a encore extrait les arguments. Ouvrez la source avant de reprendre un propos.</div>'
      + '<div class="panel" style="gap:10px"><div class="toolbar"><input id="ag-q" type="search" placeholder="Rechercher dans la veille" aria-label="Rechercher dans la veille" value="' + esc(st.q) + '"></div><div class="ag-themes">' + chip('', 'Tous les thèmes') + A.themes.map(function (t) { return chip(t, t); }).join('') + '</div></div>'
      + (list ? '<ul class="grid-list">' + list + '</ul>' : '<div class="empty"><p>' + (st.loading && !st.auto ? 'Chargement de la veille…' : esc(st.autoErr || 'Aucune intervention ne correspond.')) + '</p></div>');
  }
  ARGU.view = function () {
    css(); loadAuto();
    if (st.open && byId[st.open]) return viewFiche(byId[st.open]);
    st.open = null; return st.mode === 'veille' ? viewVeille() : viewList();
  };
  ARGU.reperes = function () { return st.mode === 'reperes'; };
  ARGU.act = function (a, b) {
    var R = window.CKAPI && CKAPI.render; if (!R) return;
    if (a === 'arg-mode') { st.mode = b.dataset.m; st.open = null; st.theme = ''; st.q = ''; R(); window.scrollTo(0, 0); }
    else if (a === 'arg-open') { st.open = b.dataset.id; R(); window.scrollTo(0, 0); }
    else if (a === 'arg-back') { st.open = null; R(); }
    else if (a === 'arg-theme') { st.theme = b.dataset.t; R(); }
    else if (a === 'arg-reset') { st.q = st.theme = st.type = st.statut = st.per = ''; R(); }
  };
  ARGU.input = function (t) {
    var R = window.CKAPI && CKAPI.render; if (!R) return;
    if (t.id === 'ag-q') { st.q = t.value; R(true); } else if (t.id === 'ag-type') { st.type = t.value; R(); } else if (t.id === 'ag-statut') { st.statut = t.value; R(); } else if (t.id === 'ag-per') { st.per = t.value; R(); } else if (t.id === 'ag-sort') { st.sort = t.value; R(); }
  };
  ARGU.open = function (id) { if (byId[id]) { st.mode = 'fiches'; st.open = id; } };
})();
