/* 9.91.108 CORNER AUTOHIDE LOCK (Tanvir 2026-12-30: scroll down-e
   brightness + translate button auto-hide, scroll up-e fire asbe):
   ONLY the brightness (.ald-theme-btn) and globe (#ald-lang-btn /
   #ald-lang-btn-r) buttons fade out on scroll down and return on
   scroll up, near the top, tap near a top corner, or mouse near top.
   Bell behaviour unchanged (bell never hidden by this). Translate
   module logic/language data untouched — visibility wrapper only. */
(function(){try{
  if(window.__aldCornerAutohide)return;window.__aldCornerAutohide=1;
  var root=document.documentElement,lastY=0,ticking=false;
  function panelOpen(){
    var p=document.getElementById('ald-lang-panel');
    if(p&&!p.hidden&&p.offsetParent!==null)return true;
    var b=document.getElementById('ald-lang-btn');
    return !!(b&&b.getAttribute('aria-expanded')==='true');
  }
  function show(){root.classList.remove('ald-corner-hide');}
  function hide(){if(!panelOpen())root.classList.add('ald-corner-hide');}
  function onScroll(y){
    if(typeof y!=='number'||isNaN(y))return;
    var d=y-lastY;
    if(y<=80)show();
    else if(d>6&&y>120)hide();
    else if(d<-6)show();
    lastY=y;
  }
  function queue(y){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){ticking=false;onScroll(y);});
  }
  addEventListener('scroll',function(e){
    var t=e.target;
    if(t&&t!==document&&t.scrollTop!==undefined&&t.clientHeight&&t.scrollHeight>t.clientHeight+40)queue(t.scrollTop);
    else queue(window.scrollY||document.documentElement.scrollTop||0);
  },{passive:true,capture:true});
  addEventListener('touchstart',function(e){
    var t=e.touches&&e.touches[0];
    if(t&&t.clientY<70)show();
  },{passive:true});
  addEventListener('mousemove',function(e){if(e.clientY<70)show();},{passive:true});
  document.addEventListener('click',function(){if(panelOpen())show();},true);
}catch(e){}})();
