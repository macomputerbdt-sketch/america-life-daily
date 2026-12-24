
(function(){
if(!window.aldAlert){window.aldAlert=function(message){var text=String(message==null?"":message);var okMsg=/^✅/.test(text);
var ov=document.createElement("div");ov.setAttribute("role","alertdialog");ov.setAttribute("aria-modal","true");
ov.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(8,15,35,.55);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Arial,Helvetica,sans-serif";
var card=document.createElement("div");card.style.cssText="background:#fff;color:#14213d;width:100%;max-width:400px;border-radius:22px;padding:26px 24px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);border-top:6px solid "+(okMsg?"#0a7d42":"#e8112d");
var icon=document.createElement("div");icon.textContent=okMsg?"✓":"⚠️";icon.style.cssText="width:64px;height:64px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:bold;color:#fff;background:"+(okMsg?"linear-gradient(135deg,#27a844,#1e7a34)":"linear-gradient(135deg,#e8112d,#b3001b)");card.appendChild(icon);
var h=document.createElement("h3");h.textContent=okMsg?"Done":"Please check";h.style.cssText="margin:0 0 8px;font-size:21px";card.appendChild(h);
var sub=document.createElement("p");sub.textContent=text.replace(/^✅\s*/,"");sub.style.cssText="margin:0 0 20px;color:#5a6a86;font-size:14px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere";card.appendChild(sub);
var ok=document.createElement("button");ok.type="button";ok.textContent="✓ OK";ok.style.cssText="width:100%;min-height:50px;border:0;border-radius:999px;font-size:16px;font-weight:bold;cursor:pointer;color:#fff;background:"+(okMsg?"linear-gradient(135deg,#27a844,#1e7a34)":"linear-gradient(135deg,#0066ff,#003d99)");card.appendChild(ok);
ov.appendChild(card);document.body.appendChild(ov);ok.focus();
function done(){document.removeEventListener("keydown",onKey,true);ov.remove();}
function onKey(e){if(e.key==="Escape"||e.key==="Enter"){e.preventDefault();done();}}
document.addEventListener("keydown",onKey,true);ok.addEventListener("click",done);
ov.addEventListener("click",function(e){if(e.target===ov)done();});};}
var SB_URL="https://rvbtvnmmztkggtbamxsh.supabase.co",SB_KEY="sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
function rpc(name,body,timeoutMs){
 var ctl=(window.AbortController)?new AbortController():null;
 var timer=ctl?setTimeout(function(){ctl.abort();},timeoutMs||20000):null;
 var opts={method:"POST",headers:{"apikey":SB_KEY,"Authorization":"Bearer "+SB_KEY,"Content-Type":"application/json"},body:JSON.stringify(body||{})};
 if(ctl)opts.signal=ctl.signal;
 return fetch(SB_URL+"/rest/v1/rpc/"+name,opts).then(function(r){if(timer)clearTimeout(timer);return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null}catch(e){}if(!r.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+r.status));return d;});})
 .catch(function(e){if(timer)clearTimeout(timer);throw e;});
}
function cacheStory(r){
 if(!r||!r.id||!r.title)return;
 try{localStorage.setItem("ald-story-"+r.id,JSON.stringify({id:r.id,title:r.title,category:r.category,story:r.story||"",name:r.name,approved_at:r.approved_at,created_at:r.created_at,source_url:r.source_url||"",photo_data:(r.photo_data&&r.photo_data.length<220000)?r.photo_data:""}));}catch(e){}
}
function cacheStories(rows){(rows||[]).forEach(cacheStory);}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function photoImg(r,cls){var src=null;if(r.photo_data&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r.photo_data))src=r.photo_data;else if(r.photo&&/^assets\/share\/[A-Za-z0-9-]+\.svg$/.test(r.photo))src=(typeof PREFIX!=="undefined"?PREFIX:"")+r.photo;if(!src)return null;var i=document.createElement("img");i.className=cls||"";i.src=src;i.alt=r.title||"Reader photo";i.loading="lazy";i.decoding="async";i.onerror=function(){i.remove();};return i;}
/* GitHub primary store (Tanvir 2026-12-23): approved story+photo live
   on GitHub (news/latest.json + archive/YYYY-MM.json + assets/share);
   Supabase keeps a light stub. Fill missing story/photo from GitHub. */
window.__aldGhLatest=null;
function aldGhLatest(){if(!window.__aldGhLatest)window.__aldGhLatest=fetch((typeof PREFIX!=="undefined"?PREFIX:"")+"share/latest.json",{cache:"no-store"}).then(function(r){return r.ok?r.json():null;}).then(function(d){var m={};((d&&d.posts)||[]).forEach(function(p){m[p.id]=p;});return m;}).catch(function(){return {};});return window.__aldGhLatest;}
function aldGhFill(rows,map){(rows||[]).forEach(function(r){var g=r&&map[r.id];if(!g)return;if(!r.photo_data&&g.photo)r.photo=g.photo;if((r.story||"").length<(g.story||"").length)r.story=g.story;if(!r.source_url&&g.source_url)r.source_url=g.source_url;});return rows;}
/* Contributor Contacts: small story photo above its Delete button.
   Photo comes from admin Approved/Pending rows already loaded (or cache),
   so no extra server call and no other part of the site changes. */
window.__aldPhotos=window.__aldPhotos||{};
try{JSON.parse(localStorage.getItem("ald-community-cache-v1")||"[]").forEach(function(r){if(r&&r.id&&r.photo_data)window.__aldPhotos[r.id]=r.photo_data;});}catch(e){}
function aldRememberPhotos(rows){(rows||[]).forEach(function(r){if(r&&r.id&&r.photo_data)window.__aldPhotos[r.id]=r.photo_data;});
 document.querySelectorAll(".contact-story-photo-slot").forEach(function(slot){
  if(slot.firstChild)return;var src=window.__aldPhotos[slot.getAttribute("data-story-id")];
  if(src){var im=photoImg({photo_data:src,title:slot.getAttribute("data-title")||""},"contact-story-photo");if(im)slot.appendChild(im);}});}
