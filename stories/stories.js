/* Stories Version 9.9 reader-first stay-longer; Version 9: logic only (photos + newspaper-style share). Content lives in data.js.
   Stories data stays separate: ald-stories-* keys only, except the shared
   theme key, entry choice, and the existing notification system. */
(function(){
"use strict";
/* 9.91.110 VERSION SYNC LOCK: footer version = actual loaded version, stamped by generator VERSION (single source); fixes stale language/story pages */
var ALD_STORIES_VERSION='9.91.114';
try{document.querySelectorAll('footer p,footer small,.foot-version').forEach(function(el){if(/Version [\d.]+/.test(el.textContent))el.textContent=el.textContent.replace(/Version [\d.]+/,'Version '+ALD_STORIES_VERSION);});}catch(e){}
/* 9.91.104 ALD LOGO NOTRANSLATE LOCK (Tanvir: ALD ek jaygay Bangla hoy,
   onno jaygay hoy na): ALD logo always stays "ALD" in every language,
   like hero brand. Runs before translate module; covers old language
   pages whose static markup predates the fix. Only logo, relocked. */
try{document.querySelectorAll('a.logo').forEach(function(a){a.classList.add('notranslate');a.setAttribute('translate','no');a.setAttribute('lang','en');if(!a.querySelector('img'))a.innerHTML='<img src="/stories/ald-logo.svg" alt="ALD" width="96" height="30">';});document.querySelectorAll('.hero-logo').forEach(function(h){if(!h.querySelector('img'))h.innerHTML='<img src="/stories/ald-logo.svg" alt="ALD" width="96" height="30">';});}catch(e){} /* 9.91.105 ALD LOGO IMAGE LOCK */
/* 9.91.109 LOGO HOME LINK LOCK: logo = Home button link (language kept) */
try{(function(){var m=location.pathname.match(/^\/stories\/([a-z]{2,3}(?:-[a-z]{2,4})?)\/?$/i);var home=m?('/stories/'+m[1].toLowerCase()+'/'):'/stories/';
document.querySelectorAll('a.logo,a.hero-brand').forEach(function(a){a.href=home;a.setAttribute('aria-label','America Life Daily — Stories home');a.style.cursor='pointer';
a.addEventListener('click',function(e){var r=document.getElementById('reader');
if(r&&r.open){e.preventDefault();closeReader();try{history.pushState({},'',home);}catch(x){}window.scrollTo(0,0);}
else if(location.pathname===home&&!location.search){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}});});})();}catch(e){}
var items=(window.ALD_STORIES||[]).slice();
/* 9.22 Latest first: data order = order added (new robot stories are
   appended last), so higher _seq = newer and rises to the top. */
items.forEach(function(it,i){it._seq=i;});
var grid=document.getElementById('grid'),q=document.getElementById('q'),
    sortSel=document.getElementById('sort'),countEl=document.getElementById('count'),
    loadBtn=document.getElementById('load-more');
var state={f:'all',era:null,sort:'latest',shown:12,view:(function(){try{return localStorage.getItem('ald-stories-view')==='small'?'small':'grid';}catch(e){return 'grid';}})()};
var currentList=[],currentIdx=-1,currentSlug=null;

function $(id){return document.getElementById(id);}
function minutes(it){var w=(it.body+' '+it.summary).split(/\s+/).length;return Math.max(1,Math.round(w/180));}
/* 9.91.15 SAVE RELIABLE (Tanvir: Save beside share sometimes did not
   save): verified write + cookie backup + in-memory fallback, so a
   blocked/full localStorage (in-app webview/private mode) can never
   silently lose a tap or falsely toast Saved. */
var memSaved=null;
function savedCookie(){var m=document.cookie.match(/(?:^|; *)ald-stories-saved=([^;]*)/);
  if(!m)return null;try{var v=decodeURIComponent(m[1]);return v?v.split(','):[];}catch(e){return null;}}
function savedSet(){
  try{var raw=localStorage.getItem('ald-stories-saved');
    if(raw!==null)return new Set(JSON.parse(raw)||[]);}catch(e){}
  if(memSaved)return new Set(memSaved);
  var c=savedCookie();return new Set(c||[]);}
function setSaved(s){var arr=Array.from(s);memSaved=arr.slice();var ok=false;
  try{localStorage.setItem('ald-stories-saved',JSON.stringify(arr));
    ok=localStorage.getItem('ald-stories-saved')===JSON.stringify(arr);}catch(e){}
  try{var v=encodeURIComponent(arr.join(','));
    if(v.length<3500){document.cookie='ald-stories-saved='+v+'; Path=/stories/; Max-Age=31536000; SameSite=Lax';
      if(savedCookie()!==null)ok=true;}}catch(e){}
  return ok;}
/* 9.9: local-only reading memory (no tracking, no fake counts) */
function readJSON(k,d){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d));}catch(e){return d;}}
function writeJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function historyList(){return readJSON('ald-stories-history',[]);}
function readSet(){var st=new Set();historyList().forEach(function(x){st.add(x.slug);});return st;}
function readMark(it){if(!readSet().has(it.slug))return null;
  var m=document.createElement('span');m.className='read-mark';m.textContent='✓ Read';
  m.setAttribute('aria-label','You have read this story');return m;}
function recordHistory(it){var h=historyList().filter(function(x){return x.slug!==it.slug;});
  h.unshift({slug:it.slug,cat:it.category,ts:Date.now()});writeJSON('ald-stories-history',h.slice(0,30));}
function progressMap(){return readJSON('ald-stories-progress',{});}
function saveProgress(ratio){if(!currentSlug)return;var m=progressMap();
  if(ratio>0.92)delete m[currentSlug];else if(ratio>0.03)m[currentSlug]={ratio:ratio,ts:Date.now()};
  writeJSON('ald-stories-progress',m);}
function shareUrl(it){return (it.community||it.backend)?'https://americalifedaily.online/stories/?story='+encodeURIComponent(it.slug):'https://americalifedaily.online/stories/'+encodeURIComponent(it.slug)+'.html';}
function copyStoryLink(url){
  function done(){toast('Link copied — share it anywhere.');}
  function fallback(){var t=document.createElement('textarea');t.value=url;
    t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();
    try{document.execCommand('copy');done();}catch(e){toast(url);}t.remove();}
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(url).then(done).catch(fallback);
  else fallback();
}
function share(it){
  var data={title:it.title+' — America Life Daily Stories',text:it.summary,url:shareUrl(it)};
  if(navigator.share){navigator.share(data).catch(function(e){
    if(e&&e.name!=='AbortError')copyStoryLink(data.url);});}
  else copyStoryLink(data.url);
}
var toastT=null;
function toast(msg){
  var old=$('ald-stories-toast');if(old)old.remove();
  var t=document.createElement('div');t.id='ald-stories-toast';t.textContent=msg;
  t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(78px + env(safe-area-inset-bottom));z-index:1002;background:linear-gradient(135deg,#14213d,#1d3260);color:#fff;padding:11px 16px;border:1.5px solid #f2c14e;border-radius:16px;font:600 13.5px/1.4 system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.4);max-width:min(340px,92vw);text-align:center';
  var host=document.querySelector('dialog[open]')||document.body;host.appendChild(t);
  clearTimeout(toastT);toastT=setTimeout(function(){t.remove();},3200);
  notifyRendered();
}

/* Render hook for the separate Stories language module
   (ald-stories-translate.js). No language logic/data lives here. */
function notifyRendered(){try{document.dispatchEvent(new CustomEvent('ald-stories-rendered'));}catch(e){}}
/* ---------- Photos (Version 8, like the newspaper) ----------
   Every story photo: same uniform 16:9 box, object-fit cover.
   Reader: tap photo enlarges, scrolling shrinks it back, no cross. */
function photoFigure(src,alt,caption,credit,reader){
  var fig=document.createElement('figure');fig.className='ph';
  var img=document.createElement('img');
  img.src=/^(data:|https?:)/.test(src)?src:'/stories/'+src+'?v=9.91.76'; /* 9.91.76 cache-bust */img.alt=alt||'';img.width=800;img.height=450;
  img.loading='lazy';img.decoding='async';
  var box=document.createElement('span');box.className='phbox';box.appendChild(img);fig.appendChild(box);
  img.addEventListener('load',function(){fitPhoto(img);});
  if(img.complete&&img.naturalWidth)fitPhoto(img);
  if(caption||credit){
    var cap=document.createElement('figcaption');
    if(caption){var c=document.createElement('span');c.textContent=caption;cap.appendChild(c);}
    if(credit){var cr=document.createElement('small');cr.className='notranslate';cr.setAttribute('translate','no');
      cr.textContent='📷 '+credit;cap.appendChild(cr);}
    fig.appendChild(cap);
  }
  if(reader){
    img.title='Tap to enlarge';
    fig.addEventListener('click',function(e){e.stopPropagation();openPhotoLightbox(img,caption);});
  }
  return fig;
}

/* 9.91.3 photo enlarge fix: lightbox is its OWN modal <dialog> so it
   stacks ABOVE the reader dialog (top layer) — a plain body div opened
   behind the reader and looked like click did nothing. Tap closes;
   scroll (wheel either way / touch drag / reader scroll) shrinks it
   back closed, no cross button. Small grace+threshold so the opening
   tap itself never instantly closes it. */
var photoBox=null,photoBoxAt=0,photoTouchY=null;
function photoOpen(){return photoBox&&photoBox.open;}
function closePhotoLightbox(){if(photoOpen()){try{photoBox.close();}catch(e){photoBox.removeAttribute('open');}}}
function openPhotoLightbox(img,caption){
  if(!photoBox){
    photoBox=document.createElement('dialog');photoBox.className='ald-stories-lightbox';
    photoBox.setAttribute('aria-label','Enlarged photo. Tap or scroll to close.');
    photoBox.innerHTML='<img alt=""><figcaption></figcaption>';
    photoBox.addEventListener('click',function(e){e.stopPropagation();if(Date.now()-photoBoxAt>300)closePhotoLightbox();});
    photoBox.addEventListener('cancel',function(e){e.preventDefault();closePhotoLightbox();});
    document.body.appendChild(photoBox);
  }
  var big=photoBox.querySelector('img');
  big.src=img.currentSrc||img.src;big.alt=img.alt||'';
  photoBox.querySelector('figcaption').textContent=caption||img.alt||'';
  photoBoxAt=Date.now();photoTouchY=null;
  if(!photoBox.open){try{photoBox.showModal();}catch(e){photoBox.setAttribute('open','');}}
}
function photoScrollClose(){if(photoOpen()&&Date.now()-photoBoxAt>300)closePhotoLightbox();}
document.addEventListener('wheel',function(e){if(e.deltaY||e.deltaX)photoScrollClose();},{passive:true,capture:true});
document.addEventListener('scroll',photoScrollClose,{passive:true,capture:true});
document.addEventListener('touchstart',function(e){if(photoOpen()&&e.touches[0])photoTouchY=e.touches[0].clientY;},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){
  if(!photoOpen()||Date.now()-photoBoxAt<=300)return;
  var y=e.touches[0]?e.touches[0].clientY:null;
  if(photoTouchY===null||y===null||Math.abs(y-photoTouchY)>12)closePhotoLightbox();
},{passive:true,capture:true});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closePhotoLightbox();});

