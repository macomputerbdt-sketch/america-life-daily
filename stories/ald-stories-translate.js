/* Stories language module — completely separate. Do not change in other
   updates; change only when Tanvir specifically says language.
   Standing rule (Tanvir): this module, the 🌐 button and the stored
   language data (ald-stories-lang) must not change in any other website
   update, even if everything else changes. All Stories language code and
   data live ONLY in this file + ald-stories-translate.css. Other Stories
   files may only include this module and emit the render hook.
   Language changes happen INSIDE /stories/ — never navigate to the
   newspaper or its language pages. Newspaper Translate files untouched.
   Stories Version 7 (Tanvir's specific language order): ALL Google
   Translate languages, searchable panel, country auto-language from
   the browser locale when no manual choice exists; manual choice
   always wins. Frozen again after Version 7. */
(function(){
"use strict";
var LANGS=[
  ['en','English'],
  ['bn','Bengali'],
  ['ar','Arabic'],
  ['hi','Hindi'],
  ['ur','Urdu'],
  ['es','Spanish'],
  ['fr','French'],
  ['de','German'],
  ['ru','Russian'],
  ['ja','Japanese'],
  ['ko','Korean'],
  ['tr','Turkish'],
  ['id','Indonesian'],
  ['zh-CN','Chinese (Simplified)'],
  ['zh-TW','Chinese (Traditional)'],
  ['ab','Abkhaz'],
  ['ace','Acehnese'],
  ['ach','Acholi'],
  ['af','Afrikaans'],
  ['sq','Albanian'],
  ['alz','Alur'],
  ['am','Amharic'],
  ['hy','Armenian'],
  ['as','Assamese'],
  ['awa','Awadhi'],
  ['ay','Aymara'],
  ['az','Azerbaijani'],
  ['ban','Balinese'],
  ['bm','Bambara'],
  ['ba','Bashkir'],
  ['eu','Basque'],
  ['btx','Batak Karo'],
  ['bts','Batak Simalungun'],
  ['bbc','Batak Toba'],
  ['be','Belarusian'],
  ['bem','Bemba'],
  ['bew','Betawi'],
  ['bho','Bhojpuri'],
  ['bik','Bikol'],
  ['bs','Bosnian'],
  ['br','Breton'],
  ['bg','Bulgarian'],
  ['bua','Buryat'],
  ['yue','Cantonese'],
  ['ca','Catalan'],
  ['ceb','Cebuano'],
  ['ny','Chichewa'],
  ['cv','Chuvash'],
  ['co','Corsican'],
  ['crh','Crimean Tatar'],
  ['hr','Croatian'],
  ['cs','Czech'],
  ['da','Danish'],
  ['din','Dinka'],
  ['dv','Divehi'],
  ['doi','Dogri'],
  ['dov','Dombe'],
  ['nl','Dutch'],
  ['dz','Dzongkha'],
  ['eo','Esperanto'],
  ['et','Estonian'],
  ['ee','Ewe'],
  ['fj','Fijian'],
  ['tl','Filipino'],
  ['fi','Finnish'],
  ['fy','Frisian'],
  ['ff','Fulfulde'],
  ['gaa','Ga'],
  ['gl','Galician'],
  ['ka','Georgian'],
  ['el','Greek'],
  ['gn','Guarani'],
  ['gu','Gujarati'],
  ['ht','Haitian Creole'],
  ['cnh','Hakha Chin'],
  ['ha','Hausa'],
  ['haw','Hawaiian'],
  ['iw','Hebrew'],
  ['hil','Hiligaynon'],
  ['hmn','Hmong'],
  ['hu','Hungarian'],
  ['hrx','Hunsrik'],
  ['is','Icelandic'],
  ['ig','Igbo'],
  ['ilo','Iloko'],
  ['ga','Irish'],
  ['it','Italian'],
  ['jw','Javanese'],
  ['kn','Kannada'],
  ['pam','Kapampangan'],
  ['kk','Kazakh'],
  ['km','Khmer'],
  ['cgg','Kiga'],
  ['rw','Kinyarwanda'],
  ['ktu','Kituba'],
  ['gom','Konkani'],
  ['kri','Krio'],
  ['ku','Kurdish (Kurmanji)'],
  ['ckb','Kurdish (Sorani)'],
  ['ky','Kyrgyz'],
  ['lo','Lao'],
  ['ltg','Latgalian'],
  ['la','Latin'],
  ['lv','Latvian'],
  ['lij','Ligurian'],
  ['li','Limburgan'],
  ['ln','Lingala'],
  ['lt','Lithuanian'],
  ['lmo','Lombard'],
  ['luo','Luo'],
  ['lb','Luxembourgish'],
  ['mk','Macedonian'],
  ['mai','Maithili'],
  ['mak','Makassar'],
  ['mg','Malagasy'],
  ['ms','Malay'],
  ['ml','Malayalam'],
  ['mt','Maltese'],
  ['mi','Maori'],
  ['mr','Marathi'],
  ['chm','Meadow Mari'],
  ['mni-Mtei','Meiteilon (Manipuri)'],
  ['min','Minang'],
  ['lus','Mizo'],
  ['mn','Mongolian'],
  ['my','Myanmar (Burmese)'],
  ['nr','Ndebele (South)'],
  ['new','Nepalbhasa (Newari)'],
  ['ne','Nepali'],
  ['nso','Northern Sotho (Sepedi)'],
  ['no','Norwegian'],
  ['nus','Nuer'],
  ['oc','Occitan'],
  ['or','Odia (Oriya)'],
  ['om','Oromo'],
  ['pag','Pangasinan'],
  ['pap','Papiamento'],
  ['ps','Pashto'],
  ['fa','Persian'],
  ['pl','Polish'],
  ['pt','Portuguese'],
  ['pa','Punjabi'],
  ['qu','Quechua'],
  ['rom','Romani'],
  ['ro','Romanian'],
  ['rn','Rundi'],
  ['sm','Samoan'],
  ['sg','Sango'],
  ['sa','Sanskrit'],
  ['gd','Scots Gaelic'],
  ['sr','Serbian'],
  ['st','Sesotho'],
  ['crs','Seychellois Creole'],
  ['shn','Shan'],
  ['sn','Shona'],
  ['scn','Sicilian'],
  ['szl','Silesian'],
  ['sd','Sindhi'],
  ['si','Sinhala'],
  ['sk','Slovak'],
  ['sl','Slovenian'],
  ['so','Somali'],
  ['su','Sundanese'],
  ['sw','Swahili'],
  ['ss','Swati'],
  ['sv','Swedish'],
  ['tg','Tajik'],
  ['ta','Tamil'],
  ['tt','Tatar'],
  ['te','Telugu'],
  ['tet','Tetum'],
  ['th','Thai'],
  ['ti','Tigrinya'],
  ['ts','Tsonga'],
  ['tn','Tswana'],
  ['tk','Turkmen'],
  ['ak','Twi (Akan)'],
  ['uk','Ukrainian'],
  ['ug','Uyghur'],
  ['uz','Uzbek'],
  ['vi','Vietnamese'],
  ['cy','Welsh'],
  ['xh','Xhosa'],
  ['yi','Yiddish'],
  ['yo','Yoruba'],
  ['yua','Yucatec Maya'],
  ['zu','Zulu']
];
var POPULAR=15; /* first entries: popular languages */
var KEY='ald-stories-lang';        /* manual / URL-preset choice only */
var AUTO_KEY='ald-stories-auto-lang'; /* auto result, kept separate */
var RTL={ar:1,ur:1,fa:1,ps:1,sd:1,ug:1,iw:1,yi:1,dv:1,ckb:1};
function validCode(v){
  if(!v)return null;
  var low=String(v).toLowerCase();
  for(var i=0;i<LANGS.length;i++)if(LANGS[i][0].toLowerCase()===low)return LANGS[i][0];
  return null;
}
function langName(code){
  for(var i=0;i<LANGS.length;i++)if(LANGS[i][0]===code)return LANGS[i][1];
  return code;
}
function nativeName(code){
  try{
    var dn=new Intl.DisplayNames([code],{type:'language'});
    var n=dn.of(code);
    if(n&&n.toLowerCase()!==code.toLowerCase())return n;
  }catch(e){}
  return langName(code);
}
/* Country auto-language (Version 6): the browser locale carries the
   country (ar-SA Saudi, bn-BD Bangladesh, hi-IN India, ur-PK Pakistan,
   en-US USA). No IP lookup, no tracking service. First supported
   browser language wins; unsupported falls back to English. */
function mapLocale(loc){
  if(!loc)return null;
  var parts=String(loc).replace(/_/g,'-').split('-');
  var p=parts[0].toLowerCase();
  var rest=parts.slice(1).join('-').toLowerCase();
  if(p==='zh'){
    return /(^|-)tw($|-)|(^|-)hk($|-)|(^|-)mo($|-)|hant/.test(rest)?'zh-TW':'zh-CN';
  }
  if(p==='he')return 'iw';        /* Google Translate code for Hebrew */
  if(p==='in')return 'id';        /* old ISO code for Indonesian */
  if(p==='fil')return 'tl';       /* Google Translate code for Filipino */
  if(p==='jv')return 'jw';        /* Google Translate code for Javanese */
  if(p==='nb'||p==='nn')return 'no';
  if(p==='mni')return 'mni-Mtei';
  if(p==='sh')return 'sr';
  return validCode(p);
}
function detectAuto(locales){
  if(locales)for(var i=0;i<locales.length;i++){
    var m=mapLocale(locales[i]);
    if(m)return m;
  }
  return 'en';
}
/* Manual choice ALWAYS wins (manual English = English, no auto).
   Auto is rechecked after ~1 hour, or sooner if the browser locale
   changed since it was stored. Auto never writes the manual key. */
function resolveLang(manual,locales,autoStored,now){
  if(manual)return {code:manual,source:'manual'};
  var locKey=(locales||[]).join(',');
  if(autoStored&&validCode(autoStored.code)&&autoStored.locale===locKey&&
     typeof autoStored.ts==='number'&&now-autoStored.ts<3600000){
    return {code:autoStored.code,source:'auto',cached:true};
  }
  return {code:detectAuto(locales),source:'auto'};
}
if(typeof document==='undefined'){ /* node unit-test export */
  if(typeof module!=='undefined'&&module.exports){
    module.exports={mapLocale:mapLocale,detectAuto:detectAuto,resolveLang:resolveLang,LANGS:LANGS,RTL:RTL,validCode:validCode};
  }
  return;
}
function manualSaved(){
  try{return validCode(localStorage.getItem(KEY));}catch(e){return null;}
}
function save(code){try{localStorage.setItem(KEY,code);}catch(e){}}
function readAuto(){
  try{return JSON.parse(localStorage.getItem(AUTO_KEY)||'null');}catch(e){return null;}
}
function storeAuto(code,locales){
  try{
    localStorage.setItem(AUTO_KEY,JSON.stringify(
      {code:code,ts:Date.now(),locale:(locales||[]).join(',')}));
  }catch(e){}
}
function browserLocales(){
  try{
    return (navigator.languages&&navigator.languages.length)?
      navigator.languages.slice():[navigator.language];
  }catch(e){return [];}
}
var resolved=resolveLang(manualSaved(),browserLocales(),readAuto(),Date.now());
var current=resolved.code;
var source=resolved.source; /* 'manual' | 'auto' */
if(source==='auto'&&!resolved.cached)storeAuto(current,browserLocales());

/* ---------- LANGUAGE URL LOCK (9.91.69, Tanvir language order) ----------
   Like newspaper: language short code in link — Bangla /stories/bn/,
   Arabic /stories/ar/, Hindi /stories/hi/, every language its code,
   English main /stories/ (no code). Manual select changes URL, country
   auto opens that language link, ?story= preserved, choice synced to
   newspaper keys. Only language unlock; relocked after. */
function segFor(code){return code==='en'?'':String(code).toLowerCase();}
function urlSeg(){
  var m=location.pathname.match(/^\/stories\/([a-z]{2,3}(?:-[a-z]{2,4})?)\/?$/i);
  return m?m[1].toLowerCase():null; /* null = not home/language index */
}
function isLangIndex(){return location.pathname==='/stories/'||location.pathname==='/stories'||urlSeg()!==null;}
function langUrl(code){
  var seg=segFor(code),base='/stories/'+(seg?seg+'/':'');
  var q=location.search||'';
  var story=location.pathname.match(/^\/stories\/([a-z0-9-]+)\.html$/i);
  if(story&&!/^(contact|privacy|support|review|submit)$/i.test(story[1])&&q.indexOf('story=')<0)
    q='?story='+encodeURIComponent(story[1]);
  return base+q+(location.hash||'');
}
function publishSync(code){ /* sync newspaper choice at once */
  try{
    localStorage.setItem('ald-lang-sync',code);
    localStorage.setItem('ald-lang-sync-ts',String(Date.now()));
    localStorage.setItem('ald-lang',code);
    localStorage.setItem('ald-lang-manual-v4','1');
    localStorage.setItem('ald-lang-manual','1');
    localStorage.setItem('ald-lang-sync-seen-news',code);
  }catch(e){}
}
/* Auto country / saved manual / newspaper-synced choice opens its
   language link (English = main). Replace, so Back is not trapped. */
if(isLangIndex()&&(urlSeg()||'')!==segFor(current)){
  location.replace(langUrl(current));
  return;
}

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
var autoNote=document.createElement('div');
autoNote.className='ald-lang-auto';autoNote.hidden=true;
panel.appendChild(autoNote);
var status=document.createElement('div');
status.className='ald-lang-status';status.hidden=true;
panel.appendChild(status);
var search=document.createElement('input');
search.type='search';search.className='ald-lang-search';search.id='ald-lang-search';
search.placeholder='🔍 Search language…';
search.setAttribute('aria-label','Search language');
panel.appendChild(search);
var list=document.createElement('div');
list.className='ald-lang-list';list.id='ald-lang-list';
panel.appendChild(list);
var itemBtns={};
var headPopular=document.createElement('div');
headPopular.className='ald-lang-group';headPopular.textContent='Popular';
list.appendChild(headPopular);
var headAll=document.createElement('div');
headAll.className='ald-lang-group';headAll.textContent='All languages';
LANGS.forEach(function(l,idx){
  if(idx===POPULAR)list.appendChild(headAll);
  var code=l[0],english=l[1],native=nativeName(code);
  var b=document.createElement('button');
  b.type='button';b.className='ald-lang-item';b.setAttribute('role','menuitemradio');
  b.setAttribute('lang',code);b.dataset.code=code;
  b.title=english;b.setAttribute('aria-label',english);
  b.dataset.search=(native+' '+english+' '+code).toLowerCase();
  var name=document.createElement('span');
  name.textContent=native===english?english:native+' · '+english;
  var tick=document.createElement('span');tick.className='ald-lang-tick';tick.setAttribute('aria-hidden','true');
  b.append(name,tick);
  b.addEventListener('click',function(){selectLang(code);});
  itemBtns[code]=b;
  list.appendChild(b);
});
search.addEventListener('input',function(){
  var q=search.value.trim().toLowerCase();
  var shownPopular=0,shownAll=0;
  LANGS.forEach(function(l,idx){
    var b=itemBtns[l[0]];
    var show=!q||b.dataset.search.indexOf(q)>-1;
    b.hidden=!show;
    if(show){if(idx<POPULAR)shownPopular++;else shownAll++;}
  });
  headPopular.hidden=!shownPopular;
  headAll.hidden=!shownAll;
});
wrap.insertBefore(btn,wrap.firstChild);
wrap.insertBefore(panel,btn.nextSibling);

function markActive(){
  if(source==='auto'){
    var label=nativeName(current);
    autoNote.textContent='🌍 Auto: '+label+' — tap a language to change';
    autoNote.hidden=false;
  }else{
    autoNote.hidden=true;
  }
  LANGS.forEach(function(l){
    var on=l[0]===current;
    itemBtns[l[0]].classList.toggle('on',on);
    itemBtns[l[0]].setAttribute('aria-checked',on?'true':'false');
    itemBtns[l[0]].querySelector('.ald-lang-tick').textContent=on?'✓':'';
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
/* 9.91.78 DRAGGABLE 🌐 LOCK (Tanvir: Google button free, drag anywhere):
   drag the globe to any place on screen, position remembered on this
   device (ald-stories-lang-btn-pos); tap still opens language panel;
   double-tap resets to top-right default; panel flips inside screen.
   Only translate button unlock, relocked. */
(function(){
  var KEY='ald-stories-lang-btn-pos';
  function clampPos(x,y,w){var bw=w.offsetWidth||34,bh=w.offsetHeight||34;
    return [Math.max(2,Math.min(x,window.innerWidth-bw-2)),
            Math.max(2,Math.min(y,window.innerHeight-bh-2))];}
  function place(w,x,y){var p=clampPos(x,y,w);
    w.classList.add('ald-lang-free');
    w.style.setProperty('left',p[0]+'px','important');
    w.style.setProperty('top',p[1]+'px','important');
    w.classList.toggle('ald-lang-flip',p[0]<340);
    w.classList.toggle('ald-lang-up',p[1]>window.innerHeight*0.55);
    return p;}
  function saved(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');
    return (v&&isFinite(v.x)&&isFinite(v.y))?v:null;}catch(e){return null;}}
  function makeDraggable(w,b){
    if(!w||!b||b.dataset.aldDrag)return;b.dataset.aldDrag='1';
    b.title='Language — drag to move, double-tap to reset';
    var sv=saved();if(sv)place(w,sv.x,sv.y);
    var sx=0,sy=0,ox=0,oy=0,dragging=false,moved=false,pid=null;
    b.addEventListener('pointerdown',function(e){
      if(e.button!==undefined&&e.button>0)return;
      var r=w.getBoundingClientRect();
      sx=e.clientX;sy=e.clientY;ox=r.left;oy=r.top;
      dragging=true;moved=false;pid=e.pointerId;
      try{b.setPointerCapture(pid);}catch(err){}
    });
    b.addEventListener('pointermove',function(e){
      if(!dragging||e.pointerId!==pid)return;
      var dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved&&Math.abs(dx)<7&&Math.abs(dy)<7)return;
      moved=true;wake();
      place(w,ox+dx,oy+dy);
      e.preventDefault();
    });
    function end(e){
      if(!dragging||e.pointerId!==pid)return;
      dragging=false;
      if(!moved){
        var now=Date.now();
        if(b.dataset.aldLastTap&&now-(+b.dataset.aldLastTap)<350){
          delete b.dataset.aldLastTap;
          try{localStorage.removeItem(KEY);}catch(err){}
          document.querySelectorAll('.ald-lang-free').forEach(function(w2){
            w2.classList.remove('ald-lang-free','ald-lang-flip','ald-lang-up');
            w2.style.removeProperty('left');w2.style.removeProperty('top');});
          b.dataset.aldDragged='1';
          setTimeout(function(){delete b.dataset.aldDragged;},350);
        }else b.dataset.aldLastTap=String(now);
      }
      if(moved){
        var r=w.getBoundingClientRect();
        try{localStorage.setItem(KEY,JSON.stringify({x:Math.round(r.left),y:Math.round(r.top)}));}catch(err){}
        b.dataset.aldDragged='1';
        setTimeout(function(){delete b.dataset.aldDragged;},350);
      }
    }
    b.addEventListener('pointerup',end);
    b.addEventListener('pointercancel',end);
    b.addEventListener('click',function(e){
      if(b.dataset.aldDragged){e.stopPropagation();e.preventDefault();}
    },true);
    b.addEventListener('dblclick',function(e){
      e.stopPropagation();e.preventDefault();
      try{localStorage.removeItem(KEY);}catch(err){}
      document.querySelectorAll('.ald-lang-free').forEach(function(w2){
        w2.classList.remove('ald-lang-free','ald-lang-flip','ald-lang-up');
        w2.style.removeProperty('left');w2.style.removeProperty('top');});
    });
  }
  makeDraggable(wrap,btn);
  var rw=document.getElementById('ald-lang-wrap-r');
  if(rw)makeDraggable(rw,document.getElementById('ald-lang-btn-r'));
  window.addEventListener('resize',function(){
    document.querySelectorAll('.ald-lang-free').forEach(function(w){
      var r=w.getBoundingClientRect();place(w,r.left,r.top);});});
})();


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
      includedLanguages:LANGS.map(function(l){return l[0];}).join(','),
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
  fastPreconnect();
  if(current!=='en')ensureGT().catch(function(){});
}

function applyToGT(code){
  var sel=gtSelect();
  if(!sel)return false;
  var has=false;
  for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===code)has=true;
  if(!has)return false;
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
  source='manual'; /* manual choice permanently stops auto */
  save(code);
  publishSync(code);
  /* Manual select changes URL to that language link (?story= kept);
     other pages (contact/admin) translate in place, no fake URL. */
  var storyPage=/^\/stories\/[a-z0-9-]+\.html$/i.test(location.pathname)&&
    !/^\/stories\/(contact|privacy|support|review|submit)\.html$/i.test(location.pathname);
  if((isLangIndex()||storyPage)&&(urlSeg()||'')!==segFor(code)){
    location.assign(langUrl(code));
    return;
  }
  try{localStorage.removeItem(AUTO_KEY);}catch(e){}
  markActive();
  applyDir(code);
  setOpen(false);
  if(code==='en'){restoreEnglish();return;}
  setStatus('');
  setCookie('/en/'+code,'/stories/');
  fastStart();
  ensureGT().then(function(){
    applyToGT(code);
    scheduleScope(code);
  }).catch(function(){
    setOpen(true);
    setStatus('Language service could not load. Check your connection and tap your language again.');
  });
}

function restoreEnglish(){
  fastRestore();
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

/* ---------- FAST TRANSLATE ENGINE (9.91.66, Tanvir language order) ----------
   Newspaper method copied to Stories separate module: Google widget alone
   was slow/not appearing; now story titles/summaries/full body translate
   via clients5 first (gtx fallback), front/reader first top-down, rest
   3-parallel batches, localStorage cache (Stories-own key, data separate),
   auto-retry x3, long paragraphs chunked, text never blank long (card
   hide max 1.5s failsafe, reader body never hidden). GT widget still
   handles the rest of the UI; engine nodes are notranslate for GT.
   LOCKED again after this fix: change only on Tanvir language order. */
var FAST_SEL='.feature h2,.feature>p,.card h2,.card>p,.small-row h2,.small-row p,'+
 '.mini-card h3,.mini-card>p,.ic-row b,.side-row b,.reltext b,.next-big b,'+
 '#r-title,#r-body>p,#r-body figcaption,main h1,.stay-title,.ic-sub';
var fastQueue={},fastOrder=[],fastFlushT=null,fastSeq=0,fastObs=null;
function fastHash(x){var h=5381;for(var i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))>>>0;return h.toString(36);}
function fastCacheKey(lang,orig){return 'ald-stories-tr1-'+lang+'-'+fastHash(orig)+'-'+orig.length;}
function fastCached(lang,orig){try{var v=localStorage.getItem(fastCacheKey(lang,orig));if(v&&v!==orig)return v;}catch(e){}return null;}
function fastPreconnect(){
 ['https://clients5.google.com','https://translate.googleapis.com','https://translate.google.com'].forEach(function(h){
  if(document.querySelector('link[rel="preconnect"][href="'+h+'"]'))return;
  var l=document.createElement('link');l.rel='preconnect';l.href=h;document.head.appendChild(l);});
}
function fastStyle(){
 if(document.getElementById('ald-stories-fast-tr-style'))return;
 var st=document.createElement('style');st.id='ald-stories-fast-tr-style';
 st.textContent='.ald-str-wait{visibility:hidden;animation:aldStrReveal 0s linear 1.5s forwards}'+
  '@keyframes aldStrReveal{to{visibility:visible}}'+
  '.ald-str-done{visibility:visible!important;animation:none!important}';
 (document.head||document.documentElement).appendChild(st);
}
function fastReveal(node,text){
 if(text)node.textContent=text;
 node.classList.remove('ald-str-wait');node.classList.add('ald-str-done');}
function fastPri(node){
 if(node.closest&&node.closest('#reader,.feature'))return 0;
 var card=node.closest?node.closest('#grid .card,#grid .small-row'):null;
 if(card&&card.parentElement){
  var idx=Array.prototype.indexOf.call(card.parentElement.children,card);
  if(idx>=0&&idx<4)return 0;}
 return 1;
}
function fastJob(node){
 if(current==='en'||!node||node.nodeType!==1)return;
 if(node.closest&&node.closest('.ald-lang-panel,#submit,.ad-slot,header,footer'))return;
 if(node.querySelector&&node.querySelector('a,button,img'))return;
 var orig=node.getAttribute('data-ald-str-orig');
 if(!orig){
  orig=(node.textContent||'').replace(/\s+/g,' ').trim();
  if(!orig||!/[A-Za-z]{3}/.test(orig))return;
  node.setAttribute('data-ald-str-orig',orig);
 }
 var lang=current;
 if(node.getAttribute('data-ald-str-lang')===lang&&node.classList.contains('ald-str-done')){
  var failedAt=+node.getAttribute('data-ald-str-failed')||0;
  if(!failedAt||Date.now()-failedAt<10000)return;
  node.removeAttribute('data-ald-str-failed');
 }
 node.setAttribute('data-ald-str-lang',lang);
 node.classList.add('notranslate');node.setAttribute('translate','no');
 var c=fastCached(lang,orig);
 if(c){fastReveal(node,c);return;}
 node.classList.remove('ald-str-done');
 var pri=fastPri(node);
 if(!(node.closest&&node.closest('#reader'))&&node.tagName!=='H1')
  node.classList.add('ald-str-wait');
 (function(n,o){setTimeout(function(){
  if(n.isConnected&&!n.classList.contains('ald-str-done'))fastReveal(n,o);
 },1800);})(node,orig);
 var key=lang+'|'+orig;
 if(!fastQueue[key]){fastQueue[key]={lang:lang,orig:orig,nodes:[],pri:pri,seq:fastSeq++};fastOrder.push(key);}
 if(pri<fastQueue[key].pri)fastQueue[key].pri=pri;
 if(fastQueue[key].nodes.indexOf(node)<0)fastQueue[key].nodes.push(node);
 if(!fastFlushT)fastFlushT=setTimeout(fastFlush,0);
}
function fastScan(root){
 if(current==='en')return;
 root=root||document.body;
 if(!root||root.nodeType!==1)return;
 if(root.matches&&root.matches(FAST_SEL))fastJob(root);
 if(root.querySelectorAll)root.querySelectorAll(FAST_SEL).forEach(fastJob);
}
function fastApply(item,parts,pri,retry){
 /* item: array of queue keys in one batch */
 if(item.length>1&&parts.length!==item.length){
  return Promise.all(item.map(function(k,i){
   return new Promise(function(res){setTimeout(function(){fastFetchBatch([k],pri,retry).then(res,res);},i*350);});}));}
 var failed=[];
 item.forEach(function(k,i){
  var q=fastQueue[k];if(!q)return;
  var t=(parts[i]||'').trim();
  if(!t||t===q.orig){failed.push(k);return;}
  try{localStorage.setItem(fastCacheKey(q.lang,q.orig),t);}catch(e){}
  q.nodes.forEach(function(n){if(n.isConnected&&n.getAttribute('data-ald-str-lang')===q.lang)fastReveal(n,t);});
  delete fastQueue[k];
 });
 if(failed.length){
  if(retry<3)return new Promise(function(res){
   setTimeout(function(){fastFetchBatch(failed,pri,retry+1).then(res,res);},
    pri===0?800*(retry+1):3000*(retry+1));});
  failed.forEach(function(k){
   var q=fastQueue[k];if(!q)return;
   q.nodes.forEach(function(n){if(n.isConnected){n.setAttribute('data-ald-str-failed',String(Date.now()));fastReveal(n,q.orig);}});
   delete fastQueue[k];});
 }
 return Promise.resolve();
}
function fastFetchVia(texts,lang,via){
 var q=texts.join('\n@@@ALD@@@\n');
 var tl=encodeURIComponent(lang==='iw'?'he':lang);
 var url=via===1
  ?'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl='+tl+'&q='+encodeURIComponent(q)
  :'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='+tl+'&dt=t&q='+encodeURIComponent(q);
 var ctl=window.AbortController?new AbortController():null;
 var tm=ctl?setTimeout(function(){ctl.abort();},7000):null;
 return fetch(url,ctl?{signal:ctl.signal}:undefined)
 .then(function(r){if(tm)clearTimeout(tm);if(r.status===429)throw 429;if(!r.ok)throw 0;return r.json();})
 .then(function(d){
  var out='';
  if(via===1){(Array.isArray(d)?d:[]).forEach(function(x){if(typeof x==='string')out+=x;});}
  else ((d&&d[0])||[]).forEach(function(x){if(x&&x[0])out+=x[0];});
  if(!out)throw 0;
  return out.split(/\s*@@@ALD@@@\s*/);
 });
}
function fastFetchBatch(keys,pri,retry){
 keys=keys.filter(function(k){return fastQueue[k];});
 if(!keys.length)return Promise.resolve();
 var lang=fastQueue[keys[0]].lang;
 if(keys.length===1&&fastQueue[keys[0]].orig.length>450){
  var txt=fastQueue[keys[0]].orig,ch=[],rest=txt;
  while(rest.length>450){var cut=rest.lastIndexOf('. ',450);
   if(cut<200)cut=rest.lastIndexOf(' ',450);if(cut<200)cut=450;
   ch.push(rest.slice(0,cut+1));rest=rest.slice(cut+1);}
  if(rest)ch.push(rest);
  var outs=[],seq=Promise.resolve();
  ch.forEach(function(c){seq=seq.then(function(){
   return fastFetchVia([c],lang,1).catch(function(){return fastFetchVia([c],lang,0);})
    .then(function(p){outs.push((p&&p[0])||c);});});});
  return seq.then(function(){return fastApply(keys,[outs.join(' ')],pri,retry);})
  .catch(function(){
   if(retry<3)return new Promise(function(res){
    setTimeout(function(){fastFetchBatch(keys,pri,retry+1).then(res,res);},900*(retry+1));});
   return fastApply(keys,[''],pri,3);});
 }
 var texts=keys.map(function(k){return fastQueue[k].orig;});
 return fastFetchVia(texts,lang,1)
 .catch(function(){return fastFetchVia(texts,lang,0);})
 .then(function(parts){return fastApply(keys,parts,pri,retry);})
 .catch(function(){
  if(retry<3)return new Promise(function(res){
   setTimeout(function(){fastFetchBatch(keys,pri,retry+1).then(res,res);},
    pri===0?900*(retry+1):4000*(retry+1));});
  return fastApply(keys,keys.map(function(){return '';}),pri,3);
 });
}
function fastFlush(){
 fastFlushT=null;
 var keys=fastOrder.filter(function(k){return fastQueue[k];});
 fastOrder=[];
 if(!keys.length)return;
 keys.sort(function(a,b){
  return (fastQueue[a].pri-fastQueue[b].pri)||(fastQueue[a].seq-fastQueue[b].seq);});
 var batches=[],cur=[],len=0,curPri=fastQueue[keys[0]].pri,curLang=fastQueue[keys[0]].lang;
 keys.forEach(function(k){
  var q=fastQueue[k];
  if(cur.length&&(q.pri!==curPri||q.lang!==curLang||len+q.orig.length>(curPri===0?700:3000))){
   batches.push({b:cur,pri:curPri});cur=[];len=0;curPri=q.pri;curLang=q.lang;}
  cur.push(k);len+=q.orig.length+8;});
 if(cur.length)batches.push({b:cur,pri:curPri});
 var front=batches.filter(function(x){return x.pri===0;});
 var rest=batches.filter(function(x){return x.pri!==0;});
 var started=false;
 function startRest(){
  if(started)return;started=true;
  var ri=0,active=0;
  (function pump(){
   while(active<3&&ri<rest.length){
    var x=rest[ri++];active++;
    fastFetchBatch(x.b,x.pri,0).then(function(){active--;pump();},function(){active--;pump();});
   }})();
 }
 if(front.length){
  Promise.all(front.map(function(x){return fastFetchBatch(x.b,x.pri,0);}))
   .then(startRest,startRest);
  setTimeout(startRest,5000);
 }else startRest();
}
function fastStart(){
 if(current==='en')return;
 fastPreconnect();fastStyle();fastScan(document.body);
 if(!fastObs&&window.MutationObserver){
  fastObs=new MutationObserver(function(muts){
   if(current==='en')return;
   muts.forEach(function(mu){
    mu.addedNodes.forEach(function(n){if(n.nodeType===1)fastScan(n);});
   });});
  fastObs.observe(document.body,{childList:true,subtree:true});
 }
}
function fastRestore(){
 document.querySelectorAll('[data-ald-str-orig]').forEach(function(n){
  n.textContent=n.getAttribute('data-ald-str-orig');
  n.classList.remove('ald-str-wait','ald-str-done','notranslate');
  n.removeAttribute('translate');n.removeAttribute('data-ald-str-lang');
 });
}

/* Dynamic content: stories.js emits this hook after every render
   (cards, featured, reader, count, empty states). Re-apply the chosen
   language so newly rendered text translates too. Debounced and
   rate-limited so Google Translate's own DOM changes cannot loop it. */
var reapplyT=null,lastReapply=0;
document.addEventListener('ald-stories-rendered',function(){
  fastScan(document.body);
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

/* Browser locale changed (travel / phone language): recheck auto at
   once. Manual choice is never overridden. */
window.addEventListener('languagechange',function(){
  if(source==='manual')return;
  var locales=browserLocales();
  var next=detectAuto(locales);
  storeAuto(next,locales);
  if(next===current){markActive();return;}
  current=next;
  if(isLangIndex()&&(urlSeg()||'')!==segFor(current)){
    location.replace(langUrl(current));return;
  }
  markActive();
  applyDir(current);
  if(current==='en'){restoreEnglish();return;}
  setCookie('/en/'+current,'/stories/');
  fastStart();
  var want=current;
  ensureGT().then(function(){
    applyToGT(want);
    scheduleScope(want);
  }).catch(function(){});
});

/* First visit: auto language for the visitor's country (manual choice,
   when present, was already resolved above and always wins). Applied
   in place — no navigation, deep links preserved. English (manual or
   auto) loads no translate script and stays original English. */
markActive();
if(current!=='en'){
  applyDir(current);
  setCookie('/en/'+current,'/stories/');
  fastStart();
  var want=current;
  ensureGT().then(function(){
    applyToGT(want);
    scheduleScope(want);
  }).catch(function(){});
}
})();
