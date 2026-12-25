/* Version 62.1 preview: same-position small controls on section tabs.
   Translate reuses the existing system via ?lang= (ald-translate.js,
   untouched). Theme shares the site preference key. */
(function(){
  if(document.querySelector('.ald-tab-controls'))return;
  var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wrap=document.createElement('div');
  wrap.className='ald-tab-controls notranslate';wrap.setAttribute('translate','no');
  wrap.setAttribute('aria-label','Page options');
  function btn(icon,label){var b=document.createElement('button');b.type='button';b.textContent=icon;b.setAttribute('aria-label',label);b.title=label;wrap.appendChild(b);return b;}
  var langBtn=btn('🌐','Choose your language');
  langBtn.setAttribute('aria-haspopup','true');langBtn.setAttribute('aria-expanded','false');
  var bell=btn('🔔','News notifications');
  var theme=btn('🌓','Dark or light');
  var up=btn('↑','Go to top');
  var down=btn('↓','Go to bottom');
  document.body.appendChild(wrap);
  var langs=[['en','English'],['bn','বাংলা'],['ar','العربية'],['hi','हिन्दी'],['ur','اردو'],['es','Español'],['fr','Français'],['de','Deutsch'],['ru','Русский'],['zh-CN','简体中文'],['pt','Português'],['ja','日本語'],['ko','한국어'],['tr','Türkçe'],['id','Bahasa Indonesia']];
  var menu=document.createElement('div');
  menu.className='ald-lang-menu notranslate';menu.setAttribute('translate','no');
  menu.setAttribute('role','menu');menu.hidden=true;
  langs.forEach(function(pair){
    var b=document.createElement('button');b.type='button';b.textContent=pair[1];
    b.setAttribute('role','menuitem');
    b.addEventListener('click',function(){
      var u=new URL(location.href);u.searchParams.set('lang',pair[0]);
      location.href=u.toString();
    });
    menu.appendChild(b);
  });
  document.body.appendChild(menu);
  function closeMenu(){menu.hidden=true;langBtn.setAttribute('aria-expanded','false');}
  langBtn.addEventListener('click',function(){
    menu.hidden=!menu.hidden;
    langBtn.setAttribute('aria-expanded',String(!menu.hidden));
    wake();
  });
  document.addEventListener('click',function(e){
    if(!menu.hidden&&!menu.contains(e.target)&&e.target!==langBtn)closeMenu();
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu();});
  bell.addEventListener('click',function(){location.href='/preview/news.html?v=62.1';});
  function pref(){try{var p=localStorage.getItem('ald-theme-pref-v2');return(p==='dark'||p==='light')?p:'system';}catch(e){return 'system';}}
  function applyTheme(){
    var p=pref(),dark=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme',dark?'dark':'light');
    theme.textContent=p==='dark'?'🌙':(p==='light'?'☀️':'🌓');
  }
  applyTheme();
  theme.addEventListener('click',function(){
    var order=['system','dark','light'],next=order[(order.indexOf(pref())+1)%3];
    try{if(next==='system')localStorage.removeItem('ald-theme-pref-v2');else localStorage.setItem('ald-theme-pref-v2',next);}catch(e){}
    applyTheme();wake();
  });
  up.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});});
  down.addEventListener('click',function(){window.scrollTo({top:document.documentElement.scrollHeight,behavior:reduced?'auto':'smooth'});});
  var dimT=null,lastY=Math.max(0,window.scrollY||0);
  function wake(){
    wrap.classList.remove('ald-controls-hidden','ald-controls-dim');
    clearTimeout(dimT);
    dimT=setTimeout(function(){if(menu.hidden)wrap.classList.add('ald-controls-dim');},3500);
  }
  wrap.addEventListener('pointerdown',wake,{passive:true});
  wrap.addEventListener('focusin',wake);
  addEventListener('scroll',function(){
    var y=Math.max(0,window.scrollY||0);
    if(y>lastY+12&&y>180&&menu.hidden)wrap.classList.add('ald-controls-hidden');
    else if(y<lastY-6||y<80)wake();
    lastY=y;
  },{passive:true});
  wake();
})();
