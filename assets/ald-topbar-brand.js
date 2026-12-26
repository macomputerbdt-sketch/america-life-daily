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
