// Tab righettoimmobiliare.it/admin.html (sessione Gino). __HASHES__ = mappa idbase->sha256 dal censimento.
// Solo PATCH di source_payload.row_hash (merge, nessun altro campo). Annunciare sempre al parent.
const H=__HASHES__;
const tok=(await sb.auth.getSession()).data.session.access_token;
const hd={apikey:sb.supabaseKey,Authorization:'Bearer '+tok,'Content-Type':'application/json'};
const B='https://qwkwkemuabfwvwuqrxlu.supabase.co/rest/v1/agenda_events';
const rows=await (await fetch(B+'?source=eq.gestionaleimmobiliare.it&deleted_at=is.null&starts_at=gte.2026-11-27T00:00:00Z&select=id,source_id,source_payload',{headers:hd})).json();
let ok=0,skip=0,err=0;
for(const r of rows){
  const b=String(r.source_id).replace('gestionale:','');const h=H[b];
  if(!h){skip++;continue;}
  if(r.source_payload&&r.source_payload.row_hash===h){skip++;continue;}
  const p=Object.assign({},r.source_payload||{},{row_hash:h});
  const x=await fetch(B+'?id=eq.'+r.id,{method:'PATCH',headers:hd,body:JSON.stringify({source_payload:p})});
  x.ok?ok++:err++;
}
return {rows:rows.length,patched:ok,skipped:skip,errors:err};
