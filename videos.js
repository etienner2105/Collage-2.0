/* DL 2027 — Onglet « Vidéos » : fil vertical (style TikTok) des vidéos qui mentionnent David Lisnard.
   Données : videos-auto.json (robot GitHub Actions : Dailymotion, PeerTube, YouTube) + ajouts manuels de l'équipe
   (réglages « videos-manuelles », synchronisés) − vidéos masquées (« videos-masquees »).
   Aucune vidéo, compte ou statistique n'est inventé : tout vient d'une plateforme ou d'un ajout de l'équipe. */
(function () {
  var D = document;
  var BASE = 'https://raw.githubusercontent.com/etienner2105/Collage-2.0/data/';
  var A = function () { return window.CKAPI || {}; };
  var ESC = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var okUrl = function (u) { return /^https:\/\//i.test(u || '') ? u : ''; };
  var CATS = [['all', 'Toutes les vidéos'], ['interviews', 'Interviews'], ['discours', 'Discours et meetings'], ['actus', 'Actualités et médias'], ['extraits', 'Extraits et réactions'], ['reseaux', 'Réseaux sociaux']];
  var PLAT = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', dailymotion: 'Dailymotion', peertube: 'PeerTube' };
  var ST = { auto: null, loaded: false, err: '', maj: '', statuts: [], filter: 'all', long: false, n: 8, active: null, sound: false, form: false, busy: false };
  var VID = window.VID = {};
  var root, feed, timer, io, sig = '';

  function css() {
    if (D.getElementById('vid-css')) return;
    var s = D.createElement('style'); s.id = 'vid-css';
    s.textContent = [
      '.vid{--vt:0px;--vb:0px;position:fixed;left:0;right:0;top:var(--vt);bottom:var(--vb);z-index:5;display:flex;flex-direction:column;background:#0d0c3d;color:#fff;font-family:var(--font-body,inherit);overflow:hidden}',
      '.vid *{box-sizing:border-box}',
      '.vid-top{position:absolute;left:0;right:0;top:0;z-index:4;padding:10px 12px 22px;background:linear-gradient(#0d0c3dEE,#0d0c3d00);display:flex;gap:8px;align-items:center;pointer-events:none}',
      '.vid-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0;pointer-events:auto;-webkit-overflow-scrolling:touch}',
      '.vid-chips::-webkit-scrollbar{display:none}',
      '.vid-chip{flex:none;border:1px solid rgba(255,255,255,.28);background:rgba(13,12,61,.62);color:#fff;border-radius:999px;padding:8px 13px;font:600 .82rem/1 var(--font-body,inherit);cursor:pointer;white-space:nowrap;display:flex;gap:6px;align-items:center}',
      '.vid-chip i{font-style:normal;opacity:.7;font-weight:500}',
      '.vid-chip[aria-pressed="true"]{background:var(--grad-gold);color:#17157a;border-color:transparent}',
      '.vid-chip[aria-pressed="true"] i{opacity:.75}',
      '.vid-add{pointer-events:auto;flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(13,12,61,.62);color:#fff;font-size:1.3rem;cursor:pointer;line-height:1}',
      '.vid-feed{flex:1;min-height:0;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
      '.vid-feed::-webkit-scrollbar{display:none}',
      '.vid-s{position:relative;height:100%;min-height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;display:flex;flex-direction:column;justify-content:center}',
      '.vid-bg{position:absolute;inset:0;z-index:0;background:var(--hex),linear-gradient(160deg,#221fa4,#4b51d9 60%,#17157a);background-size:56px 98px,cover;background-position:center}',
      '.vid-bg img{width:100%;height:100%;object-fit:cover;opacity:.28}',
      '.vid-stage{position:relative;z-index:1;margin:0 auto;background:#000 center/cover}',
      '.vid-s.h .vid-stage{width:100%;max-width:100%;aspect-ratio:16/9;border-radius:0}',
      '.vid-s.v .vid-stage{height:calc(100% - 8px);aspect-ratio:9/16;max-width:100%}',
      '.vid-stage img.p{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s}',
      '.vid-stage img.p.on{opacity:1}',
      '.vid-ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:var(--hex),linear-gradient(160deg,#221fa4,#4b51d9);background-size:56px 98px,cover;font:800 1.1rem var(--font-display,inherit);letter-spacing:.06em;text-transform:uppercase;text-align:center;padding:16px}',
      '.vid-ph small{font:500 .75rem var(--font-body,inherit);text-transform:none;letter-spacing:0;opacity:.85}',
      '.vid-fb{position:absolute;left:8px;right:8px;bottom:8px;z-index:3;width:max-content;max-width:calc(100% - 16px);font:600 .72rem var(--font-body,inherit);color:#fff;background:rgba(13,12,61,.78);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:6px 11px;text-decoration:none;}',
      '.vid-fb{opacity:1;pointer-events:auto}',
      '.vid-play{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border:0;background:transparent;cursor:pointer;color:#fff}',
      '.vid-play span{width:64px;height:64px;border-radius:50%;background:rgba(13,12,61,.62);border:2px solid rgba(255,255,255,.7);display:flex;align-items:center;justify-content:center}',
      '.vid-stage video{z-index:1;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}',
      '.vid-err{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:20px;background:rgba(13,12,61,.9);font-size:.9rem;line-height:1.5}',
      '.vid-err a{color:#17157a;background:var(--grad-gold);border-radius:999px;padding:9px 16px;font-weight:700;text-decoration:none}',
      '.vid-stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}',
      '.vid-info{position:relative;z-index:2;padding:12px 74px 14px 16px;max-width:560px;width:100%;margin:0 auto}',
      '.vid-s.v .vid-info{position:absolute;left:0;right:0;bottom:0;margin:0;max-width:none;padding:60px 74px 16px 16px;background:linear-gradient(#0d0c3d00,#0d0c3dE6 55%);pointer-events:none}',
      '.vid-acc{font:700 .95rem var(--font-display,inherit);display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.vid-pf{font:600 .68rem var(--font-body,inherit);letter-spacing:.08em;text-transform:uppercase;background:var(--grad-gold);color:#17157a;border-radius:6px;padding:3px 7px}',
      '.vid-date{font-size:.78rem;opacity:.8;margin-top:3px}',
      '.vid-t{font:700 1rem/1.3 var(--font-display,inherit);margin:6px 0 2px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
      '.vid-d{font-size:.84rem;line-height:1.4;opacity:.88;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}',
      '.vid-cat{font-size:.72rem;opacity:.75;margin-top:5px}',
      '.vid-rail{position:absolute;right:10px;bottom:18px;display:flex;flex-direction:column;gap:12px;z-index:3}',
      '.vid-s.h .vid-rail{bottom:12px}',
      '.vid-b{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(13,12,61,.7);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none;font-size:1.05rem;pointer-events:auto}',
      '.vid-b:hover{border-color:var(--gold)}',
      '.vid-b svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.vid-n{position:absolute;right:12px;top:62px;z-index:3;font:600 .72rem var(--font-body,inherit);background:rgba(13,12,61,.62);border-radius:999px;padding:4px 9px;pointer-events:none}',
      '.vid-empty{margin:auto;max-width:440px;text-align:center;padding:84px 24px 24px;line-height:1.5;overflow-y:auto}',
      '.vid-empty h2{font:800 1.4rem var(--font-display,inherit);margin:0 0 10px;background:var(--grad-gold);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.vid-empty p{opacity:.88;margin:8px 0;font-size:.92rem}',
      '.vid-empty .btn{margin-top:10px}',
      '.vid-more{height:80px;display:flex;align-items:center;justify-content:center;opacity:.6;font-size:.8rem}',
      '.vid-sheet{position:absolute;inset:0;z-index:8;background:rgba(13,12,61,.78);display:flex;align-items:flex-end;justify-content:center}',
      '.vid-form{background:#17157a;border:1px solid rgba(255,255,255,.2);border-radius:18px 18px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));width:100%;max-width:520px;max-height:92%;overflow-y:auto}',
      '.vid-form h3{margin:0 0 4px;font:800 1.1rem var(--font-display,inherit)}',
      '.vid-form p{font-size:.8rem;opacity:.8;margin:4px 0 10px;line-height:1.4}',
      '.vid-form label{display:block;font-size:.78rem;font-weight:600;margin:10px 0 4px}',
      '.vid-form input,.vid-form select,.vid-form textarea{width:100%;font:inherit;font-size:16px;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff}',
      '.vid-form select option{color:#111}',
      '.vid-row{display:flex;gap:8px;margin-top:14px}',
      '.vid-row .btn{flex:1}',
      '.vid-msg{font-size:.8rem;margin-top:8px;color:#f6d77d;min-height:1em}',
      '@media (min-width:900px){.vid-stage{border-radius:12px;overflow:hidden}.vid{position:relative;left:auto;right:auto;top:auto;bottom:auto;height:var(--vh,80vh);max-width:470px;margin:6px auto;border-radius:22px;border:1px solid rgba(255,255,255,.18);box-shadow:0 24px 60px rgba(23,21,122,.35)}.vid-s.h .vid-stage{border-radius:10px;width:calc(100% - 24px)}}',
      '@media (prefers-reduced-motion:reduce){.vid-stage img.p{transition:none}}'
    ].join('\n');
    D.head.appendChild(s);
  }

  /* ---------- données ---------- */
  function extra(id) { try { return (A().S.extra || {})[id] || {}; } catch (e) { return {}; } }
  function manual() { var d = extra('videos-manuelles'); return Array.isArray(d.items) ? d.items : []; }
  function hidden() { var d = extra('videos-masquees'); return Array.isArray(d.keys) ? d.keys : []; }
  function load(force) {
    if (ST.busy) return; ST.busy = true;
    var done = function () { ST.busy = false; ST.loaded = true; if (root && root.isConnected) refresh(true); };
    fetch(BASE + 'videos-auto.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
    }).then(function (j) {
      if (j && Array.isArray(j.videos)) { ST.auto = j.videos; ST.maj = j.maj || ''; ST.statuts = j.statuts || []; ST.err = ''; try { localStorage.setItem('dl2027-videos', JSON.stringify(j)); } catch (e) { } }
      else throw new Error('format');
      done();
    }).catch(function (e) {
      if (!ST.auto) { try { var j = JSON.parse(localStorage.getItem('dl2027-videos') || 'null'); if (j && j.videos) { ST.auto = j.videos; ST.maj = j.maj || ''; ST.statuts = j.statuts || []; } } catch (e2) { } }
      ST.err = ST.auto ? '' : (String(e && e.message || e) === 'HTTP 404' ? 'pas encore de données' : 'hors connexion ou source indisponible');
      done();
    });
  }
  function validManual(v) { return v && v.id && v.plateforme && PLAT[v.plateforme] && okUrl(v.url) && v.titre && !isNaN(Date.parse(v.date)); }
  function all() {
    var hid = {}, seen = {}, out = [];
    hidden().forEach(function (k) { hid[k] = 1; });
    manual().filter(validManual).map(function (v) { var c = {}; for (var k in v) c[k] = v[k]; c.manuel = true; c.cle = c.plateforme + ':' + c.id; return c; }).concat((ST.auto || []).filter(function (v) { return v && v.plateforme !== 'dailymotion' && v.cle && okUrl(v.url) && v.date; }))
      .forEach(function (v) { if (hid[v.cle] || seen[v.cle]) return; seen[v.cle] = 1; out.push(v); });
    return out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  var MAXC = 180; // capsules : 3 minutes au plus ; durée inconnue (ajout manuel, TikTok, Instagram) = acceptée
  function capsule(v) { return ST.long || !v.duree || v.duree <= MAXC || v.format === 'short' || v.plateforme === 'tiktok' || v.plateforme === 'instagram'; }
  function inCat(v, c) { if (c === 'all') return true; if (c === 'reseaux') return v.categorie === 'reseaux' || v.plateforme === 'tiktok' || v.plateforme === 'instagram' || v.format === 'short'; return v.categorie === c; }

  /* ---------- rendu ---------- */
  var IC = {
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>',
    snd: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
    hide: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.7M6.6 6.6C3.9 8.4 2.5 12 2.5 12S6 18 12 18a9.6 9.6 0 0 0 4-.9"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="30" height="30" fill="#fff"><path d="M8 5v14l11-7z"/></svg>'
  };
  function fdate(iso) { var d = new Date(iso); if (isNaN(d)) return ''; var days = (Date.now() - d.getTime()) / 864e5; var abs = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); if (days >= 0 && days < 1) return 'Aujourd’hui · ' + abs; if (days >= 1 && days < 2) return 'Hier · ' + abs; return abs; }
  function slide(v, i, n) {
    var vert = !!v.vertical || v.plateforme === 'tiktok', yt = v.plateforme === 'youtube';
    var poster = okUrl(v.miniature) || (yt ? 'https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg' : '');
    var cat = (CATS.filter(function (c) { return c[0] === v.categorie; })[0] || [0, ''])[1];
    return '<section class="vid-s ' + (vert ? 'v' : 'h') + '" data-k="' + ESC(v.cle) + '" data-i="' + i + '" aria-label="' + ESC(v.titre) + '">'
      + '<div class="vid-bg">' + (poster ? '<img src="' + ESC(poster) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '') + '</div>'
      + '<div class="vid-stage">' + (poster ? '<img class="p" src="' + ESC(poster) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.classList.add(\'on\')" onerror="this.remove()">' : '')
      + '<a class="vid-fb" href="' + ESC(okUrl(v.url)) + '" target="_blank" rel="noopener noreferrer">Ne se lance pas ? Ouvrir sur ' + ESC(PLAT[v.plateforme] || 'la plateforme') + '</a>'
      + '<div class="vid-ph"' + (poster ? ' hidden' : '') + '>' + ESC(PLAT[v.plateforme] || v.plateforme) + '<small>Touchez pour lire</small></div>'
      + '<button class="vid-play" type="button" data-a="play" aria-label="Lire la vidéo"><span>' + IC.play + '</span></button></div>'
      + '<div class="vid-info"><div class="vid-acc"><span>' + ESC(v.compte ? (v.plateforme === 'tiktok' || v.plateforme === 'instagram' ? '@' + String(v.compte).replace(/^@/, '') : v.compte) : 'Compte non indiqué') + '</span><span class="vid-pf">' + ESC(PLAT[v.plateforme] || v.plateforme) + '</span></div>'
      + '<div class="vid-date">' + ESC(fdate(v.date)) + '</div><div class="vid-t">' + ESC(v.titre) + '</div>' + (v.description && v.description !== v.titre ? '<div class="vid-d">' + ESC(v.description) + '</div>' : '')
      + '<div class="vid-cat">' + ESC(cat) + (v.manuel ? ' · ajoutée par l’équipe' : ' · classement automatique') + '</div></div>'
      + '<div class="vid-rail"><a class="vid-b" href="' + ESC(okUrl(v.url)) + '" target="_blank" rel="noopener noreferrer" title="Ouvrir l’original" aria-label="Ouvrir la vidéo originale">' + IC.ext + '</a>'
      + '<button class="vid-b" type="button" data-a="share" title="Partager" aria-label="Partager">' + IC.share + '</button>'
      + ((yt || native(v)) ? '<button class="vid-b" type="button" data-a="snd" title="Son" aria-label="Activer ou couper le son">' + (ST.sound ? IC.snd : IC.mute) + '</button>' : '')
      + (A().S && A().S.canWrite ? '<button class="vid-b" type="button" data-a="hide" title="Masquer cette vidéo" aria-label="Masquer cette vidéo">' + IC.hide + '</button>' : '') + '</div>'
      + '<div class="vid-n">' + (i + 1) + ' / ' + n + '</div></section>';
  }
  function chips(list) {
    return '<div class="vid-top"><div class="vid-chips" role="group" aria-label="Filtres">' + CATS.map(function (c) {
      var n = list.filter(function (v) { return inCat(v, c[0]); }).length;
      return '<button type="button" class="vid-chip" data-a="f" data-f="' + c[0] + '" aria-pressed="' + (ST.filter === c[0]) + '">' + c[1] + ' <i>' + n + '</i></button>';
    }).join('') + '<button type="button" class="vid-chip" data-a="long" aria-pressed="' + ST.long + '" title="Inclure aussi les vidéos de plus de 3 minutes">+ longues vidéos</button></div>' + (A().S && A().S.canWrite ? '<button type="button" class="vid-add" data-a="add" aria-label="Ajouter une vidéo" title="Ajouter une vidéo (TikTok, Instagram, YouTube…)">+</button>' : '') + '</div>';
  }
  function emptyHtml(list) {
    var why = !ST.loaded ? '<p>Chargement des vidéos…</p>' : list.length ? '<p>Aucune capsule dans cette catégorie pour le moment (touchez « + longues vidéos » pour tout voir).</p>'
      : '<p>Aucune vidéo n’a encore été collectée.' + (ST.err ? ' (' + ESC(ST.err) + ')' : '') + '</p><p>Le robot interroge Dailymotion, PeerTube et YouTube toutes les deux heures et ne garde que les vidéos dont le titre, la description ou les tags citent « Lisnard ». TikTok et Instagram n’offrent pas de recherche gratuite : ajoutez-les avec le bouton +.</p>';
    return '<div class="vid-empty"><h2>Vidéos</h2>' + why + (A().S && A().S.canWrite ? '<button class="btn primary" type="button" data-a="add">Ajouter une vidéo</button>' : '') + '</div>';
  }
  function buildSig(list) { return [ST.filter, ST.long, ST.n, ST.loaded, ST.err, A().S && A().S.canWrite, list.map(function (v) { return v.cle; }).join(',')].join('|'); }
  function refresh(force) {
    if (!root) return;
    var list = all().filter(capsule), cur = list.filter(function (v) { return inCat(v, ST.filter); });
    var s = buildSig(list); if (!force && s === sig) return;
    sig = s;
    var keep = ST.active, pos = feed ? feed.scrollTop : 0, sheet = root.querySelector('.vid-sheet');
    unmount();
    var shown = cur.slice(0, ST.n);
    root.innerHTML = chips(list) + (shown.length ? '<div class="vid-feed" tabindex="0">' + shown.map(function (v, i) { return slide(v, i, cur.length); }).join('') + (cur.length > shown.length ? '<div class="vid-more" data-more>Chargement…</div>' : '') + '</div>' : emptyHtml(list));
    feed = root.querySelector('.vid-feed'); if (feed && feed.clientHeight >= 80) feed.dataset.w = 1; if (sheet && ST.form) form();
    if (feed) { feed.scrollTop = pos; watch(); if (keep) { var el = feed.querySelector('[data-k="' + CSS.escape(keep) + '"]'); if (el) feed.scrollTop = el.offsetTop; } }
  }

  /* ---------- lecture : une seule vidéo montée, celle qui est visible ---------- */
  function src(v, sound) {
    var id = encodeURIComponent(v.id), m = sound ? 0 : 1;
    if (v.plateforme === 'youtube') return 'https://www.youtube.com/embed/' + id + '?autoplay=1&mute=' + m + '&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&loop=1&playlist=' + id;
    if (v.plateforme === 'dailymotion') return 'https://www.dailymotion.com/embed/video/' + id + '?autoplay=1&mute=1&queue-enable=false&sharing-enable=false';
    if (v.plateforme === 'peertube') { var e = okUrl(v.embed); return e ? e + (e.indexOf('?') < 0 ? '?' : '&') + 'autoplay=1&muted=1&warningTitle=0' : ''; }
    if (v.plateforme === 'tiktok') return 'https://www.tiktok.com/embed/v2/' + id;
    if (v.plateforme === 'instagram') return (okUrl(v.embed) || v.url.replace(/\/?(\?.*)?$/, '/embed'));
    return '';
  }
  function byKey(k) { return all().filter(function (v) { return v.cle === k; })[0]; }
  function unmount() { if (!root) return; root.querySelectorAll('.vid-stage video').forEach(function (f) { try { f.pause(); f.removeAttribute('src'); f.load(); } catch (e) { } f.remove(); }); root.querySelectorAll('.vid-stage .vid-err').forEach(function (f) { f.remove(); }); root.querySelectorAll('.vid-stage iframe').forEach(function (f) { f.remove(); }); root.querySelectorAll('.vid-play').forEach(function (b) { b.hidden = false; }); root.querySelectorAll('.vid-s.live').forEach(function (x) { x.classList.remove('live'); }); }
  function native(v) { return !!(v.mp4 || v.hls); }
  function fail(el, v) {
    var st = el.querySelector('.vid-stage'); if (!st || st.querySelector('.vid-err')) return;
    var d = D.createElement('div'); d.className = 'vid-err'; d.innerHTML = 'Cette vidéo ne peut pas être lue ici.<br><a href="' + ESC(okUrl(v.url)) + '" target="_blank" rel="noopener noreferrer">Ouvrir sur ' + ESC(PLAT[v.plateforme] || 'la plateforme') + '</a>'; st.appendChild(d);
  }
  function mountNative(el, v, tryHls) {
    var st = el.querySelector('.vid-stage'), vd = D.createElement('video');
    var u = tryHls ? v.hls : (v.mp4 || v.hls);
    if (tryHls && !vd.canPlayType('application/vnd.apple.mpegurl')) return fail(el, v);
    vd.muted = !ST.sound; vd.defaultMuted = !ST.sound; vd.loop = true; vd.autoplay = true; vd.preload = 'auto';
    vd.setAttribute('playsinline', ''); vd.setAttribute('webkit-playsinline', ''); vd.setAttribute('controlslist', 'nodownload');
    vd.poster = okUrl(v.miniature) || ''; vd.src = u;
    vd.addEventListener('loadedmetadata', function () { if (vd.videoWidth) { el.classList.toggle('v', vd.videoHeight > vd.videoWidth * 1.15); el.classList.toggle('h', !(vd.videoHeight > vd.videoWidth * 1.15)); } });
    vd.addEventListener('error', function () { if (!tryHls && v.hls && v.mp4) { vd.remove(); mountNative(el, v, true); } else fail(el, v); });
    vd.addEventListener('click', function () { if (vd.paused) vd.play().catch(function () { }); else vd.pause(); });
    st.appendChild(vd); el.querySelector('.vid-play').hidden = true; el.classList.add('live'); ST.active = v.cle;
    var pr = vd.play(); if (pr && pr.catch) pr.catch(function () { if (!vd.muted) { vd.muted = true; ST.sound = false; vd.play().catch(function () { vd.controls = true; }); } else vd.controls = true; });
    setTimeout(function () { if (vd.isConnected && vd.readyState < 2 && !vd.error) vd.controls = true; }, 4000);
  }
  function mount(el, byTap) {
    if (!el || !el.isConnected) return; var v = byKey(el.dataset.k); if (!v) return;
    unmount();
    if (native(v)) return mountNative(el, v, false);
    // lecteurs externes : seul YouTube démarre seul ; les autres attendent un toucher (obligatoire sur iPhone)
    if (!byTap && v.plateforme !== 'youtube') return;
    var u = src(v, ST.sound); if (!u) return;
    var st = el.querySelector('.vid-stage'), f = D.createElement('iframe');
    f.src = u; f.title = v.titre; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    st.appendChild(f); el.querySelector('.vid-play').hidden = true; el.classList.add('live'); ST.active = v.cle;
  }
  function watch() {
    if (io) io.disconnect();
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (es) {
      if (!feed || feed.clientHeight < 80) return;
      es.forEach(function (e) {
        var el = e.target;
        if (e.intersectionRatio >= 0.6) {
          ST.active = el.dataset.k; clearTimeout(timer);
          var i = +el.dataset.i; if (i >= ST.n - 3) { ST.n += 8; sig = ''; var k = ST.active; setTimeout(function () { refresh(true); }, 60); return; }
          timer = setTimeout(function () { if (ST.active === el.dataset.k && !D.hidden && root && root.isConnected) mount(el); }, 350);
        } else if (el.querySelector('iframe,video')) { var vv = el.querySelector('video'); if (vv) { try { vv.pause(); vv.removeAttribute('src'); vv.load(); } catch (x) { } vv.remove(); } var ff = el.querySelector('iframe'); if (ff) ff.remove(); var ee = el.querySelector('.vid-err'); if (ee) ee.remove(); el.querySelector('.vid-play').hidden = false; el.classList.remove('live'); }
      });
    }, { root: feed, threshold: [0, 0.6, 1] });
    feed.querySelectorAll('.vid-s').forEach(function (s) { io.observe(s); });
  }

  /* ---------- ajout manuel ---------- */
  function parseUrl(u) {
    u = String(u || '').trim(); var m;
    if (!/^https?:\/\//i.test(u)) return null;
    if ((m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u))) return { plateforme: 'youtube', id: m[1], vertical: /\/shorts\//.test(u), url: /\/shorts\//.test(u) ? 'https://www.youtube.com/shorts/' + m[1] : 'https://www.youtube.com/watch?v=' + m[1] };
    if ((m = /tiktok\.com\/@([\w.\-]+)\/video\/(\d+)/.exec(u))) return { plateforme: 'tiktok', id: m[2], compte: m[1], vertical: true, url: 'https://www.tiktok.com/@' + m[1] + '/video/' + m[2] };
    if (/(vm|vt)\.tiktok\.com|tiktok\.com\/t\//.test(u)) return { erreur: 'Lien court TikTok : ouvrez-le dans le navigateur et copiez l’adresse complète (tiktok.com/@compte/video/…).' };
    if ((m = /instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/.exec(u))) { var t = m[1] === 'reels' ? 'reel' : m[1]; return { plateforme: 'instagram', id: m[2], vertical: t === 'reel', url: 'https://www.instagram.com/' + t + '/' + m[2] + '/', embed: 'https://www.instagram.com/' + t + '/' + m[2] + '/embed' }; }
    if ((m = /(?:dailymotion\.com\/video\/|dai\.ly\/)([a-z0-9]+)/i.exec(u))) return { plateforme: 'dailymotion', id: m[1], url: 'https://www.dailymotion.com/video/' + m[1] };
    return { erreur: 'Plateforme non reconnue : YouTube, TikTok, Instagram ou Dailymotion.' };
  }
  function tmo(p, ms) { return Promise.race([p, new Promise(function (_, r) { setTimeout(function () { r(new Error('délai')); }, ms); })]); }
  async function meta(p) {
    try {
      if (p.plateforme === 'youtube') { var j = await tmo(fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(p.url)).then(function (r) { return r.json(); }), 6000); return { titre: j.title, compte: j.author_name, miniature: j.thumbnail_url }; }
      if (p.plateforme === 'tiktok') { var t = await tmo(fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(p.url)).then(function (r) { return r.json(); }), 6000); return { titre: t.title, compte: t.author_unique_id || t.author_name, miniature: t.thumbnail_url }; }
      if (p.plateforme === 'dailymotion') { var d = await tmo(fetch('https://api.dailymotion.com/video/' + p.id + '?fields=title,description,created_time,owner.screenname,thumbnail_480_url,aspect_ratio').then(function (r) { return r.json(); }), 6000); return { titre: d.title, description: d.description, compte: d['owner.screenname'], miniature: d.thumbnail_480_url, date: d.created_time ? new Date(d.created_time * 1000).toISOString() : '' }; }
    } catch (e) { }
    return {};
  }
  function form() {
    var old = root.querySelector('.vid-sheet'); if (old) old.remove(); ST.form = true;
    var s = D.createElement('div'); s.className = 'vid-sheet';
    s.innerHTML = '<form class="vid-form" novalidate><h3>Ajouter une vidéo</h3><p>Collez le lien d’une vidéo TikTok, Instagram, YouTube ou Dailymotion qui parle de David Lisnard. Elle sera lue via le lecteur officiel de la plateforme et visible par toute l’équipe.</p>'
      + '<label for="vf-u">Lien de la vidéo</label><input id="vf-u" name="u" type="url" inputmode="url" autocomplete="off" placeholder="https://www.tiktok.com/@compte/video/…" required>'
      + '<label for="vf-t">Titre (rempli automatiquement si possible)</label><input id="vf-t" name="t" type="text" maxlength="180">'
      + '<label for="vf-a">Compte / chaîne</label><input id="vf-a" name="a" type="text" maxlength="80">'
      + '<label for="vf-d">Date de publication</label><input id="vf-d" name="d" type="date">'
      + '<label for="vf-c">Catégorie</label><select id="vf-c" name="c"><option value="reseaux">Réseaux sociaux</option><option value="extraits">Extraits et réactions</option><option value="interviews">Interviews</option><option value="discours">Discours et meetings</option><option value="actus">Actualités et médias</option></select>'
      + '<div class="vid-msg" role="status"></div><div class="vid-row"><button class="btn" type="button" data-a="cancel">Annuler</button><button class="btn primary" type="submit">Ajouter</button></div></form>';
    root.appendChild(s);
  }
  async function submit(f) {
    var msg = f.querySelector('.vid-msg'), say = function (t) { msg.textContent = t; };
    var p = parseUrl(f.u.value); if (!p) return say('Collez un lien complet commençant par https://'); if (p.erreur) return say(p.erreur);
    var cle = p.plateforme + ':' + p.id;
    if (all().some(function (v) { return v.cle === cle; })) return say('Cette vidéo est déjà dans le fil.');
    say('Récupération des informations…');
    var m = await meta(p);
    var titre = (f.t.value || m.titre || '').trim(), compte = (f.a.value || m.compte || p.compte || '').trim();
    if (!titre) { say('Indiquez un titre : la plateforme n’a pas renvoyé d’informations automatiquement.'); f.t.focus(); return; }
    var date = f.d.value ? new Date(f.d.value + 'T12:00:00').toISOString() : (m.date || new Date().toISOString());
    var it = { id: p.id, plateforme: p.plateforme, titre: titre.slice(0, 180), description: String(m.description || '').slice(0, 400), compte: compte.slice(0, 80), date: date, url: p.url, embed: p.embed || '', miniature: okUrl(m.miniature), vertical: !!p.vertical, categorie: f.c.value, ajoutePar: (A().S.me && A().S.me.name) || '', ajouteLe: new Date().toISOString() };
    var items = manual().filter(function (x) { return x.id !== it.id || x.plateforme !== it.plateforme; }).concat([it]);
    try { await A().put('reglages', 'videos-manuelles', { items: items }); } catch (e) { return say('Enregistrement impossible : ' + (e && e.message || 'erreur réseau')); }
    ST.form = false; ST.filter = 'all'; sig = ''; refresh(true);
  }
  async function hide(k) {
    var keys = hidden().filter(function (x) { return x !== k; }).concat([k]); var v = byKey(k);
    try {
      await A().put('reglages', 'videos-masquees', { keys: keys });
      if (v && v.manuel) await A().put('reglages', 'videos-manuelles', { items: manual().filter(function (x) { return x.plateforme + ':' + x.id !== k; }) });
    } catch (e) { }
    sig = ''; refresh(true);
  }

  /* ---------- événements ---------- */
  function bind() {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || !root.contains(b)) return; var a = b.dataset.a, s = b.closest('.vid-s');
      if (a === 'f') { ST.filter = b.dataset.f; ST.n = 8; ST.active = null; sig = ''; refresh(true); if (feed) feed.scrollTop = 0; }
      else if (a === 'long') { ST.long = !ST.long; ST.n = 8; ST.active = null; sig = ''; refresh(true); if (feed) feed.scrollTop = 0; }
      else if (a === 'play') mount(s, true);
      else if (a === 'share') { var v = byKey(s.dataset.k); if (v && window.FX3) FX3.share({ title: v.titre, text: v.titre + (v.compte ? ' — ' + v.compte : ''), url: v.url }); }
      else if (a === 'snd') { ST.sound = !ST.sound; var nv = s.querySelector('video'); if (nv) { nv.muted = !ST.sound; if (ST.sound) nv.play().catch(function () { }); } var fr = s.querySelector('iframe'); if (fr && fr.contentWindow) { try { fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: ST.sound ? 'unMute' : 'mute', args: [] }), '*'); if (ST.sound) fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*'); } catch (x) { } } root.querySelectorAll('[data-a="snd"]').forEach(function (x) { x.innerHTML = ST.sound ? IC.snd : IC.mute; }); }
      else if (a === 'hide') { if (b.dataset.sure) hide(s.dataset.k); else { b.dataset.sure = 1; b.title = 'Touchez encore pour confirmer'; b.style.borderColor = '#f1a257'; setTimeout(function () { delete b.dataset.sure; b.style.borderColor = ''; }, 3000); } }
      else if (a === 'add') form();
      else if (a === 'cancel') { ST.form = false; var sh = root.querySelector('.vid-sheet'); if (sh) sh.remove(); }
    });
    root.addEventListener('submit', function (e) { e.preventDefault(); submit(e.target); });
    root.addEventListener('keydown', function (e) {
      if (!feed || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      var h = feed.clientHeight; if (e.key === 'ArrowDown' || e.key === 'j') { feed.scrollBy({ top: h, behavior: 'smooth' }); e.preventDefault(); } else if (e.key === 'ArrowUp' || e.key === 'k') { feed.scrollBy({ top: -h, behavior: 'smooth' }); e.preventDefault(); }
    });
  }
  function layout() {
    if (!root || !root.isConnected) return;
    var tb = D.querySelector('.topbar'), tab = D.querySelector('.tabbar'), top = 0, bot = 0;
    if (tb) { var r = tb.getBoundingClientRect(); top = Math.max(0, r.bottom); }
    if (tab && getComputedStyle(tab).display !== 'none') { bot = Math.max(0, innerHeight - tab.getBoundingClientRect().top); }
    root.style.setProperty('--vt', top + 'px'); root.style.setProperty('--vb', bot + 'px');
    if (feed && feed.clientHeight >= 80 && !feed.dataset.w) { feed.dataset.w = 1; watch(); }
    root.style.setProperty('--vh', Math.max(420, innerHeight - root.getBoundingClientRect().top - 18) + 'px');
  }
  D.addEventListener('visibilitychange', function () {
    if (!root || !root.isConnected) return;
    if (D.hidden) unmount(); else { var el = ST.active && feed && feed.querySelector('[data-k="' + CSS.escape(ST.active) + '"]'); if (el) setTimeout(function () { mount(el); }, 300); }
  });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', function () { setTimeout(layout, 200); });

  /* ---------- point d'entrée appelé par render() ---------- */
  VID.show = function (v) {
    css();
    if (!root) { root = D.createElement('div'); root.className = 'vid'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Fil de vidéos sur David Lisnard'); bind(); sig = ''; }
    var wasIn = root.parentNode === v;
    if (!wasIn) { v.innerHTML = ''; v.appendChild(root); unmount(); if (feed && feed.isConnected) watch(); }
    layout();
    if (!ST.loaded && !ST.busy) load(); else if (!ST.busy && ST.loaded && !wasIn) load();
    refresh(!root.firstChild);
    layout(); setTimeout(layout, 350); setTimeout(layout, 1500);
    if (!wasIn) { var el = feed && ST.active && feed.querySelector('[data-k="' + CSS.escape(ST.active) + '"]'); if (feed && el) { feed.scrollTop = el.offsetTop; } }
  };
  VID.state = ST; VID.all = all; VID.parseUrl = parseUrl;
})();
