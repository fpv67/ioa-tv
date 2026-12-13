(()=>{
"use strict";
const $=id=>document.getElementById(id);
let installEvent=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;const b=$("installApp");if(b)b.textContent="Установить ИОА ТВ"});
function mount({choose,active,allowed,reconnect,video}){
 let wake=null,requesting=false,keep=false;
 const screen=$("screen"),tv=$("tv"),wakeButton=$("keepAwake"),modeButton=$("tvMode"),install=$("installApp"),hint=$("installHint");
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const save=(k,x)=>{try{localStorage.setItem(k,x)}catch{}};
 function standalone(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}
 function installation(){if(standalone()){install.hidden=true;hint.textContent="ИОА ТВ установлен как приложение."}else{install.hidden=false;hint.textContent="Можно добавить ИОА ТВ на главный экран."}}
 install.onclick=async()=>{if(installEvent){const e=installEvent;installEvent=null;try{await e.prompt();const result=await e.userChoice;hint.textContent=result.outcome==="accepted"?"Запрошена установка приложения.":"Установка отменена."}catch{hint.textContent="Открой меню браузера для установки."}}else{hint.textContent="Android / компьютер: меню браузера → Установить приложение или Добавить на главный экран. iPhone / iPad: Safari → Поделиться → На экран «Домой». На телевизоре: открой сайт в браузере."}};
 window.addEventListener("appinstalled",installation);installation();
 function tvMode(on){document.body.classList.toggle("tv-mode",on);modeButton.setAttribute("aria-pressed",String(on));modeButton.textContent=on?"Обычный режим":"Режим ТВ";save("ioa-tv-layout",on?"tv":"normal")}
 modeButton.onclick=()=>tvMode(!document.body.classList.contains("tv-mode"));
 tvMode(read("ioa-tv-layout")==="tv"||new URLSearchParams(location.search).get("tv")==="1");
 function drawWake(){wakeButton.textContent=keep?(wake?"Экран не гаснет":"Экран: ожидание"):"Не выключать экран";wakeButton.setAttribute("aria-pressed",String(keep));wakeButton.hidden=!navigator.wakeLock}
 async function updateWake(){if(!navigator.wakeLock)return;if(!keep||document.hidden||!allowed()||video.paused){if(wake){const old=wake;wake=null;try{await old.release()}catch{}}drawWake();return}if(wake||requesting)return;requesting=true;try{const lock=await navigator.wakeLock.request("screen");if(!keep||document.hidden||!allowed()||video.paused){await lock.release();return}wake=lock;lock.addEventListener("release",()=>{if(wake===lock)wake=null;drawWake()})}catch{}finally{requesting=false;drawWake()}}
 wakeButton.onclick=()=>{keep=!keep;updateWake();drawWake()};
 document.addEventListener("visibilitychange",updateWake);video.addEventListener("playing",updateWake);video.addEventListener("pause",updateWake);drawWake();
 $("reloadStream").onclick=()=>{if(allowed())reconnect()};
 $("prevChannel").onclick=()=>{if(allowed())choose((active()+3)%4,true)};
 $("nextChannel").onclick=()=>{if(allowed())choose((active()+1)%4,true)};
 $("screenPrev").onclick=$("prevChannel").onclick;$("screenNext").onclick=$("nextChannel").onclick;
 $("screenExit").onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else if(document.webkitFullscreenElement)document.webkitExitFullscreen?.()};
 function fullState(){const full=!!(document.fullscreenElement||document.webkitFullscreenElement);screen.classList.toggle("is-full",full);$("full").textContent=full?"Выйти из полного экрана":"На весь экран";if(full){$("screenExit").focus({preventScroll:true});showControls()}else if(allowed())$("full").focus({preventScroll:true})}
 let hideTimer=0;
 function showControls(){screen.classList.add("controls-visible");clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!screen.matches(":focus-within"))screen.classList.remove("controls-visible")},4000)}
 screen.addEventListener("pointermove",showControls);screen.addEventListener("pointerdown",showControls);screen.addEventListener("focusin",showControls);screen.addEventListener("focusout",showControls);
 document.addEventListener("fullscreenchange",fullState);document.addEventListener("webkitfullscreenchange",fullState);
 function focusChannel(){document.querySelector("#channels .active")?.focus({preventScroll:true})}
 document.addEventListener("keydown",e=>{
 if(!allowed()||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat)return;
 const tag=e.target?.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(tag)||e.target?.isContentEditable)return;
 if(e.key==="ChannelUp"||e.key==="PageUp"){e.preventDefault();choose((active()+1)%4,true);return}
 if(e.key==="ChannelDown"||e.key==="PageDown"){e.preventDefault();choose((active()+3)%4,true);return}
 if(/^[1-4]$/.test(e.key)){e.preventDefault();choose(Number(e.key)-1,true);return}
 if(e.key==="m"||e.key==="M"){e.preventDefault();$("sound").click();return}
 if(e.key==="f"||e.key==="F"){e.preventDefault();$("full").click();return}
 if(!document.body.classList.contains("tv-mode")&&!document.fullscreenElement)return;
 if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
 e.preventDefault();showControls();
 if(document.fullscreenElement||document.webkitFullscreenElement){if(e.key==="ArrowLeft")choose((active()+3)%4,true);else if(e.key==="ArrowRight")choose((active()+1)%4,true);else $("screenExit").focus({preventScroll:true});return}
 const nodes=[...tv.querySelectorAll("button:not(:disabled),a[href],input:not(:disabled)")].filter(n=>n.getClientRects().length&&n.offsetWidth>0&&n.offsetHeight>0);
 const source=document.activeElement;if(!nodes.includes(source)){focusChannel();return}
 const a=source.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2,dx=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0,dy=e.key==="ArrowDown"?1:e.key==="ArrowUp"?-1:0;
 let best=null,score=Infinity;for(const node of nodes){if(node===source)continue;const r=node.getBoundingClientRect(),vx=r.left+r.width/2-x,vy=r.top+r.height/2-y,along=dx?vx*dx:vy*dy,cross=Math.abs(dx?vy:vx);if(along<=3)continue;const cost=along+cross*2.6;if(cost<score){best=node;score=cost}}if(best)best.focus();
 });
 window.addEventListener("online",()=>{if(allowed())reconnect()});window.addEventListener("offline",()=>{$("connection").textContent="Нет подключения к интернету";$("connection").hidden=false});window.addEventListener("online",()=>{$("connection").hidden=true});
 if(!navigator.onLine){$("connection").textContent="Нет подключения к интернету";$("connection").hidden=false}
 return {channel(i,focus){save("ioa-last-channel",String(i));$("screenName").textContent=["ИОА 1","ИОА 24","ИОА СПОРТ","КОТОВО ТВ"][i];if(focus&&!document.fullscreenElement&&!document.webkitFullscreenElement)focusChannel();showControls()},release(){keep=false;updateWake()},status(message){$("screenStatus").textContent=message}};
}
window.IOAApp={mount};
})();