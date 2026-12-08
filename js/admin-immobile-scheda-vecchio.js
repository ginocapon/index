/* Scheda immobile uguale al vecchio: icone tab, APE, esposizione, agente abbinato, salvataggio unico.
   Solo vista: i controlli originali (id e valori) restano la fonte dei dati. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const st=document.createElement('style');
st.textContent=[
'.ril-private-position,[data-ril-types],.ipa-panel{display:none!important}',
'[data-ril-tab] .fa{color:#1f5aa6;margin-right:6px}',
'.rsv-ape{display:block}',
'.rsv-dates{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:4px 0 8px}',
'.rsv-dates .form-group{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;gap:6px;margin:0}','.rsv-dates .form-group label{white-space:nowrap}',
'.rsv-dates .form-group label{margin:0;font-weight:400}',
'.rsv-dates .rsv-x{color:#d9231a;cursor:pointer;border:0;background:none;font-size:16px;padding:0 2px;min-height:0}',
'.rsv-dates .ipa-vac{flex:1 1 100%;background:#fff}',
'.rsv-dates .ipa-vac legend label{font-weight:700;display:inline-flex;gap:6px;align-items:center}',
'.rsv-row{display:grid;grid-template-columns:200px minmax(0,1fr);gap:2px;margin:2px 0}',
'.rsv-row>div{background:#d3f5c9;padding:6px 8px;display:flex;align-items:center;gap:14px;min-width:0}',
'.rsv-row .form-group{margin:0;width:100%}',
'.rsv-row select,.rsv-row input[type=number],.rsv-row input[type=text]{max-width:260px}',
'.rsv-row label.rsv-r{display:inline-flex;align-items:center;gap:5px;font-weight:400;margin:0;cursor:pointer}',
'.rsv-row .rsv-sm{font-size:24px;color:#111}',
'.rsv-row label.rsv-r{white-space:nowrap}','.rsv-row input[type=radio],.rsv-row input[type=checkbox]{width:auto;min-height:0;margin:0}',
'.rsv-esp{display:flex;gap:18px;flex-wrap:wrap;margin-top:4px}',
'.rsv-esp label{display:inline-flex;gap:6px;align-items:center;font-weight:400;margin:0}',
'.rsv-esp input{width:auto;min-height:0;margin:0}',
'.rsv-agent{display:inline-flex;align-items:center;gap:8px;font:600 13px Arial;color:#234334}',
'.rsv-agent select{min-height:36px}',
'@media(max-width:700px){html body .ril-save-bar{flex-direction:row!important;flex-wrap:wrap!important;gap:6px!important;padding:6px!important;bottom:6px!important;width:calc(100vw - 16px)!important}',
'html body .ril-save-bar .btn,html body .ril-save-bar button{width:auto!important;flex:1 1 40%!important;min-height:40px!important;margin:0!important}',
'html body .ril-save-bar .rsv-agent{flex:1 1 100%!important;order:-1;justify-content:space-between;font-size:12px}',
'html body .rilv-pop{left:0!important;transform:none!important;width:100%!important;max-width:100%!important;box-sizing:border-box}',
'#immobileForm{padding-bottom:130px}}'
].join('');
document.head.append(st);
if(!document.getElementById('rsv-fa')){const l=document.createElement('link');l.id='rsv-fa';l.rel='stylesheet';l.href='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css';document.head.append(l);}
const ICONS={scheda:'file-text-o',cronistoria:'clock-o',info:'pencil',dettagli:'list-alt',allegati:'paperclip',virtual:'eye',video:'youtube-play',catasto:'eur',stima:'calculator',contratti:'file-text-o'};
function icons(){document.querySelectorAll('[data-ril-tab]').forEach(b=>{const n=ICONS[b.dataset.rilTab];if(!n||b.querySelector('i.fa'))return;const i=document.createElement('i');i.className='fa fa-'+n;i.setAttribute('aria-hidden','true');b.prepend(i);});}
const fire=(el)=>{el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
const syncs=[];
function radios(sel,name,opts,smile){
  const cell=document.createDocumentFragment();const inputs=[];
  for(const [val,label,icon] of opts){const l=document.createElement('label');l.className='rsv-r';const r=document.createElement('input');r.type='radio';r.name=name;r.value=val;r.addEventListener('change',()=>{if(r.checked){sel.value=val;fire(sel);}});inputs.push(r);l.append(r);if(icon){const i=document.createElement('i');i.className='fa fa-'+icon+' rsv-sm';i.title=label;l.append(i);}else l.append(' '+label);cell.append(l);}
  syncs.push(()=>{for(const r of inputs)r.checked=sel.value===r.value;});
  return cell;
}
function row(label,node){const r=document.createElement('div');r.className='rsv-row';const a=document.createElement('div');a.textContent=label;const b=document.createElement('div');b.append(node);r.append(a,b);return r;}
function hideGroup(id){const g=document.getElementById(id)?.closest('.form-group');if(g)g.style.display='none';return g;}
function buildApe(){
  const col=$('.ril-insertion-energy');if(!col||col.querySelector('.rsv-ape'))return;
  const need=['f_classificazione_energetica','f_classe_energetica','f_ipe_kwh','f_epgl_ren','f_prestazione_inverno','f_prestazione_estate','f_energia_quasi_zero'];
  if(need.some(i=>!document.getElementById(i)))return;
  const oldGroups=['f_classificazione_energetica','f_classe_energetica','f_ipe_kwh','f_epgl_ren','f_prestazione_inverno','f_prestazione_estate','f_energia_quasi_zero','f_epgl_nren_m2','f_vacanza'].map(i=>document.getElementById(i)?.closest('.form-group')).filter(Boolean);
  const box=document.createElement('div');box.className='rsv-ape';
  // Inizio / Scadenza + VACANZA
  const dates=document.createElement('div');dates.className='rsv-dates';
  for(const id of ['f_incarico_inizio','f_incarico_scadenza']){const g=document.getElementById(id)?.closest('.form-group');if(!g)continue;dates.append(g);const x=document.createElement('button');x.type='button';x.className='rsv-x';x.title='Svuota';x.innerHTML='<i class="fa fa-times"></i>';x.onclick=()=>{const e=document.getElementById(id);e.value='';fire(e);};g.append(x);}
  box.append(dates);
  const vac=document.getElementById('f_vacanza');
  if(vac){const fix=()=>{const fs0=document.querySelector('.ipa-vac');if(fs0&&fs0.parentElement!==dates)dates.append(fs0);const lg=dates.querySelector('.ipa-vac legend');if(lg&&!lg.querySelector('input')){const l=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.checked=vac.value==='true';c.onchange=()=>{vac.value=c.checked?'true':'false';fire(vac);};l.append(c,' VACANZA');lg.textContent='';lg.append(l);syncs.push(()=>{if(c.isConnected)c.checked=vac.value==='true';});}};syncs.push(fix);}
  // righe verdi
  const cl=document.getElementById('f_classe_energetica');cl.style.maxWidth='260px';
  box.append(row('classe energetica',cl));
  box.append(row('Classificazione Energetica',radios(document.getElementById('f_classificazione_energetica'),'rsv-cl',[['ape2014','APE'],['ape2015','APE-2015']])));
  box.append(row('EPgl, nren',document.getElementById('f_ipe_kwh')));
  box.append(row('EPgl, ren',document.getElementById('f_epgl_ren')));
  const sm=[['buono','buono','smile-o'],['medio','medio','meh-o'],['scarso','scarso','frown-o']];
  box.append(row('Prestazione Inverno',radios(document.getElementById('f_prestazione_inverno'),'rsv-inv',sm)));
  box.append(row('Prestazione Estate',radios(document.getElementById('f_prestazione_estate'),'rsv-est',sm)));
  const q=document.getElementById('f_energia_quasi_zero'),qc=document.createElement('input');qc.type='checkbox';qc.onchange=()=>{q.value=qc.checked?'true':'false';fire(q);};syncs.push(()=>{if(qc!==document.activeElement)qc.checked=q.value==='true';});
  box.append(row('Edificio a energia quasi zero',qc));
  // nascondi i vecchi gruppi (i controlli spostati restano vivi)
  for(const g of oldGroups)g.style.display='none';
  col.querySelectorAll(':scope > h4').forEach(h=>h.style.display='none');
  col.prepend(box);
  // Visibilita' Immobiliare.it e Zona Casa.it: fuori dal blocco APE, sotto
  const vis=document.getElementById('f_visibilita_immobiliare')?.closest('.form-group');if(vis){vis.style.display='';box.after(vis);const zc=document.querySelector('[data-ipa-field=zona_casait]')?.closest('label');if(zc)vis.after(zc);}
}
function esp(){
  const sel=document.getElementById('f_esposizione');if(!sel||sel.dataset.rsv)return;sel.dataset.rsv='1';
  const L=[['N','Nord'],['E','Est'],['S','Sud'],['O','Ovest']];
  const parse=v=>{v=String(v||'');const out=new Set();if(/nord|sud|est|ovest/i.test(v)){if(/nord/i.test(v))out.add('N');if(/sud/i.test(v))out.add('S');if(/\best\b/i.test(v)||/(^|[^a-z])est/i.test(v))out.add('E');if(/ovest/i.test(v))out.add('O');}else for(const c of v.toUpperCase())if('NSEO'.includes(c))out.add(c);return out;};
  const wrap=document.createElement('div');wrap.className='rsv-esp';const cbs={};
  for(const [c,t] of L){const l=document.createElement('label');const i=document.createElement('input');i.type='checkbox';i.value=c;cbs[c]=i;i.onchange=()=>{const v=['N','S','E','O'].filter(x=>cbs[x].checked).join('');if(v&&![...sel.options].some(o=>o.value===v))sel.append(new Option(v,v));sel.value=v;fire(sel);};l.append(i,t);wrap.append(l);}
  sel.style.display='none';sel.after(wrap);
  let last=null;syncs.push(()=>{if(!sel.isConnected)return;const v=sel.value;if(v===last)return;last=v;const s=parse(v);for(const c in cbs)cbs[c].checked=s.has(c);});
}
const AG=['Capon Gino','Righetto Linda','UFFICIO','AFFITTI'];
function agente(){
  const bar=$('.ril-save-bar');if(!bar||document.getElementById('f_agente_abbinato'))return;
  const l=document.createElement('label');l.className='rsv-agent';l.append('Agente abbinato ');const s=document.createElement('select');s.id='f_agente_abbinato';for(const a of AG)s.append(new Option(a,a));l.append(s);
  const btn=document.getElementById('btnSalva');const anchor=bar.querySelector('button')||btn;bar.insertBefore(l,anchor);
  let shownFor=null;syncs.push(()=>{const id=document.getElementById('editId')?.value||'';if(id===shownFor)return;const rec=(typeof allImmobili!=='undefined'?allImmobili:[]).find(r=>String(r.id)===String(id));if(id&&!rec)return;shownFor=id;const v=rec?.agente_abbinato||'Capon Gino';if(![...s.options].some(o=>o.value===v))s.append(new Option(v,v));s.value=v;});
}
// Un solo pulsante: Salva Immobile salva prima i campi aggiuntivi.
let pass=false;
window.addEventListener('submit',async e=>{
  if(e.target?.id!=='immobileForm'||pass)return;const X=window.RighettoPropertyExtra;if(!X||typeof X.save!=='function'||!X.dirty())return;
  e.preventDefault();e.stopImmediatePropagation();
  try{await X.save();}catch(err){window.toast?.('Campi aggiuntivi non salvati: '+err.message,'error');return;}
  if(X.dirty()||X.pending()){window.toast?.('Campi aggiuntivi non salvati: controlla e riprova. Scheda principale non salvata.','error');return;}
  pass=true;try{e.target.requestSubmit(document.getElementById('btnSalva'));}finally{pass=false;}
},true);
// Inquilini e Amministratore: scheda Info, colonna destra accanto a Proprietario (come il vecchio: box con barra del titolo).
(()=>{const st=document.createElement('style');st.textContent='.ril-relations #rilInqBlock{grid-column:2;grid-row:1;margin:0;grid-template-columns:1fr;gap:12px;align-content:start}.ril-relations #rilInqBlock .ri-box{padding:0 0 10px;overflow:visible}.ril-relations #rilInqBlock .ri-box>h4{color:#fff;margin:0 0 4px;padding:7px 10px;font:700 14px Arial;border-radius:6px 6px 0 0}.ril-relations #rilInqBlock .ri-box>*:not(h4){margin-left:10px;margin-right:10px}';document.head.append(st);})();
function relTop(){const blk=document.getElementById('rilInqBlock'),rel=document.querySelector('.ril-relations');if(!blk||!rel||blk.parentElement===rel)return;rel.append(blk);}
// Istruisci Soph.IA: nascosto (nessun dato salvato, verificato 7/12).
function hideIstruisci(){document.querySelectorAll('label.ipa-inline').forEach(l=>{if(/Istruisci/i.test(l.textContent))l.style.display='none';});}
function tick(){try{relTop();hideIstruisci();icons();buildApe();esp();agente();for(const f of syncs)f();}catch(e){console.warn('scheda-vecchio',e);}}
setInterval(tick,500);tick();
})();
