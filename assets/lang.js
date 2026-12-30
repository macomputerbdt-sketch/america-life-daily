/* Non-translate site helpers only (Version 40.4 isolation):
   translate/language code lives in ald-translate.js,
   ald-translate-lang.js and ald-translate-community.js.
   Do not add translate code here. */

/* Version 7 (2026-12-24): live visitor / unique click / country counter.
   The ping script had been lost, so counts stopped. Anonymous only:
   SHA-256 hash of random browser id, one phone/browser once a day,
   country code only. Admin/Submit not counted. */
(function(){
  try{
    if(/\/(admin|submit)\.html$/.test(location.pathname))return;
    var KEY='sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo';
    var URL='https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_live_ping';
    var vid=null;
    try{vid=localStorage.getItem('ald-visitor-id');
      if(!vid){vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now()+'-'+Math.random());
        localStorage.setItem('ald-visitor-id',vid);}}catch(e){return;}
    if(!(window.crypto&&crypto.subtle&&crypto.subtle.digest))return;
    function country(){
      try{var g=JSON.parse(localStorage.getItem('ald-geo-lang')||'null');
        if(g&&/^[A-Z]{2}$/.test(g.cc||''))return g.cc;}catch(e){}
      var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
      var TZ={'Asia/Riyadh':'SA','Asia/Dubai':'AE','Asia/Qatar':'QA','Asia/Kuwait':'KW','Asia/Bahrain':'BH','Asia/Muscat':'OM','Asia/Dhaka':'BD','Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Karachi':'PK','Asia/Kathmandu':'NP','Asia/Colombo':'LK','Asia/Shanghai':'CN','Asia/Hong_Kong':'HK','Asia/Taipei':'TW','Asia/Tokyo':'JP','Asia/Seoul':'KR','Asia/Jakarta':'ID','Asia/Kuala_Lumpur':'MY','Asia/Bangkok':'TH','Asia/Ho_Chi_Minh':'VN','Asia/Yangon':'MM','Asia/Tehran':'IR','Asia/Kabul':'AF','Europe/Istanbul':'TR','Asia/Istanbul':'TR','Europe/Moscow':'RU','Europe/Kyiv':'UA','Europe/Berlin':'DE','Europe/Paris':'FR','Europe/Madrid':'ES','Europe/Lisbon':'PT','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/London':'GB','America/Sao_Paulo':'BR','America/Mexico_City':'MX','Africa/Cairo':'EG','Africa/Lagos':'NG','Africa/Nairobi':'KE','Australia/Sydney':'AU','Pacific/Auckland':'NZ'};
      if(TZ[tz])return TZ[tz];
      if(/^America\/(New_York|Chicago|Denver|Los_Angeles|Anchorage|Phoenix|Detroit|Boise|Indiana|Kentucky|North_Dakota)/.test(tz))return 'US';
      if(/^America\/(Toronto|Vancouver|Montreal|Winnipeg|Edmonton|Halifax)/.test(tz))return 'CA';
      var m=String(navigator.language||'').match(/-([A-Za-z]{2})$/);
      return m?m[1].toUpperCase():null;
    }
    var cc=country();
    function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),
      function(b){return ('0'+b.toString(16)).slice(-2);}).join('');}
    var hashP=crypto.subtle.digest('SHA-256',new TextEncoder().encode(vid)).then(hex);
    function ping(click){
      hashP.then(function(h){
        fetch(URL,{method:'POST',keepalive:true,
          headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},
          body:JSON.stringify({p_hash:h,p_click:click||null,p_country:cc})}).catch(function(){});
      }).catch(function(){});
    }
    ping(null);
    function riyadhDay(){
      try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',
        year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
      catch(e){return new Date().toDateString();}
    }
    document.addEventListener('click',function(e){
      try{
        var day=riyadhDay();
        if(localStorage.getItem('ald-count-click-day')===day)return;
        localStorage.setItem('ald-count-click-day',day);
        var t=e.target,kind='other';
        var a=t&&t.closest?t.closest('a'):null;
        if(t&&t.closest&&t.closest('img.ald,.brandrow img'))kind='logo';
        else if(t&&t.closest&&t.closest('.sitename'))kind='sitename';
        else if(a&&/index\.html$|\/$/.test(a.getAttribute('href')||'')&&
          /home/i.test(a.textContent||''))kind='home';
        else if(a&&/(articles\/|community\.html|share\/)/.test(a.getAttribute('href')||''))kind='news';
        ping(kind);
      }catch(err){}
    },true);
  }catch(e){}
})();

/* Version 12: Google sign-in persistence. Signed-in state must survive
   site/service-worker updates and refreshes: keep it in three places
   (localStorage + long cookie + IndexedDB), restore from any one,
   roll the cookie forward on every visit, and ask the browser for
   persistent storage so updates/cleanup do not evict it. Signed-in
   readers never see the Google card again (subscribe opt-in excepted,
   as Version 10). No name/email stored here, only a signed flag. */
