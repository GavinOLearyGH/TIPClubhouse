import {ACTIVITY_PRODUCTS,readProductActivity} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
const names={tipdots:"TIPDots",tipwars:"TIPWars",tipdaily:"TIPDaily",tippuzzle:"TIPPuzzle"};
export function withActivity(row){
 const id=row.dataset.product;if(!ACTIVITY_PRODUCTS.includes(id))return row;
 const base=new URL(row.href);
 if(id==="tipwars"){const home=new URL(base);home.searchParams.set("home","1");row.href=home.href;}
 const wrapper=document.createElement("div");wrapper.className="activity-row";
 const resume=document.createElement("a");resume.hidden=true;resume.className="resume-pill";resume.textContent="Resume";
 wrapper.append(row,resume);
 let timer;
 function refresh(){
  clearTimeout(timer);
  let activity=null;try{activity=readProductActivity(localStorage,id);}catch{}
  resume.hidden=!activity;wrapper.classList.toggle("has-activity",!!activity);
  if(!activity){resume.removeAttribute("href");resume.removeAttribute("aria-label");return;}
  const url=new URL(base);url.searchParams.set("resume","1");
  if(id!=="tipdots"&&activity.resumeId){url.searchParams.set("activity",activity.resumeId);url.searchParams.set("source",activity.sourceKey);}
  resume.href=url.href;
  resume.setAttribute("aria-label","Resume saved "+names[id]+" "+activity.label+(id==="tipdots"?" match":""));
  if(activity.expiresAt)timer=setTimeout(refresh,Math.min(2147483647,Math.max(1,activity.expiresAt-Date.now())));
 }
 refresh();window.addEventListener("pageshow",refresh);window.addEventListener("storage",refresh);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
 // Revalidate on activation as well as while the page is visible.
 resume.addEventListener("click",e=>{refresh();if(resume.hidden)e.preventDefault();});
 return wrapper;
}