/* 9.91.76: SVG photo wrappers ignore object-fit:cover in Chrome
   (contain -> blank side, Newton screenshot). Exact cover scale
   inside .phbox, face anchor 18%, no blank anywhere. */
function fitPhoto(img){
  var box=img.parentElement;if(!box||!img.naturalWidth||!img.naturalHeight)return;
  var bw=box.clientWidth,bh=box.clientHeight;if(!bw||!bh)return;
  var sc=Math.max(bw/img.naturalWidth,bh/img.naturalHeight);
  img.style.width=Math.ceil(img.naturalWidth*sc)+'px';
  img.style.height=Math.ceil(img.naturalHeight*sc)+'px';
}
var fitT=null;
addEventListener('resize',function(){clearTimeout(fitT);fitT=setTimeout(function(){
  document.querySelectorAll('.phbox img').forEach(fitPhoto);},150);});
function mainPhoto(it,reader){return it.image?photoFigure(it.image,it.imageAlt,it.imageCaption,it.imageCredit,reader):null;}

/* ---------- Share bar: exactly as the newspaper ----------
   Small round logo-only buttons: Share, WhatsApp, Facebook, X,
   Telegram, Save, Copy. Shares the per-story page so the photo
   shows in the shared post (og:image). */
var SHARE_ICONS={
 main:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4.2M8.6 13.4l6.8 4.2"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 1 1 8.38 4.63m0-21.79C5.5.0.16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41A11.82 11.82 0 0 0 12.04 0"/></svg>',
 fb:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z"/></svg>',
 tg:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.94 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m4.9 6.93-1.64 7.72c-.12.55-.46.68-.93.42l-2.57-1.89-1.24 1.19c-.14.14-.25.25-.52.25l.19-2.66 4.84-4.37c.21-.19-.05-.29-.33-.1l-5.98 3.76-2.58-.8c-.56-.18-.57-.56.12-.83l10.07-3.88c.47-.17.87.1.72.83"/></svg>',
 save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'};
function shareBar(it,end){
  var url=shareUrl(it),text=it.title+' — America Life Daily Stories';
  var eu=encodeURIComponent(url),et=encodeURIComponent(text);
  var bar=document.createElement('div');
  bar.className='ald-share notranslate'+(end?' ald-share-end':'');
  bar.setAttribute('translate','no');bar.setAttribute('aria-label','Share this story');
  function btn(cls,icon,label,fn){var b=document.createElement('button');b.type='button';b.className=cls;
    b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon;
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();fn.call(b,e);});
    bar.appendChild(b);return b;}
  function link(cls,icon,label,href){var a=document.createElement('a');a.className=cls;
    a.title=label;a.setAttribute('aria-label',label);a.innerHTML=icon;a.href=href;
    a.target='_blank';a.rel='noopener';bar.appendChild(a);return a;}
  function copyLink(b){function done(){var old=b.innerHTML;b.textContent='✓';
      setTimeout(function(){b.innerHTML=old;},2000);toast('Link copied — share it anywhere.');}
    function fallback(){var t=document.createElement('textarea');t.value=url;
      t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();
      try{document.execCommand('copy');done();}catch(e){}t.remove();}
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(url).then(done).catch(fallback);
    else fallback();}
  btn('ald-share-main',SHARE_ICONS.main,'Share',function(){share(it);});
  link('ald-share-wa',SHARE_ICONS.wa,'WhatsApp','https://wa.me/?text='+encodeURIComponent(text+' '+url));
  link('ald-share-fb',SHARE_ICONS.fb,'Facebook','https://www.facebook.com/sharer/sharer.php?u='+eu);
  link('ald-share-x',SHARE_ICONS.x,'X','https://twitter.com/intent/tweet?text='+et+'&url='+eu);
  link('ald-share-tg',SHARE_ICONS.tg,'Telegram','https://t.me/share/url?url='+eu+'&text='+et);
  var sv=btn('ald-save-btn'+(savedSet().has(it.slug)?' saved':''),SHARE_ICONS.save,
    savedSet().has(it.slug)?'Saved':'Save',function(){toggleSave(it.slug);});
  sv.dataset.saveSlug=it.slug;sv.setAttribute('aria-pressed',savedSet().has(it.slug)?'true':'false');
  btn('ald-share-copy',SHARE_ICONS.copy,'Copy link',function(){copyLink(this);});
  return bar;
}


/* 9.90 small labelled advertisement below share at story end, same as News,
   reader-first: below content only, never popup/covering. Placeholder until
   a real sponsor/AdSense; no fake ads. */
function adSlot(){
  var d=document.createElement('div');d.className='ad-slot';
  d.setAttribute('aria-label','Advertisement');
  var l=document.createElement('span');l.className='ad-label';l.textContent='Advertisement';
  var a=document.createElement('a');a.href='/stories/contact.html?subject=Advertise%20on%20Stories';a.textContent='Advertise with us →';
  d.append(l,document.createTextNode('Advertisement space — reserved for future sponsors. '),a);
  return d;
}


/* ---------- Featured: Story of the Day + On This Day ---------- */
function dayIndex(){var n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);}
function featureCard(el,label,it,note){
  el.textContent='';
  var l=document.createElement('div');l.className='flabel';l.textContent=label;
  var h=document.createElement('h2');h.textContent=it.title;
  var p=document.createElement('p');p.textContent=(note?note+' · ':'')+it.when+' — '+it.summary;
  var b=document.createElement('button');b.type='button';b.className='more';b.textContent='Read story →';
  b.addEventListener('click',function(){openStory(it.slug);});
  var ph=mainPhoto(it,false);
  if(ph){ph.addEventListener('click',function(){openStory(it.slug);});el.append(ph,l,h,p,b,shareBar(it,false));}
  else el.append(l,h,p,b,shareBar(it,false));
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
  notifyRendered();
}

