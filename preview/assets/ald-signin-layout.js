/* Version 42.1 preview: after Gmail sign-in, some phones keep a black
   side with news squeezed to the other side until refresh. This guard
   does automatically what refresh did: clears any inline width/margin/
   transform a third-party sign-in frame left on html/body, cancels
   horizontal scroll offset (RTL overflow), and forces one reflow.
   Separate file: do not touch translate files. */
(function(){try{
  var PROPS=['width','max-width','min-width','margin-left','margin-right','left','right','transform','position','top'];
  function clearInline(el){if(!el||!el.style)return;for(var i=0;i<PROPS.length;i++)el.style.removeProperty(PROPS[i]);}
  function broken(){
    var vw=window.innerWidth||document.documentElement.clientWidth;
    if(Math.abs(window.scrollX||window.pageXOffset||0)>1)return true;
    var r=document.body?document.body.getBoundingClientRect():null;
    if(r&&(r.left>2||r.right<vw-2||r.width<vw-2))return true;
    return false;
  }
  function reset(force){
    if(!force&&!broken())return;
    clearInline(document.documentElement);clearInline(document.body);
    var y=window.scrollY||window.pageYOffset||0;
    try{window.scrollTo(0,y);}catch(e){}
    void document.documentElement.offsetWidth; /* reflow, like refresh */
    try{window.scrollTo(0,y);}catch(e){}
  }
  function later(){[0,120,400,1000,2000].forEach(function(ms){setTimeout(function(){reset(true);},ms);});}
  /* Sign-in card shows/hides (welcome, opt-in, close) -> reset after. */
  function watchCard(){
    var card=document.getElementById('ald-gonetap');
    if(!card){setTimeout(watchCard,600);return;}
    try{new MutationObserver(function(){later();}).observe(card,{attributes:true,attributeFilter:['hidden','style']});}catch(e){}
  }
  watchCard();
  /* Signed flag appearing during this visit = sign-in just happened. */
  var wasSigned=false,n=0;
  var t=setInterval(function(){n++;
    var signed=false;
    try{signed=/(?:^|; )ald_google_signed=1(?:;|$)/.test(document.cookie)||!!localStorage.getItem('ald-gonetap-done2');}catch(e){}
    if(signed&&!wasSigned)later();
    wasSigned=signed;
    if(broken())reset(true);
    if(n>180)clearInterval(t); /* ~90s, then event listeners only */
  },500);
  ['pageshow','focus','orientationchange'].forEach(function(ev){window.addEventListener(ev,function(){later();});});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)later();});
  var rz=null;
  window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){reset(false);},150);},{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){reset(false);},150);});
  later();
}catch(e){}})();
