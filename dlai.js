/* DL AI — assistant 100 % gratuit, sans aucun service d'IA externe.
   Principe : moteur de recherche local (type BM25) sur les contenus déjà présents dans l'application
   (actualités, archives, fiches documentaires, repères institutionnels). Il ne génère aucun texte libre :
   il restitue des extraits tels quels, avec leur source, leur date et leur lien. Aucune donnée n'est envoyée à l'extérieur.
   Historique : un document « dlai-<prénom> » par utilisateur dans les réglages (+ copie locale). */
(function () {
  var A = function () { return window.CKAPI || {}; };
  var $e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var okUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  var today = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); };
  var daysTo = function (iso) { return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(today() + 'T00:00:00Z')) / 864e5); };
  var fd = function (iso) { if (!iso) return ''; var d = new Date(String(iso).length <= 10 ? iso + 'T12:00:00' : iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); };
  var fold = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' '); };
  var STOP = 'a au aux avec ce ces cet cette ceux dans de des du elle en et est il ils je la le les leur lui ma mais me mes moi mon ne ni nos notre nous on ou par pas pour qu que quel quelle quelles quels qui sa se ses si son sont sur ta te tes toi ton tu un une vos votre vous y ete etre avoir fait faire peut peux dit dire sais savoir sait quoi comment pourquoi quand combien donne donner moi parle parler propos sujet question reponds repondre cherche chercher trouve trouver retrouve retrouver plus tres tout tous toute toutes aussi comme entre sans sous vers chez alors donc car'.split(' ');
  var ALIAS = { dl: 'lisnard', david: '', presidentiel: 'presidentielle', presidentielles: 'presidentielle', elysee: 'presidentielle' };
  function toks(s) { return fold(s).split(/[^a-z0-9]+/).filter(Boolean).map(function (w) { if (ALIAS[w] !== undefined) return ALIAS[w]; return w.length > 4 ? w.replace(/(s|x)$/, '') : w; }).filter(function (w) { return w && w.length > 1 && STOP.indexOf(w) < 0; }); }
  /* ---------- repères institutionnels (faits vérifiables, sourcés) ---------- */
  var CC = ['Conseil constitutionnel', 'https://www.conseil-constitutionnel.fr'], AN = ['Assemblée nationale', 'https://www.assemblee-nationale.fr'], SN = ['Sénat', 'https://www.senat.fr'], LF = ['Légifrance (Constitution)', 'https://www.legifrance.gouv.fr'], VP = ['Vie publique', 'https://www.vie-publique.fr'];
  var SP = ['service-public.gouv.fr', 'https://www.service-public.gouv.fr/particuliers/actualites/A15053'];
  var KB = [
    ['Dates de la présidentielle 2027', (window.DL_ELECTIONS ? window.DL_ELECTIONS.resume() : '') + ' Antilles et Guyane votent le samedi précédent (10 et 24 avril) ; les autres territoires ultramarins et les Français de l\'étranger suivent un calendrier propre fixé par décret.', ['LCP — annonce de l\'Élysée du 23 décembre 2026', ''], '2026-12-23'],
    ['Constitution de 1958', 'La Constitution de la Ve République a été approuvée par référendum le 28 septembre 1958 et promulguée le 4 octobre 1958.', CC],
    ['Élection du président au suffrage universel', 'La première élection présidentielle au suffrage universel direct sous la Ve République a eu lieu en 1965 : Charles de Gaulle l\'a emportée au second tour face à François Mitterrand.', CC],
    ['Quinquennat', 'Le quinquennat a été approuvé par référendum le 24 septembre 2000 ; il s\'applique depuis l\'élection présidentielle de 2002.', CC],
    ['Limite de mandats', 'Depuis la révision constitutionnelle de 2008, nul ne peut exercer plus de deux mandats présidentiels consécutifs (article 6 de la Constitution).', LF],
    ['Parrainages', 'Pour se présenter à l\'élection présidentielle, il faut recueillir 500 présentations d\'élus issues d\'au moins 30 départements ou collectivités d\'outre-mer. Le Conseil constitutionnel publie la liste des présentations.', CC],
    ['Déroulement du scrutin', 'Si aucun candidat n\'obtient la majorité absolue des suffrages exprimés au premier tour, un second tour oppose les deux candidats arrivés en tête (article 7 de la Constitution).', LF],
    ['Présidentielle 2022', 'En 2022, douze candidats se sont présentés au premier tour, le 10 avril. Emmanuel Macron a été réélu au second tour, le 24 avril 2022, avec 58,55 % des suffrages exprimés face à Marine Le Pen (41,45 %).', CC],
    ['Présidentielle 2017', 'L\'élection présidentielle de 2017 a compté onze candidats au premier tour. Emmanuel Macron, 39 ans, est le plus jeune président de la Ve République.', CC],
    ['Présidentielle 2002', 'En 2002, Jean-Marie Le Pen s\'est qualifié pour le second tour face à Jacques Chirac, Lionel Jospin étant éliminé au premier tour.', CC],
    ['Rôle du président', 'Le président de la République préside le Conseil des ministres (article 9) et nomme le Premier ministre (article 8).', LF],
    ['Assemblée nationale', 'L\'Assemblée nationale compte 577 députés, élus au suffrage universel direct. Elle siège au Palais Bourbon, à Paris.', AN],
    ['Sénat', 'Le Sénat compte 348 sénateurs, élus au suffrage universel indirect ; il est renouvelé par moitié tous les trois ans (mandat de six ans). Il siège au palais du Luxembourg, à Paris.', SN],
    ['Conseil constitutionnel', 'Le Conseil constitutionnel siège au Palais-Royal, à Paris. Il veille à la régularité de l\'élection présidentielle et en proclame les résultats.', CC],
    ['Matignon', 'L\'hôtel de Matignon est la résidence officielle et le lieu de travail du Premier ministre.', ['Gouvernement', 'https://www.gouvernement.fr']],
    ['Cohabitation', 'La première cohabitation sous la Ve République a duré de 1986 à 1988 : François Mitterrand était président et Jacques Chirac Premier ministre.', AN],
    ['Devise de la République', 'La devise « Liberté, Égalité, Fraternité » est inscrite dans la Constitution de 1958 (article 2).', LF],
    ['Droit de vote', 'La majorité électorale est fixée à 18 ans depuis la loi du 5 juillet 1974. Les Françaises ont voté pour la première fois aux élections municipales d\'avril 1945.', VP]
  ];
  var DEFAULT_NOTE = 'Je réponds uniquement à partir des contenus présents dans l\'application. Je n\'invente rien et je ne donne pas d\'opinion.';
  /* ---------- index ---------- */
  var IDX = null, SIG = '';
  function news() { var seen = {}, out = []; try { A().newsItems().concat(A().archiveItems()).forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; out.push(x); } }); } catch (e) { } return out; }
  function passages() {
    var P = [];
    news().forEach(function (x) { P.push({ k: 'news', title: x.titre, text: x.resume || '', src: x.source || 'Actualité', url: x.lien, date: x.date, type: x.type, id: x.id }); });
    try { ((window.DOCS && window.DOCS.fiches) || []).forEach(function (f) {
      var base = { k: 'doc', title: f.titre, src: 'Documentation DL 2027 · ' + f.titre, date: window.DOCS.maj, fid: f.id };
      if (f.presentation) P.push(Object.assign({}, base, { text: f.presentation, sub: 'Présentation' }));
      (f.explications || []).forEach(function (t) { P.push(Object.assign({}, base, { text: t, sub: 'Explication' })); });
      (f.chiffres || []).forEach(function (c) { P.push(Object.assign({}, base, { text: c.l + ' : ' + c.v + (c.a ? ' (' + c.a + ')' : ''), sub: 'Chiffre', src: (c.s && c.s.l) || base.src, url: c.s && c.s.u })); });
      (f.propositions || []).forEach(function (p) { P.push(Object.assign({}, base, { text: p.t, sub: 'Proposition rapportée', src: (p.s && p.s.l) || base.src, url: p.s && p.s.u, date: p.d || base.date, prop: true })); });
      (f.points || []).forEach(function (p) { if (p && p.t) P.push(Object.assign({}, base, { text: (p.p ? p.p + ' : ' : '') + p.t, sub: 'Point de vigilance' })); });
    }); } catch (e) { }
    KB.forEach(function (k) { P.push({ k: 'kb', title: k[0], text: k[1], src: k[2][0], url: k[2][1], date: k[3] || '', sub: 'Repère institutionnel' }); });
    return P;
  }
  function index() {
    var P = passages(), sig = P.length + ':' + (P[0] && P[0].id);
    if (IDX && sig === SIG) return IDX; SIG = sig;
    var df = {}, tot = 0;
    P.forEach(function (p) { p.t1 = toks(p.title); p.t2 = toks(p.title + ' ' + p.text); p.len = p.t2.length || 1; tot += p.len; var s = {}; p.t2.forEach(function (w) { s[w] = 1; }); Object.keys(s).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
    IDX = { P: P, df: df, avg: tot / (P.length || 1), N: P.length }; return IDX;
  }
  function search(q, filt) {
    var I = index(), qt = toks(q).filter(function (w, i, a) { return a.indexOf(w) === i; }), res = [];
    if (!qt.length) return { res: [], qt: qt, cov: 0 };
    var known = qt.filter(function (w) { return I.df[w]; });
    I.P.forEach(function (p) {
      if (filt && !filt(p)) return;
      var sc = 0, hit = 0, tf = {}; p.t2.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
      qt.forEach(function (w) { var f = tf[w]; if (!f) return; hit++; var idf = Math.log(1 + (I.N - I.df[w] + .5) / (I.df[w] + .5)); sc += idf * (f * 2.4) / (f + 1.4 * (.25 + .75 * p.len / I.avg)); if (p.t1.indexOf(w) >= 0) sc += idf * .6; });
      if (hit) res.push({ p: p, s: sc * (0.6 + 0.4 * hit / qt.length), hit: hit });
    });
    res.sort(function (a, b) { return b.s - a.s || new Date(b.p.date) - new Date(a.p.date); });
    return { res: res, qt: qt, cov: known.length / qt.length };
  }
  function snippet(p, qt) {
    var t = p.text || ''; if (t.length <= 300) return t;
    var sents = t.split(/(?<=[.!?])\s+/), best = sents[0], bs = -1;
    sents.forEach(function (s) { var ft = toks(s), sc = qt.filter(function (w) { return ft.indexOf(w) >= 0; }).length; if (sc > bs) { bs = sc; best = s; } });
    return best.length > 340 ? best.slice(0, 337).replace(/\s+\S*$/, '') + '…' : best;
  }
  var item = function (p, qt, label) { return { h: label || p.sub || (p.k === 'news' ? 'Actualité' : ''), ti: p.k === 'news' || p.k === 'kb' ? p.title : '', t: p.k === 'news' && !p.text ? '' : snippet(p, qt || []), s: p.src, u: okUrl(p.url), d: p.date ? fd(p.date) : '' }; };
  /* ---------- moteur de réponse ---------- */
  function answer(q) {
    var f = fold(q), out = { intro: '', items: [], note: '' };
    if (/^\s*(bonjour|salut|coucou|hello|bonsoir)\b/.test(f) && f.length < 25) { out.intro = 'Bonjour ! Je suis DL AI. Posez-moi une question sur David Lisnard, la politique française, les institutions ou la présidentielle de 2027.'; out.note = DEFAULT_NOTE; return out; }
    if (/\b(aide|que sais.tu|que peux.tu|comment (ca )?(marche|fonctionne)|a quoi sers?)\b/.test(f)) { out.intro = 'Je peux : répondre à vos questions à partir des actualités, archives, fiches documentaires et repères institutionnels de l\'application ; retrouver des déclarations publiques avec leurs sources ; résumer un article ou une fiche ; indiquer les dates clés de la présidentielle. Je fonctionne dans votre navigateur, gratuitement, sans service d\'IA externe.'; out.note = 'Quand je n\'ai pas l\'information, je le dis. Je ne rédige pas de citations : je ne restitue que des extraits publiés, avec leur source.'; return out; }
    if (/\b(pour qui|qui (faut|dois|devrais)|faut.il voter|vote(r)? pour|meilleur candidat|est.il (bon|mauvais)|que penses.tu)\b/.test(f)) out.opinion = true;
    var dated = /\b(quand|date|dates|jour|combien de (jours|temps)|decompte|j-)\b/.test(f) && /\b(presidentielle|tour|scrutin|election|vote)\b/.test(f);
    if (dated) { var DE = window.DL_ELECTIONS, j = daysTo(DE.t1.date), j2 = daysTo(DE.t2.date); out.intro = 'Le 1er tour de la présidentielle est fixé au ' + DE.longDate(DE.t1.date) + (j > 0 ? ' (dans ' + j + ' jours)' : j === 0 ? ' (aujourd\'hui)' : '') + ' et le 2nd tour au ' + DE.longDate(DE.t2.date) + (j2 > 0 ? ' (dans ' + j2 + ' jours)' : '') + '.'; out.items = [item(KB[0] && { k: 'kb', title: KB[0][0], text: KB[0][1], src: SP[0], url: SP[1], date: KB[0][3], sub: 'Source' }, [])]; out.note = DEFAULT_NOTE; return out; }
    var wantSum = /\b(resum|synthes|en bref|resume|resumer)/.test(f);
    var wantDecl = /\b(declar|citation|citer|cite|a dit|affirm|propos|interview|discours|petite phrase|s.exprim)/.test(f);
    var wantLatest = /\b(dernier|derniere|dernieres|derniers|recent|recente|nouveau|nouveaute|actualite|actus|en ce moment|cette semaine|aujourd)/.test(f);
    var lis = /lisnard|\bdl\b|david/.test(f);
    var r = search(q.replace(/r[ée]sum\w*|synth[eè]se|en bref/gi, ' '));
    var strong = r.res.filter(function (x) { return x.s >= 1.2 && r.cov >= .5; });
    var sorted = news().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    if (wantDecl) {
      var topic = search(q.replace(/lisnard|\bdl\b|david|d[ée]clar\w*|citation\w*|interview\w*|discours|propos|retrouve\w*|publique?s?/gi, ' '), function (p) { return (p.k === 'news' && (p.type === 'declaration' || /lisnard/i.test(p.title + ' ' + p.text))) || p.prop; });
      var decl = (topic.res.length && topic.cov >= .5 ? topic.res.map(function (x) { return x.p; }) : sorted.filter(function (x) { return x.type === 'declaration'; }).map(function (x) { return { k: 'news', title: x.titre, text: x.resume || '', src: x.source, url: x.lien, date: x.date }; }).slice(0, 5));
      decl = decl.slice(0, 5);
      if (decl.length) { out.intro = 'Voici des déclarations et propositions publiques retrouvées dans les sources de l\'application. Elles sont rapportées telles que publiées ; je ne les reformule pas en citations.'; out.items = decl.map(function (p) { return item(p, topic.qt, p.prop ? 'Proposition rapportée' : 'Intervention / déclaration'); }); out.note = 'Vérifiez toujours le contexte complet en ouvrant la source.'; return out; }
    }
    if (wantLatest && (!strong.length || /actu|dernier|derniere|recent/.test(f)) && (lis || !r.qt.length || r.cov < .5 || /actualite|actus|dernier|recent/.test(f)) && sorted.length) {
      out.intro = 'Les dernières actualités disponibles dans l\'application :'; out.items = sorted.slice(0, 5).map(function (x) { return item({ k: 'news', title: x.titre, text: x.resume || '', src: x.source, url: x.lien, date: x.date }, [], x.type === 'declaration' ? 'Intervention' : x.type === 'officiel' ? 'Publication' : 'Actualité'); });
      out.note = wantSum ? 'Je ne dispose que du titre et du court résumé publiés avec chaque article, pas du texte intégral.' : ''; return out;
    }
    if (!strong.length) {
      out.unknown = true; if (out.opinion) { out.intro = 'Je ne donne ni avis ni consigne de vote : le choix vous appartient. Je peux en revanche retrouver, avec leurs sources, les propositions et déclarations publiques d\'un candidat sur un thème précis (économie, sécurité, éducation, institutions…).'; out.note = DEFAULT_NOTE; return out; }
      out.intro = 'Je n\'ai pas d\'information fiable à ce sujet dans les sources de l\'application, et je préfère ne pas faire de supposition.';
      var near = r.cov >= .5 ? r.res.slice(0, 2).filter(function (x) { return x.s >= .6; }) : []; if (near.length) { out.intro += ' Éléments les plus proches (peut-être sans rapport direct) :'; out.items = near.map(function (x) { return item(x.p, r.qt); }); }
      out.note = 'Essayez avec d\'autres mots-clés, ou consultez l\'onglet Actualités, Archives ou Docs.'; return out;
    }
    var top = strong.slice(0, wantSum ? 1 : 5);
    if (wantSum) {
      var p = top[0].p, sib = [];
      if (p.k === 'doc') { var fiche = ((window.DOCS && window.DOCS.fiches) || []).filter(function (f) { return f.id === p.fid; })[0]; out.intro = 'Résumé de la fiche « ' + p.title + ' » (documentation DL 2027) :'; out.items = [{ h: 'Présentation', t: fiche.presentation, s: 'Documentation DL 2027', u: '', d: fd(window.DOCS.maj) }].concat((fiche.chiffres || []).slice(0, 3).map(function (c) { return { h: 'Chiffre', t: c.l + ' : ' + c.v + (c.a ? ' (' + c.a + ')' : ''), s: c.s && c.s.l, u: okUrl(c.s && c.s.u), d: '' }; })); out.note = 'Ouvrez l\'onglet Docs pour la fiche complète et toutes ses sources.'; }
      else { out.intro = 'Résumé de ce que contient l\'application sur ce sujet :'; out.items = [item(p, r.qt, p.k === 'news' ? 'Article' : p.sub)]; if (p.k === 'news') out.note = 'L\'application ne contient que le titre et le résumé publiés par la source, pas le texte intégral : ouvrez le lien pour lire l\'article complet.'; }
      return out;
    }
    out.intro = (out.opinion ? 'Je ne donne ni avis ni consigne de vote. ' : '') + 'Voici ce que disent les sources de l\'application :';
    out.items = top.map(function (x) { return item(x.p, r.qt); }); out.note = strong.length < 2 ? 'Peu d\'éléments disponibles : ne tirez pas de conclusion générale de ce seul extrait.' : ''; return out;
  }
  /* ---------- état, historique ---------- */
  var st = { convs: null, cur: null, hist: false, draft: '', u: 0, busy: false };
  var key = function () { return 'dlai-' + A().slug(A().S.me.name || ''); };
  var lsKey = function () { return 'dl2027-dlai-' + A().slug(A().S.me.name || ''); };
  function sane(d) { return d && Array.isArray(d.convs) ? d.convs.filter(function (c) { return c && c.id && Array.isArray(c.msgs); }) : null; }
  function load() {
    var d = null; try { d = A().S.extra && A().S.extra[key()]; } catch (e) { }
    var l = null; try { l = JSON.parse(localStorage.getItem(lsKey()) || 'null'); } catch (e) { }
    var best = [d, l].filter(function (x) { return sane(x); }).sort(function (a, b) { return (b.u || 0) - (a.u || 0); })[0];
    if (st.convs === null || (best && (best.u || 0) > st.u)) { st.convs = best ? sane(best) : (st.convs || []); st.u = best ? best.u || 0 : st.u; }
  }
  function save() {
    st.convs.sort(function (a, b) { return b.at - a.at; }); st.convs = st.convs.slice(0, 30);
    var d = { convs: st.convs, u: Date.now() }; while (JSON.stringify(d).length > 180000 && d.convs.length > 1) d.convs.pop(); st.convs = d.convs; st.u = d.u;
    try { localStorage.setItem(lsKey(), JSON.stringify(d)); } catch (e) { }
    var S = A().S; if (S.me.name && S.canWrite) A().put('reglages', key(), d).catch(function () { });
  }
  function cur() { return st.convs.filter(function (c) { return c.id === st.cur; })[0] || null; }
  var DL = window.DLAI = {};
  var SUGG = ['Quelle est la date du premier tour de la présidentielle 2027 ?', 'Quelles sont les dernières actualités sur David Lisnard ?', 'Que propose David Lisnard sur la dette publique ?', 'Retrouve ses déclarations sur la sécurité', 'Résume la fiche sur la décentralisation', 'Combien faut-il de parrainages pour se présenter ?'];
  function msgHtml(m) {
    if (m.r === 'u') return '<div class="dai-m u"><p>' + $e(m.t) + '</p></div>';
    var a = m.a || {}, h = '<div class="dai-m a' + (a.unknown ? ' unk' : '') + '"><div class="dai-who">DL AI</div>';
    if (a.intro) h += '<p class="dai-intro">' + $e(a.intro) + '</p>';
    (a.items || []).forEach(function (x) {
      h += '<div class="dai-it">' + (x.h ? '<span class="dai-tag">' + $e(x.h) + '</span>' : '') + (x.ti ? '<b>' + $e(x.ti) + '</b>' : '') + (x.t ? '<blockquote>' + $e(x.t) + '</blockquote>' : '')
        + '<div class="dai-src">Source : ' + (x.u ? '<a href="' + $e(x.u) + '" target="_blank" rel="noopener noreferrer">' + $e(x.s || 'lien') + ' ↗</a>' : $e(x.s || 'application')) + (x.d ? ' · ' + $e(x.d) : '') + '</div></div>';
    });
    if (a.note) h += '<p class="dai-note">' + $e(a.note) + '</p>';
    return h + '</div>';
  }
  DL.view = function () {
    load(); try { A().loadArch(); } catch (e) { }
    var c = cur(), S = A().S, saved = !!(S.me.name && S.canWrite);
    var head = '<div class="dai-head"><div><h2>DL AI</h2><p class="dai-sub">Assistant gratuit · fonctionne dans votre navigateur</p></div><div class="dai-bar"><button type="button" class="dai-b" data-act="dlai" data-a="hist">' + (st.hist ? 'Fermer' : 'Historique' + (st.convs.length ? ' (' + st.convs.length + ')' : '')) + '</button><button type="button" class="dai-b pri" data-act="dlai" data-a="new">Nouvelle</button></div></div>';
    var info = '<div class="dai-info"><b>Aucun service payant, aucune API externe.</b> Les réponses viennent uniquement des actualités, archives, fiches et repères de l\'application, avec leurs sources. Rien n\'est inventé : si l\'information manque, DL AI le dit. ' + (saved ? 'Votre historique est enregistré sur votre compte.' : 'Votre historique reste sur cet appareil.') + '</div>';
    var body;
    if (st.hist) {
      body = st.convs.length ? '<ul class="dai-hist">' + st.convs.map(function (x) { return '<li><button type="button" class="dai-hb" data-act="dlai" data-a="open" data-id="' + $e(x.id) + '"><b>' + $e(x.title) + '</b><small>' + $e(new Date(x.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })) + ' · ' + Math.ceil(x.msgs.length / 2) + ' question(s)</small></button><button type="button" class="dai-x" data-act="dlai" data-a="del" data-id="' + $e(x.id) + '" aria-label="Supprimer cette conversation">✕</button></li>'; }).join('') + '</ul><button type="button" class="dai-b" data-act="dlai" data-a="clear">Tout effacer</button>' : '<p class="dai-empty">Aucune conversation enregistrée.</p>';
    } else {
      body = '<div class="dai-thread" id="dai-thread">' + (c && c.msgs.length ? c.msgs.map(msgHtml).join('') : '<div class="dai-sug"><p>Que voulez-vous savoir ?</p>' + SUGG.map(function (s) { return '<button type="button" class="dai-chip" data-act="dlai" data-a="ask" data-q="' + $e(s) + '">' + $e(s) + '</button>'; }).join('') + '</div>') + '</div>'
        + '<div class="dai-form"><textarea id="dlai-q" rows="1" placeholder="Posez votre question…" aria-label="Votre question" enterkeyhint="send">' + $e(st.draft) + '</textarea><button type="button" class="dai-send" data-act="dlai" data-a="send" aria-label="Envoyer">Envoyer</button></div>';
    }
    return '<section class="dai">' + head + (c && c.msgs.length && !st.hist ? '' : info) + body + '</section>';
  };
  function ask(q) {
    q = String(q || '').trim().slice(0, 500); if (!q) return; load();
    var c = cur(); if (!c) { c = { id: 'c' + Date.now().toString(36), title: q.slice(0, 60), at: Date.now(), msgs: [] }; st.convs.unshift(c); st.cur = c.id; }
    var a; try { a = answer(q); } catch (e) { a = { intro: 'Une erreur est survenue : je préfère ne pas répondre plutôt que de risquer une information fausse.', items: [], unknown: true }; }
    c.msgs.push({ r: 'u', t: q }); c.msgs.push({ r: 'a', a: a }); c.msgs = c.msgs.slice(-60); c.at = Date.now(); st.draft = ''; save();
    A().render(true); setTimeout(function () { var t = document.getElementById('dai-thread'); if (t && t.lastElementChild) t.lastElementChild.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 30);
  }
  DL.act = function (b) {
    var a = b.dataset.a; load();
    if (a === 'send') { var t = document.getElementById('dlai-q'); return ask(t ? t.value : st.draft); }
    if (a === 'ask') return ask(b.dataset.q);
    if (a === 'new') { st.cur = null; st.hist = false; st.draft = ''; return A().render(true); }
    if (a === 'hist') { st.hist = !st.hist; return A().render(true); }
    if (a === 'open') { st.cur = b.dataset.id; st.hist = false; return A().render(true); }
    if (a === 'del') { st.convs = st.convs.filter(function (x) { return x.id !== b.dataset.id; }); if (st.cur === b.dataset.id) st.cur = null; save(); return A().render(true); }
    if (a === 'clear') { st.convs = []; st.cur = null; save(); return A().render(true); }
  };
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'dlai-q') { st.draft = e.target.value; e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'; } });
  document.addEventListener('keydown', function (e) { if (e.target && e.target.id === 'dlai-q' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(e.target.value); } });
  DL._answer = answer;
  var css = '.dai{display:flex;flex-direction:column;gap:12px;max-width:760px;margin:0 auto}.dai-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}.dai-head h2{margin:0;font:700 1.4rem var(--font-display)}.dai-sub{margin:2px 0 0;font-size:.8rem;color:var(--muted)}.dai-bar{display:flex;gap:8px}.dai-b{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:600 .85rem var(--font-body);cursor:pointer}.dai-b.pri{background:var(--accent);border-color:var(--accent);color:var(--accent-fg,#fff)}'
    + '.dai-info{padding:12px 14px;border-radius:14px;background:var(--accent-soft);color:var(--fg);font-size:.82rem;line-height:1.5;border-left:4px solid var(--gold)}.dai-thread{display:flex;flex-direction:column;gap:10px}.dai-m{padding:12px 14px;border-radius:16px;max-width:94%;line-height:1.5;font-size:.92rem;overflow-wrap:anywhere}.dai-m p{margin:0}.dai-m.u{align-self:flex-end;background:var(--navy,#2e2bb8);color:#fff;border-bottom-right-radius:4px}.dai-m.a{align-self:flex-start;background:var(--surface);border:1px solid var(--line);border-bottom-left-radius:4px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:8px;max-width:100%;scroll-margin-top:70px}.dai-m.unk{border-left:4px solid var(--gold)}'
    + '.dai-who{font:700 .68rem var(--font-body);letter-spacing:.12em;text-transform:uppercase;color:var(--gold-ink)}.dai-it{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:var(--surface2)}.dai-it blockquote{margin:0;padding-left:10px;border-left:3px solid var(--gold);font-size:.88rem}.dai-tag{align-self:flex-start;font:700 .62rem var(--font-body);letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:99px;background:var(--accent-soft);color:var(--accent)}.dai-src{font-size:.78rem;color:var(--muted)}.dai-src a{color:var(--accent);font-weight:700;text-decoration:none}.dai-note,.dai-empty{font-size:.8rem;color:var(--muted)}'
    + '.dai-sug{display:flex;flex-direction:column;gap:8px}.dai-sug p{margin:0;font-weight:700}.dai-chip{text-align:left;min-height:44px;padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:500 .88rem var(--font-body);cursor:pointer}'
    + '.dai-form{display:flex;gap:8px;align-items:flex-end;position:sticky;bottom:calc(76px + env(safe-area-inset-bottom,0px));padding:8px;border-radius:18px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow)}.dai-form textarea{flex:1;min-width:0;resize:none;border:0;outline:0;background:transparent;color:var(--fg);font:500 16px var(--font-body);padding:8px;max-height:140px}.dai-send{min-height:44px;padding:0 16px;border-radius:14px;border:0;background:var(--accent);color:var(--accent-fg,#fff);font:700 .88rem var(--font-body);cursor:pointer}@media (min-width:900px){.dai-form{bottom:12px}}'
    + '.dai-hist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.dai-hist li{display:flex;gap:8px}.dai-hb{flex:1;min-width:0;text-align:left;display:flex;flex-direction:column;gap:2px;padding:10px 14px;min-height:48px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer}.dai-hb b{font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dai-hb small{color:var(--muted);font-size:.75rem}.dai-x{min-width:44px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer}.dai :focus-visible{outline:3px solid var(--gold);outline-offset:2px}';
  var s = document.createElement('style'); s.id = 'dai-css'; s.textContent = css; document.head.appendChild(s);
})();