/* ---------- 9.9 Continue / Recommended / Collections ---------- */
function saveBtn(it){
  var saved=savedSet().has(it.slug);
  var sv=document.createElement('button');sv.type='button';
  sv.className='iconbtn mini-save'+(saved?' saved':'');sv.dataset.saveSlug=it.slug;
  sv.textContent=saved?'✓ Saved':'🔖 Save';
  sv.setAttribute('aria-pressed',saved?'true':'false');
  sv.setAttribute('aria-label',(saved?'Remove from saved: ':'Save story: ')+it.title);
  sv.addEventListener('click',function(e){e.stopPropagation();toggleSave(it.slug);});
  return sv;
}
function shareBtn(it){
  var sh=document.createElement('button');sh.type='button';
  sh.className='iconbtn mini-share';sh.textContent='↗ Share';
  sh.setAttribute('aria-label','Share story: '+it.title);
  sh.addEventListener('click',function(e){e.stopPropagation();share(it);});
  return sh;
}
function miniCard(it,note){
  var c=document.createElement('article');c.className='mini-card';
  var ph=mainPhoto(it,false);if(ph){ph.addEventListener('click',function(){openStory(it.slug);});c.appendChild(ph);}
  var h=document.createElement('h3');h.textContent=it.title;c.appendChild(h);
  var p=document.createElement('p');p.textContent=(note?note+' · ':'')+it.category;c.appendChild(p);
  var b=document.createElement('button');b.type='button';b.className='more';b.textContent='Read →';
  b.addEventListener('click',function(){openStory(it.slug);});
  var act=document.createElement('div');act.className='mini-actions';act.appendChild(b);
  act.appendChild(saveBtn(it));act.appendChild(shareBtn(it));c.appendChild(act);return c;
}
function staySection(id,title,sub){
  var el=$(id);if(!el)return null;el.textContent='';
  var h=document.createElement('h2');h.className='stay-title';h.textContent=title;el.appendChild(h);
  if(sub){var s=document.createElement('p');s.className='stay-sub';s.textContent=sub;el.appendChild(s);}
  var row=document.createElement('div');row.className='mini-row';el.appendChild(row);return row;
}
function renderStay(){
  /* Continue reading */
  var cont=$('continue-reading'),m=progressMap();
  var cand=Object.keys(m).map(function(s){return{slug:s,ratio:m[s].ratio,ts:m[s].ts,it:bySlug(s)};})
    .filter(function(x){return x.it&&x.ratio>0.03&&x.ratio<=0.92;}).sort(function(a,b){return b.ts-a.ts;})[0];
  if(cont&&cand){
    cont.hidden=false;
    var row=staySection('continue-reading','▶ Continue reading','Pick up where you left off — saved only on this device.');
    var pct=Math.round(cand.ratio*100);
    var card=miniCard(cand.it,pct+'% read');
    card.querySelector('.more').textContent='Continue →';
    card.querySelector('.more').onclick=function(){openStory(cand.slug,true,cand.ratio);};
    var bar=document.createElement('div');bar.className='cont-bar';
    bar.innerHTML='<span style="width:'+pct+'%"></span>';card.appendChild(bar);
    row.appendChild(card);
  }else if(cont){cont.hidden=true;cont.textContent='';}
  /* Recommended: categories opened/saved on this device, else featured */
  var scores={},read={};
  historyList().forEach(function(x){scores[x.cat]=(scores[x.cat]||0)+2;read[x.slug]=1;});
  savedSet().forEach(function(s){var it=bySlug(s);if(it)scores[it.category]=(scores[it.category]||0)+3;});
  var hasTaste=Object.keys(scores).length>0;
  var rec=items.slice().sort(function(a,b){
    var sa=(scores[a.category]||0)+(read[a.slug]?-5:0),sb=(scores[b.category]||0)+(read[b.slug]?-5:0);
    return sb-sa;}).filter(function(it){return !read[it.slug];}).slice(0,4);
  if(rec.length<4)rec=rec.concat(items.filter(function(it){return rec.indexOf(it)<0;}).slice(0,4-rec.length));
  var rrow=staySection('recommended','✨ Recommended for you',
    hasTaste?'Based on stories you opened or saved on this device.':'Start with these reader favourites.');
  if(rrow)rec.forEach(function(it){rrow.appendChild(miniCard(it));});
  /* Collections = categories with real counts */
  var crow=staySection('collections','📚 Collections','Browse a whole collection, one story after another.');
  if(crow){
    var cats={};items.forEach(function(it){cats[it.category]=(cats[it.category]||0)+1;});
    Object.keys(cats).forEach(function(cat){
      var b=document.createElement('button');b.type='button';b.className='collection-btn';
      b.innerHTML='';var bb=document.createElement('b');bb.textContent=(cat==='Islamic Corner'?'🕌 ':'')+cat;
      var sm=document.createElement('small');sm.textContent=cats[cat]+' stories';
      b.append(bb,sm);
      b.addEventListener('click',function(){setFilter(cat);grid.scrollIntoView({behavior:'smooth'});});
      crow.appendChild(b);
    });
  }
  /* 9.48 Islamic Corner dedicated section */
  (function(){
    var sec=document.getElementById('islamic-corner');
    if(!sec){var col=document.getElementById('collections');if(!col)return;
      sec=document.createElement('section');sec.className='islamic-corner';sec.id='islamic-corner';
      col.parentNode.insertBefore(sec,col);}
    var list=items.filter(function(x){return /islamic/i.test(x.category||'');}) /* 9.69 approved Islamic posts auto here */.slice().sort(islamicOrder);
    sec.textContent='';
    var h=document.createElement('h2');h.textContent='🕌 Islamic Corner';sec.appendChild(h);
    var sub=document.createElement('p');sub.className='ic-sub';
    sub.textContent='From Hazrat Adam (AS) to Prophet Muhammad (SAW) — step by step, with authentic sources.';
    sec.appendChild(sub);
    var box=document.createElement('div');box.className='ic-list';
    list.slice(0,8).forEach(function(it){
      var b=document.createElement('button');b.type='button';b.className='ic-row';
      if(it.image){var img=document.createElement('img');img.src=/^(data:|https?:)/.test(it.image)?it.image:'/stories/'+it.image;img.alt='';img.loading='lazy';b.appendChild(img);}
      var tx=document.createElement('span');var bb=document.createElement('b');bb.textContent=it.title;
      var sm=document.createElement('small');sm.textContent=(readSet().has(it.slug)?'✓ Read · ':'')+it.when;tx.append(bb,sm);b.appendChild(tx);
      b.addEventListener('click',function(){openStory(it.slug);});
      box.appendChild(b);});
    sec.appendChild(box);
    var all=document.createElement('button');all.type='button';all.className='ic-all';
    all.textContent='🕌 View all Islamic Corner ('+list.length+')';
    all.addEventListener('click',function(){setFilter('Islamic Corner');grid.scrollIntoView({behavior:'smooth'});});
    sec.appendChild(all);
  })();

/* 9.82 Bookshelf / Library + bookmark progress (device-local) */
function renderBookshelf(){
  var sec=$('bookshelf');if(!sec)return;sec.textContent='';
  var h=document.createElement('h2');h.className='stay-title';h.textContent='📚 My Bookshelf';sec.appendChild(h);
  var sub=document.createElement('p');sub.className='stay-sub';sub.textContent='Your saved, reading and finished stories — only on this device.';sec.appendChild(sub);
  var m=progressMap(),saved=savedSet(),hist=historyList();
  var groups=[['🔖 Saved',Array.from(saved)],['▶ Reading',Object.keys(m)],['✓ Finished',hist.map(function(x){return x.slug;}).filter(function(s){return !m[s];})]];
  var any=false;
  groups.forEach(function(g){
    var list=g[1].map(bySlug).filter(Boolean).filter(function(it,i,a){return a.indexOf(it)===i;}).slice(0,8);
    if(!list.length)return;any=true;
    var gh=document.createElement('h3');gh.className='shelf-head';gh.textContent=g[0]+' ('+list.length+')';sec.appendChild(gh);
    var row=document.createElement('div');row.className='shelf-row';
    list.forEach(function(it){
      var ratio=m[it.slug]?m[it.slug].ratio:(g[0].indexOf('Finished')> -1?1:0);
      var pct=Math.round(ratio*100);
      var card=miniCard(it,pct?pct+'% read':'Bookmarked');
      var bar=document.createElement('div');bar.className='cont-bar';bar.innerHTML='<span style="width:'+pct+'%"></span>';card.appendChild(bar);
      var btn=card.querySelector('.more');btn.textContent=ratio>0.03&&ratio<=0.92?'Continue →':'Open →';
      btn.onclick=function(){openStory(it.slug,true,ratio>0.03&&ratio<=0.92?ratio:0);};
      row.appendChild(card);
    });sec.appendChild(row);
  });
  if(!any){var p=document.createElement('p');p.className='stay-sub';p.textContent='Tap 🔖 Save on any story and it will appear here. Start with these:';sec.appendChild(p);
    var srow=document.createElement('div');srow.className='shelf-row';
    latestFirst().slice(0,4).forEach(function(it){srow.appendChild(miniCard(it,'Start reading'));});
    sec.appendChild(srow);}
}


/* 9.91.45 NO BLANK GAP (Tanvir: website কোথাও ফাঁকা থাকবে না): desktop
   sidebar filled with story rows so right column is never empty. */
function latestFirst(){return items.slice().sort(function(a,b){return (b._seq||0)-(a._seq||0);});} /* 9.91.54 backend newest first */
function renderSidebarFill(){
  var sb=document.querySelector('.sidebar');if(!sb||sb.querySelector('.side-fill'))return;
  function box(title,list){
    if(!list.length)return;
    var sec=document.createElement('section');sec.className='side-box side-fill';
    var h=document.createElement('h2');h.textContent=title;sec.appendChild(h);
    list.forEach(function(it){
      var b=document.createElement('button');b.type='button';b.className='side-row';
      if(it.image){var img=document.createElement('img');img.src=/^(data:|https?:)/.test(it.image)?it.image:'/stories/'+it.image;img.alt='';img.loading='lazy';b.appendChild(img);}
      var tx=document.createElement('span');var bb=document.createElement('b');bb.textContent=it.title;
      var sm=document.createElement('small');sm.textContent=it.when||it.category||'';tx.append(bb,sm);b.appendChild(tx);
      b.addEventListener('click',function(){openStory(it.slug);});
      sec.appendChild(b);});
    sb.appendChild(sec);
  }
  box('🆕 Latest Stories',latestFirst().slice(0,8));
  box('🕌 Islamic Corner — Parts',items.filter(function(x){return /islamic/i.test(x.category||'');}).slice().sort(islamicOrder).slice(0,6));
  box('🌟 Great Lives',items.filter(function(x){return x.category==='Great Lives';}).slice(0,6));
  box('🎧 Listen & Read',latestFirst().slice(8,14));
}

/* 9.84 audio list: tap Listen, story opens and speaks in selected language */
function renderAudio(){
  var sec=$('audio-list');if(!sec)return;sec.textContent='';
  var h=document.createElement('h2');h.className='stay-title';h.textContent='🎧 Listen to Stories';sec.appendChild(h);
  var sub=document.createElement('p');sub.className='stay-sub';sub.textContent='Audio list — tap Listen and hear the story in your language.';sec.appendChild(sub);
  var saved=Array.from(savedSet()).map(bySlug).filter(Boolean);
  var list=(saved.length?saved:latestFirst()).slice(0,6);
  var row=document.createElement('div');row.className='shelf-row';
  list.forEach(function(it){
    var card=miniCard(it,'🎧 Audio');
    var btn=card.querySelector('.more');btn.textContent='▶ Listen';
    btn.onclick=function(){openStory(it.slug);setTimeout(function(){var b=$('r-listen');if(b)b.click();},700);};
    row.appendChild(card);
  });sec.appendChild(row);
}
  renderBookshelf();renderAudio();renderSidebarFill();
  notifyRendered();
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
function partNum(it){var m=/^Part\s+(\d+)\s*:/i.exec(it.title||'');return m?parseInt(m[1],10):null;}
function islamicOrder(a,b){var pa=partNum(a),pb=partNum(b);
  if(pa!==null&&pb!==null)return pa-pb;
  if(pa!==null)return -1; if(pb!==null)return 1;
  return (b._seq||0)-(a._seq||0);} /* newest approved Islamic first after Parts */

/* 9.91.34 ANY-LANGUAGE SEARCH (LOCKED): normalize query + index —
   case, Latin/Arabic diacritics, Arabic letter variants, Bangla/
   Arabic-Indic digits, punctuation. aka aliases carry Bangla/Arabic
   names so e.g. আদম / হযরত আদম finds Hazrat Adam (AS). */
function aldNorm(s){s=String(s||'').toLowerCase();
  try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
  s=s.replace(/[\u064b-\u0652\u0670\u0640\u200c\u200d]/g,'')
     .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
     .replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d);})
     .replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);})
     .replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
  return s;}
