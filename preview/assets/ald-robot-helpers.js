/* Version 56 preview: helper robots merged into ONE ALD STAFF.
   Separate removable file. Helpers are duties inside ALD STAFF, not
   separate robots/accounts. They share one Stop/Start, one secret guard,
   and never reveal secrets, harm the site, or edit code/live site. */
(function(){
"use strict";
var HELPERS=[
 ["🔎","Finder Helper","Finds trusted world news all day, verifies with trusted sources, uploads as ALD STAFF."],
 ["✅","Review Helper","Approves clear news, rejects clear bad news with a reason, holds doubtful news for Admin."],
 ["🔀","Duplicate & Copy Guard","Exact duplicate/copy rejects; a genuine new-fact update can approve after all checks."],
 ["🌍","SEO & Sitemap Helper","Watches sitemap, news sitemap, feed, hreflang and IndexNow; Google ranking is not guaranteed."],
 ["👥","Visitor Helper","Safe sharing only in legitimate public places; no spam, no fake/bot visitors, no personal data."],
 ["🛡️","Security & Watch Helper","Watches speed, broken pages, storage and security; reports problems, never hacks back or edits code."],
 ["💰","Monetization Guard","Original news, trusted source, credited photo, family-safe labelled ads; no fake clicks or copied content."]
];
window.ALD_ROBOT_HELPERS=HELPERS.map(function(h){return {icon:h[0],name:h[1],job:h[2]};});
function render(){
 var box=document.getElementById("ald-robot-helpers");
 if(!box||box.getAttribute("data-done"))return;
 box.setAttribute("data-done","1");
 var html='<b>🤖 Helper robots merged into ALD STAFF — 56</b>'+
 '<p style="margin:4px 0 10px;color:#334155;line-height:1.6">One ALD STAFF only. These helpers work inside it together, with one Stop/Start button and one secret guard. They are not separate robots or accounts.</p>'+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">';
 HELPERS.forEach(function(h){
  html+='<div style="border:1px solid #dbeafe;border-radius:14px;padding:12px;background:#f8fafc"><b>'+h[0]+' '+h[1]+'</b><p style="margin:4px 0 0;color:#334155;line-height:1.55;font-size:14px">'+h[2]+'</p></div>';
 });
 box.innerHTML=html+"</div>";
}
render();document.addEventListener("DOMContentLoaded",render);setTimeout(render,500);
})();
