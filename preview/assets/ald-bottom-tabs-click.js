/* Version 62 preview: bottom-tab click behaviour (separate file).
   - Correct active tab + aria-current from the actual page.
   - Active tab is centred in the bar without clipping or page jump.
   - Clear pressed feedback; whole button is the tap target.
   - Tapping the current tab does not reload; it returns to the top.
   - Tab changes use location.replace(), so phone Back does NOT switch
     back to the previous tab (tabs change only from the tab bar).
   - Auto-hide is held off briefly around a tap so it cannot hide
     under the finger or block the tap. */
(function(){
  var nav=document.querySelector('.ald-bottom-tabs');
  if(!nav)return;
  var links=[].slice.call(nav.querySelectorAll('a[href]'));
  if(!links.length)return;
  var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pageOf(href){
    try{var p=new URL(href,location.href).pathname.split('/').pop()||'news.html';}
    catch(e){return '';}
    if(p==='stories.html')p='history.html';
    if(p===''||p==='index.html')p='news.html';
    return p;
  }
  var here=pageOf(location.href),active=null;
  links.forEach(function(a){
    var text=(a.textContent||'').trim().replace(/\s+/g,' ');
    var cut=text.indexOf(' ');
    if(cut>0&&!a.querySelector('.ald-tab-label')){
      var icon=document.createElement('span');icon.className='ald-tab-icon';icon.setAttribute('aria-hidden','true');icon.textContent=text.slice(0,cut);
      var label=document.createElement('span');label.className='ald-tab-label';label.textContent=text.slice(cut+1);
      a.textContent='';a.appendChild(icon);a.appendChild(label);
      a.setAttribute('aria-label',text.slice(cut+1));
    }
    var mine=pageOf(a.getAttribute('href'))===here;
    a.classList.toggle('active',mine);
    if(mine){a.setAttribute('aria-current','page');active=a;}
    else a.removeAttribute('aria-current');
  });
  function show(){nav.classList.remove('ald-tabs-hidden');}
  var lockUntil=0;
  function lock(ms){lockUntil=Date.now()+(ms||1400);show();}
  new MutationObserver(function(){
    if(Date.now()<lockUntil&&nav.classList.contains('ald-tabs-hidden'))show();
  }).observe(nav,{attributes:true,attributeFilter:['class']});
  function centre(a,smooth){
    if(!a)return;
    var target=a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2;
    target=Math.max(0,Math.min(target,nav.scrollWidth-nav.clientWidth));
    try{nav.scrollTo({left:target,behavior:(smooth&&!reduced)?'smooth':'auto'});}
    catch(e){nav.scrollLeft=target;}
  }
  centre(active,false);
  requestAnimationFrame(function(){centre(active,false);});
  addEventListener('resize',function(){centre(active,false);},{passive:true});
  var navigating=false;
  links.forEach(function(a){
    function press(){lock(1400);a.classList.add('is-pressed');}
    function release(){a.classList.remove('is-pressed');}
    a.addEventListener('pointerdown',press,{passive:true});
    a.addEventListener('pointerup',release,{passive:true});
    a.addEventListener('pointercancel',release,{passive:true});
    a.addEventListener('pointerleave',release,{passive:true});
    a.addEventListener('focus',function(){lock(1400);centre(a,true);});
    a.addEventListener('click',function(ev){
      if(ev.defaultPrevented||ev.button>0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
      ev.preventDefault();
      lock(1600);press();
      if(a===active){
        centre(a,true);
        window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
        setTimeout(release,220);
        return;
      }
      if(navigating)return;
      navigating=true;
      links.forEach(function(x){x.setAttribute('aria-disabled','true');});
      a.removeAttribute('aria-disabled');
      centre(a,true);
      /* replace(): no new history entry, so Back cannot return to the
         previous tab. Only the tab bar changes sections. */
      setTimeout(function(){location.replace(a.href);},reduced?0:90);
      setTimeout(function(){ /* if navigation somehow did not happen */
        navigating=false;
        links.forEach(function(x){x.removeAttribute('aria-disabled');x.classList.remove('is-pressed');});
      },3000);
    });
  });
})();
