/* Version 58 preview: hide bottom tabs on scroll down; show on scroll up,
   at page top/bottom, on bottom-edge touch/hover, or keyboard focus. */
(function(){
  var tabs=document.querySelector('.ald-bottom-tabs');
  if(!tabs)return;
  var edge=document.createElement('div');
  edge.className='ald-tabs-edge';edge.setAttribute('aria-hidden','true');
  document.body.appendChild(edge);
  var lastY=Math.max(0,window.scrollY||0),ticking=false;
  function show(){tabs.classList.remove('ald-tabs-hidden');}
  function hide(){if(!tabs.contains(document.activeElement))tabs.classList.add('ald-tabs-hidden');}
  function update(){
    ticking=false;
    var y=Math.max(0,window.scrollY||0);
    var nearBottom=y+window.innerHeight>=document.documentElement.scrollHeight-24;
    if(y<80||nearBottom||y<lastY-6)show();
    else if(y>lastY+10&&y>140)hide();
    lastY=y;
  }
  addEventListener('scroll',function(){
    if(!ticking){ticking=true;requestAnimationFrame(update);}
  },{passive:true});
  edge.addEventListener('touchstart',show,{passive:true});
  edge.addEventListener('mouseenter',show);
  tabs.addEventListener('focusin',show);
  tabs.addEventListener('touchstart',show,{passive:true});
})();
