/* America Life Daily language (Version 7, 2026-12-24): auto-open in
   visitor country language via Google Translate; manual wins. Language
   change also changes the link: /bn/ /hi/ /ar/ style, English = main
   link. Same main website everywhere, no separate landing design. */
(function(){
  var wrap=document.querySelector('.ald-lang');
  if(!wrap)return;
  var btn=wrap.querySelector('.ald-lang-btn');
  var panel=wrap.querySelector('.ald-lang-panel');
  var closeBtn=wrap.querySelector('.ald-lang-close');
  if(!btn||!panel)return;
  function current(){
    var m=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
    return m?decodeURIComponent(m[1]):'en';
  }
  function mark(){
    var cur=current();
    panel.querySelectorAll('.ald-lang-item').forEach(function(it){
      it.setAttribute('aria-checked',it.getAttribute('data-lang')===cur?'true':'false');
    });
  }
  var dimT=null;
  function scheduleDim(){clearTimeout(dimT);dimT=setTimeout(function(){
    if(!wrap.classList.contains('open'))btn.classList.add('ald-lang-dim');},3500);}
  function wake(){btn.classList.remove('ald-lang-dim');scheduleDim();}
  function setOpen(open){
    wrap.classList.toggle('open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    if(open){mark();wake();}
  }
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    setOpen(!wrap.classList.contains('open'));
  });
  if(closeBtn)closeBtn.addEventListener('click',function(e){
    e.stopPropagation();setOpen(false);btn.focus();
  });
  document.addEventListener('click',function(e){
    if(wrap.classList.contains('open')&&!wrap.contains(e.target))setOpen(false);
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&wrap.classList.contains('open')){setOpen(false);btn.focus();}
  });
  window.addEventListener('scroll',function(){
    if(btn.classList.contains('ald-lang-dim'))wake();
  },{passive:true});
  btn.addEventListener('focus',wake);
  scheduleDim();
  function setCookie(lang){
    var secure=location.protocol==='https:'?';Secure':'';
    var domains=['',';domain='+location.hostname,';domain=.'+location.hostname];
    for(var i=0;i<domains.length;i++)
      document.cookie='googtrans=;path=/'+domains[i]+';max-age=0'+secure;
    if(lang&&lang!=='en')
      for(var j=0;j<domains.length;j++)
        document.cookie='googtrans=/en/'+lang+';path=/'+domains[j]+
          ';max-age=31536000;SameSite=Lax'+secure;
  }

  /* Version 4: language code in the link (/bn/ style). */
  var supportedMap={};
  panel.querySelectorAll('.ald-lang-item').forEach(function(it){
    var l=it.getAttribute('data-lang'); if(l)supportedMap[l.toLowerCase()]=l;});
  function codeOf(lang){return String(lang).toLowerCase();}
  function pathParts(){
    var m=location.pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)(\/.*)?$/);
    if(m&&supportedMap[m[1]])return{lang:supportedMap[m[1]],rest:m[2]||'/'};
    return{lang:null,rest:location.pathname};
  }
  function prefixedPath(lang,rest){
    if(!lang||lang==='en')return rest;
    if(rest==='/'||rest==='/index.html')return '/'+codeOf(lang)+'/';
    return '/'+codeOf(lang)+rest;
  }
  var early=window.__aldTrEarly||null;
  var parts=pathParts();
  /* Version 6.1 (Tanvir): explicit choice wins for the WHOLE page.
     English = original English everywhere, Bangla = everything
     Bangla, Arabic = everything Arabic, including dynamic content.
     A stale googtrans/geo cache must never re-translate after an
     explicit English choice, and auto country language must not
     override it. */
  var manualLang=null;
  try{if(localStorage.getItem('ald-lang-manual-v4'))
    manualLang=localStorage.getItem('ald-lang');}catch(e){}
  if(manualLang&&!parts.lang){
    if(manualLang==='en'){
      setCookie('en');
      try{localStorage.setItem('ald-lang-manual','1');
        localStorage.removeItem('ald-geo-lang');
        sessionStorage.removeItem('ald-auto-lang');
        sessionStorage.removeItem('ald-geo-applied');}catch(e){}
      document.cookie='ald-lang-manual=1;path=/;max-age=31536000;SameSite=Lax'+
        (location.protocol==='https:'?';Secure':'');
      early=null;window.__aldTrEarly=null;
      window.googleTranslateElementInit=function(){};
      document.documentElement.lang='en';
      document.documentElement.dir='ltr';
    }else if(current()!==manualLang){
      setCookie(manualLang);
    }
  }
  if(parts.lang&&parts.lang!=='en'){
    /* Opened a /bn/ style link: that language wins. */
    document.documentElement.lang=parts.lang;
    document.documentElement.dir=
      (parts.lang==='ar'||parts.lang==='ur'||parts.lang==='fa'||
       parts.lang==='ps'||parts.lang==='iw')?'rtl':'ltr';
    if(current()!==parts.lang&&!early){
      try{localStorage.setItem('ald-lang-manual-v4','1');
        localStorage.setItem('ald-lang',parts.lang);}catch(e){}
      setCookie(parts.lang);
      location.reload();
      return;
    }
  }else if(current()!=='en'&&!/\/admin\.html$/.test(location.pathname)){
    /* Translated page: show its language code in the link at once. */
    var target=prefixedPath(current(),location.pathname);
    if(target!==location.pathname)
      history.replaceState(null,'',target+location.search+location.hash);
  }
  panel.querySelectorAll('.ald-lang-item').forEach(function(it){
    it.addEventListener('click',function(){
      var lang=it.getAttribute('data-lang')||'en';
      try{
        localStorage.setItem('ald-lang-manual-v4','1');
        localStorage.setItem('ald-lang-manual','1');
        localStorage.setItem('ald-lang',lang);
        localStorage.removeItem('ald-geo-lang');
        sessionStorage.removeItem('ald-auto-lang');
        sessionStorage.removeItem('ald-geo-applied');
      }catch(e){}
      document.cookie='ald-lang-manual=1;path=/;max-age=31536000;SameSite=Lax'+
        (location.protocol==='https:'?';Secure':'');
      document.cookie='ald-lang-manual-v4=1;path=/;max-age=31536000;SameSite=Lax'+
        (location.protocol==='https:'?';Secure':'');
      setCookie(lang);
      setOpen(false);
      var rest=pathParts().rest;
      if(rest==='/'||rest==='/index.html'){
        location.replace(lang==='en'?'/':'/'+codeOf(lang)+'/');
      }else{
        var url=new URL(location.href);
        url.searchParams.delete('lang');
        location.replace(rest+url.search+url.hash);
      }
    });
  });
  /* Version 3 auto-open language: if the visitor never chose manually
     and no translation cookie exists, use their browser language
     (which carries their country, e.g. bn-BD, ar-SA, hi-IN, zh-CN).
     Same page reloads translated; link gains its language code.
     English-first browsers stay English. No IP lookup service. */
  /* Version 4: one-time reset of stale manual/cookie from testing,
     so auto country language can run. Future manual choice sets v4. */
  try{
    if(!early&&!localStorage.getItem('ald-lang-v4-reset')){
      localStorage.setItem('ald-lang-v4-reset','1');
      localStorage.removeItem('ald-lang-manual');
      localStorage.removeItem('ald-lang');
      document.cookie='ald-lang-manual=;path=/;max-age=0';
      setCookie('en');
      try{sessionStorage.removeItem('ald-auto-lang');}catch(e){}
    }
  }catch(e){}
  function manualChosen(){
    try{if(localStorage.getItem('ald-lang-manual-v4'))return true;}catch(e){}
    return /(^|; *)ald-lang-manual-v4=1/.test(document.cookie);
  }
  function tzLang(){
    var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
    var map={
      'Asia/Riyadh':'ar','Asia/Dubai':'ar','Asia/Qatar':'ar','Asia/Kuwait':'ar',
      'Asia/Bahrain':'ar','Asia/Muscat':'ar','Asia/Baghdad':'ar','Asia/Amman':'ar',
      'Asia/Beirut':'ar','Asia/Damascus':'ar','Asia/Jerusalem':'iw','Asia/Hebron':'ar',
      'Africa/Cairo':'ar','Africa/Casablanca':'ar','Africa/Algiers':'ar','Africa/Tunis':'ar',
      'Africa/Tripoli':'ar','Africa/Khartoum':'ar',
      'Asia/Dhaka':'bn','Asia/Kolkata':'hi','Asia/Calcutta':'hi','Asia/Karachi':'ur',
      'Asia/Kathmandu':'ne','Asia/Colombo':'si','Asia/Shanghai':'zh-CN','Asia/Chongqing':'zh-CN',
      'Asia/Hong_Kong':'zh-TW','Asia/Taipei':'zh-TW','Asia/Tokyo':'ja','Asia/Seoul':'ko',
      'Asia/Jakarta':'id','Asia/Makassar':'id','Asia/Jayapura':'id','Asia/Kuala_Lumpur':'ms',
      'Asia/Bangkok':'th','Asia/Ho_Chi_Minh':'vi','Asia/Saigon':'vi','Asia/Yangon':'my',
      'Asia/Rangoon':'my','Asia/Tehran':'fa','Asia/Kabul':'ps','Asia/Tashkent':'uz',
      'Asia/Almaty':'kk','Asia/Qyzylorda':'kk','Asia/Baku':'az','Asia/Tbilisi':'ka',
      'Asia/Yerevan':'hy','Asia/Ulaanbaatar':'mn','Asia/Phnom_Penh':'km','Asia/Vientiane':'lo',
      'Asia/Manila':'tl','Europe/Istanbul':'tr','Asia/Istanbul':'tr','Europe/Moscow':'ru',
      'Europe/Kyiv':'uk','Europe/Kiev':'uk','Europe/Berlin':'de','Europe/Vienna':'de',
      'Europe/Zurich':'de','Europe/Paris':'fr','Europe/Brussels':'fr','Europe/Madrid':'es',
      'Europe/Lisbon':'pt','Europe/Rome':'it','Europe/Amsterdam':'nl','Europe/Warsaw':'pl',
      'Europe/Prague':'cs','Europe/Bratislava':'sk','Europe/Budapest':'hu','Europe/Bucharest':'ro',
      'Europe/Sofia':'bg','Europe/Zagreb':'hr','Europe/Ljubljana':'sl','Europe/Vilnius':'lt',
      'Europe/Riga':'lv','Europe/Tallinn':'et','Europe/Belgrade':'sr','Europe/Stockholm':'sv',
      'Europe/Copenhagen':'da','Europe/Helsinki':'fi','Europe/Oslo':'no','Europe/Athens':'el',
      'America/Sao_Paulo':'pt','America/Mexico_City':'es','America/Bogota':'es',
      'America/Lima':'es','America/Santiago':'es','America/Argentina/Buenos_Aires':'es',
      'Africa/Lagos':'en','Africa/Nairobi':'sw','Africa/Addis_Ababa':'am'
    };
    return map[tz]||null;
  }
  function autoLang(){
    if(manualChosen())return null;
    try{if(new URLSearchParams(location.search).get('lang'))return null;}catch(e){}
    var supported={};
    panel.querySelectorAll('.ald-lang-item').forEach(function(it){
      supported[it.getAttribute('data-lang')]=true;});
    /* Country (phone timezone) first: Saudi Arabia -> Arabic even if
       browser is English/Bangla. Then browser language. */
    var tz=tzLang();
    if(tz&&supported[tz])return current()===tz?null:tz;
    if(current()!=='en')return null;
    var raw=(navigator.languages&&navigator.languages.length)?
      navigator.languages:[navigator.language||''];
    for(var i=0;i<raw.length;i++){
      var r=String(raw[i]||'').toLowerCase();if(!r)continue;
      var lang;
      if(r.indexOf('zh-tw')===0||r.indexOf('zh-hk')===0||r.indexOf('zh-mo')===0)lang='zh-TW';
      else if(r.indexOf('zh')===0)lang='zh-CN';
      else{lang=r.split('-')[0];
        if(lang==='he')lang='iw';else if(lang==='fil')lang='tl';
        else if(lang==='in')lang='id';
        else if(lang==='nb'||lang==='nn')lang='no';}
      if(lang==='en')return null;
      if(supported[lang])return lang;
    }
    return null;
  }
  var auto=early?null:autoLang();
  if(auto){
    var seen=false;
    try{seen=sessionStorage.getItem('ald-auto-lang')===auto;
      sessionStorage.setItem('ald-auto-lang',auto);}catch(e){}
    if(!seen){
      setCookie(auto);
      try{localStorage.setItem('ald-lang',auto);}catch(e){}
      document.documentElement.lang=auto;
      document.documentElement.dir=
        (auto==='ar'||auto==='ur'||auto==='fa'||auto==='ps'||auto==='iw')?'rtl':'ltr';
      location.reload();
      return;
    }
  }
  /* Google Translate widget (hidden): translates this same page when the
     googtrans cookie names a language. Loaded only when needed. */
  if(!early&&current()!=='en'&&document.getElementById('google_translate_element')){
    var langs=[];
    panel.querySelectorAll('.ald-lang-item').forEach(function(it){
      var l=it.getAttribute('data-lang');
      if(l&&l!=='en')langs.push(l);
    });
    window.googleTranslateElementInit=function(){
      try{
        new google.translate.TranslateElement({
          pageLanguage:'en',
          includedLanguages:langs.join(','),
          autoDisplay:false
        },'google_translate_element');
      }catch(e){}
    };
    var s=document.createElement('script');
    s.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async=true;
    document.head.appendChild(s);
  }
  /* Version 6 (Tanvir): poster/byline names translate too. Only the
     name part of a byline line is touched — date/category/"By" stay
     as they are. Dynamic cards added after Translate ran are caught
     by the observer. Names are direct-translated (cached) and marked
     notranslate so the widget never double-translates them. */
  (function(){
    var target=(parts.lang&&parts.lang!=='en')?parts.lang:(early||current());
    if(!target||target==='en')return;
    var inflight={};
    function trName(name){
      var key='ald-name-tr-'+target+'-'+name;
      try{var c=localStorage.getItem(key);if(c)return Promise.resolve(c);}catch(e){}
      if(inflight[key])return inflight[key];
      inflight[key]=fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='+
        encodeURIComponent(target)+'&dt=t&q='+encodeURIComponent(name))
        .then(function(r){return r.json();})
        .then(function(d){
          var out='';
          if(d&&d[0])d[0].forEach(function(p){if(p&&p[0])out+=p[0];});
          out=(out||name).trim()||name;
          try{localStorage.setItem(key,out);}catch(e){}
          delete inflight[key];
          return out;
        }).catch(function(){delete inflight[key];return name;});
      return inflight[key];
    }
    function processEl(el){
      if(!el||el.querySelector('.ald-byline-name'))return;
      var text=el.textContent||'';
      var m=text.match(/^(.*\bBy\s+)([^·]+?)(\s*·.*)?$/);
      if(!m&&el.classList.contains('ald-article-date'))
        m=text.match(/^(.*·\s*)(America Life Daily Staff)()$/);
      if(!m)return;
      var name=m[2].trim();
      if(!name||name.length>80)return;
      el.textContent=m[1];
      var span=document.createElement('span');
      span.className='ald-byline-name notranslate';
      span.setAttribute('translate','no');
      span.textContent=name;
      el.appendChild(span);
      if(m[3])el.appendChild(document.createTextNode(m[3]));
      trName(name).then(function(t){
        if(span.isConnected&&t)span.textContent=t;
      });
    }
    function scan(root){
      if(!root||root.nodeType!==1)return;
      if(root.matches&&root.matches('.meta,.ald-article-date,.date'))processEl(root);
      if(root.querySelectorAll)
        root.querySelectorAll('.meta,.ald-article-date,.date').forEach(processEl);
    }
    scan(document.body);
    var timer=null;
    new MutationObserver(function(muts){
      var nodes=[];
      muts.forEach(function(mu){
        mu.addedNodes.forEach(function(n){if(n.nodeType===1)nodes.push(n);});
      });
      if(!nodes.length)return;
      clearTimeout(timer);
      timer=setTimeout(function(){nodes.forEach(scan);},60);
    }).observe(document.body,{childList:true,subtree:true});
  })();
  mark();
})();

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
  var html="<style>#ald-gonetap:not([hidden]){display:block!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important}</style><div id=\"ald-gonetap\" hidden style=\"position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:70;width:min(360px,94vw);box-sizing:border-box;background:#ffffff;color:#14213d;border:1px solid rgba(20,33,61,.15);border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.28);padding:16px 16px 14px;text-align:center;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif\"><button type=\"button\" id=\"ald-gonetap-close\" aria-label=\"Close\" style=\"position:absolute;top:2px;right:4px;width:44px;height:44px;background:none;border:none;box-shadow:none;color:#5b6472;font-size:24px;line-height:1;cursor:pointer;padding:0\">&times;</button><div style=\"font-weight:800;font-size:17px;padding:0 36px\">America Life Daily</div><div id=\"ald-gonetap-sub\" style=\"font-size:14px;color:#4b5563;margin:4px 0 12px\">Sign in with your Gmail</div><div id=\"ald-gonetap-btn\" style=\"display:flex;justify-content:center;min-height:44px\"></div><button type=\"button\" id=\"ald-gonetap-optin\" hidden style=\"margin-top:10px;width:100%;min-height:48px;border:0;border-radius:999px;background:#0066ff;color:#fff;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 6px 18px rgba(0,102,255,.35)\">\u2709\ufe0f Get news by email</button><div id=\"ald-gonetap-optmsg\" style=\"font-size:13px;color:#4b5563;margin-top:8px\"></div></div><script>(function(){if(/\\/(admin|submit)\\.html$/.test(location.pathname))return;var _d=new Date(),today=_d.getFullYear()+'-'+(_d.getMonth()+1)+'-'+_d.getDate();var mig=false,openToday=false;try{var _sub=/\\/subscribe\\.html$/.test(location.pathname)&&!localStorage.getItem('ald-news-optin');if(_sub){try{sessionStorage.removeItem('ald-gonetap-ts');sessionStorage.removeItem('ald-gonetap-session-done');}catch(e){}}var _signed=/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie)||!!(localStorage.getItem('ald-gmail-stored-v1')||localStorage.getItem('ald-gonetap-done')||localStorage.getItem('ald-gonetap-done2')||localStorage.getItem('ald-reader')||localStorage.getItem('ald-news-optin'));if(_signed&&!_sub){localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';return;}if(sessionStorage.getItem('ald-gonetap-session-done')==='1')return;var _ts=+sessionStorage.getItem('ald-gonetap-ts')||0;if(_ts&&Date.now()-_ts>=15000){sessionStorage.setItem('ald-gonetap-session-done','1');return;}}catch(e){return;}var box=document.getElementById('ald-gonetap'),btn=document.getElementById('ald-gonetap-btn'),shown=false,autoT=null,cred=null;if(mig){var _s=document.getElementById('ald-gonetap-sub');if(_s)_s.textContent='Please sign in once more with your Gmail';}function mark(){try{if(!sessionStorage.getItem('ald-gonetap-ts'))sessionStorage.setItem('ald-gonetap-ts',String(Date.now()));}catch(e){}}var closed=false;function hide(){closed=true;box.hidden=true;}document.getElementById('ald-gonetap-close').addEventListener('click',function(){try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}hide();});document.getElementById('ald-gonetap-optin').addEventListener('click',function(){var b=this,m=document.getElementById('ald-gonetap-optmsg');if(!cred)return;b.disabled=true;b.textContent='Saving\u2026';fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_google_news_optin',{method:'POST',keepalive:true,headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},body:JSON.stringify({p_credential:cred})}).then(function(res){if(!res||!res.ok)throw 0;try{localStorage.setItem('ald-news-optin','1');localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';}catch(e){}b.hidden=true;if(m)m.textContent='\u2713 You will get news by email.';setTimeout(hide,2500);}).catch(function(){b.disabled=false;b.textContent='\u2709\ufe0f Get news by email';if(m)m.textContent='Could not save. Please try again.';});});function cb(r){try{var j=JSON.parse(decodeURIComponent(escape(atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))));localStorage.setItem('ald-reader',JSON.stringify({name:j.name||'',email:j.email||''}));localStorage.setItem('ald-gonetap-done','1');localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');document.cookie='ald_google_signed=1; Max-Age=34560000; Path=/; SameSite=Lax; Secure';try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}var _try=0;function _save(){_try++;fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_google_signin',{method:'POST',keepalive:true,headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},body:JSON.stringify({p_credential:r.credential})}).then(function(res){if(res&&res.ok){try{localStorage.setItem('ald-gonetap-done2','1');localStorage.setItem('ald-gmail-stored-v1','1');}catch(e){}}else if(_try<5){setTimeout(_save,2000*_try);}}).catch(function(){if(_try<5){setTimeout(_save,2000*_try);}});}_save();var t=document.getElementById('ald-gonetap-sub');if(t)t.textContent='Welcome'+(j.name?', '+j.name.split(' ')[0]:'')+' \u2014 you are signed in.';btn.style.display='none';cred=r.credential;clearTimeout(autoT);var _done=false;try{_done=!!localStorage.getItem('ald-news-optin');}catch(e){}if(_done){setTimeout(hide,1800);}else{var _ob=document.getElementById('ald-gonetap-optin');if(_ob)_ob.hidden=false;var _om=document.getElementById('ald-gonetap-optmsg');if(_om)_om.textContent='Only if you tap this button will we email you news.';setTimeout(function(){if(!closed)hide();},30000);}return;}catch(e){}hide();}function show(){if(shown)return;shown=true;box.hidden=false;mark();setInterval(function(){if(closed)return;if(!document.body.contains(box))document.body.appendChild(box);if(box.hidden)box.hidden=false;if(box.style.display==='none')box.style.display='';},500);var _rem=15000-(Date.now()-(+sessionStorage.getItem('ald-gonetap-ts')||Date.now()));autoT=setTimeout(function(){if(closed)return;try{sessionStorage.setItem('ald-gonetap-session-done','1');}catch(e){}hide();},Math.max(0,_rem));}function init(){if(!window.google||!google.accounts||!google.accounts.id)return;google.accounts.id.initialize({client_id:'1021830713765-j9kvgcm9j4e5ctou567eh1h652ohnspe.apps.googleusercontent.com',callback:cb,auto_select:false,use_fedcm_for_button:true});var _loc='en';try{var _q=new URLSearchParams(location.search).get('lang');var _c=(document.cookie.match(/googtrans=\\/en\\/([a-zA-Z-]+)/)||[])[1];_loc=(location.pathname.match(/^\\/([a-z]{2}(?:-[a-z]{2})?)\\//)||[])[1]||_q||_c||localStorage.getItem('ald-lang-manual-v4')||localStorage.getItem('ald-lang')||'en';}catch(e){}google.accounts.id.renderButton(btn,{type:'standard',theme:'outline',size:'large',text:'signin_with',shape:'pill',width:300,logo_alignment:'left',locale:_loc});var n=0,t=setInterval(function(){n++;if(btn.childNodes.length){clearInterval(t);setTimeout(show,800);}else if(n>24){clearInterval(t);}},250);}var sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.defer=true;sc.onload=init;document.head.appendChild(sc);})();</script>";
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

