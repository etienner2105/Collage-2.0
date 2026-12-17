// Cockpit 27 : récupère des données publiques et n'écrit que ce qui passe des contrôles.
//  - sondages : tableaux de la page Wikipédia « Liste de sondages sur l'élection présidentielle française de 2027 » (reprise, à vérifier auprès de l'institut)
//  - résultats par département 2022 (1er et 2nd tour) : fichiers officiels du ministère de l'Intérieur sur data.gouv.fr, contrôlés contre les résultats nationaux
//  - fond de carte des départements : dépôt public france-geojson
// Rien n'est inventé : une source illisible ou incohérente est ignorée et signalée dans « statuts ».
// Usage : node scripts/fetch-cockpit.mjs <dossier-de-sortie>
import fs from 'node:fs';
import path from 'node:path';

const UA = 'Mozilla/5.0 (compatible; DL2027-cockpit/1.0; +https://github.com/etienner2105/Collage-2.0)';
const WIKI = "https://fr.wikipedia.org";
const POLL_PAGE = "Liste_de_sondages_sur_l'élection_présidentielle_française_de_2027";
// Résultats nationaux officiels (Conseil constitutionnel) servant de contrôle aux fichiers départementaux.
export const CHECKS = { '2022-t1': { 'MACRON': 27.85, 'LE PEN': 23.15, 'MÉLENCHON': 21.95 }, '2022-t2': { 'MACRON': 58.55, 'LE PEN': 41.45 } };

