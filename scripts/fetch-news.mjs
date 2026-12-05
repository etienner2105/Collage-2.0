// Récupère les actualités sur David Lisnard dans des flux RSS publics et écrit actualites.json.
// Règle : on ne garde que ce que les flux contiennent réellement (titre, lien, date, source). Rien n'est inventé.
// Usage : node scripts/fetch-news.mjs <fichier-de-sortie> [fichier-précédent]
import fs from 'node:fs';
import crypto from 'node:crypto';

const KEEP_DAYS = 60;
const MAX_ITEMS = 80;
const TIMEOUT = 15000;
const UA = 'Mozilla/5.0 (compatible; DL2027-actualites/1.0; +https://github.com/etienner2105/Collage-2.0)';

const gnews = (q) => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=fr&gl=FR&ceid=FR:fr`;
export const FEEDS = [
  { name: 'Google Actualités', kind: 'google', url: gnews('"David Lisnard" when:30d') },
  { name: 'Google Actualités', kind: 'google', url: gnews('"Lisnard" interview OR entretien OR "invité" when:30d') },
  { name: 'Google Actualités', kind: 'google', url: gnews('"Lisnard" présidentielle 2027 when:30d') },
  { name: 'Le Figaro', kind: 'direct', url: 'https://www.lefigaro.fr/rss/figaro_politique.xml' },
  { name: 'Le Monde', kind: 'direct', url: 'https://www.lemonde.fr/politique/rss_full.xml' },
  { name: 'franceinfo', kind: 'direct', url: 'https://www.francetvinfo.fr/politique.rss' },
  { name: 'Le Point', kind: 'direct', url: 'https://www.lepoint.fr/politique/rss.xml' },
  { name: 'Europe 1', kind: 'direct', url: 'https://www.europe1.fr/rss/politique.xml' },
  { name: 'Libération', kind: 'direct', url: 'https://www.liberation.fr/arc/outboundfeeds/rss-all/category/politique/?outputType=xml' },
  { name: 'Nouvelle Énergie', kind: 'direct', official: true, url: 'https://www.unenouvelleenergie.fr/rss.xml', alt: ['https://www.unenouvelleenergie.fr/feed', 'https://www.unenouvelleenergie.fr/feed.xml', 'https://www.unenouvelleenergie.fr/api/rss'] }
];
const OFFICIAL_HOSTS = ['unenouvelleenergie.fr', 'cannes.com', 'amf.asso.fr', 'elysee.fr', 'gouvernement.fr', 'assemblee-nationale.fr', 'senat.fr'];

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', rsquo: '’', lsquo: '‘', hellip: '…', ndash: '–', mdash: '—', eacute: 'é', egrave: 'è', agrave: 'à' };
export function decode(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => (ENT[n.toLowerCase()] !== undefined ? ENT[n.toLowerCase()] : m));
}
export function stripHtml(s) { return decode(decode(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); }
function tag(block, name) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? m[1].trim() : '';
}
function attr(block, name, a) {
  const m = block.match(new RegExp(`<${name}\\s[^>]*?${a}="([^"]+)"`, 'i'));
  return m ? decode(m[1]) : '';
}
const isHttp = (u) => /^https?:\/\//i.test(u || '');

export function parseFeed(xml) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.map((b) => {
    const rawLink = tag(b, 'link');
    const link = decode(rawLink.replace(/<[^>]*>/g, '')).trim() || attr(b, 'link', 'href');
    const desc = tag(b, 'description') || tag(b, 'summary') || tag(b, 'content:encoded') || tag(b, 'content');
    const date = tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'published') || tag(b, 'updated');
    let image = attr(b, 'media:content', 'url') || attr(b, 'media:thumbnail', 'url');
    if (!image) { const e = b.match(/<enclosure\s[^>]*>/i); if (e && /image/i.test(e[0])) image = attr(e[0], 'enclosure', 'url'); }
    if (!image) { const m = decode(desc).match(/<img[^>]+src=["']([^"']+)["']/i); if (m) image = m[1]; }
    return {
      title: stripHtml(tag(b, 'title')),
      link: decode(link),
      summary: stripHtml(desc),
      date: decode(date),
      image: isHttp(image) ? image : '',
      sourceName: stripHtml(tag(b, 'source')),
      sourceUrl: attr(b, 'source', 'url')
    };
  });
}

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function classify(it) {
  const t = (it.titre + ' ' + it.resume).toLowerCase();
  if (OFFICIAL_HOSTS.some((h) => it.domaine === h || it.domaine.endsWith('.' + h))) return 'officiel';
  if (/interview|entretien|invité|invitée|grand oral|« .* »|\bsur (bfm|cnews|lci|rtl|rmc|europe 1|franceinfo|france inter|sud radio)|tribune|déclare|affirme|réagit|annonce/.test(t)) return 'declaration';
  if (/présidentielle|2027|primaire|sondage|candidat|élysée|nouvelle énergie|campagne/.test(t)) return 'politique';
  return 'presse';
}

