/* Stories Version 9.91.67 LOCKED AdSense CODE PLACE (owner pastes AdSense code ONCE in Stories Admin Ads folder; only ca-pub client + slot numbers extracted/stored in separate Stories Supabase ald_stories_adsense, raw pasted script never stored/run; enabled AdSense fills the ONE small labelled slot on every Stories page, else Admin photo ad, else demo fallback; reader-first below content, never popup/cover, never click own ads) + 9.91.57 LOCKED Ads SMALL BANNER (Tanvir screenshot huge cropped poster: ONE small banner per page below story/share, whole visible never cropped, width 100%, height 120px max mobile, object-fit contain, same locked size everywhere incl Admin preview; never big poster again) (Tanvir): separate Stories Admin
   Ads folder owner-only — photo (light, EXIF stripped) + https link,
   Best photo size 1200x628, Advertisement label, On/Off/Edit/Delete.
   Reader: labelled ad below content on all Stories reader pages,
   demo Advertise With Us default, Admin ad overrides, photo click
   opens link new tab rel="sponsored noopener", never popup/cover.
   Stories Supabase only, newspaper untouched. Unlock only Ads. */
(function(){
"use strict";
if(window.__aldStoriesAds)return;window.__aldStoriesAds=1;
var KEY="sb_publishable_fEwdcLPdWTKhmoMWJ2HU5Q_s-UIvcWJ";
var BASE="https://fvwruafwbvocowxyyjqw.supabase.co/rest/v1/rpc/";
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

/* ---------- Reader ---------- */
var DEMO_AD={label:"Advertisement",
 link_url:"https://americalifedaily.online/stories/contact.html?subject=Advertise%20on%20Stories",
 photo_data:"/stories/ald-stories-demo-ad.svg",enabled:true};
var chosen=null,adsense=null;
function validClient(c){return /^ca-pub-[0-9]{10,20}$/.test(c||"");}
function validSlot(x){return /^[0-9]{5,20}$/.test(x||"");}
function loadAdsenseScript(client){
 if(document.querySelector('script[src*="pagead2.googlesyndication.com"]'))return;
 var sc=document.createElement("script");sc.async=true;
 sc.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+encodeURIComponent(client);
 sc.crossOrigin="anonymous";document.head.appendChild(sc);}
function adsenseBox(){
 var box=el("div");box.className="ald-stories-ad notranslate";
 box.setAttribute("translate","no");
 box.style.cssText="margin:14px auto!important;width:100%!important;max-width:640px!important;text-align:center!important;overflow:hidden!important";
 var lab=el("div","Advertisement");
 lab.style.cssText="font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin-bottom:6px;font-weight:700";
 box.appendChild(lab);
 var ins=document.createElement("ins");ins.className="adsbygoogle";
 ins.style.cssText="display:block!important;width:100%!important;max-width:640px!important;height:120px!important;max-height:120px!important;overflow:hidden!important";
 ins.setAttribute("data-ad-client",adsense.client);
 ins.setAttribute("data-ad-slot",adsense.slot);
 ins.setAttribute("data-ad-format","horizontal");
 ins.setAttribute("data-full-width-responsive","false");
 box.appendChild(ins);
 loadAdsenseScript(adsense.client);
 setTimeout(function(){try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}},60);
 return box;
}
function adBox(ad){
 var box=el("div");box.className="ald-stories-ad notranslate";
 box.setAttribute("translate","no");
 box.style.cssText="margin:14px auto!important;width:100%!important;max-width:640px!important;text-align:center!important;overflow:hidden!important";
 var lab=el("div",ad.label||"Advertisement");
 lab.style.cssText="font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin-bottom:6px;font-weight:700";
 var a=el("a");a.href=ad.link_url;a.target=(ad===DEMO_AD?"_self":"_blank");a.style.cssText="display:block!important;width:100%!important;height:120px!important;max-height:120px!important;overflow:hidden!important;border-radius:12px!important;background:linear-gradient(135deg,#14213d,#0a7d2c)!important";
 a.rel="sponsored noopener noreferrer";
 a.setAttribute("aria-label",ad.label||"Advertisement");
 var img=el("img");img.src=ad.photo_data;img.alt=ad.label||"Advertisement";
 img.loading="lazy";img.decoding="async";img.width=1200;img.height=628;
 img.style.cssText="width:100%!important;height:120px!important;max-width:100%!important;max-height:120px!important;aspect-ratio:auto!important;object-fit:contain!important;object-position:center!important;border-radius:12px!important;display:block!important;margin:0 auto!important";
 a.appendChild(img);box.appendChild(lab);box.appendChild(a);
 return box;
}
function fillSlots(){
 if(!chosen)return;
 var slots=[].slice.call(document.querySelectorAll(".ald-ad-slot,.ad-slot"));
 var target=slots.filter(function(s){var d=s.closest("dialog");return (d&&d.open)||s.closest("#r-body,.storypage");})[0]||slots.filter(function(s){return !s.closest("dialog");})[0]||slots[0];
 slots.forEach(function(s){
  if(s!==target){s.style.display="none";return;}
  s.style.display="";if(s.dataset.aldStoriesAd==="1")return;
  s.dataset.aldStoriesAd="1";s.removeAttribute("style");
  s.style.cssText="border:0!important;background:none!important;opacity:1!important;padding:0!important;margin:0 auto!important;width:100%!important;max-width:640px!important;overflow:hidden!important";
  s.textContent="";s.appendChild(adsense?adsenseBox():adBox(chosen));});
 if(!document.querySelector(".ald-ad-slot,.ad-slot,#ald-stories-ad-slot")){
  var main=document.querySelector("main");
  if(main){var slot=el("div");slot.id="ald-stories-ad-slot";
   slot.appendChild(adsense?adsenseBox():adBox(chosen));main.appendChild(slot);}}
}
function reader(){
 rpc("ald_stories_adsense_public",{}).then(function(a){
  if(a&&a.enabled!==false&&validClient(a.client)&&validSlot(a.slot))adsense=a;
 }).catch(function(){}).then(function(){
 rpc("ald_stories_ads_public",{}).then(function(ads){
  chosen=(ads||[]).find(function(x){return x&&x.enabled!==false&&
   validLink(x.link_url)&&validPhoto(x.photo_data);})||DEMO_AD;
  fillSlots();
 }).catch(function(){chosen=DEMO_AD;fillSlots();});
 });
 /* reader dialog ad-slot is created when a story opens */
 setInterval(fillSlots,800);
}

/* ---------- Admin (Stories review.html) ---------- */
function compress(img){
 var scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
 var w=Math.max(1,Math.round(img.naturalWidth*scale));
 var h=Math.max(1,Math.round(img.naturalHeight*scale));
 var c=document.createElement("canvas");c.width=w;c.height=h;
 var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);
 x.drawImage(img,0,0,w,h); /* canvas re-encode strips EXIF/GPS */
 var qs=[0.72,0.62,0.52,0.44,0.38,0.32],out="";
 for(var i=0;i<qs.length;i++){out=c.toDataURL("image/jpeg",qs[i]);
  if(out.length<=120000)break;}
 return out;
}
function storedPw(){
 try{var s=sessionStorage.getItem("ald-admin-session-pw");if(s)return s;
  var j=JSON.parse(localStorage.getItem("ald-stories-admin-session-v1")||"null");
  return (j&&j.pw)||"";}catch(e){return "";}
}
function admin(){
 var panel=document.getElementById("admin-panel");
 var tabs=document.getElementById("folder-tabs");
 if(!panel||!tabs||document.getElementById("tab-stories-ads"))return false;
 var tab=el("button","📣 Ads");tab.type="button";tab.id="tab-stories-ads";
 tab.className="admin-tab";tab.setAttribute("data-folder","ads");
 tab.style.cssText="background:linear-gradient(135deg,#0a7d2c,#16a34a);color:#fff;border-color:#0a7d2c";
 tabs.appendChild(tab);
 var sec=el("section");sec.className="admin-section";
 sec.setAttribute("data-section","ads");sec.hidden=true;
 var back=el("button","← All Admin Folders");back.type="button";
 back.className="back-folders";sec.appendChild(back);
 sec.appendChild(el("h2","📣 Ads / বিজ্ঞাপন (Owner only)"));
 sec.appendChild(el("p","ছবি + link দিন। Reader ছবিতে click করলে link নতুন tab-এ খুলবে। Label: Advertisement."));
 var dir=el("p","📐 Best photo size 1200×628 (সবচেয়ে ভালো ছবির size)। এই size-এর ছবি দিলে সব page-এ সুন্দর দেখাবে। Ad সব Stories reader page-এ content-এর নিচে যাবে।");
 dir.style.cssText="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:12px;font-weight:700;line-height:1.6;color:#14213d";
 sec.appendChild(dir);
 /* --- AdSense code place (paste once, applies to all Stories slots) --- */
 var asBox=el("div");
 asBox.style.cssText="border:2px solid #0a7d2c;border-radius:14px;padding:14px;margin:12px 0;background:rgba(10,125,44,.06)";
 asBox.appendChild(el("h3","💰 Google AdSense Code / AdSense কোড (একবার বসান)"));
 asBox.appendChild(el("p","AdSense থেকে পাওয়া পুরো code এখানে paste করে Save করুন — একবারই। তাহলে সব Stories page-এর ad জায়গায় AdSense ad যাবে। Code না থাকলে/Off থাকলে নিচের ছবির ad বা demo ad দেখাবে। নিজের ad-এ নিজে কখনো click করবেন না।"));
 var asCode=document.createElement("textarea");
 asCode.placeholder="এখানে AdSense code paste করুন (script + ins code)";
 asCode.rows=5;
 asCode.style.cssText="width:100%;font-size:14px;padding:10px;margin:6px 0;box-sizing:border-box;border-radius:12px;border:1.5px solid #94a3b8";
 var asOnWrap=el("label");var asOn=document.createElement("input");
 asOn.type="checkbox";asOn.checked=true;asOn.style.cssText="width:22px;height:22px";
 asOnWrap.appendChild(asOn);
 asOnWrap.appendChild(document.createTextNode(" ✅ AdSense On / চালু রাখুন"));
 asOnWrap.style.cssText="display:flex;align-items:center;gap:10px;font-weight:800;min-height:48px";
 var asMsg=el("p","");var asStatus=el("p","");
 var asSave=el("button","💾 AdSense Code Save করুন");asSave.type="button";
 asSave.style.cssText="width:100%;min-height:54px;border:0;border-radius:999px;background:#0a7d2c;color:#fff;font-weight:900;font-size:17px;cursor:pointer;margin:6px 0";
 var asDel=el("button","🗑 AdSense Code মুছে ফেলুন");asDel.type="button";
 asDel.style.cssText="width:100%;min-height:48px;border:0;border-radius:999px;background:#fee2e2;color:#b91c1c;font-weight:800;cursor:pointer";
 asBox.appendChild(asStatus);asBox.appendChild(asCode);
 asBox.appendChild(asOnWrap);asBox.appendChild(asSave);
 asBox.appendChild(asDel);asBox.appendChild(asMsg);
 sec.appendChild(asBox);
 var owner=document.createElement("input");
 owner.type="password";owner.placeholder="Owner password";
 owner.autocomplete="current-password";owner.value=storedPw();
 var file=document.createElement("input");
 file.type="file";file.accept="image/jpeg,image/png,image/webp";
 var link=document.createElement("input");
 link.type="url";link.placeholder="https://example.com/offer";
 var label=document.createElement("input");
 label.type="text";label.value="Advertisement";label.maxLength=60;
 var onWrap=el("label");var on=document.createElement("input");
 on.type="checkbox";on.checked=true;on.style.cssText="width:22px;height:22px";
 onWrap.appendChild(on);
 onWrap.appendChild(document.createTextNode(" ✅ On / চালু রাখুন"));
 onWrap.style.cssText="display:flex;align-items:center;gap:10px;font-weight:800;min-height:48px";
 var preview=el("img");preview.alt="Ad preview";
 preview.style.cssText="display:none;width:100%;height:120px;max-height:120px;object-fit:contain;border-radius:12px;margin:10px 0;background:#14213d";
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
 panel.appendChild(sec);
 var photoData="",editId=null;
 function ownerPw(){return owner.value||storedPw();}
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
 function render(ads){
  list.textContent="";
  (ads||[]).forEach(function(ad){
   var card=el("div");
   card.style.cssText="border:1.5px solid #c6d2e6;border-radius:14px;padding:12px;margin:10px 0";
   if(validPhoto(ad.photo_data)){var im=el("img");im.src=ad.photo_data;
    im.alt=ad.label||"Advertisement";
    im.style.cssText="width:100%;height:120px;max-height:120px;object-fit:contain;border-radius:10px;background:#14213d";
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
    rpc("ald_stories_admin_ads_save",{p_password:ownerPw(),p_id:ad.id,
     p_photo_data:ad.photo_data,p_link_url:ad.link_url,
     p_label:ad.label||"Advertisement",p_enabled:!ad.enabled})
    .then(load).catch(function(e){msg.textContent="❌ "+e.message;});});
   del.addEventListener("click",function(){
    if(!confirm("এই ad delete করবেন?"))return;
    rpc("ald_stories_admin_ads_delete",{p_password:ownerPw(),p_id:ad.id})
    .then(load).catch(function(e){msg.textContent="❌ "+e.message;});});
   row.appendChild(ed);row.appendChild(tog);row.appendChild(del);
   card.appendChild(row);list.appendChild(card);
  });
  if(!(ads||[]).length)list.appendChild(el("p","এখনো Admin ad নেই — reader-এ demo Advertise With Us ad দেখাচ্ছে। উপরে ছবি+link Save করলে demo বদলে আপনার ad যাবে।"));
 }
 function parseAdsense(code){
  var c=(code||"").match(/ca-pub-[0-9]{10,20}/);
  var sl=(code||"").match(/data-ad-slot\s*=\s*["']([0-9]{5,20})["']/);
  return {client:c?c[0]:"",slot:sl?sl[1]:""};
 }
 function loadAdsense(){
  rpc("ald_stories_admin_adsense_get",{p_password:ownerPw()})
   .then(function(a){
    if(a&&validClient(a.client)){
     asStatus.textContent=(a.enabled?"✅ AdSense চালু আছে":"⏸️ AdSense Off আছে")+" · "+a.client+(a.slot?" · slot "+a.slot:" · slot নেই");
     asOn.checked=!!a.enabled;
    }else asStatus.textContent="ℹ️ এখনো AdSense code বসানো নেই — demo/ছবির ad দেখাচ্ছে।";
   }).catch(function(e){
    asStatus.textContent="⚠️ AdSense backend চালু হয়নি ("+e.message+") — Stories AdSense SQL run বাকি থাকলে এমন হবে।";});
 }
 asSave.addEventListener("click",function(){
  if(!ownerPw()){asMsg.textContent="❌ নিচে Owner password দিন।";return;}
  var parsed=parseAdsense(asCode.value);
  if(!validClient(parsed.client)){
   asMsg.textContent="❌ Code-এ ca-pub-… পাওয়া যায়নি। AdSense-এর পুরো code paste করুন।";return;}
  if(!validSlot(parsed.slot)){
   asMsg.textContent="❌ Code-এ data-ad-slot পাওয়া যায়নি। AdSense-এ ad unit বানিয়ে সেই code paste করুন (শুধু Auto ads script-এ slot থাকে না)।";return;}
  asSave.disabled=true;asMsg.textContent="⏳ Saving…";
  rpc("ald_stories_admin_adsense_save",{p_password:ownerPw(),
   p_client:parsed.client,p_slot:parsed.slot,p_enabled:asOn.checked})
  .then(function(){asCode.value="";
   asMsg.textContent="✅ AdSense code saved! সব Stories page-এর ad জায়গায় যাবে (On থাকলে)।";
   loadAdsense();})
  .catch(function(e){asMsg.textContent="❌ "+e.message;})
  .then(function(){asSave.disabled=false;});
 });
 asDel.addEventListener("click",function(){
  if(!ownerPw()){asMsg.textContent="❌ নিচে Owner password দিন।";return;}
  if(!confirm("AdSense code মুছে ফেলবেন? Demo/ছবির ad ফিরে আসবে।"))return;
  rpc("ald_stories_admin_adsense_delete",{p_password:ownerPw()})
   .then(function(){asMsg.textContent="✅ AdSense code মুছে ফেলা হয়েছে।";loadAdsense();})
   .catch(function(e){asMsg.textContent="❌ "+e.message;});
 });
 function load(){
  if(!ownerPw()){msg.textContent="🔒 Owner password দিয়ে Save/List দেখুন।";return;}
  loadAdsense();
  rpc("ald_stories_admin_ads_list",{p_password:ownerPw()})
   .then(render).catch(function(e){
    msg.textContent="❌ "+e.message+" (Stories Ads SQL run বাকি থাকলে এমন হবে)";});
 }
 save.addEventListener("click",function(){
  if(!ownerPw()){msg.textContent="❌ Owner password দিন।";return;}
  if(!photoData){msg.textContent="❌ আগে ad ছবি বেছে নিন।";return;}
  if(!validLink(link.value.trim())){
   msg.textContent="❌ সঠিক https link দিন।";return;}
  save.disabled=true;msg.textContent="⏳ Saving…";
  rpc("ald_stories_admin_ads_save",{p_password:ownerPw(),p_id:editId,
   p_photo_data:photoData,p_link_url:link.value.trim(),
   p_label:label.value.trim()||"Advertisement",p_enabled:on.checked})
  .then(function(){editId=null;
   msg.textContent="✅ Ad saved! Reader-এ দেখাবে (On থাকলে)।";load();})
  .catch(function(e){msg.textContent="❌ "+e.message;})
  .then(function(){save.disabled=false;});
 });
 tab.addEventListener("click",function(){
  document.querySelectorAll(".admin-section").forEach(function(x){
   x.hidden=x!==sec;});
  tabs.hidden=true;window.scrollTo(0,0);
  if(!owner.value)owner.value=storedPw();
  load();});
 back.addEventListener("click",function(){
  sec.hidden=true;tabs.hidden=false;window.scrollTo(0,0);});
 return true;
}
if(/\/stories\/review\.html/.test(location.pathname)){
 if(!admin()){var n=0,t=setInterval(function(){n++;
  if(admin()||n>40)clearInterval(t);},400);}
}else if(/^\/stories\//.test(location.pathname))reader();
})();
