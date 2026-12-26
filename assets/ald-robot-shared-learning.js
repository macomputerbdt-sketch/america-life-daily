/* Version 64 preview: Stories Robot shared learning merged into News Robot.
   Separate removable file, NEWS side only. Shared = knowledge/rules only.
   Never shared: data, admin, Supabase, GitHub, passwords, tokens, visitor
   counts or submissions. News Robot writes only news, never stories. */
(function(){
"use strict";
var RULES=[
 ["📚","Shared learning","Teaching the Stories Robot also teaches the News Robot, and teaching the News Robot also teaches the Stories Robot. New rules merge into both robots automatically."],
 ["✅","What is shared","Rules and checks only: duplicate/copy guard, photo credit, monetization rules, SEO/sitemap watch, security watch, secret guard, and Hold/Reject-with-reason judgement."],
 ["🔒","What is never shared","Data and admin stay separate: no submissions, visitor counts, passwords, tokens, Supabase or GitHub access crosses between the two sites."],
 ["📰","News only here","The News Robot writes only news on the news site. It never writes stories, and shared learning alone never approves anything."]
];
window.ALD_ROBOT_SHARED_LEARNING=RULES.map(function(r){return {icon:r[0],name:r[1],job:r[2]};});
function render(){
 var box=document.getElementById("ald-robot-shared-learning");
 if(!box||box.getAttribute("data-done"))return;
 box.setAttribute("data-done","1");
 var html='<b>📚 Stories Robot shared learning merged — 64</b>'+
 '<p style="margin:4px 0 10px;color:#334155;line-height:1.6">One shared brain for rules, two separate sites. Teaching either robot teaches both; data, admin, Supabase and GitHub stay fully separate.</p>'+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">';
 RULES.forEach(function(r){
  html+='<div style="border:1px solid #fde68a;border-radius:14px;padding:12px;background:#fffbeb"><b>'+r[0]+' '+r[1]+'</b><p style="margin:4px 0 0;color:#334155;line-height:1.55;font-size:14px">'+r[2]+'</p></div>';
 });
 box.innerHTML=html+"</div>";
}
render();document.addEventListener("DOMContentLoaded",render);setTimeout(render,500);
})();
