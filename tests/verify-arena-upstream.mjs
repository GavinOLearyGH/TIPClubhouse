import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
const upstream=process.argv[2];assert.ok(upstream);
const manifest=JSON.parse(readFileSync(resolve(upstream,"dist/bundle-manifest.json")));
const pin=JSON.parse(readFileSync("vendor/tipcore-0.8.0/PIN.json"));
for(const key of ["tipCoreVersion","registryVersion","registrySchemaVersion","activityStatusVersion","designSystemVersion","dailyTouchVersion"])assert.equal(pin[key],manifest[key]);
assert.deepEqual(pin.compatibleVersions,manifest.dailyTouchCompatibleVersions);
for(const f of pin.files){
 const bytes=readFileSync(f.path);
 assert.deepEqual(bytes,readFileSync(resolve(upstream,"dist",f.upstreamPath)),f.path);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),manifest.sha256[f.upstreamPath]);
}
assert.deepEqual(readFileSync("vendor/tipcore-activity-1.2.0/status-v1.mjs"),readFileSync(resolve(upstream,"dist/activity/status-v1.mjs")));
console.log("TIPCore 0.8.0 reader, registry, menu and unchanged Activity Status verified byte-for-byte");
