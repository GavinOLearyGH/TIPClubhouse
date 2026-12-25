import {icon} from "./icons.mjs?v=0.4.0";
import {launchUrl,descriptions} from "../config/clubhouse-registry.mjs?v=0.4.0";
export function productLink(product,community=false){
 const a=document.createElement("a");a.className=community?"community-card":"product-row";
 a.href=launchUrl(product.id);a.dataset.product=product.id;
 a.innerHTML='<span class="product-icon" data-theme="'+product.theme+'">'+icon(product.id)+'</span><span class="product-copy"><strong></strong><small></small></span>'+icon("arrow");
 a.querySelector("strong").textContent=product.name;
 a.querySelector("small").textContent=descriptions[product.id]||product.descriptor;
 return a;
}
