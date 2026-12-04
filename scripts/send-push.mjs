// Envoie une notification push (même application fermée) pour chaque article détecté pour la première fois lors de ce passage.
// Variables : SUPABASE_URL, SUPABASE_SERVICE_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (secrets GitHub). Sans elles, rien n'est envoyé.
// Usage : node scripts/send-push.mjs <nouveau.json> <precedent.json>
import fs from 'node:fs';

export function toSend(next, prev) {
  const before = new Set(((prev && prev.items) || []).map((i) => i.id));
  return ((next && next.items) || []).filter((i) => i.notifiable && !before.has(i.id));
}

async function main() {
  const [nextF, prevF] = process.argv.slice(2);
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key, VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv } = process.env;
  if (!url || !key || !pub || !priv) { console.log('Push non configuré (secrets manquants) : aucune notification envoyée.'); return; }
  if (!nextF || !fs.existsSync(nextF)) return;
  const next = JSON.parse(fs.readFileSync(nextF, 'utf8'));
  const prev = prevF && fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, 'utf8')) : null;
  if (!prev) { console.log('Pas de fichier précédent : rien à notifier.'); return; }
  const fresh = toSend(next, prev).slice(0, 5);
  if (!fresh.length) { console.log('Aucune nouvelle publication.'); return; }
  const webpush = (await import('web-push')).default;
  webpush.setVapidDetails('mailto:noreply@users.noreply.github.com', pub, priv);
  const r = await fetch(`${url}/rest/v1/reglages?select=id,data&id=like.push-*`, { headers: { apikey: key, authorization: `Bearer ${key}` } });
  if (!r.ok) { console.log('Lecture des abonnements impossible : HTTP ' + r.status); return; }
  const subs = (await r.json()).filter((s) => s.data && s.data.endpoint && s.data.keys);
  console.log(`${fresh.length} nouveauté(s), ${subs.length} appareil(s) abonné(s)`);
  for (const sub of subs) {
    for (const it of fresh) {
      const payload = JSON.stringify({ title: it.titre, body: it.source || '', url: it.lien, tag: 'dl2027-' + it.id });
      try { await webpush.sendNotification({ endpoint: sub.data.endpoint, keys: sub.data.keys }, payload, { TTL: 86400 }); }
      catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) {
          await fetch(`${url}/rest/v1/reglages?id=eq.${encodeURIComponent(sub.id)}`, { method: 'DELETE', headers: { apikey: key, authorization: `Bearer ${key}` } });
          console.log('Abonnement expiré supprimé'); break;
        } else console.log('Échec envoi : ' + (e.statusCode || e.message));
      }
    }
  }
}
if (import.meta.url === `file://${process.argv[1]}`) main();
