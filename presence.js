(()=>{"use strict";
function mount(video,getChannel){
 let last=0,lastChannel="",busy=false,prevTime=null,prevMode="",prevFrame=null;
 function reset(){last=0;lastChannel="";prevTime=null;prevFrame=null;prevMode=""}
 async function tick(){
  if(busy||document.hidden||video.paused||video.ended||video.readyState<2){prevTime=null;prevFrame=null;return}
  const channel=getChannel();if(!["ioa-1","ioa-24","ioa-sport","kotovo-tv"].includes(channel)){reset();return}
  const current=video.currentTime,frames=video.getVideoPlaybackQuality?.().totalVideoFrames??null;
  const moved=channel===prevMode&&(frames!==null&&prevFrame!==null?frames>prevFrame:prevTime!==null&&current!==prevTime);
  prevTime=current;prevFrame=frames;prevMode=channel;if(!moved)return;
  if(channel===lastChannel&&Date.now()-last<15000)return;
  busy=true;try{const token=localStorage.getItem("ioa-device");if(!token)return;const r=await fetch("https://agieintrzlcsbfatesoa.supabase.co/functions/v1/ioa-presence?channel="+encodeURIComponent(channel),{method:"POST",headers:{apikey:"sb_publishable_450UwCTaOSLivHHc3jSr1A_YAXRexwF","x-ioa-device":token},cache:"no-store",signal:AbortSignal.timeout(7000)});if(r.ok){last=Date.now();lastChannel=channel}}catch{}finally{busy=false}
 }
 const timer=setInterval(tick,3000);
 window.addEventListener("pagehide",()=>{clearInterval(timer);reset()},{once:true});
 document.addEventListener("visibilitychange",()=>{reset();if(!document.hidden)tick()});
 return {reset};
}
window.IOAPresence={mount};
})();