var ALD_CAT_AKA={'Kindness':'দয়া সদয়তা kindness','Courage & Heroes':'সাহস বীর courage heroes','Inventions & Discovery':'আবিষ্কার উদ্ভাবন invention discovery','Great Lives':'মহান জীবনী great lives biography','World Events':'বিশ্ব ঘটনা ইতিহাস world events history','Islamic Corner':'ইসলামিক কর্নার ইসলাম মুসলিম islamic corner islam'};
function aldHay(it){return aldNorm((it.title||'')+' '+(it.aka||'')+' '+(it.category||'')+' '+(ALD_CAT_AKA[it.category]||'')+' '+(it.summary||'')+' '+(it.author||'')+' '+(it.when||'')+' '+(it.body||''));}
function aldScore(it,words){var title=aldNorm(it.title),aka=aldNorm(it.aka),cat=aldNorm((it.category||'')+' '+(ALD_CAT_AKA[it.category]||'')),sum=aldNorm(it.summary),rest=aldNorm((it.when||'')+' '+(it.author||'')+' '+(it.body||'')),score=0;var _ph=words.join(' ');if(words.length>1){if(aka.indexOf(_ph)>=0)score+=200;else if(title.indexOf(_ph)>=0)score+=180;}
  for(var i=0;i<words.length;i++){var w=words[i];
    if(title.indexOf(w)>=0)score+=title.indexOf(w)===0?100:60;
    else if(aka.indexOf(w)>=0)score+=aka.indexOf(w)===0?95:70;
    else if(cat.indexOf(w)>=0)score+=40;
    else if(sum.indexOf(w)>=0)score+=25;
    else if(rest.indexOf(w)>=0)score+=10;
    else return -1;}
  return score;}

function filtered(){
  /* Instant search (9.20): from the FIRST letter, related stories
     appear as you type — title, category, summary, author and body.
     Every typed word must match somewhere; title matches rank first.
     Clearing the box restores all stories. */
  var term=aldNorm(q.value||''),saved=savedSet();
  var words=term?term.split(/\s+/):[];
  var scored=[];
  items.forEach(function(it){
    if(state.f==='story'&&it.type!=='story')return;
    if(state.f==='history'&&it.type!=='history')return;
    if(state.f==='saved'&&!saved.has(it.slug))return;
    if(state.f==='Islamic Corner'&&!/islamic/i.test(it.category||''))return;
    if(['Kindness','Courage & Heroes','Inventions & Discovery','Great Lives','World Events'].indexOf(state.f)>=0&&it.category!==state.f)return;
    if(!eraMatch(it))return;
    if(!words.length){scored.push({it:it,score:0});return;}
    var score=aldScore(it,words);if(score<0)return;
    scored.push({it:it,score:score});
  });
  var list=scored.map(function(x){return x.it;});
  if(words.length)list.sort(function(a,b){
    var sa=scored.filter(function(x){return x.it===a;})[0].score,
        sb=scored.filter(function(x){return x.it===b;})[0].score;
    return sb-sa||(b._seq||0)-(a._seq||0);});
  else if(state.f==='Islamic Corner')list.sort(islamicOrder);
  else if(state.sort==='latest')list.sort(function(a,b){return (b._seq||0)-(a._seq||0);});
  else if(state.sort==='oldest')list.sort(function(a,b){return a.year-b.year;});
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
  var act=document.createElement('div');act.className='card-actions';
  var read=document.createElement('button');read.type='button';read.className='more';read.textContent='Read story →';
  read.addEventListener('click',function(){openStory(it.slug);});
  var sv=document.createElement('button');sv.type='button';sv.className='iconbtn'+(saved?' saved':'');
  sv.textContent=saved?'✓ Saved':'🔖 Save';sv.setAttribute('aria-pressed',saved?'true':'false');
  sv.setAttribute('aria-label',(saved?'Remove from saved: ':'Save story: ')+it.title);
  sv.dataset.saveSlug=it.slug;
  sv.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();toggleSave(it.slug);});
  act.append(read,sv);
  var ph=mainPhoto(it,false);
  if(ph)ph.addEventListener('click',function(){openStory(it.slug);});
  var rm=readMark(it);if(rm)c.classList.add('is-read');
  c.append(ph||document.createTextNode(''),tag,rm||document.createTextNode(''),when,h,p,act,shareBar(it,false));
  return c;
}
/* 9.34 Small view: compact rows, small photo left + title/date,
   tap opens the story. Grid stays the default; choice is remembered. */
function smallRow(it){
  var c=document.createElement('article');c.className='small-row'+(it.type==='history'?' history':'');
  c.setAttribute('role','button');c.setAttribute('tabindex','0');
  c.setAttribute('aria-label','Read story: '+it.title);
  var ph=mainPhoto(it,false);
  var main=document.createElement('div');main.className='small-main';
  var when=document.createElement('div');when.className='when';
  when.textContent=it.when+' · '+it.category;
  var h=document.createElement('h2');h.textContent=it.title;
  var p=document.createElement('p');p.textContent=it.summary;
  var rm2=readMark(it);if(rm2)c.classList.add('is-read');
  var sact=document.createElement('div');sact.className='mini-actions';
  sact.append(saveBtn(it),shareBtn(it));
  main.append(when,rm2||document.createTextNode(''),h,p,sact);
  c.append(ph||document.createTextNode(''),main);
  c.addEventListener('click',function(){openStory(it.slug);});
  c.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('button'))return;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();openStory(it.slug);}});
  return c;
}
function syncViewToggle(){
  document.querySelectorAll('.viewbtn').forEach(function(b){
    var on=b.dataset.view===state.view;
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
  });
  grid.classList.toggle('small',state.view==='small');
}
function render(){
  currentList=filtered();
  grid.textContent='';
  var slice=currentList.slice(0,state.shown);
  slice.forEach(function(it){grid.appendChild(state.view==='small'?smallRow(it):card(it));});
  if(!currentList.length){
    var e=document.createElement('div');e.className='empty';
    e.textContent=state.f==='saved'?'No saved stories yet. Tap 🔖 Save on any story and it will wait for you here.':'No stories found. Try another word.';
    grid.appendChild(e);
  }
  var _term=(q.value||'').trim();countEl.textContent=(state.f==='Islamic Corner'&&!_term)?('🕌 Showing '+slice.length+' of '+currentList.length+' Islamic '+(currentList.length===1?'story':'stories')+' — only Islamic stories here.'):(currentList.length?(_term?('🔍 '+currentList.length+' related '+(currentList.length===1?'story':'stories')+' for \u201c'+_term+'\u201d'):('Showing '+slice.length+' of '+currentList.length+' '+(currentList.length===1?'story':'stories'))):(_term?('🔍 No related stories for \u201c'+_term+'\u201d — clear search to see all.'):''));
  loadBtn.hidden=currentList.length<=state.shown;
  notifyRendered();
}
function resetShown(){state.shown=12;render();}
var lastSaveTap={},stayT=null;
function toggleSave(slug){
  if(!slug)return;
  var now=Date.now();if(now-(lastSaveTap[slug]||0)<400)return; /* double-tap guard */
  lastSaveTap[slug]=now;
  var s=savedSet(),on=!s.has(slug);
  if(on)s.add(slug);else s.delete(slug);
  var ok=setSaved(s);
  syncSaveButtons(slug);syncReaderSave();
  if(state.f==='saved')render(); /* only then the list itself changes */
  clearTimeout(stayT);stayT=setTimeout(renderStay,700); /* shelf updates, tap stays put */
  try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
  toast(!ok?'Could not save on this device — storage is blocked.'
    :on?'✓ Saved — find it in Saved / My Bookshelf.':'Removed from Saved.');
}
window.addEventListener('storage',function(e){
  if(e.key==='ald-stories-saved'){memSaved=null;
    document.querySelectorAll('[data-save-slug]').forEach(function(b){syncSaveButtons(b.dataset.saveSlug);});
    syncReaderSave();}});
function syncSaveButtons(slug){
  var on=savedSet().has(slug);
  document.querySelectorAll('[data-save-slug]').forEach(function(b){
    if(b.dataset.saveSlug!==slug)return;
    b.classList.toggle('saved',on);
    b.setAttribute('aria-pressed',on?'true':'false');
    if(b.classList.contains('ald-save-btn')){b.title=on?'Saved':'Save';b.setAttribute('aria-label',on?'Saved':'Save');}
    else b.textContent=on?'✓ Saved':'🔖 Save';
  });
}
loadBtn.addEventListener('click',function(){state.shown+=12;render();});
q.addEventListener('input',resetShown);
q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();q.blur();grid.scrollIntoView({behavior:'smooth',block:'start'});}});
sortSel.addEventListener('change',function(){state.sort=sortSel.value;resetShown();grid.scrollIntoView({behavior:'smooth',block:'start'});});
document.querySelectorAll('.viewbtn').forEach(function(b){
  b.addEventListener('click',function(){
    state.view=b.dataset.view==='small'?'small':'grid';
    try{localStorage.setItem('ald-stories-view',state.view);}catch(e){}
    syncViewToggle();
/* 9.42: small photo left in All Stories / related list rows (tap opens story) */
document.querySelectorAll('.allstories li a').forEach(function(a){
  if(a.querySelector('img'))return;
  var m=(a.getAttribute('href')||'').match(/\/stories\/([^/]+)\.html/);if(!m)return;
  var it=items.filter(function(x){return x.slug===m[1];})[0];if(!it||!it.image)return;
  a.classList.add('rowlink');
  var img=document.createElement('img');img.className='rowphoto';img.loading='lazy';img.alt='';
  img.src=/^(data:|https?:)/.test(it.image)?it.image:'/stories/'+it.image;a.insertBefore(img,a.firstChild);
});render();
  });
});
syncViewToggle();
document.querySelectorAll('.chip').forEach(function(ch){
  ch.addEventListener('click',function(){setFilter(ch.dataset.f);grid.scrollIntoView({behavior:'smooth',block:'start'});});
});
function setFilter(f){
  state.f=f;
  /* 9.59 Islamic Corner view: ONLY Islamic stories. Clear any search/era
     that could hide them; body class hides every non-Islamic section
     (hero, featured, continue, recommended, All Stories list, browse box).
     Heading + Back to All Stories stay clear at the top of the grid. */
  var islamic=(f==='Islamic Corner');
  if(islamic){q.value='';state.era=null;
    document.querySelectorAll('.era').forEach(function(x){x.classList.remove('on');});}
  document.body.classList.toggle('islamic-view',islamic);
  var fh=$('filter-heading');if(fh)fh.hidden=!islamic;
  document.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x.dataset.f===f);});
  resetShown();
}
(function(){
  var ba=$('back-all');
  if(ba)ba.addEventListener('click',function(){setFilter('all');window.scrollTo({top:0,behavior:'smooth'});});
  /* Direct entry: ?category=islamic-corner or #islamic-corner-only */
  try{
    var cat=new URLSearchParams(location.search).get('category');
    if((cat&&cat.toLowerCase().indexOf('islamic')>=0)||location.hash==='#islamic-corner-only')
      setFilter('Islamic Corner');
  }catch(e){}
})();
document.querySelectorAll('.era').forEach(function(b){
  b.addEventListener('click',function(){
    state.era=state.era===b.dataset.era?null:b.dataset.era;
    document.querySelectorAll('.era').forEach(function(x){x.classList.toggle('on',x.dataset.era===state.era);});
    resetShown();
    grid.scrollIntoView({behavior:'smooth',block:'start'});
  });
});

