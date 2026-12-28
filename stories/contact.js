/* Stories 9.10 contact: separate Stories Supabase only. Sender email is
   admin-only, never public. Graceful message if SQL not run yet. */
(function(){
"use strict";
var CFG=window.ALD_STORIES_SUPABASE||{};
function $(id){return document.getElementById(id);}
try{var q=new URLSearchParams(location.search);var subj=q.get('subject');
 if(subj&&$('cf-subject'))$('cf-subject').value=subj.slice(0,160);
 if(subj&&/advertise/i.test(subj)&&$('cf-message')&&!$('cf-message').value)
  $('cf-message').value='Hello, I want to place an advertisement on America Life Daily — Stories. Please tell me the details.';}catch(e){}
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
    body:JSON.stringify({p_name:name,p_email:email,p_subject:subject,p_message:message})})
  .then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t);}catch(e){}
    if(r.ok&&j&&j.ok){msg.textContent='✅ Message sent! We will reply to your email.';
      $('contact-form').reset();}
    else if(r.status===404||(j&&j.code==='PGRST202')){
      msg.textContent='Contact is being set up. Please try again a little later.';}
    else msg.textContent=(j&&(j.error||j.message))||'Could not send. Please try again.';
  });})
  .catch(function(){msg.textContent='Could not send. Please check internet and try again.';})
  .then(function(){$('cf-send').disabled=false;});
});
})();
