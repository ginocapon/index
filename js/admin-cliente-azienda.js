/* Azienda del cliente: seconda linguetta "AZIENDA +" accanto al nome nella scheda cliente.
   L'azienda e una scheda cliente a se (stessi incroci); la tabella cliente_azienda collega persona e azienda.
   Nessun dato inventato: si salva solo cio che Gino scrive nel modulo. */
(function(){'use strict';
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const FORME=['','Ditta individuale','Società di persone (snc, sas)','Società di capitali (srl, spa)','Società cooperativa / consorzio','Associazione / fondazione','Trust / società fiduciaria','Altro'];
async function links(id){
 const a=await sb.from('cliente_azienda').select('persona_id,azienda_id,ruolo,forma_giuridica').eq('persona_id',id);
 const b=await sb.from('cliente_azienda').select('persona_id,azienda_id,ruolo,forma_giuridica').eq('azienda_id',id);
 if(a.error||b.error){const e=a.error||b.error;return {error:e.message||String(e),aziende:[],persone:[]};}
 return {aziende:a.data||[],persone:b.data||[]};
}
async function cliente(id){const r=await sb.from('clienti').select('*').eq('id',id).maybeSingle();return r.data||null;}
async function related(id){
 const L=await links(id);if(L.error)return L;
 const az=[];for(const l of L.aziende){const c=await cliente(l.azienda_id);if(c)az.push({link:l,c});}
 const pe=[];for(const l of L.persone){const c=await cliente(l.persona_id);if(c)pe.push({link:l,c});}
 return {aziende:az,persone:pe};
}
function field(n,l,w,v){return '<label style="display:block;margin:6px 0"><span style="display:inline-block;min-width:150px">'+esc(l)+'</span><input data-f="'+n+'" value="'+esc(v||'')+'" style="width:'+(w||260)+'px;padding:5px"></label>';}
function dialog(persona){
 const m=document.createElement('div');m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100001;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px';
 m.innerHTML='<div style="background:#fff;border-radius:6px;max-width:720px;width:100%;padding:16px;font:14px Arial"><div style="display:flex;justify-content:space-between"><b style="font-size:16px;color:#0b5d46">Nuova azienda di '+esc(window.clienteDisplayName?clienteDisplayName(persona):persona.nome)+'</b><button data-x style="font-size:18px">✕</button></div>'
 +'<p style="font-size:12px;color:#555">Si crea una scheda cliente per l\'azienda (con i suoi indirizzi, mail e PEC distinti da quelli della persona) e la si collega a questa persona. Compila solo i dati che hai.</p>'
 +field('ragione_sociale','Denominazione *',360)+'<label style="display:block;margin:6px 0"><span style="display:inline-block;min-width:150px">Forma giuridica</span><select data-f="forma" style="padding:5px">'+FORME.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label>'
 +field('partita_iva','Partita IVA / CF azienda',200)+field('indirizzo_cliente','Sede (via e civico)',360)+field('cap','CAP',80)+field('comune','Comune',200)+field('provincia','Prov.',60)
 +field('email','Mail azienda',300)+field('pec','PEC',300)+field('telefono','Telefono azienda',200)+field('sdi','Codice SDI',120)
 +'<label style="display:block;margin:6px 0"><span style="display:inline-block;min-width:150px">Ruolo della persona</span><select data-f="ruolo" style="padding:5px"><option>Legale rappresentante</option><option>Procuratore</option><option>Socio</option><option>Altro</option></select></label>'
 +'<div style="margin-top:12px"><button data-save style="background:#0b5d46;color:#fff;border:0;padding:8px 16px;border-radius:4px">Crea azienda</button> <span data-msg style="font-size:12px;color:#a00"></span></div></div>';
 document.body.appendChild(m);
 m.addEventListener('click',async ev=>{const b=ev.target;if(b===m||b.dataset.x!==undefined){m.remove();return;}
  if(b.dataset.save===undefined)return;const g=n=>(m.querySelector('[data-f="'+n+'"]').value||'').trim();const msg=m.querySelector('[data-msg]');
  if(!g('ragione_sociale')){msg.textContent='Serve la denominazione.';return;}
  b.disabled=true;msg.textContent='';
  try{
   const row={nome:g('ragione_sociale'),ragione_sociale:g('ragione_sociale'),partita_iva:g('partita_iva')||null,indirizzo_cliente:g('indirizzo_cliente')||null,cap:g('cap')||null,comune:g('comune')||null,provincia:g('provincia')||null,email:g('email')||null,pec:g('pec')||null,telefono:g('telefono')||null,sdi:g('sdi')||null,fonte:'manuale',tipo_cliente:'azienda'};
   const ins=await sb.from('clienti').insert([row]).select('id').maybeSingle();
   if(ins.error||!ins.data)throw Error(ins.error?ins.error.message:'Inserimento non riuscito');
   const lk=await sb.from('cliente_azienda').insert([{persona_id:persona.id,azienda_id:ins.data.id,ruolo:g('ruolo'),forma_giuridica:g('forma')}]);
   if(lk.error)throw Error('Azienda creata ma collegamento non riuscito: '+lk.error.message);
   m.remove();if(window.RighettoCliente)RighettoCliente.open(ins.data.id);
  }catch(e){msg.textContent='Errore: '+(e.message||e);b.disabled=false;}
 });
}
async function mount(box,c){
 try{
  const sub=box.querySelector('.rcs-top .rcs-sub');if(!sub||box.querySelector('[data-azienda-tab]'))return;
  const host=document.createElement('span');host.dataset.aziendaTab='';host.style.cssText='display:inline-flex;gap:6px;margin-left:10px;vertical-align:middle';
  sub.appendChild(host);
  const R=await related(c.id);
  if(!box.isConnected)return;
  const btn=(t,fn,strong)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='border:1px solid #0b5d46;background:'+(strong?'#0b5d46':'#e6f2ec')+';color:'+(strong?'#fff':'#0b5d46')+';padding:3px 10px;border-radius:3px;cursor:pointer;font-weight:700';b.onclick=fn;host.appendChild(b);};
  if(R.error){btn('AZIENDA +',()=>alert('Funzione non ancora attiva: serve prima creare la tabella di collegamento (richiede l\'ok di Gino).'));return;}
  for(const x of R.aziende)btn('AZIENDA: '+(x.c.ragione_sociale||x.c.nome),()=>RighettoCliente.open(x.c.id),true);
  for(const x of R.persone)btn('PERSONA: '+(window.clienteDisplayName?clienteDisplayName(x.c):x.c.nome)+(x.link.ruolo?' ('+x.link.ruolo+')':''),()=>RighettoCliente.open(x.c.id),true);
  if(!R.persone.length)btn('AZIENDA +',()=>dialog(c));
 }catch(e){console.warn('azienda',e);}
}
window.RighettoClienteAzienda=Object.freeze({mount,related});
})();