(function(){try{
  if(/\/(admin|submit)\.html$/.test(location.pathname))return;
  var KEY='ald-signed-v12';
  function cookieSigned(){return /(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie);}
  function localSigned(){try{return !!(localStorage.getItem('ald-gmail-stored-v1')||localStorage.getItem('ald-gonetap-done')||localStorage.getItem('ald-gonetap-done2')||localStorage.getItem('ald-reader')||localStorage.getItem('ald-news-optin')||localStorage.getItem(KEY));}catch(e){return false;}}
  function markSigned(){
    try{localStorage.setItem(KEY,'1');localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');}catch(e){}
    try{document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';}catch(e){}
    idbSet();
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
  }
  function hideCard(){
    if(/\/subscribe\.html$/.test(location.pathname)){try{if(!localStorage.getItem('ald-news-optin'))return;}catch(e){}}
    var b=document.getElementById('ald-gonetap');if(b)b.hidden=true;
    try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}
    var hn=0,ht=setInterval(function(){hn++;var c=document.getElementById('ald-gonetap');if(c)c.hidden=true;if(hn>40)clearInterval(ht);},400);
  }
  function idbOpen(cb){try{
    var r=indexedDB.open('ald-reader-db',1);
    r.onupgradeneeded=function(){try{r.result.createObjectStore('kv');}catch(e){}};
    r.onsuccess=function(){cb(r.result);};
    r.onerror=function(){cb(null);};
  }catch(e){cb(null);}}
  function idbSet(){idbOpen(function(db){if(!db)return;try{
    db.transaction('kv','readwrite').objectStore('kv').put('1',KEY);
  }catch(e){}});}
  function idbGet(cb){idbOpen(function(db){if(!db)return cb(false);try{
    var q=db.transaction('kv','readonly').objectStore('kv').get(KEY);
    q.onsuccess=function(){cb(q.result==='1');};
    q.onerror=function(){cb(false);};
  }catch(e){cb(false);}});}
  if(cookieSigned()||localSigned()){markSigned();hideCard();}
  else idbGet(function(v){if(v){markSigned();hideCard();}});
  /* If sign-in happens during this visit, save it to all stores too. */
  var n=0,t=setInterval(function(){n++;
    if(cookieSigned()||localSigned()){markSigned();clearInterval(t);}
    else if(n>24)clearInterval(t);
  },5000);
  document.addEventListener('visibilitychange',function(){
    if(!document.hidden&&(cookieSigned()||localSigned()))markSigned();
  });
}catch(e){}})();

/* Version 9: restore Google sign-in card (lost from pages; build.py footer
   also carries it, this skips if already present). */
(function(){try{
  if(document.getElementById('ald-gonetap'))return;
  if(/\/(admin|submit)\.html$/.test(location.pathname))return;
  var html="<style>#ald-gonetap:not([hidden]){display:block!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important}</style><div id=\"ald-gonetap\" hidden style=\"position:static;margin:12px auto;width:min(360px,94vw);box-sizing:border-box;background:#ffffff;color:#14213d;border:1px solid rgba(20,33,61,.15);border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.28);padding:16px 16px 14px;text-align:center;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif\"><button type=\"button\" id=\"ald-gonetap-close\" aria-label=\"Close\" style=\"position:absolute;top:2px;right:4px;width:44px;height:44px;background:none;border:none;box-shadow:none;color:#5b6472;font-size:24px;line-height:1;cursor:pointer;padding:0\">&times;</button><div style=\"font-weight:800;font-size:17px;padding:0 36px\">America Life Daily</div><div id=\"ald-gonetap-sub\" style=\"font-size:14px;color:#4b5563;margin:4px 0 12px\">Sign in with your Gmail</div><div id=\"ald-gonetap-btn\" style=\"display:flex;justify-content:center;min-height:44px\"></div><button type=\"button\" id=\"ald-gonetap-optin\" hidden style=\"margin-top:10px;width:100%;min-height:48px;border:0;border-radius:999px;background:#0066ff;color:#fff;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 6px 18px rgba(0,102,255,.35)\">\u2709\ufe0f Get news by email</button><div id=\"ald-gonetap-optmsg\" style=\"font-size:13px;color:#4b5563;margin-top:8px\"></div></div><script>(function(){if(/\\/(admin|submit)\\.html$/.test(location.pathname))return;var _d=new Date(),today=_d.getFullYear()+'-'+(_d.getMonth()+1)+'-'+_d.getDate();var mig=false,openToday=false;try{var _sub=/\\/subscribe\\.html$/.test(location.pathname)&&!localStorage.getItem('ald-news-optin');if(_sub){try{sessionStorage.removeItem('ald-gonetap-ts');sessionStorage.removeItem('ald-gonetap-session-done');}catch(e){}}var _signed=/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie)||!!(localStorage.getItem('ald-gmail-stored-v1')||localStorage.getItem('ald-gonetap-done')||localStorage.getItem('ald-gonetap-done2')||localStorage.getItem('ald-reader')||localStorage.getItem('ald-news-optin'));if(_signed&&!_sub){localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';return;}if(!_sub&&Date.now()-(+localStorage.getItem('ald-gonetap-closed-at')||0)<30*24*3600*1000&&localStorage.getItem('ald-gonetap-closed-at'))return;if(sessionStorage.getItem('ald-gonetap-session-done')==='1')return;var _ts=+sessionStorage.getItem('ald-gonetap-ts')||0;if(_ts&&Date.now()-_ts>=15000){sessionStorage.setItem('ald-gonetap-session-done','1');return;}}catch(e){return;}var box=document.getElementById('ald-gonetap'),btn=document.getElementById('ald-gonetap-btn'),shown=false,autoT=null,cred=null;if(mig){var _s=document.getElementById('ald-gonetap-sub');if(_s)_s.textContent='Please sign in once more with your Gmail';}function mark(){try{if(!sessionStorage.getItem('ald-gonetap-ts'))sessionStorage.setItem('ald-gonetap-ts',String(Date.now()));}catch(e){}}var closed=false;function hide(){closed=true;box.hidden=true;}document.getElementById('ald-gonetap-close').addEventListener('click',function(){try{sessionStorage.setItem('ald-gonetap-session-done','1');localStorage.setItem('ald-gonetap-closed-at',String(Date.now()));}catch(e){}hide();});document.getElementById('ald-gonetap-optin').addEventListener('click',function(){var b=this,m=document.getElementById('ald-gonetap-optmsg');if(!cred)return;b.disabled=true;b.textContent='Saving\u2026';fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_google_news_optin',{method:'POST',keepalive:true,headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},body:JSON.stringify({p_credential:cred})}).then(function(res){if(!res||!res.ok)throw 0;try{localStorage.setItem('ald-news-optin','1');localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';}catch(e){}b.hidden=true;if(m)m.textContent='\u2713 You will get news by email.';setTimeout(hide,2500);}).catch(function(){b.disabled=false;b.textContent='\u2709\ufe0f Get news by email';if(m)m.textContent='Could not save. Please try again.';});});function cb(r){try{var j=JSON.parse(decodeURIComponent(escape(atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))));localStorage.setItem('ald-reader',JSON.stringify({name:j.name||'',email:j.email||''}));localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}var _try=0;function _save(){_try++;fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_google_signin',{method:'POST',keepalive:true,headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},body:JSON.stringify({p_credential:r.credential})}).then(function(res){if(res&&res.ok){try{localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');}catch(e){}}else if(_try<5){setTimeout(_save,2000*_try);}}).catch(function(){if(_try<5){setTimeout(_save,2000*_try);}});}_save();var t=document.getElementById('ald-gonetap-sub');if(t)t.textContent='Welcome'+(j.name?', '+j.name.split(' ')[0]:'')+' \u2014 you are signed in.';btn.style.display='none';cred=r.credential;clearTimeout(autoT);var _done=false;try{_done=!!localStorage.getItem('ald-news-optin');}catch(e){}if(_done){setTimeout(hide,1800);}else{var _ob=document.getElementById('ald-gonetap-optin');if(_ob)_ob.hidden=false;var _om=document.getElementById('ald-gonetap-optmsg');if(_om)_om.textContent='Only if you tap this button will we email you news.';setTimeout(function(){if(!closed)hide();},30000);}return;}catch(e){}hide();}function show(){if(shown)return;shown=true;box.hidden=false;mark();setInterval(function(){if(closed)return;try{if(localStorage.getItem('ald-signed-v12')||localStorage.getItem('ald-signed-in')||localStorage.getItem('ald-gonetap-done')){hide();return;}}catch(e){}if(!document.body.contains(box))document.body.appendChild(box);if(box.hidden)box.hidden=false;if(box.style.display==='none')box.style.display='';},500);var _rem=15000-(Date.now()-(+sessionStorage.getItem('ald-gonetap-ts')||Date.now()));autoT=setTimeout(function(){if(closed)return;try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}hide();},Math.max(0,_rem));}function init(){if(!window.google||!google.accounts||!google.accounts.id)return;google.accounts.id.initialize({client_id:'1021830713765-j9kvgcm9j4e5ctou567eh1h652ohnspe.apps.googleusercontent.com',callback:cb,auto_select:false,use_fedcm_for_button:true});var _loc='en';try{var _q=new URLSearchParams(location.search).get('lang');var _c=(document.cookie.match(/googtrans=\\/en\\/([a-zA-Z-]+)/)||[])[1];_loc=(location.pathname.match(/^\\/([a-z]{2}(?:-[a-z]{2})?)\\//)||[])[1]||_q||_c||localStorage.getItem('ald-lang-manual-v4')||localStorage.getItem('ald-lang')||'en';}catch(e){}google.accounts.id.renderButton(btn,{type:'standard',theme:'outline',size:'large',text:'signin_with',shape:'pill',width:300,logo_alignment:'left',locale:_loc});var n=0,t=setInterval(function(){n++;if(btn.childNodes.length){clearInterval(t);setTimeout(show,800);}else if(n>24){clearInterval(t);}},250);}var sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.defer=true;sc.onload=init;document.head.appendChild(sc);})();</script>";
  var doc=new DOMParser().parseFromString(html,'text/html');
  Array.prototype.slice.call(doc.body.childNodes).forEach(function(n){
    if(n.tagName==='SCRIPT'){var s=document.createElement('script');s.textContent=n.textContent;document.body.appendChild(s);}
    else document.body.appendChild(document.importNode(n,true));
  });
}catch(e){}})();

/* Version 13.5: bell inside language wrap below globe with 8px gap, no overlap. Version 13.4: bell below language button, same style/size; bell tap registers service worker first (was never registered, ready never resolved, bell did nothing). Version 13.3: 🔔 bell at bottom-left corner, small round, dims on scroll (Tanvir: not on right side). Version 13.2 visibility fix kept. Version 13 opt-in. Small round button only,
   no popup: reader taps, browser asks permission, subscription is
   saved privately. Max 1 notification/day is enforced server-side. */
(function(){try{
  if(/\/(admin|submit)\.html$/.test(location.pathname))return;
  var SB='https://rvbtvnmmztkggtbamxsh.supabase.co';
  var KEY='sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo';
  var VAPID='BPugidtzfQ1D2v-ShHPUs-fff1uPsgFlQq7rTQdRj5GattOyCmHMTd3zaWHXlKEGjz7HWBvt6aK2G0DAzRyz4pM';
  function b64u(s){var p='='.repeat((4-s.length%4)%4);var b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));var o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o;}
  function readerCountry(){ /* Version 16: country code only, private */
    try{var g=JSON.parse(localStorage.getItem('ald-geo-lang')||'null');
      if(g&&/^[A-Z]{2}$/.test(g.cc||''))return g.cc;}catch(e){}
    var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
    var TZ={'Asia/Riyadh':'SA','Asia/Dubai':'AE','Asia/Qatar':'QA','Asia/Kuwait':'KW','Asia/Bahrain':'BH','Asia/Muscat':'OM','Asia/Dhaka':'BD','Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Karachi':'PK','Asia/Kathmandu':'NP','Asia/Colombo':'LK','Asia/Shanghai':'CN','Asia/Hong_Kong':'HK','Asia/Taipei':'TW','Asia/Tokyo':'JP','Asia/Seoul':'KR','Asia/Jakarta':'ID','Asia/Kuala_Lumpur':'MY','Asia/Bangkok':'TH','Asia/Ho_Chi_Minh':'VN','Asia/Yangon':'MM','Asia/Manila':'PH','Asia/Tehran':'IR','Asia/Kabul':'AF','Europe/Istanbul':'TR','Asia/Istanbul':'TR','Europe/Moscow':'RU','Europe/Kyiv':'UA','Europe/Berlin':'DE','Europe/Paris':'FR','Europe/Madrid':'ES','Europe/Lisbon':'PT','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/London':'GB','America/Sao_Paulo':'BR','America/Mexico_City':'MX','Africa/Cairo':'EG','Africa/Lagos':'NG','Africa/Nairobi':'KE','Australia/Sydney':'AU','Pacific/Auckland':'NZ'};
    if(TZ[tz])return TZ[tz];
    if(/^America\/(New_York|Chicago|Denver|Los_Angeles|Anchorage|Phoenix|Detroit|Boise|Indiana|Kentucky|North_Dakota)/.test(tz))return 'US';
    if(/^America\/(Toronto|Vancouver|Montreal|Winnipeg|Edmonton|Halifax)/.test(tz))return 'CA';
    var m=String(navigator.language||'').match(/-([A-Za-z]{2})$/);
    return m?m[1].toUpperCase():null;
  }
  function save(sub){
    var j=sub.toJSON();
    return fetch(SB+'/rest/v1/rpc/ald_push_subscribe',{method:'POST',keepalive:true,
      headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},
      body:JSON.stringify({p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,
        p_lang:(document.documentElement.lang||'en').slice(0,10),p_country:readerCountry()})});
  }
  var btn=document.createElement('button');
  btn.type='button';btn.id='ald-bell';btn.setAttribute('aria-label','Get news notifications');
  btn.title='Get news notifications';
  btn.className='ald-lang-btn notranslate';btn.setAttribute('translate','no');
  btn.style.cssText='position:absolute!important;right:0!important;left:auto!important;top:calc(100% + 8px)!important;bottom:auto!important;z-index:999!important;visibility:visible!important;display:flex;align-items:center;justify-content:center';
  btn.textContent='\uD83D\uDD14';
  function pageLang(){
    var m=location.pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\//i);
    if(m)return m[1].toLowerCase();
    var c=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
    if(c)return decodeURIComponent(c[1]).toLowerCase();
    return (document.documentElement.lang||'en').toLowerCase();
  }
  var MSG={
    en:{secure:'Notifications need the secure https site.',unsupported:'Notifications are not supported in this browser. Please open in Chrome.',blocked:'Notifications are blocked. Please allow them in browser settings.',off:'Notifications turned off.',offFail:'Could not turn off. Please tap again.',turning:'Turning on notifications…',allow:'Please tap Allow to turn on notifications.',on:'Notifications on — max 1 a day.',saveFail:'Could not save. Please tap again.',fail:'Could not turn on notifications.'},
    bn:{secure:'Notification-এর জন্য secure https link লাগবে।',unsupported:'এই browser-এ notification চলবে না। Chrome দিয়ে খুলুন।',blocked:'Notification বন্ধ করা আছে। Browser setting থেকে Allow করুন।',off:'Notification বন্ধ হয়েছে।',offFail:'বন্ধ হয়নি, আবার চাপ দিন।',turning:'Notification অন হচ্ছে…',allow:'Allow না দিলে notification অন হবে না।',on:'Notification অন হয়েছে — দিনে সর্বোচ্চ 1টা।',saveFail:'Save হয়নি, আবার চাপ দিন।',fail:'Notification অন হয়নি।'},
    ar:{secure:'تحتاج الإشعارات إلى موقع https الآمن.',unsupported:'الإشعارات غير مدعومة في هذا المتصفح.',blocked:'الإشعارات محظورة. اسمح بها من إعدادات المتصفح.',off:'تم إيقاف الإشعارات.',offFail:'تعذر الإيقاف. حاول مرة أخرى.',turning:'جارٍ تشغيل الإشعارات…',allow:'اضغط سماح لتشغيل الإشعارات.',on:'الإشعارات مفعلة — بحد أقصى 1 يوميًا.',saveFail:'تعذر الحفظ. حاول مرة أخرى.',fail:'تعذر تشغيل الإشعارات.'},
    hi:{secure:'सूचनाओं के लिए सुरक्षित https साइट चाहिए।',unsupported:'इस ब्राउज़र में सूचनाएँ समर्थित नहीं हैं।',blocked:'सूचनाएँ बंद हैं। ब्राउज़र सेटिंग से अनुमति दें।',off:'सूचनाएँ बंद हो गईं।',offFail:'बंद नहीं हुआ। फिर से दबाएँ।',turning:'सूचनाएँ चालू हो रही हैं…',allow:'सूचनाएँ चालू करने के लिए Allow दबाएँ।',on:'सूचनाएँ चालू हैं — दिन में अधिकतम 1।',saveFail:'सेव नहीं हुआ। फिर से दबाएँ।',fail:'सूचनाएँ चालू नहीं हुईं।'},
    ur:{secure:'اطلاعات کے لیے محفوظ https سائٹ چاہیے۔',unsupported:'اس براؤزر میں اطلاعات سپورٹ نہیں ہیں۔',blocked:'اطلاعات بند ہیں۔ براؤزر سیٹنگ سے اجازت دیں۔',off:'اطلاعات بند ہو گئیں۔',offFail:'بند نہیں ہوا۔ دوبارہ دبائیں۔',turning:'اطلاعات آن ہو رہی ہیں…',allow:'اطلاعات آن کرنے کے لیے Allow دبائیں۔',on:'اطلاعات آن ہیں — دن میں زیادہ سے زیادہ 1۔',saveFail:'محفوظ نہیں ہوا۔ دوبارہ دبائیں۔',fail:'اطلاعات آن نہیں ہوئیں۔'}
  };
  function toast(key){
    var lang=pageLang();var dict=MSG[lang]||MSG[lang.split('-')[0]]||MSG.en;
    var msg=dict[key]||MSG.en[key]||key;
    var old=document.getElementById('ald-toast');if(old)old.remove();
    var t=document.createElement('div');t.id='ald-toast';t.className='notranslate';t.setAttribute('translate','no');
    t.innerHTML='<span style="font-size:16px;line-height:1">\uD83D\uDD14</span><span></span>';
    t.lastChild.textContent=msg;
    t.style.cssText='position:fixed;left:50%;transform:translate(-50%,12px);opacity:0;transition:opacity .3s,transform .3s;bottom:calc(78px + env(safe-area-inset-bottom));z-index:1002;display:flex;align-items:center;gap:9px;background:linear-gradient(135deg,#14213d,#1d3260);color:#fff;padding:11px 16px;border:1.5px solid #f2c14e;border-radius:16px;font:600 13.5px/1.4 system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.4);max-width:min(340px,92vw);text-align:left';
    document.body.appendChild(t);
    requestAnimationFrame(function(){t.style.opacity='1';t.style.transform='translate(-50%,0)';});
    setTimeout(function(){t.style.opacity='0';t.style.transform='translate(-50%,12px)';setTimeout(function(){t.remove();},320);},3400);
  }
  function markOn(){btn.textContent='\u2713';btn.title='Notifications on — tap to turn off';}
  function markOff(){btn.textContent='\uD83D\uDD14';btn.title='Get news notifications';}
  var langWrap=document.querySelector('.ald-lang');if(langWrap){var st=document.createElement('style');st.textContent='.ald-lang-panel{z-index:1001!important}';document.head.appendChild(st);langWrap.appendChild(btn);}else{document.body.appendChild(btn);btn.style.setProperty('right','12px','important');btn.style.setProperty('top','92px','important');}
  var scrollT=null;
  addEventListener('scroll',function(){btn.style.setProperty('opacity','.45','important');btn.style.transform='translateY(4px) scale(.82)';clearTimeout(scrollT);scrollT=setTimeout(function(){btn.style.setProperty('opacity','1','important');btn.style.transform='';},800);},{passive:true});
  function regSW(){
    return navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(function(reg){
      return navigator.serviceWorker.ready.then(function(){return reg;});
    });
  }
  btn.addEventListener('click',function(){
    if(!window.isSecureContext){toast('secure');return;}
    if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){toast('unsupported');return;}
    if(Notification.permission==='denied'){toast('blocked');return;}
    if(btn.textContent==='\u2713'){
      regSW().then(function(reg){return reg.pushManager.getSubscription();}).then(function(cur){
        if(!cur){markOff();return;}
        var ep=cur.endpoint;
        return cur.unsubscribe().then(function(){
          fetch(SB+'/rest/v1/rpc/ald_push_unsubscribe',{method:'POST',keepalive:true,headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_endpoint:ep})}).catch(function(){});
          markOff();toast('off');
        });
      }).catch(function(){toast('offFail');});
      return;
    }
    toast('turning');
    var perm=(Notification.permission==='granted')?Promise.resolve('granted'):Notification.requestPermission();
    perm.then(function(p){
      if(p!=='granted'){toast('allow');return null;}
      return regSW();
    }).then(function(reg){
      if(!reg)return null;
      return reg.pushManager.getSubscription().then(function(cur){
        if(cur)return cur;
        return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});
      });
    }).then(function(sub){
      if(!sub)return;
      return save(sub).then(function(r){
        if(r&&r.ok){markOn();toast('on');}
        else toast('saveFail');
      });
    }).catch(function(err){
      toast('fail');
    });
  });
  if('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&Notification.permission==='granted'){
    regSW().then(function(reg){
      return reg.pushManager.getSubscription().then(function(sub){
        if(sub){markOn();save(sub).catch(function(){});}
      });
    }).catch(function(){});
  }
}catch(e){}})();

