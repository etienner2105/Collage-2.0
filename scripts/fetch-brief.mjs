// BRIEF 2027 : sélectionne les informations les plus importantes du moment à partir de flux RSS publics.
// Règles : on ne garde que ce que les flux contiennent (titre, lien, date, source, extrait). Rien n'est réécrit ni inventé.
// Les faits, déclarations et commentaires sont distingués par des règles simples sur le titre et l'adresse (« nature »).
// Usage : node scripts/fetch-brief.mjs <sortie.json> [précédent.json]
import fs from 'node:fs';
import crypto from 'node:crypto';
import { parseFeed, FEEDS } from './fetch-news.mjs';

const KEEP_DAYS = 14, MAX_ITEMS = 160, TIMEOUT = 15000;
const UA = 'Mozilla/5.0 (compatible; DL2027-brief/1.0; +https://github.com/etienner2105/Collage-2.0)';
const gnews = (q) => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=fr&gl=FR&ceid=FR:fr`;
export const BRIEF_FEEDS = [
  ...FEEDS.filter((f) => f.kind === 'direct' && !f.official),
  { name: 'Google Actualités', kind: 'google', url: gnews('"David Lisnard" when:3d') },
  { name: 'Google Actualités', kind: 'google', url: gnews('présidentielle 2027 when:2d') },
  { name: 'Google Actualités', kind: 'google', url: gnews('"Assemblée nationale" OR "Sénat" OR "Conseil constitutionnel" OR "Premier ministre" when:2d') }
];
const isHttp = (u) => /^https?:\/\//i.test(u || '');
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const fold = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export const topicOf = (t) => {
  const s = fold(t);
  if (/lisnard/.test(s)) return 'lisnard';
  if (/presidentielle|primaire|candidat(?:e)? a l.elysee|candidat(?:e)? en 2027/.test(s)) return 'presidentielle';
  if (/assemblee nationale|senat\b|senateur|depute|conseil constitutionnel|constitution|conseil d.etat|motion de censure|49[.,]3|premier ministre|gouvernement|elysee|parlement|loi de finances|projet de loi|proposition de loi|referendum|dissolution/.test(s)) return 'institutions';
  return 'actualite';
};
// Nature : « commentaire » (opinion, analyse), « declaration » (propos rapportés) ou « fait » (information rapportée par le média).
export const natureOf = (titre, lien) => {
  const u = String(lien || '').toLowerCase(), t = fold(titre);
  if (/\/(opinions?|tribunes?|editos?|editoriaux?|chroniques?|analyses?|billets?|blogs?|decryptages?|points?-de-vue|idees)(\/|-|$)/.test(u) || /^(edito|editorial|tribune|opinion|chronique|analyse|billet|decryptage|le billet|point de vue)\b/.test(t)) return 'commentaire';
  if (/interview|entretien|invite[e]? |grand oral|« .* »|\bsur (bfm|cnews|lci|rtl|rmc|europe 1|franceinfo|france inter|sud radio)|(?<!se )declare|affirme|reagit|promet|assure que|dit vouloir|souhaite/.test(t)) return 'declaration';
  return 'fait';
};
const STOP = new Set('dans pour avec sans sous plus tout tous cette cela comme mais leur leurs elle elles apres avant entre vers chez sont etre avoir fait faire sera sont dont aussi encore selon'.split(' '));
const tokens = (t) => new Set(fold(t).replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length >= 4 && !STOP.has(w)));
const jac = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };

export function normalize(raw, feed, now = Date.now()) {
  let titre = raw.title, source = feed.name, resume = raw.summary;
  if (feed.kind === 'google') {
    source = raw.sourceName || '';
    if (source && titre.endsWith(' - ' + source)) titre = titre.slice(0, -(source.length + 3));
    else { const i = titre.lastIndexOf(' - '); if (!source && i > 0) { source = titre.slice(i + 3); titre = titre.slice(0, i); } }
    resume = '';
  }
  if (!titre || !isHttp(raw.link) || !source) return null;
  const d = new Date(raw.date); if (isNaN(d.getTime()) || d.getTime() > now + 864e5 || now - d.getTime() > KEEP_DAYS * 864e5) return null;
  if (resume.length > 300) resume = resume.slice(0, 297).replace(/\s+\S*$/, '') + '…';
  if (fold(resume) === fold(titre)) resume = '';
  const topic = topicOf(titre + ' ' + resume);
  return { id: crypto.createHash('sha1').update(raw.link).digest('hex').slice(0, 12), titre, resume, image: raw.image || '', date: d.toISOString(), source, lien: raw.link, domaine: feed.kind === 'google' ? host(raw.sourceUrl) : host(raw.link), topic, nature: natureOf(titre, raw.link), direct: feed.kind !== 'google' };
}

export function merge(lists, now = Date.now()) {
  const byLink = new Map();
  for (const it of lists.flat()) { const k = it.lien.replace(/[?#].*$/, ''); const c = byLink.get(k); if (!c || (it.direct && !c.direct) || it.resume.length > c.resume.length) byLink.set(k, it); }
  const items = [...byLink.values()].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, MAX_ITEMS);
  // Couverture : combien de médias différents traitent le même sujet (titres proches).
  const tk = items.map((i) => tokens(i.titre));
  items.forEach((it, i) => { const srcs = new Set([it.source]); items.forEach((o, j) => { if (j !== i && Math.abs(new Date(o.date) - new Date(it.date)) < 72 * 36e5 && jac(tk[i], tk[j]) >= 0.45) srcs.add(o.source); }); it.couverture = srcs.size; });
  return items;
}
const BOOST = { lisnard: 4, presidentielle: 3, institutions: 2, actualite: 1 };
export function pickUne(items, now = Date.now(), max = 5) {
  const score = (it) => { const h = (now - new Date(it.date)) / 36e5; return it.couverture * 3 + BOOST[it.topic] + (h < 6 ? 3 : h < 24 ? 2 : h < 48 ? 1 : 0) - (it.nature === 'commentaire' ? 2 : 0); };
  const pool = items.filter((i) => now - new Date(i.date) <= 72 * 36e5).sort((a, b) => score(b) - score(a) || new Date(b.date) - new Date(a.date));
  const out = [], per = {}, used = [];
  for (const it of pool) { const t = tokens(it.titre); if (used.some((u) => jac(u, t) >= 0.45)) continue; if ((per[it.topic] || 0) >= 2) continue; per[it.topic] = (per[it.topic] || 0) + 1; used.push(t); out.push(it.id); if (out.length >= max) break; }
  return out;
}
async function get(url) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), TIMEOUT);
  try { const r = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml, text/xml, */*' }, redirect: 'follow' }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); } finally { clearTimeout(t); }
}
async function main() {
  const [out, prev] = process.argv.slice(2); if (!out) { console.error('Usage: node fetch-brief.mjs <sortie.json> [précédent.json]'); process.exit(2); }
  const now = Date.now(), status = [], lists = [];
  for (const feed of BRIEF_FEEDS) {
    try { const items = parseFeed(await get(feed.url)).map((r) => normalize(r, feed, now)).filter(Boolean); lists.push(items); status.push({ source: feed.name, ok: true, trouves: items.length }); }
    catch (e) { status.push({ source: feed.name, ok: false, erreur: String(e.message || e) }); }
  }
  const ok = status.filter((s) => s.ok).length;
  if (!ok) { console.error('Aucun flux joignable : on garde le fichier précédent.', JSON.stringify(status)); process.exit(prev && fs.existsSync(prev) ? 0 : 1); }
  const items = merge(lists, now); items.forEach((i) => delete i.direct);
  const une = pickUne(items, now);
  fs.writeFileSync(out, JSON.stringify({ generated: new Date(now).toISOString(), sources: status, une, items }, null, 1) + '\n');
  console.log(`${items.length} informations, ${une.length} à la une, ${ok}/${status.length} flux`);
  for (const s of status) console.log(' -', s.ok ? 'OK ' : 'KO ', s.source, s.ok ? s.trouves : s.erreur);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
