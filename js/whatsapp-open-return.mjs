export function makeOpenReturn({doc=document,alive=()=>true,write,read,show,showUncertain=()=>{}}){
 let state=null,sawHidden=doc.visibilityState==='hidden',sawReturn=false;function visibility(){if(!alive())return;if(!state){if(doc.visibilityState==='hidden')sawHidden=true;else if(sawHidden)sawReturn=true;return;}if(doc.visibilityState==='hidden')state.hidden=true;else if(state.hidden){state.returned=true;flush(state);}}
 function flush(s){if(!alive()||s!==state||!s.returned||s.shown||!s.settled||doc.visibilityState!=='visible')return;s.shown=true;if(s.verified)show(s.id);else showUncertain();}
 doc.addEventListener('visibilitychange',visibility);
 function arm({id,wasHidden=false}){if(state&&!state.shown)return false;const s={id,hidden:wasHidden||sawHidden||doc.visibilityState==='hidden',returned:sawReturn,shown:false,settled:false,verified:false};state=s;
  void (async()=>{try{await write(id);if(!alive()||s!==state)return;const row=await read(id);s.verified=row?.id===id&&row?.event==='whatsapp_launch'&&row?.send_verified===false;}catch{}finally{s.settled=true;flush(s);}})();return true;
 }
 return {arm,close(){state=null;doc.removeEventListener('visibilitychange',visibility);}};
}
