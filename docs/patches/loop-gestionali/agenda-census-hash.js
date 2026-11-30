// Gestionale vecchio -> censimento agenda con row_hash. Eseguire nel tab pannello.gestionaleimmobiliare.it.
// Normalizzazione: innerText di div[id^=evento_], spazi collassati (\s+ -> ' '), trim. Per id base (senza _N) si concatenano
// i testi delle occorrenze in ordine di id con '\n' e si calcola sha256 hex.
const days=49, start=new Date('2026-11-27T12:00:00Z');
const parts={};
for(let i=0;i<days;i++){
  const s=new Date(start.getTime()+i*86400000).toISOString().slice(0,10);
  const t=await (await fetch('/agenda.html?view_filter=day&selected_date='+s,{credentials:'include'})).text();
  const d=new DOMParser().parseFromString(t,'text/html');
  d.querySelectorAll('div[id^=evento_]').forEach(e=>{const id=e.id.replace('evento_','');(parts[id.split('_')[0]]??=[]).push([id,e.innerText.replace(/\s+/g,' ').trim()]);});
}
const enc=new TextEncoder(),out={};
for(const b in parts){
  const txt=parts[b].sort((x,y)=>x[0]<y[0]?-1:1).map(x=>x[1]).join('\n');
  const h=await crypto.subtle.digest('SHA-256',enc.encode(txt));
  out[b]=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
window.__hash=out;
return out;