/* ---------- Top bar: search focus, saved, categories ---------- */
/* 9.72 Search opens in place: top overlay popup, no scroll to bottom.
   Instant from 1 letter; tap a result to open that story. */
var searchPop=null;
function closeSearchPop(){if(searchPop){searchPop.remove();searchPop=null;}}
function openSearchPop(){
  closeSearchPop();
  searchPop=document.createElement('div');searchPop.className='search-pop';searchPop.setAttribute('role','dialog');searchPop.setAttribute('aria-label','Search stories');
  searchPop.innerHTML='<div class="search-pop-box"><div class="search-pop-row"><input type="search" id="search-pop-q" placeholder="🔍 Search stories…" aria-label="Search stories" autocomplete="off"><button type="button" class="search-pop-x" aria-label="Close search">✕</button></div><div class="search-pop-results" id="search-pop-results"></div></div>';
  document.body.appendChild(searchPop);
  var inp=searchPop.querySelector('#search-pop-q'),res=searchPop.querySelector('#search-pop-results');
  function render(){
    var v=aldNorm(inp.value);res.innerHTML='';
    if(!v){res.innerHTML='<p class="search-pop-hint">Type to search — results appear instantly.</p>';return;}
    var _w=v.split(/\s+/);
    var hits=items.map(function(it){return{it:it,s:aldScore(it,_w)};}).filter(function(x){return x.s>=0;})
      .sort(function(a,b){return b.s-a.s;}).slice(0,12).map(function(x){return x.it;});
    if(!hits.length){res.innerHTML='<p class="search-pop-hint">No story found. Try another word.</p>';return;}
    hits.forEach(function(it){
      var r=document.createElement('button');r.type='button';r.className='search-pop-row-item';
      var t=document.createElement('b');t.textContent=it.title;
      var m=document.createElement('small');m.textContent=it.category+(it.when?' · '+it.when:'');
      r.append(t,m);
      r.addEventListener('click',function(){closeSearchPop();openStory(it.slug);});
      res.appendChild(r);
    });
  }
  inp.addEventListener('input',render);render();
  searchPop.querySelector('.search-pop-x').addEventListener('click',closeSearchPop);
  searchPop.addEventListener('click',function(e){if(e.target===searchPop)closeSearchPop();});
  document.addEventListener('keydown',function esc(e){if(e.key==='Escape'){closeSearchPop();document.removeEventListener('keydown',esc);}});
  setTimeout(function(){inp.focus();},60);
}
$('top-search').addEventListener('click',openSearchPop);
$('top-saved').addEventListener('click',function(){setFilter('saved');grid.scrollIntoView({behavior:'smooth'});});
var catBtn=$('cat-btn'),catPanel=$('cat-panel');
catBtn.addEventListener('click',function(e){e.stopPropagation();catPanel.hidden=!catPanel.hidden;catBtn.setAttribute('aria-expanded',String(!catPanel.hidden));});
document.addEventListener('click',function(e){if(!catPanel.hidden&&!catPanel.contains(e.target)){catPanel.hidden=true;catBtn.setAttribute('aria-expanded','false');}});
catPanel.querySelectorAll('[data-cat]').forEach(function(b){
  b.addEventListener('click',function(){catPanel.hidden=true;setFilter(b.dataset.cat);grid.scrollIntoView({behavior:'smooth'});});
});

/* ---------- Footer links (9.40) ---------- */
(function(){
  var footer=document.querySelector('footer');if(!footer)return;
  /* 9.91.86 FOOTER ONE ABOUT: remove duplicate About from footlinks (old/language pages), keep footlegal About */
  footer.querySelectorAll('.footlinks a[href="#about"],.footlinks a[href="/stories/about.html"]').forEach(function(a){a.remove();});
  if(!footer.querySelector('.footlinks')){
    var nav=document.createElement('nav');nav.className='footlinks';nav.setAttribute('aria-label','Stories links');
    nav.innerHTML='<button type="button" data-foot="categories">☰ Categories</button>'
      +'<button type="button" data-foot="islamic">🕌 Islamic Corner</button>'
      +'<button type="button" data-foot="submit">✍️ Submit Story</button>'
      +'<button type="button" data-foot="saved">🔖 Saved</button>'
      +'<button type="button" data-foot="search">🔍 Search</button>';
    var vp=[].slice.call(footer.querySelectorAll('p')).filter(function(x){return /Version [\d.]+/.test(x.textContent);})[0];
    if(vp)footer.insertBefore(nav,vp);else footer.appendChild(nav);
    var ap=footer.querySelector('p');if(ap&&!ap.id)ap.id='about';
  }
  /* 9.91.5: ALL footer buttons open a popup/panel IN PLACE at the footer — no jump/scroll */
  var footPanel=null,footOpen=null;
  function ensureFootPanel(){
    if(footPanel)return footPanel;
    footPanel=document.createElement('div');footPanel.className='foot-catpanel foot-panel';footPanel.hidden=true;
    var nav=footer.querySelector('.footlinks');
    if(nav&&nav.nextSibling)footer.insertBefore(footPanel,nav.nextSibling);else footer.appendChild(footPanel);
    return footPanel;
  }
  function showFootPanel(key,build){
    var fp=ensureFootPanel();
    if(footOpen===key&&!fp.hidden){fp.hidden=true;footOpen=null;return;}
    fp.innerHTML='';build(fp);fp.hidden=false;footOpen=key;
  }
  function footStoryList(fp,list,emptyText){
    if(!list.length){var p=document.createElement('p');p.className='foot-panel-empty';p.textContent=emptyText;fp.appendChild(p);return;}
    list.slice(0,12).forEach(function(it){
      var fb=document.createElement('button');fb.type='button';fb.className='foot-panel-row';
      fb.textContent=it.title;
      fb.addEventListener('click',function(ev){ev.stopPropagation();openStory(it.slug);});
      fp.appendChild(fb);
    });
  }
  footer.querySelectorAll('[data-foot]').forEach(function(b){
    b.addEventListener('click',function(e){
      e.stopPropagation();
      var a=b.dataset.foot;
      if(a==='categories'){
        showFootPanel('categories',function(fp){
          catPanel.querySelectorAll('[data-cat]').forEach(function(cb){
            var fb=document.createElement('button');fb.type='button';fb.textContent=cb.textContent;
            fb.addEventListener('click',function(ev){
              ev.stopPropagation();footOpen='cat:'+cb.dataset.cat;fp.innerHTML='';
              var list=items.filter(function(it){return cb.dataset.cat==='Islamic Corner'?/islamic/i.test(it.category||''):it.category===cb.dataset.cat;});
              footStoryList(fp,list,'No stories here yet.');
            });
            fp.appendChild(fb);
          });
        });
      }
      else if(a==='islamic'){
        showFootPanel('islamic',function(fp){
          footStoryList(fp,items.filter(function(it){return /islamic/i.test(it.category||'');}),'No Islamic stories yet.');
        });
      }
      else if(a==='saved'){
        showFootPanel('saved',function(fp){
          var sv=savedSet();
          footStoryList(fp,items.filter(function(it){return sv.has(it.slug);}),'No saved stories yet. Tap 🔖 Save on a story.');
        });
      }
      else if(a==='submit'){if(window.aldOpenSubmit)window.aldOpenSubmit();else{var d=$('submit-dlg');if(d&&d.showModal)d.showModal();}}
      else if(a==='search'){openSearchPop();}
    });
  });
  var aboutLink=footer.querySelector('.footlinks a[href="#about"]');
  if(aboutLink)aboutLink.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    showFootPanel('about',function(fp){
      var p=document.createElement('p');p.className='foot-panel-empty';
      var ap=footer.querySelector('#about');p.textContent=ap?ap.textContent:'America Life Daily — Stories';
      fp.appendChild(p);
    });
  });
})();

/* 9.80 desktop thin sidebar (Islamic Corner / Saved / Categories) */
document.querySelectorAll('[data-side]').forEach(function(b){
  b.addEventListener('click',function(){
    var a=b.dataset.side;
    if(a==='islamic'){setFilter('Islamic Corner');grid.scrollIntoView({behavior:'smooth'});}
    else if(a==='saved'){setFilter('saved');grid.scrollIntoView({behavior:'smooth'});}
    else if(a==='search'){openSearchPop();}
    else if(a==='submit'){if(window.aldOpenSubmit)window.aldOpenSubmit();else{var d=$('submit-dlg');if(d&&d.showModal)d.showModal();}}
  });
});
document.querySelectorAll('[data-side-cat]').forEach(function(b){
  b.addEventListener('click',function(){setFilter(b.dataset.sideCat);grid.scrollIntoView({behavior:'smooth'});});
});

