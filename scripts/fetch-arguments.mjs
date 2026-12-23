// Veille « Argumentation » : repère les nouvelles prises de parole de David Lisnard dans des flux publics gratuits
// (Google Actualités RSS, flux du site Nouvelle Énergie). Rien n'est rédigé ni inventé : le robot ne produit que des
// « interventions détectées » (titre, média, date, lien, thème estimé par mots-clés) à qualifier par un humain.
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2] || './out'; fs.mkdirSync(out, { recursive: true });
const UA = 'Mozilla/5.0 (compatible; DL2027-veille/1.0)';
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const dec = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&nbsp;/g, ' ').replace(/&#8217;/g, '’').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const statuts = [], items = [];
async function get(url) { const c = new AbortController(); const t = setTimeout(() => c.abort(), 20000); try { const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'fr-FR' }, signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); } finally { clearTimeout(t); } }
async function src(name, fn) { try { statuts.push({ module: name, ok: true, n: await fn() }); } catch (e) { statuts.push({ module: name, ok: false, erreur: String(e.message || e).slice(0, 150) }); } }

const THEMES = [
  ['Économie, fiscalité et pouvoir d’achat', ['pouvoir d achat', 'fiscalite', 'impot', 'taxe', 'salaire', 'csg', 'prelevement', 'carburant', 'inflation', 'entreprise']],
  ['Dette publique et dépenses de l’État', ['dette', 'deficit', 'depense publique', 'economies', 'budget', 'fonctionnaire', 'agences', 'cour des comptes']],
  ['Travail, emploi et retraites', ['retraite', 'emploi', 'chomage', 'travail', 'contrat unique', 'assurance chomage', 'smic']],
  ['Éducation, école et jeunesse', ['ecole', 'education', 'eleve', 'professeur', 'enseignant', 'universite', 'jeunesse', 'baccalaureat']],
  ['Sécurité, justice et autorité', ['securite', 'police', 'justice', 'prison', 'delinquance', 'mineur', 'emeute', 'autorite', 'narcotrafic', 'cedh']],
  ['Immigration et intégration', ['immigration', 'migrant', 'titre de sejour', 'naturalisation', 'droit du sol', 'expulsion', 'algerie', 'asile', 'integration']],
  ['Institutions et démocratie', ['institution', 'constitution', 'referendum', 'democratie', 'parlement', 'primaire', 'parrainage', 'article 49']],
  ['Décentralisation et collectivités locales', ['decentralisation', 'collectivite', 'maires', 'amf', 'commune', 'region', 'departement', 'zan']],
  ['Santé et protection sociale', ['sante', 'hopital', 'secu', 'assurance maladie', 'medecin', 'protection sociale', 'pharmac']],
  ['Agriculture et ruralité', ['agricul', 'agriculteur', 'ruralite', 'mercosur', 'paysan']],
  ['Écologie, énergie et nucléaire', ['nucleaire', 'energie', 'ecologie', 'eolien', 'climat', 'electricite', 'renouvelable']],
  ['Défense, diplomatie et souveraineté', ['defense', 'armee', 'otan', 'ukraine', 'diplomatie', 'souverainete', 'russie', 'dissuasion']],
  ['Culture, patrimoine et identité nationale', ['culture', 'patrimoine', 'identite', 'langue francaise', 'laicite']],
  ['Europe et politique internationale', ['europe', 'bruxelles', 'commission europeenne', 'union europeenne', 'international', 'commerce']],
  ['Bureaucratie, libertés et entreprise', ['bureaucratie', 'normes', 'simplification', 'liberte', 'administration', 'precaution']]
];
function theme(t) { const h = ' ' + norm(t).replace(/securite sociale/g, 'secu sociale') + ' '; let best = null, n = 0; for (const [l, ks] of THEMES) { const c = ks.filter(k => h.includes(k)).length; if (c > n) { n = c; best = l; } } return best; }
function type(t, official) {
  const h = norm(t); if (official) return 'officiel';
  if (/interview|entretien|invite|face a|sur (bfm|cnews|lci|rtl|europe 1|france inter|sud radio)|grand oral|podcast/.test(h)) return 'interview';
  if (/discours|meeting|convention|universite d|conference|allocution|rassemblement/.test(h)) return 'discours';
  if (/tribune|point de vue|j accuse|lettre ouverte/.test(h)) return 'tribune';
  if (/video|replay|vu sur|extrait/.test(h)) return 'video';
  return 'article';
}
const intervention = t => /lisnard/.test(norm(t)) && /(propose|veut|annonce|promet|defend|plaide|appelle|reclame|dit|affirme|estime|presente|programme|entretien|interview|discours|meeting|tribune|invite|reforme|mesure|baisse|supprim|refer|contre|pour )/.test(norm(t));

