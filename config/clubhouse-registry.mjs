import {registry} from "../vendor/tipcore-0.3.0/registry/products.generated.mjs";
import {registryForHost,PREVIEW_HOST} from "../vendor/tipcore-0.3.0/registry/preview-routing.mjs";
import {destination,validateRegistry} from "../vendor/tipcore-0.3.0/registry/registry.mjs";
export const VERSION="0.3.0";
// Temporarily suppress the two community shortcuts; registry remains intact.
export const SHOW_COMMUNITY_SHORTCUTS=false;
export const ENVIRONMENT="test"; // Preview only, including local desktop testing.
export const clubhouseId="tipclubhouse";
const projected=registryForHost(registry,PREVIEW_HOST);
export const clubhouseRegistry={...projected,products:[...projected.products,{
 id:clubhouseId,name:"TIPClubhouse",descriptor:"Your Digital Golf Home",pillar:null,type:"hub",
 theme:"heritage",order:1,visible:true,status:"product-preview",productionUrl:null,
 previewUrl:"https://gavinolearygh.github.io/TIPClubhouse/",repository:"GavinOLearyGH/TIPClubhouse",
 sourceCommit:"f2838b6940c6439d8e7533aaf30ac95348ee3c21",evidence:"https://github.com/GavinOLearyGH/TIPClubhouse",
 sourcePath:".",productVersion:VERSION,note:"Local header identity only; not a fourth pillar or menu member."
}]};
const problems=validateRegistry(clubhouseRegistry);
if(problems.length)throw new Error(problems.join("; "));
export const productById=id=>clubhouseRegistry.products.find(p=>p.id===id);
export const launchUrl=id=>destination(productById(id),ENVIRONMENT);
export const websiteUrl=productById("theirishpar").productionUrl;
export const pillars=[...clubhouseRegistry.pillars].sort((a,b)=>a.order-b.order);
export const productsFor=pillar=>clubhouseRegistry.menuProductIds.map(productById).filter(p=>p.pillar===pillar);
export const descriptions=Object.freeze({
 tipdaily:"Your daily golf challenge",tipwars:"Every decision shapes your golfer",tipdots:"Trouble is opportunity",tippuzzle:"Golf Logic Puzzles",
 tipstudio:"Equipment & craftsmanship",tipcoach:"Tell · Ask · Explore",tip7:"Stretch & Strength",tip9:"Swing & Skill",
 tgn:"Community highlights", "special-events":"Explore competitions"
});
