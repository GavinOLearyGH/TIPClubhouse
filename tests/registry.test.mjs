import test from "node:test";
import assert from "node:assert/strict";
import {clubhouseRegistry,clubhouseId,pillars,productsFor,launchUrl,websiteUrl} from "../config/clubhouse-registry.mjs";
import {registry} from "../vendor/tipcore-0.1.3/registry/products.generated.mjs";
import {validateRegistry,menuModel} from "../vendor/tipcore-0.1.3/registry/registry.mjs";
import {activeSection} from "../core/navigation.mjs";
import {myTipCapabilities} from "../core/my-tip.mjs";
test("canonical seven products and three pillars, no mutation",()=>{
 assert.deepEqual(validateRegistry(clubhouseRegistry),[]);
 assert.deepEqual(pillars.map(p=>p.id),["games","studio","tipos"]);
 assert.deepEqual(pillars.flatMap(p=>productsFor(p.id).map(x=>x.id)),registry.menuProductIds);
 assert.equal(registry.products.some(p=>p.id===clubhouseId),false);
 assert.equal(menuModel(clubhouseRegistry,clubhouseId,"test").groups.flatMap(g=>g.products).length,7);
});
test("preview routes and public website",()=>{
 for(const id of [...registry.menuProductIds,"tgn","special-events"])assert.equal(launchUrl(id),registry.products.find(p=>p.id===id).previewUrl);
 assert.equal(websiteUrl,"https://www.theirishpar.com/");
});
test("one deterministic section",()=>{const pos=[0,220,490,620];assert.equal(activeSection(0,pos,750),"home");assert.equal(activeSection(260,pos,750),"games");assert.equal(activeSection(510,pos,750),"studio");assert.equal(activeSection(750,pos,750),"tipos");});
test("my TIP is not activated",()=>assert.ok(Object.values(myTipCapabilities).every(v=>v===false)));
