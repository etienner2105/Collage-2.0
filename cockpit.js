/* Cockpit 27 — tableau de bord de l'élection présidentielle 2027.
   Règles : chaque donnée affiche sa source et sa date ; sondage, estimation et résultat officiel sont distingués ;
   rien n'est inventé : ce qui manque est affiché « indisponible ». Données automatiques : cockpit-auto.json / cockpit-geo.json
   (branche « data », publiées par le robot .github/workflows/cockpit.yml). */
(function () {
  var BASE = 'https://raw.githubusercontent.com/etienner2105/Collage-2.0/data/';
  var COLORS = ['#7aa2ff', '#ffcf5a', '#ff7a7a', '#5fd1a5', '#c490ff', '#ff9f5a', '#5ad0e0', '#d0d86a'];
  var SRC = {
    sp: { nom: 'service-public.gouv.fr — Présidentielle 2027 : dates du scrutin (publié le 2 juillet 2026)', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A15053' },
    w22: { nom: 'Résultats du Conseil constitutionnel, repris par Wikipédia — Présidentielle 2022', url: 'https://fr.wikipedia.org/wiki/%C3%89lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2022' },
    w17: { nom: 'Résultats du Conseil constitutionnel, repris par Wikipédia — Présidentielle 2017', url: 'https://fr.wikipedia.org/wiki/%C3%89lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2017' },
    ifop: { nom: 'Public Sénat — sondage Ifop pour LCI, publié le 4 novembre 2026', url: '' }
  };
  var ELECTIONS = [
    { id: '2027-t1', date: '2027-04-18', titre: '1er tour', conf: true }, { id: '2027-t2', date: '2027-05-02', titre: '2nd tour', conf: true }
  ];
  var EVENTS = [
    { date: '2022-04-10', titre: '1er tour de la présidentielle 2022', cat: 'historique', src: SRC.w22, txt: 'Repère historique.' },
    { date: '2022-04-13', titre: 'Conseil constitutionnel : validation des résultats du 1er tour', cat: 'historique', src: SRC.w22, txt: 'Repère historique.' },
    { date: '2022-04-24', titre: '2nd tour de la présidentielle 2022', cat: 'historique', src: SRC.w22, txt: 'Repère historique.' },
    { date: '2022-04-27', titre: 'Proclamation des résultats du 2nd tour (2022)', cat: 'historique', src: SRC.w22, txt: 'Repère historique.' },
    { date: '2026-07-01', titre: 'Conseil des ministres : fixation des dates du scrutin 2027', cat: 'officiel', src: SRC.sp, txt: 'Le 1er tour est fixé au 18 avril 2027 et le 2nd tour au 2 mai 2027.' },
    { date: '2026-10-29', titre: 'Fin du terrain du sondage Ifop pour LCI (27–29 octobre)', cat: 'sondage', src: SRC.ifop, txt: 'Publié le 4 novembre 2026.' },
    { date: '2027-04-18', titre: '1er tour de l\'élection présidentielle', cat: 'scrutin', src: SRC.sp, txt: 'Certains territoires d\'outre-mer et les Français de l\'étranger votent le samedi précédent.' },
    { date: '2027-05-02', titre: '2nd tour de l\'élection présidentielle', cat: 'scrutin', src: SRC.sp, txt: 'Certains territoires d\'outre-mer et les Français de l\'étranger votent le samedi précédent.' },
    { date: '', titre: 'Dépôt des parrainages et liste des candidats', cat: 'officiel', src: null, txt: 'Dates non publiées dans les sources vérifiées par DL 2027 : à confirmer.', aconf: true },
    { date: '', titre: 'Campagne officielle', cat: 'officiel', src: null, txt: 'Dates non publiées dans les sources vérifiées par DL 2027 : à confirmer.', aconf: true }
  ];
  var CATS = [['all', 'Toutes les catégories'], ['scrutin', 'Scrutin'], ['officiel', 'Officiel'], ['sondage', 'Sondage'], ['historique', 'Repère 2022']];
  var STATIC_POLLS = [{
    id: 'ifop-lci-2026-10', institut: 'Ifop', commanditaire: 'LCI', date: '2026-10-29', terrain: 'du 27 au 29 octobre 2026', publie: '2026-11-04', echantillon: 1650, methode: 'quotas',
    marge: 'de 1,1 à 2,5 points selon le score', scenario: 'Plusieurs scénarios', mesures: [], type: 'sondage', source: SRC.ifop,
    note: 'Les intentions de vote sont publiées sous forme de fourchettes par scénario : elles ne sont pas reprises ici. Voir la source.'
  }];
  var HIST = [
    { id: '2022-t1', titre: 'Présidentielle 2022 — 1er tour', type: 'Résultat officiel', src: SRC.w22, partiel: true, nat: [['Emmanuel Macron', 27.85], ['Marine Le Pen', 23.15], ['Jean-Luc Mélenchon', 21.95]], note: 'Trois premiers candidats seulement : le détail complet vient du robot (résultats départementaux du ministère de l\'Intérieur).' },
    { id: '2022-t2', titre: 'Présidentielle 2022 — 2nd tour', type: 'Résultat officiel', src: SRC.w22, nat: [['Emmanuel Macron', 58.55], ['Marine Le Pen', 41.45]] },
    { id: '2017-t2', titre: 'Présidentielle 2017 — 2nd tour', type: 'Résultat officiel', src: SRC.w17, nat: [['Emmanuel Macron', 66.10], ['Marine Le Pen', 33.90]], abst: '25,4 % d\'abstention au 2nd tour (22,2 % au 1er tour)' }
  ];
  var CK = window.CK = { mod: null, status: 'idle', at: 0, auto: null, geo: null, geoStatus: 'idle', err: '', pts: [], dep: '',
    f: { inst: 'all', scen: 'all', from: '', to: '', period: 'all', cands: null, cat: 'all', dq: '', dper: 'all', dfrom: '', dto: '', el: '2022-t2', cand: '', mode: 'cand' } };

  var A = function () { return window.CKAPI || {}; };
  var $e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fd = function (iso) { if (!iso) return ''; var d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); };
  var pc = function (v) { return (Math.round(v * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' %'; };
  var nb = function (v) { return Math.round(v).toLocaleString('fr-FR'); };
  var today = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); };
  var daysTo = function (iso) { return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(today() + 'T00:00:00Z')) / 864e5); };
  var addDays = function (iso, n) { var d = new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5); return d.toISOString().slice(0, 10); };
  var link = function (s) { return !s ? '<span class="ck-src">Source non précisée</span>' : (s.url && /^https?:\/\//.test(s.url) ? '<a class="ck-src" href="' + $e(s.url) + '" target="_blank" rel="noopener">' + $e(s.nom) + ' ↗</a>' : '<span class="ck-src">' + $e(s.nom) + '</span>'); };
  var badge = function (t) { var k = { 'Sondage': 'poll', 'Estimation': 'est', 'Résultat officiel': 'off', 'Non vérifié': 'nv', 'Déclaration': 'dec', 'À confirmer': 'nv', 'Confirmé': 'off', 'Officiel': 'off' }[t] || 'nv'; return '<span class="ck-b ck-b-' + k + '">' + $e(t) + '</span>'; };
  var ico = function (n) { var P = {
    cd: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', poll: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', time: '<path d="M12 3v18M6 7h6M12 12h6M6 17h6"/>',
    say: '<path d="M4 5h16v11H9l-5 4z"/>', stat: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>' }; return '<svg class="ck-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; };

  /* ---------- données ---------- */
  function okPoll(p) { return p && typeof p.institut === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') && Array.isArray(p.mesures) && p.mesures.every(function (m) { return m && typeof m.candidat === 'string' && typeof m.valeur === 'number' && m.valeur >= 0 && m.valeur <= 100; }); }
  function clean(d) {
    if (!d || typeof d !== 'object') return null;
    var o = { generated: d.generated || null, sondages: (Array.isArray(d.sondages) ? d.sondages : []).filter(okPoll), departements: {}, statuts: Array.isArray(d.statuts) ? d.statuts : [] };
    Object.keys(d.departements || {}).forEach(function (k) { var x = d.departements[k]; if (x && x.deps && typeof x.deps === 'object' && x.national && x.national.pct) o.departements[k] = x; });
    return o;
  }
  try { var c0 = localStorage.getItem('dl2027-ck'); if (c0) CK.auto = clean(JSON.parse(c0)); } catch (e) { }
  function get(name) {
    var urls = [BASE + name + '?t=' + Math.floor(Date.now() / 600000), name];
    var go = function (i) { if (i >= urls.length) return Promise.resolve(null); return fetch(urls[i], { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return go(i + 1); }); };
    return go(0);
  }
  CK.load = function (force) {
    if (CK.status === 'loading' || (!force && CK.status === 'done' && Date.now() - CK.at < 900000)) return;
    CK.status = 'loading'; CK.err = '';
    get('cockpit-auto.json').then(function (d) { var c = clean(d); if (c) { CK.auto = c; try { localStorage.setItem('dl2027-ck', JSON.stringify(c)); } catch (e) { } } else if (!CK.auto) CK.err = 'Données automatiques pas encore publiées ou illisibles.'; })
      .then(function () { CK.status = 'done'; CK.at = Date.now(); if (A().S.tab === 'cockpit') A().render(true); });
  };
  function loadGeo() {
    if (CK.geoStatus !== 'idle') return; CK.geoStatus = 'loading';
    get('cockpit-geo.json').then(function (g) { if (g && Array.isArray(g.deps) && g.deps.length > 90 && g.viewBox) { CK.geo = g; CK.geoStatus = 'done'; } else CK.geoStatus = 'ko'; if (A().S.tab === 'cockpit') A().render(true); });
  }
  function polls() { return ((CK.auto && CK.auto.sondages) || []).concat(STATIC_POLLS).sort(function (a, b) { return b.date.localeCompare(a.date); }); }
  function pollFilter() {
    var f = CK.f, from = f.from, to = f.to;
    if (!from && f.period !== 'all') from = addDays(today(), -(+f.period));
    return polls().filter(function (p) { return (f.inst === 'all' || p.institut === f.inst) && (f.scen === 'all' || p.scenario === f.scen) && (!from || p.date >= from) && (!to || p.date <= to); });
  }
  function decl() {
    var seen = {}, out = [];
    try { A().newsItems().concat(A().archiveItems()).forEach(function (x) { if (x.type === 'declaration' && !seen[x.id]) { seen[x.id] = 1; out.push(x); } }); } catch (e) { }
    return out.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  }

  /* ---------- graphiques ---------- */
  function lineChart(series, minT, maxT) {
    var W = 680, H = 300, L = 38, R = 14, T = 14, B = 28, mx = 0;
    series.forEach(function (s) { s.pts.forEach(function (p) { if (p.v > mx) mx = p.v; }); });
    var step = mx <= 30 ? 5 : 10, ym = Math.max(step * 2, Math.ceil(mx / step) * step), span = (maxT - minT) || 1;
    var X = function (t) { return L + (t - minT) / span * (W - L - R); }, Y = function (v) { return T + (1 - v / ym) * (H - T - B); };
    var g = '', i, k;
    for (k = 0; k <= ym; k += step) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(k) + '" y2="' + Y(k) + '" class="ck-grid"/><text x="' + (L - 6) + '" y="' + (Y(k) + 4) + '" text-anchor="end" class="ck-tx">' + k + '</text>';
    for (i = 0; i <= 4; i++) { var t = minT + span * i / 4; g += '<text x="' + X(t) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === 4 ? 'end' : 'middle') + '" class="ck-tx">' + new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'UTC' }) + '</text>'; }
    series.forEach(function (s, si) {
      var d = s.pts.map(function (p, j) { return (j ? 'L' : 'M') + X(p.t).toFixed(1) + ',' + Y(p.v).toFixed(1); }).join('');
      g += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" class="ck-line" style="animation-delay:' + si * 90 + 'ms"/>';
      s.pts.forEach(function (p) { CK.pts.push({ n: s.name, v: p.v, date: p.date, inst: p.inst, ech: p.ech, src: p.src }); g += '<circle cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4" fill="' + s.color + '" class="ck-pt" tabindex="0" data-ck-pt="' + (CK.pts.length - 1) + '"><title>' + $e(s.name + ' : ' + p.v + ' % (' + p.inst + ', ' + fd(p.date) + ')') + '</title></circle>'; });
    });
    return '<svg class="ck-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Évolution des intentions de vote">' + g + '</svg>';
  }
  function bars(rows, max) {
    return '<div class="ck-bars">' + rows.map(function (r, i) { return '<button type="button" class="ck-bar" data-ck-bar="' + $e(r[0] + '|' + r[1] + '|' + (r[2] || '')) + '"><span class="ck-bl">' + $e(r[0]) + '</span><span class="ck-bt"><i style="width:' + Math.max(1, r[1] / max * 100).toFixed(1) + '%;background:' + COLORS[i % COLORS.length] + ';animation-delay:' + i * 70 + 'ms"></i></span><b>' + pc(r[1]) + '</b></button>'; }).join('') + '</div>';
  }

  /* ---------- vues ---------- */
  function head(t, sub) { return '<div class="ck-head"><button type="button" class="ck-back" data-act="ck" data-a="home">← Cockpit 27</button><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>'; }
  function empty(t) { return '<div class="ck-empty"><b>Données indisponibles</b><span>' + t + '</span></div>'; }
  function fresh() {
    var a = CK.auto;
    return '<p class="ck-fresh">' + (a && a.generated ? 'Données automatiques du ' + new Date(a.generated).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' }) : 'Données automatiques : pas encore publiées') + ' · <button type="button" class="ck-lk" data-act="ck" data-a="refresh">' + (CK.status === 'loading' ? 'Actualisation…' : 'Actualiser') + '</button></p>';
  }
  function nextEvent() { var t = today(); return EVENTS.filter(function (e) { return e.date && e.date >= t; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0]; }
  function home() {
    var t1 = ELECTIONS[0], j = daysTo(t1.date), ps = polls().filter(function (p) { return p.mesures.length; }), lp = polls()[0], ne = nextEvent(), t30 = addDays(today(), -30), nd = decl().filter(function (x) { return x.date.slice(0, 10) >= t30; }).length;
    var h22 = CK.auto && CK.auto.departements['2022-t2'];
    var card = function (m, ic, ti, big, sm) { return '<button type="button" class="ck-card" data-act="ck" data-a="open" data-v="' + m + '">' + ico(ic) + '<span class="ck-ct">' + ti + '</span><span class="ck-cb">' + big + '</span><span class="ck-cs">' + sm + '</span></button>'; };
    return '<div class="ck"><div class="ck-hero"><span class="ck-kick">Élection présidentielle 2027</span><div class="ck-big"><b data-ck-cd="' + t1.date + '">' + (j > 0 ? 'J-' + j : j === 0 ? 'Jour J' : 'Scrutin passé') + '</b><span>1er tour le ' + fd(t1.date) + '</span></div><p>2nd tour le ' + fd(ELECTIONS[1].date) + ' · dates fixées par le Conseil des ministres du 1er juillet 2026</p></div>'
      + fresh()
      + '<div class="ck-grid-m">'
      + card('cd', 'cd', 'Compte à rebours', 'J-' + Math.max(0, j), 'avant le 1er tour')
      + card('sondages', 'poll', 'Sondages', ps.length ? ps.length + ' avec valeurs' : (lp ? '1 sondage référencé' : 'Indisponible'), lp ? 'Dernier : ' + $e(lp.institut) + ', ' + fd(lp.date) : 'Aucun sondage chargé')
      + card('frise', 'time', 'Frise chronologique', ne ? fd(ne.date) : '—', ne ? $e(ne.titre) : 'Aucun événement à venir')
      + card('declarations', 'say', 'Déclarations publiques', nd + ' sur 30 jours', 'Issues de la veille d\'actualités, avec sources')
      + card('stats', 'stat', 'Statistiques électorales', '2022 · 2nd tour', 'Macron ' + pc(58.55) + ' · Le Pen ' + pc(41.45))
      + card('carte', 'map', 'Carte de France', h22 ? 'Départements 2022' : 'En attente', h22 ? 'Résultats officiels par département' : 'Données départementales pas encore publiées')
      + '</div>' + sources() + '</div>';
  }
  function sources() {
    var st = (CK.auto && CK.auto.statuts) || [];
    return '<details class="ck-det"><summary>État des sources</summary><ul>' + (st.length ? st.map(function (s) { return '<li>' + (s.ok ? '✔ ' : '✖ ') + $e(s.module + (s.page ? ' (' + s.page + ')' : '')) + (s.ok ? (s.trouves != null ? ' : ' + s.trouves + ' sondage(s)' : s.departements ? ' : ' + s.departements + ' départements' : '') : ' : ' + $e(s.erreur || 'indisponible')) + '</li>'; }).join('') : '<li>Le robot n\'a pas encore publié de données (GitHub Actions « Cockpit 27 »). Les modules concernés affichent « indisponible ».</li>') + '</ul><p>Les dates du scrutin et les résultats 2017 et 2022 affichés sans le robot viennent de sources citées sur chaque page. Les sondages repris de Wikipédia sont à vérifier auprès de l\'institut.</p></details>';
  }
  function modCd() {
    var rows = ELECTIONS.map(function (e) { var j = daysTo(e.date); return '<div class="ck-cdrow"><div><b>' + e.titre + '</b><span>' + fd(e.date) + ' · ' + badge('Confirmé') + '</span></div><strong data-ck-cd="' + e.date + '">' + (j > 0 ? j + ' jours' : j === 0 ? 'Aujourd\'hui' : 'Passé') + '</strong></div>'; }).join('');
    var pend = EVENTS.filter(function (e) { return e.aconf; }).map(function (e) { return '<div class="ck-cdrow ck-dim"><div><b>' + $e(e.titre) + '</b><span>' + badge('À confirmer') + ' ' + $e(e.txt) + '</span></div><strong>—</strong></div>'; }).join('');
    return head('Compte à rebours', 'Jours restants avant les dates officielles confirmées.') + '<div class="ck-panel">' + rows + pend + '</div><p class="ck-note">Source : ' + link(SRC.sp) + '</p>' + '<p class="ck-note">Calcul en jours calendaires (heure de Paris). Les dates « à confirmer » seront ajoutées dès qu\'une source officielle les publie.</p>';
  }
  function modFrise() {
    var f = CK.f, t = today(), list = EVENTS.filter(function (e) { return f.cat === 'all' || e.cat === f.cat; }).sort(function (a, b) { return (a.date || '9999').localeCompare(b.date || '9999'); });
    var chips = CATS.map(function (c) { return '<button type="button" class="ck-chip" aria-pressed="' + (f.cat === c[0]) + '" data-act="ck" data-a="cat" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('');
    var items = list.map(function (e) {
      var st = e.aconf ? 'À confirmer' : (e.cat === 'sondage' ? 'Sondage' : (e.cat === 'historique' ? 'Résultat officiel' : 'Officiel'));
      return '<li class="ck-ev' + (e.date && e.date < t ? ' past' : '') + (e.aconf ? ' ck-dim' : '') + '"><span class="ck-dot"></span><time>' + (e.date ? fd(e.date) : 'Date à confirmer') + '</time><b>' + $e(e.titre) + '</b><p>' + $e(e.txt) + '</p>' + badge(st) + ' ' + (e.src ? link(e.src) : '') + '</li>';
    }).join('');
    return head('Frise chronologique', 'Événements et échéances, avec leur source. Les dates non publiées sont marquées « à confirmer ».') + '<div class="ck-chips">' + chips + '</div><ol class="ck-tl">' + (items || '<li>Aucun événement.</li>') + '</ol>';
  }
  function modSondages() {
    CK.pts = []; var f = CK.f, all = polls(), filt = pollFilter();
    var insts = []; all.forEach(function (p) { if (insts.indexOf(p.institut) < 0) insts.push(p.institut); });
    var scen = {}; all.forEach(function (p) { if (p.mesures.length) scen[p.scenario || ''] = (scen[p.scenario || ''] || 0) + 1; });
    var scenNames = Object.keys(scen).sort(function (a, b) { return scen[b] - scen[a]; });
    var cs = f.scen !== 'all' ? f.scen : (scenNames[0] != null ? scenNames[0] : null);
    var chartPolls = filt.filter(function (p) { return p.mesures.length && (p.scenario || '') === cs; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    var sum = {}; chartPolls.forEach(function (p) { p.mesures.forEach(function (m) { (sum[m.candidat] = sum[m.candidat] || []).push(m.valeur); }); });
    var avg = function (n) { return sum[n].reduce(function (a, b) { return a + b; }, 0) / sum[n].length; };
    var names = Object.keys(sum).sort(function (a, b) { return avg(b) - avg(a); });
    var sel = (f.cands && f.cands.length ? f.cands.filter(function (n) { return sum[n]; }) : []); if (!sel.length) sel = names.slice(0, 5);
    var series = sel.map(function (n, i) { return { name: n, color: COLORS[names.indexOf(n) % COLORS.length], pts: chartPolls.filter(function (p) { return p.mesures.some(function (m) { return m.candidat === n; }); }).map(function (p) { return { t: Date.parse(p.date + 'T00:00:00Z'), v: p.mesures.filter(function (m) { return m.candidat === n; })[0].valeur, date: p.date, inst: p.institut, ech: p.echantillon, src: p.source }; }) }; });
    var minT = Infinity, maxT = -Infinity; series.forEach(function (s) { s.pts.forEach(function (p) { minT = Math.min(minT, p.t); maxT = Math.max(maxT, p.t); }); });
    var sl = function (id, label, opts, val) { return '<label class="ck-f"><span>' + label + '</span><select data-ck="' + id + '">' + opts.map(function (o) { return '<option value="' + $e(o[0]) + '"' + (val === o[0] ? ' selected' : '') + '>' + $e(o[1]) + '</option>'; }).join('') + '</select></label>'; };
    var filters = '<div class="ck-filters">' + sl('inst', 'Institut', [['all', 'Tous les instituts']].concat(insts.map(function (i) { return [i, i]; })), f.inst)
      + sl('scen', 'Scénario', [['all', 'Automatique (le plus fréquent)']].concat(Object.keys(scen).map(function (s) { return [s, s || 'Sans intitulé']; })), f.scen)
      + sl('period', 'Période', [['all', 'Toute la période'], ['30', '30 derniers jours'], ['90', '90 derniers jours'], ['365', '12 derniers mois']], f.period)
      + '<label class="ck-f"><span>Du</span><input type="date" data-ck="from" value="' + $e(f.from) + '"></label><label class="ck-f"><span>Au</span><input type="date" data-ck="to" value="' + $e(f.to) + '"></label><button type="button" class="ck-chip" data-act="ck" data-a="preset">Réinitialiser</button></div>';
    var chart;
    if (series.length && isFinite(minT)) {
      if (minT === maxT) { minT -= 864e5 * 3; maxT += 864e5 * 3; }
      chart = '<div class="ck-chips">' + names.map(function (n) { return '<button type="button" class="ck-chip" aria-pressed="' + (sel.indexOf(n) >= 0) + '" data-act="ck" data-a="cand" data-v="' + $e(n) + '" style="--c:' + COLORS[names.indexOf(n) % COLORS.length] + '"><i></i>' + $e(n) + '</button>'; }).join('') + '</div>'
        + lineChart(series, minT, maxT) + '<div class="ck-read" id="ck-read" aria-live="polite">Touche ou survole un point pour lire la valeur, l\'institut et la date.</div><p class="ck-note">Scénario affiché : <b>' + $e(cs || 'sans intitulé') + '</b> · ' + chartPolls.length + ' sondage(s). Chaque point est une intention de vote publiée par l\'institut ; ce n\'est pas une prévision.</p>';
    } else chart = empty(CK.auto ? 'Aucun sondage avec valeurs ne correspond aux filtres, ou la source n\'a pas pu être lue par le robot.' : 'Le robot n\'a pas encore publié les sondages. Ils apparaîtront ici avec leur source.');
    var list = filt.map(function (p) {
      var top = p.mesures.slice().sort(function (a, b) { return b.valeur - a.valeur; }).slice(0, 4).map(function (m) { return $e(m.candidat) + ' <b>' + String(m.valeur).replace('.', ',') + ' %</b>'; }).join(' · ');
      return '<article class="ck-poll"><div class="ck-ph"><b>' + $e(p.institut) + (p.commanditaire ? ' / ' + $e(p.commanditaire) : '') + '</b>' + badge('Sondage') + '</div><span class="ck-meta">' + (p.terrain ? 'Terrain ' + $e(p.terrain) : 'Date : ' + fd(p.date)) + (p.publie ? ' · publié le ' + fd(p.publie) : '') + ' · échantillon ' + (p.echantillon ? nb(p.echantillon) + (p.methode ? ' (' + $e(p.methode) + ')' : '') : 'non indiqué') + ' · marge d\'erreur ' + (p.marge ? $e(p.marge) : 'non reprise de la source') + '</span>'
        + (p.scenario ? '<span class="ck-meta">Scénario : ' + $e(p.scenario) + '</span>' : '') + '<p>' + (top || $e(p.note || 'Valeurs non disponibles.')) + '</p>' + link(p.source) + '</article>';
    }).join('');
    return head('Sondages', 'Intentions de vote publiées par les instituts. Un sondage mesure une intention à une date donnée, il ne prédit pas le résultat.') + fresh() + filters + '<div class="ck-panel">' + chart + '</div><h3 class="ck-h3">Sondages (' + filt.length + ')</h3>' + (list || empty('Aucun sondage ne correspond aux filtres.'));
  }
  function modDecl() {
    var f = CK.f, from = f.dfrom, to = f.dto; if (!from && f.dper !== 'all') from = addDays(today(), -(+f.dper));
    var q = A().fold(f.dq.trim()), words = q ? q.split(/\s+/) : [];
    var list = decl().filter(function (x) { var d = x.date.slice(0, 10); if (from && d < from) return false; if (to && d > to) return false; var h = A().fold(x.titre + ' ' + (x.source || '') + ' ' + (x.resume || '')); return words.every(function (w) { return h.indexOf(w) >= 0; }); });
    var f1 = '<div class="ck-filters"><label class="ck-f"><span>Recherche</span><input id="ck-q" type="search" data-ck="dq" value="' + $e(f.dq) + '" placeholder="Mot-clé, média…"></label><label class="ck-f"><span>Période</span><select data-ck="dper">' + [['all', 'Toute la période'], ['7', '7 jours'], ['30', '30 jours'], ['90', '90 jours']].map(function (o) { return '<option value="' + o[0] + '"' + (f.dper === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label><label class="ck-f"><span>Du</span><input type="date" data-ck="dfrom" value="' + $e(f.dfrom) + '"></label><label class="ck-f"><span>Au</span><input type="date" data-ck="dto" value="' + $e(f.dto) + '"></label></div>';
    var items = list.map(function (x) { return '<article class="ck-poll"><div class="ck-ph"><b>' + $e(x.source || 'Source') + '</b>' + badge('Déclaration') + '</div><span class="ck-meta">' + fd(x.date) + '</span><p><a href="#" data-act="news-open" data-id="' + $e(x.id) + '">' + $e(x.titre) + '</a></p>' + (x.resume ? '<p class="ck-meta">' + $e(x.resume) + '</p>' : '') + (A().webUrl(x.lien) ? '<a class="ck-src" href="' + $e(x.lien) + '" target="_blank" rel="noopener">Source originale ↗</a>' : '') + '</article>'; }).join('');
    return head('Déclarations publiques', 'Propos rapportés par la presse et les sources suivies par DL 2027. Ce sont des déclarations, pas des faits établis : elles engagent leur auteur.') + f1 + (items || empty('Aucune déclaration ne correspond aux filtres, ou la veille d\'actualités n\'a pas encore de déclaration classée.')) + '<p class="ck-note">Cette liste n\'est pas un fil d\'actualité : elle ne reprend que les contenus classés « Interviews et déclarations ». Les articles complets sont dans Actualités et Archives.</p>';
  }
  function histOf(id) {
    var h = HIST.filter(function (x) { return x.id === id; })[0], a = CK.auto && CK.auto.departements[id];
    if (a) {
      var rows = Object.keys(a.national.pct).map(function (k) { return [k, a.national.pct[k], nb(a.national.voix[k]) + ' voix']; }).sort(function (x, y) { return y[1] - x[1]; });
      return { titre: h ? h.titre : id, type: 'Résultat officiel', rows: rows, src: a.source, note: 'Calculé à partir des résultats départementaux officiels du ministère de l\'Intérieur (' + nb(a.national.exprimes) + ' suffrages exprimés), contrôlé contre les résultats nationaux.' };
    }
    return h ? { titre: h.titre, type: h.type, rows: h.nat.map(function (r) { return [r[0], r[1], '']; }), src: h.src, note: h.note || '', abst: h.abst } : null;
  }
  function modStats() {
    var f = CK.f, ids = ['2022-t1', '2022-t2', '2017-t2'], cur = histOf(ids.indexOf(f.el) >= 0 ? f.el : '2022-t2');
    var chips = ids.map(function (id) { var h = histOf(id); return '<button type="button" class="ck-chip" aria-pressed="' + (f.el === id) + '" data-act="ck" data-a="el" data-v="' + id + '">' + $e(h.titre.replace('Présidentielle ', '')) + '</button>'; }).join('');
    var max = Math.max.apply(null, cur.rows.map(function (r) { return r[1]; })) * 1.05;
    return head('Statistiques électorales', 'Résultats officiels des précédentes présidentielles. Ce ne sont ni des sondages ni des estimations.') + '<div class="ck-chips">' + chips + '</div><div class="ck-panel"><div class="ck-ph"><b>' + $e(cur.titre) + '</b>' + badge(cur.type) + '</div>' + bars(cur.rows, max) + '<div class="ck-read" id="ck-read" aria-live="polite">Touche une barre pour lire la valeur.</div>' + (cur.abst ? '<p class="ck-note">' + $e(cur.abst) + '</p>' : '') + '<p class="ck-note">' + (cur.note ? $e(cur.note) + ' ' : '') + 'Source : ' + link(cur.src) + '</p></div>'
      + '<p class="ck-note">Données non disponibles ici : tableaux complets 2012 et avant, participation détaillée du 1er tour 2022. Elles s\'afficheront quand une source officielle sera lue par le robot ; rien n\'est complété de mémoire.</p>';
  }
  function colorFor(v, lo, hi) { var t = hi > lo ? (v - lo) / (hi - lo) : 0.5, a = [225, 228, 248], b = [29, 37, 122], c = a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }); return 'rgb(' + c.join(',') + ')'; }
  function modCarte() {
    loadGeo(); var f = CK.f, ids = ['2022-t1', '2022-t2'], el = ids.indexOf(f.el) >= 0 ? f.el : '2022-t2', a = CK.auto && CK.auto.departements[el];
    var chips = ids.map(function (id) { return '<button type="button" class="ck-chip" aria-pressed="' + (el === id) + '" data-act="ck" data-a="el" data-v="' + id + '">' + (id === '2022-t1' ? '2022 · 1er tour' : '2022 · 2nd tour') + '</button>'; }).join('');
    if (!a) return head('Carte de France', 'Résultats officiels par département.') + '<div class="ck-chips">' + chips + '</div>' + empty('Les résultats départementaux (ministère de l\'Intérieur, data.gouv.fr) n\'ont pas encore été publiés par le robot, ou n\'ont pas passé le contrôle contre les résultats nationaux. Aucune valeur n\'est affichée tant qu\'elle n\'est pas vérifiée.');
    var cands = Object.keys(a.national.pct).sort(function (x, y) { return a.national.pct[y] - a.national.pct[x]; });
    if (cands.indexOf(f.cand) < 0) f.cand = cands[0];
    var pctOf = function (d) { var c = d.candidats.filter(function (x) { return x.nom === f.cand; })[0]; return c && d.exprimes ? c.voix / d.exprimes * 100 : null; };
    var lead = function (d) { return d.candidats.slice().sort(function (x, y) { return y.voix - x.voix; })[0]; };
    var vals = Object.keys(a.deps).map(function (k) { return pctOf(a.deps[k]); }).filter(function (v) { return v != null; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var map = '';
    if (CK.geo) {
      var order = cands.slice(0, 8);
      map = '<svg class="ck-map" viewBox="' + $e(CK.geo.viewBox) + '" role="img" aria-label="Carte des départements">' + CK.geo.deps.map(function (g) {
        var d = a.deps[g.code]; if (!d) return '<path d="' + g.d + '" class="ck-dp none"><title>' + $e(g.nom + ' : indisponible') + '</title></path>';
        var fill = f.mode === 'lead' ? COLORS[Math.max(0, order.indexOf(lead(d).nom)) % COLORS.length] : colorFor(pctOf(d), lo, hi);
        return '<path d="' + g.d + '" class="ck-dp' + (CK.dep === g.code ? ' on' : '') + '" fill="' + fill + '" tabindex="0" data-ck-dep="' + $e(g.code) + '"><title>' + $e(g.nom) + '</title></path>';
      }).join('') + '</svg>';
    } else map = CK.geoStatus === 'loading' ? '<div class="ck-empty"><span>Chargement du fond de carte…</span></div>' : empty('Fond de carte indisponible (non publié par le robot). Les résultats restent consultables via la liste ci-dessous.');
    var legend = f.mode === 'lead' ? '<div class="ck-chips">' + cands.slice(0, 8).map(function (n, i) { return '<span class="ck-chip" style="--c:' + COLORS[i % COLORS.length] + '"><i></i>' + $e(n) + '</span>'; }).join('') + '</div>' : '<div class="ck-scale"><span>' + pc(lo) + '</span><i></i><span>' + pc(hi) + '</span></div>';
    var codes = Object.keys(a.deps).sort(); var dsel = '<label class="ck-f"><span>Département (outre-mer inclus)</span><select data-ck="dep"><option value="">Choisir…</option>' + codes.map(function (c) { return '<option value="' + c + '"' + (CK.dep === c ? ' selected' : '') + '>' + c + ' · ' + $e(a.deps[c].nom) + '</option>'; }).join('') + '</select></label>';
    return head('Carte de France', 'Résultats officiels par département, ' + (el === '2022-t1' ? '1er' : '2nd') + ' tour 2022.') + '<div class="ck-chips">' + chips + '</div><div class="ck-filters"><label class="ck-f"><span>Affichage</span><select data-ck="mode"><option value="cand"' + (f.mode === 'cand' ? ' selected' : '') + '>Score d\'un candidat</option><option value="lead"' + (f.mode === 'lead' ? ' selected' : '') + '>Candidat en tête</option></select></label>'
      + (f.mode === 'cand' ? '<label class="ck-f"><span>Candidat</span><select data-ck="cand">' + cands.map(function (n) { return '<option' + (n === f.cand ? ' selected' : '') + '>' + $e(n) + '</option>'; }).join('') + '</select></label>' : '') + dsel + '</div>'
      + '<div class="ck-panel ck-mapwrap">' + map + legend + '<div class="ck-read" id="ck-read" aria-live="polite">' + depRead(a) + '</div></div><p class="ck-note">Carte de la France métropolitaine ; l\'outre-mer se consulte avec la liste des départements. ' + badge('Résultat officiel') + ' Source : ' + link(a.source) + ' · fond de carte : ' + link(CK.geo && CK.geo.source) + '</p>';
  }
  function depRead(a) {
    var d = a && a.deps[CK.dep]; if (!d) return 'Touche un département pour lire ses résultats.';
    var t = d.candidats.slice().sort(function (x, y) { return y.voix - x.voix; }).slice(0, 5);
    return '<b>' + $e(CK.dep + ' · ' + d.nom) + '</b> — ' + nb(d.exprimes) + ' exprimés' + (d.inscrits ? ' · ' + nb(d.inscrits) + ' inscrits' : '') + (d.abstentions != null && d.inscrits ? ' · abstention ' + pc(d.abstentions / d.inscrits * 100) : '') + '<br>' + t.map(function (c) { return $e(c.nom) + ' ' + pc(c.voix / d.exprimes * 100) + ' (' + nb(c.voix) + ' voix)'; }).join(' · ');
  }
  CK.chip = function () {
    var e = ELECTIONS[0], j = daysTo(e.date), e2 = ELECTIONS[1], j2 = daysTo(e2.date);
    if (j2 < 0) return '';
    var big = j > 0 ? 'J-' + j : j === 0 ? 'Jour J' : 'J-' + j2, lab = j >= 0 ? '1er tour le ' + fd(e.date) : '2nd tour le ' + fd(e2.date);
    return '<button type="button" class="ck-chip-home" data-act="tab" data-tab="cockpit" aria-label="' + big.replace('J-', '') + ' jours avant la présidentielle. Ouvrir Cockpit 27"><b data-ck-cd="' + (j >= 0 ? e.date : e2.date) + '">' + big + '</b><span><i>Présidentielle 2027</i>' + lab + '</span><em aria-hidden="true">Cockpit 27 →</em></button>';
  };
  CK.context = function (q) {
    if (!/sond|vote|elec|presidentielle|2027|2022|2017|resultat|score|candidat|tour|date|departement|scrutin|campagne/.test(A().fold(q))) return [];
    var out = [], pct = function (v) { return String(v).replace('.', ',') + ' %'; };
    out.push({ kind: 'date officielle', titre: 'Dates du scrutin présidentiel 2027', date: '2026-07-02', texte: '1er tour le 18 avril 2027, 2nd tour le 2 mai 2027 (fixés par le Conseil des ministres du 1er juillet 2026 ; certains territoires d\'outre-mer et les Français de l\'étranger votent le samedi précédent). Dates limites de parrainages et de campagne : non publiées dans les sources vérifiées.', source: SRC.sp.nom, url: SRC.sp.url });
    polls().slice(0, 6).forEach(function (p) {
      var v = p.mesures.slice().sort(function (a, b) { return b.valeur - a.valeur; }).map(function (m) { return m.candidat + ' ' + pct(m.valeur); }).join(', ');
      out.push({ kind: 'sondage', titre: 'Sondage ' + p.institut + (p.commanditaire ? ' / ' + p.commanditaire : ''), date: p.date, texte: (p.scenario ? 'Scénario « ' + p.scenario + ' » : ' : '') + (v || p.note || 'valeurs non disponibles') + '. Échantillon : ' + (p.echantillon || 'non indiqué') + (p.marge ? ', marge d\'erreur ' + p.marge : '') + '. Intention de vote, pas une prévision.', source: p.source && p.source.nom, url: p.source && p.source.url });
    });
    ['2022-t1', '2022-t2', '2017-t2'].forEach(function (id) {
      var h = histOf(id); if (!h) return;
      out.push({ kind: 'résultat officiel', titre: h.titre, date: '', texte: h.rows.slice(0, 6).map(function (r) { return r[0] + ' ' + pct(r[1]); }).join(', ') + (h.abst ? '. ' + h.abst : ''), source: h.src && h.src.nom, url: h.src && h.src.url });
    });
    return out.slice(0, 14);
  };
  CK.view = function () {
    CK.load(); try { A().loadArch(); } catch (e) { }
    var m = CK.mod;
    if (!m) { var h = home(); if (CK.enter) { h = h.replace('class="ck"', 'class="ck ck-in"'); CK.enter = false; } return h; }
    var body = m === 'cd' ? modCd() : m === 'sondages' ? modSondages() : m === 'frise' ? modFrise() : m === 'declarations' ? modDecl() : m === 'stats' ? modStats() : modCarte();
    var inn = CK.enter ? ' ck-in' : ''; CK.enter = false; return '<div class="ck ck-detail' + inn + '">' + body + '</div>';
  };
  CK.act = function (b) {
    var a = b.dataset.a, v = b.dataset.v, f = CK.f;
    CK.enter = (a === 'open' || a === 'home' || a === 'el'); if (a === 'open') { CK.mod = v; window.scrollTo(0, 0); }
    else if (a === 'home') { CK.mod = null; window.scrollTo(0, 0); }
    else if (a === 'refresh') { CK.load(true); CK.geoStatus = CK.geoStatus === 'ko' ? 'idle' : CK.geoStatus; }
    else if (a === 'cat') f.cat = v;
    else if (a === 'el') f.el = v;
    else if (a === 'cand') { var all = Array.prototype.map.call(document.querySelectorAll('[data-a="cand"]'), function (x) { return x.dataset.v; }), cur = f.cands && f.cands.length ? f.cands.slice() : all.filter(function (n) { return document.querySelector('[data-a="cand"][data-v="' + n.replace(/"/g, '\\"') + '"]').getAttribute('aria-pressed') === 'true'; }); var i = cur.indexOf(v); if (i >= 0) cur.splice(i, 1); else cur.push(v); f.cands = cur.length ? cur : null; }
    else if (a === 'preset') { f.inst = 'all'; f.scen = 'all'; f.from = ''; f.to = ''; f.period = 'all'; f.cands = null; }
    A().render(true);
  };
  CK.chg = function (t) {
    var k = t.dataset.ck, f = CK.f; if (k === 'dq') return; if (k === 'dep') CK.dep = t.value; else f[k] = t.value;
    if (k === 'period') { f.from = ''; } if (k === 'dper') { f.dfrom = ''; }
    if (k === 'inst' || k === 'scen') f.cands = null;
    A().render(true);
  };
  document.addEventListener('mouseover', pt); document.addEventListener('click', pt); document.addEventListener('focusin', pt);
  function pt(e) {
    var el = e.target.closest && e.target.closest('[data-ck-pt],[data-ck-dep],[data-ck-bar]'); if (!el) return; var r = document.getElementById('ck-read'); if (!r) return;
    if (el.hasAttribute('data-ck-pt')) { var p = CK.pts[+el.dataset.ckPt]; if (p) r.innerHTML = '<b>' + $e(p.n) + '</b> : ' + String(p.v).replace('.', ',') + ' % — ' + $e(p.inst) + ', ' + fd(p.date) + (p.ech ? ' · échantillon ' + nb(p.ech) : '') + ' · ' + $e(p.src && p.src.nom || ''); }
    else if (el.hasAttribute('data-ck-bar')) { var s = el.dataset.ckBar.split('|'); r.innerHTML = '<b>' + $e(s[0]) + '</b> : ' + pc(+s[1]) + ($e(s[2]) ? ' · ' + $e(s[2]) : ''); }
    else if (e.type === 'click' || e.type === 'focusin') { CK.dep = el.dataset.ckDep; var a = CK.auto && CK.auto.departements[CK.f.el]; r.innerHTML = depRead(a); document.querySelectorAll('.ck-dp.on').forEach(function (x) { x.classList.remove('on'); }); el.classList.add('on'); var sl = document.querySelector('select[data-ck="dep"]'); if (sl) sl.value = CK.dep; }
  }
  setInterval(function () { document.querySelectorAll('[data-ck-cd]').forEach(function (n) { var j = daysTo(n.dataset.ckCd); if (n.tagName === 'B') n.textContent = j > 0 ? 'J-' + j : j === 0 ? 'Jour J' : 'Scrutin passé'; else n.textContent = j > 0 ? j + ' jours' : j === 0 ? 'Aujourd\'hui' : 'Passé'; }); }, 60000);

  /* ---------- styles ---------- */
  var css = '.ck{--k-bg:#0a0d26;--k-s:rgba(255,255,255,.06);--k-l:rgba(255,255,255,.14);--k-fg:#eceefc;--k-m:#a9aedb;--k-g:#c9c07f;position:relative;color:var(--k-fg);background:radial-gradient(900px 420px at 85% -10%,rgba(45,56,168,.55),transparent 60%),radial-gradient(700px 380px at -10% 30%,rgba(201,192,127,.12),transparent 60%),var(--k-bg);border-radius:20px;padding:clamp(14px,3vw,28px);display:flex;flex-direction:column;gap:16px;overflow:hidden}.ck-in{animation:ckin .45s ease both}'
    + '@keyframes ckin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes ckgrow{from{width:0!important}}@keyframes ckdraw{from{stroke-dasharray:1400;stroke-dashoffset:1400}to{stroke-dasharray:1400;stroke-dashoffset:0}}'
    + '.ck a{color:var(--k-g)}.ck-hero{padding:6px 2px 2px}.ck-kick{font:700 .72rem/1 var(--font-body);letter-spacing:.18em;text-transform:uppercase;color:var(--k-g)}.ck-big{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin:10px 0 4px}.ck-big b{font:700 clamp(3rem,13vw,6.2rem)/1 var(--font-display);letter-spacing:-.03em;background:linear-gradient(120deg,#fff,#c9c07f);-webkit-background-clip:text;background-clip:text;color:transparent}.ck-big span{font:600 1.05rem var(--font-display)}.ck-hero p{margin:0;color:var(--k-m);font-size:.9rem}'
    + '.ck-fresh,.ck-note{margin:0;color:var(--k-m);font-size:.82rem;line-height:1.5}.ck-lk{background:none;border:0;color:var(--k-g);text-decoration:underline;cursor:pointer;font:inherit;padding:4px}'
    + '.ck-grid-m{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.ck-card{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:16px;border-radius:16px;border:1px solid var(--k-l);background:var(--k-s);color:inherit;cursor:pointer;font:inherit;transition:transform .2s,border-color .2s,background .2s;backdrop-filter:blur(6px);min-width:0}.ck-card:hover,.ck-card:focus-visible{transform:translateY(-3px);border-color:var(--k-g);background:rgba(255,255,255,.1)}.ck-ic{width:24px;height:24px;color:var(--k-g)}.ck-ct{font:600 .78rem var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--k-m);margin-top:6px}.ck-cb{font:700 1.45rem/1.15 var(--font-display)}.ck-cs{font-size:.84rem;color:var(--k-m);overflow-wrap:anywhere}'
    + '.ck-head h2{margin:6px 0 4px;font:700 clamp(1.5rem,5vw,2.1rem) var(--font-display)}.ck-head p{margin:0;color:var(--k-m);font-size:.92rem;max-width:70ch}.ck-back{background:var(--k-s);border:1px solid var(--k-l);color:var(--k-fg);border-radius:99px;min-height:38px;padding:0 14px;cursor:pointer;font:600 .85rem var(--font-body)}'
    + '.ck-panel{background:var(--k-s);border:1px solid var(--k-l);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;min-width:0}.ck-h3{margin:4px 0 -4px;font:700 1.05rem var(--font-display)}'
    + '.ck-chips,.ck-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.ck-chip{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 13px;border-radius:99px;border:1px solid var(--k-l);background:var(--k-s);color:var(--k-fg);cursor:pointer;font:500 .85rem var(--font-body)}.ck-chip[aria-pressed="true"]{background:var(--k-g);color:#141a58;border-color:var(--k-g);font-weight:700}.ck-chip i{width:10px;height:10px;border-radius:50%;background:var(--c,transparent);display:none}.ck-chip[style] i{display:inline-block}'
    + '.ck-f{display:flex;flex-direction:column;gap:4px;font-size:.74rem;color:var(--k-m);min-width:0;flex:1 1 150px}.ck-f select,.ck-f input{min-height:40px;border-radius:10px;border:1px solid var(--k-l);background:rgba(255,255,255,.08);color:var(--k-fg);padding:0 10px;font:inherit;font-size:.9rem;min-width:0;color-scheme:dark}.ck-f option{color:#111}'
    + '.ck-b{display:inline-block;align-self:flex-start;font:700 .68rem/1 var(--font-body);letter-spacing:.04em;padding:4px 8px;border-radius:99px;text-transform:uppercase;white-space:nowrap}.ck-b-poll{background:#2d38a8;color:#fff}.ck-b-est{background:#8a5200;color:#fff}.ck-b-off{background:#146c37;color:#fff}.ck-b-dec{background:#5b3d99;color:#fff}.ck-b-nv{background:#454b5c;color:#fff}'
    + '.ck-src{font-size:.78rem;color:var(--k-m);overflow-wrap:anywhere}a.ck-src{color:var(--k-g)}.ck-meta{display:block;font-size:.8rem;color:var(--k-m);line-height:1.5}'
    + '.ck-poll{background:var(--k-s);border:1px solid var(--k-l);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:5px;min-width:0}.ck-poll p{margin:2px 0;font-size:.92rem;line-height:1.5}.ck-ph{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}'
    + '.ck-empty{display:flex;flex-direction:column;gap:4px;padding:18px;border:1px dashed var(--k-l);border-radius:14px;color:var(--k-m);font-size:.9rem}.ck-empty b{color:var(--k-fg)}'
    + '.ck-chart{width:100%;height:auto;display:block}.ck-grid{stroke:var(--k-l);stroke-dasharray:3 4}.ck-tx{fill:var(--k-m);font:11px var(--font-body)}.ck-in .ck-line{animation:ckdraw 1s ease both}.ck-pt{cursor:pointer;stroke:var(--k-bg);stroke-width:1.5;transition:r .15s}.ck-pt:hover,.ck-pt:focus{r:7;outline:none}'
    + '.ck-read{min-height:44px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.07);font-size:.86rem;line-height:1.55;overflow-wrap:anywhere}'
    + '.ck-bars{display:flex;flex-direction:column;gap:8px}.ck-bar{display:grid;grid-template-columns:minmax(90px,150px) 1fr auto;gap:10px;align-items:center;background:none;border:0;color:inherit;font:inherit;cursor:pointer;text-align:left;padding:4px 0;min-height:36px}.ck-bt{height:14px;background:rgba(255,255,255,.08);border-radius:8px;overflow:hidden}.ck-bt i{display:block;height:100%;border-radius:8px}.ck-in .ck-bt i{animation:ckgrow .9s ease both}.ck-bl{font-size:.88rem;overflow-wrap:anywhere}'
    + '.ck-tl{list-style:none;margin:0;padding:0 0 0 16px;border-left:2px solid var(--k-l);display:flex;flex-direction:column;gap:14px}.ck-ev{position:relative;display:flex;flex-direction:column;gap:3px;min-width:0}.ck-ev .ck-dot{position:absolute;left:-23px;top:5px;width:12px;height:12px;border-radius:50%;background:var(--k-g);box-shadow:0 0 0 4px rgba(201,192,127,.2)}.ck-ev.past .ck-dot{background:var(--k-m);box-shadow:none}.ck-ev time{font:700 .78rem var(--font-body);color:var(--k-g);letter-spacing:.05em;text-transform:uppercase}.ck-ev b{font:600 1rem var(--font-display)}.ck-ev p{margin:0;font-size:.86rem;color:var(--k-m)}.ck-dim{opacity:.75}'
    + '.ck-cdrow{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--k-l)}.ck-cdrow:last-child{border:0}.ck-cdrow div{display:flex;flex-direction:column;gap:4px}.ck-cdrow span{font-size:.84rem;color:var(--k-m)}.ck-cdrow strong{font:700 1.6rem var(--font-display);color:var(--k-g);white-space:nowrap}'
    + '.ck-map{width:100%;max-height:68vh;height:auto}.ck-dp{stroke:var(--k-bg);stroke-width:.8;cursor:pointer;transition:opacity .15s}.ck-dp:hover{opacity:.8}.ck-dp.on{stroke:#fff;stroke-width:2.2}.ck-dp.none{fill:#454b5c}.ck-scale{display:flex;align-items:center;gap:10px;font-size:.8rem;color:var(--k-m)}.ck-scale i{flex:1;height:10px;border-radius:6px;background:linear-gradient(90deg,rgb(225,228,248),rgb(29,37,122))}'
    + '.ck-det{background:var(--k-s);border:1px solid var(--k-l);border-radius:14px;padding:10px 14px;font-size:.84rem;color:var(--k-m)}.ck-det summary{cursor:pointer;color:var(--k-fg);font-weight:600;min-height:32px;display:flex;align-items:center}.ck-det ul{margin:6px 0;padding-left:18px;line-height:1.6}'
    + '.ck-chip-home{display:flex;align-items:center;gap:16px;width:100%;padding:14px 18px;border-radius:16px;border:1px solid rgba(201,192,127,.5);border-bottom:3px solid #c9c07f;background:radial-gradient(500px 160px at 90% 0,rgba(45,56,168,.6),transparent 70%),#0a0d26;color:#eceefc;cursor:pointer;text-align:left;font:inherit;margin-bottom:14px;transition:transform .2s}.ck-chip-home:hover{transform:translateY(-2px)}.ck-chip-home b{font:700 clamp(2rem,9vw,2.8rem)/1 var(--font-display);background:linear-gradient(120deg,#fff,#c9c07f);-webkit-background-clip:text;background-clip:text;color:transparent;white-space:nowrap}.ck-chip-home span{display:flex;flex-direction:column;gap:2px;font:600 .95rem var(--font-display);min-width:0;flex:1}.ck-chip-home i{font:700 .68rem var(--font-body);letter-spacing:.14em;text-transform:uppercase;color:#c9c07f;font-style:normal}.ck-chip-home em{font:600 .8rem var(--font-body);color:#c9c07f;font-style:normal;white-space:nowrap}@media (max-width:480px){.ck-chip-home em{display:none}}.ck :focus-visible{outline:2px solid var(--k-g);outline-offset:2px}@media (prefers-reduced-motion:reduce){.ck,.ck-line,.ck-bt i{animation:none!important}.ck-card{transition:none}}@media (max-width:520px){.ck-bar{grid-template-columns:minmax(70px,110px) 1fr auto}}';
  var st = document.createElement('style'); st.id = 'ck-css'; st.textContent = css; document.head.appendChild(st);
})();
