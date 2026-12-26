import test from "node:test";
import assert from "node:assert/strict";
import * as old from "../vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs";
import * as core from "../vendor/tipcore-0.8.0/daily-touch/1.2.0/index.mjs";
import {dailyTouchView} from "../components/daily-touch.mjs";
const now=Date.parse("2026-12-26T19:00:00.000Z"),opt={now};
const arenaFacts={normalExperience:true,directUserAction:true,newCompletion:true,persistedAndValidated:true,restored:false,mode:"normal-match",format:"play-3",previousPhase:"final-reply",phase:"complete",turn:null,finalReply:false,outcome:"player",playerShots:10,tipShots:10,revision:20,previousRevision:19,playerFound:9,tipFound:8,completionKey:"arena-fixture",completedAt:"2026-12-26T18:00:00.000Z"};
test("original TIPWars and every pilot/expanded identity remain valid byte-for-byte; Arena independent and counted once per day",async()=>{
 const entries=[["tippuzzle","daily-puzzle-completed"],["tipdots","hole-completed"],["tip7","guided-session-completed"],["tiplinks","hole-completed"],["tipdaily","daily-challenge-hole-completed"],["tipwars","campaign-day-completed"],["tipcoach","drill-completed"],["tipcoach","coaching-journal-entry"],["tip9","practice-session-completed"]];
 assert.deepEqual([core.DATABASE_NAME,core.DATABASE_VERSION,core.EVENT_STORE],[old.DATABASE_NAME,old.DATABASE_VERSION,old.EVENT_STORE]);
 const before=[];
 for(const [productId,activityType] of entries){
  const facts={productId,activityType,completionKey:"prior-"+activityType,completedAt:"2026-12-25T18:00:00.000Z"};
  const e=await old.createEvent(facts,opt);
  assert.deepEqual(await core.createEvent(facts,opt),e);
  before.push(e);
 }
 const s=core.createMemoryStore(before),a=await s.read(opt),prior=await old.createMemoryStore(before).read(opt);
 assert.deepEqual({...a.summary,contractVersion:"1.1.0"},prior.summary);
 const event=await core.arenaCompletion(arenaFacts,opt);
 assert.equal(event.productId,"tipwars-arena");assert.equal(event.contractVersion,"1.2.0");
 assert.equal(await core.arenaCompletion({...arenaFacts,restored:true},opt),null);
 assert.equal(await core.arenaCompletion({...arenaFacts,persistedAndValidated:false},opt),null);
 assert.equal((await s.record(event,opt)).status,"recorded");assert.equal((await s.record(event,opt)).status,"duplicate");
 const second=await core.createEvent({productId:"tipwars",activityType:"campaign-day-completed",completionKey:"another",completedAt:arenaFacts.completedAt},opt);
 assert.equal((await s.record(second,opt)).status,"recorded");
 const mixed=await s.read(opt);
 assert.equal(mixed.summary.currentStreak,2);assert.equal(mixed.summary.totalParticipationDays,2);assert.equal(mixed.summary.totalActivities,11);
 assert.deepEqual(mixed.summary.today.productIds,["tipwars","tipwars-arena"]);
 assert.equal((await old.createMemoryStore([...before,event]).read(opt)).status,"partial");
 assert.equal(dailyTouchView(await old.createMemoryStore([...before,event]).read(opt)).summary,null);
 const afterMidnight=core.nextMidnightET(now);
 assert.equal((await s.read({now:afterMidnight})).summary.currentStreak,2);
 assert.equal((await s.read({now:core.nextMidnightET(afterMidnight)})).summary.currentStreak,0);
});
