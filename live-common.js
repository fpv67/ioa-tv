(()=>{"use strict";
const base="https://agieintrzlcsbfatesoa.supabase.co",key="sb_publishable_450UwCTaOSLivHHc3jSr1A_YAXRexwF";
async function call(action,channel,payload={}){
 const token=localStorage.getItem("ioa-device");if(!token)throw Error("Сначала получи доступ в ИОА ТВ.");
 const r=await fetch(base+"/functions/v1/ioa-live",{method:"POST",headers:{apikey:key,"Content-Type":"application/json","x-ioa-device":token},body:JSON.stringify({action,channel,payload}),cache:"no-store",signal:AbortSignal.timeout(6500)});
 let d={};try{d=await r.json()}catch{}if(!r.ok){const e=Error(d.error||"Ошибка "+r.status);e.status=r.status;throw e}return d
}
function pc(){return new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]})}
async function gather(p,description){
 await p.setLocalDescription(description);
 if(p.iceGatheringState!=="complete")await new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);p.removeEventListener("icegatheringstatechange",check);resolve()};const check=()=>{if(p.iceGatheringState==="complete")done()};p.addEventListener("icegatheringstatechange",check);timer=setTimeout(done,5000);check()});
 if(!p.localDescription)throw Error("Не удалось подготовить подключение.");
 return {type:p.localDescription.type,sdp:p.localDescription.sdp}
}
window.IOALive={call,pc,gather};
})();