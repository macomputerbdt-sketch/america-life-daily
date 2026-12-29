/* Stories Version 9.91.96 REPLY CREDENTIALS LOCK: Owner who='' so admin_name falls back 'Owner' (never empty), pw+who recovered from both storage keys before send; payload password+p_password+admin_name+admin_password. Function must be exact raw source (password gate, name ignored), JWT OFF. 9.91.95 REPLY PAYLOAD: sends password+admin_name+admin_password; function accepts either. 9.91.94 REPLY AUTH: gateway JWT off (publishable key is not a session), owner password RPC gate. 9.91.93 ADMIN LOGOUT/SESSION/REPLY LOCK: Logout one-click always works (no prompt, which no-ops in some webviews), clears Stories+shared session, shows login at once no reload-restore; invalid saved session fully cleared (shared too) so reply never sends stale password; reply recovers saved pw or returns to login with clear message. Only Admin unlock, relocked. 9.91.62 ADMIN SECURITY LOCKED: wrong password 10x = device/IP blocked server-side (hashed only), owner unblocks in Security folder, trusted device never auto-blocked. Only Admin security unlock, relocked. 9.91.50 PHOTO-CREDIT EASY + ADMIN REPLACE PHOTO (LOCKED): owner Replace Photo on backend stories (whole jpeg <=100KB + credit prompt); robot auto credited representative photo, never reject clear story solely photo credit. Relocked. 9.91.43 ADMIN LOGIN LOCKED: autofilled name + owner password accepted as Owner (named admin tried first, then owner blank-name fallback); password once remembered -> direct Admin; logout requires password. Only login unlock, relocked. 9.91.37 owner delete robot/Staff stories: All/Approved Delete (owner only, confirm title) moves backend story to private Rejected (restore: Rejected > Approve back); built-in Staff/Islamic hide + Restore list (ald_stories_unhide_story). Review admins cannot delete. 9.91.19 admin Share Log counters (shared today/month/lifetime, Asia/Riyadh; server counts preferred, client fallback from rows); 9.91.18 admin Share Log (owner-only view + one-click delete all share data with confirm; review admins cannot see/delete); 9.31 admin delete+duplicates; 9.10 admin (folder buttons like News Admin, needed only): separate Stories Supabase only.
   Password checked server-side (bcrypt hash), memory-only here.
   First-run claim: if no password is set yet, show the set-password
   form (ald_stories_set_admin); Tanvir claims immediately after setup. */
