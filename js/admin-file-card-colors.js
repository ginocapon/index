/* Colore card documento: PDF e altri file restano arancioni, immagini JPG/JPEG/PNG verde acceso.
   Solo presentazione: nessun file, URL, handler o dato viene toccato. Vale per schede immobile e cliente. */
(function(){'use strict';
const IMG=/\.(jpe?g|png)(?![\w.])/i;
const SEL='.ril-summary-file,[data-doc-summary]>.rcs-ev,[data-p=all]>.rcs-ev,[data-doc-summary] .rcs-attachment-cards>button,.rcs-saved-document';
const st=document.createElement('style');
st.textContent='html body .rig-img-card,html body #sec-nuovo .ril-file-summary .ril-summary-file.rig-img-card,html body .rcs .rcs-d [data-doc-summary]>.rcs-ev.rig-img-card,html body .rcs .rcs-d [data-p=all]>.rcs-ev.rig-img-card,html body .rcs .rcs-d [data-doc-summary] .rcs-attachment-cards>button.rig-img-card,html body .rcs-saved-document.rig-img-card{background:#33e05a!important;border:1px solid #118a2e!important;color:#052e10!important}'
+'html body .rig-img-card>span,html body .rig-img-card>a,html body .rig-img-card>small,html body .rig-img-card>.rcs-note{color:#052e10!important}'
+'html body .rig-img-card:hover,html body #sec-nuovo .ril-summary-file.rig-img-card:hover,html body .rcs .rcs-d [data-doc-summary] .rcs-attachment-cards>button.rig-img-card:hover{background:#5bea7c!important}'
+'html body .rcs-saved-document.rig-img-card button{background:#e6ffe9!important;border:1px solid #118a2e!important;color:#052e10!important}';
document.head.append(st);
function nameOf(el){const sp=el.querySelector&&el.querySelector(':scope>span,:scope>strong,:scope>b');return (sp&&sp.textContent.trim())||el.getAttribute('title')||el.textContent||'';}
function mark(root){
 (root.matches&&root.matches(SEL)?[root]:[]).concat([...(root.querySelectorAll?root.querySelectorAll(SEL):[])]).forEach(el=>{
  const t=el.dataset.fileName||nameOf(el);const ln=el.querySelector&&el.querySelector('a');
  el.classList.toggle('rig-img-card',IMG.test(t)||!!(ln&&IMG.test(ln.textContent.trim())));
 });
}
let queued=false;
const obs=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mark(document.body);});});
function start(){mark(document.body);obs.observe(document.body,{childList:true,subtree:true,characterData:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
