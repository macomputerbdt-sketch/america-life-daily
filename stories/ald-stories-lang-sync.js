/* 9.65 half-width fix: after Google sign-in (FedCM/One Tap iframe) or
   Translate iframe, some phones keep page at half width until refresh.
   Force full-width reflow on resize/visualViewport/sign-in close. */
(function(){try{
  function fix(){
    var de=document.documentElement,b=document.body;if(!b)return;
    [de,b].forEach(function(el){
      el.style.removeProperty('width');el.style.removeProperty('max-width');
      el.style.removeProperty('transform');el.style.removeProperty('zoom');
      el.style.removeProperty('margin-left');el.style.removeProperty('margin-right');
    });
    de.style.width='100%';b.style.width='100%';b.style.maxWidth='100%';
    b.style.overflowX='clip';
    document.querySelectorAll('#credential_picker_container,iframe[src*="accounts.google.com"],iframe[src*="translate.google"],.skiptranslate iframe').forEach(function(f){
      f.style.maxWidth='100vw';
    });
    void b.offsetWidth; /* reflow */
    try{window.dispatchEvent(new Event('resize'));}catch(e){}
  }
  window.__aldFixWidth=fix;
  var t;function later(){clearTimeout(t);t=setTimeout(fix,60);setTimeout(fix,350);}
  window.addEventListener('resize',later);
  window.addEventListener('orientationchange',later);
  if(window.visualViewport)visualViewport.addEventListener('resize',later);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)later();});
  if(window.MutationObserver){
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){var n=ms[i].addedNodes;
        for(var j=0;j<n.length;j++){var el=n[j];
          if(el&&el.tagName==='IFRAME')later();
          else if(el&&el.querySelector&&el.querySelector('iframe'))later();
        }}
    }).observe(document.documentElement,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
}catch(e){}})();

/* Stories <-> News language sync (Version 9.56). Separate small script;
   the frozen translate module (ald-stories-translate.js/.css) is NOT
   edited. Shared key: ald-lang-sync (+ ald-lang-sync-ts). Stories choice
   lives in ald-stories-lang; News choice in ald-lang with manual flag
   ald-lang-manual-v4. Latest manual choice on either site wins, so
   switching sites keeps the language both ways. Data/admin stay separate. */
(function(){
'use strict';
var SHARED='ald-lang-sync',TS='ald-lang-sync-ts',SEEN_NEWS='ald-lang-sync-seen-news';
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function valid(v){return v&&/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(v)?v:null;}
function storiesCode(){return valid(get('ald-stories-lang'));}
function newsCode(){return get('ald-lang-manual-v4')?valid(get('ald-lang')):null;}
function publish(code){ /* make this choice the shared + News choice */
  set(SHARED,code);set(TS,String(Date.now()));
  set('ald-lang',code);set('ald-lang-manual-v4','1');set('ald-lang-manual','1');
  set(SEEN_NEWS,code);
}
function adopt(code){ /* bring Stories in line before translate module runs */
  set('ald-stories-lang',code);publish(code);
}
/* Explicit language URL /stories/<seg>/ preset the Stories key inline:
   that visit is the newest choice. */
var seg=(location.pathname.match(/^\/stories\/([a-z]{2,3}(?:-[a-z]{2,4})?)\/$/i)||[])[1];
var urlCode=seg?valid(seg==='zh-cn'?'zh-CN':seg==='zh-tw'?'zh-TW':seg.toLowerCase()):null;
var shared=valid(get(SHARED)),news=newsCode(),stories=storiesCode();
if(urlCode&&stories===urlCode){publish(urlCode);}
else if(news&&news!==get(SEEN_NEWS)&&news!==shared){adopt(news);} /* changed on News */
else if(shared&&shared!==stories){adopt(shared);}
else if(stories){publish(stories);}
else if(news){adopt(news);}
/* Watch for a new manual choice in the Stories 🌐 panel (module saves
   ald-stories-lang) and mirror it to shared + News keys at once. */
var last=storiesCode();
function check(){var c=storiesCode();if(c&&c!==last){last=c;publish(c);}}
setInterval(check,800);
window.addEventListener('storage',function(e){
  if(e.key==='ald-stories-lang')check();
  if(e.key==='ald-lang'||e.key===SHARED){
    var n=newsCode()||valid(get(SHARED));
    if(n&&n!==storiesCode()){adopt(n);last=n;location.reload();}
  }
});
})();

