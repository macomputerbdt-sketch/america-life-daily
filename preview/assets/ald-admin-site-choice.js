/* Version 71.2 preview (Tanvir): Choose Admin shows compact Today + Month + Lifetime
   views beside Newspaper and Stories. News counts come only from the
   Newspaper database; Stories counts only from the Stories database.
   Version 61: after Admin password login, two buttons —
   📰 Newspaper and 📖 Stories. Newspaper shows only Newspaper data;
   Stories shows only Stories data. Existing loaders unchanged. */
(function(){"use strict";
var panel=document.getElementById("admin-panel");if(!panel)return;
var gate=document.createElement("div");gate.id="ald-site-gate";
gate.innerHTML="<h2>Choose Admin</h2><p>Tap one — only that site's data will open.</p>"+
 '<div class="ald-site-buttons">'+
 '<button type="button" class="ald-site-btn" id="ald-choose-newspaper"><span>📰 Newspaper</span><span class="ald-site-views" id="ald-views-newspaper" aria-label="Newspaper views today, month and lifetime">👁 Today …<br>Month … · Lifetime …</span><small>All news data</small></button>'+
 '<button type="button" class="ald-site-btn" id="ald-choose-stories"><span>📖 Stories</span><span class="ald-site-views" id="ald-views-stories" aria-label="Stories views today, month and lifetime">👁 Today …<br>Month … · Lifetime …</span><small>All Stories data</small></button></div>';
var sw=document.createElement("div");sw.id="ald-site-switch";
sw.innerHTML='<button type="button" id="ald-site-back">← Newspaper / Stories</button><span id="ald-site-current"></span>';
panel.insertBefore(sw,panel.firstChild);
panel.insertBefore(gate,panel.firstChild);
var NEWS_FOLDERS=["pending","hold","published","rejected","contacts","visitors","notification","robot","copyright","storage","security","copycheck","duplicates","warnings","messages","recover","admins","password"];

var capturedPw="",countsAt=0,countsBusy=false;
function capPw(){var i=document.getElementById("a-pw");if(i&&i.value)capturedPw=i.value;}
var loginBtn=document.getElementById("login-btn");if(loginBtn)loginBtn.addEventListener("click",capPw,true);
var loginForm=document.getElementById("admin-login");if(loginForm)loginForm.addEventListener("submit",capPw,true);
function adminPw(){capPw();if(capturedPw)return capturedPw;try{return sessionStorage.getItem("ald-admin-session-pw")||window.__aldOwnerPw||"";}catch(e){return window.__aldOwnerPw||"";}}
function cachedViews(id){try{var j=JSON.parse(localStorage.getItem("ald-choose-views-"+id)||"null");if(j)paintViews(id,j);}catch(e){}}
function paintViews(id,j){
 if(j){try{localStorage.setItem("ald-choose-views-"+id,JSON.stringify(j));}catch(e){}}
 var e=document.getElementById(id);if(!e)return;
 function v(k){if(!j)return "—";var a={today:["today","today_views","today_visitors"],month:["month","month_views","month_visitors","total_views","total"],total:["total","total_views","total_visitors"]}[k]||[k];for(var i=0;i<a.length;i++)if(j[a[i]]!=null)return j[a[i]];return "—";}
 e.textContent="";
 [["👁 Today ",v("today")],["Month ",v("month")],["Lifetime ",v("total")]].forEach(function(x){
  var m=document.createElement("span");m.textContent=x[0]+x[1];e.appendChild(m);
 });
}
function rpcViews(url,key,fn,pw){
 return fetch(url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":key,"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({pass:pw})})
 .then(function(r){if(!r.ok)throw 0;return r.json();});
}
function refreshViews(){
 if(countsBusy||document.hidden||panel.style.display==="none"||mode()!=="choice")return;
 var pw=adminPw();if(!pw)return;
 if(Date.now()-countsAt<15000)return;
 countsAt=Date.now();countsBusy=true;cachedViews("ald-views-newspaper");cachedViews("ald-views-stories");
 var news=rpcViews("https://rvbtvnmmztkggtbamxsh.supabase.co","sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","ald_admin_live_counts",pw)
  .then(function(j){paintViews("ald-views-newspaper",j);})
  .catch(function(){cachedViews("ald-views-newspaper");});
 var cfg=window.ALD_STORIES_SUPABASE||{},stories;
 if(cfg.url&&cfg.publishableKey){
  stories=rpcViews(cfg.url,cfg.publishableKey,"ald_admin_stories_counts",pw)
   .then(function(j){paintViews("ald-views-stories",j);})
   .catch(function(){cachedViews("ald-views-stories");});
 }else{cachedViews("ald-views-stories");stories=Promise.resolve();}
 Promise.all([news,stories]).then(function(){countsBusy=false;});
}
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
 if(m==="choice")refreshViews();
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
if(!/^#\/?site-/.test(location.hash||"")){try{history.replaceState(null,"","#site-choice");}catch(e){location.hash="/site-choice";}}cachedViews("ald-views-newspaper");cachedViews("ald-views-stories");apply();setTimeout(apply,700);setTimeout(apply,1800);setInterval(refreshViews,15000);
})();
