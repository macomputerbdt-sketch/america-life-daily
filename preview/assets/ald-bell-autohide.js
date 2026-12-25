/* Version 63 preview: after notifications are enabled, bell auto-hides.
   Scrolling up to near the top brings it back briefly so it can be turned off.
   Separate file: does not touch lang.js, translate files, or live site. */
(function(){try{
  var timer=null,lastY=window.scrollY||0;
  function bell(){return document.getElementById('ald-bell');}
  function enabled(){var b=bell();return !!b&&(b.textContent.trim()==='\u2713'||/Notifications on/i.test(b.title||''));}
  function show(){var b=bell();if(!b)return;b.style.setProperty('opacity','1','important');b.style.setProperty('visibility','visible','important');b.style.setProperty('pointer-events','auto','important');b.style.transform='';}
  function hide(){var b=bell();if(!b||!enabled())return;b.style.setProperty('opacity','0','important');b.style.setProperty('visibility','hidden','important');b.style.setProperty('pointer-events','none','important');b.style.transform='translateY(-4px) scale(.82)';}
  function schedule(){clearTimeout(timer);if(enabled())timer=setTimeout(hide,3500);else show();}
  function watch(){
    var b=bell();if(!b){setTimeout(watch,300);return;}
    show();schedule();
    new MutationObserver(schedule).observe(b,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['title']});
    addEventListener('scroll',function(){
      var y=window.scrollY||0;
      if(enabled()&&y<lastY&&y<240){show();schedule();}
      else if(enabled()&&y>lastY+8){clearTimeout(timer);hide();}
      lastY=y;
    },{passive:true});
    b.addEventListener('focus',function(){show();schedule();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}})();
