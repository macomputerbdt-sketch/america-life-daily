/* ============================================================
   ALD COMMUNITY TRANSLATE - ISOLATED FILE (Version 40.4)
   DO NOT EDIT unless Tanvir explicitly asks a translate change.
   Other site work must NOT touch this file.
   Contains ONLY: community/admin story direct translation
   (targetLang, translateText, trNode, retranslate).
   Loaded BEFORE community.js; community.js only calls it.
   ============================================================ */
(function(){
/* Community/admin content loads async from Supabase, often AFTER Google
   Translate already translated the static page, so new nodes stay in the
   submitter's language. After each render, re-trigger translation to the
   visitor's current target (googtrans cookie): set the widget combo, or
   toggle it off/on when it already shows the target (same-value change is
   a no-op in the widget). Coalesced so admin pending+published renders
   cause one re-translation. No-op for English/no target. Story text has
   no notranslate class, so it translates like the rest of the page. */

/* Direct community translation (2026-12-19): widget source is English, so a
   Bangla/Arabic submission never translated. Translate title/body directly
   sl=auto -> visitor target, cache sessionStorage, fallback original. */
var trRegistry=[],trForced=null;
function targetLang(){
 if(trForced)return trForced;
 try{var q=new URLSearchParams(location.search).get("lang");if(q){q=q.trim().toLowerCase();if(q==="he")q="iw";else if(q==="zh"||q==="zh-cn")q="zh-CN";else if(q==="zh-tw"||q==="zh-hk")q="zh-TW";else if(q==="fil")q="tl";return q;}
  var pm=location.pathname.match(/^\/(bn|hi|zh-cn|ar|ur|es|fr|de|ru|pt|ja|ko|tr|id)\/$/);
  if(pm)return pm[1]==="zh-cn"?"zh-CN":pm[1];}catch(e){}
 try{if(localStorage.getItem("ald-lang-manual-v4")){
   var _ml=localStorage.getItem("ald-lang");if(_ml)return _ml;}}catch(e){}
 var m=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
 if(m)return decodeURIComponent(m[1]);
 try{
  if(localStorage.getItem("ald-lang-manual"))return "en";
  var g=JSON.parse(localStorage.getItem("ald-geo-lang")||"null");
  if(g&&g.lang)return g.lang;
 }catch(e){}
 if(/(^|; *)ald-lang-manual=1/.test(document.cookie))return "en";
 return "en";
}
function normLang(l){return l==="iw"?"he":(l||"").toLowerCase();}
function hashStr(x){var h=5381;for(var i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))>>>0;return h.toString(36);}
function chunks(text){
 var parts=text.match(/[^.!?\n]+[.!?\n]*/g)||[text],out=[],cur="";
 parts.forEach(function(part){
  while(part.length>700){if(cur){out.push(cur);cur="";}out.push(part.slice(0,700));part=part.slice(700);}
  if((cur+part).length>700){out.push(cur);cur=part;}else cur+=part;
 });
 if(cur)out.push(cur);
 return out;
}
/* Faster + complete translation (Tanvir 2026-12-20): paragraphs used to
   stay half-English when one request failed (no retry) and chunks ran
   one-by-one. Now: parallel chunks through a small queue, 3 retries with
   timeout, in-flight dedupe, persistent localStorage cache. */
var trQueue=[],trActive=0,trInflight={};
function trRun(fn){return new Promise(function(res,rej){trQueue.push({fn:fn,res:res,rej:rej});trPump();});}
function trPump(){while(trActive<4&&trQueue.length){var job=trQueue.shift();trActive++;
 job.fn().then(function(v){trActive--;job.res(v);trPump();},function(e){trActive--;job.rej(e);trPump();});}}
function translateChunkOnce(text,target){
 var url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(target)+"&dt=t&q="+encodeURIComponent(text);
 var ctl=(window.AbortController)?new AbortController():null;
 var timer=ctl?setTimeout(function(){ctl.abort();},8000):null;
 return fetch(url,ctl?{signal:ctl.signal}:undefined).then(function(r){
  if(timer)clearTimeout(timer);
  if(!r.ok)throw new Error(r.status);return r.json();
 }).then(function(d){
  var detected=d&&d[2];
  if(detected&&normLang(detected)===normLang(target))return text;
  var segs=(d&&d[0])||[],out="";
  segs.forEach(function(seg){if(seg&&seg[0])out+=seg[0];});
  if(!out)throw new Error("empty");
  return out;
 });
}
function translateChunk(text,target){
 var attempt=0;
 function go(){
  return trRun(function(){return translateChunkOnce(text,target);}).catch(function(e){
   if(++attempt>=3)throw e;
   return new Promise(function(r){setTimeout(r,attempt*700);}).then(go);
  });
 }
 return go();
}
function trCacheGet(key){
 try{var v=localStorage.getItem(key);if(v)return v;}catch(e){}
 try{return sessionStorage.getItem(key);}catch(e){return null;}
}
function trCacheSet(key,val){
 try{localStorage.setItem(key,val);}catch(e){
  try{sessionStorage.setItem(key,val);}catch(e2){}
 }
}
function translateText(text,target){
 text=(text||"").trim();if(!text)return Promise.resolve(text);
 if(!target||normLang(target)==="en"&&/^[\x00-\x7F\s]+$/.test(text))return Promise.resolve(text);
 var key="ald-tr2-"+target+"-"+hashStr(text)+"-"+text.length;
 var cached=trCacheGet(key);if(cached)return Promise.resolve(cached);
 if(trInflight[key])return trInflight[key];
 var parts=chunks(text);
 var promise=Promise.all(parts.map(function(part){return translateChunk(part,target);}))
 .then(function(outs){
  var out=outs.join("");
  if(out&&out!==text)trCacheSet(key,out);
  delete trInflight[key];
  return out||text;
 }).catch(function(){delete trInflight[key];return text;});
 trInflight[key]=promise;
 return promise;
}
function applyTr(entry,retry){
 var target=targetLang();
 entry.gen=(entry.gen||0)+1;var gen=entry.gen;
 entry.node.classList.add("notranslate");entry.node.setAttribute("translate","no");
 translateText(entry.orig,target).then(function(t){
  if(entry.gen!==gen||!entry.node.isConnected)return;
  if(t&&t!==entry.orig){entry.node.textContent=t;return;}
  /* Still original but target is another language: one delayed retry so a
     transient failure never leaves a paragraph half-translated. */
  if(!retry&&target&&normLang(target)!=="en"){
   setTimeout(function(){if(entry.node.isConnected&&entry.gen===gen)applyTr(entry,true);},1800);
  }else if(t){entry.node.textContent=t;}
 });
}
function trNode(node,feed){
 /* Version 25: homepage feed headline+summary are translated ONLY by
    the early head script (main news first, top-down). Duplicate
    requests here raced it and throttled Google, so the main/front
    news stayed English while the rest translated. */
 if(document.documentElement.classList.contains("ald-fast-tr")&&(feed||(node.closest&&node.closest("article.body"))))return node; /* Version 25.1: story body too - early script sole owner, no race */
 if(!node||!node.textContent||!node.textContent.trim())return node;
 var entry={node:node,orig:node.textContent};trRegistry.push(entry);applyTr(entry);return node;
}
document.addEventListener("change",function(e){
 if(e.target&&e.target.classList&&e.target.classList.contains("goog-te-combo")){
  trForced=e.target.value||"en";
  setTimeout(function(){trRegistry.forEach(applyTr);},50);
 }
},true);
var retranslateTimer=null;
function retranslate(){
 if(retranslateTimer)clearTimeout(retranslateTimer);
 retranslateTimer=setTimeout(function(){
  retranslateTimer=null;
  var m=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
  var target=m?decodeURIComponent(m[1]):"";
  if(!target||target==="en")return;
  var tries=0;
  (function attempt(){
   var combo=document.querySelector("select.goog-te-combo");
   if(!combo){if(++tries<24)setTimeout(attempt,500);return;}
   var has=false;
   for(var i=0;i<combo.options.length;i++)if(combo.options[i].value===target)has=true;
   if(!has)return;
   if(combo.value!==target){combo.value=target;combo.dispatchEvent(new Event("change"));return;}
   combo.value="";combo.dispatchEvent(new Event("change"));
   setTimeout(function(){combo.value=target;combo.dispatchEvent(new Event("change"));},350);
  })();
 },150);
}
window.ALDTranslateCommunity={targetLang:targetLang,translateText:translateText,trNode:trNode,retranslate:retranslate};
})();
