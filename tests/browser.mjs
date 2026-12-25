import {chromium} from "playwright";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {clubhouseRegistry,launchUrl,websiteUrl} from "../config/clubhouse-registry.mjs";
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch("http://127.0.0.1:8765/")).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true});
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1363,936],[390,600],[667,375]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8765/");await page.locator(".product-row").last().waitFor();
  assert.equal(await page.locator(".product-row").count(),8);
  assert.equal(await page.locator("#bottom-nav,[aria-label=\"Clubhouse sections\"],.bottom-nav").count(),0);
  assert.deepEqual(await page.locator(".product-row").evaluateAll(rows=>rows.map(r=>r.href)),clubhouseRegistry.menuProductIds.map(id=>id==="tipwars"?launchUrl(id)+"?home=1":launchUrl(id)));
  assert.equal(await page.locator("#website").getAttribute("href"),websiteUrl);
  assert.equal(await page.locator("main").evaluate(e=>getComputedStyle(e).paddingBottom),"24px");assert.equal(await page.locator(".community-card,#community").count(),0);
  const bounds=await page.locator(".tip-app-header__row").boundingBox();assert.equal(bounds.height,64);assert.ok(bounds.width<=560);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  for(const a of await page.locator(".product-row,.community-card,.website,.tip-app-header__menu").all()){const box=await a.boundingBox();assert.ok(box.width>=48&&box.height>=48);}
  await page.locator(".tip-app-header__menu").click();assert.equal(await page.locator(".tip-product-nav a").count(),8);assert.equal(await page.locator(".tip-product-nav a").filter({hasText:/TIP Golf News|Special Events/}).count(),0);
  await page.keyboard.press("Escape");assert.equal(await page.locator(".tip-app-header__menu").getAttribute("aria-expanded"),"false");
  assert.equal(await page.locator(".tip-app-header__menu").evaluate(e=>document.activeElement===e),true);
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(50);
  const footer=await page.locator("footer").boundingBox();assert.ok(footer.y>=0&&footer.y+footer.height<=height+1);
  await page.locator(".tip-app-header__identity").evaluate(e=>e.click());assert.equal(await page.evaluate(()=>window.scrollY),0);
  await page.addStyleTag({content:"html{font-size:200%}"});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);console.log(width+"x"+height+" passed");await page.close();
 }
}finally{await browser?.close();server.kill();}
