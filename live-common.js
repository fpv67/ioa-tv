(()=>{"use strict";
const base="https://agieintrzlcsbfatesoa.supabase.co",key="sb_publishable_450UwCTaOSLivHHc3jSr1A_YAXRexwF";
async function call(action,channel,payload={}){
 const token=localStorage.getItem("ioa-device");if(!token)throw Error("Сначала получи доступ в ИОА ТВ.");
 const r=await fetch(base+"/functions/v1/ioa-live",{method:"POST",headers:{apikey:key,"Content-Type":"application/json","x-ioa-device":token},body:JSON.stringify({action,channel,payload}),cache:"no-store",signal:AbortSignal.timeout(6500)});
 let d={};try{d=await r.json()}catch{}if(!r.ok){const e=Error(d.error||"Ошибка "+r.status);e.status=r.status;throw e}return d
}
function pc(){return new RTCPeerConnection({iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]}]})}
async function gather(p,description){
 await p.setLocalDescription(description);
 if(p.iceGatheringState!=="complete")await new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);p.removeEventListener("icegatheringstatechange",check);resolve()};const check=()=>{if(p.iceGatheringState==="complete")done()};p.addEventListener("icegatheringstatechange",check);timer=setTimeout(done,7000);check()});
 if(!p.localDescription)throw Error("Не удалось подготовить подключение.");
 return {type:p.localDescription.type,sdp:p.localDescription.sdp}
}
const previous=new WeakMap();
async function metrics(p,direction){
 const result={state:p.connectionState||p.iceConnectionState,ice:p.iceConnectionState,bytes:null,frames:null,fps:null,kbps:null,width:0,height:0,codec:"",rtt:null};
 try{
 const stats=await p.getStats(),type=direction==="out"?"outbound-rtp":"inbound-rtp",byteKey=direction==="out"?"bytesSent":"bytesReceived",frameKey=direction==="out"?"framesEncoded":"framesDecoded";
 stats.forEach(r=>{if(r.type===type&&(r.kind||r.mediaType)==="video"&&!r.isRemote){if(Number.isFinite(r[byteKey]))result.bytes=(result.bytes??0)+r[byteKey];if(Number.isFinite(r[frameKey]))result.frames=(result.frames??0)+r[frameKey];result.width=Math.max(result.width,r.frameWidth||0);result.height=Math.max(result.height,r.frameHeight||0);result.codec=stats.get(r.codecId)?.mimeType||result.codec}if(r.type==="candidate-pair"&&r.state==="succeeded"&&r.nominated&&Number.isFinite(r.currentRoundTripTime))result.rtt=Math.round(r.currentRoundTripTime*1000)});
 const now=performance.now(),old=previous.get(p);if(old&&now>old.now){const dt=(now-old.now)/1000;if(result.bytes!==null&&old.bytes!==null&&result.bytes>=old.bytes)result.kbps=Math.round((result.bytes-old.bytes)*8/1000/dt);if(result.frames!==null&&old.frames!==null&&result.frames>=old.frames)result.fps=Math.round((result.frames-old.frames)/dt)}previous.set(p,{now,bytes:result.bytes,frames:result.frames});
 }catch{}return result
}
function describe(m){return [m.state||"—",m.codec||"",m.width&&m.height?m.width+"×"+m.height:"",m.fps!==null?m.fps+" кадр/с":"",m.kbps!==null?m.kbps+" кбит/с":"",m.frames!==null?"кадров: "+m.frames:"",m.rtt!==null?"RTT "+m.rtt+" мс":""].filter(Boolean).join(" · ")}
window.IOALive={call,pc,gather,metrics,describe};
})();