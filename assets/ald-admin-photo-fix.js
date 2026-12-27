/* Version 9.9.42 LOCKED Replace Photo modal exit (Tanvir): clear top ✕,
   bottom Cancel, tap outside, phone Back and Escape close; panel scrolls
   inside. Credit presets from 9.9.41 kept. Unlock only modal, re-lock. */
(function(){
"use strict";
var KEY="sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
var BASE="https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/";
function pw(){try{return sessionStorage.getItem("ald-admin-session-pw")||"";}catch(e){return "";}}
function rpc(name,body){
 return fetch(BASE+name,{method:"POST",headers:{"apikey":KEY,
  "Authorization":"Bearer "+KEY,"Content-Type":"application/json"},
  body:JSON.stringify(body||{})}).then(function(r){
  return r.text().then(function(t){var d=null;
   try{d=t?JSON.parse(t):null;}catch(e){}
   if(!r.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+r.status));
   return d;});});
}
function el(tag,cls,text){var e=document.createElement(tag);
 if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
var rowsByTitle={};
function remember(rows){
 (rows||[]).forEach(function(r){
  if(!r||!r.id||!r.title)return;
  var k=r.title.trim().toLowerCase();
  rowsByTitle[k]=rowsByTitle[k]||[];
  if(!rowsByTitle[k].some(function(x){return x.id===r.id;}))
   rowsByTitle[k].push(r);
 });
}
function loadRows(){
 if(!pw())return Promise.resolve();
 var jobs=[
  rpc("ald_admin_pending",{p_password:pw()}).then(remember).catch(function(){}),
  rpc("ald_admin_hold",{p_password:pw()}).then(remember).catch(function(){}),
  rpc("ald_approved_light_page",{p_limit:50,p_offset:0}).then(remember).catch(function(){})
 ];
 if(window.__aldOwnerPw)jobs.push(
  rpc("ald_admin_rejected",{p_password:pw(),
   p_owner_password:window.__aldOwnerPw}).then(remember).catch(function(){}));
 return Promise.all(jobs);
}
function compress(img){
 var scale=Math.min(1,850/Math.max(img.naturalWidth,img.naturalHeight));
 var w=Math.max(1,Math.round(img.naturalWidth*scale));
 var h=Math.max(1,Math.round(img.naturalHeight*scale));
 var c=document.createElement("canvas");c.width=w;c.height=h;
 var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);
 x.drawImage(img,0,0,w,h); /* canvas re-encode strips EXIF/GPS */
 var qs=[0.72,0.62,0.52,0.44,0.38,0.32],out="";
 for(var i=0;i<qs.length;i++){out=c.toDataURL("image/jpeg",qs[i]);
  if(out.length<=90000)break;} /* ~65KB binary, light */
 return out;
}
function openFix(row,card){
 var old=document.getElementById("ald-photo-fix");if(old)old.remove();
 var box=el("div");box.id="ald-photo-fix";
 box.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box";
 var panel=el("div");
 panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");
 panel.style.cssText="background:#fff;color:#14213d;max-width:520px;width:100%;max-height:92vh;max-height:92dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;border-radius:20px;padding:0 20px 20px;box-sizing:border-box;font-family:Arial,sans-serif";
 var head=el("div");
 head.style.cssText="position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;padding:14px 0 10px;margin:0 -4px";
 var title=el("h3",null,"🖼️ ছবি বদলান / Replace Photo");
 title.style.cssText="margin:0;font-size:21px;line-height:1.25";
 var topClose=el("button",null,"✕");topClose.type="button";
 topClose.setAttribute("aria-label","Close / বন্ধ করুন");
 topClose.style.cssText="flex:none;width:48px;height:48px;border:0;border-radius:50%;background:#e8112d;color:#fff;font-size:24px;font-weight:900;line-height:1;cursor:pointer;box-shadow:0 6px 16px rgba(232,17,45,.35)";
 head.appendChild(title);head.appendChild(topClose);panel.appendChild(head);
 panel.appendChild(el("p",null,row.title||""));
 var preview=document.createElement("img");
 preview.alt="Photo preview";
 preview.style.cssText="display:none;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:10px 0";
 panel.appendChild(preview);
 var file=document.createElement("input");
 file.type="file";file.accept="image/jpeg,image/png,image/webp";
 file.style.cssText="width:100%;min-height:48px;font-size:16px";
 panel.appendChild(el("label",null,"📱 Phone থেকে ছবি / Upload from phone"));
 panel.appendChild(file);
 var auto=el("button",null,"✨ Auto credited photo (Wikimedia)");
 auto.type="button";
 auto.style.cssText="width:100%;min-height:52px;margin:10px 0;border:0;border-radius:999px;background:#0066ff;color:#fff;font-weight:900;font-size:16px";
 panel.appendChild(auto);
 panel.appendChild(el("label",null,"✍️ Photo credit / ছবির credit"));
 var credit=document.createElement("input");
 var presets=el("div");presets.className="ald-credit-presets notranslate";
 presets.setAttribute("translate","no");
 presets.style.cssText="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0";
 ["Representative photo: America Life Daily.",
  "Photo: America Life Daily.",
  "Illustration: America Life Daily.",
  "Representative illustration: America Life Daily."].forEach(function(t){
  var chip=el("button","ald-credit-chip",t);chip.type="button";
  chip.style.cssText="min-height:44px;padding:9px 13px;border:1.5px solid #0066ff;border-radius:999px;background:#eaf2ff;color:#003d99;font-weight:800;font-size:14px;cursor:pointer";
  chip.addEventListener("click",function(){credit.value=t;credit.focus();
   msg.textContent="✅ Credit বসেছে। দরকার হলে বদলাতে পারবেন।";});
  presets.appendChild(chip);});
 panel.appendChild(presets);
 credit.type="text";credit.placeholder="Photo: Name / Wikimedia Commons (CC BY 4.0).";
 credit.style.cssText="width:100%;min-height:48px;font-size:16px;padding:10px;box-sizing:border-box;border-radius:12px;border:1.5px solid #94a3b8";
 panel.appendChild(credit);
 var msg=el("p",null,"");panel.appendChild(msg);
 var save=el("button",null,"💾 Save Photo / ছবি Save করুন");
 save.type="button";
 save.style.cssText="width:100%;min-height:54px;margin-top:10px;border:0;border-radius:999px;background:#0a7d2c;color:#fff;font-weight:900;font-size:17px";
 panel.appendChild(save);
 var close=el("button",null,"✕ Cancel / বাতিল করুন");close.type="button";
 close.style.cssText="width:100%;min-height:48px;margin-top:8px;border:0;border-radius:999px;background:#e2e8f0;font-weight:800";
 panel.appendChild(close);
 box.appendChild(panel);document.body.appendChild(box);
 var photoData="";
 function setPhoto(data,creditText){
  photoData=data;preview.src=data;preview.style.display="block";
  if(creditText)credit.value=creditText;
  msg.textContent="✅ Preview ready. Credit দেখে Save করুন।";
 }
 file.addEventListener("change",function(){
  var f=file.files&&file.files[0];if(!f)return;
  var img=new Image();
  img.onload=function(){try{setPhoto(compress(img));}
   catch(e){msg.textContent="❌ Photo could not be read.";}
   URL.revokeObjectURL(img.src);};
  img.src=URL.createObjectURL(f);
 });
 auto.addEventListener("click",function(){
  auto.disabled=true;msg.textContent="⏳ Credited photo খুঁজছি…";
  var q=(row.title||"city skyline").replace(/[^A-Za-z ]/g," ")
   .split(/\s+/).filter(function(w){return w.length>2;}).slice(0,4).join(" ")
   ||"city skyline";
  var api="https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch="
   +encodeURIComponent("filetype:bitmap "+q)
   +"&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime&iiurlwidth=850";
  fetch(api).then(function(r){return r.json();}).then(function(d){
   var pages=Object.values((d.query||{}).pages||{});
   var page=pages.find(function(p){
    var info=(p.imageinfo||[])[0]||{};
    var meta=info.extmetadata||{};
    var lic=((meta.LicenseShortName||{}).value||"");
    return /^(public domain|cc0|cc by)/i.test(lic)
     && (info.mime==="image/jpeg"||info.mime==="image/png")
     && !/(logo|icon|screenshot|collage|triptych)/i.test(p.title||"");
   });
   if(!page)throw new Error("No credited photo found. Phone থেকে ছবি দিন।");
   var info=page.imageinfo[0],meta=info.extmetadata||{};
   var artist=((meta.Artist||{}).value||"Wikimedia Commons")
    .replace(/<[^>]+>/g,"").trim().slice(0,80);
   var lic=((meta.LicenseShortName||{}).value||"").trim();
   return fetch(info.thumburl||info.url).then(function(r){return r.blob();})
    .then(function(blob){
     var img=new Image();
     img.onload=function(){
      setPhoto(compress(img),
       "Representative photo: "+artist+" / Wikimedia Commons ("+lic+").");
      URL.revokeObjectURL(img.src);};
     img.src=URL.createObjectURL(blob);
    });
  }).catch(function(e){msg.textContent="❌ "+e.message;})
   .then(function(){auto.disabled=false;});
 });
 save.addEventListener("click",function(){
  if(!photoData){msg.textContent="❌ আগে ছবি বেছে নিন / Choose a photo first.";return;}
  if(!credit.value.trim()){msg.textContent="❌ Photo credit লিখুন।";return;}
  save.disabled=true;msg.textContent="⏳ Saving…";
  rpc("ald_admin_replace_photo",{p_password:pw(),
   p_owner_password:window.__aldOwnerPw||null,p_id:row.id,
   p_photo_data:photoData,p_credit:credit.value.trim()})
  .then(function(){
   var im=card.querySelector("img.photo");
   if(im)im.src=photoData;
   msg.textContent="✅ Photo saved! এখন ✓ Approve / Restore চাপুন।";
   save.textContent="✅ Saved";
  }).catch(function(e){
   msg.textContent="❌ "+e.message;save.disabled=false;});
 });
 var closed=false,pushed=false;
 function cleanup(){
  window.removeEventListener("popstate",onPop);
  document.removeEventListener("keydown",onKey,true);
  document.body.style.overflow="";
 }
 function closeModal(fromBack){
  if(closed)return;closed=true;cleanup();box.remove();
  if(pushed&&!fromBack){try{history.back();}catch(e){}}
 }
 function onPop(){closeModal(true);}
 function onKey(e){if(e.key==="Escape"){e.preventDefault();closeModal(false);}}
 close.addEventListener("click",function(){closeModal(false);});
 topClose.addEventListener("click",function(){closeModal(false);});
 box.addEventListener("click",function(e){if(e.target===box)closeModal(false);});
 document.addEventListener("keydown",onKey,true);
 window.addEventListener("popstate",onPop);
 try{history.pushState({aldPhotoFix:1},"",location.href);pushed=true;}catch(e){}
 document.body.style.overflow="hidden";
 setTimeout(function(){try{topClose.focus();}catch(e){}},50);
}
function scan(){
 if(!pw())return;
 document.querySelectorAll(
  "#pending-list .review-card,#hold-list .review-card,"+
  "#rejected-list .review-card,#published-list .review-card"
 ).forEach(function(card){
  if(card.querySelector(".ald-replace-photo"))return;
  var h=card.querySelector("h3");if(!h)return;
  var rows=rowsByTitle[h.textContent.trim().toLowerCase()]||[];
  var used=card.getAttribute("data-ald-photo-id");
  var row=rows.find(function(r){return r.id===used;})||rows[0];
  if(!row)return;
  card.setAttribute("data-ald-photo-id",row.id);
  var act=card.querySelector(".review-actions");if(!act)return;
  var b=el("button","ald-replace-photo","🖼️ ছবি বদলান / Replace Photo");
  b.type="button";
  b.style.cssText="min-height:48px;padding:10px 16px;border:0;border-radius:999px;background:#7c3aed;color:#fff;font-weight:900;font-size:15px";
  b.addEventListener("click",function(){openFix(row,card);});
  act.appendChild(b);
 });
}
function init(){
 loadRows().then(scan);
 new MutationObserver(function(){scan();})
  .observe(document.body,{childList:true,subtree:true});
 setInterval(function(){loadRows().then(scan);},30000);
}
if(document.readyState==="loading")
 document.addEventListener("DOMContentLoaded",init);else init();
})();
