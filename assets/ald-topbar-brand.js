/* Version 80 live: ALD logo + Stories button pinned in the sticky
   top bar. Tanvir: Stories button must stay visible and the ALD
   logo must not scroll away. ALD is pinned at the left, Stories
   right beside it; the other top-bar buttons scroll sideways
   underneath them, and the whole bar stays on top while the page
   scrolls. No HOME button; the ALD logo itself links home.
   Separate file: does not touch translate files or Stories site. */
(function(){try{
  function removeHome(wrap){
    var links=(wrap||document).querySelectorAll('nav.cats .wrap a, nav.cats a');
    for(var i=0;i<links.length;i++){var t=(links[i].textContent||'').trim().toLowerCase();
      if(t==='home'&&links[i].id!=='ald-topbar-brand')links[i].remove();}
  }
  function placeStories(wrap){
    var brand=document.getElementById('ald-topbar-brand');
    if(!wrap||!brand)return;
    var links=wrap.querySelectorAll('a'),s=null;
    for(var i=0;i<links.length;i++){
      var href=links[i].getAttribute('href')||'';
      if(href==='/stories/'||href==='stories/'||/\/stories\/?$/.test(href)){s=links[i];break;}
    }
    if(!s)return;
    s.id='ald-topbar-stories';
    if(brand.nextSibling!==s)wrap.insertBefore(s,brand.nextSibling);
  }
  function add(){
    var wrap=document.querySelector('nav.cats .wrap');
    if(!wrap)return false;
    if(document.getElementById('ald-topbar-brand')){removeHome(wrap);placeStories(wrap);return true;}
    var st=document.createElement('style');
    st.textContent=
      '#ald-topbar-brand{position:sticky;left:0;z-index:4;flex:none;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:5px 9px;margin-right:4px;border-radius:999px;background:#fdfcf8;box-shadow:8px 0 12px -6px rgba(20,33,61,.25);text-decoration:none;text-transform:none;letter-spacing:0}'+
      '#ald-topbar-brand .ald-tb-blocks{display:inline-flex;gap:2px}'+
      '#ald-topbar-brand .ald-tb-blocks span{display:grid;place-items:center;width:24px;height:24px;border-radius:5px;font-size:15px;font-weight:900;color:#fff;line-height:1}'+
      '#ald-topbar-brand .ald-tb-a{background:#0066ff}#ald-topbar-brand .ald-tb-l{background:#e8112d}#ald-topbar-brand .ald-tb-d{background:#0066ff}'+
      '#ald-topbar-stories{position:sticky;left:106px;z-index:3;flex:none;background:#fdfcf8;box-shadow:8px 0 12px -6px rgba(20,33,61,.25)}'+
      'html[data-theme="dark"] #ald-topbar-brand,html[data-theme="dark"] #ald-topbar-stories{background:#0b1220;box-shadow:8px 0 12px -6px rgba(0,0,0,.6)}'+
      '@media(prefers-color-scheme:dark){html:not([data-theme="light"]) #ald-topbar-brand,html:not([data-theme="light"]) #ald-topbar-stories{background:#0b1220;box-shadow:8px 0 12px -6px rgba(0,0,0,.6)}}';
    document.head.appendChild(st);
    removeHome(wrap);
    var a=document.createElement('a');
    a.id='ald-topbar-brand';
    a.href=location.pathname.indexOf('/preview/')===0?'news.html':'/index.html';
    a.className='notranslate';
    a.setAttribute('translate','no');
    a.setAttribute('aria-label','America Life Daily — Home');
    a.innerHTML='<span class="ald-tb-blocks" aria-hidden="true"><span class="ald-tb-a">A</span><span class="ald-tb-l">L</span><span class="ald-tb-d">D</span></span>';
    wrap.insertBefore(a,wrap.firstChild);
    placeStories(wrap);
    return true;
  }
  add();removeHome();
  var n=0,t=setInterval(function(){n++;add();removeHome();if(n>40)clearInterval(t);},250);
  try{new MutationObserver(function(){removeHome();var w=document.querySelector('nav.cats .wrap');if(w)placeStories(w);}).observe(document.body,{childList:true,subtree:true});}catch(e){}
}catch(e){}})();

