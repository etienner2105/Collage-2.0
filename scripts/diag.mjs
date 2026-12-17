import {parseDeptResults,parseCsv,nationalFrom} from './fetch-cockpit.mjs';
const l=await(await fetch('https://www.data.gouv.fr/api/1/datasets/62581fdf02e05e365ea227a1/')).json();
const r=l.resources.find(x=>/-dpt-t1/.test(x.url)&&/txt/.test(x.format));console.log('URL',r.url);
const buf=Buffer.from(await(await fetch(r.url)).arrayBuffer());console.log('BYTES',buf.length);
let txt;try{txt=new TextDecoder('utf-8',{fatal:true}).decode(buf);console.log('utf8')}catch{txt=new TextDecoder('windows-1252').decode(buf);console.log('cp1252')}
const lines=txt.split('\n');console.log('LINES',lines.length);console.log('H',JSON.stringify(lines[0]).slice(0,900));console.log('L1',JSON.stringify(lines[1]).slice(0,700));
const rows=parseCsv(txt);console.log('ROWS',rows.length,'cols',rows[0].length);
const d=parseDeptResults(txt);console.log('PARSED',d&&Object.keys(d).length);
if(d){console.log(JSON.stringify(nationalFrom(d).pct));console.log(JSON.stringify(d['01']).slice(0,400));}