/* Version 17: top Admin button removed (bottom Admin link stays). */

/* Version 24 (2026-12-24): Trending Now removed at Tanvir request. */

/* Version 19 (2026-12-24): Install App side button restored.
   Small round ⬇ button left side (globe/bell stay right, no overlap),
   auto-hides on scroll down, returns on scroll up/top, dims idle.
   Tap installs via beforeinstallprompt when available, else shows
   short browser-menu instructions. Hidden in installed app. */
(function(){try{
  /* Version 20.1: after install, footer Download App button AND the
     safe-to-install text below it hide too (not only side button). */
  function hideFooterInstall(){
    ['ald-download','ald-install-safe'].forEach(function(id){
      var el=document.getElementById(id);
      if(el)el.style.setProperty('display','none','important');});
  }
  function showFooterInstall(){
    ['ald-download','ald-install-safe'].forEach(function(id){
      var el=document.getElementById(id);
      if(el)el.style.removeProperty('display');});
  }
  var mq=window.matchMedia('(display-mode: standalone)');
  var installedFlag=false;
  try{installedFlag=localStorage.getItem('ald-app-installed')==='1';}catch(e){}
  if(mq.matches||window.navigator.standalone===true||installedFlag){
    hideFooterInstall();
    if(mq.addEventListener)mq.addEventListener('change',function(e){
      if(e.matches)hideFooterInstall();});
    window.addEventListener('appinstalled',hideFooterInstall);
    if(navigator.getInstalledRelatedApps)
      navigator.getInstalledRelatedApps().then(function(apps){
        if(apps&&apps.length)hideFooterInstall();}).catch(function(){});
    /* If browser offers install again (app removed), show them back. */
    window.addEventListener('beforeinstallprompt',function(e){
      e.preventDefault();
      try{localStorage.removeItem('ald-app-installed');}catch(err){}
      showFooterInstall();});
    return;
  }
  if(/\/(admin|submit)\.html$/.test(location.pathname))return;
  if(document.getElementById('ald-install-btn'))return;
  var st=document.createElement('style');
  st.textContent='#ald-install-btn{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:998;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;background:linear-gradient(135deg,#c8102e,#8b1a1a);color:#fff;border:2px solid #fff;font:700 20px/1 Arial,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 12px rgba(20,33,61,.4);cursor:pointer;transition:opacity .25s ease,transform .25s ease}'
  +'#ald-install-btn.ald-install-hide{opacity:0;visibility:hidden;transform:translateX(-76px);pointer-events:none}'
  +'#ald-install-btn.ald-install-dim{opacity:.45;transform:scale(.85)}'
  +'#ald-install-note{position:fixed;left:62px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:998;max-width:min(260px,72vw);background:#14213d;color:#fff;border:1px solid rgba(255,215,0,.5);border-radius:14px;padding:11px 13px;font:13px/1.5 Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35)}'
  +'#ald-install-note[hidden]{display:none}'
  +'@media print{#ald-install-btn,#ald-install-note{display:none!important}}';
  document.head.appendChild(st);
  var btn=document.createElement('button');
  btn.type='button';btn.id='ald-install-btn';btn.className='notranslate';
  btn.setAttribute('translate','no');
  btn.setAttribute('aria-label','Install App');btn.title='Install App';
  btn.textContent='⬇';
  var note=document.createElement('div');
  note.id='ald-install-note';note.hidden=true;
  note.innerHTML='<strong>Install App</strong><br>Open browser menu (⋮) and tap <strong>Install app</strong>. On iPhone Safari: <strong>Share</strong> then <strong>Add to Home Screen</strong>.';
  document.body.appendChild(btn);document.body.appendChild(note);
  /* Version 23 (2026-12-24): big install popup/banner removed at Tanvir request; small side install button + footer Download App stay (hide after install). Front news loads first without download. */
  var deferred=null,lastY=window.scrollY||0,idle=null;
  function dim(){clearTimeout(idle);idle=setTimeout(function(){
    btn.classList.add('ald-install-dim');note.hidden=true;},6000);}
  function show(){btn.classList.remove('ald-install-hide','ald-install-dim');dim();}
  dim();
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();deferred=e;show();});
  function markInstalled(){try{localStorage.setItem('ald-app-installed','1');}catch(e){}
    hideFooterInstall();btn.remove();note.remove();}
  window.addEventListener('appinstalled',markInstalled);
  if(navigator.getInstalledRelatedApps)
    navigator.getInstalledRelatedApps().then(function(apps){
      if(apps&&apps.length)markInstalled();}).catch(function(){});
  if(mq.addEventListener)mq.addEventListener('change',function(e){
    if(e.matches){hideFooterInstall();btn.remove();note.remove();}});
  btn.addEventListener('click',function(){
    show();
    if(deferred){var d=deferred;deferred=null;
      d.prompt();d.userChoice.then(function(c){
        if(c&&c.outcome==='accepted')markInstalled();
      }).catch(function(){});}
    else{note.hidden=!note.hidden;dim();}
  });
  var dl=document.getElementById('ald-download');
  if(dl)dl.addEventListener('click',function(){
    if(deferred){var d=deferred;deferred=null;
      d.prompt();d.userChoice.then(function(c){
        if(c&&c.outcome==='accepted')markInstalled();
      }).catch(function(){});}
    else{note.hidden=false;dim();}
  });
  document.addEventListener('click',function(e){
    if(!note.hidden&&!note.contains(e.target)&&e.target!==btn&&e.target!==dl)
      note.hidden=true;});
  window.addEventListener('scroll',function(){
    var y=window.scrollY||0;
    if(y<24)show();
    else if(y>lastY+4){btn.classList.add('ald-install-hide');note.hidden=true;}
    else if(y<lastY-8)show();
    lastY=y;
  },{passive:true});
}catch(e){}})();

