import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
const upstream=process.argv[2];
assert.ok(upstream,"Supply the pinned TIPCore checkout");
const manifest=JSON.parse(readFileSync(resolve(upstream,"dist/bundle-manifest.json")));
assert.equal(manifest.tipCoreVersion,"0.6.0");assert.equal(manifest.dailyTouchVersion,"1.1.0");assert.equal(manifest.registryVersion,"2.0.0");
assert.deepEqual(manifest.dailyTouchCompatibleVersions,["1.0.0","1.1.0"]);
for(const version of ["0.5.0","0.6.0"]){
 const pin=JSON.parse(readFileSync(`vendor/tipcore-${version}/PIN.json`));
 for(const f of pin.files){
  assert.deepEqual(readFileSync(f.path),readFileSync(resolve(upstream,f.upstreamPath)),f.path);
  assert.equal(manifest.sha256[f.upstreamPath],f.sha256,f.path);
 }
}
console.log("Legacy and expanded Daily Touch slices match pinned TIPCore and dist bundle hashes byte-for-byte");
