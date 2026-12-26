/* ALD STAFF settings — SEPARATE FILE (Version 41.12 preview).
   Robot name change: owner may rename the robot in Admin. The name is
   saved ONLY in this browser on this device (localStorage), never sent
   anywhere. Default name is "ALD STAFF"; reset brings it back. A name
   is display only — it gives the robot no new power, and review
   decisions will show "Review by <name>" when live.
   Safe-subset rule also lives here as data: the robot may only do the
   safe list below. It must never do shopping/purchases, control a
   computer/macOS, or take browser actions (clicking, logging in,
   filling forms) for anyone. */
(function(){
 "use strict";
 var NAME_KEY="ald-robot-name-v1", DEFAULT_NAME="ALD STAFF";
 var SAFE_SUBSET=[
  "Review submitted news: approve clear good, reject clear bad with reason, hold unsure",
  "Find trusted news twice a day and submit to Waiting (never publish directly)",
  "Watch site speed, bugs, security, storage and sitemap, and report problems",
  "Safe share ping twice a day with only the public site link/feed",
  "Chat, voice answers, memory and reminders in Admin (this browser only)",
  "Safe preset customize demo, labelled illustration maker and safe coding help (examples, explain, danger check — never runs code) in Admin preview"
 ];
 var NEVER_DO=[
  "Shopping, buying, ordering or paying for anything",
  "Controlling a computer, macOS, phone or any device",
  "Browser actions: clicking, logging in, filling or submitting forms",
  "Using passwords, secrets, OTPs or payment details",
  "Changing the live site or publishing news by itself"
 ];
 function validateName(text){
  var t=String(text||"").replace(/[\u0000-\u001f\u007f]/g," ")
   .replace(/\s+/g," ").trim();
  if(t.length<2)return {ok:false,reason:"short"};
  if(t.length>30)return {ok:false,reason:"long"};
  if(/(password|secret|token|otp|api[\s_-]?key|পাসওয়ার্ড|গোপন)/i.test(t))
   return {ok:false,reason:"secret"};
  if(!/^[\p{L}\p{N} .'-]+$/u.test(t))return {ok:false,reason:"chars"};
  if(/^(mohammad|tanvir|admin|owner|google|facebook|youtube)$/i.test(t))
   return {ok:false,reason:"impersonate"};
  return {ok:true,name:t};
 }
 var api={validateName:validateName,SAFE_SUBSET:SAFE_SUBSET,NEVER_DO:NEVER_DO,
  NAME_KEY:NAME_KEY,DEFAULT_NAME:DEFAULT_NAME};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(typeof window==="undefined"||typeof document==="undefined")return;
 window.aldRobotSettings=api;

 function currentName(){
  try{
   var v=window.localStorage.getItem(NAME_KEY)||""; if(v==="ALD Robot")v=""; /* Version 77: all robot name is ALD STAFF */
   var check=validateName(v);
   return check.ok?check.name:DEFAULT_NAME;
  }catch(e){return DEFAULT_NAME;}
 }
 function applyName(name){
  document.querySelectorAll("[data-ald-robot-name]").forEach(function(n){
   n.textContent=name;});
  var review=document.getElementById("ald-robot-review-label");
  if(review)review.textContent="Review by "+name;
  var input=document.getElementById("ald-robot-name-input");
  if(input&&document.activeElement!==input)input.value=name===DEFAULT_NAME?"":name;
 }
 window.aldRobotName=currentName;
 applyName(currentName());

 var saveBtn=document.getElementById("ald-robot-name-save"),
     resetBtn=document.getElementById("ald-robot-name-reset"),
     input=document.getElementById("ald-robot-name-input"),
     note=document.getElementById("ald-robot-name-note");
 if(!saveBtn||!input)return;
 function say(msg){if(note)note.textContent=msg;}
 saveBtn.addEventListener("click",function(){
  var v=validateName(input.value);
  if(!v.ok){
   say(v.reason==="impersonate"
    ?"বন্ধু, এই নাম রাখা যাবে না — মানুষ বা বড় brand-এর নামে robot চলবে না। অন্য নাম দাও।"
    :v.reason==="secret"?"বন্ধু, password/secret নামে রাখা যাবে না।"
    :v.reason==="long"?"বন্ধু, নামটা বেশি লম্বা — ৩০ অক্ষরের মধ্যে রাখো।"
    :v.reason==="chars"?"বন্ধু, নামে শুধু অক্ষর, number, space, dot, hyphen চলবে।"
    :"বন্ধু, অন্তত ২ অক্ষরের নাম লিখো।");
   return;
  }
  try{window.localStorage.setItem(NAME_KEY,v.name);}
  catch(e){say("বন্ধু, এই browser-এ নাম save হলো না।");return;}
  applyName(v.name);
  say("বন্ধু, robot-এর নাম এখন "+v.name+"। শুধু এই browser-এই save হয়েছে; live হলে review-তে লেখা থাকবে Review by "+v.name+"।");
 });
 input.addEventListener("keydown",function(e){
  if(e.key==="Enter"){e.preventDefault();saveBtn.click();}});
 if(resetBtn)resetBtn.addEventListener("click",function(){
  try{window.localStorage.removeItem(NAME_KEY);}catch(e){}
  applyName(DEFAULT_NAME);input.value="";
  say("বন্ধু, নাম আবার "+DEFAULT_NAME+" হয়েছে।");
 });
})();
