/* Stories language module — completely separate. Do not change in other
   updates; change only when Tanvir specifically says language.
   Standing rule (Tanvir): this module, the 🌐 button and the stored
   language data (ald-stories-lang) must not change in any other website
   update, even if everything else changes. All Stories language code and
   data live ONLY in this file + ald-stories-translate.css. Other Stories
   files may only include this module and emit the render hook.
   Language changes happen INSIDE /stories/ — never navigate to the
   newspaper or its language pages. Newspaper Translate files untouched. */
(function(){
"use strict";
var LANGS=[
  {code:'en',label:'English'},
  {code:'bn',label:'বাংলা'},
  {code:'ar',label:'العربية'},
  {code:'hi',label:'हिन्दी'},
  {code:'ur',label:'اردو'},
  {code:'es',label:'Español'},
  {code:'fr',label:'Français'},
  {code:'de',label:'Deutsch'},
  {code:'pt',label:'Português'},
  {code:'ru',label:'Русский'},
  {code:'ja',label:'日本語'},
  {code:'ko',label:'한국어'},
  {code:'tr',label:'Türkçe'},
  {code:'id',label:'Bahasa Indonesia'},
  {code:'zh-CN',label:'中文'}
];
var KEY='ald-stories-lang';
var RTL={ar:1,ur:1};
function saved(){
  try{
    var v=localStorage.getItem(KEY);
    for(var i=0;i<LANGS.length;i++)if(LANGS[i].code===v)return v;
  }catch(e){}
  return 'en';
}
function save(code){try{localStorage.setItem(KEY,code);}catch(e){}}
var current=saved();

/* Google Translate sets a root googtrans cookie. Capture whatever was
   there before this module runs so the newspaper's own language state can
   be put back exactly; the Stories choice itself is kept in the separate
   ald-stories-lang key plus a /stories/-scoped cookie. */
function cookieVal(){
  var m=document.cookie.match(/(?:^|; *)googtrans=([^;]+)/);
  return m?decodeURIComponent(m[1]):null;
}
var initialCookie=cookieVal();
function setCookie(value,path){
  document.cookie='googtrans='+encodeURIComponent(value)+';path='+path+';max-age=31536000';
}
function expireCookie(path){
  document.cookie='googtrans=;path='+path+';expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie='googtrans=;path='+path+';domain='+location.hostname+';expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie='googtrans=;path='+path+';domain=.'+location.hostname+';expires=Thu, 01 Jan 1970 00:00:00 GMT';
}
function scopeCookies(code){
  /* Stories-scoped cookie carries the Stories language; root cookie is
     restored to its pre-Stories value so the newspaper is unchanged. */
  setCookie('/en/'+code,'/stories/');
  if(initialCookie)setCookie(initialCookie,'/');
  else expireCookie('/');
}
function clearStoriesCookie(){
  expireCookie('/stories/');
  expireCookie('/stories');
  if(initialCookie)setCookie(initialCookie,'/');
  else expireCookie('/');
}

/* ---------- 🌐 button + panel (built here, nowhere else) ---------- */
var wrap=document.getElementById('ald-lang-wrap');
if(!wrap)return;
var btn=document.createElement('button');
btn.type='button';btn.className='ald-lang-btn notranslate';btn.id='ald-lang-btn';
btn.setAttribute('translate','no');
btn.setAttribute('aria-label','Choose your language');
btn.setAttribute('aria-haspopup','true');
btn.setAttribute('aria-expanded','false');
btn.textContent='🌐';
var panel=document.createElement('div');
panel.className='ald-lang-panel notranslate';panel.id='ald-lang-panel';
panel.setAttribute('translate','no');
panel.setAttribute('role','menu');
panel.setAttribute('aria-label','Choose your language');
panel.hidden=true;
var head=document.createElement('div');head.className='ald-lang-head';
var headIcon=document.createElement('span');headIcon.setAttribute('aria-hidden','true');headIcon.textContent='🌐';
var closeBtn=document.createElement('button');
closeBtn.type='button';closeBtn.className='ald-lang-close';closeBtn.id='ald-lang-close';
closeBtn.setAttribute('aria-label','Close');closeBtn.textContent='✕';
head.append(headIcon,closeBtn);
panel.appendChild(head);
var status=document.createElement('div');
status.className='ald-lang-status';status.hidden=true;
panel.appendChild(status);
var itemBtns={};
LANGS.forEach(function(l){
  var b=document.createElement('button');
  b.type='button';b.className='ald-lang-item';b.setAttribute('role','menuitemradio');
  b.setAttribute('lang',l.code);b.dataset.code=l.code;
  var name=document.createElement('span');name.textContent=l.label;
  var tick=document.createElement('span');tick.className='ald-lang-tick';tick.setAttribute('aria-hidden','true');
  b.append(name,tick);
  b.addEventListener('click',function(){selectLang(l.code);});
  itemBtns[l.code]=b;
  panel.appendChild(b);
});
wrap.insertBefore(btn,wrap.firstChild);
wrap.insertBefore(panel,btn.nextSibling);

function markActive(){
  LANGS.forEach(function(l){
    var on=l.code===current;
    itemBtns[l.code].classList.toggle('on',on);
    itemBtns[l.code].setAttribute('aria-checked',on?'true':'false');
    itemBtns[l.code].querySelector('.ald-lang-tick').textContent=on?'✓':'';
  });
}
function setStatus(text){
  status.textContent=text||'';
  status.hidden=!text;
}

/* Panel open/close + dim, same behaviour as the news 🌐 button */
var dimT=null;
function scheduleDim(){clearTimeout(dimT);dimT=setTimeout(function(){if(panel.hidden)btn.classList.add('ald-lang-dim');},3500);}
function wake(){btn.classList.remove('ald-lang-dim');scheduleDim();}
function setOpen(open){
  panel.hidden=!open;
  btn.setAttribute('aria-expanded',String(open));
  if(open){wake();markActive();preload();}
}
btn.addEventListener('click',function(e){e.stopPropagation();setOpen(panel.hidden);});
closeBtn.addEventListener('click',function(e){e.stopPropagation();setOpen(false);btn.focus();});
document.addEventListener('click',function(e){
  if(!panel.hidden&&!panel.contains(e.target)&&e.target!==btn)setOpen(false);
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&!panel.hidden){setOpen(false);btn.focus();}
});
window.addEventListener('scroll',function(){if(btn.classList.contains('ald-lang-dim'))wake();},{passive:true});
btn.addEventListener('focus',wake);
scheduleDim();

/* ---------- Google Translate element (lazy, Stories-only) ---------- */
var gtState='idle'; /* idle | loading | ready | failed */
var gtWaiters=[];
var gtRetries=0;
function gtSelect(){
  return document.querySelector('#ald-stories-gt select.goog-te-combo');
}
function ensureGT(){
  return new Promise(function(resolve,reject){
    if(gtState==='ready'&&gtSelect()){resolve();return;}
    gtWaiters.push({resolve:resolve,reject:reject});
    if(gtState==='loading')return;
    gtState='loading';
    loadGTScript();
  });
}
function gtReady(){
  gtState='ready';
  var w=gtWaiters;gtWaiters=[];
  w.forEach(function(x){x.resolve();});
}
function gtFailed(){
  gtState='failed';
  var w=gtWaiters;gtWaiters=[];
  w.forEach(function(x){x.reject(new Error('gt-load-failed'));});
  setStatus('Language service could not load. Check your connection and tap your language again.');
}
window.aldStoriesTranslateInit=function(){
  try{
    new google.translate.TranslateElement({
      pageLanguage:'en',
      includedLanguages:LANGS.map(function(l){return l.code;}).join(','),
      autoDisplay:false
    },'ald-stories-gt');
  }catch(e){gtFailed();return;}
  var tries=0;
  (function poll(){
    var sel=gtSelect();
    if(sel&&sel.options&&sel.options.length>1){gtReady();return;}
    if(++tries>100){gtFailed();return;}
    setTimeout(poll,100);
  })();
};
function loadGTScript(){
  if(!document.getElementById('ald-stories-gt')){
    var holder=document.createElement('div');
    holder.id='ald-stories-gt';
    holder.className='notranslate';
    holder.setAttribute('translate','no');
    holder.setAttribute('aria-hidden','true');
    document.body.appendChild(holder);
  }
  var s=document.createElement('script');
  s.src='https://translate.google.com/translate_a/element.js?cb=aldStoriesTranslateInit'+
        (gtRetries?'&retry='+gtRetries:'');
  s.async=true;
  s.onerror=function(){
    s.remove();
    if(gtRetries<1){gtRetries++;loadGTScript();} /* one automatic retry */
    else gtFailed();
  };
  document.head.appendChild(s);
  /* Script may load but never initialise (blocked): fail soft. */
  setTimeout(function(){
    if(gtState==='loading'&&!gtSelect()){
      if(gtRetries<1){gtRetries++;loadGTScript();}
      else gtFailed();
    }
  },12000);
}
function preload(){
  /* Deliberately do NOT load Google Translate just because the panel
     opened: with a newspaper googtrans cookie present it could
     auto-translate Stories before the visitor chooses. The service
     loads on the first non-English selection (or on return visits with
     a saved Stories language). English visitors load nothing. */
  if(current!=='en')ensureGT().catch(function(){});
}

function applyToGT(code){
  var sel=gtSelect();
  if(!sel)return false;
  sel.value=code;
  sel.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
}
function applyDir(code){
  document.documentElement.dir=RTL[code]?'rtl':'ltr';
  document.documentElement.lang=code;
}
var scopeTimers=[];
function scheduleScope(code){
  scopeTimers.forEach(clearTimeout);scopeTimers=[];
  [1200,3500].forEach(function(ms){
    scopeTimers.push(setTimeout(function(){
      if(current===code)scopeCookies(code);
    },ms));
  });
}

function selectLang(code){
  current=code;
  save(code);
  markActive();
  applyDir(code);
  setOpen(false);
  if(code==='en'){restoreEnglish();return;}
  setStatus('');
  setCookie('/en/'+code,'/stories/');
  ensureGT().then(function(){
    applyToGT(code);
    scheduleScope(code);
  }).catch(function(){
    setOpen(true);
    setStatus('Language service could not load. Check your connection and tap your language again.');
  });
}

function restoreEnglish(){
  clearStoriesCookie();
  var sel=gtSelect();
  var translated=/translated-(ltr|rtl)/.test(document.documentElement.className);
  if(sel&&translated){
    /* Try in-place restore first; reload /stories/ itself only if the
       page is still translated. The reload keeps ?story= and, because
       the saved choice is English, the GT script is not loaded again,
       so the page comes back in original English. */
    sel.value='';
    sel.dispatchEvent(new Event('change',{bubbles:true}));
    setTimeout(function(){
      if(/translated-(ltr|rtl)/.test(document.documentElement.className)){
        location.reload();
      }
    },900);
  }
}

/* Dynamic content: stories.js emits this hook after every render
   (cards, featured, reader, count, empty states). Re-apply the chosen
   language so newly rendered text translates too. Debounced and
   rate-limited so Google Translate's own DOM changes cannot loop it. */
var reapplyT=null,lastReapply=0;
document.addEventListener('ald-stories-rendered',function(){
  if(current==='en'||gtState!=='ready')return;
  clearTimeout(reapplyT);
  reapplyT=setTimeout(function(){
    var now=Date.now();
    if(now-lastReapply<1200)return;
    lastReapply=now;
    applyToGT(current);
    scheduleScope(current);
  },300);
});

/* Return visit: re-apply the remembered Stories language in place.
   First visit (or English saved) loads no translate script at all and
   stays in original English, whatever the newspaper language is. */
markActive();
if(current!=='en'){
  applyDir(current);
  setCookie('/en/'+current,'/stories/');
  ensureGT().then(function(){
    applyToGT(current);
    scheduleScope(current);
  }).catch(function(){});
}
})();
