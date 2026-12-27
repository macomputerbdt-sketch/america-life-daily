/* Version 97 live: Stories Robot 9.85/9.86 needed updates merged into News Robot (daily duties, health check, duplicate auto-check, storage light, keep old news). Originally Version 64 preview: Stories Robot shared learning merged into News Robot.
   Separate removable file, NEWS side only. Shared = knowledge/rules only.
   Never shared: data, admin, Supabase, GitHub, passwords, tokens, visitor
   counts or submissions. News Robot writes only news, never stories. */
(function(){
"use strict";
var RULES=[
 ["📚","Shared learning","Teaching Stories Staff also teaches ALD STAFF, and teaching ALD STAFF also teaches Stories Staff. New rules merge into both Staff automatically."],
 ["✅","What is shared","Rules and checks only: duplicate/copy guard, photo credit, monetization rules, SEO/sitemap watch, security watch, secret guard, and Hold/Reject-with-reason judgement."],
 ["🔒","What is never shared","Data and admin stay separate: no submissions, visitor counts, passwords, tokens, Supabase or GitHub access crosses between the two sites."],
 ["📰","News only here","The ALD STAFF writes only news on the news site. It never writes stories, and shared learning alone never approves anything."],
 ["🗓️","Daily duties (Stories 9.85)","ALD STAFF checks every minute whether news or a submission arrived and reviews it at once. It keeps browsing trusted websites/feeds for new verified news, brings it in its own words as ALD STAFF with a credited photo and source (at least 2 a day, AdSense-safe), without waiting for permission: clear good approves, clear bad rejects with a reason, doubtful or sensitive Holds."],
 ["🩺","Health check (Stories 9.85)","Every run it checks for broken buttons, links and pages and reports problems in Admin instead of silently ignoring them."],
 ["🧬","Duplicate auto-check (Stories 9.85)","Before publishing or approving, same or similar title, body or core event is checked automatically: a repeat is not published (reject with reason or Hold); a genuine new development may approve when every other check passes."],
 ["🪶","Site-light + storage-save duty (9.9.17)","Every day ALD STAFF checks site weight: homepage and latest-news data stay light, robot news is never photo-less and carries a credited light photo (about 60 KB) plus its source, no heavy duplicate or unused files, same image reuses the same photo file (no duplicate storage), generated share/sitemap files stay light, Supabase light stubs only, monthly GitHub archive, phone cache stays trimmed. High storage is reported to the owner in Admin — never delete old news/history, no 95% delete-oldest rule. Only a real problem is reported in Admin — no routine noise, and old news/history is never deleted to save space."],
 ["🔧","Auto-repair duty (9.9.12)","Every run ALD STAFF safely auto-fixes what is inside Staff scope: Waiting review retry every minute, Hold link recheck (normal mobile browser names, clean link, AMP, trusted corroboration), duplicate check, credited light photo + source before publish or Hold/skip, broken button/link/page and sitemap/feed/share sync detection with a safe re-check, safe-share skip/cooldown, site-light warnings. It never deletes old news/history, guess-approves sensitive/doubtful news, publishes photo-less/credit-less Staff news, spams, reveals secrets, or changes live code/Admin settings/passwords/tokens. A code-level breakage it cannot safely fix is reported clearly here as a real problem for Mohammad/Tanvir — never silently ignored, never claimed fixed."],
 ["🔑","Secret publish, no GitHub Allow (9.9.21)","Daily ALD STAFF writing needs no GitHub push or permission: clear verified news publishes through the site backend secret robot option (token checked server-side, never shown) into the newspaper database and merges on the site at once with photo, credit, source and date. Sensitive or doubtful news still Holds, duplicates never publish, and the secret is never revealed. Code updates are separate and still versioned."],
 ["⏱️","Gap-cover duty (9.9.18)","GitHub schedule starts can be delayed or dropped, so ALD STAFF loops every 60 seconds for 50 minutes inside one job, covering the gap: Waiting review first, then trusted-feed finder with credited photo + source, then review again. One dropped connection or stage failure retries next minute and never stops the robot; finder submissions are remembered across the loop so the same event is never brought twice."],
 ["🪶","Storage light, keep old (Stories 9.86)","Photos stay small (about 60 KB), plain-text data stays light, and all old news is kept forever — old content is never deleted just to save space; at 95% storage ALD STAFF reports the problem instead of deleting."]
];
window.ALD_ROBOT_SHARED_LEARNING=RULES.map(function(r){return {icon:r[0],name:r[1],job:r[2]};});
function render(){
 var box=document.getElementById("ald-robot-shared-learning");
 if(!box||box.getAttribute("data-done"))return;
 box.setAttribute("data-done","1");
 var html='<b style="color:#78350f!important">📚 Stories Staff shared learning merged — Version 97</b>'+
 '<p style="margin:4px 0 10px;color:#334155;line-height:1.6">One shared brain for rules, two separate sites. Teaching either Staff teaches both; data, admin, Supabase and GitHub stay fully separate.</p>'+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">';
 RULES.forEach(function(r){
  html+='<div style="border:1px solid #fde68a;border-radius:14px;padding:12px;background:#fffbeb;color:#78350f"><b style="color:#78350f!important">'+r[0]+' '+r[1]+'</b><p style="margin:4px 0 0;color:#334155;line-height:1.55;font-size:14px">'+r[2]+'</p></div>';
 });
 box.innerHTML=html+"</div>";
}
render();document.addEventListener("DOMContentLoaded",render);setTimeout(render,500);
})();