/* ---------- Reader ---------- */
var dlg=$('reader'),fontSize=17;
var progT=null;
function updateProgress(){
  var max=Math.max(1,dlg.scrollHeight-dlg.clientHeight);
  var ratio=Math.min(1,Math.max(0,dlg.scrollTop/max));
  var bar=$('r-progress-bar');if(bar)bar.style.width=Math.round(ratio*100)+'%';
  var it=bySlug(currentSlug);
  if(it){$('r-meta').textContent=(it.author?'by '+it.author:'');}
  return ratio;
}
dlg.addEventListener('scroll',function(){
  dlg.querySelectorAll('.ph.big').forEach(function(f){f.classList.remove('big');});closePhotoLightbox();
  var ratio=updateProgress();
  clearTimeout(progT);progT=setTimeout(function(){saveProgress(ratio);},250);
},{passive:true});
try{fontSize=Math.min(24,Math.max(14,parseInt(localStorage.getItem('ald-stories-font')||'17',10)||17));}catch(e){}
function applyFont(){dlg.style.setProperty('--rfs',fontSize+'px');try{localStorage.setItem('ald-stories-font',String(fontSize));}catch(e){}}
function stopSpeech(){try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}var lb=$('r-listen');lb.textContent='🔊';lb.setAttribute('aria-label','Listen');lb.title='Listen';}
function bySlug(slug){return items.filter(function(it){return it.slug===slug;})[0];}
function openStory(slug,push,resumeRatio){
  var it=bySlug(slug);if(!it)return;
  /* 9.91.85 STORY-TO-STORY AUTO REFRESH LOCK (Tanvir: ek golpo pore
     onno golpo click dile auto refresh hocche na): reader open thaka
     obosthay onno story (related/next/prev) click hole in-page swap
     na kore oi story-r language URL-e full navigation = auto refresh,
     translation notun kore shuru hoy; 9.91.83 first-open reload oi
     page-e ekbar-i hoy, loop nai. English/initial open unchanged. */
  if(push!==false&&dlg.open&&currentSlug&&currentSlug!==slug){
    var _lc=null;try{_lc=localStorage.getItem('ald-stories-lang');}catch(e){}
    if(!_lc){try{var _a=JSON.parse(localStorage.getItem('ald-stories-auto-lang')||'null');if(_a&&_a.code)_lc=_a.code;}catch(e){}}
    if(!_lc)_lc=document.documentElement.lang||'en';
    if(String(_lc).toLowerCase()!=='en'){
      var _m=location.pathname.match(/^\/stories\/([a-z]{2,3}(?:-[a-z]{2,4})?)\/?$/i);
      var _base=_m?('/stories/'+_m[1].toLowerCase()+'/'):('/stories/'+String(_lc).toLowerCase()+'/');
      location.href=_base+'?story='+encodeURIComponent(slug);
      return;
    }
  }
  currentSlug=slug;
  currentIdx=currentList.findIndex(function(x){return x.slug===slug;});
  if(currentIdx<0){currentList=items.slice();currentIdx=currentList.findIndex(function(x){return x.slug===slug;});}
  stopSpeech();recordHistory(it);render();
  $('r-when').textContent=(it.type==='history'?'🏛️ World History · ':'📖 Story · ')+it.category+' · '+it.when;
  $('r-title').textContent=it.title;
  $('r-meta').textContent=(it.author?'by '+it.author:'');
  var body=$('r-body');body.textContent='';
  var mph=mainPhoto(it,true);if(mph)body.appendChild(mph);
  var extras=it.extraImages||[];
  it.body.split(/\n\n+/).forEach(function(par,i){
    var p=document.createElement('p');p.textContent=par;body.appendChild(p);
    extras.filter(function(e){return (e.after||1)===i+1;}).forEach(function(e){
      body.appendChild(photoFigure(e.image,e.alt,e.caption,e.credit,true));});
  });
  extras.filter(function(e){return (e.after||1)>it.body.split(/\n\n+/).length;}).forEach(function(e){
    body.appendChild(photoFigure(e.image,e.alt,e.caption,e.credit,true));});
  body.appendChild(shareBar(it,true));body.appendChild(adSlot());
  applyFont();syncReaderSave();
  $('r-prev').disabled=currentIdx<=0;
  $('r-next').disabled=currentIdx>=currentList.length-1;
  var end=$('r-end');end.textContent='';
  var nextIt=(currentIdx>=0&&currentIdx<currentList.length-1)?currentList[currentIdx+1]:
    items.filter(function(x){return x.slug!==slug&&x.category===it.category;})[0];
  if(nextIt){
    var eh=document.createElement('h3');eh.className='related-head';eh.textContent='▶ Next story';
    var nb=document.createElement('button');nb.type='button';nb.className='next-big';
    var nph=mainPhoto(nextIt,false);if(nph){nph.className='ph ph-thumb';nb.appendChild(nph);}
    var nt=document.createElement('b');nt.textContent=nextIt.title;
    var nm=document.createElement('small');nm.textContent=nextIt.category+' — tap to keep reading';
    nb.append(nt,nm);nb.addEventListener('click',function(){openStory(nextIt.slug);});
    end.append(eh,nb);
  }
  var dn=document.createElement('p');dn.className='donate-end';dn.style.cssText='text-align:center;margin:18px 0 4px';
  dn.innerHTML='Enjoyed this story? <a href="/stories/support.html" style="display:inline-block;padding:7px 16px;border-radius:999px;background:#b3001b;color:#fff;font-weight:700;text-decoration:none">❤️ Donate</a>';
  end.appendChild(dn);
  var rel=$('r-related');rel.textContent='';
  items.filter(function(x){return x.slug!==slug&&(x.category===it.category||x.type===it.type);})
    .slice(0,3).forEach(function(x){
      var b=document.createElement('button');b.type='button';
      var bb=document.createElement('b');bb.textContent=x.title;
      var sm=document.createElement('small');sm.textContent=x.when+' · '+x.category;
      var th=mainPhoto(x,false);if(th)th.className='ph ph-thumb';
      var rt=document.createElement('span');rt.className='reltext';rt.append(bb,sm);
      b.append(th||document.createTextNode(''),rt);
      b.addEventListener('click',function(){openStory(x.slug);dlg.scrollTop=0;});
      rel.appendChild(b);
    });
  if(push!==false){try{history.pushState({story:slug},'','/stories/?story='+encodeURIComponent(slug));}catch(e){}}
  if(!dlg.open&&dlg.showModal)dlg.showModal();
  dlg.scrollTop=0;updateProgress();
  if(resumeRatio){setTimeout(function(){dlg.scrollTop=resumeRatio*(dlg.scrollHeight-dlg.clientHeight);},60);}
  renderStay();
  notifyRendered();
}
function syncReaderSave(){
  if(!currentSlug)return;
  var saved=savedSet().has(currentSlug);
  var sb=$('r-save');if(!sb)return;
  sb.dataset.saveSlug=currentSlug;
  sb.textContent=saved?'✓':'🔖';sb.classList.toggle('saved',saved);
  sb.setAttribute('aria-label',saved?'Saved — tap to remove':'Save');
  sb.title=saved?'Saved':'Save';sb.setAttribute('aria-pressed',saved?'true':'false');
}
function closeReader(){
  saveProgress(updateProgress());renderStay();
  stopSpeech();
  if(dlg.open)dlg.close();
  currentSlug=null;
  try{if(new URLSearchParams(location.search).get('story'))history.pushState({},'','/stories/');}catch(e){}
}
$('r-close').addEventListener('click',closeReader);
/* 9.91.76 Print story with photo (clean print layout in stories.css) */
var rPrint=$('r-print');
if(rPrint)rPrint.addEventListener('click',function(){window.print();});
/* 9.91.27 reader bar = HOME bar copy wiring (LOCKED): the reader header
   is the home header copied verbatim (ids suffixed -r); its buttons act
   exactly as home — Search/Saved/globe/bell close reader then trigger the
   home button in place, Categories panel toggles in place, logo/Stories
   close to home top, News link navigates, brightness forwards to home. */
