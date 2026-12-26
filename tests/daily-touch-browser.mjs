import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium,webkit} from "playwright";
import {publishActivity} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
import {DISMISS_KEY} from "../components/home-screen.mjs";
const url="http://127.0.0.1:8770/", now="2026-12-26T18:00:00.000Z";
const server=spawn("python3",["-m","http.server","8770","--bind","127.0.0.1"],{stdio:"ignore"});
const vendor="/vendor/tipcore-0.5.0/daily-touch/1.0.0/index.mjs";
try{
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 for(const [name,engine] of [["Chromium",chromium],["WebKit",webkit]]){
  const b=await engine.launch(),c=await b.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  try{
   await c.addInitScript(k=>localStorage.setItem(k,"1"),DISMISS_KEY);
   // WebKit's Playwright clock.install on a fresh page fails in this runner.
   // Use a controlled Date in WebKit and exercise background rollover; Chromium
   // also exercises the actual scheduled timer using Playwright's clock.
   if(name==="WebKit")await c.addInitScript(start=>{
    const NativeDate=Date;let offset=Date.parse(start)-NativeDate.now();
    class TestDate extends NativeDate {constructor(...args){super(...(args.length?args:[NativeDate.now()+offset]));}static now(){return NativeDate.now()+offset;}}
    window.Date=TestDate;window.setDailyTouchTestClock=value=>{offset=value-NativeDate.now();};
   },now);
   const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));if(name==="Chromium")await p.clock.install({time:new Date(now)});await p.goto(url);
   await p.locator("#daily-touch[data-state=available]").waitFor();
   const state=p.locator("#daily-touch-status");assert.match(await state.textContent(),/No local activity recorded today/);assert.equal(await p.locator("#daily-touch-current").innerText(),"0");assert.equal(await p.locator("#daily-touch-streak").isVisible(),true);assert.equal(await p.locator("#daily-touch-week li").count(),7);
   assert.equal(await p.locator(".daily-touch__mark,#daily-touch details,#daily-touch button").count(),0);
   assert.equal(await p.locator("#daily-touch-week .is-touched").count(),0);
   assert.equal(await p.locator("#daily-touch-week [aria-current=date]").count(),1);
   assert.equal(await p.locator("#daily-touch-week .is-today span[aria-hidden=true]").textContent(),"Sat");
   assert.equal(await p.locator("#daily-touch-week .is-today").evaluate(e=>getComputedStyle(e).borderTopStyle),"solid");
   assert.ok((await p.locator("#daily-touch").boundingBox()).height<=115,"compact height at 390px");
   assert.equal(await state.evaluate(e=>getComputedStyle(e).clipPath),"inset(50%)");
   await p.reload();await p.locator("#daily-touch[data-state=available]").waitFor();
   assert.equal(await p.evaluate(async path=>(await (await import(path)).createIndexedDBStore().read()).summary.totalActivities,vendor),0);
   // Test only: advertise a Resume using Activity Status, never a Daily Touch event.
   const fixture=new Map(),fakeStore={getItem:k=>fixture.get(k)??null,setItem:(k,v)=>fixture.set(k,String(v)),removeItem:k=>fixture.delete(k)};
   fakeStore.setItem("tipdots.match.v1",'{"fixture":"dots"}');
   publishActivity(fakeStore,"tipdots","tipdots.match.v1",fakeStore.getItem("tipdots.match.v1"),"Saved",{resumeId:"match"});
   await p.evaluate(records=>{for(const [k,v] of records)localStorage.setItem(k,v)},[...fixture]);
   await p.reload();await p.locator("#daily-touch[data-state=available]").waitFor();
   const normal=p.locator('.product-row[data-product="tipdots"]'),resume=p.locator('.resume-pill:visible');
   await resume.waitFor();const homeHref=await normal.getAttribute("href"),resumeHref=await resume.getAttribute("href");
   assert.equal(new URL(resumeHref).searchParams.get("resume"),"1");
   await c.route("https://gavinolearygh.github.io/TIPDots/**",route=>route.fulfill({contentType:"text/html",body:"<title>Test product destination</title>"}));
   for(const [selector,target] of [[normal,homeHref],[resume,resumeHref]]){
    await Promise.all([p.waitForURL(target),selector.click()]);
    await p.goto(url);await p.locator("#daily-touch[data-state=available]").waitFor();
    assert.equal(await p.evaluate(async path=>(await (await import(path)).createIndexedDBStore().read()).summary.totalActivities,vendor),0);
   }
   const q=await c.newPage();if(name==="Chromium")await q.clock.install({time:new Date(now)});await q.goto(url);
   const seed=async page=>page.evaluate(async path=>{
    const {createEvent,createIndexedDBStore}=await import(path),store=createIndexedDBStore();
    const entries=[["tippuzzle","daily-puzzle-completed","fixture-1","2026-12-25T18:00:00.000Z"],["tipdots","hole-completed","fixture-2","2026-12-26T15:00:00.000Z"],["tip7","guided-session-completed","fixture-3","2026-12-26T16:00:00.000Z"]];
    return Promise.all(entries.map(async ([productId,activityType,completionKey,completedAt])=>store.record(await createEvent({productId,activityType,completionKey,completedAt}))));
   },vendor);
   const outcomes=(await Promise.all([seed(p),seed(q)])).flat();assert.equal(outcomes.filter(x=>x.status==="recorded").length,3);assert.equal(outcomes.filter(x=>x.status==="duplicate").length,3);
   await q.close();await p.evaluate(()=>window.dispatchEvent(new Event("pageshow")));await p.waitForFunction(()=>document.getElementById("daily-touch-current").textContent==="2");
   assert.match(await state.textContent(),/touched golf today/);assert.equal(await p.locator("#daily-touch-week .is-touched").count(),2);
   assert.deepEqual(await p.locator("#daily-touch-week .is-touched span[aria-hidden=true]").allTextContents(),["Fri","Sat"]);
   assert.match(await p.locator("#daily-touch-week .is-today .daily-touch__sr").textContent(),/today: activity recorded/);
   assert.equal(await p.locator("#daily-touch-week .is-today").evaluate(e=>getComputedStyle(e).color),"rgb(255, 255, 255)");
   const snapshot=await p.evaluate(async path=>(await (await import(path)).createIndexedDBStore().read()).summary,vendor);
   assert.equal(snapshot.totalActivities,3);assert.equal(snapshot.longestStreak,2);assert.deepEqual(snapshot.today.productIds,["tipdots","tip7"]);assert.equal(snapshot.pillarIds.length,2);
   await p.reload();await p.locator("#daily-touch[data-state=available]").waitFor();assert.equal(await p.locator("#daily-touch-current").innerText(),"2");
   await normal.focus();await p.evaluate(()=>window.dispatchEvent(new Event("focus")));await p.waitForFunction(()=>document.activeElement?.dataset.product==="tipdots");
   // Separate browser context simulates a separate installed-app storage partition; not a physical device test.
   const installed=await b.newContext({viewport:{width:390,height:844}});await installed.addInitScript(()=>Object.defineProperty(navigator,"standalone",{get:()=>true}));const ip=await installed.newPage();await ip.goto(url);await ip.locator("#daily-touch[data-state=available]").waitFor();
   assert.equal(await ip.locator("#install-card").isVisible(),false);assert.equal(await ip.locator("#daily-touch-current").innerText(),"0");assert.equal(await ip.locator(".daily-touch__day.is-touched").count(),0);assert.equal(await p.locator("#daily-touch-current").textContent(),"2");await installed.close();
   for(const width of [320,390,1024]){await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
   await p.setViewportSize({width:320,height:844});await p.addStyleTag({content:"html{font-size:200%}"});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   const remaining=await p.evaluate(async path=>(await import(path)).nextMidnightET(Date.now())-Date.now(),vendor);if(name==="Chromium")await p.clock.fastForward(remaining+1000);else await p.evaluate(ms=>{window.setDailyTouchTestClock(Date.now()+ms+1000);window.dispatchEvent(new Event("pageshow"));},remaining);
   await p.waitForFunction(()=>document.getElementById("daily-touch-status").textContent==="No local activity recorded today. 2 day streak.");
   assert.equal(await p.locator("#daily-touch-current").innerText(),"2");assert.equal(await p.locator("#daily-touch-week .is-today span[aria-hidden=true]").textContent(),"Sun");assert.equal(await p.locator("#daily-touch-week .is-today.is-touched").count(),0);
   await p.evaluate(async path=>{const {DATABASE_NAME,EVENT_STORE}=await import(path);await new Promise((resolve,reject)=>{const r=indexedDB.open(DATABASE_NAME);r.onerror=()=>reject(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction(EVENT_STORE,"readwrite");t.objectStore(EVENT_STORE).put({eventId:"bad"});t.oncomplete=()=>{d.close();resolve()};t.onerror=()=>reject(t.error);};});window.dispatchEvent(new Event("pageshow"));},vendor);
   await p.locator("#daily-touch[data-state=partial]").waitFor();assert.equal(await p.locator("#daily-touch-streak").isVisible(),false);assert.equal(await p.locator("#daily-touch-week").isVisible(),false);assert.equal(await state.innerText(),"Local activity history is incomplete.");assert.deepEqual(errors,[]);
   const denied=await b.newContext();await denied.addInitScript(k=>{localStorage.setItem(k,"1");Object.defineProperty(window,"indexedDB",{get(){throw Error("denied")}})},DISMISS_KEY);const dp=await denied.newPage();await dp.goto(url);await dp.locator("#daily-touch[data-state=unavailable]").waitFor();assert.equal(await dp.locator("#daily-touch-streak").isVisible(),false);assert.equal(await dp.locator("#daily-touch-status").innerText(),"Local activity history is unavailable right now.");await denied.close();
   console.log(name,"compact weekday labels, zero/real streaks, isolated storage, concurrent pilots, launch/Resume, refresh, ET midnight, partial/unavailable and mobile reflow passed");
  }finally{await c.close();await b.close();}
 }
}finally{server.kill();}