function contactPhotoSlot(r){var slot=el("div","contact-story-photo-slot");
 slot.setAttribute("data-story-id",r.submission_id||r.id||"");slot.setAttribute("data-title",r.title||"");
 var src=r.photo_data||window.__aldPhotos[r.submission_id||r.id];
 if(src){var im=photoImg({photo_data:src,title:r.title},"contact-story-photo");if(im)slot.appendChild(im);}
 return slot;}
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
function fmtDate(v){try{return new Date(v).toLocaleDateString("en-GB",{year:"numeric",month:"long",day:"numeric"});}catch(e){return "";}}
var CATS={"top-headlines":"Top Headlines","money-benefits":"Money & Benefits","jobs-immigration":"Jobs & Immigration","weather-health":"Weather & Health","consumer-alerts":"Consumer Alerts","world":"World","others":"Others"};
/* Homepage unified newest-first feed (Tanvir 2026-12-20): approved
   community posts merge with site articles in ONE chronological feed;
   whichever post is newest overall sits at the very top. No per-card
   community badge (Tanvir 2026-12-20). No separate community section. */
var feed=document.getElementById("unified-feed");
function sortFeed(){
 if(!feed)return;
 var items=Array.prototype.slice.call(feed.querySelectorAll("[data-feed-item]"));
 items.sort(function(x,y){return new Date(y.getAttribute("data-ts")||0)-new Date(x.getAttribute("data-ts")||0);});
 /* Tanvir 2026-12-22: homepage = newest 20 community news only.
    Old static articles never show in this feed (they stay in All News /
    categories / search). */
 items=items.filter(function(it){if(it.getAttribute("data-type")==="community")return true;it.remove();return false;});
 var _shown=window.__aldHomeShown||20;
 items.forEach(function(it,idx){it.style.display=idx<_shown?"":"none";it.classList.toggle("feed-top",idx===0);feed.appendChild(it);});
}
/* Instant cached community render (Tanvir 2026-12-20): site articles are
   server-rendered, community posts used to arrive later and jump to the
   top, flashing the wrong order. This script sits right after the feed,
   so last visit's approved list (localStorage) renders synchronously
   before the rest of the page paints; a skeleton reserves the top slot
   on first visit. Fresh data then replaces cached cards atomically. */
