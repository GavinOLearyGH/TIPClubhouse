import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {registry as oldRegistry} from "../vendor/tipcore-0.4.0/registry/products.generated.mjs";
import {registry as newRegistry} from "../vendor/tipcore-0.5.0/registry/products.generated.mjs";
const root=new URL("../",import.meta.url),pin=JSON.parse(readFileSync(new URL("vendor/tipcore-0.5.0/PIN.json",root)));
test("Daily Touch pin matches local bytes and does not change the active registry",()=>{
 assert.equal(pin.sourceCommit,"48ca31adf43dab821e95dca7d4bcdb4b513037df");assert.equal(pin.dailyTouchVersion,"1.0.0");assert.equal(pin.registryVersion,"2.0.0");
 for(const f of pin.files)assert.equal(createHash("sha256").update(readFileSync(new URL(f.path,root))).digest("hex"),f.sha256,f.path);
 assert.deepEqual(oldRegistry,newRegistry);
});

import {registry as expandedRegistry} from "../vendor/tipcore-0.6.0/registry/products.generated.mjs";
test("0.6.0 expanded runtime pin matches exact bytes and preserves Registry 2.0.0",()=>{
 const expanded=JSON.parse(readFileSync(new URL("vendor/tipcore-0.6.0/PIN.json",root)));
 assert.equal(expanded.sourceCommit,"90742ca6af1aefd2ae278f22c191b10de22aaaf1");assert.equal(expanded.dailyTouchVersion,"1.1.0");assert.equal(expanded.registryVersion,"2.0.0");assert.deepEqual(expanded.compatibleVersions,["1.0.0","1.1.0"]);
 for(const f of expanded.files)assert.equal(createHash("sha256").update(readFileSync(new URL(f.path,root))).digest("hex"),f.sha256,f.path);
 assert.deepEqual(newRegistry,expandedRegistry);
});

test("0.8.0 Arena reader and registry/header pin verified; previous bundles remain intact",()=>{
 const pin=JSON.parse(readFileSync(new URL("vendor/tipcore-0.8.0/PIN.json",root)));
 assert.equal(pin.sourceCommit,"17a830e6dd0a9a3bce247bb77b9e5fb48a65bc59");
 assert.equal(pin.dailyTouchVersion,"1.2.0");
 assert.equal(pin.registryVersion,"2.1.0");
 assert.equal(pin.activityStatusVersion,"1.2.0");
 assert.deepEqual(pin.compatibleVersions,["1.0.0","1.1.0","1.2.0"]);
 for(const f of pin.files)assert.equal(createHash("sha256").update(readFileSync(new URL(f.path,root))).digest("hex"),f.sha256,f.path);
});
