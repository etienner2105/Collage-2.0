import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
console.log(execFileSync('node',['scripts/fetch-cockpit.mjs','/tmp/o'],{encoding:'utf8'}));
const d=JSON.parse(fs.readFileSync('/tmp/o/cockpit-auto.json','utf8'));
console.log('SONDAGES',d.sondages.length,'t1',d.sondages.filter(p=>p.tour==1).length,'t2',d.sondages.filter(p=>p.tour==2).length);
const by={};d.sondages.forEach(p=>{const k=p.date.slice(0,7);by[k]=(by[k]||0)+1});console.log('PAR MOIS',JSON.stringify(by));
console.log('INSTITUTS',JSON.stringify([...new Set(d.sondages.map(p=>p.institut))]));
d.sondages.slice(0,8).forEach(p=>console.log('P',p.date,p.institut,'|',p.commanditaire,'|',p.terrain,p.echantillon,p.tour,p.scenario,JSON.stringify(p.mesures.map(m=>m.candidat+' '+m.valeur))));
console.log('T2 ex');d.sondages.filter(p=>p.tour==2).slice(0,3).forEach(p=>console.log('P',p.date,p.institut,p.scenario,JSON.stringify(p.mesures)));
for(const k of Object.keys(d.departements)){const x=d.departements[k];console.log('DEP',k,Object.keys(x.deps).length,JSON.stringify(x.national.pct).slice(0,300),x.source.fichier);}
const t=d.departements['2022-t1'];if(t){console.log('DEP01',JSON.stringify(t.deps['01']).slice(0,500));console.log('CODES',Object.keys(t.deps).join(','));}