const MONTHS = { janv: 1, janvier: 1, févr: 2, fevr: 2, février: 2, fevrier: 2, mars: 3, avr: 4, avril: 4, mai: 5, juin: 6, juil: 7, juillet: 7, août: 8, aout: 8, sept: 9, septembre: 9, oct: 10, octobre: 10, nov: 11, novembre: 11, déc: 12, dec: 12, décembre: 12, decembre: 12 };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#160': ' ', '#8239': ' ' };
const dec = (s) => String(s || '').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
export const text = (h) => dec(String(h || '').replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<(?:"[^"]*"|'[^']*'|[^>"'])*>/g, ' ')).replace(/\[[^\]]*\]/g, '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();

// ---- tableaux HTML -> matrice (gère rowspan / colspan) ----
export function tableToMatrix(tableHtml) {
  const rows = tableHtml.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  const grid = [], carry = [];
  rows.forEach((r, ri) => {
    const cells = r.match(/<t[hd][\s>][\s\S]*?<\/t[hd]>/gi) || [];
    const row = []; let ci = 0;
    const take = () => { while (carry[ci] && carry[ci].n > 0) { row[ci] = carry[ci].c; carry[ci].n--; ci++; } };
    cells.forEach((c) => {
      take();
      const rs = +(/rowspan="?(\d+)/i.exec(c) || [0, 1])[1], cs = +(/colspan="?(\d+)/i.exec(c) || [0, 1])[1];
      const cell = { t: text(c), h: /^<th/i.test(c), link: (/href="(https?:\/\/[^"]+)"/i.exec(c) || [])[1] || '' };
      for (let k = 0; k < cs; k++) { row[ci] = cell; if (rs > 1) carry[ci] = { c: cell, n: rs - 1 }; ci++; }
    });
    take();
    grid.push(row);
  });
  return grid;
}
export function tablesWithContext(html) {
  const out = []; const re = /<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>|<table[^>]*class="[^"]*wikitable[^"]*"[\s\S]*?<\/table>/gi; let m, head = '';
  while ((m = re.exec(html))) { if (/^<h/i.test(m[0])) head = text(m[1]); else out.push({ titre: head, rows: tableToMatrix(m[0]) }); }
  return out;
}

export function parseFrDate(t, fallbackYear) {
  const s = String(t || '').toLowerCase().replace(/\./g, ' ');
  const y = (/(20\d\d)/.exec(s) || [])[1] || fallbackYear; if (!y) return null;
  const parts = [...s.matchAll(/(\d{1,2})(?:er)?\s*(?:[–—-]|au|et)?\s*(?:(\d{1,2})(?:er)?\s+)?([a-zéèûô]+)/g)];
  let best = null;
  for (const p of parts) { const mo = MONTHS[p[3]]; if (!mo) continue; best = { d: +(p[2] || p[1]), mo }; }
  if (!best) return null;
  const d = new Date(Date.UTC(+y, best.mo - 1, best.d)); return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}
const META = /sondeur|institut|date|terrain|échantillon|echantillon|commandit|source|marge|scénario|scenario|tour|abstention|^n°/i;
const num = (t) => { const m = /^\s*(\d{1,2}(?:[,.]\d{1,2})?)\s*%?\s*$/.exec(String(t || '').replace(/\s/g, '')); return m ? parseFloat(m[1].replace(',', '.')) : null; };

const INST = { 'opinonway': 'OpinionWay', 'opinion way': 'OpinionWay', 'cluster 17': 'Cluster17', 'cluster17': 'Cluster17', 'harris': 'Harris Interactive', 'harris interactive': 'Harris Interactive', 'toluna harris interactive': 'Harris Interactive', 'ipsos bva': 'Ipsos bva', 'ipsos': 'Ipsos bva' };
const normInst = (t) => INST[t.toLowerCase().replace(/\s+/g, ' ').trim()] || t;
const NOT_CAND = /^(autres?|blancs?|vote blanc|nsp|abstention.*)$/i;
const cleanName = (t) => String(t || '').replace(/\s*\(.*$/, '').replace(/\s+/g, ' ').trim();
const goodName = (t) => t && t.length >= 3 && t.length <= 40 && !/bgcolor|background|html|\{|\}|"/.test(t) && !META.test(t);
// Une cellule peut contenir « 14,5 Glucksmann » (le candidat varie selon l'hypothèse) : on récupère alors le nom.
const cellVal = (t) => { const s = String(t || '').replace(/\u00a0|\s/g, ' ').trim(); const m = /^(\d{1,2}(?:[,.]\d{1,2})?)\s*%?(?:\s+([A-Za-zÀ-ÿ'’ -]{3,30}))?$/.exec(s); return m ? { v: parseFloat(m[1].replace(',', '.')), n: m[2] ? m[2].trim() : '' } : null; };
export function extractPolls(tables, pageUrl, now = new Date()) {
  const polls = [];
  for (const tb of tables) {
    const rows = tb.rows; if (rows.length < 3) continue;
    if (/^autres$/i.test(tb.titre)) continue; // tableaux annexes (vote blanc, anciens scrutins)
    const hi = rows.findIndex((r) => r.some((c) => /^sondeur$/i.test(c.t)) && r.some((c) => /^dates?$/i.test(c.t)));
    if (hi < 0) continue;
    const head = rows[hi], iInst = head.findIndex((c) => /^sondeur$/i.test(c.t)), iDate = head.findIndex((c) => /^dates?$/i.test(c.t)), iSamp = head.findIndex((c) => /chantillon/i.test(c.t));
    const second = rows[hi + 1] || [];
    // nom de colonne : première ligne d'en-tête qui en donne un, sinon la suivante (certains tableaux ont l'en-tête sur la 2e ligne)
    const cols = [];
    head.forEach((c, i) => { if (i === iInst || i === iDate || i === iSamp) return; const nm = [c.t, second[i] && second[i].t].find((x) => goodName(x)); if (nm) cols.push({ i, nom: cleanName(nm) }); });
    if (cols.length < 2) continue;
    const m2 = /^Hypoth[èe]se\s+(.+)$/i.exec(tb.titre || ''), tour = m2 ? 2 : 1;
    const year = (/(20\d\d)/.exec(tb.titre || '') || [])[1];
    if (tour === 1 && !/(semestre|ann[ée]e)\s+20\d\d/i.test(tb.titre || '')) continue; // seuls les tableaux datés du 1er tour
    const present = new Set(cols.filter((c) => c.nom && !NOT_CAND.test(c.nom)).map((c) => c.nom));
    for (const r of rows.slice(hi + 1)) {
      const dtxt = r[iDate] && r[iDate].t; if (!dtxt) continue;
      const yr = (/(20\d\d)/.exec(dtxt) || [])[1] || year; const date = parseFrDate(dtxt, yr || now.getUTCFullYear());
      const instFull = r[iInst] && r[iInst].t; if (!date || !instFull || instFull.length > 120 || /^sondeur$/i.test(instFull)) continue;
      const mi = /^(.+?)\s+pour\s+(.+)$/i.exec(instFull), inst = normInst((mi ? mi[1] : instFull).trim()), comm = mi ? mi[2].replace(/\s+,/g, ',').trim() : '';
      if (inst.length > 40) continue;
      const seenN = {}, mesures = [];
      for (const c of cols) {
        const cv = cellVal(r[c.i] && r[c.i].t); if (!cv) continue;
        const nom = cv.n || c.nom; if (seenN[nom] != null) continue; seenN[nom] = 1; mesures.push({ candidat: nom, valeur: cv.v });
      }
      const cand = mesures.filter((m) => !NOT_CAND.test(m.candidat));
      const sum = mesures.reduce((a, m) => a + m.valeur, 0);
      if (cand.length < 2 || mesures.some((m) => m.valeur > 100) || sum > 105.5) continue;
      if (tour === 2 && (cand.length !== 2 || sum < 94 || sum > 106)) continue;
      if (tour === 1 && sum < 60) continue;
      const samp = iSamp >= 0 ? parseInt(String(r[iSamp] && r[iSamp].t).replace(/\D/g, ''), 10) : NaN;
      if (new Date(date) > new Date(now.getTime() + 864e5)) continue;
      // scénario : au 1er tour, les candidats testés dans la colonne mais absents de cette ligne définissent l'hypothèse
      const tested = new Set(cand.map((m) => m.candidat)); const absents = [...present].filter((n) => !tested.has(n) && !cand.some((m) => m.candidat.toLowerCase() === n.toLowerCase()));
      const scenario = tour === 2 ? `2nd tour — ${m2[1].trim()}` : (absents.length ? 'Sans ' + absents.join(', ') : 'Tous les candidats du tableau');
      const key = (tour === 2 ? 't2-' : 't1-') + `${date}-${inst}-${scenario}-${cand.map((m) => m.candidat + m.valeur).join('')}`;
      polls.push({ id: key.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 110), institut: inst, commanditaire: comm, date, terrain: dtxt, publie: null, echantillon: samp >= 100 && samp <= 20000 ? samp : null, scenario, tour, mesures: mesures.filter((m) => !NOT_CAND.test(m.candidat) || tour === 1), source: { nom: 'Wikipédia — Liste de sondages (reprise, à vérifier auprès de l\'institut)', url: pageUrl }, type: 'sondage' });
    }
  }
  const seen = new Set();
  return polls.filter((p) => (seen.has(p.id) ? false : seen.add(p.id))).sort((a, b) => b.date.localeCompare(a.date));
}

// ---- résultats départementaux (CSV ministère de l'Intérieur) ----
export function parseCsv(txt, sep = ';') {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; } else cur += c;
  }
  if (cur || row.length) { row.push(cur.replace(/\r$/, '')); rows.push(row); }
  return rows.filter((r) => r.length > 1);
}
const f = (v) => parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
export function parseDeptResults(csv) {
  const first = csv.slice(0, csv.indexOf('\n')); const rows = parseCsv(csv, (first.match(/\t/g) || []).length > (first.match(/;/g) || []).length ? '\t' : ';'); if (rows.length < 2) return null;
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const iCode = head.findIndex((h) => /code (du )?d.partement|^code dpt|code_departement/.test(h)), iLib = head.findIndex((h) => /libell. (du )?d.partement|libelle_departement/.test(h));
  const iExp = head.findIndex((h) => /^exprim.s$/.test(h)), iIns = head.findIndex((h) => /^inscrits$/.test(h)), iAbs = head.findIndex((h) => /^abstentions$/.test(h));
  const iVot = head.findIndex((h) => /^votants$/.test(h)), iBl = head.findIndex((h) => /^blancs$/.test(h)), iNu = head.findIndex((h) => /^nuls$/.test(h));
  if (iCode < 0 || iExp < 0) return null;
  // L'en-tête ne décrit qu'un candidat ; chaque ligne répète ensuite le groupe « Sexe;Nom;Prénom;Voix;% Voix/Ins;% Voix/Exp ».
  const iSexe = head.findIndex((h) => h === 'sexe'), stride = iSexe >= 0 ? head.length - iSexe : 0;
  const iN = head.indexOf('nom', iSexe), iP = head.findIndex((h, j) => j > iSexe && /^pr.nom$/.test(h)), iV = head.findIndex((h, j) => j > iSexe && h === 'voix');
  if (iSexe < 0 || stride < 4 || iN < 0 || iV < 0) return null;
  const groups = (r) => { const out = []; for (let k = iSexe; k + stride <= r.length; k += stride) { const nom = String(r[k + (iN - iSexe)] || '').trim().toUpperCase(), voix = f(r[k + (iV - iSexe)]); if (nom && voix >= 0) out.push({ nom, prenom: iP >= 0 ? String(r[k + (iP - iSexe)] || '').trim() : '', voix }); } return out; };
  const deps = {};
  for (const r of rows.slice(1)) {
    const code = String(r[iCode] || '').trim().padStart(2, '0').toUpperCase(); if (!code || code.length > 3) continue;
    const exp = f(r[iExp]); if (!(exp > 0)) continue;
    const cands = groups(r); if (!cands.length) continue;
    deps[code] = { nom: iLib >= 0 ? r[iLib].trim() : code, inscrits: iIns >= 0 ? f(r[iIns]) : null, abstentions: iAbs >= 0 ? f(r[iAbs]) : null, votants: iVot >= 0 ? f(r[iVot]) : null, blancs: iBl >= 0 ? f(r[iBl]) : null, nuls: iNu >= 0 ? f(r[iNu]) : null, exprimes: exp, candidats: cands };
  }
  return Object.keys(deps).length ? deps : null;
}
export function nationalFrom(deps) {
  const tot = {}; let exp = 0;
  for (const d of Object.values(deps)) { exp += d.exprimes; for (const c of d.candidats) tot[c.nom] = (tot[c.nom] || 0) + c.voix; }
  const pct = {}; for (const k of Object.keys(tot)) pct[k] = Math.round((tot[k] / exp) * 10000) / 100;
  return { exprimes: exp, voix: tot, pct };
}
export function validate(key, deps) {
  const chk = CHECKS[key]; if (!chk) return false; const nat = nationalFrom(deps).pct;
  return Object.entries(chk).every(([n, v]) => { const hit = Object.keys(nat).find((k) => k.endsWith(n) || k.includes(n)); return hit && Math.abs(nat[hit] - v) <= 0.3; });
}

// ---- fond de carte ----
export function geoToPaths(geo) {
  const feats = (geo.features || []).filter((x) => /^(\d{2}|2A|2B)$/.test(String(x.properties.code)) && x.properties.code !== '97' );
  const k = Math.cos(46.5 * Math.PI / 180), pts = [];
  const rings = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flat();
  feats.forEach((ft) => rings(ft.geometry).forEach((r) => r.forEach(([lo, la]) => pts.push([lo * k, -la]))));
  if (!pts.length) return null;
  const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0])), minY = Math.min(...pts.map((p) => p[1])), maxY = Math.max(...pts.map((p) => p[1]));
  const s = 1000 / (maxX - minX), W = 1000, H = Math.round((maxY - minY) * s);
  const P = ([lo, la]) => `${((lo * k - minX) * s).toFixed(1)},${((-la - minY) * s).toFixed(1)}`;
  const deps = feats.map((ft) => ({ code: ft.properties.code, nom: ft.properties.nom, d: rings(ft.geometry).map((r) => 'M' + r.map(P).join('L') + 'Z').join('') }));
  return { viewBox: `0 0 ${W} ${H}`, deps };
}

