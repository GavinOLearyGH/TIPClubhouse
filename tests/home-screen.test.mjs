import test from "node:test";
import assert from "node:assert/strict";
import {DISMISS_KEY,deviceFamily,installationSteps,readDismissal,writeDismissal,isInstalled} from "../components/home-screen.mjs";
test("device instructions distinguish iOS, iPad desktop UA, Android and desktop",()=>{
 assert.equal(deviceFamily({userAgent:"Mozilla iPhone"}),"ios");
 assert.equal(deviceFamily({platform:"MacIntel",maxTouchPoints:5}),"ios");
 assert.equal(deviceFamily({platform:"MacIntel",maxTouchPoints:0}),"desktop");
 assert.equal(deviceFamily({userAgent:"Android"}),"android");
 assert.match(installationSteps("ios").join(" "),/Safari.*Share.*Add to Home Screen/);
 assert.match(installationSteps("android").join(" "),/Install app/);
 assert.match(installationSteps("desktop").join(" "),/bookmark/);
});
test("dismiss only Clubhouse preference; denied storage is safe",()=>{
 const m=new Map([["tipdots.match.v1","existing-save"]]),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 assert.equal(readDismissal(s),false);assert.equal(writeDismissal(s),true);assert.equal(readDismissal(s),true);
 assert.deepEqual([...m],[["tipdots.match.v1","existing-save"],[DISMISS_KEY,"1"]]);
 const denied={getItem(){throw Error("denied")},setItem(){throw Error("denied")}};
 assert.equal(readDismissal(denied),false);assert.equal(writeDismissal(denied),false);
});
test("standalone mode suppresses invitation without guessing from device type",()=>{
 assert.ok(isInstalled(true,false));assert.ok(isInstalled(false,true));
 assert.equal(isInstalled(false,false),false);assert.equal(isInstalled(false,undefined),false);
});