(function(){
"use strict";
var CFG=window.ALD_STORIES_SUPABASE||{},pw='',who='',role='';
/* 9.91.43 LOCKED login session: remember once on this device only */
var SESSION_KEY='ald-stories-admin-session-v1';
function saveSession(){try{localStorage.setItem(SESSION_KEY,JSON.stringify({who:who,pw:pw}));
  if(role==='owner')sessionStorage.setItem('ald-admin-session-pw',pw);}catch(e){}}
function clearSession(keepShared){try{localStorage.removeItem(SESSION_KEY);
  if(!keepShared)sessionStorage.removeItem('ald-admin-session-pw');}catch(e){}}
function savedSession(){try{var j=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
  if(j&&j.pw)return j;
  /* 9.91.48 LOCKED one Admin: password entered once at Choose Admin
     carries here — no second password for Stories. Server validates. */
  var shared=sessionStorage.getItem('ald-admin-session-pw');
  return shared?{who:'',pw:shared}:null;}catch(e){return null;}}
function sessionInvalid(msg){clearSession();pw='';who='';role='';
  document.querySelectorAll('.admin-section').forEach(function(x){x.hidden=true;});
  var tabs=$('folder-tabs');if(tabs)tabs.hidden=false;
  $('admin-panel').hidden=true;$('review-claim').hidden=true;$('review-login').hidden=false;
  var pwEl=$('review-password');if(pwEl)pwEl.value='';
  try{history.replaceState(null,'',location.pathname);}catch(e){}
  $('review-msg').textContent=msg||'Session expired — please log in again.';}
function $(id){return document.getElementById(id);}
function errText(r,fallback){
  if(!r)return fallback;
  var t=r.error||r.message||r.code||r.hint||r.details;
  return t?String(t)+(r.code&&String(t)!==String(r.code)?' ('+r.code+')':''):fallback;
}
function rpc(name,body){
  return fetch(CFG.url+'/rest/v1/rpc/'+name,{method:'POST',
    headers:{'apikey':CFG.publishableKey,'Authorization':'Bearer '+CFG.publishableKey,
             'Content-Type':'application/json'},
    body:JSON.stringify(body)}).then(function(r){
      return r.text().then(function(txt){
        var j=null;try{j=txt?JSON.parse(txt):null;}catch(e){}
        if(!r.ok)throw new Error(errText(j,'HTTP '+r.status)+(j?'':' (HTTP '+r.status+')'));
        if(j===null&&txt)throw new Error('Unexpected server reply (HTTP '+r.status+')');
        return j;});});
}
function el(tag,text,cls){var e=document.createElement(tag);
  if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function decide(id,decision,reason){
  rpc('ald_stories_review_decide',{p_name:who,p_password:pw,p_id:id,p_decision:decision,p_reason:reason||null})
    .then(function(r){if(r&&r.ok)load();else alert(errText(r,'Failed'));});
}

/* 9.91.50 LOCKED owner Replace Photo: whole photo, compress <=100KB, credit required */
function replacePhotoBtn(s){
  var b=el('button','📷 Replace Photo','btn-approve');b.type='button';
  b.addEventListener('click',function(){
    var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
    inp.addEventListener('change',function(){
      var f=inp.files&&inp.files[0];if(!f)return;
      var credit=prompt('Photo credit (photographer · licence · source):',s.image_credit||'');
      if(!credit||credit.trim().length<3){alert('Photo credit is required.');return;}
      var url=URL.createObjectURL(f),img=new Image();
      img.onload=function(){URL.revokeObjectURL(url);
        var scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
        var cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(img.naturalWidth*scale));
        cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
        cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
        var data='',q=0.82;
        do{data=cv.toDataURL('image/jpeg',q);q-=0.08;}while(data.length>136000&&q>0.25);
        if(data.length>140000){alert('Photo is still over 100KB — please choose a smaller photo.');return;}
        rpc('ald_stories_admin_replace_photo',{p_password:pw,p_id:s.id,p_photo:data,
          p_credit:credit.trim(),p_caption:s.image_caption||s.title,p_alt:s.image_alt||s.title})
        .then(function(r){if(r&&r.ok){alert('Photo replaced.');load();}
          else alert(errText(r,'Replace failed.'));})
        .catch(function(e){alert('Replace Photo setup pending: run stories-admin-replace-photo-setup.sql in the separate Stories Supabase. ('+(e.message||'')+')');});
      };
      img.onerror=function(){URL.revokeObjectURL(url);alert('That photo could not be read.');};
      img.src=url;
    });
    inp.click();
  });
  return b;
}

function norm(t){return String(t||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function words(t){return new Set(norm(t).split(' ').filter(function(w){return w.length>3;}));}
function sim(a,b){var A=words(a),B=words(b);if(!A.size||!B.size)return 0;var n=0;A.forEach(function(w){if(B.has(w))n++;});return n/Math.min(A.size,B.size);}
function dupOf(s,pool){var best=null,score=0;pool.forEach(function(o){
  if(o===s||(o.id&&s.id&&o.id===s.id))return;
  var sc=Math.max(norm(o.title)===norm(s.title)?1:0,sim(o.title,s.title)*0.9,sim(o.body,s.body));
  if(sc>score){score=sc;best=o;}});
  return score>=0.55?{of:best,score:Math.round(score*100)}:null;}

function riyadhDay(d){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);}catch(e){return d.toISOString().slice(0,10);}}
function robotCounts(data){
  /* 9.91.36: backend robot Staff stories count too (today/month/lifetime) */
  var backendRobot=(data.approved||[]).filter(function(x){return x.is_robot||x.author_name==='Staff';})
    .map(function(x){return {published:x.published_date||(x.reviewed_at?riyadhDay(new Date(x.reviewed_at)):null)};});
  var staff=(window.ALD_STORIES||[]).filter(function(x){return x.author==='Staff';}).concat(backendRobot);
  var today=riyadhDay(new Date()),yest=riyadhDay(new Date(Date.now()-864e5));
  var weekAgo=riyadhDay(new Date(Date.now()-6*864e5));
  function cnt(list,fn){return list.filter(fn).length;}
  var t=cnt(staff,function(x){return x.published===today;});
  if($('robot-today'))$('robot-today').textContent=t;
  if($('robot-yesterday'))$('robot-yesterday').textContent=cnt(staff,function(x){return x.published===yest;});
  if($('robot-week'))$('robot-week').textContent=cnt(staff,function(x){return x.published&&x.published>=weekAgo&&x.published<=today;});
  if($('robot-month'))$('robot-month').textContent=cnt(staff,function(x){return x.published&&x.published.slice(0,7)===today.slice(0,7);});
  if($('robot-total'))$('robot-total').textContent=staff.length;
  var appr=data.approved||[];
  var at=cnt(appr,function(x){var d=x.reviewed_at||x.created_at;return d&&riyadhDay(new Date(d))===today;});
  if($('approved-today'))$('approved-today').textContent=at;
  if($('approved-total'))$('approved-total').textContent=appr.length;
  var allBuilt=window.ALD_STORIES||[];
  var postedToday=cnt(allBuilt,function(x){return x.published===today;})+at;
  var postedMonth=cnt(allBuilt,function(x){return x.published&&x.published.slice(0,7)===today.slice(0,7);})
    +cnt(appr,function(x){var d=x.reviewed_at||x.created_at;return d&&riyadhDay(new Date(d)).slice(0,7)===today.slice(0,7);});
  if($('posted-today'))$('posted-today').textContent=postedToday;
  if($('posted-month'))$('posted-month').textContent=postedMonth;
  if($('posted-lifetime'))$('posted-lifetime').textContent=allBuilt.length+appr.length;
  if($('robot-home-count'))$('robot-home-count').textContent='🧑‍💼 Stories Staff today: '+t+' post · ✅ Approved today: '+at;
  var box=$('robot-by-date');if(box){box.textContent='';
    var by={};staff.forEach(function(x){if(x.published)by[x.published]=(by[x.published]||0)+1;});
    Object.keys(by).sort().reverse().slice(0,14).forEach(function(d){
      box.appendChild(el('p','📅 '+d+' — 🧑‍💼 '+by[d]+' post','review-card'));});}
}
function render(data){
  robotCounts(data);
  $('count-pending').textContent=data.items.length;
  if($('count-hold'))$('count-hold').textContent=(data.hold||[]).length;
  $('count-approved').textContent=(data.approved||[]).length;
  $('count-rejected').textContent=(data.rejected||[]).length;
  $('all-approved').textContent=(data.approved||[]).length;
  $('all-total').textContent=25+(data.approved||[]).length;
  $('count-allstories').textContent=25+(data.approved||[]).length;
  function queue(listId,rows,emptyText){var list=$(listId);if(!list)return;list.textContent='';
  if(!rows.length)list.appendChild(el('p',emptyText));
  rows.forEach(function(s){
    var c=el('article',null,'review-card');
    c.appendChild(el('h3',s.title));
    var dup=dupOf(s,(data.approved||[]).concat(data.items||[]).concat(window.ALD_STORIES||[]));
    if(dup)c.appendChild(el('p','⚠️ Possible duplicate ('+dup.score+'% similar) of: '+dup.of.title,'dup-badge'));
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
    act.append(ap,rj);
    if(role==='owner'){act.appendChild(replacePhotoBtn(s));var del2=el('button','🗑 Delete','btn-delete');
      del2.addEventListener('click',function(){
        if(confirm('Delete this story permanently?'))
          rpc('ald_stories_admin_delete',{p_password:pw,p_id:s.id}).then(load).catch(function(e){alert(e.message||'Failed');});});
      act.appendChild(del2);}
    c.appendChild(act);list.appendChild(c);
  });}
  queue('review-list',data.items,'🎉 No pending stories. All clear!');
  queue('hold-list',data.hold||[],'🎉 Nothing on hold. Stories Staff is sure about everything so far.');
  function simple(id,head,rows,extra){
    var box=$(id);box.textContent='';
    if(!rows.length)box.appendChild(el('p',extra?'No rejected stories. All clear!':'No approved reader stories yet.'));
    rows.forEach(function(s){
      var c=el('article',null,'review-card');
      c.appendChild(el('b',s.title));
      c.appendChild(el('p','by '+s.author_name+(extra&&s.reject_reason?' · Reason: '+s.reject_reason:'')));
      var act=el('div',null,'review-actions');
      if(extra){var ap=el('button','✓ Approve back','btn-approve');
        ap.addEventListener('click',function(){decide(s.id,'approved');});act.appendChild(ap);}
      if(role==='owner'&&!extra){act.appendChild(replacePhotoBtn(s));
        var del=el('button','🗑 Delete','btn-delete');
        del.addEventListener('click',function(){
          if(confirm('Delete this story?\n'+s.title+'\nReaders will no longer see it. It goes to private Rejected — restore with Approve back there.'))
            decide(s.id,'rejected','Deleted by owner (moved to Rejected).');});
        act.appendChild(del);}
      if(role==='owner'&&extra){
        var delp=el('button','🗑 Delete permanently','btn-delete');
        delp.addEventListener('click',function(){
          if(confirm('Delete this rejected story permanently?\n'+s.title))
            rpc('ald_stories_admin_delete',{p_password:pw,p_id:s.id}).then(load).catch(function(e){alert(e.message||'Failed');});});
        act.appendChild(delp);}
      c.appendChild(act);box.appendChild(c);
    });
  }
  simple('approved-list',null,data.approved||[],false);
  (function(){var box=$('all-list');if(!box)return;box.textContent='';
    var built=(window.ALD_STORIES||[]).slice().reverse();
    $('all-builtin').textContent=built.length;
    $('all-total').textContent=built.length+(data.approved||[]).length;
    $('count-allstories').textContent=built.length+(data.approved||[]).length;
    built.forEach(function(s){var c=el('article',null,'review-card');
      c.appendChild(el('b',s.title));
      c.appendChild(el('p',s.category+' · by '+(s.author||'Staff')));
      var d=dupOf(s,built.concat(data.approved||[]));
      if(d)c.appendChild(el('p','⚠️ Possible duplicate ('+d.score+'% similar) of: '+d.of.title,'dup-badge'));
      if(role==='owner'){var act=el('div',null,'review-actions');
        var del=el('button','🗑 Delete post','btn-delete');
        del.addEventListener('click',function(){
          if(confirm('Delete this post from Stories?\n'+s.title+'\nReaders will no longer see it. Restore it below in Deleted/Hidden stories.'))
            rpc('ald_stories_hide_story',{p_password:pw,p_slug:s.slug})
              .then(function(r){if(r&&r.ok){c.remove();alert('Deleted.');}
                else alert(errText(r,'Delete setup pending: run stories-delete-setup.sql in Stories Supabase.'));})
              .catch(function(e){alert('Delete setup pending: run stories-delete-setup.sql in Stories Supabase. ('+(e.message||'')+')');});});
        act.appendChild(del);c.appendChild(act);}
      box.appendChild(c);});
    (data.approved||[]).forEach(function(s){var c=el('article',null,'review-card');
      c.appendChild(el('b',s.title));
      c.appendChild(el('p',(s.is_robot||s.author_name==='Staff'?'🧑‍💼 Staff story · by Staff':'Approved reader story · by '+s.author_name)+(s.category?' · '+s.category:'')));
      if(role==='owner'){var act=el('div',null,'review-actions');act.appendChild(replacePhotoBtn(s));
        var del=el('button','🗑 Delete post','btn-delete');
        del.addEventListener('click',function(){
          if(confirm('Delete this post from Stories?\n'+s.title+'\nReaders will no longer see it. It goes to private Rejected — restore with Approve back there.'))
            decide(s.id,'rejected','Deleted by owner (moved to Rejected).');});
        act.appendChild(del);c.appendChild(act);}
      box.appendChild(c);});
  })();
  if(role==='owner'){(function(){var box=$('all-list');if(!box)return;
    rpc('ald_stories_hidden',{}).then(function(hidden){
      hidden=Array.isArray(hidden)?hidden:[];
      if(!hidden.length)return;
      var head=el('h3','🗑 Deleted/Hidden stories ('+hidden.length+') — Restore');box.appendChild(head);
      var bySlug={};(window.ALD_STORIES||[]).forEach(function(x){bySlug[x.slug]=x;});
      hidden.forEach(function(slug){var st=bySlug[slug]||{title:slug,category:'',author:'Staff'};
        var c=el('article',null,'review-card');
        c.appendChild(el('b',st.title));
        c.appendChild(el('p',(st.category||'')+' · by '+(st.author||'Staff')+' · hidden from readers'));
        var act=el('div',null,'review-actions');
        var rs=el('button','↩ Restore','btn-approve');
        rs.addEventListener('click',function(){
          rpc('ald_stories_unhide_story',{p_password:pw,p_slug:slug})
            .then(function(r){if(r&&r.ok){c.remove();alert('Restored.');}
              else alert(errText(r,'Restore setup pending: run stories-owner-delete-restore-v99137.sql in Stories Supabase.'));})
            .catch(function(e){alert('Restore setup pending: run stories-owner-delete-restore-v99137.sql in Stories Supabase. ('+(e.message||'')+')');});});
        act.appendChild(rs);c.appendChild(act);box.appendChild(c);});
    }).catch(function(){});})();}
  simple('rejected-list',null,data.rejected||[],true);
}

/* 9.91.62 LOCKED login guard: hashed device id only */
function deviceHash(){
  var id='';try{id=localStorage.getItem('ald-stories-device-id')||'';
    if(!id){id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random();
      localStorage.setItem('ald-stories-device-id',id);}}catch(e){id='stories-device';}
  function hex(buf){return Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0');}).join('');}
  if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
    return crypto.subtle.digest('SHA-256',new TextEncoder().encode('ald-stories-device:'+id)).then(hex).catch(function(){return null;});}
  return Promise.resolve(null);
}
function loginRpc(name){
  return deviceHash().then(function(dh){
    var country='';try{country=(new Intl.Locale(navigator.language||'en').region)||'';}catch(e){}
    return rpc('ald_stories_admin_login',{p_name:name,p_password:pw,p_device_hash:dh,
      p_user_agent:(navigator.userAgent||'').slice(0,300),p_country:country||null});
  }).catch(function(e){
    /* SQL not run yet: old login still works, owner never locked out */
    if(/ald_stories_admin_login|function|404|schema/i.test(String(e&&e.message||'')))
      return rpc('ald_stories_review_pending',{p_name:name,p_password:pw});
    throw e;});
}
function loadSecurity(){
  if(role!=='owner'||!$('security-list'))return;
  rpc('ald_stories_login_devices',{p_password:pw}).then(function(r){
    var box=$('security-list');box.textContent='';
    if(!r||!r.ok){$('security-msg').textContent=errText(r,'Security could not load.');return;}
    $('security-msg').textContent='';
    if($('count-security'))$('count-security').textContent=r.blocked_count||0;
    if(!(r.devices||[]).length&&!(r.blocked_ips||[]).length){
      box.appendChild(el('p','✅ No blocked devices. Wrong-password attempts will appear here.'));return;}
    (r.devices||[]).forEach(function(d){
      var c=el('article',null,'review-card');
      c.appendChild(el('b',(d.blocked?'⛔ Blocked':'📱 Device')+' '+d.device_id+'…'+(d.trusted?' · ✓ trusted':'')));
      c.appendChild(el('p',(d.country||'')+' · wrong tries: '+(d.total_fails||0)+
        ' · last seen: '+(d.last_seen?new Date(d.last_seen).toLocaleString():'—')));
      if(d.user_agent)c.appendChild(el('p',d.user_agent));
      var act=el('div',null,'review-actions');
      if(d.blocked){var un=el('button','🔓 Unblock','btn-approve');un.type='button';
        un.addEventListener('click',function(){
          rpc('ald_stories_unblock_device',{p_password:pw,p_device_hash:d.device_hash})
          .then(function(x){if(x&&x.ok){alert('Unblocked.');loadSecurity();}else alert(errText(x,'Failed'));})
          .catch(function(e){alert(e.message||'Failed');});});
        act.appendChild(un);}
      else if(!d.trusted){var bl=el('button','⛔ Block device','btn-reject');bl.type='button';
        bl.addEventListener('click',function(){
          if(confirm('Block this device from Admin login?'))
          rpc('ald_stories_block_device',{p_password:pw,p_device_hash:d.device_hash})
          .then(function(x){if(x&&x.ok)loadSecurity();else alert(errText(x,'Failed'));})
          .catch(function(e){alert(e.message||'Failed');});});
        act.appendChild(bl);}
      c.appendChild(act);box.appendChild(c);});
    (r.blocked_ips||[]).forEach(function(i){
      var c=el('article',null,'review-card');
      c.appendChild(el('b','⛔ Blocked IP '+i.ip_id+'…'));
      c.appendChild(el('p','wrong tries: '+(i.total_fails||0)));
      var act=el('div',null,'review-actions');
      var un=el('button','🔓 Unblock IP','btn-approve');un.type='button';
      un.addEventListener('click',function(){
        rpc('ald_stories_unblock_ip',{p_password:pw,p_ip_hash:i.ip_hash})
        .then(function(x){if(x&&x.ok){alert('Unblocked.');loadSecurity();}else alert(errText(x,'Failed'));})
        .catch(function(e){alert(e.message||'Failed');});});
      act.appendChild(un);c.appendChild(act);box.appendChild(c);});
  }).catch(function(e){
    $('security-msg').textContent='Security setup pending: run stories-login-guard-setup.sql in the separate Stories Supabase. ('+((e&&e.message)||'error')+')';
    var b=$('security-list');if(b)b.textContent='';});
}

function loadAdmins(){
  if(role!=='owner')return;
  rpc('ald_stories_admins_list',{p_password:pw}).then(function(r){
    var box=$('admin-list');box.textContent='';
    if(!r||!r.ok){box.appendChild(el('p',errText(r,'Could not load admins.')));return;}
    $('count-admins').textContent=r.admins.length;
    if(!r.admins.length)box.appendChild(el('p','No admins appointed yet.'));
    r.admins.forEach(function(a){
      var row=el('p',null,'review-card');
      row.appendChild(el('b',a.name+(a.active?'':' (inactive)')));
      var rm=el('button','Remove','btn-delete');
      rm.style.marginLeft='10px';
      rm.addEventListener('click',function(){
        if(confirm('Remove admin '+a.name+'?'))
          rpc('ald_stories_admin_remove',{p_password:pw,p_name:a.name})
            .then(loadAdmins).catch(function(e){alert(e.message||'Failed');});});
      row.appendChild(rm);box.appendChild(row);});
  }).catch(function(e){$('admin-msg').textContent=(e&&e.message)||'Could not connect.';});
}
function load(isRestore){
  /* 9.91.43 LOCKED: saved login may autofill a name for the owner.
     Try named admin first (review admins unchanged); if that fails and a
     name was filled, retry as owner with blank name + same password. */
  loginRpc(who).then(function(r){
    if((!r||!r.ok)&&who&&!(r&&r.blocked)){
      return loginRpc('')
        .then(function(r2){if(r2&&r2.ok){who='';return r2;}return r;});
    }
    return r;
  }).then(function(r){
    if(r&&r.ok){role=r.role||(who?'admin':'owner');saveSession();
      $('review-login').hidden=true;$('review-claim').hidden=true;
      $('admin-panel').hidden=false;
      $('admin-who').textContent='✓ Logged in as '+(role==='owner'?'Owner':who);
      $('tab-admins').hidden=role!=='owner';
      $('tab-visitors').hidden=role!=='owner';
      $('tab-robot').hidden=role!=='owner';
      $('tab-messages').hidden=role!=='owner';
      if($('tab-sharelog'))$('tab-sharelog').hidden=role!=='owner';
      if($('tab-security'))$('tab-security').hidden=role!=='owner';
      if($('tab-maintenance'))$('tab-maintenance').hidden=role!=='owner';
      window.__aldStoriesPending=r.items||[];render(r);loadAdmins();loadVisitors();loadMessages();loadShareLog();loadSecurity();var hf=(location.hash||'').slice(1);if(hf&&document.querySelector('[data-section="'+hf+'"]')&&(role==='owner'||['pending','hold','approved','rejected','allstories','versions'].indexOf(hf)>=0))openFolder(hf);if(window.__aldStoriesRobotBind)window.__aldStoriesRobotBind();}
    else if(isRestore){sessionInvalid('Saved login expired — please log in again.');}
    else{$('review-login').hidden=false;$('admin-panel').hidden=true;
      $('review-msg').textContent=errText(r,'Wrong name or password.');}
  }).catch(function(e){
    if(isRestore&&/wrong password|owner only|not authorized|invalid/i.test(String(e&&e.message||''))){
      sessionInvalid('Saved login expired — please log in again.');return;}
    if(isRestore){$('review-login').hidden=false;$('admin-panel').hidden=true;}
    $('review-msg').textContent=(e&&e.message)||'Could not connect.';});
}
function loadMessages(){
  if(role!=='owner')return;
  rpc('ald_stories_contact_list',{p_password:pw}).then(function(r){
    var box=$('messages-list');box.textContent='';
    if(!r||!r.ok){$('messages-msg').textContent=errText(r,'Messages could not load.');
      $('count-messages').textContent='!';return;}
    $('messages-msg').textContent='';
    $('count-messages').textContent=r.messages.length;window.__aldStoriesMsgCount=r.messages.length;loadSenders();
    if(!r.messages.length)box.appendChild(el('p','🎉 No messages yet.'));
    r.messages.forEach(function(m,mi){
      /* 9.91.97 REPLY CARD-SCOPE LOCK: every message card has unique reply
         subject/text/send ids; click reads ONLY its own closest card, so a
         filled box on one card can never validate against another empty card. */
      var c=el('article',null,'review-card');c.dataset.messageId=m.id||'';c.dataset.replyCard=String(mi);
      c.appendChild(el('h3',m.subject));
      c.appendChild(el('p',m.name+' · '+m.email+' · '+new Date(m.created_at).toLocaleString()));
      c.appendChild(el('div',m.message,'body'));
      if(m.photo_data&&/^data:image\/jpeg;base64,/.test(m.photo_data)){
        var ph=document.createElement('img');ph.src=m.photo_data;ph.alt='Photo sent with this message';
        ph.style.cssText='max-width:100%;max-height:260px;border-radius:14px;margin:8px 0;cursor:zoom-in';
        ph.addEventListener('click',function(){var big=ph.style.maxHeight==='none';ph.style.maxHeight=big?'260px':'none';ph.style.cursor=big?'zoom-in':'zoom-out';});
        c.appendChild(ph);c.appendChild(el('p','📷 Photo sent with message — tap to enlarge','visitor-note'));}
      /* 9.91.42: EXACT News method (Tanvir: আগে নিউজ এর টা দেখো) — reply
         subject+message box, Reply in Gmail = location.href mailto: which
         opens the Gmail app compose ready (same Gmail account sends).
         Never mail.google.com web compose (lands in inbox). LOCKED. */
      var rSubject=document.createElement('input');rSubject.type='text';rSubject.maxLength=200;
      rSubject.value='Re: '+(m.subject||'Your message to America Life Daily');
      rSubject.id='reply-subject-'+mi;rSubject.name=rSubject.id;rSubject.dataset.replySubject='1';rSubject.setAttribute('aria-label','Reply subject '+(mi+1));
      rSubject.style.cssText='width:100%;box-sizing:border-box;margin:8px 0;padding:10px;border-radius:10px';
      var rText=document.createElement('textarea');rText.rows=5;rText.maxLength=5000;
      rText.placeholder='Write your reply here…';rText.id='reply-message-'+mi;rText.name=rText.id;rText.dataset.replyText='1';rText.setAttribute('aria-label','Reply message '+(mi+1));
      rText.style.cssText='width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border-radius:10px';
      c.appendChild(el('label','✍️ Reply subject'));c.appendChild(rSubject);
      c.appendChild(el('label','💬 Reply message'));c.appendChild(rText);
      var note=el('p',null,'visitor-note');note.setAttribute('role','status');
      if(m.status==='replied')c.appendChild(el('p','✅ Replied'+(m.replied_at?' · '+new Date(m.replied_at).toLocaleString():''),'visitor-note'));
      var act=el('div',null,'review-actions');
      /* 9.91.98 LOCKED reply VIA NEWSPAPER (Tanvir: newspaper theke copy, no new API):
         Stories Admin calls newspaper ald-reply-message (existing Resend key,
         from news@); data separate — recipient/mark-replied only in Stories DB
         server-side, never from browser. + Gmail mailto. */
      var send=el('button','📧 Send reply from site email','btn-approve');send.type='button';send.id='reply-send-'+mi;send.dataset.replySend='1';send.setAttribute('aria-label','Send reply from site email '+(mi+1));
      send.style.cssText='padding:9px 16px;border-radius:999px;font-weight:800';
      send.addEventListener('click',function(){
        var card=send.closest('.review-card')||c;
        var ownText=card.querySelector('[data-reply-text]')||rText;
        var ownSubject=card.querySelector('[data-reply-subject]')||rSubject;
        var msg=(ownText.value||'').trim();
        if(!msg){note.textContent='✍️ Write your reply message first — nothing was sent.';ownText.focus();return;}
        if(!pw||!who){var sv=savedSession();if(sv){if(!pw&&sv.pw)pw=sv.pw;if(!who&&sv.who)who=sv.who;}}
        if(!pw){sessionInvalid('Session expired — reply was not sent. Please log in again, then reply.');return;}
        send.disabled=true;send.textContent='⏳ Sending…';
        fetch('https://rvbtvnmmztkggtbamxsh.supabase.co/functions/v1/ald-reply-message',{method:'POST',
          headers:{'apikey':'sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Authorization':'Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo','Content-Type':'application/json'},
          body:JSON.stringify({source:'stories',password:pw,p_password:pw,admin_name:who||'Owner',admin_password:pw,message_id:card.dataset.messageId||m.id,subject:ownSubject.value.trim(),reply_subject:ownSubject.value.trim(),message:msg,reply_message:msg,reply_text:msg,body:msg,text:msg})})
        .then(function(r){return r.text().then(function(txt){var j=null;try{j=txt?JSON.parse(txt):null;}catch(e){}
          if(r.ok&&j&&j.ok){note.textContent='✅ Reply sent to their Gmail from site email.';setTimeout(loadMessages,1200);}
          else{var em=(j&&(j.error||j.message))||'';
            if(/wrong password|log in again|owner only|not authorized/i.test(em)){
              sessionInvalid('Session expired — reply was not sent. Please log in again, then reply.');return;}
            note.textContent='⏳ '+(em||'Site-email reply is being activated — nothing was sent.')+' Use ✉️ Reply in Gmail below.';send.disabled=false;send.textContent='📧 Send reply from site email';}});})
        .catch(function(){note.textContent='⏳ Site-email reply is being activated — nothing was sent. Use ✉️ Reply in Gmail below.';send.disabled=false;send.textContent='📧 Send reply from site email';});
      });
      var rep=el('button','✉️ Reply in Gmail','btn-approve');rep.type='button';
      rep.style.cssText='padding:9px 16px;border-radius:999px;font-weight:800';
      rep.addEventListener('click',function(){
        var ownT=(rep.closest('.review-card')||c).querySelector('[data-reply-text]')||rText;var ownS=(rep.closest('.review-card')||c).querySelector('[data-reply-subject]')||rSubject;var body=ownT.value.trim()||('Hello '+(m.name||'')+',\n\nThank you for your message to America Life Daily.\n\n');
        location.href='mailto:'+encodeURIComponent(m.email||'')+'?subject='+encodeURIComponent(ownS.value.trim())+'&body='+encodeURIComponent(body);
        note.textContent='Gmail opened with your reply ready.';
      });
      var mailto=el('a','Reply by email app','btn-approve');
      mailto.href='mailto:'+encodeURIComponent(m.email)+'?subject='+encodeURIComponent(rSubject.value)
        +'&body='+encodeURIComponent('\n\n---\nYour message:\n'+m.message);
      mailto.style.cssText='text-decoration:none;display:inline-block;padding:9px 16px;border-radius:999px;font-weight:800';
      var del=el('button','🗑 Delete','btn-delete');
      del.addEventListener('click',function(){
        if(confirm('Delete this message permanently?'))
          rpc('ald_stories_contact_delete',{p_password:pw,p_id:m.id})
            .then(loadMessages).catch(function(e){alert(e.message||'Failed');});});
      act.append(send,rep,mailto,del);c.appendChild(act);c.appendChild(note);box.appendChild(c);});
  }).catch(function(e){
    $('count-messages').textContent='!';
    $('messages-msg').textContent='Messages setup pending: run stories-contact-setup.sql in the separate Stories Supabase. ('+((e&&e.message)||'error')+')';});
}

/* 9.91.60 LOCKED Messages Delete All + sender Gmail store: owner only,
   confirm first; sender list private Admin-only, survives delete. */
function loadSenders(){
  if(role!=='owner'||!$('senders-list'))return;
  rpc('ald_stories_contact_senders',{p_password:pw}).then(function(r){
    var box=$('senders-list');box.textContent='';
    if(!r||!r.ok){box.appendChild(el('p','Sender list setup pending.'));return;}
    if(!r.senders.length){box.appendChild(el('p','No sender Gmails stored yet.'));return;}
    r.senders.forEach(function(x){
      box.appendChild(el('p','📧 '+(x.name||'')+' · '+x.email+' · '+x.message_count+' message(s) · last '+new Date(x.last_at).toLocaleString()));});
  }).catch(function(){var b=$('senders-list');if(b)b.textContent='Sender list setup pending: run stories-messages-delete-all-setup.sql in Stories Supabase.';});
}
if($('messages-delete-all'))$('messages-delete-all').addEventListener('click',function(){
  if(role!=='owner'){alert('Owner only.');return;}
  var n=window.__aldStoriesMsgCount||0;
  if(!confirm('Delete ALL '+n+' messages permanently? Sender Gmails will stay stored in the private Sender Gmails list. This cannot be undone.'))return;
  rpc('ald_stories_contact_delete_all',{p_password:pw}).then(function(r){
    if(r&&r.ok){alert('Deleted '+(r.deleted||0)+' messages. Sender Gmails kept.');loadMessages();}
    else alert(errText(r,'Delete failed.'));
  }).catch(function(e){alert('Delete All setup pending: run stories-messages-delete-all-setup.sql in the separate Stories Supabase. ('+((e&&e.message)||'error')+')');});
});
var shareTotal=0;
function loadShareLog(){
  if(role!=='owner')return;
  rpc('ald_stories_share_list',{p_password:pw}).then(function(r){
    var box=$('share-list');if(!box)return;box.textContent='';
    if(!r||!r.ok){$('share-msg').textContent=errText(r,'Share log could not load.');
      $('count-sharelog').textContent='!';return;}
    $('share-msg').textContent='';
    shareTotal=r.total||0;
    var rows=r.items||[];
    var today=riyadhDay(new Date()),month=today.slice(0,7);
    function sharedCount(fn){return rows.filter(function(m){
      return m.status==='shared'&&m.created_at&&fn(riyadhDay(new Date(m.created_at)));}).length;}
    function pick(server,fallback){return typeof server==='number'?server:fallback;}
    if($('share-today'))$('share-today').textContent=
      pick(r.shared_today,sharedCount(function(d){return d===today;}));
    if($('share-month'))$('share-month').textContent=
      pick(r.shared_month,sharedCount(function(d){return d.slice(0,7)===month;}));
    if($('share-lifetime'))$('share-lifetime').textContent=
      pick(r.shared_lifetime,(typeof r.shared==='number'?r.shared:sharedCount(function(){return true;})));
    $('share-total').textContent=shareTotal;
    $('share-skipped').textContent=r.skipped||0;
    $('count-sharelog').textContent=shareTotal;
    if(!rows.length)box.appendChild(el('p','📣 No share entries yet. The robot checks every hour and logs here.'));
    rows.forEach(function(m){
      var c=el('article',null,'review-card');
      var when='';try{when=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(m.created_at))+' (Saudi time)';}catch(e){when=m.created_at;}
      c.appendChild(el('b',(m.status==='shared'?'✅ Shared':'⏭️ Skipped')+' — '+(m.place||'—')));
      c.appendChild(el('p',when));
      if(m.story_url&&/^https:\/\//.test(m.story_url)){
        var a=el('a',m.story_url);a.href=m.story_url;a.target='_blank';a.rel='noopener';c.appendChild(a);}
      if(m.note)c.appendChild(el('p',m.note));
      box.appendChild(c);});
  }).catch(function(e){
    $('count-sharelog').textContent='!';
    $('share-msg').textContent='Share log setup pending: run stories-share-log-setup.sql in the separate Stories Supabase. ('+((e&&e.message)||'error')+')';});
}
function loadVisitors(){
  if(role!=='owner')return;
  rpc('ald_admin_stories_counts',{pass:pw}).then(function(r){
    if(!r||r.ok===false){$('vis-msg').textContent=errText(r,'Visitors could not load.');return;}
    $('vis-today').textContent=r.today;$('vis-yesterday').textContent=r.yesterday;
    $('vis-month').textContent=r.month;$('vis-total').textContent=r.total;
    $('count-visitors').textContent='Today '+r.today;
    var box=$('vis-countries');box.textContent='';
    var rows=r.countries_total||[];
    if(!rows.length)box.appendChild(el('p','No visitor countries yet.'));
    rows.forEach(function(c){
      var label='🌍 Unknown';
      if(c.country&&c.country!=='??'){
        var flag=c.country.replace(/./g,function(ch){return String.fromCodePoint(127397+ch.charCodeAt(0));});
        var name=c.country;
        try{name=new Intl.DisplayNames(['en'],{type:'region'}).of(c.country)||c.country;}catch(e){}
        label=flag+' '+name+' ('+c.country+')';
      }
      box.appendChild(el('span',label+' — '+c.count,'country-chip'));});
  }).catch(function(e){$('vis-msg').textContent=(e&&e.message)||'Could not connect.';});
}
function openFolder(name){
  document.querySelectorAll('.admin-section').forEach(function(x){
    x.hidden=x.getAttribute('data-section')!==name;});
  document.querySelectorAll('.admin-tab').forEach(function(t){
    t.setAttribute('aria-selected',t.getAttribute('data-folder')===name?'true':'false');});
  $('folder-tabs').hidden=!!name;
  window.scrollTo(0,0);
}
document.querySelectorAll('.admin-tab').forEach(function(t){
  t.addEventListener('click',function(){openFolder(t.getAttribute('data-folder'));});});
document.querySelectorAll('.back-folders').forEach(function(b){
  b.addEventListener('click',function(){openFolder(null);});});

if($('share-delete-all'))$('share-delete-all').addEventListener('click',function(){
  if(role!=='owner'){alert('Owner only.');return;}
  if(!confirm('Delete ALL share data ('+shareTotal+' entries) permanently? This cannot be undone.'))return;
  rpc('ald_stories_share_delete_all',{p_password:pw}).then(function(r){
    if(r&&r.ok){alert('Deleted '+(r.deleted||0)+' share entries.');loadShareLog();}
    else alert(errText(r,'Delete failed.'));
  }).catch(function(e){alert('Share log setup pending: run stories-share-log-setup.sql in the separate Stories Supabase. ('+((e&&e.message)||'error')+')');});
});
$('admin-refresh').addEventListener('click',load);
$('admin-logout').addEventListener('click',function(){
  /* 9.91.93: no password prompt (no-ops in some webviews) — one click logs out */
  sessionInvalid('✓ Logged out.');});
$('review-login').addEventListener('submit',function(e){
  e.preventDefault();
  if(!CFG.url||!CFG.publishableKey){
    $('review-msg').textContent='Stories database is not set up yet.';return;}
  who=$('review-name').value.trim();pw=$('review-password').value;load();
});
$('review-claim').addEventListener('submit',function(e){
  e.preventDefault();
  var value=$('claim-password').value;
  if(value.length<8){
    $('claim-msg').textContent='Password must be at least 8 characters.';return;}
  rpc('ald_stories_set_admin',{p_password:value}).then(function(r){
    if(r&&r.ok){who='';pw=value;$('review-claim').hidden=true;load();}
    else $('claim-msg').textContent=errText(r,'Could not set password.');
  }).catch(function(e){$('claim-msg').textContent=(e&&e.message)||'Could not connect.';});
});
$('admin-add').addEventListener('submit',function(e){
  e.preventDefault();
  var name=$('admin-new-name').value.trim(),pass=$('admin-new-password').value;
  rpc('ald_stories_admin_add',{p_password:pw,p_name:name,p_admin_password:pass})
  .then(function(r){
    if(r&&r.ok){$('admin-msg').textContent='Admin appointed: '+name;
      $('admin-add').reset();loadAdmins();}
    else $('admin-msg').textContent=errText(r,'Could not appoint admin.');
  }).catch(function(e){$('admin-msg').textContent=(e&&e.message)||'Could not connect.';});
});
if(CFG.url&&CFG.publishableKey){
  rpc('ald_stories_admin_claimed',{}).then(function(claimed){
    if(claimed===false){
      $('review-login').hidden=true;$('review-claim').hidden=false;return;}
    var saved=savedSession();
    if(saved){who=saved.who||'';pw=saved.pw;
      $('review-msg').textContent='✓ Remembered — opening Admin…';load(true);}
  }).catch(function(){
    var saved=savedSession();
    if(saved){who=saved.who||'';pw=saved.pw;load(true);}
  });
}
})();
