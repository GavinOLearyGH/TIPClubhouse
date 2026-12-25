import test from "node:test";
import assert from "node:assert/strict";
import {activityKey,publishActivity,readActivity,clearActivity} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const id="tipdots",key="tipdots.match.v1",raw='{"saved":true}';
test("publish only for the currently stored source, never rewrite it",()=>{
 const s=storage();assert.equal(readActivity(s,id,key),null);assert.equal(publishActivity(s,id,key,raw,"Play 9"),false);
 s.setItem(key,raw);assert.equal(publishActivity(s,id,key,raw,"Play 9"),true);
 assert.deepEqual(readActivity(s,id,key),{productId:id,state:"resumable",label:"Play 9"});
 assert.equal(s.getItem(key),raw);clearActivity(s,id);assert.equal(s.getItem(key),raw);assert.equal(readActivity(s,id,key),null);
});
test("changed or deleted save and malformed or unsupported record fail closed",()=>{
 const s=storage();s.setItem(key,raw);publishActivity(s,id,key,raw,"Play 3");
 const record=s.getItem(activityKey(id));
 s.setItem(key,raw+" ");assert.equal(readActivity(s,id,key),null);s.removeItem(key);assert.equal(readActivity(s,id,key),null);
 s.setItem(key,raw);
 for(const v of ["bad","null",JSON.stringify({...JSON.parse(record),schemaVersion:2}),JSON.stringify({...JSON.parse(record),state:"complete"}),JSON.stringify({...JSON.parse(record),productId:"tipwars"})]){s.setItem(activityKey(id),v);assert.equal(readActivity(s,id,key),null);}
});
test("blocked storage never throws",()=>{const s={getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}};assert.equal(publishActivity(s,id,key,raw,"Play 6"),false);assert.equal(readActivity(s,id,key),null);clearActivity(s,id);});

import {readProductActivity,fingerprint} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";
test("independent game statuses, expiry, identity and allowlist",()=>{
 const s=storage(),now=1000,week="tipwars.v17.week.2026-12-14",daily="irish-par-three:2026-12-19";
 for(const [id,key,target] of [["tipdots","tipdots.match.v1","match"],["tipwars",week,"weekly-practice"],["tipdaily",daily,"three"]]){
  s.setItem(key,raw);assert.equal(publishActivity(s,id,key,raw,"Saved",{resumeId:target,expiresAt:2000}),true);
  assert.equal(readProductActivity(s,id,now).resumeId,target);
 }
 assert.equal(readProductActivity(s,"tipdaily",2000),null);assert.equal(readProductActivity(s,"tipwars",2000),null);
 s.setItem("unrelated",raw);publishActivity(s,"tipdaily","unrelated",raw,"Saved",{resumeId:"three",expiresAt:2000});assert.equal(readProductActivity(s,"tipdaily",now),null);
 const token="a".repeat(64),receipt=JSON.stringify({identityFingerprint:fingerprint(token),expiresAt:2000});
 s.setItem("tipwars.shared.identity.v1",token);s.setItem("tipwars.activity.official.v1",receipt);
 publishActivity(s,"tipwars","tipwars.activity.official.v1",receipt,"Weekly",{resumeId:"weekly-official",expiresAt:2000});
 assert.equal(readProductActivity(s,"tipwars",now).resumeId,"weekly-official");
 s.removeItem("tipwars.shared.identity.v1");assert.equal(readProductActivity(s,"tipwars",now),null);
});
test("legacy Dots metadata remains readable by the new consumer",()=>{
 const s=storage();s.setItem(key,raw);publishActivity(s,id,key,raw,"Play 3");assert.equal(readProductActivity(s,id).label,"Play 3");
});

test("TIPPuzzle exact ET window, schedule, binding and read-only consumer",()=>{
 for(const [day,level,start,end] of [["2026-12-24","easy","2026-12-24T05:00:00Z","2026-12-25T05:00:00Z"],["2027-03-14","championship","2027-03-14T05:00:00Z","2027-03-15T04:00:00Z"],["2027-11-07","medium","2027-11-07T04:00:00Z","2027-11-08T05:00:00Z"]]){
  const s=storage(),target="bb-daily-v1-"+day+"-"+level,source="tippuzzle.blueprint.daily.v1."+target,now=Date.parse(start),expiresAt=Date.parse(end);
  s.setItem(source,raw);assert.ok(publishActivity(s,"tippuzzle",source,raw,"Daily",{resumeId:target,expiresAt}));
  const status=s.getItem(activityKey("tippuzzle")),reader={getItem:s.getItem,setItem(){throw Error("read only")},removeItem(){throw Error("read only")}};
  assert.equal(readProductActivity(reader,"tippuzzle",now).resumeId,target);
  assert.equal(readProductActivity(reader,"tippuzzle",expiresAt-1).resumeId,target);
  assert.equal(readProductActivity(reader,"tippuzzle",expiresAt),null);
  assert.equal(readProductActivity(reader,"tippuzzle",now-1),null);
  for(const patch of [{expiresAt:expiresAt+1},{sourceKey:source+"x"},{resumeId:target+"x"},{state:"complete"},{schemaVersion:2}]){
   s.setItem(activityKey("tippuzzle"),JSON.stringify({...JSON.parse(status),...patch}));assert.equal(readProductActivity(reader,"tippuzzle",now),null);
  }
  s.setItem(activityKey("tippuzzle"),status);s.setItem(source,"changed");assert.equal(readProductActivity(reader,"tippuzzle",now),null);
  s.removeItem(source);assert.equal(readProductActivity(reader,"tippuzzle",now),null);
  assert.equal(s.getItem(activityKey("tippuzzle")),status);
 }
});
test("unsupported difficulty, missing metadata, invalid date and denied storage hide puzzle action",()=>{
 const now=Date.parse("2026-12-24T18:00:00Z"),expiresAt=Date.parse("2026-12-25T05:00:00Z");
 for(const target of ["bb-daily-v1-2026-12-24-championship","bb-daily-v1-2026-02-30-easy","bb-daily-v1-2026-12-25-easy","bb-daily-v1-2026-12-23-easy"]){
  const s=storage(),k="tippuzzle.blueprint.daily.v1."+target;s.setItem(k,raw);publishActivity(s,"tippuzzle",k,raw,"Saved",{resumeId:target,expiresAt});assert.equal(readProductActivity(s,"tippuzzle",now),null);
 }
 assert.equal(readProductActivity(storage(),"tippuzzle",now),null);assert.equal(readProductActivity({getItem(){throw Error("denied")}},"tippuzzle",now),null);
});
