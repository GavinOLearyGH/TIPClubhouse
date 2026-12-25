import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const root=new URL("../",import.meta.url),pin=JSON.parse(readFileSync(new URL("vendor/tipcore-0.3.0/PIN.json",root)));
test("exact local 0.3.0 slices match recorded pin hashes",()=>{
 assert.equal(pin.sourceCommit,"ae7dce5bba0b1aac12b9ab16eb4e5755b048e647");assert.equal(pin.registryVersion,"1.3.0");assert.equal(pin.activityStatusVersion,"1.2.0");
 for(const file of pin.files)assert.equal(createHash("sha256").update(readFileSync(new URL(file.path,root))).digest("hex"),file.sha256,file.path);
});
