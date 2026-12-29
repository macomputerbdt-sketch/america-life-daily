/* 9.91.14 STORY PAGE TOP BAR = HOME TOP BAR (Tanvir screenshot):
   per-story pages show ALL home buttons — brightness, logo, News,
   Stories, Search, Saved, Categories, globe/bell — in ONE scrollable
   row. LOCKED RULE: never remove a top button from story pages and
   never let the row wrap/hide buttons; it scrolls sideways as a whole.
   Language/globe stays owned by ald-stories-translate.js (frozen). */
(function(){
  function $(id){return document.getElementById(id);}
  function items(){return window.ALD_STORIES||[];}
/* 9.91.34 ANY-LANGUAGE SEARCH (LOCKED): normalize query + index —
   case, Latin/Arabic diacritics, Arabic letter variants, Bangla/
   Arabic-Indic digits, punctuation. aka aliases carry Bangla/Arabic
   names so e.g. আদম / হযরত আদম finds Hazrat Adam (AS). */  function aldNorm(s){s=String(s||'').toLowerCase();
  try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
  s=s.replace(/[\u064b-\u0652\u0670\u0640\u200c\u200d]/g,'')
     .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
     .replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d);})
     .replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);})
     .replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
  return s;}  var ALD_CAT_AKA={'Kindness':'দয়া সদয়তা kindness','Courage & Heroes':'সাহস বীর courage heroes','Inventions & Discovery':'আবিষ্কার উদ্ভাবন invention discovery','Great Lives':'মহান জীবনী great lives biography','World Events':'বিশ্ব ঘটনা ইতিহাস world events history','Islamic Corner':'ইসলামিক কর্নার ইসলাম মুসলিম islamic corner islam'};  function aldHay(it){return aldNorm((it.title||'')+' '+(it.aka||'')+' '+(it.category||'')+' '+(ALD_CAT_AKA[it.category]||'')+' '+(it.summary||'')+' '+(it.author||'')+' '+(it.when||'')+' '+(it.body||''));}  function aldScore(it,words){var title=aldNorm(it.title),aka=aldNorm(it.aka),cat=aldNorm((it.category||'')+' '+(ALD_CAT_AKA[it.category]||'')),sum=aldNorm(it.summary),rest=aldNorm((it.when||'')+' '+(it.author||'')+' '+(it.body||'')),score=0;var _ph=words.join(' ');if(words.length>1){if(aka.indexOf(_ph)>=0)score+=200;else if(title.indexOf(_ph)>=0)score+=180;}
  for(var i=0;i<words.length;i++){var w=words[i];
    if(title.indexOf(w)>=0)score+=title.indexOf(w)===0?100:60;
    else if(aka.indexOf(w)>=0)score+=aka.indexOf(w)===0?95:70;
    else if(cat.indexOf(w)>=0)score+=40;
    else if(sum.indexOf(w)>=0)score+=25;
    else if(rest.indexOf(w)>=0)score+=10;
    else return -1;}
  return score;}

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
    function render(){build(aldNorm(inp.value),res,row);}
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
      var _w=v.split(/\s+/);
      var hits=items().map(function(it){return{it:it,s:aldScore(it,_w)};})
        .filter(function(x){return x.s>=0;}).sort(function(a,b){return b.s-a.s;})
        .slice(0,12).map(function(x){return x.it;});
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
        (!v||aldScore(it,v.split(/\s+/))>=0);});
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
            return inCat&&(!v||aldScore(it,v.split(/\s+/))>=0);
          });
          if(!list.length){res.innerHTML='<p class="search-pop-hint">No story here yet.</p>';return;}
          list.slice(0,20).forEach(row);
        });
      });
    });
  }
})();
/* 9.91.76 story-page photo fill: wrap old static .ph img in .phbox
   + exact cover scale (SVG ignores object-fit cover, blank side). */
(function(){
  function fit(img){var b=img.parentElement;if(!b||!img.naturalWidth)return;
    var bw=b.clientWidth,bh=b.clientHeight;if(!bw||!bh)return;
    var sc=Math.max(bw/img.naturalWidth,bh/img.naturalHeight);
    img.style.width=Math.ceil(img.naturalWidth*sc)+'px';
    img.style.height=Math.ceil(img.naturalHeight*sc)+'px';}
  document.querySelectorAll('.storypage .ph > img').forEach(function(img){
    var box=document.createElement('span');box.className='phbox';
    img.parentNode.insertBefore(box,img);box.appendChild(img);
    img.addEventListener('load',function(){fit(img);});
    if(img.complete&&img.naturalWidth)fit(img);});
  var t=null;addEventListener('resize',function(){clearTimeout(t);
    t=setTimeout(function(){document.querySelectorAll('.storypage .phbox img').forEach(fit);},150);});
})();
