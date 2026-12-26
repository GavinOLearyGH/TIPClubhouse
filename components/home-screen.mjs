// Installation is optional. No activity, save, identity or production state is read or written here.
export const DISMISS_KEY="tipclubhouse.install-dismissed.v1";
export function deviceFamily({userAgent="",platform="",maxTouchPoints=0}={}){
 if(/iPhone|iPad|iPod/i.test(userAgent)||(platform==="MacIntel"&&maxTouchPoints>1))return "ios";
 return /Android/i.test(userAgent)?"android":"desktop";
}
export function installationSteps(device){
 if(device==="ios")return ["Open TIPClubhouse in Safari.","Open Share (or the browser menu), then choose Add to Home Screen.","Confirm the name and tap Add."];
 if(device==="android")return ["Open TIPClubhouse in Chrome or your preferred browser.","Open the browser menu and choose Add to Home screen or Install app, if available.","Follow the on-screen prompts."];
 return ["Open your browser’s menu and look for Install app or an install icon in the address bar.","Follow the prompts if installation is available. Otherwise, bookmark TIPClubhouse for quick access."];
}
export function readDismissal(storage){try{return storage.getItem(DISMISS_KEY)==="1";}catch{return false;}}
export function writeDismissal(storage){try{storage.setItem(DISMISS_KEY,"1");return true;}catch{return false;}}
export function isInstalled(standaloneMedia,legacyStandalone){return standaloneMedia===true||legacyStandalone===true;}
export function mountHomeScreen(){
 const card=document.getElementById("install-card"),action=document.getElementById("install-action"),dismiss=document.getElementById("install-dismiss"),help=document.getElementById("install-help"),dialog=document.getElementById("install-dialog"),steps=document.getElementById("install-steps");
 const media=window.matchMedia("(display-mode: standalone)");
 let dismissed=false,sessionInstalled=false,promptAccepted=false,promptEvent=null,prompting=false,opener=null;
 function read(){try{return readDismissal(window.localStorage);}catch{return false;}}
 function installed(){return sessionInstalled||isInstalled(media.matches,navigator.standalone);}
 function refresh(){
  dismissed=dismissed||read();
  const hide=installed();
  card.hidden=hide||dismissed||promptAccepted;help.hidden=hide;
 }
 function returnFocus(){if(opener&&!opener.hidden&&!opener.closest("[hidden]"))opener.focus({preventScroll:true});opener=null;}
 function openHelp(trigger){
  opener=trigger;
  steps.replaceChildren(...installationSteps(deviceFamily(navigator)).map(copy=>{const li=document.createElement("li");li.textContent=copy;return li;}));
  if(!dialog.open)dialog.showModal();
 }
 window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();promptEvent=e;
 });
 window.addEventListener("appinstalled",()=>{
  sessionInstalled=true;promptEvent=null;
  if(dialog.open)dialog.close();
  refresh();
 });
 action.addEventListener("click",async()=>{
  if(prompting)return;
  const event=promptEvent;
  if(!event){openHelp(action);return;}
  prompting=true;promptEvent=null;
  try{
   await event.prompt();
   const choice=await event.userChoice;
   if(choice?.outcome==="accepted"){promptAccepted=true;refresh();document.querySelector(".product-row")?.focus({preventScroll:true});}
  }catch{if(!installed())openHelp(action);}
  finally{prompting=false;}
 });
 dismiss.addEventListener("click",()=>{
  dismissed=true;
  try{writeDismissal(window.localStorage);}catch{}
  refresh();
  document.querySelector(".product-row")?.focus({preventScroll:true});
 });
 help.addEventListener("click",()=>openHelp(help));
 for(const id of ["install-close","install-done"])document.getElementById(id).addEventListener("click",()=>dialog.close());
 dialog.addEventListener("close",returnFocus);
 window.addEventListener("storage",e=>{if(e.key===DISMISS_KEY||e.key===null)refresh();});
 window.addEventListener("pageshow",refresh);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
 media.addEventListener?.("change",refresh);
 refresh();
}
