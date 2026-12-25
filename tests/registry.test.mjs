import test from "node:test";
import assert from "node:assert/strict";
import {clubhouseRegistry,clubhouseId,pillars,productsFor,launchUrl,websiteUrl,SHOW_COMMUNITY_SHORTCUTS} from "../config/clubhouse-registry.mjs";
import {registry} from "../vendor/tipcore-0.3.0/registry/products.generated.mjs";
import {validateRegistry,menuModel} from "../vendor/tipcore-0.3.0/registry/registry.mjs";
import {myTipCapabilities} from "../core/my-tip.mjs";
test("canonical eight products and three pillars, no mutation",()=>{
 assert.deepEqual(validateRegistry(clubhouseRegistry),[]);
 assert.deepEqual(pillars.map(p=>p.id),["games","studio","tipos"]);
 assert.deepEqual(pillars.flatMap(p=>productsFor(p.id).map(x=>x.id)),registry.menuProductIds);
 assert.equal(registry.products.some(p=>p.id===clubhouseId),false);
 assert.equal(menuModel(clubhouseRegistry,clubhouseId,"test").groups.flatMap(g=>g.products).length,8);
});
test("preview routes and public website",()=>{
 for(const id of [...registry.menuProductIds,"tgn","special-events"])assert.equal(launchUrl(id),registry.products.find(p=>p.id===id).previewUrl);
 assert.equal(websiteUrl,"https://www.theirishpar.com/");
});
test("community shortcuts remain hidden",()=>assert.equal(SHOW_COMMUNITY_SHORTCUTS,false));
test("my TIP is not activated",()=>assert.ok(Object.values(myTipCapabilities).every(v=>v===false)));

import {registry as previous} from "../vendor/tipcore-0.1.5/registry/products.generated.mjs";
import {registryForHost} from "../vendor/tipcore-0.3.0/registry/preview-routing.mjs";
import {readFileSync} from "node:fs";
test("authoritative registry 1.3.0 is additive, and generated module matches canonical JSON",()=>{
 assert.equal(registry.registryVersion,"1.3.0");
 assert.deepEqual(registry,JSON.parse(readFileSync(new URL("../vendor/tipcore-0.3.0/registry/products.json",import.meta.url))));
 assert.deepEqual(registry.products.filter(p=>p.id!=="tippuzzle"),previous.products);
 assert.deepEqual(registry.menuProductIds,["tipdaily","tipwars","tipdots","tippuzzle","tipstudio","tipcoach","tip7","tip9"]);
 assert.deepEqual(pillars.map(p=>productsFor(p.id).length),[4,1,3]);
 const p=registry.products.find(p=>p.id==="tippuzzle");
 assert.deepEqual([p.name,p.descriptor,p.theme,p.status,p.productionUrl,p.previewUrl],["TIPPuzzle","Golf Logic Puzzles","heritage","playable-preview",null,"https://gavinolearygh.github.io/TIPPuzzle/"]);
 assert.equal(registryForHost(registry,"gavinolearygh.github.io.example.com"),registry);
 assert.equal(registryForHost(registry,"gavinolearygh.github.io").products.find(p=>p.id==="tipdaily").productionUrl,null);
});
