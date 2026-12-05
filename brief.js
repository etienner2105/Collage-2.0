/* BRIEF 2027 — les informations les plus importantes du moment, avec leur source.
   Données : brief.json (robot « Brief 2027 », flux RSS publics de la presse politique) + actualités sur David Lisnard déjà suivies par l'application.
   Règle : rien n'est écrit par l'application. Titre, extrait, date, média et lien viennent de la source ; la « nature » est un classement automatique. */
(function () {
  var BASE = 'https://raw.githubusercontent.com/etienner2105/Collage-2.0/data/brief.json';
  var TOPICS = [['all', 'Tout'], ['lisnard', 'David Lisnard'], ['actualite', 'Actualité politique'], ['presidentielle', 'Présidentielle 2027'], ['institutions', 'Institutions']];
  var TLAB = { lisnard: 'David Lisnard', actualite: 'Actualité politique', presidentielle: 'Présidentielle 2027', institutions: 'Institutions' };
  var NAT = { fait: ['Information', 'Fait rapporté par le média'], declaration: ['Déclaration', 'Propos rapportés : ils engagent leur auteur'], commentaire: ['Commentaire', 'Opinion ou analyse du média, pas un fait établi'] };
  var BR = window.BR = { status: 'idle', data: null, at: 0, f: 'all' };
  var A = function () { return window.CKAPI || {}; };
  var e$ = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var okUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  try { var c0 = localStorage.getItem('dl2027-brief'); if (c0) BR.data = JSON.parse(c0); } catch (e) { }
  var dayKey = function (iso) { return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); };
  var fdate = function (iso) { return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); };
  var ftime = function (iso) { return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }); };
  var fdt = function (iso) { return fdate(iso) + ' à ' + ftime(iso); };
  var dayLabel = function (k) { var t = dayKey(new Date().toISOString()), y = dayKey(new Date(Date.now() - 864e5).toISOString()); return k === t ? 'Aujourd\'hui' : k === y ? 'Hier' : new Date(k + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); };
  var fold = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };

  function fetchBrief() {
    var urls = [BASE + '?t=' + Math.floor(Date.now() / 300000), 'brief.json'];
    var go = function (i) { if (i >= urls.length) return Promise.reject(new Error('x')); return fetch(urls[i], { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (!d || !Array.isArray(d.items)) throw 0; return d; }).catch(function () { return go(i + 1); }); };
    return go(0);
  }
  BR.load = function (force) {
    if (BR.status === 'loading' || (!force && BR.status === 'done' && Date.now() - BR.at < 300000)) return;
    BR.status = 'loading'; BR.err = ''; if (force && A().S.tab === 'brief') A().render(true);
    var p1 = fetchBrief().then(function (d) { BR.data = d; try { localStorage.setItem('dl2027-brief', JSON.stringify(d)); } catch (e) { } }).catch(function () { if (!BR.data || !BR.data.generated) BR.err = 'Le robot du Brief n\'a pas encore publié de données.'; });
    var p2 = Promise.resolve(); try { p2 = Promise.resolve(A().loadNews(true, true)); } catch (e) { }
    Promise.all([p1, p2.catch(function () { })]).then(function () { BR.status = 'done'; BR.at = Date.now(); BR.upd = new Date().toISOString(); if (A().S.tab === 'brief') A().render(true); });
  };
  // Fusionne les informations du robot et les actualités Lisnard déjà suivies par l'application.
  function items() {
    var seen = {}, out = [], add = function (x) { var k = String(x.lien || '').replace(/[?#].*$/, ''); if (!x.titre || !okUrl(x.lien) || isNaN(new Date(x.date).getTime()) || seen[k]) return; seen[k] = 1; out.push(x); };
    ((BR.data && BR.data.items) || []).forEach(add);
    var nat = function (x) { return x.type === 'declaration' ? 'declaration' : 'fait'; };
    try { A().newsItems().forEach(function (x) { add({ id: x.id, titre: x.titre, resume: x.resume || '', image: x.image || '', date: x.date, source: x.source, lien: x.lien, topic: 'lisnard', nature: nat(x), couverture: 1 }); }); } catch (e) { }
    return out.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  }
  function une(list) {
    var by = {}; list.forEach(function (i) { by[i.id] = i; });
    var ids = ((BR.data && BR.data.une) || []).filter(function (id) { return by[id]; });
    var res = ids.map(function (id) { return by[id]; });
    if (res.length < 3) { // repli : les plus récentes, hors commentaires, un seul par média
      var src = {}; res.forEach(function (i) { src[i.source] = 1; });
      list.filter(function (i) { return i.nature !== 'commentaire' && !res.some(function (r) { return r.id === i.id; }) && (Date.now() - new Date(i.date)) < 7 * 864e5; }).forEach(function (i) { if (res.length < 3 && !src[i.source]) { src[i.source] = 1; res.push(i); } });
    }
    return res.slice(0, 5);
  }
  var badge = function (n) { var m = NAT[n] || NAT.fait; return '<span class="br-b br-' + (NAT[n] ? n : 'fait') + '" title="' + e$(m[1]) + '">' + m[0] + '</span>'; };
  function card(x, i, big) {
    var img = big && okUrl(x.image) ? '<img class="br-img" src="' + e$(x.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
    return '<article class="br-card' + (big ? ' big' : '') + '">' + img + '<div class="br-body"><div class="br-tags"><span class="br-rk">' + (i + 1) + '</span><span class="br-t">' + e$(TLAB[x.topic] || 'Actualité') + '</span>' + badge(x.nature) + (x.couverture > 1 ? '<span class="br-cov">' + x.couverture + ' médias</span>' : '') + '</div><h3>' + e$(x.titre) + '</h3>'
      + '<p class="br-sum">' + (x.resume ? e$(x.resume) : '<i>Résumé non fourni par la source.</i>') + '</p><p class="br-meta"><b>' + e$(x.source) + '</b> · <time datetime="' + e$(x.date) + '">' + e$(fdt(x.date)) + '</time></p><a class="br-link" href="' + e$(x.lien) + '" target="_blank" rel="noopener noreferrer">Lire l\'article original ↗</a></div></article>';
  }
  BR.view = function () {
    BR.load();
    var all = items(), top = une(all), f = BR.f, list = all.filter(function (x) { return f === 'all' || x.topic === f; });
    var since = Date.now() - 24 * 36e5, retenir = top.filter(function (x) { return new Date(x.date).getTime() >= since; });
    var recent = retenir.length >= 1; if (retenir.length < 3) retenir = top.slice(0, 3);
    var upd = BR.data && BR.data.generated ? BR.data.generated : null, loading = BR.status === 'loading';
    var chips = TOPICS.map(function (t) { return '<button type="button" class="br-chip" aria-pressed="' + (f === t[0]) + '" data-act="br" data-a="f" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    var groups = [], cur = null; list.slice(0, 80).forEach(function (x) { var k = dayKey(x.date); if (!cur || cur.k !== k) { cur = { k: k, items: [] }; groups.push(cur); } cur.items.push(x); });
    var chrono = groups.map(function (g) { return '<div class="br-day"><h4>' + e$(dayLabel(g.k)) + '</h4><ul>' + g.items.map(function (x) { return '<li><time>' + ftime(x.date) + '</time><div><div class="br-tags"><span class="br-t">' + e$(TLAB[x.topic] || 'Actualité') + '</span>' + badge(x.nature) + '</div><a href="' + e$(x.lien) + '" target="_blank" rel="noopener noreferrer">' + e$(x.titre) + '</a><span class="br-meta"><b>' + e$(x.source) + '</b></span></div></li>'; }).join('') + '</ul></div>'; }).join('');
    var st = (BR.data && BR.data.sources) || [];
    return '<div class="br"><header class="br-hero"><span class="br-kick">BRIEF 2027</span><h2>L\'essentiel de l\'actualité politique</h2><p>' + e$(fdate(new Date().toISOString())) + '</p>'
      + '<div class="br-upd"><span>' + (upd ? 'Dernière mise à jour du robot : ' + e$(fdt(upd)) : 'Robot du Brief : pas encore de mise à jour') + '</span><button type="button" class="br-btn" data-act="br" data-a="refresh"' + (loading ? ' disabled' : '') + '>' + (loading ? 'Actualisation…' : 'Actualiser') + '</button></div>'
      + (BR.upd ? '<span class="br-chk">Dernière actualisation sur cet appareil : ' + e$(ftime(BR.upd)) + '</span>' : '') + '</header>'
      + (BR.err && !all.length ? '<div class="br-empty"><b>Aucune information disponible</b><span>' + e$(BR.err) + ' Le robot se lance toutes les 2 heures ; il peut aussi être lancé à la main (GitHub, onglet Actions, « Brief 2027 »).</span></div>' : '')
      + (retenir.length ? '<section class="br-retenir" aria-label="À retenir aujourd\'hui"><h3>À retenir aujourd\'hui</h3>' + (recent ? '' : '<p class="br-note">Rien de nouveau depuis 24 heures : voici les informations les plus récentes.</p>') + '<ul>' + retenir.map(function (x) { return '<li><a href="' + e$(x.lien) + '" target="_blank" rel="noopener noreferrer">' + e$(x.titre) + '</a><span>' + e$(x.source) + ' · ' + e$(ftime(x.date)) + (dayKey(x.date) === dayKey(new Date().toISOString()) ? '' : ' · ' + e$(dayLabel(dayKey(x.date)))) + '</span></li>'; }).join('') + '</ul><p class="br-note">Ces lignes reprennent les titres des sources, sans reformulation.</p></section>' : '')
      + (top.length ? '<section aria-label="L\'essentiel"><h3 class="br-h">L\'essentiel du moment</h3><div class="br-grid">' + top.map(function (x, i) { return card(x, i, true); }).join('') + '</div></section>' : '')
      + '<section aria-label="Chronologie"><h3 class="br-h">Chronologie</h3><div class="br-chips">' + chips + '</div>' + (chrono || '<div class="br-empty"><b>Rien pour ce filtre</b><span>Aucune information récente dans cette catégorie.</span></div>') + '</section>'
      + '<aside class="br-legend"><h4>Comment lire ce Brief</h4><p>' + badge('fait') + ' information rapportée par le média · ' + badge('declaration') + ' propos rapportés, qui engagent leur auteur · ' + badge('commentaire') + ' opinion ou analyse, pas un fait établi.</p><p class="br-note">Le classement est automatique (d\'après le titre et l\'adresse de l\'article) et peut se tromper : ouvrez toujours la source. Les extraits viennent des médias ; certains flux n\'en fournissent pas. Aucune actualité, citation ou déclaration n\'est écrite par DL 2027.</p>'
      + (st.length ? '<details><summary>Sources interrogées</summary><ul>' + st.map(function (s) { return '<li>' + (s.ok ? '✔ ' : '✖ ') + e$(s.source) + (s.ok ? ' : ' + s.trouves + ' article(s)' : ' : indisponible') + '</li>'; }).join('') + '</ul></details>' : '') + '</aside></div>';
  };
  BR.act = function (b) { var a = b.dataset.a; if (a === 'f') BR.f = b.dataset.v; else if (a === 'refresh') { BR.load(true); return; } A().render(true); };
  var css = '.br{display:flex;flex-direction:column;gap:18px;max-width:1080px;margin:0 auto;min-width:0}'
    + '.br-hero{background:linear-gradient(125deg,var(--navy-deep,#141a58),var(--navy,#1d257a) 60%,var(--navy2,#2d38a8));color:#fff;border-radius:var(--radius);padding:clamp(18px,4vw,28px);border-bottom:3px solid var(--gold);display:flex;flex-direction:column;gap:8px}.br-kick{font:700 .72rem var(--font-body);letter-spacing:.2em;text-transform:uppercase;color:#d8cf8f}.br-hero h2{margin:0;font:700 clamp(1.5rem,5vw,2.3rem)/1.15 var(--font-display)}.br-hero p{margin:0;color:#d9dcf5;text-transform:capitalize}.br-upd{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:6px;font-size:.88rem;color:#e6e8fa}.br-chk{font-size:.8rem;color:#c3c8ee}'
    + '.br-btn{min-height:42px;padding:0 18px;border-radius:99px;border:1px solid var(--gold);background:rgba(255,255,255,.1);color:#fff;cursor:pointer;font:700 .9rem var(--font-body)}.br-btn:disabled{opacity:.6;cursor:default}'
    + '.br-retenir{background:var(--surface);border:1px solid var(--line);border-left:5px solid var(--gold);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow)}.br-retenir h3,.br-h{margin:0 0 10px;font:700 1.15rem var(--font-display)}.br-retenir ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.br-retenir li{display:flex;flex-direction:column;gap:2px;padding-left:16px;position:relative}.br-retenir li::before{content:"";position:absolute;left:0;top:.55em;width:7px;height:7px;border-radius:50%;background:var(--gold)}.br-retenir a{font-weight:600;color:var(--fg);text-decoration:none;line-height:1.35}.br-retenir a:hover{text-decoration:underline}.br-retenir li span{font-size:.82rem;color:var(--muted)}'
    + '.br-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px}.br-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);overflow:hidden;display:flex;flex-direction:column;min-width:0;transition:transform .2s}.br-card:hover{transform:translateY(-3px)}.br-img{width:100%;height:150px;object-fit:cover;background:var(--surface2)}.br-body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1}.br-card h3{margin:0;font:700 1.08rem/1.3 var(--font-display);overflow-wrap:anywhere}.br-sum{margin:0;color:var(--muted);font-size:.9rem;line-height:1.5}.br-meta{margin:0;font-size:.82rem;color:var(--muted)}.br-link{margin-top:auto;align-self:flex-start;font-weight:700;font-size:.88rem;color:var(--accent);text-decoration:none;padding:6px 0;min-height:36px;display:inline-flex;align-items:center}.br-link:hover{text-decoration:underline}'
    + '.br-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.br-rk{width:24px;height:24px;border-radius:50%;background:var(--gold);color:#141a58;display:grid;place-items:center;font:700 .8rem var(--font-body)}.br-t{font:700 .68rem var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--gold-ink)}.br-cov{font-size:.72rem;color:var(--muted)}'
    + '.br-b{display:inline-block;font:700 .66rem/1 var(--font-body);letter-spacing:.04em;padding:4px 8px;border-radius:99px;text-transform:uppercase;white-space:nowrap}.br-fait{background:var(--ok-bg);color:var(--ok)}.br-declaration{background:var(--accent-soft);color:var(--accent)}.br-commentaire{background:var(--warn-bg);color:var(--warn)}'
    + '.br-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.br-chip{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;font:500 .88rem var(--font-body)}.br-chip[aria-pressed="true"]{background:var(--navy);color:#fff;border-color:var(--navy);font-weight:700}'
    + '.br-day h4{margin:14px 0 8px;font:700 .8rem var(--font-body);letter-spacing:.1em;text-transform:uppercase;color:var(--gold-ink)}.br-day ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.br-day li{display:flex;gap:12px;padding:12px;background:var(--surface);border:1px solid var(--line);border-radius:12px}.br-day time{flex:none;font:700 .85rem var(--font-body);color:var(--accent);min-width:42px}.br-day li>div{min-width:0;display:flex;flex-direction:column;gap:4px}.br-day a{font-weight:600;color:var(--fg);text-decoration:none;line-height:1.35;overflow-wrap:anywhere}.br-day a:hover{text-decoration:underline}'
    + '.br-empty{display:flex;flex-direction:column;gap:4px;padding:18px;border:1px dashed var(--line);border-radius:14px;color:var(--muted);font-size:.9rem}.br-empty b{color:var(--fg)}.br-legend{background:var(--surface2);border-radius:var(--radius);padding:14px 16px;font-size:.88rem;line-height:1.7}.br-legend h4{margin:0 0 4px;font:700 .95rem var(--font-display)}.br-legend p{margin:0}.br-note{font-size:.8rem;color:var(--muted)}.br-legend details{margin-top:8px}.br-legend summary{cursor:pointer;min-height:32px;display:flex;align-items:center;font-weight:600}.br-legend ul{margin:4px 0;padding-left:18px}'
    + '.br :focus-visible{outline:3px solid var(--gold);outline-offset:2px}@media (prefers-reduced-motion:reduce){.br-card{transition:none}}';
  var st = document.createElement('style'); st.id = 'br-css'; st.textContent = css; document.head.appendChild(st);
})();
