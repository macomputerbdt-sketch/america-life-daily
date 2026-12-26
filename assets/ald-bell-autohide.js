/* Version 63.1 preview: once notifications are enabled (✓), the bell
   hides permanently and never comes back — no scroll-up, no focus,
   no reload brings it back while notifications stay on.
   If notifications are off, the bell stays visible so readers can enable.
   Separate file: does not touch lang.js, translate files, or live site. */
(function(){try{
  function bell(){return document.getElementById('ald-bell');}
  function enabled(){var b=bell();return !!b&&(b.textContent.trim()==='\u2713'||/Notifications on/i.test(b.title||''));}
  function apply(){
    var b=bell();if(!b)return;
    if(enabled()&&b.style.getPropertyValue('display')!=='none'){
      b.style.setProperty('display','none','important');
      b.style.setProperty('opacity','0','important');
      b.style.setProperty('visibility','hidden','important');
      b.style.setProperty('pointer-events','none','important');
      b.setAttribute('aria-hidden','true');
      b.tabIndex=-1;
    }
  }
  function watch(){
    var b=bell();if(!b){setTimeout(watch,300);return;}
    apply();
    new MutationObserver(apply).observe(b,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['title','style']});
    /* Safety net: other scripts may restyle the bell; keep ✓ hidden. */
    setInterval(apply,1000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}})();
