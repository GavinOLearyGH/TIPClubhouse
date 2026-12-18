import {clubhouseRegistry,launchUrl,websiteUrl} from "../config/clubhouse-registry.mjs";
const urls=[...clubhouseRegistry.menuProductIds,"tgn","special-events"].map(launchUrl).concat(websiteUrl);
let failed=0;
for(const url of urls){
 try{const response=await fetch(url,{redirect:"follow",signal:AbortSignal.timeout(20000)});console.log(response.status,url);if(!response.ok)failed++;}
 catch(error){console.error(url,error.message);failed++;}
}
if(failed)process.exitCode=1;
