/* Campi aggiuntivi nell'archivio privato esistente. Nessun dato importato o pubblicato. */
(function(){
'use strict';
const definition={tipo_proprieta:['select','Tipo di proprietà',['non_definito','intera_proprieta','nuda_proprieta','parziale_proprieta','usufrutto','multiproprieta','diritto_di_superficie','agevolato']],finiture:['area','Finiture'],cantiere:['text','Cantiere / Residence'],dettaglio_contratto:['text','Dettaglio contratto'],tipologia_dettagliata:['text','Tipologia dettagliata'],nazione:['text','Nazione'],provincia:['text','Provincia'],zona:['text','Zona'],zona_casait:['text','Zona Casa.it'],istruzioni_ia:['area','Istruisci Soph.IA'],civico:['text','Numero civico reale'],interno:['text','Interno'],...Object.fromEntries(['mare','montagna','lago','terme','collina','campagna'].map(k=>['vacanza_'+k,['bool','Vacanza '+k]])),...Object.fromEntries([['en','inglese'],['fr','francese'],['de','tedesco'],['es','spagnolo'],['ru','russo'],['cn','cinese'],['ar','arabo'],['pt','portoghese']].flatMap(([k,l])=>[['titolo_'+k,['title','Titolo '+l]],['descrizione_'+k,['area','Descrizione '+l]]]))};
const columns='immobile_id,versione,aggiornato_il,'+Object.keys(definition).join(',');
let host,id=null,uid=null,epoch=0,row=null,initial={},busy=false,uncertain=false;
const node=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;};
window.RighettoPropertyExtra={pending:()=>busy,dirty:()=>!!host&&!host.querySelector('[data-ipa-fields]').hidden&&dirty(),save:()=>save()};
const current=()=>document.getElementById('editId')?.value||null;
const values=()=>Object.fromEntries([...document.querySelectorAll('#ril-panel-info [data-ipa-field]')].map(e=>[e.dataset.ipaField,e.value===''?null:definition[e.dataset.ipaField][0]==='bool'?e.value==='true':e.value]));
const dirty=()=>Object.entries(values()).some(([k,v])=>v!==initial[k]);
async function verify(ticket){const u=await sb.auth.getUser();if(ticket!==epoch||current()!==id||uid!==window.RighettoGatedPrincipal||u.error||u.data?.user?.id!==uid)throw Error('Sessione o immobile cambiato. Riapri la scheda.');const a=await sb.rpc('righetto_is_admin_request');if(a.error||a.data!==true||ticket!==epoch||uid!==window.RighettoGatedPrincipal||current()!==id)throw Error('Accesso amministratore non verificato.');}
function lock(){[...host.querySelectorAll('input,textarea,select,button'),...document.querySelectorAll('#ril-panel-info [data-ipa-field]'),...document.querySelectorAll('#ril-panel-info .ipa-vac input')].forEach(e=>e.disabled=busy);const save=host.querySelector('[data-ipa-save]');if(save)save.disabled=busy||uncertain||!dirty();}
const ANCH={cantiere:'f_tipo_operazione',dettaglio_contratto:'cantiere',tipo_proprieta:'f_stato_rogito',tipologia_dettagliata:'f_tipologia',nazione:'tipologia_dettagliata',provincia:'nazione',zona:'f_comune',civico:'f_indirizzo',interno:'civico',zona_casait:'f_visibilita_immobiliare',finiture:'f_esposizione',istruzioni_ia:'f_descrizione_ridotta'};
const LANGS=[['it','Italiano'],['en','Inglese'],['fr','Francese'],['de','Tedesco'],['es','Spagnolo'],['ru','Russo'],['cn','Cinese'],['ar','Arabo'],['pt','Portoghese']];
function clean(){document.querySelectorAll('#ril-panel-info .ipa-gen').forEach(e=>e.remove());document.querySelectorAll('#ril-panel-info [data-ipa-field]').forEach(e=>e.closest('label')?.remove());document.querySelectorAll('#ril-panel-info [data-ipa-main]').forEach(e=>{e.hidden=false;e.removeAttribute('data-ipa-main');});}
function ord(el,ref){try{el.style.order=getComputedStyle(ref).order;}catch(e){}}
function groupOf(id){return document.getElementById(id)?.closest('.form-group')||null;}
const placed={};
function buildVac(vac){const ref=groupOf('f_incarico_scadenza')||groupOf('f_incarico_inizio');if(!ref)return;const fs=document.createElement('fieldset');fs.className='ipa-gen ipa-vac';const lg=document.createElement('legend');lg.textContent='VACANZA';fs.append(lg);
 for(const [key,l,x] of vac){const w=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.checked=x.value==='true';c.addEventListener('change',()=>{x.value=c.checked?'true':'false';x.dispatchEvent(new Event('change',{bubbles:true}));});x.hidden=true;l.hidden=true;w.append(c,' '+key.replace('vacanza_',''));fs.append(w);fs.append(l);}
 ref.after(fs);ord(fs,ref);}
function buildLang(lang){const t=groupOf('f_titolo'),d=groupOf('f_descrizione');if(!t||!d)return;const bar=document.createElement('div');bar.className='ipa-gen ipa-langs';const panes={};
 const byKey=Object.fromEntries(lang.map(([k,l])=>[k,l]));
 for(const [code,name] of LANGS){const b=document.createElement('button');b.type='button';b.textContent=code.toUpperCase();b.title=name;b.dataset.l=code;bar.append(b);
  if(code!=='it'){const wrap=document.createElement('div');wrap.className='ipa-gen ipa-langpane';wrap.hidden=true;for(const k of ['titolo_'+code,'descrizione_'+code]){const l=byKey[k];if(l){l.classList.add('ipa-inline');wrap.append(l);}}d.after(wrap);ord(wrap,d);panes[code]=wrap;}}
 t.before(bar);ord(bar,t);
 const show=code=>{bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.l===code));t.hidden=d.hidden=code!=='it';if(code!=='it'){t.setAttribute('data-ipa-main','1');d.setAttribute('data-ipa-main','1');}for(const [c,w] of Object.entries(panes))w.hidden=c!==code;};
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.l);});show('it');}
function place(key,l,box){l.classList.add('ipa-inline');if(key==='finiture'||key==='istruzioni_ia'||key==='tipo_proprieta')l.classList.add('ipa-full');const a=ANCH[key];let ref=null;if(a){ref=a.startsWith('f_')?groupOf(a):placed[a];}
 if(ref&&ref.isConnected){ref.after(l);ord(l,ref);placed[key]=l;}else box.append(l);}
