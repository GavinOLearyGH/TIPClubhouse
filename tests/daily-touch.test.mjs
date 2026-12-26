import test from "node:test";
import assert from "node:assert/strict";
import {createEvent,createMemoryStore,nextMidnightET,participationDate,createIndexedDBStore} from "../vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs";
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

import * as legacy from "../vendor/tipcore-0.5.0/daily-touch/1.0.0/index.mjs";
import * as expanded from "../vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs";
test("mixed wire versions on the unchanged database preserve pilot identity and count one touch per day",async()=>{
 assert.deepEqual([expanded.DATABASE_NAME,expanded.DATABASE_VERSION,expanded.EVENT_STORE],[legacy.DATABASE_NAME,legacy.DATABASE_VERSION,legacy.EVENT_STORE]);
 const entries=[["tippuzzle","daily-puzzle-completed"],["tipdots","hole-completed"],["tip7","guided-session-completed"],["tiplinks","hole-completed"],["tipdaily","daily-challenge-hole-completed"],["tipwars","campaign-day-completed"],["tipcoach","drill-completed"],["tipcoach","coaching-journal-entry"],["tip9","practice-session-completed"]];
 const oldEvents=[],all=[];
 for(const [i,[productId,activityType]] of entries.entries()){
  const facts={productId,activityType,completionKey:"compat-"+i,completedAt:"2026-12-26T15:00:00.000Z"};
  const next=await expanded.createEvent(facts,{now});
  if(i<3){const old=await legacy.createEvent(facts,{now});assert.deepEqual(next,old);oldEvents.push(old);assert.equal(next.contractVersion,"1.0.0");}
  else assert.equal(next.contractVersion,"1.1.0");
  all.push(next);
 }
 const earlier=await legacy.createEvent({productId:"tip7",activityType:"guided-session-completed",completionKey:"prior-day",completedAt:"2026-12-25T15:00:00.000Z"},{now});
 oldEvents.push(earlier);
 const original=await legacy.createMemoryStore(oldEvents).read({now});
 const newStore=expanded.createMemoryStore(oldEvents);
 const before=await newStore.read({now});
 assert.deepEqual({...before.summary,contractVersion:"1.0.0"},original.summary);
 for(const e of all)assert.equal((await newStore.record(e,{now})).status,oldEvents.includes(e)?"duplicate":(e.contractVersion==="1.0.0"?"duplicate":"recorded"));
 const mixed=await newStore.read({now});assert.equal(mixed.status,"available");assert.equal(mixed.summary.currentStreak,2);assert.equal(mixed.summary.totalParticipationDays,2);assert.equal(mixed.summary.totalActivities,10);assert.equal(mixed.summary.today.productIds.length,8);assert.equal(mixed.summary.pillarIds.length,3);
 assert.equal((await legacy.createMemoryStore([...oldEvents,...all.slice(3)]).read({now})).status,"partial");
 assert.equal((await newStore.record({...all[0],contractVersion:"1.1.0"},{now})).status,"invalid");
 assert.equal((await newStore.record({...all[3],contractVersion:"1.0.0"},{now})).status,"invalid");
 await assert.rejects(event("tipstudio","drill-completed","excluded","2026-12-26T16:00:00.000Z"));
 assert.equal((await newStore.read({now:nextMidnightET(nextMidnightET(now))})).summary.currentStreak,0);
});
