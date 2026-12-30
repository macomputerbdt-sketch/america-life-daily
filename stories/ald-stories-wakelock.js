/* 9.91.99 WAKE LOCK LOCK (Tanvir 2026-12-30): screen stays on ONLY
   while read-aloud voice is playing (screen off stops the voice).
   Reading visually does NOT hold the screen. Release on stop/end,
   re-acquire when page visible again if voice still playing.
   Unsupported browser (some iOS): silent fallback, no error shown.
   Manual power button can still turn the screen off. */
(function(){
  'use strict';
  if(window.__aldStoriesWakeLock)return;
  var sentinel=null,requesting=false,wanted=false;
  function supported(){return !!('wakeLock' in navigator&&navigator.wakeLock&&navigator.wakeLock.request);}
  function speaking(){
    try{
      var s=window.speechSynthesis;
      return !!(s&&(s.speaking||s.pending)&&!s.paused);
    }catch(e){return false;}
  }
  function acquire(){
    if(!wanted||sentinel||requesting||!supported())return;
    if(document.visibilityState&&document.visibilityState!=='visible')return;
    requesting=true;
    try{
      navigator.wakeLock.request('screen').then(function(lock){
        requesting=false;sentinel=lock;
        lock.addEventListener('release',function(){
          if(sentinel===lock)sentinel=null;
          /* System released it (page hidden / low battery): take it
             back only if voice is still playing and page is visible. */
          if(wanted&&speaking())setTimeout(refresh,300);
        });
        if(!wanted||!speaking())release();
      }).catch(function(){requesting=false;/* silent fallback */});
    }catch(e){requesting=false;}
  }
  function release(){
    var lock=sentinel;sentinel=null;
    if(lock){try{lock.release();}catch(e){}}
  }
  function refresh(){
    wanted=speaking();
    if(wanted)acquire();else release();
  }
  /* Speech start/stop has no reliable global event, so watch lightly.
     600ms is plenty: the screen timeout is far longer than that. */
  setInterval(refresh,600);
  /* Listen tap: voice may start after a short translation wait, so
     check a few times right after the tap too. */
  document.addEventListener('click',function(e){
    var t=e.target;
    if(t&&t.closest&&t.closest('#r-listen')){
      [50,500,1200,2500].forEach(function(ms){setTimeout(refresh,ms);});
    }
  },true);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible')refresh();
    else release();/* wake lock auto-releases on hide; be explicit */
  });
  window.addEventListener('pagehide',release);
  refresh();
  window.__aldStoriesWakeLock={refresh:refresh,release:release,
    held:function(){return !!sentinel;},supported:supported};
})();
