/* Stories gentle auto-update (Version 9.16) — mirrored from the
   newspaper method (assets/lang.js Version 20), separate file/data.
   Registers the Stories-only worker (/stories/sw.js, scope /stories/),
   checks for updates in the background, and NEVER force-reloads:
   scroll position and a half-read story stay exactly where they are.
   The new version applies on the reader's next refresh/navigation,
   where the worker's network-first HTML serves it immediately.
   Also purges /stories/ entries from the OLD root-worker caches, so a
   phone stuck on an old cached Stories page gets the fresh page on its
   next refresh instead of stale-while-revalidate delay. */
(function(){try{
  var KEY='ald-stories-read-pos-v1', saveT=null;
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
        var tries=0,iv=setInterval(function(){
          if(++tries>6||Math.abs((window.scrollY||0)-saved.y)<4){clearInterval(iv);return;}
          restore();},700);
        addEventListener('touchstart',function(){clearInterval(iv);},{passive:true,once:true});
        addEventListener('wheel',function(){clearInterval(iv);},{passive:true,once:true});
      }
    }
  }catch(e){}
  if(!('serviceWorker' in navigator))return;
  /* Drop stale /stories/ entries held by the root (newspaper) worker
     caches only — newspaper entries and Stories-worker caches untouched. */
  if(window.caches&&caches.keys){
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        if(k.indexOf('ald-stories-')===0)return null;
        if(k==='ald-signed-in-v1')return null; /* 9.91.2 sign-in flag survives updates */
        return caches.open(k).then(function(c){
          return c.keys().then(function(reqs){
            return Promise.all(reqs.map(function(r){
              try{
                if(new URL(r.url).pathname.indexOf('/stories/')===0)return c.delete(r);
              }catch(e){}
              return null;
            }));
          });
        }).catch(function(){});
      }));
    }).catch(function(){});
  }
  var hadController=!!navigator.serviceWorker.controller, told=false;
  function updatedNote(){
    if(told||!hadController)return; told=true;
    var n=document.createElement('div');
    n.className='notranslate';n.setAttribute('translate','no');
    n.textContent='\u2713 Updated';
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
  /* New Stories worker took over in the background: do NOT reload. */
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    savePos(); updatedNote();
  });
  function checkUpdate(reg){
    if(!reg)return;
    try{var p=reg.update(); if(p&&p.catch)p.catch(function(){});}catch(e){}
  }
  navigator.serviceWorker.register('/stories/sw.js',
      {scope:'/stories/',updateViaCache:'none'})
    .then(function(reg){
      checkUpdate(reg);
      setInterval(function(){checkUpdate(reg);},5*60*1000);
      document.addEventListener('visibilitychange',function(){
        if(document.visibilityState==='visible')checkUpdate(reg);});
      addEventListener('online',function(){checkUpdate(reg);});
    }).catch(function(){});
}catch(e){}})();
