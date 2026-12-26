import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
const pin=JSON.parse(readFileSync("vendor/tipcore-0.5.0/PIN.json"));
const upstream=process.argv[2];
assert.ok(upstream,"Supply the pinned TIPCore checkout");
for(const f of pin.files)assert.deepEqual(readFileSync(f.path),readFileSync(resolve(upstream,f.upstreamPath)),f.path);
console.log("All Daily Touch and generated registry files match pinned TIPCore byte-for-byte");
