import test from "node:test";
import assert from "node:assert/strict";
import {withActivity} from "../components/activity-row.mjs";
import {launchUrl} from "../config/clubhouse-registry.mjs";
import {publishActivity,activityKey} from "../vendor/tipcore-activity-1.2.0/status-v1.mjs";

// The actual Clubhouse consumer is exercised against synthetic, isolated
// metadata. No production services, actual games, or user storage are accessed.
const now=Date.parse("2026-12-24T18:00:00Z"),expiresAt=Date.parse("2026-12-25T05:00:00Z");
const target="bb-daily-v1-2026-12-24-easy";
const specs=[
 ["tipdots","tipdots.match.v1","Play 3","match"],
 ["tipwars","tipwars.v05.save","Classic","classic"],
 ["tipdaily","irish-par-three:2026-12-24","Play 3","three"],
 ["tippuzzle","tippuzzle.blueprint.daily.v1."+target,"Daily puzzle",target]
];
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.dataset={};this.listeners={};this.classes=new Set();this.classList={toggle:(name,active)=>active?this.classes.add(name):this.classes.delete(name)};}
 append(...children){this.children.push(...children);}
 setAttribute(name,value){this.attributes[name]=String(value);}
 removeAttribute(name){delete this.attributes[name];if(name==="href")delete this.href;}
 addEventListener(name,listener){(this.listeners[name]??=[]).push(listener);}
 fire(name,event={}){for(const listener of this.listeners[name]??[])listener(event);}
}
test("three remaining Resume pills retain exact targets; no Arena/legacy public Resume or TIPLinks read",t=>{
 t.mock.method(Date,"now",()=>now);
 const values=new Map(),reads=[],writes=[];
 const store={getItem(k){reads.push(k);return values.get(k)??null},setItem(k,v){writes.push(k);values.set(k,String(v))},removeItem(k){writes.push(k);values.delete(k)}};
 for(const [id,key,label,resumeId] of specs){
  const raw=JSON.stringify({fixture:id});store.setItem(key,raw);
  assert.ok(publishActivity(store,id,key,raw,label,{resumeId,expiresAt}));
 }
 // Even apparently valid generic metadata for TIPLinks cannot produce a pill.
 const linkKey="tiplinks.preview.fixture";store.setItem(linkKey,"{}");publishActivity(store,"tiplinks",linkKey,"{}","Practice",{resumeId:"practice",expiresAt});
 const before=new Map(values);const writesBefore=writes.length;
 const doc=new Node("document"),win=new Node("window");doc.createElement=tag=>new Node(tag);
 const globals={document:doc,window:win,localStorage:store};
 const descriptors=Object.entries(globals).map(([name,value])=>{const old=Object.getOwnPropertyDescriptor(globalThis,name);Object.defineProperty(globalThis,name,{configurable:true,writable:true,value});return [name,old];});
 t.after(()=>{for(const [name,old] of descriptors){if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name];}});
 // Use harmless fake timers; manual pageshow/click drives revalidation.
 t.mock.method(globalThis,"setTimeout",()=>123);t.mock.method(globalThis,"clearTimeout",()=>{});
 const row=id=>{const el=new Node("a");el.dataset.product=id;el.href=launchUrl(id);return el;};
 const active=specs.filter(([id])=>id!=="tipwars");
 const wrappers=active.map(([id])=>withActivity(row(id)));
 for(const [i,[id,key,label,resumeId]] of active.entries()){
  const [home,pill]=wrappers[i].children;
  assert.equal(pill.hidden,false);assert.equal(pill.textContent,"Resume");
  assert.ok(wrappers[i].classes.has("has-activity"));
  const dest=new URL(pill.href),base=new URL(launchUrl(id));
  assert.equal(dest.origin+dest.pathname,base.origin+base.pathname);
  assert.equal(dest.searchParams.get("resume"),"1");
  assert.equal(dest.searchParams.get("activity"),id==="tipdots"?null:resumeId);
  assert.equal(dest.searchParams.get("source"),id==="tipdots"?null:key);
  assert.equal(home.href,launchUrl(id));
  if(id==="tipdaily")assert.equal(pill.attributes["aria-label"],"Resume saved TIPDaily Springhaven Play 3");
 }
 const link=row("tiplinks"),arena=row("tipwars-arena"),legacy=row("tipwars"),count=reads.length;assert.equal(withActivity(link),link);assert.equal(withActivity(arena),arena);assert.equal(withActivity(legacy),legacy);assert.equal(reads.length,count);assert.equal(arena.href,"https://gavinolearygh.github.io/TIPWars/");
 assert.equal(link.href,launchUrl("tiplinks"));assert.deepEqual(values,before);assert.equal(writes.length,writesBefore);
 // Changing just Springhaven's save invalidates only its own metadata.
 values.set(specs[2][1],"changed");win.fire("pageshow");
 assert.equal(wrappers[1].children[1].hidden,true);
 assert.equal(wrappers[1].children[1].href,undefined);
 for(const i of [0,2])assert.equal(wrappers[i].children[1].hidden,false);
 let blocked=false;wrappers[1].children[1].fire("click",{preventDefault(){blocked=true}});assert.ok(blocked);
 assert.equal(writes.length,writesBefore);assert.ok(values.has(activityKey("tipdaily")));
});