(function(){
  /* Language pages not yet daily-synced may still carry the old separate
     reader bar: replace it at runtime with a clone of the HOME header. */
  var oldBar=document.querySelector('#reader>header.reader-top');
  if(oldBar){var homeBar=document.querySelector('body>header.top');
    if(homeBar){var clone=homeBar.cloneNode(true);
      clone.querySelectorAll('[id]').forEach(function(el){el.id=el.id+'-r';});
      var wrap=clone.querySelector('#ald-lang-wrap-r');
      if(wrap&&!clone.querySelector('#ald-lang-btn-r')){
        var gb=document.createElement('button');gb.type='button';gb.id='ald-lang-btn-r';
        gb.className='ald-lang-btn notranslate';gb.setAttribute('translate','no');
        gb.setAttribute('aria-label','Choose your language');gb.textContent='🌐';
        wrap.insertBefore(gb,wrap.firstChild);}
      oldBar.replaceWith(clone);}}
  var rh=document.querySelector('#reader>header.top');if(!rh)return;
  function go(id){closeReader();setTimeout(function(){var b=$(id);if(b)b.click();},60);}
  rh.querySelectorAll('a.logo,a.active').forEach(function(a){
    a.addEventListener('click',function(e){e.preventDefault();var home=a.getAttribute('href')||location.pathname;closeReader();try{history.pushState({},'',home);}catch(x){}window.scrollTo(0,0);});});
  var sb=$('top-search-r');if(sb)sb.addEventListener('click',function(){go('top-search');});
  var sv=$('top-saved-r');if(sv)sv.addEventListener('click',function(){go('top-saved');});
  var lb=$('ald-lang-btn-r');if(lb)lb.addEventListener('click',function(){closeReader();setTimeout(function(){var p=$('ald-lang-panel'),b=$('ald-lang-btn');if(b&&(!p||p.hidden))b.click();},60);}); /* reader globe: 9.91.50 state restored 9.91.52, relocked */
  var bb=$('ald-bell-r');
  if(bb){if(!$('ald-bell'))bb.classList.add('ald-bell-hide');
    bb.addEventListener('click',function(){go('ald-bell');});}
  var cb=$('cat-btn-r'),cp=$('cat-panel-r');
  if(cb&&cp){
    cb.addEventListener('click',function(e){e.stopPropagation();
      cp.hidden=!cp.hidden;cb.setAttribute('aria-expanded',String(!cp.hidden));});
    document.addEventListener('click',function(e){
      if(!cp.hidden&&!cp.contains(e.target)){cp.hidden=true;cb.setAttribute('aria-expanded','false');}});
    cp.querySelectorAll('[data-cat]').forEach(function(b){
      b.addEventListener('click',function(){cp.hidden=true;cb.setAttribute('aria-expanded','false');
        closeReader();setFilter(b.dataset.cat);grid.scrollIntoView({behavior:'smooth'});});});
  }
  var tb=$('ald-theme-btn-r');
  function tpref(){try{var p=localStorage.getItem('ald-theme-pref-v2');return(p==='dark'||p==='light')?p:'system';}catch(e){return 'system';}}
  function tshow(){if(tb){tb.textContent={system:'🌓',dark:'🌙',light:'☀️'}[tpref()];
    tb.title='Theme: '+tpref();tb.setAttribute('aria-label','Theme: '+tpref()+'. Tap to change');}}
  tshow();
  if(tb)tb.addEventListener('click',function(){var hb=$('ald-theme-btn');if(hb)hb.click();tshow();wake();});
  /* same dim-after-3.5s as home brightness/globe */
  var dimT=null;
  function scheduleDim(){clearTimeout(dimT);dimT=setTimeout(function(){
    if(tb)tb.classList.add('ald-theme-dim');if(lb)lb.classList.add('ald-lang-dim');},3500);}
  function wake(){if(tb)tb.classList.remove('ald-theme-dim');
    if(lb)lb.classList.remove('ald-lang-dim');scheduleDim();}
  if(lb)lb.addEventListener('click',wake);
  dlg.addEventListener('scroll',function(){if(tb&&tb.classList.contains('ald-theme-dim'))wake();},{passive:true});
  scheduleDim();
})();

dlg.addEventListener('cancel',function(){stopSpeech();currentSlug=null;try{history.pushState({},'','/stories/');}catch(e){}});
/* 9.91.4 full-page reader: no backdrop-click close; X/Escape only */
/* 9.91.103 READER END HOME LOCK (Tanvir: golpo sheshe serial next + home/menu button): Home/All Stories between Previous/Next, injected so every language page gets it; click closes reader back to story list/home in reader language. Only this unlock relocked. */
/* 9.91.112 READER HOME ANCHOR LOCK: real anchor (href works even if JS fails / Translate wraps text); handler ALWAYS attached — old code returned early when markup button existed, leaving it dead. */
(function(){var nav=document.querySelector('#reader .r-nav');if(!nav)return;
  var m=location.pathname.match(/^\/stories\/([a-z]{2,3}(?:-[a-z]{2,4})?)\/?$/i);
  var home=m?('/stories/'+m[1].toLowerCase()+'/'):'/stories/';
  var hb=$('r-home');
  if(!hb||hb.tagName!=='A'){var a=document.createElement('a');a.id='r-home';
    a.textContent=(hb&&hb.textContent.trim())||'🏠 Home';
    if(hb)hb.replaceWith(a);else{var nx=$('r-next');if(nx)nav.insertBefore(a,nx);else nav.appendChild(a);}
    hb=a;}
  hb.href=home;hb.setAttribute('aria-label','Home — all stories');
  hb.addEventListener('click',function(e){e.preventDefault();closeReader();
    try{history.pushState({},'',home);}catch(x){}window.scrollTo(0,0);});})();
$('r-prev').addEventListener('click',function(){if(currentIdx>0)openStory(currentList[currentIdx-1].slug);});
$('r-next').addEventListener('click',function(){if(currentIdx<currentList.length-1)openStory(currentList[currentIdx+1].slug);});
$('r-save').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(currentSlug)toggleSave(currentSlug);});
$('r-share').addEventListener('click',function(){var it=bySlug(currentSlug);if(it)share(it);});

/* 9.83 eye comfort: Normal -> Sepia -> Night, remembered; font A-/A+ already */
var comfort='normal';try{comfort=localStorage.getItem('ald-stories-comfort')||'normal';}catch(e){}
function applyComfort(){dlg.classList.remove('comfort-sepia','comfort-night');
  if(comfort==='sepia')dlg.classList.add('comfort-sepia');
  if(comfort==='night')dlg.classList.add('comfort-night');
  var b=$('r-comfort');if(b){b.textContent=comfort==='sepia'?'📖':'🌙';var cl=comfort==='night'?'Night':'Eye Comfort';b.setAttribute('aria-label',cl);b.title=cl;}
  try{localStorage.setItem('ald-stories-comfort',comfort);}catch(e){}}
if($('r-comfort'))$('r-comfort').addEventListener('click',function(){
  comfort=comfort==='normal'?'sepia':comfort==='sepia'?'night':'normal';applyComfort();});
applyComfort();
$('r-font-up').addEventListener('click',function(){fontSize=Math.min(24,fontSize+1);applyFont();});
$('r-font-down').addEventListener('click',function(){fontSize=Math.max(14,fontSize-1);applyFont();});
/* Listen speaks the VISIBLE (translated) story in the selected language.
   Language comes from the frozen module's saved keys / page lang — the
   translate files themselves are not touched. Date and uploader/byline
   are never read: only the visible title + body paragraphs. */
