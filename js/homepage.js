/* ══ SUPABASE ══ */
const SB_URL = 'https://qwkwkemuabfwvwuqrxlu.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3a3drZW11YWJmd3Z3dXFyeGx1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1OTk5NjEsImV4cCI6MjA4NzE3NTk2MX0.JxEYiWVPEOiwjZtbWAZRlMUdKXcupjw7filvrERCiqc';
let sb;
function initSB() {
  try {
    var lib = window.rigSupabaseLib && window.rigSupabaseLib();
    if (lib && !sb) sb = lib.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  } catch (e) { console.error('Supabase init error:', e); }
}



/* ══ LAZY-LOAD TERRITORIO BG ══ */
(function(){
  const tb=document.getElementById('territorio-bg');
  if(!tb) return;
  const io=new IntersectionObserver(function(e){
    if(e[0].isIntersecting){tb.classList.add('loaded');io.disconnect();}
  },{rootMargin:'200px'});
  io.observe(tb);
})();

/* ══ NAVBAR SCROLL ══ */
const nav = document.getElementById('navbar');
window.addEventListener('scroll',()=>{ nav.classList.toggle('scrolled', window.scrollY>60); },{passive:true});

/* ══ HERO BG: animazione parte subito (no delay per LCP) ══ */

/* ══ BURGER MENU — gestito da js/nav-mobile.js ══ */


function toggleQ(btn){
  const item = btn.closest('.cs-q');
  const allOpen = document.querySelectorAll('.cs-q.open');
  allOpen.forEach(el=>{ if(el!==item) el.classList.remove('open'); });
  item.classList.toggle('open');
}
function toggleFaq(btn){
  const item = btn.closest('.faq-item');
  const allOpen = document.querySelectorAll('.faq-item.open');
  allOpen.forEach(el=>{ if(el!==item) el.classList.remove('open'); });
  item.classList.toggle('open');
}

/* ══ COUNT UP ══ */
function countUp(el, target, duration=1800){
  const start = Date.now();
  function tick(){
    const pct = Math.min((Date.now()-start)/duration,1);
    const ease = 1-Math.pow(1-pct,3);
    el.textContent = Math.round(ease*target);
    if(pct<1) requestAnimationFrame(tick);
  }
  tick();
}
const cuObs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting){
    e.target.querySelectorAll('.cu').forEach(el=>countUp(el,+el.dataset.t));
    cuObs.unobserve(e.target);
  }});
},{threshold:0.3});
document.querySelectorAll('.cu').forEach(el=>cuObs.observe(el.closest('section')||document.body));

/* ══ REVEAL SCROLL ══ */
const rvObs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('vis'); rvObs.unobserve(e.target); }});
},{threshold:0.12});
document.querySelectorAll('.rv').forEach(el=>rvObs.observe(el));

/* ══ RISOLVI URL IMMAGINI (js/media-url.js) ══ */
function resolveImageUrl(url, opts) {
  if (window.RigMedia && typeof window.RigMedia.resolveImageUrl === 'function') {
    return window.RigMedia.resolveImageUrl(url, opts);
  }
  if (!url || typeof url !== 'string') return '';
  url = url.trim();
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('img/')) return 'https://righettoimmobiliare.it/' + url;
  return url;
}

/* ══ SEO SLUG PER IMMOBILI ══ */
function generatePropertySlug(d) {
  if (!d) return '';
  const parts = [
    d.tipologia || d.categoria || 'immobile',
    d.tipo_operazione || d.tipo_contratto || 'vendita',
    d.comune || 'padova',
    d.codice || ''
  ];
  return parts.map(p => (p || '').toLowerCase()
    .replace(/[àáâãäå]/g,'a').replace(/[èéêë]/g,'e').replace(/[ìíîï]/g,'i')
    .replace(/[òóôõö]/g,'o').replace(/[ùúûü]/g,'u').replace(/ç/g,'c').replace(/ñ/g,'n')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  ).filter(Boolean).join('-');
}

const PROPS_PREVIEW = 9;

function escProp(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}
function escAttr(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function propExcerpt(p, maxWords) {
  maxWords = maxWords || 20;
  const raw = String(p.descrizione || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!raw) return '';
  const words = raw.split(/\s+/);
  if (words.length <= maxWords) return raw;
  return words.slice(0, maxWords).join(' ') + '…';
}

/* ══ IMMOBILI DA SUPABASE ══ */
async function loadImmobili(){
  if(!sb){ showPropsLoadError(); return; }
  try{
    const {data:evidenza,error:e1} = await sb.from('immobili').select('id,codice,titolo,slug,tipo_operazione,categoria,tipologia,comune,prezzo,superficie,locali,bagni,piano,anno_costruzione,stato,classe_energetica,garage,giardino,terrazzo,cantina,ascensore,piscina,arredato,foto,youtube_id,virtual_tour,attivo,in_evidenza,venduto,affittato,created_at,updated_at,ipe_kwh,arredo,caldaia_condensazione,camino,riscaldamento_pavimento,termopompa,pannelli_fotovoltaici,pannelli_solari,impianto_geotermico,allarme,domotica,porta_blindata,tapparelle_motorizzate,zanzariere,accesso_disabili,area_fitness,portineria,cassaforte,riscaldamento_semi_autonomo,raffreddamento_pavimento,grezzo,connettivita,distanza_mare,totale_piani,tipo_contratto,stato_manutenzione,virtual_tour_scenes,planimetrie,animali_ammessi,ingresso_indipendente,canna_fumaria,porticato,soppalco,lavanderia,mansarda,taverna,soffitta,giardino_condominiale,esposizione,camere,bagni_totali,terrazzi_num,ripostigli,garage_num,garage_doppio,posto_auto,consegna,aria_condizionata,panorama,spese_condominio,mq_giardino,mq_lotto,impianto_elettrico,indirizzo_mappa,foto_urls,soggiorno,soggiorno_angolo_cottura,cucina,riscaldamento_autonomo,riscaldamento_centralizzato,descrizione')
      .eq('attivo',true).eq('venduto',false).eq('in_evidenza',true)
      .order('created_at',{ascending:false}).limit(PROPS_PREVIEW);
    let risultati = (e1 || !evidenza) ? [] : evidenza;
    if(risultati.length < PROPS_PREVIEW){
      const ids = risultati.map(r=>r.id);
      const {data:altri} = await sb.from('immobili').select('id,codice,titolo,slug,tipo_operazione,categoria,tipologia,comune,prezzo,superficie,locali,bagni,piano,anno_costruzione,stato,classe_energetica,garage,giardino,terrazzo,cantina,ascensore,piscina,arredato,foto,youtube_id,virtual_tour,attivo,in_evidenza,venduto,affittato,created_at,updated_at,ipe_kwh,arredo,caldaia_condensazione,camino,riscaldamento_pavimento,termopompa,pannelli_fotovoltaici,pannelli_solari,impianto_geotermico,allarme,domotica,porta_blindata,tapparelle_motorizzate,zanzariere,accesso_disabili,area_fitness,portineria,cassaforte,riscaldamento_semi_autonomo,raffreddamento_pavimento,grezzo,connettivita,distanza_mare,totale_piani,tipo_contratto,stato_manutenzione,virtual_tour_scenes,planimetrie,animali_ammessi,ingresso_indipendente,canna_fumaria,porticato,soppalco,lavanderia,mansarda,taverna,soffitta,giardino_condominiale,esposizione,camere,bagni_totali,terrazzi_num,ripostigli,garage_num,garage_doppio,posto_auto,consegna,aria_condizionata,panorama,spese_condominio,mq_giardino,mq_lotto,impianto_elettrico,indirizzo_mappa,foto_urls,soggiorno,soggiorno_angolo_cottura,cucina,riscaldamento_autonomo,riscaldamento_centralizzato,descrizione')
        .eq('attivo',true).eq('venduto',false).eq('affittato',false)
        .order('created_at',{ascending:false}).limit(PROPS_PREVIEW + 6);
      if(altri){
        for(const a of altri){
          if(!ids.includes(a.id)){ risultati.push(a); ids.push(a.id); }
          if(risultati.length >= PROPS_PREVIEW) break;
        }
      }
    }
    risultati.forEach(applicaMqPubblici);
    if(!risultati.length){ showPropsEmpty(); return; }
    renderProps(risultati);
  }catch(e){ console.error('Errore caricamento immobili homepage:', e); showPropsLoadError(); }
}

function showPropsLoadError() {
  const grid = document.getElementById('propsGrid');
  if (!grid) return;
  grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--grigio);font-size:.85rem;padding:2rem 1rem">Annunci momentaneamente non disponibili. <a href="immobili" style="color:var(--oro)">Vai al catalogo completo</a></p>';
}

function showPropsEmpty() {
  const grid = document.getElementById('propsGrid');
  if (!grid) return;
  grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--grigio);font-size:.85rem;padding:2rem 1rem">Nessun annuncio in evidenza al momento. <a href="immobili" style="color:var(--oro)">Sfoglia tutti gli immobili</a></p>';
}

function getPropFotos(p) {
  const rawList = Array.isArray(p.foto) ? p.foto : (Array.isArray(p.foto_urls) ? p.foto_urls : []);
  const fromArr = rawList
    .map(function(u) { return resolveImageUrl(u, {width: 800, quality: 80}); })
    .filter(Boolean);
  if (fromArr.length) return fromArr;
  const raw = p.foto_principale || (p.foto_urls && p.foto_urls[0]) || '';
  const single = resolveImageUrl(raw, {width: 800, quality: 80});
  return single ? [single] : [];
}

