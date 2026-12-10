/* WhatsApp allegati: prepara testo e file localmente; invio solo nella chat. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAXB=10*1024*1024;
async function open({clientId=null,propertyIds=[],existing=null,uploadedFile=null,isCurrent=()=>true,lockRecipient=true}){
 if(typeof sb==='undefined'||!isCurrent())return;document.querySelector('.rwf-ov')?.querySelector('[data-x]')?.click();
 const u=await sb.auth.getUser();const uid=u.data?.user?.id;if(!uid||uid!==window.RighettoGatedPrincipal){alert('Sessione non verificata.');return;}
 const cr=clientId?await sb.from('clienti').select('id,nome,nome_proprio,cognome,cellulare,telefono').eq('id',clientId).maybeSingle():{data:{id:null,nome:'',cellulare:'',telefono:''}};const c=cr.data;if(cr.error||!c||(clientId&&String(c.id)!==String(clientId))){alert('Cliente non leggibile.');return;}
 let props=[];if(propertyIds.length){const r=await sb.from('immobili').select('id,codice,titolo,comune').in('id',propertyIds);props=r.data||[];}
 const current=()=>isCurrent()&&window.RighettoGatedPrincipal===uid;
 if(!current())return;
 const name=c.id?((window.clienteDisplayName?clienteDisplayName(c):c.nome)||''):'(numero da inserire)';
 const phones=[...new Set([c.cellulare,c.telefono].map(n=>{try{return window.RighettoWhatsApp.normalize(n);}catch{return null;}}).filter(Boolean))];
 const ov=document.createElement('div');ov.className='rwf-ov';ov.style.cssText='position:fixed;inset:0;z-index:19000;background:#000a;display:flex;align-items:center;justify-content:center;padding:10px;font:14px Arial';
 ov.innerHTML='<div style="background:#fff;width:min(640px,100%);max-height:96vh;overflow:auto;border:2px solid #0b5d46;padding:16px;box-sizing:border-box" data-box><div style="display:flex;align-items:center"><h3 style="margin:0;flex:1;color:#0b5d46">WhatsApp a '+esc(name)+'</h3><button data-x style="font-size:22px;border:0;background:none;cursor:pointer" aria-label="Chiudi">×</button></div>'
 +'<label style="display:block;margin-top:10px">Numero'+(lockRecipient?'<select data-n style="width:100%;box-sizing:border-box;padding:8px"><option value="">'+(phones.length?'Scegli un numero della scheda':'Nessun numero valido sulla scheda')+'</option>'+phones.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('')+'</select>':'<input data-n style="width:100%;box-sizing:border-box;padding:8px" value="'+esc(c.cellulare||c.telefono||'')+'">')+'</label>'
 +(props.length?'<p style="margin:8px 0;font-size:13px">Immobili collegati: <b>'+props.map(p=>esc(p.codice||'')).join(', ')+'</b></p>':'')
 +'<label style="display:block;margin-top:8px">Messaggio<textarea data-t rows="4" style="height:80px;width:100%;box-sizing:border-box;padding:8px;font:14px Arial"></textarea></label>'
 +'<div data-dz style="margin-top:10px;border:2px dashed #7aa;padding:40px 14px;text-align:center;cursor:pointer;background:#f4faf7">Trascina qui un file (max 10 MB) oppure clicca per sceglierlo<input type="file" data-f hidden><br><button type="button" data-ex style="margin-top:6px;padding:4px 10px;cursor:pointer">Scegli tra gli allegati esistenti</button></div><p data-fn style="margin:6px 0;font-size:13px"></p>'
 +'<p style="font-size:12px;color:#555;margin:6px 0">Il file viene salvato sulla scheda del cliente e collegato in Agenda. In WhatsApp allega il file nella chat e premi Invia: l\'invio non viene verificato.</p>'
 +'<button data-go style="width:100%;padding:11px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Apri WhatsApp</button><p data-st role="status" style="font-size:13px;color:#a50;margin:8px 0 0"></p></div>';
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','WhatsApp con allegato');document.body.append(ov);const $=q=>ov.querySelector(q);let file=null,fileUrl='',loading=false,opened=false,existingRef=null,pendingDoc=null,saving=false;const BY_USER={'5f55e259-0d0b-46d9-8d77-17ab33db0fdf':'Gino','d082a978-3da9-4eeb-94c9-8cf885230161':'Linda'};const safe=n=>n.replace(/[^A-Za-z0-9._-]+/g,'_').slice(-120)||'allegato';
 const clearFile=()=>{if(fileUrl)URL.revokeObjectURL(fileUrl);fileUrl='';file=null;$('[data-fn]').replaceChildren();};
 const setFile=(f,ex)=>{
  if(!ov.isConnected||!current()||opened||saving)return;clearFile();existingRef=ex||null;pendingDoc=null;
  if(!f||!f.size||f.size>MAXB){$('[data-st]').textContent=f?.size>MAXB?'File troppo grande: massimo 10 MB.':'File vuoto o non leggibile.';return;}
  file=f;fileUrl=URL.createObjectURL(f);
  const a=document.createElement('a');a.href=fileUrl;a.download=f.name;a.textContent='Scarica '+f.name+' per allegarlo nella chat';a.addEventListener('click',e=>e.stopPropagation());
  $('[data-fn]').append(a);$('[data-st]').textContent='';
 };
 const dz=$('[data-dz]');dz.onclick=e=>{if(e.target.closest('[data-ex]'))return;$('[data-f]').click();};$('[data-ex]').onclick=async e=>{e.stopPropagation();if(!window.RighettoExistingDocs){$('[data-st]').textContent='Modulo allegati non caricato.';return;}const r=await RighettoExistingDocs.pick({clientIds:[clientId],propertyIds:props.map(p=>p.id)});if(r)setFile(r.file,r.ref&&r.ref.existing!==false?r.ref:null);};$('[data-f]').onchange=e=>{setFile(e.target.files[0]);e.target.value='';};
 for(const t of [ov]){t.addEventListener('dragover',e=>{e.preventDefault();dz.style.background='#d9f3e4';});t.addEventListener('drop',e=>{e.preventDefault();dz.style.background='#f4faf7';setFile(e.dataTransfer?.files?.[0]);});}
 $('[data-x]').onclick=()=>{if(!saving){clearFile();ov.remove();}};
 if(uploadedFile&&!existing)setFile(uploadedFile);
 if(existing&&window.RighettoExistingDocs){loading=true;$('[data-go]').disabled=true;RighettoExistingDocs.fetchOne(existing).then(r=>setFile(r.file,r.ref)).catch(()=>$('[data-st]').textContent='File non leggibile.').finally(()=>{loading=false;$('[data-go]').disabled=false;});}
 $('[data-go]').onclick=async()=>{
  const st=$('[data-st]');if(opened||saving||loading||!ov.isConnected||!current())return;
  if(!file){st.textContent='Scegli il file da allegare nella chat.';return;}
  const text=$('[data-t]').value.trim();
  let number;
  try{if(!window.RighettoWhatsApp?.normalize)throw Error('Verifica del numero non disponibile.');number=window.RighettoWhatsApp.normalize($('[data-n]').value);}catch(e){st.textContent=e.message;return;}
  const url=new URL('whatsapp://send');url.searchParams.set('phone',number.slice(1));if(text)url.searchParams.set('text',text);
  if(url.href.length>16000){st.textContent='Messaggio troppo lungo per aprire WhatsApp.';return;}
  /* salvataggio e registrazione PRIMA di aprire la chat; se fallisce non si apre nulla */
  const clickAt=Date.now();saving=true;$('[data-go]').disabled=true;st.textContent='Salvataggio file e registrazione in agenda...';const msgs=[];
  try{
   let att=existingRef;
   if(lockRecipient){
    const q=await sb.from('clienti').select('id,cellulare,telefono').eq('id',clientId).maybeSingle();
    const currentPhones=[q.data?.cellulare,q.data?.telefono].map(n=>{try{return window.RighettoWhatsApp.normalize(n);}catch{return null;}});
    if(!current()||q.error||q.data?.id!==clientId||!phones.includes(number)||!currentPhones.includes(number))throw Error('Il numero non coincide più con la scheda cliente. Riapri la finestra.');
   }
   if(!existingRef){if(!c.id)throw Error('serve una scheda cliente per salvare il file');if(!pendingDoc){const d=new Date();const path='whatsapp-allegati/'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+'/'+(crypto.randomUUID?crypto.randomUUID():String(Date.now()))+'-'+safe(file.name);const up=await sb.storage.from('documenti').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(up.error)throw Error('file non salvato: '+up.error.message);pendingDoc={path,nome:file.name,dimensione:file.size,tipo:(file.name.split('.').pop()||'FILE').toUpperCase()};}att=pendingDoc;
    const e={url:SUPABASE_URL+'/storage/v1/object/authenticated/documenti/'+att.path.split('/').map(encodeURIComponent).join('/'),nome:att.nome,tipo:att.tipo,dimensione:att.dimensione,privato:true,origine:'allegato whatsapp',collegato_il:new Date().toISOString()};
    if(!current()||!ov.isConnected)throw Error('Scheda cambiata');await RighettoExistingDocs.linkClientDocument(c.id,e);msgs.push('file negli allegati del cliente');}
   const marker=att?'\n\n\u{1F4CE} Allegato: '+att.nome+' \u27E6'+att.path+'\u27E7':'';
   if(!current()||!ov.isConnected)throw Error('Scheda cambiata');const t=new Date(clickAt);t.setSeconds(0,0);const end=new Date(t.getTime()+300000);const ag=BY_USER[uid]||'Gino';
   const label='WhatsApp aperto, non verificato';
   const rows=(props.length?props:[null]).map(p=>({type_id:'gi-36',title:'whatsapp',agents:[ag],starts_at:t.toISOString(),ends_at:end.toISOString(),timezone:'Europe/Rome',source:'sito-righetto',client_id:c.id,property_id:p?p.id:null,notes_internal:label+' a '+number+(text?': '+text:'')+marker,notes_public:'',done:false,source_payload:{registered_at_click:true,send_unverified:true,channel:'whatsapp',recipient:number,attachments:att?[{nome:att.nome,path:att.path,bucket:'documenti'}]:[]}}));
   {const r=await sb.from('agenda_events').insert(rows).select('id');if(r.error||r.data?.length!==rows.length)throw Error('registrazione in Agenda non verificata');}
   if(c.id){const cr2=await sb.from('cliente_cronistoria').insert([{cliente_id:c.id,tipo:'nota',testo:label+' a '+number+(text?': '+text:'')+marker,autore:u.data.user.email||null}]);if(cr2.error)msgs.push('cronistoria NON registrata: '+cr2.error.message);}
  }catch(e){saving=false;$('[data-go]').disabled=false;st.textContent='Non aperto: '+(e.message||e);return;}
  opened=true;saving=false;if(!current()||!ov.isConnected)return;$('[data-n]').disabled=true;$('[data-t]').readOnly=true;$('[data-ex]').disabled=true;$('[data-f]').disabled=true;st.textContent='Registrato in agenda come "WhatsApp aperto, non verificato"'+(msgs.length?' ('+msgs.join('; ')+')':'')+'. Controlla il destinatario nella chat, allega il file e premi Invia. Nessun invio verificato.';
  const link=document.createElement('a');link.href=url.href;link.textContent='Apri il collegamento manualmente se l’app non si apre';link.addEventListener('click',e=>{if(!current()||!ov.isConnected)e.preventDefault();});
  st.after(link);link.click();
 };
}
window.RighettoWaFile={open};
})();
