/* Visure (ordinaria / storica, gratuite) via Idealista: coda nel gestionale.
   Flusso: 1) la richiesta nasce qui (stato in_coda); 2) Instinct apre Idealista e fa partire l'SMS (stato attesa_sms);
   3) qui compare una finestrella: Gino scrive il codice SMS; 4) Instinct cerca e scarica; 5) il PDF resta privato e in alto
   a destra compare l'avviso "Visura pronta". Nessun costo: se Idealista chiede crediti la richiesta va in errore.
   Nessun dato inventato. Il codice SMS e monouso e si azzera appena usato. */
(function(){'use strict';
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const T='visure_richieste';
const STATO={in_coda:'In coda',attesa_sms:'Serve il codice SMS',in_corso:'In corso',pronta:'Pronta',errore:'Errore',annullata:'Annullata'};
let seen=null,timer=null,smsOpen=false;
function toast(html,onclick){
 let host=document.getElementById('rv-toasts');
 if(!host){host=document.createElement('div');host.id='rv-toasts';host.style.cssText='position:fixed;top:12px;right:332px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;max-width:320px';document.body.appendChild(host);}
 const t=document.createElement('div');t.style.cssText='background:#0b5d46;color:#fff;border-radius:6px;padding:12px 14px;font:14px Arial;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:pointer';
 t.innerHTML=html+'<div style="font-size:11px;opacity:.8;margin-top:4px">Tocca per aprire · resta finche non lo chiudi</div>';
 t.onclick=()=>{t.remove();if(onclick)onclick();};host.appendChild(t);return t;
}
function label(r){
 const a=r.via?((r.toponimo||'Via')+' '+r.via+(r.civico?' '+r.civico:'')+(r.comune?', '+r.comune:'')):'';
 const c=(r.foglio||r.particella)?' fg '+(r.foglio||'-')+' part '+(r.particella||'-')+(r.subalterno?' sub '+r.subalterno:''):'';
 return (a+c).trim()||('richiesta '+String(r.id).slice(0,8));
}
async function list(limit){
 const r=await sb.from(T).select('*').order('creato_il',{ascending:false}).limit(limit||30);
 return {error:r.error,rows:r.data||[]};
}
async function request(o){
 const row={tipo:o.tipo==='storica'?'storica':'ordinaria',immobile_id:o.immobile_id||null,cliente_id:o.cliente_id||null,provincia:o.provincia||null,comune:o.comune||null,toponimo:o.toponimo||'Via',via:o.via||null,civico:o.civico||null,foglio:o.foglio||null,particella:o.particella||null,subalterno:o.subalterno||null,richiesta_da:o.richiesta_da||null};
 return sb.from(T).insert([row]).select('*').maybeSingle();
}
function field(n,l,w,v){return '<label style="display:block;margin:5px 0"><span style="display:inline-block;min-width:120px">'+esc(l)+'</span><input data-f="'+n+'" value="'+esc(v||'')+'" style="width:'+(w||220)+'px;padding:5px"></label>';}
function shell(title){
 const m=document.createElement('div');m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100001;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px';
 m.innerHTML='<div style="background:#fff;border-radius:6px;max-width:640px;width:100%;padding:16px;font:14px Arial"><div style="display:flex;justify-content:space-between"><b style="font-size:16px;color:#0b5d46">'+esc(title)+'</b><button data-x style="font-size:18px">✕</button></div><div data-body></div></div>';
 document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.dataset.x!==undefined){m.remove();if(m._onclose)m._onclose();}});return m;
}
function openRequest(pref){
 pref=pref||{};const m=shell('Nuova richiesta visura');
 m.querySelector('[data-body]').innerHTML='<p style="font-size:12px;color:#555">Gratuita (ordinaria o storica). Se hai foglio e particella inseriscili: la ricerca e piu precisa. Dopo l\'invio ti avviso quando serve il codice SMS.</p>'
 +'<label style="display:block;margin:5px 0"><span style="display:inline-block;min-width:120px">Tipo</span><select data-f="tipo" style="padding:5px"><option value="ordinaria">Visura ordinaria</option><option value="storica">Visura storica</option></select></label>'
 +field('provincia','Provincia (sigla)',60,pref.provincia||'PD')+field('comune','Comune',200,pref.comune)+field('toponimo','Toponimo',100,pref.toponimo||'Via')+field('via','Nome della via',240,pref.via)+field('civico','Civico',70,pref.civico)
 +field('foglio','Foglio',70,pref.foglio)+field('particella','Particella',90,pref.particella)+field('subalterno','Subalterno',70,pref.subalterno)
 +'<div style="margin-top:12px"><button data-send style="background:#0b5d46;color:#fff;border:0;padding:8px 16px;border-radius:4px">Metti in coda</button> <span data-msg style="font-size:12px;color:#a00"></span></div>';
 m.addEventListener('click',async e=>{if(e.target.dataset.send===undefined)return;const g=n=>(m.querySelector('[data-f="'+n+'"]').value||'').trim();const msg=m.querySelector('[data-msg]');
  if(!g('comune')||!g('via')){msg.textContent='Servono comune e via.';return;}
  e.target.disabled=true;
  const r=await request({tipo:g('tipo'),immobile_id:pref.immobile_id,cliente_id:pref.cliente_id,provincia:g('provincia'),comune:g('comune'),toponimo:g('toponimo'),via:g('via'),civico:g('civico'),foglio:g('foglio'),particella:g('particella'),subalterno:g('subalterno'),richiesta_da:pref.richiesta_da});
  if(r.error){msg.textContent='Errore: '+r.error.message;e.target.disabled=false;return;}
  m.remove();toast('Richiesta messa in coda: '+esc(label(r.data)));poll();
 });
}
function ackGet(){try{return JSON.parse(localStorage.getItem('rv_ack')||'{}');}catch(e){return {};}}
function ackSet(id,st){const a=ackGet();a[id]=st;try{localStorage.setItem('rv_ack',JSON.stringify(a));}catch(e){}}
/* Finestrella SMS: pannello fisso in alto a destra, sempre davanti, senza sfondo che blocca: si puo lavorare mentre aspetta.
   Non si chiude cliccando fuori; sparisce solo quando il codice e inviato. "Riduci" la riporta a una barra piccola, mai persa. */