/* Version 18 (2026-12-24): Trending news on top of homepage.
   Light: uses cached share/latest.json, idle-loaded, no extra
   service. Category-diverse newest stories, photo+title+date,
   horizontal scroll on phone, dark/light beautiful. Homepage
   (incl. /bn/ /ar/ language links) only. */
(function(){try{
  var path=location.pathname;
  if(!/^\/(bn|hi|ar|ur|es|fr|de|ru|zh-cn|pt|ja|ko|tr|id)?\/?$/.test(path))return;
  if(document.getElementById('ald-trending'))return;
  function run(){
    fetch('/share/latest.json').then(function(r){return r.json();}).then(function(d){
      var posts=(d&&d.posts)||[];if(posts.length<3)return;
      var seen={},pick=[];
      for(var i=0;i<posts.length&&pick.length<6;i++){var c=posts[i].category||'';
        if(seen[c]&&pick.length<4)continue;seen[c]=1;pick.push(posts[i]);}
      for(var j=0;pick.length<6&&j<posts.length;j++)
        if(pick.indexOf(posts[j])<0)pick.push(posts[j]);
      var st=document.createElement('style');
      st.textContent='#ald-trending{max-width:1180px;margin:10px auto 4px;padding:0 12px;font-family:Arial,sans-serif}'
      +'#ald-trending h2{font-size:17px;margin:6px 2px 8px;color:#c8102e}'
      +'#ald-trending .row{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none}'
      +'#ald-trending .row::-webkit-scrollbar{display:none}'
      +'#ald-trending a.card{flex:0 0 210px;text-decoration:none;border-radius:14px;overflow:hidden;background:#fff;color:#14213d;box-shadow:0 4px 16px rgba(20,33,61,.14)}'
      +'#ald-trending img{width:100%;height:104px;object-fit:cover;display:block;background:#dbe6f7}'
      +'#ald-trending .t{font-size:13.5px;font-weight:700;line-height:1.35;padding:8px 10px 2px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'
      +'#ald-trending .d{font-size:11px;color:#c8102e;font-weight:700;padding:2px 10px 9px}'
      +'@media(prefers-color-scheme:dark){#ald-trending a.card{background:#121c30;color:#eef2ff}}'
      +'html[data-theme="dark"] #ald-trending a.card{background:#121c30;color:#eef2ff}'
      +'html[data-theme="light"] #ald-trending a.card{background:#fff;color:#14213d}';
      document.head.appendChild(st);
      var sec=document.createElement('section');sec.id='ald-trending';
      sec.setAttribute('aria-label','Trending Now');
      var h=document.createElement('h2');h.textContent='🔥 Trending Now';sec.appendChild(h);
      var row=document.createElement('div');row.className='row';
      pick.forEach(function(p){
        var a=document.createElement('a');a.className='card';
        a.href='/community.html?id='+encodeURIComponent(p.id);
        var img=document.createElement('img');img.loading='lazy';img.alt='';
        img.src='/assets/share/'+p.id+'.svg';
        img.onerror=function(){img.remove();};
        var t=document.createElement('div');t.className='t';t.textContent=p.title||'';
        var dt=document.createElement('div');dt.className='d';
        try{dt.textContent=new Date(p.approved_at||p.created_at)
          .toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}catch(e){}
        a.appendChild(img);a.appendChild(t);a.appendChild(dt);row.appendChild(a);
      });
      sec.appendChild(row);
      var head=document.querySelector('header.masthead,header');
      if(head&&head.parentNode)head.parentNode.insertBefore(sec,head.nextSibling);
      else document.body.insertBefore(sec,document.body.firstChild);
    }).catch(function(){});
  }
  if(window.requestIdleCallback)requestIdleCallback(run,{timeout:2500});
  else setTimeout(run,600);
}catch(e){}})();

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
  /* Version 21 (2026-12-24): new visitor install banner. Auto-download
     without permission is impossible (browser rule) — instead a
     beautiful one-tap Install banner in the visitor's country/page
     language, dismissible, shown once per day only, auto-hides after 10 seconds, hidden
     after install. Country language itself is Version 3.1 above. */
  var banner=document.createElement('div');
  banner.id='ald-install-banner';banner.hidden=true;
  var blang='en';
  try{blang=(location.pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\//)||[])[1]
    ||(document.cookie.match(/googtrans=\/en\/([a-zA-Z-]+)/)||[])[1]
    ||localStorage.getItem('ald-lang')||'en';}catch(e){}
  var BT={
   en:['Install America Life Daily','News in your language, fast and offline. One tap.','Install','Later'],
   bn:['America Life Daily ইনস্টল করুন','আপনার ভাষায় খবর, দ্রুত ও অফলাইনে। এক ট্যাপেই।','ইনস্টল','পরে'],
   ar:['ثبّت America Life Daily','أخبار بلغتك، بسرعة وبدون إنترنت. بضغطة واحدة.','تثبيت','لاحقًا'],
   hi:['America Life Daily इंस्टॉल करें','आपकी भाषा में समाचार, तेज़ और ऑफ़लाइन। एक टैप में।','इंस्टॉल','बाद में'],
   ur:['America Life Daily انسٹال کریں','آپ کی زبان میں خبریں، تیز اور آف لائن۔ ایک ٹیپ میں۔','انسٹال','بعد میں'],
   es:['Instala America Life Daily','Noticias en tu idioma, rápidas y sin conexión. Un toque.','Instalar','Luego'],
   fr:['Installez America Life Daily','Les infos dans votre langue, rapides et hors ligne.','Installer','Plus tard'],
   de:['America Life Daily installieren','Nachrichten in Ihrer Sprache, schnell und offline.','Installieren','Später'],
   ru:['Установите America Life Daily','Новости на вашем языке, быстро и офлайн.','Установить','Позже'],
   'zh-cn':['安装 America Life Daily','您语言的新闻，快速且可离线阅读。一键安装。','安装','稍后'],
   pt:['Instale America Life Daily','Notícias no seu idioma, rápidas e offline.','Instalar','Depois'],
   ja:['America Life Dailyをインストール','あなたの言語でニュースを高速・オフラインで。','インストール','後で'],
   ko:['America Life Daily 설치','내 언어로 뉴스를 빠르고 오프라인으로.','설치','나중에'],
   tr:['America Life Daily yükleyin','Dilinizde haberler, hızlı ve çevrimdışı.','Yükle','Sonra'],
   id:['Pasang America Life Daily','Berita dalam bahasa Anda, cepat dan offline.','Pasang','Nanti']};
  var bt=BT[String(blang).toLowerCase()]||BT.en;
  banner.setAttribute('dir',(blang==='ar'||blang==='ur')?'rtl':'ltr');
  /* Version 21.1 (2026-12-24): Install BIG, Later small, very
     beautiful, best placement = bottom floating card above the
     corner buttons (thumb reach, covers no header/language/bell
     buttons, news stays readable above it). One click installs. */
  var bst=document.createElement('style');
  bst.textContent='#ald-install-banner{position:fixed;left:50%;bottom:calc(74px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1002;width:min(440px,94vw);box-sizing:border-box;border-radius:22px;padding:16px;font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(145deg,#ffffff,#fff7e6);color:#14213d;border:1.5px solid #f2c14e;box-shadow:0 18px 44px rgba(20,33,61,.35);animation:aldBannerUp .45s cubic-bezier(.2,.9,.3,1.2)}'
  +'#ald-install-banner[hidden]{display:none}'
  +'@keyframes aldBannerUp{from{opacity:0;transform:translate(-50%,26px) scale(.97)}to{opacity:1;transform:translate(-50%,0) scale(1)}}'
  +'#ald-install-banner .ald-bn-head{display:flex;gap:13px;align-items:center}'
  +'#ald-install-banner .ald-bn-icon{border-radius:14px;flex:none;box-shadow:0 4px 14px rgba(20,33,61,.3);border:2px solid #f2c14e}'
  +'#ald-install-banner .ald-bn-title{font-weight:800;font-size:17px;line-height:1.25}'
  +'#ald-install-banner .ald-bn-sub{font-size:13.5px;opacity:.82;line-height:1.45;margin-top:3px}'
  +'#ald-install-banner .ald-bn-row{display:flex;gap:10px;margin-top:14px;align-items:stretch}'
  +'#ald-banner-install{flex:2.6;min-height:58px;border:0;border-radius:999px;background:linear-gradient(135deg,#f02a3c,#b3001b);color:#fff;font-weight:800;font-size:18px;letter-spacing:.2px;cursor:pointer;box-shadow:0 8px 22px rgba(200,16,46,.45);transition:transform .15s ease}'
  +'#ald-banner-install:active{transform:scale(.97)}'
  +'#ald-banner-later{flex:1;min-height:58px;padding:0 10px;border-radius:999px;background:transparent;color:#5b6b85;border:1.5px solid rgba(20,33,61,.22);font-weight:700;font-size:14px;cursor:pointer}'
  +'html[data-theme="dark"] #ald-install-banner{background:linear-gradient(145deg,#1d3260,#14213d);color:#fff;border-color:#f2c14e}'
  +'html[data-theme="dark"] #ald-banner-later{color:#dbe6f7;border-color:rgba(255,255,255,.35);background:rgba(255,255,255,.08)}'
  +'@media(prefers-color-scheme:dark){html:not([data-theme="light"]) #ald-install-banner{background:linear-gradient(145deg,#1d3260,#14213d);color:#fff}html:not([data-theme="light"]) #ald-banner-later{color:#dbe6f7;border-color:rgba(255,255,255,.35);background:rgba(255,255,255,.08)}}'
  +'@media print{#ald-install-banner{display:none!important}}';
  document.head.appendChild(bst);
  banner.innerHTML='<div class="ald-bn-head">'
   +'<img class="ald-bn-icon" src="/assets/icon-192.svg" alt="" width="52" height="52">'
   +'<div style="min-width:0"><div class="ald-bn-title"></div>'
   +'<div class="ald-bn-sub"></div></div></div>'
   +'<div class="ald-bn-row">'
   +'<button type="button" id="ald-banner-install"></button>'
   +'<button type="button" id="ald-banner-later"></button></div>';
  banner.querySelector('.ald-bn-title').textContent=bt[0];
  banner.querySelector('.ald-bn-sub').textContent=bt[1];
  document.body.appendChild(banner);
  var bannerInstall=banner.querySelector('#ald-banner-install');
  var bannerLater=banner.querySelector('#ald-banner-later');
  bannerInstall.textContent='⬇ '+bt[2];bannerLater.textContent=bt[3];
  function bannerDismiss(){banner.hidden=true;
    try{localStorage.setItem('ald-install-banner-v21',String(Date.now()));}catch(e){}}
  bannerLater.addEventListener('click',bannerDismiss);
  function maybeBanner(){
    try{var last=+localStorage.getItem('ald-install-banner-v21')||0;
      if(Date.now()-last<86400000)return; /* Version 21.1: banner once per day only */}catch(e){}
    banner.hidden=false;
    try{localStorage.setItem('ald-install-banner-v21',String(Date.now()));}catch(e){}
    setTimeout(function(){banner.hidden=true;},10000); /* Version 21.1: banner stays only a short time, then auto-hides */
  }
  setTimeout(maybeBanner,2500);
  var deferred=null,lastY=window.scrollY||0,idle=null;
  function dim(){clearTimeout(idle);idle=setTimeout(function(){
    btn.classList.add('ald-install-dim');note.hidden=true;},6000);}
  function show(){btn.classList.remove('ald-install-hide','ald-install-dim');dim();}
  dim();
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();deferred=e;show();});
  /* Version 21.1: one click on the BIG Install button installs. */
  bannerInstall.addEventListener('click',function(){
    if(deferred){var d=deferred;deferred=null;banner.hidden=true;
      d.prompt();d.userChoice.then(function(c){
        if(c&&c.outcome==='accepted')markInstalled();}).catch(function(){});}
    else{banner.hidden=true;note.hidden=false;dim();}
  });
  function markInstalled(){try{localStorage.setItem('ald-app-installed','1');}catch(e){}
    hideFooterInstall();btn.remove();note.remove();banner.remove();}
  window.addEventListener('appinstalled',markInstalled);
  if(navigator.getInstalledRelatedApps)
    navigator.getInstalledRelatedApps().then(function(apps){
      if(apps&&apps.length)markInstalled();}).catch(function(){});
  if(mq.addEventListener)mq.addEventListener('change',function(e){
    if(e.matches){hideFooterInstall();btn.remove();note.remove();banner.remove();}});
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
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    savePos(); updatedNote();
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
      setInterval(function(){checkUpdate(reg);},5*60*1000);
      document.addEventListener('visibilitychange',function(){
        if(document.visibilityState==='visible')checkUpdate(reg);});
      addEventListener('online',function(){checkUpdate(reg);});
    }).catch(function(){});
}catch(e){}})();

