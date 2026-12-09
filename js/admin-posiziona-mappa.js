(function(){'use strict';
function loadLeaflet(){return new Promise(function(res,rej){if(window.L)return res(window.L);var c=document.createElement('link');c.rel='stylesheet';c.href='vendor/aste-map/leaflet.css';document.head.appendChild(c);var s=document.createElement('script');s.src='vendor/aste-map/leaflet.js';s.onload=function(){res(window.L);};s.onerror=function(){rej(new Error('Leaflet non caricato'));};document.head.appendChild(s);});}
function val(id){var e=document.getElementById(id);var v=e?parseFloat(e.value):NaN;return isFinite(v)?v:null;}
function setVal(id,v){var e=document.getElementById(id);if(!e)return;e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
async function open(){
 var L=await loadLeaflet();
 var ov=document.createElement('div');ov.className='rpm-overlay';ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:100000;display:flex;align-items:center;justify-content:center';
 var box=document.createElement('div');box.style.cssText='background:#fff;border-radius:6px;padding:12px;width:min(900px,95vw);box-sizing:border-box';
 var h=document.createElement('div');h.style.cssText='font-weight:600;margin-bottom:6px';h.textContent='Posiziona sulla mappa: clicca il punto esatto dell\u2019immobile';
 var q=document.createElement('input');q.type='text';q.placeholder='Cerca un indirizzo per spostare la mappa';q.style.cssText='width:100%;box-sizing:border-box;margin-bottom:6px;padding:6px';
 var m=document.createElement('div');m.style.cssText='height:60vh;min-height:320px;border:1px solid #b7cdbf';
 var info=document.createElement('div');info.style.cssText='margin:6px 0;font-size:13px';info.textContent='Nessun punto scelto.';
 var bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;justify-content:flex-end';
 var ok=document.createElement('button');ok.type='button';ok.className='btn';ok.textContent='Usa questo punto';ok.disabled=true;
 var no=document.createElement('button');no.type='button';no.className='btn';no.textContent='Annulla';
 bar.append(no,ok);box.append(h,q,m,info,bar);ov.append(box);document.body.append(ov);
 var la=val('f_lat_reale'),lo=val('f_lng_reale');var pick=null;
 var map=L.map(m).setView(la!=null&&lo!=null?[la,lo]:[45.4764,11.84],la!=null?17:13);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'\u00a9 OpenStreetMap'}).addTo(map);
 var mk=null;function put(a,b){pick=[a,b];if(mk)mk.setLatLng([a,b]);else mk=L.marker([a,b]).addTo(map);info.textContent='Punto: '+a.toFixed(6)+', '+b.toFixed(6)+'. Si registra con Salva immobile.';ok.disabled=false;}
 if(la!=null&&lo!=null)put(la,lo);
 map.on('click',function(e){put(e.latlng.lat,e.latlng.lng);});
 setTimeout(function(){map.invalidateSize();},200);
 q.addEventListener('keydown',function(e){if(e.key!=='Enter')return;e.preventDefault();fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&q='+encodeURIComponent(q.value)).then(function(r){return r.json();}).then(function(a){if(a[0])map.setView([+a[0].lat,+a[0].lon],18);else info.textContent='Indirizzo non trovato.';});});
 function close(){map.remove();ov.remove();}
 no.addEventListener('click',close);
 ok.addEventListener('click',function(){if(!pick)return;setVal('f_lat_reale',pick[0].toFixed(7));setVal('f_lng_reale',pick[1].toFixed(7));close();});
}
function mount(){var host=document.querySelector('.ril-private-position');if(!host||host.querySelector('[data-rpm]'))return;
 var b=document.createElement('button');b.type='button';b.className='btn';b.setAttribute('data-rpm','1');b.textContent='Posiziona sulla mappa';b.style.cssText='margin:6px 0';
 b.addEventListener('click',function(){open().catch(function(e){alert(e.message);});});
 var f=host.querySelector('div');host.insertBefore(b,f);}
new MutationObserver(mount).observe(document.documentElement,{subtree:true,childList:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
