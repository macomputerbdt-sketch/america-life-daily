/* Version 73 preview: rotating normal browser names + source verify retry. Separate removable file. */
(function(){"use strict";
var RULES=[
 ["🌐","Normal browser names rotate — 73","The robot sends several normal browser names in turn (normal mobile browsers — Android Chrome, iPhone Safari, Samsung Internet, Firefox Mobile and Edge Mobile) — no robot name goes to source sites."],
 ["🔁","Retry alternate ways","If a source page will not open once, the robot retries with the next browser name, a clean link without tracking, and the AMP version of the same trusted site."],
 ["✋","Still safe","If every try fails, news goes to Hold with the HTTP status named. The robot never approves without reading the source."]];
window.ALD_ROBOT_SOURCE_RETRY=RULES;
function render(){var box=document.getElementById("ald-robot-source-retry");if(!box||box.getAttribute("data-done"))return;box.setAttribute("data-done","1");
var html='<b>🌐 Browser names rotate — 73</b><p style="margin:4px 0 10px;color:#334155;line-height:1.6">Several normal browser names rotate on source checks; no robot name is sent to source sites.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">';
RULES.forEach(function(r){html+='<div style="border:1px solid #bae6fd;border-radius:14px;padding:12px;background:#f0f9ff"><b>'+r[0]+' '+r[1]+'</b><p style="margin:4px 0 0;color:#334155;line-height:1.55;font-size:14px">'+r[2]+'</p></div>';});
box.innerHTML=html+"</div>";}
render();document.addEventListener("DOMContentLoaded",render);setTimeout(render,500);})();
