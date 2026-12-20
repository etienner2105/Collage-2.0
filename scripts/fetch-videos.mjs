// Robot « Vidéos » : collecte les vidéos publiques qui mentionnent David Lisnard.
// Sources 100 % gratuites : API publique Dailymotion, SepiaSearch (PeerTube), API YouTube Data v3 (clé gratuite
// facultative dans le secret YOUTUBE_API_KEY) et flux RSS officiels de chaînes YouTube listées dans videos-sources.json.
// TikTok / Instagram n'ont pas de recherche gratuite officielle : ajout manuel dans l'application.
// Aucune vidéo n'est inventée : chaque entrée vient d'une réponse réelle de la plateforme.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.argv[2] || './out';
fs.mkdirSync(out, { recursive: true });
const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'videos-sources.json'), 'utf8'));
const KEYS = (cfg.motCle || ['lisnard']).map(s => s.toLowerCase());
const UA = 'Mozilla/5.0 (compatible; DL2027-videos/1.0; +https://etienner2105.github.io/Collage-2.0/)';

const statuts = [];
const items = [];
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mentions = (...t) => { const h = norm(t.join(' ')); return KEYS.some(k => h.includes(norm(k))); };
const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

async function get(url, opt = {}) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'fr-FR,fr;q=0.9', ...(opt.headers || {}) }, signal: ctl.signal, redirect: opt.redirect || 'follow' });
    return r;
  } finally { clearTimeout(to); }
}
async function json(url) { const r = await get(url); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }
async function src(name, fn) {
  try { const n = await fn(); statuts.push({ module: name, ok: true, n }); }
  catch (e) { statuts.push({ module: name, ok: false, erreur: String(e.message || e).slice(0, 160) }); }
}

// ---------- Classification (heuristique, annoncée comme telle dans l'application) ----------
function classify(v) {
  const t = norm(v.titre + ' ' + v.description + ' ' + (v.tags || []).join(' '));
  const has = (...w) => w.some(x => t.includes(x));
  if (has('interview', 'entretien', 'invite de', 'invite du', 'face a', 'face au', 'podcast', 'questions', 'matinale', 'sur le plateau', 'en direct sur', 'sans filtre', 'grand jury', 'grand rendez-vous')) return 'interviews';
  if (has('discours', 'meeting', 'convention', 'universite d', 'allocution', 'intervention', 'conference', 'tribune', 'congres', 'cremaillere', 'voeux', 'rassemblement', 'nouvelle energie')) return 'discours';
  if (has('extrait', 'reaction', 'reagit', 'clash', 'tacle', 'repond', 'dechire', 'recadre', 'moment', 'shorts', 'clip', 'sequence', 'passe d armes')) return 'extraits';
  if (v.plateforme === 'tiktok' || v.plateforme === 'instagram' || v.format === 'short') return 'reseaux';
  if (has('journal', 'jt', 'reportage', 'actualite', 'info', 'bfm', 'cnews', 'lci', 'franceinfo', 'france 24', 'le figaro', 'le monde', 'ouest-france', 'sud radio', 'rtl', 'europe 1', 'tf1', 'france 2', 'arte', 'public senat', 'lcp')) return 'actus';
  return 'actus';
}
function add(v) {
  if (!v.id || !v.titre || !v.url) return;
  v.titre = clean(v.titre, 180); v.description = clean(v.description, 400);
  v.embeddable = true;
  v.cle = v.plateforme + ':' + v.id;
  v.categorie = classify(v);
  items.push(v);
}

