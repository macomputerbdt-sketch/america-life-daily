/* Version 74 live (Tanvir): Choose Admin shows compact Today + Month + Lifetime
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
function isZero(j){if(!j)return true;var ks=["today","today_views","month","month_views","total","total_views"];for(var i=0;i<ks.length;i++)if(Number(j[ks[i]])>0)return false;return true;}
function cachedViews(id){try{var j=JSON.parse(localStorage.getItem("ald-choose-views-"+id)||"null");if(j&&!isZero(j))paintViews(id,j);}catch(e){}}
function paintViews(id,j){
 if(j&&!isZero(j)){try{localStorage.setItem("ald-choose-views-"+id,JSON.stringify(j));}catch(e){}}
 var e=document.getElementById(id);if(!e)return;
 function v(k){if(!j)return "—";var a={today:["today","today_views","today_visitors"],month:["month","month_views","month_visitors","total_views","total"],total:["total","total_views","total_visitors"]}[k]||[k];for(var i=0;i<a.length;i++)if(j[a[i]]!=null)return j[a[i]];return "—";}
 e.textContent="";
 [["👁 Today ",v("today")],["Month ",v("month")],["Lifetime ",v("total")]].forEach(function(x){
  var m=document.createElement("span");m.textContent=x[0]+x[1];e.appendChild(m);
 });
}
function pwList(){var out=[];function add(x){if(x&&out.indexOf(x)<0)out.push(x);if(x&&x.trim()!==x&&out.indexOf(x.trim())<0)out.push(x.trim());}
 capPw();add(capturedPw);try{add(sessionStorage.getItem("ald-admin-session-pw"));}catch(e){}add(window.__aldOwnerPw);return out;}
function rpcViews(url,key,fn,pw){
 return fetch(url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":key,"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({pass:pw})})
 .then(function(r){if(!r.ok)throw 0;return r.json();});
}
function rpcViewsTry(url,key,fn,list,i){
 i=i||0;if(i>=list.length)return Promise.reject(0);
 return rpcViews(url,key,fn,list[i]).then(function(j){
   if(isZero(j)&&i+1<list.length)return rpcViewsTry(url,key,fn,list,i+1);
   return j;}).catch(function(){return rpcViewsTry(url,key,fn,list,i+1);});
}
function refreshViews(){
 if(countsBusy||document.hidden||panel.style.display==="none"||mode()!=="choice")return;
 var pws=pwList();if(!pws.length)return;
 if(Date.now()-countsAt<15000)return;
 countsAt=Date.now();countsBusy=true;cachedViews("ald-views-newspaper");cachedViews("ald-views-stories");
 var news=rpcViewsTry("https://rvbtvnmmztkggtbamxsh.supabase.co","sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","ald_admin_live_counts",pws)
  .then(function(j){paintViews("ald-views-newspaper",j);})
  .catch(function(){cachedViews("ald-views-newspaper");});
 var cfg=window.ALD_STORIES_SUPABASE||{},stories;
 if(cfg.url&&cfg.publishableKey){
  stories=rpcViewsTry(cfg.url,cfg.publishableKey,"ald_admin_stories_counts",pws)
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
 if(m==="stories"&&panel.style.display!=="none"){
  /* Stories 9.91.47 LOCKED: no duplicate upper panel grid; Stories choice
     opens the real Stories Admin (review.html) directly. */
  location.href="/stories/review.html";return;
 }
}
document.getElementById("ald-choose-newspaper").addEventListener("click",function(){location.hash="/site-newspaper";});
document.getElementById("ald-choose-stories").addEventListener("click",function(){
 location.href="/stories/review.html";
});
var _st=document.getElementById("tab-stories");
if(_st)_st.addEventListener("click",function(ev){ev.preventDefault();ev.stopImmediatePropagation();location.href="/stories/review.html";},true);
document.getElementById("ald-site-back").addEventListener("click",function(){location.hash="/site-choice";});
window.addEventListener("hashchange",function(){setTimeout(apply,40);});
new MutationObserver(function(){apply();}).observe(panel,{attributes:true,attributeFilter:["style"]});
if(!/^#\/?site-/.test(location.hash||"")){try{history.replaceState(null,"","#site-choice");}catch(e){location.hash="/site-choice";}}cachedViews("ald-views-newspaper");cachedViews("ald-views-stories");apply();setTimeout(apply,700);setTimeout(apply,1800);setInterval(refreshViews,15000);
})();
