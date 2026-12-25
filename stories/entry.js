/* Stories Version 2: entry choice (News / Stories), shown only the first time.
   Choice saved in localStorage 'ald-entry-choice'; ?choice=1 shows it again.
   Separate Stories file; homepage news content stays in the DOM underneath. */
(function(){
  "use strict";
  var KEY='ald-entry-choice';
  function save(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  function saved(){try{return localStorage.getItem(KEY);}catch(e){return null;}}

  var onStories=/^\/stories(\/|$)/.test(location.pathname);

  /* Cross buttons update the saved choice so there is no loop. */
  document.querySelectorAll('a[href="/stories/"]').forEach(function(a){
    a.addEventListener('click',function(){save('stories');});
  });
  document.querySelectorAll('a[data-ald-news]').forEach(function(a){
    a.addEventListener('click',function(){save('news');});
  });

  if(onStories){
    /* Visiting Stories directly remembers Stories. */
    save('stories');
    return;
  }

  /* Homepage: overlay only for first-time visitors (or ?choice=1 testing).
     Returning News visitors see news straight away; returning Stories
     visitors were already redirected by the small inline head check. */
  var force=false;
  try{force=new URLSearchParams(location.search).get('choice')==='1';}catch(e){}
  if(!force&&saved())return;

  var box=document.createElement('div');
  box.id='ald-entry';
  box.setAttribute('role','dialog');
  box.setAttribute('aria-label','Choose News or Stories');
  box.innerHTML=
    '<div class="ald-entry-wrap">'+
      '<div class="ald-entry-logo" aria-hidden="true"><span>A</span><span class="l">L</span><span>D</span></div>'+
      '<p class="ald-entry-kicker">America Life Daily</p>'+
      '<h2>What would you like to read?</h2>'+
      '<p class="ald-entry-sub">Choose once — we will remember your choice and take you straight there next time. You can always cross over with the button at the top.</p>'+
      '<div class="ald-entry-ornament" aria-hidden="true"><span></span>❦<span></span></div>'+
      '<div class="ald-entry-options">'+
        '<a class="ald-entry-option" id="ald-entry-news" href="/">'+
          '<div class="ald-entry-icon" aria-hidden="true">📰</div>'+
          '<h3>News</h3>'+
          '<p>U.S. &amp; world news, benefits, jobs and everyday life — clear and verified.</p>'+
        '</a>'+
        '<a class="ald-entry-option stories" id="ald-entry-stories" href="/stories/">'+
          '<div class="ald-entry-icon" aria-hidden="true">📖</div>'+
          '<h3>Stories</h3>'+
          '<p>Heart-touching stories and great events from world history, in one calm place.</p>'+
        '</a>'+
      '</div>'+
      '<p class="ald-entry-note">Shown only the first time. Your choice is saved on this device.</p>'+
    '</div>';
  document.body.appendChild(box);
  document.documentElement.style.overflow='hidden';

  document.getElementById('ald-entry-news').addEventListener('click',function(ev){
    ev.preventDefault();
    save('news');
    box.remove();
    document.documentElement.style.overflow='';
    if(force){try{history.replaceState(null,'','/');}catch(e){}}
  });
  document.getElementById('ald-entry-stories').addEventListener('click',function(){
    save('stories');
    /* href="/stories/" continues normally */
  });
})();
