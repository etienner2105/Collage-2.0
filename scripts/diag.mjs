const UA='Mozilla/5.0 (compatible; DL2027-cockpit/1.0)';
const get=async(u,a='*/*')=>{const r=await fetch(u,{headers:{'user-agent':UA,accept:a},redirect:'follow'});console.log('GET',u.slice(0,110),r.status);return r;};
import {tablesWithContext} from './fetch-cockpit.mjs';
try{
 const q="Liste_de_sondages_sur_l'élection_présidentielle_française_de_2027";
 const s=await(await get('https://fr.wikipedia.org/w/api.php?action=query&list=prefixsearch&pssearch='+encodeURIComponent(q.replace(/_/g,' '))+'&pslimit=10&format=json')).json();
 console.log('PAGES',JSON.stringify(((s.query||{}).prefixsearch||[]).map(p=>p.title)));
 for(const t of ((s.query||{}).prefixsearch||[]).slice(0,4)){
  const h=await(await get('https://fr.wikipedia.org/api/rest_v1/page/html/'+encodeURIComponent(t.title),'text/html')).text();
  const tb=tablesWithContext(h); console.log('PAGE',t.title,'len',h.length,'tables',tb.length);
  tb.slice(0,40).forEach((x,i)=>{console.log(' T',i,JSON.stringify(x.titre).slice(0,80),'rows',x.rows.length); for(const k of [0,1,2,3]) if(x.rows[k])console.log('   R'+k,JSON.stringify(x.rows[k].map(c=>c.t)).slice(0,350));});
 }
}catch(e){console.log('ERR wiki',e.message)}
try{
 for(const q of ['Election présidentielle des 10 et 24 avril 2022 - Résultats définitifs du 1er tour','Election présidentielle des 10 et 24 avril 2022 - Résultats définitifs du 2nd tour']){
  const l=await(await get('https://www.data.gouv.fr/api/1/datasets/?q='+encodeURIComponent(q)+'&page_size=8')).json();
  for(const d of l.data||[]){console.log('DS',d.id,d.title.slice(0,100));for(const r of (d.resources||[]).slice(0,14))console.log('   R',r.format,(r.title||'').slice(0,70),r.url.slice(0,130));}
 }
}catch(e){console.log('ERR dg',e.message)}