function renderProps(arr){
  const grid = document.getElementById('propsGrid');
  if(!arr||!arr.length){ showPropsEmpty(); return; }
  grid.innerHTML = arr.slice(0, PROPS_PREVIEW).map((p)=>{
    const tipo = p.tipo_operazione || p.tipo_contratto || 'vendita';
    const tipClass = tipo==='affitto'?'ta':tipo==='asta'?'te':'tv';
    const tipLabel = tipo==='affitto'?'Affitto':tipo==='asta'?'Asta':'Vendita';
    const price = tipo==='affitto'
      ? `€ ${p.prezzo?.toLocaleString('it-IT')}/mese`
      : `€ ${p.prezzo?.toLocaleString('it-IT')}`;
    const fotos = getPropFotos(p);
    const imgBlock = (typeof RigPhotoCarousel !== 'undefined' && fotos.length)
      ? RigPhotoCarousel.buildHtml(fotos, p.titolo || 'Immobile')
      : (fotos.length
        ? `<img src="${fotos[0]}" alt="${escProp(p.titolo||'Immobile')}" width="800" height="600" loading="lazy" onerror="this.parentNode.innerHTML='<div class=pi-ph>🏠</div>'">`
        : `<div class="pi-ph">🏠</div>`);
    const propSlug = generatePropertySlug(p);
    const desc = propExcerpt(p);
    const _mappa=(p.indirizzo_mappa||'').replace(new RegExp(',\\s*'+p.comune+'\\s*$','i'),'');
    const loc = `${p.comune||'Padova'}${_mappa?' — '+_mappa:''}`;
    return `<a href="immobile?s=${encodeURIComponent(propSlug)}" class="pc" onclick="if(event.target.closest('.rig-carousel-nav')){event.preventDefault();return false;}if(window.RigPhotoCarousel&&RigPhotoCarousel.wasDragging(this))event.preventDefault();">
      <div class="pi">
        ${imgBlock}
        <span class="ptag ${tipClass}">${tipLabel}</span>
        ${p.in_evidenza?'<span class="pev">★ Evidenza</span>':''}
        ${p.virtual_tour?'<span class="pvt">360° Tour</span>':''}
      </div>
      <div class="pb">
        <div class="pp">${price}</div>
        <div class="pn">${escProp(p.titolo||'Immobile a '+(p.comune||'Padova'))}</div>
        ${desc ? `<div class="pd">${escProp(desc)}</div>` : ''}
        <div class="ploc">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;min-width:14px;max-width:14px;flex-shrink:0;display:block" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${escProp(loc)}
        </div>
        <div class="pfeats">
          ${p.superficie?`<span class="pfeat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;min-width:14px;max-width:14px;flex-shrink:0;display:block" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1"/></svg>${p.superficie} mq</span>`:''}
          ${p.locali?`<span class="pfeat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;min-width:14px;max-width:14px;flex-shrink:0;display:block" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>${p.locali} loc.</span>`:''}
          ${p.bagni?`<span class="pfeat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;min-width:14px;max-width:14px;flex-shrink:0;display:block" aria-hidden="true"><path d="M4 12h16M4 6h16M4 18h16"/></svg>${p.bagni} bagni</span>`:''}
        </div>
      </div>
    </a>`;
  }).join('');
  if (typeof RigPhotoCarousel !== 'undefined') RigPhotoCarousel.initAll(grid);
}

const VT_PREVIEW = 4;

function hasVirtualTour(p) {
  return Array.isArray(p.virtual_tour_scenes) && p.virtual_tour_scenes.some(function(s) {
    return s && (s.url || s.thumbnail);
  });
}

function isActiveListing(p) {
  if (!p || p.venduto || p.affittato) return false;
  return p.attivo === true || p.attivo === 1 || p.attivo === 'true';
}

function findVtCatalogEntry(row, catalog) {
  if (!row || !catalog) return null;
  var slug = String(row.slug || '').trim();
  if (slug && catalog[slug]) return { key: slug, entry: catalog[slug] };
  var codice = String(row.codice || '').trim().toUpperCase();
  if (!codice) return null;
  var keys = Object.keys(catalog);
  for (var i = 0; i < keys.length; i++) {
    var entry = catalog[keys[i]];
    if (entry && String(entry.codice || '').trim().toUpperCase() === codice) {
      return { key: keys[i], entry: entry };
    }
  }
  return null;
}

function isBlockedFromVtHome(row, catalog) {
  var found = findVtCatalogEntry(row, catalog);
  return !!(found && found.entry.homepage === false);
}

function vtCaptionLine(p) {
  const n = (p.virtual_tour_scenes || []).filter(function(s) { return s && (s.url || s.thumbnail); }).length;
  const tipo = String(p.titolo || p.tipologia || 'Immobile').trim();
  const short = tipo.length > 52 ? tipo.slice(0, 52) + '…' : tipo;
  return n + ' ambienti · ' + short;
}

function vtImmobiliHref(p) {
  const tab = (p.tipo_operazione || p.tipo_contratto || 'vendita').startsWith('affitto') ? 'affitto' : 'vendita';
  const params = new URLSearchParams();
  params.set('tab', tab);
  if (p.comune) params.set('zona', p.comune);
  return 'immobili?' + params.toString();
}

function vtCoverUrl(p, catalog) {
  var found = findVtCatalogEntry(p, catalog);
  var cat = found ? found.entry : null;
  var coverRaw = (cat && cat.cover) || p.foto_principale || (p.foto && p.foto[0]) || (p.foto_urls && p.foto_urls[0]) || '';
  var scene0 = (p.virtual_tour_scenes || []).find(function(s) { return s && (s.url || s.thumbnail); });
  if (!coverRaw && scene0) coverRaw = scene0.url || scene0.thumbnail;
  var resolved = resolveImageUrl(coverRaw || '');
  if (resolved && /supabase\.co\/storage/.test(resolved) && p.foto && p.foto[0]) {
    resolved = resolveImageUrl(p.foto[0]);
  }
  return resolved;
}

function renderVisiteVirtualiHome(arr, catalog) {
  const grid = document.getElementById('vtGridHome');
  if (!grid || !arr.length) return;
  const tilts = ['vt-tilt-l', 'vt-tilt-r', 'vt-tilt-r', 'vt-tilt-l'];
  grid.innerHTML = arr.map(function(p, i) {
    const slug = vtResolveSlug(p, catalog);
    if (!slug) return '';
    const cover = vtCoverUrl(p, catalog);
    const comune = p.comune || 'Padova';
    const href = vtImmobiliHref(p);
    const label = 'Avvia visita virtuale — ' + (p.titolo || comune);
    const imgTag = cover
      ? '<img src="' + escAttr(cover) + '" alt="Visita virtuale — ' + escAttr(p.titolo || comune) + '" width="640" height="480" loading="lazy" decoding="async" onerror="this.classList.add(\'vt-img-broken\')">'
      : '<div class="vt-img-ph" aria-hidden="true">360°</div>';
    return '<button type="button" class="vt-card-link rv d' + (i + 1) + '" data-vt-slug="' + escAttr(slug) + '" onclick="openVisitaTour(this.dataset.vtSlug)" aria-label="' + escAttr(label) + '">'
      + '<div class="vt-stage ' + tilts[i % tilts.length] + '">'
      + '<div class="vt-3d-frame"><div class="vt-img-wrap">' + imgTag
      + '<span class="vt-badge" aria-hidden="true">360°</span>'
      + '<span class="vt-card-play" aria-hidden="true"><span class="vt-card-play-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="#152435" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg></span></span>'
      + '</div></div>'
      + '<div class="vt-caption"><strong>' + escProp(comune) + '</strong>'
      + '<span>' + escProp(vtCaptionLine(p)) + '</span>'
      + '<a class="vt-annuncio-link" href="' + escAttr(p.immobile_href || ('immobile?s=' + encodeURIComponent(generatePropertySlug(p)))) + '" onclick="event.stopPropagation()">Vedi scheda annuncio →</a>'
      + '</div></div></button>';
  }).join('');
  grid.querySelectorAll('.rv').forEach(function(el) {
    if (typeof rvObs !== 'undefined') rvObs.observe(el);
    else el.classList.add('vis');
  });
}

function catalogEntryToProperty(slug, entry) {
  if (!entry || !entry.scenes || !entry.scenes.length) return null;
  return {
    slug: slug,
    titolo: entry.titolo || 'Immobile',
    comune: entry.comune || 'Padova',
    tipo_operazione: 'vendita',
    tipo_contratto: 'vendita',
    codice: entry.codice || '',
    immobile_href: entry.immobile_href || '',
    foto_principale: entry.cover || (entry.scenes[0] && entry.scenes[0].img) || '',
    virtual_tour_scenes: entry.scenes.map(function(s) {
      return { nome: s.nome, url: s.img, thumbnail: s.img };
    })
  };
}

function mergeVtCatalogSupplement(tours, catalog, activeData, maxAdd) {
  if (!catalog || maxAdd <= 0) return tours;
  var activeCodes = {};
  if (activeData && activeData.length) {
    activeData.forEach(function(r) {
      if (!isActiveListing(r)) return;
      var c = String(r.codice || '').trim().toUpperCase();
      if (c) activeCodes[c] = true;
    });
  }
  var used = {};
  tours.forEach(function(p) {
    var s = String(p.slug || '').trim();
    if (s) used[s] = true;
  });
  var slugs = Object.keys(catalog);
  for (var i = 0; i < slugs.length && tours.length < VT_PREVIEW && maxAdd > 0; i++) {
    var slug = slugs[i];
    var entry = catalog[slug];
    if (!entry || entry.homepage === false) continue;
    if (used[slug]) continue;
    var cod = String(entry.codice || '').trim().toUpperCase();
    if (activeData && activeData.length && (!cod || !activeCodes[cod])) continue;
    var prop = catalogEntryToProperty(slug, entry);
    if (!prop || !hasVirtualTour(prop)) continue;
    tours.push(prop);
    used[slug] = true;
    maxAdd--;
  }
  return tours;
}

async function fetchVtCatalog() {
  var urls = ['/data/visite-virtuali.json', 'data/visite-virtuali.json'];
  for (var u = 0; u < urls.length; u++) {
    try {
      var res = await fetch(urls[u], { cache: 'no-store' });
      if (!res.ok) continue;
      var json = await res.json();
      if (json && typeof json === 'object' && Object.keys(json).length) return json;
    } catch (e) {}
  }
  return null;
}

function vtResolveSlug(p, catalog) {
  var slug = String(p.slug || '').trim();
  if (slug) return slug;
  var found = findVtCatalogEntry(p, catalog);
  return found ? found.key : '';
}

function toursFromSupabaseActive(data, catalog) {
  if (!data || !data.length) return [];
  var tours = [];
  for (var i = 0; i < data.length && tours.length < VT_PREVIEW; i++) {
    var row = data[i];
    if (!isActiveListing(row)) continue;
    if (isBlockedFromVtHome(row, catalog)) continue;
    var merged = mergeTourWithCatalog(row, catalog);
    if (!hasVirtualTour(merged)) continue;
    tours.push(merged);
  }
  return tours;
}

async function loadVisiteVirtualiHome() {
  const grid = document.getElementById('vtGridHome');
  const emptyMsg = document.getElementById('vtGridHomeEmpty');
  if (!grid) return;
  try {
    var catalogPromise = fetchVtCatalog();
    if (typeof RigMedia !== 'undefined' && RigMedia.loadManifest) {
      await RigMedia.loadManifest();
    }
    var catalog = await catalogPromise;
    var tours = [];
    var activeData = null;

    initSB();
    if (sb) {
      const { data, error } = await sb.from('immobili').select('id,codice,titolo,slug,tipo_operazione,categoria,tipologia,comune,prezzo,superficie,locali,bagni,piano,anno_costruzione,stato,classe_energetica,garage,giardino,terrazzo,cantina,ascensore,piscina,arredato,foto,youtube_id,virtual_tour,attivo,in_evidenza,venduto,affittato,created_at,updated_at,ipe_kwh,arredo,caldaia_condensazione,camino,riscaldamento_pavimento,termopompa,pannelli_fotovoltaici,pannelli_solari,impianto_geotermico,allarme,domotica,porta_blindata,tapparelle_motorizzate,zanzariere,accesso_disabili,area_fitness,portineria,cassaforte,riscaldamento_semi_autonomo,raffreddamento_pavimento,grezzo,connettivita,distanza_mare,totale_piani,tipo_contratto,stato_manutenzione,virtual_tour_scenes,planimetrie,animali_ammessi,ingresso_indipendente,canna_fumaria,porticato,soppalco,lavanderia,mansarda,taverna,soffitta,giardino_condominiale,esposizione,camere,bagni_totali,terrazzi_num,ripostigli,garage_num,garage_doppio,posto_auto,consegna,aria_condizionata,panorama,spese_condominio,mq_giardino,mq_lotto,impianto_elettrico,indirizzo_mappa,foto_urls,soggiorno,soggiorno_angolo_cottura,cucina,riscaldamento_autonomo,riscaldamento_centralizzato,descrizione')
        .eq('attivo', true)
        .eq('venduto', false)
        .eq('affittato', false)
        .order('created_at', { ascending: false })
        .limit(60);
      if (!error && data && data.length) {
        data.forEach(applicaMqPubblici);
        activeData = data;
        tours = toursFromSupabaseActive(data, catalog);
        if (tours.length < VT_PREVIEW && !catalog) {
          catalog = await fetchVtCatalog();
          if (catalog) tours = toursFromSupabaseActive(data, catalog);
        }
        if (tours.length < VT_PREVIEW && catalog) {
          tours = mergeVtCatalogSupplement(tours, catalog, data, VT_PREVIEW - tours.length);
        }
      }
    }

    if (!tours.length) {
      grid.setAttribute('aria-busy', 'false');
      if (emptyMsg) emptyMsg.hidden = false;
      return;
    }
    if (emptyMsg) emptyMsg.hidden = true;
    grid.setAttribute('aria-busy', 'false');
    renderVisiteVirtualiHome(tours.slice(0, VT_PREVIEW), catalog);
  } catch (e) {
    grid.setAttribute('aria-busy', 'false');
    if (emptyMsg) emptyMsg.hidden = false;
  }
}

function mergeTourWithCatalog(tour, catalog) {
  var found = findVtCatalogEntry(tour, catalog);
  if (!found) return tour;
  var cat = found.entry;
  var merged = Object.assign({}, tour);
  if (cat.cover) merged.foto_principale = cat.cover;
  if (tour.slug) merged.immobile_href = 'immobile?s=' + encodeURIComponent(tour.slug);
  else if (cat.immobile_href) merged.immobile_href = cat.immobile_href;
  if (cat.titolo) merged.titolo = cat.titolo;
  if (cat.comune) merged.comune = cat.comune;
  if (cat.codice) merged.codice = cat.codice;
  if (cat.scenes && cat.scenes.length) {
    merged.virtual_tour_scenes = cat.scenes.map(function(s) {
      return { nome: s.nome, url: s.img, thumbnail: s.img };
    });
  } else if (Array.isArray(merged.virtual_tour_scenes)) {
    merged.virtual_tour_scenes = merged.virtual_tour_scenes.map(function(s) {
      if (!s) return s;
      var raw = s.url || s.thumbnail || '';
      if (raw.indexOf('img/') === 0) return s;
      var local = resolveImageUrl(raw);
      if (local && local.indexOf('/img/immobili/') !== -1) {
        var path = local.split('.it/')[1] || local;
        return { nome: s.nome, url: path, thumbnail: path };
      }
      return s;
    });
  }
  if (!String(merged.slug || '').trim() && found.key) merged.slug = found.key;
  return merged;
}

function showDemoProps(){
  const DEMO=[
    {id:'d1',tipo_contratto:'vendita',prezzo:295000,titolo:'Appartamento luminoso con balcone',comune:'Padova',superficie:88,locali:3,bagni:1,in_evidenza:true,descrizione:'Trilocale ristrutturato con doppia esposizione, cucina abitabile e posto auto coperto in zona servita.'},
    {id:'d2',tipo_contratto:'vendita',prezzo:480000,titolo:'Villa con giardino e garage doppio',comune:'Selvazzano Dentro',superficie:180,locali:5,bagni:2,in_evidenza:true,descrizione:'Villa unifamiliare su lotto curato, ampi spazi esterni e finiture di pregio a due passi dai Colli Euganei.'},
    {id:'d3',tipo_contratto:'affitto',prezzo:850,titolo:'Bilocale arredato vicino all\'università',comune:'Padova',superficie:52,locali:2,bagni:1,in_evidenza:false,descrizione:'Soluzione ideale per studenti o giovani professionisti, completamente arredata e pronta all\'uso.'},
    {id:'d4',tipo_contratto:'vendita',prezzo:165000,titolo:'Trilocale ristrutturato centro storico',comune:'Monselice',superficie:74,locali:3,bagni:1,in_evidenza:false,descrizione:'Appartamento in palazzo d\'epoca con travi a vista, impianti aggiornati e vista sul centro medievale.'},
    {id:'d5',tipo_contratto:'asta',prezzo:112000,titolo:'Appartamento piano terzo con ascensore',comune:'Cittadella',superficie:65,locali:2,bagni:1,in_evidenza:false,descrizione:'Unità abitativa compatta in edificio servito, ottima base per primo acquisto o investimento locativo.'},
    {id:'d6',tipo_contratto:'vendita',prezzo:365000,titolo:'Casa singola ristrutturata ad Altichiero',comune:'Padova',superficie:145,locali:4,bagni:2,in_evidenza:true,descrizione:'Porzione di villa bifamiliare con giardino privato, classe energetica B e doppio box.'},
    {id:'d7',tipo_contratto:'vendita',prezzo:228000,titolo:'Quadrilocale con terrazzo panoramico',comune:'Abano Terme',superficie:110,locali:4,bagni:2,in_evidenza:false,descrizione:'Ampia metratura, terrazzo vivibile e posizione comoda verso Padova e le Terme Euganee.'},
    {id:'d8',tipo_contratto:'affitto',prezzo:720,titolo:'Trilocale con cantina e posto auto',comune:'Limena',superficie:78,locali:3,bagni:1,in_evidenza:false,descrizione:'Appartamento in condominio tranquillo, spese contenute e collegamento rapido con la tangenziale.'},
    {id:'d9',tipo_contratto:'vendita',prezzo:198000,titolo:'Villetta a schiera con giardino',comune:'Vigonza',superficie:120,locali:4,bagni:2,in_evidenza:true,descrizione:'Soluzione indipendente su tre livelli, ideale per famiglia, con doppio ingresso e area verde esclusiva.'},
  ];
  renderProps(DEMO);
}

/* ══ STIMA PREZZI ══ */
const PREZZI = {
  'padova centro storico':3500,'padova':2500,'padova arcella':1950,
  'padova guizza':1750,'selvazzano dentro':2100,'albignasego':1950,
  'noventa padovana':2200,'vigonza':1900,'rubano':2000,'limena':1700,
  'cadoneghe':1850,'saccolongo':1650,'cittadella':3200,'abano terme':2100,
  'montegrotto terme':1900,'galzignano terme':1450,'battaglia terme':1350,
  'arquà petrarca':1600,'teolo':1700,'due carrare':1550,
  'camposampiero':1750,'trebaseleghe':1600,'borgoricco':1500,'piombino dese':1450,
  'piove di sacco':1600,'conselve':1350,'este':1100,'monselice':1050,
  'montagnana':950,'default':1200
};
const TIPO_MULT = {
  'attico':1.35,'monolocale':1.10,'bilocale':1.05,'villa singola':1.20,
  'villa bifamiliare':1.10,'villetta':1.08,'duplex':1.05,'appartamento':1.0,
  'trilocale':1.0,'capannone':0.55,'terreno edificabile':3.8,'terreno agricolo':0.05
};
const STATO_MULT = {
  'nuovo':1.25,'ottimo':1.10,'buono':1.0,'discreto':0.90,'da ristrutturare':0.75,'grezzo':0.65
};

function calcolaStima(){
  const comune = document.getElementById('st-comune').value;
  const tipo   = document.getElementById('st-tipo').value;
  const mq     = parseFloat(document.getElementById('st-mq').value);
  const stato  = document.getElementById('st-stato').value;
  if(!comune){alert('Seleziona il comune'); return;}
  if(!mq||mq<5){alert('Inserisci la superficie in mq'); return;}

  const basePrice = PREZZI[comune]||PREZZI['default'];
  const tMult = TIPO_MULT[tipo]||1.0;
  const sMult = STATO_MULT[stato]||1.0;

  /* correzione scala */
  let scaleMult = 1;
  if(tipo.includes('terreno')){ /* terreno usa euro/mq diretti */ }
  else if(mq>200) scaleMult=0.91;
  else if(mq>150) scaleMult=0.96;
  else if(mq<40)  scaleMult=1.10;
  else if(mq<60)  scaleMult=1.05;

  let pricePerMq, totale;
  if(tipo.includes('terreno')){
    pricePerMq = tipo==='terreno agricolo' ? (basePrice*0.003) : (basePrice*1.8);
    totale = mq * pricePerMq;
  } else {
    pricePerMq = basePrice * tMult * sMult * scaleMult;
    totale = mq * pricePerMq;
  }

  const min = Math.round(totale*0.88/1000)*1000;
  const med = Math.round(totale/1000)*1000;
  const max = Math.round(totale*1.12/1000)*1000;
  const fmt = n => '€ '+n.toLocaleString('it-IT');

  document.getElementById('sr-min').textContent=fmt(min);
  document.getElementById('sr-med').textContent=fmt(med);
  document.getElementById('sr-max').textContent=fmt(max);
  document.getElementById('sr-mq-t').textContent=
    tipo.includes('terreno')
      ? `${mq} mq · ${fmt(Math.round(pricePerMq))}/mq`
      : `${mq} mq · circa ${fmt(Math.round(pricePerMq))}/mq`;
  document.getElementById('stima-result').style.display='block';
  document.getElementById('stima-result').scrollIntoView({behavior:'smooth',block:'nearest'});

  loadCorrelati(comune, mq, tipo);
}

async function loadCorrelati(comune, mq, tipo){
  const div=document.getElementById('stima-correlati');
  div.innerHTML='';
  if(!sb) return;
  try{
    const {data} = await sb.from('immobili').select('id,codice,titolo,slug,tipo_operazione,categoria,tipologia,comune,prezzo,superficie,locali,bagni,piano,anno_costruzione,stato,classe_energetica,garage,giardino,terrazzo,cantina,ascensore,piscina,arredato,foto,youtube_id,virtual_tour,attivo,in_evidenza,venduto,affittato,created_at,updated_at,ipe_kwh,arredo,caldaia_condensazione,camino,riscaldamento_pavimento,termopompa,pannelli_fotovoltaici,pannelli_solari,impianto_geotermico,allarme,domotica,porta_blindata,tapparelle_motorizzate,zanzariere,accesso_disabili,area_fitness,portineria,cassaforte,riscaldamento_semi_autonomo,raffreddamento_pavimento,grezzo,connettivita,distanza_mare,totale_piani,tipo_contratto,stato_manutenzione,virtual_tour_scenes,planimetrie,animali_ammessi,ingresso_indipendente,canna_fumaria,porticato,soppalco,lavanderia,mansarda,taverna,soffitta,giardino_condominiale,esposizione,camere,bagni_totali,terrazzi_num,ripostigli,garage_num,garage_doppio,posto_auto,consegna,aria_condizionata,panorama,spese_condominio,mq_giardino,mq_lotto,impianto_elettrico,indirizzo_mappa,foto_urls,soggiorno,soggiorno_angolo_cottura,cucina,riscaldamento_autonomo,riscaldamento_centralizzato,descrizione')
      .ilike('comune','%'+comune.split(' ')[0]+'%')
      .eq('attivo',true).eq('venduto',false)
      .gte('superficie',mq*0.75).lte('superficie',mq*1.25).limit(3);
    if(!data||!data.length) return;
    div.innerHTML='<div class="sr-lbl" style="margin-top:14px">Immobili simili nel portfolio</div>'+
      data.map(p=>`<a href="immobile?s=${encodeURIComponent(generatePropertySlug(p))}" class="scl">
        <img class="sc-th" src="${p.foto_principale||(p.foto&&p.foto[0])||''}" onerror="this.style.display='none'">
        <div><div class="sc-nm">${p.titolo||p.comune}</div>
        <div class="sc-mt">${p.superficie||''} mq · ${p.comune}</div>
        <div class="sc-pr">€ ${p.prezzo?.toLocaleString('it-IT')}</div></div>
      </a>`).join('');
  }catch(e){}
}

/* ══ FORM CONTATTO ══ */
async function inviaContatto(e){
  e.preventDefault();
  const btn = e.target.querySelector('.btn-send');
  btn.textContent='Invio in corso...'; btn.disabled=true;
  const payload = {
    nome: document.getElementById('cf-nome').value+' '+document.getElementById('cf-cognome').value,
    email: document.getElementById('cf-email').value,
    telefono: document.getElementById('cf-tel').value,
    tipo_richiesta: document.getElementById('cf-interesse').value,
    messaggio: document.getElementById('cf-msg').value,
    sorgente: 'homepage',
    data_richiesta: new Date().toISOString()
  };
  try{
    if(sb){ await sb.from('richieste').insert([payload]); }
    if(typeof SERVIZI_CONFIG !== 'undefined'){
      await SERVIZI_CONFIG.sendNotifica({
        subject: 'Nuovo contatto dal sito: ' + payload.nome,
        html_body: '<b>Nome:</b> ' + payload.nome +
          '<br><b>Email:</b> ' + payload.email +
          '<br><b>Telefono:</b> ' + payload.telefono +
          '<br><b>Interesse:</b> ' + (payload.tipo_richiesta || '-') +
          '<br><b>Messaggio:</b> ' + (payload.messaggio || '-') +
          '<br><b>Sorgente:</b> ' + payload.sorgente,
        reply_to: payload.email
      });
    }
  }catch(er){}
  document.getElementById('cf-ok').style.display='block';
  e.target.querySelectorAll('input,select,textarea').forEach(el=>el.value='');
  btn.textContent='✓ Inviato'; btn.style.background='var(--verde)';
}



/* ══ RICERCA RAPIDA ══ */
let rTabAttivo = 'vendita';
function setRTab(btn, tab) {
  rTabAttivo = tab;
  document.querySelectorAll('.r-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}
function doRicerca() {
  const p = new URLSearchParams();
  p.set('tab', rTabAttivo);
  const tipo   = document.getElementById('r-tipo').value;
  const zona   = document.getElementById('r-zona').value;
  const prezzo = document.getElementById('r-prezzo').value;
  const mq     = document.getElementById('r-mq').value;
  if (tipo)   p.set('tipo', tipo);
  if (zona)   p.set('zona', zona);
  if (prezzo) p.set('prezzo_max', prezzo);
  if (mq)     p.set('mq_min', mq);
  window.location.href = 'immobili?' + p.toString();
}

/* Attendi Supabase (sync + bridge in index.html) */
function waitSBThen(fn){
  if (typeof window.rigWaitSupabase === 'function') {
    window.rigWaitSupabase(function () {
      initSB();
      if (sb) fn();
      else showPropsLoadError();
    }, { onFail: showPropsLoadError });
    return;
  }
  initSB();
  if (sb) return fn();
  showPropsLoadError();
}
/* Mobile: skip caricamento immobili (CTA diretto a /immobili) — Desktop: ritardo 2s */
if(window.innerWidth > 768){
  setTimeout(function(){ waitSBThen(loadImmobili); }, 2000);
}
/* Visite virtuali homepage: catalogo locale (4 tour) + arricchimento Supabase */
setTimeout(loadVisiteVirtualiHome, 600);

/* ══ MODAL INCARICO VENDITA (solo desktop ≥769px, max 1 volta per sessione) — prima di loadBlogHome così il bind esiste anche se Supabase non fa await ══ */
(function () {
  const SK = 'ri_incarico_vendita_v2';
  const mqDesk = window.matchMedia('(min-width: 769px)');
  let pendingHref = null;
  let rootEl = null;
  let prevFocus = null;
  let keyHandler = null;

  function desk() { return mqDesk.matches; }
  function shown() { return sessionStorage.getItem(SK) === '1'; }
  function mark() { sessionStorage.setItem(SK, '1'); }

  function ensureDom() {
    if (document.getElementById('ri-incarico-root')) {
      rootEl = document.getElementById('ri-incarico-root');
      return;
    }
    document.body.insertAdjacentHTML('beforeend', ''
      + '<div id="ri-incarico-root" class="ri-incarico-root" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="ri-incarico-title">'
      + '  <div class="ri-incarico-backdrop" data-ri-incarico-dismiss="1"></div>'
      + '  <div class="ri-incarico-panel">'
      + '    <button type="button" class="ri-incarico-x" data-ri-incarico-dismiss="1" aria-label="Chiudi finestra">&times;</button>'
      + '    <div class="ri-incarico-kicker">Consulenza vendita</div>'
      + '    <h2 id="ri-incarico-title" class="ri-incarico-title">Affidaci l&rsquo;incarico per la vendita nel Padovano</h2>'
      + '    <p class="ri-incarico-lead">Se stai approfondendo le nostre guide, &egrave; il momento giusto per un confronto professionale senza impegno.</p>'
      + '    <p class="ri-incarico-body">Un unico referente segue l&rsquo;immobile dall&rsquo;analisi di mercato alla strategia di valorizzazione e alla trattativa. Onorari e modalit&agrave; di incarico chiari fin dal primo incontro in agenzia.</p>'
      + '    <div class="ri-incarico-actions">'
      + '      <a href="landing-valutazione" class="ri-incarico-btn ri-incarico-btn--pri" id="ri-incarico-cta">Richiedi valutazione gratuita</a>'
      + '      <button type="button" class="ri-incarico-btn ri-incarico-btn--sec ri-incarico-foc" id="ri-incarico-secondary"></button>'
      + '    </div>'
      + '    <p class="ri-incarico-foot">Puoi chiudere in qualsiasi momento (anche con Esc). Questo messaggio non comparir&agrave; di nuovo in questa sessione.</p>'
      + '  </div>'
      + '</div>');
    rootEl = document.getElementById('ri-incarico-root');
    const sec = document.getElementById('ri-incarico-secondary');
    const cta = document.getElementById('ri-incarico-cta');
    rootEl.addEventListener('click', function (e) {
      if (!e.target.closest('[data-ri-incarico-dismiss]')) return;
      closeModal(pendingHref || null);
    });
    if (sec) sec.addEventListener('click', function () { closeModal(pendingHref || null); });
    if (cta) cta.addEventListener('click', function (e) {
      e.preventDefault();
      closeModal(null);
      window.location.href = 'contatti';
    });
  }

  function onKey(e) {
    if (e.key === 'Escape' && rootEl && rootEl.classList.contains('is-open')) {
      e.preventDefault();
      closeModal(pendingHref || null);
    }
  }

  function openModal(href) {
    if (!desk() || shown()) return false;
    mark();
    pendingHref = href || null;
    ensureDom();
    if (!rootEl) return false;
    const sec = document.getElementById('ri-incarico-secondary');
    if (sec) sec.textContent = pendingHref ? 'Continua a leggere la guida' : 'Chiudi';
    rootEl.classList.add('is-open');
    rootEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    prevFocus = document.activeElement;
    keyHandler = onKey;
    document.addEventListener('keydown', keyHandler);
    const fb = rootEl.querySelector('.ri-incarico-foc');
    if (fb && typeof fb.focus === 'function') setTimeout(function () { fb.focus(); }, 60);
    return true;
  }

  function closeModal(navHref) {
    if (!rootEl) return;
    rootEl.classList.remove('is-open');
    rootEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
    const h = navHref;
    pendingHref = null;
    if (prevFocus && typeof prevFocus.focus === 'function') try { prevFocus.focus(); } catch (x) {}
    prevFocus = null;
    if (h) window.location.href = h;
  }

  function bindGrid(gridEl) {
    if (!gridEl || gridEl.dataset.riIncaricoBound === '1') return;
    gridEl.dataset.riIncaricoBound = '1';
    gridEl.addEventListener('click', function (ev) {
      const card = ev.target.closest('.blog-card');
      if (!card || !gridEl.contains(card)) return;
      const href = card.getAttribute('data-card-href');
      if (!href) return;
      if (!desk() || shown()) {
        window.location.href = href;
        return;
      }
      ev.preventDefault();
      openModal(href);
    });
    gridEl.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const card = ev.target.closest('.blog-card');
      if (!card || !gridEl.contains(card)) return;
      const href = card.getAttribute('data-card-href');
      if (!href) return;
      ev.preventDefault();
      if (!desk() || shown()) {
        window.location.href = href;
        return;
      }
      openModal(href);
    });
  }

  const blogSec = document.getElementById('blog');
  if (blogSec) {
    const io = new IntersectionObserver(function (ents) {
      if (!ents[0] || !ents[0].isIntersecting) return;
      if (!desk() || shown()) return;
      io.disconnect();
      openModal(null);
    }, { threshold: 0.12, rootMargin: '0px 0px 0px 0px' });
    io.observe(blogSec);
  }

  window._rigBindIncaricoGrid = bindGrid;
})();

// ══ BLOG DINAMICO HOMEPAGE ══
function generateSlug(titolo) {
  let s = String(titolo || '')
    .replace(/\u2019/g, "'").replace(/\u2018/g, "'").replace(/\u2013/g, '-').replace(/\u2014/g, '-')
    .toLowerCase()
    .replace(/[àáâãäå]/g,'a').replace(/[èéêë]/g,'e').replace(/[ìíîï]/g,'i')
    .replace(/[òóôõö]/g,'o').replace(/[ùúûü]/g,'u').replace(/[ç]/g,'c')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80).replace(/-+$/g,'');
  if (!s.endsWith('-padova') && !s.endsWith('padova')) s += '-padova';
  return s;
}

(async function loadBlogHome() {
  const grid = document.getElementById('blogGridHome');
  if (!grid) return;
  // Mappa fallback per articoli statici (immagine + url dedicato)
  const staticMap = {
    "imu e affitti a padova: la proposta per il 2027": {"img": "img/blog/blog-imu-concordato-padova-proposta-2027-card.webp", "url": "blog-imu-concordato-padova-proposta-2027"},
    "nuda proprietà a padova: vendere senza lasciare casa": {"img": "img/blog/blog-nuda-proprieta-padova-scelta-card.webp", "url": "blog-nuda-proprieta-padova-scelta"},
    "vendere casa abitata a padova: visite e privacy": {"img": "img/blog/blog-vendere-casa-abitata-padova-visite-privacy-card.webp", "url": "blog-vendere-casa-abitata-padova-visite-privacy"},
    'imu seconda casa a padova 2026: aliquota, calcolo e scadenze': { img: 'img/blog/blog-imu-seconda-casa-padova-2026-hero.webp', url: 'blog-imu-seconda-casa-padova-2026' },
    'una domanda non costa nulla: perché contattarci può cambiarti la vita': { img: 'img/blog/blog-una-domanda-non-costa-nulla-card.webp', url: 'blog-una-domanda-non-costa-nulla' },
    'cedolare 5% concordati: la proposta 2027 per gli affitti': { img: 'img/blog/blog-cedolare-5-concordati-proposta-2027-padova-hero.webp', url: 'blog-cedolare-5-concordati-proposta-2027-padova' },
    'casa non si vende padova strategia 2026': { img: 'img/blog/blog-casa-non-si-vende-padova-strategia-2026-hero.webp', url: 'blog-casa-non-si-vende-padova-strategia-2026' },
    'bonus mobili barriere architettoniche 2026 padova': { img: 'img/blog/blog-bonus-mobili-barriere-architettoniche-2026-padova-hero.webp', url: 'blog-bonus-mobili-barriere-architettoniche-2026-padova' },
    'legge bilancio 198 bonus edilizi 2026 padova': { img: 'img/blog/blog-legge-bilancio-198-2026-bonus-edilizi-padova-hero.webp', url: 'blog-legge-bilancio-198-2026-bonus-edilizi-padova' },
    'bonus casa 2027 detrazioni padova': { img: 'img/blog/blog-bonus-casa-2027-detrazioni-padova-hero.webp', url: 'blog-bonus-casa-2027-detrazioni-padova' },
    'finanziamenti formazione studenti padova 2026': { img: 'img/blog/blog-finanza-agevolata-formazione-studenti-padova-2026-hero.webp', url: 'blog-finanza-agevolata-formazione-studenti-padova-2026' },
    'gestione locazione delegata padova 2026': { img: 'img/blog/blog-gestione-locazione-delegata-padova-2026-hero.webp', url: 'blog-gestione-locazione-delegata-padova-2026' },
    'case prefabbricate: futuro secondo musk? guida 2026': { img: 'img/blog/blog-case-prefabbricate-futuro-elon-musk-2026-hero.webp', url: 'blog-case-prefabbricate-futuro-elon-musk-2026' },
    'zona imma limena: pochi immobili, domanda alta 2027': { img: 'img/blog/blog-zona-imma-limena-domanda-offerta-2027-hero.webp', url: 'blog-zona-imma-limena-domanda-offerta-2027' },
    'mutuo under 36: tassi in aumento, fisso o variabile 2027': { img: 'img/blog/blog-mutuo-under-36-tassi-fisso-variabile-2027-hero.webp', url: 'blog-mutuo-under-36-tassi-fisso-variabile-2027' },
    'vendere casa limena proprietario 2026': { img: 'img/blog/blog-vendere-casa-limena-proprietario-2026-hero.webp', url: 'blog-vendere-casa-limena-proprietario-2026' },
    'affittare casa padova proprietario 2026': { img: 'img/blog/blog-affittare-casa-padova-proprietario-2026-hero.webp', url: 'blog-affittare-casa-padova-proprietario-2026' },
    'vendere o affittare padova 2026': { img: 'img/blog/blog-vendere-o-affittare-padova-2026-hero.webp', url: 'blog-vendere-o-affittare-padova-2026' },
    'valutazione immobile padova guida 2026': { img: 'img/blog/blog-valutazione-casa-padova-guida-2026-hero.webp', url: 'blog-valutazione-casa-padova-guida-2026' },
    'spese condominiali acquisto padova 2026': { img: 'img/blog/blog-spese-condominiali-acquisto-padova-2026-hero.webp', url: 'blog-spese-condominiali-acquisto-padova-2026' },
    'proposta acquisto negoziazione padova 2026': { img: 'img/blog/blog-proposta-acquisto-negoziazione-padova-2026-hero.webp', url: 'blog-proposta-acquisto-negoziazione-padova-2026' },
    'canone concordato padova guida 2026': { img: 'img/blog/blog-canone-concordato-padova-guida-2026-hero.webp', url: 'blog-canone-concordato-padova-guida-2026' },
    'gergo immobiliare padova spiegato 2026': { img: 'img/blog/blog-gergo-immobiliare-padova-spiegato-2026-hero.webp', url: 'blog-gergo-immobiliare-padova-spiegato-2026' },
    'tassi euribor mutui padova agosto 2026': { img: 'img/blog/blog-tassi-euribor-mutui-padova-agosto-2026-hero.webp', url: 'blog-tassi-euribor-mutui-padova-agosto-2026' },
    'registro contratti affitto padova 2026': { img: 'img/blog/blog-registro-contratti-affitto-padova-2026-hero.webp', url: 'blog-registro-contratti-affitto-padova-2026' },
    'visura catastale acquisto casa padova 2026': { img: 'img/blog/blog-visura-catastale-acquisto-casa-padova-2026-hero.webp', url: 'blog-visura-catastale-acquisto-casa-padova-2026' },
    'caro affitti padova under 35 guida 2026': { img: 'img/blog/blog-caro-affitti-padova-under-35-hero.webp', url: 'blog-caro-affitti-padova-under-35-guida-2026' },
    'coliving padova limena giovani professionisti 2026': { img: 'img/blog/blog-coliving-padova-limena-hero.webp', url: 'blog-coliving-padova-limena-giovani-professionisti-2026' },
    'prima casa under 36 consap padova 2026': { img: 'img/blog/blog-prima-casa-under-36-consap-hero.webp', url: 'blog-prima-casa-under-36-consap-padova-2026' },
    'domanda residenziale supera offerta q1 2026: padova': { img: 'img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp', url: 'blog-domanda-residenziale-supera-offerta-2026-padova' },
    'ricerche online tipologie casa 2026: padova': { img: 'img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp', url: 'blog-ricerche-online-tipologie-casa-2026-padova' },
    'italy rental market +1% january 2026 — padua guide': { img: 'img/blog/blog-italy-rental-market-january-2026.webp', url: 'blog-italy-rental-market-positive-start-january-2026' },
    'outlook living italia 2026: btr, pbsa e padova': { img: 'img/blog/blog-outlook-living-italia-2026-padova.webp', url: 'blog-outlook-living-italia-2026-padova' },
    'student rentals padua 2026 — english guide': { img: 'img/blog/blog-student-rentals-padova-guide-2026.webp', url: 'blog-student-rentals-padova-guide-2026' },
    'rental contract padua 2026 — english guide': { img: 'img/blog/blog-rental-contract-padova-guide-2026.webp', url: 'blog-rental-contract-padova-guide-2026' },
    'padua housing market guide 2026 — english': { img: 'img/blog/blog-padova-housing-market-guide-2026.webp', url: 'blog-padova-housing-market-guide-2026' },
    'domanda residenziale supera offerta q1 2026: padova': { img: 'img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp', url: 'blog-domanda-residenziale-supera-offerta-2026-padova' },
    'ricerche online tipologie casa 2026: padova': { img: 'img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp', url: 'blog-ricerche-online-tipologie-casa-2026-padova' },
    'italy rental market +1% january 2026 — padua guide': { img: 'img/blog/blog-italy-rental-market-january-2026.webp', url: 'blog-italy-rental-market-positive-start-january-2026' },
    'outlook living italia 2026: btr, pbsa e padova': { img: 'img/blog/blog-outlook-living-italia-2026-padova.webp', url: 'blog-outlook-living-italia-2026-padova' },
    'student rentals padua 2026 — english guide': { img: 'img/blog/blog-student-rentals-padova-guide-2026.webp', url: 'blog-student-rentals-padova-guide-2026' },
    'rental contract padua 2026 — english guide': { img: 'img/blog/blog-rental-contract-padova-guide-2026.webp', url: 'blog-rental-contract-padova-guide-2026' },
    'padua housing market guide 2026 — english': { img: 'img/blog/blog-padova-housing-market-guide-2026.webp', url: 'blog-padova-housing-market-guide-2026' },
    'appartamento limena: guida acquisto 2026': { img: 'img/blog/blog-appartamento-limena-guida-acquisto-2026.webp', url: 'blog-appartamento-limena-guida-acquisto-2026' },
    'case vendita limena: leggere annunci 2026': { img: 'img/blog/blog-case-vendita-limena-leggere-annunci-2026.webp', url: 'blog-case-vendita-limena-leggere-annunci-2026' },
    'appartamento affitto limena: contratto 2026': { img: 'img/blog/blog-appartamento-affitto-limena-contratto-2026.webp', url: 'blog-appartamento-affitto-limena-contratto-2026' },
    'bilocale trilocale limena: scelta 2026': { img: 'img/blog/blog-bilocale-trilocale-limena-scelta-2026.webp', url: 'blog-bilocale-trilocale-limena-scelta-2026' },
    'gruppo immobiliare righetto limena 2026': { img: 'img/blog/blog-gruppo-immobiliare-righetto-limena-2026.webp', url: 'blog-gruppo-immobiliare-righetto-limena-2026' },
    'domanda residenziale supera offerta q1 2026: padova': { img: 'img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp', url: 'blog-domanda-residenziale-supera-offerta-2026-padova' },
    'ricerche online tipologie casa 2026: padova': { img: 'img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp', url: 'blog-ricerche-online-tipologie-casa-2026-padova' },
    'italy rental market +1% january 2026 — padua guide': { img: 'img/blog/blog-italy-rental-market-january-2026.webp', url: 'blog-italy-rental-market-positive-start-january-2026' },
    'outlook living italia 2026: btr, pbsa e padova': { img: 'img/blog/blog-outlook-living-italia-2026-padova.webp', url: 'blog-outlook-living-italia-2026-padova' },
    'student rentals padua 2026 — english guide': { img: 'img/blog/blog-student-rentals-padova-guide-2026.webp', url: 'blog-student-rentals-padova-guide-2026' },
    'rental contract padua 2026 — english guide': { img: 'img/blog/blog-rental-contract-padova-guide-2026.webp', url: 'blog-rental-contract-padova-guide-2026' },
    'padua housing market guide 2026 — english': { img: 'img/blog/blog-padova-housing-market-guide-2026.webp', url: 'blog-padova-housing-market-guide-2026' },
    'domanda residenziale supera offerta q1 2026: padova': { img: 'img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp', url: 'blog-domanda-residenziale-supera-offerta-2026-padova' },
    'ricerche online tipologie casa 2026: padova': { img: 'img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp', url: 'blog-ricerche-online-tipologie-casa-2026-padova' },
    'italy rental market +1% january 2026 — padua guide': { img: 'img/blog/blog-italy-rental-market-january-2026.webp', url: 'blog-italy-rental-market-positive-start-january-2026' },
    'outlook living italia 2026: btr, pbsa e padova': { img: 'img/blog/blog-outlook-living-italia-2026-padova.webp', url: 'blog-outlook-living-italia-2026-padova' },
    'student rentals padua 2026 — english guide': { img: 'img/blog/blog-student-rentals-padova-guide-2026.webp', url: 'blog-student-rentals-padova-guide-2026' },
    'rental contract padua 2026 — english guide': { img: 'img/blog/blog-rental-contract-padova-guide-2026.webp', url: 'blog-rental-contract-padova-guide-2026' },
    'padua housing market guide 2026 — english': { img: 'img/blog/blog-padova-housing-market-guide-2026.webp', url: 'blog-padova-housing-market-guide-2026' },
    '5 domande in agenzia: cosa chiedere e pretendere a padova': { img: 'img/blog/blog-5-domande-appuntamento-agenzia-padova-2026.webp', url: 'blog-5-domande-appuntamento-agenzia-padova-2026' },
    '5 errori in visita immobile: cosa non fare a padova': { img: 'img/blog/blog-checklist-verifiche-prima-compromesso-padova-2026.webp', url: 'blog-5-errori-visita-immobile-padova-2026' },
    '«so tutto io»: staging, documenti, ape e prezzo giusto': { img: 'img/blog/blog-documenti-compravendita-rogito-padova-2026.webp', url: 'blog-so-tutto-io-venditore-presuntuoso-padova-2026' },
    'stanza universitaria padova 2026: canoni 490€ e +46%': { img: 'img/blog/blog-affitti-canoni-fimaa-q1-2026-padova.webp', url: 'blog-stanza-universitaria-padova-canoni-2026' },
    'studentati veneto 2026: posti letto esu, privati e pnrr': { img: 'img/blog/blog-nuove-costruzioni-mercato-veneto-2026-padova.webp', url: 'blog-studentati-veneto-2026-posti-letto' },
    'residenze green padova tribloc 2026: 180 camere nzeb': { img: 'img/blog/blog-domanda-case-green-padova-2026.webp', url: 'blog-residenze-green-padova-tribloc-2026' },
    'vicenza residenze universitarie calmierate 2026: pnrr e querini': { img: 'img/blog/blog-piano-casa-decreto-66-2026-padova.webp', url: 'blog-vicenza-residenze-universitarie-calmierate-2026' },
    'housing lavoratori veneto 2026: edilcassa fondo 250.000€': { img: 'img/blog/blog-costi-costruzione-istat-padova-2026.webp', url: 'blog-housing-lavoratori-veneto-edilcassa-2026' },
    'case più vendute nel padovano: tipologie e metrature nel 2026': { img: 'img/blog/blog-case-piu-vendute-padova-2026.webp', url: 'blog-case-piu-vendute-tipologie-padova-2026' },
    'casa vendibile tra 5 anni: ape, case green e posizione a padova': { img: 'img/blog/blog-casa-vendibile-5-anni-case-green-padova-2026.webp', url: 'blog-casa-vendibile-5-anni-case-green-padova-2026' },
    'bonus edilizi 2026: detrazioni 50% e ecobonus per padova': { img: 'img/blog/blog-bonus-edilizi-2026-incentivi-casa-padova.webp', url: 'blog-bonus-edilizi-2026-incentivi-casa-padova' },
    'acquisizioni portale righetto giugno 2026: case, uffici e capannone': { img: 'img/blog/blog-ultime-acquisizioni-residenziali-padova-giugno-2026.webp', url: 'blog-ultime-acquisizioni-residenziali-padova-giugno-2026' },
    'ultime 5 acquisizioni commerciali padova 2026: uffici e capannoni': { img: 'img/blog/blog-ultime-acquisizioni-commerciali-padova-giugno-2026.webp', url: 'blog-ultime-acquisizioni-commerciali-padova-giugno-2026' },
    'compravendite italia q1 2026: dati agenzia entrate e lettura padova': { img: 'img/blog/blog-compravendite-italia-q1-agenzia-entrate-2026.webp', url: 'blog-compravendite-italia-q1-agenzia-entrate-2026-padova' },
    'affitti q1 2026: canoni fimaa +3-4% e mercato studenti padova': { img: 'img/blog/blog-affitti-canoni-fimaa-q1-2026-padova.webp', url: 'blog-affitti-canoni-fimaa-q1-2026-padova' },
    'nuove costruzioni veneto 2026: +14,6% ade e cintura padovana': { img: 'img/blog/blog-nuove-costruzioni-mercato-veneto-2026-padova.webp', url: 'blog-nuove-costruzioni-mercato-veneto-2026-padova' },
    'piano casa decreto 66/2026: 100mila alloggi e impatto padova': { img: 'img/blog/blog-piano-casa-decreto-66-2026-padova.webp', url: 'blog-piano-casa-decreto-66-2026-padova' },
    'bce giugno 2026: +25 bp, euribor e mutui a padova': { img: 'img/blog/blog-bce-tassi-mutui-giugno-2026-padova.webp', url: 'blog-bce-tassi-mutui-giugno-2026-padova' },
    'righetto immobiliare dal 2000: storia, zone e ultime acquisizioni': { img: 'img/team/righetto-noi-ci-siamo-video-poster.webp', url: 'blog-righetto-storia-territorio-acquisizioni-2026' },
    'gestione spese casa dopo l\'acquisto a padova 2026: energia, imu, dispensa': { img: 'img/blog/blog-gestione-spese-casa-padova-2026.webp', url: 'blog-gestione-spese-casa-risparmio-padova-2026' },
    'come scegliere l\'immobile giusto a padova 2026: zona, luce, condominio': { img: 'img/blog/blog-scegliere-immobile-giusto-padova-2026.webp', url: 'blog-scegliere-immobile-giusto-padova-2026' },
    'quattro imposte al rogito prima casa padova 2026: iva, registro, ipotecaria, catastale': { img: 'img/blog/blog-quattro-imposte-rogitio-prima-casa-padova-2026.webp', url: 'blog-quattro-imposte-rogitio-prima-casa-padova-2026' },
    'costi proprietà padova 2026: acquisto, possesso, vendita e plusvalenza 26%': { img: 'img/blog/blog-costi-proprieta-acquisto-possesso-vendita-padova-2026.webp', url: 'blog-costi-proprieta-acquisto-possesso-vendita-padova-2026' },
    'dieci errori da evitare nell\'acquisto casa a padova 2026': { img: 'img/blog/blog-dieci-errori-acquisto-casa-padova-2026.webp', url: 'blog-dieci-errori-acquisto-casa-padova-2026' },
    'checklist verifiche prima del compromesso a padova 2026': { img: 'img/blog/blog-checklist-verifiche-prima-compromesso-padova-2026.webp', url: 'blog-checklist-verifiche-prima-compromesso-padova-2026' },
    'documenti necessari per la compravendita di un immobile: guida pratica per venditori e acquirenti': { img: 'img/blog/blog-documenti-compravendita-rogito-padova-2026.webp', url: 'blog-documenti-compravendita-rogito-padova-2026' },
    'sondaggio abitativo banca d\'italia q1 2026: ltv 77,2% e mutuo al 64,5%': { img: 'img/blog/blog-sondaggio-bancaditalia-q1-2026.webp', url: 'blog-sondaggio-bancaditalia-q1-2026-padova' },
    'costi costruzione istat marzo 2026: +0,8% mensile, indice 117,2': { img: 'img/blog/blog-costi-costruzione-istat-padova-2026.webp', url: 'blog-costi-costruzione-istat-padova-2026' },
    'barometro mutui crif q1 2026: domanda -12,4%, importo medio 161.059 €': { img: 'img/blog/blog-barometro-mutui-crif-padova-2026.webp', url: 'blog-barometro-mutui-crif-padova-2026' },
    'dazi usa-ue e mercato padovano 2026: turnberry 15%, filiera veneto': { img: 'img/blog/blog-dazi-usa-ue-mercato-padova-2026.webp', url: 'blog-dazi-usa-ue-mercato-padova-2026' },
    'eurocamera e accordo dazi usa 2026: compromesso strasburgo, sunset 2029': { img: 'img/blog/blog-eurocamera-accordo-dazi-usa-2026.webp', url: 'blog-eurocamera-accordo-dazi-usa-2026' },
    'righetto immobiliare: bilancio 2025, valori e soluzioni affitto nel 2026': { img: 'img/team/titolari.webp', url: 'blog-righetto-bilancio-2025-soluzioni-affitto-2026' },
    'guida ai quartieri di padova: dove comprare casa nel 2026': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-quartieri-padova-2026' },
    'affitto studenti padova 2026: zone, prezzi e guida completa': { img: 'img/foto-servizi/contratti-di-locazione-padova.webp', url: 'blog-affitto-studenti-padova' },
    'mercato immobiliare padova 2026: prezzi, tendenze e previsioni': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-mercato-immobiliare-padova-2026' },
    'conviene comprare casa a padova o restare in affitto? analisi su 20 anni': { img: 'img/blog/comprare-affittare-padova.webp', url: 'blog-comprare-affittare-padova' },
    'case in vendita padova 2026: prezzi, zone migliori e guida completa': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-case-vendita-padova' },
    'mutuo prima casa a padova: guida completa 2026': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-mutuo-prima-casa-padova' },
    "ca' marcello mestre: riqualificazione e investimento nel veneto": { img: 'img/blog/ca-marcello-hero.webp', url: 'blog-ca-marcello-mestre' },
    "ca' marcello mestre: hub turistico da 70 milioni": { img: 'img/blog/ca-marcello-hero.webp', url: 'blog-ca-marcello-mestre' },
    'case in vendita limena: prezzi, zone e guida': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'zona-limena' },
    "l'impegno quotidiano di un'agenzia immobiliare: tra burocrazia e incertezza mutui": { img: 'img/blog/ufficio-righetto-immobiliare.webp', url: 'blog-impegno-quotidiano-agenzia-immobiliare' },
    'appartamento nuova costruzione limena: 101 mq con giardino 310 mq in classe a4': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-appartamento-nuova-costruzione-limena' },
    'comprare casa a padova nel 2026: guida definitiva passo dopo passo': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-comprare-casa-padova-guida-2026' },
    'quanto costa vendere casa a padova nel 2026? costi, tasse e tempi reali': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-costi-vendere-casa-padova-2026' },
    'home staging padova: come vendere casa prima e meglio': { img: 'img/blog/home-staging.webp', url: 'blog-home-staging-padova' },
    'vendere casa a padova: 7 errori costosi da evitare': { img: 'img/team/titolari.webp', url: 'vendere-casa-padova-errori' },
    'documenti per vendere casa nel 2026: lista completa e guida pratica': { img: 'img/foto-servizi/gestione-preliminari-padova.webp', url: 'blog-documenti-vendita-casa' },
    'tasse vendita casa 2026: plusvalenza, imposte e guida fiscale completa': { img: 'img/foto-servizi/attivazione-utenze-e-servizi-padova.webp', url: 'blog-tasse-vendita-casa' },
    'casa ereditata a padova: cosa fare, tasse e come venderla nel 2026': { img: 'img/foto-servizi/gestioni-immobili-padova.webp', url: 'blog-successione-immobiliare-padova' },
    'agevolazioni prima casa 2026: bonus, requisiti e come ottenerli': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-agevolazioni-prima-casa-2026' },
    'investire nel mercato immobiliare a padova nel 2026: guida completa': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-investire-immobiliare-padova' },
    'contratto di affitto a padova 2026: canone concordato e guida completa': { img: 'img/foto-servizi/contratti-di-locazione-padova.webp', url: 'blog-contratto-affitto-padova' },
    'rendimento affitto padova 2026: calcolo e analisi per quartiere': { img: 'img/blog/blog-rendimento-affitto-padova-hero.webp', url: 'blog-rendimento-affitto-padova' },
    'tempi vendita casa padova 2026: quanto ci vuole davvero?': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-tempi-vendita-casa-padova' },
    'servizi e infrastrutture nelle zone di padova — guida interattiva': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-servizi-infrastrutture-padova' },
    'scuole e istruzione a padova per zone — guida interattiva': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-scuole-istruzione-padova' },
    'trasporti e mobilita\' a padova per zone — guida interattiva': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-trasporti-mobilita-padova' },
    'direttiva case green ue 2024: cosa cambia per le case a limena e padova': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-direttiva-case-green-limena-padova' },
    'vendere casa a padova nel 2026: 7 strategie per massimizzare il prezzo': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-vendita-immobiliare-padova-strategie-2026' },
    'compravendite padova 2026: l\'anno record con 800.000 transazioni in italia': { img: 'img/foto-servizi/gestione-preliminari-padova.webp', url: 'blog-compravendite-padova-record-2026' },
    'prezzi case padova 2026 zona per zona: mappa completa e previsioni': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-prezzi-case-padova-zona-2026' },
    'affitti padova 2026: canoni in crescita del +8%, zone e previsioni': { img: 'img/foto-servizi/contratti-di-locazione-padova.webp', url: 'blog-affitti-padova-canoni-2026' },
    'affitto breve a padova 2026: rendimenti, regole e opportunita\'': { img: 'img/foto-servizi/gestioni-immobili-padova.webp', url: 'blog-affitto-breve-padova-2026' },
    'affitti padova: perche\' la domanda supera l\'offerta nel 2026': { img: 'img/foto-servizi/attivazione-utenze-e-servizi-padova.webp', url: 'blog-squilibrio-domanda-offerta-affitti-padova' },
    'crisi immobiliare 2026: cosa succede a padova tra prezzi e compravendite': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-crisi-immobiliare-padova-2026' },
    'bolla immobiliare a padova nel 2026? analisi dei rischi reali': { img: 'img/foto-servizi/gestione-preliminari-padova.webp', url: 'blog-bolla-immobiliare-padova-2026' },
    'emergenza casa padova 2026: dati, cause e possibili soluzioni': { img: 'img/foto-servizi/attivazione-utenze-e-servizi-padova.webp', url: 'blog-emergenza-abitativa-padova-2026' },
    'mutui casa a padova 2026: tassi aggiornati e migliori offerte': { img: 'img/foto-servizi/gestione-preliminari-padova.webp', url: 'blog-mutui-casa-padova-2026' },
    'surroga mutuo 2026: quando conviene e come risparmiare a padova': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-surroga-mutuo-padova-2026' },
    'mutuo tasso fisso o variabile nel 2026? guida alla scelta a padova': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-mutuo-fisso-variabile-padova-2026' },
    'caparra confirmatoria: guida completa per chi compra o vende casa a padova': { img: 'img/foto-servizi/gestione-preliminari-padova.webp', url: 'blog-caparra-confirmatoria-padova' },
    'mercato immobiliare limena 2026: guida omi, territorio e valori': { img: 'img/blog/limena-oratorio-beata-vergine-rosario.jpg', url: 'blog-mercato-immobiliare-limena-2026' },
    'mercato immobiliare sacro cuore padova: guida omi zona d6 e valori 2026': { img: 'img/blog/padova-arcella-gesu-buon-pastore.jpg', url: 'blog-mercato-sacrocuore-padova-omi-2026' },
    'immobili centro storico padova 2026: prezzi, rendimenti e analisi': { img: 'img/foto-servizi/vendita-immobili-padova.webp', url: 'blog-mercato-immobiliare-padova-centro-2026' },
    'limena o centro padova? dove comprare casa nel 2026: confronto dati': { img: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url: 'blog-limena-vs-padova-centro-dove-comprare-2026' },
    'mutui a tasso fisso nel padovano: dati banca d\'italia e orientamento 2026': { img: 'img/blog/blog-mutui-coppia-giovani-padova.webp', url: 'blog-mutui-tasso-fisso-bancaitalia-padova-2026' },
    'quotazioni e locazioni a padova: omi e monitor istat 2026': { img: 'img/blog/blog-omi-professionisti-ufficio.webp', url: 'blog-quotazioni-locazioni-omi-istat-padova-2026' },
    'compravendite nel veneto e sulla cintura di padova: lettura dei dati 2026': { img: 'img/blog/comprare-affittare-padova.webp', url: 'blog-compravendite-veneto-cintura-padova-2026' },
    'imposte di registro e ipotecarie nella compravendita: guida per il padovano': { img: 'img/blog/tasse-vendita-casa.webp', url: 'blog-imposte-registro-catasto-compravendita-padova-2026' },
    'dal prezzo alla proposta: percorso operativo per vendere nel padovano (2026)': { img: 'img/blog/home-staging.webp', url: 'blog-percorso-vendita-immobile-padova-2026' },
    'geopolitica, energia e tassi: effetti sul mercato immobiliare e cautele pratiche': { img: 'img/blog/blog-geopolitica-fiore-carrarmato.webp', url: 'blog-immobiliare-geopolitica-energia-tassi-2026' },
    'patrimonio casa e resilienza urbana: lezioni dal contesto globale per il nord-est': { img: 'img/blog/blog-patrimonio-casa-resilienza-mercati-globali-2026.png', url: 'blog-patrimonio-casa-resilienza-mercati-globali-2026' },
    'mutui più selettivi: come le banche valutano reddito e garanzie nel 2026': { img: 'img/blog/blog-mutui-selettivi-banche-padova-2026.png', url: 'blog-mutui-selettivi-banche-padova-2026' },
    'tensioni in medio oriente e mercato immobiliare italiano: canali economici (non cronaca)': { img: 'img/blog/blog-mercato-italiano-tensioni-medio-oriente-2026.png', url: 'blog-mercato-italiano-tensioni-medio-oriente-2026' },
    'prospettive mercato residenziale italia: come leggere le ricerche di settore nel 2026': { img: 'img/blog/blog-prospettive-mercato-residenziale-italia-2026.png', url: 'blog-prospettive-mercato-residenziale-italia-2026' },
    'previsioni immobiliari e scenari di conflitto: come usarle senza allarmismi': { img: 'img/blog/blog-previsioni-immobiliari-scenari-geopolitica-2026.png', url: 'blog-previsioni-immobiliari-scenari-geopolitica-2026' },
    'mercato immobiliare a piazzola sul brenta nel 2026: come leggere omi e contesto provinciale': { img: 'img/blog/blog-piazzola-brenta-mercato-2026.webp', url: 'blog-mercato-immobiliare-piazzola-sul-brenta-2026' },
    'vigonza e rubano: guida all\'acquisto nella cintura del capoluogo euganeo (2026)': { img: 'img/blog/blog-vigonza-rubano-cintura-2026.webp', url: 'blog-vigonza-rubano-comprare-casa-cintura-2026' },
    'planimetria catastale e compravendita nel padovano: controlli prima del rogito (2026)': { img: 'img/blog/blog-planimetria-catasto-padova-2026.webp', url: 'blog-planimetria-catastale-compravendita-padova-2026' },
    'permuta immobiliare nel padovano: come funziona e quali cautele adottare (2026)': { img: 'img/blog/blog-permuta-immobiliare-padova-2026.webp', url: 'blog-permuta-immobiliare-padova-2026' },
    'ape e prestazione energetica nell\'acquisto di casa nel padovano: cosa verificare nel 2026': { img: 'img/blog/blog-ape-acquisto-padova-2026.webp', url: 'blog-ape-prestazione-energetica-acquisto-padova-2026' },
    'domanda di case green ad alta efficienza nel padovano: strategie con dati omi e ape': { img: 'img/blog/blog-domanda-case-green-padova-2026.webp', url: 'blog-domanda-case-green-certificazione-padova-2026' },
    'tassi mutui ai livelli più bassi della fase: come orientarsi nel padovano con fonti banca d\'italia': { img: 'img/blog/blog-tassi-mutui-minimi-padova-2026.webp', url: 'blog-tassi-mutui-minimi-approfittarne-padova-2026' },
    'bonus mobili e grandi elettrodomestici 2026: massimizzare la detrazione con ristrutturazioni edilizie': { img: 'img/blog/blog-bonus-mobili-ristrutturazioni-2026.webp', url: 'blog-bonus-mobili-2026-massimizzare-ristrutturazioni' },
    'geopolitica, energia e mutui: effetti possibili su case nel nord-est e lettura prudenziale 2026': { img: 'img/blog/blog-geopolitica-mercato-immobiliare-italia-2026.webp', url: 'blog-geopolitica-ucraina-prezzi-mutui-italia-veneto-2026' },
    'cosa distingue un\'agenzia immobiliare di alto livello: risposte rapide, processi chiari e tool digitali': { img: 'img/blog/blog-agenzia-top-servizi-padova-2026.webp', url: 'blog-agenzia-immobiliare-top-servizi-padova-2026' },
    'comprare casa padova: storia a fumetti in 4 episodi': { img: 'img/blog/blog-percorso-acquisto-casa-padova-fumetto-2026-hero.webp', url: 'blog-percorso-acquisto-casa-padova-fumetto-2026' },
    'registrazione locazione: storia a fumetto proprietari': { img: 'img/blog/blog-registrazione-locazione-fumetto-proprietari-padova-2026-hero.webp', url: 'blog-registrazione-locazione-fumetto-proprietari-padova-2026' },
    'percorso acquisto casa: storia a fumetti in 4 fasi': { img: 'img/blog/blog-percorso-acquisto-casa-padova-fumetto-2026-hero.webp', url: 'blog-percorso-acquisto-casa-padova-fumetto-2026' }
  };
  // Articoli statici (sempre presenti)
  const articoliStatici = [
    {"titolo": "Proposta d'acquisto su misura: cosa chiarire prima di firmare", "categoria": "Vendita e proprietari", "data": "2026-12-11", "stato": "pubblicato", "immagine_copertina": "img/blog/blog-proposta-acquisto-su-misura-card.webp", "ai_generated": false, "url_statico": "blog-proposta-acquisto-su-misura", "tempo": 4, "autore": "Redazione Righetto", "contenuto": "Un modulo può dare ordine alla trattativa, ma non può decidere al posto tuo. Prima di fare una proposta per comprare casa, metti per iscritto prezzo, tempi e condizioni che contano davvero per te e rendili chiari anche al venditore.", "evidenza": false, "data_pubblicazione": "2026-12-11", "emoji": "📝"},
    {"titolo": "Ipoteca dopo il mutuo: cosa controllare prima di vendere", "categoria": "Vendita e proprietari", "data": "2026-12-04", "stato": "pubblicato", "immagine_copertina": "img/og-default.webp", "ai_generated": false, "url_statico": "blog-ipoteca-mutuo-estinto-vendere-casa-padova-2026", "tempo": 6, "autore": "Redazione Righetto", "contenuto": "Hai finito di pagare il mutuo e vuoi vendere casa? Controlla che l'ipoteca sia stata cancellata anche nei registri. Per i mutui di banche e intermediari…", "evidenza": false, "data_pubblicazione": "2026-12-04", "emoji": "🏦"},
    {"titolo": "Metri quadri della casa: quale numero usare a Padova?", "categoria": "Vendita e proprietari", "data": "2026-11-27", "stato": "pubblicato", "immagine_copertina": "img/blog/blog-metri-quadri-casa-annuncio-visura-padova-card.webp", "ai_generated": true, "url_statico": "blog-metri-quadri-casa-annuncio-visura-padova", "tempo": 10, "autore": "Redazione Righetto", "contenuto": "Metri quadri diversi tra annuncio e visura? Una guida per chi vende a Padova: distinguere le superfici e preparare un confronto chiaro prima del prezzo.", "evidenza": false, "data_pubblicazione": "2026-11-27", "emoji": "📐"},
    {"titolo": "IMU e affitti a Padova: la proposta per il 2027", "categoria": "Fisco e affitti", "data": "2026-11-20", "stato": "bozza", "immagine_copertina": "img/blog/blog-imu-concordato-padova-proposta-2027-card.webp", "ai_generated": true, "url_statico": "blog-imu-concordato-padova-proposta-2027", "tempo": 9, "autore": "Redazione Righetto", "contenuto": "Proposta IMU 2027 a Padova: condizioni annunciate, esempio di calcolo e verifiche prima di applicare la misura.", "evidenza": false},
    {"titolo": "Nuda proprietà a Padova: vendere senza lasciare casa", "categoria": "Vendita e proprietari", "data": "2026-11-13", "stato": "pubblicato", "immagine_copertina": "img/blog/blog-nuda-proprieta-padova-scelta-card.webp", "ai_generated": true, "url_statico": "blog-nuda-proprieta-padova-scelta", "tempo": 9, "autore": "Gino Capon", "contenuto": "Diritti, tutela del coniuge, spese e alternative: cosa chiarire prima di vendere la nuda proprietà mantenendo l’usufrutto.", "evidenza": false, "data_pubblicazione": "2026-11-13"},
    { titolo: "Una domanda non costa nulla: perché contattarci può cambiarti la vita", categoria: "Vita d'agenzia", data: '2026-10-19', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-una-domanda-non-costa-nulla-card.webp', url_statico: 'blog-una-domanda-non-costa-nulla' },

    {"titolo": "Vendere casa abitata a Padova: visite e privacy", "categoria": "Vendita e proprietari", "data": "2026-11-06", "stato": "pubblicato", "immagine_copertina": "img/blog/blog-vendere-casa-abitata-padova-visite-privacy-card.webp", "ai_generated": false, "url_statico": "blog-vendere-casa-abitata-padova-visite-privacy", "tempo": 8, "autore": "Gino Capon", "contenuto": "Foto, visite, occupanti e documenti: una checklist pratica per vendere una casa ancora abitata senza esporre la vita privata.", "evidenza": true, "data_pubblicazione": "2026-11-06"},    {
      "titolo": "IMU seconda casa a Padova 2026: aliquota, calcolo e scadenze",
      "categoria": "Fisco e proprietari",
      "data": "2026-10-31",
      "immagine_copertina": "img/blog/blog-imu-seconda-casa-padova-2026-hero.webp",
      "ai_generated": false,
      "url_statico": "blog-imu-seconda-casa-padova-2026"
    },
    {
      "titolo": "Cedolare 5% concordati: la proposta 2027 per gli affitti",
      "categoria": "Fisco e affitti",
      "data": "2026-10-24",
      "immagine_copertina": "img/blog/blog-cedolare-5-concordati-proposta-2027-padova-hero.webp",
      "url_statico": "blog-cedolare-5-concordati-proposta-2027-padova"
    },
    {
      "titolo": "Casa non si vende a Padova: strategia oltre il prezzo (2026)",
      "categoria": "Guida proprietari",
      "data": "2026-10-09",
      "immagine_copertina": "img/blog/blog-casa-non-si-vende-padova-strategia-2026-hero.webp",
      "url_statico": "blog-casa-non-si-vende-padova-strategia-2026"
    },
    {
      "titolo": "Registrazione locazione: storia a fumetto proprietari",
      "categoria": "Gestione locazioni",
      "data": "2026-10-07",
      "immagine_copertina": "img/blog/blog-registrazione-locazione-fumetto-proprietari-padova-2026-hero.webp",
      "url_statico": "blog-registrazione-locazione-fumetto-proprietari-padova-2026"
    },
    {
      "titolo": "Comprare casa Padova: storia a fumetti in 4 episodi",
      "categoria": "Acquisto casa",
      "data": "2026-10-06",
      "immagine_copertina": "img/blog/blog-percorso-acquisto-casa-padova-fumetto-2026-hero.webp",
      "url_statico": "blog-percorso-acquisto-casa-padova-fumetto-2026"
    },
    {
      "titolo": "Bonus mobili 2026 e stop barriere architettoniche — Padova",
      "categoria": "Fisco e ristrutturazioni",
      "data": "2026-10-02",
      "immagine_copertina": "img/blog/blog-bonus-mobili-barriere-architettoniche-2026-padova-hero.webp",
      "url_statico": "blog-bonus-mobili-barriere-architettoniche-2026-padova"
    },
    {
      "titolo": "Legge 198/2025: bonus edilizi ed ecobonus 2026 a Padova",
      "categoria": "Fisco e ristrutturazioni",
      "data": "2026-10-02",
      "immagine_copertina": "img/blog/blog-legge-bilancio-198-2026-bonus-edilizi-padova-hero.webp",
      "url_statico": "blog-legge-bilancio-198-2026-bonus-edilizi-padova"
    },
    {
      "titolo": "Bonus casa 2027: calendario detrazioni e Padova",
      "categoria": "Fisco e ristrutturazioni",
      "data": "2026-10-02",
      "immagine_copertina": "img/blog/blog-bonus-casa-2027-detrazioni-padova-hero.webp",
      "url_statico": "blog-bonus-casa-2027-detrazioni-padova"
    },
    {
      "titolo": "Finanziamenti e formazione per studenti a Padova 2026",
      "categoria": "Studenti",
      "data": "2026-10-02",
      "immagine_copertina": "img/blog/blog-finanza-agevolata-formazione-studenti-padova-2026-hero.webp",
      "url_statico": "blog-finanza-agevolata-formazione-studenti-padova-2026"
    },
    {
      "titolo": "Affitti studenti Padova settembre 2026: cosa cambia per chi affitta",
      "categoria": "Guida proprietari",
      "data": "2026-09-25",
      "immagine_copertina": "img/blog/blog-affitti-studenti-settembre-padova-proprietario-2026-hero.webp",
      "url_statico": "blog-affitti-studenti-settembre-padova-proprietario-2026"
    },
    {
      "titolo": "Gestione locazione delegata Padova: cosa include e quando conviene",
      "categoria": "Guida proprietari",
      "data": "2026-09-18",
      "immagine_copertina": "img/blog/blog-gestione-locazione-delegata-padova-2026-hero.webp",
      "url_statico": "blog-gestione-locazione-delegata-padova-2026"
    },
    {
      "titolo": "Case prefabbricate: futuro secondo Musk? Guida 2026",
      "categoria": "Mercato e tendenze",
      "data": "2026-09-14",
      "immagine_copertina": "img/blog/blog-case-prefabbricate-futuro-elon-musk-2026-hero.webp",
      "url_statico": "blog-case-prefabbricate-futuro-elon-musk-2026"
    },
    {
      "titolo": "Zona Imma Limena: pochi immobili, domanda alta 2027",
      "categoria": "Limena locale",
      "data": "2026-09-12",
      "immagine_copertina": "img/blog/blog-zona-imma-limena-domanda-offerta-2027-hero.webp",
      "url_statico": "blog-zona-imma-limena-domanda-offerta-2027"
    },
    {
      "titolo": "Mutuo under 36: tassi in aumento, fisso o variabile 2027",
      "categoria": "Mutuo e finanziamenti",
      "data": "2026-09-12",
      "immagine_copertina": "img/blog/blog-mutuo-under-36-tassi-fisso-variabile-2027-hero.webp",
      "url_statico": "blog-mutuo-under-36-tassi-fisso-variabile-2027"
    },
    {
      "titolo": "Vendere casa a Limena nel 2026: percorso per il proprietario",
      "categoria": "Guida proprietari",
      "data": "2026-09-11",
      "immagine_copertina": "img/blog/blog-vendere-casa-limena-proprietario-2026-hero.webp",
      "url_statico": "blog-vendere-casa-limena-proprietario-2026"
    },
    {
      "titolo": "Affittare casa a Padova 2026: guida proprietario",
      "categoria": "Guida proprietari",
      "data": "2026-09-04",
      "immagine_copertina": "img/blog/blog-affittare-casa-padova-proprietario-2026-hero.webp",
      "url_statico": "blog-affittare-casa-padova-proprietario-2026"
    },
    {
      "titolo": "Vendere o affittare a Padova 2026: come decidere",
      "categoria": "Guida proprietari",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-vendere-o-affittare-padova-2026-hero.webp",
      "url_statico": "blog-vendere-o-affittare-padova-2026"
    },
    {
      "titolo": "Valutazione immobile Padova 2026: quanto vale casa",
      "categoria": "Guida alla vendita",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-valutazione-casa-padova-guida-2026-hero.webp",
      "url_statico": "blog-valutazione-casa-padova-guida-2026"
    },
    {
      "titolo": "Spese condominiali acquisto Padova 2026",
      "categoria": "Acquisto casa",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-spese-condominiali-acquisto-padova-2026-hero.webp",
      "url_statico": "blog-spese-condominiali-acquisto-padova-2026"
    },
    {
      "titolo": "Proposta acquisto Padova: Negoziazione 2026",
      "categoria": "Acquisto casa",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-proposta-acquisto-negoziazione-padova-2026-hero.webp",
      "url_statico": "blog-proposta-acquisto-negoziazione-padova-2026"
    },
    {
      "titolo": "Canone concordato Padova: Guida 2026",
      "categoria": "Locazioni Padova",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-canone-concordato-padova-guida-2026-hero.webp",
      "url_statico": "blog-canone-concordato-padova-guida-2026"
    },
    {
      "titolo": "Gergo immobiliare Padova: Glossario 2026",
      "categoria": "Guide immobiliari",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-gergo-immobiliare-padova-spiegato-2026-hero.webp",
      "url_statico": "blog-gergo-immobiliare-padova-spiegato-2026"
    },
    {
      "titolo": "Euribor mutui Padova: Agosto 2026",
      "categoria": "Mutuo e finanziamenti",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-tassi-euribor-mutui-padova-agosto-2026-hero.webp",
      "url_statico": "blog-tassi-euribor-mutui-padova-agosto-2026"
    },
    {
      "titolo": "Registro contratti affitto Padova 2026",
      "categoria": "Locazioni Padova",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-registro-contratti-affitto-padova-2026-hero.webp",
      "url_statico": "blog-registro-contratti-affitto-padova-2026"
    },
    {
      "titolo": "Visura catastale acquisto Padova 2026",
      "categoria": "Acquisto casa",
      "data": "2026-08-29",
      "immagine_copertina": "img/blog/blog-visura-catastale-acquisto-casa-padova-2026-hero.webp",
      "url_statico": "blog-visura-catastale-acquisto-casa-padova-2026"
    },
    {
      "titolo": "Caro affitti Padova under 35: Guida 2026",
      "categoria": "Affitti Padova",
      "data": "2026-08-22",
      "immagine_copertina": "img/blog/blog-caro-affitti-padova-under-35-hero.webp",
      "url_statico": "blog-caro-affitti-padova-under-35-guida-2026"
    },
    {
      "titolo": "Coliving Padova Limena: Guida 2026",
      "categoria": "Trend abitativo",
      "data": "2026-08-22",
      "immagine_copertina": "img/blog/blog-coliving-padova-limena-hero.webp",
      "url_statico": "blog-coliving-padova-limena-giovani-professionisti-2026"
    },
    {
      "titolo": "Prima casa under 36 Padova: CONSAP 2026",
      "categoria": "Mutuo e acquisto",
      "data": "2026-08-22",
      "immagine_copertina": "img/blog/blog-mutuo-under-36-tassi-fisso-variabile-2027-hero.webp",
      "url_statico": "blog-prima-casa-under-36-consap-padova-2026"
    },
    {
      "titolo": "Sopralluoghi Drone Padova 2026: documentazione aerea professionale",
      "categoria": "Servizi",
      "data": "2026-08-16",
      "immagine_copertina": "img/blog/blog-sopralluoghi-drone-padova-2026.webp",
      "url_statico": "blog-sopralluoghi-drone-padova-2026"
    },
    {
      "titolo": "Domanda residenziale supera offerta Q1 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp",
      "url_statico": "blog-domanda-residenziale-supera-offerta-2026-padova"
    },
    {
      "titolo": "Ricerche online tipologie casa 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp",
      "url_statico": "blog-ricerche-online-tipologie-casa-2026-padova"
    },
    {
      "titolo": "Italy rental market +1% January 2026 — Padua guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-italy-rental-market-january-2026.webp",
      "url_statico": "blog-italy-rental-market-positive-start-january-2026"
    },
    {
      "titolo": "Outlook Living Italia 2026: BTR, PBSA e Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-outlook-living-italia-2026-padova.webp",
      "url_statico": "blog-outlook-living-italia-2026-padova"
    },
    {
      "titolo": "Student rentals Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-student-rentals-padova-guide-2026.webp",
      "url_statico": "blog-student-rentals-padova-guide-2026"
    },
    {
      "titolo": "Rental contract Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-rental-contract-padova-guide-2026.webp",
      "url_statico": "blog-rental-contract-padova-guide-2026"
    },
    {
      "titolo": "Padua housing market guide 2026 — English",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-padova-housing-market-guide-2026.webp",
      "url_statico": "blog-padova-housing-market-guide-2026"
    },
    {
      "titolo": "Domanda residenziale supera offerta Q1 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp",
      "url_statico": "blog-domanda-residenziale-supera-offerta-2026-padova"
    },
    {
      "titolo": "Ricerche online tipologie casa 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp",
      "url_statico": "blog-ricerche-online-tipologie-casa-2026-padova"
    },
    {
      "titolo": "Italy rental market +1% January 2026 — Padua guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-italy-rental-market-january-2026.webp",
      "url_statico": "blog-italy-rental-market-positive-start-january-2026"
    },
    {
      "titolo": "Outlook Living Italia 2026: BTR, PBSA e Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-outlook-living-italia-2026-padova.webp",
      "url_statico": "blog-outlook-living-italia-2026-padova"
    },
    {
      "titolo": "Student rentals Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-student-rentals-padova-guide-2026.webp",
      "url_statico": "blog-student-rentals-padova-guide-2026"
    },
    {
      "titolo": "Rental contract Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-rental-contract-padova-guide-2026.webp",
      "url_statico": "blog-rental-contract-padova-guide-2026"
    },
    {
      "titolo": "Padua housing market guide 2026 — English",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-padova-housing-market-guide-2026.webp",
      "url_statico": "blog-padova-housing-market-guide-2026"
    },
    {
      "titolo": "Appartamento Limena: Guida acquisto 2026",
      "categoria": "Limena locale",
      "data": "2026-08-05",
      "immagine_copertina": "img/blog/blog-zona-imma-limena-domanda-offerta-2027-hero.webp",
      "url_statico": "blog-appartamento-limena-guida-acquisto-2026"
    },
    {
      "titolo": "Case vendita Limena: Leggere annunci 2026",
      "categoria": "Limena locale",
      "data": "2026-08-05",
      "immagine_copertina": "img/blog/blog-case-vendita-limena-leggere-annunci-2026.webp",
      "url_statico": "blog-case-vendita-limena-leggere-annunci-2026"
    },
    {
      "titolo": "Appartamento affitto Limena: Contratto 2026",
      "categoria": "Limena locale",
      "data": "2026-08-05",
      "immagine_copertina": "img/blog/blog-appartamento-affitto-limena-contratto-2026.webp",
      "url_statico": "blog-appartamento-affitto-limena-contratto-2026"
    },
    {
      "titolo": "Bilocale trilocale Limena: Scelta 2026",
      "categoria": "Limena locale",
      "data": "2026-08-05",
      "immagine_copertina": "img/blog/blog-bilocale-trilocale-limena-scelta-2026.webp",
      "url_statico": "blog-bilocale-trilocale-limena-scelta-2026"
    },
    {
      "titolo": "Gruppo Immobiliare Righetto Limena 2026",
      "categoria": "Limena locale",
      "data": "2026-08-05",
      "immagine_copertina": "img/blog/blog-gruppo-immobiliare-righetto-limena-2026.webp",
      "url_statico": "blog-gruppo-immobiliare-righetto-limena-2026"
    },
    {
      "titolo": "Domanda residenziale supera offerta Q1 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp",
      "url_statico": "blog-domanda-residenziale-supera-offerta-2026-padova"
    },
    {
      "titolo": "Ricerche online tipologie casa 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp",
      "url_statico": "blog-ricerche-online-tipologie-casa-2026-padova"
    },
    {
      "titolo": "Italy rental market +1% January 2026 — Padua guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-italy-rental-market-january-2026.webp",
      "url_statico": "blog-italy-rental-market-positive-start-january-2026"
    },
    {
      "titolo": "Outlook Living Italia 2026: BTR, PBSA e Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-outlook-living-italia-2026-padova.webp",
      "url_statico": "blog-outlook-living-italia-2026-padova"
    },
    {
      "titolo": "Student rentals Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-student-rentals-padova-guide-2026.webp",
      "url_statico": "blog-student-rentals-padova-guide-2026"
    },
    {
      "titolo": "Rental contract Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-rental-contract-padova-guide-2026.webp",
      "url_statico": "blog-rental-contract-padova-guide-2026"
    },
    {
      "titolo": "Padua housing market guide 2026 — English",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-padova-housing-market-guide-2026.webp",
      "url_statico": "blog-padova-housing-market-guide-2026"
    },
    {
      "titolo": "Domanda residenziale supera offerta Q1 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-domanda-residenziale-supera-offerta-2026-padova.webp",
      "url_statico": "blog-domanda-residenziale-supera-offerta-2026-padova"
    },
    {
      "titolo": "Ricerche online tipologie casa 2026: Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-ricerche-online-tipologie-casa-2026-padova.webp",
      "url_statico": "blog-ricerche-online-tipologie-casa-2026-padova"
    },
    {
      "titolo": "Italy rental market +1% January 2026 — Padua guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-italy-rental-market-january-2026.webp",
      "url_statico": "blog-italy-rental-market-positive-start-january-2026"
    },
    {
      "titolo": "Outlook Living Italia 2026: BTR, PBSA e Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-outlook-living-italia-2026-padova.webp",
      "url_statico": "blog-outlook-living-italia-2026-padova"
    },
    {
      "titolo": "Student rentals Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-student-rentals-padova-guide-2026.webp",
      "url_statico": "blog-student-rentals-padova-guide-2026"
    },
    {
      "titolo": "Rental contract Padua 2026 — English guide",
      "categoria": "Affitti",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-rental-contract-padova-guide-2026.webp",
      "url_statico": "blog-rental-contract-padova-guide-2026"
    },
    {
      "titolo": "Padua housing market guide 2026 — English",
      "categoria": "Mercato immobiliare",
      "data": "2026-07-28",
      "immagine_copertina": "img/blog/blog-padova-housing-market-guide-2026.webp",
      "url_statico": "blog-padova-housing-market-guide-2026"
    },
    {
      "titolo": "Agenzia immobiliare a Limena: come scegliere senza errori (2026)",
      "categoria": "Limena locale",
      "data": "2026-07-24",
      "immagine_copertina": "img/blog/blog-agenzia-immobiliare-limena-come-scegliere-2026.webp",
      "url_statico": "blog-agenzia-immobiliare-limena-come-scegliere-2026"
    },
    {
      "titolo": "Mandato esclusivo Padova 2026: Perché conviene davvero",
      "categoria": "Guida alla vendita",
      "data": "2026-07-17",
      "immagine_copertina": "img/foto-servizi/vendita-immobili-padova.webp",
      "url_statico": "blog-mandato-esclusivo-padova-perche-conviene-2026"
    },
    {
      "titolo": "Loft aziendali con cucina condivisa tra Padova e Vicenza",
      "categoria": "Affitti",
      "data": "2026-07-07",
      "immagine_copertina": "img/blog/blog-loft-aziende-cucina-condivisa-padova-vicenza-2026.webp",
      "url_statico": "blog-loft-aziende-cucina-condivisa-padova-vicenza-2026"
    },    {
      "titolo": "5 errori in visita immobile: cosa NON fare a Padova",
      "categoria": "Consigli acquisto",
      "data": "2026-07-03",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-checklist-verifiche-prima-compromesso-padova-2026.webp",
      "url_statico": "blog-5-errori-visita-immobile-padova-2026"
    },
{
      "titolo": "Stanza universitaria Padova 2026: canoni 490€ e +46%",
      "categoria": "Affitti",
      "data": "2026-07-02",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-affitti-canoni-fimaa-q1-2026-padova.webp",
      "url_statico": "blog-stanza-universitaria-padova-canoni-2026"
    },
    {
      "titolo": "Studentati Veneto 2026: posti letto ESU, privati e PNRR",
      "categoria": "Affitti",
      "data": "2026-07-02",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-nuove-costruzioni-mercato-veneto-2026-padova.webp",
      "url_statico": "blog-studentati-veneto-2026-posti-letto"
    },
{
      "titolo": "Residenze green Padova Tribloc 2026: 180 camere NZEB",
      "categoria": "Affitti",
      "data": "2026-07-02",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-domanda-case-green-padova-2026.webp",
      "url_statico": "blog-residenze-green-padova-tribloc-2026"
    },
{
      "titolo": "Vicenza residenze universitarie calmierate 2026: PNRR e Querini",
      "categoria": "Affitti",
      "data": "2026-07-02",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-piano-casa-decreto-66-2026-padova.webp",
      "url_statico": "blog-vicenza-residenze-universitarie-calmierate-2026"
    },
{
      "titolo": "Housing lavoratori Veneto 2026: Edilcassa fondo 250.000€",
      "categoria": "Affitti",
      "data": "2026-07-02",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-costi-costruzione-istat-padova-2026.webp",
      "url_statico": "blog-housing-lavoratori-veneto-edilcassa-2026"
    },
{
      "titolo": "Case più vendute nel Padovano: tipologie e metrature nel 2026",
      "categoria": "Mercato locale",
      "data": "2026-06-24",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-case-piu-vendute-padova-2026.webp",
      "url_statico": "blog-case-piu-vendute-tipologie-padova-2026"
    },
{
      "titolo": "Casa vendibile tra 5 anni: APE, Case Green e posizione a Padova",
      "categoria": "Mercato e sostenibilità",
      "data": "2026-06-23",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-casa-vendibile-5-anni-case-green-padova-2026.webp",
      "url_statico": "blog-casa-vendibile-5-anni-case-green-padova-2026"
    },
{
      "titolo": "Bonus edilizi 2026: detrazioni 50% e ecobonus per Padova",
      "categoria": "Fisco e ristrutturazioni",
      "data": "2026-06-18",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-bonus-edilizi-2026-incentivi-casa-padova.webp",
      "url_statico": "blog-bonus-edilizi-2026-incentivi-casa-padova"
    },
{
      "titolo": "Acquisizioni portale Righetto giugno 2026: case, uffici e capannone",
      "categoria": "Vita d'Agenzia",
      "data": "2026-06-16",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-ultime-acquisizioni-residenziali-padova-giugno-2026.webp",
      "url_statico": "blog-ultime-acquisizioni-residenziali-padova-giugno-2026"
    },
{
      "titolo": "Ultime 5 acquisizioni commerciali Padova 2026: uffici e capannoni",
      "categoria": "Vita d'Agenzia",
      "data": "2026-06-16",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-ultime-acquisizioni-commerciali-padova-giugno-2026.webp",
      "url_statico": "blog-ultime-acquisizioni-commerciali-padova-giugno-2026"
    },
{
      "titolo": "Compravendite Italia Q1 2026: dati Agenzia Entrate e lettura Padova",
      "categoria": "Mercato immobiliare",
      "data": "2026-06-15",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-compravendite-italia-q1-agenzia-entrate-2026.webp",
      "url_statico": "blog-compravendite-italia-q1-agenzia-entrate-2026-padova"
    },
{
      "titolo": "Affitti Q1 2026: canoni FIMAA +3-4% e mercato studenti Padova",
      "categoria": "Mercato locazione",
      "data": "2026-06-15",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-affitti-canoni-fimaa-q1-2026-padova.webp",
      "url_statico": "blog-affitti-canoni-fimaa-q1-2026-padova"
    },
{
      "titolo": "Nuove costruzioni Veneto 2026: +14,6% ADE e cintura padovana",
      "categoria": "Mercato immobiliare",
      "data": "2026-06-15",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-nuove-costruzioni-mercato-veneto-2026-padova.webp",
      "url_statico": "blog-nuove-costruzioni-mercato-veneto-2026-padova"
    },
{
      "titolo": "Piano Casa decreto 66/2026: 100mila alloggi e impatto Padova",
      "categoria": "Normativa",
      "data": "2026-06-15",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-piano-casa-decreto-66-2026-padova.webp",
      "url_statico": "blog-piano-casa-decreto-66-2026-padova"
    },
{
      "titolo": "BCE giugno 2026: +25 bp, Euribor e mutui a Padova",
      "categoria": "Mutui e credito",
      "data": "2026-06-15",
      "stato": "pubblicato",
      "immagine_copertina": "img/blog/blog-bce-tassi-mutui-giugno-2026-padova.webp",
      "url_statico": "blog-bce-tassi-mutui-giugno-2026-padova"
    },
    { titolo: "Righetto Immobiliare dal 2000: storia, zone e ultime acquisizioni", categoria: "Vita d'Agenzia", data: '2026-06-04', stato: 'pubblicato', immagine_copertina: 'img/team/righetto-noi-ci-siamo-video-poster.webp', url_statico: 'blog-righetto-storia-territorio-acquisizioni-2026' },
    { titolo: "Gestione spese casa dopo l'acquisto a Padova 2026: energia, IMU, dispensa", categoria: "Guida acquirenti", data: '2026-06-03', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-gestione-spese-casa-padova-2026.webp', url_statico: 'blog-gestione-spese-casa-risparmio-padova-2026' },
    { titolo: "Come scegliere l'immobile giusto a Padova 2026: zona, luce, condominio", categoria: "Guida acquirenti", data: '2026-06-03', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-scegliere-immobile-giusto-padova-2026.webp', url_statico: 'blog-scegliere-immobile-giusto-padova-2026' },
    { titolo: "Quattro imposte al rogito prima casa Padova 2026: IVA, registro, ipotecaria, catastale", categoria: "Fisco", data: '2026-06-03', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-quattro-imposte-rogitio-prima-casa-padova-2026.webp', url_statico: 'blog-quattro-imposte-rogitio-prima-casa-padova-2026' },
    { titolo: "Costi proprietà Padova 2026: acquisto, possesso, vendita e plusvalenza 26%", categoria: "Fisco", data: '2026-06-03', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-costi-proprieta-acquisto-possesso-vendita-padova-2026.webp', url_statico: 'blog-costi-proprieta-acquisto-possesso-vendita-padova-2026' },
    { titolo: "Dieci errori da evitare nell'acquisto casa a Padova 2026", categoria: "Guida acquirenti", data: '2026-06-03', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-dieci-errori-acquisto-casa-padova-2026.webp', url_statico: 'blog-dieci-errori-acquisto-casa-padova-2026' },
    { titolo: "Checklist verifiche prima del compromesso a Padova 2026", categoria: "Normativa", data: '2026-06-03', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-checklist-verifiche-prima-compromesso-padova-2026.webp', url_statico: 'blog-checklist-verifiche-prima-compromesso-padova-2026' },
    { titolo: "Documenti necessari per la compravendita di un immobile: guida pratica per venditori e acquirenti", categoria: 'Normativa', data: '2026-05-29', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-documenti-compravendita-rogito-padova-2026.webp', url_statico: 'blog-documenti-compravendita-rogito-padova-2026' },
    { titolo: "Sondaggio abitativo Banca d'Italia Q1 2026: LTV 77,2% e mutuo al 64,5%", categoria: "Mercato immobiliare", data: '2026-05-27', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-sondaggio-bancaditalia-q1-2026.webp', url_statico: 'blog-sondaggio-bancaditalia-q1-2026-padova' },
    { titolo: "Costi costruzione ISTAT marzo 2026: +0,8% mensile, indice 117,2", categoria: "Mercato immobiliare", data: '2026-05-27', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-costi-costruzione-istat-padova-2026.webp', url_statico: 'blog-costi-costruzione-istat-padova-2026' },
    { titolo: "Barometro mutui CRIF Q1 2026: domanda -12,4%, importo medio 161.059 €", categoria: "Finanziamenti", data: '2026-05-27', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-barometro-mutui-crif-padova-2026.webp', url_statico: 'blog-barometro-mutui-crif-padova-2026' },
    { titolo: "Dazi USA-UE e mercato padovano 2026: Turnberry 15%, filiera Veneto", categoria: "Economia", data: '2026-05-27', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-dazi-usa-ue-mercato-padova-2026.webp', url_statico: 'blog-dazi-usa-ue-mercato-padova-2026' },
    { titolo: "Eurocamera e accordo dazi USA 2026: compromesso Strasburgo, sunset 2029", categoria: "Economia", data: '2026-05-27', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-eurocamera-accordo-dazi-usa-2026.webp', url_statico: 'blog-eurocamera-accordo-dazi-usa-2026' },
    { titolo: 'Patrimonio casa e resilienza urbana: lezioni dal contesto globale per il Nord-Est', categoria: 'Mercato e famiglie', data: '2026-05-12', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-patrimonio-casa-resilienza-mercati-globali-2026.png', url_statico: 'blog-patrimonio-casa-resilienza-mercati-globali-2026' },
    { titolo: 'Mutui più selettivi: come le banche valutano reddito e garanzie nel 2026', categoria: 'Finanziamenti', data: '2026-05-12', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-mutui-selettivi-banche-padova-2026.png', url_statico: 'blog-mutui-selettivi-banche-padova-2026' },
    { titolo: 'Tensioni in Medio Oriente e mercato immobiliare italiano: canali economici (non cronaca)', categoria: 'Economia', data: '2026-05-12', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-mercato-italiano-tensioni-medio-oriente-2026.png', url_statico: 'blog-mercato-italiano-tensioni-medio-oriente-2026' },
    { titolo: 'Prospettive mercato residenziale Italia: come leggere le ricerche di settore nel 2026', categoria: 'Mercato', data: '2026-05-12', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-prospettive-mercato-residenziale-italia-2026.png', url_statico: 'blog-prospettive-mercato-residenziale-italia-2026' },
    { titolo: 'Previsioni immobiliari e scenari di conflitto: come usarle senza allarmismi', categoria: 'Analisi', data: '2026-05-12', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-previsioni-immobiliari-scenari-geopolitica-2026.png', url_statico: 'blog-previsioni-immobiliari-scenari-geopolitica-2026' },
    { titolo: 'Domanda di case green ad alta efficienza nel Padovano: strategie con dati OMI e APE', categoria: 'Mercato locale', data: '2026-04-19', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-domanda-case-green-padova-2026.webp', url_statico: 'blog-domanda-case-green-certificazione-padova-2026' },
    { titolo: 'Tassi mutui ai livelli più bassi della fase: come orientarsi nel Padovano con fonti Banca d\'Italia', categoria: 'Finanziamenti', data: '2026-04-19', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-tassi-mutui-minimi-padova-2026.webp', url_statico: 'blog-tassi-mutui-minimi-approfittarne-padova-2026' },
    { titolo: 'Bonus mobili e grandi elettrodomestici 2026: massimizzare la detrazione con ristrutturazioni edilizie', categoria: 'Fisco', data: '2026-04-19', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-bonus-mobili-ristrutturazioni-2026.webp', url_statico: 'blog-bonus-mobili-2026-massimizzare-ristrutturazioni' },
    { titolo: 'Geopolitica, energia e mutui: effetti possibili su case nel Nord-Est e lettura prudenziale 2026', categoria: 'Mercato locale', data: '2026-04-19', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-geopolitica-mercato-immobiliare-italia-2026.webp', url_statico: 'blog-geopolitica-ucraina-prezzi-mutui-italia-veneto-2026' },
    { titolo: 'Cosa distingue un\'agenzia immobiliare di alto livello: risposte rapide, processi chiari e tool digitali', categoria: 'Vita d\'Agenzia', data: '2026-04-19', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-agenzia-top-servizi-padova-2026.webp', url_statico: 'blog-agenzia-immobiliare-top-servizi-padova-2026' },
    { titolo: 'Mercato immobiliare a Piazzola sul Brenta nel 2026: come leggere OMI e contesto provinciale', categoria: 'Mercato locale', data: '2026-04-14', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-piazzola-brenta-mercato-2026.webp', url_statico: 'blog-mercato-immobiliare-piazzola-sul-brenta-2026' },
    { titolo: 'Vigonza e Rubano: guida all\'acquisto nella cintura del capoluogo euganeo (2026)', categoria: 'Consigli acquisto', data: '2026-04-14', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-vigonza-rubano-cintura-2026.webp', url_statico: 'blog-vigonza-rubano-comprare-casa-cintura-2026' },
    { titolo: 'Planimetria catastale e compravendita nel Padovano: controlli prima del rogito (2026)', categoria: 'Normativa', data: '2026-04-14', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-planimetria-catasto-padova-2026.webp', url_statico: 'blog-planimetria-catastale-compravendita-padova-2026' },
    { titolo: 'Permuta immobiliare nel Padovano: come funziona e quali cautele adottare (2026)', categoria: 'Consigli acquisto', data: '2026-04-14', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-permuta-immobiliare-padova-2026.webp', url_statico: 'blog-permuta-immobiliare-padova-2026' },
    { titolo: 'APE e prestazione energetica nell\'acquisto di casa nel Padovano: cosa verificare nel 2026', categoria: 'Normativa', data: '2026-04-14', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-ape-acquisto-padova-2026.webp', url_statico: 'blog-ape-prestazione-energetica-acquisto-padova-2026' },
    { titolo: 'Righetto Immobiliare: bilancio 2025, valori e soluzioni affitto nel 2026', categoria: 'Vita d\'Agenzia', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/team/titolari.webp', url_statico: 'blog-righetto-bilancio-2025-soluzioni-affitto-2026' },
    { titolo: 'Home Staging Padova: Come Vendere Casa Prima e Meglio', categoria: 'Guida alla vendita', data: '2026-03-06', stato: 'pubblicato', immagine_copertina: 'img/blog/home-staging.webp', url_statico: 'blog-home-staging-padova' },
    { titolo: 'Vendere Casa a Padova: 7 Errori Costosi da Evitare', categoria: 'Guida alla vendita', data: '2026-03-06', stato: 'pubblicato', immagine_copertina: 'img/team/titolari.webp', url_statico: 'vendere-casa-padova-errori' },
    { titolo: 'Comprare Casa a Padova nel 2026: Guida Definitiva Passo dopo Passo', categoria: 'Consigli acquisto', data: '2026-03-04', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-comprare-casa-padova-guida-2026' },
    { titolo: 'Quanto Costa Vendere Casa a Padova nel 2026? Costi, Tasse e Tempi Reali', categoria: 'Guida alla vendita', data: '2026-03-04', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-costi-vendere-casa-padova-2026' },
    { titolo: "L'impegno quotidiano di un'agenzia immobiliare: tra burocrazia e incertezza mutui", categoria: "Vita d'Agenzia", data: '2026-03-03', stato: 'pubblicato', immagine_copertina: 'img/blog/ufficio-righetto-immobiliare.webp', url_statico: 'blog-impegno-quotidiano-agenzia-immobiliare' },
    { titolo: 'Appartamento Nuova Costruzione Limena: 101 mq con Giardino 310 mq in Classe A4', categoria: 'Nuove Costruzioni', data: '2026-03-03', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-appartamento-nuova-costruzione-limena' },
    { titolo: 'Guida ai Quartieri di Padova: Dove Comprare Casa nel 2026', categoria: 'Mercato locale', data: '2026-03-02', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-quartieri-padova-2026' },
    { titolo: 'Affitto Studenti Padova 2026: Zone, Prezzi e Guida Completa', categoria: 'Affitti', data: '2026-03-02', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/contratti-di-locazione-padova.webp', url_statico: 'blog-affitto-studenti-padova' },
    { titolo: 'Mercato Immobiliare Padova 2026: Prezzi, Tendenze e Previsioni', categoria: 'Mercato locale', data: '2026-03-02', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-mercato-immobiliare-padova-2026' },
    { titolo: 'Conviene comprare casa a Padova o restare in affitto? Analisi su 20 anni', categoria: 'Consigli acquisto', data: '2026-03-02', stato: 'pubblicato', immagine_copertina: 'img/blog/comprare-affittare-padova.webp', url_statico: 'blog-comprare-affittare-padova' },
    { titolo: 'Case in Vendita Padova 2026: Prezzi, Zone Migliori e Guida Completa', categoria: 'Mercato locale', data: '2026-03-01', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-case-vendita-padova' },
    { titolo: 'Documenti per Vendere Casa nel 2026: Lista Completa e Guida Pratica', categoria: 'Guida alla vendita', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestione-preliminari-padova.webp', url_statico: 'blog-documenti-vendita-casa' },
    { titolo: 'Tasse Vendita Casa 2026: Plusvalenza, Imposte e Guida Fiscale Completa', categoria: 'Fisco', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/attivazione-utenze-e-servizi-padova.webp', url_statico: 'blog-tasse-vendita-casa' },
    { titolo: 'Casa Ereditata a Padova: Cosa Fare, Tasse e Come Venderla nel 2026', categoria: 'Normativa', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestioni-immobili-padova.webp', url_statico: 'blog-successione-immobiliare-padova' },
    { titolo: 'Agevolazioni Prima Casa 2026: Bonus, Requisiti e Come Ottenerli', categoria: 'Fisco', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-agevolazioni-prima-casa-2026' },
    { titolo: 'Investire nel Mercato Immobiliare a Padova nel 2026: Guida Completa', categoria: 'Consigli acquisto', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-investire-immobiliare-padova' },
    { titolo: 'Contratto di Affitto a Padova 2026: Canone Concordato e Guida Completa', categoria: 'Affitti', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/contratti-di-locazione-padova.webp', url_statico: 'blog-contratto-affitto-padova' },
    { titolo: 'Rendimento Affitto Padova 2026: Calcolo e Analisi per Quartiere', categoria: 'Affitti', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-rendimento-affitto-padova-hero.webp', url_statico: 'blog-rendimento-affitto-padova' },
    { titolo: 'Mutuo Prima Casa a Padova: Guida Completa 2026', categoria: 'Consigli acquisto', data: '2026-03-01', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-mutuo-prima-casa-padova' },
    { titolo: "Ca' Marcello Mestre: Hub Turistico da 70 Milioni", categoria: 'Investimenti', data: '2026-02-24', stato: 'pubblicato', immagine_copertina: 'img/blog/ca-marcello-hero.webp', url_statico: 'blog-ca-marcello-mestre' },
    { titolo: 'Tempi Vendita Casa Padova 2026: Quanto Ci Vuole Davvero?', categoria: 'Guida alla vendita', data: '2026-03-08', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-tempi-vendita-casa-padova' },
    { titolo: 'Servizi e Infrastrutture nelle Zone di Padova — Guida Interattiva', categoria: 'Mercato locale', data: '2026-03-11', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-servizi-infrastrutture-padova' },
    { titolo: 'Scuole e Istruzione a Padova per Zone — Guida Interattiva', categoria: 'Mercato locale', data: '2026-03-11', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-scuole-istruzione-padova' },
    { titolo: 'Trasporti e Mobilita\' a Padova per Zone — Guida Interattiva', categoria: 'Mercato locale', data: '2026-03-11', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-trasporti-mobilita-padova' },
    { titolo: 'Direttiva Case Green UE 2024: Cosa Cambia per le Case a Limena e Padova', categoria: 'Normativa', data: '2026-03-11', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-direttiva-case-green-limena-padova' },
    { titolo: 'Vendere Casa a Padova nel 2026: 7 Strategie per Massimizzare il Prezzo', categoria: 'Guida alla vendita', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-vendita-immobiliare-padova-strategie-2026' },
    { titolo: 'Compravendite Padova 2026: l\'Anno Record con 800.000 Transazioni in Italia', categoria: 'Mercato locale', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestione-preliminari-padova.webp', url_statico: 'blog-compravendite-padova-record-2026' },
    { titolo: 'Prezzi Case Padova 2026 Zona per Zona: Mappa Completa e Previsioni', categoria: 'Mercato locale', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-prezzi-case-padova-zona-2026' },
    { titolo: 'Affitti Padova 2026: Canoni in Crescita del +8%, Zone e Previsioni', categoria: 'Affitti', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/contratti-di-locazione-padova.webp', url_statico: 'blog-affitti-padova-canoni-2026' },
    { titolo: 'Affitto Breve a Padova 2026: Rendimenti, Regole e Opportunita\'', categoria: 'Affitti', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestioni-immobili-padova.webp', url_statico: 'blog-affitto-breve-padova-2026' },
    { titolo: 'Affitti Padova: Perche\' la Domanda Supera l\'Offerta nel 2026', categoria: 'Affitti', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/attivazione-utenze-e-servizi-padova.webp', url_statico: 'blog-squilibrio-domanda-offerta-affitti-padova' },
    { titolo: 'Crisi Immobiliare 2026: Cosa Succede a Padova tra Prezzi e Compravendite', categoria: 'Mercato locale', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-crisi-immobiliare-padova-2026' },
    { titolo: 'Bolla Immobiliare a Padova nel 2026? Analisi dei Rischi Reali', categoria: 'Mercato locale', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestione-preliminari-padova.webp', url_statico: 'blog-bolla-immobiliare-padova-2026' },
    { titolo: 'Emergenza Casa Padova 2026: Dati, Cause e Possibili Soluzioni', categoria: 'Normativa', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/attivazione-utenze-e-servizi-padova.webp', url_statico: 'blog-emergenza-abitativa-padova-2026' },
    { titolo: 'Mutui Casa a Padova 2026: Tassi Aggiornati e Migliori Offerte', categoria: 'Consigli acquisto', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestione-preliminari-padova.webp', url_statico: 'blog-mutui-casa-padova-2026' },
    { titolo: 'Surroga Mutuo 2026: Quando Conviene e Come Risparmiare a Padova', categoria: 'Consigli acquisto', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-surroga-mutuo-padova-2026' },
    { titolo: 'Mutuo Tasso Fisso o Variabile nel 2026? Guida alla Scelta a Padova', categoria: 'Consigli acquisto', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-mutuo-fisso-variabile-padova-2026' },
    { titolo: 'Caparra Confirmatoria: Guida Completa per Chi Compra o Vende Casa a Padova', categoria: 'Normativa', data: '2026-03-14', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/gestione-preliminari-padova.webp', url_statico: 'blog-caparra-confirmatoria-padova' },
    { titolo: 'Mercato Immobiliare Limena 2026: Guida OMI, Territorio e Valori', categoria: 'Mercato locale', data: '2026-04-01', stato: 'pubblicato', immagine_copertina: 'img/blog/limena-oratorio-beata-vergine-rosario.jpg', url_statico: 'blog-mercato-immobiliare-limena-2026' },
    { titolo: 'Mercato Immobiliare Sacro Cuore Padova: Guida OMI Zona D6 e Valori 2026', categoria: 'Mercato locale', data: '2026-04-01', stato: 'pubblicato', immagine_copertina: 'img/blog/padova-arcella-gesu-buon-pastore.jpg', url_statico: 'blog-mercato-sacrocuore-padova-omi-2026' },
    { titolo: 'Immobili Centro Storico Padova 2026: Prezzi, Rendimenti e Analisi', categoria: 'Mercato locale', data: '2026-03-16', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'blog-mercato-immobiliare-padova-centro-2026' },
    { titolo: 'Limena o Centro Padova? Dove Comprare Casa nel 2026: Confronto Dati', categoria: 'Consigli acquisto', data: '2026-03-16', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/valutazioni-e-perizie-padova.webp', url_statico: 'blog-limena-vs-padova-centro-dove-comprare-2026' },
    { titolo: 'Mutui a tasso fisso nel Padovano: dati Banca d\'Italia e orientamento 2026', categoria: 'Finanziamenti', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-mutui-coppia-giovani-padova.webp', url_statico: 'blog-mutui-tasso-fisso-bancaitalia-padova-2026' },
    { titolo: 'Quotazioni e locazioni a Padova: OMI e monitor ISTAT 2026', categoria: 'Mercato locale', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-omi-professionisti-ufficio.webp', url_statico: 'blog-quotazioni-locazioni-omi-istat-padova-2026' },
    { titolo: 'Compravendite nel Veneto e sulla cintura di Padova: lettura dei dati 2026', categoria: 'Mercato locale', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/blog/comprare-affittare-padova.webp', url_statico: 'blog-compravendite-veneto-cintura-padova-2026' },
    { titolo: 'Imposte di registro e ipotecarie nella compravendita: guida per il Padovano', categoria: 'Fisco', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/blog/tasse-vendita-casa.webp', url_statico: 'blog-imposte-registro-catasto-compravendita-padova-2026' },
    { titolo: 'Dal prezzo alla proposta: percorso operativo per vendere nel Padovano (2026)', categoria: 'Guida alla vendita', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/blog/home-staging.webp', url_statico: 'blog-percorso-vendita-immobile-padova-2026' },
    { titolo: 'Geopolitica, energia e tassi: effetti sul mercato immobiliare e cautele pratiche', categoria: 'Mercato locale', data: '2026-04-10', stato: 'pubblicato', immagine_copertina: 'img/blog/blog-geopolitica-fiore-carrarmato.webp', url_statico: 'blog-immobiliare-geopolitica-energia-tassi-2026' },
    { titolo: 'Case in Vendita Limena: Prezzi, Zone e Guida', categoria: 'Mercato locale', data: '2026-03-07', stato: 'pubblicato', immagine_copertina: 'img/foto-servizi/vendita-immobili-padova.webp', url_statico: 'zona-limena' }
  ];
  // Carica da Supabase e merge con statici
  let articles = [];
  try {
    if (sb) {
      const { data, error } = await sb.from('blog').select('*').eq('stato','pubblicato').order('data',{ascending:false});
      if (!error && data) articles = data;
    }
  } catch(e) {}
  if (!articles.length) {
    try { articles = JSON.parse(localStorage.getItem('rig_blog_articles')||'[]').filter(a=>a.stato==='pubblicato'); } catch(e) { articles = []; }
  }
  // Merge: aggiungi statici non presenti in Supabase
  const titoliEsistenti = new Set(articles.map(a => (a.titolo || '').toLowerCase()));
  articoliStatici.forEach(s => {
    if (!titoliEsistenti.has(s.titolo.toLowerCase())) articles.push(s);
  });
  // Stesso titolo in Supabase + elenco statico: prevale la riga curata (data, copertina, url_statico)
  const staticByTitolo = Object.fromEntries(articoliStatici.map(s => [(s.titolo || '').toLowerCase(), s]));
  articles = articles.map(a => {
    const st = staticByTitolo[(a.titolo || '').toLowerCase()];
    return st ? Object.assign({}, a, st) : a;
  });
  const visti = new Set();
  articles = articles.filter(a => {
    const k = (a.titolo || '').toLowerCase();
    if (visti.has(k)) return false;
    visti.add(k);
    return true;
  });
  // Arricchisci con immagini/url statici se mancanti
  articles.forEach(a => {
    const key = (a.titolo || '').toLowerCase();
    const s = staticMap[key];
    if (s) {
      if (!a.immagine_copertina) a.immagine_copertina = s.img;
      if (!a.url_statico) a.url_statico = s.url;
    }
  });
  function tsArticolo(a) {
    const d = a.data || a.data_pubblicazione;
    const t = d ? new Date(d).getTime() : 0;
    return Number.isFinite(t) ? t : 0;
  }
  articles.sort((a, b) => tsArticolo(b) - tsArticolo(a));
  articles = articles.slice(0, 6);
  function extractImg(a) {
    if (a.immagine_copertina) return resolveImageUrl(a.immagine_copertina);
    if (!a.contenuto) return '';
    const m = a.contenuto.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (m) return resolveImageUrl(m[1]);
    const j = a.contenuto.match(/"image"\s*:\s*\[?\s*"(https?:\/\/[^"]+)"/i);
    if (j) return resolveImageUrl(j[1]);
    return '';
  }
  function fmtMese(d) { return d ? new Date(d).toLocaleDateString('it-IT',{month:'long',year:'numeric'}) : ''; }
  function escAttr(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  grid.innerHTML = articles.map((a,i) => {
    const img = extractImg(a);
    const slug = generateSlug(a.titolo);
    const href = a.url_statico || ('blog-articolo?s=' + encodeURIComponent(slug));
    return '<div class="blog-card rv d'+(i+1)+'" data-card-href="'+escAttr(href)+'" role="link" tabindex="0">'
      + '<div class="blog-cover"'+(img?' style="font-size:0;overflow:hidden"':'')+'>'
      + (img ? '<img src="'+escAttr(img)+'" alt="" width="400" height="165" loading="lazy" decoding="async"'+(a.ai_generated===false?' data-ai-generated="false"':'')+' data-rig-photo-caption="skip" style="width:100%;height:100%;object-fit:cover;display:block">' : (a.emoji||'📝'))
      + '</div>'
      + '<div class="blog-body"><div class="blog-cat">'+((a.categoria||'Blog').replace(/</g,'&lt;'))+'</div>'
      + '<h3 class="blog-title">'+((a.titolo||'').replace(/</g,'&lt;'))+'</h3>'
      + '<div class="blog-date">'+fmtMese(a.data)+'</div></div></div>';
  }).join('');
  // Attiva animazione reveal sulle card appena create
  grid.querySelectorAll('.rv').forEach(el => { if(typeof rvObs!=='undefined') rvObs.observe(el); else el.classList.add('vis'); });
  if (typeof window._rigBindIncaricoGrid === 'function') window._rigBindIncaricoGrid(grid);
})();
