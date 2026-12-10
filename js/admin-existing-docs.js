/* Scelta di un documento GIA' presente negli allegati di immobili/cliente, da usare in email e WhatsApp. Nessuna copia: si legge il file esistente, l'originale non viene toccato. */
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
  const none=!items.length;
  if(none&&methods)h=h.replace(/Scegli 1 file gia[^<]*<\/p>/,'Nessun file salvato: allega un file nuovo.</p>');
  h+='<p data-m style="color:#a50;font-size:13px;margin:8px 0 0"></p>'+(methods?'<div style="display:flex;gap:8px;margin-top:8px"><button data-me="email" style="flex:1;padding:10px;background:#0b5d46;color:#fff;border:0;font-size:15px;cursor:pointer">Invia per email</button><button data-me="wa" style="flex:1;padding:10px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Invia per WhatsApp</button></div>':'<button data-ok style="margin-top:8px;width:100%;padding:10px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Usa questo file</button>')+'</div>';
  ov.innerHTML=h;document.body.append(ov);const $=q=>ov.querySelector(q);
  const close=v=>{ov.remove();res(v);};
  $('[data-x]').onclick=()=>close(null);
  ov.querySelectorAll('[data-me]').forEach(b=>b.onclick=()=>{if(none){close({action:b.dataset.me,ref:null});return;}const r=ov.querySelector('input[name=redp]:checked');if(!r){$('[data-m]').textContent='Scegli un file.';return;}const it=items[+r.value];const nome=it.d.nome||it.p.split('/').pop();close({action:b.dataset.me,ref:{path:it.p,nome,dimensione:it.d.dimensione||0,tipo:(nome.split('.').pop()||'FILE').toUpperCase(),existing:true}});});
  const okb=$('[data-ok]');if(okb)okb.onclick=async()=>{const r=ov.querySelector('input[name=redp]:checked');if(!r){$('[data-m]').textContent='Scegli un file.';return;}const it=items[+r.value];$('[data-m]').textContent='Lettura del file...';
   try{let b;if(isB2(it.p))b=await b2Get(it.p);else{const dl=await sb.storage.from('documenti').download(it.p);if(dl.error||!dl.data)throw dl.error||Error('file non leggibile');b=dl.data;}if(b.size>MAXB)throw Error('file oltre 10 MB');
    const nome=it.d.nome||it.p.split('/').pop();const f=new File([b],nome,{type:b.type||'application/octet-stream'});
    close({file:f,ref:{path:it.p,nome,dimensione:b.size,tipo:(nome.split('.').pop()||'FILE').toUpperCase(),existing:true}});}
   catch(e){$('[data-m]').textContent='Errore: '+(e.message||e);}};
 });
}
async function b2Get(key){const a=await sb.auth.getSession();if(a.error||!a.data?.session)throw Error('Sessione scaduta: rientra nell\'area admin.');const r=await fetch(SUPABASE_URL+'/functions/v1/b2-link',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.data.session.access_token,apikey:SUPABASE_KEY},body:JSON.stringify({key,inline:true})});const j=await r.json().catch(()=>({}));if(r.status===413||j.error==='troppo_grande')throw Error('il file supera 10 MB ('+((j.dimensione||0)/1048576).toFixed(1)+' MB): troppo grande per email/WhatsApp');if(!r.ok||!j.base64)throw Error(j.error||'file non leggibile');const bin=atob(j.base64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:j.type||'application/octet-stream'});}
const isB2=p=>/^vecchio-sistema(?:-clienti)?\//.test(p||'');
async function fetchOne(ref){if(isB2(ref.path)){const b=await b2Get(ref.path);const f=new File([b],ref.nome,{type:b.type||'application/octet-stream'});return {file:f,ref:{...ref,dimensione:b.size,existing:true}};}const dl=await sb.storage.from('documenti').download(ref.path);if(dl.error||!dl.data)throw dl.error||Error('file non leggibile');const b=dl.data;if(b.size>MAXB)throw Error('file oltre 10 MB');const f=new File([b],ref.nome,{type:b.type||'application/octet-stream'});return {file:f,ref:{...ref,dimensione:b.size,existing:true}};}
async function sendFrom(o){const r=await pick({...o,methods:true});if(!r)return;if(r.action==='email')return window.RighettoEmailComposer.open({clientIds:o.clientIds||[],propertyIds:o.propertyIds||[],existing:r.ref||undefined});return window.RighettoWaFile.open({clientId:(o.clientIds||[])[0]||null,propertyIds:o.propertyIds||[],existing:r.ref||undefined});}
window.RighettoExistingDocs={pick,fetchOne,sendFrom};
/* pulsante "Invia file esistente" dentro gli Allegati di immobile e scheda cliente */
const BTN='font-size:15px !important;font-weight:bold;padding:0 16px !important;height:32px;box-sizing:border-box;margin:6px 8px;cursor:pointer;background:#0bbf3a !important;color:#fff !important;border:0 !important;border-radius:3px';
function mk(fn,label){const b=document.createElement('button');b.type='button';b.className='red-send';b.style.cssText=BTN;b.textContent=label||'Invia file esistente (email / WhatsApp)';b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();fn();};return b;}
function scan(){
 const ip=document.getElementById('ril-panel-allegati');const eid=document.getElementById('editId');
 if(ip&&eid&&eid.value&&!ip.querySelector('.red-send')){ip.prepend(mk(()=>sendFrom({propertyIds:[document.getElementById('editId').value]})));}
 else if(ip&&ip.querySelector('.red-send')&&(!eid||!eid.value))ip.querySelector('.red-send').remove();
 document.querySelectorAll('[data-attachment-count]').forEach(h=>{if(h.parentNode.querySelector('.red-send')||h.parentNode.querySelector('.red-new'))return;let n=h,id=null;while(n&&!id){const x=n.querySelector&&n.querySelector('[data-client-id]');if(x&&x.dataset.clientId)id=x.dataset.clientId;n=n.parentElement;}if(!id)return;const b=mk(()=>sendFrom({clientIds:[id]}));const bm=mk(()=>{if(window.RighettoEmailComposer)RighettoEmailComposer.open({clientIds:[id]});},'Email con file nuovo');const bw=mk(()=>{if(window.RighettoWaFile)RighettoWaFile.open({clientId:id,propertyIds:[]});},'WhatsApp con file nuovo');bm.className=bw.className='red-new';h.after(b);b.after(bm);bm.after(bw);});
}
function paint(){document.querySelectorAll('button').forEach(b=>{if(/^\+ nuova richiesta$/i.test((b.textContent||'').trim())&&b.dataset.azz!=='2'){b.dataset.azz='2';b.style.setProperty('font-size','15px','important');b.style.setProperty('padding','4px 12px','important');b.style.setProperty('height','32px','important');b.style.setProperty('background','#0b5d46','important');b.style.setProperty('color','#fff','important');b.style.setProperty('border','0','important');b.style.setProperty('font-weight','bold','important');}});}
let pend=false;new MutationObserver(()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;try{scan();paint();}catch(e){}},400);}).observe(document.body,{childList:true,subtree:true});
setTimeout(scan,800);
})();