/* Version 20 (2026-12-24): gentle auto-update. A site update reaches the
   reader's phone immediately in the background, but the reader stays
   exactly where they are: NO forced reload, scroll position and the
   half-read open story never move or disappear. The new version applies
   quietly on the next page the reader opens (or their own refresh). */
(function(){try{
  if(/^\/(admin|submit)\.html$/.test(location.pathname))return;
  /* Remember reading position; restore it only after a reload or
     back/forward, never on a fresh visit (no jumping). */
  var KEY='ald-read-pos-v20', saveT=null;
  function savePos(){
    try{sessionStorage.setItem(KEY,JSON.stringify(
      {p:location.pathname+location.search,y:Math.round(window.scrollY||0),t:Date.now()}));}catch(e){}
  }
  addEventListener('scroll',function(){
    clearTimeout(saveT);saveT=setTimeout(savePos,250);},{passive:true});
  addEventListener('pagehide',savePos);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden')savePos();});
  try{
    var nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{};
    if(nav.type==='reload'||nav.type==='back_forward'){
      var saved=JSON.parse(sessionStorage.getItem(KEY)||'null');
      if(saved&&saved.p===location.pathname+location.search&&saved.y>40
         &&Date.now()-saved.t<86400000){
        if('scrollRestoration' in history)history.scrollRestoration='manual';
        var restore=function(){window.scrollTo(0,saved.y);};
        if(document.readyState==='complete')setTimeout(restore,60);
        else addEventListener('load',function(){setTimeout(restore,60);});
        /* News/photos may render a moment later and grow the page;
           re-apply briefly, but stop the instant the reader scrolls. */
        var tries=0,iv=setInterval(function(){
          if(++tries>6||Math.abs((window.scrollY||0)-saved.y)<4){clearInterval(iv);return;}
          restore();},700);
        addEventListener('touchstart',function(){clearInterval(iv);},{passive:true,once:true});
        addEventListener('wheel',function(){clearInterval(iv);},{passive:true,once:true});
      }
    }
  }catch(e){}
  if(!('serviceWorker' in navigator))return;
  var hadController=!!navigator.serviceWorker.controller, told=false;
  function updatedNote(){
    if(told||!hadController)return; told=true;
    var bn=/^\/bn(\/|$)/.test(location.pathname);
    var n=document.createElement('div');
    n.className='notranslate';n.setAttribute('translate','no');
    n.textContent=bn?'✓ আপডেট হয়েছে':'✓ Updated';
    n.style.cssText='position:fixed;left:50%;transform:translate(-50%,10px);'
      +'bottom:calc(18px + env(safe-area-inset-bottom));z-index:1003;'
      +'pointer-events:none;opacity:0;transition:opacity .35s,transform .35s;'
      +'background:linear-gradient(135deg,#14213d,#1d3260);color:#fff;'
      +'border:1.5px solid #f2c14e;border-radius:999px;padding:8px 16px;'
      +'font:700 13px/1.3 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)';
    document.body.appendChild(n);
    requestAnimationFrame(function(){n.style.opacity='1';
      n.style.transform='translate(-50%,0)';});
    setTimeout(function(){n.style.opacity='0';
      n.style.transform='translate(-50%,10px)';
      setTimeout(function(){n.remove();},380);},2600);
  }
  /* New worker took over in the background: do NOT reload. The open
     page, its scroll position and half-read story stay untouched;
     the update applies on the next navigation. */
  var pageBorn=Date.now();
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    savePos(); updatedNote();
    /* Version 93 instant update: a just-opened page reloads once so
       the new version shows now. A reader deep in a story (scrolled
       or on the page a while) is never interrupted. */
    try{
      var last=+sessionStorage.getItem('ald-sw-reload')||0;
      if(hadController && Date.now()-pageBorn<20000 &&
         (window.scrollY||0)<300 && Date.now()-last>60000){
        sessionStorage.setItem('ald-sw-reload',String(Date.now()));
        setTimeout(function(){location.reload();},400);
      }
    }catch(e){}
  });
  function checkUpdate(reg){
    if(!reg)return;
    try{var p=reg.update(); if(p&&p.catch)p.catch(function(){});}catch(e){}
    /* Warm the newest news list/photos into the phone cache quietly;
       nothing is inserted into the open page, so reading never jumps. */
    try{fetch('/share/latest.json',{cache:'no-store'}).catch(function(){});}catch(e){}
  }
  navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'})
    .then(function(reg){
      checkUpdate(reg);
      setInterval(function(){checkUpdate(reg);},60*1000);
      document.addEventListener('visibilitychange',function(){
        if(document.visibilityState==='visible')checkUpdate(reg);});
      addEventListener('online',function(){checkUpdate(reg);});
    }).catch(function(){});
}catch(e){}})();


