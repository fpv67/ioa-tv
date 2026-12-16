(()=>{"use strict";
// Common fixed wall-clock latency for recorded HLS channels.
const DELAY=16;
function correction(delta){return Math.abs(delta)<=0.12?1:Math.max(.90,Math.min(1.10,1+delta*.12))}
function create(video){
 let anchor=null,bestRtt=Infinity,sampled=0,windowStart=0,lastSeek=-Infinity;
 const debug=/(?:^|[?&])sync=1(?:&|$)/.test(location.search);let label=null;
 if(debug){label=document.createElement('div');label.style.cssText='padding:8px;font:12px monospace;color:white;background:#183149;overflow-wrap:anywhere';video.closest('#screen')?.insertAdjacentElement('afterend',label)}
 function info(s){if(label)label.textContent='SYNC 32 · '+s}
 function sample(server,sent,received=performance.now()){
  const rtt=received-sent;if(!Number.isFinite(server)||!Number.isFinite(rtt)||rtt<0||rtt>5000)return;
  if(!anchor||received-windowStart>30000){bestRtt=Infinity;windowStart=received}if(!anchor||received-sampled>30000||rtt<=bestRtt+100){bestRtt=Math.min(rtt,bestRtt);anchor={server:server+rtt/2,local:received};sampled=received}
 }
 function reset(){lastSeek=-Infinity;video.playbackRate=1}
 function tick(hls){
  if(!hls)return;if(!anchor||performance.now()-sampled>60000){info('Нет свежего времени сервера');return}if(document.hidden||video.paused||video.seeking||video.readyState<2){info('Ожидание воспроизведения');return}
  const date=hls.playingDate;let stamp=date instanceof Date?date.getTime():NaN;
  if(!Number.isFinite(stamp)){const fs=hls.latestLevelDetails?.fragments||hls.levels?.[hls.currentLevel]?.details?.fragments||[],t=video.currentTime,f=fs.find(f=>t>=f.start&&t<f.start+f.duration);if(f&&Number.isFinite(f.programDateTime))stamp=f.programDateTime+(t-f.start)*1000}
  if(!Number.isFinite(stamp)){info('Нет временной метки HLS');return}
  const now=anchor.server+performance.now()-anchor.local,delta=(now-stamp)/1000-DELAY,target=video.currentTime+delta;
  const buffered=video.buffered;let safe=false;for(let i=0;i<buffered.length;i++)if(target>=buffered.start(i)+.08&&target<=buffered.end(i)-.2){safe=true;break}
  if(Math.abs(delta)>.4&&safe&&performance.now()-lastSeek>1800){lastSeek=performance.now();video.playbackRate=1;try{video.currentTime=target}catch{}}
  else video.playbackRate=correction(delta);
  info('задержка '+(delta+DELAY).toFixed(2)+' с · ошибка '+delta.toFixed(2)+' с · RTT '+Math.round(bestRtt)+' мс · '+video.playbackRate.toFixed(2)+'×'+(safe?'':' · вне буфера'));
 }
 return {sample,reset,tick,now(){return anchor?anchor.server+performance.now()-anchor.local:Date.now()}};
}
window.IOASync={create,correction,delay:DELAY};
})();