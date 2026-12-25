/* Version 57: one separate Admin folder per bottom tab.
   News opens the existing news Admin. Other tabs show only their own folder.
   Preview only for new sections: no backend, order, payment or live data is connected. */
(function(){
"use strict";
var panel=document.getElementById("admin-panel");
if(!panel||document.getElementById("ald-section-admin"))return;
var sections=(window.ALD_SECTION_ADMIN||[]).slice();
if(!sections.length)return;
var root=document.createElement("section");root.id="ald-section-admin";root.setAttribute("aria-label","Section admin folders");
panel.insertBefore(root,panel.firstChild);
var others=Array.prototype.slice.call(panel.children).filter(function(x){return x!==root;});
var saved=others.map(function(x){return x.style.display;});
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function setOthers(show){others.forEach(function(x,i){x.style.display=show?saved[i]:"none";});}
function home(){
 setOthers(false);
 root.innerHTML='<div class="asa-head"><h2>📁 Admin Folders by Tab</h2><p>Choose one tab. Each folder contains only that section — News will not mix with History, Books, Jobs, Weather, Currency, Recipes or Shop.</p></div><div class="asa-grid">'+
 sections.map(function(s){return '<button type="button" class="asa-folder" data-section="'+esc(s.slug)+'"><span>'+esc(s.icon)+'</span>📁 '+esc(s.name)+'<small>Separate Admin folder</small></button>';}).join("")+'</div>';
 root.querySelectorAll("[data-section]").forEach(function(b){b.onclick=function(){open(b.getAttribute("data-section"));};});
}
function open(slug){
 var s=sections.filter(function(x){return x.slug===slug;})[0];if(!s)return home();
 if(slug==="news"){
  setOthers(true);
  root.innerHTML='<div class="asa-bar"><button type="button" class="asa-back" id="asa-home">← All Admin Folders</button><span class="asa-title">📁 📰 News Admin</span></div>';
 }else{
  setOthers(false);
  root.innerHTML='<div class="asa-bar"><button type="button" class="asa-back" id="asa-home">← All Admin Folders</button><span class="asa-title">📁 '+esc(s.icon)+' '+esc(s.name)+' Admin</span></div>'+
  '<div class="asa-card"><p>'+esc(s.description)+'</p><div class="asa-grid">'+
  s.folders.map(function(f){return '<button type="button" class="asa-folder asa-sub" data-sub="'+esc(f)+'">'+esc(f)+'<small>Only '+esc(s.name)+'</small></button>';}).join("")+
  '</div><div class="asa-note" id="asa-msg">Preview design only. This folder is separate, but its live backend is not connected yet — nothing will be published, ordered or paid from here.</div></div>';
  root.querySelectorAll("[data-sub]").forEach(function(b){b.onclick=function(){
    var m=document.getElementById("asa-msg");
    if(m)m.textContent=b.getAttribute("data-sub")+" — "+s.name+" only. Preview design; live backend will be connected after approval.";
  };});
 }
 var back=document.getElementById("asa-home");if(back)back.onclick=home;
 root.scrollIntoView({behavior:"smooth",block:"start"});
}
home();
})();
