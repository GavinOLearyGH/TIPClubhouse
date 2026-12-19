import {chromium} from "playwright";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve,extname} from "node:path";
import {launchUrl} from "../config/clubhouse-registry.mjs";
import {activityKey} from "../vendor/tipcore-activity-1.0.0/status-v1.mjs";
import {createMatch,currentHole,advanceMatch,matchStatus,serializeMatch,COURSE_ID,SAVE_KEY} from "../.activity-test/TIPDots/match.mjs";
import {act,playComputerTurn} from "../.activity-test/TIPDots/engine.mjs";
const origin="https://gavinolearygh.github.io",club=origin+"/TIPClubhouse/",dots=launchUrl("tipdots"),root=resolve(".");
const key=activityKey("tipdots");
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
const mime={".html":"text/html",".mjs":"text/javascript",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon",".json":"application/json",".webmanifest":"application/manifest+json"};
await context.route(origin+"/**",async route=>{
 const path=new URL(route.request().url()).pathname;
 const [,app,...parts]=path.split("/");
 const dir=app==="TIPClubhouse"?root:app==="TIPDots"?resolve(root,".activity-test/TIPDots"):null;
 if(!dir)return route.abort();
 const rel=parts.join("/")||"index.html",file=resolve(dir,rel);
 if(!file.startsWith(dir+"/"))return route.abort();
 try{await route.fulfill({body:await readFile(file),contentType:mime[extname(file)]||"application/octet-stream"});}catch{await route.fulfill({status:404,body:"Not found"});}
});
const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
const pill=page.locator(".activity-row:has(.product-row[data-product=tipdots]) .resume-pill"),row=page.locator('.product-row[data-product="tipdots"]');
const goClub=async()=>{await page.goto(club);await row.waitFor();};
const goDots=async suffix=>{await page.goto(dots+(suffix||""));await page.locator("#page-heading").waitFor();};
const put=async raw=>page.evaluate(({k,raw})=>{if(raw===null)localStorage.removeItem(k);else localStorage.setItem(k,raw);},{k:SAVE_KEY,raw});
const read=()=>page.evaluate(k=>localStorage.getItem(k),SAVE_KEY);
try{
 await goClub();assert.equal(await pill.isVisible(),false);
 for(const spec of [{length:3},{length:6},{length:9,course:COURSE_ID},{length:9,ruleset:"classic"},{length:9}]){
  const m=createMatch({opening:0,seed:101,...spec});act(currentHole(m),{type:"draw",source:"stock"});
  const raw=serializeMatch(m);await put(raw);await goDots();assert.equal(await read(),raw);
  await page.locator("#resume-match").waitFor();assert.match(await page.locator("#resume-match").innerText(),/Resume Play/);
  await goClub();await pill.waitFor();assert.equal(await row.getAttribute("href"),dots);
  assert.equal(await pill.getAttribute("href"),dots+"?resume=1");
  assert.equal(await page.locator("a a").count(),0);const bounds=await pill.boundingBox();assert.ok(bounds.width>=48&&bounds.height>=48);
  await row.click({position:{x:15,y:25}});await page.locator("#resume-match").waitFor();assert.equal(await page.locator("body.playing").count(),0);
  await goClub();await pill.click();await page.locator("body.playing").waitFor();assert.equal(await read(),raw);assert.equal(new URL(page.url()).searchParams.has("resume"),false);
  assert.equal(await page.locator("#page-heading").innerText(),"Play "+m.length);
  await page.locator("#menu").click();await page.locator("#resume-match").waitFor();
  console.log("Resume preserved save format",JSON.parse(raw).version,"length",m.length);
 }
 await goClub();await pill.waitFor();
 for(const width of [320,375,390,560,1024]){
  await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const b=await pill.boundingBox();assert.ok(b.width>=48&&b.height>=48);
 }
 await page.setViewportSize({width:320,height:640});const zoom=await page.addStyleTag({content:"html{font-size:200%}"});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await zoom.evaluate(e=>e.remove());
 const second=await context.newPage();await second.goto(club);
 await second.evaluate(k=>localStorage.removeItem(k),SAVE_KEY);await pill.waitFor({state:"hidden"});
 await goDots("?resume=1");await page.locator('button[data-length="9"]').waitFor();assert.equal(await page.locator("body.playing").count(),0);assert.equal(await read(),null);
 await put("invalid-json");await goDots("?resume=1");await page.locator('button[data-length="9"]').waitFor();assert.equal(await page.locator("body.playing").count(),0);assert.equal(await read(),"invalid-json");
 const finished=createMatch({opening:0,seed:101,length:3});
 while(!matchStatus(finished).complete){while(currentHole(finished).phase!=="ended")playComputerTurn(currentHole(finished));if(!matchStatus(finished).complete)advanceMatch(finished,{seed:101+finished.holes.length});}
 const completedRaw=serializeMatch(finished);await put(completedRaw);await goDots("?resume=1");await page.locator("#resume-match").waitFor();assert.match(await page.locator("#resume-match").innerText(),/View last match/);assert.equal(await read(),completedRaw);assert.equal(await page.locator("body.playing").count(),0);
 await goClub();assert.equal(await pill.isVisible(),false);
 const active=serializeMatch(createMatch({opening:0,seed:101,length:6}));await put(active);await goDots();await page.locator("#resume-match").waitFor();
 await page.locator('[data-mode="quick"]').click();await page.locator("body.playing").waitFor();assert.equal(await read(),active);
 await goClub();await pill.waitFor();await second.evaluate(({k})=>localStorage.setItem(k,"broken"),{k:key});await pill.waitFor({state:"hidden"});
 assert.deepEqual(errors,[]);console.log("Activity browser integration passed");
}finally{await browser.close();}
