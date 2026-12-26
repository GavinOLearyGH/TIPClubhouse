import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {clubhouseRegistry,clubhouseId,pillars,productsFor,launchUrl,websiteUrl,SHOW_COMMUNITY_SHORTCUTS,VERSION,productById} from "../config/clubhouse-registry.mjs";
import {registry} from "../vendor/tipcore-0.8.0/registry/products.generated.mjs";
import {registry as previous} from "../vendor/tipcore-0.3.0/registry/products.generated.mjs";
import {validateRegistry,menuModel} from "../vendor/tipcore-0.8.0/registry/registry.mjs";
import {registryForHost} from "../vendor/tipcore-0.8.0/registry/preview-routing.mjs";
import {ACTIVITY_PRODUCTS} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
import {myTipCapabilities} from "../core/my-tip.mjs";
import {icon} from "../components/icons.mjs";
const ids=["tiplinks","tipdaily","tipwars-arena","tipdots","tippuzzle","tipstudio","tipcoach","tip7","tip9"];
const labels=["TIPLinks","TIPDaily Springhaven","TIPWars","TIPDots","TIPPuzzle","TIPStudio","TIPCoach","TIP7","TIP9"];
test("canonical nine products and four pillars, no mutation",()=>{
 assert.equal(VERSION,"0.6.0");assert.deepEqual(validateRegistry(clubhouseRegistry),[]);
 assert.deepEqual(pillars.map(p=>[p.id,p.name,p.promise]),[["golf","TIPGolf","Play the Course"],["games","TIPGames","Play the Game"],["studio","TIPStudio","Build the Bag"],["tipos","TIPTraining","Build the Player"]]);
 assert.deepEqual(pillars.map(p=>productsFor(p.id).length),[2,3,1,3]);
 assert.deepEqual(pillars.flatMap(p=>productsFor(p.id).map(x=>x.id)),ids);
 assert.deepEqual(registry.menuProductIds,ids);
 assert.deepEqual(ids.map(id=>productById(id).name),labels);
 assert.equal(registry.products.some(p=>p.id===clubhouseId),false);
 assert.equal(productById(clubhouseId).pillar,null);
 const menu=menuModel(clubhouseRegistry,clubhouseId,"test").groups.flatMap(g=>g.products);
 assert.deepEqual(menu.map(p=>p.name),labels);
 assert.deepEqual(menu.map(p=>p.id),ids);
 assert.equal(menu.filter(p=>p.current).length,0);
 for(const id of ids){assert.ok(!icon(id).includes("undefined"),id);assert.match(icon(id),/aria-hidden="true"/);}
});
test("preview routes and public website; old product destinations exactly retained",()=>{
 for(const id of [...ids,"tgn","special-events"])assert.equal(launchUrl(id),registry.products.find(p=>p.id===id).previewUrl);
 for(const p of previous.products.filter(p=>p.id!=="tipwars")){
  const next=registry.products.find(x=>x.id===p.id);
  assert.deepEqual([next.productionUrl,next.previewUrl,next.status,next.theme,next.repository],[p.productionUrl,p.previewUrl,p.status,p.theme,p.repository],p.id);
 }
 assert.equal(launchUrl("tipdaily"),"https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/");
 assert.equal(launchUrl("tiplinks"),"https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/");
 assert.equal(websiteUrl,"https://www.theirishpar.com/");
});
test("community shortcuts remain hidden; infrastructure not promoted",()=>{
 assert.equal(SHOW_COMMUNITY_SHORTCUTS,false);
 for(const id of ["theirishpar","special-events","tgn","tipclubhouse","tipduel","mytip","tipdailyplatform","tiptraining","tipwars","tiptour"])assert.ok(!ids.includes(id)&&!registry.menuProductIds.includes(id));
});
test("my TIP is not activated",()=>assert.ok(Object.values(myTipCapabilities).every(v=>v===false)));
test("registry 2.1.0 generated module exactly matches canonical JSON and prior product identities",()=>{
 assert.equal(registry.registryVersion,"2.1.0");assert.equal(registry.schemaVersion,"2.0.0");
 assert.deepEqual(registry,JSON.parse(readFileSync(new URL("../vendor/tipcore-0.8.0/registry/products.json",import.meta.url))));
 for(const p of previous.products.filter(p=>p.id!=="tipwars")){
  const expected={...p};
  if(p.id==="tipdaily")Object.assign(expected,{name:"TIPDaily Springhaven",pillar:"golf",order:2});
  if(["tgn","special-events"].includes(p.id))expected.pillar=null;
  assert.deepEqual(registry.products.find(x=>x.id===p.id),expected);
 }
 assert.deepEqual(validateRegistry(previous),[]);
 assert.equal(registryForHost(registry,"gavinolearygh.github.io.example.com"),registry);
 assert.equal(registryForHost(registry,"gavinolearygh.github.io").products.find(p=>p.id==="tipdaily").productionUrl,null);
});
test("TIPLinks preview is not a Resume provider and is distinct from Springhaven",()=>{
 const p=registry.products.find(p=>p.id==="tiplinks");assert.deepEqual([p.pillar,p.type,p.theme,p.status,p.productionUrl],["golf","course","heritage","playable-preview",null]);
 assert.deepEqual(ACTIVITY_PRODUCTS,["tipdots","tipwars","tipdaily","tippuzzle"]);assert.ok(!ACTIVITY_PRODUCTS.includes("tiplinks"));assert.ok(!ACTIVITY_PRODUCTS.includes("tipwars-arena"));
});

import {registry as oldRegistry} from "../vendor/tipcore-0.4.0/registry/products.generated.mjs";
import {legacyCompatibilityDestination} from "../vendor/tipcore-0.8.0/registry/registry.mjs";
test("Arena replaces only campaign discovery; legacy direct compatibility is not a launcher",()=>{
 assert.deepEqual(registry.products.filter(p=>p.id!=="tipwars"&&p.id!=="tipwars-arena"),oldRegistry.products.filter(p=>p.id!=="tipwars"));
 assert.equal(launchUrl("tipwars"),null);
 assert.equal(launchUrl("tipwars-arena"),"https://gavinolearygh.github.io/TIPWars/");
 assert.equal(productById("tipwars-arena").descriptor,"The Range Arena");
 assert.equal(productById("tipwars-arena").theme,"competition");
 assert.equal(legacyCompatibilityDestination(productById("tipwars")),"https://gavinolearygh.github.io/TIPWars/legacy.html");
 assert.equal(registry.products.filter(p=>p.visible&&p.name==="TIPWars").length,1);
 assert.ok(!registry.menuProductIds.includes("tipwars")&&!registry.menuProductIds.includes("tiptour"));
});
