/* Composer email interno, stessi campi del vecchio gestionale, in verde.
   Invio reale: solo se l'unico destinatario e' gino@righettoimmobiliare.it (prova). Ai clienti resta bloccato
   finche' Gino non da' ok scritto. Nessuna scrittura nello storico se l'invio non e' avvenuto. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEST_ONLY='gino@righettoimmobiliare.it';
const MAX_RCP=10; /* un invio = pochi destinatari scelti a mano dall'utente; niente invii in blocco */
const SENDERS=[['gino@righettoimmobiliare.it','Capon Gino'],['info@righettoimmobiliare.it','Righetto Immobiliare'],['linda@righettoimmobiliare.it','Righetto Linda'],['ginevra@righettoimmobiliare.it','Righetto Ginevra'],['affitti@righettoimmobiliare.it','Righetto Immobiliare Affitti']];
const BY_USER={'5f55e259-0d0b-46d9-8d77-17ab33db0fdf':'gino@righettoimmobiliare.it','d082a978-3da9-4eeb-94c9-8cf885230161':'linda@righettoimmobiliare.it'};
const LANGS=[['it','Italiano'],['en','Inglese'],['fr','Francese'],['de','Tedesco'],['es','Spagnolo'],['ru','Russo'],['cn','Cinese'],['ar','Arabo'],['pt','Portoghese']];
let models=null;
async function loadModels(){if(models)return models;const r=await fetch('js/email-modelli.json?v=20261203');models=await r.json();return models;}
function safeHtml(h){const d=new DOMParser().parseFromString(String(h||''),'text/html');d.querySelectorAll('script,iframe,object,embed,link,style').forEach(n=>n.remove());d.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name);}));return d.body.innerHTML;}
const CSS=`.rec-ov{position:fixed;inset:0;z-index:18500;background:#0b2e22d0;overflow:auto;font:14px Arial;color:#143d2e}
.rec-box{margin:12px auto;max-width:1180px;background:#fff;border:2px solid #0b5d46;display:grid;grid-template-columns:260px 1fr;min-height:560px}
.rec-side{background:#e3f1ea;padding:12px}.rec-side label{display:block;margin:0 0 10px;font-size:13px}.rec-side select,.rec-side input{width:100%;padding:6px;margin-top:3px;box-sizing:border-box;border:1px solid #7fae9a}
.rec-main{padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}.rec-top{display:flex;gap:10px;align-items:center;background:#e3f1ea;padding:8px}.rec-top input{flex:1;padding:7px;border:1px solid #7fae9a}
.rec-row{display:flex;gap:8px;align-items:center}.rec-row span{width:90px;text-align:right;font-size:13px}.rec-row input{flex:1;padding:7px;border:1px solid #7fae9a}
.rec-prev{border:1px solid #bcd;background:#eee;padding:16px;overflow:auto;max-height:384px}.rec-page{background:#fff;max-width:570px;margin:0 auto;padding:20px;text-align:center}.rec-page .rec-body{text-align:left;border:1px dotted #555;padding:6px;margin-top:14px}
.rec-btn{background:#0b5d46;color:#fff;border:0;padding:10px 14px;cursor:pointer;width:100%}.rec-btn:disabled{background:#8aa89b;cursor:not-allowed}
.rec-badge{display:inline-block;min-width:20px;text-align:center;border-radius:10px;color:#fff;padding:2px 6px;font-size:12px}.rec-res{border:1px solid #7fae9a;background:#fff;max-height:140px;overflow:auto}.rec-res div{padding:5px 8px;cursor:pointer}.rec-res div:hover{background:#e3f1ea}
@media(max-width:760px){.rec-box{grid-template-columns:minmax(0,1fr);margin:8px}.rec-main{grid-row:1}.rec-top{flex-wrap:wrap}.rec-top input{min-width:150px;max-width:100%}.rec-row input{min-width:0;box-sizing:border-box;width:100%}.rec-row span{width:70px;flex:none}.rec-page{padding:12px}.rec-prev{padding:8px}}
.rec-note{font-size:12px;color:#8a3b00}.rec-x{margin-left:auto;background:none;border:0;font-size:24px;cursor:pointer;color:#0b5d46}`;
async function logHistory(clients,from,subject){const u=await sb.auth.getUser();for(const c of clients){const r=await sb.from('cliente_cronistoria').insert([{cliente_id:c.id,tipo:'nota',testo:'Email inviata da '+from+': '+subject,autore:u.data?.user?.email||null}]);if(r.error)throw r.error;}}
async function open({clientIds=[],propertyIds=[],isCurrent=()=>true,modelId=null,subject='',testRecipient=false,existing=null,uploadedFile=null,fromClientCard=false}={}){
 const principal=window.RighettoGatedPrincipal;
 const active=()=>isCurrent()&&(!fromClientCard||(!!principal&&window.RighettoGatedPrincipal===principal));
 if(!active())return false;
 const previous=document.querySelector('.rec-ov');if(previous?.dataset.sending==='true')return false;
 previous?.remove();
 const mods=await loadModels();
 const u=await sb.auth.getUser();const uid=u.data?.user?.id;
 if(!active()||(fromClientCard&&(u.error||uid!==principal||!BY_USER[uid])))throw Error('Mittente o sessione non verificati. Nessun invio.');
 let clients=[];if(clientIds.length){const r=await sb.from('clienti').select('id,nome,nome_proprio,cognome,email,telefono').in('id',clientIds);clients=r.data||[];}
 let props=[];if(propertyIds.length){const r=await sb.from('immobili').select('id,codice,titolo,comune').in('id',propertyIds);props=r.data||[];}
 if(!active())return false;
 if(fromClientCard&&(clientIds.length!==1||clients.length!==1||String(clients[0].id)!==String(clientIds[0])))throw Error('Scheda destinatario non verificata. Nessun invio.');
 const ov=document.createElement('div');ov.className='rec-ov';
 ov.innerHTML='<style>'+CSS+'</style><div class="rec-box"><div class="rec-side"><label>email mittente<select data-s></select></label><label>nome mittente<input data-n></label><label>lingua descrizione immobile<select data-l></select></label><label>modello email<select data-m></select></label><label>schedulazione invio<select data-sch><option value="immediato">immediato</option><option value="schedulato">schedulato</option></select></label><div data-schx hidden><label><input type="radio" name="rs" value="dm" style="width:auto"> domani mattina</label><label><input type="radio" name="rs" value="dp" style="width:auto"> domani pomeriggio</label><label><input type="radio" name="rs" value="lm" style="width:auto"> lunedi mattina</label><label><input type="radio" name="rs" value="c" style="width:auto"> personalizzata<input type="date" data-sd><input type="time" data-st></label><p class="rec-note">Invio programmato non ancora attivo.</p></div><button class="rec-btn" data-send>Invia eMail</button><p class="rec-note" data-note></p></div><div class="rec-main"><div class="rec-top"><b>selezione immobili:</b><input data-q placeholder="Inserisci il riferimento, l\'indirizzo o la descrizione dell\'immobile da ricercare"><span class="rec-badge" style="background:#0b8a2f" data-cnt>0</span><button type="button" data-clr title="Svuota selezione">🗑</button><span class="rec-badge" style="background:#c00" data-att>0</span><label title="Allegati" style="cursor:pointer">📎<input type="file" data-file hidden></label><button class="rec-x" data-x aria-label="Chiudi">×</button></div><div class="rec-res" data-res hidden></div><div class="rec-row"><span>destinatari:</span><input data-to></div><div class="rec-row"><span>oggetto:</span><input data-sub></div><div data-dz style="margin:6px 0;border:2px dashed #7aa;padding:26px 10px;text-align:center;cursor:pointer;background:#f4faf7;font-size:13px">Trascina qui un file (max 10 MB, uno per mail) oppure clicca per sceglierlo<br><button type="button" data-ex style="margin-top:6px;padding:4px 10px;cursor:pointer">Scegli tra gli allegati esistenti</button></div><div class="rec-prev"><div class="rec-page"><h2 style="font-family:Georgia,serif;color:#0b3d2e">Gruppo immobiliare Righetto</h2><p>Via Roma n.96 - Limena Pd 35010<br>Tel. 049 88 43 484<br>info@righettoimmobiliare.it<br>www.righettoimmobiliare.it</p><div class="rec-body" data-body></div><div data-cards></div></div></div></div></div>';
 document.body.append(ov);const $=q=>ov.querySelector(q);
 const sSel=$('[data-s]');for(const [a] of SENDERS)sSel.append(new Option(a,a));sSel.value=BY_USER[uid]||SENDERS[0][0];
 for(const [v,t] of LANGS)$('[data-l]').append(new Option(t,v));
 const mSel=$('[data-m]');for(const m of mods)mSel.append(new Option(m.nome,m.id));
 if(fromClientCard)mSel.prepend(new Option('Messaggio libero','__free__'));
 const def=mods.find(m=>/PROPOSTE ACQUISTO/i.test(m.nome));if(fromClientCard)mSel.value='__free__';else if(def)mSel.value=def.id;if(modelId&&mods.find(x=>x.id===modelId))mSel.value=modelId;
 const sel=new Map(props.map(p=>[String(p.id),p]));
 const setName=()=>{$('[data-n]').value=(SENDERS.find(x=>x[0]===sSel.value)||[])[1]||'';};setName();sSel.onchange=()=>{setName();draw();};
 $('[data-to]').value=clients.map(c=>(c.email?'"'+((window.clienteDisplayName?clienteDisplayName(c):c.nome)||'').replace(/"/g,'')+'" <'+c.email+'>':'')).filter(Boolean).join(', ');
 $('[data-sub]').value=subject||(sel.size?'Proposta immobili':'Comunicazione da Righetto Immobiliare');
 if(testRecipient)$('[data-to]').value=TEST_ONLY;
 if(fromClientCard){
  sSel.disabled=true;$('[data-n]').readOnly=true;$('[data-to]').readOnly=true;
  const action=$('[data-send]');action.textContent='Invia email';action.style.backgroundColor='#0b5d46';
  action.style.minHeight='32px';action.style.padding='6px 12px';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Invia email al cliente');
 }
 let freeText='';
 if(fromClientCard){$('[data-body]').contentEditable='plaintext-only';$('[data-body]').setAttribute('role','textbox');$('[data-body]').setAttribute('aria-label','Testo email');$('[data-body]').setAttribute('aria-multiline','true');$('[data-body]').style.minHeight='80px';}
 function draw(resetBody=false){const m=mods.find(x=>x.id===mSel.value);const c=clients[0]||{};let h=m?m.html:'';h=h.replace(/\[nome_cliente\]/g,esc(c.nome_proprio||'')).replace(/\[cognome_cliente\]/g,esc(c.cognome||'')).replace(/\[link_informativa_privacy\]/g,'<a href="https://righettoimmobiliare.it/privacy.html">informativa sulla privacy</a>').replace(/\[email_agenzia\]/g,'info@righettoimmobiliare.it').replace(/\[link_firma_privacy\]/g,'<i>[link firma consenso: percorso di firma non ancora attivo nel nuovo gestionale]</i>');if(!fromClientCard||resetBody===true){if(mSel.value==='__free__')$('[data-body]').textContent=freeText;else $('[data-body]').innerHTML=safeHtml(h);}
  $('[data-cards]').innerHTML=[...sel.values()].map(p=>'<p style="border-top:1px solid #ddd;padding-top:6px;text-align:left"><b>'+esc(p.codice||'')+'</b> '+esc(p.titolo||'')+' '+esc(p.comune||'')+'</p>').join('');
  $('[data-cnt]').textContent=sel.size;
  const rcp=recips();const why=[];
  if(!active())why.push('scheda o sessione cambiata');
  if(fromClientCard&&!($('[data-body]').textContent.trim()||sel.size||files.length))why.push('scrivi il messaggio o aggiungi un allegato');
  if(fromClientCard&&(!clientAddress(clients[0]?.email)||rcp.length!==1||rcp[0]!==clientAddress(clients[0]?.email)))why.push('la scheda non contiene un indirizzo email univoco');
  else if(!rcp.length)why.push('inserisci un destinatario');
  else if(testRecipient&&!rcp.every(a=>a===TEST_ONLY))why.push('email privacy: per ora solo prova verso '+TEST_ONLY+' (ai clienti serve ok di Gino per l\'attivazione)');
  else if(rcp.length>MAX_RCP)why.push('massimo '+MAX_RCP+' destinatari per invio (niente invii in blocco)');
  if(!$('[data-sub]').value.trim())why.push("scrivi l'oggetto");
  if($('[data-sch]').value!=='immediato')why.push('scegli invio "immediato" (programmato non ancora attivo)');
  if(attachmentIssue)why.push(attachmentIssue);
  const ok=!why.length;$('[data-send]').disabled=!ok||busy||sent;
  $('[data-note]').textContent=ok?(fromClientCard?'Premendo Invia email il messaggio parte subito.':'Pronto. Premendo Invia eMail vedi un riepilogo e confermi; nessun invio automatico.'):'Per attivare Invia eMail: '+why.join('; ')+'.';}
 const clientAddress=v=>{const s=String(v||'').trim().toLowerCase();return /^[^\s<>,;"@]+@[^\s<>,;"@]+\.[^\s<>,;"@]+$/.test(s)?s:null;};
 function recips(){return ($('[data-to]').value.match(/[^\s<>,;"]+@[^\s<>,;"]+/g)||[]).map(x=>x.toLowerCase());}
 $('[data-body]').addEventListener('input',()=>{if(mSel.value==='__free__')freeText=$('[data-body]').innerText;drawEligibility();});
 function drawEligibility(){
  if(!fromClientCard)return;
  $('[data-send]').disabled=!active()||!clientAddress(clients[0]?.email)||!$('[data-sub]').value.trim()||$('[data-sch]').value!=='immediato'||!!attachmentIssue||busy||sent||!($('[data-body]').textContent.trim()||sel.size||files.length);
 }
 mSel.onchange=()=>draw(true);$('[data-to]').oninput=draw;$('[data-sub]').oninput=draw;$('[data-sch]').onchange=()=>{$('[data-schx]').hidden=$('[data-sch]').value!=='schedulato';draw();};
 $('[data-x]').onclick=()=>{if(!busy)ov.remove();};$('[data-clr]').onclick=()=>{sel.clear();draw();};
 const files=[];const MAXB=10*1024*1024;
 let existingRef=null,attachmentIssue='',attachmentEpoch=0,attachmentLoading=false;
 function attachmentStart(message,loading=false){attachmentLoading=loading;attachmentIssue=message;const epoch=++attachmentEpoch;draw();return epoch;}
 function attachmentError(epoch,message){if(epoch!==attachmentEpoch||!ov.isConnected)return;attachmentLoading=false;attachmentIssue=message;draw();}
 function addFiles(list,ref){const f=[...list][0];if(!f||busy||sent)return;const epoch=++attachmentEpoch;const n=$('[data-note]');if(f.size>MAXB||!f.size){attachmentError(epoch,f.size?'file troppo grande (massimo 10 MB), scegli un altro file':'file vuoto, scegli un altro file');return;}attachmentLoading=false;attachmentIssue='';existingRef=ref||null;stored=null;files.length=0;files.push(f);$('[data-att]').textContent=1;$('[data-att]').title=f.name;let fn=$('[data-fn]');if(!fn){fn=document.createElement('span');fn.dataset.fn='';fn.style.cssText='font-size:12px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';$('[data-att]').after(fn);}fn.textContent=f.name+' ('+Math.ceil(f.size/1024)+' KB)';draw();if([...list].length>1)n.textContent='Un solo file per mail: preso '+f.name+'. Per gli altri file invia una mail per file.';}
 $('[data-dz]').onclick=e=>{if(e.target.closest('[data-ex]'))return;$('[data-file]').click();};
 $('[data-ex]').onclick=async e=>{e.stopPropagation();if(busy||sent)return;const previous=attachmentIssue;const pickerAlreadyLoading=attachmentLoading;const epoch=attachmentStart('scegli o chiudi la selezione degli allegati');try{if(!window.RighettoExistingDocs)throw Error('modulo allegati non caricato');const r=await RighettoExistingDocs.pick({clientIds:clients.map(c=>c.id),propertyIds:[...sel.keys()]});if(epoch!==attachmentEpoch||!ov.isConnected)return;if(r){if(!r.file||!r.ref)throw Error('allegato non disponibile');addFiles([r.file],r.ref);}else{attachmentIssue=pickerAlreadyLoading?'allegato precedente non caricato, scegli un file':previous;draw();}}catch(e){attachmentError(epoch,'allegato non caricato ('+(e.message||e)+'), scegli un file');}};
 async function loadExisting(ref){const epoch=attachmentStart('caricamento dell’allegato in corso, attendi',true);try{if(!window.RighettoExistingDocs)throw Error('modulo allegati non caricato');const r=await RighettoExistingDocs.fetchOne(ref);if(epoch!==attachmentEpoch||!ov.isConnected)return;if(!r?.file||!r.ref)throw Error('allegato non disponibile');addFiles([r.file],r.ref);}catch(e){attachmentError(epoch,'allegato non caricato ('+(e.message||e)+'), scegli un file');}}
 $('[data-file]').onchange=e=>{addFiles(e.target.files);e.target.value='';};
 const dz=$('.rec-main');dz.addEventListener('dragover',e=>{e.preventDefault();dz.style.outline='3px dashed #0b8a2f';});dz.addEventListener('dragleave',()=>{dz.style.outline='';});dz.addEventListener('drop',e=>{e.preventDefault();dz.style.outline='';if(e.dataTransfer?.files?.length)addFiles(e.dataTransfer.files);});
 const b64=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>ko(r.error);r.readAsDataURL(f);});
 let stored=null;
 async function storeFile(){if(!files.length)return null;if(existingRef)return existingRef;if(stored)return stored;const f=files[0];const safe=f.name.replace(/[^A-Za-z0-9._-]+/g,'_').slice(-120)||'allegato';const d=new Date();const path='email-allegati/'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+'/'+(crypto.randomUUID?crypto.randomUUID():String(Date.now()))+'-'+safe;const up=await sb.storage.from('documenti').upload(path,f,{contentType:f.type||'application/octet-stream',upsert:false});if(up.error)throw up.error;stored={path,nome:f.name,dimensione:f.size,tipo:(f.name.split('.').pop()||'FILE').toUpperCase()};return stored;}
 const marker=a=>a?'\n\n\u{1F4CE} Allegato: '+a.nome+' \u27E6'+a.path+'\u27E7':'';
 const docEntry=a=>({url:SUPABASE_URL+'/storage/v1/object/authenticated/documenti/'+a.path.split('/').map(encodeURIComponent).join('/'),nome:a.nome,tipo:a.tipo,dimensione:a.dimensione,privato:true,origine:'allegato email inviata',collegato_il:new Date().toISOString()});
 async function linkDocs(a,c){const msgs=[];if(!a)return msgs;if(a.existing){msgs.push('file esistente, nessuna copia');return msgs;}const e=docEntry(a);if(c){try{if(fromClientCard)await RighettoExistingDocs.linkClientDocument(c.id,e);else{const r=await sb.from('clienti').select('documenti_cliente').eq('id',c.id).single();const cur=Array.isArray(r.data?.documenti_cliente)?r.data.documenti_cliente:[];if(!cur.some(x=>x&&x.url===e.url)){const u=await sb.from('clienti').update({documenti_cliente:[...cur,e]}).eq('id',c.id);if(u.error)throw u.error;}}msgs.push('file negli allegati del cliente');}catch(x){msgs.push('file NON collegato al cliente: '+(x.message||x));}}
  if(!fromClientCard)for(const p of sel.values()){try{const r=await sb.from('immobili').select('documenti').eq('id',p.id).single();const cur=Array.isArray(r.data?.documenti)?r.data.documenti:[];if(!cur.some(x=>x&&x.url===e.url)){const u=await sb.from('immobili').update({documenti:[...cur,e]}).eq('id',p.id);if(u.error)throw u.error;}msgs.push('file negli allegati di '+(p.codice||'immobile'));}catch(x){msgs.push('file NON collegato a '+(p.codice||'immobile')+': '+(x.message||x));}}return msgs;}
 let tm;$('[data-q]').oninput=e=>{clearTimeout(tm);const t=e.target.value.trim().replace(/[%,()]/g,' ');const res=$('[data-res]');if(t.length<2){res.hidden=true;return;}tm=setTimeout(async()=>{const r=await sb.from('immobili').select('id,codice,titolo,comune').eq('attivo',true).or('codice.ilike.%'+t+'%,titolo.ilike.%'+t+'%,comune.ilike.%'+t+'%').limit(10);res.hidden=false;res.innerHTML='';for(const p of r.data||[]){const d=document.createElement('div');d.textContent=[p.codice,p.titolo,p.comune].filter(Boolean).join(' · ');d.onclick=()=>{sel.set(String(p.id),p);res.hidden=true;draw();};res.append(d);}},300);};
 function personalize(h,name){return h;}
 function confirmBox(rcp){return new Promise(res=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000a;z-index:19500;display:flex;align-items:center;justify-content:center';d.innerHTML='<div style="background:#fff;max-width:480px;padding:20px;border:2px solid #0b5d46;font:14px Arial"><h3 style="margin:0 0 10px;color:#0b5d46">Conferma invio email</h3><p><b>Da:</b> '+esc($('[data-n]').value)+' &lt;'+esc(sSel.value)+'&gt;<br><b>A:</b> '+rcp.map(esc).join(', ')+'<br><b>Oggetto:</b> '+esc($('[data-sub]').value)+'<br><b>Immobili:</b> '+sel.size+'</p><p style="font-size:12px;color:#555">La mail parte subito. Ogni invio riuscito viene registrato nello storico del cliente.</p><button data-n1 style="padding:9px 14px">Annulla</button> <button data-y1 style="padding:9px 14px;background:#0b5d46;color:#fff;border:0">Conferma e invia</button></div>';document.body.append(d);d.querySelector('[data-n1]').onclick=()=>{d.remove();res(false);};d.querySelector('[data-y1]').onclick=()=>{d.remove();res(true);};});}
 async function regAgenda(addr,c,me,att,sentAt){const t=sentAt?new Date(sentAt):new Date();t.setSeconds(0,0);const end=new Date(t.getTime()+300000);const ag=/linda/i.test(sSel.value)||/linda/i.test(me||'')&&!/gino/i.test(sSel.value)?'Linda':'Gino';const pids=[...sel.keys()];const bodyTxt=($('[data-body]').innerText||'').trim().slice(0,4000);const rows=(pids.length?pids:[null]).map(pid=>({type_id:'gi-2',title:'email',agents:[ag],starts_at:t.toISOString(),ends_at:end.toISOString(),timezone:'Europe/Rome',source:'sito-righetto',client_id:c?c.id:null,property_id:pid,notes_internal:'Email inviata a '+addr+' - '+$('[data-sub]').value+(bodyTxt?'\n\n'+bodyTxt:'')+marker(att),notes_public:'',done:false,source_payload:{registered_at_send:true,channel:'email',recipient:addr,sender:sSel.value,attachments:att?[{nome:att.nome,path:att.path,bucket:'documenti'}]:[]}}));const r=await sb.from('agenda_events').insert(rows).select('id');if(r.error)throw r.error;return r.data.length;}
 async function findClient(addr){const known=clients.find(c=>(c.email||'').toLowerCase()===addr);if(known)return known;const r=await sb.from('clienti').select('id,nome,nome_proprio,cognome,email').ilike('email',addr).limit(2);return (r.data&&r.data.length===1)?r.data[0]:null;}
 let busy=false,sent=false;
 $('[data-send]').onclick=async()=>{if(busy||sent||attachmentIssue||!ov.isConnected)return;const epoch=attachmentEpoch;const b=$('[data-send]');const to=[...new Set(recips())];if(!to.length||to.length>MAX_RCP||(testRecipient&&!to.every(a=>a===TEST_ONLY))||!$('[data-sub]').value.trim())return;
  if((!fromClientCard&&!(await confirmBox(to)))||busy||sent||attachmentIssue||epoch!==attachmentEpoch||!ov.isConnected||!active()||b.disabled)return;
 if(fromClientCard){await sendExactClient(to);return;}
 busy=true;b.disabled=true;const note=$('[data-note]');const out=[];
  let fileB64=null;try{if(files.length)fileB64=await b64(files[0]);}catch(e){busy=false;attachmentError(epoch,'file non leggibile ('+(e.message||e)+'), scegli un altro file');return;}
  try{const tok=(await sb.auth.getSession()).data.session.access_token;const u=await sb.auth.getUser();const me=u.data?.user?.email||null;
   for(const addr of to){note.textContent='Invio a '+addr+'...';const c=await findClient(addr);let h='<div>'+$('[data-body]').innerHTML+$('[data-cards]').innerHTML+'</div>';
    if(c){const nm=window.clienteDisplayName?clienteDisplayName(c):(c.nome||'');h=h.replace(/\[nome_cliente\]/g,esc(c.nome_proprio||'')).replace(/\[cognome_cliente\]/g,esc(c.cognome||''));}
    let st='errore';try{const r=await fetch(SUPABASE_URL+'/functions/v1/send-email',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({action:'send_single',to_email:addr,subject:$('[data-sub]').value,html_body:h,sender_email:sSel.value,sender_name:$('[data-n]').value,reply_to:sSel.value,...(fileB64?{attachments:[{filename:files[0].name,content:fileB64,type:files[0].type||'application/octet-stream'}]}:{})})});const j=await r.json();st=j.status==='sent'?'inviata':(j.status||'errore')+(j.error?': '+j.error:j.reason?': '+j.reason:'');}catch(e){st='errore: '+(e.message||e);}
    let log='';let agl='';let att=null,fl='';if(st==='inviata'){try{att=await storeFile();}catch(e){fl=' (file inviato ma NON salvato negli allegati: '+(e.message||e)+')';}try{const n=await regAgenda(addr,c,me,att);agl=' (registrata in agenda'+(sel.size?' e negli immobili':'')+')';}catch(e){agl=' (inviata ma NON registrata in agenda: '+(e.message||e)+')';}if(c){try{const r=await sb.from('cliente_cronistoria').insert([{cliente_id:c.id,tipo:'nota',testo:'Email inviata da '+sSel.value+' a '+addr+': '+$('[data-sub]').value+(sel.size?' ('+[...sel.values()].map(p=>p.codice).filter(Boolean).join(', ')+')':'')+marker(att),autore:me}]);log=r.error?' (inviata ma NON registrata nello storico: '+r.error.message+')':' (registrata nello storico)';}catch(e){log=' (inviata ma NON registrata nello storico)';}}else log=' (nessuna scheda cliente con questa email: registrata solo in agenda/immobile)';}
    let dl='';if(att){const m=await linkDocs(att,c);dl=' ('+m.join('; ')+')';}out.push(addr+': '+st+(files.length?' con allegato '+files[0].name:'')+log+agl+fl+dl);}
   sent=out.every(x=>/: inviata/.test(x));note.innerHTML=out.map(esc).join('<br>');if(!sent){busy=false;b.disabled=false;}
  }catch(e){note.textContent='Errore: '+(e.message||e);busy=false;b.disabled=false;}};
 async function sendExactClient(to){
  const c=clients[0],addr=clientAddress(c.email),note=$('[data-note]');
  if(!active()||to.length!==1||addr!==to[0]||sSel.value!==BY_USER[principal]||$('[data-sch]').value!=='immediato')return;
  const subject=$('[data-sub]').value.trim(),sender=sSel.value;
  if(!subject||!($('[data-body]').textContent.trim()||sel.size||files.length))return;
  const chosenFile=files[0];
  const html='<div>'+(mSel.value==='__free__'?esc($('[data-body]').innerText).replace(/\n/g,'<br>'):safeHtml($('[data-body]').innerHTML))+$('[data-cards]').innerHTML+'</div>';
  const controls=[...ov.querySelectorAll('button,input,select,textarea')].map(el=>[el,el.disabled]);
  const body=$('[data-body]'),editable=body.contentEditable;
  busy=true;ov.dataset.sending='true';controls.forEach(([el])=>el.disabled=true);body.contentEditable='false';note.textContent='Verifica destinatario e sessione…';
  let attempted=false,acknowledged=false;
  try{
   const q=await sb.from('clienti').select('id,email').eq('id',c.id).maybeSingle();
   const attachment=chosenFile?await b64(chosenFile):null;
   const account=await sb.auth.getUser();
   const session=await sb.auth.getSession();
   if(!active()||!ov.isConnected||account.error||account.data?.user?.id!==principal||session.error||session.data?.session?.user?.id!==principal||!session.data.session.access_token||q.error||String(q.data?.id)!==String(c.id)||clientAddress(q.data?.email)!==addr)throw Error('Destinatario o sessione cambiati. Riapri la scheda; non è partito nulla.');
   attempted=true;note.textContent='Invio in corso…';
   const response=await fetch(SUPABASE_URL+'/functions/v1/send-email',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.data.session.access_token},body:JSON.stringify({action:'send_single',to_email:addr,subject,html_body:html,sender_email:sender,sender_name:$('[data-n]').value,reply_to:sender,...(attachment?{attachments:[{filename:chosenFile.name,content:attachment,type:chosenFile.type||'application/octet-stream'}]}:{})})});
   const result=await response.json();
   if(result.status==='skipped'||result.status==='rate_limited'){attempted=false;throw Error('Il servizio non ha inviato l’email: '+(result.reason||result.status));}
   if(!response.ok||result.status!=='sent'||result.to?.toLowerCase()!==addr)throw Error('Esito del servizio non verificato.');
   acknowledged=true;sent=true;const sentAt=new Date(),problems=[];let att=null;
   try{att=await storeFile();}catch{problems.push('allegato non archiviato');}
   try{await regAgenda(addr,c,account.data.user.email,att,sentAt);}catch{problems.push('Agenda non verificata');}
   try{const log=await sb.from('cliente_cronistoria').insert([{cliente_id:c.id,tipo:'nota',testo:'Email inviata da '+sender+' a '+addr+': '+subject+marker(att),autore:account.data.user.email}]);if(log.error)throw log.error;}catch{problems.push('cronistoria non verificata');}
   if(att)try{const detail=await linkDocs(att,c);if(detail.some(s=>/non |errore/i.test(s)))problems.push('allegato non collegato ovunque');}catch{problems.push('collegamento allegato non verificato');}
   note.textContent=problems.length?'Email inviata. Non reinviare. Da controllare: '+problems.join(', ')+'.':'Email inviata e registrata in Agenda e cronistoria.';
  }catch(e){
   if(attempted){sent=true;note.textContent=acknowledged?'Email inviata; registrazione da verificare. Non reinviare.':'Esito invio non confermato. Controlla la Posta inviata prima di ripetere.';}
   else note.textContent=e.message;
  }finally{
   busy=false;delete ov.dataset.sending;
   controls.forEach(([el,disabled])=>el.disabled=disabled);body.contentEditable=editable;
   if(sent)ov.querySelector('[data-send]').disabled=true;
  }
 }
 if(fromClientCard)draw(true);
 if(existing)void loadExisting(existing);else{draw();if(uploadedFile)addFiles([uploadedFile]);}
 return true;
}
window.RighettoEmailComposer=Object.freeze({open});
})();
