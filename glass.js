(()=>{
"use strict";
const KEY="ioa-glass-ui",root=document.documentElement;
let enabled=true,button=null;
function read(){try{return localStorage.getItem(KEY)!=="0"}catch{return enabled}}
function apply(value){enabled=!!value;root.classList.toggle("ioa-glass",enabled);if(button){button.setAttribute("aria-checked",String(enabled));button.title=enabled?"Выключить жидкое стекло":"Включить жидкое стекло"}}
if(window.parent!==window)root.classList.add("ioa-embedded");
apply(read());
function set(value){apply(value);try{localStorage.setItem(KEY,value?"1":"0")}catch{}}
window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null)apply(read())});
window.addEventListener("pageshow",()=>apply(read()));
function mount(){if(button||root.classList.contains("ioa-embedded"))return;
const main=document.querySelector("main");if(!main)return;
const bar=document.createElement("div");bar.className="ioa-theme-bar";
button=document.createElement("button");button.type="button";button.className="ioa-theme-toggle";button.setAttribute("role","switch");button.setAttribute("aria-label","Жидкое стекло");
const label=document.createElement("span");label.textContent="Жидкое стекло";
const sw=document.createElement("span");sw.className="ioa-switch";sw.setAttribute("aria-hidden","true");
button.append(label,sw);bar.append(button);main.prepend(bar);button.addEventListener("click",()=>set(!enabled));apply(enabled)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
// A restrained moving specular reflection, only on the control under the pointer.
let lit=null;
function clearLight(){if(lit){lit.style.removeProperty("--ioa-light-x");lit.style.removeProperty("--ioa-light-y");lit=null}}
document.addEventListener("pointermove",e=>{
 if(!enabled||e.pointerType==="touch"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){clearLight();return}
 const el=e.target?.closest?.("button:not(:disabled),.quicklinks a,.watch");
 if(!el){clearLight();return}
 if(lit!==el){clearLight();lit=el}
 const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
 el.style.setProperty("--ioa-light-x",Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)).toFixed(0)+"%");
 el.style.setProperty("--ioa-light-y",Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100)).toFixed(0)+"%");
},{passive:true});
window.addEventListener("blur",clearLight);
window.IOATheme={set,enabled:()=>enabled};
})();