/* Version 29 (2026-12-24): fix weaknesses where free/possible.
   Translate faster (preconnect), storage guard (prune old translation
   cache + old version caches before phone fills), Admin lighter
   (off-screen cards skip rendering, lazy photos), app-install
   fallback instructions per browser when no install prompt.
   Domain renewal (2027) cannot be done now. Version 28 preserved. */
(function(){try{
  function pruneTr(keep){try{
    var keys=[];
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
      if(k&&/^ald-(tr231|tr2|hero-tr|name-tr)-/.test(k))keys.push(k);}
    if(keys.length>keep)keys.slice(0,keys.length-keep).forEach(function(k){
      try{localStorage.removeItem(k);}catch(e){}});
  }catch(e){}}
  function storageGuard(){
    pruneTr(400);
    try{if(navigator.storage&&navigator.storage.estimate)
      navigator.storage.estimate().then(function(e){
        if(e&&e.quota&&e.usage/e.quota>0.85){pruneTr(150);
          if(window.caches)caches.keys().then(function(names){
            var old=names.filter(function(n){return /^ald-v\d+-(pages|static)$/.test(n);})
              .sort(function(a,b){return parseInt(a.slice(5))-parseInt(b.slice(5));});
            old.slice(0,Math.max(0,old.length-4)).forEach(function(n){caches.delete(n);});
          }).catch(function(){});
        }}).catch(function(){});}catch(e){}
  }
  if(window.requestIdleCallback)requestIdleCallback(storageGuard,{timeout:6000});
  else setTimeout(storageGuard,3000);
  if(/\/admin\.html$/.test(location.pathname)){
    var st=document.createElement('style');
    st.textContent='.card,.admin-card,section{content-visibility:auto;contain-intrinsic-size:auto 220px}';
    document.head.appendChild(st);
    var lazy=function(root){try{(root.querySelectorAll?root.querySelectorAll('img'):[])
      .forEach(function(im){if(!im.loading)im.loading='lazy';im.decoding='async';});}catch(e){}};
    lazy(document);
    if(window.MutationObserver)new MutationObserver(function(ms){
      ms.forEach(function(m){m.addedNodes.forEach(function(n){
        if(n.nodeType===1)lazy(n);});});
    }).observe(document.body,{childList:true,subtree:true});
  }
  var ua=navigator.userAgent||'';
  var fallback=/Firefox|FxiOS/.test(ua)?'Open browser menu (⋮) and tap Install / Add to Home Screen.'
    :/SamsungBrowser/.test(ua)?'Open browser menu (≡) and tap Add page to > Home screen.'
    :/iPhone|iPad|iPod/.test(ua)?'Tap Share, then Add to Home Screen.'
    :'Open browser menu (⋮) and tap Install app / Add to Home Screen.';
  var noteObs=setInterval(function(){
    var note=document.getElementById('ald-install-note');
    if(!note)return;
    clearInterval(noteObs);
    new MutationObserver(function(){
      if(!note.hidden&&note.textContent.indexOf('browser menu')>=0)
        note.textContent='Install App: '+fallback;
    }).observe(note,{attributes:true,attributeFilter:['hidden']});
  },800);
  setTimeout(function(){clearInterval(noteObs);},20000);
}catch(e){}})();