// ---------- Dailymotion (API publique, sans clé) ----------
await src('dailymotion', async () => {
  if (!cfg.dailymotion) return 'désactivé (publicités du lecteur)';
  let n = 0;
  for (const q of cfg.recherches || ['David Lisnard']) {
    const f = 'id,title,description,created_time,owner.screenname,owner.username,thumbnail_480_url,duration,tags,aspect_ratio,url,embed_url,allow_embed';
    const d = await json('https://api.dailymotion.com/videos?search=' + encodeURIComponent(q) + '&sort=recent&limit=50&languages=fr&fields=' + f);
    for (const x of d.list || []) {
      if (!mentions(x.title, x.description, (x.tags || []).join(' '))) continue;
      if (x.allow_embed === false) continue; // lecture intégrée interdite par l'éditeur : inutilisable dans le fil
      add({ plateforme: 'dailymotion', id: x.id, titre: x.title, description: x.description, compte: x['owner.screenname'] || x['owner.username'], date: new Date(x.created_time * 1000).toISOString(), miniature: x.thumbnail_480_url, url: x.url, embed: 'https://www.dailymotion.com/embed/video/' + x.id, duree: x.duration, vertical: (x.aspect_ratio || 1.78) < 1, format: x.duration < 70 ? 'short' : 'video', tags: x.tags || [] });
      n++;
    }
  }
  return n;
});

// ---------- SepiaSearch (moteur PeerTube, API publique) ----------
await src('peertube', async () => {
  let n = 0;
  for (const q of cfg.recherches || ['David Lisnard']) {
    const lots = [await json('https://sepiasearch.org/api/v1/search/videos?search=' + encodeURIComponent(q) + '&sort=-publishedAt&count=50&languageOneOf=fr'), await json('https://sepiasearch.org/api/v1/search/videos?search=' + encodeURIComponent(q) + '&sort=-publishedAt&count=100&durationMax=240')];
    for (const x of lots.flatMap(d => d.data || [])) {
      if (!mentions(x.name, x.description, (x.tags || []).join(' '))) continue;
      const host = new URL(x.url).origin;
      add({ plateforme: 'peertube', id: x.uuid, titre: x.name, description: x.description, compte: (x.account && (x.account.displayName || x.account.name)) || (x.channel && x.channel.displayName), date: x.publishedAt, miniature: x.thumbnailUrl || (host + (x.thumbnailPath || '')), url: x.url, embed: host + '/videos/embed/' + x.uuid, duree: x.duration, vertical: false, format: x.duration < 70 ? 'short' : 'video', tags: x.tags || [] });
      n++;
    }
  }
  return n;
});

// PeerTube : adresses directes de lecture (mp4 / HLS) pour un lecteur natif, bien plus fiable sur iPhone qu'une iframe
await src('peertube-flux', async () => {
  const pt = items.filter(v => v.plateforme === 'peertube'); let ok = 0, i = 0;
  async function one() {
    while (i < pt.length) {
      const v = pt[i++];
      try {
        const o = new URL(v.url).origin; const d = await json(o + '/api/v1/videos/' + v.id);
        const f = (d.files || []).filter(x => x.fileUrl && /\.mp4/i.test(x.fileUrl)).concat((d.streamingPlaylists || []).flatMap(p => (p.files || []).filter(x => x.fileUrl && /\.mp4/i.test(x.fileUrl))));
        f.sort((a, b) => ((a.resolution && a.resolution.id) || 0) - ((b.resolution && b.resolution.id) || 0));
        const best = f.filter(x => (x.resolution && x.resolution.id) <= 720).pop() || f[0];
        const hls = (d.streamingPlaylists || [])[0];
        if (best) { v.mp4 = best.fileUrl; if (best.resolution && best.resolution.id) v.hauteur = best.resolution.id; }
        if (hls && hls.playlistUrl) v.hls = hls.playlistUrl;
        if (v.mp4 || v.hls) ok++;
      } catch (e) { }
    }
  }
  await Promise.all([one(), one(), one(), one(), one(), one()]);
  return ok + '/' + pt.length;
});

