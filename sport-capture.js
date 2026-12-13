(()=>{
"use strict";
let last=0,inFlight=false;const out=document.createElement("canvas");out.width=960;out.height=540;const g=out.getContext("2d");
function visible(el){return !!el&&!el.hidden&&el.getClientRects().length>0&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0}
function text(id){return (document.getElementById(id)?.innerText||"").replace(/\s+/g," ").trim().slice(0,180)}
function fit(s,x,y,w,h){const k=Math.min(w/s.width,h/s.height),a=s.width*k,b=s.height*k;g.drawImage(s,x+(w-a)/2,y+(h-b)/2,a,b)}
function label(s,x,y,max,size=24){g.font="bold "+size+"px Arial";g.fillStyle="white";g.fillText(s.slice(0,180),x,y,max)}
function paint(){
 const nested=document.getElementById("familyFrame");if(visible(nested))return false;
 g.fillStyle="#0c1627";g.fillRect(0,0,960,540);g.fillStyle="#172d48";g.fillRect(0,0,960,66);
 label("SPORT GAME",18,25,230,19);
 const title=text("settingsTitle")||text("title")||document.title;
 const score=text("score")||text("info")||document.querySelector(".extraHUD")?.innerText?.replace(/\s+/g," ").trim()||"";
 label(title,18,52,265,20);label(score,310,42,630,24);
 const source=[...document.querySelectorAll("canvas")].filter(el=>visible(el)&&el.width>0&&el.height>0).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
 if(source){fit(source,0,68,960,472);const banner=document.getElementById("periodBanner");const gate=document.getElementById("startGate");const result=document.getElementById("nResults")||document.getElementById("result");let title="",detail="";
 if(visible(banner)){title=text("periodTitle");detail=text("periodDetail")}else if(visible(gate)){title="МАТЧ ГОТОВ К СТАРТУ";detail=text("gateNames")}else if(visible(result)){title=text("nWinner")||result.innerText.slice(0,80);detail=text("nSummary")}
 if(title){g.fillStyle="#071321e8";g.fillRect(115,208,730,110);label(title,140,250,680,30);label(detail,140,289,680,21)}
 }else {label("ОЖИДАНИЕ НАЧАЛА МАТЧА",188,270,590,34);label("ИОА СПОРТ • SPORT GAME",270,310,460,22)}
 return true;
}
window.addEventListener("message",e=>{const f=document.getElementById("familyFrame");if(f&&e.source===f.contentWindow&&e.data?.type==="ioa-sport-frame"&&e.data.bitmap){if(visible(f))parent.postMessage({type:"ioa-sport-frame",bitmap:e.data.bitmap},"*",[e.data.bitmap]);else e.data.bitmap.close?.()}});
function loop(t){requestAnimationFrame(loop);if(t-last<83||inFlight||!paint())return;last=t;inFlight=true;createImageBitmap(out).then(bitmap=>{parent.postMessage({type:"ioa-sport-frame",bitmap},"*",[bitmap])}).catch(()=>{}).finally(()=>{inFlight=false})}
if(window.createImageBitmap)requestAnimationFrame(loop);
})();