/* Stories Version 3: logic only. Content lives in data.js.
   Stories data stays separate: ald-stories-* keys only, except the shared
   theme key, entry choice, and the existing notification system. */
(function(){
"use strict";
var items=(window.ALD_STORIES||[]).slice();
var grid=document.getElementById('grid'),q=document.getElementById('q'),
    sortSel=document.getElementById('sort'),countEl=document.getElementById('count'),
    loadBtn=document.getElementById('load-more');
var state={f:'all',era:null,sort:'featured',shown:12};
var currentList=[],currentIdx=-1,currentSlug=null;

function $(id){return document.getElementById(id);}
function minutes(it){var w=(it.body+' '+it.summary).split(/\s+/).length;return Math.max(1,Math.round(w/180));}
function savedSet(){try{return new Set(JSON.parse(localStorage.getItem('ald-stories-saved')||'[]'));}catch(e){return new Set();}}
function setSaved(s){try{localStorage.setItem('ald-stories-saved',JSON.stringify(Array.from(s)));}catch(e){}}
function shareUrl(it){return 'https://americalifedaily.online/stories/?story='+encodeURIComponent(it.slug);}
function share(it){
  var data={title:it.title+' — America Life Daily Stories',text:it.summary,url:shareUrl(it)};
  if(navigator.share){navigator.share(data).catch(function(){});}
  else if(navigator.clipboard){navigator.clipboard.writeText(data.url).then(function(){toast('Link copied — share it anywhere.');}).catch(function(){});}
}
var toastT=null;
function toast(msg){
  var old=$('ald-stories-toast');if(old)old.remove();
  var t=document.createElement('div');t.id='ald-stories-toast';t.textContent=msg;
  t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(78px + env(safe-area-inset-bottom));z-index:1002;background:linear-gradient(135deg,#14213d,#1d3260);color:#fff;padding:11px 16px;border:1.5px solid #f2c14e;border-radius:16px;font:600 13.5px/1.4 system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.4);max-width:min(340px,92vw);text-align:center';
  document.body.appendChild(t);
  clearTimeout(toastT);toastT=setTimeout(function(){t.remove();},3200);
}

/* ---------- Featured: Story of the Day + On This Day ---------- */
function dayIndex(){var n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);}
function featureCard(el,label,it,note){
  el.textContent='';
  var l=document.createElement('div');l.className='flabel';l.textContent=label;
  var h=document.createElement('h2');h.textContent=it.title;
  var p=document.createElement('p');p.textContent=(note?note+' · ':'')+it.when+' · '+minutes(it)+' min read — '+it.summary;
  var b=document.createElement('button');b.type='button';b.className='more';b.textContent='Read story →';
  b.addEventListener('click',function(){openStory(it.slug);});
  el.append(l,h,p,b);
}
function renderFeatured(){
  if(!items.length)return;
  var di=dayIndex();
  featureCard($('story-of-day'),'⭐ Story of the Day',items[di%items.length]);
  var now=new Date(),md=(now.getMonth()+1)+'-'+now.getDate();
  var match=items.filter(function(it){return it.md===md;})[0];
  if(match)featureCard($('on-this-day'),'🕰️ On This Day in History',match);
  else{
    var hist=items.filter(function(it){return it.type==='history';});
    featureCard($('on-this-day'),'🕰️ Featured from History',hist[di%hist.length],'No dated event for today in our library yet');
  }
}

/* ---------- Filtering / sorting / cards ---------- */
function eraMatch(it){
  if(!state.era)return true;
  if(state.era==='tales')return it.type==='story';
  if(it.type!=='history')return false;
  var y=it.year;
  if(state.era==='ancient')return y<500;
  if(state.era==='middle')return y>=500&&y<=1499;
  if(state.era==='early')return y>=1500&&y<=1799;
  if(state.era==='1800s')return y>=1800&&y<=1899;
  if(state.era==='1900s')return y>=1900;
  return true;
}
function filtered(){
  var term=(q.value||'').trim().toLowerCase(),saved=savedSet();
  var list=items.filter(function(it){
    if(state.f==='story'&&it.type!=='story')return false;
    if(state.f==='history'&&it.type!=='history')return false;
    if(state.f==='saved'&&!saved.has(it.slug))return false;
    if(['Kindness','Courage & Heroes','Inventions & Discovery','Great Lives','World Events'].indexOf(state.f)>=0&&it.category!==state.f)return false;
    if(!eraMatch(it))return false;
    if(term&&(it.title+' '+it.summary+' '+it.when+' '+it.category).toLowerCase().indexOf(term)<0)return false;
    return true;
  });
  if(state.sort==='oldest')list.sort(function(a,b){return a.year-b.year;});
  else if(state.sort==='newest')list.sort(function(a,b){return b.year-a.year;});
  else if(state.sort==='az')list.sort(function(a,b){return a.title.localeCompare(b.title);});
  return list;
}
function card(it){
  var saved=savedSet().has(it.slug);
  var c=document.createElement('article');c.className='card'+(it.type==='history'?' history':'');
  var tag=document.createElement('span');tag.className='tag';
  tag.textContent=(it.type==='history'?'🏛️ World History':'📖 Story')+' · '+it.category;
  var when=document.createElement('div');when.className='when';when.textContent=it.when;
  var h=document.createElement('h2');h.textContent=it.title;
  var p=document.createElement('p');p.textContent=it.summary;
  var meta=document.createElement('div');meta.className='meta';meta.textContent='⏱ '+minutes(it)+' min read';
  var act=document.createElement('div');act.className='card-actions';
  var read=document.createElement('button');read.type='button';read.className='more';read.textContent='Read story →';
  read.addEventListener('click',function(){openStory(it.slug);});
  var sv=document.createElement('button');sv.type='button';sv.className='iconbtn'+(saved?' saved':'');
  sv.textContent=saved?'🔖 Saved':'🔖 Save';sv.setAttribute('aria-pressed',saved?'true':'false');
  sv.setAttribute('aria-label',(saved?'Remove from saved: ':'Save story: ')+it.title);
  sv.addEventListener('click',function(){toggleSave(it.slug);});
  var sh=document.createElement('button');sh.type='button';sh.className='iconbtn';sh.textContent='↗ Share';
  sh.setAttribute('aria-label','Share story: '+it.title);
  sh.addEventListener('click',function(){share(it);});
  act.append(read,sv,sh);
  c.append(tag,when,h,p,meta,act);
  return c;
}
function render(){
  currentList=filtered();
  grid.textContent='';
  var slice=currentList.slice(0,state.shown);
  slice.forEach(function(it){grid.appendChild(card(it));});
  if(!currentList.length){
    var e=document.createElement('div');e.className='empty';
    e.textContent=state.f==='saved'?'No saved stories yet. Tap 🔖 Save on any story and it will wait for you here.':'No stories found. Try another word.';
    grid.appendChild(e);
  }
  countEl.textContent=currentList.length?('Showing '+slice.length+' of '+currentList.length+' '+(currentList.length===1?'story':'stories')):'';
  loadBtn.hidden=currentList.length<=state.shown;
}
function resetShown(){state.shown=12;render();}
function toggleSave(slug){
  var s=savedSet();
  if(s.has(slug))s.delete(slug);else s.add(slug);
  setSaved(s);render();syncReaderSave();
}
loadBtn.addEventListener('click',function(){state.shown+=12;render();});
q.addEventListener('input',resetShown);
sortSel.addEventListener('change',function(){state.sort=sortSel.value;resetShown();});
document.querySelectorAll('.chip').forEach(function(ch){
  ch.addEventListener('click',function(){setFilter(ch.dataset.f);});
});
function setFilter(f){
  state.f=f;
  document.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x.dataset.f===f);});
  resetShown();
}
document.querySelectorAll('.era').forEach(function(b){
  b.addEventListener('click',function(){
    state.era=state.era===b.dataset.era?null:b.dataset.era;
    document.querySelectorAll('.era').forEach(function(x){x.classList.toggle('on',x.dataset.era===state.era);});
    resetShown();
    grid.scrollIntoView({behavior:'smooth',block:'start'});
  });
});