/* Version 9.9.27: photo enlarge like Stories — ONE click/tap on any
   news photo (card or story) opens its OWN modal <dialog> (top layer,
   solid background, whole uncropped photo full screen); tap/scroll
   returns to previous size, no cross button. Locked layout unchanged. */
(function(){try{if(window.__aldPhoto27)return;window.__aldPhoto27=1;
var SEL=".card img,.community-card img,.lead img,article.body img,figure.hero img,.community-photo,main article img,.side-list img,.ald-result img,.unified-feed img";
var box=null,openedAt=0,touchY=null;
function isOpen(){return box&&box.open;}
function close(){if(isOpen()){try{box.close();}catch(e){box.removeAttribute("open");}}}
function open(img){
 if(!box){box=document.createElement("dialog");box.className="ald-lightbox";
  box.setAttribute("aria-label","Enlarged photo. Tap or scroll to close.");
  box.innerHTML='<img alt=""><figcaption></figcaption>';
  box.addEventListener("click",function(e){e.stopPropagation();if(Date.now()-openedAt>300)close();});
  box.addEventListener("cancel",function(e){e.preventDefault();close();});
  document.body.appendChild(box);}
 var big=box.querySelector("img");
 var src=img.currentSrc||img.src;
 if(src.indexOf("-thumb.svg")>-1)src=src.replace("-thumb.svg",".svg");
 big.src=src;big.alt=img.alt||"";
 box.querySelector("figcaption").textContent=img.alt||"";
 openedAt=Date.now();touchY=null;
 if(!box.open){try{box.showModal();}catch(e){box.setAttribute("open","");}}}
function ok(img){return !!(img&&img.matches&&img.matches(SEL)&&
 !img.classList.contains("ald")&&!img.classList.contains("qr")&&
 !img.closest("nav,header,footer,.ald-share,.share-row,.ald-lightbox"));}
function mark(){document.querySelectorAll(SEL).forEach(function(img){
 if(!ok(img))return;img.title="Tap to enlarge";});}
mark();new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",function(e){
 var img=e.target.closest&&e.target.closest(SEL);
 if(ok(img)){e.preventDefault();e.stopPropagation();open(img);}},true);
function scrollClose(){if(isOpen()&&Date.now()-openedAt>300)close();}
document.addEventListener("wheel",function(e){if(e.deltaY||e.deltaX)scrollClose();},{passive:true,capture:true});
document.addEventListener("scroll",scrollClose,{passive:true,capture:true});
document.addEventListener("touchstart",function(e){if(isOpen()&&e.touches[0])touchY=e.touches[0].clientY;},{passive:true,capture:true});
document.addEventListener("touchmove",function(e){
 if(!isOpen()||Date.now()-openedAt<=300)return;
 var y=e.touches[0]?e.touches[0].clientY:null;
 if(touchY===null||y===null||Math.abs(y-touchY)>12)close();},{passive:true,capture:true});
document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
}catch(e){}})();
/* Version 36.1: ApproveAll views MostRead live */
/* Version 36 preview: story view ping, one phone once */
(function(){try{if(!(/community\.html$/.test(location.pathname)||/\/articles\//.test(location.pathname)))return;
 var id=new URLSearchParams(location.search).get("id");
 var key=id?("c:"+id):("a:"+location.pathname.split("/").pop().replace(/\.html$/,""));
 if(!/^[ac]:[A-Za-z0-9._-]{1,120}$/.test(key))return;
 var seen="ald-viewed-"+key;if(localStorage.getItem(seen))return;
 var vid=localStorage.getItem("ald-visitor-id");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():(Date.now()+"-"+Math.random()));localStorage.setItem("ald-visitor-id",vid);}
 crypto.subtle.digest("SHA-256",new TextEncoder().encode(vid)).then(function(buf){
  var h=Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,"0");}).join("");
  fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_story_view_ping",{method:"POST",keepalive:true,headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},body:JSON.stringify({p_hash:h,p_post_key:key})})
  .then(function(r){if(r.ok)localStorage.setItem(seen,"1");}).catch(function(){});
 });}catch(e){}})();
/* Version 36 preview: Most Read = most viewed on top; Latest stays newest-first */
(function(){var list=document.getElementById("side-most");if(!list)return;var rank=null;
function keyOf(li){var a=li.querySelector('a[href*="community.html?id="]');if(a)return "c:"+decodeURIComponent((a.href.match(/[?&]id=([^&]+)/)||[])[1]||"");
 a=li.querySelector('a[href*="articles/"]');if(a)return "a:"+a.href.split("/").pop().replace(/\.html.*$/,"");return "";}
function paint(){if(!rank||!rank.length)return;var items=Array.from(list.children);if(items.length<2)return;
 var pos={};rank.forEach(function(k,i){pos[k]=i;});
 var sorted=items.slice().sort(function(x,y){var px=pos[keyOf(x)],py=pos[keyOf(y)];
  if(px==null&&py==null)return items.indexOf(x)-items.indexOf(y);
  if(px==null)return 1;if(py==null)return -1;return px-py;});
 if(sorted.some(function(el,i){return el!==items[i];}))sorted.forEach(function(el){list.appendChild(el);});
 Array.from(list.children).forEach(function(li,i){li.style.cssText=i===0?"border:2px solid #ffd700;border-radius:14px;padding:8px;background:linear-gradient(135deg,rgba(255,215,0,.16),rgba(232,17,45,.08));box-shadow:0 6px 18px rgba(255,180,0,.25)":"";});}
fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_most_viewed_keys",{method:"POST",headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},body:JSON.stringify({p_limit:20})})
.then(function(r){return r.ok?r.json():null;}).then(function(d){if(Array.isArray(d)){rank=d;paint();}}).catch(function(){});
new MutationObserver(function(){paint();}).observe(list,{childList:true});
})();

/* Version 37: ONE dim scroll button, previous bottom place, visible
   mid-story, auto-dims while scrolling, returns dim when scroll stops;
   top half tap goes down, bottom half tap goes up. Overrides inline. */
