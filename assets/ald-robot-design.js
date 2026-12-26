/* ALD STAFF beautiful design — Version 41.10 preview.
   Separate robot design file. Own graphics only (inline SVG mascot,
   ALD blue/red/gold). No logic change: chat/review/finder untouched,
   translate files untouched. Also places the robot folder section
   inside the Admin panel, right under the folder title, so it no
   longer sits below the page footer. */
(function(){
  "use strict";
  var MASCOT =
  '<svg class="ald-robot-mascot" viewBox="0 0 240 240" role="img" aria-label="ALD STAFF">' +
  '<defs><linearGradient id="aldBotBody" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbeafe"/></linearGradient>' +
  '<linearGradient id="aldBotFace" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#0b1e3a"/><stop offset="1" stop-color="#071633"/></linearGradient></defs>' +
  '<line x1="120" y1="18" x2="120" y2="44" stroke="#ffd700" stroke-width="6" stroke-linecap="round"/>' +
  '<circle cx="120" cy="14" r="10" fill="#e8112d" stroke="#ffd700" stroke-width="3"/>' +
  '<rect x="34" y="82" width="18" height="42" rx="9" fill="#0066ff"/>' +
  '<rect x="188" y="82" width="18" height="42" rx="9" fill="#0066ff"/>' +
  '<rect x="48" y="42" width="144" height="118" rx="42" fill="url(#aldBotBody)" stroke="#0066ff" stroke-width="4"/>' +
  '<rect x="64" y="60" width="112" height="82" rx="34" fill="url(#aldBotFace)"/>' +
  '<g class="ald-robot-eye"><circle cx="96" cy="96" r="11" fill="#7dd3fc"/><circle cx="99" cy="92" r="4" fill="#ffffff"/></g>' +
  '<g class="ald-robot-eye"><circle cx="144" cy="96" r="11" fill="#7dd3fc"/><circle cx="147" cy="92" r="4" fill="#ffffff"/></g>' +
  '<path d="M100 122 Q120 138 140 122" fill="none" stroke="#ffd700" stroke-width="6" stroke-linecap="round"/>' +
  '<circle cx="80" cy="116" r="7" fill="#fda4af" opacity=".85"/><circle cx="160" cy="116" r="7" fill="#fda4af" opacity=".85"/>' +
  '<rect x="78" y="164" width="84" height="52" rx="22" fill="url(#aldBotBody)" stroke="#0066ff" stroke-width="4"/>' +
  '<g font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="900" text-anchor="middle">' +
  '<rect x="88" y="176" width="20" height="20" rx="5" fill="#003d99"/><text x="98" y="191" fill="#ffffff">A</text>' +
  '<rect x="110" y="176" width="20" height="20" rx="5" fill="#e8112d"/><text x="120" y="191" fill="#ffffff">L</text>' +
  '<rect x="132" y="176" width="20" height="20" rx="5" fill="#003d99"/><text x="142" y="191" fill="#ffffff">D</text></g>' +
  '<path class="ald-robot-heart" d="M120 210 c-3-6-14-6-14 1 c0 6 8 9 14 14 c6-5 14-8 14-14 c0-7-11-7-14-1z" fill="#e8112d" transform="translate(0,-6) scale(.72) translate(47,84)"/>' +
  '<path d="M78 176 Q52 188 46 210" fill="none" stroke="#0066ff" stroke-width="13" stroke-linecap="round"/>' +
  '<g class="ald-robot-arm"><path d="M162 176 Q192 164 198 138" fill="none" stroke="#0066ff" stroke-width="13" stroke-linecap="round"/>' +
  '<circle cx="200" cy="132" r="11" fill="#ffd700" stroke="#e8112d" stroke-width="3"/></g>' +
  '</svg>';
  function hero(){
    var d=document.createElement("div");
    d.className="ald-robot-hero";
    d.innerHTML=MASCOT+
      '<div class="ald-robot-name">🤖 ALD STAFF</div>'+
      '<p class="ald-robot-tag">বন্ধুর মতো কথা বলবে, খবর যাচাই করবে, সাইটের যত্ন নিবে — ইনশাআল্লাহ।</p>'+
      '<div class="ald-robot-pills">'+
      '<span class="green">● বন্ধুর মতো chat</span>'+
      '<span>🧠 Free AI</span>'+
      '<span class="gold">⏱️ প্রতি মিনিটে কাজ</span>'+
      '<span class="red">🛡️ নিরাপদ review</span>'+
      '</div>';
    return d;
  }
  var sec=document.getElementById("admin-robot");
  if(sec){
    sec.classList.add("ald-robot-beautiful");
    /* Move inside Admin panel (was below the footer). Folder router
       shows/hides by id, so behaviour is unchanged. */
    var panel=document.getElementById("admin-panel");
    if(panel&&sec.parentElement!==panel)panel.appendChild(sec);
    if(!sec.querySelector(".ald-robot-hero")){
      var h2=sec.querySelector("h2");
      if(h2&&h2.nextSibling)sec.insertBefore(hero(),h2.nextSibling);
      else sec.insertBefore(hero(),sec.firstChild);
    }
  }
  var slot=document.getElementById("ald-robot-hero-slot");
  if(slot&&!slot.querySelector(".ald-robot-hero"))slot.appendChild(hero());
})();
