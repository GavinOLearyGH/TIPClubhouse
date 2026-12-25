import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve,extname} from "node:path";
import {chromium,webkit} from "playwright";
import {launchUrl} from "../config/clubhouse-registry.mjs";
import {validateInventory} from "../.activity-test/TIPPuzzle/daily/inventory.mjs";
import {PUZZLES} from "../.activity-test/TIPPuzzle/engine/fixtures.mjs";
import {validate} from "../.activity-test/TIPPuzzle/engine/blueprint.mjs";
import {progressKey} from "../.activity-test/TIPPuzzle/daily/progress.mjs";
const inv=validateInventory(JSON.parse(await readFile(".activity-test/TIPPuzzle/data/daily-inventory.v1.json","utf8")),{exclude:PUZZLES});
assert.equal(inv.byId.size,270);
const day="2026-12-24",now=Date.parse(day+"T18:00:00Z"),midnight=Date.parse("2026-12-25T05:00:00Z");
const [easy,medium,hard]=inv.byDate.get(day),origin="https://gavinolearygh.github.io",club=origin+"/TIPClubhouse/",puzzle=launchUrl("tippuzzle"),root=resolve(".");
const statusKey="tipcore.activity.v1.tippuzzle";
const mime={".html":"text/html",".mjs":"text/javascript",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon",".json":"application/json",".webmanifest":"application/manifest+json"};
for(const [name,engine] of [["Chromium",chromium],["WebKit",webkit]]){
 const b=await engine.launch({headless:true});
 try{
  for(const width of [390,1024]){
   const c=await b.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390,reducedMotion:"reduce",serviceWorkers:"block"});
   try{
    await c.route("**/*",async route=>{
     const u=new URL(route.request().url());if(u.origin!==origin||route.request().method()!=="GET")return route.abort();
     const [,app,...parts]=u.pathname.split("/"),dir=app==="TIPClubhouse"?root:app==="TIPPuzzle"?resolve(root,".activity-test/TIPPuzzle"):null;
     if(!dir)return route.abort();const rel=parts.join("/")||"index.html",file=resolve(dir,rel.endsWith("/")?rel+"index.html":rel);
     if(!file.startsWith(dir+"/"))return route.abort();
     try{return route.fulfill({body:await readFile(file),contentType:mime[extname(file)]||"application/octet-stream"});}catch{return route.fulfill({status:404,body:"Not found"});}
    });
    const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.clock.install({time:new Date(now)});
    const row=p.locator('.product-row[data-product="tippuzzle"]'),pill=p.locator('.activity-row:has(.product-row[data-product="tippuzzle"]) .resume-pill');
    const goClub=async()=>{await p.goto(club);await row.waitFor();};
    const home=async(url=puzzle)=>{await p.goto(url);await p.locator("#daily-levels").waitFor();};
    const put=(k,v)=>p.evaluate(({k,v})=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),{k,v});
    const raw=k=>p.evaluate(k=>localStorage.getItem(k),k);
    const open=async x=>{await p.locator('[data-id="'+x.id+'"]').click();await p.locator("#play").waitFor();};
    const start=async x=>{await open(x);await p.locator(".cell.available").first().click();assert.ok(await raw(progressKey(x)));await p.locator("#play-back").click();await p.locator("#daily-levels").waitFor();};
    const hidden=async()=>{await pill.waitFor({state:"hidden"});assert.equal(await pill.getAttribute("href"),null);};
    const target=async x=>{await pill.waitFor();const link=new URL(await pill.getAttribute("href"));assert.equal(link.origin+link.pathname,puzzle);assert.equal(link.searchParams.get("resume"),"1");assert.equal(link.searchParams.get("activity"),x.id);assert.equal(link.searchParams.get("source"),progressKey(x));assert.match(await pill.getAttribute("aria-label"),/^Resume saved TIPPuzzle /);return link.href;};
    await goClub();await hidden();assert.equal(await row.getAttribute("href"),puzzle);assert.equal(await p.locator(".product-row").count(),8);
    await row.click();await p.locator("#daily-levels").waitFor();
    await open(easy);await p.locator("#play-back").click();await p.locator("#daily-levels").waitFor();await goClub();await hidden();
    await home();await start(easy);await start(medium);await start(hard);
    const easyRaw=await raw(progressKey(easy)),mediumRaw=await raw(progressKey(medium)),hardRaw=await raw(progressKey(hard));
    await goClub();await target(hard);assert.equal(await p.locator("a a").count(),0);
    for(const w of [320,375,390,560,1024]){
     await p.setViewportSize({width:w,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
     const box=await pill.boundingBox();assert.ok(box.height>=48&&box.width>=48);
    }
    await p.setViewportSize({width,height:844});
    await p.keyboard.press("Tab");await pill.focus();assert.equal(await pill.evaluate(e=>e===document.activeElement),true);
    assert.equal(await pill.evaluate(e=>getComputedStyle(e).outlineStyle),"solid");
    await p.keyboard.press("Enter");await p.locator("#play").waitFor();assert.equal(new URL(p.url()).hash,"#puzzle="+hard.id);assert.equal(await raw(progressKey(hard)),hardRaw);
    // Normal launch does not resume; reset the most recent and let the producer choose fallback.
    await p.locator("#reset").click();await p.locator("#play-back").click();await goClub();await target(medium);
    await row.click();await p.locator("#daily-levels").waitFor();assert.equal(await p.locator("#play").count(),0);
    // A real completed board submitted through the original product UI removes eligibility.
    const solved={version:1,id:medium.id,state:validate(medium).exact.first,complete:false,completedOn:null};
    await put(progressKey(medium),JSON.stringify(solved));await home();await open(medium);await p.locator("#check").click();
    assert.equal(JSON.parse(await raw(progressKey(medium))).complete,true);
    await goClub();await target(easy);assert.equal(await raw(progressKey(easy)),easyRaw);
    // Changed source invalidates the advertised status without writing to storage.
    const easyLink=await target(easy),record=await raw(statusKey);await put(progressKey(easy),"bad");
    await p.evaluate(()=>window.dispatchEvent(new Event("pageshow")));await hidden();assert.equal(await raw(statusKey),record);
    await p.goto(easyLink);await p.locator("#daily-levels").waitFor();assert.equal(await raw(progressKey(easy)),"bad");
    await goClub();await hidden();
    await home();await p.locator('a[href="#practice"]').click();await p.locator("[data-id]").first().click();await p.locator(".cell.available").first().click();await goClub();await hidden();
    // Start fresh and verify midnight timer hides the pill without touching a save.
    await home();await start(easy);await goClub();const expiryLink=await target(easy),before=await raw(progressKey(easy));
    const t=await p.evaluate(()=>Date.now());await p.clock.fastForward(midnight-t+100);
    await hidden();assert.equal(await raw(progressKey(easy)),before);assert.equal(await raw(statusKey)!==null,true);
    await p.goto(expiryLink);await p.locator("#daily-levels").waitFor();assert.equal(await p.locator("#play").count(),0);assert.equal(await raw(progressKey(easy)),before);
    await goClub();await hidden();
    assert.equal(await raw(progressKey(hard))===hardRaw,false);assert.notEqual(await raw(progressKey(medium)),mediumRaw);
    assert.deepEqual(errors,[]);console.log(name,width,"TIPPuzzle direct resume, normal launch, recency, completion, reset, practice exclusion, midnight expiry and keyboard passed");
   }finally{await c.close();}
  }
 }finally{await b.close();}
}
