/* ============================================================
   ALD LANGUAGE + GOOGLE TRANSLATE PICKER - ISOLATED FILE
   (Version 40.4) DO NOT EDIT unless Tanvir explicitly asks a
   translate/language change. Other site work must NOT touch
   this file. Contains ONLY: globe language picker, auto
   country language, Google Translate widget load, byline-name
   translation, hero headline fallback translation.
   Loaded (defer) BEFORE lang.js, same order as before.
   ============================================================ */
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
  /* Version 27.1: Arabic/Urdu/etc must go right side (RTL) even on main
     link (auto/manual language), not only /ar/ link. */
  function applyDir(lang){var rtl=(lang==='ar'||lang==='ur'||lang==='fa'||lang==='ps'||lang==='iw'||lang==='he');
    document.documentElement.dir=rtl?'rtl':'ltr'; if(lang)document.documentElement.lang=lang;}
  applyDir(current());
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

/* Version 23.1: early head script fast-translates ALL headlines+
   summaries (see pages); this hero code is only a fallback and
   skips nodes already done. Version 22: hero headline+summary.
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
    if(node.getAttribute('data-ald-tr-lang')){
      var started=+node.getAttribute('data-ald-tr-start')||0;
      var stillEnglish=(node.textContent||'').trim()===orig;
      if(!stillEnglish||Date.now()-started<5000)return;
      node.removeAttribute('data-ald-tr-lang');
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
    if(document.documentElement.classList.contains('ald-fast-tr'))return; /* Version 40: early script sole owner, front first, no duplicate requests */
    var target=pageLang();
    var tops=document.querySelectorAll('#unified-feed>.feed-top, #unified-feed>[data-feed-item]:first-child');
    tops.forEach(function(card){
      fixNode(card.querySelector('h3 a'),target);
      fixNode(card.querySelector('.excerpt-link'),target);
    });
    document.querySelectorAll('article.body h1, article.body>p:not(.ald-article-date)').forEach(function(n){fixNode(n,target);});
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


/* Translate preconnect (moved Version 40.4 isolation). */
(function(){try{
  ['https://translate.googleapis.com','https://translate.google.com'].forEach(function(h){
    if(document.querySelector('link[rel="preconnect"][href="'+h+'"]'))return;
    var l=document.createElement('link');l.rel='preconnect';l.href=h;l.crossOrigin='anonymous';
    document.head.appendChild(l);});
 }catch(e){}})();
