import test from "node:test";
import assert from "node:assert/strict";
import {createEvent,createMemoryStore,nextMidnightET,participationDate,createIndexedDBStore} from "../vendor/tipcore-0.5.0/daily-touch/1.0.0/index.mjs";
import {dailyTouchView} from "../components/daily-touch.mjs";
const now=Date.parse("2026-12-26T18:00:00.000Z");
const event=(productId,activityType,completionKey,completedAt)=>createEvent({productId,activityType,completionKey,completedAt},{now});
test("empty, unavailable and partial are distinct; no false statistics",async()=>{
 const empty=dailyTouchView(await createMemoryStore().read({now}));
 assert.equal(empty.message,"No local activity recorded today. 0 day streak.");assert.equal(empty.summary.currentStreak,0);assert.equal(empty.summary.totalParticipationDays,0);
 assert.equal(empty.summary.lastSevenDays.length,7);
 const bad=dailyTouchView(await createMemoryStore([{eventId:"bad"}]).read({now}));assert.equal(bad.status,"partial");assert.equal(bad.summary,null);
 const denied=dailyTouchView(await createIndexedDBStore({getIndexedDB(){throw Error("denied")}}).read({now}));
 assert.equal(denied.status,"unavailable");assert.equal(denied.summary,null);
});
test("pilot completions deduplicate, merge products and preserve streak through ET midnight",async()=>{
 const s=createMemoryStore();
 const e1=await event("tippuzzle","daily-puzzle-completed","fixture-1","2026-12-25T18:00:00.000Z");
 const e2=await event("tipdots","hole-completed","fixture-2","2026-12-26T15:00:00.000Z");
 const e3=await event("tip7","guided-session-completed","fixture-3","2026-12-26T16:00:00.000Z");
 for(const e of [e1,e2,e3])assert.equal((await s.record(e,{now})).status,"recorded");
 assert.equal((await s.record(e2,{now})).status,"duplicate");
 const a=dailyTouchView(await s.read({now}));assert.equal(a.summary.totalActivities,3);assert.equal(a.summary.currentStreak,2);assert.equal(a.summary.longestStreak,2);assert.equal(a.summary.totalParticipationDays,2);assert.equal(a.summary.today.touched,true);assert.deepEqual(a.summary.today.productIds,["tipdots","tip7"]);assert.equal(a.summary.pillarIds.length,2);
 const midnight=nextMidnightET(now);
 const b=dailyTouchView(await s.read({now:midnight}));assert.equal(b.summary.today.touched,false);assert.equal(b.summary.currentStreak,2);
 assert.equal((await s.read({now:nextMidnightET(midnight)})).summary.currentStreak,0);
 await assert.rejects(event("tipdots","app-opened","fixture-4","2026-12-26T16:00:00.000Z"));
});
test("DST and ET date boundaries",()=>{
 for(const [start,end] of [["2026-03-08T05:00:00.000Z","2026-03-09T04:00:00.000Z"],["2026-11-01T04:00:00.000Z","2026-11-02T05:00:00.000Z"]]){
  assert.equal(nextMidnightET(Date.parse(start)),Date.parse(end));
  assert.notEqual(participationDate(Date.parse(end)-1),participationDate(Date.parse(end)));
 }
});
