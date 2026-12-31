/* Stories Version 9.4: Submit Story (like newspaper Submit News) +
   approved reader stories. Backend: SEPARATE Stories Supabase project
   (submit-config.js) — never the newspaper project/tables/data.
   Language module untouched; new text re-translates via the existing
   ald-stories-rendered hook. */
(function(){
"use strict";
var CFG=window.ALD_STORIES_SUPABASE||{};
var READY=!!(CFG.url&&CFG.publishableKey);
function $(id){return document.getElementById(id);}
function rpc(name,body){
  return fetch(CFG.url+'/rest/v1/rpc/'+name,{method:'POST',
    headers:{'apikey':CFG.publishableKey,'Authorization':'Bearer '+CFG.publishableKey,
             'Content-Type':'application/json'},
    body:JSON.stringify(body||{})}).then(function(r){
      return r.json().catch(function(){return null;}).then(function(j){
        if(!r.ok)throw new Error(((j&&(j.error||j.message||j.code))||('HTTP '+r.status))+(j&&j.code&&(j.error||j.message)?' ('+j.code+')':''));
        return j;});});
}
function notify(){try{document.dispatchEvent(new CustomEvent('ald-stories-rendered'));}catch(e){}}

/* ---- Approved reader stories merge into the library ---- */
function excerpt(body){var t=body.replace(/\s+/g,' ').trim();
  return t.length>180?t.slice(0,177)+'…':t;}
function fmtDate(iso){try{return new Date(iso).toLocaleDateString('en-GB',
  {day:'numeric',month:'long',year:'numeric'});}catch(e){return '';}}
if(READY){
  rpc('ald_stories_hidden',{}).then(function(slugs){
    if(Array.isArray(slugs)&&slugs.length)
      document.dispatchEvent(new CustomEvent('ald-stories-hidden',{detail:slugs}));
  }).catch(function(){});
  /* 9.91.65 SPEED LOCK: cached Staff/backend stories show instantly,
     fresh copy updates in background (no slow blank/delayed Latest). */
  try{var cached=JSON.parse(localStorage.getItem('ald-stories-approved-cache-v1')||'[]');
    if(Array.isArray(cached)&&cached.length)
      document.dispatchEvent(new CustomEvent('ald-stories-approved',{detail:cached}));}catch(e){}
  /* 9.91.114 GITHUB FALLBACK LOCK (Tanvir 2027-01-01: Supabase bandwidth
     restricted, GitHub fallback chalu): Supabase fail/empty hole static
     fallback-stories.json (public Staff story fields only, GitHub Pages)
     theke golpo ashe; merge dedupe by slug (stories.js handler), Supabase
     fire ele backend copy same slug override kore, duplicate hoy na.
     Private data (email/contact/admin/visitor) kokhono fallback-e na. */
  function loadFallback(){
    fetch('/stories/fallback-stories.json',{cache:'no-cache'})
      .then(function(r){return r.ok?r.json():[];})
      .then(function(rows){
        if(!Array.isArray(rows)||!rows.length)return;
        var items=rows.map(function(r){
          return {slug:r.slug,community:false,backend:true,fallback:true,type:'story',
            category:/islamic/i.test(r.category||'')?'Islamic Corner':(r.category==='Other'?'Kindness':r.category),
            title:r.title,aka:r.aka||'',when:r.when||'',year:new Date(r.added||Date.now()).getFullYear(),
            added:r.added||new Date().toISOString(),published:null,
            summary:r.summary||excerpt(r.body||''),body:r.body,author:'Stories Staff',
            image:r.photo||r.photo_url||null,imageAlt:r.alt||r.title,
            imageCaption:r.caption||null,imageCredit:r.credit||'Stories Staff',
            source:r.source||null,sources:r.sources||null,ogImage:r.photo_url||null};
        });
        document.dispatchEvent(new CustomEvent('ald-stories-approved',{detail:items}));
      }).catch(function(){});
  }
  rpc('ald_stories_approved',{}).then(function(rows){
    if(!Array.isArray(rows)||!rows.length){loadFallback();return;}
    var items=rows.map(function(r){
      /* 9.91.36 robot Staff stories (is_robot) show exactly like built-in:
         own slug, aka search, summary, credit/caption, deep link ?story=slug.
         Reader stories keep reader-<id>. */
      return {slug:r.slug||('reader-'+r.id),community:!r.is_robot,backend:true,type:'story',
        category:/islamic/i.test(r.category||'')?'Islamic Corner':(r.category==='Other'?'Kindness':r.category), /* 9.69 approved Islamic post -> Islamic Corner */
        title:r.title,aka:r.aka||'',when:r.when_text||fmtDate(r.reviewed_at),
        year:new Date(r.reviewed_at).getFullYear(),added:r.reviewed_at,
        published:r.published_date||null,
        summary:r.summary||excerpt(r.body),body:r.body,author:r.author_name,
        image:r.photo_data||r.photo_url||null,imageAlt:r.image_alt||r.title,
        imageCaption:r.image_caption||null,
        imageCredit:r.image_credit||r.author_name,source:r.source_url||null,
        sources:r.sources||null,ogImage:r.photo_url||null};
    });
    try{localStorage.setItem('ald-stories-approved-cache-v1',JSON.stringify(items));}catch(e){}
    document.dispatchEvent(new CustomEvent('ald-stories-approved',{detail:items}));
  }).catch(function(){loadFallback();});
}

/* ---- Submit Story form ---- */
var openBtn=$('submit-story-btn'),dlg=$('submit-dlg');
if(!dlg)return;
var photoData=null;
function openSubmit(){try{if(dlg.showModal&&!dlg.open)dlg.showModal();}catch(e){}notify();}
window.aldOpenSubmit=openSubmit;
if(openBtn)openBtn.addEventListener('click',openSubmit);
$('submit-close').addEventListener('click',function(){dlg.close();});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});

