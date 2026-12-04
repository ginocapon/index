/* Regole di compilazione della modulistica: solo dati e tag. I testi dei modelli Word non vengono cambiati
   (si aggiungono solo i tag dei campi dove il modello ha una riga da compilare). Funzioni pure, provate anche in Node. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.RighettoModRegole=factory();})(this,function(){
'use strict';
const s=x=>x===undefined||x===null?'':String(x).trim();
/* Codice catastale (Belfiore) -> comune. Solo codici verificati sui dati del gestionale (stesso codice sempre con lo stesso comune). */
const BELFIORE={E592:'Limena',G224:'Padova',D226:'Curtarolo',B531:'Campodoro',G587:'Piazzola sul Brenta',G565:'Pianiga',I207:'Santa Giustina in Colle',B563:'Camposampiero',I595:'Selvazzano Dentro',B345:'Cadoneghe',F962:'Noventa Padovana',L892:'Vigodarzere',L947:'Villafranca Padovana',A161:'Albignasego'};
const PROV_PD=new Set(Object.values(BELFIORE).map(x=>x.toLowerCase()));
const isCode=x=>/^[A-Za-z]\d{3}$/.test(s(x));
function comuneCatastale(u){const c=s(u.comune_catastale);if(isCode(c))return BELFIORE[c.toUpperCase()]||'';return c;}
function provinciaDi(comune){return PROV_PD.has(s(comune).toLowerCase())?'PD':'';}
/* Sesso dal codice fiscale (giorno di nascita +40 per le donne). Solo se il codice e' valido nella forma; altrimenti ''. */
function sessoDaCF(cf){const c=s(cf).toUpperCase();if(!/^[A-Z]{6}\d{2}[ABCDEHLMPRST]\d{2}[A-Z]\d{3}[A-Z]$/.test(c))return'';const d=Number(c.slice(9,11));if(d>=1&&d<=31)return'M';if(d>=41&&d<=71)return'F';return'';}
function sesso(row){const e=s(row.sesso).toUpperCase();if(e==='M'||e==='F')return e;return sessoDaCF(row.codice_fiscale);}
const date=x=>x&&/^\d{4}-\d{2}-\d{2}/.test(x)?x.slice(0,10).split('-').reverse().join('/'):s(x);
function persona(r){
  const azienda=r.tipo_cliente==='azienda'||(!!r.ragione_sociale&&!r.cognome);
  const via=s(r.indirizzo_via)||s(r.indirizzo_cliente),civico=s(r.numero_civico),comune=s(r.comune),prov=s(r.provincia);
  const sx=azienda?'':sesso(r);
  const nome=r.nome||r.ragione_sociale||[r.nome_proprio,r.cognome].filter(Boolean).join(' ');
  return {nome,nome_proprio:s(r.nome_proprio),cognome:s(r.cognome),titolo:azienda?'':sx==='M'?'Il sig.':sx==='F'?'La sig.ra':'',nato:azienda?'':sx==='M'?'nato':sx==='F'?'nata':'',
    codice_fiscale:r.codice_fiscale||r.partita_iva||'',nato_a:r.nascita_luogo||'',nato_il:date(r.nascita_data),
    residenza:via,residenza_civico:civico,residenza_comune:comune,residenza_provincia:prov,residenza_cap:s(r.cap),
    residenza_completa:[via,civico?'n. '+civico:'',comune?comune+(prov?' ('+prov+')':''):(prov?'('+prov+')':'')].filter(Boolean).join(', '),
    telefono:r.telefono||r.cellulare||'',email:r.email||'',doc_tipo:r.documento_tipo||'',doc_numero:r.documento_numero||'',doc_ente:r.documento_rilasciato_da||'',doc_rilascio:date(r.documento_rilasciato_il),doc_scadenza:date(r.documento_scadenza)};
}
function unitsOf(row){return(Array.isArray(row.unita_catastali)?row.unita_catastali:[]).map(u=>{
  const rendita=String(u.rendita??'').replace(',','.').match(/^(\d+)(?:\.(\d{1,2}))?$/),comune=comuneCatastale(u),sez=s(u.sezione);
  return {cat_categoria:u.categoria||'',cat_comune:comune,cat_sezione:sez||(comune&&isCode(u.comune_catastale)?'/':''),cat_foglio:u.foglio||'',cat_mappale:u.mappale||'',cat_subalterno:u.subalterno||'',cat_classe:u.classe||'',
    cat_rendita_interi:rendita?.[1]||'',cat_rendita_decimali:rendita?(rendita[2]||'').padEnd(2,'0'):'',cat_valore_interi:'',cat_valore_decimali:''};});}
