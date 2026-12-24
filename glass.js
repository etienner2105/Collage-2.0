/* Liquid Glass : indicateur de sélection glissant, lumière au survol, effet magnétique léger.
   Sans dépendance ; ne touche ni aux rubriques ni aux contenus. */
(function () {
  var glass, ind, tb, lastX = null, raf = 0, mo = null, timer = 0;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)');
  function vis(b) { return b && b.offsetWidth > 0; }
  function place(animate) {
    raf = 0; if (!glass || !tb) return;
    var cur = Array.prototype.filter.call(tb.querySelectorAll('.g-it[aria-current="page"]'), vis)[0];
    if (!cur) { ind.classList.remove('on'); lastX = null; return; }
    var g = glass.getBoundingClientRect(), r = cur.getBoundingClientRect();
    var x = Math.round(r.left - g.left - 1), y = Math.round(r.top - g.top - 1);
    var moved = lastX !== null && Math.abs(x - lastX) > 2;
    ind.style.width = Math.round(r.width) + 'px'; ind.style.height = Math.round(r.height) + 'px';
    ind.style.setProperty('--ix', x + 'px'); ind.style.setProperty('--iy', y + 'px');
    if (animate && moved && !(reduce && reduce.matches)) {
      ind.classList.add('go', 'stretch'); ind.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(1.08,.9)';
      clearTimeout(timer); timer = setTimeout(function () { ind.classList.remove('stretch'); ind.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }, 170);
    } else {
      if (lastX === null) ind.classList.remove('go');
      ind.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      if (lastX === null) requestAnimationFrame(function () { ind.classList.add('go'); });
    }
    ind.classList.add('on'); lastX = x;
  }
  function sync() { if (raf) return; raf = requestAnimationFrame(function () { place(true); }); }
  function init() {
    glass = document.getElementById('glass'); ind = document.getElementById('gInd'); tb = document.getElementById('tabbar');
    if (!glass || !ind || !tb) return;
    if (window.MutationObserver) { mo = new MutationObserver(sync); mo.observe(tb, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current'] }); }
    if (window.ResizeObserver) new ResizeObserver(function () { lastX = null; ind.classList.remove('go'); sync(); }).observe(glass);
    addEventListener('resize', function () { lastX = null; ind.classList.remove('go'); sync(); });
    addEventListener('orientationchange', function () { setTimeout(function () { lastX = null; ind.classList.remove('go'); sync(); }, 250); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastX = null; ind.classList.remove('go'); sync(); });
    document.addEventListener('touchstart', function () { }, { passive: true }); // active :active sur iOS
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      glass.addEventListener('pointermove', function (e) {
        var g = glass.getBoundingClientRect(); glass.style.setProperty('--gx', (e.clientX - g.left) + 'px'); glass.style.setProperty('--gy', (e.clientY - g.top) + 'px'); glass.classList.add('hov');
        if (reduce && reduce.matches) return;
        var b = e.target.closest && e.target.closest('.g-it'); tb.querySelectorAll('.g-it').forEach(function (x) { if (x !== b) { x.style.removeProperty('--mx'); x.style.removeProperty('--my'); } });
        if (b) { var r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .08).toFixed(1) + 'px'); b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .08).toFixed(1) + 'px'); }
      });
      glass.addEventListener('pointerleave', function () { glass.classList.remove('hov'); tb.querySelectorAll('.g-it').forEach(function (x) { x.style.removeProperty('--mx'); x.style.removeProperty('--my'); }); });
    }
    sync();
  }
  window.GLASS = { sync: sync };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();


/* Reflet de lumière qui suit le pointeur sur les cartes (variables CSS --mx/--my), très léger : une seule écoute, rAF. */
(function () {
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var sel = '.panel,.tile,.card,.welcome,.ck-card,.ck-panel,.jx-card,.fiche-card,li.news,.dai-b,.more-it', raf = 0, ev = null;
  function apply() { raf = 0; if (!ev) return; var t = ev.target && ev.target.closest && ev.target.closest(sel); if (!t) return; var r = t.getBoundingClientRect(); t.style.setProperty('--mx', Math.round(ev.clientX - r.left) + 'px'); t.style.setProperty('--my', Math.round(ev.clientY - r.top) + 'px'); }
  document.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; ev = e; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
})();
