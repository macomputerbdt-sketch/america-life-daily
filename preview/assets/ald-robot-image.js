/* ALD STAFF safe image maker — SEPARATE FILE (Version 41.9 preview).
   Taught from online research (AI-image rights/disclosure practice):
   - Own graphics only: drawn in the browser with canvas shapes and
     the ALD blocks. No copied photo, no agency/stock image, no real
     person's face or likeness, no third-party logo/brand/character,
     no "in the style of" a named artist.
   - Honest label on every image: "Illustration by ALD STAFF" — it is
     an illustration/poster, never presented as a real news photo.
   - Family-safe gate: unsafe words are refused; headline is length
     capped and drawn as plain text only (no HTML/code).
   - Preview only in Admin: download the PNG, owner checks it first.
     Nothing is published or uploaded by the robot; live use only
     after owner approval. Translate files are never touched.
   - Light + fast: one 1200x675 canvas, no downloads, no tracking. */
(function(){
 "use strict";
 var THEMES={
  classic:{label:"Classic ALD",bg1:"#071633",bg2:"#0066ff",ink:"#ffffff",accent:"#e8112d",gold:"#ffd700"},
  navy:{label:"Navy Night",bg1:"#020617",bg2:"#0b1e3a",ink:"#ffffff",accent:"#ffd700",gold:"#ffd700"},
  green:{label:"Fresh Green",bg1:"#052e16",bg2:"#15803d",ink:"#ffffff",accent:"#ffd700",gold:"#bbf7d0"},
  warm:{label:"Warm Paper",bg1:"#431407",bg2:"#c2410c",ink:"#ffffff",accent:"#ffd700",gold:"#ffedd5"}
 };
 var BLOCKED=["nude","naked","porn","sex ","weapon","gun ","bomb","kill","blood",
  "password","secret","otp","celebrity","famous face","real photo","deepfake"];
 var theme="classic";
 function clean(text){
  return String(text||"").replace(/\s+/g," ").trim().slice(0,90);
 }
 function safeText(text){
  var q=" "+clean(text).toLowerCase()+" ";
  for(var i=0;i<BLOCKED.length;i++)if(q.indexOf(BLOCKED[i])>-1)return false;
  return clean(text).length>=3;
 }
 function wrap(ctx,text,maxWidth){
  var words=text.split(" "),lines=[],line="";
  words.forEach(function(w){
   var test=line?line+" "+w:w;
   if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=w;}
   else line=test;
  });
  if(line)lines.push(line);
  return lines.slice(0,4);
 }
 function draw(){
  var canvas=document.getElementById("ald-image-canvas");
  var input=document.getElementById("ald-image-text");
  var note=document.getElementById("ald-image-note");
  var alt=document.getElementById("ald-image-alt");
  if(!canvas||!canvas.getContext)return false;
  var headline=clean(input?input.value:"")||"America Life Daily";
  if(!safeText(headline)){
   if(note)note.textContent="বন্ধু, এই লেখা দিয়ে image বানানো যাবে না — নিরাপদ, family-safe headline দাও।";
   return false;
  }
  var t=THEMES[theme]||THEMES.classic;
  var ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
  var g=ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,t.bg1);g.addColorStop(1,t.bg2);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  /* soft circles, own graphics only */
  ctx.globalAlpha=.16;ctx.fillStyle="#ffffff";
  [[1020,90,190],[1120,560,240],[90,610,150]].forEach(function(c){
   ctx.beginPath();ctx.arc(c[0],c[1],c[2],0,Math.PI*2);ctx.fill();});
  ctx.globalAlpha=1;
  /* ALD blocks */
  var blocks=[["A","#003d99"],["L","#e8112d"],["D","#003d99"]];
  blocks.forEach(function(b,i){
   ctx.fillStyle=b[1];
   ctx.beginPath();ctx.roundRect(64+i*86,56,76,76,14);ctx.fill();
   ctx.fillStyle="#ffffff";ctx.font="900 48px Arial,sans-serif";
   ctx.textAlign="center";ctx.textBaseline="middle";
   ctx.fillText(b[0],64+i*86+38,96);
  });
  ctx.textAlign="left";ctx.fillStyle=t.gold;
  ctx.font="800 30px Arial,sans-serif";
  ctx.fillText("AMERICA LIFE DAILY",340,88);
  ctx.fillStyle=t.ink;ctx.font="600 24px Arial,sans-serif";
  ctx.fillText("Everyday-life news",340,122);
  /* gold rule */
  ctx.fillStyle=t.gold;ctx.fillRect(64,196,180,8);
  /* headline, plain text only */
  ctx.fillStyle=t.ink;ctx.font="900 64px Arial,sans-serif";
  var lines=wrap(ctx,headline,W-160);
  lines.forEach(function(line,i){ctx.fillText(line,64,290+i*78);});
  /* honest label + date */
  var d=new Date(),months=["January","February","March","April","May","June",
   "July","August","September","October","November","December"];
  var date=d.getDate()+" "+months[d.getMonth()]+" "+d.getFullYear();
  ctx.font="700 26px Arial,sans-serif";ctx.fillStyle=t.gold;
  ctx.fillText("Illustration by ALD STAFF",64,H-84);
  ctx.fillStyle=t.ink;ctx.font="600 24px Arial,sans-serif";
  ctx.fillText(date+"  ·  americalifedaily.online",64,H-44);
  if(note)note.textContent="Preview image ready — download করে check করো। "+
   "এটা illustration, আসল news photo নয়। Live ব্যবহারের আগে তোমার approval লাগবে।";
  if(alt)alt.textContent="Alt text: ALD STAFF illustration poster — "+headline;
  return true;
 }
 document.querySelectorAll("[data-ald-image-theme]").forEach(function(b){
  b.addEventListener("click",function(){
   var v=b.getAttribute("data-ald-image-theme");
   if(THEMES[v]){theme=v;draw();}
   document.querySelectorAll("[data-ald-image-theme]").forEach(function(x){
    var on=x===b;x.setAttribute("aria-pressed",on?"true":"false");
    x.style.outline=on?"3px solid #ffd700":"none";});
  });
 });
 var make=document.getElementById("ald-image-make");
 if(make)make.addEventListener("click",draw);
 var input=document.getElementById("ald-image-text");
 if(input)input.addEventListener("keydown",function(e){
  if(e.key==="Enter"){e.preventDefault();draw();}});
 var dl=document.getElementById("ald-image-download");
 if(dl)dl.addEventListener("click",function(){
  if(!draw())return;
  var canvas=document.getElementById("ald-image-canvas");
  var a=document.createElement("a");
  a.download="ald-robot-image.png";
  a.href=canvas.toDataURL("image/png");
  document.body.appendChild(a);a.click();a.remove();
 });
 draw();
 window.aldRobotImage={draw:draw,safeText:safeText,clean:clean};
})();
