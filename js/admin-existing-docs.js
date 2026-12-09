/* Scelta di un documento GIA' presente negli allegati di immobili/cliente, da usare in email e WhatsApp. Nessuna copia: si legge il file esistente, l'originale non viene toccato. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAXB=10*1024*1024;
const pathOf=u=>{const m=String(u||'').match(/\/storage\/v1\/object\/(?:public|authenticated|sign)\/documenti\/([^?#]+)/);return m?decodeURIComponent(m[1]):null;};
async function pick({clientIds=[],propertyIds=[]}={}){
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
   for(const d of docs){const p=pathOf(d.url);const ok=!!p&&!(d.dimensione>MAXB);const i=items.length;items.push({d,p});any=any||ok;
    h+='<label style="display:flex;gap:6px;padding:4px 6px;border-bottom:1px solid #eef;'+(ok?'cursor:pointer':'color:#999')+'"><input type="radio" name="redp" value="'+i+'" '+(ok?'':'disabled')+' style="width:auto"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(d.nome||p||'file')+'</span><span style="font-size:12px;color:#777">'+esc(d.tipo||'')+(d.dimensione?' '+Math.ceil(d.dimensione/1024)+' KB':'')+(ok?'':(p?' troppo grande':' non allegabile'))+'</span></label>';}
   h+='</div>';}
  h+='<p data-m style="color:#a50;font-size:13px;margin:8px 0 0"></p><button data-ok style="margin-top:8px;width:100%;padding:10px;background:#0b8a2f;color:#fff;border:0;font-size:15px;cursor:pointer">Usa questo file</button></div>';
  ov.innerHTML=h;document.body.append(ov);const $=q=>ov.querySelector(q);
  const close=v=>{ov.remove();res(v);};
  $('[data-x]').onclick=()=>close(null);
  $('[data-ok]').onclick=async()=>{const r=ov.querySelector('input[name=redp]:checked');if(!r){$('[data-m]').textContent='Scegli un file.';return;}const it=items[+r.value];$('[data-m]').textContent='Lettura del file...';
   try{const dl=await sb.storage.from('documenti').download(it.p);if(dl.error||!dl.data)throw dl.error||Error('file non leggibile');const b=dl.data;if(b.size>MAXB)throw Error('file oltre 10 MB');
    const nome=it.d.nome||it.p.split('/').pop();const f=new File([b],nome,{type:b.type||'application/octet-stream'});
    close({file:f,ref:{path:it.p,nome,dimensione:b.size,tipo:(nome.split('.').pop()||'FILE').toUpperCase(),existing:true}});}
   catch(e){$('[data-m]').textContent='Errore: '+(e.message||e);}};
 });
}
window.RighettoExistingDocs={pick};
})();
