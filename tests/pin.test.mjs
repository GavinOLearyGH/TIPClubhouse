import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const root=new URL("../",import.meta.url),pin=JSON.parse(readFileSync(new URL("vendor/tipcore-0.4.0/PIN.json",root)));
test("exact local 0.4.0 slices match recorded pin hashes",()=>{
 assert.equal(pin.sourceCommit,"9585a2d2288be939eb9cf908695692afd55deae7");assert.equal(pin.registryVersion,"2.0.0");assert.equal(pin.activityStatusVersion,"1.2.0");assert.equal(pin.registrySchemaVersion,"2.0.0");assert.equal(pin.courseContractVersion,"1.0.0");assert.equal(pin.designSystemVersion,"1.1.0");
 for(const file of pin.files)assert.equal(createHash("sha256").update(readFileSync(new URL(file.path,root))).digest("hex"),file.sha256,file.path);
});