export function normalize(raw, feed, now = Date.now()) {
  let titre = raw.title;
  let sourceName = feed.name;
  let resume = raw.summary;
  if (feed.kind === 'google') {
    sourceName = raw.sourceName || '';
    if (sourceName && titre.endsWith(' - ' + sourceName)) titre = titre.slice(0, -(sourceName.length + 3));
    else { const i = titre.lastIndexOf(' - '); if (!sourceName && i > 0) { sourceName = titre.slice(i + 3); titre = titre.slice(0, i); } }
    // La description Google Actualités ne répète que le titre et la source : on ne la présente pas comme un résumé.
    resume = '';
  }
  if (!titre || !isHttp(raw.link) || !sourceName) return null;
  const d = new Date(raw.date);
  if (isNaN(d.getTime())) return null;
  if (d.getTime() > now + 36e5 * 24) return null;
  if (now - d.getTime() > KEEP_DAYS * 864e5) return null;
  if (!/lisnard/i.test(titre + ' ' + resume)) return null;
  const domaine = feed.kind === 'google' ? host(raw.sourceUrl) : host(raw.link);
  if (resume.length > 320) resume = resume.slice(0, 317).replace(/\s+\S*$/, '') + '…';
  const it = {
    id: crypto.createHash('sha1').update(raw.link).digest('hex').slice(0, 12),
    titre, resume, image: raw.image || '', date: d.toISOString(), source: sourceName,
    lien: raw.link, domaine, direct: feed.kind !== 'google'
  };
  it.type = feed.official ? 'officiel' : classify(it);
  return it;
}

export function merge(lists, now = Date.now()) {
  const byKey = new Map();
  for (const it of lists.flat()) {
    const k = norm(it.titre).slice(0, 80);
    const cur = byKey.get(k);
    if (!cur || (it.direct && !cur.direct) || (it.direct === cur.direct && (it.resume.length + (it.image ? 50 : 0)) > (cur.resume.length + (cur.image ? 50 : 0)))) byKey.set(k, it);
  }
  return [...byKey.values()]
    .filter((it) => now - new Date(it.date).getTime() <= KEEP_DAYS * 864e5)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, MAX_ITEMS);
}

// Une notification = une vraie nouvelle publication. firstSeen = moment où le robot a vu l'article pour la première fois.
// notifiable = l'article a été publié dans les NOTIFY_HOURS heures avant cette première détection (jamais un vieil article redécouvert),
// et un fichier précédent existait (le tout premier passage ne notifie rien).
export const NOTIFY_HOURS = 48;
// Archives : une actualité de plus de ARCHIVE_DAYS jours quitte la liste principale et passe dans archives.json. Rien n'est jamais supprimé.
export const ARCHIVE_DAYS = 30;
export function splitArchive(items, archPrev, now = Date.now()) {
  const limit = now - ARCHIVE_DAYS * 864e5;
  const active = items.filter((i) => new Date(i.date).getTime() >= limit);
  const byId = new Map();
  for (const a of [...(archPrev || []), ...items.filter((i) => new Date(i.date).getTime() < limit)]) {
    if (!a || !a.id || !a.titre || !isHttp(a.lien)) continue;
    const { notifiable, ...rest } = a;
    byId.set(a.id, { ...rest, archivedAt: a.archivedAt || new Date(now).toISOString() });
  }
  const archive = [...byId.values()].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5000);
  return { active, archive };
}
export function stamp(items, prevItems, now = Date.now(), hasPrev = true) {
  const byId = new Map(), byTitle = new Map();
  for (const p of prevItems || []) { byId.set(p.id, p); byTitle.set(norm(p.titre || '').slice(0, 80), p); }
  for (const it of items) {
    const p = byId.get(it.id) || byTitle.get(norm(it.titre).slice(0, 80));
    if (p && p.firstSeen) { it.firstSeen = p.firstSeen; it.notifiable = !!p.notifiable; continue; }
    if (p) { it.firstSeen = new Date(Math.min(now, new Date(p.date).getTime())).toISOString(); it.notifiable = false; continue; }
    it.firstSeen = new Date(now).toISOString();
    const age = now - new Date(it.date).getTime();
    it.notifiable = hasPrev && age <= NOTIFY_HOURS * 36e5 && age > -36e5 * 24;
  }
  return items;
}

