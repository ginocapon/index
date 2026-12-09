/* Finestra WhatsApp con testo e file. Registra al click in agenda (ora esatta), cronistoria cliente, allegati cliente/immobili; poi apre WhatsApp con il testo. Nessun invio automatico: il file lo trascina l'utente nella chat. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAXB=10*1024*1024,BY_USER={'5f55e259-0d0b-46d9-8d77-17ab33db0fdf':'Gino','d082a978-3da9-4eeb-94c9-8cf885230161':'Linda'};
const waNum=t=>{const f=String(t||'').split(/[\/;,]| - /)[0].replace(/[^0-9+]/g,'').replace(/^\+/,'').replace(/^00/,'');return f?(/^39/.test(f)?f:(/^3\d{8,9}$/.test(f)?'39'+f:f)):'';};
async function open({clientId=null,propertyIds=[],existing=null}){
 if(typeof sb==='undefined')return;document.querySelector('.rwf-ov')?.remove();
 const u=await sb.auth.getUser();const uid=u.data?.user?.id;if(!uid||uid!==window.RighettoGatedPrincipal){alert('Sessione non verificata.');return;}
 const cr=clientId?await sb.from('clienti').select('id,nome,nome_proprio,cognome,cellulare,telefono').eq('id',clientId).maybeSingle():{data:{id:null,nome:'',cellulare:'',telefono:''}};const c=cr.data;if(!c){alert('Cliente non leggibile.');return;}
 let props=[];if(propertyIds.length){const r=await sb.from('immobili').select('id,codice,titolo,comune').in('id',propertyIds);props=r.data||[];}
 const name=c.id?((window.clienteDisplayName?clienteDisplayName(c):c.nome)||''):'(numero da inserire)';
 const phones=[c.cellulare,c.telefono].filter(Boolean);
 const ov=document.createElement('div');ov.className='rwf-ov';ov.style.cssText='position:fixed;inset:0;z-index:19000;background:#000a;display:flex;align-items:center;justify-content:center;padding:10px;font:14px Arial';
 ov.innerHTML='<div style="background:#fff;width:min(640px,100%);max-height:96vh;overflow:auto;border:2px solid #0b5d46;padding:16px;box-sizing:border-box" data-box><div style="display:flex;align-items:center"><h3 style="margin:0;flex:1;color:#0b5d46">WhatsApp a '+esc(name)+'</h3><button data-x style="font-size:22px;border:0;background:none;cursor:pointer" aria-label="Chiudi">×</button></div>'
 +'<label style="display:block;margin-top:10px">Numero<input data-n style="width:100%;box-sizing:border-box;padding:8px" value="'+esc(phones[0]||'')+'"></label>'
 +(props.length?'<p style="margin:8px 0;font-size:13px">Immobili collegati: <b>'+props.map(p=>esc(p.codice||'')).join(', ')+'</b></p>':'')
 +'<label style="display:block;margin-top:8px">Messaggio<textarea data-t rows="4" style="height:80px;width:100%;box-sizing:border-box;padding:8px;font:14px Arial"></textarea></label>'
 +'<div data-dz style="margin-top:10px;border:2px dashed #7aa;padding:40px 14px;text-align:center;cursor:pointer;background:#f4faf7">Trascina qui un file (max 10 MB) oppure clicca per sceglierlo<input type="file" data-f hidden><br><button type="button" data-ex style="margin-top:6px;padding:4px 10px;cursor:pointer">Scegli tra gli allegati esistenti</button></div><p data-fn style="margin:6px 0;font-size:13px"></p>'
 +'<p style="font-size:12px;color:#555;margin:6px 0">Il file viene salvato in privato negli allegati del cliente e degli immobili e collegato in agenda e cronistoria. WhatsApp si apre con il testo: il file lo trascini tu nella chat. Nulla parte da qui.</p>'
 +'<button data-go style="width:100%;padding:11px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Registra e apri WhatsApp</button><p data-st style="font-size:13px;color:#a50;margin:8px 0 0"></p></div>';
 document.body.append(ov);const $=q=>ov.querySelector(q);let file=null,busy=false,done=false,exRef=null;
 const setFile=(f,ref)=>{if(!f)return;exRef=ref||null;if(f.size>MAXB){$('[data-st]').textContent='File troppo grande: massimo 10 MB.';return;}file=f;$('[data-fn]').textContent='📎 '+f.name+' ('+Math.ceil(f.size/1024)+' KB)';$('[data-st]').textContent='';};
 const dz=$('[data-dz]');dz.onclick=e=>{if(e.target.closest('[data-ex]'))return;$('[data-f]').click();};$('[data-ex]').onclick=async e=>{e.stopPropagation();if(!window.RighettoExistingDocs){$('[data-st]').textContent='Modulo allegati non caricato.';return;}const r=await RighettoExistingDocs.pick({clientIds:[clientId],propertyIds:props.map(p=>p.id)});if(r)setFile(r.file,r.ref);};$('[data-f]').onchange=e=>{setFile(e.target.files[0]);e.target.value='';};
 for(const t of [ov]){t.addEventListener('dragover',e=>{e.preventDefault();dz.style.background='#d9f3e4';});t.addEventListener('drop',e=>{e.preventDefault();dz.style.background='#f4faf7';setFile(e.dataTransfer?.files?.[0]);});}
 $('[data-x]').onclick=()=>ov.remove();
 if(existing&&window.RighettoExistingDocs)RighettoExistingDocs.fetchOne(existing).then(r=>setFile(r.file,r.ref)).catch(e=>{$('[data-st]').textContent='File non leggibile: '+(e.message||e);});
 const safe=n=>n.replace(/[^A-Za-z0-9._-]+/g,'_').slice(-120)||'allegato';
 $('[data-go]').onclick=async()=>{if(busy||done)return;const num=waNum($('[data-n]').value);const text=$('[data-t]').value.trim();const st=$('[data-st]');
  if(!num){st.textContent='Inserisci un numero valido.';return;}if(!text&&!file){st.textContent='Scrivi il messaggio o scegli un file.';return;}
  busy=true;$('[data-go]').disabled=true;const msgs=[];let att=null;
  try{
   if(file&&exRef){att=exRef;}else if(file){const d=new Date();const path='whatsapp-allegati/'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+'/'+(crypto.randomUUID?crypto.randomUUID():String(Date.now()))+'-'+safe(file.name);const up=await sb.storage.from('documenti').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(up.error)throw Error('file non salvato: '+up.error.message);att={path,nome:file.name,dimensione:file.size,tipo:(file.name.split('.').pop()||'FILE').toUpperCase()};}
   const marker=att?'\n\n\u{1F4CE} Allegato: '+att.nome+' \u27E6'+att.path+'\u27E7':'';
   const t=new Date();t.setSeconds(0,0);const end=new Date(t.getTime()+300000);const ag=BY_USER[uid]||'Gino';
   const rows=(props.length?props:[null]).map(p=>({type_id:'gi-36',title:'whatsapp',agents:[ag],starts_at:t.toISOString(),ends_at:end.toISOString(),timezone:'Europe/Rome',source:'sito-righetto',client_id:c.id,property_id:p?p.id:null,notes_internal:'WhatsApp a '+num+(text?': '+text:'')+marker,notes_public:'',done:false,source_payload:{registered_at_click:true,send_unverified:true,channel:'whatsapp',recipient:num,attachments:att?[{nome:att.nome,path:att.path,bucket:'documenti'}]:[]}}));
   const r=await sb.from('agenda_events').insert(rows).select('id');if(r.error)throw Error('agenda: '+r.error.message);msgs.push('registrato in agenda alle '+t.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}));
   const cr2=!c.id?{error:null,skip:1}:await sb.from('cliente_cronistoria').insert([{cliente_id:c.id,tipo:'nota',testo:'WhatsApp a '+num+(text?': '+text:'')+(props.length?' ('+props.map(p=>p.codice).filter(Boolean).join(', ')+')':'')+marker,autore:u.data.user.email||null}]);if(!cr2.skip)msgs.push(cr2.error?'cronistoria NON registrata: '+cr2.error.message:'registrato nella cronistoria');
   if(att&&!att.existing){const e={url:SUPABASE_URL+'/storage/v1/object/authenticated/documenti/'+att.path.split('/').map(encodeURIComponent).join('/'),nome:att.nome,tipo:att.tipo,dimensione:att.dimensione,privato:true,origine:'allegato whatsapp',collegato_il:new Date().toISOString()};
    try{if(!c.id)throw Error('nessun cliente');const q=await sb.from('clienti').select('documenti_cliente').eq('id',c.id).single();const cur=Array.isArray(q.data?.documenti_cliente)?q.data.documenti_cliente:[];const w=await sb.from('clienti').update({documenti_cliente:[...cur,e]}).eq('id',c.id);if(w.error)throw w.error;msgs.push('file negli allegati del cliente');}catch(x){msgs.push('file NON collegato al cliente: '+(x.message||x));}
    for(const p of props){try{const q=await sb.from('immobili').select('documenti').eq('id',p.id).single();const cur=Array.isArray(q.data?.documenti)?q.data.documenti:[];const w=await sb.from('immobili').update({documenti:[...cur,e]}).eq('id',p.id);if(w.error)throw w.error;msgs.push('file negli allegati di '+(p.codice||'immobile'));}catch(x){msgs.push('file NON collegato a '+(p.codice||'immobile')+': '+(x.message||x));}}}
   if(att&&att.existing)msgs.push('file esistente, nessuna copia');done=true;st.innerHTML=msgs.map(esc).join('<br>')+(att?'<br><a href="#" data-priv-path="'+esc(att.path)+'" style="color:#0b5d46;font-weight:bold">📎 apri '+esc(att.nome)+'</a>':'')+(file?'<br><b>Ora trascina il file nella chat WhatsApp.</b>':'');
   window.open('https://wa.me/'+num+(text?'?text='+encodeURIComponent(text):''),'_blank','noopener');
  }catch(e){st.textContent='Errore: '+(e.message||e);busy=false;$('[data-go]').disabled=false;}
 };
}
window.RighettoWaFile={open};
})();
