/* Composer email interno, stessi campi del vecchio gestionale, in verde.
   Invio reale: solo se l'unico destinatario e' gino@righettoimmobiliare.it (prova). Ai clienti resta bloccato
   finche' Gino non da' ok scritto. Nessuna scrittura nello storico se l'invio non e' avvenuto. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEST_ONLY='gino@righettoimmobiliare.it';
const ALLOW_CLIENTS=false; /* resta false finche' Gino non da' ok scritto all'invio ai clienti */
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
.rec-prev{border:1px solid #bcd;background:#eee;padding:16px;overflow:auto;max-height:480px}.rec-page{background:#fff;max-width:570px;margin:0 auto;padding:20px;text-align:center}.rec-page .rec-body{text-align:left;border:1px dotted #555;padding:6px;margin-top:14px}
.rec-btn{background:#0b5d46;color:#fff;border:0;padding:10px 14px;cursor:pointer;width:100%}.rec-btn:disabled{background:#8aa89b;cursor:not-allowed}
.rec-badge{display:inline-block;min-width:20px;text-align:center;border-radius:10px;color:#fff;padding:2px 6px;font-size:12px}.rec-res{border:1px solid #7fae9a;background:#fff;max-height:140px;overflow:auto}.rec-res div{padding:5px 8px;cursor:pointer}.rec-res div:hover{background:#e3f1ea}
.rec-note{font-size:12px;color:#8a3b00}.rec-x{margin-left:auto;background:none;border:0;font-size:24px;cursor:pointer;color:#0b5d46}`;
async function logHistory(clients,from,subject){const u=await sb.auth.getUser();for(const c of clients){const r=await sb.from('cliente_cronistoria').insert([{cliente_id:c.id,tipo:'nota',testo:'Email inviata da '+from+': '+subject,autore:u.data?.user?.email||null}]);if(r.error)throw r.error;}}
async function open({clientIds=[],propertyIds=[],isCurrent=()=>true,modelId=null,subject='',testRecipient=false}={}){
 document.querySelector('.rec-ov')?.remove();
 const mods=await loadModels();
 const u=await sb.auth.getUser();const uid=u.data?.user?.id;
 let clients=[];if(clientIds.length){const r=await sb.from('clienti').select('id,nome,nome_proprio,cognome,email,telefono').in('id',clientIds);clients=r.data||[];}
 let props=[];if(propertyIds.length){const r=await sb.from('immobili').select('id,codice,titolo,comune').in('id',propertyIds);props=r.data||[];}
 const ov=document.createElement('div');ov.className='rec-ov';
 ov.innerHTML='<style>'+CSS+'</style><div class="rec-box"><div class="rec-side"><label>email mittente<select data-s></select></label><label>nome mittente<input data-n></label><label>lingua descrizione immobile<select data-l></select></label><label>modello email<select data-m></select></label><label>schedulazione invio<select data-sch><option value="immediato">immediato</option><option value="schedulato">schedulato</option></select></label><div data-schx hidden><label><input type="radio" name="rs" value="dm" style="width:auto"> domani mattina</label><label><input type="radio" name="rs" value="dp" style="width:auto"> domani pomeriggio</label><label><input type="radio" name="rs" value="lm" style="width:auto"> lunedi mattina</label><label><input type="radio" name="rs" value="c" style="width:auto"> personalizzata<input type="date" data-sd><input type="time" data-st></label><p class="rec-note">Invio programmato non ancora attivo.</p></div><button class="rec-btn" data-send>Invia eMail</button><p class="rec-note" data-note></p></div><div class="rec-main"><div class="rec-top"><b>selezione immobili:</b><input data-q placeholder="Inserisci il riferimento, l\'indirizzo o la descrizione dell\'immobile da ricercare"><span class="rec-badge" style="background:#0b8a2f" data-cnt>0</span><button type="button" data-clr title="Svuota selezione">🗑</button><span class="rec-badge" style="background:#c00" data-att>0</span><label title="Allegati" style="cursor:pointer">📎<input type="file" multiple data-file hidden></label><button class="rec-x" data-x aria-label="Chiudi">×</button></div><div class="rec-res" data-res hidden></div><div class="rec-row"><span>destinatari:</span><input data-to></div><div class="rec-row"><span>oggetto:</span><input data-sub></div><div class="rec-prev"><div class="rec-page"><h2 style="font-family:Georgia,serif;color:#0b3d2e">Gruppo immobiliare Righetto</h2><p>Via Roma n.96 - Limena Pd 35010<br>Tel. 049 88 43 484<br>info@righettoimmobiliare.it<br>www.righettoimmobiliare.it</p><div class="rec-body" data-body></div><div data-cards></div></div></div></div></div>';
 document.body.append(ov);const $=q=>ov.querySelector(q);
 const sSel=$('[data-s]');for(const [a] of SENDERS)sSel.append(new Option(a,a));sSel.value=BY_USER[uid]||SENDERS[0][0];
 for(const [v,t] of LANGS)$('[data-l]').append(new Option(t,v));
 const mSel=$('[data-m]');for(const m of mods)mSel.append(new Option(m.nome,m.id));
 const def=mods.find(m=>/PROPOSTE ACQUISTO/i.test(m.nome));if(def)mSel.value=def.id;if(modelId&&mods.find(x=>x.id===modelId))mSel.value=modelId;
 const sel=new Map(props.map(p=>[String(p.id),p]));
 const setName=()=>{$('[data-n]').value=(SENDERS.find(x=>x[0]===sSel.value)||[])[1]||'';};setName();sSel.onchange=()=>{setName();draw();};
 $('[data-to]').value=clients.map(c=>(c.email?'"'+((window.clienteDisplayName?clienteDisplayName(c):c.nome)||'').replace(/"/g,'')+'" <'+c.email+'>':'')).filter(Boolean).join(', ');
 $('[data-sub]').value=subject||(sel.size?'Proposta immobili':'Comunicazione da Righetto Immobiliare');
 if(testRecipient)$('[data-to]').value=TEST_ONLY;
 function draw(){const m=mods.find(x=>x.id===mSel.value);const c=clients[0]||{};let h=m?m.html:'';h=h.replace(/\[nome_cliente\]/g,esc(c.nome_proprio||'')).replace(/\[cognome_cliente\]/g,esc(c.cognome||'')).replace(/\[link_informativa_privacy\]/g,'<a href="https://righettoimmobiliare.it/privacy.html">informativa sulla privacy</a>').replace(/\[email_agenzia\]/g,'info@righettoimmobiliare.it').replace(/\[link_firma_privacy\]/g,'<i>[link firma consenso: percorso di firma non ancora attivo nel nuovo gestionale]</i>');$('[data-body]').innerHTML=safeHtml(h);
  $('[data-cards]').innerHTML=[...sel.values()].map(p=>'<p style="border-top:1px solid #ddd;padding-top:6px;text-align:left"><b>'+esc(p.codice||'')+'</b> '+esc(p.titolo||'')+' '+esc(p.comune||'')+'</p>').join('');
  $('[data-cnt]').textContent=sel.size;
  const rcp=recips();const why=[];
  if(!rcp.length)why.push('inserisci un destinatario');
  else if(!rcp.every(a=>a===TEST_ONLY))why.push('INVIO AI CLIENTI BLOCCATO (serve ok scritto di Gino). Per fare una prova scrivi come unico destinatario '+TEST_ONLY);
  if(!$('[data-sub]').value.trim())why.push("scrivi l'oggetto");
  if(files.length)why.push('togli gli allegati (invio con allegati non ancora attivo)');
  if($('[data-sch]').value!=='immediato')why.push('scegli invio "immediato" (programmato non ancora attivo)');
  const ok=!why.length;$('[data-send]').disabled=!ok;
  $('[data-note]').textContent=ok?'Pronto: la prova parte solo verso '+TEST_ONLY+', nessun cliente la riceve.':'Per attivare Invia eMail: '+why.join('; ')+'.';}
 function recips(){return ($('[data-to]').value.match(/[^\s<>,;"]+@[^\s<>,;"]+/g)||[]).map(x=>x.toLowerCase());}
 mSel.onchange=draw;$('[data-to]').oninput=draw;$('[data-sub]').oninput=draw;$('[data-sch]').onchange=()=>{$('[data-schx]').hidden=$('[data-sch]').value!=='schedulato';draw();};
 $('[data-x]').onclick=()=>ov.remove();$('[data-clr]').onclick=()=>{sel.clear();draw();};
 const files=[];$('[data-file]').onchange=e=>{files.push(...e.target.files);e.target.value='';$('[data-att]').textContent=files.length;draw();};
 let tm;$('[data-q]').oninput=e=>{clearTimeout(tm);const t=e.target.value.trim().replace(/[%,()]/g,' ');const res=$('[data-res]');if(t.length<2){res.hidden=true;return;}tm=setTimeout(async()=>{const r=await sb.from('immobili').select('id,codice,titolo,comune').eq('attivo',true).or('codice.ilike.%'+t+'%,titolo.ilike.%'+t+'%,comune.ilike.%'+t+'%').limit(10);res.hidden=false;res.innerHTML='';for(const p of r.data||[]){const d=document.createElement('div');d.textContent=[p.codice,p.titolo,p.comune].filter(Boolean).join(' · ');d.onclick=()=>{sel.set(String(p.id),p);res.hidden=true;draw();};res.append(d);}},300);};
 $('[data-send]').onclick=async()=>{const b=$('[data-send]');b.disabled=true;try{const to=recips();if(!(to.length&&to.every(a=>a===TEST_ONLY)))throw Error('Invio ai clienti non attivo.');
  const tok=(await sb.auth.getSession()).data.session.access_token;const html='<div>'+$('[data-body]').innerHTML+$('[data-cards]').innerHTML+'</div>';
  const r=await fetch(SUPABASE_URL+'/functions/v1/send-email',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({action:'send_test',to_email:TEST_ONLY,subject:$('[data-sub]').value,html_body:html,sender_email:sSel.value,sender_name:$('[data-n]').value,reply_to:sSel.value})});const j=await r.json();if(j.status!=='sent')throw Error(j.error||'Invio non riuscito');
  if(ALLOW_CLIENTS)await logHistory(clients,sSel.value,$('[data-sub]').value);
  $('[data-note]').textContent='Prova inviata a '+TEST_ONLY+'.';}catch(e){$('[data-note]').textContent='Errore: '+(e.message||e);b.disabled=false;}};
 draw();
}
window.RighettoEmailComposer=Object.freeze({open});
})();