/* ---------- Top bar: search focus, saved, categories ---------- */
$('top-search').addEventListener('click',function(){q.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){q.focus();},350);});
$('top-saved').addEventListener('click',function(){setFilter('saved');grid.scrollIntoView({behavior:'smooth'});});
var catBtn=$('cat-btn'),catPanel=$('cat-panel');
catBtn.addEventListener('click',function(e){e.stopPropagation();catPanel.hidden=!catPanel.hidden;catBtn.setAttribute('aria-expanded',String(!catPanel.hidden));});
document.addEventListener('click',function(e){if(!catPanel.hidden&&!catPanel.contains(e.target)){catPanel.hidden=true;catBtn.setAttribute('aria-expanded','false');}});
catPanel.querySelectorAll('[data-cat]').forEach(function(b){
  b.addEventListener('click',function(){catPanel.hidden=true;setFilter(b.dataset.cat);grid.scrollIntoView({behavior:'smooth'});});
});

/* ---------- Reader ---------- */
var dlg=$('reader'),fontSize=17;
try{fontSize=Math.min(24,Math.max(14,parseInt(localStorage.getItem('ald-stories-font')||'17',10)||17));}catch(e){}
function applyFont(){dlg.style.setProperty('--rfs',fontSize+'px');try{localStorage.setItem('ald-stories-font',String(fontSize));}catch(e){}}
function stopSpeech(){try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}$('r-listen').textContent='🔊 Listen';}
function bySlug(slug){return items.filter(function(it){return it.slug===slug;})[0];}
function openStory(slug,push){
  var it=bySlug(slug);if(!it)return;
  currentSlug=slug;
  currentIdx=currentList.findIndex(function(x){return x.slug===slug;});
  if(currentIdx<0){currentList=items.slice();currentIdx=currentList.findIndex(function(x){return x.slug===slug;});}
  stopSpeech();
  $('r-when').textContent=(it.type==='history'?'🏛️ World History · ':'📖 Story · ')+it.category+' · '+it.when;
  $('r-title').textContent=it.title;
  $('r-meta').textContent='⏱ '+minutes(it)+' min read';
  var body=$('r-body');body.textContent='';
  it.body.split(/\n\n+/).forEach(function(par){var p=document.createElement('p');p.textContent=par;body.appendChild(p);});
  applyFont();syncReaderSave();
  $('r-prev').disabled=currentIdx<=0;
  $('r-next').disabled=currentIdx>=currentList.length-1;
  var rel=$('r-related');rel.textContent='';
  items.filter(function(x){return x.slug!==slug&&(x.category===it.category||x.type===it.type);})
    .slice(0,3).forEach(function(x){
      var b=document.createElement('button');b.type='button';
      var bb=document.createElement('b');bb.textContent=x.title;
      var sm=document.createElement('small');sm.textContent=x.when+' · '+x.category+' · '+minutes(x)+' min';
      b.append(bb,sm);
      b.addEventListener('click',function(){openStory(x.slug);dlg.scrollTop=0;});
      rel.appendChild(b);
    });
  if(push!==false){try{history.pushState({story:slug},'','/stories/?story='+encodeURIComponent(slug));}catch(e){}}
  if(!dlg.open&&dlg.showModal)dlg.showModal();
  dlg.scrollTop=0;
}
function syncReaderSave(){
  if(!currentSlug)return;
  var saved=savedSet().has(currentSlug);
  $('r-save').textContent=saved?'🔖 Saved':'🔖 Save';
}
function closeReader(){
  stopSpeech();
  if(dlg.open)dlg.close();
  currentSlug=null;
  try{if(new URLSearchParams(location.search).get('story'))history.pushState({},'','/stories/');}catch(e){}
}
$('r-close').addEventListener('click',closeReader);
dlg.addEventListener('cancel',function(){stopSpeech();currentSlug=null;try{history.pushState({},'','/stories/');}catch(e){}});
dlg.addEventListener('click',function(e){if(e.target===dlg)closeReader();});
$('r-prev').addEventListener('click',function(){if(currentIdx>0)openStory(currentList[currentIdx-1].slug);});
$('r-next').addEventListener('click',function(){if(currentIdx<currentList.length-1)openStory(currentList[currentIdx+1].slug);});
$('r-save').addEventListener('click',function(){if(currentSlug)toggleSave(currentSlug);});
$('r-share').addEventListener('click',function(){var it=bySlug(currentSlug);if(it)share(it);});
$('r-font-up').addEventListener('click',function(){fontSize=Math.min(24,fontSize+1);applyFont();});
$('r-font-down').addEventListener('click',function(){fontSize=Math.max(14,fontSize-1);applyFont();});
$('r-listen').addEventListener('click',function(){
  var it=bySlug(currentSlug);if(!it)return;
  if(!window.speechSynthesis){toast('Listening is not supported in this browser.');return;}
  if(speechSynthesis.speaking){stopSpeech();return;}
  var u=new SpeechSynthesisUtterance(it.title+'. '+it.body.replace(/\n+/g,' '));
  u.lang='en-US';u.rate=0.95;
  var v=speechSynthesis.getVoices().filter(function(x){return /^en/i.test(x.lang);})[0];
  if(v)u.voice=v;
  u.onend=stopSpeech;u.onerror=stopSpeech;
  $('r-listen').textContent='⏹ Stop';
  speechSynthesis.speak(u);
});
window.addEventListener('popstate',function(){
  var slug=new URLSearchParams(location.search).get('story');
  if(slug&&bySlug(slug))openStory(slug,false);
  else if(dlg.open){stopSpeech();dlg.close();currentSlug=null;}
});

