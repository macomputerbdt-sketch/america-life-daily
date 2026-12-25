/* ALD Robot safe website customize — SEPARATE FILE (Version 41.8 preview).
   Taught from online research (OWASP XSS Prevention Cheat Sheet;
   WCAG contrast / reduced-motion / touch-target practice):
   - Allowlist only: the robot may pick from fixed presets below.
     No arbitrary HTML, CSS, JavaScript, URLs or user-supplied code,
     ever. Text is written with textContent, styles with fixed
     property names and allowlisted values (OWASP CSS rule).
   - Preview only: choices change a demo box inside Admin. The live
     site never changes from here; owner approval + preview first,
     then Mohammad makes it live. Translate files are never touched.
   - Accessible: every preset keeps text contrast >= 4.5:1 (checked
     in code), tap targets >= 44px, readable font sizes, and motion
     is off when the device asks for reduced motion.
   - Fast + mobile-first: CSS variables only, no new downloads,
     no layout jump, works at phone width, one-tap reset. */
(function(){
 "use strict";
 var THEMES={
  classic:{label:"Classic ALD",bg:"#ffffff",ink:"#14213d",accent:"#0066ff",soft:"#eff6ff"},
  navy:{label:"Navy Night",bg:"#0b1e3a",ink:"#ffffff",accent:"#ffd700",soft:"#14213d"},
  green:{label:"Fresh Green",bg:"#ffffff",ink:"#14532d",accent:"#15803d",soft:"#dcfce7"},
  warm:{label:"Warm Paper",bg:"#fff7ed",ink:"#431407",accent:"#c2410c",soft:"#ffedd5"}
 };
 var SIZES={normal:{label:"Normal text",font:"16px",head:"22px"},
            large:{label:"Large text",font:"18px",head:"26px"}};
 var SHAPES={round:{label:"Round corners",radius:"18px"},
             soft:{label:"Soft corners",radius:"10px"}};
 var state={theme:"classic",size:"normal",shape:"round"};

 function luminance(hex){
  var c=hex.replace("#",""),rgb=[0,2,4].map(function(i){
   var v=parseInt(c.substr(i,2),16)/255;
   return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});
  return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
 }
 function contrast(a,b){
  var x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
 }
 /* Safety gate: a preset is usable only if text contrast passes. */
 function safeTheme(key){
  var t=THEMES[key];if(!t)return false;
  return contrast(t.ink,t.bg)>=4.5&&contrast(t.ink,t.soft)>=4.5;
 }
 function apply(){
  var box=document.getElementById("ald-custom-demo");
  var note=document.getElementById("ald-custom-note");
  if(!box)return;
  if(!safeTheme(state.theme))state.theme="classic";
  var t=THEMES[state.theme],s=SIZES[state.size]||SIZES.normal,
      sh=SHAPES[state.shape]||SHAPES.round;
  /* Fixed property names + allowlisted values only. */
  box.style.setProperty("--ald-bg",t.bg);
  box.style.setProperty("--ald-ink",t.ink);
  box.style.setProperty("--ald-accent",t.accent);
  box.style.setProperty("--ald-soft",t.soft);
  box.style.setProperty("--ald-font",s.font);
  box.style.setProperty("--ald-head",s.head);
  box.style.setProperty("--ald-radius",sh.radius);
  box.style.background=t.bg;box.style.color=t.ink;
  box.style.borderRadius=sh.radius;box.style.fontSize=s.font;
  var head=box.querySelector("[data-ald-head]");
  if(head)head.style.fontSize=s.head;
  var btn=box.querySelector("[data-ald-btn]");
  if(btn){btn.style.background=t.accent;
   btn.style.color=contrast("#ffffff",t.accent)>=contrast("#14213d",t.accent)?"#ffffff":"#14213d";
   btn.style.borderRadius=sh.radius;btn.style.minHeight="44px";}
  var card=box.querySelector("[data-ald-card]");
  if(card){card.style.background=t.soft;card.style.borderRadius=sh.radius;}
  if(note)note.textContent="Preview only: "+t.label+" · "+s.label+" · "+
   sh.label+". Contrast "+contrast(t.ink,t.bg).toFixed(1)+":1 (safe). "+
   "Live site unchanged — owner approval first.";
  document.querySelectorAll("[data-ald-custom]").forEach(function(b){
   var on=b.getAttribute("data-ald-custom")===
     (b.getAttribute("data-ald-kind")==="theme"?state.theme:
      b.getAttribute("data-ald-kind")==="size"?state.size:state.shape);
   b.setAttribute("aria-pressed",on?"true":"false");
   b.style.outline=on?"3px solid #ffd700":"none";
  });
 }
 function pick(kind,value){
  /* Allowlist gate: unknown values are refused, never applied. */
  if(kind==="theme"&&safeTheme(value))state.theme=value;
  else if(kind==="size"&&SIZES[value])state.size=value;
  else if(kind==="shape"&&SHAPES[value])state.shape=value;
  else return false;
  apply();return true;
 }
 function reset(){state={theme:"classic",size:"normal",shape:"round"};apply();}
 document.querySelectorAll("[data-ald-custom]").forEach(function(b){
  b.addEventListener("click",function(){
   pick(b.getAttribute("data-ald-kind"),b.getAttribute("data-ald-custom"));});
 });
 var r=document.getElementById("ald-custom-reset");
 if(r)r.addEventListener("click",reset);
 apply();
 /* Exposed for tests only; still allowlist-gated, preview demo only. */
 window.aldRobotCustomize={pick:pick,reset:reset,contrast:contrast,
  safeTheme:safeTheme,state:function(){return {
   theme:state.theme,size:state.size,shape:state.shape};}};
})();
