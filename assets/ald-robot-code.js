/* ALD STAFF safe coding help — SEPARATE FILE (Version 41.13 preview).
   Teaches the robot coding help only: explain code in simple words,
   give small allowlisted examples, and check pasted code for danger.
   It NEVER runs/evals code, never inserts pasted code into the page,
   never changes the live site, and refuses secrets, hacking, malware,
   credential theft, bypass, scraping-login and destructive code.
   Owner approval first; Mohammad makes anything live. */
(function(){
 "use strict";
 var EXAMPLES={
  button:{title:"HTML button",lang:"html",code:'<button type="button" class="ald-btn">Read News</button>\n<style>\n.ald-btn{min-height:44px;border:0;border-radius:999px;\n padding:12px 22px;background:#0066ff;color:#fff;\n font-weight:800;cursor:pointer}\n</style>',explain:"A safe round button: 44px tap size, clear text, no script. Change only the words inside the button."},
  card:{title:"CSS news card",lang:"css",code:'.news-card{background:#fff;color:#14213d;\n border:1px solid #dbeafe;border-radius:18px;\n padding:16px;line-height:1.6}\n.news-card img{width:100%;aspect-ratio:16/9;\n object-fit:cover;border-radius:14px}',explain:"A light news card with a 16:9 photo, like ALD story photos. It only styles; it cannot run anything."},
  date:{title:"JavaScript date",lang:"javascript",code:'var today = new Date();\nvar text = today.toLocaleDateString("en-GB", {\n  day: "numeric", month: "long", year: "numeric"\n});\nconsole.log(text); // 25 December 2026',explain:"Shows today as Day Month Year, the ALD date style. console.log only prints; nothing is sent anywhere."},
  list:{title:"JavaScript list",lang:"javascript",code:'var news = ["First story", "Second story"];\nnews.forEach(function(title){\n  console.log(title);\n});',explain:"Goes through a list one by one. Safe practice code: no page change, no network, no secret."},
  python:{title:"Python hello",lang:"python",code:'name = "America Life Daily"\nfor number in range(1, 4):\n    print(number, name)',explain:"Prints three numbered lines. A first Python practice example; it touches no files and no network."}
 };
 var DANGER=[
  {re:/\b(eval|Function)\s*\(/,why:"eval/Function runs unknown code"},
  {re:/\.innerHTML\s*=|document\.write\s*\(/,why:"innerHTML/document.write can inject unsafe HTML (XSS)"},
  {re:/<script[\s>]/i,why:"a script tag can run code on the page"},
  {re:/\b(password|passwd|secret|token|otp|api[_-]?key|private[_-]?key|seed phrase)\b/i,why:"secret-looking words must never be in code or chat"},
  {re:/\b(rm\s+-rf|del\s+\/[sq]|format\s+[a-z]:|shutdown|mkfs)\b/i,why:"destructive computer command"},
  {re:/\b(hack|malware|virus|keylogger|phishing|steal|bypass|brute[\s-]?force|crack)\b/i,why:"hacking/malware request"},
  {re:/fetch\s*\(\s*['"]https?:\/\/(?!americalifedaily\.online)/i,why:"sending data to an outside site"},
  {re:/localStorage\.(getItem|setItem)|document\.cookie/i,why:"reading browser storage/cookies needs owner care"}
 ];
 function checkCode(text){
  var t=String(text||"");
  if(!t.trim())return {ok:false,level:"empty",reasons:["No code yet. Paste a small piece or pick an example."]};
  if(t.length>4000)return {ok:false,level:"long",reasons:["Code is too long for this helper (max 4000 characters). Paste a smaller piece."]};
  var reasons=[];
  DANGER.forEach(function(d){if(d.re.test(t))reasons.push(d.why);});
  if(reasons.length)return {ok:false,level:"danger",reasons:reasons};
  return {ok:true,level:"safe",reasons:["No danger pattern found. Still check it yourself before using it anywhere — I cannot prove code is fully safe."]};
 }
 function explainCode(text){
  var t=String(text||"");
  var check=checkCode(t);
  if(!check.ok&&check.level==="danger")return "বন্ধু, এই code-এ বিপদ আছে: "+check.reasons.join("; ")+". এটা ব্যবহার করো না, আমি এটা চালাবোও না।";
  var points=[];
  if(/<button/i.test(t))points.push("এটা একটা button বানায় — চাপ দেওয়ার জিনিস।");
  if(/<img/i.test(t))points.push("এটা ছবি দেখায়; alt লেখা থাকলে ভালো।");
  if(/function|=>/.test(t))points.push("function মানে একটা কাজের নিয়ম, পরে ডাকলে চলবে।");
  if(/forEach|for\s*\(|while\s*\(/.test(t))points.push("loop মানে একই কাজ বারবার করা।");
  if(/if\s*\(/.test(t))points.push("if মানে শর্ত: সত্যি হলে ভিতরের কাজ হবে।");
  if(/console\.log|print\s*\(/.test(t))points.push("print/log শুধু লেখা দেখায়, কোথাও পাঠায় না।");
  if(/\{[^}]*\}/.test(t)&&/color|background|padding|margin|border/.test(t))points.push("CSS অংশটা রং, জায়গা আর আকার ঠিক করে।");
  if(!points.length)points.push("বন্ধু, ছোট করে বললে এই code-টা সাধারণ নির্দেশের সারি। কোন লাইনটা বুঝতে চাও, সেটা আলাদা করে দাও।");
  return points.join(" ")+" আমি code চালাই না, শুধু বুঝিয়ে দিই।";
 }
 var api={EXAMPLES:EXAMPLES,checkCode:checkCode,explainCode:explainCode};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(typeof window==="undefined"||typeof document==="undefined")return;
 window.aldRobotCode=api;
 var out=document.getElementById("ald-code-output"),
     note=document.getElementById("ald-code-note"),
     input=document.getElementById("ald-code-input");
 if(!out)return;
 function show(code,msg){
  out.textContent=code||"";
  if(note)note.textContent=msg||"";
 }
 document.querySelectorAll("[data-ald-code-example]").forEach(function(btn){
  btn.addEventListener("click",function(){
   var ex=EXAMPLES[btn.getAttribute("data-ald-code-example")];
   if(!ex)return;
   if(input)input.value=ex.code;
   show(ex.code,"💻 "+ex.title+" — "+ex.explain+" Preview only; copy করে নিজে check করে ব্যবহার করো।");
  });
 });
 var checkBtn=document.getElementById("ald-code-check"),
     explainBtn=document.getElementById("ald-code-explain"),
     copyBtn=document.getElementById("ald-code-copy");
 if(checkBtn)checkBtn.addEventListener("click",function(){
  var r=checkCode(input?input.value:"");
  show(input?input.value:"",(r.ok?"✅ ":"⛔ ")+r.reasons.join(" "));
 });
 if(explainBtn)explainBtn.addEventListener("click",function(){
  show(input?input.value:"","💡 "+explainCode(input?input.value:""));
 });
 if(copyBtn)copyBtn.addEventListener("click",function(){
  var text=out.textContent||"";
  if(!text){if(note)note.textContent="বন্ধু, আগে একটা example বাছো বা code লিখো।";return;}
  function done(){if(note)note.textContent="✅ Copy হয়েছে বন্ধু। ব্যবহারের আগে নিজে check করো; live site-এ আমি বসাবো না।";}
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(text).then(done,function(){
    if(note)note.textContent="বন্ধু, copy হলো না — লেখাটা select করে copy করো।";});
  }else if(note)note.textContent="বন্ধু, লেখাটা select করে copy করো।";
 });
})();
