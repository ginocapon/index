/* Documenti temporanei dentro scheda immobile (tab Allegati) e scheda cliente (tab allegati).
   Legge la stessa lista della Modulistica: stesso file, stessi comandi (matita, Scarica Word, X).
   X = toglie dalla lista, il file Word resta nell'archivio. Nessuna cancellazione automatica. */
(function(){
 if(window.RighettoDocumentiTemporaneiSchede)return;
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=v=>{const d=new Date(v);return isNaN(d)?'':d.toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});};
 const CSS='[data-dt-section]{margin:16px 0;border:1px solid #cbd1d3;border-radius:6px;background:#fff}'+
  '[data-dt-section] h3{margin:0;padding:8px 12px;background:#0b5a3e;color:#fff;font-size:14px;display:flex;justify-content:space-between;align-items:center}'+
  '[data-dt-section] table{width:100%;border-collapse:collapse;font-size:13px}'+
  '[data-dt-section] th{background:#1c6b4f;color:#fff;text-align:left;padding:6px 10px;font-weight:600}'+
  '[data-dt-section] td{padding:6px 10px;border-top:1px solid #e1e6e8;vertical-align:top}'+
  '[data-dt-section] td button{margin-right:4px;cursor:pointer;border:1px solid #9aa7ad!important;background:#fff!important;color:#222!important;border-radius:4px;padding:3px 8px;font-size:12px;min-height:0;height:auto}'+
  '[data-dt-section] td button.dt-link{border:0!important;background:none!important;color:#0b5a3e!important;font-weight:700;padding:0;text-align:left}'+
  '[data-dt-section] td button.dt-x{color:#b1202b!important;border-color:#b1202b!important}'+
  '[data-dt-section] .dt-empty{padding:10px 12px;color:#5c6b72;font-size:13px}'+
  '[data-dt-section] .dt-note{padding:6px 12px;color:#5c6b72;font-size:12px;border-top:1px solid #e1e6e8}';
 let styled=false;const css=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);};
 async function api(){return window.RighettoEnsureModulistica?await window.RighettoEnsureModulistica():null;}
 async function draw(sec){
  const kind=sec.dataset.dtKind,id=sec.dataset.dtId;
  const a=await api();
  if(sec.dataset.dtKind!==kind||sec.dataset.dtId!==id||!sec.isConnected)return;
  if(!a){sec.querySelector('[data-dt-body]').innerHTML='<div class="dt-empty">Modulistica non disponibile.</div>';return;}
  try{await a.refresh();}catch(e){sec.querySelector('[data-dt-body]').innerHTML='<div class="dt-empty">Elenco non letto: '+esc(e.message||e)+'</div>';return;}
  if(sec.dataset.dtKind!==kind||sec.dataset.dtId!==id||!sec.isConnected)return;
  const list=a.docsFor(kind,id);
  sec.querySelector('[data-dt-body]').innerHTML=list.length?
   '<table><thead><tr><th>Nome</th><th>Descrizione</th><th>Ultima modifica</th><th>Operazioni</th></tr></thead><tbody>'+list.map(d=>
    '<tr><td><button type="button" class="dt-link" data-dt-open="'+esc(d.id)+'">'+esc(d.name)+'</button></td><td>'+esc(d.model&&d.model.title)+'</td><td>'+esc(fmt(d.savedAt))+'</td><td>'+
    '<button type="button" title="Apri e modifica" aria-label="Apri e modifica" data-dt-open="'+esc(d.id)+'">✎</button>'+
    '<button type="button" data-dt-word="'+esc(d.id)+'">Scarica Word</button>'+
    '<button type="button" class="dt-x" title="Elimina" aria-label="Elimina" data-dt-del="'+esc(d.id)+'">✕</button></td></tr>').join('')+'</tbody></table>'+
    '<div class="dt-note">File Word riservati. La X toglie il documento dalla lista (anche in Modulistica), il file resta nell\'archivio.</div>':
   '<div class="dt-empty">Nessun documento temporaneo collegato.</div>';
 }
 async function onClick(e){
  const b=e.target.closest('button');if(!b)return;const sec=b.closest('[data-dt-section]');if(!sec)return;
  e.preventDefault();e.stopPropagation();
  try{
   const a=await api();if(!a)throw Error('Modulistica non disponibile.');
   if(b.dataset.dtReload!==undefined){await draw(sec);return;}
   if(b.dataset.dtOpen){const id=b.dataset.dtOpen;if(typeof window.showSection==='function')await window.showSection('documentigenerali');await a.reopen(id);return;}
   if(b.dataset.dtWord){await a.downloadSaved(b.dataset.dtWord);return;}
   if(b.dataset.dtDel){await a.deleteDoc(b.dataset.dtDel);document.querySelectorAll('[data-dt-section]').forEach(draw);return;}
  }catch(err){if(window.toast)window.toast(err.message||String(err),'error');else alert(err.message||String(err));}
 }
 function mount(host,kind,id){
  if(!host||!id)return;
  let sec=host.querySelector(':scope > [data-dt-section]');
  if(sec&&sec.dataset.dtKind===kind&&sec.dataset.dtId===String(id))return;
  css();
  if(!sec){sec=document.createElement('section');sec.setAttribute('data-dt-section','');sec.innerHTML='<h3>Documenti temporanei <button type="button" data-dt-reload style="font-size:12px;cursor:pointer">↻ Aggiorna</button></h3><div data-dt-body><div class="dt-empty">Carico...</div></div>';sec.addEventListener('click',onClick);host.append(sec);}
  sec.dataset.dtKind=kind;sec.dataset.dtId=String(id);
  draw(sec);
 }
 let queued=false;
 function scan(){
  queued=false;
  const ip=document.getElementById('ril-panel-allegati'),eid=document.getElementById('editId');
  if(ip&&eid&&eid.value)mount(ip,'immobili',eid.value);
  document.querySelectorAll('.rcs [data-p=all]').forEach(p=>{const box=p.closest('.rcs'),idEl=box&&box.querySelector('[data-client-id]');if(idEl&&idEl.dataset.clientId)mount(p,'clienti',idEl.dataset.clientId);});
 }
 new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(scan);}}).observe(document.body,{childList:true,subtree:true});
 window.RighettoDocumentiTemporaneiSchede={scan};
 scan();
})();