const pause = ms => new Promise(r => setTimeout(r, ms));
function parseRss(xml, bing) {
  const res = [];
  for (const e of xml.split('<item>').slice(1)) {
    const g = re => { const m = re.exec(e); return m ? dec(m[1]) : ''; };
    let titre = g(/<title>([\s\S]*?)<\/title>/), media = g(/<source[^>]*>([\s\S]*?)<\/source>/) || g(/<News:Source>([\s\S]*?)<\/News:Source>/);
    if (media && titre.endsWith(' - ' + media)) titre = titre.slice(0, -(media.length + 3));
    let url = g(/<link>([\s\S]*?)<\/link>/); const m = /[?&]url=([^&]+)/.exec(url); if (bing && m) url = decodeURIComponent(m[1]);
    const date = g(/<pubDate>([\s\S]*?)<\/pubDate>/);
    if (!titre || !/^https:\/\//.test(url) || isNaN(Date.parse(date)) || !intervention(titre)) continue;
    res.push({ titre, media: media || 'Presse', url, date: new Date(date).toISOString(), type: type(titre, false), theme: theme(titre) });
  }
  return res;
}
async function rssSource(name, urls, bing) {
  await src(name, async () => {
    let n = 0, ok = 0, err = '';
    for (const u of urls) {
      try { const r = parseRss(await get(u), bing); items.push(...r); n += r.length; ok++; } catch (e) { err = String(e.message); }
      await pause(4000);
    }
    if (!ok) throw new Error(err || 'aucune réponse');
    return n;
  });
}
const QS = ['"David Lisnard"', '"Lisnard" programme', '"Lisnard" propose'];
await rssSource('google-actualites', QS.map(q => 'https://news.google.com/rss/search?hl=fr&gl=FR&ceid=FR:fr&q=' + encodeURIComponent(q + ' when:30d')), false);
await rssSource('bing-actualites', QS.map(q => 'https://www.bing.com/news/search?format=rss&setlang=fr&mkt=fr-FR&q=' + encodeURIComponent(q)), true);

await src('nouvelle-energie', async () => {
  const base = 'https://www.unenouvelleenergie.fr'; let n = 0; const err = [];
  for (const u of ['/feed/', '/actualites/feed/', '/category/actualites/feed/']) {
    try {
      const xml = await get(base + u);
      for (const e of xml.split('<item>').slice(1)) {
        const g = re => { const m = re.exec(e); return m ? dec(m[1]) : ''; };
        const titre = g(/<title>([\s\S]*?)<\/title>/), url = g(/<link>([\s\S]*?)<\/link>/), date = g(/<pubDate>([\s\S]*?)<\/pubDate>/);
        if (!titre || !/^https:\/\//.test(url) || isNaN(Date.parse(date))) continue;
        items.push({ titre, media: 'Nouvelle Énergie (site officiel)', url, date: new Date(date).toISOString(), type: type(titre, true), theme: theme(titre + ' ' + g(/<description>([\s\S]*?)<\/description>/)) });
        n++;
      }
      if (n) return n;
    } catch (e) { err.push(u + ' ' + e.message); }
  }
  // repli : plan du site (adresses et dates de modification réelles ; titre tiré de l'adresse)
  for (const u of ['/wp-sitemap-posts-post-1.xml', '/post-sitemap.xml', '/sitemap.xml']) {
    try {
      const xml = await get(base + u);
      for (const e of xml.split('<url>').slice(1)) {
        const loc = (/<loc>([^<]+)/.exec(e) || [])[1], mod = (/<lastmod>([^<]+)/.exec(e) || [])[1];
        if (!loc || !mod || isNaN(Date.parse(mod)) || Date.now() - Date.parse(mod) > 90 * 864e5) continue;
        const slug = decodeURIComponent(loc.replace(/\/$/, '').split('/').pop() || ''); if (slug.length < 12) continue;
        const titre = slug.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
        items.push({ titre, media: 'Nouvelle Énergie (site officiel)', url: loc, date: new Date(mod).toISOString(), type: 'officiel', theme: theme(titre) });
        n++;
      }
      if (n) return n + ' (plan du site)';
    } catch (e) { err.push(u + ' ' + e.message); }
  }
  throw new Error(err.join(' ; ').slice(0, 300));
});

const seen = new Set(), uniq = [];
for (const v of items.sort((a, b) => b.date.localeCompare(a.date))) {
  const k = norm(v.titre).replace(/[^a-z0-9]/g, '').slice(0, 70); if (seen.has(k)) continue; seen.add(k);
  v.id = 'a' + Buffer.from(k).toString('base64url').slice(0, 24); uniq.push(v);
}
fs.writeFileSync(path.join(out, 'arguments-auto.json'), JSON.stringify({ maj: new Date().toISOString(), statuts, items: uniq }) + '\n');
console.log(JSON.stringify(statuts), uniq.length + ' intervention(s)');