(function(){function init(){var old=document.querySelectorAll('.ald-scroll-fab');if(!old.length||window.__aldScroll37)return;window.__aldScroll37=1;for(var i=1;i<old.length;i++)old[i].remove();var b=old[0].cloneNode(true);old[0].parentNode.replaceChild(b,old[0]);b.classList.remove('ald-scroll-mini');var idle=null,scrollT=null;function maxY(){return Math.max(1,document.documentElement.scrollHeight-window.innerHeight);}function upd(){var down=((window.scrollY||0)/maxY())<0.5;b.textContent=down?'↓':'↑';b.title=down?'Go to bottom':'Back to top';b.setAttribute('aria-label',b.title);b.dataset.dir=down?'down':'up';}function dim(){clearTimeout(idle);idle=setTimeout(function(){b.classList.remove('ald-scroll-bright');},2500);}upd();dim();window.addEventListener('scroll',function(){upd();b.classList.add('ald-scroll-active');clearTimeout(scrollT);scrollT=setTimeout(function(){b.classList.remove('ald-scroll-active');upd();},900);},{passive:true});window.addEventListener('resize',upd);b.addEventListener('mouseenter',function(){b.classList.add('ald-scroll-bright');dim();});b.addEventListener('focus',function(){b.classList.add('ald-scroll-bright');dim();});b.addEventListener('click',function(){b.classList.add('ald-scroll-bright');dim();if(b.dataset.dir==='down'){window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'});}else{window.scrollTo({top:0,behavior:'smooth'});}setTimeout(upd,800);});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();

/* Version 83: sign-in sync both sites. Signing in on Stories marks News
   too (shared cookie/localStorage, same origin); signed readers never
   see the Google card again on either site. */
(function(){try{
  var KEYS=['ald-signed-v12','ald-gonetap-done','ald-gonetap-done2','ald-gmail-stored-v1'];
  function signed(){try{
    if(/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie))return true;
    return KEYS.some(function(k){return !!localStorage.getItem(k);})||
      !!localStorage.getItem('ald-reader')||!!localStorage.getItem('ald-news-optin');
  }catch(e){return false;}}
  function mark(){try{
    KEYS.forEach(function(k){localStorage.setItem(k,'1');});
    document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';
  }catch(e){}}
  window.__aldSigned=signed;
  if(signed())mark();
  window.addEventListener('storage',function(e){
    if((KEYS.indexOf(e.key)>=0||e.key==='ald-reader')&&signed()){mark();
      var b=document.getElementById('ald-gonetap');if(b)b.hidden=true;}});
}catch(e){}})();

/* Version 84: half-page fix. After Google sign-in (FedCM/One Tap
   iframe) or Translate iframe closes, some phones keep the page at
   half width (one side black) until refresh. Force full-width reflow
   on resize/visualViewport/iframe changes/sign-in close. */
(function(){try{
  function fix(){
    var de=document.documentElement,b=document.body;if(!b)return;
    [de,b].forEach(function(el){
      el.style.removeProperty('transform');el.style.removeProperty('zoom');
      el.style.removeProperty('margin-left');el.style.removeProperty('margin-right');
    });
    de.style.setProperty('width','100%','important');
    b.style.setProperty('width','100%','important');
    b.style.setProperty('max-width','100%','important');
    b.style.setProperty('overflow-x','clip','important');
    var m=document.querySelector('meta[name="viewport"]');
    if(m&&!/width=device-width/.test(m.content||''))m.content='width=device-width,initial-scale=1';
    document.querySelectorAll('#credential_picker_container,iframe[src*="accounts.google.com"],iframe[src*="translate.google"],.skiptranslate iframe').forEach(function(f){f.style.maxWidth='100vw';});
    void b.offsetWidth;
  }
  window.__aldFixWidth=fix;
  var t;function later(){clearTimeout(t);t=setTimeout(fix,60);setTimeout(fix,350);setTimeout(fix,900);}
  window.addEventListener('resize',later);
  window.addEventListener('orientationchange',later);
  if(window.visualViewport)visualViewport.addEventListener('resize',later);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)later();});
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('#ald-gonetap'))later();},true);
  if(window.MutationObserver){
    var mo=new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var nodes=[].slice.call(ms[i].addedNodes).concat([].slice.call(ms[i].removedNodes));
        for(var j=0;j<nodes.length;j++){var el=nodes[j];
          if(el&&el.tagName==='IFRAME')later();
          else if(el&&el.querySelector&&el.querySelector('iframe'))later();
        }
      }
    });
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
}catch(e){}})();

/* Version 9.9.14: sign-in card root-cause fix (9.9 remember kept).
   Bug: the card's own show() interval re-appended and un-hid the
   card every 500ms after this guard removed it, so it came back
   over story/source after sign-in/close/update. Fix: suppress by
   clicking the card's own close button first (sets its internal
   closed flag + session-done, stopping resurrection), then hide
   and remove. Once signed in (either site) never ask again;
   closing is remembered 30 days. While a fresh reader's card is
   visible, body bottom padding grows by the card height so it
   never covers story/source text. Subscribe opt-in excepted. */
(function(){try{
  if(/\/(admin|submit)\.html$/.test(location.pathname))return;
  var KEYS=['ald-signed-v12','ald-signed-in','ald-gonetap-done','ald-gonetap-done2','ald-gmail-stored-v1'];
  function signed(){try{
    if(/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie))return true;
    return KEYS.some(function(k){return !!localStorage.getItem(k);})||
      !!localStorage.getItem('ald-reader')||!!localStorage.getItem('ald-news-optin');
  }catch(e){return false;}}
  function closedRecently(){try{
    var t=+localStorage.getItem('ald-gonetap-closed-at')||0;
    return t&&Date.now()-t<30*24*3600*1000;
  }catch(e){return false;}}
  var origPad=null;
  function padForCard(){
    var b=document.getElementById('ald-gonetap');
    var vis=b&&!b.hidden&&b.offsetHeight>0;
    if(vis){
      if(origPad===null)origPad=document.body.style.paddingBottom||'';
      document.body.style.paddingBottom=(b.offsetHeight+28)+'px';
    }else if(origPad!==null){
      document.body.style.paddingBottom=origPad;origPad=null;
    }
  }
  function removeCard(){
    if(/\/subscribe\.html$/.test(location.pathname)&&!signed())return;
    var b=document.getElementById('ald-gonetap');
    if(!b){padForCard();return;}
    var close=document.getElementById('ald-gonetap-close');
    if(close&&!b.dataset.aldSuppressed){
      b.dataset.aldSuppressed='1';
      try{close.click();}catch(e){}
    }
    b.hidden=true;
    if(b.parentNode)b.remove();
    padForCard();
  }
  document.addEventListener('click',function(e){
    if(e.target&&e.target.id==='ald-gonetap-close'){
      try{localStorage.setItem('ald-gonetap-closed-at',String(Date.now()));}catch(err){}
      setTimeout(padForCard,50);
    }
  },true);
  function check(){
    if(signed()||closedRecently())removeCard();
    else padForCard();
  }
  check();
  var n=0,t=setInterval(function(){n++;check();if(n>240)clearInterval(t);},250);
  window.addEventListener('storage',check);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
}catch(e){}})();

/* Version 9.9.4 live: half-page ROOT CAUSE lock.
   Why it kept happening: Google sign-in (GSI/FedCM) and Translate
   inject fixed iframes/containers wider than the phone screen
   (#credential_picker_container, .skiptranslate frames). Android
   Chrome then expands the layout viewport / zooms out to fit them,
   so the whole page shrinks to the left half/quarter with black on
   the right until refresh. Version 84 only capped the iframe and
   reflowed - it never removed the wide container nor reset zoom.
   Lock: (1) One Tap container is never used here (button only), so
   remove it on sight; (2) every Google/Translate frame is hard
   capped to the screen width in CSS; (3) any direct body child
   wider than the screen is clamped; (4) if the browser still
   zoomed out after a Google iframe event, reset scale once via
   the viewport meta, then restore normal pinch zoom. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    'html,body{width:100%!important;max-width:100%!important;overflow-x:clip!important}'+
    '#credential_picker_container{display:none!important;max-width:100vw!important;overflow:hidden!important}'+
    'body>.skiptranslate,body>iframe.skiptranslate,.goog-te-banner-frame,.goog-te-menu-frame{max-width:100vw!important;overflow:hidden!important}'+
    'iframe[src*="accounts.google.com"],iframe[src*="translate.google"]{max-width:100vw!important}';
  document.head.appendChild(st);
  function lock(){
    var c=document.getElementById('credential_picker_container');
    if(c)c.remove();
    var w=window.innerWidth||document.documentElement.clientWidth;
    if(!w||!document.body)return;
    Array.prototype.forEach.call(document.body.children,function(el){
      if(el.id==='ald-gonetap')return;
      var r=el.getBoundingClientRect();
      if(r.width>w+2&&getComputedStyle(el).position!=='static'){
        el.style.setProperty('max-width','100vw','important');
        el.style.setProperty('overflow-x','hidden','important');
      }
    });
  }
  function resetZoom(){
    var vv=window.visualViewport;
    if(!vv||vv.scale>=0.95)return;
    var m=document.querySelector('meta[name="viewport"]');
    if(!m)return;
    m.content='width=device-width,initial-scale=1,maximum-scale=1';
    setTimeout(function(){m.content='width=device-width,initial-scale=1';},350);
  }
  var t;function later(){clearTimeout(t);t=setTimeout(function(){lock();resetZoom();},80);
    setTimeout(function(){lock();resetZoom();},400);}
  lock();
  if(window.MutationObserver){
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var nodes=[].slice.call(ms[i].addedNodes);
        for(var j=0;j<nodes.length;j++){var el=nodes[j];
          if(el&&el.id==='credential_picker_container'){el.remove();later();}
          else if(el&&el.tagName==='IFRAME')later();
          else if(el&&el.querySelector&&el.querySelector('iframe'))later();
        }
      }
    }).observe(document.documentElement,{childList:true,subtree:true});
  }
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('#ald-gonetap'))later();},true);
  window.addEventListener('orientationchange',later);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)later();});
}catch(e){}})();

/* Version 9.9.29 UNLOCKED named small problems only, re-locked:
   (1) sign-in card never overlays hero/story/source: it moves into
   page flow at top of <main> (static), signed/closed still never
   returns (9.9.14 guard). (2) "More News" heading once only.
   (3) triptych/collage photo (white seams at thirds) center-crops
   to one clean panel for card/story/lightbox. Layout sizes locked. */