/* Sign-in sync both sites (Stories 9.68 / News #ald-gonetap).
   STANDING RULE (Tanvir, 2026-12-26): Google sign-in design, place and
   behaviour are SHARED — a change on one site MUST be made on both
   (News template: build.py GOOGLE_ONETAP; Stories: this block).
   Card markup/styles/session keys below are copied exactly from News:
   bottom-centre card, same size/padding/font/close/title/sub/button.
   Only difference: classic popup flow (use_fedcm_for_button:false)
   because FedCM button clicks silently failed on Stories phones
   (9.66) — reader-visible behaviour is the same: tap, sign in once,
   both sites signed in (shared cookie Path=/ + localStorage keys).
   Email is never shown publicly and never kept in localStorage.
   Data/admin/Supabase stay separate; only reader sign-in state syncs. */
(function(){try{
  if(/\/stories\/admin/.test(location.pathname))return;
  var KEYS=['ald-signed-in','ald-signed-v12','ald-gonetap-done','ald-gonetap-done2','ald-gmail-stored-v1'];
  /* 9.91.2 remembered after updates (Tanvir): sign-in flag is kept in
     THREE places so a site/SW update can never ask again — shared
     localStorage keys + shared cookie (Path=/, both sites) + a marker
     in a dedicated Cache Storage bucket that is NOT versioned and is
     explicitly preserved by sw.js activate + ald-stories-update.js
     purge. If any one survives, the others are restored from it.
     9.91.8 STRONGER (still asked each update): (1) cookie also set with
     Domain=.americalifedaily.online — www and non-www are different
     origins with separate localStorage, so a host-only cookie did not
     carry sign-in between them; the domain cookie is read first on
     either host and restores the rest. (2) FOURTH store: IndexedDB
     marker (survives Cache Storage clears and SW updates). (3) Card
     checks cache+IndexedDB fully before Google loads (no 1.2s race).
     (4) Closing the card rests it 30 days and letting it time out
     rests it 7 days, persisted in localStorage+cookie — a reader who
     has not signed in is no longer asked again at every update. */
  var FLAG_CACHE='ald-signed-in-v1',FLAG_URL='/ald-signed-in';
  var REST_KEY='ald-gonetap-rest-until';
  function cookieDomain(){try{
    return /(^|\.)americalifedaily\.online$/.test(location.hostname)
      ? '; Domain=.americalifedaily.online' : '';}catch(e){return '';}}
  function setCookie(name,val,maxAge){try{
    var base=name+'='+val+'; Max-Age='+maxAge+'; Path=/; SameSite=Lax; Secure';
    document.cookie=base;
    var d=cookieDomain(); if(d)document.cookie=base+d;
  }catch(e){}}
  function idb(mode,fn){return new Promise(function(resolve){
    try{
      if(!window.indexedDB)return resolve(null);
      var req=indexedDB.open('ald-signed-in-db',1);
      req.onupgradeneeded=function(){try{req.result.createObjectStore('kv');}catch(e){}};
      req.onerror=function(){resolve(null);};
      req.onsuccess=function(){try{
        var tx=req.result.transaction('kv',mode),st=tx.objectStore('kv');
        var r=fn(st);
        if(r){r.onsuccess=function(){resolve(r.result);};
              r.onerror=function(){resolve(null);};}
        tx.oncomplete=function(){try{req.result.close();}catch(e){}resolve(r?r.result:1);};
        tx.onerror=function(){resolve(null);};
      }catch(e){resolve(null);}};
    }catch(e){resolve(null);}
  });}
  function restUntil(){try{
    var a=+localStorage.getItem(REST_KEY)||0;
    var m=document.cookie.match(/(?:^|; )ald_gonetap_rest=(\d+)/);
    return Math.max(a,m?+m[1]:0);
  }catch(e){return 0;}}
  function setRest(days){try{
    var until=Date.now()+days*86400000;
    if(until<=restUntil())return;
    try{localStorage.setItem(REST_KEY,String(until));}catch(e){}
    setCookie('ald_gonetap_rest',String(until),days*86400);
  }catch(e){}}
  function signed(){try{
    if(/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie))return true;
    return KEYS.some(function(k){return !!localStorage.getItem(k);})||
      !!localStorage.getItem('ald-reader')||!!localStorage.getItem('ald-news-optin');
  }catch(e){return false;}}
  function markSigned(){try{
    KEYS.forEach(function(k){try{localStorage.setItem(k,'1');}catch(e){}});
    try{var r=JSON.parse(localStorage.getItem('ald-reader')||'null');
      if(r&&r.email)localStorage.setItem('ald-reader',JSON.stringify({name:r.name||''}));}catch(e){}
    setCookie('ald_google_signed','1',34560000);
    if(window.caches&&caches.open)caches.open(FLAG_CACHE).then(function(c){
      return c.put(FLAG_URL,new Response('1',{headers:{'Content-Type':'text/plain'}}));
    }).catch(function(){});
    idb('readwrite',function(st){return st.put('1','signed');});
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  }catch(e){}}
  window.__aldSigned=signed;
  if(signed()){markSigned();return;}
  /* Not in localStorage/cookie: check the persistent marker BEFORE
     ever showing the card (e.g. browser cleared one store, or an
     update purged caches). Card/GIS load below waits for this. */
  if(restUntil()>Date.now())return; /* closed/timed out recently: rest */
  var cacheCheck=(window.caches&&caches.open)
    ? caches.open(FLAG_CACHE).then(function(c){return c.match(FLAG_URL);})
        .then(function(hit){return !!hit;}).catch(function(){return false;})
    : Promise.resolve(false);
  var idbCheck=idb('readonly',function(st){return st.get('signed');})
    .then(function(v){return v==='1';}).catch(function(){return false;});
  var flagCheck=Promise.all([cacheCheck,idbCheck])
    .then(function(r){return r[0]||r[1];});
  /* Same session guard as News: closed/15s shown once per session,
     shared keys so closing on one site also rests it on the other. */
  try{
    if(sessionStorage.getItem('ald-gonetap-session-done')==='1')return;
    var _ts=+sessionStorage.getItem('ald-gonetap-ts')||0;
    if(_ts&&Date.now()-_ts>=15000){sessionStorage.setItem('ald-gonetap-session-done','1');return;}
  }catch(e){return;}
  var box=document.createElement('div');box.id='ald-gonetap';box.hidden=true;
  box.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:70;width:min(360px,94vw);box-sizing:border-box;background:#ffffff;color:#14213d;border:1px solid rgba(20,33,61,.15);border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.28);padding:16px 16px 14px;text-align:center;font-family:system-ui,-apple-system,\'Segoe UI\',Roboto,sans-serif';
  box.innerHTML='<button type="button" id="ald-gonetap-close" aria-label="Close" style="position:absolute;top:2px;right:4px;width:44px;height:44px;background:none;border:none;box-shadow:none;color:#5b6472;font-size:24px;line-height:1;cursor:pointer;padding:0">&times;</button>'
    +'<div style="font-weight:800;font-size:17px;padding:0 36px">America Life Daily</div>'
    +'<div id="ald-gonetap-sub" style="font-size:14px;color:#4b5563;margin:4px 0 12px">Sign in with your Gmail</div>'
    +'<div id="ald-gonetap-btn" style="display:flex;justify-content:center;min-height:44px"></div>'
    +'<div id="ald-gonetap-optmsg" role="status" style="font-size:13px;color:#4b5563;margin-top:8px"></div>';
  var style=document.createElement('style');
  /* 9.70: exact News guard copied too, so card is centred/not cut off
     on every Stories page even before stories.css loads. */
  style.textContent='#ald-gonetap:not([hidden]){display:block!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important}'
    +'#ald-gonetap{left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:min(360px,94vw)!important;max-width:94vw!important}'
    +'#ald-gonetap iframe,#ald-gonetap-btn iframe{max-width:100%!important}';
  document.head.appendChild(style);
  document.body.appendChild(box);
  var btn=document.getElementById('ald-gonetap-btn'),shown=false,closed=false,autoT=null;
  function msg(t){var m=document.getElementById('ald-gonetap-optmsg');if(m)m.textContent=t;}
  function hide(){closed=true;box.hidden=true;if(window.__aldFixWidth)window.__aldFixWidth();}
  document.getElementById('ald-gonetap-close').addEventListener('click',function(){
    try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}
    setRest(30);hide();});
  function show(){ /* same as News: after button renders +800ms, 15s rest */
    if(shown||closed||signed())return;shown=true;box.hidden=false;
    try{if(!sessionStorage.getItem('ald-gonetap-ts'))sessionStorage.setItem('ald-gonetap-ts',String(Date.now()));}catch(e){}
    setInterval(function(){if(closed)return;
      if(signed()){markSigned();hide();return;}
      if(!document.body.contains(box))document.body.appendChild(box);
      if(box.hidden)box.hidden=false;
      if(box.style.display==='none')box.style.display='';},500);
    var rem=15000-(Date.now()-(+sessionStorage.getItem('ald-gonetap-ts')||Date.now()));
    autoT=setTimeout(function(){if(closed)return;
      try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}
      setRest(7);hide();},Math.max(0,rem));
  }
  function cb(r){try{
    if(!r||!r.credential)throw 0;
    var part=r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    while(part.length%4)part+='=';
    var bin=atob(part),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    var j=JSON.parse(new TextDecoder('utf-8').decode(bytes));
    try{localStorage.setItem('ald-reader',JSON.stringify({name:j.name||''}));}catch(e){}
    markSigned();
    try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}
    var _try=0;function _save(){_try++;
      fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_google_signin',{method:'POST',keepalive:true,headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},body:JSON.stringify({p_credential:r.credential})})
      .then(function(res){if(!(res&&res.ok)&&_try<5)setTimeout(_save,2000*_try);})
      .catch(function(){if(_try<5)setTimeout(_save,2000*_try);});}
    _save();
    var t=document.getElementById('ald-gonetap-sub');
    if(t)t.textContent='Welcome'+(j.name?', '+j.name.split(' ')[0]:'')+' — you are signed in.';
    btn.style.display='none';msg('');clearTimeout(autoT);
    setTimeout(function(){hide();if(window.__aldFixWidth)setTimeout(window.__aldFixWidth,400);},1800);
  }catch(e){msg('Sign-in did not finish. Please tap the Google button again.');}}
  var tries=0;
  function init(){
    if(!window.google||!google.accounts||!google.accounts.id){retry();return;}
    google.accounts.id.initialize({client_id:'1021830713765-j9kvgcm9j4e5ctou567eh1h652ohnspe.apps.googleusercontent.com',callback:cb,auto_select:false,cancel_on_tap_outside:false,context:'signin',ux_mode:'popup',use_fedcm_for_button:false,itp_support:true,
      error_callback:function(){msg('Sign-in did not finish. Please tap the Google button again.');}});
    var _loc='en';try{
      var _q=new URLSearchParams(location.search).get('lang');
      var _c=(document.cookie.match(/googtrans=\/en\/([a-zA-Z-]+)/)||[])[1];
      _loc=(location.pathname.match(/^\/stories\/([a-z]{2}(?:-[a-z]{2})?)\//)||[])[1]||_q||_c||
        localStorage.getItem('ald-stories-lang')||localStorage.getItem('ald-lang-sync')||
        localStorage.getItem('ald-lang-manual-v4')&&localStorage.getItem('ald-lang')||'en';
    }catch(e){}
    btn.innerHTML='';
    google.accounts.id.renderButton(btn,{type:'standard',theme:'outline',size:'large',text:'signin_with',shape:'pill',width:300,logo_alignment:'left',locale:_loc,
      click_listener:function(){msg('Opening Google sign-in\u2026');}});
    var n=0,t=setInterval(function(){n++;
      if(btn.childNodes.length){clearInterval(t);setTimeout(show,800);}
      else if(n>24){clearInterval(t);}},250);
  }
  function retry(){if(++tries>3){show();msg('Google sign-in could not load. Check connection and refresh.');return;}
    setTimeout(load,1200*tries);}
  function load(){var sc=document.createElement('script');
    sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.defer=true;
    sc.onload=init;sc.onerror=retry;document.head.appendChild(sc);}
  window.addEventListener('storage',function(e){
    if(KEYS.indexOf(e.key)>=0||e.key==='ald-reader'){if(signed()){markSigned();hide();}}});
  /* Wait for BOTH persistent-marker checks before loading Google or
     showing anything (9.91.8: no short race that could flash/ask a
     remembered reader on a slow phone; 2.5s cap only if a store hangs,
     and show() re-checks signed() before the card appears). */
  var started=false;
  function start(){if(started)return;started=true;
    if(signed()||restUntil()>Date.now()){if(signed())markSigned();hide();return;}load();}
  flagCheck.then(function(hit){
    if(hit){markSigned();hide();started=true;return;}
    start();
  });
  setTimeout(start,2500);
}catch(e){}})();

/* 9.91.53 LOCKED Ads loader (only Ads unlock): load separate Stories
   Ads module on every Stories page; module guards duplicates. */
(function(){try{
 if(!/^\/stories\//.test(location.pathname))return;
 if(document.querySelector('script[src*="ald-stories-ads.js"]'))return;
 var s=document.createElement('script');
 s.src='/stories/ald-stories-ads.js?v=9.91.53';s.defer=true;
 document.head.appendChild(s);
}catch(e){}})();
