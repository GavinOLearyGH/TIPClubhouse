import {activityKey,readActivity} from "../vendor/tipcore-activity-1.0.0/status-v1.mjs";
const id="tipdots",sourceKey="tipdots.match.v1";
export function withActivity(row){
 if(row.dataset.product!==id)return row;
 const wrapper=document.createElement("div");wrapper.className="activity-row";
 const resume=document.createElement("a");resume.hidden=true;resume.className="resume-pill";resume.textContent="Resume";
 const url=new URL(row.href);url.searchParams.set("resume","1");resume.href=url.href;
 wrapper.append(row,resume);
 function refresh(){
  let activity=null;
  try{activity=readActivity(localStorage,id,sourceKey);}catch{}
  resume.hidden=!activity;wrapper.classList.toggle("has-activity",!!activity);
  if(activity)resume.setAttribute("aria-label","Resume saved TIPDots "+activity.label+" match");
 }
 refresh();
 window.addEventListener("pageshow",refresh);
 window.addEventListener("storage",e=>{if(e.key===null||e.key===sourceKey||e.key===activityKey(id))refresh()});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
 return wrapper;
}
