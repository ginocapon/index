const re=/^[A-Z]{1,4}\d{2,4}[A-Z]?(\s*int\d+)?$/;
const codes=new Set();
for(const p of ['/immobili.html','/immobili.html?page=1','/immobili.html?page=2','/immobili.html?page=3','/immobili.html?page=4']){
  const t=await (await fetch(p,{credentials:'include'})).text();
  const d=new DOMParser().parseFromString(t,'text/html');
  d.querySelectorAll('a[href*=immobile_details]').forEach(a=>{const tr=a.closest('tr');if(!tr)return;[...tr.querySelectorAll('td')].forEach(td=>{const x=td.innerText.trim().replace(/\s+/g,' ');if(re.test(x))codes.add(x)})});
}
const ev={};
const base=new Date('2026-11-27T12:00:00Z');
for(let i=0;i<49;i++){
  const dt=new Date(base.getTime()+i*86400000);const s=dt.toISOString().slice(0,10);
  const t=await (await fetch('/agenda.html?view_filter=day&selected_date='+s,{credentials:'include'})).text();
  const d=new DOMParser().parseFromString(t,'text/html');
  d.querySelectorAll('div[id^=evento_]').forEach(e=>{ev[e.id.replace('evento_','')]=e.innerText.replace(/\s+/g,' ').trim().length});
}
window.__scan={codes:[...codes].sort(),ev};
return {nc:codes.size,ne:Object.keys(ev).length};
