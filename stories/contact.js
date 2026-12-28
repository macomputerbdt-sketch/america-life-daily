/* Stories 9.91.59 contact optional photo (preview, canvas light EXIF-stripped, Admin Messages; no photo still works). 9.10 contact: separate Stories Supabase only. Sender email is
   admin-only, never public. Graceful message if SQL not run yet. */
(function(){
"use strict";
var CFG=window.ALD_STORIES_SUPABASE||{};
function $(id){return document.getElementById(id);}
try{var q=new URLSearchParams(location.search);var subj=q.get('subject');
 if(subj&&$('cf-subject'))$('cf-subject').value=subj.slice(0,160);
 if(subj&&/advertise/i.test(subj)&&$('cf-message')&&!$('cf-message').value)
  $('cf-message').value='Hello, I want to place an advertisement on America Life Daily — Stories. Please tell me the details.';}catch(e){}
var photoData='';
var photoInput=$('cf-photo');
if(photoInput)photoInput.addEventListener('change',function(){
  photoData='';var f=photoInput.files&&photoInput.files[0];var prev=$('cf-photo-preview');
  if(prev)prev.hidden=true;
  if(!f)return;
  if(!/^image\//.test(f.type)){$('cf-msg').textContent='Please choose a photo file.';photoInput.value='';return;}
  var url=URL.createObjectURL(f),img=new Image();
  img.onload=function(){URL.revokeObjectURL(url);
    var scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
    var cv=document.createElement('canvas');
    cv.width=Math.max(1,Math.round(img.naturalWidth*scale));
    cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    var q=0.82;photoData=cv.toDataURL('image/jpeg',q);
    while(photoData.length>125000&&q>0.4){q-=0.12;photoData=cv.toDataURL('image/jpeg',q);}
    if(prev){prev.src=photoData;prev.hidden=false;}
    $('cf-msg').textContent='📷 Photo ready ('+Math.round(photoData.length*0.75/1024)+' KB).';
  };
  img.onerror=function(){URL.revokeObjectURL(url);$('cf-msg').textContent='That photo could not be read. Message can still be sent without it.';photoInput.value='';};
  img.src=url;
});
$('contact-form').addEventListener('submit',function(e){
  e.preventDefault();
  var msg=$('cf-msg');
  if($('cf-website').value)return; /* honeypot */
  var name=$('cf-name').value.trim(),email=$('cf-email').value.trim(),
      subject=$('cf-subject').value.trim(),message=$('cf-message').value.trim();
  if(name.length<2||email.indexOf('@')<1||subject.length<3||message.length<10){
    msg.textContent='Please fill every box (message at least 10 characters).';return;}
  if(!CFG.url||!CFG.publishableKey){msg.textContent='Contact is being set up. Please try again later.';return;}
  $('cf-send').disabled=true;msg.textContent='Sending…';
  fetch(CFG.url+'/rest/v1/rpc/ald_stories_contact_submit',{method:'POST',
    headers:{'apikey':CFG.publishableKey,'Authorization':'Bearer '+CFG.publishableKey,'Content-Type':'application/json'},
    body:JSON.stringify({p_name:name,p_email:email,p_subject:subject,p_message:message,p_photo_data:photoData||null})})
  .then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t);}catch(e){}
    if(r.ok&&j&&j.ok){msg.textContent='✅ Message sent! We will reply to your email.';
      $('contact-form').reset();photoData='';var pv=$('cf-photo-preview');if(pv)pv.hidden=true;}
    else if((r.status===404||(j&&j.code==='PGRST202'))&&!photoData){
      /* photo SQL not run yet: no-photo message still works via old RPC */
      return fetch(CFG.url+'/rest/v1/rpc/ald_stories_contact_submit',{method:'POST',
        headers:{'apikey':CFG.publishableKey,'Authorization':'Bearer '+CFG.publishableKey,'Content-Type':'application/json'},
        body:JSON.stringify({p_name:name,p_email:email,p_subject:subject,p_message:message})})
      .then(function(r2){return r2.text().then(function(t2){var j2=null;try{j2=JSON.parse(t2);}catch(e){}
        if(r2.ok&&j2&&j2.ok){msg.textContent='✅ Message sent! We will reply to your email.';$('contact-form').reset();}
        else msg.textContent=(j2&&(j2.error||j2.message))||'Contact is being set up. Please try again a little later.';});});
    }
    else if(r.status===404||(j&&j.code==='PGRST202')){
      msg.textContent='Photo sending is being set up — please send again without photo, or try a little later.';}
    else msg.textContent=(j&&(j.error||j.message))||'Could not send. Please try again.';
  });})
  .catch(function(){msg.textContent='Could not send. Please check internet and try again.';})
  .then(function(){$('cf-send').disabled=false;});
});
})();
