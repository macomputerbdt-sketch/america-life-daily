/* Version 67 preview: site name/logo always visible in the sticky top
   bar. The masthead name scrolls away and the nav bar showed only
   HOME / SEARCH NEWS / CATEGORIES with no site name. This pins a
   compact ALD logo + "America Life Daily" at the left of the sticky
   nav; it stays visible while the menu links scroll sideways.
   Separate file: does not touch translate files, Stories, or live. */
(function(){try{
  function add(){
    var wrap=document.querySelector('nav.cats .wrap');
    if(!wrap||document.getElementById('ald-topbar-brand'))return !!wrap;
    var st=document.createElement('style');
    st.textContent=
      '#ald-topbar-brand{position:sticky;left:0;z-index:3;flex:none;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:5px 12px 5px 8px;margin-right:4px;border-radius:999px;background:#fdfcf8;box-shadow:8px 0 12px -6px rgba(20,33,61,.25);text-decoration:none;text-transform:none;letter-spacing:0}'+
      '#ald-topbar-brand .ald-tb-blocks{display:inline-flex;gap:2px}'+
      '#ald-topbar-brand .ald-tb-blocks span{display:grid;place-items:center;width:19px;height:19px;border-radius:4px;font-size:12px;font-weight:900;color:#fff;line-height:1}'+
      '#ald-topbar-brand .ald-tb-a{background:#0066ff}#ald-topbar-brand .ald-tb-l{background:#e8112d}#ald-topbar-brand .ald-tb-d{background:#0066ff}'+
      '#ald-topbar-brand .ald-tb-name{font-size:12.5px;font-weight:900;line-height:1.12;color:#14213d;white-space:nowrap}'+
      'html[data-theme="dark"] #ald-topbar-brand{background:#0b1220;box-shadow:8px 0 12px -6px rgba(0,0,0,.6)}'+
      'html[data-theme="dark"] #ald-topbar-brand .ald-tb-name{color:#f2f6ff}'+
      '@media(prefers-color-scheme:dark){html:not([data-theme="light"]) #ald-topbar-brand{background:#0b1220;box-shadow:8px 0 12px -6px rgba(0,0,0,.6)}html:not([data-theme="light"]) #ald-topbar-brand .ald-tb-name{color:#f2f6ff}}';
    document.head.appendChild(st);
    var a=document.createElement('a');
    a.id='ald-topbar-brand';
    a.href=location.pathname.indexOf('/preview/')===0?'news.html':'/index.html';
    a.className='notranslate';
    a.setAttribute('translate','no');
    a.setAttribute('aria-label','America Life Daily — Home');
    a.innerHTML='<span class="ald-tb-blocks" aria-hidden="true"><span class="ald-tb-a">A</span><span class="ald-tb-l">L</span><span class="ald-tb-d">D</span></span><span class="ald-tb-name">America Life<br>Daily</span>';
    wrap.insertBefore(a,wrap.firstChild);
    return true;
  }
  if(!add()){
    var n=0,t=setInterval(function(){n++;if(add()||n>20)clearInterval(t);},250);
  }
}catch(e){}})();
