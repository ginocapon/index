/* Scheda cliente come il vecchio gestionale, in verde. Solo presentazione e rimozione di testi: nessun dato, handler o salvataggio viene modificato. */
(function(){'use strict';
if(window.__rcsVerde)return;window.__rcsVerde=true;
const st=document.createElement('style');
st.textContent=`
html body .rcs .rcs-d h2{font:700 26px/1.2 Arial!important;color:#0b3d27!important}
html body .rcs .rcs-d .rcs-tabs button{display:inline-flex;align-items:center;gap:6px;padding:8px 12px!important;font:600 13px Arial!important}
html body .rcs .rcs-d .rcs-tabs{border-bottom:2px solid #1b7a4b!important}
html body .rcs .rcs-d .rcs-tabs button[aria-selected=true]{background:#e6f4ec!important;border-bottom:3px solid #0f5d3a!important}
html body .rcs .rcs-d .rcs-privacy-status{background:#0f4a2f!important;color:#fff!important;border:0!important;border-radius:3px!important;padding:3px 10px!important;font:600 12px Arial!important;display:inline-block;margin:4px 0}
html body .rcs .rcs-d [data-p=scheda]>h3,html body .rcs .rcs-d .rcs-information>div:first-child::before{background:#0f5d3a!important;color:#fff!important}
html body .rcs .rcs-d .rcs-aside-buttons{display:flex!important;flex-direction:column!important;gap:8px!important;align-items:stretch!important}
html body .rcs .rcs-d .rcs-aside-buttons>button{min-height:44px!important;font:700 15px Arial!important;background:#fff!important;border:1px solid #1b7a4b!important;color:#0f5d3a!important;border-radius:3px!important}
html body .rcs .rcs-d .rcs-aside-buttons>button:disabled{opacity:.55}
html body .rcs .rcs-d .rcs-empty b{color:#8a958f!important;font-weight:400!important}
html body .rcs .rcs-d .rcs-verde-stars{color:#0f5d3a;font-size:20px;letter-spacing:2px;align-self:center;white-space:nowrap}
html body .rcs .rcs-d [data-p=scheda]>h3>span:not([data-attachment-count]){margin-left:auto;font-weight:400}
html body .rcs .rcs-d .rcs-verde-norich{display:flex;align-items:center;gap:16px;padding:8px 4px;font:14px Arial;color:#222}
html body .rcs .rcs-d .rcs-verde-norich button{background:#fff;border:1px solid #1b7a4b;color:#0f5d3a;padding:8px 16px;font:600 14px Arial;cursor:pointer}
html body .rcs .rcs-d h3.rcs-bar-split{display:flex!important;gap:6px;background:transparent!important;padding:0!important}
html body .rcs .rcs-d h3.rcs-bar-split>span{background:#0f5d3a;font-weight:700!important;color:#fff;padding:6px 10px;font:700 13px Arial}
html body .rcs .rcs-d h3.rcs-bar-split>.rcs-bar-l{flex:1.6}html body .rcs .rcs-d h3.rcs-bar-split>span:not(.rcs-bar-l){flex:1;text-align:right;margin:0}
html body .rcs .rcs-d .rcs-verde-info{color:#0f5d3a;font-size:16px;margin-left:6px}
`;
document.head.append(st);
const ORDER=['Data di nascita:','Indirizzo:','Luogo di nascita:','Fax:','Email:','Social:','Email (2):','Email Pec:','Località:','Provenienza:','Codice fiscale:'];
function fix(box){
 const d=box.querySelector('.rcs-d');if(!d)return;
 // 1. testi esplicativi in Richieste
 const rq=d.querySelector('[data-client-requests]');
 if(rq){[...rq.children].forEach(c=>{if(/^Usa \+ Nuova richiesta/.test(c.textContent.trim()))c.remove();});}
 const orig=d.querySelector('[data-original-requests]');
 if(orig&&/Nessuna richiesta originale/.test(orig.textContent))orig.closest('.rcs-originals-flat')?.remove();
 d.querySelectorAll('.rcs-section-details>.rcs-note').forEach(n=>{if(/Criteri già presenti/.test(n.textContent))n.remove();});
 d.querySelectorAll('[data-doc-summary]>.rcs-note').forEach(n=>{if(/Nessun allegato collegato/.test(n.textContent))n.remove();});
 // 2. Limiti residui
 d.querySelectorAll('details').forEach(x=>{if(/Limiti residui delle funzioni/.test(x.querySelector('summary')?.textContent||''))x.remove();});
 // 3. campi nell'ordine del vecchio; CF solo se compilato
 const grid=d.querySelector('.rcs-information .rcs-grid');
 if(grid&&!grid.dataset.verde){grid.dataset.verde='1';const map={};[...grid.children].forEach(c=>{const k=c.querySelector('b')?.textContent.trim();if(k)map[k]=c;else c.remove();});
  const cf=map['Codice fiscale:'];
  ORDER.forEach(k=>{const c=map[k];if(!c)return;if(k==='Codice fiscale:'&&c.classList.contains('rcs-empty')){c.remove();return;}grid.append(c);});
  if(grid.children.length%2)grid.append(document.createElement('div'));}
 // 4. documento di riconoscimento: nascosto se vuoto
 if(!d.dataset.docrec){d.dataset.docrec='1';[...d.querySelectorAll('[data-p=scheda]>h3')].forEach(h=>{if(h.textContent.trim()==='Documento di riconoscimento'){const g=h.nextElementSibling;if(g&&g.classList.contains('rcs-grid')&&!g.querySelector('div:not(.rcs-empty)')){h.remove();g.remove();}}});}
 // 5. tab WhatsApp: inoltra al pulsante WhatsApp esistente
 const tabs=d.querySelector('.rcs-tabs');const wa=d.querySelector('[data-op=whatsapp]');
 if(tabs&&wa&&!tabs.querySelector('[data-verde-wa]')){const b=document.createElement('button');b.type='button';b.dataset.verdeWa='';b.textContent='WhatsApp';b.onclick=()=>wa.click();tabs.insertBefore(b,tabs.querySelector('span'));}
 // 7. stelle e occhio come nel vecchio (solo grafica: il nuovo non ha ancora un campo valutazione)
 const act=d.querySelector('.rcs-client-actions');
 if(act&&!act.querySelector('.rcs-verde-stars')){const w=document.createElement('span');w.className='rcs-verde-stars';w.setAttribute('aria-hidden','true');w.textContent='\u{1F441}';act.prepend(w);}
 // 8. Richieste vuote come nel vecchio
 if(rq){const hasReq=rq.querySelector('.rr-request');const loading=d.querySelector('[data-original-requests]');
  if(loading&&/Caricamento richieste originali/.test(loading.textContent))loading.closest('.rcs-originals-flat')?.remove();
  const det=d.querySelector('.rcs-section-details');
  if(!hasReq){if(det)det.hidden=true;
   if(!rq.querySelector('.rcs-verde-norich')&&!rq.querySelector('[role=status]:not(:empty)')){const w=document.createElement('div');w.className='rcs-verde-norich';const t=document.createElement('span');t.textContent='nessuna richiesta per questo cliente';const b=document.createElement('button');b.type='button';b.textContent='+ nuova richiesta';b.onclick=()=>d.querySelector('.rr-add')?.click();w.append(t,b);rq.prepend(w);}}
  else{rq.querySelector('.rcs-verde-norich')?.remove();}}
 // 9. barre Informazioni e "inserito il" separate; info accanto a Cod.Cliente
 const ih=d.querySelector('[data-p=scheda]>h3');
 if(ih&&!ih.dataset.split){ih.dataset.split='1';const sp=ih.querySelector('span');const l=document.createElement('span');l.className='rcs-bar-l';l.textContent='Informazioni';[...ih.childNodes].forEach(n=>{if(n.nodeType===3)n.remove();});ih.prepend(l);ih.classList.add('rcs-bar-split');}
 const cc=d.querySelector('[data-verified-client-code]');
 if(cc&&!cc.parentElement.querySelector('.rcs-verde-info')){const i=document.createElement('span');i.className='rcs-verde-info';i.textContent='\u24D8';i.title='Codice originale da collegamento identit\u00e0 verificato';cc.after(' ',i);}
 // 10. icone vere + icone telefono/QR in intestazione
 const svg=p=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px">'+p+'</svg>';
 const IC={print:'<path d="M6 9V3h12v6M6 18H4v-8h16v8h-2M7 14h10v7H7z"/>',pen:'<path d="m4 16 12-12 4 4L8 20H4z"/>',wrench:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>',doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',list:'<path d="M5 6h14M5 12h14M5 18h14"/>',clip:'<path d="m20 11-8 8a5 5 0 0 1-7-7l9-9a3 3 0 0 1 4 4l-9 9a1 1 0 0 1-2-2l8-8"/>',wa:'<path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'};
 const swap=(el,key)=>{if(!el||el.dataset.ico)return;el.dataset.ico='1';const t=el.textContent.replace(/^[^\p{L}\p{N}]+/u,'').trim();el.innerHTML=svg(IC[key])+t.replace(/&/g,'&amp;').replace(/</g,'&lt;');};
 swap(d.querySelector('[data-op=print]'),'print');
 const firma=[...d.querySelectorAll('.rcs-aside-buttons>button')].find(b=>/firma doc/.test(b.textContent));swap(firma,'pen');
 swap(d.querySelector('.rcs-aside-buttons [data-ops]'),'wrench');
 swap(d.querySelector('[data-op=edit]'),'pen');swap(d.querySelector('[data-t=all]'),'clip');
 swap(d.querySelector('.rcs-tabs [data-t=scheda]'),'doc');swap(d.querySelector('.rcs-tabs [data-t=cron]'),'clock');swap(d.querySelector('.rcs-tabs [data-t=act]'),'list');swap(d.querySelector('.rcs-tabs [data-verde-wa]'),'wa');
 const tel=d.querySelector('.rcs-top a[href^="tel:"]');
 if(tel&&!d.querySelector('.rcs-verde-qr')){const id=d.querySelector('[data-shared-entity-id]')?.dataset.sharedEntityId;const num=decodeURIComponent(tel.getAttribute('href').slice(4));
  tel.insertAdjacentHTML('beforebegin',svg(IC.phone));
  if(id){const q=document.createElement('button');q.type='button';q.className='rcs-verde-qr';q.title='QR chiamata';q.textContent='\u25A6';q.dataset.cpa='call';q.dataset.id=id;q.dataset.num=num;q.style.cssText='border:0;background:none;font-size:20px;cursor:pointer;margin-left:8px';tel.after(q);}}
 // 6. icone sulle tab
 const icons={scheda:'▤',cron:'⏱',act:'☰',all:'♧'};
 tabs?.querySelectorAll('button[data-t]').forEach(b=>{if(!b.dataset.ic){b.dataset.ic='1';if(!b.dataset.ico)b.prepend(icons[b.dataset.t]?icons[b.dataset.t]+' ':'');}});
}
let q=false;
function run(){document.querySelectorAll('.rcs').forEach(fix);}
new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;run();},120);}).observe(document.body,{childList:true,subtree:true});
run();
})();
