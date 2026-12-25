import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const pin=JSON.parse(readFileSync("vendor/tipcore-0.4.0/PIN.json"));
const upstream=JSON.parse(readFileSync(".activity-test/TIPCore/dist/bundle-manifest.json"));
for(const key of ["tipCoreVersion","registryVersion","registrySchemaVersion","activityStatusVersion","designSystemVersion","courseContractVersion"])assert.equal(pin[key],upstream[key]);
for(const f of pin.files){
 const bytes=readFileSync(f.path),source=readFileSync(".activity-test/TIPCore/dist/"+f.sourcePath);
 assert.deepEqual(bytes,source,f.path);assert.equal(createHash("sha256").update(bytes).digest("hex"),upstream.sha256[f.sourcePath]);
}
console.log("All pinned files byte-identical to TIPCore 0.4.0 generated bundle");
