/* Adeguata verifica / scheda rischio: modelli Word originali di Gino, compilati con i dati della scheda cliente.
   Testo e formato restano quelli dei file .docx (modulistica/av/). Si compila solo cio che e nella scheda cliente; il resto resta com'e nel modello.
   Nessun salvataggio, nessun invio. */
(function(){'use strict';
const BASE='modulistica/av/';
const MODELS={
 pf:{label:'Persona fisica',ops:{locazione:{label:'Locazione',roles:{locatore:'Locatore',conduttore:'Conduttore'}},compravendita:{label:'Compravendita',roles:{venditore:'Venditore',acquirente:'Acquirente'}}}},
 pg:{label:'Persona giuridica (azienda)',ops:{locazione:{label:'Locazione',roles:{locatore:'Locatore',conduttore:'Conduttore'}},compravendita:{label:'Compravendita',roles:{venditore:'Venditore',acquirente:'Acquirente'}},aziende:{label:'Aziende (modello generico)',roles:{generico:'Generico'}}}}
};
function file(t,o,r){if(t==='rischio')return 'scheda-rischio.docx';if(o==='aziende')return 'pg-aziende.docx';return t+'-'+o+'-'+r+'.docx';}
function script(src){return new Promise((ok,ko)=>{if(document.querySelector('script[data-avlib="'+src+'"]'))return ok();const s=document.createElement('script');s.src=src;s.dataset.avlib=src;s.onload=ok;s.onerror=()=>ko(new Error('Libreria non caricata: '+src));document.head.appendChild(s);});}
async function libs(){if(!window.JSZip)await script('modulistica/lib/jszip.min.js');if(!window.docx)await script('modulistica/lib/docx-preview.min.js');}
const fd=v=>{if(!v)return '';const d=new Date(v);return isNaN(d)?String(v):d.toLocaleDateString('it-IT');};
function nome(c){return (window.clienteDisplayName?window.clienteDisplayName(c):'')||[c.cognome,c.nome_proprio].filter(Boolean).join(' ')||c.nome||'';}
function isPG(c){return !!(c.ragione_sociale&&String(c.ragione_sociale).trim());}
function dati(c,t){
 const ind=c.indirizzo_cliente||[c.indirizzo_via,c.numero_civico].filter(Boolean).join(', ');
 const tel=c.cellulare||c.telefono||'';
 if(t==='pg')return [['Denominazione',c.ragione_sociale||nome(c)],['Codice Fiscale/ ?P\\. ?IVA',c.partita_iva||c.codice_fiscale],['Indirizzo della Sede',ind],['C\\.A\\.P\\.',c.cap],['Comune',c.comune],['Prov\\.',c.provincia],['Mail',c.email],['Pec',c.pec],['Telefono',tel]];
 if(t==='rischio')return [['Cognome e Nome/ ?Denominazione',c.ragione_sociale||nome(c)],['Residenza/ ?Sede',ind],['C\\.A\\.P\\.',c.cap],['Comune',c.comune],['Prov\\.',c.provincia],['Codice Fiscale/ ?P\\. ?IVA',c.partita_iva||c.codice_fiscale]];
 return [['Cognome e Nome',nome(c)],['Codice Fiscale',c.codice_fiscale],['Luogo e data di nascita',[c.nascita_luogo,fd(c.nascita_data)].filter(Boolean).join(', ')],['Indirizzo di residenza',ind],['C\\.A\\.P\\.',c.cap],['Comune',c.comune],['Prov\\.',c.provincia],['Mail',c.email],['telefono',tel],["Documento d'identità",c.documento_tipo],['N°',c.documento_numero],['Scadenza',fd(c.documento_scadenza)]];
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* Compila la prima occorrenza di ogni etichetta (= sezione cliente); i titolari effettivi restano vuoti. */
function fill(xml,list,zone){
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const done=new Set();const log=[];
 const ps=[...doc.getElementsByTagNameNS(W,'p')];let seen=false;
 for(const p of ps){
  const ts=[...p.getElementsByTagNameNS(W,'t')];if(!ts.length)continue;
  if(zone&&/ESECUTORE/.test(ts.map(t=>t.textContent).join('')))seen=true;
  if(zone==='pre'&&seen)continue;if(zone==='exec'&&!seen)continue;
  for(const [lab,val] of list){
   if(done.has(lab)||val==null||String(val).trim()==='')continue;
   let text='';const map=[];ts.forEach((t,i)=>{const s=t.textContent;for(let k=0;k<s.length;k++)map.push([i,k]);text+=s;});
   const m=new RegExp('('+lab+')\\s*(_+)').exec(text);if(!m)continue;
   const s0=m.index+m[0].length-m[2].length,e0=m.index+m[0].length;
   const v=String(val).trim();const rep=(/\S/.test(text.charAt(s0-1)||' ')?' ':'')+v+'_'.repeat(Math.max(2,m[2].length-v.length-4));
   const first=map[s0][0];const parts=ts.map(t=>t.textContent.split(''));
   for(let q=s0;q<e0;q++){const [i,k]=map[q];parts[i][k]=(q===s0)?'\u0000':'';}
   ts.forEach((t,i)=>{let s=parts[i].join('');if(i===first)s=s.replace('\u0000',rep);t.textContent=s;if(/^\s|\s$/.test(s))t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');});
   done.add(lab);log.push(lab);
  }
 }
 return {xml:new XMLSerializer().serializeToString(doc),filled:log};
}
async function build(c,t,o,r,ctx){
 await libs();
 const name=file(t,o,r);
 const buf=await (await fetch(BASE+name+'?v=1')).arrayBuffer();
 const zip=await JSZip.loadAsync(buf);
 const x=await zip.file('word/document.xml').async('string');
 let out;
 if(t==='pg'&&ctx&&ctx.exec){const a=fill(x,dati(ctx.company,'pg'),'pre');const b=fill(a.xml,dati(ctx.exec,'pf'),'exec');out={xml:b.xml,filled:a.filled.concat(b.filled)};}
 else out=fill(x,dati(t==='pg'&&ctx?ctx.company:c,t));
 zip.file('word/document.xml',out.xml);
 const blob=await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
 return {blob,name,filled:out.filled};
}
async function open(c0){
 let c=c0,ctx=null;
 try{if(window.RighettoClienteAzienda){const R=await RighettoClienteAzienda.related(c0.id);if(!R.error){if(R.persone.length)ctx={company:c0,exec:R.persone[0].c};else if(R.aziende.length)ctx={company:R.aziende[0].c,exec:c0};}}}catch(e){}
 const base=c0;
 const old=document.getElementById('av-docx-modal');if(old)old.remove();
 const m=document.createElement('div');m.id='av-docx-modal';
 m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px';
 const t0=(isPG(c)||(ctx&&ctx.company===c0))?'pg':'pf';
 m.innerHTML='<div style="background:#fff;border-radius:6px;max-width:980px;width:100%;padding:16px;font:14px Arial"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px;color:#00508f">Adeguata verifica / scheda rischio: '+esc((ctx?ctx.company.ragione_sociale||nome(ctx.company):null)||c.ragione_sociale||nome(c))+(ctx?' (azienda collegata: dati azienda + legale rappresentante)':'')+'</b><button data-x style="font-size:18px">✕</button></div>'
 +'<div data-pick style="margin:10px 0;line-height:2"></div><div data-btn style="margin-bottom:8px"><button data-go style="background:#00508f;color:#fff;border:0;padding:7px 14px;border-radius:4px">Anteprima</button> <button data-dl disabled style="padding:7px 14px">Scarica Word (.docx)</button> <button data-pr disabled style="padding:7px 14px">Stampa</button> <span data-msg style="font-size:12px;color:#555"></span></div>'
 +'<div style="font-size:11px;color:#555;margin-bottom:6px">Modelli originali di Gino. Compilati solo i campi presenti nella scheda cliente; il resto resta da compilare a mano. Nessun salvataggio e nessun invio.</div><div data-view style="background:#e8e8e8;padding:8px;overflow:auto"></div></div>';
 document.body.appendChild(m);
 const st={t:t0,o:'locazione',r:'locatore'};
 const pick=m.querySelector('[data-pick]');
 function draw(){
  const tipi=Object.entries(MODELS).map(([k,v])=>'<label style="margin-right:14px"><input type="radio" name="avt" value="'+k+'"'+(st.t===k?' checked':'')+'> '+v.label+'</label>').join('')+'<label style="margin-right:14px"><input type="radio" name="avt" value="rischio"'+(st.t==='rischio'?' checked':'')+'> Scheda valutazione rischio</label>';
  let h='<div><b>Tipo cliente:</b> '+tipi+'</div>';
  if(st.t!=='rischio'){const ops=MODELS[st.t].ops;if(!ops[st.o])st.o='locazione';
   h+='<div><b>Operazione:</b> '+Object.entries(ops).map(([k,v])=>'<label style="margin-right:14px"><input type="radio" name="avo" value="'+k+'"'+(st.o===k?' checked':'')+'> '+v.label+'</label>').join('')+'</div>';
   const roles=ops[st.o].roles;if(!roles[st.r])st.r=Object.keys(roles)[0];
   h+='<div><b>Ruolo:</b> '+Object.entries(roles).map(([k,v])=>'<label style="margin-right:14px"><input type="radio" name="avr" value="'+k+'"'+(st.r===k?' checked':'')+'> '+v+'</label>').join('')+'</div>';}
  pick.innerHTML=h;
 }
 draw();
 let cur=null;
 pick.addEventListener('change',ev=>{const n=ev.target.name,v=ev.target.value;if(n==='avt')st.t=v;if(n==='avo'){st.o=v;st.r='';}if(n==='avr')st.r=v;draw();m.querySelector('[data-view]').innerHTML='';cur=null;m.querySelector('[data-dl]').disabled=true;m.querySelector('[data-pr]').disabled=true;});
 const msg=m.querySelector('[data-msg]');
 m.addEventListener('click',async ev=>{
  const b=ev.target;
  if(b===m||b.dataset.x!==undefined){m.remove();return;}
  if(b.dataset.go!==undefined){msg.textContent='Preparazione...';try{cur=await build(c,st.t,st.o,st.r,ctx);const v=m.querySelector('[data-view]');v.innerHTML='';await docx.renderAsync(cur.blob,v,null,{inWrapper:true,ignoreWidth:false,breakPages:true});msg.textContent='Campi compilati: '+cur.filled.length+' ('+cur.name+')';m.querySelector('[data-dl]').disabled=false;m.querySelector('[data-pr]').disabled=false;}catch(e){msg.textContent='Errore: '+e.message;}}
  if(b.dataset.dl!==undefined&&cur){const a=document.createElement('a');a.href=URL.createObjectURL(cur.blob);a.download=cur.name.replace('.docx','')+' - '+(c.ragione_sociale||nome(c)||'cliente').replace(/[^\w\- ]+/g,'')+'.docx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}
  if(b.dataset.pr!==undefined&&cur){const w=window.open('','_blank');if(!w){alert('Consenti i popup.');return;}const v=m.querySelector('[data-view]');w.document.write('<!doctype html><meta charset="utf-8"><title>Adeguata verifica</title>'+[...document.querySelectorAll('style')].filter(s=>/docx/.test(s.textContent)).map(s=>s.outerHTML).join('')+'<style>body{margin:0;background:#fff}.docx-wrapper{background:#fff!important;padding:0!important}</style>'+v.innerHTML);w.document.close();setTimeout(()=>w.print(),500);}
 });
}
window.RighettoAvDocx=Object.freeze({open,build,fill,dati});
})();