/* Version 85 live: G mark ONLY while loading/translating.
   Tanvir: choice top was cut, and the G shows only during loading.
   Normally the button is the plain globe (language choice stays);
   while translation runs it becomes the spinning G + ring, then
   the globe returns. Button itself never disappears/dims.
   Panel/logic in the translate files untouched. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '.ald-lang{opacity:1!important;visibility:visible!important}'+
    '.ald-lang-btn{position:relative;width:28px!important;height:28px!important;min-height:28px!important;background:#fff!important;border:none!important;opacity:1!important;transform:none!important;box-shadow:0 3px 12px rgba(20,33,61,.35)!important;display:grid!important;place-items:center}'+
    '.ald-lang-btn.ald-lang-dim{opacity:1!important;transform:none!important}'+
    '.ald-lang-btn .ald-gmark{display:inline-flex;align-items:flex-start;line-height:1;pointer-events:none}'+
    '.ald-lang-btn .ald-gmark b{font:900 24px Arial,sans-serif;color:#4285f4}'+
    '.ald-lang-btn .ald-gmark i{font:700 13px Arial,sans-serif;font-style:normal;color:#80868b;margin-left:-3px;margin-top:9px;background:#e8eaed;border-radius:2px;padding:0 1px}'+
    '.ald-lang-btn.ald-translating .ald-gmark{animation:ald-gspin .9s linear infinite}'+
    '.ald-lang-btn.ald-translating::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:3px solid rgba(66,133,244,.25);border-top-color:#4285f4;border-right-color:#ea4335;border-bottom-color:#fbbc05;border-left-color:#34a853;animation:ald-gspin .9s linear infinite;pointer-events:none}'+
    '@keyframes ald-gspin{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);
  var stopT=null,maxT=null,watching=false;
  function btn(){return document.querySelector('.ald-lang-btn');}
  function start(){
    var b=btn();if(!b)return;
    if(!b.querySelector('.ald-gmark'))
      b.innerHTML='<span class="ald-gmark" aria-hidden="true"><b>G</b><i>\u6587</i></span>';
    b.classList.add('ald-translating');b.setAttribute('aria-busy','true');
    clearTimeout(maxT);maxT=setTimeout(stop,20000);
  }
  function stop(){
    var b=btn();if(b){b.classList.remove('ald-translating');b.removeAttribute('aria-busy');
      if(b.querySelector('.ald-gmark'))b.innerHTML='\uD83C\uDF10';}
    clearTimeout(stopT);clearTimeout(maxT);
  }
  function settle(){clearTimeout(stopT);stopT=setTimeout(stop,1400);}
  function paint(){
    var b=btn();if(!b)return false;
    b.classList.remove('ald-lang-dim');
    b.classList.add('notranslate');b.setAttribute('translate','no');
    if(!b.classList.contains('ald-translating')&&b.querySelector('.ald-gmark'))
      b.innerHTML='\uD83C\uDF10';
    return true;
  }
  paint();
  var n=0,t=setInterval(function(){n++;if(paint()&&n>8)clearInterval(t);if(n>40)clearInterval(t);},250);
  /* Never disappear: undo any dimming the moment it is applied. */
  try{new MutationObserver(function(ms){
    for(var i=0;i<ms.length;i++){
      var b=btn();
      if(b&&b.classList.contains('ald-lang-dim'))b.classList.remove('ald-lang-dim');
    }
  }).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['class']});}catch(e){}
  /* Spin while Google Translate is rewriting the page: watch text
     changes only during a translation window, stop when quiet. */
  var mo=null;
  function watch(){
    if(watching)return;watching=true;
    try{
      mo=new MutationObserver(function(){start();settle();});
      mo.observe(document.body,{characterData:true,childList:true,subtree:true});
      setTimeout(function(){if(mo)mo.disconnect();watching=false;},25000);
    }catch(e){watching=false;}
  }
  document.addEventListener('click',function(ev){
    var it=ev.target&&ev.target.closest?ev.target.closest('.ald-lang-item[data-lang]'):null;
    if(it&&it.getAttribute('data-lang')!=='en'){start();watch();settle();}
  },true);
  /* Auto-translate on arrival (saved/country language): spin until
     the translated page settles. */
  try{
    var cm=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
    var target=cm?decodeURIComponent(cm[1]):null;
    var hl=(document.documentElement.lang||'en').toLowerCase();
    if((target&&target!=='en')||(hl&&hl!=='en')){
      if(!document.documentElement.classList.contains('translated-ltr')&&
         !document.documentElement.classList.contains('translated-rtl')){
        start();watch();settle();
      }
    }
  }catch(e){}
}catch(e){}})();

