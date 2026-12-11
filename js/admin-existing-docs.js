/* Allegati: il pulsante apre un riquadro sempre vuoto; il file trascinato è subito acquisito e «Invia mail» apre il composer email con destinatario e file pronti. La scelta di un documento GIA' presente (pick) resta solo per il dialogo WhatsApp del proprietario. Nessuna copia: si legge il file esistente, l'originale non viene toccato. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAXB=10*1024*1024;
const pathOf=u=>{const m=String(u||'').match(/\/storage\/v1\/object\/(?:public|authenticated|sign)\/documenti\/([^?#]+)/);return m?decodeURIComponent(m[1]):null;};
async function pick({clientIds=[],propertyIds=[],methods=false}={}){
 if(typeof sb==='undefined')return null;document.querySelector('.red-ov')?.remove();
 const groups=[];
 if(propertyIds.length){const r=await sb.from('immobili').select('id,codice,documenti').in('id',propertyIds);for(const p of r.data||[])groups.push({t:'Immobile '+(p.codice||''),docs:Array.isArray(p.documenti)?p.documenti:[]});}
 if(clientIds.length){const r=await sb.from('clienti').select('id,nome,documenti_cliente').in('id',clientIds);for(const c of r.data||[])groups.push({t:'Scheda cliente '+(c.nome||''),docs:Array.isArray(c.documenti_cliente)?c.documenti_cliente:[]});}
 return new Promise(res=>{
  const ov=document.createElement('div');ov.className='red-ov';ov.style.cssText='position:fixed;inset:0;z-index:19500;background:#000a;display:flex;align-items:center;justify-content:center;padding:10px;font:14px Arial';
  let h='<div style="background:#fff;width:min(620px,100%);max-height:90vh;overflow:auto;border:2px solid #0b5d46;padding:16px;box-sizing:border-box"><div style="display:flex;align-items:center"><h3 style="margin:0;flex:1;color:#0b5d46">Allegati esistenti</h3><button data-x style="font-size:22px;border:0;background:none;cursor:pointer" aria-label="Chiudi">×</button></div><p style="font-size:12px;color:#555;margin:6px 0">Scegli 1 file gia\' presente. Non viene copiato né modificato (max 10 MB).</p>';
  const items=[];let any=false;
  for(const g of groups){const docs=g.docs.filter(d=>d&&d.url);h+='<h4 style="margin:10px 0 4px;font-size:13px">'+esc(g.t)+' ('+docs.length+')</h4>';
   if(!docs.length){h+='<p style="font-size:12px;color:#777;margin:2px 0">nessun documento</p>';continue;}
   h+='<div style="max-height:220px;overflow:auto;border:1px solid #cde">';
   for(const d of docs){const b2=typeof d.b2_key==='string'&&/^vecchio-sistema(?:-clienti)?\/[^\/]+\/[^\/]+$/.test(d.b2_key)?d.b2_key:null;const p=b2||pathOf(d.url);const big=d.dimensione>MAXB;const ok=!!p&&!big;const i=items.length;items.push({d,p});any=any||ok;
    h+='<label style="display:flex;gap:6px;padding:4px 6px;border-bottom:1px solid #eef;'+(ok?'cursor:pointer':'color:#999')+'"><input type="radio" name="redp" value="'+i+'" '+(ok?'':'disabled')+' style="width:auto"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(d.nome||p||'file')+'</span><span style="font-size:12px;color:#777">'+esc(d.tipo||'')+(d.dimensione?' '+Math.ceil(d.dimensione/1024)+' KB':'')+(ok?'':(big?' supera 10 MB ('+(d.dimensione/1048576).toFixed(1)+' MB): troppo grande per email/WhatsApp':' file non collegato all\'archivio: apri la scheda e ricarica il documento'))+'</span></label>';}
   h+='</div>';}
  h+='<div data-dz style="margin:10px 0 0;border:2px dashed #7aa;padding:16px 10px;text-align:center;cursor:pointer;background:#f4faf7;font-size:13px">Oppure carica un file da fuori (max 10 MB). La scelta non salva o invia nulla. Il file viene archiviato sulla scheda destinataria quando invii l’email o apri WhatsApp.<input type="file" data-up hidden></div><p data-upn style="margin:4px 0 0;font-size:12px;color:#0b5d46"></p>';
  h+='<p data-m style="color:#a50;font-size:13px;margin:8px 0 0"></p>'+(methods?'<div style="display:flex;gap:8px;margin-top:8px"><button data-me="email" style="flex:1;padding:10px;background:#0b5d46;color:#fff;border:0;font-size:15px;cursor:pointer">Invia per email</button><button data-me="wa" style="flex:1;padding:10px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Invia per WhatsApp</button></div>':'<button data-ok style="margin-top:8px;width:100%;padding:10px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Usa questo file</button>')+'</div>';
  ov.innerHTML=h;document.body.append(ov);const $=q=>ov.querySelector(q);
  const close=v=>{ov.remove();res(v);};
  let up=null;const upi=$('[data-up]'),dz=$('[data-dz]');
  const setUp=f=>{if(!f)return;if(!f.size){$('[data-m]').textContent='File vuoto.';return;}if(f.size>MAXB){$('[data-m]').textContent='Il file supera 10 MB ('+(f.size/1048576).toFixed(1)+' MB): troppo grande per email/WhatsApp.';return;}up=f;ov.querySelectorAll('input[name=redp]').forEach(x=>x.checked=false);$('[data-m]').textContent='';$('[data-upn]').textContent='File caricato: '+f.name+' ('+Math.ceil(f.size/1024)+' KB)';};
  dz.onclick=()=>upi.click();upi.onclick=e=>e.stopPropagation();upi.onchange=()=>setUp(upi.files[0]);
  dz.ondragover=e=>{e.preventDefault();};dz.ondrop=e=>{e.preventDefault();setUp(e.dataTransfer.files[0]);};
  ov.addEventListener('change',e=>{if(e.target.name==='redp'){up=null;$('[data-upn]').textContent='';}});
  $('[data-x]').onclick=()=>close(null);
  ov.querySelectorAll('[data-me]').forEach(b=>b.onclick=()=>{if(up){close({action:b.dataset.me,upload:up});return;}const r=ov.querySelector('input[name=redp]:checked');if(!r){$('[data-m]').textContent='Scegli un file.';return;}const it=items[+r.value];const nome=it.d.nome||it.p.split('/').pop();close({action:b.dataset.me,ref:{path:it.p,nome,dimensione:it.d.dimensione||0,tipo:(nome.split('.').pop()||'FILE').toUpperCase(),existing:true}});});
  const okb=$('[data-ok]');if(okb)okb.onclick=async()=>{if(up){close({file:up,ref:null,upload:up});return;}const r=ov.querySelector('input[name=redp]:checked');if(!r){$('[data-m]').textContent='Scegli un file.';return;}const it=items[+r.value];$('[data-m]').textContent='Lettura del file...';
   try{let b;if(isB2(it.p))b=await b2Get(it.p);else{const dl=await sb.storage.from('documenti').download(it.p);if(dl.error||!dl.data)throw dl.error||Error('file non leggibile');b=dl.data;}if(b.size>MAXB)throw Error('file oltre 10 MB');
    const nome=it.d.nome||it.p.split('/').pop();const f=new File([b],nome,{type:b.type||'application/octet-stream'});
    close({file:f,ref:{path:it.p,nome,dimensione:b.size,tipo:(nome.split('.').pop()||'FILE').toUpperCase(),existing:true}});}
   catch(e){$('[data-m]').textContent='Errore: '+(e.message||e);}};
 });
}
async function b2Get(key){const a=await sb.auth.getSession();if(a.error||!a.data?.session)throw Error('Sessione scaduta: rientra nell\'area admin.');const r=await fetch(SUPABASE_URL+'/functions/v1/b2-link',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.data.session.access_token,apikey:SUPABASE_KEY},body:JSON.stringify({key,inline:true})});const j=await r.json().catch(()=>({}));if(r.status===413||j.error==='troppo_grande')throw Error('il file supera 10 MB ('+((j.dimensione||0)/1048576).toFixed(1)+' MB): troppo grande per email/WhatsApp');if(!r.ok||!j.base64)throw Error(j.error||'file non leggibile');const bin=atob(j.base64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:j.type||'application/octet-stream'});}
const isB2=p=>/^vecchio-sistema(?:-clienti)?\//.test(p||'');
async function fetchOne(ref){if(isB2(ref.path)){const b=await b2Get(ref.path);const f=new File([b],ref.nome,{type:b.type||'application/octet-stream'});return {file:f,ref:{...ref,dimensione:b.size,existing:true}};}const dl=await sb.storage.from('documenti').download(ref.path);if(dl.error||!dl.data)throw dl.error||Error('file non leggibile');const b=dl.data;if(b.size>MAXB)throw Error('file oltre 10 MB');const f=new File([b],ref.nome,{type:b.type||'application/octet-stream'});return {file:f,ref:{...ref,dimensione:b.size,existing:true}};}
let choosing=false;
function stage({isCurrent=()=>true}={}){
 document.querySelector('.red-ov')?.remove();
 return new Promise(res=>{
  const ov=document.createElement('div');ov.className='red-ov';ov.style.cssText='position:fixed;inset:0;z-index:19500;background:#000a;display:flex;align-items:center;justify-content:center;padding:10px;font:14px Arial';
  ov.innerHTML='<div style="background:#fff;width:min(620px,100%);border:2px solid #0b5d46;padding:16px;box-sizing:border-box"><div style="display:flex;align-items:center"><h3 style="margin:0;flex:1;color:#0b5d46">File da inviare</h3><button data-x style="font-size:22px;border:0;background:none;cursor:pointer" aria-label="Chiudi">×</button></div><p style="font-size:12px;color:#555;margin:6px 0">Trascina qui il file o clicca per sceglierlo (max 10 MB). Il file è subito acquisito: niente da confermare. Viene archiviato sulla scheda solo quando invii l’email.</p><div data-dz style="margin:10px 0 0;border:2px dashed #7aa;padding:26px 10px;text-align:center;cursor:pointer;background:#f4faf7;font-size:13px">Trascina qui il file oppure clicca per sceglierlo<input type="file" data-up hidden></div><p data-upn style="margin:6px 0 0;font-size:13px;color:#0b5d46"></p><p data-m style="color:#a50;font-size:13px;margin:8px 0 0"></p><button data-go disabled style="margin-top:8px;width:100%;padding:10px;background:#0b5d46;color:#fff;border:0;font-size:15px;cursor:pointer">Invia mail</button></div>';
  document.body.append(ov);const $=q=>ov.querySelector(q);
  const close=v=>{ov.remove();res(v);};
  let up=null;const upi=$('[data-up]'),dz=$('[data-dz]');
  const setUp=f=>{if(!f)return;if(!f.size){$('[data-m]').textContent='File vuoto.';return;}if(f.size>MAXB){$('[data-m]').textContent='Il file supera 10 MB ('+(f.size/1048576).toFixed(1)+' MB): troppo grande per email.';return;}up=f;$('[data-m]').textContent='';$('[data-upn]').textContent='File acquisito: '+f.name+' ('+Math.ceil(f.size/1024)+' KB)';$('[data-go]').disabled=false;};
  dz.onclick=()=>upi.click();upi.onclick=e=>e.stopPropagation();upi.onchange=()=>setUp(upi.files[0]);
  dz.ondragover=e=>{e.preventDefault();};dz.ondrop=e=>{e.preventDefault();setUp(e.dataTransfer.files[0]);};
  $('[data-x]').onclick=()=>close(null);
  ov.addEventListener('keydown',e=>{if(e.key==='Escape')close(null);});
  $('[data-go]').onclick=()=>{if(up&&isCurrent())close({upload:up});};
 });
}
async function sendFrom(o){
 if(choosing||document.querySelector('.red-ov'))return false;choosing=true;
 try{
  const principal=window.RighettoGatedPrincipal,isCurrent=()=>!!principal&&principal===window.RighettoGatedPrincipal&&(o.isCurrent?.()??true);
  if(!isCurrent())return false;
  let ids=o.clientIds||[];const props=o.propertyIds||[];
  if(!ids.length&&props.length===1){const c=await pickPropertyClient(props[0],isCurrent);if(!c)return false;ids=[c];}
  if(ids.length!==1||!isCurrent())return false;
  const r=await stage({isCurrent});if(!r||!r.upload||!isCurrent())return false;
  if(!window.RighettoEmailComposer)return false;
  return await window.RighettoEmailComposer.open({clientIds:ids,propertyIds:props,uploadedFile:r.upload,fromClientCard:true,isCurrent});
 }catch(e){alert(e.message||'Preparazione allegato non riuscita.');return false;}finally{choosing=false;}
}
async function linkClientDocument(id, entry){
 const table=()=>sb.from('clienti');
 for(let i=0;i<2;i++){
  const q=await table().select('documenti_cliente').eq('id',id).single();if(q.error||!q.data)throw Error('allegati della scheda non leggibili');
  const prev=q.data.documenti_cliente;if(prev!==null&&!Array.isArray(prev))throw Error('formato allegati non riconosciuto');
  const cur=prev||[];if(cur.some(x=>x?.url===entry.url))return;
  let w=table().update({documenti_cliente:[...cur,entry]}).eq('id',id);
  w=prev===null?w.is('documenti_cliente',null):w.eq('documenti_cliente',JSON.stringify(prev));
  const result=await w.select('documenti_cliente');if(result.error)throw result.error;
  if(result.data?.some(c=>Array.isArray(c.documenti_cliente)&&c.documenti_cliente.some(x=>x?.url===entry.url)))return;
 }
 throw Error('allegati cambiati nel frattempo; collegamento non verificato');
}
window.RighettoExistingDocs={pick,fetchOne,sendFrom,linkClientDocument};
/* pulsante "Invia file esistente" dentro gli Allegati di immobile e scheda cliente */
const BTN='font-size:15px !important;font-weight:bold;padding:0 16px !important;height:32px;box-sizing:border-box;margin:6px 8px;cursor:pointer;background:#0bbf3a !important;color:#fff !important;border:0 !important;border-radius:3px';
async function pickPropertyClient(propertyId,isCurrent){
 const roles=[['immobile_proprietari','Proprietario'],['immobile_inquilini','Inquilino'],['immobile_amministratori','Amministratore']];
 const go=await Promise.all(roles.map(([table])=>sb.from(table).select('cliente_id,clienti(id,nome,ragione_sociale,email,cellulare,telefono)').eq('immobile_id',propertyId)));
 if(!isCurrent())return null;
 if(go.some(q=>q.error||!Array.isArray(q.data)))throw Error('Non riesco a verificare i clienti collegati. Nessun invio.');
 const clients=new Map();go.forEach((q,i)=>q.data.forEach(({cliente_id,clienti:c})=>{if(!c?.id||c.id!==cliente_id)return;const v=clients.get(c.id)||{...c,roles:[]};if(!v.roles.includes(roles[i][1]))v.roles.push(roles[i][1]);clients.set(c.id,v);}));
 return new Promise(res=>{
  const ov=document.createElement('div');ov.className='red-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Scegli il cliente destinatario');
  ov.style.cssText='position:fixed;inset:0;z-index:19500;background:#000a;display:flex;align-items:center;justify-content:center;padding:12px;font:15px Arial';
  ov.innerHTML='<section style="box-sizing:border-box;background:#fff;color:#173b2d;border:2px solid #0b5d46;border-radius:8px;padding:16px;width:min(540px,100%);max-height:90vh;overflow:auto"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h2 style="font-size:18px;margin:0">Scegli il cliente destinatario</h2><button type="button" data-cancel aria-label="Chiudi" style="min-width:32px;min-height:32px">×</button></div><p>Seleziona la scheda su cui salvare il file. Nulla viene inviato in questa finestra.</p><div data-clients></div><button type="button" data-next disabled style="margin-top:14px;min-height:32px;width:100%;background:#0b5d46;color:#fff;border:0;border-radius:5px">Continua</button></section>';
  const next=ov.querySelector('[data-next]'), list=ov.querySelector('[data-clients]');let chosen=null;
  if(!clients.size)list.textContent='Nessun cliente collegato. Per un altro destinatario, apri la sua scheda da Clienti.';
  for(const c of clients.values()){
   const row=document.createElement('label');row.style.cssText='display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #dbe7df;align-items:flex-start';
   const radio=document.createElement('input');radio.type='radio';radio.name='red_recipient';radio.addEventListener('change',()=>{chosen=c;next.disabled=false;});
   const label=document.createElement('span'),name=document.createElement('strong'),detail=document.createElement('small');
   name.textContent=c.ragione_sociale||c.nome||'Cliente senza nome';detail.style.cssText='display:block;margin-top:3px;color:#425d51;overflow-wrap:anywhere';detail.textContent=[c.roles.join(' / '),c.email,c.cellulare||c.telefono].filter(Boolean).join(' · ');
   label.append(name,detail);row.append(radio,label);list.append(row);
  }
  const stop=value=>{ov.remove();res(value);};ov.querySelector('[data-cancel]').onclick=()=>stop(null);ov.addEventListener('keydown',e=>{if(e.key==='Escape')stop(null);});
  next.onclick=()=>stop(isCurrent()&&chosen?chosen.id:null);document.body.append(ov);ov.querySelector('[data-cancel]').focus();
 });
}
function mk(fn){const b=document.createElement('button');b.type='button';b.className='red-send';b.style.cssText=BTN;b.textContent='Invia email con allegati';b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fn();};return b;}
function scan(){
 const ip=document.getElementById('ril-panel-allegati');const eid=document.getElementById('editId');
 if(ip&&eid&&eid.value&&!ip.querySelector('.red-send')){ip.prepend(mk(()=>{const id=document.getElementById('editId')?.value;if(id)return sendFrom({propertyIds:[id],isCurrent:()=>ip.isConnected&&document.getElementById('editId')?.value===id});}));}
 else if(ip&&ip.querySelector('.red-send')&&(!eid||!eid.value))ip.querySelector('.red-send').remove();
 document.querySelectorAll('[data-attachment-count]').forEach(h=>{if(h.parentNode.querySelector('.red-send'))return;let n=h,id=null;while(n&&!id){const x=n.querySelector&&n.querySelector('[data-client-id]');if(x&&x.dataset.clientId)id=x.dataset.clientId;n=n.parentElement;}if(!id)return;const b=mk(()=>sendFrom({clientIds:[id]}));h.after(b);});
}
function paint(){document.querySelectorAll('button').forEach(b=>{if(/^\+ nuova richiesta$/i.test((b.textContent||'').trim())&&b.dataset.azz!=='2'){b.dataset.azz='2';b.style.setProperty('font-size','15px','important');b.style.setProperty('padding','4px 12px','important');b.style.setProperty('height','32px','important');b.style.setProperty('background','#0b5d46','important');b.style.setProperty('color','#fff','important');b.style.setProperty('border','0','important');b.style.setProperty('font-weight','bold','important');}});}
let pend=false;new MutationObserver(()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;try{scan();paint();}catch(e){}},400);}).observe(document.body,{childList:true,subtree:true});
setTimeout(scan,800);
})();
