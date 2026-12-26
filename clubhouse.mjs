import {mountProductHeader} from "./vendor/tipcore-0.4.0/components/product-menu/product-menu.mjs";
import {clubhouseRegistry,clubhouseId,ENVIRONMENT,pillars,productsFor,productById,websiteUrl,SHOW_COMMUNITY_SHORTCUTS} from "./config/clubhouse-registry.mjs?v=0.5.0";
import {withActivity} from "./components/activity-row.mjs?v=0.4.0";
import {productLink} from "./components/product-row.mjs?v=0.4.0";
import {mountDailyTouch} from "./components/daily-touch.mjs?v=0.5.0";
import {mountHomeScreen} from "./components/home-screen.mjs?v=0.4.1";
import {icon} from "./components/icons.mjs?v=0.4.0";
const header=mountProductHeader(document.getElementById("clubhouse-header"),{currentId:clubhouseId,homeHref:"#home",environment:ENVIRONMENT,registryData:clubhouseRegistry});
if(SHOW_COMMUNITY_SHORTCUTS){
 const community=document.createElement("div");community.id="community";community.className="community";community.setAttribute("aria-label","News and events");
 for(const id of ["tgn","special-events"])community.append(productLink(productById(id),true));
 document.getElementById("products").before(community);
}
for(const pillar of pillars){
 const section=document.createElement("section");section.id=pillar.id;section.className="pillar";
 section.setAttribute("aria-labelledby",pillar.id+"-title");
 const title=document.createElement("div");title.className="section-head";
 const h=document.createElement("h2");h.id=pillar.id+"-title";h.textContent=pillar.name;
 const promise=document.createElement("span");promise.textContent=pillar.promise;title.append(h,promise);section.append(title);
 const rows=document.createElement("div");rows.className="product-list";for(const product of productsFor(pillar.id))rows.append(withActivity(productLink(product)));section.append(rows);
 document.getElementById("products").append(section);
}
const website=document.getElementById("website");website.href=websiteUrl;website.insertAdjacentHTML("beforeend",icon("external"));
header.header.querySelector(".tip-app-header__identity").addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();header.close();history.replaceState(null,"","#home");window.scrollTo(0,0)});

mountHomeScreen();

mountDailyTouch();