/* Version 86 live: top buttons in one row layout, no shadow.
   ALD, Stories, Search, Categories and the globe sit in the same
   row; every button shadow removed (light and dark). */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '#ald-topbar-brand,#ald-topbar-stories,.ald-lang-btn,nav.cats a,nav.cats a.support-link,nav.cats a.submit-link{box-shadow:none!important}'+
    'html[data-theme="dark"] #ald-topbar-brand,html[data-theme="dark"] #ald-topbar-stories{box-shadow:none!important}'+
    '@media(prefers-color-scheme:dark){html:not([data-theme="light"]) #ald-topbar-brand,html:not([data-theme="light"]) #ald-topbar-stories{box-shadow:none!important}}'+
    'nav.cats .wrap{align-items:center}';
  document.head.appendChild(st);
}catch(e){}})();


/* Version 87 live: translate + brightness small inside the top
   date layout (Tanvir). Both options sit in the date bar itself,
   small, no shadow under globe/bell/brightness. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '.topbar .wrap{align-items:center;flex-wrap:nowrap!important;gap:8px}' +
    '.topbar #ald-today{white-space:nowrap}' +
    '.topbar .ald-topbar-tools{margin-left:auto;display:inline-flex;align-items:center;gap:6px;flex:none}' +
    '.topbar .ald-theme-btn{position:static!important;width:28px!important;height:28px!important;min-height:28px!important;font-size:13px!important;box-shadow:none!important;opacity:1!important;transform:none!important}' +
    '.topbar .ald-lang{position:relative!important;right:auto!important;left:auto!important;top:auto!important;display:inline-flex!important;align-items:center;gap:6px}' +
    '.topbar .ald-lang-btn{width:28px!important;height:28px!important;min-height:28px!important;font-size:15px!important;box-shadow:none!important}' +
    '.topbar #ald-bell{position:static!important;width:28px!important;height:28px!important;min-height:28px!important;font-size:14px!important;box-shadow:none!important;margin:0!important}' +
    '.topbar .ald-lang-panel{top:34px!important}' +
    '@media(max-width:640px){.topbar .wrap{justify-content:flex-start!important}.topbar .wrap>span:nth-child(2){display:none}}';
  document.head.appendChild(st);
  function place(){
    var bar=document.querySelector('.topbar .wrap');
    if(!bar)return false;
    var tools=bar.querySelector('.ald-topbar-tools');
    if(!tools){tools=document.createElement('span');tools.className='ald-topbar-tools notranslate';tools.setAttribute('translate','no');bar.appendChild(tools);}
    var theme=document.querySelector('.ald-theme-btn');
    var lang=document.querySelector('.ald-lang');
    if(theme&&theme.parentNode!==tools)tools.appendChild(theme);
    if(lang&&lang.parentNode!==tools)tools.appendChild(lang);
    return !!(theme&&lang);
  }
  place();
  var n=0,t=setInterval(function(){n++;if(place()&&n>10)clearInterval(t);if(n>40)clearInterval(t);},250);
}catch(e){}})();


/* Version 88 live: version number at the very bottom (footer). */
(function(){try{
  function place(){
    if(document.getElementById('ald-version-bottom'))return true;
    var f=document.querySelector('footer'); if(!f)return false;
    var d=document.createElement('div');
    d.id='ald-version-bottom'; d.className='notranslate'; d.setAttribute('translate','no');
    d.textContent='Version 9.9.35';
    d.style.cssText='text-align:center;font:10px Arial,sans-serif;opacity:.55;padding:6px 0 10px';
    f.appendChild(d); return true;
  }
  place(); var n=0,t=setInterval(function(){n++;if(place()||n>20)clearInterval(t);},250);
}catch(e){}})();

