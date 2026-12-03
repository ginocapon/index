/* Elenco clienti: 3 icone per numero come il vecchio gestionale (QR chiamata, SMS via QR, WhatsApp).
   Nessun invio automatico: il WhatsApp apre il modulo gia' esistente (registrazione nello storico del cliente).
   QR chiamata: bottone "Salva telefonata" scrive una riga nello storico solo al click. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let qrReady=null;
function loadQr(){if(window.QRCode)return Promise.resolve();return qrReady||(qrReady=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='js/vendor/qrcode.min.js?v=20261203';s.onload=ok;s.onerror=()=>ko(Error('QR non disponibile'));document.head.append(s);}));}
function clean(n){let x=String(n||'').replace(/[\s().-]/g,'');if(x.startsWith('0039'))x='+'+x.slice(2);if(!x.startsWith('+')&&/^3\d{8,9}$/.test(x))x='+39'+x;return x;}
async function qr(kind,id,number){
 await loadQr();const num=clean(number);
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#0009;z-index:19000;display:flex;align-items:center;justify-content:center';
 ov.innerHTML='<div style="background:#fff;padding:24px;min-width:320px;text-align:center;position:relative;font:15px Arial"><button data-x style="position:absolute;top:6px;right:10px;border:0;background:none;font-size:22px;cursor:pointer" aria-label="Chiudi">×</button><h3 style="margin:0 0 6px">'+(kind==='sms'?'QR SMS':'QR chiamata')+'</h3><div>'+esc(num)+'</div><div data-qr style="margin:14px auto;display:inline-block"></div><div data-st style="min-height:20px;font-size:13px"></div><div data-act></div></div>';
 document.body.append(ov);const close=()=>ov.remove();ov.querySelector('[data-x]').onclick=close;ov.onclick=e=>{if(e.target===ov)close();};
 new QRCode(ov.querySelector('[data-qr]'),{text:(kind==='sms'?'sms:':'tel:')+num,width:240,height:240,correctLevel:QRCode.CorrectLevel.M});
 ov.querySelector('[data-st]').textContent='Inquadra con il telefono per '+(kind==='sms'?'scrivere un SMS':'chiamare')+'.';
 if(kind==='call'){const b=document.createElement('button');b.textContent='Salva telefonata';b.style.cssText='margin-top:10px;padding:10px 20px;border:0;background:#0b5d46;color:#fff;cursor:pointer';b.onclick=async()=>{b.disabled=true;try{const u=await sb.auth.getUser();const r=await sb.from('cliente_cronistoria').insert([{cliente_id:id,tipo:'nota',testo:'Telefonata al '+num+' (da QR, elenco clienti)',autore:u.data?.user?.email||null}]);if(r.error)throw r.error;ov.querySelector('[data-st]').textContent='Telefonata salvata nello storico del cliente.';b.remove();}catch(e){b.disabled=false;ov.querySelector('[data-st]').textContent='Non salvata: '+(e.message||e);}};ov.querySelector('[data-act]').append(b);}
}
function html(id,number){const a='style="border:1px solid #b9cdc4;background:#fff;border-radius:6px;cursor:pointer;padding:4px 9px!important;font-size:16px!important;line-height:1.2!important;min-height:31px!important;min-width:0!important;margin:0 3px 0 0!important;vertical-align:middle;display:inline-block" data-cpa';const d=' data-id="'+esc(id)+'" data-num="'+esc(number)+'"';
 const mob=/^\+393\d{8,9}$/.test(clean(number));const callBtn='<button type="button" '+a+'="call"'+d+' title="QR chiamata">▦</button>';if(!mob)return callBtn;
 return callBtn+'<button type="button" '+a+'="sms"'+d+' title="QR SMS">💬</button><button type="button" '+a+'="wa"'+d+' title="WhatsApp (messaggio salvato nello storico)"><span style="color:#25D366;font-weight:bold">●</span> WA</button>';}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cpa]');if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.cpa,id=b.dataset.id,num=b.dataset.num;
 if(k==='wa'){if(window.RighettoWhatsApp)RighettoWhatsApp.open({id,kind:'contact'});else alert('WhatsApp non disponibile.');return;}
 qr(k,id,num).catch(err=>alert(err.message||err));},true);
window.RighettoClientPhoneActions=Object.freeze({html});
})();
