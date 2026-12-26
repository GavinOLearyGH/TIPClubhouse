import test from "node:test";
import assert from "node:assert/strict";
import * as pilot from "../vendor/tipcore-0.5.0/daily-touch/1.0.0/index.mjs";
import * as core from "../vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs";
import {dailyTouchView} from "../components/daily-touch.mjs";

const confirmed={directUserAction:true,newCompletion:true,persistedAndValidated:true,normalExperience:true};
const day="2026-12-26";
const clock=Date.parse(day+"T23:00:00.000Z");
const time=d=>d+"T18:00:00.000Z";
const opt={now:clock};
function qualifications(d) {
 const completedAt=time(d), f={...confirmed,completedAt};
 return [
  ["tippuzzle",pilot.puzzleCompletion,{fromDailyInventory:true,resultOk:true,wasComplete:false,isComplete:true,persistedAndValidated:true,puzzleId:"bb-daily-v1-"+d+"-medium",puzzleDate:d,completedOn:d,completedAt},{resultOk:false}],
  ["tipdots",pilot.dotsCompletion,{mode:"match",isLab:false,previousPhase:"resolve",phase:"ended",finalResultsValidated:true,completionKey:"dots-"+d,completedAt},{isLab:true}],
  ["tip7",pilot.movementCompletion,{normalSession:true,newCompletion:true,progressSaved:true,reachedFinish:true,completedWorkIndexes:Array.from({length:12},(_,i)=>i),completionKey:"tip7-"+d,completedAt},{completedWorkIndexes:[0,1,2]}],
  ["tiplinks",core.linksCompletion,{...f,mode:"public-round",format:"9-front",courseProductId:"tiplinks",wasComplete:false,holed:true,journalOwned:true,completionKey:"links-"+d},{journalOwned:false}],
  ["tipwars",core.warsCompletion,{...f,mode:"classic",day:1,dayCommitted:true,explicitActivityCount:1,explicitDecision:false,completionKey:"wars-"+d},{explicitActivityCount:0}],
  ["tipcoach",core.coachCompletion,{...f,newEntry:true,notePresent:true,source:"coach-tell",entryType:"note",completionKey:"coach-"+d},{newEntry:false}],
  ["tip9",core.tip9Completion,{...f,context:"noball",completedBlocks:3,recordedRepetitions:9,progressIncremented:true,completionKey:"tip9-"+d},{completedBlocks:2}]
 ];
}

test("seven real reference adapters: valid participation, invalid completion, mixed versions and one day of credit",async()=>{
 const store=core.createMemoryStore();
 for(const [i,[id,adapter,facts,invalid]] of qualifications(day).entries()){
  assert.equal(await adapter({...facts,...invalid},opt),null,id);
  const event=await adapter(facts,opt);
  assert.equal(event.productId,id);
  assert.equal(event.contractVersion,i<3?"1.0.0":"1.1.0");
  assert.equal((await store.record(event,opt)).status,"recorded");
  assert.equal((await store.record(event,opt)).status,"duplicate");
  const s=dailyTouchView(await store.read(opt)).summary;
  assert.equal(s.currentStreak,1);
  assert.equal(s.totalParticipationDays,1);
  assert.equal(s.totalActivities,i+1);
 }
 const s=(await store.read(opt)).summary;
 assert.equal(s.today.productIds.length,7);
 assert.equal(s.today.pillarIds.length,3);
 assert.ok(!s.productIds.includes("tipdaily")&&!s.productIds.includes("tipstudio"));
});

test("seven different products across seven consecutive ET days; missed day, separate history and preserved ledger",async()=>{
 const store=core.createMemoryStore();
 for(let i=0;i<7;i++){
  const d=core.addDays(day,i-6),[id,adapter,facts]=qualifications(d)[i];
  const event=await adapter(facts,opt);
  assert.equal(event.productId,id);
  assert.equal((await store.record(event,opt)).status,"recorded");
 }
 const s=(await store.read(opt)).summary;
 assert.equal(s.currentStreak,7);
 assert.equal(s.longestStreak,7);
 assert.equal(s.totalActivities,7);
 assert.ok(s.lastSevenDays.every(d=>d.touched));
 const midnight=core.nextMidnightET(clock);
 const next=(await store.read({now:midnight})).summary;
 assert.equal(next.currentStreak,7);
 assert.equal(next.today.touched,false);
 const missed=(await store.read({now:core.nextMidnightET(midnight)})).summary;
 assert.equal(missed.currentStreak,0);
 assert.equal(missed.longestStreak,7);
 assert.equal(missed.totalParticipationDays,7);
 assert.equal((await core.createMemoryStore().read(opt)).summary.totalParticipationDays,0);
});
