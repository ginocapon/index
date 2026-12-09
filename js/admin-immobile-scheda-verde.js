/* Scheda immobile come il vecchio gestionale, in verde. Solo presentazione: i blocchi originali restano nel DOM (nascosti), nessun dato, handler o salvataggio viene toccato. I proprietari si leggono dai campi gia' presenti nella scheda (area admin), non si contatta nessuno. */
(function(){
const WAI='<svg width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M8.5 7.5c.3-.5.8-.5 1-.1l.8 1.6c.1.3 0 .5-.3.8l-.4.5c.6 1.1 1.5 2 2.7 2.6l.5-.6c.2-.3.5-.3.8-.2l1.6.8c.4.2.4.6.1 1.1-.5.8-1.3 1.1-2.3.8-2.5-.8-4.6-2.9-5.3-5.3-.2-.8.1-1.5.8-2z"/></svg>';
const waMobile=t=>{for(const p of String(t||'').split(/[\/;,]| - /)){let d=p.replace(/[^0-9+]/g,'').replace(/^\+/,'').replace(/^00/,'');if(/^39/.test(d)&&d.length>=11)d=d.slice(2);if(/^3\d{8,9}$/.test(d))return '39'+d;}return '';};
const waOpen=(o,tel)=>{const n=waMobile(tel);if(n){window.open('https://wa.me/'+n,'_blank','noopener');return;}if(window.RighettoWhatsApp&&o&&o.id){RighettoWhatsApp.open({id:o.id});}else alert('Nessun cellulare per WhatsApp.');};
 'use strict';
if(window.__rilVerde)return;window.__rilVerde=true;
const st=document.createElement('style');
st.textContent=`
html body #sec-nuovo .ril-summary-columns>[data-ril-types]{display:none!important}
html body #sec-nuovo .rilv-hide{display:none!important}
.rilv{font:13px Arial;color:#10281b}
.rilv h3{margin:0;background:#0f5d3a;color:#fff;padding:7px 10px;font:700 13px Arial}
.rilv-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:10px;margin-bottom:10px}
.rilv-top.ape{grid-template-columns:minmax(0,1fr) minmax(0,.55fr) minmax(0,.62fr)}
.rilv-desc p{margin:8px 4px;white-space:pre-wrap;line-height:1.5;max-height:340px;overflow:auto}
.rilv-cmd{display:flex;gap:14px;padding:12px 6px 4px}
.rilv-cmd>*{flex:1}.rilv-cmd button,.rilv-sign{min-height:38px;border:1px solid #1b7a4b;background:#fff;color:#0f5d3a;font:600 14px Arial;border-radius:2px;cursor:pointer;width:100%}
.rilv-ico{display:flex;justify-content:center;gap:56px;padding:14px 0;position:relative}
.rilv-ico button{border:0;background:none;color:#0f5d3a;cursor:pointer;padding:4px}
.rilv-sign{margin:6px 0 10px;text-align:left;padding-left:44px}.rilv-sign:disabled{opacity:.55;cursor:not-allowed}
.rilv-facts{display:grid;grid-template-columns:120px 1fr;gap:8px 12px;padding:4px 8px;margin:0}
.rilv-facts dt{color:#222}.rilv-facts dd{margin:0;font-weight:400}
.rilv-pop{position:absolute;top:56px;left:50%;transform:translateX(-30%);z-index:50;width:min(420px,92%);background:#fff;border:1px solid #0f5d3a;box-shadow:0 6px 18px #0004;display:none}
html body #sec-nuovo .ril-tabs #ril-tab-info{margin-left:auto}.rilv-pop.on{display:block}.rilv-hpop{transform:translateX(-50%)}.rilv-hr{display:flex;justify-content:space-between;gap:12px}.rilv-hr span{font-weight:600;color:#0f5d3a}.rilv-hr em{display:block;font:700 10px Arial;color:#b45f06;font-style:normal}.rilv-hr b{text-align:right}.rilv-own{display:block;padding:8px 14px;background:#0f5d3a;color:#fff;text-decoration:none;font:600 15px Arial}html body .rilv .rilv-pop a.rilv-own{display:block;padding:10px 14px;background:#e6f4ec!important;color:#0f5d3a!important;font:700 15px Arial;text-decoration:none;text-align:center}
.rilv-pop .ic a,.rilv-pop .ic span{text-decoration:none;color:#0f5d3a;font-size:20px}.rilv-pop .ic .off{opacity:.3}
.rilv-pop h4{margin:0;background:#e6f4ec;color:#0f5d3a;text-align:center;padding:9px;font:700 15px Arial}
.rilv-pop div{padding:8px 14px;border-top:1px solid #d6e4db;line-height:1.5}.rilv-pop b{font:600 15px Arial}
.rilv-pop .ic{display:flex;justify-content:space-around;color:#0f5d3a;padding:8px 14px}
.rilv-ape{border:2px solid #0f5d3a;background:#fff;font:12px Arial;align-self:start}
.rilv-ape .h{background:#0f5d3a;color:#fff;text-align:center;font:700 14px Arial;padding:7px}
.rilv-ape .b{display:grid;grid-template-columns:1fr 78px;gap:6px;padding:8px}
.rilv-ape .sc{display:flex;flex-direction:column;gap:3px}
.rilv-ape .sc span{display:block;color:#fff;font:700 11px Arial;padding:1px 6px;border-radius:0 8px 8px 0}
.rilv-ape .sc span.sel{outline:2px solid #10281b}
.rilv-ape .cl{background:#2a9d4f;color:#fff;text-align:center;padding:6px;font:700 12px Arial}
.rilv-ape .cl big{display:block;font:700 34px Arial}
.rilv-ape .ep{padding:6px;text-align:center;border:1px solid #0f5d3a;margin-top:6px;background:#fff;color:#10281b}
.rilv-ape a{display:block;text-align:center;color:#0f5d3a;font:600 12px Arial;padding:6px}
.rilv-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 10px;margin-bottom:10px;align-items:start}
.rilv-col>section{margin-bottom:10px}
.rilv-info{display:grid;grid-template-columns:1fr 170px;gap:8px;padding:8px}
.rilv-info dl{display:grid;grid-template-columns:130px 1fr;gap:10px 8px;margin:0}.rilv-info dd{margin:0}
.rilv-compass{display:grid;grid-template-columns:repeat(3,30px);grid-template-rows:repeat(3,30px);gap:2px;justify-content:center;align-content:start;text-align:center;font:700 11px/30px Arial}
.rilv-compass span{background:#e3e8e5;color:#7a857f}.rilv-compass .on{background:#33e05a;color:#052e10}.rilv-compass .c{background:#fff;color:#0f5d3a;font-size:16px}
.rilv-pairs{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;padding:8px}
.rilv-pairs div{display:flex;justify-content:space-between;gap:8px;align-items:center}
.rilv-ok{color:#2ea44f;font-size:17px}
.rilv-plain{padding:8px;color:#10281b}
@media(max-width:900px){.rilv-top,.rilv-top.ape,.rilv-row{grid-template-columns:1fr}}
`;
document.head.append(st);
const $=id=>document.getElementById(id);
const v=k=>{const x=$('f_'+k);if(!x)return '';return x.type==='checkbox'?(x.checked?'1':''):String(x.value||'').trim();};
const fmtD=d=>{const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'-'+m[2]+'-'+m[1]:'';};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=(p,w)=>'<svg viewBox="0 0 24 24" width="'+(w||18)+'" height="'+(w||18)+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px">'+p+'</svg>';
const HOUSE='<path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10"/>',USER='<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',PEN='<path d="m4 16 12-12 4 4L8 20H4z"/>';
const CHECK='<span class="rilv-ok">&#10004;</span>';
const num=(label,k)=>({l:label,val:v(k),k});
function pairs(items){return '<div class="rilv-pairs">'+items.map(([l,k,t])=>{const x=v(k);let r;if(t==='b')r=x?CHECK:'';else r=esc(x);if(t!=='b'&&x==='')return '';if(t==='b'&&!x)return '';return '<div><span>'+esc(l)+':</span><span>'+r+'</span></div>';}).join('')+'</div>';}
function apeDoc(){try{const r=(typeof allImmobili!=='undefined'?allImmobili:[]).find(x=>String(x.id)===String($('editId')?.value));return (r?.documenti||[]).find(d=>/(^|[^a-z])ape([^a-z]|$)|attestato.*prestazione|rv_ape/i.test(d.nome||''));}catch(e){return null;}}
function build(p){
 const top=p.querySelector('.ril-summary-top'),cols=p.querySelector('.ril-summary-columns');if(!top||!cols)return;
 if(p.querySelector(':scope>.rilv'))return;
 const oldCmd=top.querySelectorAll('[data-ril-command],.rio-wrap,.rst-wrap');
 const prev=p.querySelector('[data-ril-command=preview]'),ops=p.querySelector('.rio-wrap')||p.querySelector('[data-ril-command=ops]'),prn=p.querySelector('.rst-wrap')||p.querySelector('[data-ril-command=print]');
 const w=document.createElement('div');w.className='rilv';
 const ape=apeDoc();const cls=v('classe_energetica');
 const desc=v('descrizione');
 const owners=v('proprietario_nome');
 const pid=v('proprietario_id'),ptel=v('proprietario_tel'),pmail=v('proprietario_email'),wa=String(ptel).replace(/[^0-9+]/g,'').replace(/^\+/,'').replace(/^(?!39)(3\d{8,9})$/,'39$1');
 const popup='<div class="rilv-pop" data-pop><h4>elenco proprietari</h4>'+(owners?'<a class="rilv-own" href="#" data-rilv-ownopen>'+esc(owners)+'</a>'+((ptel||pmail)?'<div style="text-align:center;font:13px Arial;color:#333">'+(ptel?esc(ptel):'')+(ptel&&pmail?' &middot; ':'')+(pmail?esc(pmail):'')+'</div>':'')+'<div class="ic">'+(pid?'<a href="#" data-rilv-cal title="Nuovo appuntamento con il proprietario">&#128197;</a>':'<span class="off">&#128197;</span>')+(pid&&wa?'<a href="#" data-rilv-wa title="WhatsApp">'+WAI+'</a>':'<span class="off">'+WAI+'</span>')+(pid&&pmail?'<a href="#" data-rilv-mail title="Email">&#9993;</a>':'<span class="off">&#9993;</span>')+'</div>':'<div>Nessun proprietario collegato.</div>')+'</div>';
 const hpop='<div class="rilv-pop rilv-hpop" data-hpop><h4>dati immobili</h4><div class="rilv-hr"><span>Indirizzo reale <em>solo operatore</em></span><b>'+esc(v('indirizzo')||'')+'</b></div><div class="rilv-hr"><span>Indirizzo per portali:</span><b>'+esc(v('indirizzo_mappa')||'')+'</b></div><div class="rilv-hr"><span>Data inserimento:</span><b data-hins></b></div><div class="rilv-hr"><span>Data modifica:</span><b data-hmod></b></div><div class="rilv-hr"><span>Inizio incarico:</span><b>'+esc(fmtD(v('incarico_inizio')))+'</b></div></div>';
 const COL=['#1a9a3c','#36a83a','#6bb83a','#9cc93a','#c8d636','#e8d92e','#f2c52a','#ee9d2f','#e67a31','#d65d35'],CL=['A4','A3','A2','A1','B','C','D','E','F','G'];
 const apeBox=ape?'<section class="rilv-ape" data-rilv-ape><div class="h">PRESTAZIONE ENERGETICA</div><div class="b"><div class="sc">'+CL.map((c,i)=>'<span class="'+(c===cls?'sel':'')+'" style="background:'+COL[i]+';width:'+(40+i*7)+'%">'+c+'</span>').join('')+'</div><div><div class="cl" style="background:'+(COL[CL.indexOf(cls)]||'#2a9d4f')+'">CLASSE<br>ENERGETICA<big>'+esc(cls||'-')+'</big></div>'+(v('ipe_kwh')?'<div class="ep">EPgl,nren<br><b>'+esc(v('ipe_kwh'))+'</b><br>kWh/m&sup2; anno</div>':'')+'</div></div><a href="#" data-rilv-apeopen>Apri attestato APE (file in scheda)</a></section>':'';
 w.innerHTML='<div class="rilv-top'+(ape?' ape':'')+'"><section class="rilv-desc"><h3>Descrizione</h3><p>'+esc(desc||'Nessuna descrizione salvata.')+'</p></section><section class="rilv-tools"><h3>Stampe e Operazioni</h3><div class="rilv-cmd" data-slot-cmd></div><div class="rilv-ico"><button type="button" data-rilv-house title="Dati immobile" aria-label="Dati immobile">'+svg(HOUSE,40)+'</button><button type="button" data-rilv-owner title="Proprietari" aria-label="Proprietari">'+svg(USER,38)+'</button>'+hpop+popup+'</div><div style="padding:0 6px"><button type="button" class="rilv-sign" disabled title="Firma documenti non ancora disponibile">'+svg(PEN)+' firma documenti</button></div><dl class="rilv-facts"><dt>Nazione:</dt><dd>Italia</dd><dt>Provincia:</dt><dd></dd><dt>Comune:</dt><dd>'+esc(v('comune'))+'</dd><dt>Zona:</dt><dd></dd><dt>Note:</dt><dd><details><summary style="cursor:pointer;color:#0f5d3a;font-weight:700">Visualizza note</summary><p style="margin:6px 0;white-space:pre-wrap">'+esc(v('note_interne')||'Nessuna nota.')+'</p></details></dd><dt>Codice immobile:</dt><dd>'+esc(v('codice'))+' <span title="Riferimento interno" style="color:#0f5d3a">&#9432;</span></dd></dl></section>'+apeBox+'</div>'
 +'<div class="rilv-row"><div class="rilv-col"><section><h3>Informazioni sull\u2019immobile</h3><div class="rilv-info"><dl><dt>Tipo incarico</dt><dd>'+esc(v('tipo_incarico'))+'</dd><dt>Agente</dt><dd>n.d.</dd><dt>Categoria</dt><dd>'+esc(v('tipologia'))+'</dd><dt>Mq per i portali</dt><dd>'+esc(v('superficie_portali')||v('superficie'))+(v('superficie_portali')||v('superficie')?' mq':'')+'</dd><dt>Anno Costr.</dt><dd>'+esc(v('anno_costruzione'))+'</dd><dt>Consegna</dt><dd>'+esc(v('consegna'))+'</dd></dl><div><div style="text-align:center;margin-bottom:6px">Esposizione</div><div class="rilv-compass">'+['','N','','O','&#9678;','E','','S',''].map((x,i)=>x===''?'<i></i>':'<span class="'+(x==='&#9678;'?'c':(new RegExp(x==='O'?'(^|[^a-z])(o|ovest)([^a-z]|$)':'(^|[^a-z])'+x.toLowerCase()+'([^a-z]|$)','i').test(v('esposizione'))?'on':''))+'">'+x+'</span>').join('')+'</div></div></div></section>'
 +'<section><h3>Ambienti</h3>'+pairs([['cucina','cucina','b'],['camere','camere'],['bagni','bagni_totali'],['taverna','taverna','b'],['terrazzi','terrazzi_num'],['balconi','balconi'],['garage','garage_num'],['garage doppio','garage_doppio'],['posto auto','posto_auto'],['giardino','giardino','b'],['numero locali','locali'],['Mq giardino','mq_giardino'],['Superficie lotto','mq_lotto'],['cantina','cantina','b'],['lavanderia','lavanderia','b']])+'</section>'
 +'<section><h3>Livelli</h3>'+pairs([['piano interrato','piano_interrato','b'],['piano terra','piano_terra','b'],['primo piano','primo_piano','b'],['ultimo piano','ultimo_piano','b']])+'</section></div>'
 +'<div class="rilv-col"><section><h3>Contratto</h3><div class="rilv-pairs" style="grid-template-columns:1fr"><div><span>'+esc(v('tipo_operazione'))+':</span><span>'+(v('tipo_operazione')?CHECK:'')+'</span></div></div></section><section><h3>Stato</h3><div class="rilv-pairs" style="grid-template-columns:1fr"><div><span>stato manutenzione:</span><span>'+esc(v('stato_manutenzione')||v('stato'))+'</span></div></div></section><section><h3>Altro</h3><div class="rilv-plain">nessuna informazione inserita</div></section>'
 +'<section><h3>Comfort</h3>'+pairs([['ingresso indipendente','ingresso_indipendente','b'],['cucina arredata','cucina_arredata','b'],['aria condizionata','aria_condizionata','b'],['riscaldamento autonomo','riscaldamento_autonomo','b'],['animali ammessi','animali_ammessi','b'],['caldaia a condensazione','caldaia_condensazione','b'],['porta blindata','porta_blindata','b'],['numero accessi carrai','num_accessi_carrai'],['impianto elettrico','impianto_elettrico'],['connettivit\u00e0','connettivita']])+'</section></div></div>';
 const slot=w.querySelector('[data-slot-cmd]');
 if(prn)slot.append(prn);if(ops)slot.append(ops);
 [top,cols].forEach(n=>n.classList.add('rilv-hide'));
 p.prepend(w);
 const pop=w.querySelector('[data-pop]'),hpop2=w.querySelector('[data-hpop]'),own=w.querySelector('[data-rilv-owner]'),hs=w.querySelector('[data-rilv-house]'),ico=w.querySelector('.rilv-ico');
 const closeAll=()=>{pop.classList.remove('on');hpop2.classList.remove('on');};
 hs.onmouseenter=()=>{pop.classList.remove('on');hpop2.classList.add('on');loadDates(w);};hs.onclick=()=>{pop.classList.remove('on');hpop2.classList.toggle('on');loadDates(w);};
 own.onmouseenter=()=>{hpop2.classList.remove('on');pop.classList.add('on');};own.onclick=()=>{hpop2.classList.remove('on');pop.classList.toggle('on');};
 ico.onmouseleave=closeAll;
 const waNum=t=>{const f=String(t||'').split(/[\/;,]| - /)[0].replace(/[^0-9+]/g,'').replace(/^\+/,'').replace(/^00/,'');return f?(/^39/.test(f)?f:(/^3\d{8,9}$/.test(f)?'39'+f:f)):''};
 const firstMail=m=>String(m||'').split(/[\/;, ]+/).filter(x=>/@/.test(x))[0]||'';
 const renderOwners=list=>{
  const html='<h4>elenco proprietari</h4>'+(list.length?list.map((o,n)=>{const t=o.tel,m=firstMail(o.mail);return '<div style="padding:0;border:0"><a class="rilv-own" href="#" data-own="'+n+'">'+esc(o.nome)+'</a>'+((t||o.mail)?'<div style="text-align:center;font:13px Arial;color:#333">'+(t?esc(t):'')+(t&&o.mail?' &middot; ':'')+(o.mail?esc(o.mail):'')+'</div>':'')+'<div class="ic">'+(o.id?'<a href="#" data-k="cal" data-own="'+n+'" title="Nuovo appuntamento con il proprietario">&#128197;</a>':'<span class="off">&#128197;</span>')+(o.id&&waNum(t)?'<a href="#" data-k="wa" data-own="'+n+'" title="WhatsApp">'+WAI+'</a>':'<span class="off">'+WAI+'</span>')+(o.id&&m?'<a href="#" data-k="mail" data-own="'+n+'" title="Email">&#9993;</a>':'<span class="off">&#9993;</span>')+'</div></div>'}).join(''):'<div>Nessun proprietario collegato.</div>');
  pop.innerHTML=html;
  pop.querySelectorAll('a.rilv-own').forEach(el=>el.onclick=e=>{e.preventDefault();const o=list[+el.dataset.own];if(o&&o.id&&typeof editCliente==='function')editCliente(o.id);});
  pop.querySelectorAll('a[data-k]').forEach(el=>el.onclick=async e=>{e.preventDefault();const o=list[+el.dataset.own],k=el.dataset.k;
   if(k==='cal'){try{if(typeof showSection==='function'){const moved=await showSection('agenda');if(moved===false)throw Error('Passaggio ad Agenda annullato.');}for(let i=0;i<20&&!(window.RighettoAgenda&&RighettoAgenda.pickSlot);i++)await new Promise(r=>setTimeout(r,250));await new Promise(r=>setTimeout(r,500));if(!RighettoAgenda.pickSlot({client_id:o.id,client:o.nome,phone:o.tel,property_id:$('editId')?.value||undefined,property:v('codice'),address:v('indirizzo'),type:'gi-1'}))throw Error('Agenda non pronta.');}catch(err){alert((err&&err.message?err.message:'Agenda non pronta')+' Nessun evento salvato.');}}
   else if(k==='wa'){if(window.RighettoWaFile&&o.id)RighettoWaFile.open({clientId:o.id,propertyIds:[$('editId')?.value].filter(Boolean)});else waOpen(o,o.tel);}
   else if(k==='mail'){if(window.RighettoEmailComposer)RighettoEmailComposer.open({clientIds:[o.id]});else alert('Email non disponibile.');}
  });
 };
 renderOwners(pid?[{id:pid,nome:owners,tel:ptel,mail:pmail}]:[]);
 (async()=>{try{const iid=$('editId')?.value;if(!iid||typeof sb==='undefined')return;const po=await sb.from('immobile_proprietari').select('cliente_id,ordine').eq('immobile_id',iid).order('ordine');const ids=(po.data||[]).map(x=>x.cliente_id);if(!ids.length)return;const cl=await sb.from('clienti').select('id,nome,telefono,email').in('id',ids);const m={};(cl.data||[]).forEach(c=>m[c.id]=c);const list=ids.filter(i=>m[i]).map(i=>({id:i,nome:m[i].nome||'',tel:m[i].telefono||'',mail:m[i].email||''}));if(list.length)renderOwners(list);}catch(e){}})();
 const pv=w.querySelector('[data-rilv-prev]');if(pv)pv.onclick=e=>{e.preventDefault();prev?.click();};
 const apeS=w.querySelector('[data-rilv-ape]');if(apeS)apeScad(apeS);
 const ao=w.querySelector('[data-rilv-apeopen]');if(ao){ao.onclick=e=>{e.preventDefault();[...document.querySelectorAll('.ril-summary-file')].find(b=>/ape/i.test(b.textContent))?.click();};}
}
async function loadDates(w){try{const id=$('editId')?.value;if(!id||w.dataset.dl===id)return;w.dataset.dl=id;const r=await sb.from('immobili').select('created_at,updated_at').eq('id',id).maybeSingle();const d=r.data||{};w.querySelector('[data-hins]').textContent=fmtD(d.created_at);w.querySelector('[data-hmod]').textContent=fmtD(d.updated_at);}catch(e){}}

const APE_SOGLIA=60;
function apeStato(d){if(!d)return null;const g=Math.floor((new Date(d+'T00:00:00')-new Date(new Date().toDateString()))/864e5);return g<0?{c:'#b3261e',t:'SCADUTO da '+(-g)+' giorni'}:g<=APE_SOGLIA?{c:'#d97706',t:'scade tra '+g+' giorni'}:{c:'#0f5d3a',t:'valido'};}
async function apeScad(sec){try{const id=$('editId')?.value;if(!id||typeof sb==='undefined'||sec.querySelector('[data-apescad]'))return;const r=await sb.from('immobile_ape').select('scadenza,nota').eq('immobile_id',id).maybeSingle();const row=r.data;const d=document.createElement('div');d.setAttribute('data-apescad','1');d.style.cssText='padding:6px 8px;border-top:1px solid #0f5d3a;font:12px Arial;color:#10281b';d.innerHTML='<b>Scadenza APE</b> <input type="date" data-apedate style="font:12px Arial"> <span data-apest style="font-weight:700"></span><div data-apenota style="font-size:11px;color:#555;margin-top:3px"></div>';sec.appendChild(d);const inp=d.querySelector('[data-apedate]'),st=d.querySelector('[data-apest]');const upd=()=>{const s2=apeStato(inp.value);st.textContent=s2?s2.t:'da compilare a mano';st.style.color=s2?s2.c:'#555';};inp.value=row?.scadenza||'';d.querySelector('[data-apenota]').textContent=row?.scadenza?'Letta dal file APE':(row?.nota||'Non letta dal file: inserire a mano');upd();inp.onchange=async()=>{const v=inp.value||null;const q2=await sb.from('immobile_ape').upsert({immobile_id:id,scadenza:v,nota:v?'inserita a mano':'scadenza cancellata a mano',modificato_a_mano:true},{onConflict:'immobile_id'});if(q2.error){alert('Salvataggio non riuscito: '+q2.error.message);return;}d.querySelector('[data-apenota]').textContent=v?'Inserita a mano':'Vuota';upd();};}catch(e){}}
async function apeAvviso(){try{if(innerWidth<=760)return;if(window.__apeAv||typeof sb==='undefined'||document.getElementById('apeAvviso'))return;window.__apeAv=1;const lim=new Date(Date.now()+APE_SOGLIA*864e5).toISOString().slice(0,10);const r=await sb.from('immobile_ape').select('immobile_id,scadenza,immobili(codice)').not('scadenza','is',null).lte('scadenza',lim).order('scadenza');const L=r.data||[];if(!L.length)return;const b=document.createElement('div');b.id='apeAvviso';b.style.cssText='position:fixed;top:12px;right:12px;z-index:99999;width:290px;background:#fff;border:2px solid #b3261e;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.3);font:12px Arial;color:#10281b';b.innerHTML='<div style="background:#b3261e;color:#fff;padding:6px 8px;font:700 13px Arial;display:flex;justify-content:space-between"><span>APE in scadenza o scaduti ('+L.length+')</span><span data-x style="cursor:pointer">&#10005;</span></div><div style="max-height:220px;overflow:auto;padding:6px 8px"></div>';const bd=b.lastChild;L.slice(0,30).forEach(x=>{const s2=apeStato(x.scadenza);const a=document.createElement('div');a.style.cssText='padding:2px 0;cursor:pointer';a.innerHTML='<b>'+esc(x.immobili?.codice||'?')+'</b> '+x.scadenza.split('-').reverse().join('/')+' <span style="color:'+s2.c+'">'+s2.t+'</span>';a.onclick=()=>{if(window.editImmobile)window.editImmobile(x.immobile_id);};bd.appendChild(a);});b.querySelector('[data-x]').onclick=()=>b.remove();document.body.appendChild(b);}catch(e){}}
setTimeout(apeAvviso,6000);
let q=false;
function run(){document.querySelectorAll('#sec-nuovo .ril-summary-top').forEach(t=>build(t.parentElement));}
new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;run();},150);}).observe(document.body,{childList:true,subtree:true});
run();
})();