async function openSms(r){
 let p=document.getElementById('rv-sms');
 if(p){if(p.dataset.id===r.id)return;p.remove();}
 p=document.createElement('div');p.id='rv-sms';p.dataset.id=r.id;
 p.style.cssText='position:fixed;top:12px;right:12px;z-index:2147483001;width:300px;background:#fff;border:3px solid #0b5d46;border-radius:8px;padding:12px;font:14px Arial;box-shadow:0 4px 18px rgba(0,0,0,.4)';
 p.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#0b5d46">Codice SMS di Idealista</b><button data-min type="button" title="Riduci" style="font-size:16px;border:0;background:none;cursor:pointer">&#8211;</button></div>'
 +'<div data-main><p style="margin:8px 0">Idealista ha mandato un SMS per:<br><b>'+esc(label(r))+'</b></p><input data-code inputmode="numeric" maxlength="8" autocomplete="one-time-code" placeholder="Codice" style="padding:6px;width:120px;font-size:18px"> <button data-ok type="button" style="background:#0b5d46;color:#fff;border:0;padding:8px 14px;border-radius:4px">Invia</button> <div data-msg style="font-size:12px;color:#a00;margin-top:4px"></div><div style="font-size:11px;color:#555;margin-top:4px">Vale una volta sola e si cancella appena usato.</div></div>';
 document.body.appendChild(p);
 const main=p.querySelector('[data-main]');
 p.querySelector('[data-min]').onclick=()=>{const h=main.style.display==='none';main.style.display=h?'':'none';p.style.width=h?'300px':'210px';};
 p.querySelector('[data-ok]').onclick=async e=>{const code=(p.querySelector('[data-code]').value||'').replace(/\D/g,'');const msg=p.querySelector('[data-msg]');
  if(code.length<4){msg.textContent='Scrivi il codice ricevuto.';return;}
  e.target.disabled=true;const u=await sb.from(T).update({codice_sms:code,stato:'in_corso',aggiornato_il:new Date().toISOString()}).eq('id',r.id).eq('stato','attesa_sms');
  if(u.error){msg.textContent='Errore: '+u.error.message;e.target.disabled=false;return;}
  p.remove();toast('Codice inviato. Cerco la visura...');
 };
 const inp=p.querySelector('[data-code]');try{inp.focus({preventScroll:true});}catch(e){}
}
async function openList(){
 const m=shell('Visure richieste');const b=m.querySelector('[data-body]');const L=await list(40);
 if(L.error){b.innerHTML='<p style="color:#a00">Funzione non ancora attiva: serve prima creare la tabella (richiede l\'ok di Gino).</p>';return;}
 b.innerHTML='<p><button data-new style="border:1px solid #0b5d46;background:#e6f2ec;color:#0b5d46;padding:5px 12px;border-radius:3px">+ Nuova richiesta</button></p>'+(L.rows.length?'<ul style="padding-left:18px">'+L.rows.map(r=>'<li style="margin:6px 0">'+esc(label(r))+' · '+esc(r.tipo)+' · <b>'+esc(STATO[r.stato]||r.stato)+'</b> · '+new Date(r.creato_il).toLocaleString('it-IT')+(r.esito?'<br><span style="font-size:12px;color:#555">'+esc(r.esito)+'</span>':'')+(r.stato==='attesa_sms'?' <button data-sms="'+esc(r.id)+'">Inserisci codice</button>':'')+'</li>').join('')+'</ul>':'<p>Nessuna richiesta.</p>');
 b.addEventListener('click',e=>{if(e.target.dataset.new!==undefined){m.remove();openRequest();}const id=e.target.dataset.sms;if(id){const r=L.rows.find(x=>x.id===id);m.remove();if(r)openSms(r);}});
}
async function poll(){
 try{
  const L=await list(30);if(L.error)return;
  const ack=ackGet();const now=Date.now();
  const w=L.rows.find(r=>r.stato==='attesa_sms');
  const open=document.getElementById('rv-sms');
  if(w)openSms(w);else if(open)open.remove();
  for(const r of L.rows){
   const fresh=now-new Date(r.aggiornato_il||r.creato_il).getTime()<86400000;
   if(r.stato==='pronta'&&fresh&&ack[r.id]!=='pronta'){ackSet(r.id,'pronta');toast('<b>Visura pronta</b><br>'+esc(label(r)),()=>openList());}
   if(r.stato==='errore'&&fresh&&ack[r.id]!=='errore'){ackSet(r.id,'errore');toast('<b>Visura non riuscita</b><br>'+esc(label(r))+(r.esito?'<br>'+esc(r.esito):''),()=>openList());}
  }
  if(w){clearInterval(timer);timer=setInterval(poll,5000);}else if(L.rows.some(r=>r.stato==='in_coda'||r.stato==='in_corso')){clearInterval(timer);timer=setInterval(poll,8000);}else{clearInterval(timer);timer=setInterval(poll,15000);}
 }catch(e){console.warn('visure',e);}
}
function start(){if(timer)return;poll();timer=setInterval(poll,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();});window.addEventListener('hashchange',poll);}
function mountButton(){
 if(document.getElementById('rv-open'))return;const b=document.createElement('button');b.id='rv-open';b.type='button';b.textContent='Visure';
 b.style.cssText='position:fixed;bottom:12px;left:12px;z-index:9000;background:#0b5d46;color:#fff;border:0;border-radius:20px;padding:8px 14px;font:700 13px Arial;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3)';b.onclick=openList;document.body.appendChild(b);
}
function init(){if(!window.sb)return setTimeout(init,1500);mountButton();start();}
window.RighettoVisure=Object.freeze({request,openRequest,openList,list,poll});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
