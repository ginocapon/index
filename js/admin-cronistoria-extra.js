/* Cronistoria (immobile e cliente): 1) riga intera colorata col colore del tipo evento; 2) intestazione desktop leggibile; 3) pulsante "Stampa PDF" con scelta dei tipi evento e testata immobile/proprietario. Solo lettura: non scrive nulla. */
(function(){'use strict';
if(window.__rchExtra)return;window.__rchExtra=true;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=document.createElement('style');
st.textContent=
'.rch-table tr[data-history-id] td:first-child{border-left:10px solid var(--rch-c,#999)}'+
'@media(min-width:861px){#ril-panel-cronistoria .rch-table th:nth-child(1){width:52px;min-width:52px;padding:10px 4px;text-align:center}#ril-panel-cronistoria .rch-table th:nth-child(2){min-width:110px;white-space:nowrap}#ril-panel-cronistoria .rch-table th:nth-child(3){min-width:90px;white-space:nowrap}#ril-panel-cronistoria .rch-table th button{white-space:nowrap;display:inline-block;width:auto;min-width:0;padding:6px 10px;line-height:1.2}#ril-panel-cronistoria .rch-table th:nth-child(1) button{padding:4px 6px}}'+
'[data-rch-pdf]{margin-left:8px;padding:8px 14px;border:1px solid #0b5d46;background:#0b5d46;color:#fff;cursor:pointer;font:600 13px Arial}'+
'.rch-pdf-dlg{position:fixed;inset:0;background:#0009;z-index:19500;display:flex;align-items:center;justify-content:center}.rch-pdf-dlg>div{background:#fff;max-width:560px;width:92%;max-height:88vh;overflow:auto;padding:20px;font:14px Arial;color:#133}.rch-pdf-dlg h3{margin:0 0 10px}.rch-pdf-dlg label{display:flex;gap:8px;align-items:center;padding:5px 8px;margin:3px 0;border-left:10px solid var(--c);background:var(--b)}.rch-pdf-dlg .a{display:flex;gap:8px;margin-top:14px;justify-content:flex-end}.rch-pdf-dlg button{padding:9px 16px;border:1px solid #0b5d46;background:#fff;cursor:pointer}.rch-pdf-dlg button.p{background:#0b5d46;color:#fff}';
document.head.append(st);
function lum(c){const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||'');if(!m)return 255;return .299*m[1]+.587*m[2]+.114*m[3];}
function fg(c){return lum(c)<150?'#fff':'#111';}
function tint(c){const m=/^#?([0-9a-f]{6})$/i.exec((c||'').trim()),rgb=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||'');let r,g,b;if(m){r=parseInt(m[1].slice(0,2),16);g=parseInt(m[1].slice(2,4),16);b=parseInt(m[1].slice(4,6),16);}else if(rgb){r=+rgb[1];g=+rgb[2];b=+rgb[3];}else return null;const k=.72;return 'rgb('+[r,g,b].map(x=>Math.round(x*(1-k)+255*k)).join(',')+')';}
function typeOf(tr){const b=tr.querySelector('td:nth-child(5) b');if(!b)return {name:'',color:''};if(!tr.dataset.rchc)tr.dataset.rchc=b.style.borderLeftColor||(tr.style.background?getComputedStyle(tr).backgroundColor:'');return {name:b.textContent.replace(/^\s*Tipo evento:\s*/i,'').trim(),color:tr.dataset.rchc};}
function paint(root){(root||document).querySelectorAll('.rch-table tr[data-history-id]').forEach(tr=>{const t=typeOf(tr);if(!t.color)return;tr.style.setProperty('background',t.color,'important');tr.style.setProperty('--rch-c',t.color);tr.querySelectorAll('td').forEach(td=>td.style.setProperty('color',fg(t.color),'important'));tr.querySelectorAll('td b').forEach(b=>b.style.setProperty('border-left-color',fg(t.color)==='#fff'?'#fff':'#111','important'));});}
let q=false;new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;paint();addBtn();},120);}).observe(document.body,{childList:true,subtree:true});
function addBtn(){document.querySelectorAll('#ril-panel-cronistoria .rch-filters,.rcs .rch-filters').forEach(f=>{if(f.querySelector('[data-rch-pdf]'))return;const b=document.createElement('button');b.type='button';b.dataset.rchPdf='1';b.textContent='Stampa PDF';b.onclick=()=>dialog(f.closest('#ril-panel-cronistoria,.rcs'));f.append(b);});}
const val=id=>{const x=document.getElementById('f_'+id);return x?String(x.value||'').trim():'';};
function dialog(panel){
 const rows=[...panel.querySelectorAll('.rch-table tr[data-history-id]')];
 const types=new Map();rows.forEach(tr=>{const t=typeOf(tr);if(!t.name)return;const o=types.get(t.name)||{color:t.color,n:0};o.n++;types.set(t.name,o);});
 const d=document.createElement('div');d.className='rch-pdf-dlg';
 d.innerHTML='<div><h3>Stampa PDF della cronistoria</h3><p style="margin:0 0 8px">Scegli i tipi di evento da includere ('+rows.length+' eventi nel filtro attuale). Il PDF si salva dalla finestra di stampa (Salva come PDF).</p>'+
 [...types].map(([n,o],i)=>'<label style="--c:'+esc(o.color)+';--b:'+esc(o.color||'#eee')+';color:'+fg(o.color)+'"><input type="checkbox" checked data-t="'+esc(n)+'">'+esc(n)+' ('+o.n+')</label>').join('')+
 '<label style="--c:#999;--b:#f4f4f4;margin-top:10px"><input type="checkbox" checked data-txt> Includi il testo delle note</label><label style="--c:#999;--b:#f4f4f4"><input type="checkbox" checked data-cli> Mostra anche il nome del cliente/immobile (colonna)</label>'+
 '<div class="a"><button data-all>Tutti</button><button data-none>Nessuno</button><button data-x>Annulla</button><button class="p" data-go>Apri anteprima di stampa</button></div></div>';
 document.body.append(d);
 d.querySelector('[data-x]').onclick=()=>d.remove();
 d.querySelector('[data-all]').onclick=()=>d.querySelectorAll('[data-t]').forEach(x=>x.checked=true);
 d.querySelector('[data-none]').onclick=()=>d.querySelectorAll('[data-t]').forEach(x=>x.checked=false);
 d.querySelector('[data-go]').onclick=()=>{const sel=new Set([...d.querySelectorAll('[data-t]:checked')].map(x=>x.dataset.t));const cli=d.querySelector('[data-cli]').checked,txt=d.querySelector('[data-txt]').checked;d.remove();printDoc(panel,rows,sel,cli,txt);};
}
async function owners(){try{const iid=(document.getElementById('editId')||{}).value;if(!iid||typeof sb==='undefined')return '';const po=await sb.from('immobile_proprietari').select('cliente_id,ordine').eq('immobile_id',iid).order('ordine');const ids=(po.data||[]).map(x=>x.cliente_id);if(!ids.length)return '';const cl=await sb.from('clienti').select('id,nome,telefono,email').in('id',ids);const m={};(cl.data||[]).forEach(c=>m[c.id]=c);return ids.filter(i=>m[i]).map(i=>{const c=m[i];return esc(c.nome)+(c.telefono?' - tel. '+esc(c.telefono):'')+(c.email?' - '+esc(c.email):'');}).join('<br>');}catch(e){return '';}}
async function printDoc(panel,rows,sel,cli,txt){const isCli=!panel.matches('#ril-panel-cronistoria');const ow=isCli?'':await owners();
 const tip=val('tipologia'),sup=val('superficie');const cod=val('codice'),ind=val('indirizzo'),com=val('comune'),pr=val('prezzo');
 const title=(document.querySelector('.rilv-top h1,.rilv-top h2,.rilv-top h3')||{}).textContent||'';
 const from=(panel.querySelector('[data-hfrom]')||{}).value||'',to=(panel.querySelector('[data-hto]')||{}).value||'';
 const body=rows.filter(tr=>sel.has(typeOf(tr).name)).map(tr=>{const td=[...tr.children];const t=typeOf(tr);const note=td[4]?td[4].innerText.replace(/^\s*Tipo evento:[^\n]*\n?/i,'').trim():'';
  return '<tr style="background:'+esc(t.color||'#fff')+';color:'+fg(t.color)+'"><td>'+esc(td[1].innerText)+'</td><td>'+esc(td[2].innerText)+'</td>'+(cli?'<td>'+esc(td[3].innerText)+'</td>':'')+'<td><b style="border-left:6px solid '+fg(t.color)+';padding-left:6px">'+esc(t.name)+'</b>'+(txt?'<br>'+esc(note).replace(/\n/g,'<br>'):'')+'</td><td>'+esc(td[5]?td[5].innerText:'')+'</td></tr>';}).join('');
 const gv=id=>{const x=document.getElementById(id);return x?String(x.value||'').trim():'';};
 const hdr=isCli?'<b>Cliente:</b> '+esc(((panel.closest('.rcs-d')||panel).querySelector('h1,h2,h3')||{}).textContent||gv('clienteNome')||gv('clienteRagioneSociale'))+(gv('clienteEmail')?'<br><b>Email:</b> '+esc(gv('clienteEmail')):''):'<b>Immobile:</b> '+esc(cod)+'<br><b>Indirizzo:</b> '+esc([ind,com].filter(Boolean).join(', '))+(tip?'<br><b>Tipologia:</b> '+esc(tip)+(sup?' - '+esc(sup)+' mq':''):'')+(pr?'<br><b>Prezzo:</b> '+esc(pr)+' &euro;':'')+'<br><b>Proprietario:</b> '+(ow||'non indicato');
 const w=window.open('','_blank');if(!w){alert('Consenti le finestre pop-up per stampare.');return;}
 w.document.write('<!doctype html><meta charset="utf-8"><title>Cronistoria '+(isCli?'cliente':'immobile '+esc(cod))+'</title><style>body{font:12px Arial;color:#111;margin:18px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:2px 0 10px;color:#0b5d46}.h{border:1px solid #0b5d46;padding:10px;margin:10px 0}table{border-collapse:collapse;width:100%}td,th{border-bottom:2px solid #fff;padding:6px;vertical-align:top;text-align:left}th{background:#0b5d46;color:#fff}@media print{body{margin:8mm}tr{page-break-inside:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style>'+
 '<h1>Gruppo Immobiliare Righetto di Capon Gino</h1><h2>'+(isCli?'Sintesi dell\'operato per il cliente':'Attivita\' svolta sull\'immobile')+'</h2><div class="h">'+hdr+'<br><b>Periodo:</b> '+esc((from||'inizio')+' - '+(to||'oggi'))+' &middot; Stampato il '+esc(new Date().toLocaleDateString('it-IT'))+'</div>'+
 '<table><thead><tr><th>Data</th><th>Orario</th>'+(cli?'<th>'+(isCli?'Immobile':'Cliente')+'</th>':'')+'<th>Attivita\'</th><th>Agente</th></tr></thead><tbody>'+body+'</tbody></table>');
 w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch(e){}},400);
}
paint();addBtn();
})();
