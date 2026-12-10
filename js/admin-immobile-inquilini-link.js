/* Inquilini e Amministratori collegati all'immobile, come nel vecchio gestionale. Solo aggiunte: legge/scrive solo le tabelle immobile_inquilini e immobile_amministratori (collegamenti a clienti gia' presenti). Nessun dato esistente viene modificato. Niente SMS: solo agenda, WhatsApp, email. */
(function(){'use strict';
if(window.__rilInq)return;window.__rilInq=true;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>d?String(d).split('-').reverse().join('/'):'';
const PROP={k:'prop',tab:'immobile_proprietari',lab:'Proprietari',one:'proprietario',col:'#1b5e8c',si:false};
const ROLES=[
 {k:'inq',tab:'immobile_inquilini',lab:'Inquilini',one:'inquilino',col:'#c0392b',attr:'data-rilv-tenant',pop:'data-tpop',title:'Inquilini',si:true},
 {k:'amm',tab:'immobile_amministratori',lab:'Amministratore',one:'amministratore',col:'#1e9e4a',attr:'data-rilv-admin',pop:'data-apop',title:'Amministratore',si:false}
];
const S={inq:[],amm:[],prop:[]};
const ADD='<svg width="20" height="16" viewBox="0 0 20 16"><circle cx="6" cy="4.5" r="3.5" fill="#1b5e8c"/><path d="M0 15c0-4 3-6 6-6s6 2 6 6z" fill="#1b5e8c"/><path d="M14 5v6M11 8h6" stroke="#1b5e8c" stroke-width="2"/></svg>';
let curId='';
const CSS='#inqPanel{display:none!important}#rilInqBlock{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:14px 0}#rilInqBlock .ri-box{border:1.5px solid #cfe0d5;border-radius:8px;padding:10px;background:#fff}#rilInqBlock h4{margin:0 0 8px;font:700 14px Arial;color:#0f5d3a}#rilInqBlock .ri-s{position:relative}#rilInqBlock .ri-s input{width:100%;padding:8px;border:1.5px solid #cfe0d5;border-radius:6px;font:13px Arial}#rilInqBlock .ri-res{display:none;position:absolute;left:0;right:0;top:100%;max-height:220px;overflow:auto;background:#fff;border:1.5px solid #cfe0d5;z-index:200}#rilInqBlock .ri-res div{padding:7px 10px;cursor:pointer;font:13px Arial;border-bottom:1px solid #eee}#rilInqBlock .ri-res div:hover{background:#e6f4ec}#rilInqBlock .ri-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid #e3ece6;font:13px Arial}#rilInqBlock .ri-row a.n{font-weight:700;color:#0f5d3a;cursor:pointer;flex:1;min-width:120px;text-decoration:none}#rilInqBlock .ri-row input[type=date]{font:12px Arial;padding:2px;border:1px solid #cfe0d5;border-radius:4px}#rilInqBlock .ri-row button{border:0;background:none;cursor:pointer;font-size:16px;padding:2px 5px}#rilInqBlock .ri-row .x{color:#b3261e}#rilInqBlock .ri-row .ok{color:#0f5d3a;display:none}#rilInqBlock .ri-empty{font:12px Arial;color:#666}@media(max-width:900px){#rilInqBlock{grid-template-columns:1fr}}';
const st=document.createElement('style');st.textContent=CSS+'#rilPropBox{margin:0 0 12px}#rilPropBox .ri-box{border:1.5px solid #cfe0d5;border-radius:8px;padding:0 0 10px;background:#fff}#rilPropBox h4,#rilInqBlock h4{color:#fff!important;margin:0 0 4px!important;padding:7px 10px;font:700 14px Arial;border-radius:6px 6px 0 0}#rilPropBox .ri-box>*:not(h4){margin-left:10px;margin-right:10px}#rilPropBox .ri-s{position:relative}#sec-nuovo:has(#editId[value]:not([value=""])) .ril-owner>.section-divider,#sec-nuovo:has(#editId[value]:not([value=""])) .ril-owner .form-group.form-full:has(#f_proprietario_search),#sec-nuovo:not(:has(#editId[value]:not([value=""]))) #rilPropBox{display:none!important}#rilPropBox .ri-row,#rilInqBlock .ri-row{flex-wrap:nowrap}#rilPropBox .ri-row a.n,#rilInqBlock .ri-row a.n{font-weight:400;color:#111;text-decoration:underline}#rilPropBox .ri-row button.x,#rilInqBlock .ri-row button.x{color:#c0392b;font-weight:700}#rilInqBlock .ri-s,#rilPropBox .ri-s{display:flex;align-items:center;gap:8px;padding:10px 0}#rilInqBlock .ri-s label,#rilPropBox .ri-s label{font:14px Arial}#rilInqBlock .ri-s input,#rilPropBox .ri-s input{width:200px!important;flex:none}#rilInqBlock .ri-add,#rilPropBox .ri-add{cursor:pointer;display:inline-flex}#rilPropBox .ri-res,#rilInqBlock .ri-res{top:100%;left:48px;right:auto;width:320px}#rilPropBox .ri-head,#rilInqBlock .ri-head{display:flex;gap:6px;font:14px Arial;padding:8px 0}#rilInqBlock .ri-head span{width:110px}#rilInqBlock .ri-head .c1{flex:1;width:auto}#rilInqBlock .ri-row input[type=date]{width:110px}#rilInqBlock .ri-row input[type=checkbox]{width:110px;margin:0}';st.textContent+='@media(max-width:600px){#rilInqBlock .ri-s input,#rilPropBox .ri-s input{width:min(200px,55vw)!important;min-width:0}#rilInqBlock .ri-row{flex-wrap:wrap}#rilInqBlock .ri-head{flex-wrap:wrap}#rilInqBlock .ri-res,#rilPropBox .ri-res{left:4px;width:min(320px,78vw)}}';document.head.appendChild(st);

const WAI='<svg width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M8.5 7.5c.3-.5.8-.5 1-.1l.8 1.6c.1.3 0 .5-.3.8l-.4.5c.6 1.1 1.5 2 2.7 2.6l.5-.6c.2-.3.5-.3.8-.2l1.6.8c.4.2.4.6.1 1.1-.5.8-1.3 1.1-2.3.8-2.5-.8-4.6-2.9-5.3-5.3-.2-.8.1-1.5.8-2z"/></svg>';
const waMobile=t=>{for(const p of String(t||'').split(/[\/;,]| - /)){let d=p.replace(/[^0-9+]/g,'').replace(/^\+/,'').replace(/^00/,'');if(/^39/.test(d)&&d.length>=11)d=d.slice(2);if(/^3\d{8,9}$/.test(d))return '39'+d;}return '';};
const waOpen=(o,tel)=>{const n=waMobile(tel);if(n){window.open('https://wa.me/'+n,'_blank','noopener');return;}if(window.RighettoWhatsApp&&o&&o.id){RighettoWhatsApp.open({id:o.id});}else alert('Nessun cellulare per WhatsApp.');};
const waNum=t=>{const f=String(t||'').split(/[\/;,]| - /)[0].replace(/[^0-9+]/g,'').replace(/^\+/,'').replace(/^00/,'');return f?(/^39/.test(f)?f:(/^3\d{8,9}$/.test(f)?'39'+f:f)):''};
const firstMail=m=>String(m||'').split(/[\/;, ]+/).filter(x=>/@/.test(x))[0]||'';
const val=id=>{try{return $(id)?.value||''}catch(e){return ''}};
async function load(){
 const iid=val('editId');curId=iid;
 if(!iid||typeof sb==='undefined'){S.inq=[];S.amm=[];S.prop=[];return;}
 for(const R of ROLES){
  try{const r=await sb.from(R.tab).select('*,clienti(id,nome,telefono,email,note,indirizzo_cliente)').eq('immobile_id',iid).order('inizio',{ascending:true,nullsFirst:false});
   if(val('editId')!==iid)return;S[R.k]=(r.data||[]).map(x=>({...x,c:x.clienti||{}}));}catch(e){S[R.k]=[];}
 }
 try{const r=await sb.from('immobile_proprietari').select('cliente_id,ordine,clienti(id,nome,ragione_sociale,telefono,email)').eq('immobile_id',iid).order('ordine');
  if(val('editId')!==iid)return;let L=(r.data||[]).map(x=>({cliente_id:x.cliente_id,c:x.clienti||{}}));
  const mid=val('f_proprietario_id');
  if(mid&&!L.some(x=>String(x.cliente_id)===String(mid))){const m=await sb.from('clienti').select('id,nome,ragione_sociale,telefono,email').eq('id',mid).maybeSingle();if(m.data)L.unshift({cliente_id:mid,c:m.data,main:true});}
  else if(!mid&&val('f_proprietario_nome')){L.unshift({cliente_id:null,c:{nome:val('f_proprietario_nome')},main:true});}
  L.forEach(x=>{if(String(x.cliente_id)===String(mid))x.main=true;});
  S.prop=L;}catch(e){S.prop=[];}
 if(val('editId')===iid)loadedFor=iid;
}
async function act(k,o){
 if(k==='cal'){try{if(typeof showSection==='function')showSection('agenda');for(let i=0;i<20&&!(window.RighettoAgenda&&RighettoAgenda.newEvent);i++)await new Promise(r=>setTimeout(r,250));await new Promise(r=>setTimeout(r,500));await RighettoAgenda.newEvent({client_id:o.id,client:o.nome,phone:o.telefono,property_id:val('editId')||undefined,property:val('f_codice')||'',type:'gi-1'});}catch(err){alert('Agenda non pronta: riprova da Agenda.');}}
 else if(k==='wa'){waOpen(o,o.telefono);}
 else if(k==='mail'){if(window.RighettoEmailComposer)RighettoEmailComposer.open({clientIds:[o.id]});else alert('Email non disponibile.');}
}
function popHtml(R){
 const L=S[R.k];
 return '<h4>elenco '+(R.k==='inq'?'inquilini':'amministratori')+'</h4>'+(L.length?L.map((x,n)=>{const c=x.c,m=firstMail(c.email);
  return '<div style="padding:0;border:0"><a class="rilv-own" href="#" data-ri="'+n+'">'+esc(c.nome||'?')+'</a>'
  +((c.telefono||c.email)?'<div style="text-align:center;font:13px Arial;color:#333">'+esc(c.telefono||'')+(c.telefono&&c.email?' &middot; ':'')+esc(c.email||'')+'</div>':'')
  +(c.indirizzo_cliente?'<div style="text-align:center;font:12px Arial;color:#555">'+esc(c.indirizzo_cliente)+'</div>':'')
  +(c.note?'<div style="font:12px Arial;color:#555">'+esc(String(c.note).slice(0,140))+'</div>':'')
  +((x.inizio||x.fine)?'<div style="text-align:center;font:12px Arial;color:#333">'+(x.inizio?'dal '+fmt(x.inizio):'')+(x.fine?' al '+fmt(x.fine):'')+'</div>':'')
  +'<div class="ic">'+(c.id?'<a href="#" data-rk="cal" data-ri="'+n+'" title="Nuovo appuntamento">&#128197;</a>':'<span class="off">&#128197;</span>')+(c.id&&waNum(c.telefono)?'<a href="#" data-rk="wa" data-ri="'+n+'" title="WhatsApp">'+WAI+'</a>':'<span class="off">'+WAI+'</span>')+(c.id&&m?'<a href="#" data-rk="mail" data-ri="'+n+'" title="Email">&#9993;</a>':'<span class="off">&#9993;</span>')+'</div></div>';}).join(''):'<div>Nessun '+R.one+' collegato.</div>');
}
function bindPop(R,pop){
 pop.innerHTML=popHtml(R);
 pop.querySelectorAll('a.rilv-own').forEach(el=>el.onclick=e=>{e.preventDefault();const x=S[R.k][+el.dataset.ri];const cid=x?.cliente_id||x?.c?.id;if(cid)window.RighettoCliente?.openFromProperty?.(cid,el);});
 pop.querySelectorAll('a[data-rk]').forEach(el=>el.onclick=e=>{e.preventDefault();const x=S[R.k][+el.dataset.ri];if(x)act(el.dataset.rk,x.c);});
}
function header(w){
 const ico=w.querySelector('.rilv-ico'),ownB=w.querySelector('[data-rilv-owner]');
 if(!ico||!ownB)return;
 ownB.style.color='#1f5fbf';ownB.title='Proprietari (blu)';
 ROLES.forEach(R=>{
  let b=ico.querySelector('['+R.attr+']'),pop=ico.querySelector('['+R.pop+']');
  if(!b){b=document.createElement('button');b.type='button';b.setAttribute(R.attr,'1');b.title=R.title;b.setAttribute('aria-label',R.title);b.innerHTML=ownB.innerHTML;b.style.color=R.col;ico.insertBefore(b,ico.querySelector('.rilv-pop'));
   pop=document.createElement('div');pop.className='rilv-pop';pop.setAttribute(R.pop,'1');ico.appendChild(pop);
   const show=()=>{ico.querySelectorAll('.rilv-pop.on').forEach(p=>p.classList.remove('on'));pop.classList.add('on');};
   b.onmouseenter=show;b.onclick=()=>{const was=pop.classList.contains('on');ico.querySelectorAll('.rilv-pop.on').forEach(p=>p.classList.remove('on'));if(!was)pop.classList.add('on');};
   if(R.k==='inq'){const co=ico.querySelector('[data-rilv-owner]');}
  }
  bindPop(R,pop);
 });
 /* i bottoni esistenti (casa, proprietari) chiudono anche i popup nuovi */
 ico.querySelectorAll('[data-rilv-house],[data-rilv-owner]').forEach(b=>{if(b.dataset.riX)return;b.dataset.riX='1';const f=()=>ROLES.forEach(R=>ico.querySelector('['+R.pop+']')?.classList.remove('on'));b.addEventListener('mouseenter',f);b.addEventListener('click',f);});
}
function boxHtml(R){return '<div class="ri-box" data-box="'+R.k+'" data-col="'+R.col+'"><h4 style="background:'+R.col+'">'+R.lab+'</h4><div class="ri-s"><label>Cerca :</label><input type="text" autocomplete="off" data-q="'+R.k+'"><span class="ri-add" title="Aggiungi">'+ADD+'</span><div class="ri-res" data-res="'+R.k+'"></div></div><div class="ri-head"><span class="c1">Cognome e nome</span>'+(R.k==='inq'?'<span>Data inizio</span><span>Data fine</span><span>S.I.</span>':'')+'</div><div data-list="'+R.k+'"></div></div>';}
function block(){
 let blk=$('rilInqBlock');
 if(!blk){const anchor=$('proprietarioCard')?.parentElement;if(!anchor)return null;blk=document.createElement('div');blk.id='rilInqBlock';
  blk.innerHTML=ROLES.map(boxHtml).join('');
  anchor.parentElement.insertBefore(blk,anchor.nextSibling);
  const sec=anchor.closest('.ril-owner')||anchor.parentElement;let pb=$('rilPropBox');
  if(!pb){pb=document.createElement('div');pb.id='rilPropBox';pb.className='ri-wrap';pb.innerHTML=boxHtml(PROP);sec.insertBefore(pb,sec.firstChild);}
  ['input','change','keyup','keydown'].forEach(ev=>{blk.addEventListener(ev,e=>e.stopPropagation());$('rilPropBox').addEventListener(ev,e=>e.stopPropagation());});
  document.querySelectorAll('#rilInqBlock .ri-add,#rilPropBox .ri-add').forEach(a=>a.onclick=()=>a.parentElement.querySelector('input').focus());
  ROLES.concat([PROP]).forEach(R=>{const root=R.k==='prop'?$('rilPropBox'):blk;const inp=root.querySelector('[data-q="'+R.k+'"]'),res=root.querySelector('[data-res="'+R.k+'"]');let tm;
   inp.oninput=()=>{clearTimeout(tm);const q=inp.value.replace(/[,()%*\\]/g,' ').trim();if(q.length<2){res.style.display='none';return;}tm=setTimeout(async()=>{try{const r=await sb.from('clienti').select('id,nome,telefono,email').or('nome.ilike.%'+q+'%,email.ilike.%'+q+'%,telefono.ilike.%'+q+'%').limit(12);const L=r.data||[];res.innerHTML=L.length?L.map(c=>'<div data-cid="'+esc(c.id)+'">'+esc(c.nome||'?')+' <small style="color:#666">'+esc(c.telefono||c.email||'')+'</small></div>').join(''):'<div style="cursor:default">Nessun cliente trovato</div>';res.style.display='block';res.querySelectorAll('[data-cid]').forEach(d=>d.onclick=()=>add(R,d.dataset.cid,inp,res));}catch(e){}},300);};
   document.addEventListener('click',e=>{if(!root.contains(e.target))res.style.display='none';});
  });
 }
 return blk;
}
async function add(R,cid,inp,res){
 const iid=val('editId');if(!iid){alert("Salva prima l'immobile.");return;}
 if(S[R.k].some(x=>String(x.cliente_id)===String(cid))){res.style.display='none';inp.value='';return;}
 let ins={immobile_id:iid,cliente_id:cid};
 if(R.k==='prop'){ins.ordine=S.prop.length;}
 const r=await sb.from(R.tab).insert(ins);
 if(r.error){alert('Collegamento non riuscito: '+r.error.message);return;}
 if(R.k==='prop'&&!val('f_proprietario_id')){const c=await sb.from('clienti').select('id,nome,ragione_sociale,telefono,email').eq('id',cid).maybeSingle();if(c.data){const set=(i,v)=>{const e=$(i);if(e)e.value=v||'';};set('f_proprietario_id',c.data.id);set('f_proprietario_nome',c.data.nome||c.data.ragione_sociale);set('f_proprietario_tel',c.data.telefono);set('f_proprietario_email',c.data.email);await sb.from('immobili').update({proprietario_id:c.data.id,proprietario_nome:c.data.nome||c.data.ragione_sociale||null,proprietario_tel:c.data.telefono||null,proprietario_email:c.data.email||null}).eq('id',iid);}}
 inp.value='';res.style.display='none';await refresh();
}
async function removeProp(x){
 const iid=val('editId');
 if(x.cliente_id){const r=await sb.from('immobile_proprietari').delete().eq('immobile_id',iid).eq('cliente_id',x.cliente_id);if(r.error){alert('Rimozione non riuscita: '+r.error.message);return false;}}
 if(x.main){['f_proprietario_id','f_proprietario_nome','f_proprietario_tel','f_proprietario_email','f_proprietario_search'].forEach(i=>{const e=$(i);if(e)e.value='';});
  const r=await sb.from('immobili').update({proprietario_id:null,proprietario_nome:null,proprietario_tel:null,proprietario_email:null}).eq('id',iid);if(r.error){alert('Rimozione non riuscita: '+r.error.message);return false;}}
 return true;
}
function renderList(){
 const blk=$('rilInqBlock');if(!blk)return;
 ROLES.concat([PROP]).forEach(R=>{
  const box=document.querySelector('[data-list="'+R.k+'"]');if(!box)return;
  if(!curId){box.innerHTML='<div class="ri-empty">Salva l\u2019immobile per collegare '+(R.k==='inq'?'gli inquilini':'l\u2019amministratore')+'.</div>';return;}
  const L=S[R.k];
  if(R.k==='prop'){box.innerHTML=L.map((x,n)=>'<div class="ri-row" data-n="'+n+'"><a class="n" href="#">'+esc(x.c.nome||x.c.ragione_sociale||'?')+'</a><button class="x" title="Togli">&#10005;</button></div>').join('');
   box.querySelectorAll('.ri-row').forEach(row=>{const x=L[+row.dataset.n];row.querySelector('a.n').onclick=e=>{e.preventDefault();if(x.cliente_id)window.RighettoCliente?.openFromProperty?.(x.cliente_id,row.querySelector('a.n'));};row.querySelector('.x').onclick=async()=>{if(await removeProp(x))await refresh();};});return;}
  box.innerHTML=L.length?L.map((x,n)=>'<div class="ri-row" data-n="'+n+'"><a class="n" href="#">'+esc(x.c.nome||'?')+'</a>'+(R.k==='inq'?'<input type="date" data-f="inizio" value="'+esc(x.inizio||'')+'"><input type="date" data-f="fine" value="'+esc(x.fine||'')+'"><input type="checkbox" data-f="si" '+(x.scadenza_intermedia?'checked':'')+'>':'')+'<button class="x" title="Rimuovi il collegamento">&#10005;</button></div>').join(''):'';
  box.querySelectorAll('.ri-row').forEach(row=>{const x=L[+row.dataset.n];
   row.querySelector('a.n').onclick=e=>{e.preventDefault();if(x.cliente_id)window.RighettoCliente?.openFromProperty?.(x.cliente_id,row.querySelector('a.n'));};
   const sv=async()=>{const ini=row.querySelector('[data-f=inizio]').value||null,fin=row.querySelector('[data-f=fine]').value||null;if(ini&&fin&&fin<ini){alert('La data fine non puo\u2019 essere prima dell\u2019inizio.');return;}
    const upd={inizio:ini,fine:fin,aggiornato_il:new Date().toISOString()};if(R.si){upd.scadenza_intermedia=!!row.querySelector('[data-f=si]')?.checked;}if(R.k==='inq'){delete upd.aggiornato_il;upd.aggiornato_il=new Date().toISOString();}
    const r=await sb.from(R.tab).update(upd).eq('id',x.id);if(r.error){alert('Salvataggio non riuscito: '+r.error.message);return;}await refresh();};
   row.querySelectorAll('input').forEach(i=>i.onchange=sv);
   row.querySelector('.x').onclick=async()=>{const r=await sb.from(R.tab).delete().eq('id',x.id);if(r.error){alert('Rimozione non riuscita: '+r.error.message);return;}await refresh();};
  });
 });
}
async function refresh(){await load();renderList();const w=document.querySelector('#sec-nuovo .rilv');if(w)header(w);}
let busy=false,lastKey='',retries=0,loadedFor='',busySince=0;
function placeProp(){const pb=$('rilPropBox'),o=document.querySelector('.ril-owner');if(pb&&o&&pb.parentElement!==o)o.insertBefore(pb,o.firstChild);}
async function sync(){
 if(busy)return;const iid=val('editId');const w=document.querySelector('#sec-nuovo .rilv');
 const blkOk=!!block();placeProp();
 const key=iid+'|'+(w?1:0)+'|'+(w&&w.querySelector('[data-rilv-tenant]')?1:0);
 if(key===lastKey)return;
 busy=true;busySince=Date.now();try{
  if(iid!==curId||!lastKey.startsWith(iid+'|')){await load();}
  lastKey=iid+'|'+(w?1:0)+'|'+(w&&w.querySelector('[data-rilv-tenant]')?1:0);
  renderList();if(w){header(w);lastKey=iid+'|1|1';}
 }catch(e){}finally{busy=false;setTimeout(()=>{if(busy||retries>=5)return;const w2=document.querySelector('#sec-nuovo .rilv');if(val('editId')&&w2&&(!w2.querySelector('[data-rilv-tenant]')||curId!==val('editId'))){retries++;lastKey='';sync();}else retries=0;},600);}
}
let q=false;
new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;sync();},300);}).observe(document.body,{childList:true,subtree:true});
sync();
/* rete di sicurezza: se la scheda e' aperta ma i dati non sono ancora arrivati (prima lettura lenta), riprova */
setInterval(()=>{if(busy&&Date.now()-busySince>25000)busy=false;const iid=val('editId');if(!iid||busy)return;const w=document.querySelector('#sec-nuovo .rilv');if(!w||!w.querySelector('.rilv-ico'))return;if(loadedFor!==iid||!w.querySelector('[data-rilv-tenant]')){lastKey='';retries=0;sync();}},2000);
})();
