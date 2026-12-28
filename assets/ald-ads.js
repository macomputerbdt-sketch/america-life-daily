/* Version 9.9.66 LOCKED Admin AdSense code box (Tanvir): paste Google AdSense ad-unit code in Admin Ads, Save once, it reaches the ONE ad slot on every reader page. Only client+slot are parsed/stored (existing ald_ads backend, label AdSense) — pasted script is never executed as-is. Reader Ads/jitter/layout unchanged. Admin Ads folder owner-only —
   upload ad photo (light, EXIF stripped), https link, Advertisement
   label, on/off, preview, save/delete. Reader: ONE much smaller labelled ad (max-width 320px centered)
   per page, NEVER at the very top — home/category/search/language
   after at least 6 news cards (or feed end if fewer), story below share buttons in empty space, never covering content.
   Never Admin/private, photo click opens link new tab
   rel="sponsored noopener", never popup/cover. Unlock only Ads. */
(function(){
"use strict";
var KEY="sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
var BASE="https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/";
function rpc(name,body){
 return fetch(BASE+name,{method:"POST",headers:{"apikey":KEY,
  "Authorization":"Bearer "+KEY,"Content-Type":"application/json"},
  body:JSON.stringify(body||{})}).then(function(r){
  return r.text().then(function(t){var d=null;
   try{d=t?JSON.parse(t):null;}catch(e){}
   if(!r.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+r.status));
   return d;});});
}
function el(tag,text){var e=document.createElement(tag);
 if(text!=null)e.textContent=text;return e;}
function validLink(u){return /^https:\/\/[^\s]+$/i.test(u||"");}
function validPhoto(d){return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d||"");}
/* 9.9.66 LOCKED AdSense: parse ONLY client + slot from pasted code. */
function parseAdsense(code){
 var c=String(code||"");
 var client=(c.match(/ca-pub-\d{10,}/)||[])[0]||"";
 var slot=(c.match(/data-ad-slot\s*=\s*["'](\d{6,})["']/)||[])[1]||
  (c.match(/adsense_slot=(\d{6,})/)||[])[1]||"";
 return {client:client,slot:slot};
}
function isAdsense(ad){return !!(ad&&ad.label==="AdSense");}
function adsenseInfo(ad){
 if(!isAdsense(ad))return null;
 var m=String(ad.link_url||"").match(/adsense_client=(ca-pub-\d+)&adsense_slot=(\d+)/);
 return m?{client:m[1],slot:m[2]}:null;
}
var TINY_JPEG="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==";

/* ---------- Reader ---------- */
function adBox(ad){
 var info=adsenseInfo(ad);
 if(info){
  var gbox=el("div");gbox.className="ald-ad ald-adsense notranslate";
  gbox.setAttribute("translate","no");
  gbox.style.cssText="margin:10px auto;width:min(320px,86vw);min-height:118px;overflow:hidden;text-align:center";
  var glab=el("div","Advertisement");
  glab.style.cssText="font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin-bottom:6px;font-weight:700;pointer-events:none";
  var ins=el("ins");ins.className="adsbygoogle";
  ins.style.cssText="display:block;width:min(320px,86vw);height:100px;margin:0 auto";
  ins.setAttribute("data-ad-client",info.client);
  ins.setAttribute("data-ad-slot",info.slot);
  ins.setAttribute("data-ad-format","auto");
  ins.setAttribute("data-full-width-responsive","true");
  gbox.appendChild(glab);gbox.appendChild(ins);
  setTimeout(function(){try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}},0);
  return gbox;
 }
 var box=el("div");box.className="ald-ad notranslate";
 box.setAttribute("translate","no");
 box.style.cssText="margin:10px auto;width:min(320px,86vw);height:118px;overflow:hidden;text-align:center";
 var lab=el("div",ad.label||"Advertisement");
 lab.style.cssText="font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin-bottom:6px;font-weight:700;pointer-events:none";
 var a=el("a");a.href=ad.link_url;
 var sameSite=false;
 try{sameSite=new URL(ad.link_url,location.href).origin===location.origin;}catch(e){}
 if(!sameSite)a.target="_blank";
 a.rel="sponsored noopener noreferrer";
 a.setAttribute("aria-label",ad.label||"Advertisement");
 a.style.cssText="display:block;position:relative;z-index:2;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent";
 var img=el("img");img.src=ad.photo_data;img.alt=ad.label||"Advertisement";
 img.loading="lazy";img.decoding="async";img.draggable=false;
 /* pointer-events none: photo-enlarge handler must not steal ad tap */
 img.width=320;img.height=100;img.style.cssText="width:min(320px,86vw);height:100px;object-fit:cover;border-radius:10px;display:block;margin:0 auto;pointer-events:none";
 a.appendChild(lab);a.appendChild(img);box.appendChild(a);
 return box;
}
var DEMO_AD={label:"Advertisement",link_url:"https://americalifedaily.online/advertise.html",photo_data:"/assets/ald-demo-ad.svg",enabled:true};
function makeSlot(ad,id){
 var slot=el("div");slot.id=id;slot.className="ald-ad-slot";
 slot.style.cssText="grid-column:1/-1;width:100%;clear:both";
 slot.appendChild(adBox(ad));return slot;
}
function after(node,slot){
 if(node&&node.parentElement){node.parentElement.insertBefore(slot,node.nextSibling);return true;}
 return false;
}
function placeInFeed(container,slot){
 var cards=container.querySelectorAll(":scope > .card");
 if(!cards.length)return false;
 /* 9.9.54 LOCKED: never at top — at least 6 news cards above the ad.
    Dynamic feed rebuilds can strand the slot at the top, so re-check
    and move it down whenever fewer than 6 cards sit above it. */
 var before=0;
 if(slot.parentElement===container){
  for(var i=0;i<cards.length;i++){
   if(cards[i].compareDocumentPosition(slot)&
      Node.DOCUMENT_POSITION_FOLLOWING)before++;
  }
  if(before>=6)return true;
 }
 if(cards.length>6)return after(cards[5],slot);
 container.appendChild(slot);return true; /* fewer news: feed end */
}
function placeReader(ads){
 /* 9.9.54 LOCKED: remove old reserved sponsor box — ONE banner only. */
 document.querySelectorAll(".ad-slot").forEach(function(d){d.remove();});
 var ad=(ads||[]).find(function(x){return x&&x.enabled!==false&&adsenseInfo(x);})||
  (ads||[]).find(function(x){return x&&x.enabled!==false&&!isAdsense(x)&&validLink(x.link_url)&&validPhoto(x.photo_data);})||DEMO_AD;
 /* 9.9.54 LOCKED: ONE small ad per page only — remove any duplicate slot. */
 ["ald-ad-slot-2","ald-ad-slot-3"].forEach(function(id){
  var d=document.getElementById(id);if(d)d.remove();});
 var slot=document.getElementById("ald-ad-slot-1")||makeSlot(ad,"ald-ad-slot-1");
 var story=document.getElementById("community-article")||
  document.querySelector("article .article-body")||
  document.querySelector("article.body");
 if(story&&story.textContent.trim().length>80){
  /* 9.9.54 LOCKED: story ad in empty space BELOW share buttons,
     in page flow — never covers content. */
  var bars=document.querySelectorAll(".ald-share-end,.ald-share");
  var bar=bars.length?bars[bars.length-1]:null;
  if(bar&&bar.parentElement){
   if(slot.previousElementSibling!==bar)
    bar.parentElement.insertBefore(slot,bar.nextSibling);
  }else if(slot.parentElement!==story)story.appendChild(slot);
  return true;
 }
 var feed=document.getElementById("unified-feed");
 if(feed&&placeInFeed(feed,slot))return true;
 var grid=document.querySelector("main .cards")||document.querySelector(".cards");
 if(grid&&placeInFeed(grid,slot))return true;
 var main=document.querySelector("main")||document.querySelector(".wrap");
 if(main){if(slot.parentElement!==main)main.appendChild(slot);return true;}
 return false;
}
function reader(){
 if(/\/(admin|robot|submit|subscribe|unsubscribe|offline|404)\.html/.test(location.pathname)||/^\/(preview|stories)\//.test(location.pathname))return;
 /* 9.9.54: place reserved slot ONCE immediately (demo), then swap
    Admin/AdSense content in the SAME fixed-size slot. No interval,
    no MutationObserver, no repositioning = no first-seconds jitter. */
 placeReader([]);
 rpc("ald_ads_public",{}).then(function(ads){
  var ad=(ads||[]).find(function(x){return x&&x.enabled!==false&&adsenseInfo(x);})||
   (ads||[]).find(function(x){return x&&x.enabled!==false&&!isAdsense(x)&&validLink(x.link_url)&&validPhoto(x.photo_data);});
  var slot=document.getElementById("ald-ad-slot-1");
  if(ad&&slot){slot.textContent="";slot.appendChild(adBox(ad));}
 }).catch(function(){});
}

/* ---------- Admin ---------- */
function compress(img){
 var scale=Math.min(1,850/Math.max(img.naturalWidth,img.naturalHeight));
 var w=Math.max(1,Math.round(img.naturalWidth*scale));
 var h=Math.max(1,Math.round(img.naturalHeight*scale));
 var c=document.createElement("canvas");c.width=w;c.height=h;
 var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);
 x.drawImage(img,0,0,w,h); /* canvas re-encode strips EXIF/GPS */
 var qs=[0.72,0.62,0.52,0.44,0.38,0.32],out="";
 for(var i=0;i<qs.length;i++){out=c.toDataURL("image/jpeg",qs[i]);
  if(out.length<=90000)break;}
 return out;
}
function admin(){
 var panel=document.getElementById("admin-panel");
 var tabs=panel&&panel.querySelector(".admin-tabs");
 if(!panel||!tabs||document.getElementById("tab-ads"))return false;
 /* 9.9.62 LOCKED Admin Ads contrast: explicit light + dark colours.
    Root cause: section used undefined var(--card,#fff) and inputs had
    no background/colour, so dark mode showed white boxes with pale text. */
 if(!document.getElementById("ald-admin-ads-theme")){
  var st=el("style");st.id="ald-admin-ads-theme";
  st.textContent=
  "#admin-ads{background:#fff!important;color:#14213d!important;border-color:#b9c7de!important}"+
  "#admin-ads h3,#admin-ads p,#admin-ads label{color:#14213d!important}"+
  "#admin-ads>p:nth-of-type(2){background:#eff6ff!important;border-color:#93c5fd!important;color:#14213d!important}"+
  "#admin-ads input:not([type=checkbox]){background:#fff!important;color:#14213d!important;border-color:#7c8da6!important;color-scheme:light}"+
  "#admin-ads input::placeholder{color:#5b6b82!important;opacity:1}"+
  "#admin-ads input[type=file]::file-selector-button{background:#e2e8f0;color:#14213d;border:1px solid #94a3b8;border-radius:8px;padding:6px 10px;font-weight:700}"+
  "#admin-ads>div>div{background:#f8fafc!important;color:#14213d!important;border-color:#b9c7de!important}"+
  "#admin-ads>div>div p{color:#14213d!important;overflow-wrap:anywhere}"+
  "#admin-ads>div>div button{background:#e2e8f0!important;color:#14213d!important}"+
  "html[data-theme=dark] #admin-ads{background:#131c2e!important;color:#f2f6ff!important;border-color:#3a4f78!important}"+
  "html[data-theme=dark] #admin-ads h3,html[data-theme=dark] #admin-ads p,html[data-theme=dark] #admin-ads label{color:#f2f6ff!important}"+
  "html[data-theme=dark] #admin-ads>p:nth-of-type(2){background:#0f1d3a!important;border-color:#3a4f78!important;color:#dbe6f7!important}"+
  "html[data-theme=dark] #admin-ads input:not([type=checkbox]){background:#0b1220!important;color:#f2f6ff!important;border-color:#3a4f78!important;color-scheme:dark}"+
  "html[data-theme=dark] #admin-ads input::placeholder{color:#93a5c4!important;opacity:1}"+
  "html[data-theme=dark] #admin-ads input[type=file]::file-selector-button{background:#1a2947;color:#f2f6ff;border-color:#3a4f78}"+
  "html[data-theme=dark] #admin-ads>div>div{background:#0f1830!important;color:#f2f6ff!important;border-color:#3a4f78!important}"+
  "html[data-theme=dark] #admin-ads>div>div p{color:#dbe6f7!important}"+
  "html[data-theme=dark] #admin-ads>div>div button{background:#1a2947!important;color:#f2f6ff!important}"+
  "@media(prefers-color-scheme:dark){"+
  "html:not([data-theme=light]) #admin-ads{background:#131c2e!important;color:#f2f6ff!important;border-color:#3a4f78!important}"+
  "html:not([data-theme=light]) #admin-ads h3,html:not([data-theme=light]) #admin-ads p,html:not([data-theme=light]) #admin-ads label{color:#f2f6ff!important}"+
  "html:not([data-theme=light]) #admin-ads>p:nth-of-type(2){background:#0f1d3a!important;border-color:#3a4f78!important;color:#dbe6f7!important}"+
  "html:not([data-theme=light]) #admin-ads input:not([type=checkbox]){background:#0b1220!important;color:#f2f6ff!important;border-color:#3a4f78!important;color-scheme:dark}"+
  "html:not([data-theme=light]) #admin-ads input::placeholder{color:#93a5c4!important;opacity:1}"+
  "html:not([data-theme=light]) #admin-ads input[type=file]::file-selector-button{background:#1a2947;color:#f2f6ff;border-color:#3a4f78}"+
  "html:not([data-theme=light]) #admin-ads>div>div{background:#0f1830!important;color:#f2f6ff!important;border-color:#3a4f78!important}"+
  "html:not([data-theme=light]) #admin-ads>div>div p{color:#dbe6f7!important}"+
  "html:not([data-theme=light]) #admin-ads>div>div button{background:#1a2947!important;color:#f2f6ff!important}}"+
  "#admin-ads textarea{background:#fff!important;color:#14213d!important;border-color:#7c8da6!important}"+
  "#admin-ads .ald-adsense-box{background:#f0fdf4!important;color:#14213d!important;border-color:#16a34a!important}"+
  "#admin-ads .ald-adsense-box p,#admin-ads .ald-adsense-box label{color:#14213d!important}"+
  "html[data-theme=dark] #admin-ads textarea{background:#0b1220!important;color:#f2f6ff!important;border-color:#3a4f78!important}"+
  "html[data-theme=dark] #admin-ads .ald-adsense-box{background:#0c2417!important;color:#f2f6ff!important;border-color:#16a34a!important}"+
  "html[data-theme=dark] #admin-ads .ald-adsense-box p,html[data-theme=dark] #admin-ads .ald-adsense-box label{color:#f2f6ff!important}"+
  "@media(prefers-color-scheme:dark){html:not([data-theme=light]) #admin-ads textarea{background:#0b1220!important;color:#f2f6ff!important;border-color:#3a4f78!important}"+
  "html:not([data-theme=light]) #admin-ads .ald-adsense-box{background:#0c2417!important;color:#f2f6ff!important;border-color:#16a34a!important}"+
  "html:not([data-theme=light]) #admin-ads .ald-adsense-box p,html:not([data-theme=light]) #admin-ads .ald-adsense-box label{color:#f2f6ff!important}}";
  document.head.appendChild(st);
 }
 var tab=el("button","📣 Ads");tab.type="button";tab.id="tab-ads";
 tab.className="admin-tab";tab.setAttribute("role","tab");
 tab.style.cssText="background:linear-gradient(135deg,#0a7d2c,#16a34a);color:#fff;border-color:#0a7d2c";
 tabs.appendChild(tab);
 var sec=el("section");sec.id="admin-ads";sec.style.display="none";
 sec.style.cssText="display:none;max-width:640px;margin:14px auto;padding:18px;border-radius:18px;border:1.5px solid #c6d2e6;background:var(--card,#fff);color:inherit;box-sizing:border-box";
 var h=el("h3","📣 Ads / বিজ্ঞাপন (Owner only)");
 h.style.cssText="margin:0 0 6px;font-size:21px";sec.appendChild(h);
 sec.appendChild(el("p","ছবি + link দিন। Reader ছবিতে click করলে link নতুন tab-এ খুলবে। Label: Advertisement."));
 var dir=el("p","📐 AdSense slot: mobile 320×100, desktop 728×90. Best photo size 1200×628 (সবচেয়ে ভালো ছবির size)। এই size-এর ছবি দিলে সব page-এ সুন্দর দেখাবে। Ad সব reader page-এ (home, story, category, search, language) খবরের নিচে যাবে, page-এর একদম উপরে নয়।");
 dir.style.cssText="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:12px;font-weight:700;line-height:1.6";
 sec.appendChild(dir);
 /* 9.9.66 LOCKED: AdSense code box — paste once, reaches every page. */
 var gBox=el("div");gBox.className="ald-adsense-box";
 gBox.style.cssText="border:2px solid #16a34a;border-radius:14px;padding:14px;margin:14px 0";
 var gH=el("h3","🟢 Google AdSense Code / AdSense কোড");
 gH.style.cssText="margin:0 0 6px;font-size:19px";gBox.appendChild(gH);
 gBox.appendChild(el("p","Google AdSense থেকে পাওয়া ad code-টা এখানে paste করে Save করুন। একবার Save করলেই সব reader page-এর (home, story, category, search, language) ad জায়গায় Google ad যাবে। Demo/Admin ছবির ad-এর বদলে AdSense ad দেখাবে (On থাকলে)।"));
 var gCode=document.createElement("textarea");gCode.id="ald-adsense-code";
 gCode.rows=6;gCode.placeholder='AdSense code এখানে paste করুন (data-ad-slot সহ ad unit code)';
 gCode.style.cssText="width:100%;font-size:14px;padding:10px;margin:6px 0;box-sizing:border-box;border-radius:12px;border:1.5px solid #94a3b8;font-family:monospace";
 gBox.appendChild(el("label","📋 AdSense code"));gBox.appendChild(gCode);
 var gOnWrap=el("label");var gOn=document.createElement("input");
 gOn.type="checkbox";gOn.checked=true;gOn.style.cssText="width:22px;height:22px";
 gOnWrap.appendChild(gOn);gOnWrap.appendChild(document.createTextNode(" ✅ On / AdSense চালু রাখুন"));
 gOnWrap.style.cssText="display:flex;align-items:center;gap:10px;font-weight:800;min-height:48px";
 gBox.appendChild(gOnWrap);
 var gMsg=el("p","");gBox.appendChild(gMsg);
 var gSave=el("button","💾 Save AdSense Code / কোড Save করুন");gSave.type="button";
 gSave.style.cssText="width:100%;min-height:54px;border:0;border-radius:999px;background:#16a34a;color:#fff;font-weight:900;font-size:17px;cursor:pointer;margin:6px 0";
 gBox.appendChild(gSave);
 var gDel=el("button","🗑 AdSense code সরান");gDel.type="button";
 gDel.style.cssText="width:100%;min-height:48px;border:0;border-radius:999px;background:#fee2e2;color:#b91c1c;font-weight:800;cursor:pointer;display:none";
 gBox.appendChild(gDel);
 sec.appendChild(gBox);
 var owner=document.createElement("input");
 owner.type="password";owner.placeholder="Owner password";
 owner.autocomplete="current-password";
 owner.value=window.__aldOwnerPw||"";
 var file=document.createElement("input");
 file.type="file";file.accept="image/jpeg,image/png,image/webp";
 var link=document.createElement("input");
 link.type="url";link.placeholder="https://example.com/offer";
 var label=document.createElement("input");
 label.type="text";label.value="Advertisement";label.maxLength=60;
 var onWrap=el("label");var on=document.createElement("input");
 on.type="checkbox";on.checked=true;on.style.cssText="width:22px;height:22px";
 onWrap.appendChild(on);onWrap.appendChild(document.createTextNode(" ✅ On / চালু রাখুন"));
 onWrap.style.cssText="display:flex;align-items:center;gap:10px;font-weight:800;min-height:48px";
 var preview=el("img");preview.alt="Ad preview";
 preview.style.cssText="display:none;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:10px 0";
 [owner,file,link,label].forEach(function(i){
  i.style.cssText="width:100%;min-height:50px;font-size:16px;padding:10px;margin:6px 0;box-sizing:border-box;border-radius:12px;border:1.5px solid #94a3b8";});
 sec.appendChild(el("label","🔒 Owner password"));sec.appendChild(owner);
 sec.appendChild(el("label","📱 Ad photo / ছবি"));sec.appendChild(file);
 sec.appendChild(preview);
 sec.appendChild(el("label","🔗 Link (https)"));sec.appendChild(link);
 sec.appendChild(el("label","🏷️ Label"));sec.appendChild(label);
 sec.appendChild(onWrap);
 var msg=el("p","");sec.appendChild(msg);
 var save=el("button","💾 Save Ad / Ad Save করুন");save.type="button";
 save.style.cssText="width:100%;min-height:54px;border:0;border-radius:999px;background:#0a7d2c;color:#fff;font-weight:900;font-size:17px;cursor:pointer";
 sec.appendChild(save);
 var list=el("div");list.style.cssText="margin-top:18px";sec.appendChild(list);
 tabs.parentElement.insertBefore(sec,tabs.nextSibling);
 var photoData="",editId=null;
 function ownerPw(){return owner.value||window.__aldOwnerPw||"";}
 file.addEventListener("change",function(){
  var f=file.files&&file.files[0];if(!f)return;
  var img=new Image();
  img.onload=function(){try{photoData=compress(img);
    preview.src=photoData;preview.style.display="block";
    msg.textContent="✅ Preview ready. Link দিয়ে Save করুন।";}
   catch(e){msg.textContent="❌ Photo could not be read.";}
   URL.revokeObjectURL(img.src);};
  img.src=URL.createObjectURL(f);
 });
 var gId=null;
 function render(ads){
  list.textContent="";
  var gAd=(ads||[]).find(function(x){return adsenseInfo(x);});
  if(gAd){gId=gAd.id;var gi=adsenseInfo(gAd);
   if(!gCode.value)gCode.value='<ins class="adsbygoogle" style="display:block" data-ad-client="'+gi.client+'" data-ad-slot="'+gi.slot+'" data-ad-format="auto" data-full-width-responsive="true"></ins>';
   gOn.checked=!!gAd.enabled;gDel.style.display="block";
   gMsg.textContent=(gAd.enabled?"✅ AdSense code বসানো আছে, On — সব page-এ যাচ্ছে।":"⏸️ AdSense code বসানো আছে, Off আছে।")+" Slot: "+gi.slot;
  }else{gId=null;gDel.style.display="none";
   gMsg.textContent="এখনো AdSense code বসানো হয়নি। Code paste করে Save করুন।";}
  (ads||[]).filter(function(x){return !isAdsense(x);}).forEach(function(ad){
   var card=el("div");
   card.style.cssText="border:1.5px solid #c6d2e6;border-radius:14px;padding:12px;margin:10px 0";
   if(validPhoto(ad.photo_data)){var im=el("img");im.src=ad.photo_data;
    im.alt=ad.label||"Advertisement";
    im.style.cssText="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px";
    card.appendChild(im);}
   card.appendChild(el("p",(ad.enabled?"✅ On":"⏸️ Off")+" · "+(ad.label||"Advertisement")));
   card.appendChild(el("p",ad.link_url||""));
   var row=el("div");row.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
   var ed=el("button","✏️ Edit");ed.type="button";
   var tog=el("button",ad.enabled?"⏸️ Off করুন":"✅ On করুন");tog.type="button";
   var del=el("button","🗑 Delete");del.type="button";
   [ed,tog,del].forEach(function(b){
    b.style.cssText="min-height:48px;padding:10px 16px;border-radius:999px;border:0;font-weight:800;cursor:pointer";});
   del.style.background="#fee2e2";del.style.color="#b91c1c";
   ed.addEventListener("click",function(){
    editId=ad.id;photoData=ad.photo_data||"";
    preview.src=photoData;preview.style.display=photoData?"block":"none";
    link.value=ad.link_url||"";label.value=ad.label||"Advertisement";
    on.checked=!!ad.enabled;
    msg.textContent="✏️ Edit হচ্ছে — বদলে Save করুন।";
    sec.scrollIntoView({behavior:"smooth"});});
   tog.addEventListener("click",function(){
    rpc("ald_admin_ads_save",{p_owner_password:ownerPw(),p_id:ad.id,
     p_photo_data:ad.photo_data,p_link_url:ad.link_url,
     p_label:ad.label||"Advertisement",p_enabled:!ad.enabled})
    .then(load).catch(function(e){msg.textContent="❌ "+e.message;});});
   del.addEventListener("click",function(){
    if(!confirm("এই ad delete করবেন?"))return;
    rpc("ald_admin_ads_delete",{p_owner_password:ownerPw(),p_id:ad.id})
    .then(load).catch(function(e){msg.textContent="❌ "+e.message;});});
   row.appendChild(ed);row.appendChild(tog);row.appendChild(del);
   card.appendChild(row);list.appendChild(card);
  });
  if(!(ads||[]).filter(function(x){return !isAdsense(x);}).length)list.appendChild(el("p","এখনো Admin ছবির ad নেই — reader-এ demo Advertise With Us ad দেখাচ্ছে। উপরে ছবি+link Save করলে demo বদলে আপনার ad যাবে।"));
 }
 function load(){
  if(!ownerPw()){msg.textContent="🔒 Owner password দিয়ে Save/List দেখুন।";return;}
  rpc("ald_admin_ads_list",{p_owner_password:ownerPw()})
   .then(render).catch(function(e){
    msg.textContent="❌ "+e.message+" (SQL run বাকি থাকলে এমন হবে)";});
 }
 gSave.addEventListener("click",function(){
  if(!ownerPw()){gMsg.textContent="❌ নিচে Owner password দিন, তারপর Save করুন।";owner.focus();return;}
  var info=parseAdsense(gCode.value);
  if(!info.client){gMsg.textContent="❌ Code-এ ca-pub- নম্বর পাইনি। পুরো AdSense code paste করুন।";return;}
  if(!info.slot){gMsg.textContent="❌ Code-এ data-ad-slot পাইনি। AdSense-এর Ads → By ad unit থেকে তৈরি ad-এর code দিন (শুধু head code-এ slot থাকে না)।";return;}
  gSave.disabled=true;gMsg.textContent="⏳ Saving…";
  rpc("ald_admin_ads_save",{p_owner_password:ownerPw(),p_id:gId,
   p_photo_data:TINY_JPEG,
   p_link_url:"https://americalifedaily.online/advertise.html?adsense_client="+info.client+"&adsense_slot="+info.slot,
   p_label:"AdSense",p_enabled:gOn.checked})
  .then(function(){window.__aldOwnerPw=ownerPw();
   gMsg.textContent="✅ AdSense code saved! সব reader page-এর ad জায়গায় Google ad যাবে (On থাকলে)।";load();})
  .catch(function(e){gMsg.textContent="❌ "+e.message;})
  .then(function(){gSave.disabled=false;});
 });
 gDel.addEventListener("click",function(){
  if(!gId||!confirm("AdSense code সরাবেন? Demo/Admin ad ফিরে আসবে।"))return;
  rpc("ald_admin_ads_delete",{p_owner_password:ownerPw(),p_id:gId})
  .then(function(){gCode.value="";gMsg.textContent="✅ AdSense code সরানো হয়েছে।";load();})
  .catch(function(e){gMsg.textContent="❌ "+e.message;});
 });
 save.addEventListener("click",function(){
  if(!ownerPw()){msg.textContent="❌ Owner password দিন।";return;}
  if(!photoData){msg.textContent="❌ আগে ad ছবি বেছে নিন।";return;}
  if(!validLink(link.value.trim())){
   msg.textContent="❌ সঠিক https link দিন।";return;}
  save.disabled=true;msg.textContent="⏳ Saving…";
  rpc("ald_admin_ads_save",{p_owner_password:ownerPw(),p_id:editId,
   p_photo_data:photoData,p_link_url:link.value.trim(),
   p_label:label.value.trim()||"Advertisement",p_enabled:on.checked})
  .then(function(){window.__aldOwnerPw=ownerPw();editId=null;
   msg.textContent="✅ Ad saved! Reader-এ দেখাবে (On থাকলে)।";load();})
  .catch(function(e){msg.textContent="❌ "+e.message;})
  .then(function(){save.disabled=false;});
 });
 function show(){
  var isAds=(location.hash||"").replace(/^#\/?/,"")==="ads";
  sec.style.display=isAds?"block":"none";
  if(isAds){
   var home=document.getElementById("ald-folder-home");
   if(home)home.style.display="none";
   var bar=document.getElementById("ald-folder-bar");
   if(bar)bar.style.display="";
   var title=document.getElementById("ald-folder-title");
   if(title)title.textContent="📁 📣 Ads";
   panel.querySelectorAll("section[id^='admin-']").forEach(function(s){
    if(s!==sec)s.style.display="none";});
  }
 }
 tab.addEventListener("click",function(){
  if(location.hash!=="#/ads")location.hash="/ads";
  setTimeout(function(){show();load();},80);});
 window.addEventListener("hashchange",function(){setTimeout(show,60);});
 setInterval(show,700);show();
 return true;
}
if(/\/admin\.html/.test(location.pathname)){
 if(!admin()){var n=0,t=setInterval(function(){n++;
  if(admin()||n>40)clearInterval(t);},400);}
}else reader();
})();
