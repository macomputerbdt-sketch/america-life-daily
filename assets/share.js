
(function(){
try{if(!document.getElementById("ald-share-css")){var _st=document.createElement("style");_st.id="ald-share-css";_st.textContent=".ald-share-total,.ald-share-count{display:none!important}.ald-share-head{display:none!important}.ald-share button span,.ald-share a span{display:none!important}.ald-share-grid{display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:nowrap}.ald-share.ald-share-end{display:flex!important;visibility:visible!important;opacity:1!important;overflow:hidden!important;padding:10px 8px!important;border:1.5px solid rgba(0,102,255,.45)!important;border-radius:16px!important;background:rgba(0,102,255,.07)!important;margin:22px 0!important;box-shadow:0 4px 18px rgba(0,102,255,.12)!important;box-sizing:border-box;max-width:100%;align-items:center;justify-content:center}.ald-share.ald-share-end button,.ald-share.ald-share-end a{position:relative;display:inline-flex!important;align-items:center;justify-content:center;width:36px!important;min-width:36px!important;max-width:36px!important;height:36px!important;min-height:36px!important;max-height:36px!important;padding:0!important;border-radius:50%!important;flex:none!important;overflow:hidden!important;box-sizing:border-box;text-decoration:none;cursor:pointer;border:0!important;color:#fff!important;box-shadow:0 2px 6px rgba(20,33,61,.16);transition:transform .15s ease}.ald-share.ald-share-end button:hover,.ald-share.ald-share-end a:hover{transform:translateY(-1px)}.ald-share.ald-share-end svg{width:19px!important;height:19px!important;display:block;flex:none}.ald-share .ald-share-main{background:linear-gradient(135deg,#0066ff,#003d99)!important;color:#fff!important}.ald-share .ald-share-wa{background:linear-gradient(135deg,#25d366,#128c7e)!important;color:#fff!important}.ald-share .ald-share-fb{background:linear-gradient(135deg,#1877f2,#0d5bd6)!important;color:#fff!important}.ald-share .ald-share-x{background:linear-gradient(135deg,#333,#000)!important;color:#fff!important}.ald-share .ald-share-tg{background:linear-gradient(135deg,#37aee2,#1e96c8)!important;color:#fff!important}.ald-share .ald-share-copy{background:linear-gradient(135deg,#263f6e,#14213d)!important;color:#fff!important}.ald-share .ald-save-btn{background:linear-gradient(135deg,#f6c945,#e8a90c)!important;color:#14213d!important;border:0!important}.ald-share .ald-save-btn.saved{background:linear-gradient(135deg,#e8a90c,#c47f02)!important;color:#14213d!important;border:0!important}.ald-share .ald-share-grid{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:5px!important;align-items:center!important;justify-content:center!important;width:auto!important;max-width:100%!important}.ald-share button,.ald-share a{width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;max-height:34px!important;flex:0 0 34px!important;padding:0!important;border-radius:50%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important}.ald-share svg{width:18px!important;height:18px!important;flex:none!important}.ald-share .ald-save-btn{background:linear-gradient(135deg,#f6c945,#e8a90c)!important;color:#14213d!important}";document.head.appendChild(_st);}}catch(e){}
function ready(fn){if(document.readyState!=="loading")fn();else document.addEventListener("DOMContentLoaded",fn);}
function storyUrl(){try{var id=new URLSearchParams(location.search).get("id");if(id&&window.__aldShareIds&&window.__aldShareIds.indexOf(id)>=0)return "https://americalifedaily.online/share/"+encodeURIComponent(id)+".html";var c=document.querySelector('link[rel="canonical"]');if(c&&c.href&&!/community\.html$/.test(c.href))return c.href;}catch(e){}return location.href.split("#")[0];}
function storyTitle(){var h=document.querySelector("article.body h1")||document.querySelector("main h1");return (h?h.textContent.trim():"")||document.title.replace(/\s*\|.*$/,"");}
function postUrl(){if(/community\.html$/.test(location.pathname))return location.href.split("#")[0];try{var c=document.querySelector('link[rel="canonical"]');if(c&&c.href)return c.href;}catch(e){}return location.href.split("#")[0];}
function copyrightLink(end){var title=storyTitle();if(!title||/Loading story/.test(title)||!end)return;var a=document.getElementById("ald-copyright-report");if(!a){a=document.createElement("a");a.id="ald-copyright-report";a.className="ald-copyright-report notranslate";a.textContent="© Report copyright on this post";a.style.cssText="display:block;text-align:center;margin:6px 0 18px;font-size:13px;font-weight:600;opacity:.75;text-decoration:underline";}a.href="/copyright.html?url="+encodeURIComponent(postUrl())+"&title="+encodeURIComponent(title);if(a.previousElementSibling!==end)end.insertAdjacentElement("afterend",a);}
function storyImg(){var im=document.querySelector("article.body figure.hero img,article.body img.community-photo,article.body img.photo");if(!im)return "";var src=im.getAttribute("src")||"";if(/^data:image\//.test(src))return src.length<220000?src:"";try{return new URL(src,location.href).href;}catch(e){return src;}}
function sharePostKey(){try{var id=new URLSearchParams(location.search).get("id");if(id&&/community\.html$/.test(location.pathname))return "c:"+id;var m=location.pathname.match(/\/articles\/([A-Za-z0-9._-]+)\.html$/);if(m)return "a:"+m[1];var sm=location.pathname.match(/\/share\/([A-Za-z0-9-]+)\.html$/);if(sm)return "c:"+sm[1];}catch(e){}return null;}
function countShare(kind){var key=sharePostKey();if(!key)return;var vid;try{vid=localStorage.getItem("ald-visitor-id");if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random());localStorage.setItem("ald-visitor-id",vid);}}catch(e){return;}
 function fb(x){var h="";for(var i=0;i<8;i++){var n=0;for(var j=0;j<x.length;j++)n=(n*31+x.charCodeAt(j)+i*17)>>>0;h+=("00000000"+n.toString(16)).slice(-8);}return h;}
 function send(h){fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_share_ping",{method:"POST",keepalive:true,headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},body:JSON.stringify({p_hash:h,p_post_key:key,p_title:storyTitle().slice(0,200),p_kind:kind})}).catch(function(){});}
 if(crypto&&crypto.subtle&&crypto.subtle.digest){crypto.subtle.digest("SHA-256",new TextEncoder().encode(vid)).then(function(b){send(Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0");}).join(""));}).catch(function(){send(fb(vid));});}else send(fb(vid));}

function buildBar(){
 var bar=document.createElement("div");bar.className="ald-share notranslate";bar.setAttribute("aria-label","Share this story");
 bar.innerHTML='<div class="ald-share-head"><span class="ald-share-title">🔗 Share this story</span></div><div class="ald-share-grid"></div>';
 var grid=bar.querySelector(".ald-share-grid");
 var ICONS={"main": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"m8.6 10.6 6.8-4.2M8.6 13.4l6.8 4.2\"/></svg>", "wa": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 1 1 8.38 4.63m0-21.79C5.5.0.16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41A11.82 11.82 0 0 0 12.04 0\"/></svg>", "fb": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07\"/></svg>", "x": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z\"/></svg>", "tg": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.94 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m4.9 6.93-1.64 7.72c-.12.55-.46.68-.93.42l-2.57-1.89-1.24 1.19c-.14.14-.25.25-.52.25l.19-2.66 4.84-4.37c.21-.19-.05-.29-.33-.1l-5.98 3.76-2.58-.8c-.56-.18-.57-.56.12-.83l10.07-3.88c.47-.17.87.1.72.83\"/></svg>", "save": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h12v18l-6-4.5L6 21z\"/></svg>", "copy": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"9\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>"};
 function badge(kind){return "";}
 function btn(cls,icon,label,kind,fn){var b=document.createElement("button");b.type="button";b.className=cls;b.title=label;b.setAttribute("aria-label",label);b.innerHTML=icon+badge(kind);b.addEventListener("click",fn);grid.appendChild(b);return b;}
 function link(cls,icon,label,kind,href){var a=document.createElement("a");a.className=cls;a.title=label;a.setAttribute("aria-label",label);a.innerHTML=icon+badge(kind);a.href=href;a.target="_blank";a.rel="noopener";grid.appendChild(a);return a;}
 var url=storyUrl(),title=storyTitle(),text=shareText();
 var eu=encodeURIComponent(url),et=encodeURIComponent(text);
 btn("ald-share-main",ICONS.main,"Share","share",function(){
   if(navigator.share){navigator.share({title:title,text:text,url:url}).catch(function(){});}
   else copyLink(this);
 });
 link("ald-share-wa",ICONS.wa,"WhatsApp","whatsapp","https://wa.me/?text="+encodeURIComponent(text+" "+url));
 link("ald-share-fb",ICONS.fb,"Facebook","facebook","https://www.facebook.com/sharer/sharer.php?u="+eu);
 link("ald-share-x",ICONS.x,"X","x","https://twitter.com/intent/tweet?text="+et+"&url="+eu);
 link("ald-share-tg",ICONS.tg,"Telegram","telegram","https://t.me/share/url?url="+eu+"&text="+et);
 var saveBtn=btn("ald-save-btn",ICONS.save,"Save",null,function(){
   var list=[];try{list=JSON.parse(localStorage.getItem("ald-saved")||"[]");}catch(e){}
   var i=list.findIndex(function(x){return x.url===url;});
   if(i>=0){list.splice(i,1);}else{list.unshift({url:url,title:title,img:storyImg(),ts:Date.now()});list=list.slice(0,100);}
   try{localStorage.setItem("ald-saved",JSON.stringify(list));}catch(e){}
   paintSave();
 });
 function paintSave(){var list=[];try{list=JSON.parse(localStorage.getItem("ald-saved")||"[]");}catch(e){}
   var on=list.some(function(x){return x.url===url;});
   saveBtn.innerHTML=ICONS.save;saveBtn.title=on?"Saved":"Save";saveBtn.setAttribute("aria-label",on?"Saved":"Save");
   saveBtn.classList.toggle("saved",on);}
 paintSave();
 btn("ald-share-copy",ICONS.copy,"Copy","copy",function(){copyLink(this);});
 function copyLink(b){
   function done(){var old=b.innerHTML;b.textContent="\u2713";setTimeout(function(){b.innerHTML=old;},2000);}
   if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done).catch(function(){fallback();});}
   else fallback();
   function fallback(){var ta=document.createElement("textarea");ta.value=url;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){}ta.remove();}
 }
 return bar;
}
function bindBar(bar){var ICONS={"main": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"m8.6 10.6 6.8-4.2M8.6 13.4l6.8 4.2\"/></svg>", "wa": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 1 1 8.38 4.63m0-21.79C5.5.0.16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41A11.82 11.82 0 0 0 12.04 0\"/></svg>", "fb": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07\"/></svg>", "x": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z\"/></svg>", "tg": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.94 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m4.9 6.93-1.64 7.72c-.12.55-.46.68-.93.42l-2.57-1.89-1.24 1.19c-.14.14-.25.25-.52.25l.19-2.66 4.84-4.37c.21-.19-.05-.29-.33-.1l-5.98 3.76-2.58-.8c-.56-.18-.57-.56.12-.83l10.07-3.88c.47-.17.87.1.72.83\"/></svg>", "save": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h12v18l-6-4.5L6 21z\"/></svg>", "copy": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"9\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>"};
 var url=storyUrl(),title=storyTitle(),text=title+" \u2014 America Life Daily";
 var eu=encodeURIComponent(url),et=encodeURIComponent(text);
 var links={".ald-share-wa":"https://wa.me/?text="+encodeURIComponent(text+" "+url),".ald-share-fb":"https://www.facebook.com/sharer/sharer.php?u="+eu,".ald-share-x":"https://twitter.com/intent/tweet?text="+et+"&url="+eu,".ald-share-tg":"https://t.me/share/url?url="+eu+"&text="+et};
 Object.keys(links).forEach(function(sel){var a=bar.querySelector(sel);if(a)a.href=links[sel];});
 if(bar.dataset.bound)return;bar.dataset.bound="1";
 function copyLink(b){function done(){var old=b.innerHTML;b.textContent="\u2713";setTimeout(function(){b.innerHTML=old;},2000);}
  var u=storyUrl();
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(done).catch(function(){fb();});}else fb();
  function fb(){var ta=document.createElement("textarea");ta.value=u;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){}ta.remove();}}
 var main=bar.querySelector(".ald-share-main");
 if(main)main.addEventListener("click",function(){var u=storyUrl(),t=storyTitle();
  if(navigator.share){navigator.share({title:t,text:t+" \u2014 America Life Daily",url:u}).catch(function(){});}else copyLink(this);});
 var copy=bar.querySelector(".ald-share-copy");
 if(copy)copy.addEventListener("click",function(){copyLink(this);});
 var saveBtn=bar.querySelector(".ald-save-btn");
 function paintSave(){if(!saveBtn)return;var list=[];try{list=JSON.parse(localStorage.getItem("ald-saved")||"[]");}catch(e){}
  var on=list.some(function(x){return x.url===storyUrl();});
  saveBtn.innerHTML=ICONS.save;saveBtn.title=on?"Saved":"Save";saveBtn.setAttribute("aria-label",on?"Saved":"Save");saveBtn.classList.toggle("saved",on);}
 if(saveBtn)saveBtn.addEventListener("click",function(){var u=storyUrl(),list=[];
  try{list=JSON.parse(localStorage.getItem("ald-saved")||"[]");}catch(e){}
  var i=list.findIndex(function(x){return x.url===u;});
  if(i>=0)list.splice(i,1);else{list.unshift({url:u,title:storyTitle(),img:storyImg(),ts:Date.now()});list=list.slice(0,100);}
  try{localStorage.setItem("ald-saved",JSON.stringify(list));}catch(e){}
  document.querySelectorAll(".ald-share").forEach(function(b){var sb=b.querySelector(".ald-save-btn");if(sb){var on=list.some(function(x){return x.url===u;});sb.innerHTML=ICONS.save;sb.title=on?"Saved":"Save";sb.classList.toggle("saved",on);}});});
 paintSave();
}
function place(){
 document.querySelectorAll(".ald-share-total,.ald-share-count").forEach(function(e){e.remove();});
 var bars=document.querySelectorAll(".ald-share");
 if(!bars.length){var mn=document.querySelector("main");var mh=mn?mn.querySelector("h1"):null;
  if(mn&&mh&&!/Loading story/.test(mh.textContent)){var nb=buildBar();nb.className+=" ald-share-end";
   var latest=mn.querySelector('a[href="/"]');var lp=latest?latest.closest("p"):null;
   if(lp)lp.insertAdjacentElement("beforebegin",nb);else mn.appendChild(nb);bars=document.querySelectorAll(".ald-share");}}
 if(bars.length){bars.forEach(bindBar);
  /* Share belongs directly under THIS story (Tanvir 2026-12-21): Related
     News is appended inside article.body, which pushed the static share
     bar (outside the article) below the related stories. Move the end
     bar to just before Related so it sits under its own story. */
  var art=document.querySelector("article.body");
  var rel=art?art.querySelector(".ald-related"):null;
  var end=document.querySelector(".ald-share-end");
  if(rel&&end&&end.nextElementSibling!==rel)rel.insertAdjacentElement("beforebegin",end);
  copyrightLink(end);
  return true;}
 var art=document.querySelector("article.body");if(!art)return false;
 var h1=art.querySelector("h1");if(!h1||/Loading story/.test(art.textContent))return false;
 var end=buildBar();end.className+=" ald-share-end";
 var anchor=art.querySelector(".sources")||art.querySelector("h2.section");
 if(anchor)anchor.insertAdjacentElement("beforebegin",end);else art.appendChild(end);
 document.querySelectorAll(".ald-share").forEach(bindBar);
 copyrightLink(end);
 return true;
}
ready(function(){
 document.addEventListener("click",function(e){var el=e.target.closest?e.target.closest(".ald-share a,.ald-share button"):null;if(!el||el.classList.contains("ald-save-btn"))return;var kind=el.classList.contains("ald-share-wa")?"whatsapp":el.classList.contains("ald-share-fb")?"facebook":el.classList.contains("ald-share-x")?"x":el.classList.contains("ald-share-tg")?"telegram":el.classList.contains("ald-share-copy")?"copy":"share";countShare(kind);},true);
 place();
 var art=document.querySelector("article.body");
 if(art&&window.MutationObserver){var mo=new MutationObserver(function(){place();});mo.observe(art,{childList:true,subtree:false});}
 var tries=0;var iv=setInterval(function(){tries++;place();if(tries>40)clearInterval(iv);},500);
});
})();

/* Version 9.9.27: photo enlarge like Stories (share pages) — one
   click, modal dialog, whole uncropped, tap/scroll returns. */
(function(){try{if(window.__aldPhoto27)return;window.__aldPhoto27=1;
var SEL="main img,article.body img,figure.hero img,.community-photo,.card img";
var box=null,openedAt=0,touchY=null;
function isOpen(){return box&&box.open;}
function close(){if(isOpen()){try{box.close();}catch(e){box.removeAttribute("open");}}}
function open(img){
 if(!box){box=document.createElement("dialog");box.className="ald-lightbox";
  box.setAttribute("aria-label","Enlarged photo. Tap or scroll to close.");
  box.innerHTML='<img alt="">';
  box.addEventListener("click",function(e){e.stopPropagation();if(Date.now()-openedAt>300)close();});
  box.addEventListener("cancel",function(e){e.preventDefault();close();});
  document.body.appendChild(box);}
 var big=box.querySelector("img");var src=img.currentSrc||img.src;
 if(src.indexOf("-thumb.svg")>-1)src=src.replace("-thumb.svg",".svg");
 big.src=src;big.alt=img.alt||"";openedAt=Date.now();touchY=null;
 if(!box.open){try{box.showModal();}catch(e){box.setAttribute("open","");}}}
document.addEventListener("click",function(e){
 var img=e.target.closest&&e.target.closest(SEL);
 if(img&&!img.classList.contains("ald")&&!img.closest(".ald-share,.ald-lightbox")){
  e.preventDefault();e.stopPropagation();open(img);}},true);
function scrollClose(){if(isOpen()&&Date.now()-openedAt>300)close();}
document.addEventListener("wheel",function(e){if(e.deltaY||e.deltaX)scrollClose();},{passive:true,capture:true});
document.addEventListener("scroll",scrollClose,{passive:true,capture:true});
document.addEventListener("touchstart",function(e){if(isOpen()&&e.touches[0])touchY=e.touches[0].clientY;},{passive:true,capture:true});
document.addEventListener("touchmove",function(e){
 if(!isOpen()||Date.now()-openedAt<=300)return;
 var y=e.touches[0]?e.touches[0].clientY:null;
 if(touchY===null||y===null||Math.abs(y-touchY)>12)close();},{passive:true,capture:true});
document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
}catch(e){}})();
/* Version 36.1: story view ping, one phone once */
/* Version 36 preview: story view ping, one phone once */
(function(){try{if(!/\/share\//.test(location.pathname))return;
 var id=(location.pathname.match(/\/share\/([0-9a-f-]{36})\.html$/i)||[])[1];
 var key=id?("c:"+id):("a:"+location.pathname.split("/").pop().replace(/\.html$/,""));
 if(!/^[ac]:[A-Za-z0-9._-]{1,120}$/.test(key))return;
 var seen="ald-viewed-"+key;if(localStorage.getItem(seen))return;
 var vid=localStorage.getItem("ald-visitor-id");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():(Date.now()+"-"+Math.random()));localStorage.setItem("ald-visitor-id",vid);}
 crypto.subtle.digest("SHA-256",new TextEncoder().encode(vid)).then(function(buf){
  var h=Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,"0");}).join("");
  fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_story_view_ping",{method:"POST",keepalive:true,headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},body:JSON.stringify({p_hash:h,p_post_key:key})})
  .then(function(r){if(r.ok)localStorage.setItem(seen,"1");}).catch(function(){});
 });}catch(e){}})();