function controls(data){const box=host.querySelector('[data-ipa-fields]');box.replaceChildren();clean();for(const k of Object.keys(placed))delete placed[k];
 const vac=[],lang=[];for(const [key,[type,label,choices]]of Object.entries(definition)){
  const l=node('label',label+' ');const x=node(type==='area'?'textarea':['bool','select'].includes(type)?'select':'input');x.dataset.ipaField=key;
  if(x.tagName==='SELECT'){x.append(new Option('Non indicato',''));for(const [v,t]of type==='bool'?[['true','Sì'],['false','No']]:choices.map(v=>[v,v.replaceAll('_',' ')]))x.append(new Option(t,v));}
  else{x.maxLength=type==='title'?85:type==='area'?10000:100;if(type==='area')x.rows=3;else x.type='text';}
  const saved=data?.[key];x.value=saved===null||saved===undefined?'':String(saved);
  if(saved!==null&&saved!==undefined&&x.tagName==='SELECT'&&x.value==='')throw Error('Valore non riconosciuto: '+label);
  x.addEventListener('input',lock);x.addEventListener('change',lock);l.append(x);
  if(key.startsWith('vacanza_')){vac.push([key,l,x]);continue;}
  if(/^(titolo|descrizione)_/.test(key)){lang.push([key,l,x]);continue;}
  place(key,l,box);
 }
 buildVac(vac);buildLang(lang);box.hidden=!box.children.length;initial=values();host.querySelector('[data-ipa-save]').hidden=false;
 window.RighettoNavigation?.saved(host);lock();
}
async function load(){if(busy)return;if(!host.querySelector('[data-ipa-fields]').hidden&&dirty()&&!confirm('Scartare le sole modifiche dei campi aggiuntivi e rileggere?'))return;
 const ticket=epoch,status=host.querySelector('[data-ipa-status]');busy=true;lock();status.textContent='Lettura campi aggiuntivi...';
 try{await verify(ticket);const r=await sb.from('immobile_dati_privati').select(columns).eq('immobile_id',id).maybeSingle();await verify(ticket);if(r.error)throw Error(r.error.message);if(r.data&&(r.data.immobile_id!==id||!Number.isSafeInteger(r.data.versione)||r.data.versione<1||!r.data.aggiornato_il))throw Error('Dati non verificati');row=r.data;uncertain=false;controls(row);status.textContent=row?'Campi aggiuntivi caricati. Nessuna modifica salvata.':'Nessun campo aggiuntivo salvato. Puoi compilarli senza modificare i dati della scheda principale.';}
 catch(e){if(ticket===epoch){host.querySelector('[data-ipa-fields]').replaceChildren();host.querySelector('[data-ipa-fields]').hidden=true;host.querySelector('[data-ipa-save]').hidden=true;status.textContent='Lettura non verificata: '+e.message;}}
 finally{if(ticket===epoch){busy=false;lock();}}
}
async function save(){if(busy||uncertain||!dirty())return;const ticket=epoch,submitted=values(),patch={};for(const[k,v]of Object.entries(submitted))if(v!==initial[k])patch[k]=v;
 for(const[k,v]of Object.entries(patch)){if(v===null)continue;const[t,,choices]=definition[k];if(t==='bool'&&typeof v!=='boolean'||t==='select'&&!choices.includes(v)||!['bool','select'].includes(t)&&(typeof v!=='string'||v.length>(t==='title'?85:t==='area'?10000:100))){host.querySelector('[data-ipa-status]').textContent='Controlla il campo '+definition[k][1];return;}}
 const status=host.querySelector('[data-ipa-status]');busy=true;lock();let attempted=false;
 try{await verify(ticket);const expected={...patch,versione:(row?.versione||0)+1,aggiornato_il:new Date().toISOString()};let q=row?sb.from('immobile_dati_privati').update(expected).eq('immobile_id',id).eq('versione',row.versione).eq('aggiornato_il',row.aggiornato_il):sb.from('immobile_dati_privati').insert({immobile_id:id,...expected});attempted=true;const r=await q.select(columns);await verify(ticket);if(r.error)throw Error(r.error.message);const saved=r.data?.[0];if(r.data?.length!==1||saved.immobile_id!==id||saved.versione!==expected.versione||Date.parse(saved.aggiornato_il)!==Date.parse(expected.aggiornato_il)||Object.keys(patch).some(k=>saved[k]!==patch[k]))throw Error('Salvataggio non confermato o campi modificati altrove');row=saved;initial=submitted;window.RighettoNavigation?.saved(host);status.textContent='Salvati solo i campi aggiuntivi modificati. Nessuna modifica alla pubblicazione o agli altri dati.';}
 catch(e){if(ticket===epoch){uncertain=attempted;status.textContent=(attempted?'Esito da verificare: ':'Salvataggio non iniziato: ')+e.message+(attempted?'. Bozza conservata. Rileggi prima di riprovare.':'');}}
 finally{if(ticket===epoch){busy=false;lock();}}
}
function mount(){const p=document.getElementById('ril-panel-info');if(!p)return;const next=current(),principal=window.RighettoGatedPrincipal||null;if(host?.isConnected&&next===id&&principal===uid)return;
 epoch++;host?.remove();host=null;id=next;uid=principal;row=null;initial={};busy=false;uncertain=false;if(!id||!uid)return;
 host=node('details');host.className='ipa-panel';host.append(node('summary','Campi aggiuntivi e lingue'));host.append(node('p','Archivio riservato. Le traduzioni sono inserite manualmente e non vengono pubblicate automaticamente.'));
 const loadButton=node('button','Leggi campi aggiuntivi');loadButton.type='button';loadButton.onclick=load;const status=node('p');status.dataset.ipaStatus='';status.setAttribute('role','status');const fields=node('div');fields.dataset.ipaFields='';fields.hidden=true;const saveButton=node('button','Salva solo campi aggiuntivi');saveButton.type='button';saveButton.dataset.ipaSave='';saveButton.hidden=true;saveButton.onclick=save;host.append(loadButton,status,fields,saveButton);host.open=true;host.querySelector('summary').textContent='Salvataggio campi del campione (cantiere, zona, vacanza, finiture, lingue, Soph.IA)';loadButton.hidden=true;p.append(host);setTimeout(()=>{if(host&&host.isConnected)load();},300);
}
const style=node('style');style.textContent='.ipa-inline{display:grid;grid-template-columns:138px minmax(0,1fr);gap:6px;align-items:center;margin:4px 0}.ipa-inline textarea{min-height:60px}.ipa-vac{border:1px solid #b7cdbf;padding:6px 10px;margin:8px 0;display:flex;flex-wrap:wrap;gap:6px 14px}.ipa-vac legend{font-weight:700;font-size:12px}.ipa-vac input{min-height:0;width:auto}.ipa-full{grid-column:1/-1}.ipa-langs{display:flex;gap:2px;margin:8px 0 0;grid-column:1/-1;align-self:start;height:34px}.ipa-langs button{height:32px;padding:4px 10px;border:1px solid #b7cdbf;background:#eef6f0;cursor:pointer;min-height:0;margin:0}.ipa-langs button.on{background:#0d6b3f;color:#fff}.ipa-langpane{grid-column:1/-1}.ipa-panel{scroll-margin-top:105px;grid-column:1/-1;order:80;border:1px solid #b3c9d6;padding:12px;margin-top:12px}.ipa-panel summary{font-weight:bold;cursor:pointer}.ipa-panel [data-ipa-fields]:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ipa-panel label{display:grid;gap:5px;min-width:0}.ipa-panel input,.ipa-panel select,.ipa-panel textarea{width:100%;box-sizing:border-box;min-height:42px;padding:8px;border:1px solid #abc2cf;color:#17324d;font:inherit}.ipa-panel button{min-height:42px;padding:8px 12px;margin:8px 0}.ipa-panel p{font-size:13px;line-height:1.4}@media(max-width:700px){.ipa-panel [data-ipa-fields]:not([hidden]){grid-template-columns:1fr}}';document.head.append(style);
new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount();
sb.auth.onAuthStateChange?.(event=>{if(event==='SIGNED_OUT'){epoch++;host?.remove();host=null;id=null;uid=null;row=null;initial={};}});
})();