/* Version 22 (2026-12-24): hero/big news headline+summary translate.
   Root cause: top card is built by inline cached/independent loaders
   (no direct-translate) and can be marked notranslate before the page
   language is known, so it stayed English on Arabic/Bangla pages.
   Fix only hero: direct-translate .feed-top headline+excerpt to the
   page language, watch for dynamically loaded/replaced top card and
   language changes, retry, cache. English page untouched. */
(function(){try{
  function pageLang(){
    var m=location.pathname.match(/^\/(bn|hi|zh-cn|ar|ur|es|fr|de|ru|pt|ja|ko|tr|id)\/?$/);
    if(m)return m[1]==='zh-cn'?'zh-CN':m[1];
    try{var q=new URLSearchParams(location.search).get('lang');
      if(q)return q==='zh-cn'?'zh-CN':q;}catch(e){}
    var c=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
    if(c)return decodeURIComponent(c[1]);
    try{
      if(localStorage.getItem('ald-lang-manual-v4')){
        var ml=localStorage.getItem('ald-lang');if(ml)return ml;}
      var g=JSON.parse(localStorage.getItem('ald-geo-lang')||'null');
      if(g&&g.lang)return g.lang;
    }catch(e){}
    var combo=document.querySelector('select.goog-te-combo');
    if(combo&&combo.value)return combo.value;
    return 'en';
  }
  function hash(x){var h=5381;for(var i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))>>>0;return h.toString(36);}
  function trText(text,target){
    var key='ald-hero-tr-'+target+'-'+hash(text)+'-'+text.length;
    try{var v=localStorage.getItem(key);if(v)return Promise.resolve(v);}catch(e){}
    var url='https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='
      +encodeURIComponent(target)+'&dt=t&q='+encodeURIComponent(text);
    return fetch(url).then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(d){
        if(d&&d[2]&&String(d[2]).toLowerCase()===String(target).toLowerCase())return text;
        var out='';((d&&d[0])||[]).forEach(function(s){if(s&&s[0])out+=s[0];});
        if(!out)throw 0;
        try{localStorage.setItem(key,out);}catch(e){}
        return out;
      });
  }
  function fixNode(node,target){
    if(!node)return;
    var orig=node.getAttribute('data-ald-hero-orig');
    if(!orig){
      orig=(node.textContent||'').trim();if(!orig)return;
      node.setAttribute('data-ald-hero-orig',orig);
    }
    if(node.getAttribute('data-ald-hero-lang')===target)return;
    node.setAttribute('data-ald-hero-lang',target);
    if(target==='en'){node.textContent=orig;node.style.visibility='';return;}
    node.style.visibility='hidden';
    setTimeout(function(){node.style.visibility='';},3000);
    trText(orig,target).then(function(t){
      if(!node.isConnected)return;
      if(node.getAttribute('data-ald-hero-lang')!==target)return;
      node.classList.add('notranslate');node.setAttribute('translate','no');
      node.textContent=t;node.style.visibility='';
    }).catch(function(){
      node.style.visibility='';
      node.removeAttribute('data-ald-hero-lang');
      setTimeout(scan,2000);
    });
  }
  function scan(){
    var target=pageLang();
    var tops=document.querySelectorAll('#unified-feed>.feed-top, #unified-feed>[data-feed-item]:first-child');
    tops.forEach(function(card){
      fixNode(card.querySelector('h3 a'),target);
      fixNode(card.querySelector('.excerpt-link'),target);
    });
  }
  scan();
  var feed=document.getElementById('unified-feed');
  if(feed&&window.MutationObserver){
    var t=null;
    new MutationObserver(function(){clearTimeout(t);t=setTimeout(scan,120);})
      .observe(feed,{childList:true,subtree:false,attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('change',function(e){
    if(e.target&&e.target.classList&&e.target.classList.contains('goog-te-combo'))
      setTimeout(scan,60);
  },true);
  var n=0,iv=setInterval(function(){scan();if(++n>30)clearInterval(iv);},1000);
}catch(e){}})();
