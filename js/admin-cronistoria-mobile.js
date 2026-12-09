/* Cronistoria su telefono (max 760px): solo righe colorate col colore del tipo evento.
   Scheda cliente: codice immobile + data. Scheda immobile: cliente + data. Codice/cliente apre la scheda. Desktop invariato. */
(function(){
'use strict';
if(window.__cronMobile)return;window.__cronMobile=true;
const st=document.createElement('style');st.id='cronistoriaMobile';
st.textContent='@media (max-width:760px){'+
'.rcs .rch-legend,.rcs .rch-types,.rcs .rch-filters,.rcs .rch-selection,.rcs .rcs-note,#ril-panel-cronistoria .rch-legend,#ril-panel-cronistoria .rch-types,#ril-panel-cronistoria .rch-filters,#ril-panel-cronistoria .rch-selection,#ril-panel-cronistoria .rcs-note,#ril-panel-cronistoria .ich-bar,#ril-panel-cronistoria [data-ich-reload],#ril-panel-cronistoria [data-ich-count],#ril-panel-cronistoria [data-ich-status],.rcs [data-history-status],.rcs [data-history-reload]{display:none!important}'+
'.rch-table thead,.rch-table tr[data-history-id] td:nth-child(1),.rch-table tr[data-history-id]:not([data-pid]) td:nth-child(3),.rch-table tr[data-history-id] td:nth-child(5),.rch-table tr[data-history-id] td:nth-child(6),.rch-table tr[data-history-id] td:nth-child(7){display:none!important}'+
'.rch-table,.rch-table tbody{display:block;width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box}.rch-table tr[data-history-id]{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 4px;padding:8px 10px;border-radius:6px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;background:var(--tc)!important;color:var(--tf)!important}'+
'.rch-table tr[data-history-id] td:nth-child(2),.rch-table tr[data-history-id] td:nth-child(4),.rch-table tr[data-pid] td:nth-child(3){display:block!important;border:0!important;padding:0!important;background:transparent!important;color:inherit!important;font-size:12px!important;line-height:1.25;min-width:0}'+
'.rch-table tr[data-history-id] td:nth-child(4){order:1;font-weight:700;text-decoration:underline;flex:1 1 0;overflow-wrap:anywhere}.rch-table tr[data-history-id] td:nth-child(2){order:2;white-space:nowrap}.rch-table tr[data-pid] td:nth-child(3){order:3;white-space:nowrap}'+
'.rch-scroll{overflow:visible!important;max-width:100%!important;min-width:0!important}}';
document.head.appendChild(st);
document.addEventListener('click',function(e){
 if(!window.matchMedia('(max-width:760px)').matches)return;
 const td=e.target.closest&&e.target.closest('.rch-table tr[data-history-id] td:nth-child(4)');if(!td)return;
 const tr=td.parentElement,cid=tr.dataset.cid,pid=tr.dataset.pid;
 e.preventDefault();e.stopImmediatePropagation();
 if(cid&&typeof window.editCliente==='function')window.editCliente(cid);
 else if(pid&&typeof window.editImmobile==='function')window.editImmobile(pid);
},true);
})();