/* Photo: resize/compress in browser to <=100KB, EXIF stripped by
   canvas re-encode (same approach as newspaper, tighter cap). */
$('ss-photo').addEventListener('change',function(){
  var f=this.files&&this.files[0],note=$('ss-photo-note'),prev=$('ss-preview');
  photoData=null;prev.hidden=true;
  if(!f)return;
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)){note.textContent='Please choose a JPG, PNG or WebP photo.';return;}
  if(f.size>8*1024*1024){note.textContent='Photo is too large (max 8 MB).';return;}
  var img=new Image(),url=URL.createObjectURL(f);
  img.onload=function(){
    URL.revokeObjectURL(url);
    var sizes=[1000,850,700,550,450],qualities=[0.78,0.65,0.52,0.42,0.34],out=null;
    for(var s=0;s<sizes.length&&!out;s++){
      var scale=Math.min(1,sizes[s]/Math.max(img.width,img.height));
      var c=document.createElement('canvas');
      c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
      var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
      x.drawImage(img,0,0,c.width,c.height);
      for(var q=0;q<qualities.length;q++){
        var d=c.toDataURL('image/jpeg',qualities[q]);
        if(d.length<=133000){out=d;break;} /* ~100KB binary */
      }
    }
    if(!out){note.textContent='Could not shrink this photo enough. Try another.';return;}
    photoData=out;prev.src=out;prev.hidden=false;
    note.textContent='Photo ready — about '+Math.round(out.length*0.75/1024)+' KB.';
    notify();
  };
  img.onerror=function(){URL.revokeObjectURL(url);note.textContent='Could not read this photo.';};
  img.src=url;
});

$('submit-form').addEventListener('submit',function(e){
  e.preventDefault();
  var msg=$('ss-msg'),btn=$('ss-send');
  function fail(t){msg.textContent=t;msg.className='ss-msg err';notify();}
  if($('ss-website').value)return; /* honeypot */
  var title=$('ss-title').value.trim(),body=$('ss-body').value.trim(),
      author=$('ss-author').value.trim(),email=$('ss-email').value.trim(),
      source=$('ss-source').value.trim(),cat=$('ss-category').value;
  if(title.length<3)return fail('Please write a story title.');
  if(body.length<200)return fail('Your story is a little short — please write at least 200 characters.');
  if(!author)return fail('Please write your name or pen name.');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail('That email does not look right.');
  if(source&&!/^https:\/\//.test(source))return fail('Source link must start with https://');
  if(!READY)return fail('Story submission is not open yet. Please come back soon.');
  btn.disabled=true;msg.textContent='Sending…';msg.className='ss-msg';
  rpc('ald_stories_submit',{p_title:title,p_category:cat,p_body:body,
    p_author:author,p_email:email||null,p_photo:photoData,p_source:source||null})
  .then(function(r){
    btn.disabled=false;
    if(r&&r.ok){
      $('submit-form').reset();photoData=null;$('ss-preview').hidden=true;
      msg.textContent='Thank you! Your story was received. It will appear on Stories after review.';
      msg.className='ss-msg ok';
    }else fail((r&&(r.error||r.message||r.code))||'Could not send. Please try again.');
    notify();
  }).catch(function(e){btn.disabled=false;fail((e&&e.message)||'Could not send. Please check your internet and try again.');});
});
})();
