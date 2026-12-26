/* Version 96 live: once notifications are ON, the bell button is
   removed totally — it does not stay on the website at all.
   Tanvir: the white circle below the globe was this button showing
   even though notifications were already on. Cause: the old rule
   waited for the check-mark, which only appears after the push
   subscription check finishes; if that check is slow or finds no
   subscription, the white button stayed visible.
   Now: browser permission "granted" (notifications on) OR the
   check-mark means ON, and the button is removed from the page.
   If notifications are off, the bell stays so readers can enable.
   Separate file: does not touch translate files or Stories site. */
(function(){try{
  function bell(){return document.getElementById('ald-bell');}
  function isOn(){
    var b=bell();
    if(b&&(b.textContent.trim()==='\u2713'||/Notifications on/i.test(b.title||'')))return true;
    try{if('Notification' in window&&Notification.permission==='granted')return true;}catch(e){}
    return false;
  }
  function apply(){
    var b=bell();if(!b)return;
    if(isOn()){try{localStorage.setItem('ald-notify-on','1');}catch(e){}b.remove();}
  }
  function watch(){
    apply();
    /* Bell is created by lang.js; watch for it and for the
       check-mark appearing right after the reader taps Allow. */
    try{new MutationObserver(apply).observe(document.documentElement,
      {childList:true,subtree:true,characterData:true,
       attributes:true,attributeFilter:['title']});}catch(e){}
    setInterval(apply,1000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}})();