function speechLang(){
  var code=null;
  try{code=localStorage.getItem('ald-stories-lang');}catch(e){}
  if(!code){try{var a=JSON.parse(localStorage.getItem('ald-stories-auto-lang')||'null');if(a&&a.code)code=a.code;}catch(e){}}
  if(!code&&document.documentElement.lang)code=document.documentElement.lang;
  if(!code){var m=document.cookie.match(/(?:^|; *)googtrans=\/[^/]+\/([^;]+)/);if(m)code=decodeURIComponent(m[1]);}
  code=String(code||'en').trim();
  var map={bn:'bn-BD',en:'en-US',ar:'ar-SA',hi:'hi-IN',ur:'ur-PK',iw:'he-IL',he:'he-IL',
    jw:'jv-ID',tl:'fil-PH',in:'id-ID','zh-CN':'zh-CN','zh-TW':'zh-TW','mni-Mtei':'mni-IN'};
  if(map[code])return map[code];
  return code.indexOf('-')>0?code:code.toLowerCase();
}
function pickVoice(lang){
  var voices=[];try{voices=speechSynthesis.getVoices()||[];}catch(e){}
  var want=lang.toLowerCase(),base=want.split('-')[0];
  return voices.filter(function(x){return String(x.lang||'').toLowerCase().replace('_','-')===want;})[0]||
    voices.filter(function(x){return String(x.lang||'').toLowerCase().split(/[-_]/)[0]===base;})[0]||null;
}
function visibleStoryText(it){
  var titleEl=$('r-title');
  var title=titleEl?(titleEl.innerText||titleEl.textContent||'').trim():'';
  var paras=[];
  document.querySelectorAll('#r-body > p').forEach(function(p){
    var t=(p.innerText||p.textContent||'').replace(/\s+/g,' ').trim();
    if(t)paras.push(t);
  });
  if(!title)title=it.title;
  if(!paras.length)paras=[it.body.replace(/\n+/g,' ')];
  return title+'. '+paras.join(' ');
}
var listenWaitT=null;
$('r-listen').addEventListener('click',function(){
  var it=bySlug(currentSlug);if(!it)return;
  if(!window.speechSynthesis){toast('Listening is not supported in this browser.');return;}
  if(speechSynthesis.speaking||speechSynthesis.pending||listenWaitT){
    clearTimeout(listenWaitT);listenWaitT=null;stopSpeech();return;}
  var lang=speechLang();
  /* Country/manual language: if translation has not reached the reader
     yet (visible title still original English), wait briefly so voice
     reads the translated story, not English in a Bangla voice. */
  var tries=0;
  (function start(){
    var titleEl=$('r-title');
    var vis=titleEl?(titleEl.innerText||titleEl.textContent||'').trim():'';
    if(lang.split('-')[0]!=='en'&&vis===it.title&&tries<8){
      tries++;$('r-listen').textContent='⏳';$('r-listen').setAttribute('aria-label','Listen');$('r-listen').title='Listen';
      listenWaitT=setTimeout(start,400);return;
    }
    listenWaitT=null;
    speakVisible(it,lang);
  })();
});
function speakVisible(it,lang){
  var text=visibleStoryText(it);
  /* Chunk long stories: some phone browsers cut one very long utterance. */
  var chunks=text.match(/[^.!?।…]+[.!?।…]+["'”’)]*\s*|[^.!?।…]+$/g)||[text];
  var queue=[],buf='';
  chunks.forEach(function(c){
    if((buf+c).length>220&&buf){queue.push(buf);buf=c;}else buf+=c;
  });
  if(buf.trim())queue.push(buf);
  var voice=pickVoice(lang);
  queue.forEach(function(part,i){
    var u=new SpeechSynthesisUtterance(part.trim());
    u.lang=lang;u.rate=0.95;
    if(voice)u.voice=voice;
    if(i===queue.length-1){u.onend=stopSpeech;u.onerror=stopSpeech;}
    speechSynthesis.speak(u);
  });
  $('r-listen').textContent='⏹';$('r-listen').setAttribute('aria-label','Stop');$('r-listen').title='Stop';
}
if(window.speechSynthesis&&speechSynthesis.addEventListener){
  speechSynthesis.addEventListener('voiceschanged',function(){});/* warm voice list */
  try{speechSynthesis.getVoices();}catch(e){}
}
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
/* 🌐 language button/panel: owned entirely by the separate Stories
   language module (ald-stories-translate.js/.css). Do not add language
   logic or data here. */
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
  /* Version 9.14: once notifications are on / reader allowed, bell AND any
     check indicator are removed permanently — no check status is ever shown.
     Not subscribed, permission default/denied: bell stays visible to enable. */
  function markOn(){try{localStorage.setItem('ald-stories-notif-on','1');}catch(e){}btn.classList.add('ald-bell-hide');btn.style.display='none';btn.setAttribute('aria-hidden','true');if(btn.parentNode)btn.parentNode.removeChild(btn);}
  function markOff(){try{localStorage.removeItem('ald-stories-notif-on');}catch(e){}btn.textContent='🔔';btn.title='Get news notifications';btn.classList.remove('ald-bell-hide');btn.style.display='';btn.removeAttribute('aria-hidden');}
  function regSW(){return navigator.serviceWorker.register('/sw.js',{scope:'/'});}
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
  var wasOn=false;try{wasOn=localStorage.getItem('ald-stories-notif-on')==='1';}catch(e){}
  if(wasOn){markOn();}
  else if('Notification' in window&&Notification.permission==='granted'){
    /* 9.36: already allowed/subscribed — bell gone permanently, no flash,
       never reshown. Only not-subscribed (default/denied) readers see it. */
    markOn();
  }
})();
/* Scroll button: one dim round button, same place/behaviour as news */
(function(){
  var b=document.createElement('button');b.type='button';b.className='ald-scroll-fab notranslate';b.setAttribute('translate','no');
  document.body.appendChild(b);
  var idle=null,scrollT=null;
  function maxY(){return dlg.open?Math.max(1,dlg.scrollHeight-dlg.clientHeight):Math.max(1,document.documentElement.scrollHeight-window.innerHeight);}
  function upd(){var y=dlg.open?dlg.scrollTop:(window.scrollY||0);var down=(y/maxY())<0.5;b.textContent=down?'↓':'↑';b.title=down?'Go to bottom':'Back to top';b.setAttribute('aria-label',b.title);b.dataset.dir=down?'down':'up';}
  function dim(){clearTimeout(idle);idle=setTimeout(function(){b.classList.remove('ald-scroll-bright');},2500);}
  upd();dim();
  window.addEventListener('scroll',function(){upd();b.classList.add('ald-scroll-active');clearTimeout(scrollT);scrollT=setTimeout(function(){b.classList.remove('ald-scroll-active');upd();},900);},{passive:true});
  window.addEventListener('resize',upd);dlg.addEventListener('scroll',upd,{passive:true});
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
  b.setAttribute('aria-label','Install app');b.title='Install app';b.className='ald-install-hide notranslate';b.setAttribute('translate','no');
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

/* Version 9: approved reader stories from the SEPARATE Stories
   Supabase (submit.js fetches; no newspaper data involved). */
document.addEventListener('ald-stories-approved',function(e){
  /* 9.91.65 SPEED LOCK: cached first, fresh copy updates same slug in place */
  var updated=false;
  (e.detail||[]).forEach(function(it){var ex=bySlug(it.slug);
    if(ex){Object.assign(ex,it); /* 9.91.102 robot expansion overrides short seed same slug */ex._seq=100000+(Date.parse(it.added||'')||Date.now())/1000;updated=true;}});
  var fresh=(e.detail||[]).filter(function(it){return !bySlug(it.slug);});
  if(!fresh.length){if(updated){renderFeatured();render();renderStay();}return;}
  fresh.forEach(function(it){it._seq=100000+(Date.parse(it.added||'')||Date.now())/1000;});
  items=fresh.concat(items);
  /* 9.91.54: backend stories top of All Stories list + sidebar rebuild */
  var ul=document.querySelector('.allstories ul');
  if(ul)fresh.slice().sort(function(a,b){return b._seq-a._seq;}).reverse().forEach(function(it){
    if(ul.querySelector('a[href*="story='+it.slug+'"]'))return;
    var li=document.createElement('li'),a=document.createElement('a');
    a.className='rowlink';a.href='/stories/?story='+encodeURIComponent(it.slug);
    if(it.image){var im=document.createElement('img');im.className='rowphoto';im.loading='lazy';im.alt='';
      im.src=/^(data:|https?:)/.test(it.image)?it.image:'/stories/'+it.image;a.appendChild(im);}
    var tx=document.createElement('span');tx.className='rowtext';
    var bb=document.createElement('b');bb.textContent=it.title;
    var sm=document.createElement('span');sm.textContent=it.when||it.category||'';
    tx.append(bb,sm);a.appendChild(tx);li.appendChild(a);ul.insertBefore(li,ul.firstChild);});
  document.querySelectorAll('.side-fill').forEach(function(e){e.remove();});
  renderFeatured();render();renderStay();
  var slug=new URLSearchParams(location.search).get('story');
  if(slug&&bySlug(slug)&&!dlg.open)openStory(slug,false);
});

document.addEventListener('ald-stories-hidden',function(e){
  var hide=new Set(e.detail||[]);
  items=items.filter(function(it){return !hide.has(it.slug);});
  renderFeatured();render();renderStay();});
renderFeatured();
render();
renderStay();
var startSlug=new URLSearchParams(location.search).get('story');
if(startSlug&&bySlug(startSlug))openStory(startSlug,false);
})();

/* 9.47 copyright year auto-updates every year */
document.querySelectorAll('.copyright').forEach(function(e){e.textContent='© '+new Date().getFullYear()+' America Life Daily — Stories. All rights reserved.';});

/* 9.89 small Submit icon like News, hides on scroll down */
(function(){
  if(document.querySelector('.ald-stories-submit-fab'))return;
  var fab=document.createElement('button');fab.type='button';
  fab.className='ald-stories-submit-fab notranslate';fab.id='ald-stories-submit-fab';
  fab.setAttribute('aria-label','Submit Your Story');fab.title='Submit Your Story';
  fab.innerHTML='<span aria-hidden="true">\u270e</span>';
  document.body.appendChild(fab);
  fab.addEventListener('click',function(){
    if(window.aldOpenSubmit)window.aldOpenSubmit();
    else{var d=document.getElementById('submit-dlg');if(d&&d.showModal)d.showModal();}
  });
  var timer=null,lastY=window.scrollY||0;
  function schedule(){clearTimeout(timer);timer=setTimeout(function(){fab.classList.add('ald-submit-mini');},6000);}
  function show(){fab.classList.remove('ald-submit-hidden');fab.classList.remove('ald-submit-mini');schedule();}
  schedule();
  fab.addEventListener('mouseenter',show);fab.addEventListener('focus',show);
  window.addEventListener('scroll',function(){
    var y=window.scrollY||0;
    if(y>lastY+8&&y>80){fab.classList.add('ald-submit-hidden');clearTimeout(timer);}
    else if(y<lastY-8){show();}
    lastY=y;
  },{passive:true});
})();

/* 9.91.92 IMAGE LOADING SPINNER LOCK */
(function(){function watch(img){if(!img||img.dataset.aldSpin)return;img.dataset.aldSpin='1';if(img.complete&&img.naturalWidth)return;var box=img.closest('.ph,.phbox,figure')||img.parentElement;if(!box)return;box.classList.add('ald-spin');function done(){box.classList.remove('ald-spin');}img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});setTimeout(done,15000);}
function scan(r){(r.querySelectorAll?r.querySelectorAll('img'):[]).forEach(watch);}
scan(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.tagName==='IMG')watch(n);scan(n);}});});}).observe(document.documentElement,{childList:true,subtree:true});})();

/* 9.91.99 WAKE LOCK LOCK: load the separate wake-lock module on every
   home/language page (they all load stories.js) without regenerating
   186 language pages in one push. Module holds screen ONLY while
   read-aloud voice plays; visual reading never holds it. */
(function(){if(window.__aldStoriesWakeLock||document.querySelector('script[src*="ald-stories-wakelock.js"]'))return;var s=document.createElement('script');s.src='/stories/ald-stories-wakelock.js?v=9.91.99';s.defer=true;document.head.appendChild(s);})();

/* 9.91.107 TOPBAR NO STORIES BIGGER SEARCH LOCK: runtime remove Stories option (keep News) + add Games/Submit/Support to older language pages. */
(function(){try{document.querySelectorAll('header.top .bar').forEach(function(bar){
 bar.querySelectorAll('.top-stories').forEach(function(a){a.remove();});
 var sp=bar.querySelector('#top-search span,#top-search-r span');if(sp&&sp.textContent.trim()==='Search')sp.textContent='Search stories…';
 if(!bar.querySelector('.top-games')){bar.insertAdjacentHTML('beforeend','<a class="top-games" href="/stories/#ald-quiz">🎮 Games</a><button type="button" class="top-submit">✍️ Submit Story</button><a class="top-support" href="/stories/support.html">❤️ Support</a>');}
});document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.top-submit');if(!b)return;
 if(window.aldOpenSubmit)window.aldOpenSubmit();else{var d=document.getElementById('submit-dlg');if(d&&d.showModal)d.showModal();else location.href='/stories/?submit=1';}});if(new URLSearchParams(location.search).get('submit')==='1')setTimeout(function(){if(window.aldOpenSubmit)window.aldOpenSubmit();},600);}catch(e){}})();

/* 9.91.108 CORNER AUTOHIDE LOCK loader: brightness+globe scroll autohide on every Stories page incl. old language pages. */
(function(){if(window.__aldCornerAutohide||document.querySelector('script[src*="ald-stories-corner-autohide.js"]'))return;var s=document.createElement('script');s.src='/stories/ald-stories-corner-autohide.js?v=9.91.108';s.defer=true;document.head.appendChild(s);})();