var FEED_CACHE_KEY="ald-community-cache-v1";
function feedCard(r){
 var c=el("div","community-card");
 c.setAttribute("data-feed-item","");c.setAttribute("data-type","community");
 c.setAttribute("data-ts",r.approved_at||r.created_at||"");c.setAttribute("data-id",r.id||"");
 var badges=el("div","badges feed-badges");
 badges.appendChild(el("span","community-badge new feed-newest","★ Newest"));
 c.appendChild(badges);
 c.appendChild(el("div","kicker",CATS[r.category]||"Community"));
 var im=photoImg(r);if(im){var _ia=el("a");_ia.href=(location.pathname.indexOf("/preview/")===0?"/preview/community.html?id=":"community.html?id=")+encodeURIComponent(r.id);_ia.appendChild(im);c.appendChild(_ia);}
 var h=el("h3");var a=el("a",null,r.title);a.href=(location.pathname.indexOf("/preview/")===0?"/preview/community.html?id=":"community.html?id=")+encodeURIComponent(r.id);trNode(a,true);h.appendChild(a);c.appendChild(h);
 var _ep=el("p");var _ea=el("a","excerpt-link",(r.story||"").slice(0,180)+((r.story||"").length>180?"…":""));_ea.href=(location.pathname.indexOf("/preview/")===0?"/preview/community.html?id=":"community.html?id=")+encodeURIComponent(r.id);_ep.appendChild(trNode(_ea,true));c.appendChild(_ep);
 c.appendChild(el("p","meta",fmtDate(r.approved_at||r.created_at)+" · By "+(r.name||"Reader")));
 return c;
}
function revealFeed(){
 if(!feed)return;
 var sk=document.getElementById("feed-top-skeleton");if(sk)sk.remove();
 feed.classList.remove("feed-pending");feed.style.display="";
}
function renderCommunity(rows){
 if(!feed)return;
 trRegistry=trRegistry.filter(function(e){return e.node.isConnected;});
 Array.prototype.slice.call(feed.querySelectorAll('[data-type="community"]')).forEach(function(n){n.remove();});
 var sk=feed.querySelector(".feed-skeleton");if(sk)sk.remove();
 (rows||[]).forEach(function(r){if(r&&r.id&&r.title)feed.appendChild(feedCard(r));});
 sortFeed();revealFeed();
}
function saveFeedCache(rows){
 try{
  var oldPhotos={};
  try{JSON.parse(localStorage.getItem(FEED_CACHE_KEY)||"[]").forEach(function(r){if(r&&r.id&&r.photo_data)oldPhotos[r.id]=r.photo_data;});}catch(e){}
  var budget=900000,out=[];
  (rows||[]).slice(0,12).forEach(function(r){
   if(!r||!r.id||!r.title)return;
   var row={id:r.id,title:r.title,category:r.category,story:(r.story||"").slice(0,500),
    name:r.name,approved_at:r.approved_at,created_at:r.created_at};
   var ph=r.photo_data||oldPhotos[r.id];
   if(ph&&ph.length<budget){row.photo_data=ph;budget-=ph.length;}
   out.push(row);
  });
  localStorage.setItem(FEED_CACHE_KEY,JSON.stringify(out));
 }catch(e){}
}
if(feed){
 var cached=null;
 try{cached=JSON.parse(localStorage.getItem(FEED_CACHE_KEY)||"null");}catch(e){}
 if(cached&&cached.length)renderCommunity(cached);
 /* No cache: skeleton stays, static old lead stays hidden until the
    light fetch merges (renderCommunity reveals) — no Christmas flash.
    Safety reveal if the fetch hangs, so the feed never stays blank. */
 setTimeout(function(){sortFeed();revealFeed();},6000);
 /* Latest News fix (2026-12-20): approved payload is large (photos), so a
    slow phone timed out and only Dec 19 site articles showed. Retry with a
    longer timeout, share ONE fetch with sidebar (window.__aldApproved). */
 function fetchApproved(tries){
  return rpc("ald_approved_news",{},120000).catch(function(e){
   if(tries>0)return new Promise(function(res){setTimeout(res,1200);}).then(function(){return fetchApproved(tries-1);});
   throw e;});
 }
 /* Latest News fix (2026-12-20): full approved payload is ~2.3 MB of
    photos; on a slow phone it timed out and only Dec 19 site articles
    showed. Load the lightweight title/excerpt list first (a few KB, via
    ald_approved_light — approved-light.sql), render today's community
    news immediately, then fetch photos in the background and enrich.
    Falls back to the full RPC if the light one is not installed yet. */
 window.__aldApproved=rpc("ald_approved_light",{p_limit:50},20000)
  .catch(function(){return fetchApproved(1);});
 window.__aldApproved.then(function(rows){
  return aldGhLatest().then(function(map){return aldGhFill(rows||[],map);});
 }).then(function(rows){
  rows=rows||[];
  try{var _cp={};JSON.parse(localStorage.getItem(FEED_CACHE_KEY)||"[]").forEach(function(r){if(r&&r.id&&r.photo_data)_cp[r.id]=r.photo_data;});
   rows.forEach(function(r){if(r&&!r.photo_data&&_cp[r.id])r.photo_data=_cp[r.id];});}catch(e){}
  saveFeedCache(rows);renderCommunity(rows);retranslate();
  var hasPhoto=rows.some(function(r){return r&&r.photo_data;});
  if(!hasPhoto&&rows.length){
   fetchApproved(2).then(function(full){
    full=full||[];if(!full.length)return;
    saveFeedCache(full);cacheStories(full);renderCommunity(full);retranslate();
   }).catch(function(){});
  }else{saveFeedCache(rows);cacheStories(rows);}
 }).catch(function(){sortFeed();revealFeed();});
}
/* Community article view */
var art=document.getElementById("community-article");
if(art){var id=new URLSearchParams(location.search).get("id")||"";
 function renderStory(r,full){
  art.textContent="";
  document.title=r.title+" | America Life Daily";
  try{var _sid=r.id||id;var _cu=(window.__aldShareIds&&window.__aldShareIds.indexOf(_sid)>=0)?"https://americalifedaily.online/share/"+encodeURIComponent(_sid)+".html":"https://americalifedaily.online/community.html?id="+encodeURIComponent(_sid);
   var _can=document.querySelector('link[rel="canonical"]');if(_can)_can.href=_cu;
   var _og=document.querySelector('meta[property="og:url"]');if(_og)_og.setAttribute("content",_cu);
   var _ld=document.getElementById("ald-community-ld");if(_ld)_ld.remove();
   var _sc=document.createElement("script");_sc.type="application/ld+json";_sc.id="ald-community-ld";
   _sc.textContent=JSON.stringify({"@context":"https://schema.org","@type":"NewsArticle",
    "headline":r.title,"description":(r.story||"").replace(/\s+/g," ").slice(0,200),
    "datePublished":r.approved_at||r.created_at,"dateModified":r.approved_at||r.created_at,
    "articleSection":CATS[r.category]||"Community News","inLanguage":"en-US",
    "author":{"@type":"Person","name":r.name||"Reader"},
    "publisher":{"@type":"Organization","name":"America Life Daily","url":"https://americalifedaily.online/"},
    "isAccessibleForFree":true,"image":["https://americalifedaily.online/assets/share/"+encodeURIComponent(r.id||id)+".svg"],"mainEntityOfPage":{"@type":"WebPage","@id":_cu}});
   document.head.appendChild(_sc);}catch(e){}
  art.appendChild(el("div","kicker",CATS[r.category]||"Community News"));
  art.appendChild(trNode(el("h1",null,r.title),true)); /* Version 40.2: early script sole owner, no race */
  var _ad=el("p","ald-article-date notranslate","📅 "+fmtDate(r.approved_at||r.created_at)+" · "+(CATS[r.category]||"Community News")+" · By "+(r.name||"Reader"));_ad.setAttribute("translate","no");_ad.style.cssText="display:block;font-family:Arial,sans-serif;font-size:16px;font-weight:700;color:#8b1a1a;margin:8px 0 14px";art.appendChild(_ad);
  var aim=photoImg(r,"community-photo");if(aim)art.appendChild(aim);
  var _srcLines=[];
  (r.story||"").split(/\n\s*\n/).forEach(function(par){var kept=par.split(/\n/).map(function(ln){return ln.replace(/\s*(?:Source|Sources)\s*:\s*([^\n]*)$/i,function(_m,rest){if(rest.trim())_srcLines.push(rest.trim());return "";});}).filter(function(ln){return ln.trim();});var txt=kept.join("\n").trim();if(txt)art.appendChild(trNode(el("p",null,txt),true));});
  if(full&&(r.source_url||_srcLines.length)){var sp=el("div","ald-source");sp.appendChild(el("strong",null,"Source"));var _seenSrc={};_srcLines.forEach(function(t){var clean=(t||"").replace(/https?:\/\/\S+/gi,"").replace(/[\s\u2014\u2013\-:·.]+$/,"").trim();if(clean&&clean!==r.source_url&&!_seenSrc[clean.toLowerCase()]){_seenSrc[clean.toLowerCase()]=1;sp.appendChild(el("div",null,clean));}});if(r.source_url&&/^https:\/\//i.test(r.source_url)){var sa=el("a",null,r.source_url);sa.href=r.source_url;sa.rel="noopener nofollow";sp.appendChild(sa);}art.appendChild(sp);}
 }
 var shownCached=false;
 /* Instant: full story saved on this phone from an earlier visit/fetch. */
 try{var _full=JSON.parse(localStorage.getItem("ald-story-"+id)||"null");
  if(_full&&_full.title){renderStory(_full,true);shownCached=true;}}catch(e){}
 if(!shownCached){
  try{var _cc=JSON.parse(localStorage.getItem(FEED_CACHE_KEY)||"[]");
   for(var _i=0;_i<_cc.length;_i++){if(String(_cc[_i].id)===String(id)&&_cc[_i].title){renderStory(_cc[_i],false);shownCached=true;break;}}}catch(e){}
 }
 function loadStory(tries){
  return rpc("ald_community_article",{p_id:id},8000).then(function(rows){
   if(!rows||!rows.length){
    if(shownCached)return;
    art.textContent="";art.appendChild(el("h1",null,"Story Not Found"));
    art.appendChild(el("p",null,"This story is not published. It may still be under review."));retranslate();return;
   }
   var r=rows[0];
   var _fillGh=((r.story||"").length<=230||!r.photo_data)?fetch("share/archive-"+String(r.approved_at||r.created_at||"").slice(0,7)+".json",{cache:"no-store"}).then(function(x){return x.ok?x.json():[];}).then(function(list){var g=(list||[]).filter(function(p){return String(p.id)===String(r.id);})[0];if(g){if((g.story||"").length>(r.story||"").length)r.story=g.story;if(!r.photo_data&&g.photo)r.photo=g.photo;if(!r.source_url&&g.source_url)r.source_url=g.source_url;}}).catch(function(){}):Promise.resolve();
   return _fillGh.then(function(){cacheStory(r);
   try{var _ex=(r.story||"").replace(/\s+/g," ").slice(0,200);[['meta[property="og:title"]',r.title],['meta[property="og:description"]',_ex],['meta[name="twitter:title"]',r.title],['meta[name="twitter:description"]',_ex],['meta[name="description"]',_ex]].forEach(function(pair){var m=document.querySelector(pair[0]);if(m)m.setAttribute("content",pair[1]);});}catch(e){}
   renderStory(r,true);
   translateText(r.title,targetLang()).then(function(t){if(t)document.title=t+" | America Life Daily";});
   retranslate();});
  }).catch(function(e){
   if(tries>0)return new Promise(function(res){setTimeout(res,800);}).then(function(){return loadStory(tries-1);});
   if(art.querySelector("h1"))return;
   art.textContent="";art.appendChild(el("h1",null,"Story Unavailable"));
   art.appendChild(el("p",null,"Please check your internet and try again."));
   var rb=el("button",null,"↻ Try again");rb.type="button";
   rb.style.cssText="width:auto;padding:11px 24px;border-radius:999px;font-weight:700;cursor:pointer";
   rb.addEventListener("click",function(){location.reload();});art.appendChild(rb);
  });
 }
 if(!id){art.textContent="";art.appendChild(el("h1",null,"Story Not Found"));art.appendChild(el("p",null,"This story link is incomplete."));}
 else{loadStory(2);
  /* Watchdog: never leave "Loading story…" stuck on screen. */
  setTimeout(function(){if(!art.querySelector("h1"))loadStory(1);},9000);
  setTimeout(function(){if(!art.querySelector("h1")){art.textContent="";art.appendChild(el("h1",null,"Story Unavailable"));art.appendChild(el("p",null,"Please check your internet and try again."));var rb=el("button",null,"↻ Try again");rb.type="button";rb.style.cssText="width:auto;padding:11px 24px;border-radius:999px;font-weight:700;cursor:pointer";rb.addEventListener("click",function(){location.reload();});art.appendChild(rb);}},20000);}
}
 /* Submit form */
var form=document.getElementById("submit-news-form");
if(form){try{var _ct=new URLSearchParams(location.search).get("contact");
 var _labels={"news-tip":"News tip: ","correction":"Correction request: ","advertising":"Advertising inquiry: "};
 if(_ct&&_labels[_ct]&&form.title&&!form.title.value){form.title.value=_labels[_ct];
  if(form.story&&!form.story.value)form.story.placeholder="Write your message here. For a correction, include the article title and what should be fixed.";}}catch(e){}
 form.addEventListener("submit",function(ev){ev.preventDefault();
 var st=document.getElementById("submit-status");var btn=form.querySelector("button[type=submit]");
 if(form.elements.namedItem("website").value){st.className="form-status ok";st.textContent="Thank you! Your news was received for review.";form.reset();return;}
 btn.disabled=true;st.className="form-status";st.textContent="";
 function send(photo){rpc("ald_submit_news",{p_title:form.elements.namedItem("title").value.trim(),p_category:form.elements.namedItem("category").value,p_story:form.elements.namedItem("story").value.trim(),p_name:form.elements.namedItem("name").value.trim(),p_email:form.elements.namedItem("email").value.trim(),p_source_url:form.elements.namedItem("source_url").value.trim()||null,p_website:"",p_photo_data:photo||null})
 .then(function(){st.className="form-status ok";st.textContent="Thank you! Your news was received and is now in review. It will appear on the site only if the admin approves it.";form.reset();var pv=document.getElementById("photo-preview");if(pv)pv.removeAttribute("src");})
 .catch(function(e){st.className="form-status err";st.textContent="Could not submit: "+e.message+" Please check the form and try again.";})
 .then(function(){btn.disabled=false;});}
 var file=form.elements.namedItem("photo").files&&form.photo.files[0];
 if(!file){send(null);return;}
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>3*1024*1024){st.className="form-status err";st.textContent="Photo must be JPG, PNG or WebP, maximum 3 MB.";btn.disabled=false;return;}
 var url=URL.createObjectURL(file);var img=new Image();
 img.onload=function(){URL.revokeObjectURL(url);st.className="form-status";st.textContent="Compressing photo…";
  /* Photo compression (Tanvir 2026-12-20): a 3 MB photo must become small KB
     so the site stays fast for years. Max 850px, then step JPEG quality
     down, then shrink dimensions, until base64 <=80000 chars (~60 KB). */
  var TARGET=80000,data=null;
  var dims=[850,700,550,450,360],quals=[0.78,0.68,0.58,0.48,0.38];
  outer:for(var d=0;d<dims.length;d++){
   var scale=Math.min(1,dims[d]/Math.max(img.width,img.height));
   var cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(img.width*scale));cv.height=Math.max(1,Math.round(img.height*scale));
   var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0,cv.width,cv.height);
   for(var q=0;q<quals.length;q++){data=cv.toDataURL("image/jpeg",quals[q]);if(data.length<=TARGET)break outer;}
  }
  if(!data||data.length>TARGET){st.className="form-status err";st.textContent="Photo is too large after compression. Please choose a smaller photo.";btn.disabled=false;return;}
  send(data);};
 img.onerror=function(){URL.revokeObjectURL(url);st.className="form-status err";st.textContent="Could not read that photo. Please choose another.";btn.disabled=false;};
 img.src=url;});
 var photoInput=form.elements.namedItem("photo");if(photoInput)photoInput.addEventListener("change",function(){var f=photoInput.files[0];var pv=document.getElementById("photo-preview");if(f&&pv)pv.src=URL.createObjectURL(f);});}