(function(){try{if(window.__aldFix29)return;window.__aldFix29=1;
function placeCard(){
 var b=document.getElementById('ald-gonetap');if(!b)return; /* 9.9.30: place BEFORE show, hidden too */
 var main=document.querySelector('main');if(!main)return;
 /* 9.9.35 LOCKED: small sign-in card at very bottom of page flow,
    below all news, above footer, never overlay */
 if(b.parentNode!==main||main.lastChild!==b)main.appendChild(b);
 b.style.setProperty('width','min(320px,92vw)','important');
 b.style.setProperty('padding','10px 12px 8px','important');
 b.style.setProperty('border-radius','14px','important');
 b.style.setProperty('position','static','important');
 b.style.setProperty('transform','none','important');
 b.style.setProperty('margin','12px auto','important');
 b.style.setProperty('left','auto','important');
 b.style.setProperty('bottom','auto','important');
}
function dedupeMore(){
 var seen=false;
 document.querySelectorAll('h2,h3').forEach(function(h){
  if((h.textContent||'').trim().toLowerCase()!=='more news')return;
  if(seen){h.remove();}else seen=true;});
}
function fixTriptych(img){
 if(!img||img.dataset.aldTrip||!img.naturalWidth)return;
 img.dataset.aldTrip='1';
 var w=img.naturalWidth,h=img.naturalHeight;
 if(w<300||w/h<1.8)return;
 try{
  var c=document.createElement('canvas');c.width=w;c.height=h;
  var x=c.getContext('2d');x.drawImage(img,0,0);
  function seam(sx){var d=x.getImageData(sx,0,1,h).data,white=0;
   for(var i=0;i<d.length;i+=16){if(d[i]>235&&d[i+1]>235&&d[i+2]>235)white++;}
   return white/(d.length/16)>0.75;}
  if(seam(Math.round(w/3))&&seam(Math.round(2*w/3))){
   var pw=Math.round(w/3),o=document.createElement('canvas');
   o.width=pw;o.height=h;
   o.getContext('2d').drawImage(c,pw,0,pw,h,0,0,pw,h);
   img.src=o.toDataURL('image/jpeg',0.85);
  }
 }catch(e){}
}
function scan(){
 placeCard();dedupeMore();
 document.querySelectorAll('main img,.community-card img,article.body img').forEach(function(img){
  if(img.complete)fixTriptych(img);
  else img.addEventListener('load',function(){fixTriptych(img);},{once:true});});
}
scan();
var n=0,t=setInterval(function(){scan();if(++n>120)clearInterval(t);},500);
if(window.MutationObserver)new MutationObserver(function(){dedupeMore();placeCard();})
 .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style']});
}catch(e){}})();


/* Version 9.9.35 LOCKED: small sign-in card at very bottom of home
   page flow, below news, above footer,
   in page flow, never overlay. Once signed in OR closed it never
   returns across language change/update/refresh (permanent cookie +
   localStorage, resurrection interval suppressed). */
(function(){try{if(window.__aldSign34)return;window.__aldSign34=1;
var KEYS=['ald-signed-v12','ald-signed-in','ald-gonetap-done','ald-gonetap-done2','ald-gmail-stored-v1','ald-reader','ald-news-optin'];
function signed(){try{return /(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie)||KEYS.some(function(k){return !!localStorage.getItem(k);});}catch(e){return false;}}
function closed(){try{return /(?:^|; )ald_gonetap_closed=1(?:;|$)/.test(document.cookie)||!!localStorage.getItem('ald-gonetap-closed-at')||sessionStorage.getItem('ald-gonetap-session-done')==='1';}catch(e){return false;}}
function rememberClose(){try{localStorage.setItem('ald-gonetap-closed-at',String(Date.now()));sessionStorage.setItem('ald-gonetap-session-done','1');document.cookie='ald_gonetap_closed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';}catch(e){}}
function place(){
 var cards=document.querySelectorAll('#ald-gonetap');
 for(var i=1;i<cards.length;i++)cards[i].remove();
 var b=cards[0];if(!b)return;
 if((signed()||closed())&&!/\/subscribe\.html$/.test(location.pathname)){
   var c=document.getElementById('ald-gonetap-close');
   if(c&&!b.dataset.aldSuppressed34){b.dataset.aldSuppressed34='1';try{c.click();}catch(e){}}
   b.hidden=true;b.remove();return;
 }
 var main=document.querySelector('main');
 var foot=document.querySelector('footer');
 if(main){if(b.parentNode!==main||main.lastChild!==b)main.appendChild(b);}
 else if(foot&&foot.parentNode&&b.nextSibling!==foot)foot.parentNode.insertBefore(b,foot);
 b.style.setProperty('width','min(320px,92vw)','important');
 b.style.setProperty('max-width','92vw','important');
 b.style.setProperty('padding','10px 12px 8px','important');
 b.style.setProperty('border-radius','14px','important');
 b.style.setProperty('box-shadow','0 4px 16px rgba(0,0,0,.18)','important');
 b.style.setProperty('position','static','important');
 b.style.setProperty('transform','none','important');
 b.style.setProperty('margin','12px auto','important');
 b.style.setProperty('left','auto','important');b.style.setProperty('right','auto','important');
 b.style.setProperty('top','auto','important');b.style.setProperty('bottom','auto','important');
}
document.addEventListener('click',function(e){
 if(e.target&&e.target.id==='ald-gonetap-close'){rememberClose();setTimeout(place,30);}
},true);
place();
var n=0,t=setInterval(function(){place();if(++n>240)clearInterval(t);},250);
if(window.MutationObserver)new MutationObserver(function(){place();})
 .observe(document.body,{childList:true,subtree:true});
window.addEventListener('storage',place);
document.addEventListener('visibilitychange',function(){if(!document.hidden)place();});
}catch(e){}})();


/* 9.9.80 LOCKED dark scroll paint (Tanvir): once a photo has loaded,
   stop its animated spinner background so scrolling does not repaint
   dozens of infinite animations and show black blank in dark mode.
   Spinner still shows while the photo is actually loading. */
(function(){try{if(window.__aldImgDone80)return;window.__aldImgDone80=1;
function done(im){if(im&&im.classList)im.classList.add('ald-img-done');}
function scan(root){try{(root.querySelectorAll?root.querySelectorAll('img'):[]).forEach(function(im){
  if(im.complete&&im.naturalWidth>0)done(im);});}catch(e){}}
document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IMG')done(e.target);},true);
document.addEventListener('error',function(e){if(e.target&&e.target.tagName==='IMG')done(e.target);},true);
scan(document);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){scan(document);});
if(window.MutationObserver&&document.body)new MutationObserver(function(ms){
  ms.forEach(function(m){m.addedNodes.forEach(function(n){
    if(n.nodeType!==1)return;
    if(n.tagName==='IMG'&&n.complete&&n.naturalWidth>0)done(n);else scan(n);});});
}).observe(document.body,{childList:true,subtree:true});
}catch(e){}})();