/* Version 89 live: two buttons on two sides, date+text middle.
   Tanvir: brightness one side, translate other side like before,
   date and tagline in the middle of the top date bar. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '.topbar .wrap{display:flex!important;direction:ltr;align-items:center;justify-content:space-between;flex-wrap:nowrap!important;gap:8px}' +
    '.topbar .ald-topbar-center{flex:1 1 auto;min-width:0;text-align:center;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}' +
    '.topbar .ald-topbar-center>span{white-space:normal}' +
    '.topbar .ald-theme-btn{order:1;flex:none}' +
    '.topbar .ald-lang{order:3;flex:none}' +
    '.topbar .ald-lang-panel{right:0!important;left:auto!important}' +
    '@media(max-width:640px){.topbar .wrap{justify-content:space-between!important}.topbar .ald-topbar-center{font-size:12px;gap:6px}.topbar .ald-topbar-center>span{display:inline!important}}';
  document.head.appendChild(st);
  function place(){
    var bar=document.querySelector('.topbar .wrap');
    if(!bar)return false;
    var center=bar.querySelector('.ald-topbar-center');
    if(!center){
      center=document.createElement('span');center.className='ald-topbar-center';
      var kids=[];
      for(var i=0;i<bar.children.length;i++){
        var c=bar.children[i];
        if(!c.classList.contains('ald-topbar-tools')&&!c.classList.contains('ald-theme-btn')&&!c.classList.contains('ald-lang'))kids.push(c);
      }
      bar.insertBefore(center,bar.firstChild);
      kids.forEach(function(c){center.appendChild(c);});
    }
    var theme=document.querySelector('.ald-theme-btn');
    var lang=document.querySelector('.ald-lang');
    if(theme&&theme.parentNode!==bar)bar.insertBefore(theme,bar.firstChild);
    if(lang&&lang.parentNode!==bar)bar.appendChild(lang);
    if(theme&&bar.firstChild!==theme)bar.insertBefore(theme,bar.firstChild);
    if(lang&&bar.lastChild!==lang)bar.appendChild(lang);
    var tools=bar.querySelector('.ald-topbar-tools');
    if(tools&&!tools.children.length)tools.remove();
    return !!(theme&&lang&&center.children.length);
  }
  place();
  var n=0,t=setInterval(function(){n++;if(place()&&n>10)clearInterval(t);if(n>40)clearInterval(t);},250);
}catch(e){}})();


/* Version 90 live: middle date+text back on mobile.
   Bug: Version 87 mobile rule hid .topbar .wrap>span:nth-child(2);
   after Version 89 that child is the whole center (date+tagline),
   so the middle text vanished on phones. Override it. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '.topbar .wrap>.ald-topbar-center{display:flex!important;flex:1 1 auto;min-width:0;text-align:center;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}' +
    '.topbar .ald-topbar-center>span{display:inline!important;white-space:normal}' +
    '@media(max-width:640px){.topbar .wrap>span:nth-child(2){display:flex!important}.topbar .ald-topbar-center{font-size:12px;gap:6px}.topbar .ald-topbar-center>span{display:inline!important}}';
  document.head.appendChild(st);
  function place(){
    var bar=document.querySelector('.topbar .wrap'); if(!bar)return false;
    var center=bar.querySelector('.ald-topbar-center');
    if(center&&!center.querySelector('#ald-today')){
      var d=document.createElement('span');d.id='ald-today';
      try{d.textContent=new Date().toLocaleDateString('en-GB',{year:'numeric',month:'long',day:'numeric'});}catch(e){d.textContent='';}
      center.insertBefore(d,center.firstChild);
    }
    if(center&&center.children.length<2){
      var t=document.createElement('span');t.textContent='Clear News for Everyday Decisions';center.appendChild(t);
    }
    return !!center;
  }
  place();var n=0,t=setInterval(function(){n++;if(place()&&n>10)clearInterval(t);if(n>40)clearInterval(t);},250);
}catch(e){}})();


/* Version 91 live: Google bar/button side cut fix.
   Globe/G button and its panel stay fully inside the screen on
   both sides (LTR + RTL); Google banner frame never pushes the
   page sideways. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    'html,body{overflow-x:hidden!important;max-width:100vw}' +
    '.topbar{overflow:visible!important}' +
    '.topbar .wrap{box-sizing:border-box;padding-left:8px!important;padding-right:8px!important;max-width:100vw}' +
    '.topbar .ald-lang{position:relative!important;overflow:visible!important}' +
    '.topbar .ald-lang-btn{margin:0!important;flex:none}' +
    '.topbar .ald-lang-panel{position:absolute!important;top:34px!important;right:0!important;left:auto!important;max-width:calc(100vw - 16px)!important;box-sizing:border-box;z-index:9999!important}' +
    'iframe.goog-te-banner-frame,.goog-te-banner-frame{left:0!important;right:0!important;width:100vw!important;max-width:100vw!important}';
  document.head.appendChild(st);
}catch(e){}})();


/* Version 92 live: same copyright line on News and Stories,
   year auto-updates every year. */