/* ---------- News reader buttons, same as news website ---------- */
/* Brightness: shared key ald-theme-pref-v2, system -> dark -> light */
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
/* Globe panel (links to news language pages; Translate files untouched) */
(function(){
  var btn=$('ald-lang-btn'),panel=$('ald-lang-panel');if(!btn||!panel)return;
  var dimT=null;
  function scheduleDim(){clearTimeout(dimT);dimT=setTimeout(function(){if(panel.hidden)btn.classList.add('ald-lang-dim');},3500);}
  function wake(){btn.classList.remove('ald-lang-dim');scheduleDim();}
  function setOpen(open){panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));if(open)wake();}
  btn.addEventListener('click',function(e){e.stopPropagation();setOpen(panel.hidden);});
  $('ald-lang-close').addEventListener('click',function(e){e.stopPropagation();setOpen(false);btn.focus();});
  document.addEventListener('click',function(e){if(!panel.hidden&&!panel.contains(e.target)&&e.target!==btn)setOpen(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){setOpen(false);btn.focus();}});
  window.addEventListener('scroll',function(){if(btn.classList.contains('ald-lang-dim'))wake();},{passive:true});
  btn.addEventListener('focus',wake);scheduleDim();
})();
/* Bell: existing notification system, same backend as news */
(function(){
  var btn=$('ald-bell');if(!btn)return;
  var SB='https://rvbtvnmmztkggtbamxsh.supabase.co';
  var KEY='sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo';
  var VAPID='BPugidtzfQ1D2v-ShHPUs-fff1uPsgFlQq7rTQdRj5GattOyCmHMTd3zaWHXlKEGjz7HWBvt6aK2G0DAzRyz4pM';
  function b64u(s){var p='='.repeat((4-s.length%4)%4);var b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));var o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o;}
  function pageLang(){
    var c=document.cookie.match(/(?:^|; *)googtrans=\/en\/([^;]+)/);
    if(c)return decodeURIComponent(c[1]).toLowerCase();
    return (document.documentElement.lang||'en').toLowerCase();
  }
  var MSG={
    en:{off:'Notifications turned off.',on:'Notifications on — max 1 a day.',allow:'Please tap Allow to turn on notifications.',fail:'Could not turn on notifications.',unsupported:'Notifications are not supported in this browser. Please open in Chrome.'},
    bn:{off:'Notification বন্ধ হয়েছে।',on:'Notification অন হয়েছে — দিনে সর্বোচ্চ 1টা।',allow:'Allow না দিলে notification অন হবে না।',fail:'Notification অন হয়নি।',unsupported:'এই browser-এ notification চলবে না। Chrome দিয়ে খুলুন।'},
    ar:{off:'تم إيقاف الإشعارات.',on:'الإشعارات مفعلة — بحد أقصى 1 يوميًا.',allow:'اضغط سماح لتشغيل الإشعارات.',fail:'تعذر تشغيل الإشعارات.',unsupported:'الإشعارات غير مدعومة في هذا المتصفح.'},
    hi:{off:'सूचनाएँ बंद हो गईं।',on:'सूचनाएँ चालू हैं — दिन में अधिकतम 1।',allow:'सूचनाएँ चालू करने के लिए Allow दबाएँ।',fail:'सूचनाएँ चालू नहीं हुईं।',unsupported:'इस ब्राउज़र में सूचनाएँ समर्थित नहीं हैं।'},
    ur:{off:'اطلاعات بند ہو گئیں۔',on:'اطلاعات آن ہیں — دن میں زیادہ سے زیادہ 1۔',allow:'اطلاعات آن کرنے کے لیے Allow دبائیں۔',fail:'اطلاعات آن نہیں ہوئیں۔',unsupported:'اس براؤزر میں اطلاعات سپورٹ نہیں ہیں۔'}
  };
  function msg(k){var l=pageLang();var d=MSG[l]||MSG[l.split('-')[0]]||MSG.en;return d[k]||MSG.en[k];}
  function markOn(){btn.textContent='✓';btn.title='Notifications on — tap to turn off';}
  function markOff(){btn.textContent='🔔';btn.title='Get news notifications';}
  function regSW(){return navigator.serviceWorker.register('/sw.js').then(function(){return navigator.serviceWorker.ready;});}
  function save(sub){
    var j=sub.toJSON();
    return fetch(SB+'/rest/v1/rpc/ald_push_subscribe',{method:'POST',keepalive:true,
      headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},
      body:JSON.stringify({p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_lang:pageLang().slice(0,10),p_country:null})});
  }
  btn.addEventListener('click',function(){
    if(!('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window)){toast(msg('unsupported'));return;}
    regSW().then(function(reg){
      return reg.pushManager.getSubscription().then(function(cur){
        if(cur){
          var ep=cur.endpoint;
          return cur.unsubscribe().then(function(){
            fetch(SB+'/rest/v1/rpc/ald_push_unsubscribe',{method:'POST',keepalive:true,headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_endpoint:ep})}).catch(function(){});
            markOff();toast(msg('off'));
          });
        }
        var perm=Notification.permission==='granted'?Promise.resolve('granted'):Notification.requestPermission();
        return perm.then(function(p){
          if(p!=='granted'){toast(msg('allow'));return null;}
          return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});
        }).then(function(sub){
          if(!sub)return;
          return save(sub).then(function(r){if(r&&r.ok){markOn();toast(msg('on'));}else toast(msg('fail'));});
        });
      });
    }).catch(function(){toast(msg('fail'));});
  });
  if('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&Notification.permission==='granted'){
    regSW().then(function(reg){return reg.pushManager.getSubscription();})
      .then(function(sub){if(sub)markOn();}).catch(function(){});
  }
})();
/* Scroll button: one dim round button, same place/behaviour as news */
(function(){
  var b=document.createElement('button');b.type='button';b.className='ald-scroll-fab notranslate';b.setAttribute('translate','no');
  document.body.appendChild(b);
  var idle=null,scrollT=null;
  function maxY(){return Math.max(1,document.documentElement.scrollHeight-window.innerHeight);}
  function upd(){var down=((window.scrollY||0)/maxY())<0.5;b.textContent=down?'↓':'↑';b.title=down?'Go to bottom':'Back to top';b.setAttribute('aria-label',b.title);b.dataset.dir=down?'down':'up';}
  function dim(){clearTimeout(idle);idle=setTimeout(function(){b.classList.remove('ald-scroll-bright');},2500);}
  upd();dim();
  window.addEventListener('scroll',function(){upd();b.classList.add('ald-scroll-active');clearTimeout(scrollT);scrollT=setTimeout(function(){b.classList.remove('ald-scroll-active');upd();},900);},{passive:true});
  window.addEventListener('resize',upd);
  b.addEventListener('mouseenter',function(){b.classList.add('ald-scroll-bright');dim();});
  b.addEventListener('focus',function(){b.classList.add('ald-scroll-bright');dim();});
  b.addEventListener('click',function(){
    b.classList.add('ald-scroll-bright');dim();
    var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(dlg.open){dlg.scrollTo({top:b.dataset.dir==='down'?dlg.scrollHeight:0,behavior:reduced?'auto':'smooth'});}
    else if(b.dataset.dir==='down'){window.scrollTo({top:document.documentElement.scrollHeight,behavior:reduced?'auto':'smooth'});}
    else{window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});}
    setTimeout(upd,800);
  });
})();
/* Install side button, same place/style as news; hides once installed */
(function(){
  var deferred=null;
  var b=document.createElement('button');b.type='button';b.id='ald-install-btn';b.textContent='⬇';
  b.setAttribute('aria-label','Install app');b.title='Install app';b.className='ald-install-hide';
  document.body.appendChild(b);
  function installed(){
    return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  }
  if(installed())return;
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();deferred=e;b.classList.remove('ald-install-hide');
  });
  window.addEventListener('appinstalled',function(){b.classList.add('ald-install-hide');deferred=null;});
  b.addEventListener('click',function(){
    if(!deferred)return;
    deferred.prompt();
    deferred.userChoice.then(function(){deferred=null;b.classList.add('ald-install-hide');}).catch(function(){});
  });
})();

renderFeatured();
render();
var startSlug=new URLSearchParams(location.search).get('story');
if(startSlug&&bySlug(startSlug))openStory(startSlug,false);
})();
