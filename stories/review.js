/* Stories Version 9 review: separate Stories Supabase only.
   Password checked server-side (bcrypt hash), memory-only here.
   First-run claim: if no password is set yet, show the set-password
   form (ald_stories_set_admin); Tanvir claims immediately after setup. */
(function(){
"use strict";
var CFG=window.ALD_STORIES_SUPABASE||{},pw='';
function $(id){return document.getElementById(id);}
function rpc(name,body){
  return fetch(CFG.url+'/rest/v1/rpc/'+name,{method:'POST',
    headers:{'apikey':CFG.publishableKey,'Authorization':'Bearer '+CFG.publishableKey,
             'Content-Type':'application/json'},
    body:JSON.stringify(body)}).then(function(r){return r.json();});
}
function el(tag,text,cls){var e=document.createElement(tag);
  if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function decide(id,decision,reason){
  rpc('ald_stories_admin_decide',{p_password:pw,p_id:id,p_decision:decision,p_reason:reason||null})
    .then(function(r){if(r&&r.ok)load();else alert((r&&r.error)||'Failed');});
}
function render(data){
  var list=$('review-list');list.textContent='';
  if(!data.items.length)list.appendChild(el('p','No stories waiting. 🎉'));
  data.items.forEach(function(s){
    var c=el('article',null,'review-card');
    c.appendChild(el('h3',s.title));
    c.appendChild(el('p',s.category+' · by '+s.author_name+
      (s.contact_email?' · '+s.contact_email:'')+' · '+new Date(s.created_at).toLocaleString()));
    if(s.photo_data&&/^data:image\/jpeg;base64,/.test(s.photo_data)){
      var img=document.createElement('img');img.src=s.photo_data;img.alt=s.title;c.appendChild(img);}
    c.appendChild(el('div',s.body,'body'));
    if(s.source_url&&/^https:\/\//.test(s.source_url)){
      var a=el('a','Source: '+s.source_url);a.href=s.source_url;a.target='_blank';a.rel='noopener';
      c.appendChild(a);}
    var act=el('div',null,'review-actions');
    var ap=el('button','✓ Approve','btn-approve');
    ap.addEventListener('click',function(){decide(s.id,'approved');});
    var rj=el('button','✕ Reject','btn-reject');
    rj.addEventListener('click',function(){
      var reason=prompt('Rejection reason (required):');
      if(reason&&reason.trim().length>=3)decide(s.id,'rejected',reason.trim());
      else if(reason!==null)alert('A rejection reason is required.');});
    act.append(ap,rj);c.appendChild(act);list.appendChild(c);
  });
  function simple(id,head,rows,extra){
    var box=$(id);box.textContent='';$(head).hidden=!rows.length;
    rows.forEach(function(s){
      var c=el('article',null,'review-card');
      c.appendChild(el('b',s.title));
      c.appendChild(el('p','by '+s.author_name+(extra&&s.reject_reason?' · Reason: '+s.reject_reason:'')));
      var act=el('div',null,'review-actions');
      if(extra){var ap=el('button','✓ Approve back','btn-approve');
        ap.addEventListener('click',function(){decide(s.id,'approved');});act.appendChild(ap);}
      var del=el('button','🗑 Delete','btn-delete');
      del.addEventListener('click',function(){
        if(confirm('Delete this story permanently?'))
          rpc('ald_stories_admin_delete',{p_password:pw,p_id:s.id}).then(load);});
      act.appendChild(del);c.appendChild(act);box.appendChild(c);
    });
  }
  simple('approved-list','approved-head',data.approved||[],false);
  simple('rejected-list','rejected-head',data.rejected||[],true);
}
function load(){
  rpc('ald_stories_admin_pending',{p_password:pw}).then(function(r){
    if(r&&r.ok){$('review-login').hidden=true;$('review-claim').hidden=true;render(r);}
    else $('review-msg').textContent='Wrong password.';
  }).catch(function(){$('review-msg').textContent='Could not connect.';});
}
$('review-login').addEventListener('submit',function(e){
  e.preventDefault();
  if(!CFG.url||!CFG.publishableKey){
    $('review-msg').textContent='Stories database is not set up yet.';return;}
  pw=$('review-password').value;load();
});
$('review-claim').addEventListener('submit',function(e){
  e.preventDefault();
  var value=$('claim-password').value;
  if(value.length<8){
    $('claim-msg').textContent='Password must be at least 8 characters.';return;}
  rpc('ald_stories_set_admin',{p_password:value}).then(function(r){
    if(r&&r.ok){pw=value;$('review-claim').hidden=true;load();}
    else $('claim-msg').textContent=(r&&r.error)||'Could not set password.';
  }).catch(function(){$('claim-msg').textContent='Could not connect.';});
});
if(CFG.url&&CFG.publishableKey){
  rpc('ald_stories_admin_claimed',{}).then(function(claimed){
    if(claimed===false){
      $('review-login').hidden=true;$('review-claim').hidden=false;}
  }).catch(function(){});
}
})();
