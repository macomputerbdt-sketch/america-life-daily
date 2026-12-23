/* America Life Daily language button (Version 3, 2026-12-23): auto-open
   in visitor browser/country language via Google Translate; manual wins.
   Tap globe -> native-name panel; choose -> same page reloads translated
   via Google Translate cookie. URL never gains a language code. */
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
  panel.querySelectorAll('.ald-lang-item').forEach(function(it){
    it.addEventListener('click',function(){
      var lang=it.getAttribute('data-lang')||'en';
      try{
        localStorage.setItem('ald-lang-manual','1');
        localStorage.setItem('ald-lang',lang);
      }catch(e){}
      document.cookie='ald-lang-manual=1;path=/;max-age=31536000;SameSite=Lax'+
        (location.protocol==='https:'?';Secure':'');
      setCookie(lang);
      setOpen(false);
      var url=new URL(location.href);
      url.searchParams.delete('lang');
      location.replace(url.pathname+url.search+url.hash);
    });
  });
  /* Version 3 auto-open language: if the visitor never chose manually
     and no translation cookie exists, use their browser language
     (which carries their country, e.g. bn-BD, ar-SA, hi-IN, zh-CN).
     Same page reloads translated; URL gains no language code.
     English-first browsers stay English. No IP lookup service. */
  function manualChosen(){
    try{if(localStorage.getItem('ald-lang-manual'))return true;}catch(e){}
    return /(^|; *)ald-lang-manual=1/.test(document.cookie);
  }
  function autoLang(){
    if(manualChosen()||current()!=='en')return null;
    try{if(new URLSearchParams(location.search).get('lang'))return null;}catch(e){}
    var supported={};
    panel.querySelectorAll('.ald-lang-item').forEach(function(it){
      supported[it.getAttribute('data-lang')]=true;});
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
  var auto=autoLang();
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
  if(current()!=='en'&&document.getElementById('google_translate_element')){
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
  mark();
})();
