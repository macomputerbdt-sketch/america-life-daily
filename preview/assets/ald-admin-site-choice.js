/* Version 61 preview (Tanvir): after Admin password login, two buttons —
   📰 Newspaper and 📖 Stories. Newspaper shows only Newspaper data;
   Stories shows only Stories data. Existing loaders unchanged. */
(function(){"use strict";
var panel=document.getElementById("admin-panel");if(!panel)return;
var gate=document.createElement("div");gate.id="ald-site-gate";
gate.innerHTML="<h2>Choose Admin</h2><p>Tap one — only that site's data will open.</p>"+
 '<div class="ald-site-buttons">'+
 '<button type="button" class="ald-site-btn" id="ald-choose-newspaper">📰 Newspaper<small>All news data</small></button>'+
 '<button type="button" class="ald-site-btn" id="ald-choose-stories">📖 Stories<small>All Stories data</small></button></div>';
var sw=document.createElement("div");sw.id="ald-site-switch";
sw.innerHTML='<button type="button" id="ald-site-back">← Newspaper / Stories</button><span id="ald-site-current"></span>';
panel.insertBefore(sw,panel.firstChild);
panel.insertBefore(gate,panel.firstChild);
var NEWS_FOLDERS=["pending","hold","published","rejected","contacts","visitors","notification","robot","copyright","storage","security","copycheck","duplicates","warnings","messages","recover","admins","password"];
function hashKey(){return (location.hash||"").replace(/^#\/?/,"").split(/[?\/]/)[0];}
function mode(){
 var h=hashKey();
 if(h==="site-stories")return "stories";
 if(h==="site-newspaper"||NEWS_FOLDERS.indexOf(h)>=0)return "newspaper";
 return "choice";
}
function apply(){
 var m=mode();
 panel.classList.remove("ald-mode-choice","ald-mode-newspaper","ald-mode-stories");
 panel.classList.add("ald-mode-"+m);
 var cur=document.getElementById("ald-site-current");
 if(cur)cur.textContent=m==="stories"?"📖 Stories Admin":(m==="newspaper"?"📰 Newspaper Admin":"");
 if(m==="stories"){
  var sec=document.getElementById("admin-stories");
  if(sec&&panel.style.display!=="none"&&!sec.dataset.aldSiteLoaded){
   sec.dataset.aldSiteLoaded="1";
   var t=document.getElementById("tab-stories");if(t)t.click();
   panel.classList.add("ald-mode-stories");
  }
 }
}
document.getElementById("ald-choose-newspaper").addEventListener("click",function(){location.hash="/site-newspaper";});
document.getElementById("ald-choose-stories").addEventListener("click",function(){
 var sec=document.getElementById("admin-stories");if(sec)delete sec.dataset.aldSiteLoaded;
 location.hash="/site-stories";setTimeout(apply,30);
});
document.getElementById("ald-site-back").addEventListener("click",function(){location.hash="/site-choice";});
window.addEventListener("hashchange",function(){setTimeout(apply,40);});
new MutationObserver(function(){apply();}).observe(panel,{attributes:true,attributeFilter:["style"]});
if(!/^#\/?site-/.test(location.hash||"")){try{history.replaceState(null,"","#site-choice");}catch(e){location.hash="/site-choice";}}apply();setTimeout(apply,700);setTimeout(apply,1800);
})();
