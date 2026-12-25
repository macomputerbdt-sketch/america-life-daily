/* 🤖 Stories Robot — COMPLETELY separate from the News robot.
   Browser-only helper for the Stories owner: no server AI, no secrets,
   cannot approve/publish/delete or change the site. It only reads the
   pending list already loaded in this Admin page and gives guidance. */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
var ideas=[
 "A kind stranger in a small town — Kindness, with a true-life style ending.",
 "The first lighthouse keeper who saved a ship in a storm — Courage & Heroes.",
 "How the bicycle changed daily life — Inventions & Discovery.",
 "A teacher who taught under a tree for 40 years — Great Lives.",
 "The day a whole city helped rebuild after a flood — World Events.",
 "An old letter that reached its family after 50 years — Kindness.",
 "The young inventor who built a water filter from clay — Inventions & Discovery.",
 "A nurse who walked miles every night to reach patients — Courage & Heroes."];
var ideaIdx=0;
function say(text,me){
  var box=$('robot-chat');if(!box)return;
  var d=document.createElement('div');d.className='robot-msg '+(me?'me':'bot');
  d.textContent=text;box.appendChild(d);box.scrollTop=box.scrollHeight;}
function pending(){return window.__aldStoriesPending||[];}
function checkPending(){
  var rows=pending();
  if(!rows.length)return "⏳ No stories waiting right now. Nothing to review. 🎉";
  var out=["⏳ "+rows.length+" stor"+(rows.length===1?"y":"ies")+" waiting. My check (guidance only — you decide):"];
  rows.forEach(function(s,i){
    var miss=[];
    if(!s.title||s.title.trim().length<3)miss.push("title too short");
    if(!s.category)miss.push("no category");
    if(!s.body||s.body.trim().length<200)miss.push("story body short ("+(s.body?s.body.trim().length:0)+" chars, need 200+)");
    if(!s.photo_data)miss.push("no photo");
    if(!s.source_url)miss.push("no source link");
    if(!s.author_name)miss.push("no author name");
    out.push((i+1)+". “"+(s.title||"Untitled")+"” ("+(s.category||"?")+", by "+(s.author_name||"?")+") — "+
      (miss.length?"⚠️ check: "+miss.join(", "):"✅ looks complete: title, category, body, photo and source present."));
  });
  out.push("I cannot approve or publish — open ⏳ Waiting for Review and tap Approve/Reject yourself.");
  return out.join("\n");}
function rejectDrafts(){
  return "✕ Rejection reason drafts (copy, edit, then paste when rejecting):\n"+
   "• “Thank you for your story. It is too short — please write the full story (at least 200 characters) and submit again.”\n"+
   "• “Thank you. Please add a trusted source link so we can verify this story.”\n"+
   "• “Thank you. This looks copied from another site — please write it in your own words.”\n"+
   "• “Thank you. The photo does not match the story — please add a matching photo you have the right to use.”\n"+
   "• “Thank you. This is not suitable for our family readers.”";}
function rules(){
  return "📋 Review rules I follow:\n"+
   "• Approve only complete, original, family-safe stories with matching photo + source.\n"+
   "• Reject always with a clear, kind reason.\n"+
   "• Doubtful/sensitive/untrusted: leave waiting for the owner — never guess.\n"+
   "• Never share contributor email or any secret. I have no passwords and cannot publish, delete or change the site.\n"+
   "💰 Monetization rules: original own-wording stories only; no copy/duplicate/fake/clickbait/spam/personal-contact/family-unsafe content; credited photos; READERS FIRST, income second: very few, small, labelled family-safe ads below content only — never popup/interstitial/autoplay/covering content or repeated between paragraphs, so readers never leave because of ads; never click our own ads or use fake visitors. Ad approval and income are never guaranteed.";}
function answer(q){
  q=(q||"").toLowerCase();
  if(/pending|waiting|check|review|অপেক্ষা|চেক/.test(q))return checkPending();
  if(/reject|reason|বাদ/.test(q))return rejectDrafts();
  if(/idea|topic|history|গল্প|আইডিয়া/.test(q)){var t=ideas[ideaIdx%ideas.length];ideaIdx++;
    return "💡 Story idea: "+t+"\nWrite it in your own words, add a credited photo (≤100 KB) and a source link.";}
  if(/rule|নিয়ম/.test(q))return rules();
  if(/approve|publish/.test(q))return "I cannot approve or publish anything myself. Use ⏳ Waiting for Review — the decision is always yours (or your appointed admin's).";
  if(/password|secret|email/.test(q))return "🔐 I never see or share passwords, secrets or contributor emails.";
  return "🤖 I am the Stories Robot — a browser-only helper in this Admin (no server AI). Ask me: “check pending”, “rejection reasons”, “story idea”, or “rules”.";}
function bind(){
  if(!$('robot-chat')||$('robot-chat').dataset.ready)return;
  $('robot-chat').dataset.ready="1";
  say("🤖 Assalamu alaikum! I am the Stories Robot, separate from the News robot. I help check waiting stories, draft rejection reasons and give story ideas. I cannot approve, publish or change the site.");
  document.querySelectorAll('[data-robot]').forEach(function(b){
    b.addEventListener('click',function(){say(b.textContent,true);say(answer(b.getAttribute('data-robot')));});});
  var form=$('robot-form');
  if(form)form.addEventListener('submit',function(e){e.preventDefault();
    var v=$('robot-input').value.trim();if(!v)return;$('robot-input').value='';
    say(v,true);say(answer(v));});
}
window.__aldStoriesRobotBind=bind;
if(document.readyState!=="loading")bind();
else document.addEventListener("DOMContentLoaded",bind);
})();
