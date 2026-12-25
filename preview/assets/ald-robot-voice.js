/* ALD Robot voice change — SEPARATE FILE (Version 41.14 preview).
   Owner can change the robot speaking voice: choose from the voices
   this phone/browser offers, pitch (low/high) and speed (slow/fast),
   test it, and reset. Saved ONLY in this browser (localStorage),
   never sent anywhere. Honest limit: available voices depend on the
   phone/browser — a Bangla voice may not exist on every device, and
   this cannot clone Mohammad's or any person's voice. */
(function(){
 "use strict";
 var KEY="ald-robot-voice-v1";
 var DEFAULTS={voiceURI:"",pitch:1,rate:0.95};
 function clamp(v,lo,hi,fallback){
  v=parseFloat(v);if(!isFinite(v))return fallback;
  return Math.min(hi,Math.max(lo,v));
 }
 function cleanSettings(raw){
  var s=(raw&&typeof raw==="object")?raw:{};
  return {
   voiceURI:String(s.voiceURI||"").slice(0,300),
   pitch:clamp(s.pitch,0.5,1.8,DEFAULTS.pitch),
   rate:clamp(s.rate,0.6,1.4,DEFAULTS.rate)
  };
 }
 function pickVoice(voices,settings,lang){
  voices=voices||[];settings=cleanSettings(settings);
  if(settings.voiceURI){
   for(var i=0;i<voices.length;i++)
    if(voices[i].voiceURI===settings.voiceURI)return voices[i];
  }
  var want=String(lang||"en").slice(0,2).toLowerCase();
  for(var j=0;j<voices.length;j++)
   if(voices[j].lang&&voices[j].lang.toLowerCase().indexOf(want)===0)return voices[j];
  return null;
 }
 var api={cleanSettings:cleanSettings,pickVoice:pickVoice,DEFAULTS:DEFAULTS,KEY:KEY};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(typeof window==="undefined"||typeof document==="undefined")return;
 window.aldRobotVoice=api;
 function load(){
  try{return cleanSettings(JSON.parse(window.localStorage.getItem(KEY)||"{}"));}
  catch(e){return cleanSettings({});}
 }
 function save(s){
  try{window.localStorage.setItem(KEY,JSON.stringify(cleanSettings(s)));}catch(e){}
 }
 window.aldRobotVoiceSettings=load;
 var select=document.getElementById("ald-voice-select"),
     pitch=document.getElementById("ald-voice-pitch"),
     rate=document.getElementById("ald-voice-rate"),
     testBtn=document.getElementById("ald-voice-test"),
     resetBtn=document.getElementById("ald-voice-reset"),
     note=document.getElementById("ald-voice-note");
 if(!select)return;
 function say(msg){if(note)note.textContent=msg;}
 function fillVoices(){
  var s=load(),voices=[];
  try{voices=("speechSynthesis" in window)?(window.speechSynthesis.getVoices()||[]):[];}catch(e){}
  select.textContent="";
  var auto=document.createElement("option");
  auto.value="";auto.textContent="🎙️ Auto voice (Bangla / English)";
  select.appendChild(auto);
  voices.forEach(function(v){
   var o=document.createElement("option");
   o.value=v.voiceURI;
   o.textContent=v.name+" ("+(v.lang||"")+")";
   select.appendChild(o);
  });
  select.value=s.voiceURI||"";
  if(pitch)pitch.value=s.pitch;
  if(rate)rate.value=s.rate;
  if(!voices.length)say("বন্ধু, এই browser এখনো voice list দেয়নি। 🔊 চালু করে উত্তর শুনো, অথবা Chrome-এ try করো।");
 }
 function current(){
  return cleanSettings({voiceURI:select.value,
   pitch:pitch?pitch.value:1,rate:rate?rate.value:0.95});
 }
 function changed(){
  var s=current();save(s);
  say("বন্ধু, voice save হয়েছে — শুধু এই browser-এই। ▶ Test চাপলে শুনতে পাবে।");
 }
 select.addEventListener("change",changed);
 if(pitch)pitch.addEventListener("input",changed);
 if(rate)rate.addEventListener("input",changed);
 if(testBtn)testBtn.addEventListener("click",function(){
  if(!("speechSynthesis" in window)){say("বন্ধু, এই browser-এ voice output নেই।");return;}
  var s=current();save(s);
  try{
   window.speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance("আসসালামু আলাইকুম বন্ধু। আমি ALD Robot। এই voice-এ কথা বলবো, ইনশাআল্লাহ।");
   u.lang="bn-BD";u.pitch=s.pitch;u.rate=s.rate;
   var v=pickVoice(window.speechSynthesis.getVoices()||[],s,u.lang);
   if(v)u.voice=v;
   window.speechSynthesis.speak(u);
   say("▶ শুনছো বন্ধু? পছন্দ না হলে voice, pitch বা speed বদলে আবার Test চাপো।");
  }catch(e){say("বন্ধু, voice চালু হলো না। 🔊 button চেপে আবার try করো।");}
 });
 if(resetBtn)resetBtn.addEventListener("click",function(){
  try{window.localStorage.removeItem(KEY);}catch(e){}
  fillVoices();
  say("বন্ধু, voice আবার auto হয়েছে।");
 });
 fillVoices();
 if("speechSynthesis" in window&&window.speechSynthesis.onvoiceschanged!==undefined){
  var old=window.speechSynthesis.onvoiceschanged;
  window.speechSynthesis.onvoiceschanged=function(){fillVoices();if(old)try{old();}catch(e){}};
 }
})();
