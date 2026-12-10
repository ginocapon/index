/* Allegati della scheda immobile con lo stesso sistema estetico della scheda cliente:
   barra verde "Allegati" con dentro il pulsante "Invia file esistente (email / WhatsApp)",
   divisori di sezione verdi, pulsante "Email con allegati" verde 32px.
   Solo presentazione: nessun dato, handler o salvataggio viene modificato. */
(function(){'use strict';
if(window.__ialvVerde)return;window.__ialvVerde=true;
const st=document.createElement('style');
st.textContent=`
html body #sec-nuovo #ril-panel-allegati{position:relative}
html body #sec-nuovo #ril-panel-allegati>.section-divider{background:#0f5d3a!important;color:#fff!important;font:700 13px Arial!important;padding:7px 10px!important;margin:12px 0 8px!important;border:0!important}
html body #sec-nuovo #ril-panel-allegati>.section-divider a,html body #sec-nuovo #ril-panel-allegati>.section-divider button{color:#e6f4ec!important}
html body #sec-nuovo #ril-panel-allegati .ialv-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#0f5d3a;color:#fff;padding:4px 10px;font:700 13px Arial;margin:0 0 8px;min-height:40px;box-sizing:border-box}
html body #sec-nuovo #ril-panel-allegati .ialv-bar>.ialv-t{flex:1;min-width:120px}
html body #sec-nuovo #ril-panel-allegati .ialv-bar>button.red-send{margin:0!important}
html body #sec-nuovo #ril-panel-allegati #mixedEntry{border:1px solid #cfe0d6;background:#f4faf7}
html body #sec-nuovo #ril-panel-allegati #mixedEntry .mixed-entry-button strong{color:#0b5d46}
html body #sec-nuovo #ril-panel-allegati #propertyFileEmail{font-size:15px!important;font-weight:bold!important;padding:0 16px!important;height:32px!important;box-sizing:border-box;margin:6px 8px!important;cursor:pointer;background:#0b5d46!important;color:#fff!important;border:0!important;border-radius:3px}
html body #sec-nuovo #ril-panel-allegati details>summary{background:#0f5d3a!important;color:#fff!important;font:700 13px Arial!important;padding:7px 10px!important;margin:12px 0 8px!important}
html body #sec-nuovo #ril-panel-allegati #mixedSignature h3{background:#0f5d3a!important;color:#fff!important;font:700 13px Arial!important;padding:7px 10px!important;margin:12px 0 8px!important}
`;
document.head.append(st);
function fix(){
 const p=document.getElementById('ril-panel-allegati');if(!p)return;
 let bar=p.querySelector('.ialv-bar');
 if(!bar){bar=document.createElement('div');bar.className='ialv-bar';const t=document.createElement('span');t.className='ialv-t';t.textContent='Allegati';bar.append(t);p.prepend(bar);}
 const btn=p.querySelector(':scope>button.red-send');
 if(btn&&btn.parentElement!==bar)bar.append(btn);
 const mail=p.querySelector('#propertyFileEmail');
 if(mail&&mail.parentElement!==bar)bar.append(mail);
}
let q=false;
new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;try{fix();}catch(e){}},200);}).observe(document.body,{childList:true,subtree:true});
setTimeout(fix,600);
})();