(function(){try{
  var line='© '+new Date().getFullYear()+' America Life Daily. All rights reserved.';
  function place(){
    var done=false;
    document.querySelectorAll('.footer-bottom p,.copyright').forEach(function(e){
      if(/America Life Daily/.test(e.textContent)&&/rights reserved/i.test(e.textContent)){e.textContent=line;done=true;}
    });
    return done;
  }
  place();var n=0,t=setInterval(function(){n++;if(place()||n>20)clearInterval(t);},250);
}catch(e){}})();

/* Version 93 live: instant update, no cache delay (sw.js netFirst). */

/* Version 94 live: copyright at the very bottom, version beside it.
   No separate version line below; small version sits on the same
   copyright line, year still auto-updates. */
(function(){try{
  var line='© '+new Date().getFullYear()+' America Life Daily. All rights reserved.';
  function place(){
    var old=document.getElementById('ald-version-bottom');
    if(old)old.remove();
    var done=false;
    document.querySelectorAll('.footer-bottom p,.copyright').forEach(function(e){
      if(/America Life Daily/.test(e.textContent)&&/rights reserved/i.test(e.textContent)){
        if(!e.querySelector('.ald-version-beside')){
          e.textContent=line+' ';
          var v=document.createElement('span');
          v.className='ald-version-beside notranslate';v.setAttribute('translate','no');
          v.textContent='· Version 9.9.33';
          v.style.cssText='font-size:10px;opacity:.55;white-space:nowrap';
          e.appendChild(v);
        }
        if(e.parentNode&&e.parentNode.classList.contains('footer-bottom')&&e.parentNode.lastElementChild!==e){
          e.parentNode.appendChild(e);
        }
        done=true;
      }
    });
    return done;
  }
  place();var n=0,t=setInterval(function(){n++;place();if(n>40)clearInterval(t);},250);
}catch(e){}})();


/* Version 95 live: top date bar text in ONE line.
   Tanvir: the date + tagline wrapped to two lines; make it one
   line, and the two side buttons (brightness left, translate
   right) stay on the two sides INSIDE the top bar. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '.topbar .wrap{display:flex!important;direction:ltr;align-items:center;justify-content:space-between;flex-wrap:nowrap!important;gap:6px;box-sizing:border-box}' +
    '.topbar .ald-theme-btn{order:1;flex:none!important;margin:0!important}' +
    '.topbar .ald-topbar-center{order:2;flex:1 1 auto;min-width:0;display:flex!important;align-items:center;justify-content:center;gap:7px;flex-wrap:nowrap!important;white-space:nowrap!important;overflow:hidden;text-align:center}' +
    '.topbar .ald-topbar-center>span{display:inline!important;white-space:nowrap!important;flex:none}' +
    '.topbar .ald-lang{order:3;flex:none!important;margin:0!important}' +
    '@media(max-width:640px){.topbar .ald-topbar-center{font-size:11px;gap:5px;letter-spacing:-.2px}}' +
    '@media(max-width:380px){.topbar .ald-topbar-center{font-size:10px;gap:4px}}';
  document.head.appendChild(st);
  function place(){
    var bar=document.querySelector('.topbar .wrap'); if(!bar)return false;
    var theme=document.querySelector('.ald-theme-btn');
    var lang=document.querySelector('.ald-lang');
    var center=bar.querySelector('.ald-topbar-center');
    if(theme&&theme.parentNode!==bar)bar.insertBefore(theme,bar.firstChild);
    if(lang&&lang.parentNode!==bar)bar.appendChild(lang);
    if(theme&&bar.firstChild!==theme)bar.insertBefore(theme,bar.firstChild);
    if(lang&&bar.lastChild!==lang)bar.appendChild(lang);
    return !!(theme&&lang&&center);
  }
  place();var n=0,t=setInterval(function(){n++;if(place()&&n>10)clearInterval(t);if(n>40)clearInterval(t);},250);
}catch(e){}})();


/* Version 96 live: notification bell totally removed once ON.
   Same rule as ald-bell-autohide.js, repeated here so article and
   other pages (which load this file but not the autohide file)
   also never show the white bell button after notifications on.
   Permission granted OR check-mark = on -> button removed.
   Off = bell stays visible so readers can enable. */
