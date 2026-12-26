/* Stories visitor counter — separate from News.
   Own browser key (ald-stories-visitor-id), own RPC/table
   (ald_stories_ping / ald_stories_visitors). Anonymous only:
   SHA-256 hash of a random id, one phone/browser once a day,
   country code only. No name/email/IP/city. */
(function(){"use strict";
try{
 var CFG=window.ALD_STORIES_SUPABASE||{};
 var KEY=CFG.publishableKey||"";
 var URL=(CFG.url||"")+"/rest/v1/rpc/ald_stories_ping";
 if(!KEY||!CFG.url)return; /* not activated yet: send nothing, never newspaper */
 var vid=null;
 try{vid=localStorage.getItem("ald-stories-visitor-id");
  if(!vid){vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now()+"-"+Math.random());
   localStorage.setItem("ald-stories-visitor-id",vid);}}catch(e){return;}
 if(!(window.crypto&&crypto.subtle&&crypto.subtle.digest))return;
 function country(){
  var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}
  var TZ={"Asia/Riyadh":"SA","Asia/Dubai":"AE","Asia/Qatar":"QA","Asia/Kuwait":"KW","Asia/Bahrain":"BH","Asia/Muscat":"OM","Asia/Dhaka":"BD","Asia/Kolkata":"IN","Asia/Calcutta":"IN","Asia/Karachi":"PK","Asia/Kathmandu":"NP","Asia/Colombo":"LK","Asia/Shanghai":"CN","Asia/Hong_Kong":"HK","Asia/Taipei":"TW","Asia/Tokyo":"JP","Asia/Seoul":"KR","Asia/Jakarta":"ID","Asia/Kuala_Lumpur":"MY","Asia/Bangkok":"TH","Asia/Ho_Chi_Minh":"VN","Asia/Yangon":"MM","Asia/Tehran":"IR","Asia/Kabul":"AF","Europe/Istanbul":"TR","Asia/Istanbul":"TR","Europe/Moscow":"RU","Europe/Kyiv":"UA","Europe/Berlin":"DE","Europe/Paris":"FR","Europe/Madrid":"ES","Europe/Lisbon":"PT","Europe/Rome":"IT","Europe/Amsterdam":"NL","Europe/London":"GB","America/Sao_Paulo":"BR","America/Mexico_City":"MX","Africa/Cairo":"EG","Africa/Lagos":"NG","Africa/Nairobi":"KE","Australia/Sydney":"AU","Pacific/Auckland":"NZ"};
  if(TZ[tz])return TZ[tz];
  if(/^America\/(New_York|Chicago|Denver|Los_Angeles|Anchorage|Phoenix|Detroit|Boise|Indiana|Kentucky|North_Dakota)/.test(tz))return "US";
  if(/^America\/(Toronto|Vancouver|Montreal|Winnipeg|Edmonton|Halifax)/.test(tz))return "CA";
  var m=String(navigator.language||"").match(/-([A-Za-z]{2})$/);
  return m?m[1].toUpperCase():null;
 }
 crypto.subtle.digest("SHA-256",new TextEncoder().encode(vid)).then(function(buf){
  var h=Array.prototype.map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2);}).join("");
  fetch(URL,{method:"POST",keepalive:true,
   headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"},
   body:JSON.stringify({p_hash:h,p_country:country()})}).catch(function(){});
 }).catch(function(){});
}catch(e){}
})();