// ---------- YouTube : API v3 (si clé) ----------
const YT = process.env.YOUTUBE_API_KEY;
const ytIso = d => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ''); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
async function ytDetails(ids) {
  const res = [];
  for (let i = 0; i < ids.length; i += 50) {
    const d = await json('https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=' + ids.slice(i, i + 50).join(',') + '&key=' + YT);
    res.push(...(d.items || []));
  }
  return res;
}
async function isShort(id) { // un Short répond 200 sur /shorts/ID, une vidéo normale redirige
  try { const r = await get('https://www.youtube.com/shorts/' + id, { redirect: 'manual' }); return r.status === 200; } catch { return false; }
}
async function pushYt(x, force) {
  const s = x.snippet; const dur = ytIso(x.contentDetails && x.contentDetails.duration);
  if (!force && !mentions(s.title, s.description, (s.tags || []).join(' '))) return 0;
  const short = dur > 0 && dur <= 180 ? await isShort(x.id) : false;
  add({ plateforme: 'youtube', id: x.id, titre: s.title, description: s.description, compte: s.channelTitle, date: s.publishedAt, miniature: 'https://i.ytimg.com/vi/' + x.id + '/hqdefault.jpg', url: (short ? 'https://www.youtube.com/shorts/' : 'https://www.youtube.com/watch?v=') + x.id, embed: 'https://www.youtube.com/embed/' + x.id, duree: dur, vertical: short, format: short ? 'short' : 'video', tags: s.tags || [] });
  return 1;
}
if (YT) {
  await src('youtube-api', async () => {
    const ids = new Set();
    for (const q of cfg.recherches || ['David Lisnard']) {
      for (const order of ['date', 'relevance']) {
        const d = await json('https://www.googleapis.com/youtube/v3/search?part=id&type=video&maxResults=50&order=' + order + '&relevanceLanguage=fr&q=' + encodeURIComponent(q) + '&key=' + YT);
        for (const it of d.items || []) if (it.id && it.id.videoId) ids.add(it.id.videoId);
      }
    }
    let n = 0; for (const x of await ytDetails([...ids])) n += await pushYt(x, false);
    return n;
  });
} else {
  statuts.push({ module: 'youtube-api', ok: false, erreur: 'secret YOUTUBE_API_KEY absent (facultatif) : la page de résultats publique de YouTube est utilisée à la place' });
  await src('youtube-recherche', async () => {
    const ago = t => {
      const m = /(\d+)\s*(seconds?|secondes?|minutes?|min|hours?|heures?|days?|jours?|weeks?|semaines?|sem|months?|mois|years?|ans?|h|j|s|d|w|y|m)\b/i.exec(t || ''); if (!m) return null;
      const n = +m[1], u = m[2].toLowerCase(); let k = 0;
      if (/^(s|sec)/.test(u) && !/^sem/.test(u)) k = 1e3; else if (/^min/.test(u) || u === 'm') k = 6e4; else if (/^h/.test(u)) k = 36e5; else if (/^(d|j)/.test(u)) k = 864e5; else if (/^(w|sem)/.test(u)) k = 6048e5; else if (/^mo/.test(u)) k = 2592e6; else if (/^(y|an)/.test(u)) k = 31536e6;
      return k ? new Date(Date.now() - n * k).toISOString() : null;
    };
    const found = new Map();
    for (const q of cfg.recherches || ['David Lisnard']) {
      for (const sp of ['CAI%253D', 'EgIQAQ%253D%253D']) { // plus récentes ; pertinence
        const r = await get('https://www.youtube.com/results?hl=fr&gl=FR&search_query=' + encodeURIComponent(q) + '&sp=' + sp, { headers: { cookie: 'CONSENT=YES+cb.20210328-17-p0.fr+FX+999; SOCS=CAI' } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const h = await r.text(); const m = /var ytInitialData = (\{.*?\});<\/script>/s.exec(h);
        if (!m) throw new Error('page de résultats illisible (consentement ?)');
        const walk = o => { if (!o || typeof o !== 'object') return; if (o.videoRenderer && o.videoRenderer.videoId) found.set(o.videoRenderer.videoId, o.videoRenderer); for (const k in o) walk(o[k]); };
        walk(JSON.parse(m[1]));
      }
    }
    let n = 0, sansMot = 0, sansDate = 0, ex = '';
    for (const [id, x] of found) {
      const titre = (x.title && x.title.runs || []).map(r => r.text).join(''); const compte = (x.ownerText && x.ownerText.runs || []).map(r => r.text).join('');
      const desc = (x.detailedMetadataSnippets || []).map(sn => (sn.snippetText && sn.snippetText.runs || []).map(r => r.text).join('')).join(' ');
      if (!mentions(titre, desc)) { sansMot++; continue; }
      const d = ago(x.publishedTimeText && x.publishedTimeText.simpleText); if (!d) { sansDate++; if (!ex) ex = JSON.stringify(x.publishedTimeText || null).slice(0, 80); continue; }
      const ln = (x.lengthText && x.lengthText.simpleText) || ''; const parts = ln.split(':').map(Number); const dur = parts.length > 1 ? parts.reduce((a, b) => a * 60 + b, 0) : 0;
      const short = dur > 0 && dur <= 180 ? await isShort(id) : false;
      add({ plateforme: 'youtube', id, titre, description: desc, compte, date: d, miniature: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg', url: (short ? 'https://www.youtube.com/shorts/' : 'https://www.youtube.com/watch?v=') + id, embed: 'https://www.youtube.com/embed/' + id, duree: dur, vertical: short, format: short ? 'short' : 'video', tags: [], dateApprox: true });
      n++;
    }
    return n + ' gardées / ' + found.size + ' trouvées (sans mot-clé ' + sansMot + ', sans date ' + sansDate + (ex ? ', ex. date : « ' + ex + ' »' : '') + ')';
  });
}

// ---------- YouTube : flux RSS officiels de chaînes ----------
await src('youtube-rss', async () => {
  const chs = cfg.chainesYoutube || []; let n = 0;
  if (!chs.length) return 0;
  for (const c of chs) {
    const spec = typeof c === 'string' ? { id: c } : c;
    let id = spec.id || spec.handle;
    if (id && id[0] === '@') {
      const r = await get('https://www.youtube.com/' + id); const h = await r.text();
      const m = /"channelId":"(UC[\w-]{22})"/.exec(h) || /channel_id=(UC[\w-]{22})/.exec(h);
      if (!m) throw new Error('chaîne introuvable : ' + id); id = m[1];
    }
    const r = await get('https://www.youtube.com/feeds/videos.xml?channel_id=' + id);
    if (!r.ok) throw new Error('RSS ' + id + ' HTTP ' + r.status);
    const xml = await r.text();
    for (const e of xml.split('<entry>').slice(1)) {
      const g = re => { const m = re.exec(e); return m ? m[1] : ''; };
      const vid = g(/<yt:videoId>([^<]+)/); const titre = g(/<title>([^<]*)/).replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
      const desc = g(/<media:description>([^<]*)/).replace(/&amp;/g, '&');
      if (!spec.officielle && !mentions(titre, desc)) continue;
      const short = await isShort(vid);
      add({ plateforme: 'youtube', id: vid, titre, description: desc, compte: g(/<author>\s*<name>([^<]*)/), date: g(/<published>([^<]+)/), miniature: 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg', url: (short ? 'https://www.youtube.com/shorts/' : 'https://www.youtube.com/watch?v=') + vid, embed: 'https://www.youtube.com/embed/' + vid, vertical: short, format: short ? 'short' : 'video', tags: [] });
      n++;
    }
  }
  return n;
});

// ---------- Dédoublonnage ----------
const seen = new Map();
for (const v of items) {
  const k2 = norm(v.titre).replace(/[^a-z0-9]/g, '').slice(0, 60) + '|' + norm(v.compte);
  const prev = seen.get(v.cle) || seen.get(k2);
  if (prev) { if (!prev.description && v.description) prev.description = v.description; continue; }
  seen.set(v.cle, v); seen.set(k2, v);
}
const uniq = [...new Set(seen.values())].filter(v => v.date && !isNaN(Date.parse(v.date))).sort((a, b) => b.date.localeCompare(a.date));
const res = { maj: new Date().toISOString(), statuts, videos: uniq };
fs.writeFileSync(path.join(out, 'videos-auto.json'), JSON.stringify(res) + '\n');
console.log(JSON.stringify(statuts), uniq.length + ' vidéo(s)');
