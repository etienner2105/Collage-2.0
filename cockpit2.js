/* Cockpit 27 — agrégateur de sondages + carte 2022. S'appuie sur window.CK (cockpit.js).
   Principes : aucune valeur inventée ; un sondage est un résultat publié, une moyenne est une estimation calculée (toujours étiquetée) ;
   le 1er et le 2nd tour, ainsi que des hypothèses de candidatures différentes, ne sont jamais mélangés. */
(function () {
  'use strict';
  var CK = window.CK; if (!CK) return;
  var H = function () { return CK.h; }, A = function () { return window.CKAPI || {}; };
  var $e = function (s) { return H().$e(s); }, fd = function (i) { return H().fd(i); }, pc = function (v) { return H().pc(v); }, nb = function (v) { return H().nb(v); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  var fs = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '±') + f1(Math.abs(v)); };
  var day = function (iso) { return Date.parse(iso + 'T00:00:00Z') / 864e5; };
  var MODS = { moyenne: 1, historique: 1, carte: 1, sondages: 1, import: 1 };
  var S2 = CK.s2 = { tour: 1, key: '', win: 45, meth: 'w', sel: null, inst: 'all', cand: 'all', per: '180', from: '', to: '', cmp: [], more: 40, hist: 'all', c22: 't2', dep: '', draft: { tour: '1' } };
  var C22 = { 'MACRON': '#ffcf5a', 'LE PEN': '#6f8bff', 'MÉLENCHON': '#ff5a6a', 'ZEMMOUR': '#b9835a', 'PÉCRESSE': '#7fd0ff', 'JADOT': '#4cd08a', 'HIDALGO': '#ff9ec7', 'LASSALLE': '#2dbfae', 'ROUSSEL': '#c2273a', 'DUPONT-AIGNAN': '#b48cff', 'POUTOU': '#e0455a', 'ARTHAUD': '#9a2438' };
  var OM = { ZA: 'Guadeloupe', ZB: 'Martinique', ZC: 'Guyane', ZD: 'La Réunion', ZM: 'Mayotte', ZN: 'Nouvelle-Calédonie', ZP: 'Polynésie française', ZS: 'Saint-Pierre-et-Miquelon', ZW: 'Wallis-et-Futuna', ZX: 'Saint-Martin / Saint-Barthélemy', ZZ: 'Français établis hors de France' };

  /* ---------- sondages manuels (document partagé « sondages-manuels ») ---------- */
  function validPoll(p) { return p && typeof p.institut === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') && (p.tour === 1 || p.tour === 2) && Array.isArray(p.mesures) && p.mesures.length >= 2 && p.mesures.every(function (m) { return m && typeof m.candidat === 'string' && typeof m.valeur === 'number' && m.valeur >= 0 && m.valeur <= 100; }); }
  CK.manual = function () { try { var d = A().S.extra && A().S.extra['sondages-manuels']; return (d && Array.isArray(d.items) ? d.items : []).filter(validPoll).map(function (p) { p.manuel = true; return p; }); } catch (e) { return []; } };

  /* ---------- moteur de calcul ---------- */
  function pool() { return CK.polls().filter(function (p) { return p.mesures && p.mesures.length >= 2 && (p.tour === 1 || p.tour === 2) && /^\d{4}-/.test(p.date); }); }
  function skey(p) { return p.tour + '|' + p.mesures.map(function (m) { return m.candidat; }).sort().join('+'); }
  function inWin(list, from, to) { return list.filter(function (p) { return p.date > from && p.date <= to; }); }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return !n ? 0 : n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
  // Moyennes d'un ensemble de sondages de même scénario. Pondération : √(échantillon) × 0,5^(âge / 14 jours).
  function average(list, endIso) {
    if (!list.length) return null; var end = day(endIso), med = median(list.map(function (p) { return p.echantillon; }).filter(Boolean)) || 1000, miss = 0;
    var w = list.map(function (p) { var n = p.echantillon || med; if (!p.echantillon) miss++; return Math.sqrt(n) * Math.pow(.5, Math.max(0, end - day(p.date)) / 14); });
    var names = list[0].mesures.map(function (m) { return m.candidat; }), sw = w.reduce(function (a, b) { return a + b; }, 0);
    var rows = names.map(function (n) {
      var v = list.map(function (p) { return p.mesures.filter(function (m) { return m.candidat === n; })[0].valeur; });
      return { nom: n, simple: v.reduce(function (a, b) { return a + b; }, 0) / v.length, pond: v.reduce(function (a, x, i) { return a + x * w[i]; }, 0) / sw, min: Math.min.apply(null, v), max: Math.max.apply(null, v) };
    });
    var inst = {}; list.forEach(function (p) { inst[p.institut] = 1; });
    return { rows: rows, n: list.length, nInst: Object.keys(inst).length, miss: miss, from: list.map(function (p) { return p.date; }).sort()[0], to: list.map(function (p) { return p.date; }).sort().slice(-1)[0], last: list.slice().sort(function (a, b) { return b.date.localeCompare(a.date); })[0] };
  }
  var val = function (r) { return S2.meth === 'w' ? r.pond : r.simple; };
  function scenarios(tour, win, endIso) {
    var from = addD(endIso, -win), groups = {};
    inWin(pool().filter(function (p) { return p.tour === tour; }), from, endIso).forEach(function (p) { (groups[skey(p)] = groups[skey(p)] || []).push(p); });
    var union = {}; Object.keys(groups).forEach(function (k) { groups[k][0].mesures.forEach(function (m) { union[m.candidat] = 1; }); });
    return Object.keys(groups).map(function (k) {
      var l = groups[k], av = average(l, endIso), names = av.rows.map(function (r) { return r.nom; }), miss = Object.keys(union).filter(function (n) { return names.indexOf(n) < 0; });
      var top = av.rows.slice().sort(function (a, b) { return b.pond - a.pond; }).slice(0, tour === 2 ? 2 : 5).map(function (r) { return r.nom; });
      var label = tour === 2 ? top.join(' – ') : (miss.length && miss.length <= 4 ? 'Sans ' + miss.join(', ') : 'Avec ' + top.join(', ') + '…') + ' · ' + names.length + ' candidats';
      return { key: k, list: l, av: av, label: label };
    }).sort(function (a, b) { return (b.av.nInst >= 2) - (a.av.nInst >= 2) || b.av.n - a.av.n || b.av.to.localeCompare(a.av.to); });
  }
  var addD = function (iso, n) { return H().addDays(iso, n); };
  function current() {
    var end = H().today(), sc = scenarios(S2.tour, S2.win, end), cur = sc.filter(function (s) { return s.key === S2.key; })[0];
    if (!cur && sc.length) { cur = sc[0]; S2.key = cur.key; }
    return { end: end, sc: sc, cur: cur };
  }
  function trendOf(cur, end) {
    var prev = inWin(pool().filter(function (p) { return skey(p) === cur.key; }), addD(end, -2 * S2.win), addD(end, -S2.win)); if (!prev.length) return null;
    return average(prev, addD(end, -S2.win));
  }
  function rolling(key, win, months) {
    var all = pool().filter(function (p) { return skey(p) === key; }), end = H().today(), out = [], d;
    for (d = addD(end, -months * 30); d <= end; d = addD(d, 7)) { var l = inWin(all, addD(d, -win), d); if (l.length >= 2) { var a = average(l, d); out.push({ d: d, a: a }); } }
    var l2 = inWin(all, addD(end, -win), end); if (l2.length >= 2 && (!out.length || out[out.length - 1].d !== end)) out.push({ d: end, a: average(l2, end) });
    return out;
  }
  var palette = function (names) { var m = {}; names.forEach(function (n, i) { m[n] = H().COLORS[i % H().COLORS.length]; }); return m; };
  function margin(p, v) { if (!p.echantillon) return null; var q = v / 100; return 1.96 * Math.sqrt(q * (1 - q) / p.echantillon) * 100; }

  /* ---------- blocs communs ---------- */
  function tabs(cur) {
    var t = [['moyenne', 'Moyenne'], ['historique', 'Historique'], ['carte', 'Carte 2022']];
    return '<div class="ck2-tabs" role="tablist">' + t.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (cur === x[0]) + '" data-act="ck" data-a="open" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function fresh() {
    var a = CK.auto, g = a && a.generated, old = g && Date.now() - Date.parse(g) > 864e5;
    return '<p class="ck-fresh">' + (g ? 'Dernière actualisation automatique : <b>' + new Date(g).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' }) + '</b>' : 'Données automatiques : pas encore publiées') + ' · <button type="button" class="ck-lk" data-act="ck" data-a="refresh">' + (CK.status === 'loading' ? 'Actualisation…' : 'Actualiser') + '</button>' + (old ? ' <span class="ck2-warn">Les données ont plus de 24 h : le robot n\'a pas pu les renouveler.</span>' : '') + '</p>';
  }
  function chips(opts, cur, a) { return '<div class="ck-chips">' + opts.map(function (o) { return '<button type="button" class="ck-chip" aria-pressed="' + (String(cur) === String(o[0])) + '" data-act="ck" data-a="' + a + '" data-v="' + $e(o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function sel(id, label, opts, cur) { return '<label class="ck-f"><span>' + label + '</span><select data-ck="' + id + '">' + opts.map(function (o) { return '<option value="' + $e(o[0]) + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + $e(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  function stat(big, lab, sub) { return '<div class="ck2-stat"><b>' + big + '</b><span>' + lab + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  function head2(mod, t, sub) { return H().head(t, sub) + tabs(mod) + fresh(); }
  function pollMeta(p) {
    return '<span class="ck-meta">' + $e(p.institut) + (p.commanditaire ? ' pour ' + $e(p.commanditaire) : '') + ' · terrain : ' + $e(p.terrain || fd(p.date)) + (p.terrain && /\d{4}/.test(p.terrain) ? '' : ' ' + p.date.slice(0, 4)) + ' · publication : ' + (p.publie ? fd(p.publie) : 'non précisée par la source') + (p.echantillon ? ' · échantillon : ' + nb(p.echantillon) + ' personnes' : ' · échantillon non communiqué') + '</span>';
  }

  /* ---------- Moyenne ---------- */
  function vMoyenne() {
    CK.pts = []; var c = current(), end = c.end, tr = S2.tour;
    var intro = 'Moyenne des intentions de vote publiées par les instituts. Chaque chiffre est une <b>estimation calculée</b> à partir de sondages réels, jamais un résultat.';
    var top = head2('moyenne', 'Moyenne des sondages', intro);
    var ctl = chips([[1, '1er tour'], [2, '2nd tour']], tr, 'x-tour') + '<div class="ck-filters">' + sel('x-win', 'Période retenue', [[30, '30 derniers jours'], [45, '45 derniers jours'], [60, '60 derniers jours'], [90, '90 derniers jours']], S2.win)
      + sel('x-key', tr === 2 ? 'Duel' : 'Hypothèse de candidatures', c.sc.map(function (s) { return [s.key, s.label + ' (' + s.av.n + ')']; }), S2.key) + '</div>' + chips([['w', 'Moyenne pondérée'], ['s', 'Moyenne simple']], S2.meth, 'x-meth');
    if (!c.cur) {
      var tot = pool().filter(function (p) { return p.tour === tr; }).length;
      return '<div class="ck ck-detail">' + top + ctl + H().empty(CK.auto ? 'Aucun sondage du ' + (tr === 1 ? '1er' : '2nd') + ' tour dans les ' + S2.win + ' derniers jours' + (tot ? ' (' + tot + ' plus anciens restent dans l\'historique).' : '.') + ' Allonge la période ou consulte l\'historique.' : 'Le robot n\'a pas encore publié de sondages.') + '</div>';
    }
    var av = c.cur.av, tp = trendOf(c.cur, end), prevMap = {}; if (tp) tp.rows.forEach(function (r) { prevMap[r.nom] = val(r); });
    var rows = av.rows.slice().sort(function (a, b) { return val(b) - val(a); }), pal = palette(rows.map(function (r) { return r.nom; })), mx = val(rows[0]) * 1.08;
    var excluded = pool().filter(function (p) { return p.tour === tr && p.date <= addD(end, -S2.win); }).length;
    var stats = '<div class="ck2-stats">' + stat(av.n, 'sondages pris en compte', 'dans cette hypothèse') + stat(av.nInst, 'instituts', 'distincts') + stat(fd(av.from).replace(/ 20\d\d$/, ''), 'au ' + fd(av.to).replace(/ 20\d\d$/, ''), 'dates de terrain retenues') + stat(CK.auto && CK.auto.generated ? new Date(CK.auto.generated).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Europe/Paris' }) : '—', 'dernière mise à jour', 'des données') + '</div>';
    var rank = '<div class="ck-panel"><div class="ck-ph"><h3 class="ck-h3">Classement — ' + (S2.meth === 'w' ? 'moyenne pondérée' : 'moyenne simple') + '</h3><span class="ck-b ck-b-est">Estimation calculée</span></div><ol class="ck2-rank">' + rows.map(function (r, i) {
      var pv = prevMap[r.nom], d = pv == null ? null : val(r) - pv, tcls = d == null ? 'nd' : d > .3 ? 'up' : d < -.3 ? 'dn' : 'eq', tx = d == null ? 'n/d' : (d > .3 ? '▲ ' : d < -.3 ? '▼ ' : '● ') + (Math.abs(d) <= .3 ? 'stable' : fs(d) + ' pt');
      return '<li><span class="ck2-n">' + (i + 1) + '</span><span class="ck2-nm"><i style="background:' + pal[r.nom] + '"></i>' + $e(r.nom) + '</span><span class="ck2-bar"><i style="width:' + Math.max(1, val(r) / mx * 100).toFixed(1) + '%;background:' + pal[r.nom] + '"></i></span><b class="ck2-v">' + f1(val(r)) + ' %</b><span class="ck2-t ' + tcls + '" title="Écart avec la période précédente de même durée">' + tx + '</span><small class="ck2-r">simple ' + f1(r.simple) + ' · pondérée ' + f1(r.pond) + ' · de ' + f1(r.min) + ' à ' + f1(r.max) + '</small></li>';
    }).join('') + '</ol><p class="ck-note">Progression : écart avec la moyenne de la période précédente de même durée (' + (tp ? tp.n + ' sondages, jusqu\'au ' + fd(tp.to) : 'indisponible : pas assez de sondages dans cette hypothèse avant le ' + fd(addD(end, -S2.win))) + ').</p></div>';
    // graphique : moyenne glissante
    var roll = rolling(c.cur.key, S2.win, 8), chart;
    if (roll.length >= 2) {
      var names = rows.map(function (r) { return r.nom; }), selN = S2.sel && S2.sel.length ? S2.sel.filter(function (n) { return names.indexOf(n) >= 0; }) : names.slice(0, tr === 2 ? 2 : 5); if (!selN.length) selN = names.slice(0, 5);
      var series = selN.map(function (n) { return { name: n, color: pal[n], pts: roll.map(function (x) { var r = x.a.rows.filter(function (q) { return q.nom === n; })[0]; return { t: Date.parse(x.d + 'T00:00:00Z'), v: Math.round(val(r) * 10) / 10, date: x.d, inst: 'moyenne glissante sur ' + S2.win + ' j (' + x.a.n + ' sondages)', ech: null, src: { nom: 'Calcul DL 2027 à partir des sondages listés dans l\'historique' } }; }) }; });
      chart = '<div class="ck-chips">' + names.map(function (n) { return '<button type="button" class="ck-chip" style="--c:' + pal[n] + '" aria-pressed="' + (selN.indexOf(n) >= 0) + '" data-act="ck" data-a="x-cs" data-v="' + $e(n) + '"><i></i>' + $e(n) + '</button>'; }).join('') + '</div>' + H().lineChart(series, series[0].pts[0].t, series[0].pts[series[0].pts.length - 1].t) + '<div class="ck-read" id="ck-read" aria-live="polite">Touche ou survole un point pour lire la valeur de la moyenne à cette date.</div>' + gap(rows, roll, selN);
    } else chart = H().empty('Pas assez de sondages comparables dans cette hypothèse pour tracer l\'évolution (il faut au moins deux sondages par période de ' + S2.win + ' jours).');
    var last = av.last, lastCard = '<div class="ck-panel"><div class="ck-ph"><h3 class="ck-h3">Dernier sondage publié</h3>' + H().badge('Sondage') + '</div>' + pollMeta(last) + '<p>' + last.mesures.slice().sort(function (a, b) { return b.valeur - a.valeur; }).slice(0, 5).map(function (m) { return $e(m.candidat) + ' <b>' + f1(m.valeur) + ' %</b>'; }).join(' · ') + '</p>' + H().link(last.source) + (last.manuel ? ' <span class="ck-b ck-b-nv">Saisi manuellement</span>' : '') + '</div>';
    return '<div class="ck ck-detail">' + top + ctl + stats + rank + '<div class="ck-panel"><h3 class="ck-h3">Évolution de la moyenne</h3>' + chart + '</div>' + lastCard + vInst(tr, end) + method(av, excluded, c) + '</div>';
  }
  function gap(rows, roll, selN) {
    if (selN.length < 2 || roll.length < 2) return '';
    var a = selN[0], b = selN[1], g = function (x) { var ra = x.a.rows.filter(function (r) { return r.nom === a; })[0], rb = x.a.rows.filter(function (r) { return r.nom === b; })[0]; return val(ra) - val(rb); };
    var first = roll[0], last = roll[roll.length - 1], now = g(last), then = g(first);
    return '<p class="ck-note">Écart <b>' + $e(a) + ' − ' + $e(b) + '</b> : ' + fs(now) + ' pt aujourd\'hui, contre ' + fs(then) + ' pt au ' + fd(first.d) + ' (' + (Math.abs(now - then) < .5 ? 'stable' : now > then ? 'en faveur de ' + $e(a) : 'en faveur de ' + $e(b)) + '). Les deux premiers candidats sélectionnés sont comparés.</p>';
  }
  function vInst(tr, end) {
    var by = {}; pool().filter(function (p) { return p.tour === tr; }).forEach(function (p) { var o = by[p.institut] = by[p.institut] || { n: 0, n90: 0, last: p }; o.n++; if (p.date > addD(end, -90)) o.n90++; if (p.date > o.last.date) o.last = p; });
    var l = Object.keys(by).map(function (k) { return [k, by[k]]; }).sort(function (a, b) { return b[1].last.date.localeCompare(a[1].last.date) || b[1].n90 - a[1].n90; });
    if (!l.length) return '';
    return '<div class="ck-panel"><h3 class="ck-h3">Instituts de sondage</h3><p class="ck-note">Classés par date de leur dernière enquête, puis par nombre d\'enquêtes sur 90 jours. Ce n\'est pas un classement de fiabilité.</p><ul class="ck2-inst">' + l.map(function (x, i) {
      var p = x[1].last, t = p.mesures.slice().sort(function (a, b) { return b.valeur - a.valeur; }).slice(0, 3).map(function (m) { return $e(m.candidat) + ' ' + f1(m.valeur); }).join(' · ');
      return '<li><span class="ck2-n">' + (i + 1) + '</span><div><b>' + $e(x[0]) + '</b><span class="ck-meta">' + x[1].n90 + ' enquête' + (x[1].n90 > 1 ? 's' : '') + ' sur 90 j · ' + x[1].n + ' au total</span></div><div class="ck2-last"><span class="ck-meta">Dernière : ' + $e(p.terrain || fd(p.date)) + ' ' + p.date.slice(0, 4) + '</span><span>' + t + '</span></div></li>';
    }).join('') + '</ul></div>';
  }
  function method(av, excluded, c) {
    return '<details class="ck-det"><summary>Méthode de calcul, période retenue et limites</summary><ul>'
      + '<li><b>Période :</b> sondages dont la fin de terrain est comprise entre le ' + fd(addD(c.end, -S2.win)) + ' (exclu) et aujourd\'hui. ' + excluded + ' sondage(s) du même tour, plus anciens, sont exclus de la moyenne et conservés dans l\'<button type="button" class="ck-lk" data-act="ck" data-a="open" data-v="historique">historique</button>.</li>'
      + '<li><b>Comparabilité :</b> on ne moyenne que des sondages du <u>même tour</u> et testant <u>exactement la même liste de candidats</u>. Les autres hypothèses forment d\'autres moyennes (menu « Hypothèse »).</li>'
      + '<li><b>Moyenne simple :</b> moyenne arithmétique des valeurs publiées.</li>'
      + '<li><b>Moyenne pondérée :</b> chaque sondage pèse √(échantillon) × 0,5<sup>âge en jours / 14</sup> : un sondage plus gros compte plus, un sondage vieux de 14 jours compte moitié moins. ' + (av.miss ? av.miss + ' sondage(s) sans échantillon connu reçoivent l\'échantillon médian des autres (' + av.n + ' sondages au total).' : 'Tous les échantillons sont connus.') + '</li>'
      + '<li><b>Progression :</b> moyenne actuelle moins moyenne de la période précédente de même durée, même hypothèse.</li>'
      + '<li><b>Données :</b> sondages repris du tableau de Wikipédia (à vérifier auprès de l\'institut, lien dans chaque fiche) et saisies manuelles validées. La date de publication et la marge d\'erreur ne sont pas fournies par cette source : elles sont indiquées « non précisées ». Les moyennes n\'ont pas de marge d\'erreur propre : un écart de quelques points entre candidats peut ne pas être significatif.</li>'
      + '<li>Un sondage mesure une intention de vote à un instant donné ; ce n\'est pas une prévision du résultat.</li></ul></details>';
  }

  /* ---------- Historique, filtres, comparaison ---------- */
  function histFilter() {
    var f = S2, from = f.from, to = f.to; if (!from && f.per !== 'all') from = addD(H().today(), -(+f.per));
    return pool().filter(function (p) { return p.tour === S2.tour && (f.inst === 'all' || p.institut === f.inst) && (f.cand === 'all' || p.mesures.some(function (m) { return m.candidat === f.cand; })) && (!from || p.date >= from) && (!to || p.date <= to) && (f.hist === 'all' || skey(p) === f.hist); }).sort(function (a, b) { return b.date.localeCompare(a.date); });
  }
  function vHist() {
    CK.pts = []; var base = pool().filter(function (p) { return p.tour === S2.tour; }), list = histFilter(), insts = Object.keys(base.reduce(function (o, p) { o[p.institut] = 1; return o; }, {})).sort(), cands = Object.keys(base.reduce(function (o, p) { p.mesures.forEach(function (m) { o[m.candidat] = (o[m.candidat] || 0) + 1; }); return o; }, {})).sort();
    var cnt = {}; base.forEach(function (p) { var k = skey(p); cnt[k] = cnt[k] || { n: 0, p: p }; cnt[k].n++; if (p.date > cnt[k].p.date) cnt[k].p = p; });
    var hopts = [['all', 'Toutes les hypothèses']].concat(Object.keys(cnt).sort(function (a, b) { return cnt[b].n - cnt[a].n; }).slice(0, 40).map(function (k) { var p = cnt[k].p, nm = p.mesures.map(function (m) { return m.candidat; }); return [k, (S2.tour === 2 ? nm.join(' – ') : nm.length + ' candidats : ' + nm.slice(0, 4).join(', ') + '…') + ' (' + cnt[k].n + ')']; }));
    var filters = '<div class="ck-filters">' + sel('x-inst', 'Institut', [['all', 'Tous les instituts']].concat(insts.map(function (i) { return [i, i]; })), S2.inst) + sel('x-cand', 'Candidat', [['all', 'Tous les candidats']].concat(cands.map(function (i) { return [i, i]; })), S2.cand)
      + sel('x-per', 'Période', [['30', '30 jours'], ['90', '3 mois'], ['180', '6 mois'], ['365', '1 an'], ['all', 'Tout l\'historique']], S2.from ? 'custom' : S2.per) + sel('x-hist', 'Hypothèse', hopts, S2.hist)
      + '<label class="ck-f"><span>Du</span><input type="date" data-ck="x-from" value="' + $e(S2.from) + '"></label><label class="ck-f"><span>Au</span><input type="date" data-ck="x-to" value="' + $e(S2.to) + '"></label></div>';
    var withVals = list.filter(function (p) { return p.mesures.length; });
    var cn = S2.cand !== 'all' ? [S2.cand] : Object.keys(withVals.reduce(function (o, p) { p.mesures.forEach(function (m) { o[m.candidat] = (o[m.candidat] || 0) + 1; }); return o; }, {})).sort(function (a, b) { return 0; });
    var tot = {}; withVals.forEach(function (p) { p.mesures.forEach(function (m) { tot[m.candidat] = (tot[m.candidat] || 0) + m.valeur; }); });
    var order = Object.keys(tot).sort(function (a, b) { return tot[b] - tot[a]; }), shown = S2.cand !== 'all' ? [S2.cand] : order.slice(0, 6), pal = palette(order);
    var chart; var pts = withVals.slice().reverse();
    if (pts.length >= 2 && shown.length) {
      var series = shown.map(function (n) { return { name: n, color: pal[n], pts: pts.filter(function (p) { return p.mesures.some(function (m) { return m.candidat === n; }); }).map(function (p) { return { t: Date.parse(p.date + 'T00:00:00Z'), v: p.mesures.filter(function (m) { return m.candidat === n; })[0].valeur, date: p.date, inst: p.institut, ech: p.echantillon, src: p.source }; }) }; }).filter(function (s) { return s.pts.length; });
      chart = '<p class="ck-note">Chaque point est un sondage publié (pas une moyenne). ' + (S2.hist === 'all' ? 'Sans filtre d\'hypothèse, des hypothèses différentes peuvent coexister : choisis une hypothèse pour une courbe strictement comparable.' : '') + '</p>' + H().lineChart(series, Math.min.apply(null, series.map(function (s) { return s.pts[0].t; })), Math.max.apply(null, series.map(function (s) { return s.pts[s.pts.length - 1].t; }))) + '<div class="ck-chips">' + series.map(function (s) { return '<span class="ck-chip" style="--c:' + s.color + '"><i></i>' + $e(s.name) + '</span>'; }).join('') + '</div><div class="ck-read" id="ck-read" aria-live="polite">Touche ou survole un point pour lire le sondage.</div>';
    } else chart = H().empty('Moins de deux sondages avec ces filtres : élargis la période ou retire un filtre.');
    var shownList = list.slice(0, S2.more), cmp = compare();
    var rows = shownList.map(function (p) {
      var m = p.mesures.slice().sort(function (a, b) { return b.valeur - a.valeur; }), on = S2.cmp.indexOf(p.id) >= 0;
      return '<article class="ck-poll"><div class="ck-ph"><b>' + $e(p.institut) + (p.commanditaire ? ' / ' + $e(p.commanditaire) : '') + '</b>' + H().badge('Sondage') + (p.manuel ? '<span class="ck-b ck-b-nv">Saisi manuellement</span>' : '') + '</div>' + pollMeta(p)
        + '<p>' + m.slice(0, 5).map(function (x) { var mg = margin(p, x.valeur); return $e(x.candidat) + ' <b>' + f1(x.valeur) + ' %</b>' + (mg != null && x === m[0] ? ' <small title="Marge théorique calculée (échantillon aléatoire) : indicative, non publiée par l\'institut">±' + f1(mg) + ' pt (théorique)</small>' : ''); }).join(' · ') + (m.length > 5 ? ' · <small>+ ' + (m.length - 5) + ' autres</small>' : '') + '</p>'
        + '<div class="ck-ph">' + H().link(p.source) + '<span class="ck2-act"><label class="ck2-cmp"><input type="checkbox" data-ck2="cmp" data-id="' + $e(p.id) + '"' + (on ? ' checked' : '') + '> Comparer</label>' + (p.manuel && A().S.canWrite ? '<button type="button" class="ck-lk" data-act="ck" data-a="x-del" data-v="' + $e(p.id) + '">Supprimer</button>' : '') + '</span></div></article>';
    }).join('');
    var imp = A().S.canWrite ? '<button type="button" class="ck-chip" data-act="ck" data-a="open" data-v="import">+ Saisir un sondage manuellement</button>' : '';
    return '<div class="ck ck-detail">' + head2('historique', 'Historique des sondages', 'Tous les sondages conservés, y compris ceux trop anciens pour la moyenne. ' + list.length + ' sondage' + (list.length > 1 ? 's' : '') + ' correspondent aux filtres.') + chips([[1, '1er tour'], [2, '2nd tour']], S2.tour, 'x-tour') + filters
      + '<div class="ck-panel"><h3 class="ck-h3">Tendances sur la période</h3>' + chart + '</div>' + cmp + '<div class="ck-chips">' + imp + '</div>' + '<div class="ck-list">' + (rows || H().empty('Aucun sondage ne correspond aux filtres.')) + '</div>'
      + (list.length > S2.more ? '<button type="button" class="ck-chip" data-act="ck" data-a="x-more">Afficher plus (' + (list.length - S2.more) + ')</button>' : '') + '</div>';
  }
  function compare() {
    var ps = S2.cmp.map(function (id) { return pool().filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
    if (ps.length < 2) return S2.cmp.length ? '<p class="ck-note">Coche au moins un deuxième sondage pour lancer la comparaison.</p>' : '';
    var names = {}; ps.forEach(function (p) { p.mesures.forEach(function (m) { names[m.candidat] = 1; }); });
    var same = ps.every(function (p) { return p.tour === ps[0].tour && skey(p) === skey(ps[0]); });
    var l = Object.keys(names).sort(function (a, b) { var g = function (n) { return Math.max.apply(null, ps.map(function (p) { var m = p.mesures.filter(function (x) { return x.candidat === n; })[0]; return m ? m.valeur : -1; })); }; return g(b) - g(a); });
    var first = ps[0], last = ps[ps.length - 1];
    return '<div class="ck-panel"><div class="ck-ph"><h3 class="ck-h3">Comparaison de ' + ps.length + ' sondages</h3><button type="button" class="ck-lk" data-act="ck" data-a="x-cmpclear">Vider</button></div>' + (same ? '' : '<p class="ck2-warn">Ces sondages ne testent pas les mêmes candidats (ou pas le même tour) : l\'écart est calculé seulement quand le candidat figure dans les deux.</p>')
      + '<div class="ck2-tbl"><table><thead><tr><th>Candidat</th>' + ps.map(function (p) { return '<th>' + $e(p.institut) + '<small>' + $e(p.terrain || fd(p.date)) + ' ' + p.date.slice(0, 4) + '</small></th>'; }).join('') + '<th>Écart<small>dernier − premier</small></th></tr></thead><tbody>' + l.map(function (n) {
        var vs = ps.map(function (p) { var m = p.mesures.filter(function (x) { return x.candidat === n; })[0]; return m ? m.valeur : null; }), a = vs[0], b = vs[vs.length - 1], d = a != null && b != null ? b - a : null;
        return '<tr><th>' + $e(n) + '</th>' + vs.map(function (v) { return '<td>' + (v == null ? '<span class="ck2-na">non testé</span>' : f1(v) + ' %') + '</td>'; }).join('') + '<td class="' + (d == null ? '' : d > 0 ? 'up' : d < 0 ? 'dn' : '') + '">' + (d == null ? '—' : fs(d) + ' pt') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="ck-note">Triés du plus ancien au plus récent par ordre de sélection. Écart = dernier sondage coché moins le premier coché.</p></div>';
  }

  /* ---------- Import manuel ---------- */
  function vImport() {
    var d = S2.draft, ok = A().S.canWrite;
    if (!ok) return '<div class="ck ck-detail">' + head2('historique', 'Saisir un sondage', '') + H().empty('Seuls les membres de l\'équipe avec droit d\'écriture peuvent saisir un sondage.') + '</div>';
    var fld = function (id, label, type, ph, extra) { return '<label class="ck-f"><span>' + label + '</span><input id="x-' + id + '" data-ck2d="' + id + '" type="' + type + '" value="' + $e(d[id] || '') + '" placeholder="' + $e(ph || '') + '" ' + (extra || '') + '></label>'; };
    return '<div class="ck ck-detail">' + head2('historique', 'Saisir un sondage manuellement', 'À utiliser quand le robot n\'a pas (encore) lu un sondage publié. Chaque saisie exige un lien vers la source et reste étiquetée « saisi manuellement ».')
      + '<div class="ck-panel"><div class="ck-filters">' + fld('inst', 'Institut', 'text', 'Ifop, Elabe…') + fld('comm', 'Commanditaire (facultatif)', 'text', 'LCI, Le Figaro…') + fld('date', 'Fin du terrain', 'date', '') + fld('echant', 'Échantillon (facultatif)', 'number', '1500', 'min="100" max="20000"') + '</div>'
      + '<div class="ck-filters">' + sel('x-dtour', 'Tour', [['1', '1er tour'], ['2', '2nd tour']], d.tour || '1') + fld('url', 'Lien vers la source (obligatoire)', 'url', 'https://…') + fld('terrain', 'Dates de terrain (texte, facultatif)', 'text', '14-16 décembre 2026') + '</div>'
      + '<label class="ck-f"><span>Intentions de vote — une ligne par candidat : « Nom valeur », ex. « Le Pen 31,5 »</span><textarea id="x-lines" data-ck2d="lines" rows="9" placeholder="Le Pen 31,5&#10;Mélenchon 19&#10;Lisnard 17">' + $e(d.lines || '') + '</textarea></label>'
      + (d.err ? '<p class="ck2-warn" role="alert">' + $e(d.err) + '</p>' : '') + '<div class="ck-chips"><button type="button" class="ck-chip" aria-pressed="true" data-act="ck" data-a="x-save">Valider et enregistrer</button><button type="button" class="ck-chip" data-act="ck" data-a="open" data-v="historique">Annuler</button></div>'
      + '<p class="ck-note">Contrôles : somme des valeurs ≤ 105 %, chaque valeur entre 0 et 100, deux candidats exactement au 2nd tour, doublon refusé. Les noms de candidats doivent être écrits comme dans les autres sondages pour entrer dans la moyenne de la même hypothèse.</p></div></div>';
  }
  function saveImport() {
    var d = S2.draft, err = '', lines = String(d.lines || '').split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean), ms = [], seen = {};
    lines.forEach(function (l) { var m = /^(.+?)\s*[:=]?\s+(\d{1,3}(?:[,.]\d{1,2})?)\s*%?$/.exec(l); if (!m) { err = err || 'Ligne illisible : « ' + l + ' ». Format attendu : « Nom valeur ».'; return; } var n = m[1].trim(); if (parseFloat(m[2].replace(',', '.')) > 100) { err = err || 'Valeur supérieure à 100 % : ' + l; return; } if (seen[n.toLowerCase()]) { err = err || 'Candidat en double : ' + n; return; } seen[n.toLowerCase()] = 1; ms.push({ candidat: n, valeur: parseFloat(m[2].replace(',', '.')) }); });
    var tour = +(d.tour || 1), inst = String(d.inst || '').trim(), url = String(d.url || '').trim();
    if (!err && (!inst || inst.length > 40)) err = 'Indique l\'institut (40 caractères maximum).';
    if (!err && !/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) err = 'Indique la date de fin de terrain.';
    if (!err && d.date > H().today()) err = 'La date de terrain ne peut pas être dans le futur.';
    if (!err && !/^https?:\/\/[^\s]+\.[^\s]+/.test(url)) err = 'Le lien vers la source est obligatoire (https://…).';
    if (!err && ms.length < 2) err = 'Saisis au moins deux candidats.';
    if (!err && tour === 2 && ms.length !== 2) err = 'Un sondage de 2nd tour compte exactement deux candidats.';
    var sum = ms.reduce(function (a, m) { return a + m.valeur; }, 0);
    if (!err && sum > 105) err = 'La somme des valeurs (' + f1(sum) + ' %) dépasse 105 % : vérifie la saisie.';
    if (!err && tour === 2 && (sum < 94 || sum > 106)) err = 'Au 2nd tour la somme doit être proche de 100 % (ici ' + f1(sum) + ' %).';
    var ech = parseInt(d.echant, 10);
    var id = 'manuel-' + tour + '-' + d.date + '-' + inst.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + ms.map(function (m) { return m.candidat + m.valeur; }).join('').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 40);
    var dup = pool().filter(function (p) { return p.institut.toLowerCase() === inst.toLowerCase() && p.date === d.date && p.tour === tour && p.mesures.length === ms.length && p.mesures.every(function (m) { return ms.some(function (x) { return x.candidat.toLowerCase() === m.candidat.toLowerCase() && x.valeur === m.valeur; }); }); })[0];
    if (!err && dup) err = 'Ce sondage existe déjà (institut, date et valeurs identiques).';
    if (err) { d.err = err; return; }
    var p = { id: id, institut: inst, commanditaire: String(d.comm || '').trim(), date: d.date, terrain: String(d.terrain || '').trim(), publie: null, echantillon: ech >= 100 && ech <= 20000 ? ech : null, scenario: '', tour: tour, mesures: ms, type: 'sondage', manuel: true, ajoutePar: (A().S.me && A().S.me.name) || '', source: { nom: 'Saisie manuelle de ' + ((A().S.me && A().S.me.name) || 'l\'équipe') + ' — source indiquée', url: url } };
    var cur = (A().S.extra && A().S.extra['sondages-manuels'] && A().S.extra['sondages-manuels'].items) || [];
    d.err = ''; d.busy = true;
    Promise.resolve(A().put('reglages', 'sondages-manuels', { items: cur.concat([p]) })).then(function () { S2.draft = { tour: '1' }; CK.mod = 'historique'; S2.tour = tour; A().render(true); }).catch(function () { d.err = 'Enregistrement impossible : réessaie dans un instant.'; A().render(true); });
  }

  /* ---------- Carte 2022 ---------- */
  var T = { t1: '2022-t1', t2: '2022-t2' };
  function leader(d) { return d.candidats.slice().sort(function (a, b) { return b.voix - a.voix; })[0]; }
  function colorOf(n) { return C22[n] || '#8a90b8'; }
  function nat(a) { var t = { ins: 0, vot: 0, abs: 0, bl: 0, nu: 0, exp: 0, ok: true }; Object.keys(a.deps).forEach(function (k) { var d = a.deps[k]; t.exp += d.exprimes; ['inscrits:ins', 'votants:vot', 'abstentions:abs', 'blancs:bl', 'nuls:nu'].forEach(function (s) { var p = s.split(':'); if (d[p[0]] == null) t.ok = false; else t[p[1]] += d[p[0]]; }); }); return t; }
  function mapSvg(a, id) {
    var geo = CK.geo; if (!geo) return CK.geoStatus === 'loading' ? '<div class="ck-empty"><span>Chargement du fond de carte…</span></div>' : H().empty('Fond de carte indisponible.');
    var other = a === CK.auto.departements[T.t2] && CK.auto.departements[T.t1];
    return '<svg class="ck-map ck2-map" viewBox="' + $e(geo.viewBox) + '" role="group" aria-label="Carte des départements — ' + id + '">' + geo.deps.map(function (g) {
      var d = a.deps[g.code]; if (!d) return '<path d="' + g.d + '" class="ck-dp none"><title>' + $e(g.nom + ' : indisponible') + '</title></path>';
      var l = leader(d), chg = other && other.deps[g.code] && leader(other.deps[g.code]).nom !== l.nom;
      return '<path d="' + g.d + '" class="ck-dp' + (S2.dep === g.code ? ' on' : '') + (chg ? ' chg' : '') + '" fill="' + colorOf(l.nom) + '" tabindex="0" role="button" aria-label="' + $e(g.nom + ', en tête : ' + l.nom + ' ' + pc(l.voix / d.exprimes * 100)) + '" data-d2="' + $e(g.code) + '" data-r2="' + id + '"></path>';
    }).join('') + '</svg>';
  }
  function legend(a) {
    var c = {}; Object.keys(a.deps).forEach(function (k) { var n = leader(a.deps[k]).nom; c[n] = (c[n] || 0) + 1; });
    return '<div class="ck-chips">' + Object.keys(c).sort(function (x, y) { return c[y] - c[x]; }).map(function (n) { return '<span class="ck-chip" style="--c:' + colorOf(n) + '"><i></i>' + $e(n) + ' · ' + c[n] + ' dép.</span>'; }).join('') + '</div>';
  }
  function natPanel(a, title) {
    var t = nat(a), cands = Object.keys(a.national.pct).sort(function (x, y) { return a.national.pct[y] - a.national.pct[x]; }), mx = a.national.pct[cands[0]] * 1.05;
    return '<div class="ck-panel"><div class="ck-ph"><h3 class="ck-h3">Résultats nationaux — ' + title + '</h3>' + H().badge('Résultat officiel') + '</div>' + (t.ok && t.ins ? '<p class="ck-meta">Participation ' + pc(t.vot / t.ins * 100) + ' · abstention ' + pc(t.abs / t.ins * 100) + ' · blancs ' + pc(t.bl / t.ins * 100) + ' · nuls ' + pc(t.nu / t.ins * 100) + ' des inscrits (' + nb(t.ins) + ') — calculés en additionnant tous les départements, outre-mer et étranger compris.</p>' : '') + candRows(cands.map(function (n) { return { nom: n, voix: a.national.voix[n], p: a.national.pct[n] }; }), mx) + '</div>';
  }
  function candRows(list, mx) { return '<div class="ck-bars">' + list.map(function (c) { return '<div class="ck-bar"><span class="ck-bl">' + $e(c.nom) + '</span><span class="ck-bt"><i style="width:' + Math.max(1, c.p / mx * 100).toFixed(1) + '%;background:' + colorOf(c.nom) + '"></i></span><b>' + pc(c.p) + ' <small>' + nb(c.voix) + ' voix</small></b></div>'; }).join('') + '</div>'; }
  function depDetail(code) {
    var out = '', ks = S2.c22 === 'cmp' ? [T.t1, T.t2] : [S2.c22 === 't1' ? T.t1 : T.t2];
    if (!code) return '<p class="ck-note">Clique (ou touche) un département pour voir ses résultats détaillés : candidats, voix, pourcentages et participation.</p>';
    ks.forEach(function (k) {
      var a = CK.auto.departements[k], d = a && a.deps[code]; if (!d) { out += '<p class="ck-note">' + k + ' : indisponible pour ce département.</p>'; return; }
      var cs = d.candidats.slice().sort(function (x, y) { return y.voix - x.voix; }).map(function (c) { return { nom: c.nom, voix: c.voix, p: c.voix / d.exprimes * 100 }; });
      var pr = d.inscrits ? (d.votants != null ? 'Participation <b>' + pc(d.votants / d.inscrits * 100) + '</b> · ' : '') + (d.abstentions != null ? 'abstention ' + pc(d.abstentions / d.inscrits * 100) + ' · ' : '') + (d.blancs != null ? 'blancs ' + pc(d.blancs / d.inscrits * 100) + ' · ' : '') + (d.nuls != null ? 'nuls ' + pc(d.nuls / d.inscrits * 100) + ' · ' : '') + nb(d.inscrits) + ' inscrits, ' + nb(d.exprimes) + ' exprimés' : 'Participation non disponible';
      out += '<div class="ck2-round"><h4>' + (k === T.t1 ? '1er tour (10 avril 2022)' : '2nd tour (24 avril 2022)') + '</h4><p class="ck-meta">' + pr + '</p>' + candRows(cs, cs[0].p * 1.05) + '</div>';
    });
    var nm = (CK.geo && CK.geo.deps.filter(function (g) { return g.code === code; })[0] || {}).nom || (CK.auto.departements[T.t2].deps[code] || {}).nom || code;
    return '<h3 class="ck-h3">' + $e(code + ' · ' + nm) + '</h3>' + out;
  }
  function vCarte() {
    CK.load(); if (CK.loadGeo) CK.loadGeo(); var d1 = CK.auto && CK.auto.departements[T.t1], d2 = CK.auto && CK.auto.departements[T.t2];
    var h = head2('carte', 'Carte de la présidentielle 2022', '<b class="ck2-hist">Résultats historiques 2022 — ce ne sont ni des sondages ni des estimations pour 2027.</b> Données officielles du ministère de l\'Intérieur, contrôlées contre les résultats nationaux.');
    if (!d1 || !d2) return '<div class="ck ck-detail">' + h + H().empty('Les résultats départementaux 2022 n\'ont pas encore été publiés par le robot ou n\'ont pas passé le contrôle. Aucune valeur n\'est affichée tant qu\'elle n\'est pas vérifiée.') + '</div>';
    var mode = S2.c22, one = mode === 't1' ? d1 : d2, maps;
    if (mode === 'cmp') maps = '<div class="ck2-duo"><figure><figcaption>1er tour</figcaption>' + mapSvg(d1, 't1') + legend(d1) + '</figure><figure><figcaption>2nd tour</figcaption>' + mapSvg(d2, 't2') + legend(d2) + '</figure></div><p class="ck-note">Sur la carte du 2nd tour, les départements au contour pointillé sont ceux où le candidat en tête n\'est pas le même qu\'au 1er tour (<b>' + chgCount(d1, d2) + '</b> sur ' + Object.keys(d2.deps).length + '). Survole ou touche un département pour comparer ses deux tours.</p>';
    else maps = mapSvg(one, mode) + legend(one);
    var nats = mode === 'cmp' ? '<div class="ck2-duo">' + natPanel(d1, '1er tour') + natPanel(d2, '2nd tour') + '</div>' : natPanel(one, mode === 't1' ? '1er tour' : '2nd tour');
    var codes = Object.keys(d2.deps).filter(function (c) { return OM[c]; });
    var om = '<div class="ck-chips">' + codes.map(function (c) { var d = (mode === 't1' ? d1 : d2).deps[c], l = d && leader(d); return '<button type="button" class="ck-chip" style="--c:' + (l ? colorOf(l.nom) : '#888') + '" aria-pressed="' + (S2.dep === c) + '" data-act="ck" data-a="x-dep" data-v="' + c + '"><i></i>' + $e(OM[c]) + '</button>'; }).join('') + '</div>';
    return '<div class="ck ck-detail ck2-c22">' + h + chips([['t1', '1er tour'], ['t2', '2nd tour'], ['cmp', 'Comparer les deux tours']], mode, 'x-c22')
      + '<div class="ck-panel ck-mapwrap ck2-hbox"><div class="ck-ph"><span class="ck2-tag">Historique 2022</span>' + H().badge('Résultat officiel') + '</div>' + maps + '<p class="ck-note">Métropole sur la carte ; outre-mer et étranger ci-dessous.</p>' + om + '<div class="ck2-det" id="ck2-det" aria-live="polite">' + depDetail(S2.dep) + '</div></div>' + nats
      + '<p class="ck-note">Sources : ' + H().link(d2.source) + ' · fond de carte : ' + H().link(CK.geo && CK.geo.source) + '</p></div>';
  }
  function chgCount(a, b) { return Object.keys(b.deps).filter(function (k) { return a.deps[k] && leader(a.deps[k]).nom !== leader(b.deps[k]).nom; }).length; }
  // survol / clic
  var tip = null;
  function showTip(e, el) {
    var code = el.dataset.d2, ks = S2.c22 === 'cmp' ? [T.t1, T.t2] : [S2.c22 === 't1' ? T.t1 : T.t2]; if (el.dataset.r2 && S2.c22 === 'cmp') ks = [T.t1, T.t2];
    var nm = (CK.geo.deps.filter(function (g) { return g.code === code; })[0] || {}).nom || code, lines = ks.map(function (k) { var d = CK.auto.departements[k].deps[code]; if (!d) return ''; var l = leader(d); return '<span><i style="background:' + colorOf(l.nom) + '"></i>' + (ks.length > 1 ? (k === T.t1 ? '1er tour : ' : '2nd tour : ') : 'En tête : ') + '<b>' + $e(l.nom) + '</b> ' + pc(l.voix / d.exprimes * 100) + '</span>'; }).join('');
    if (!tip) { tip = document.createElement('div'); tip.id = 'ck2-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.innerHTML = '<b>' + $e(code + ' · ' + nm) + '</b>' + lines; tip.style.display = 'flex';
    var w = tip.offsetWidth, hh = tip.offsetHeight, x = Math.min(innerWidth - w - 8, Math.max(8, e.clientX + 14)), y = e.clientY + 18 + hh > innerHeight ? e.clientY - hh - 12 : e.clientY + 18; tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { if (tip) tip.style.display = 'none'; }
  function pick(code) { S2.dep = code; var box = document.getElementById('ck2-det'); if (box) box.innerHTML = depDetail(code); document.querySelectorAll('.ck2-map .ck-dp.on').forEach(function (x) { x.classList.remove('on'); }); document.querySelectorAll('.ck2-map [data-d2="' + code + '"]').forEach(function (x) { x.classList.add('on'); }); document.querySelectorAll('[data-a="x-dep"]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === code); }); }
  document.addEventListener('mousemove', function (e) { var el = e.target.closest && e.target.closest('[data-d2]'); if (el && CK.auto) showTip(e, el); else hideTip(); });
  document.addEventListener('mouseleave', hideTip, true);
  document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-d2]'); if (!el) { return; } pick(el.dataset.d2); if (e.pointerType === 'touch' || !matchMedia('(hover:hover)').matches) showTip(e, el); var d = document.getElementById('ck2-det'); if (d && !matchMedia('(min-width: 900px)').matches) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.d2) { e.preventDefault(); pick(e.target.dataset.d2); } });
  document.addEventListener('scroll', hideTip, { passive: true });

  /* ---------- événements ---------- */
  document.addEventListener('change', function (e) { var t = e.target; if (t.dataset && t.dataset.ck2 === 'cmp') { var i = S2.cmp.indexOf(t.dataset.id); if (t.checked) { if (i < 0) { if (S2.cmp.length >= 4) { t.checked = false; return; } S2.cmp.push(t.dataset.id); } } else if (i >= 0) S2.cmp.splice(i, 1); A().render(true); } });
  document.addEventListener('input', function (e) { var t = e.target; if (t.dataset && t.dataset.ck2d) S2.draft[t.dataset.ck2d] = t.value; });
  CK.h2 = {
    has: function (m) { return !!MODS[m]; },
    render: function (m) { try { return m === 'historique' ? vHist() : m === 'carte' ? vCarte() : m === 'import' ? vImport() : vMoyenne(); } catch (e) { console.error(e); return '<div class="ck ck-detail">' + H().empty('Erreur d\'affichage : ' + $e(e.message)) + '</div>'; } },
    act: function (a, b) {
      var v = b.dataset.v; hideTip();
      if (a === 'x-tour') { S2.tour = +v; S2.key = ''; S2.sel = null; S2.hist = 'all'; S2.inst = 'all'; S2.cand = 'all'; S2.cmp = []; }
      else if (a === 'x-meth') S2.meth = v; else if (a === 'x-more') S2.more += 40; else if (a === 'x-cmpclear') S2.cmp = [];
      else if (a === 'x-cs') { var cur = S2.sel ? S2.sel.slice() : null; if (!cur) { cur = Array.prototype.filter.call(document.querySelectorAll('[data-a="x-cs"]'), function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.dataset.v; }); } var i = cur.indexOf(v); if (i >= 0) cur.splice(i, 1); else cur.push(v); S2.sel = cur; }
      else if (a === 'x-c22') { S2.c22 = v; } else if (a === 'x-dep') { S2.dep = v; }
      else if (a === 'x-save') { saveImport(); }
      else if (a === 'x-del') { var items = ((A().S.extra['sondages-manuels'] || {}).items || []).filter(function (p) { return p.id !== v; }); A().put('reglages', 'sondages-manuels', { items: items }); }
    },
    chg: function (t) {
      var k = t.dataset.ck, v = t.value;
      if (k === 'x-win') { S2.win = +v; S2.key = ''; } else if (k === 'x-key') S2.key = v; else if (k === 'x-inst') S2.inst = v; else if (k === 'x-cand') S2.cand = v; else if (k === 'x-hist') S2.hist = v;
      else if (k === 'x-per') { S2.per = v; S2.from = ''; S2.to = ''; } else if (k === 'x-from') S2.from = v; else if (k === 'x-to') S2.to = v; else if (k === 'x-dtour') S2.draft.tour = v;
      S2.more = 40;
    },
    home: function () {
      var end = H().today(), sc = scenarios(1, 45, end); if (!sc.length) return null; var s = sc[0], rows = s.av.rows.slice().sort(function (a, b) { return b.pond - a.pond; });
      return { n: s.av.n, nInst: s.av.nInst, top: rows.slice(0, 3).map(function (r) { return r.nom + ' ' + f1(r.pond) + ' %'; }), total: pool().length };
    }
  };
  var css = '.ck2-tabs{display:flex;gap:6px;padding:4px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid var(--k-l);align-self:flex-start;flex-wrap:wrap}.ck2-tabs button{min-height:38px;padding:0 16px;border-radius:99px;border:0;background:transparent;color:var(--k-fg);font:600 .88rem var(--font-body);cursor:pointer}.ck2-tabs button[aria-selected="true"]{background:linear-gradient(95deg,#f1a257,#f6d77d);color:#1e1b90}'
    + '.ck2-warn{color:#ffd28a;font-size:.84rem;margin:4px 0}.ck2-hist{color:var(--k-g)}.ck2-tag{font:800 .68rem var(--font-body);letter-spacing:.14em;text-transform:uppercase;padding:4px 10px;border-radius:99px;border:1px solid var(--k-g);color:var(--k-g)}.ck2-hbox{border-color:rgba(241,162,87,.45);box-shadow:inset 0 0 0 1px rgba(241,162,87,.12)}'
    + '.ck2-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.ck2-stat{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-radius:14px;background:var(--k-s);border:1px solid var(--k-l);min-width:0}.ck2-stat b{font:800 1.7rem/1.1 var(--font-display);background:linear-gradient(120deg,#fff,#f1a257);-webkit-background-clip:text;background-clip:text;color:transparent}.ck2-stat span{font-size:.82rem;color:var(--k-fg)}.ck2-stat small{font-size:.74rem;color:var(--k-m)}'
    + '.ck2-rank,.ck2-inst{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.ck2-rank li{display:grid;grid-template-columns:26px minmax(110px,1.1fr) 1.6fr 64px 84px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--k-l)}.ck2-rank li:last-child{border:0}.ck2-n{font:800 .95rem var(--font-display);color:var(--k-g)}.ck2-nm{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0;overflow-wrap:anywhere}.ck2-nm i{width:10px;height:10px;border-radius:50%;flex:none}.ck2-bar{height:12px;border-radius:8px;background:rgba(255,255,255,.08);overflow:hidden}.ck2-bar i{display:block;height:100%;border-radius:8px;animation:ckgrow .9s ease both}.ck2-v{font:800 1.05rem var(--font-display);text-align:right}.ck2-t{font:700 .8rem var(--font-body);text-align:right;white-space:nowrap}.ck2-t.up{color:#6fe3a4}.ck2-t.dn{color:#ff8f8f}.ck2-t.eq,.ck2-t.nd{color:var(--k-m)}.ck2-r{grid-column:2/-1;color:var(--k-m);font-size:.74rem}'
    + '@media (max-width:560px){.ck2-rank li{grid-template-columns:22px 1fr 58px 74px}.ck2-bar{grid-column:2/-1;grid-row:2}.ck2-r{grid-column:2/-1;grid-row:3}}'
    + '.ck2-inst li{display:grid;grid-template-columns:26px 1fr 1.4fr;gap:10px;padding:10px 0;border-bottom:1px solid var(--k-l);align-items:start}.ck2-inst li:last-child{border:0}.ck2-inst li>div{display:flex;flex-direction:column;gap:3px;min-width:0}.ck2-last span:last-child{font-size:.86rem}@media (max-width:560px){.ck2-inst li{grid-template-columns:22px 1fr}.ck2-last{grid-column:2}}'
    + '.ck-list{display:flex;flex-direction:column;gap:10px}.ck2-act{display:flex;gap:12px;align-items:center}.ck2-cmp{display:inline-flex;gap:6px;align-items:center;font-size:.84rem;cursor:pointer;min-height:36px}.ck2-cmp input{width:18px;height:18px;accent-color:#f1a257}'
    + '.ck2-tbl{overflow-x:auto}.ck2-tbl table{border-collapse:collapse;width:100%;font-size:.86rem}.ck2-tbl th,.ck2-tbl td{padding:8px 10px;border-bottom:1px solid var(--k-l);text-align:right;white-space:nowrap}.ck2-tbl th:first-child{text-align:left;position:sticky;left:0;background:#1e1b90}.ck2-tbl small{display:block;font-weight:400;color:var(--k-m)}.ck2-tbl .up{color:#6fe3a4;font-weight:700}.ck2-tbl .dn{color:#ff8f8f;font-weight:700}.ck2-na{color:var(--k-m);font-style:italic}'
    + '.ck-f textarea{border-radius:10px;border:1px solid var(--k-l);background:rgba(255,255,255,.08);color:var(--k-fg);padding:10px;font:inherit;font-size:.92rem;min-width:0;color-scheme:dark;resize:vertical}'
    + '.ck2-duo{display:grid;grid-template-columns:1fr;gap:14px}@media (min-width:900px){.ck2-duo{grid-template-columns:1fr 1fr}}.ck2-duo figure{margin:0;display:flex;flex-direction:column;gap:8px;min-width:0}.ck2-duo figcaption{font:700 .9rem var(--font-display)}.ck2-map{max-height:62vh}.ck2-map .ck-dp.chg{stroke:#fff;stroke-dasharray:5 3;stroke-width:1.8}'
    + '.ck2-det{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:14px;background:rgba(255,255,255,.06)}.ck2-round h4{margin:8px 0 2px;font:700 .95rem var(--font-display);color:var(--k-g)}.ck-bar b small{font-weight:400;color:var(--k-m);margin-left:4px}.ck-bar{grid-template-columns:minmax(80px,140px) 1fr auto}@media (max-width:480px){.ck-bar{grid-template-columns:1fr auto}.ck-bar .ck-bt{grid-column:1/-1;grid-row:2}}'
    + '#ck2-tip{position:fixed;z-index:200;display:none;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:#17157a;color:#fff;border:1px solid #f1a257;box-shadow:0 12px 30px rgba(0,0,0,.45);font-size:.84rem;pointer-events:none;max-width:260px}#ck2-tip i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}'
    + '.ck-dp:focus-visible{outline:none;stroke:#f6d77d;stroke-width:3}';
  var st = document.createElement('style'); st.id = 'ck2-css'; st.textContent = css; document.head.appendChild(st);
})();
