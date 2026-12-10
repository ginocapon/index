/* Apre in modo sicuro gli allegati privati (bucket documenti) e rende cliccabili i riferimenti agli allegati nelle note di agenda e cronistoria. */
(function(){'use strict';
const RX=/\u{1F4CE} ?(?:Allegato: )?([^\u27E6\n]+?)\s*\u27E6([^\u27E7]+)\u27E7/u;
function linkify(root){const area=root?.nodeType===3?root.parentNode:root;if(!area?.isConnected)return;const w=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);const hits=[];let n;while((n=w.nextNode())){if(n.nodeValue&&n.nodeValue.includes('\u27E6')&&!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('textarea,input,script,style')))hits.push(n);}
 for(const t of hits){let m;while(t.parentNode&&(m=RX.exec(t.nodeValue))){const before=t.nodeValue.slice(0,m.index),after=t.nodeValue.slice(m.index+m[0].length);const a=document.createElement('a');a.href='#';a.dataset.privPath=m[2];a.textContent='\u{1F4CE} '+m[1].trim();a.style.cssText='color:#0b5d46;font-weight:bold;text-decoration:underline;cursor:pointer';a.rel='noopener noreferrer';const p=t.parentNode;p.insertBefore(document.createTextNode(before),t);p.insertBefore(a,t);t.nodeValue=after;}}}
let pending=false;const mo=new MutationObserver(ms=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1||n.nodeType===3)linkify(n);});});
function start(){mo.observe(document.body,{childList:true,subtree:true,characterData:false});linkify(document.body);}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
async function openPriv(path){if(/^vecchio-sistema(?:-clienti)?\//.test(path)&&typeof rigOpenB2==='function'){rigOpenB2(path);return;}try{const r=await sb.storage.from('documenti').createSignedUrl(path,300);if(r.error||!r.data?.signedUrl)throw r.error||Error('link non disponibile');window.open(r.data.signedUrl,'_blank','noopener');}catch(e){alert('Impossibile aprire il file: '+(e.message||e));}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(!a)return;let path=a.dataset.privPath||null;if(!path){const m=(a.getAttribute('href')||'').match(/\/storage\/v1\/object\/(?:authenticated|public)\/documenti\/([^?#]+)/);if(m)path=decodeURIComponent(m[1]);}
 if(!path||!/^[^.\/][^]*$/.test(path)||path.includes('..'))return;e.preventDefault();e.stopPropagation();openPriv(path);},true);
})();
