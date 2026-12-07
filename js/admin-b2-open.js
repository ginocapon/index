/* Allegati su B2 privato: l'apertura passa sempre dal link temporaneo firmato (funzione b2-link, richiede il login admin). Nessun URL diretto. */
(function(){'use strict';
const RE=/^https:\/\/f\d+\.backblazeb2\.com\/file\/righetto-documenti-privati-2026\/(.+?)(?:[?#].*)?$/;
const keyOf=u=>{const m=RE.exec(String(u||''));if(!m)return null;try{return decodeURIComponent(m[1]);}catch(e){return m[1];}};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const k=keyOf(a.href);if(!k)return;e.preventDefault();e.stopImmediatePropagation();if(typeof rigOpenB2==='function')rigOpenB2(k);else alert('Apri il file dall\u2019area admin.');},true);
const orig=window.open;
window.open=function(u,...r){const k=keyOf(u);if(k&&typeof rigOpenB2==='function'){rigOpenB2(k);return null;}return orig.call(this,u,...r);};
})();