async function get(url, accept = 'application/rss+xml, application/xml, text/xml, */*') {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': UA, accept }, redirect: 'follow' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.text();
  } finally { clearTimeout(t); }
}

async function ogImage(url) {
  try {
    const html = (await get(url, 'text/html')).slice(0, 200000);
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    return m && isHttp(decode(m[1])) ? decode(m[1]) : '';
  } catch { return ''; }
}

async function main() {
  let [out, prev, archOut, archPrev] = process.argv.slice(2);
  if (!out) { console.error('Usage: node fetch-news.mjs <sortie.json> [précédent.json]'); process.exit(2); }
  const now = Date.now();
  const status = [];
  const lists = [];
  for (const feed of FEEDS) {
    const urls = [feed.url, ...(feed.alt || [])];
    let done = false, lastErr = '';
    for (const u of urls) {
      try {
        const items = parseFeed(await get(u)).map((r) => normalize(r, feed, now)).filter(Boolean);
        lists.push(items);
        status.push({ source: feed.name, url: u, ok: true, trouves: items.length });
        done = true; break;
      } catch (e) { lastErr = String(e.message || e); }
    }
    if (!done) status.push({ source: feed.name, url: feed.url, ok: false, erreur: lastErr });
  }
  let prevItems = [];
  if (prev && fs.existsSync(prev)) {
    try { const p = JSON.parse(fs.readFileSync(prev, 'utf8')); if (Array.isArray(p.items)) { prevItems = p.items.filter((i) => i && i.titre && isHttp(i.lien) && !isNaN(new Date(i.date).getTime())); lists.push(prevItems); } } catch { /* fichier précédent illisible : on repart des flux */ }
  }
  let archOld = [];
  if (archPrev && fs.existsSync(archPrev)) { try { const a = JSON.parse(fs.readFileSync(archPrev, 'utf8')); if (Array.isArray(a.items)) archOld = a.items; } catch { /* archives illisibles : on repart des flux, sans rien écraser si possible */ if (archOut) { console.error('archives.json précédent illisible : archives non mises à jour.'); archOut = ''; } } }
  const stamped = stamp(merge(lists, now), prevItems, now, prevItems.length > 0);
  const { active: items, archive } = splitArchive(stamped, archOld, now);
  let n = 0;
  for (const it of items) {
    if (!it.image && it.direct && n < 25) { n++; it.image = await ogImage(it.lien); }
    delete it.direct;
  }
  const okCount = status.filter((s) => s.ok).length;
  if (okCount === 0 && prev && fs.existsSync(prev)) { console.error('Aucun flux joignable : on garde le fichier précédent.'); console.error(JSON.stringify(status)); process.exit(0); }
  if (archOut) fs.writeFileSync(archOut, JSON.stringify({ generated: new Date(now).toISOString(), items: archive }, null, 1) + '\n');
  fs.writeFileSync(out, JSON.stringify({ generated: new Date(now).toISOString(), sources: status, items }, null, 1) + '\n');
  console.log(`${archive.length} archivées,`);
  console.log(`${items.length} actualités, ${okCount}/${status.length} flux joignables`);
  for (const s of status) console.log(' -', s.ok ? 'OK ' : 'KO ', s.source, s.ok ? s.trouves : s.erreur);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
