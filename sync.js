(()=>{"use strict";
// Common fixed wall-clock latency for recorded HLS channels.
const DELAY=12;
function correction(delta){return Math.abs(delta)<=0.15?1:Math.max(.94,Math.min(1.06,1+delta*.08))}
function create(video){
 let anchor=null,bestRtt=Infinity,sampled=0,lastSeek=-Infinity;
 function sample(server,sent,received=performance.now()){
  const rtt=received-sent;if(!Number.isFinite(server)||!Number.isFinite(rtt)||rtt<0||rtt>1500)return;
  if(!anchor||received-sampled>30000||rtt<=bestRtt+80){bestRtt=received-sampled>30000?rtt:Math.min(rtt,bestRtt);anchor={server:server+rtt/2,local:received};sampled=received}
 }
 function reset(){lastSeek=-Infinity;video.playbackRate=1}
 function tick(hls){
  if(!hls||!anchor||document.hidden||performance.now()-sampled>60000||video.paused||video.seeking||video.readyState<2)return;
  const date=hls.playingDate,stamp=date instanceof Date?date.getTime():NaN;
  if(!Number.isFinite(stamp))return;
  const now=anchor.server+performance.now()-anchor.local,delta=(now-stamp)/1000-DELAY,target=video.currentTime+delta;
  const buffered=video.buffered;let safe=false;for(let i=0;i<buffered.length;i++)if(target>=buffered.start(i)+.12&&target<=buffered.end(i)-.4){safe=true;break}
  if(Math.abs(delta)>.55&&safe&&performance.now()-lastSeek>2500){lastSeek=performance.now();video.playbackRate=1;try{video.currentTime=target}catch{}}
  else video.playbackRate=correction(delta);
 }
 return {sample,reset,tick,now(){return anchor?anchor.server+performance.now()-anchor.local:Date.now()}};
}
window.IOASync={create,correction,delay:DELAY};
})();