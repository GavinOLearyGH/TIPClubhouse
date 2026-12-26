import {chromium} from "playwright";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {clubhouseRegistry,launchUrl,websiteUrl} from "../config/clubhouse-registry.mjs";
import {publishActivity} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
const fixedNow=Date.parse("2026-12-24T18:00:00Z"),expiresAt=Date.parse("2026-12-25T05:00:00Z");
const fixture=new Map(),storage={getItem:k=>fixture.get(k)??null,setItem:(k,v)=>fixture.set(k,String(v)),removeItem:k=>fixture.delete(k)};
for(const [id,key,resumeId] of [
 ["tipdots","tipdots.match.v1","match"],["tipwars","tipwars.v05.save","classic"],
 ["tipdaily","irish-par-three:2026-12-24","three"],
 ["tippuzzle","tippuzzle.blueprint.daily.v1.bb-daily-v1-2026-12-24-easy","bb-daily-v1-2026-12-24-easy"],
 ["tiplinks","tiplinks.preview.fixture","practice"]
]){
 const raw=JSON.stringify({fixture:id});storage.setItem(key,raw);assert.ok(publishActivity(storage,id,key,raw,"Saved",{resumeId,expiresAt}));
}
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch("http://127.0.0.1:8765/")).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true});
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1363,936],[390,600],[667,375]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date(fixedNow));
  await page.goto("http://127.0.0.1:8765/");await page.locator(".product-row").last().waitFor();
  assert.equal(await page.locator(".product-row").count(),9);
  assert.deepEqual(await page.locator(".pillar h2").allTextContents(),["TIPGolf","TIPGames","TIPStudio","TIPTraining"]);
  assert.deepEqual(await page.locator(".section-head span").allTextContents(),["Play the Course","Play the Game","Build the Bag","Build the Player"]);
  assert.deepEqual(await page.locator(".product-row strong").allTextContents(),["TIPLinks","TIPDaily Springhaven","TIPWars","TIPDots","TIPPuzzle","TIPStudio","TIPCoach","TIP7","TIP9"]);
  assert.equal(await page.locator('.activity-row:has([data-product="tiplinks"])').count(),0);
  assert.equal(await page.locator("#bottom-nav,[aria-label=\"Clubhouse sections\"],.bottom-nav").count(),0);
  assert.deepEqual(await page.locator(".product-row").evaluateAll(rows=>rows.map(r=>r.href)),clubhouseRegistry.menuProductIds.map(launchUrl));
  assert.equal(await page.locator("#website").getAttribute("href"),websiteUrl);
  assert.equal(await page.locator("main").evaluate(e=>getComputedStyle(e).paddingBottom),"24px");assert.equal(await page.locator(".community-card,#community").count(),0);
  const bounds=await page.locator(".tip-app-header__row").boundingBox();assert.equal(bounds.height,64);assert.ok(bounds.width<=560);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  for(const a of await page.locator(".product-row,.community-card,.website,.tip-app-header__menu").all()){const box=await a.boundingBox();assert.ok(box.width>=48&&box.height>=48);}
  await page.locator(".tip-app-header__menu").click();assert.equal(await page.locator(".tip-product-nav a").count(),9);assert.equal(await page.locator(".tip-product-nav a").filter({hasText:/TIP Golf News|Special Events/}).count(),0);
  assert.deepEqual(await page.locator(".tip-product-nav h3").allTextContents(),["TIPGolf · Play the Course","TIPGames · Play the Game","TIPStudio · Build the Bag","TIPTraining · Build the Player"]);
  assert.deepEqual(await page.locator(".tip-product-nav a").evaluateAll(rows=>rows.map(r=>r.href)),clubhouseRegistry.menuProductIds.map(launchUrl));
  await page.keyboard.press("Escape");assert.equal(await page.locator(".tip-app-header__menu").getAttribute("aria-expanded"),"false");
  assert.equal(await page.locator(".tip-app-header__menu").evaluate(e=>document.activeElement===e),true);
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(50);
  const footer=await page.locator("footer").boundingBox();assert.ok(footer.y>=0&&footer.y+footer.height<=height+1);
  await page.locator(".tip-app-header__identity").evaluate(e=>e.click());assert.equal(await page.evaluate(()=>window.scrollY),0);
  await page.evaluate(records=>{for(const [k,v] of records)localStorage.setItem(k,v)},[...fixture]);
  await page.reload();await page.locator(".product-row").last().waitFor();
  assert.equal(await page.locator(".resume-pill:visible").count(),3);
  assert.equal(await page.locator('.activity-row:has([data-product="tiplinks"])').count(),0);
  assert.equal(await page.locator('.product-row[data-product="tipwars"]').count(),0);
  assert.equal(await page.locator('.activity-row:has([data-product="tipwars-arena"])').count(),0);
  assert.equal(await page.locator('.product-row[data-product="tipwars-arena"] small').textContent(),"The Range Arena");
  const daily=page.locator('.activity-row:has([data-product="tipdaily"])');
  const dailyPill=daily.locator(".resume-pill"), dailyCopy=daily.locator(".product-copy");
  assert.equal(await dailyPill.getAttribute("aria-label"),"Resume saved TIPDaily Springhaven Saved");
  assert.equal(await dailyPill.getAttribute("href"),launchUrl("tipdaily")+"?resume=1&activity=three&source=irish-par-three%3A2026-12-24");
  for(const wrapper of await page.locator(".activity-row.has-activity").all()){
   const pill=await wrapper.locator(".resume-pill").boundingBox(),copy=await wrapper.locator(".product-copy").boundingBox();
   assert.ok(pill.width>=48&&pill.height>=48);
   assert.ok(copy.x+copy.width<=pill.x+1||copy.y+copy.height<=pill.y+1,"Copy and Resume must not overlap");
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(await page.evaluate(keys=>keys.map(k=>[k,localStorage.getItem(k)]),[...fixture.keys()]),[...fixture]);
  await dailyCopy.scrollIntoViewIfNeeded();
  await page.addStyleTag({content:"html{font-size:200%}"});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);console.log(width+"x"+height+" passed");await page.close();
 }
}finally{await browser?.close();server.kill();}
