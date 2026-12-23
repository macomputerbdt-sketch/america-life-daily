
(function(){
try{if(!document.getElementById("ald-share-css")){var _st=document.createElement("style");_st.id="ald-share-css";_st.textContent=".ald-share.ald-share-end{display:block!important;visibility:visible!important;opacity:1!important;overflow:visible!important;padding:16px!important;border:1.5px solid rgba(0,102,255,.40)!important;border-radius:20px!important;background:linear-gradient(135deg,rgba(0,102,255,.10),rgba(232,17,45,.06))!important;margin:22px 0!important;box-shadow:0 8px 24px rgba(0,40,110,.14)!important;box-sizing:border-box;max-width:100%;font-family:Arial,Helvetica,sans-serif}.ald-share-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ald-share-title{font-size:17px;font-weight:900;color:#14213d}.ald-share-total{display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#e8112d,#b3001b);color:#fff;border-radius:999px;padding:6px 13px;font-size:13px;font-weight:800;box-shadow:0 5px 14px rgba(232,17,45,.35)}.ald-share-total b{font-size:15px}.ald-share-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:10px;margin-top:14px}.ald-share.ald-share-end button,.ald-share.ald-share-end a{position:relative;display:flex!important;align-items:center;justify-content:center;gap:8px;width:auto!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:52px!important;max-height:none!important;padding:12px 10px!important;border-radius:16px!important;font-size:14px!important;font-weight:900!important;white-space:nowrap;overflow:visible!important;box-sizing:border-box;text-decoration:none;cursor:pointer;border:0!important;color:#fff!important;box-shadow:0 6px 16px rgba(20,33,61,.22);transition:transform .15s ease,box-shadow .15s ease;font-family:Arial,Helvetica,sans-serif}.ald-share.ald-share-end button:hover,.ald-share.ald-share-end a:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(20,33,61,.28)}.ald-share.ald-share-end svg{width:22px!important;height:22px!important;display:block;flex:none}.ald-share .ald-share-main{background:linear-gradient(135deg,#0066ff,#003d99)!important}.ald-share .ald-share-wa{background:linear-gradient(135deg,#25d366,#128c7e)!important}.ald-share .ald-share-fb{background:linear-gradient(135deg,#1877f2,#0d5bd6)!important}.ald-share .ald-share-x{background:linear-gradient(135deg,#333,#000)!important}.ald-share .ald-share-tg{background:linear-gradient(135deg,#37aee2,#1e96c8)!important}.ald-share .ald-share-copy{background:linear-gradient(135deg,#263f6e,#14213d)!important}.ald-share .ald-save-btn{background:#fff!important;color:#14213d!important;border:2px solid #f2c14e!important}.ald-share .ald-save-btn.saved{background:linear-gradient(135deg,#f6c945,#e8a90c)!important;color:#14213d!important;border-color:transparent!important}.ald-share-count{position:absolute;top:-9px;right:-5px;min-width:24px;height:24px;padding:0 7px;border-radius:999px;background:#fff;color:#c8102e;border:2px solid #e8112d;font-size:12px;font-weight:900;line-height:20px;text-align:center;box-shadow:0 4px 10px rgba(20,33,61,.25);box-sizing:border-box;z-index:2}html[data-theme=dark] .ald-share-title{color:#f2f6ff}@media(prefers-color-scheme:dark){html:not([data-theme=light]) .ald-share-title{color:#f2f6ff}}@media(max-width:420px){.ald-share-grid{grid-template-columns:repeat(auto-fit,minmax(96px,1fr))}.ald-share.ald-share-end button,.ald-share.ald-share-end a{font-size:13px!important;padding:11px 6px!important}}";document.head.appendChild(_st);}}catch(e){}
function ready(fn){if(document.readyState!=="loading")fn();else document.addEventListener("DOMContentLoaded",fn);}
function storyUrl(){try{var id=new URLSearchParams(location.search).get("id");if(id&&window.__aldShareIds&&window.__aldShareIds.indexOf(id)>=0)return "https://americalifedaily.online/share/"+encodeURIComponent(id)+".html";var c=document.querySelector('link[rel="canonical"]');if(c&&c.href&&!/community\.html$/.test(c.href))return c.href;}catch(e){}return location.href.split("#")[0];}
function storyTitle(){var h=document.querySelector("article.body h1")||document.querySelector("main h1");return (h?h.textContent.trim():"")||document.title.replace(/\s*\|.*$/,"");}
function postUrl(){if(/community\.html$/.test(location.pathname))return location.href.split("#")[0];try{var c=document.querySelector('link[rel="canonical"]');if(c&&c.href)return c.href;}catch(e){}return location.href.split("#")[0];}
function copyrightLink(end){var title=storyTitle();if(!title||/Loading story/.test(title)||!end)return;var a=document.getElementById("ald-copyright-report");if(!a){a=document.createElement("a");a.id="ald-copyright-report";a.className="ald-copyright-report notranslate";a.textContent="© Report copyright on this post";a.style.cssText="display:block;text-align:center;margin:6px 0 18px;font-size:13px;font-weight:600;opacity:.75;text-decoration:underline";}a.href="/copyright.html?url="+encodeURIComponent(postUrl())+"&title="+encodeURIComponent(title);if(a.previousElementSibling!==end)end.insertAdjacentElement("afterend",a);}
function storyImg(){var im=document.querySelector("article.body figure.hero img,article.body img.community-photo,article.body img.photo");if(!im)return "";var src=im.getAttribute("src")||"";if(/^data:image\//.test(src))return src.length<220000?src:"";try{return new URL(src,location.href).href;}catch(e){return src;}}
function sharePostKey(){try{var id=new URLSearchParams(location.search).get("id");if(id&&/community\.html$/.test(location.pathname))return "c:"+id;var m=location.pathname.match(/\/articles\/([A-Za-z0-9._-]+)\.html$/);if(m)return "a:"+m[1];var sm=location.pathname.match(/\/share\/([A-Za-z0-9-]+)\.html$/);if(sm)return "c:"+sm[1];}catch(e){}return null;}
function countShare(kind){var key=sharePostKey();if(!key)return;bumpCount(kind);var vid;try{vid=localStorage.getItem("ald-visitor-id");if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random());localStorage.setItem("ald-visitor-id",vid);}}catch(e){return;}
 function fb(x){var h="";for(var i=0;i<8;i++){var n=0;for(var j=0;j<x.length;j++)n=(n*31+x.charCodeAt(j)+i*17)>>>0;h+=("00000000"+n.toString(16)).slice(-8);}return h;}
 function send(h){fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_share_ping",{method:"POST",keepalive:true,headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},body:JSON.stringify({p_hash:h,p_post_key:key,p_title:storyTitle().slice(0,200),p_kind:kind})}).catch(function(){});}
 if(crypto&&crypto.subtle&&crypto.subtle.digest){crypto.subtle.digest("SHA-256",new TextEncoder().encode(vid)).then(function(b){send(Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0");}).join(""));}).catch(function(){send(fb(vid));});}else send(fb(vid));}

function fmtCount(n){n=parseInt(n,10)||0;if(n>=1000000)return (n/1000000).toFixed(1).replace(/\.0$/,"")+"M";if(n>=1000)return (n/1000).toFixed(1).replace(/\.0$/,"")+"k";return String(n);}
function paintCounts(total,kinds){document.querySelectorAll("[data-share-total]").forEach(function(e){e.textContent=fmtCount(total);});
 document.querySelectorAll(".ald-share-count").forEach(function(e){var k=e.getAttribute("data-kind");e.textContent=fmtCount(kinds&&kinds[k]!=null?kinds[k]:0);});}
function loadCounts(){var key=sharePostKey();if(!key)return;
 fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_share_count",{method:"POST",headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},body:JSON.stringify({p_post_key:key})})
 .then(function(r){return r.ok?r.json():null;}).then(function(d){if(d)paintCounts(d.total,d.kinds);}).catch(function(){});}
function bumpCount(kind){var key=sharePostKey();if(!key)return;
 var day;try{day=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Riyadh"});}catch(e){day=new Date().toDateString();}
 try{if(localStorage.getItem("ald-shared-"+key)===day)return;localStorage.setItem("ald-shared-"+key,day);}catch(e){}
 document.querySelectorAll("[data-share-total]").forEach(function(e){e.textContent=fmtCount((parseInt(String(e.textContent).replace(/[^0-9]/g,""),10)||0)+1);});
 document.querySelectorAll('.ald-share-count[data-kind="'+kind+'"]').forEach(function(e){e.textContent=fmtCount((parseInt(String(e.textContent).replace(/[^0-9]/g,""),10)||0)+1);});}
function buildBar(){
 var bar=document.createElement("div");bar.className="ald-share notranslate";bar.setAttribute("aria-label","Share this story");
 bar.innerHTML='<div class="ald-share-head"><span class="ald-share-title">🔗 Share this story</span><span class="ald-share-total"><b data-share-total>0</b> shares</span></div><div class="ald-share-grid"></div>';
 var grid=bar.querySelector(".ald-share-grid");
 var ICONS={"main": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"m8.6 10.6 6.8-4.2M8.6 13.4l6.8 4.2\"/></svg>", "wa": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 1 1 8.38 4.63m0-21.79C5.5.0.16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41A11.82 11.82 0 0 0 12.04 0\"/></svg>", "fb": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07\"/></svg>", "x": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z\"/></svg>", "tg": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.94 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m4.9 6.93-1.64 7.72c-.12.55-.46.68-.93.42l-2.57-1.89-1.24 1.19c-.14.14-.25.25-.52.25l.19-2.66 4.84-4.37c.21-.19-.05-.29-.33-.1l-5.98 3.76-2.58-.8c-.56-.18-.57-.56.12-.83l10.07-3.88c.47-.17.87.1.72.83\"/></svg>", "save": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h12v18l-6-4.5L6 21z\"/></svg>", "copy": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"9\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>"};
 function badge(kind){return kind?'<span class="ald-share-count" data-kind="'+kind+'">0</span>':"";}
 function btn(cls,icon,label,kind,fn){var b=document.createElement("button");b.type="button";b.className=cls;b.title=label;b.setAttribute("aria-label",label);b.innerHTML=icon+"<span>"+label+"</span>"+badge(kind);b.addEventListener("click",fn);grid.appendChild(b);return b;}
 function link(cls,icon,label,kind,href){var a=document.createElement("a");a.className=cls;a.title=label;a.setAttribute("aria-label",label);a.innerHTML=icon+"<span>"+label+"</span>"+badge(kind);a.href=href;a.target="_blank";a.rel="noopener";grid.appendChild(a);return a;}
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
   saveBtn.innerHTML=ICONS.save+"<span>"+(on?"Saved":"Save")+"</span>";saveBtn.title=on?"Saved":"Save";saveBtn.setAttribute("aria-label",on?"Saved":"Save");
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
  saveBtn.innerHTML=ICONS.save+"<span>"+(on?"Saved":"Save")+"</span>";saveBtn.title=on?"Saved":"Save";saveBtn.setAttribute("aria-label",on?"Saved":"Save");saveBtn.classList.toggle("saved",on);}
 if(saveBtn)saveBtn.addEventListener("click",function(){var u=storyUrl(),list=[];
  try{list=JSON.parse(localStorage.getItem("ald-saved")||"[]");}catch(e){}
  var i=list.findIndex(function(x){return x.url===u;});
  if(i>=0)list.splice(i,1);else{list.unshift({url:u,title:storyTitle(),img:storyImg(),ts:Date.now()});list=list.slice(0,100);}
  try{localStorage.setItem("ald-saved",JSON.stringify(list));}catch(e){}
  document.querySelectorAll(".ald-share").forEach(function(b){var sb=b.querySelector(".ald-save-btn");if(sb){var on=list.some(function(x){return x.url===u;});sb.innerHTML=ICONS.save+"<span>"+(on?"Saved":"Save")+"</span>";sb.title=on?"Saved":"Save";sb.classList.toggle("saved",on);}});});
 paintSave();
}
function place(){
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
 loadCounts();
 document.addEventListener("click",function(e){var el=e.target.closest?e.target.closest(".ald-share a,.ald-share button"):null;if(!el||el.classList.contains("ald-save-btn"))return;var kind=el.classList.contains("ald-share-wa")?"whatsapp":el.classList.contains("ald-share-fb")?"facebook":el.classList.contains("ald-share-x")?"x":el.classList.contains("ald-share-tg")?"telegram":el.classList.contains("ald-share-copy")?"copy":"share";countShare(kind);},true);
 place();
 var art=document.querySelector("article.body");
 if(art&&window.MutationObserver){var mo=new MutationObserver(function(){place();});mo.observe(art,{childList:true,subtree:false});}
 var tries=0;var iv=setInterval(function(){tries++;place();if(tries>40)clearInterval(iv);},500);
});
})();
