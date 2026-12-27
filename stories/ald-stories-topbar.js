/* 9.91.14 STORY PAGE TOP BAR = HOME TOP BAR (Tanvir screenshot):
   per-story pages show ALL home buttons — brightness, logo, News,
   Stories, Search, Saved, Categories, globe/bell — in ONE scrollable
   row. LOCKED RULE: never remove a top button from story pages and
   never let the row wrap/hide buttons; it scrolls sideways as a whole.
   Language/globe stays owned by ald-stories-translate.js (frozen). */
(function(){
  function $(id){return document.getElementById(id);}
  /* 9.91.26: story-page top bar starts at the LEFT on load/back —
     brightness/logo/News/Stories visible first. LOCKED. */
  function resetBar(){var b=document.querySelector('header.top .bar');if(b)b.scrollLeft=0;}
  resetBar();requestAnimationFrame(resetBar);
  window.addEventListener('pageshow',resetBar);
  function items(){return window.ALD_STORIES||[];}
  /* Brightness: same shared key + cycle as home */
  (function(){
    var b=$('ald-theme-btn');if(!b)return;
    var icons={system:'🌓',dark:'🌙',light:'☀️'};
    function pref(){try{var p=localStorage.getItem('ald-theme-pref-v2');return(p==='dark'||p==='light')?p:'system';}catch(e){return 'system';}}
    function show(){var p=pref();b.textContent=icons[p];b.title='Theme: '+p;b.setAttribute('aria-label','Theme: '+p+'. Tap to change');}
    show();
    var dimT=null;
    function scheduleDim(){clearTimeout(dimT);dimT=setTimeout(function(){b.classList.add('ald-theme-dim');},3500);}
    function wake(){b.classList.remove('ald-theme-dim');scheduleDim();}
    b.addEventListener('click',function(){wake();var order=['system','dark','light'];var next=order[(order.indexOf(pref())+1)%3];if(window.__aldSetTheme)window.__aldSetTheme(next);show();});
    window.addEventListener('scroll',function(){if(b.classList.contains('ald-theme-dim'))wake();},{passive:true});
    b.addEventListener('focus',wake);scheduleDim();
  })();
  /* Bell: hide forever once allowed (autohide script also guards) */
  (function(){
    var btn=$('ald-bell');if(!btn)return;
    function hide(){try{localStorage.setItem('ald-stories-notif-on','1');}catch(e){}
      document.documentElement.classList.add('ald-notif-on');
      if(btn.parentNode)btn.parentNode.removeChild(btn);}
    try{if(localStorage.getItem('ald-stories-notif-on')==='1'||
      (window.Notification&&Notification.permission==='granted')){hide();return;}}catch(e){}
    btn.addEventListener('click',function(){
      if(!('Notification' in window))return;
      Notification.requestPermission().then(function(p){if(p==='granted')hide();}).catch(function(){});
    });
  })();
  /* Search + Saved: in-place popup, same look as home */
  var pop=null;
  function closePop(){if(pop){pop.remove();pop=null;}}
  function openPop(title,build){
    closePop();
    pop=document.createElement('div');pop.className='search-pop';
    pop.setAttribute('role','dialog');pop.setAttribute('aria-label',title);
    pop.innerHTML='<div class="search-pop-box"><div class="search-pop-row">'
      +'<input type="search" id="topbar-q" placeholder="🔍 '+title+'…" aria-label="'+title+'" autocomplete="off">'
      +'<button type="button" class="search-pop-x" aria-label="Close">✕</button></div>'
      +'<div class="search-pop-results" id="topbar-results"></div></div>';
    document.body.appendChild(pop);
    var inp=pop.querySelector('#topbar-q'),res=pop.querySelector('#topbar-results');
    function row(it){
      var r=document.createElement('button');r.type='button';r.className='search-pop-row-item';
      var t=document.createElement('b');t.textContent=it.title;
      var m=document.createElement('small');m.textContent=it.category+(it.when?' · '+it.when:'');
      r.append(t,m);
      r.addEventListener('click',function(){location.href='/stories/'+it.slug+'.html';});
      res.appendChild(r);
    }
    function render(){build(inp.value.trim().toLowerCase(),res,row);}
    inp.addEventListener('input',render);render();
    pop.querySelector('.search-pop-x').addEventListener('click',closePop);
    pop.addEventListener('click',function(e){if(e.target===pop)closePop();});
    setTimeout(function(){inp.focus();},60);
  }
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closePop();});
  var searchBtn=$('top-search');
  if(searchBtn)searchBtn.addEventListener('click',function(){
    openPop('Search stories',function(v,res,row){
      res.innerHTML='';
      if(!v){res.innerHTML='<p class="search-pop-hint">Type to search — results appear instantly.</p>';return;}
      var hits=items().filter(function(it){
        return (it.title+' '+it.category+' '+it.summary+' '+(it.author||'')).toLowerCase().indexOf(v)>=0;
      }).sort(function(a,b){
        return (b.title.toLowerCase().indexOf(v)>=0)-(a.title.toLowerCase().indexOf(v)>=0);
      }).slice(0,12);
      if(!hits.length){res.innerHTML='<p class="search-pop-hint">No story found. Try another word.</p>';return;}
      hits.forEach(row);
    });
  });
  var savedBtn=$('top-saved');
  if(savedBtn)savedBtn.addEventListener('click',function(){
    openPop('Saved stories',function(v,res,row){
      res.innerHTML='';
      var saved=[];try{var raw=localStorage.getItem('ald-stories-saved');
        if(raw!==null)saved=JSON.parse(raw)||[];
        else{var m=document.cookie.match(/(?:^|; *)ald-stories-saved=([^;]*)/);
          if(m&&m[1])saved=decodeURIComponent(m[1]).split(',');}}catch(e){}
      var list=items().filter(function(it){return saved.indexOf(it.slug)>=0&&
        (!v||it.title.toLowerCase().indexOf(v)>=0);});
      if(!list.length){res.innerHTML='<p class="search-pop-hint">No saved stories yet. Tap 🔖 Save on a story.</p>';return;}
      list.forEach(row);
    });
  });
  /* Categories: panel drops in place; tap a category -> its stories here */
  var catBtn=$('cat-btn'),catPanel=$('cat-panel');
  if(catBtn&&catPanel){
    catBtn.addEventListener('click',function(e){
      e.stopPropagation();
      catPanel.hidden=!catPanel.hidden;
      catBtn.setAttribute('aria-expanded',String(!catPanel.hidden));
    });
    document.addEventListener('click',function(e){
      if(!catPanel.hidden&&!catPanel.contains(e.target)){
        catPanel.hidden=true;catBtn.setAttribute('aria-expanded','false');}
    });
    catPanel.querySelectorAll('[data-cat]').forEach(function(b){
      b.addEventListener('click',function(){
        catPanel.hidden=true;catBtn.setAttribute('aria-expanded','false');
        var cat=b.dataset.cat;
        openPop(cat,function(v,res,row){
          res.innerHTML='';
          var list=items().filter(function(it){
            var inCat=(cat==='Islamic Corner')?/islamic/i.test(it.category||''):it.category===cat;
            return inCat&&(!v||it.title.toLowerCase().indexOf(v)>=0);
          });
          if(!list.length){res.innerHTML='<p class="search-pop-hint">No story here yet.</p>';return;}
          list.slice(0,20).forEach(row);
        });
      });
    });
  }
})();
