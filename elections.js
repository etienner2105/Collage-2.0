/* DL 2027 — configuration UNIQUE des échéances électorales.
   Pour changer une date, modifier uniquement TOURS ci-dessous. Tout le reste de l'application (cockpit,
   tableau de bord, DL AI, jeu, frise, compte à rebours) lit ce fichier. Fuseau : Europe/Paris.
   Source : annonce de l'Élysée du 23 décembre 2026 (dates avancées aux 11 et 25 avril 2027). */
(function () {
  'use strict';
  var TZ = 'Europe/Paris';
  var TOURS = [
    { id: '2027-t1', n: 1, titre: '1er tour', date: '2027-04-11', ouverture: '08:00', fermeture: '20:00', veille: '2027-04-10' },
    { id: '2027-t2', n: 2, titre: '2nd tour', date: '2027-04-25', ouverture: '08:00', fermeture: '20:00', veille: '2027-04-24' }
  ];
  /* Territoires qui votent le samedi précédent. Seuls les calendriers confirmés par une source sont datés. */
  var OUTREMER = {
    confirme: 'Antilles et Guyane : samedis 10 et 24 avril 2027.',
    autres: 'Autres territoires d\'outre-mer et Français de l\'étranger : calendrier propre, fixé par décret.',
    samedi: ['2027-04-10', '2027-04-24']
  };
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  /* Instant UTC correspondant à "AAAA-MM-JJ HH:MM" heure de Paris (gère l'heure d'été). */
  function parisInstant(iso, hm) {
    var p = iso.split('-'), h = hm.split(':'), guess = Date.UTC(+p[0], +p[1] - 1, +p[2], +h[0], +h[1]);
    var f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    function off(t) { var o = {}; f.formatToParts(new Date(t)).forEach(function (x) { o[x.type] = +x.value; }); return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - t; }
    var t = guess - off(guess); return guess - off(t);
  }
  TOURS.forEach(function (t) { t.start = parisInstant(t.date, t.ouverture); t.end = parisInstant(t.date, t.fermeture); });

  function longDate(iso, withDay) { var p = iso.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); return (withDay ? JOURS[d.getUTCDay()] + ' ' : '') + (+p[2] === 1 ? '1er' : +p[2]) + ' ' + MOIS[+p[1] - 1] + ' ' + p[0]; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* Phase courante : { phase:'avant'|'en-cours'|'termine', tour, next, ms } */
  function state(now) {
    now = now == null ? Date.now() : now;
    for (var i = 0; i < TOURS.length; i++) {
      var t = TOURS[i];
      if (now < t.start) return { phase: 'avant', tour: t, ms: t.start - now };
      if (now < t.end) return { phase: 'en-cours', tour: t, ms: 0 };
    }
    return { phase: 'termine', tour: null, ms: 0 };
  }
  function parts(ms) { ms = Math.max(0, ms); var s = Math.floor(ms / 1000); return { j: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 }; }
  /* Jours calendaires (Paris) avant une date ISO */
  function daysTo(iso) { var today = new Date().toLocaleDateString('en-CA', { timeZone: TZ }); return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5); }

  function label(st) { return st.phase === 'termine' ? 'Élection terminée' : st.phase === 'en-cours' ? 'Scrutin en cours · ' + st.tour.titre : 'avant le ' + st.tour.titre + ' · ' + longDate(st.tour.date, true); }

  /* Compte à rebours complet : jours / heures / minutes / secondes */
  function cdHTML() {
    var st = state();
    var box = function (k, l) { return '<span class="dle-u"><b data-u="' + k + '">00</b><i>' + l + '</i></span>'; };
    return '<div class="dle" data-dle="full" role="timer" aria-live="off"><div class="dle-lab" data-u="lab"></div><div class="dle-row">' + box('j', 'jours') + '</div><div class="dle-end" data-u="end" hidden></div></div>';
  }
  /* Version courte pour l'accueil : « J-n » ou « 12 j 03 h 04 min 05 s » */
  function chipText(st) { if (st.phase === 'termine') return 'Terminée'; if (st.phase === 'en-cours') return 'Jour J'; var j = daysTo(st.tour.date); return j + (j > 1 ? ' jours' : ' jour'); }

  function tick() {
    var st = state(), p = parts(st.ms), nodes = document.querySelectorAll('[data-dle]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], mode = n.getAttribute('data-dle');
      if (mode === 'full') {
        var set = function (k, v) { var e = n.querySelector('[data-u="' + k + '"]'); if (e && e.textContent !== v) e.textContent = v; };
        var row = n.querySelector('.dle-row'), end = n.querySelector('[data-u="end"]');
        set('lab', st.phase === 'termine' ? '' : st.phase === 'en-cours' ? 'Scrutin en cours' : 'Avant le ' + st.tour.titre + ' · ' + longDate(st.tour.date, true));
        if (st.phase === 'avant') { var dj = daysTo(st.tour.date); set('j', String(dj)); var ul = n.querySelector('.dle-u i'); if (ul) ul.textContent = dj > 1 ? 'jours' : 'jour'; row.hidden = false; end.hidden = true; }
        else { row.hidden = st.phase === 'termine'; end.hidden = false; end.textContent = st.phase === 'termine' ? 'Élection terminée' : 'Bureaux de vote ouverts jusqu\'à ' + st.tour.fermeture; if (st.phase === 'en-cours') row.hidden = true; }
      } else if (mode === 'chip') {
        var t = chipText(st); if (n.textContent !== t) n.textContent = t;
      } else if (mode === 'chip-short') {
        var sh = st.phase === 'avant' ? 'avant le ' + st.tour.titre : st.phase === 'en-cours' ? 'scrutin en cours' : ''; if (n.textContent !== sh) n.textContent = sh;
      } else if (mode === 'chip-lab') {
        var l = label(st); if (n.textContent !== l) n.textContent = l;
      } else if (mode === 'chip-hms') {
        var x = st.phase === 'avant' ? p.j + ' j ' + pad(p.h) + ' h ' + pad(p.m) + ' min ' + pad(p.s) + ' s' : (st.phase === 'termine' ? 'Élection terminée' : 'Scrutin en cours'); if (n.textContent !== x) n.textContent = x;
      }
    }
  }
  var timer = 0;
  function run() { if (timer) return; tick(); timer = setInterval(tick, 1000); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearInterval(timer); timer = 0; } else run(); });
  run();

  window.DL_ELECTIONS = {
    tz: TZ, tours: TOURS, outremer: OUTREMER, state: state, parts: parts, daysTo: daysTo, longDate: longDate, label: label,
    cdHTML: cdHTML, chipText: chipText, tick: tick, parisInstant: parisInstant,
    t1: TOURS[0], t2: TOURS[1],
    resume: function () { return 'Le 1er tour de la présidentielle aura lieu le ' + longDate(TOURS[0].date, true) + ' et le 2nd tour le ' + longDate(TOURS[1].date, true) + ' (annonce de l\'Élysée du 23 décembre 2026).'; }
  };
})();
