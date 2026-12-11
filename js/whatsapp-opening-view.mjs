const fmt=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',dateStyle:'short',timeStyle:'short'});
export async function readOpeningTrace({db,principal,clientId=null,start=null,end=null,alive=()=>true}){
 if(!principal||!alive())return;
 const u=await db.auth.getUser();if(!alive()||u.error||u.data?.user?.id!==principal)return;
 let req=db.from('whatsapp_opening_trace').select('id,client_id,created_at,event,send_verified,clienti(nome)').eq('actor',principal).eq('event','whatsapp_launch').eq('send_verified',false);
 if(clientId)req=req.eq('client_id',clientId);if(start)req=req.gte('created_at',start);if(end)req=req.lt('created_at',end);
 const r=await req.order('created_at',{ascending:false}).limit(31);if(!alive())return;
 if(r.error||!Array.isArray(r.data))throw Error('Aperture non leggibili');
 return r.data.slice(0,30).filter(e=>e.id&&e.client_id&&Number.isFinite(Date.parse(e.created_at))&&e.event==='whatsapp_launch'&&e.send_verified===false&&(!clientId||e.client_id===clientId));
}
