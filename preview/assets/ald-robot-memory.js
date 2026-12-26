/* ALD STAFF memory + reminder — SEPARATE FILE (Version 41.11 preview).
   Owner-only Admin preview feature. Memory and reminders are saved ONLY
   in this browser on this device (localStorage) — never sent to the
   site, GitHub, Supabase, the free AI, or anywhere else. Secret-looking
   text (password/token/OTP/key/seed) is refused and never saved.
   Reminder honest limit: it can alert only while this Admin page is
   open in the browser (plus a browser notification if the owner allows
   it). If the page/browser/phone is closed, no alert can fire — this
   is not a cloud alarm. Changing Admin/design/buttons must not touch
   this file; changing this file must not touch Admin or translate. */
(function(){
 "use strict";
 var MEM_KEY="ald-robot-memory-v1", REM_KEY="ald-robot-reminders-v1";
 var MAX_MEM=50, MAX_REM=50, MAX_LEN=300;

 function looksSecret(text){
  /* 41.15 secret guard: same never-reveal/never-save rule everywhere. */
  if(typeof window!=="undefined"&&window.aldRobotSecrets&&window.aldRobotSecrets.isSecretRequest(text))return true;
  var t=String(text||"").toLowerCase();
  if(/(password|passwd|secret|token|otp|api[\s_-]?key|private[\s_-]?key|seed phrase|recovery phrase|পাসওয়ার্ড|গোপন|টোকেন)/.test(t))return true;
  if(/\b(ghp|github_pat|sk|sbp|xox[baprs])[-_][a-z0-9_-]{8,}/.test(t))return true;
  if(/\b\d{6}\b/.test(t)&&/(code|otp|verify|verification|কোড)/.test(t))return true;
  return false;
 }
 function cleanText(text){
  return String(text||"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim().slice(0,MAX_LEN);
 }
 function validateNote(text){
  var t=cleanText(text);
  if(!t)return {ok:false,reason:"empty"};
  if(looksSecret(t))return {ok:false,reason:"secret"};
  return {ok:true,text:t};
 }
 function validateReminder(text,whenMs,nowMs){
  var v=validateNote(text);
  if(!v.ok)return v;
  var when=Number(whenMs), now=Number(nowMs||Date.now());
  if(!isFinite(when)||when<=0)return {ok:false,reason:"time"};
  if(when<now-60000)return {ok:false,reason:"past"};
  if(when>now+366*24*3600*1000)return {ok:false,reason:"far"};
  return {ok:true,text:v.text,when:when};
 }
 function dueReminders(list,nowMs){
  var now=Number(nowMs||Date.now());
  return (list||[]).filter(function(r){return r&&!r.done&&Number(r.when)<=now;})
    .sort(function(a,b){return Number(a.when)-Number(b.when);});
 }
 function sortReminders(list){
  return (list||[]).slice().sort(function(a,b){
   if(!!a.done!==!!b.done)return a.done?1:-1;
   return Number(a.when)-Number(b.when);
  });
 }
 var api={looksSecret:looksSecret,cleanText:cleanText,validateNote:validateNote,
  validateReminder:validateReminder,dueReminders:dueReminders,sortReminders:sortReminders,
  MEM_KEY:MEM_KEY,REM_KEY:REM_KEY};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(typeof window==="undefined"||typeof document==="undefined")return;
 window.aldRobotMemory=api;

 function load(key){
  try{var v=JSON.parse(window.localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[];}
  catch(e){return [];}
 }
 function save(key,list){
  try{window.localStorage.setItem(key,JSON.stringify(list));return true;}
  catch(e){return false;}
 }
 function fmtTime(ms){
  try{return new Date(ms).toLocaleString([],{day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit"});}
  catch(e){return "";}
 }
 function el(id){return document.getElementById(id);}
 var memInput=el("ald-memory-input"),memSave=el("ald-memory-save"),
     memList=el("ald-memory-list"),memClear=el("ald-memory-clear"),
     remInput=el("ald-reminder-input"),remWhen=el("ald-reminder-when"),
     remSave=el("ald-reminder-save"),remList=el("ald-reminder-list"),
     note=el("ald-memory-note"),alertBox=el("ald-reminder-alert"),
     notifyBtn=el("ald-reminder-notify");
 if(!memInput||!memSave||!memList||!remInput||!remWhen||!remSave||!remList)return;

 function say(msg){if(note)note.textContent=msg;}
 function row(main,sub,onDelete,deleteLabel){
  var wrap=document.createElement("div");
  wrap.style.cssText="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:11px 13px;border:1px solid #ddd6fe;border-radius:14px;background:#f5f3ff";
  var left=document.createElement("div");left.style.cssText="min-width:0";
  var b=document.createElement("div");b.textContent=main;
  b.style.cssText="color:#14213d;font-weight:700;line-height:1.5;overflow-wrap:anywhere";
  left.appendChild(b);
  if(sub){var s=document.createElement("div");s.textContent=sub;
   s.style.cssText="color:#64748b;font-size:13px;margin-top:2px";left.appendChild(s);}
  var btn=document.createElement("button");btn.type="button";btn.textContent=deleteLabel||"🗑 Delete";
  btn.style.cssText="flex:0 0 auto;min-height:44px;border:0;border-radius:999px;padding:9px 15px;background:#ffe4e6;color:#881337;font-weight:900;cursor:pointer";
  btn.addEventListener("click",onDelete);
  wrap.appendChild(left);wrap.appendChild(btn);
  return wrap;
 }
 function emptyRow(text){
  var d=document.createElement("div");d.textContent=text;
  d.style.cssText="color:#64748b;line-height:1.6;padding:6px 2px";return d;
 }
 function renderMemory(){
  var list=load(MEM_KEY);memList.textContent="";
  if(!list.length){memList.appendChild(emptyRow("বন্ধু, এখনো কোনো memory save হয়নি। উপরে লিখে Save Memory চাপো।"));return;}
  list.slice().reverse().forEach(function(item){
   memList.appendChild(row("🧠 "+item.text,"Saved "+fmtTime(item.at),function(){
    save(MEM_KEY,load(MEM_KEY).filter(function(x){return x.id!==item.id;}));
    renderMemory();say("বন্ধু, ওই memory মুছে দিয়েছি।");
   }));
  });
 }
 function renderReminders(){
  var list=sortReminders(load(REM_KEY));remList.textContent="";
  if(!list.length){remList.appendChild(emptyRow("বন্ধু, এখনো কোনো reminder নেই। কাজ আর সময় দিয়ে Save Reminder চাপো।"));return;}
  list.forEach(function(item){
   var due=!item.done&&Number(item.when)<=Date.now();
   remList.appendChild(row((due?"🔔 ":"⏰ ")+item.text,
    (item.done?"Done · ":"")+fmtTime(item.when),function(){
     save(REM_KEY,load(REM_KEY).filter(function(x){return x.id!==item.id;}));
     renderReminders();say("বন্ধু, ওই reminder মুছে দিয়েছি।");
    }));
  });
 }
 function newId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}

 memSave.addEventListener("click",function(){
  var v=validateNote(memInput.value);
  if(!v.ok){say(v.reason==="secret"
   ?"বন্ধু, password/secret memory-তে save করবো না। ওগুলো কখনো এখানে লিখো না।"
   :"বন্ধু, আগে memory-তে কি রাখবো লিখো।");return;}
  var list=load(MEM_KEY);
  if(list.some(function(x){return x.text.toLowerCase()===v.text.toLowerCase();})){
   say("বন্ধু, এই memory আগেই save আছে।");return;}
  list.push({id:newId(),text:v.text,at:Date.now()});
  if(list.length>MAX_MEM)list=list.slice(list.length-MAX_MEM);
  if(!save(MEM_KEY,list)){say("বন্ধু, এই browser-এ save হলো না (storage বন্ধ/ভরা)।");return;}
  memInput.value="";renderMemory();
  say("বন্ধু, memory save হয়েছে — শুধু এই browser-এই থাকবে, কোথাও পাঠানো হয়নি।");
 });
 memInput.addEventListener("keydown",function(e){
  if(e.key==="Enter"){e.preventDefault();memSave.click();}});
 if(memClear)memClear.addEventListener("click",function(){
  if(!load(MEM_KEY).length){say("বন্ধু, মোছার মতো memory নেই।");return;}
  if(!window.confirm("Delete all ALD STAFF memory saved in this browser?"))return;
  save(MEM_KEY,[]);renderMemory();say("বন্ধু, সব memory মুছে দিয়েছি।");
 });

 remSave.addEventListener("click",function(){
  var when=remWhen.value?new Date(remWhen.value).getTime():NaN;
  var v=validateReminder(remInput.value,when,Date.now());
  if(!v.ok){
   say(v.reason==="secret"?"বন্ধু, password/secret reminder-এ save করবো না।"
    :v.reason==="past"?"বন্ধু, ওই সময় পেরিয়ে গেছে — সামনের সময় দাও।"
    :v.reason==="time"?"বন্ধু, reminder-এর date আর time বাছো।"
    :v.reason==="far"?"বন্ধু, এক বছরের বেশি দূরের reminder রাখা যাবে না।"
    :"বন্ধু, আগে reminder-এর কাজটা লিখো।");return;}
  var list=load(REM_KEY).filter(function(x){return !x.done;});
  list.push({id:newId(),text:v.text,when:v.when,done:false,alerted:false});
  if(list.length>MAX_REM)list=sortReminders(list).slice(0,MAX_REM);
  if(!save(REM_KEY,list)){say("বন্ধু, এই browser-এ save হলো না (storage বন্ধ/ভরা)।");return;}
  remInput.value="";renderReminders();
  say("বন্ধু, reminder save হয়েছে: "+fmtTime(v.when)+"। এই Admin page খোলা থাকলে সময় হলে জানাবো।");
 });

 if(notifyBtn){
  function notifyLabel(){
   if(!("Notification" in window)){notifyBtn.textContent="🔔 Notification নেই";notifyBtn.disabled=true;return;}
   notifyBtn.textContent=Notification.permission==="granted"?"🔔 Notification ON":"🔔 Notification Allow";
  }
  notifyLabel();
  notifyBtn.addEventListener("click",function(){
   if(!("Notification" in window))return;
   if(Notification.permission==="granted"){say("বন্ধু, notification আগেই চালু আছে।");return;}
   Notification.requestPermission().then(function(p){
    notifyLabel();
    say(p==="granted"?"বন্ধু, notification চালু। Reminder সময় হলে জানাবো, page খোলা থাকলে।"
     :"বন্ধু, notification allow হয়নি — page-এর ভিতরেই reminder দেখাবো।");
   }).catch(function(){say("বন্ধু, notification চালু হলো না — page-এর ভিতরেই দেখাবো।");});
  });
 }
 function checkDue(){
  var list=load(REM_KEY),due=dueReminders(list,Date.now())
   .filter(function(r){return !r.alerted;});
  if(!due.length)return;
  due.forEach(function(r){r.alerted=true;});
  save(REM_KEY,list);renderReminders();
  var text=due.map(function(r){return r.text;}).join(" · ");
  if(alertBox){
   alertBox.style.display="block";
   alertBox.textContent="🔔 বন্ধু, reminder: "+text;
  }
  say("🔔 বন্ধু, reminder সময় হয়েছে: "+text);
  if("Notification" in window&&Notification.permission==="granted"){
   try{new Notification("🤖 ALD STAFF reminder",{body:text});}catch(e){}
  }
 }
 renderMemory();renderReminders();checkDue();
 window.setInterval(checkDue,30000);
})();
