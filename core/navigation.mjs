import {icon} from "../components/icons.mjs";
export const sectionIds=["home","games","studio","tipos"];
const labels=["Home","Games","Studio","TIPOS"];
// Position selection is deterministic. Explicit navigation remains selected until manual scrolling.
export function activeSection(offset,positions,maxScroll){
 if(offset<=2)return "home";
 if(maxScroll>2&&offset>=maxScroll-2)return sectionIds.at(-1);
 let active="home";
 for(let i=1;i<positions.length;i++)if(offset+48>=positions[i])active=sectionIds[i];
 return active;
}
export function mountNavigation(nav,beforeNavigate){
 const sections=sectionIds.map(id=>document.getElementById(id));
 let explicit=null,frame=0;
 function select(id){for(const a of nav.querySelectorAll("a")){if(a.dataset.section===id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")}}
 function refresh(){frame=0;if(explicit){select(explicit);return;}select(activeSection(window.scrollY,sections.map(s=>s.getBoundingClientRect().top+window.scrollY),document.documentElement.scrollHeight-window.innerHeight))}
 function schedule(){if(!frame)frame=requestAnimationFrame(refresh)}
 function go(id){beforeNavigate();explicit=id;select(id);const section=document.getElementById(id);if(id==="home")window.scrollTo({top:0,behavior:"instant"});else section.scrollIntoView({block:"start",behavior:"instant"});}
 for(let i=0;i<sectionIds.length;i++){
  const id=sectionIds[i],a=document.createElement("a");a.href="#"+id;a.dataset.section=id;
  a.innerHTML=icon(id)+"<span>"+labels[i]+"</span>";
  a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();history.replaceState(null,"","#"+id);go(id);});nav.append(a);
 }
 const manual=()=>{explicit=null;schedule()};
 for(const event of ["wheel","touchmove"])window.addEventListener(event,manual,{passive:true});
 window.addEventListener("keydown",e=>{if(["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(e.key))manual();});
 window.addEventListener("pointerdown",e=>{if(e.target===document.documentElement)manual()});
 window.addEventListener("scroll",schedule,{passive:true});
 window.addEventListener("resize",schedule);
 window.addEventListener("hashchange",()=>{const id=location.hash.slice(1);if(sectionIds.includes(id))go(id)});
 const measure=()=>{document.documentElement.style.setProperty("--bottom-height",nav.getBoundingClientRect().height+"px");schedule()};
 new ResizeObserver(measure).observe(nav);measure();
 const id=location.hash.slice(1);if(sectionIds.includes(id))requestAnimationFrame(()=>go(id));else refresh();
 return {selectHome(){explicit="home";select("home")}};
}
