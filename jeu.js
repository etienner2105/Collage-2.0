/* JEU 2027 — mini-espace de jeux autour de la politique française.
   Les questions sont factuelles, neutres et vérifiables (explication fournie à chaque réponse).
   Scores : un document « jeu-<prénom> » par joueur dans la table des réglages (aucune autre donnée n'est touchée). */
(function () {
  var Q = [
    ['Ve République', 'En quelle année la Constitution de la Ve République a-t-elle été adoptée par référendum ?', ['1958', '1946', '1962', '1969'], 'Le référendum a eu lieu le 28 septembre 1958 ; la Constitution a été promulguée le 4 octobre 1958.'],
    ['Ve République', 'Qui fut le premier président de la Ve République ?', ['Charles de Gaulle', 'Georges Pompidou', 'René Coty', 'Vincent Auriol'], 'Charles de Gaulle a été élu en décembre 1958 par un collège électoral et investi en janvier 1959. René Coty était le dernier président de la IVe République.'],
    ['Ve République', 'Quel référendum a instauré l\'élection du président de la République au suffrage universel direct ?', ['Celui de 1962', 'Celui de 1958', 'Celui de 1969', 'Celui de 2000'], 'Adopté en octobre 1962, il a permis l\'élection directe du président par les électeurs.'],
    ['Présidentielles', 'En quelle année a eu lieu la première élection présidentielle au suffrage universel direct de la Ve République ?', ['1965', '1962', '1969', '1974'], 'En décembre 1965, Charles de Gaulle a été réélu au second tour face à François Mitterrand.'],
    ['Présidentielles', 'Quelle est la durée du mandat présidentiel aujourd\'hui ?', ['5 ans', '7 ans', '4 ans', '6 ans'], 'Le quinquennat a été approuvé par référendum le 24 septembre 2000 et s\'applique depuis l\'élection de 2002.'],
    ['Présidentielles', 'Combien de mandats présidentiels consécutifs la Constitution autorise-t-elle ?', ['Deux', 'Un seul', 'Trois', 'Autant que l\'on veut'], 'Depuis la révision constitutionnelle de 2008, nul ne peut exercer plus de deux mandats consécutifs.'],
    ['2027', 'Quelle est la date du premier tour de l\'élection présidentielle de 2027 ?', ['18 avril 2027', '11 avril 2027', '25 avril 2027', '9 mai 2027'], 'Les dates ont été confirmées par le Conseil des ministres du 1er juillet 2026 : 1er tour le 18 avril, 2nd tour le 2 mai 2027.'],
    ['2027', 'Quelle est la date du second tour de l\'élection présidentielle de 2027 ?', ['2 mai 2027', '25 avril 2027', '9 mai 2027', '16 mai 2027'], 'Le second tour est fixé au 2 mai 2027, deux semaines après le premier tour du 18 avril.'],
    ['2027', 'Combien de parrainages d\'élus faut-il réunir pour se présenter à l\'élection présidentielle ?', ['500', '100', '1 000', '250'], 'Il faut 500 présentations d\'élus, issues d\'au moins 30 départements ou collectivités d\'outre-mer.'],
    ['Institutions', 'Quelle institution proclame les résultats de l\'élection présidentielle ?', ['Le Conseil constitutionnel', 'Le ministère de l\'Intérieur', 'Le Conseil d\'État', 'L\'Assemblée nationale'], 'Le Conseil constitutionnel veille à la régularité du scrutin et proclame les résultats.'],
    ['Présidentielles', 'Quel président a été élu en 2017 puis réélu en 2022 ?', ['Emmanuel Macron', 'François Hollande', 'Nicolas Sarkozy', 'Jacques Chirac'], 'Emmanuel Macron a gagné le second tour de 2017 (66,10 %) puis celui de 2022 (58,55 %).'],
    ['Présidentielles', 'Quel score Emmanuel Macron a-t-il obtenu au second tour de 2022 ?', ['58,55 %', '66,10 %', '52,00 %', '41,45 %'], 'Résultat officiel du 24 avril 2022 : Emmanuel Macron 58,55 %, Marine Le Pen 41,45 %.'],
    ['Présidentielles', 'Qui était l\'adversaire d\'Emmanuel Macron au second tour en 2017 et en 2022 ?', ['Marine Le Pen', 'François Fillon', 'Jean-Luc Mélenchon', 'François Hollande'], 'Marine Le Pen s\'est qualifiée pour le second tour lors des deux élections.'],
    ['Présidentielles', 'Qui a été élu président de la République en 2012 ?', ['François Hollande', 'Nicolas Sarkozy', 'Ségolène Royal', 'François Bayrou'], 'François Hollande l\'a emporté au second tour le 6 mai 2012 face à Nicolas Sarkozy.'],
    ['Présidentielles', 'Quel candidat s\'est qualifié face à Jacques Chirac au second tour de 2002 ?', ['Jean-Marie Le Pen', 'Lionel Jospin', 'François Bayrou', 'Édouard Balladur'], 'Jean-Marie Le Pen a éliminé Lionel Jospin au premier tour ; Jacques Chirac a été réélu au second tour.'],
    ['Présidentielles', 'Quel président, élu en 1981, fut le premier de gauche sous la Ve République ?', ['François Mitterrand', 'Georges Pompidou', 'Valéry Giscard d\'Estaing', 'Michel Rocard'], 'François Mitterrand a été élu en 1981 puis réélu en 1988.'],
    ['Présidentielles', 'Qui a été élu président de la République en 1974 ?', ['Valéry Giscard d\'Estaing', 'Georges Pompidou', 'Jacques Chaban-Delmas', 'Jacques Chirac'], 'L\'élection de 1974 a eu lieu après le décès de Georges Pompidou ; Valéry Giscard d\'Estaing l\'a emporté face à François Mitterrand.'],
    ['Présidentielles', 'Quel président est le plus jeune de la Ve République à avoir été élu ?', ['Emmanuel Macron', 'Valéry Giscard d\'Estaing', 'Nicolas Sarkozy', 'François Hollande'], 'Emmanuel Macron avait 39 ans lors de son élection en 2017.'],
    ['Présidentielles', 'Quel jour de la semaine se tient l\'élection présidentielle en métropole ?', ['Le dimanche', 'Le samedi', 'Le mardi', 'Le jeudi'], 'Le scrutin a lieu le dimanche ; certains territoires d\'outre-mer et les Français de l\'étranger votent le samedi précédent.'],
    ['Présidentielles', 'Combien de tours comporte au maximum l\'élection présidentielle ?', ['Deux', 'Un', 'Trois', 'Quatre'], 'Si aucun candidat n\'obtient la majorité absolue des suffrages exprimés au premier tour, un second tour oppose les deux premiers.'],
    ['Institutions', 'Combien y a-t-il de députés à l\'Assemblée nationale ?', ['577', '348', '925', '400'], 'L\'Assemblée nationale compte 577 députés, élus au suffrage universel direct.'],
    ['Institutions', 'Combien y a-t-il de sénateurs ?', ['348', '577', '300', '400'], 'Le Sénat compte 348 sénateurs, élus au suffrage universel indirect par des grands électeurs.'],
    ['Institutions', 'Où siège l\'Assemblée nationale ?', ['Au Palais Bourbon', 'Au Palais du Luxembourg', 'À l\'Hôtel de Matignon', 'Au Palais de l\'Élysée'], 'L\'Assemblée nationale siège au Palais Bourbon, à Paris.'],
    ['Institutions', 'Où siège le Sénat ?', ['Au Palais du Luxembourg', 'Au Palais Bourbon', 'À l\'Hôtel de Matignon', 'Au Palais-Royal'], 'Le Sénat siège au palais du Luxembourg, à Paris.'],
    ['Institutions', 'Qui nomme le Premier ministre ?', ['Le président de la République', 'L\'Assemblée nationale', 'Le Sénat', 'Le Conseil constitutionnel'], 'L\'article 8 de la Constitution donne ce pouvoir de nomination au président de la République.'],
    ['Institutions', 'Qui préside le Conseil des ministres ?', ['Le président de la République', 'Le Premier ministre', 'Le président de l\'Assemblée nationale', 'Le président du Sénat'], 'Selon l\'article 9 de la Constitution, le président de la République préside le Conseil des ministres.'],
    ['Institutions', 'Que permet l\'article 49, alinéa 3 de la Constitution ?', ['Faire adopter un texte sans vote, sauf motion de censure adoptée', 'Dissoudre l\'Assemblée nationale', 'Convoquer un référendum', 'Nommer un ministre'], 'Le gouvernement engage sa responsabilité sur un texte, adopté sans vote sauf si une motion de censure est votée.'],
    ['Institutions', 'Quel article de la Constitution permet au président de dissoudre l\'Assemblée nationale ?', ['L\'article 12', 'L\'article 16', 'L\'article 49', 'L\'article 89'], 'L\'article 12 prévoit la dissolution après consultation du Premier ministre et des présidents des assemblées.'],
    ['Institutions', 'Quel article donne des pouvoirs exceptionnels au président en cas de crise grave ?', ['L\'article 16', 'L\'article 12', 'L\'article 49', 'L\'article 89'], 'L\'article 16 permet au président de prendre les mesures exigées par des circonstances exceptionnelles, sous conditions.'],
    ['Institutions', 'Comment nomme-t-on la situation où le président et le Premier ministre appartiennent à des camps politiques opposés ?', ['La cohabitation', 'L\'alternance', 'La dissolution', 'La motion de censure'], 'La première cohabitation a eu lieu de 1986 à 1988 (président François Mitterrand, Premier ministre Jacques Chirac).'],
    ['Institutions', 'Quelle est la durée du mandat d\'un sénateur ?', ['6 ans', '5 ans', '4 ans', '9 ans'], 'Le mandat est de 6 ans, avec un renouvellement par moitié tous les trois ans.'],
    ['Institutions', 'Quelle est la durée du mandat d\'un député ?', ['5 ans', '6 ans', '4 ans', '7 ans'], 'Les députés sont élus pour cinq ans, sauf dissolution de l\'Assemblée.'],
    ['Institutions', 'Quelle est la devise de la République française ?', ['Liberté, Égalité, Fraternité', 'Travail, Famille, Patrie', 'Unité, Justice, Progrès', 'Honneur et Patrie'], 'La devise « Liberté, Égalité, Fraternité » figure dans la Constitution.'],
    ['Institutions', 'À partir de quel âge peut-on voter en France ?', ['18 ans', '16 ans', '21 ans', '25 ans'], 'La majorité électorale est fixée à 18 ans.'],
    ['Institutions', 'Combien la France métropolitaine compte-t-elle de régions ?', ['13', '22', '18', '9'], 'Depuis le 1er janvier 2016, la métropole compte 13 régions (22 auparavant).'],
    ['David Lisnard', 'De quelle ville David Lisnard est-il maire ?', ['Cannes', 'Nice', 'Antibes', 'Toulon'], 'David Lisnard est maire de Cannes, dans les Alpes-Maritimes.'],
    ['David Lisnard', 'Depuis quelle année David Lisnard est-il maire de Cannes ?', ['2014', '2008', '2020', '2001'], 'Il est maire de Cannes depuis 2014 et a été réélu en 2020.'],
    ['David Lisnard', 'Quelle association d\'élus David Lisnard préside-t-il ?', ['L\'Association des maires de France', 'L\'Association des maires ruraux de France', 'Régions de France', 'Départements de France'], 'David Lisnard préside l\'Association des maires de France (AMF).'],
    ['David Lisnard', 'Comment s\'appelle le mouvement fondé par David Lisnard ?', ['Nouvelle Énergie', 'En Marche', 'Horizons', 'Agir'], 'Il a fondé le mouvement Nouvelle Énergie.'],
    ['David Lisnard', 'Dans quel département se trouve la ville de Cannes ?', ['Les Alpes-Maritimes', 'Le Var', 'Les Bouches-du-Rhône', 'Le Vaucluse'], 'Cannes est située dans les Alpes-Maritimes, en région Provence-Alpes-Côte d\'Azur.'],
    ['David Lisnard', 'Quel célèbre festival se tient chaque année à Cannes ?', ['Le Festival de Cannes (cinéma)', 'Le Festival d\'Avignon', 'Les Francofolies', 'Le Festival d\'Angoulême'], 'Le Festival de Cannes est un festival international de cinéma.']
  ];
  var W = [
    ['REPUBLIQUE', 'Régime où le pouvoir n\'est pas héréditaire. La France en est à sa cinquième.'], ['ELECTION', 'Choix d\'un représentant par un vote.'], ['SCRUTIN', 'Opération de vote, ou mode de désignation des élus.'],
    ['PARRAINAGE', 'Signature d\'un élu qui soutient une candidature à la présidentielle.'], ['ASSEMBLEE', 'Avec le Sénat, l\'une des deux chambres du Parlement (…nationale).'], ['SENAT', 'Chambre haute du Parlement, au palais du Luxembourg.'],
    ['DEPUTE', 'Élu qui siège au Palais Bourbon.'], ['MAIRE', 'Chef de l\'exécutif d\'une commune.'], ['CONSTITUTION', 'Texte fondamental qui organise les pouvoirs publics.'], ['REFERENDUM', 'Vote où les citoyens répondent par oui ou par non à une question.'],
    ['SUFFRAGE', 'Expression d\'un vote ; il peut être direct ou indirect.'], ['ISOLOIR', 'Cabine où l\'électeur prépare son bulletin à l\'abri des regards.'], ['ABSTENTION', 'Fait de ne pas aller voter.'], ['MAJORITE', 'Le plus grand nombre de voix ou de sièges.'],
    ['OPPOSITION', 'Ensemble des partis qui ne soutiennent pas le gouvernement.'], ['GOUVERNEMENT', 'Équipe dirigée par le Premier ministre.'], ['ELYSEE', 'Palais, résidence officielle du président de la République.'], ['MATIGNON', 'Hôtel où travaille le Premier ministre.'],
    ['QUINQUENNAT', 'Mandat présidentiel de cinq ans.'], ['COHABITATION', 'Président et Premier ministre de camps opposés.'], ['CANDIDAT', 'Personne qui se présente à une élection.'], ['URNE', 'Boîte où l\'on glisse son bulletin de vote.'],
    ['BULLETIN', 'Papier que l\'on dépose dans l\'urne.'], ['PROCURATION', 'Permet de faire voter quelqu\'un à sa place.'], ['MINISTRE', 'Membre du gouvernement.'], ['PREFET', 'Représentant de l\'État dans un département.'],
    ['CANNES', 'Ville des Alpes-Maritimes qui accueille un célèbre festival de cinéma.'], ['DEMOCRATIE', 'Régime où le pouvoir appartient au peuple.'], ['LAICITE', 'Principe de séparation des Églises et de l\'État.'], ['CIRCONSCRIPTION', 'Territoire où l\'on élit un député.'],
    ['MOTION', 'Texte soumis au vote, comme celle « de censure ».'], ['SOUVERAINETE', 'Pouvoir suprême ; selon la Constitution, elle appartient au peuple.']
  ];
  var API = function () { return window.CKAPI || {}; };
  var e$ = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var today = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); };
  var JEU = window.JEU = { v: 'home', g: null };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function build(idx, r) { return idx.map(function (i) { var q = Q[i]; return { cat: q[0], t: q[1], good: q[2][0], opts: shuffle(q[2], r), ex: q[3] }; }); }
  function me() { var S = API().S; return S && S.me && S.me.name || ''; }
  function myId() { return 'jeu-' + API().slug(me()); }
  function doc(id) { var S = API().S; return (S.extra && S.extra[id]) || null; }
  function mine() { return doc(myId()) || { nom: me(), quiz: { best: 0, games: 0 }, mot: { best: 0, games: 0, wins: 0 }, daily: { best: 0, games: 0, last: '', lastScore: 0 } }; }
  function canSave() { var S = API().S; return !!(me() && S.canWrite && API().put); }
  function save(game, pts) {
    if (!canSave()) return false;
    var d = JSON.parse(JSON.stringify(mine())); d.nom = me();
    d.quiz = d.quiz || { best: 0, games: 0 }; d.mot = d.mot || { best: 0, games: 0, wins: 0 }; d.daily = d.daily || { best: 0, games: 0, last: '', lastScore: 0 };
    var g = d[game]; g.games = (g.games || 0) + 1; if (pts > (g.best || 0)) g.best = pts;
    if (game === 'mot' && pts > 0) g.wins = (g.wins || 0) + 1;
    if (game === 'daily') { g.last = today(); g.lastScore = pts; }
    d.upd = new Date().toISOString();
    API().put('reglages', myId(), d).catch(function () { });
    return true;
  }
  function all() {
    var S = API().S, out = [];
    Object.keys(S.extra || {}).forEach(function (k) { if (k.indexOf('jeu-') === 0 && S.extra[k] && S.extra[k].nom) { var d = S.extra[k], b = function (x) { return (d[x] && d[x].best) || 0; }; out.push({ id: k, nom: d.nom, q: b('quiz'), m: b('mot'), j: b('daily'), sum: b('quiz') + b('mot') + b('daily'), games: ((d.quiz || {}).games || 0) + ((d.mot || {}).games || 0) + ((d.daily || {}).games || 0), dl: (d.daily || {}).last === today() ? (d.daily || {}).lastScore : null }); } });
    return out.sort(function (a, b) { return b.sum - a.sum || a.nom.localeCompare(b.nom); });
  }
  function dailyDone() { var d = doc(myId()); return d && d.daily && d.daily.last === today() ? d.daily.lastScore : null; }
  function seedOf(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function start(kind) {
    var r;
    if (kind === 'quiz') { r = Math.random; var idx = shuffle(Q.map(function (_, i) { return i; }), r).slice(0, 10); JEU.g = { kind: 'quiz', list: build(idx, r), i: 0, sel: null, score: 0, done: false }; }
    else if (kind === 'daily') { var d0 = today(); r = rng(seedOf('dl2027-' + d0)); var ix = shuffle(Q.map(function (_, i) { return i; }), r).slice(0, 5); JEU.g = { kind: 'daily', list: build(ix, r), i: 0, sel: null, score: 0, done: false, date: d0 }; }
    else { var last = JEU.lastWord, pool = W.filter(function (w) { return w[0] !== last; }), w = pool[Math.floor(Math.random() * pool.length)]; JEU.lastWord = w[0]; JEU.g = { kind: 'mot', word: w[0], hint: w[1], got: [], bad: 0, done: false }; }
    JEU.v = 'play';
  }
  var head = function (t, sub) { return '<div class="jx-top"><button type="button" class="jx-back" data-act="jeu" data-a="home">← JEU 2027</button></div>' + (t ? '<h2 class="jx-h">' + t + '</h2>' : '') + (sub ? '<p class="jx-sub">' + sub + '</p>' : ''); };
  function home() {
    var m = mine(), rk = all(), pos = rk.map(function (x) { return x.id; }).indexOf(myId()), dd = dailyDone();
    var card = function (cls, ic, ti, desc, rec, a, extra) { return '<button type="button" class="jx-card ' + cls + '" data-act="jeu" data-a="' + a + '"' + (extra || '') + '><span class="jx-ic">' + ic + '</span><b>' + ti + '</b><span>' + desc + '</span><i>' + rec + '</i></button>'; };
    return '<div class="jx-hero"><span class="jx-kick">JEU 2027</span><h2>Jouez, apprenez, battez l\'équipe.</h2><p>Politique française, Ve République, présidentielle 2027 et David Lisnard. Parties rapides, réponses expliquées.</p>'
      + '<div class="jx-stats"><div><b>' + ((m.quiz && m.quiz.best || 0) + (m.mot && m.mot.best || 0) + (m.daily && m.daily.best || 0)) + '</b><span>Mes records</span></div><div><b>' + (pos >= 0 ? (pos + 1) + (pos === 0 ? 'er' : 'e') : '—') + '</b><span>Classement</span></div><div><b>' + ((m.quiz && m.quiz.games || 0) + (m.mot && m.mot.games || 0) + (m.daily && m.daily.games || 0)) + '</b><span>Parties</span></div></div></div>'
      + (canSave() ? '' : '<div class="jx-note">Les scores ne sont pas enregistrés (' + (me() ? 'accès en lecture seule' : 'prénom non renseigné') + '). Vous pouvez quand même jouer.</div>')
      + '<div class="jx-cards">'
      + card('c1', '<svg viewBox="0 0 24 24"><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.1-1.5 2.4M12 17.5v.01"/><circle cx="12" cy="12" r="9"/></svg>', 'Quiz présidentiel', '10 questions à choix multiples avec correction.', 'Record : ' + (m.quiz && m.quiz.best || 0) + ' / 100', 'quiz')
      + card('c2', '<svg viewBox="0 0 24 24"><path d="M4 7h4v4H4zM10 7h4v4h-4zM16 7h4v4h-4zM4 14h16"/></svg>', 'Mot mystère', 'Trouvez le mot de la politique française en 6 erreurs maximum.', 'Record : ' + (m.mot && m.mot.best || 0) + ' / 80', 'mot')
      + card('c3' + (dd !== null ? ' done' : ''), '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>', 'Défi du jour', '5 questions, les mêmes pour toute l\'équipe, renouvelées chaque jour.', dd !== null ? 'Fait aujourd\'hui : ' + dd + ' / 60' : 'À jouer aujourd\'hui', 'daily')
      + '</div>' + rankPanel(rk);
  }
  function rankPanel(rk) {
    var rows = rk.length ? rk.map(function (x, i) { return '<li class="' + (x.id === myId() ? 'me' : '') + '"><span class="jx-pos">' + (i + 1) + '</span><span class="jx-nm">' + e$(x.nom) + (x.id === myId() ? ' <small>(vous)</small>' : '') + '<small>Quiz ' + x.q + ' · Mot ' + x.m + ' · Défi ' + x.j + '</small></span><b>' + x.sum + '</b></li>'; }).join('') : '<li class="empty">Personne n\'a encore joué. Lancez une partie pour ouvrir le classement.</li>';
    return '<section class="jx-rank" aria-label="Classement de l\'équipe"><h3>Classement de l\'équipe</h3><p class="jx-sub">Somme des trois records (quiz, mot mystère, défi du jour).</p><ol>' + rows + '</ol></section>';
  }
  function question(g) {
    var q = g.list[g.i], letters = ['A', 'B', 'C', 'D'];
    var opts = q.opts.map(function (o, i) { var cls = 'jx-opt'; if (g.sel !== null) { if (o === q.good) cls += ' good'; else if (i === g.sel) cls += ' bad'; else cls += ' dim'; } return '<button type="button" class="' + cls + '" data-act="jeu" data-a="ans" data-v="' + i + '"' + (g.sel !== null ? ' disabled' : '') + '><i>' + letters[i] + '</i><span>' + e$(o) + '</span></button>'; }).join('');
    var ok = g.sel !== null && q.opts[g.sel] === q.good;
    var fb = g.sel !== null ? '<div class="jx-fb ' + (ok ? 'ok' : 'ko') + '" role="status"><b>' + (ok ? 'Bonne réponse !' : 'Raté. Bonne réponse : ' + e$(q.good)) + '</b><p>' + e$(q.ex) + '</p><button type="button" class="jx-btn" data-act="jeu" data-a="next">' + (g.i + 1 >= g.list.length ? 'Voir mon score' : 'Question suivante') + '</button></div>' : '';
    return head(g.kind === 'daily' ? 'Défi du jour' : 'Quiz présidentiel') + '<div class="jx-prog" role="progressbar" aria-valuemin="1" aria-valuemax="' + g.list.length + '" aria-valuenow="' + (g.i + 1) + '"><i style="width:' + ((g.i + (g.sel !== null ? 1 : 0)) / g.list.length * 100) + '%"></i></div><p class="jx-meta"><span>Question ' + (g.i + 1) + ' / ' + g.list.length + ' · ' + e$(q.cat) + '</span><b>' + g.score + ' pts</b></p><h3 class="jx-q">' + e$(q.t) + '</h3><div class="jx-opts">' + opts + '</div>' + fb;
  }
  function result(g) {
    var max = g.kind === 'daily' ? 60 : 100, rec = !!g.rec && g.saved !== false;
    var nb = g.score / (g.list.length * 10), msg = nb === 1 ? 'Sans faute !' : nb >= .7 ? 'Très bien joué.' : nb >= .4 ? 'Pas mal, continuez.' : 'Il y a de quoi progresser : relisez les explications.';
    return head('Résultat') + '<div class="jx-res"><div class="jx-big">' + g.score + '<small> / ' + max + '</small></div><p>' + msg + '</p>' + (rec ? '<div class="jx-rec">Nouveau record personnel !</div>' : '') + (g.saved === false ? '<div class="jx-note">Score non enregistré.</div>' : '')
      + '<div class="jx-row">' + (g.kind === 'quiz' ? '<button type="button" class="jx-btn" data-act="jeu" data-a="quiz">Rejouer</button>' : '') + '<button type="button" class="jx-btn ghost" data-act="jeu" data-a="rank">Classement</button><button type="button" class="jx-btn ghost" data-act="jeu" data-a="home">Accueil</button></div></div>';
  }
  function mot(g) {
    var KB = 'AZERTYUIOPQSDFGHJKLMWXCVBN'.split(''), letters = g.word.split('').map(function (c) { var on = g.got.indexOf(c) >= 0 || g.done; return '<span class="jx-l' + (g.got.indexOf(c) < 0 && g.done ? ' miss' : '') + '">' + (on ? c : '') + '</span>'; }).join('');
    var pips = ''; for (var i = 0; i < 6; i++) pips += '<i class="' + (i < g.bad ? 'x' : '') + '"></i>';
    var kb = KB.map(function (c) { var used = g.got.indexOf(c) >= 0, hit = used && g.word.indexOf(c) >= 0; return '<button type="button" class="jx-k' + (used ? (hit ? ' hit' : ' miss') : '') + '" data-act="jeu" data-a="let" data-v="' + c + '"' + (used || g.done ? ' disabled' : '') + ' aria-label="Lettre ' + c + '">' + c + '</button>'; }).join('');
    var win = g.done && g.word.split('').every(function (c) { return g.got.indexOf(c) >= 0; }), pts = win ? 20 + (6 - g.bad) * 10 : 0;
    var end = g.done ? '<div class="jx-fb ' + (win ? 'ok' : 'ko') + '" role="status"><b>' + (win ? 'Bravo ! +' + pts + ' points' : 'Perdu. Le mot était ' + e$(g.word) + '.') + '</b><div class="jx-row"><button type="button" class="jx-btn" data-act="jeu" data-a="mot">Nouveau mot</button><button type="button" class="jx-btn ghost" data-act="jeu" data-a="rank">Classement</button></div></div>' : '';
    return head('Mot mystère', 'Définition : ' + e$(g.hint)) + '<div class="jx-pips" aria-label="' + (6 - g.bad) + ' erreurs possibles restantes">' + pips + '</div><div class="jx-word" aria-live="polite">' + letters + '</div>' + end + (g.done ? '' : '<div class="jx-kb">' + kb + '</div>') + '<p class="jx-sub">Gagnez de 30 à 80 points selon le nombre d\'erreurs. Accents et tirets ne comptent pas.</p>';
  }
  JEU.view = function () {
    var g = JEU.g, html;
    if (JEU.v === 'rank') html = head('Classement', '') + rankPanel(all());
    else if (JEU.v === 'play' && g) html = g.kind === 'mot' ? mot(g) : g.done ? result(g) : question(g);
    else if (JEU.v === 'dailydone') { var m = mine(); html = head('Défi du jour') + '<div class="jx-res"><div class="jx-big">' + (dailyDone() || 0) + '<small> / 60</small></div><p>Défi du jour déjà joué. Revenez demain pour cinq nouvelles questions.</p><div class="jx-row"><button type="button" class="jx-btn ghost" data-act="jeu" data-a="rank">Classement</button><button type="button" class="jx-btn ghost" data-act="jeu" data-a="home">Accueil</button></div></div>'; }
    else html = home();
    var inn = JEU.enter ? ' jx-in' : ''; JEU.enter = false; return '<div class="jx' + inn + '">' + html + '</div>';
  };
  JEU.act = function (b) {
    var a = b.dataset.a, v = b.dataset.v, g = JEU.g;
    JEU.enter = (a !== 'ans' && a !== 'let');
    if (a === 'home') { JEU.v = 'home'; JEU.g = null; }
    else if (a === 'rank') { JEU.v = 'rank'; }
    else if (a === 'quiz') start('quiz');
    else if (a === 'mot') start('mot');
    else if (a === 'daily') { if (dailyDone() !== null) JEU.v = 'dailydone'; else start('daily'); }
    else if (a === 'ans' && g && g.sel === null) { g.sel = +v; var q = g.list[g.i]; if (q.opts[g.sel] === q.good) g.score += 10; }
    else if (a === 'next' && g) {
      if (g.i + 1 < g.list.length) { g.i++; g.sel = null; }
      else { g.done = true; if (g.kind === 'daily' && g.score === 50) g.score += 10; if (g.kind === 'daily' && dailyDone() !== null) { g.saved = false; } else { var m0 = mine(), pv = g.kind === 'daily' ? (m0.daily && m0.daily.best || 0) : (m0.quiz && m0.quiz.best || 0); g.rec = g.score > pv; g.saved = save(g.kind, g.score); } }
    }
    else if (a === 'let' && g && !g.done && g.got.indexOf(v) < 0) {
      g.got.push(v); if (g.word.indexOf(v) < 0) g.bad++;
      var won = g.word.split('').every(function (c) { return g.got.indexOf(c) >= 0; });
      if (won || g.bad >= 6) { g.done = true; save('mot', won ? 20 + (6 - g.bad) * 10 : 0); }
    }
    API().render(true); window.scrollTo(0, 0);
  };
  var css = '.jx{--j1:var(--navy,#1d257a);--jg:var(--gold,#b9b077);display:flex;flex-direction:column;gap:14px;max-width:760px;margin:0 auto;min-width:0}.jx-in{animation:jxin .35s ease both}@keyframes jxin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
    + '.jx-hero{background:linear-gradient(125deg,var(--navy-deep,#141a58),var(--navy,#1d257a) 60%,var(--navy2,#2d38a8));color:#fff;border-radius:var(--radius);padding:20px;border-bottom:3px solid var(--gold);display:flex;flex-direction:column;gap:8px}.jx-kick{font:700 .72rem var(--font-body);letter-spacing:.18em;text-transform:uppercase;color:#d8cf8f}.jx-hero h2{margin:0;font:700 clamp(1.4rem,5vw,2rem)/1.15 var(--font-display)}.jx-hero p{margin:0;color:#d9dcf5;font-size:.92rem}'
    + '.jx-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}.jx-stats div{background:rgba(255,255,255,.1);border-radius:12px;padding:10px;text-align:center}.jx-stats b{display:block;font:700 1.5rem var(--font-display)}.jx-stats span{font-size:.74rem;color:#d9dcf5}'
    + '.jx-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.jx-card{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:16px;border-radius:18px;border:2px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;font:inherit;transition:transform .15s,border-color .15s;min-width:0}.jx-card:hover,.jx-card:focus-visible{transform:translateY(-3px);border-color:var(--gold)}.jx-card:active{transform:scale(.98)}.jx-card b{font:700 1.15rem var(--font-display)}.jx-card span{color:var(--muted);font-size:.88rem}.jx-card i{font:700 .78rem var(--font-body);font-style:normal;color:var(--gold-ink);margin-top:auto}.jx-ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent)!important}.jx-ic svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.jx-card.done{opacity:.85}'
    + '.jx-top{display:flex}.jx-back{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;font:600 .85rem var(--font-body)}.jx-h{margin:0;font:700 1.5rem var(--font-display)}.jx-sub{margin:0;color:var(--muted);font-size:.88rem;line-height:1.5}'
    + '.jx-prog{height:8px;border-radius:6px;background:var(--surface2);overflow:hidden}.jx-prog i{display:block;height:100%;background:linear-gradient(90deg,var(--navy2,#2d38a8),var(--gold));border-radius:6px;transition:width .4s}.jx-meta{display:flex;justify-content:space-between;margin:0;color:var(--muted);font-size:.84rem}.jx-meta b{color:var(--accent)}.jx-q{margin:2px 0 4px;font:700 1.2rem/1.35 var(--font-display)}'
    + '.jx-opts{display:flex;flex-direction:column;gap:10px}.jx-opt{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 14px;border-radius:14px;border:2px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;font:500 1rem var(--font-body);text-align:left;transition:transform .12s,border-color .12s}.jx-opt:not(:disabled):hover{border-color:var(--accent)}.jx-opt:not(:disabled):active{transform:scale(.985)}.jx-opt i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--surface2);font:700 .85rem var(--font-body);font-style:normal}.jx-opt span{min-width:0;overflow-wrap:anywhere}.jx-opt.good{border-color:var(--ok);background:var(--ok-bg);color:var(--ok);animation:jxpop .35s}.jx-opt.bad{border-color:var(--bad);background:var(--bad-bg);color:var(--bad);animation:jxshake .35s}.jx-opt.dim{opacity:.55}@keyframes jxpop{50%{transform:scale(1.02)}}@keyframes jxshake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'
    + '.jx-fb{border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;border:2px solid}.jx-fb.ok{background:var(--ok-bg);border-color:var(--ok);color:var(--fg)}.jx-fb.ko{background:var(--bad-bg);border-color:var(--bad);color:var(--fg)}.jx-fb p{margin:0;font-size:.92rem;line-height:1.5}'
    + '.jx-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:12px;border:2px solid var(--accent);background:var(--accent);color:var(--accent-fg,#fff);cursor:pointer;font:700 1rem var(--font-body)}.jx-btn.ghost{background:transparent;color:var(--accent)}.jx-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}'
    + '.jx-res{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:20px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius)}.jx-big{font:700 4rem/1 var(--font-display);color:var(--accent)}.jx-big small{font-size:1.3rem;color:var(--muted)}.jx-res p{margin:0}.jx-rec{background:var(--gold);color:#141a58;font:700 .9rem var(--font-body);padding:6px 14px;border-radius:99px;animation:jxpop .6s}.jx-note{padding:10px 14px;border-radius:12px;background:var(--warn-bg);color:var(--warn);font-size:.86rem}'
    + '.jx-pips{display:flex;gap:6px;justify-content:center}.jx-pips i{width:14px;height:14px;border-radius:50%;background:var(--ok);transition:background .2s,transform .2s}.jx-pips i.x{background:var(--line);transform:scale(.7)}.jx-word{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.jx-l{width:clamp(26px,7.5vw,40px);height:clamp(34px,9.5vw,50px);display:grid;place-items:center;border-bottom:4px solid var(--accent);background:var(--surface);border-radius:8px 8px 0 0;font:700 clamp(1.1rem,5vw,1.6rem) var(--font-display);color:var(--fg)}.jx-l.miss{color:var(--bad)}'
    + '.jx-kb{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.jx-k{min-height:46px;border-radius:10px;border:2px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;font:700 1rem var(--font-body)}.jx-k:not(:disabled):active{transform:scale(.94)}.jx-k.hit{background:var(--ok-bg);border-color:var(--ok);color:var(--ok)}.jx-k.miss{background:var(--bad-bg);border-color:var(--bad);color:var(--bad);opacity:.6}'
    + '.jx-rank{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:16px;display:flex;flex-direction:column;gap:8px}.jx-rank h3{margin:0;font:700 1.1rem var(--font-display)}.jx-rank ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.jx-rank li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:var(--surface2)}.jx-rank li.me{outline:2px solid var(--gold)}.jx-rank li.empty{color:var(--muted);background:transparent}.jx-pos{width:30px;height:30px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font:700 .9rem var(--font-body);flex:none}.jx-rank li:nth-child(1) .jx-pos{background:var(--gold);color:#141a58}.jx-nm{flex:1;min-width:0;display:flex;flex-direction:column;font-weight:600;overflow-wrap:anywhere}.jx-nm small{font-weight:400;color:var(--muted)}.jx-rank li b{font:700 1.3rem var(--font-display);color:var(--accent)}'
    + '.jx :focus-visible{outline:3px solid var(--gold);outline-offset:2px}@media (prefers-reduced-motion:reduce){.jx-in,.jx-opt,.jx-rec{animation:none!important}.jx-card,.jx-prog i{transition:none}}@media (max-width:420px){.jx-kb{grid-template-columns:repeat(7,1fr);gap:4px}}';
  var st = document.createElement('style'); st.id = 'jx-css'; st.textContent = css; document.head.appendChild(st);
  JEU._pool = { q: Q.length, w: W.length };
})();