(function(){try{
  function apply(){
    var b=document.getElementById('ald-bell');if(!b)return;
    var on=(b.textContent.trim()==='\u2713'||/Notifications on/i.test(b.title||''));
    if(!on){try{on=('Notification' in window&&Notification.permission==='granted');}catch(e){}}
    if(on){try{localStorage.setItem('ald-notify-on','1');}catch(e){}b.remove();}
  }
  apply();
  try{new MutationObserver(apply).observe(document.documentElement,
    {childList:true,subtree:true,characterData:true,
     attributes:true,attributeFilter:['title']});}catch(e){}
  setInterval(apply,1000);
}catch(e){}})();


/* Version 97 live: needed Stories updates brought to News.
   (1) Stories button guaranteed in the News top bar: Tanvir's
   screenshot showed ALD + Search + Categories with no Stories.
   If the link is missing it is recreated beside ALD; it is pinned,
   always visible (never hidden/dimmed), dark/light safe, and the
   mobile nav starts from the left so centred overflow cannot clip
   ALD/Stories off-screen. (2) Bell rule from 96 stays: once
   notifications are on, the white bell button is removed totally.
   Translate files and Stories site untouched. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    '#ald-topbar-stories{display:inline-flex!important;visibility:visible!important;opacity:1!important;position:sticky!important;z-index:5!important;flex:none!important;align-items:center;white-space:nowrap}' +
    '@media(max-width:900px){nav.cats .wrap{justify-content:flex-start!important}}';
  document.head.appendChild(st);
  function place(){
    var wrap=document.querySelector('nav.cats .wrap'); if(!wrap)return false;
    var brand=document.getElementById('ald-topbar-brand');
    var s=document.getElementById('ald-topbar-stories');
    if(!s){
      var links=wrap.querySelectorAll('a');
      for(var i=0;i<links.length;i++){
        var href=links[i].getAttribute('href')||'';
        if(href==='/stories/'||href==='stories/'||/\/stories\/?$/.test(href)){s=links[i];break;}
      }
    }
    if(!s){
      s=document.createElement('a');
      s.href='/stories/'; s.textContent='\uD83D\uDCD6 Stories';
    }
    s.id='ald-topbar-stories';
    s.removeAttribute('hidden'); s.style.display='inline-flex';
    if(brand){
      if(brand.nextSibling!==s)wrap.insertBefore(s,brand.nextSibling);
      s.style.left=(brand.offsetWidth+10)+'px';
    }else if(s.parentNode!==wrap){
      wrap.insertBefore(s,wrap.firstChild);
    }
    return true;
  }
  place();
  var n=0,t=setInterval(function(){n++;place();if(n>40)clearInterval(t);},250);
  try{new MutationObserver(function(){place();}).observe(document.body,{childList:true,subtree:true});}catch(e){}
}catch(e){}})();

/* Version 9.9 live: top row scrolls sideways from the left.
   Tanvir: top row scroll left. Row always starts at the left
   (ALD first), scrolls sideways smoothly, ALD + Stories stay
   pinned at the left while Search/Categories scroll under. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    'nav.cats .wrap{direction:ltr!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch;scrollbar-width:none;scroll-behavior:smooth}' +
    'nav.cats .wrap::-webkit-scrollbar{display:none}' +
    'nav.cats .wrap>*{flex:none}';
  document.head.appendChild(st);
  function left(){
    var w=document.querySelector('nav.cats .wrap');
    if(w&&w.scrollLeft!==0)w.scrollLeft=0;
  }
  left();
  var n=0,t=setInterval(function(){n++;left();if(n>12)clearInterval(t);},250);
  window.addEventListener('load',left);
}catch(e){}})();


/* Version 9.9.6 live: robot daily minimum 2 news with credited
   free-license photo, finder runs every minute check all day.
   Version 9.9.5: robot review backlog fix (bounded source fetch,
   parallel corroboration, 30 per batch, watches once per job).
   Version 9.9.4: whole top row is ONE layout that scrolls left.
   Tanvir: logo + Stories + Search bar whole row together, scroll
   to the left. Nothing is pinned now: ALD, Stories, Search,
   Categories and the rest all move together in one row. */