async function get(url, accept = '*/*') {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 30000);
  try { const r = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': UA, accept }, redirect: 'follow' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; } finally { clearTimeout(t); }
}

async function main() {
  const out = process.argv[2]; if (!out) { console.error('Usage: node fetch-cockpit.mjs <dossier>'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const statuts = []; const now = new Date();
  const result = { generated: now.toISOString(), sondages: [], departements: {}, statuts };
  // sondages
  try {
    const pages = [POLL_PAGE];
    try { const s = await (await get(`${WIKI}/w/api.php?action=query&list=prefixsearch&pssearch=${encodeURIComponent(POLL_PAGE.replace(/_/g, ' '))}&pslimit=8&format=json`)).json(); for (const p of (s.query && s.query.prefixsearch) || []) { const t = p.title.replace(/ /g, '_'); if (/2027/.test(t) && !pages.includes(t)) pages.push(t); } } catch { /* page principale seule */ }
    let all = [];
    for (const pg of pages.slice(0, 6)) {
      try { const html = await (await get(`${WIKI}/api/rest_v1/page/html/${encodeURIComponent(pg)}`, 'text/html')).text(); all = all.concat(extractPolls(tablesWithContext(html), `${WIKI}/wiki/${encodeURIComponent(pg)}`, now)); } catch (e) { statuts.push({ module: 'sondages', page: pg, ok: false, erreur: String(e.message) }); }
    }
    const seen = new Set(); result.sondages = all.filter((p) => (seen.has(p.id) ? false : seen.add(p.id))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 1500);
    statuts.push({ module: 'sondages', ok: result.sondages.length > 0, trouves: result.sondages.length });
  } catch (e) { statuts.push({ module: 'sondages', ok: false, erreur: String(e.message) }); }
  // départements 2022
  const sets = [['2022-t1', 'Election présidentielle des 10 et 24 avril 2022 - Résultats définitifs du 1er tour'], ['2022-t2', 'Election présidentielle des 10 et 24 avril 2022 - Résultats définitifs du 2nd tour']];
  for (const [key, q] of sets) {
    try {
      const list = await (await get(`https://www.data.gouv.fr/api/1/datasets/?q=${encodeURIComponent(q)}&page_size=10`)).json();
      const ds = (list.data || []).find((d) => /10 et 24 avril 2022/i.test(d.title) && new RegExp(key.endsWith('t1') ? '1er tour' : '(2nd|second|2e) tour', 'i').test(d.title) && /d[ée]finitif/i.test(d.title));
      if (!ds) throw new Error('jeu de données introuvable');
      const res = (ds.resources || []).filter((r) => /csv|txt/i.test(r.format || '') && /-dpt-/i.test((r.title || '') + (r.url || '')));
      let deps = null, used = '';
      for (const r of res) { try { const buf = Buffer.from(await (await get(r.url)).arrayBuffer()); let txt; try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { txt = new TextDecoder('windows-1252').decode(buf); } const d = parseDeptResults(txt); if (d && validate(key, d)) { deps = d; used = r.url; break; } } catch { /* fichier suivant */ } }
      if (!deps) throw new Error('aucun fichier départemental valide (contrôle contre les résultats nationaux non passé)');
      result.departements[key] = { source: { nom: 'Ministère de l\'Intérieur — résultats définitifs (data.gouv.fr)', url: `https://www.data.gouv.fr/datasets/${ds.id}/`, fichier: used }, national: nationalFrom(deps), deps };
      statuts.push({ module: 'departements ' + key, ok: true, departements: Object.keys(deps).length });
    } catch (e) { statuts.push({ module: 'departements ' + key, ok: false, erreur: String(e.message) }); }
  }
  fs.writeFileSync(path.join(out, 'cockpit-auto.json'), JSON.stringify(result) + '\n');
  // fond de carte
  try {
    const geo = await (await get('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson')).json();
    const g = geoToPaths(geo); if (!g || g.deps.length < 90) throw new Error('fond de carte incomplet');
    fs.writeFileSync(path.join(out, 'cockpit-geo.json'), JSON.stringify({ source: { nom: 'france-geojson (Grégoire David), données IGN', url: 'https://github.com/gregoiredavid/france-geojson' }, ...g }) + '\n'); statuts.push({ module: 'carte', ok: true, departements: g.deps.length });
  } catch (e) { statuts.push({ module: 'carte', ok: false, erreur: String(e.message) }); }
  fs.writeFileSync(path.join(out, 'cockpit-auto.json'), JSON.stringify(result) + '\n');
  for (const s of statuts) console.log(s.ok ? 'OK ' : 'KO ', JSON.stringify(s));
}
if (import.meta.url === `file://${process.argv[1]}`) main();
