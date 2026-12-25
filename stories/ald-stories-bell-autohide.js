/* Stories Version 9.14: once notifications are enabled/allowed, the
   bell AND any check indicator are gone permanently — never shown again.
   Mirrors the newspaper bell-autohide (preview/assets/ald-bell-autohide.js),
   separate Stories file: does not touch the language module or news.
   Not subscribed (permission default/denied, or granted with no active
   subscription): the bell stays visible so readers can enable. */
(function(){try{
  var KEY='ald-stories-notif-on';
  function bell(){return document.getElementById('ald-bell');}
  function flagged(){try{return localStorage.getItem(KEY)==='1';}catch(e){return false;}}
  function setFlag(on){try{if(on)localStorage.setItem(KEY,'1');else localStorage.removeItem(KEY);}catch(e){}}
  function removeBell(){
    document.documentElement.classList.add('ald-notif-on');
    var b=bell();if(!b)return;
    b.classList.add('ald-bell-hide');
    b.style.setProperty('display','none','important');
    b.style.setProperty('opacity','0','important');
    b.style.setProperty('visibility','hidden','important');
    b.style.setProperty('pointer-events','none','important');
    b.setAttribute('aria-hidden','true');b.tabIndex=-1;
    if(b.parentNode)b.parentNode.removeChild(b);
  }
  function enabled(){
    var b=bell();if(!b)return flagged();
    return flagged()||b.textContent.trim()==='\u2713'||/Notifications on/i.test(b.title||'');
  }
  function apply(){if(enabled()){setFlag(true);removeBell();}}
  function watch(){
    var b=bell();
    if(!b){if(!flagged())setTimeout(watch,300);return;}
    /* No flash: hide at once while subscription state is checked when
       permission is already granted or a previous enable was recorded. */
    if(flagged()||(window.Notification&&Notification.permission==='granted')){
      b.classList.add('ald-bell-hide');
      b.style.setProperty('display','none','important');
    }
    apply();
    if(b.parentNode){
      new MutationObserver(apply).observe(b,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['title','style','class']});
    }
    /* Safety net: a cached older script may restyle/relabel the bell;
       keep the check hidden and remove it for good. */
    var n=0,t=setInterval(function(){apply();if(!bell()||++n>30)clearInterval(t);},1000);
    /* Granted but no active subscription: show the bell again to enable. */
    if(!flagged()&&window.Notification&&Notification.permission==='granted'&&
       'serviceWorker' in navigator&&'PushManager' in window){
      navigator.serviceWorker.register('/sw.js').then(function(){
        return navigator.serviceWorker.ready;
      }).then(function(reg){return reg.pushManager.getSubscription();})
      .then(function(sub){
        if(sub){setFlag(true);removeBell();}
        else{var b2=bell();if(b2&&b2.textContent.trim()!=='\u2713'){
          document.documentElement.classList.remove('ald-notif-on');b2.classList.remove('ald-bell-hide');b2.style.removeProperty('display');}}
      }).catch(function(){});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}})();