/* Admin review */
var login=document.getElementById("admin-login");
if(login){var pw="";var list=document.getElementById("pending-list");var st2=document.getElementById("admin-status");
 var pub=document.getElementById("published-list");var contacts=document.getElementById("contacts-list");var rej=document.getElementById("rejected-list");
 var loginCard=document.getElementById("admin-login-card"),bar=document.getElementById("admin-bar"),panel=document.getElementById("admin-panel");
 function showLogged(on){if(loginCard)loginCard.style.display=on?"none":"";if(bar)bar.className="admin-bar"+(on?" on":"");if(panel)panel.style.display=on?"":"none";}
 var tabPending=document.getElementById("tab-pending"),tabPublished=document.getElementById("tab-published"),tabContacts=document.getElementById("tab-contacts"),tabRejected=document.getElementById("tab-rejected");
 var secPending=document.getElementById("admin-sec-pending"),secPublished=document.getElementById("admin-sec-published"),secContacts=document.getElementById("admin-sec-contacts"),secRejected=document.getElementById("admin-sec-rejected");
 var search=document.getElementById("admin-search");
 function setTab(which){
  if(tabPending)tabPending.setAttribute("aria-selected",which==="pending"?"true":"false");
  if(tabPublished)tabPublished.setAttribute("aria-selected",which==="published"?"true":"false");
  if(tabContacts)tabContacts.setAttribute("aria-selected",which==="contacts"?"true":"false");
  if(tabRejected)tabRejected.setAttribute("aria-selected",which==="rejected"?"true":"false");
  if(secPending)secPending.style.display=which==="pending"?"":"none";
  if(secPublished)secPublished.style.display=which==="published"?"":"none";
  if(secContacts)secContacts.style.display=which==="contacts"?"":"none";
  if(secRejected)secRejected.style.display=which==="rejected"?"":"none";
  applySearch();
 }
 if(tabPending)tabPending.addEventListener("click",function(){setTab("pending");});
 if(tabPublished)tabPublished.addEventListener("click",function(){setTab("published");if(pw&&pub&&!pub.querySelector(".review-card"))loadApproved();});
 if(tabContacts)tabContacts.addEventListener("click",function(){setTab("contacts");if(pw&&contacts&&!contacts.querySelector(".review-card"))loadContacts();});
 if(tabRejected)tabRejected.addEventListener("click",function(){setTab("rejected");if(pw)loadRejected();});
 var rejAll=document.getElementById("rejected-delete-all");
 if(rejAll)rejAll.addEventListener("click",function(){if(!pw)return;
  window.aldDeleteConfirm("Delete ALL rejected news permanently?",null,"All rejected news will be deleted forever. This cannot be undone.","🗑 Delete All").then(function(yes){if(!yes)return;
  rejAll.disabled=true;rejAll.textContent="Deleting…";
  rpc("ald_admin_delete_all_rejected",{p_password:pw,p_owner_password:window.__aldOwnerPw},60000)
  .then(function(){loadRejected();loadContacts();})
  .catch(function(e){window.aldAlert(e.message);})
  .then(function(){rejAll.disabled=false;rejAll.textContent="🗑 Delete All Rejected";});}); });
 function setCount(id,n){var e=document.getElementById(id);if(e)e.textContent=n;}
 function applySearch(){
  var q=search?search.value.trim().toLowerCase():"";
  /* Version 38.9 live: Published search is owned by the Version 38
     search script (word/prefix match, best match first). This older
     exact-phrase filter must not hide its matches, so pub is excluded. */
  [list,contacts,rej].forEach(function(box){if(!box)return;var sec=box.closest?box.closest("section"):null;if(sec&&sec.style.display==="none")return; /* Version 38.9: hidden lists are not scanned per keystroke (phone hang) */
   var cards=box.querySelectorAll(".review-card"),shown=0;
   cards.forEach(function(c){var hit=!q||(c.getAttribute("data-search")||"").indexOf(q)>-1;c.style.display=hit?"":"none";if(hit)shown++;});
   var empty=box.querySelector(".admin-empty");
   if(cards.length&&!shown){if(!empty){empty=el("p","admin-empty","No posts match your search.");box.appendChild(empty);}empty.style.display="";}
   else if(empty)empty.style.display="none";
  });
 }
 if(search)search.addEventListener("input",applySearch);
 function stampSearch(card,r){card.setAttribute("data-search",((r.title||"")+" "+(r.name||"")+" "+(CATS[r.category]||r.category||"")+" "+(r.story||"").slice(0,800)).toLowerCase());} /* Version 38.9: light stamp */
 var lo=document.getElementById("admin-logout");if(lo)lo.addEventListener("click",function(){pw="";list.textContent="";if(pub)pub.textContent="";if(contacts)contacts.textContent="";if(rej)rej.textContent="";if(search)search.value="";setCount("count-pending",0);setCount("count-published",0);setCount("count-contacts",0);setCount("count-rejected",0);setTab("none");st2.className="form-status";st2.textContent="";showLogged(false);});
 var rf=document.getElementById("admin-refresh");if(rf)rf.addEventListener("click",function(){if(pw){load();loadRejected();}});
 function loadRejected(tries){if(!rej||!pw)return;if(!window.__aldOwnerPw){rej.textContent="🔒 Owner only. Tap the Rejected tab and enter the owner password.";rpc("ald_admin_rejected_count",{p_password:pw},30000).then(function(n){setCount("count-rejected",typeof n==="number"?n:((n&&n.count)||0));}).catch(function(){});return;}rej.textContent="Loading rejected news… please wait";setCount("count-rejected","…");
  rpc("ald_admin_rejected",{p_password:pw,p_owner_password:window.__aldOwnerPw},60000).then(function(rows){
   rows=rows||[];rej.textContent="";setCount("count-rejected",rows.length);rpc("ald_admin_rejected_count",{p_password:pw},30000).then(function(n){setCount("count-rejected",typeof n==="number"?n:((n&&n.count)||rows.length));}).catch(function(){});
   if(!rows.length){rej.appendChild(el("p","admin-empty","No rejected news. All clear!"));retranslate();return;}
   rows.forEach(function(r){var c=el("div","review-card");stampSearch(c,r);
    c.appendChild(el("div","kicker",CATS[r.category]||r.category));
    c.appendChild(trNode(el("h3",null,r.title)));
    c.appendChild(el("p","meta","By "+(r.name||"Reader")+" · Submitted "+fmtDate(r.created_at)+" · Rejected "+fmtDate(r.rejected_at||r.created_at)+(r.decided_by?" · Rejected by "+r.decided_by:"")));
    {var rn=el("p","ald-source");rn.appendChild(el("strong",null,"✕ Reject reason: "));rn.appendChild(document.createTextNode(r.reject_note||"No reason was recorded for this older rejection."));c.appendChild(rn);}
    var rim=photoImg(r,"photo");if(rim)c.appendChild(rim);c.appendChild(trNode(el("div","story",(r.story||"").replace(/^\s*(?:Source|Sources)\s*:.*$/gim,"").trim())));
    if(r.source_url&&/^https:\/\//i.test(r.source_url)){var sp=el("p","ald-source");sp.appendChild(el("strong",null,"Source: "));var sa=el("a",null,r.source_url);sa.href=r.source_url;sa.rel="noopener noreferrer nofollow";sp.appendChild(sa);c.appendChild(sp);}
    var act=el("div","review-actions");
    var ap=el("button","approve","✓ Approve & Publish");ap.type="button";
    var del=el("button","reject","🗑 Delete");del.type="button";
    ap.addEventListener("click",function(){window.aldConfirm(true,r.title).then(function(yes){if(!yes)return;ap.disabled=del.disabled=true;
     rpc("ald_owner_approve_rejected",{p_password:pw,p_owner_password:window.__aldOwnerPw,p_id:r.id}).then(function(){loadRejected();loadApproved();loadContacts();}).catch(function(e){window.aldAlert(e.message);ap.disabled=del.disabled=false;});});});
    del.addEventListener("click",function(){
     window.aldDeleteConfirm("Delete this rejected news permanently?",r.title||"Untitled","This cannot be undone.","🗑 Delete").then(function(yes){if(!yes)return;
     del.disabled=ap.disabled=true;del.textContent="Deleting…";
     rpc("ald_admin_delete_rejected",{p_password:pw,p_owner_password:window.__aldOwnerPw,p_id:r.id}).then(function(){loadRejected();loadContacts();}).catch(function(e){window.aldAlert(e.message);del.disabled=ap.disabled=false;del.textContent="🗑 Delete";});}); });
    act.appendChild(ap);act.appendChild(del);c.appendChild(act);rej.appendChild(c);});applySearch();retranslate();
  }).catch(function(e){
   if((tries||0)<2){rej.textContent="Connection slow — loading rejected news again…";setTimeout(function(){loadRejected((tries||0)+1);},1500);return;}
   rej.textContent="";if(/wrong owner/i.test(e.message||"")){window.__aldOwnerPw="";rpc("ald_admin_rejected_count",{p_password:pw},30000).then(function(n){setCount("count-rejected",typeof n==="number"?n:((n&&n.count)||0));}).catch(function(){});rej.appendChild(el("p",null,"❌ Wrong owner password. Tap the Rejected tab to try again."));return;}setCount("count-rejected",0);
   rej.appendChild(el("p",null,"Rejected news could not load. Check internet and tap Refresh above. ("+e.message+")"));});}
 function aldPublishedAll(){var all=[],seen={};function page(off){return rpc("ald_approved_light_page",{p_limit:50,p_offset:off},15000).then(function(d){d=Array.isArray(d)?d:[];d.forEach(function(r){if(r&&r.id&&!seen[r.id]){seen[r.id]=r;all.push(r);}});return d.length;}).catch(function(){return 0;});}function batch(off){return Promise.all([page(off),page(off+50),page(off+100),page(off+150),page(off+200)]).then(function(n){if(n[4]===50)return batch(off+250);all.sort(function(a,b){return new Date(b.approved_at||b.created_at||0)-new Date(a.approved_at||a.created_at||0);});all.forEach(function(r){if(!r.photo_data&&!r.photo)r.photo="assets/share/"+r.id+".svg";});return all;});}return batch(0);}
 function loadApproved(tries){if(!pub)return;pub.textContent="Loading published posts… please wait";setCount("count-published","…");
  /* Published payload includes photos and can be several MB: the default
     20s timeout aborted it, leaving the count stuck at 0. Give it 60s and
     retry, and reload when the tab is opened if it is still empty. */
  aldPublishedAll().then(function(rows){rows=rows||[];
   pub.textContent="";setCount("count-published",rows.length);aldRememberPhotos(rows);
   if(!rows.length){pub.appendChild(el("p","admin-empty","No published community news yet."));retranslate();return;}
   var frag=document.createDocumentFragment(); /* Version 38.9: build off-DOM, one insert (no per-card layout/observer churn) */
   rows.forEach(function(r){var c=el("div","review-card pub-card");stampSearch(c,r);
    var pim=photoImg(r,"photo");
    function pubPlaceholder(){var ph=el("div","pub-photo-placeholder");var bl=el("div","ald-blocks");["A","L","D"].forEach(function(x){bl.appendChild(el("span",null,x));});ph.appendChild(bl);ph.appendChild(el("div",null,"📰 America Life Daily"));return ph;}
    if(pim){pim.onerror=function(){var ph=pubPlaceholder();if(pim.parentNode)pim.parentNode.replaceChild(ph,pim);};c.appendChild(pim);}else c.appendChild(pubPlaceholder());
    var main=el("div","pub-main");
    main.appendChild(el("div","kicker",CATS[r.category]||r.category));
    main.appendChild(trNode(el("h3",null,r.title)));
    main.appendChild(el("p","meta","By "+(r.name||"Reader")+" · Published "+fmtDate(r.approved_at||r.created_at)));
    if(r.story)main.appendChild(trNode(el("p","excerpt",(r.story||"").slice(0,200)+((r.story||"").length>200?"…":""))));
    var act=el("div","review-actions");
    var view=el("a","view","👁 View Post");view.href="community.html?id="+encodeURIComponent(r.id);view.target="_blank";view.rel="noopener";
    act.appendChild(view);
    var del=el("button","reject pub-del","🗑 Delete");del.type="button";
    del.addEventListener("click",function(){window.aldDeleteConfirm("Move this published news to Rejected?",r.title||"Untitled","It will disappear from the site and go to the Rejected tab. You can approve it again later from there.","🗑 Move to Rejected").then(function(yes){if(!yes)return;del.disabled=true;
     rpc("ald_admin_move_published_to_rejected",{p_password:pw,p_id:r.id}).then(function(){loadApproved();loadRejected();}).catch(function(e){window.aldAlert(e.message);del.disabled=false;});}); });
    act.appendChild(del);main.appendChild(act);c.appendChild(main);frag.appendChild(c);});pub.appendChild(frag);applySearch();retranslate();
  }).catch(function(e){
   if((tries||0)<2){pub.textContent="Connection slow — loading published posts again…";setTimeout(function(){loadApproved((tries||0)+1);},1500);return;}
   pub.textContent="";setCount("count-published",0);
   pub.appendChild(el("p",null,"Published posts could not load. Check internet and tap Refresh above. ("+e.message+")"));});}
 function loadContacts(tries){if(!contacts)return;contacts.textContent="Loading contacts… please wait";setCount("count-contacts","…");
rpc("ald_admin_contacts",{p_password:pw},60000).then(function(rows){rows=rows||[];
   contacts.textContent="";
   if(!rows.length){setCount("count-contacts",0);contacts.appendChild(el("p","admin-empty","No contributor contacts saved yet."));return;}
   var groups={},order=[];
   rows.forEach(function(r){var key=(r.email||"").trim().toLowerCase();if(!groups[key]){groups[key]={email:r.email,items:[]};order.push(key);}groups[key].items.push(r);});
   setCount("count-contacts",order.length);
   order.forEach(function(key){var g=groups[key];
    var names=[];g.items.forEach(function(r){var n=(r.name||"Reader").trim();if(names.indexOf(n)<0)names.push(n);});
    var c=el("div","review-card contact-card");
    c.setAttribute("data-search",(names.join(" ")+" "+g.email+" "+g.items.map(function(r){return r.title||"";}).join(" ")).toLowerCase());
    var head=el("div","contact-head");
    var initial=(names[0]||"?").trim().charAt(0).toUpperCase()||"?";
    head.appendChild(el("div","contact-avatar",initial));
    var who=el("div","contact-who");
    who.appendChild(el("h3",null,names.join(", ")));
    var ma=el("button","contact-email",g.email);ma.type="button";ma.title="Tap to show this Gmail's stories";ma.addEventListener("click",function(){if(det)det.open=!det.open;});who.appendChild(ma);
    var ml=el("a","contact-mailto","✉ Email");ml.href="mailto:"+g.email;who.appendChild(ml);
    head.appendChild(who);
    var badge=el("div","contact-badge");badge.appendChild(el("b",null,String(g.items.length)));
    badge.appendChild(el("span",null,g.items.length===1?"NEWS":"NEWS"));
    head.appendChild(badge);c.appendChild(head);
    var meta=el("div","contact-meta");
    meta.appendChild(el("span","contact-chip","📰 "+g.items.length+(g.items.length===1?" story from this Gmail":" stories from this Gmail")));
    meta.appendChild(el("span","contact-chip","🕒 Latest: "+fmtDate(g.items[0].created_at)));
    c.appendChild(meta);
    var det=el("details");det.appendChild(el("summary",null,"Show "+g.items.length+(g.items.length===1?" story":" stories")));
    var ul=el("ul");
    g.items.forEach(function(r){
     var li=el("li","contact-story");
     li.appendChild(el("span","contact-story-text",(r.title||"Untitled")+" — "+(r.name||"Reader")+" · "+fmtDate(r.created_at)));
     var sdel=el("button","reject contact-story-del","🗑 Delete story");sdel.type="button";
     sdel.addEventListener("click",function(){
      window.aldDeleteConfirm("Move this story to Rejected?",r.title||"Untitled","It will disappear from the site and go to the Rejected tab. You can approve it again later from there. Other stories from this Gmail will stay.","🗑 Move to Rejected").then(function(yes){if(!yes)return;
      sdel.disabled=true;sdel.textContent="Moving…";
      var storyId=r.submission_id||r.id;
      rpc("ald_admin_move_published_to_rejected",{p_password:pw,p_id:storyId})
      .catch(function(e){
       if(!/not found/i.test(e.message||""))throw e;
       /* Pending story: reject moves it to Rejected (kept, not deleted).
          Already-rejected story: both fail with not found = already there. */
       return rpc("ald_admin_decide",{p_password:pw,p_id:storyId,p_approve:false,p_note:(window.__aldRejectNote||"Moved to Rejected from Contributor Contacts by admin.")})
       .catch(function(e2){if(!/not found/i.test(e2.message||""))throw e2;});
      })
      .then(function(){loadContacts();loadApproved();loadRejected();})
      .catch(function(e){window.aldAlert(e.message);sdel.disabled=false;sdel.textContent="🗑 Delete story";});
     }); });
     var side=el("div","contact-story-side");side.appendChild(contactPhotoSlot(r));side.appendChild(sdel);li.appendChild(side);ul.appendChild(li);});
    det.appendChild(ul);c.appendChild(det);
    var act=el("div","review-actions contact-del");var del=el("button","reject","🗑 Delete contact");del.type="button";
    del.addEventListener("click",function(){window.aldDeleteConfirm("Delete this contributor contact?",null,"All "+g.items.length+" saved record(s) for this Gmail will be removed. The news stories will stay on the site.","🗑 Delete contact").then(function(yes){if(!yes)return;del.disabled=true;
     var chain=Promise.resolve();
     g.items.forEach(function(r){chain=chain.then(function(){return rpc("ald_admin_delete_contact",{p_password:pw,p_id:r.id});});});
     chain.then(loadContacts).catch(function(e){window.aldAlert(e.message);del.disabled=false;});}); });
    act.appendChild(del);c.appendChild(act);contacts.appendChild(c);});applySearch();
  }).catch(function(e){
   if((tries||0)<2){contacts.textContent="Connection slow — loading contacts again…";setTimeout(function(){loadContacts((tries||0)+1);},1500);return;}
   contacts.textContent="";setCount("count-contacts",0);
   contacts.appendChild(el("p",null,"Contacts could not load. Check internet and tap Refresh above. ("+e.message+")"));});}
 function load(){list.textContent="Loading…";
  rpc("ald_admin_pending",{p_password:pw}).then(function(rows){
   showLogged(true);if(window.__aldWhoami)window.__aldWhoami(pw);var _lb=document.querySelector("#admin-login button[type=submit]");if(_lb){_lb.disabled=false;_lb.textContent="Login & Review";}var _li=document.getElementById("a-pw");if(_li)_li.value="";loadApproved();/* Version 38.9: Contacts/Rejected load after Published paints (login hang fix); tabs still load instantly on tap */setTimeout(function(){if(!pw)return;var tc=document.getElementById("tab-contacts"),tr=document.getElementById("tab-rejected");if(!tc||tc.getAttribute("aria-selected")!=="true")loadContacts();if(!tr||tr.getAttribute("aria-selected")!=="true")loadRejected();},2500);
   list.textContent="";setCount("count-pending",rows.length);aldRememberPhotos(rows);st2.className="form-status ok";st2.textContent=rows.length?rows.length+" submission(s) waiting for review.":"No submissions waiting. All clear!";
   if(!rows.length)list.appendChild(el("p","admin-empty","🎉 No submissions waiting. All clear!"));
   rows.forEach(function(r){var c=el("div","review-card");stampSearch(c,r);
    c.appendChild(el("div","kicker",CATS[r.category]||r.category));
    c.appendChild(trNode(el("h3",null,r.title)));
    c.appendChild(el("p","meta","By "+(r.name||"Reader")+" · "+fmtDate(r.created_at)));
    var rim=photoImg(r,"photo");if(rim)c.appendChild(rim);c.appendChild(trNode(el("div","story",(r.story||"").replace(/^\s*(?:Source|Sources)\s*:.*$/gim,"").trim())));
    if(r.source_url&&/^https:\/\//i.test(r.source_url)){var sp=el("p","ald-source");sp.appendChild(el("strong",null,"Source: "));var sa=el("a",null,r.source_url);sa.href=r.source_url;sa.rel="noopener noreferrer nofollow";sp.appendChild(sa);c.appendChild(sp);}
    var act=el("div","review-actions");
    var ap=el("button","approve","✓ Approve & Publish");ap.type="button";
    var rj=el("button","reject","✕ Reject");rj.type="button";
    ap.addEventListener("click",function(){window.aldConfirm(true,r.title).then(function(yes){if(!yes)return;ap.disabled=rj.disabled=true;
     rpc("ald_admin_decide",{p_password:pw,p_id:r.id,p_approve:true}).then(function(){load();loadRejected();}).catch(function(e){window.aldAlert(e.message);ap.disabled=rj.disabled=false;});});});
    rj.addEventListener("click",function(){window.aldConfirm(false,r.title).then(function(yes){if(!yes)return;ap.disabled=rj.disabled=true;
     rpc("ald_admin_decide",{p_password:pw,p_id:r.id,p_approve:false,p_note:(window.__aldRejectNote||null)}).then(function(){load();loadRejected();}).catch(function(e){window.aldAlert(e.message);ap.disabled=rj.disabled=false;});});});
    act.appendChild(ap);act.appendChild(rj);c.appendChild(act);list.appendChild(c);});applySearch();retranslate();
  }).catch(function(e){list.textContent="";showLogged(false);st2.className="form-status err";
   if(/wrong password/i.test(e.message||"")&&pw&&pw.trim()!==pw&&!window.__aldPwRetried){window.__aldPwRetried=true;pw=pw.trim();st2.className="form-status";st2.textContent="Checking again without extra spaces…";load();return;}
   if(/wrong password/i.test(e.message||"")){st2.textContent="❌ Wrong admin password. Tap 👁, check every letter and Caps Lock, then try again. This is the America Life Daily admin password you reset on Dec 19 — not Google/Gmail.";}
   else if(/abort|failed to fetch|network/i.test(e.message||"")){st2.textContent="⏳ Connection was slow. Please tap Login again — your password was not checked yet.";}
   else{st2.textContent="Could not log in yet. ("+e.message+") Please try again.";}
   pw="";var _b=document.querySelector("#admin-login button[type=submit]");if(_b){_b.disabled=false;_b.textContent="Login & Review";}
   var _i=document.getElementById("a-pw");if(_i)_i.focus();});}
 window.__aldLoadRejected=function(){if(pw)loadRejected();};
 window.__aldAdminLoad=function(p){pw=p;window.__aldPwRetried=false;load();};
 login.addEventListener("submit",function(ev){ev.preventDefault();
  var inp=document.getElementById("a-pw");pw=inp?inp.value:"";window.__aldPwRetried=false;
  if(!pw){st2.className="form-status err";st2.textContent="Please enter the admin password.";return;}
  var btn=login.querySelector("button[type=submit]");if(btn){btn.disabled=true;btn.textContent="Checking…";}
  st2.className="form-status";st2.textContent="Checking password…";
  /* If the first check times out (slow connection), retry once automatically. */
  var _origLoad=load;load();
  setTimeout(function(){if(btn&&btn.disabled&&/slow/i.test(st2.textContent)){btn.disabled=true;btn.textContent="Checking again…";load();}},21000);
 });
 var _cnt=document.getElementById("a-pw-count"),_inp=document.getElementById("a-pw");
 function _showCount(){if(_cnt&&_inp)_cnt.textContent=_inp.value?("Password typed: "+_inp.value.length+" characters"):"";}
 if(_inp){_inp.addEventListener("input",_showCount);_inp.addEventListener("change",_showCount);setTimeout(_showCount,600);}
 /* Admin eye toggle: independent tiny script by the login form (mobile fix 2026-12-22). */
}
})();