(function(){try{
  var st=document.createElement('style');
  st.textContent=
    'nav.cats .wrap{display:flex!important;flex-wrap:nowrap!important;justify-content:flex-start!important;align-items:center;direction:ltr!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch;scrollbar-width:none}' +
    'nav.cats .wrap::-webkit-scrollbar{display:none}' +
    'nav.cats .wrap>*{flex:none!important;position:static!important;left:auto!important}' +
    '#ald-topbar-brand,#ald-topbar-stories{position:static!important;left:auto!important;flex:none!important}';
  document.head.appendChild(st);
  function fix(){
    var w=document.querySelector('nav.cats .wrap'); if(!w)return;
    ['ald-topbar-brand','ald-topbar-stories'].forEach(function(id){
      var el=document.getElementById(id);
      if(el){el.style.position='static';el.style.left='auto';}
    });
  }
  fix();
  var n=0,t=setInterval(function(){n++;fix();if(n>20)clearInterval(t);},250);
}catch(e){}})();


/* Version 9.9.34 LOCKED top bars: no jitter/shaking on language
   switch, scroll or translate. Stable fixed heights, one date bar,
   one slide row, no duplicate HOME/ALD/search row, date is
   Asia/Riyadh Day Month Year. Layout/button sizes unchanged. */
(function(){try{if(window.__aldTop34)return;window.__aldTop34=1;
var st=document.createElement('style');
st.textContent=
 '.topbar{min-height:40px!important;height:40px!important;overflow:hidden!important;contain:layout style!important}'+
 '.topbar .wrap{height:40px!important;min-height:40px!important;align-items:center!important;flex-wrap:nowrap!important;overflow:hidden!important}'+
 '.topbar .ald-topbar-center{height:40px!important;align-items:center!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}'+
 'nav.cats{min-height:56px!important;height:56px!important;overflow:hidden!important;contain:layout style!important}'+
 'nav.cats .wrap{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;height:56px!important;min-height:56px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none!important}'+
 'nav.cats .wrap::-webkit-scrollbar{display:none!important}'+
 'nav.cats .wrap>*{flex:none!important;position:static!important;left:auto!important;transform:none!important}'+
 '#ald-today{white-space:nowrap!important}';
document.head.appendChild(st);
function dedupe(sel){var els=document.querySelectorAll(sel);for(var i=1;i<els.length;i++)els[i].remove();}
function fix(){
 dedupe('.topbar');dedupe('nav.cats');
 ['ald-topbar-brand','ald-topbar-stories','ald-today','ald-bell'].forEach(function(id){dedupe('#'+id);});
 dedupe('.topbar .ald-lang');dedupe('.topbar .ald-theme-btn');dedupe('.topbar .ald-topbar-center');
 document.querySelectorAll('nav.cats .wrap a').forEach(function(a){
  var href=(a.getAttribute('href')||'').replace(/\?.*$/,'');
  if(a.id!=='ald-topbar-brand'&&/^(?:\/|\/index\.html|index\.html|\.\.\/index\.html|\.\/index\.html)$/.test(href))a.remove();
 });
 var d=document.getElementById('ald-today');
 if(d){d.classList.add('notranslate');d.setAttribute('translate','no');
  try{var txt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',day:'numeric',month:'long',year:'numeric'}).format(new Date());
  if(d.textContent!==txt)d.textContent=txt;}catch(e){}}
}
fix();
var n=0,t=setInterval(function(){fix();if(++n>120)clearInterval(t);},250);
if(window.MutationObserver)new MutationObserver(function(){fix();})
 .observe(document.body,{childList:true,subtree:true});
window.addEventListener('load',fix);
}catch(e){}})();
