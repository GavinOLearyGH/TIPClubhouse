// Consumer only. No credit on a visit, install, launch, or Resume.
import {createIndexedDBStore,nextMidnightET,dayMs} from "../vendor/tipcore-0.5.0/daily-touch/1.0.0/index.mjs";
import {registry} from "../vendor/tipcore-0.5.0/registry/products.generated.mjs";
const dayShort=new Intl.DateTimeFormat("en-US",{weekday:"short",timeZone:"UTC"});
const dayLong=new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"});
const productNames=new Map(registry.products.map(p=>[p.id,p.name]));
const pillarNames=new Map(registry.pillars.map(p=>[p.id,p.name]));
export function dailyTouchView(snapshot){
 if(snapshot?.status!=="available"||!snapshot.summary){
  return {status:snapshot?.status==="partial"?"partial":"unavailable",
   message:snapshot?.status==="partial"?"Some local activity records could not be read. History is incomplete.":"Local activity history is unavailable right now.",summary:null};
 }
 const s=snapshot.summary;
 return {status:"available",message:s.today.touched?"You've touched golf today.":s.totalParticipationDays?"Did you touch golf today?":"Did you touch golf today? No activity recorded here yet.",summary:s};
}
export function mountDailyTouch({store=createIndexedDBStore(),clock=Date.now}={}){
 const card=document.getElementById("daily-touch"),get=id=>document.getElementById("daily-touch-"+id);
 if(!card)return;
 const status=get("status"),streak=get("streak"),week=get("week"),details=get("details");
 let generation=0,timer,lastWeek="";
 const setText=(element,value)=>{if(element.textContent!==value)element.textContent=value;};
 const names=(ids,map)=>ids.map(id=>map.get(id)).filter(Boolean).join(", ");
 function render(snapshot){
  const v=dailyTouchView(snapshot),s=v.summary;
  card.dataset.state=v.status;setText(status,v.message);
  streak.hidden=!s||!s.totalParticipationDays;week.hidden=!s;details.hidden=!s||!s.totalParticipationDays;
  if(!s){week.replaceChildren();lastWeek="";for(const id of ["current","longest","days","today","products","pillars"])setText(get(id),"");return;}
  // A zero current streak can be valid for a complete history with past activity;
  // never show a number for partial or unavailable history.
  setText(get("current"),String(s.currentStreak));
  setText(get("longest"),s.longestStreak+" "+(s.longestStreak===1?"day":"days"));
  setText(get("days"),String(s.totalParticipationDays));
  setText(get("today"),s.today.touched?"Today: "+names(s.today.productIds,productNames):"No activity recorded today.");
  setText(get("products"),"Participating products: "+names(s.productIds,productNames));
  setText(get("pillars"),"Participating pillars: "+names(s.pillarIds,pillarNames));
  const key=s.lastSevenDays.map(d=>d.date+":"+d.touched).join("|");
  if(key!==lastWeek){
   lastWeek=key;
   week.replaceChildren(...s.lastSevenDays.map(d=>{
    const item=document.createElement("li"),label=document.createElement("span"),mark=document.createElement("span"),accessible=document.createElement("span");
    const date=new Date(dayMs(d.date));
    label.className="daily-touch__day";label.textContent=dayShort.format(date);label.setAttribute("aria-hidden","true");
    mark.className="daily-touch__mark"+(d.touched?" is-touched":"")+(d.date===s.today.date?" is-today":"");mark.textContent=d.touched?"✓":"·";mark.setAttribute("aria-hidden","true");
    accessible.className="daily-touch__sr";accessible.textContent=dayLong.format(date)+(d.date===s.today.date?", today":"")+(d.touched?": activity recorded":": no local activity recorded");
    item.append(label,mark,accessible);return item;
   }));
  }
 }
 async function refresh(){
  const token=++generation;clearTimeout(timer);
  try{
   const now=clock();
   // Re-read at the actual next ET midnight, including DST, and after a background return.
   timer=setTimeout(refresh,Math.max(1,Math.min(2147483647,nextMidnightET(now)-now)));
   const snapshot=await store.read({now});
   if(token===generation)render(snapshot);
  }catch{if(token===generation)render({status:"unavailable",summary:null});}
 }
 window.addEventListener("pageshow",refresh);window.addEventListener("focus",refresh);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
 refresh();
}
