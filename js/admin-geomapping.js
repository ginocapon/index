// GeoMapping (admin): mappa immobili, livelli Mappa/Satellite/Dati catastali, click -> foglio/particella.
// Solo dati gratuiti: OpenStreetMap, Esri World Imagery, Agenzia delle Entrate (CC BY 4.0). Nessun canone, nessun credito.
(function(){
'use strict';
var gm={map:null,layers:{},cur:'mappa',cat:false,pins:null,rows:[],sel:null,L:null};
var ADE_WMS='https://wms.cartografia.agenziaentrate.gov.it/inspire/wms/ows01.php';
// Endpoint di ricerca particella (proxy con CORS). Vuoto = ricerca non attiva, resta il livello grafico.
function lookupUrl(){return (window.GEOMAPPING_LOOKUP_URL||'https://ancient-river-d1ac.immobiliarerighettopadova.workers.dev');}
var TIPI=[['red','appartamento, attico, loft',/appartament|attico|loft/i],['gold','bi-tri-quadri-familiare, schiera',/familiare|schiera/i],['gold','casa singola, villa',/villa|casa singola|casa indip/i],['blue','negozi, uffici, capannoni, attività',/negozi|uffic|capannon|attivit/i],['green','terreno',/terren/i],['brown','rustico',/rustic/i],['purple','posto auto, garage, box',/garage|box|posto auto/i],['black','hotel, agriturismo, B&B',/hotel|agrit|b&b/i],['white','cantina',/cantin/i],['white','varie',/.*/]];
var COL={red:'#d93a2b',gold:'#e0b92c',blue:'#2a4fa8',green:'#3b9a3b',brown:'#a87c3a',purple:'#a83aa8',black:'#222',white:'#fff'};
function $(id){return document.getElementById(id);}
function esc(s){var d=document.createElement('div');d.textContent=s==null?'':String(s);return d.innerHTML;}
function loadLeaflet(){return new Promise(function(res,rej){if(window.L)return res(window.L);var c=document.createElement('link');c.rel='stylesheet';c.href='vendor/aste-map/leaflet.css';document.head.appendChild(c);var s=document.createElement('script');s.src='vendor/aste-map/leaflet.js';s.onload=function(){res(window.L);};s.onerror=function(){rej(new Error('Leaflet non caricato'));};document.head.appendChild(s);});}
function tipoOf(r){var t=(r.tipologia||'')+' '+(r.categoria||'');for(var i=0;i<TIPI.length;i++)if(TIPI[i][2].test(t))return i;return TIPI.length-1;}
function pinIcon(i){var c=COL[TIPI[i][0]];return gm.L.divIcon({className:'gm-pin',html:'<svg width="22" height="30" viewBox="0 0 22 30"><path d="M11 0C5 0 0 5 0 11c0 8 11 19 11 19s11-11 11-19C22 5 17 0 11 0z" fill="'+c+'" stroke="#333"/><circle cx="11" cy="11" r="4" fill="#fff"/></svg>',iconSize:[22,30],iconAnchor:[11,30],popupAnchor:[0,-28]});}
// Livello catastale AdE: tile WMS in EPSG:4258 (lat,lon), solo immagine, nessun dato personale.
function adeLayer(L){return L.GridLayer.extend({createTile:function(c){var t=document.createElement('img');t.alt='';var m=this._map,sz=this.getTileSize();var nw=m.unproject(c.scaleBy(sz),c.z),se=m.unproject(c.add([1,1]).scaleBy(sz),c.z);var b=[se.lat,nw.lng,nw.lat,se.lng].join(',');t.src=ADE_WMS+'?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=CP.CadastralParcel,fabbricati&STYLES=&CRS=EPSG:4258&BBOX='+b+'&WIDTH=256&HEIGHT=256';t.style.opacity=.8;t.style.mixBlendMode='multiply';return t;}});}
var comuniNomi=null;
function loadComuni(){if(comuniNomi)return Promise.resolve(comuniNomi);return fetch('vendor/comuni-catastali.json').then(function(r){return r.json();}).then(function(j){comuniNomi=j;return j;}).catch(function(){comuniNomi={};return comuniNomi;});}
function parseRef(r){var m=/^([A-Z]\d{3})([A-Z]|_)(\d{4})(\w)(\w)\.(.+)$/.exec(r);if(!m){var c=r.slice(0,4);return {comune:c,foglio:'-',particella:'area senza particella ('+r.split('.').pop()+')',sezione:'',ref:r};}
 var part=m[6];if(!/^\d/.test(part))return {comune:m[1],foglio:String(parseInt(m[3],10)),particella:'area senza particella ('+part+')',sezione:m[2]==='_'?'':m[2],ref:r};return {comune:m[1],foglio:String(parseInt(m[3],10)),particella:part.replace(/^0+(?=.)/,''),sezione:m[2]==='_'?'':m[2],ref:r};}
function parseParcel(txt){if(/NESSUNA_PARTICELLA/.test(txt))return null;var t=/NationalCadastralReference\s+(\S+)/.exec(txt);if(t)return parseRef(t[1]);
 var d=new DOMParser().parseFromString(txt,'text/xml');var ref=(d.getElementsByTagName('CP:NATIONALCADASTRALREFERENCE')[0]||{}).textContent;if(!ref)return null;return parseRef(ref.trim());}
async function lookup(lat,lng){var u=lookupUrl();if(!u)return {error:'La ricerca foglio/particella non è ancora collegata. Vedi nota in basso.'};
 var e=0.00001;var url=u+(u.indexOf('?')<0?'?':'&')+'lat='+lat.toFixed(6)+'&lng='+lng.toFixed(6);
 var ctl=new AbortController();var tm=setTimeout(function(){ctl.abort();},12000);var r;try{r=await fetch(url,{signal:ctl.signal});}catch(e){throw Error('Servizio catasto non risponde, riprova tra poco');}clearTimeout(tm);if(r.status===502){var tx=await r.text();if(/non valida/.test(tx))return {error:'Nessuna particella in questo punto (acqua o area non censita).'};}if(!r.ok)throw Error('Servizio catasto non disponibile ('+r.status+'), riprova tra poco');var p=parseParcel(await r.text());if(!p)return {error:'Nessuna particella in questo punto.'};var nm=await loadComuni();p.nome=nm[p.comune]||'';return p;}
function filtered(){var q=gm.rows.slice();var inc=[];document.querySelectorAll('#gmTipi input:checked').forEach(function(i){inc.push(+i.value);});
 var op=$('gmContratto').value,pmin=+$('gmPmin').value||0,pmax=+$('gmPmax').value||Infinity,cam=+$('gmCamere').value||0,bag=+$('gmBagni').value||0,nc=$('gmNuova').checked;
 return q.filter(function(r){if(inc.length&&inc.indexOf(tipoOf(r))<0)return false;var o=(r.tipo_operazione||'').toLowerCase();if(op==='vendita'&&o!=='vendita')return false;if(op==='affitto'&&o.indexOf('affitto')!==0)return false;var p=+r.prezzo||0;if(p<pmin||p>pmax)return false;if(cam&&(+r.camere||0)<cam)return false;if(bag&&(+r.bagni_totali||0)<bag)return false;if(nc&&!/nuova/i.test(r.stato_manutenzione||''))return false;return true;});}
function popupEl(r){var d=document.createElement('div');var h='<a href="#" data-gm-open style="font-weight:700;color:#0b4a82;text-decoration:underline;cursor:pointer">'+esc(r.codice)+'</a><br>'+'<a href="#" data-gm-open style="color:#0b4a82;text-decoration:underline;cursor:pointer">'+esc(r.titolo||'')+'</a><br>'+esc(r.indirizzo||'')+', '+esc(r.comune||'')+'<br>'+(r.prezzo?('€ '+Number(r.prezzo).toLocaleString('it-IT')):'');d.innerHTML=h;d.querySelectorAll('[data-gm-open]').forEach(function(a){a.onclick=function(ev){ev.preventDefault();if(r.id&&typeof window.editImmobile==='function')window.editImmobile(r.id);};});return d;}
function drawPins(){if(!gm.map)return;gm.pins.clearLayers();var n=0;filtered().forEach(function(r){var la=Number(r.lat),lo=Number(r.lng);if(!isFinite(la)||!isFinite(lo)||!r.lat||!r.lng)return;n++;gm.L.marker([la,lo],{icon:pinIcon(tipoOf(r))}).addTo(gm.pins).bindPopup(popupEl(r));});
 if(n&&!gm.fitted&&gm.cur==='mappa'){gm.fitted=1;setTimeout(function(){try{gm.map.invalidateSize();gm.map.fitBounds(gm.L.latLngBounds(gm.rows.filter(function(r){return r.lat&&r.lng;}).map(function(r){return [Number(r.lat),Number(r.lng)];})),{padding:[40,40],maxZoom:14,animate:false});}catch(e){}},600);}
 var fr=filtered(),nf=fr.filter(function(r){return r.lat&&r.lng;}).length;$('gmStat').textContent=nf+' immobili sulla mappa su '+fr.length+' del filtro ('+(fr.length-nf)+' senza coordinate). Totale attivi: '+gm.rows.length;}
function setView(v){gm.cur=v;['mappa','satellite'].forEach(function(k){gm.map.removeLayer(gm.layers[k]);});gm.map.addLayer(gm.layers[v]);if(gm.layers.ade){if(gm.cat&&!gm.map.hasLayer(gm.layers.ade))gm.map.addLayer(gm.layers.ade);if(!gm.cat&&gm.map.hasLayer(gm.layers.ade))gm.map.removeLayer(gm.layers.ade);}
 $('gmBtnMappa').classList.toggle('on',v==='mappa');$('gmBtnSat').classList.toggle('on',v==='satellite');$('gmBtnCat').classList.toggle('on',gm.cat);}
async function onClick(ev){var lat=ev.latlng.lat,lng=ev.latlng.lng;var pop=gm.L.popup().setLatLng(ev.latlng).setContent('Ricerca particella…').openOn(gm.map);
 try{var p=await lookup(lat,lng);if(p.error){pop.setContent(esc(p.error));return;}gm.sel={lat:lat,lng:lng,p:p};
  pop.setContent('<ul class="gm-info"><li>Comune : '+esc(p.nome?p.nome+' ('+p.comune+')':p.comune)+'</li><li>Foglio: '+esc(p.foglio)+'</li><li>Particella: '+esc(p.particella)+'</li></ul><button class="btn btn-primary btn-sm" onclick="GeoMapping.visura()">Richiedi visura intestatari</button>');}
 catch(e){pop.setContent(esc(e.message));}}
async function visura(){var s=gm.sel;if(!s)return;var V=window.RighettoVisure;
 var m=$('gmVisuraMsg');if(!m){m=document.createElement('div');m.id='gmVisuraMsg';m.style.cssText='margin:8px 0;padding:10px;border:1px solid #7fb0d8;background:#eef6fc;font-size:.9rem';var st=$('gmStat');st.parentNode.insertBefore(m,st);}
 var rif=(s.p.nome||s.p.comune)+' ('+s.p.comune+'), foglio '+s.p.foglio+', particella '+s.p.particella;
 if(!V){m.innerHTML='<b>Visure</b>: funzione non ancora caricata, riprova tra un attimo.';return;}
 // Richiesta in coda: visura gratuita via Idealista, tutti gli intestatari (anche condominio, senza subalterno). Nessun passaggio da SPID/AdE.
 var r=await V.request({tipo:'ordinaria',provincia:'PD',comune:s.p.nome||s.p.comune,foglio:s.p.foglio,particella:s.p.particella,richiesta_da:'geomapping'});
 if(r.error){m.innerHTML='<b>Visura</b>: non riesco a metterla in coda ('+esc(r.error.message)+').';return;}
 m.innerHTML='<b>Richiesta ricevuta</b>: '+esc(rif)+'. Tutti gli intestatari. Quando Idealista manda l\'SMS ti compare la finestrella per il codice, poi in alto a destra l\'avviso "visura pronta".';
 try{gm.map.closePopup();}catch(e){}}
async function load(){var r=await window.sb.from('immobili').select('id,codice,titolo,tipo_operazione,categoria,tipologia,comune,indirizzo,prezzo,camere,bagni_totali,stato_manutenzione,lat,lng,lat_reale,lng_reale,attivo,venduto,affittato').eq('attivo',true);if(r.error)throw r.error;gm.rows=(r.data||[]).map(function(x){if(!x.lat&&!x.lng&&x.lat_reale&&x.lng_reale){x.lat=x.lat_reale;x.lng=x.lng_reale;}return x;}).filter(function(x){return !x.venduto&&!x.affittato;});}
var initP=null;function init(){var host=$('gmMap');if(!host||gm.map)return Promise.resolve(drawPins());return initP||(initP=_init());}
async function _init(){var host=$('gmMap');if(!host||gm.map)return drawPins();
 try{gm.L=await loadLeaflet();var L=gm.L;await load();
  var map=gm.map=L.map(host).setView([45.4064,11.8768],(window.__z||12));
  gm.layers.mappa=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'});
  gm.layers.satellite=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri, Maxar, Earthstar Geographics'});
  gm.layers.ade=new (adeLayer(L))({opacity:.6,zIndex:5,minZoom:15,maxZoom:20,attribution:'Agenzia delle Entrate (CC BY 4.0)'});
  gm.pins=L.layerGroup().addTo(map);map.on('click',onClick);setView('mappa');drawPins();
  document.querySelectorAll('#gmFiltri input,#gmFiltri select').forEach(function(e){e.addEventListener('change',drawPins);});
 }catch(e){$('gmStat').textContent='Mappa non caricata: '+e.message;}}
window.GeoMapping={init:init,visura:visura,rows:function(){return filtered();},invalidate:function(){if(gm.map)gm.map.invalidateSize();},view:function(v){if(gm.map)setView(v);},toggleCat:function(){gm.cat=!gm.cat;if(gm.map)setView(gm.cur);},
 locate:function(){var q=prompt('Indirizzo da cercare (Padova e dintorni)');if(!q||!gm.map)return;fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&q='+encodeURIComponent(q)).then(function(r){return r.json();}).then(function(a){if(a[0])gm.map.setView([+a[0].lat,+a[0].lon],18);else alert('Indirizzo non trovato');});}};
})();
