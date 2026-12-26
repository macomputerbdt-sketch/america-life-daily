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

/* Sign-in sync both sites (Stories 9.64, popup fix 9.66, shared flag 9.67 / News Version 83): one Google
   sign-in for News + Stories. Same origin, so cookie (Path=/) +
   localStorage + IndexedDB are shared; signing in on either site marks
   both, signed readers never see the card again on either site.
   Data/admin/Supabase stay separate; only the reader sign-in state syncs. */
(function(){try{
  if(/\/stories\/admin/.test(location.pathname))return;
  var KEYS=['ald-signed-in','ald-signed-v12','ald-gonetap-done','ald-gonetap-done2','ald-gmail-stored-v1'];
  function signed(){try{
    if(/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie))return true;
    return KEYS.some(function(k){return !!localStorage.getItem(k);})||
      !!localStorage.getItem('ald-reader')||!!localStorage.getItem('ald-news-optin');
  }catch(e){return false;}}
  function mark(){try{
    KEYS.forEach(function(k){localStorage.setItem(k,'1');});
    /* Shared flag: sign in once on either site, both sites stay signed in.
       Never keep/show email: strip it from any older reader record. */
    try{var r=JSON.parse(localStorage.getItem('ald-reader')||'null');
      if(r&&r.email)localStorage.setItem('ald-reader',JSON.stringify({name:r.name||''}));}catch(e){}
    document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
  }catch(e){}}
  window.__aldSigned=signed;
  if(signed()){mark();return;}
  try{if(sessionStorage.getItem('ald-signin-sync-closed')==='1')return;}catch(e){}
  function show(){
    if(signed()||document.getElementById('ald-gonetap'))return;
    var box=document.createElement('div');box.id='ald-gonetap';
    box.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:2147483000;pointer-events:auto;width:min(360px,94vw);box-sizing:border-box;background:#ffffff;color:#14213d;border:1px solid rgba(20,33,61,.15);border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.28);padding:16px;text-align:center;font-family:system-ui,sans-serif';
    box.innerHTML='<button type="button" aria-label="Close" style="position:absolute;top:2px;right:4px;width:44px;height:44px;background:none;border:none;color:#5b6472;font-size:24px;cursor:pointer">&times;</button>'
      +'<div style="font-weight:800;font-size:17px">America Life Daily</div>'
      +'<div style="font-size:14px;color:#4b5563;margin:4px 0 12px">Sign in with your Gmail</div>'
      +'<div id="ald-signin-sync-btn" style="display:flex;justify-content:center;min-height:44px"></div>'
      +'<div id="ald-signin-sync-msg" role="status" style="font-size:13px;color:#4b5563;margin-top:8px"></div>';
    document.body.appendChild(box);
    box.querySelector('button').addEventListener('click',function(){
      try{sessionStorage.setItem('ald-signin-sync-closed','1');}catch(e){}box.remove();if(window.__aldFixWidth)window.__aldFixWidth();});
    function msg(t){var m=document.getElementById('ald-signin-sync-msg');if(m)m.textContent=t;}
    function cb(r){try{
      if(!r||!r.credential)throw 0;
      var part=r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
      while(part.length%4)part+='=';
      var bin=atob(part),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      var j=JSON.parse(new TextDecoder('utf-8').decode(bytes));
      /* Email is never shown publicly and is not kept in localStorage. */
      try{localStorage.setItem('ald-reader',JSON.stringify({name:j.name||''}));}catch(e){}
      mark();msg('\u2713 Signed in');
      fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_google_signin',{method:'POST',keepalive:true,headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},body:JSON.stringify({p_credential:r.credential})}).catch(function(){});
      setTimeout(function(){box.remove();if(window.__aldFixWidth){window.__aldFixWidth();setTimeout(window.__aldFixWidth,400);}},900);
    }catch(e){msg('Sign-in did not finish. Please tap the Google button again.');}}
    var tries=0;
    function init(){
      if(!window.google||!google.accounts||!google.accounts.id){retry();return;}
      /* Classic popup flow: FedCM button clicks silently fail in some
         Android/in-app browsers, so do not use FedCM for the button. */
      google.accounts.id.initialize({client_id:'1021830713765-j9kvgcm9j4e5ctou567eh1h652ohnspe.apps.googleusercontent.com',callback:cb,auto_select:false,cancel_on_tap_outside:false,context:'signin',ux_mode:'popup',use_fedcm_for_button:false,itp_support:true,
        error_callback:function(){msg('Sign-in did not finish. Please tap the Google button again.');}});
      var el=document.getElementById('ald-signin-sync-btn');el.innerHTML='';
      google.accounts.id.renderButton(el,{type:'standard',theme:'outline',size:'large',text:'signin_with',shape:'pill',width:300,logo_alignment:'left',
        click_listener:function(){msg('Opening Google sign-in\u2026');}});
    }
    function retry(){if(++tries>3){msg('Google sign-in could not load. Check connection and refresh.');return;}
      setTimeout(load,1200*tries);}
    function load(){var sc=document.createElement('script');
      sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.defer=true;
      sc.onload=init;sc.onerror=retry;document.head.appendChild(sc);}
    load();
  }
  window.addEventListener('storage',function(e){
    if(KEYS.indexOf(e.key)>=0||e.key==='ald-reader'){if(signed()){mark();
      var b=document.getElementById('ald-gonetap');if(b)b.remove();}}});
  setTimeout(show,2500);
}catch(e){}})();
