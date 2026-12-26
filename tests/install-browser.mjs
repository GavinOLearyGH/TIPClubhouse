import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium,webkit,devices} from "playwright";
import {DISMISS_KEY} from "../components/home-screen.mjs";
import {publishActivity} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
const url="http://127.0.0.1:8769/";
const server=spawn("python3",["-m","http.server","8769","--bind","127.0.0.1"],{stdio:"ignore"});
const fixture=new Map(),store={getItem:k=>fixture.get(k)??null,setItem:(k,v)=>fixture.set(k,String(v)),removeItem:k=>fixture.delete(k)};
store.setItem("tipdots.match.v1",'{"fixture":"dots"}');publishActivity(store,"tipdots","tipdots.match.v1",store.getItem("tipdots.match.v1"),"Saved",{resumeId:"match"});
const load=async p=>{await p.goto(url);await p.locator(".product-row").last().waitFor();};
try{
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 for(const [name,engine] of [["Chromium",chromium],["WebKit",webkit]]){
  const b=await engine.launch({headless:true});
  try{
   const profiles=[
    ["iPhone",{...devices["iPhone 13"],viewport:{width:390,height:844}},"Safari"],
    ["Android",{...devices["Pixel 7"],viewport:{width:360,height:800}},"Chrome"],
    ["desktop",{viewport:{width:1024,height:768}},"browser"]
   ];
   for(const [label,opts,word] of profiles){
    const c=await b.newContext({...opts,reducedMotion:"reduce"});
    await c.addInitScript(()=>window.addEventListener("beforeinstallprompt",e=>{if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation();}}));
    try{
     const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await load(p);
     const card=p.locator("#install-card"),dialog=p.locator("#install-dialog"),action=p.locator("#install-action"),dismiss=p.locator("#install-dismiss"),help=p.locator("#install-help");
     assert.ok(await card.isVisible());assert.equal(await dialog.isVisible(),false);
     assert.equal(await card.evaluate(e=>e.previousElementSibling.className),"welcome");
     assert.equal(await card.evaluate(e=>e.nextElementSibling.id),"daily-touch");assert.equal(await p.locator("#daily-touch").isVisible(),false);assert.equal(await p.locator("#daily-touch").evaluate(e=>e.nextElementSibling.id),"products");
     for(const control of [action,dismiss,help]){const box=await control.boundingBox();assert.ok(box.width>=48&&box.height>=48);}
     await action.click();await dialog.waitFor();assert.match(await p.locator("#install-steps").innerText(),new RegExp(word,"i"));
     await p.locator("#install-done").click();await dialog.waitFor({state:"hidden"});await p.waitForFunction(()=>document.activeElement?.id==="install-action");
     await action.click();await dialog.waitFor();await p.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});
     await p.evaluate(records=>{for(const [k,v] of records)localStorage.setItem(k,v)},[...fixture]);await p.reload();await p.locator(".resume-pill:visible").waitFor();
     await dismiss.click();await card.waitFor({state:"hidden"});await p.locator("#daily-touch").waitFor();assert.equal(await p.evaluate(k=>localStorage.getItem(k),DISMISS_KEY),"1");
     assert.deepEqual(await p.evaluate(keys=>keys.map(k=>[k,localStorage.getItem(k)]),[...fixture.keys()]),[...fixture]);
     await p.reload();await p.locator(".product-row").last().waitFor();assert.equal(await card.isVisible(),false);assert.equal(await p.locator(".resume-pill:visible").count(),1);
     await help.click();await dialog.waitFor();await p.locator("#install-close").click();await dialog.waitFor({state:"hidden"});await p.waitForFunction(()=>document.activeElement?.id==="install-help");
     await p.setViewportSize({width:320,height:568});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
     await p.evaluate(k=>localStorage.removeItem(k),DISMISS_KEY);await p.reload();await card.waitFor();
     await p.addStyleTag({content:"html{font-size:200%}"});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
     await action.click();await dialog.waitFor();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
     await p.locator("#install-close").click();assert.deepEqual(errors,[]);
     console.log(name,label,"manual guide, dismissal, keyboard, targets, reflow and unchanged Resume passed");
    }finally{await c.close();}
   }
   const standalone=await b.newContext();await standalone.addInitScript(()=>Object.defineProperty(navigator,"standalone",{configurable:true,value:true}));const sp=await standalone.newPage();await load(sp);assert.equal(await sp.locator("#install-card").isVisible(),false);assert.equal(await sp.locator("#install-help").isVisible(),false);await standalone.close();
   const c=await b.newContext();const p=await c.newPage();await load(p);
   const offer=async outcome=>p.evaluate(outcome=>{window.promptCalls=0;const e=new Event("beforeinstallprompt",{cancelable:true});Object.defineProperties(e,{prompt:{value:async()=>{window.promptCalls++;}},userChoice:{value:Promise.resolve({outcome})}});window.dispatchEvent(e);return e.defaultPrevented},outcome);
   assert.equal(await offer("dismissed"),true);await p.locator("#install-action").click();await p.waitForFunction(()=>window.promptCalls===1);assert.equal(await p.locator("#install-dialog").isVisible(),false);assert.ok(await p.locator("#install-card").isVisible());
   assert.equal(await offer("accepted"),true);await p.locator("#install-action").click();await p.locator("#install-card").waitFor({state:"hidden"});assert.ok(await p.locator("#install-help").isVisible());await p.evaluate(()=>window.dispatchEvent(new Event("appinstalled")));assert.equal(await p.locator("#install-help").isVisible(),false);await c.close();
   const denied=await b.newContext();await denied.addInitScript(()=>Object.defineProperty(window,"localStorage",{configurable:true,get(){throw Error("denied");}}));const dp=await denied.newPage();await load(dp);await dp.locator("#install-dismiss").click();assert.equal(await dp.locator("#install-card").isVisible(),false);assert.equal(await dp.locator(".product-row").count(),9);await denied.close();
   console.log(name,"native prompt test double, standalone and denied storage passed");
  }finally{await b.close();}
 }
}finally{server.kill();}