const euro=n=>typeof n==='number'&&n>0?n.toLocaleString('it-IT'):'';
function valoriImmobile(row,priv){
  const ubic=[row.indirizzo,row.comune].filter(Boolean).join(', '),affitto=/^affitto/.test(s(row.tipo_operazione)),canone=affitto?euro(Number(row.prezzo)):'';
  const o={i_codice:row.codice,i_indirizzo:row.indirizzo,i_comune:row.comune,i_provincia:provinciaDi(row.comune),i_tipologia:row.tipologia,i_civico:priv?.civico||'',i_prezzo:euro(row.prezzo),i_contratto:row.tipo_operazione||'',ubicazione:ubic,i_ubicazione:ubic,t_ape_classe:row.classe_energetica,t_ape_kwh:row.ipe_kwh};
  if(canone){o.t_canone_mensile=canone;o.t_canone_locazione=canone;}
  return o;
}
/* Trasformazione del testo di un singolo w:t prima della sostituzione dei campi liberi. Aggiunge solo tag. */
function riga(t){
  let x=t;
  if(!/\{residenza_comune\}/.test(x)){
    x=x.replace(/\{residenza_civico\},(\s*)\(\{residenza_provincia\}\)/,'{residenza_civico}, {residenza_comune} ({residenza_provincia})');
    if(!/\{residenza_civico\}/.test(x))x=x.replace(/\{residenza\}(?!_)/g,'{residenza_completa}');
  }
  x=x.replace(/\{cat_rendita_interi\},\s+\{cat_rendita_decimali\}/g,'{cat_rendita_interi},{cat_rendita_decimali}').replace(/\{cat_valore_interi\},\s+\{cat_valore_decimali\}/g,'{cat_valore_interi},{cat_valore_decimali}');
  if(/\{residenza_comune\}/.test(x))x=x.replace(/C\.A\.P\.\s*_{3,}/,'C.A.P.{residenza_cap}');
  x=x.replace(/(Classe energetica:\s*)_{3,}(\s*IPE:\s*)_{3,}/,'$1{t_ape_classe}$2{t_ape_kwh}');
  x=x.replace(/(pattuito in €\s*\[)_{3}(\] mensili)/,'$1{t_canone_locazione}$2');
  return x;
}
/* Livello paragrafo: il CAP e' una riga di trattini spezzata su piu' w:t prima di 'Comune{residenza_comune}'. Riceve l'elenco dei testi dei w:t e li restituisce. */
function paragrafo(ts){
  const k=ts.findIndex(t=>/Comune\s*\{residenza_comune\}/.test(t));if(k<0)return ts;
  const out=ts.slice(),pre=ts.slice(0,k).join('')+ts[k].slice(0,ts[k].search(/Comune/));
  if(!/C\.A\.P\.\s*_+$/.test(pre))return ts;
  const j=ts.findIndex(t=>/C\.A\.P\./.test(t));if(j<0||j>k)return ts;
  out[j]=ts[j].replace(/C\.A\.P\..*$/,'C.A.P.{residenza_cap}');
  for(let i=j+1;i<k;i++)out[i]='';
  if(j<k)out[k]=ts[k].replace(/^_+/,'');else out[k]=out[k].replace(/_+(Comune)/,'$1');
  return out;
}
return {paragrafo,BELFIORE,comuneCatastale,provinciaDi,sessoDaCF,sesso,persona,unitsOf,valoriImmobile,riga};
});
