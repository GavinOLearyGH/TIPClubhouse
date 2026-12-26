import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve,extname} from "node:path";
import {chromium,webkit} from "playwright";
import {launchUrl} from "../config/clubhouse-registry.mjs";
import {createMatch,serializeMatch} from "../.activity-test/TIPDots/match.mjs";
import {newCampaign} from "../.activity-test/TIPWars/src/rules.js";
import {weeklyDefinition,createWeeklyRun} from "../.activity-test/TIPWars/src/weekly.js";
import {newCompetition,dayKey} from "../.activity-test/TIPOS_V3.0/daily-challenge/course/releases/0.3.0-8fab16d21f/core/competition.mjs";
const now=Date.now(),week=weeklyDefinition(now),day=dayKey(new Date(now)),build="0.3.0-8fab16d21f";
const club="https://gavinolearygh.github.io/TIPClubhouse/",origin=new URL(club).origin,root=resolve(".");
const dots=launchUrl("tipdots"),wars=launchUrl("tipwars-arena"),daily=launchUrl("tipdaily");
const classicKey="tipwars.v05.save",dailyKey="irish-par-three:"+day,dotsKey="tipdots.match.v1";
const classicRaw=JSON.stringify(newCampaign("activity-regression","balanced"));
const practice=createWeeklyRun(week.week,"practice","practice-fixture",now);
const weekKey=(week.version==="0.17.0"?"tipwars.v17.week.":"tipwars.v11.week.")+week.week;
const practiceRaw=JSON.stringify({week:week.week,practice,official:null,practiceBest:null});
const dailyRaw=JSON.stringify(newCompetition(day,build,"a".repeat(32),"three"));
const dotsRaw=serializeMatch(createMatch({length:6,seed:101,opening:0}));
const official=createWeeklyRun(week.week,"official","official-fixture",now);
const mime={".html":"text/html",".mjs":"text/javascript",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".json":"application/json",".webmanifest":"application/manifest+json",".wasm":"application/wasm"};
for(const name of (process.env.BROWSER==="chromium"?["chromium"]:["chromium","webkit"])){
 const b=await (name==="chromium"?chromium:webkit).launch({headless:true,...(name==="chromium"?{args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}:{})});
 try{
  for(const width of [390,1024]){
   const c=await b.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390,reducedMotion:"reduce",serviceWorkers:"block"});
   let attempt={run:official,revision:0,name:"Fixture"},actions=[];
   await c.route("**/*",async route=>{
    const u=new URL(route.request().url()),method=route.request().method();
    if(u.hostname==="theirishpar.com"&&u.pathname==="/TIPWars/api/weekly"){
     const headers={"access-control-allow-origin":origin,"access-control-allow-headers":"content-type,authorization","access-control-allow-methods":"GET,POST,OPTIONS"};
     if(method==="OPTIONS")return route.fulfill({status:204,headers});
     if(method==="POST"){const data=route.request().postDataJSON();actions.push(data.action);assert.equal(data.action,"resume");}
     return route.fulfill({json:{current:week,definition:week,entries:[],attempt},headers});
    }
    if(u.origin!==origin||method!=="GET")return route.abort();
    const [,app,...parts]=u.pathname.split("/"),dir=app==="TIPClubhouse"?root:resolve(root,".activity-test",app);
    if(!["TIPClubhouse","TIPDots","TIPWars","TIPOS_V3.0"].includes(app))return route.abort();
    const rel=parts.join("/")||"index.html",file=resolve(dir,rel.endsWith("/")?rel+"index.html":rel);
    if(!file.startsWith(dir+"/"))return route.abort();
    try{return route.fulfill({body:await readFile(file),contentType:mime[extname(file)]||"application/octet-stream"});}catch{return route.fulfill({status:404,body:"Not found"});}
   });
   const p=await c.newPage(),row=id=>p.locator('.product-row[data-product="'+id+'"]'),pill=id=>p.locator('.activity-row:has(.product-row[data-product="'+id+'"]) .resume-pill');
   const goClub=async()=>{await p.goto(club);await row("tipdaily").waitFor();};
   const put=(k,v)=>p.evaluate(({k,v})=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),{k,v});
   const raw=k=>p.evaluate(k=>localStorage.getItem(k),k);
   await goClub();
   await put(dotsKey,dotsRaw);await put(classicKey,classicRaw);await put(dailyKey,dailyRaw);
   await p.goto(dots);await p.locator("#resume-match").waitFor();
   await p.goto(wars+"?home=1");await p.locator("#classic-entry").waitFor();
   // Desktop mode is the existing explicit alternative; native mobile on touch width.
   await p.goto(daily+(width===1024?"?layout=desktop":""));await p.locator(".daily-home").waitFor();
   await goClub();
   for(const id of ["tipdots","tipdaily"]){await pill(id).waitFor();const bounds=await pill(id).boundingBox();assert.ok(bounds.width>=48&&bounds.height>=48);}
   assert.equal(await p.locator("a a").count(),0);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.equal(await row("tipwars").count(),0);assert.equal(await pill("tipwars-arena").count(),0);
   await row("tipwars-arena").click({position:{x:12,y:18}});await p.locator("#arena-title").waitFor();assert.equal(p.url(),wars);
   await p.goto(wars+"?resume=1&activity=classic&source="+encodeURIComponent(classicKey)+"#compat");await p.locator("#advance").waitFor();assert.match(p.url(),/legacy\.html/);assert.equal(new URL(p.url()).hash,"#compat");assert.equal(await raw(classicKey),classicRaw);
   await goClub();await pill("tipdots").click();await p.locator("body.playing").waitFor();assert.equal(await raw(dotsKey),dotsRaw);
   await goClub();await pill("tipdaily").click();await p.waitForURL(/\/course\/releases\/.*\/course\/play\.html/);
   await p.waitForFunction(()=>!new URL(location.href).searchParams.has("tipresume"));
   // URL guard must load the stored current hole without creating or replacing a snapshot.
   assert.equal(await raw(dailyKey),dailyRaw);assert.equal(new URL(p.url()).searchParams.get("official"),day);
   await goClub();await put(dailyKey,null);await p.reload();await pill("tipdaily").waitFor({state:"hidden"});
   await p.goto(daily+"?resume=1&activity=three&source="+encodeURIComponent(dailyKey)+(width===1024?"&layout=desktop":""));
   await p.locator(".daily-home").waitFor();assert.equal(await raw(dailyKey),null);
   await goClub();await put(classicKey,null);await put(weekKey,practiceRaw);
   await p.goto(wars+"?home=1");await p.locator("#classic-entry").waitFor();
   await goClub();assert.equal(await pill("tipwars-arena").count(),0);await p.goto(wars+"?resume=1&activity=weekly-practice&source="+encodeURIComponent(weekKey));await p.locator("#advance").waitFor();assert.equal(await raw(weekKey),practiceRaw);
   await goClub();await put(weekKey,null);await put("tipwars.shared.identity.v1","a".repeat(64));
   await p.goto(wars+"?home=1");await p.locator("#weekly-entry").click();await p.locator("#weekly-official").waitFor();
   await p.locator("#weekly-official").click();await p.locator("#advance").waitFor();
   await goClub();assert.equal(await pill("tipwars-arena").count(),0);actions=[];
   await p.goto(wars+"?resume=1&activity=weekly-official&source=tipwars.activity.official.v1");await p.locator("#advance").waitFor();assert.deepEqual(actions,["resume"]);
   await goClub();attempt=null;actions=[];await p.goto(wars+"?resume=1&activity=weekly-official&source=tipwars.activity.official.v1");await p.locator("#classic-entry").waitFor();assert.deepEqual(actions,["resume"]);
   await goClub();assert.equal(await pill("tipwars-arena").count(),0);await pill("tipdots").waitFor();
   await c.close();console.log(name,width,"Arena normal launch, legacy direct links, exact saves, missing saves and read-only official resume passed");
  }
 }finally{await b.close();}
}
