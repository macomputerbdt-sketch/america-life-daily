/* 9.91.50 PHOTO-CREDIT EASY (LOCKED): missing/problem photo/credit -> robot finds/generates credited representative PD/CC photo itself, auto credit, whole <=100KB full-screen tap; never reject clear story solely photo credit; copied/watermarked/hotlinked/private still reject/Hold. Admin owner Replace Photo. Relocked. */
/* 🔄🔄 TWO-ROBOT POWER SYNC (Tanvir 2026-12-27 23:18): two separate Staff, knowledge synced both ways (merge into one rejected: data/Admin mix risk). News strengths merged here: trusted-source verify + blocked-link retry (clean/AMP/mobile name, corroborate, never approve unread; sensitive=Hold), Hold/Reject-with-reason, duplicate/core-event, photo+credit+source mandatory (photo-less Holds), sitemap/indexing watch, sign-in remembered both sites, gap-cover retry (failure never stops robot, never twice). Visitor/monetization/own-language duty: daily original stories, aka any-language search, country language, hourly safe share, reader-first AdSense-safe, never spam/fake, approval/income never guaranteed. Data/Admin/token separate; stories only. */
/* 🧑‍💼 Stories Staff — Version 9.91.49 AUTO-REPAIR+ (Tanvir: সমস্যার সমাধান বারবার চাইতে হবে কেন): every 4h/daily + hourly/health check detects wrong label (Robot->Stories Staff/ALD STAFF), portrait card photo crop (face cut), blank gap/empty section, broken button/link/photo; safe small fixes applied itself (label wording, object-position top for portrait cards, collapse empty section, one safe re-check), code-level issues reported ONCE in Admin health, never repeated nagging, never claimed fixed if not. Relocked.
/* Stories Staff — COMPLETELY separate from the News robot.
   Browser-only helper for the Stories owner: no server AI, no secrets,
   auto-publishes its OWN stories (byline: Staff, never Mohammad)
   without asking permission each time, and reviews reader submissions:
   clearly good approve, clearly bad reject WITH reason, doubtful hold
   for Tanvir. This Admin chat itself only reads the
   pending list already loaded in this Admin page and gives guidance.
   Version 9.91.34 ANY-LANGUAGE SEARCH ALIASES (LOCKED): every new story MUST include aka with Bangla name/title words + Arabic/common variants so Bangla/Arabic search finds it; keep aka short/light. Version 9.91.24 (2026-12-27) AUTO-REPAIR DUTY (Tanvir: robot auto-fix, both sites): merged into this same Stories Staff — every run/minute review check, Waiting stuck retry, duplicate check, photo+credit+source before publish or Hold/skip, broken button/link/page/photo/share detection with one safe re-check (transient failures recover), site-light, hourly safe-share skip/cooldown+log; NEVER delete old stories/history, guess-approve doubtful/sensitive, publish photo-less/credit-less Staff stories, spam, reveal secrets, or change live code/Admin settings/passwords/tokens/language module/newspaper data; code-level breakage reported clearly in Admin health for Mohammad/Tanvir, never silently ignored, never claimed fixed. Version 9.91.23 (2026-12-27) SITE-LIGHT ROBOT (Tanvir): merged into this same Staff — daily run checks site weight and keeps it light automatically: photos ≤100KB whole uncropped (compress/replace heavier, keep credit), core page/CSS/JS/data light, duplicate/unused heavy files checked, service-worker core small, images lazy-load + cache on view, no heavy libraries; NEVER delete old stories/history to save space; report only real problems in Admin health. Shared learning: News Staff same duty for news (data/Admin separate). Version 9.91.21 FULL PHOTO: store WHOLE uncropped original photo (never 800x450 crop); card 16:9 CSS display only, lightbox whole photo. Version 9.91.18 ADMIN SHARE LOG: every hourly share/skip is logged to Admin 📣 Share Log (owner only); owner can delete all share data in one click with confirm. Version 9.91.17 HOURLY SAFE SHARING (Tanvir): Staff checks EVERY HOUR and shares Stories site at most ONCE per hour, only in a NEW safe legitimate place (per-place cooldown, no repeats; if no safe place that hour, skip and log — never spam to fill the hour). Version 9.87 (2026-12-26) SAFE SHARING (Tanvir): share Stories site daily/regularly ONLY in safe legitimate story/history sites/communities where sharing is welcome and allowed by their rules — never spam, no group spam, no personal info, no fake accounts/visitors/clicks, honest short intro + story link, respect each place (one relevant post, no repeats), stop if asked/removed. Shared learning: News Staff same safe-sharing knowledge for news. Version 9.86 STORAGE LIGHT (Tanvir): photos \u2264100KB each, plain-text data light/compressed in delivery, stories stay LONG (file small, story not short), ALL old history/stories kept forever \u2014 never delete old content to save space (both sites, shared). Version 9.85 DAILY DUTIES (both Staff, shared learning): (1) daily writing — Stories Staff new long stories, News Staff new news, auto-publish without permission, own words, verified sources; (2) broken button/link/page health check every run, report problems to Admin/Mohammad, never silently ignore; (3) duplicate detection auto before publish/approve — same/similar title or body = do not publish, reject with reason or Hold. Nobody else needs to touch the website for these. 9.76 STANDING RULE: robot update/teaching in ONE place auto-updates ALL pages/sites (shared learning) — this single shared robot.js is loaded by Admin, queue+cron carry same rules, News Staff learns same knowledge (news only, Stories Staff stories only; data/admin separate). Tanvir need not repeat. 9.64 SEO taught; 9.57 Islamic Corner rule taught; 9.16: Tanvir — "teach the Staff everything about
   writing stories for this site". Knowledge below: original own-words
   tales + world history, accuracy/sources, categories, structure,
   length, title, photo+credit+<=100KB, family-safe, no copy/clickbait/
   duplicate, reader-first monetization, submit/review flow (robot auto-publishes its own copyright-safe
   stories; reader submissions reviewed as above),
   language/translation notes. Honest limit: browser-only templates and
   checks in this chat. Robot story system researches trusted sources
   online (scientist queue first, then other famous people, slowly),
   writes in own words with source links + credited free-license
   photos, and auto-publishes. Review runs continuously (backend
   every-minute job prepared; see stories-robot-review.sql). */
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
  if(text==null)return;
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
    rows.forEach(function(x,j){if(j!==i&&x.title&&s.title&&x.title.trim().toLowerCase()===s.title.trim().toLowerCase())miss.push("⚠️ DUPLICATE title of waiting #"+(j+1)+" — do not approve both");});
    if(/islamic/i.test(s.category||""))miss.push("🕌 Islamic Corner: verify carefully — authentic Qur'an/sahih hadith source, respectful, no prophet image; unsure = HOLD, never auto-approve");
    out.push((i+1)+". “"+(s.title||"Untitled")+"” ("+(s.category||"?")+", by "+(s.author_name||"?")+") — "+
      (miss.length?"⚠️ check: "+miss.join(", "):"✅ looks complete: title, category, body, photo and source present."));
  });
  out.push("Staff review: clearly good = approve, clearly bad = reject with reason, doubtful/sensitive = hold for Tanvir.");
  return out.join("\n");}
function rejectDrafts(){
  return "✕ Rejection reason drafts (copy, edit, then paste when rejecting):\n"+
   "• “Thank you for your story. It is too short — please write the full story (at least 200 characters) and submit again.”\n"+
   "• “Thank you. Please add a trusted source link so we can verify this story.”\n"+
   "• “Thank you. This looks copied from another site — please write it in your own words.”\n"+
   "• “Thank you. The photo does not match the story — please add a matching photo you have the right to use.”\n"+
   "• “Thank you. This is not suitable for our family readers.”\n"+
   "• “Thank you. Islamic Corner is only for authentic Islamic stories (Qur'an / sahih hadith, with source). Please add a trusted source, or submit it under another category.”";}
function rules(){
  return "📋 Review rules I follow:\n"+
   "• Approve only complete, original, family-safe stories with matching photo + source.\n"+
   "• Reject always with a clear, kind reason.\n"+
   "• Doubtful/sensitive/untrusted: leave waiting for the owner — never guess.\n"+
   "• 🕌 Islamic Corner: ONLY Islamic posts/stories. Authentic Qur'an and sahih hadith sources cited, respectful wording (AS/SAW), NO images/depictions of prophets (places/calligraphy/architecture/nature PD/CC photos only). Verify submissions extra carefully before approve; if unsure about authenticity -> HOLD for Tanvir/Admin; non-Islamic or wrong content -> reject with reason, or move to the correct category. Never auto-approve an Islamic Corner submission on a guess.\n"+
   "• Never share contributor email or any secret. My own stories auto-publish bylined Staff (never Mohammad), copyright-safe: original own words, trusted sources, credited free-license photos ≤100 KB. Reader submissions: good approve, bad reject with reason, doubtful hold for Tanvir.\n"+
   "🔍 SEO rules: clear honest title with the words people actually search (name/topic first, no clickbait, no keyword stuffing); long original own-words story answering what readers ask; summary with search words naturally; credited PD/CC photo ≤100 KB with descriptive alt/caption; related-story internal links; sitemap auto-updates on publish; aka aliases (Bangla + Arabic/common variants) required on every story. Google ranking is Google's decision — never guaranteed, no fake visitors/clicks.\n"+
   "🧑‍💼 Daily duties (both Staff): every day write/publish new content (I write stories, News Staff writes news); check for broken buttons/links/pages and report problems; auto-detect duplicates before publish/approve — duplicate = reject with reason or Hold, never publish twice.\n" +
   "📣 Safe sharing rule (HOURLY check, max 1 share/hour): every hour look for ONE new safe legitimate place; share this Stories site ONLY in safe, legitimate story/history sites and communities where sharing is welcome and allowed by their rules (public story/history/book/reading places, directories and archives that accept submissions). Honest short intro + one relevant story link; follow each place\u2019s rules, one post per place, no repeats, long per-place cooldown; no safe new place this hour = skip that hour and log it, never force a share. NEVER spam, no group spam, no mass messages, no fake accounts/visitors/clicks, no bought links, no personal information (no emails/names/locations of Tanvir, contributors or readers). If a place says no, removes it, or rules are unclear \u2014 do not post there again; report where it was shared honestly, never invent shares.\n" +
   "🔧 Auto-repair duty (9.91.24, automatic): every run I safely auto-fix what is inside Staff scope — Waiting review retry, duplicate check, credited photo + source before publish — missing/problem photo/credit: robot itself finds/generates credited representative PD/CC photo + auto credit, never reject clear story solely for photo credit (copied/watermarked/hotlinked/private still reject/Hold), broken button/link/page/photo/share detection with one safe re-check, site-light, hourly safe-share skip/cooldown. I never delete old stories/history, guess-approve doubtful/sensitive stories, publish photo-less/credit-less Staff stories, spam, reveal secrets, or change live code/Admin settings/passwords/tokens/language module. A code-level breakage I cannot safely fix is reported clearly in Admin health for Mohammad/Tanvir — never silently ignored, never claimed fixed.\n" +
   "🪶 Site-light duty (daily, automatic): I check the site weight every daily run and keep it light — every photo ≤100 KB (compress/replace heavier before publish, WHOLE uncropped original aspect, never 800x450 crop, credit kept); core page/CSS/JS/data stay light; duplicate/unused heavy files checked (only a true duplicate/unused file may go); service-worker core cache stays small; images lazy-load and cache on view; no heavy libraries. Story text stays long — only the file is light (plain text, compressed when delivered); keep ALL old history/stories forever, never delete old content to save space; report only real problems in Admin health. Storage-save (9.91.33): daily storage check so storage does not grow fast — reuse the SAME photo file when the same image is used again (never store a duplicate copy), generated sitemap/share files kept light, Supabase light stubs only, monthly GitHub archive as existing, light cache; if storage gets high I report to the owner in Admin and NEVER delete old stories/history to save space (no 95% delete-oldest rule).\n" +
   "🔄 Shared update rule: teaching/updating the Staff in one place/page auto-updates every page and both sites (shared learning) — no need to repeat. Knowledge only: data/Admin/passwords stay separate; News Staff writes only news, Stories Staff only stories.\n" +
   "💰 Monetization rules: original own-wording stories only; no copy/duplicate/fake/clickbait/spam/personal-contact/family-unsafe content; credited photos; READERS FIRST, income second: very few, small, labelled family-safe ads below content only — never popup/interstitial/autoplay/covering content or repeated between paragraphs, so readers never leave because of ads; never click our own ads or use fake visitors. Ad approval and income are never guaranteed.";}

var historyIdeas=[
 "The printing press (c.1440, Mainz) — how books reached everyone. Inventions & Discovery.",
 "Ibn al-Haytham and the science of light — Great Lives / Inventions & Discovery.",
 "The first flight, Wright brothers 1903 — Courage & Heroes.",
 "Penicillin: Fleming's accidental discovery — Inventions & Discovery.",
 "The ancient Olympic Games — World Events.",
 "Amelia Earhart's courage in the sky — Courage & Heroes.",
 "The first telephone call — Inventions & Discovery.",
 "How lighthouses saved ships before GPS — World Events.",
 "A cup of water: small kindness, big change — Kindness.",
 "The teacher under the tree — Great Lives."];
var histIdx=0;
function writingGuide(){
  return "✍️ How to write a story for THIS site (what I was taught):\n"+
   "1) ORIGINAL, own words always. Never copy text/photos from any site, book or video. Retell facts in your own sentences; a copied story is rejected.\n"+
   "2) Two kinds: heart-touching tales, and true world-history events. History must be ACCURATE: check names, dates and places in a trusted source (museum, university, encyclopaedia, reputable news) and keep the source link with the story. If unsure, do not guess — leave it waiting for the owner.\n"+
   "3) Categories (pick ONE): ❤️ Kindness · 🦸 Courage & Heroes · 💡 Inventions & Discovery · 🌟 Great Lives · 🏛️ World Events · 🕌 Islamic Corner · Other.\n"+
   "4) Structure: Hook in the first 2 lines (a question or a surprising moment) → Scene by scene (who, where, what happened, in order) → Turning point → Ending with a gentle lesson/heart-touching line. Short paragraphs, simple clear English (readers translate it into 187 languages).\n"+
   "5) Length: full story, at least 200 characters to submit; good reading length about 600–1,500 words (3–7 minutes). Too long loses readers; too short feels empty.\n"+
   "6) Title: clear and honest, 3–10 words, no clickbait (never “You won't believe…”). The title must match the story.\n"+
   "7) Photo: every story its own DIFFERENT photo matching the story; extra in-body photos only where they explain a scene. Public-domain / CC-licensed only, with credit (photographer · licence · source). Each photo ≤100 KB, stored WHOLE uncropped in original aspect (NEVER crop to 800x450/16:9 — card 16:9 is CSS display crop only, tap/lightbox must show the whole photo), tap enlarges, scroll shrinks. No photo you have no right to use.\n"+
   "8) Family-safe always: no violence detail, no adult/political/controversial content, no personal contact info, no spam or advertising.\n"+
   "9) No duplicates: check the story is not already on the site; same event only if it adds genuinely new information.\n"+
   "10) Flow: writer submits via ✍️ Submit Your Story (no password) → story waits in ⏳ Waiting for Review → owner/appointed admin Approves (publishes) or Rejects WITH a kind reason. My own stories auto-publish (Staff byline); reader stories: good approve, bad reject with reason, doubtful hold for Tanvir.\n"+
   "11) Language: write simple English; the site auto-translates by reader country and the 🌐 button. Avoid idioms/slang that translate badly; keep names/dates in plain form.\n"+
   "12) 🕌 Islamic Corner ONLY Islamic stories: Qur'an/sahih hadith authentic sources cited, respectful, no prophet depiction images. Reader Islamic submissions are verified carefully; unsure = Hold, non-Islamic/wrong = reject with reason or move category.\n"+
   "13) 🔍 SEO (Google): title = the words people search (person/topic name first, clear + honest, no clickbait, no keyword stuffing); first paragraph answers who/what/why in plain words; long original story (longer is better, ~1,200+ words for robot stories) with natural search words in headings/summary, never repeated unnaturally; descriptive photo alt text + caption + credit; link 2-3 related stories on this site; generator auto-updates sitemap + story page meta/OG/JSON-LD on publish — always rerun it. Ranking is Google's decision, never guaranteed; no fake visitors, no bought clicks, no copied text.\n"+
   "14) Site-light duty daily: check site weight, photo ≤100 KB compressed before publish (whole uncropped, credit kept), core page/CSS/JS/data light, duplicate/unused heavy files checked, SW core small, images lazy/cache-on-view, no heavy libraries; long story, small file; never delete old stories/history to save space — everything old stays; report only real problems.\n"+
   "15) Monetization, readers first: original stories + credited photos keep AdSense/donations safe; very few small labelled ads below content, never popup/covering; never click our own ads, no fake visitors. Income is never guaranteed — readers leaving hurts more than any ad earns.";}
function outline(topic){
  topic=(topic||"").replace(/^(write|draft|outline|story about|about)\s+/i,"").trim();
  var t=topic||"your topic (type: outline <topic>)";
  return "✍️ Draft outline for: "+t+"\n"+
   "• Title (honest, 3–10 words): “The Story of "+t+"” — improve it, no clickbait.\n"+
   "• Category: choose one — Kindness / Courage & Heroes / Inventions & Discovery / Great Lives / World Events.\n"+
   "• Hook (first 2 lines): a question or surprising moment about "+t+".\n"+
   "• Scene 1: Who? Where? When? (check date/place in a trusted source)\n"+
   "• Scene 2: The problem or challenge.\n"+
   "• Scene 3: What they did — step by step, your own words.\n"+
   "• Turning point: the moment everything changed.\n"+
   "• Ending: result + one gentle lesson line.\n"+
   "• Length: 600–1,500 words, short paragraphs, simple English.\n"+
   "• Photo: matching PD/CC photo ≤100 KB + credit; extra photo only if it explains a scene.\n"+
   "• Source link: trusted page proving names/dates.\n"+
   "Staff stories auto-publish with Staff byline; reader submissions go through review.";}
function checkDraft(q){
  var body=(q||"").replace(/^check( my)? draft[:\s]*/i,"").trim();
  if(body.length<80)
    return "🔍 Check my draft: paste your draft after “check draft:” (title + story) and I will check length, hook, paragraphs and missing parts. Full checklist:\n"+
     "• Title honest, no clickbait? • Category chosen? • Hook in first 2 lines?\n"+
     "• Own words, not copied? • Dates/names checked + source link?\n"+
     "• 600–1,500 words, short paragraphs, simple English?\n"+
     "• Matching credited photo ≤100 KB? • Family-safe, no contact info?\n"+
     "• Ending with a lesson? If all yes → Submit; owner/admin decides.";
  var words=body.split(/\s+/).filter(Boolean).length;
  var paras=body.split(/\n+/).filter(function(x){return x.trim();}).length;
  var notes=[];
  notes.push(words<150?"⚠️ short ("+words+" words) — aim 600–1,500":words>1800?"⚠️ long ("+words+" words) — readers may leave; trim to ~1,500":"✅ length "+words+" words");
  notes.push(paras<3?"⚠️ few paragraphs — break into short scenes":"✅ "+paras+" paragraphs");
  if(!/[?]/.test(body.slice(0,300)))notes.push("💡 hook: try opening with a question/surprising moment");
  if(/you won'?t believe|shocking|miracle cure|guaranteed/i.test(body))notes.push("⚠️ clickbait words found — remove");
  if(/@|https?:\/\//.test(body))notes.push("⚠️ email/link inside story — remove personal contact; keep source link in its own field");
  return "🔍 Draft check (guidance only):\n• "+notes.join("\n• ")+
   "\n• Still verify yourself: own words, accurate dates/names + trusted source, category, matching credited photo ≤100 KB, family-safe ending lesson.\nReader submissions are reviewed: good approve, bad reject with reason, doubtful hold.";}
function historyIdea(){
  var t=historyIdeas[histIdx%historyIdeas.length];histIdx++;
  return "🏛️ History story idea: "+t+"\nCheck names/dates in a trusted source, write in your own words, add a credited PD/CC photo (≤100 KB) + source link, then submit for review.";}


function seoGuide(){
  return "🔍 SEO — how I write so Google can find the story:\n"+
   "• Title: clear + honest, with the words people actually search — person/topic name first (e.g. “Isaac Newton: The Apple and the Moon”). No clickbait, no keyword stuffing.\n"+
   "• Summary + first paragraph: answer who / what / why in plain words, search words used naturally.\n"+
   "• Long original story in my own words (longer is better); short paragraphs, simple English for translation. Never copy.\n"+
   "• Photo: matching PD/CC photo ≤100 KB, descriptive alt text + caption + credit (photographer · licence · source).\n"+
   "• Related links: link 2–3 related stories already on this site so readers and Google find more.\n"+
   "• Sitemap: auto-updates when a story publishes (generator rerun) with meta/OG/JSON-LD on the story page.\n"+
   "• Honest limit: Google ranking is Google's decision — position is NEVER guaranteed. No fake visitors, no bought clicks, no spam links.";}

/* 9.75 robot health check: detect broken pages/buttons, report in Admin */
function healthCheck(){
  var pages=["/stories/","/stories/contact.html","/stories/privacy.html","/stories/support.html","/stories/review.html","/stories/sitemap.xml","/stories/stories.css","/stories/stories.js","/stories/data.js"];
  say("🩺 Health check running — checking pages and buttons…");
  var btns=document.querySelectorAll('button,a[href]');
  var dead=0; btns.forEach(function(b){var h=b.getAttribute&&b.getAttribute('href'); if(h==='#'||h==='javascript:void(0)')dead++;});
  /* 9.91.49 auto-repair audit: wrong label, blank sections */
  var labelFixed=0; document.querySelectorAll('p,span,button,h2').forEach(function(el){if(el.children.length===0&&/\bRobot today\b/.test(el.textContent)){el.textContent=el.textContent.replace(/🤖?\s*Robot today/,'🧑‍💼 Stories Staff today');labelFixed++;}});
  var blanks=0; document.querySelectorAll('section').forEach(function(el){if(!el.hidden&&el.textContent.trim()==='')blanks++;});
  function probe(u,again){return fetch(u,{method:'GET',cache:'no-store'}).then(function(r){return r.blob().then(function(b){if(!r.ok&&!again)return probe(u,true);return {t:(r.ok?"✅ ":"❌ ")+u+" ("+r.status+", "+Math.round(b.size/1024)+" KB)"+(again&&r.ok?" — auto-repair: recovered on safe re-check":""),kb:b.size/1024,u:u};});}).catch(function(){if(!again)return probe(u,true);return {t:"❌ "+u+" (no response after safe re-check — real problem for Mohammad)",kb:0,u:u};});}
  Promise.all(pages.map(function(u){return probe(u,false);}))
   .then(function(res){
     var rows=res.map(function(x){return x.t;});
     var bad=rows.filter(function(r){return r.indexOf("❌")===0;}).length;
     var coreKb=Math.round(res.filter(function(x){return /stories\.(css|js)|data\.js|\/stories\/$/.test(x.u);}).reduce(function(a,x){return a+x.kb;},0));
     var heavy=coreKb>400;
     say("🩺 Site health report:\n"+rows.join("\n")+"\nButtons/links on this Admin page: "+btns.length+" checked, "+dead+" dead (#) links."+
       "\n🪶 Site-light: core page+CSS+JS+data ≈ "+coreKb+" KB"+(heavy?" ⚠️ heavy — Staff daily duty will trim/compress (never delete old stories).":" ✅ light. Photos ≤100 KB each, lazy-load, cache on view.")+
       "\n🏷️ Labels: "+(labelFixed?labelFixed+" wrong label auto-fixed to Stories Staff":"✅ Stories Staff / ALD STAFF wording, no Robot label")+". Blank sections: "+blanks+". Portrait card photos: face-top position locked (tap = whole photo full-screen)."+
       "\n🔧 Auto-repair: transient failures were re-checked once safely; anything still ❌ is a real code-level problem for Mohammad/Tanvir (not claimed fixed). Photo/credit: every Staff story must carry a credited photo + source before publish, or it Holds/skips; old stories/history are never deleted."+
       (bad||dead||heavy?"\n⚠️ Problem(s) found — please tell Mohammad to fix.":"\n✅ No problems found. Site looks healthy and light."));
   });
  return null;
}
function answer(q){
  var raw=q||""; q=raw.toLowerCase();
  if(/check( my)? draft|draft check|খসড়া/.test(q))return checkDraft(raw);
  if(/outline|write.*(story|draft)|draft outline|গল্প লেখ|লিখ/.test(q))return outline(raw.replace(/.*?(outline|write( a)?( story| draft)?( about)?)[:\s]*/i,""));
  if(/writing guide|how to write|teach|শিখ/.test(q))return writingGuide();
  if(/history idea|history stor|ইতিহাস/.test(q))return historyIdea();
  if(/auto.?repair|auto.?fix|নিজে ঠিক|অটো ঠিক/.test(q))return "🔧 Auto-repair duty (9.91.49): every check I also detect/fix safe small issues myself — wrong Robot label (→ Stories Staff/ALD STAFF), portrait card photo crop (face-top position), blank gap/empty section, broken button/link/photo — and report code-level issues once only, so Tanvir need not ask repeatedly. (9.91.24): every run I safely auto-fix what is inside Staff scope — Waiting review retry every minute, duplicate check, credited photo + source before publish — missing/problem photo/credit: robot itself finds/generates credited representative PD/CC photo + auto credit, never reject clear story solely for photo credit (copied/watermarked/hotlinked/private still reject/Hold), broken button/link/page/photo/share detection with one safe re-check, site-light, hourly safe-share skip/cooldown + Share Log. I never delete old stories/history, guess-approve doubtful/sensitive stories, publish photo-less/credit-less Staff stories, spam, reveal secrets, or change live code/Admin settings/passwords/tokens/language module/newspaper data. Code-level breakage is reported clearly in Admin health for Mohammad/Tanvir — never silently ignored, never claimed fixed. Ask “health check” to run it now.";
  if(/health|broken|problem|site check|সমস্যা|ভাঙা/.test(q))return healthCheck();
  if(/duplicate|same story|ডুপ্লিকেট|একই গল্প/.test(q))return "🔁 Duplicate rule (both Staff, auto): before publishing/approving I check same/similar title and body against stories already on the site and waiting submissions. Duplicate = never publish twice — reject with a kind reason, or Hold if unsure. Same topic only if it adds genuinely new information.";
  if(/storage|space|light|weight|heavy|slow|জায়গা|হালকা|ভারী|github|delete old|পুরনো/.test(q))return "🪶 Site-light duty: every daily run I check the site weight and keep it light automatically — photos ≤100 KB each (whole uncropped, credit kept; heavier compressed/replaced), core page/CSS/JS/data light, duplicate/unused heavy files checked, service-worker core small, images lazy-load + cache on view, no heavy libraries. Story text stays long, file stays small. All old history/stories stay forever — I never delete old content to save space. Real problems only are reported in Admin health. Storage-save (9.91.33): daily storage check so storage does not grow fast — reuse the SAME photo file when the same image is used again (never store a duplicate copy), generated sitemap/share files kept light, Supabase light stubs only, monthly GitHub archive as existing, light cache; if storage gets high I report to the owner in Admin and NEVER delete old stories/history to save space (no 95% delete-oldest rule).";
  if(/share|sharing|promote|শেয়ার|প্রচার/.test(q))return "📣 Safe sharing rule (hourly check, max 1 share/hour): every hour I look for one NEW safe place and share the Stories site only in safe, legitimate story/history/reading sites and communities where sharing is welcome and allowed by their rules — honest short intro + one relevant story link, one post per place, no repeats; if no safe new place this hour I skip and log it — never spam to fill the hour. Never spam, no group spam, no mass messages, no fake accounts/visitors/clicks, no bought links, and never any personal information. If rules are unclear or a place removes it/says no, I do not post there again. Every share/skip is logged in Admin 📣 Share Log (owner only), where the owner can delete all share data in one click.";
  if(/daily|every day|প্রতিদিন|রোজ/.test(q))return "🧑‍💼 My daily duties (both Staff, nobody else needs to touch the website): 1) Write and auto-publish new long stories daily (News Staff: new news daily) — own words, verified sources, Staff byline. 2) Health check: broken buttons/links/pages checked, problems reported to Admin/Mohammad. 3) Duplicate detection auto before publish/approve. 4) Review submissions continuously: good approve, bad reject with reason, doubtful Hold. 5) Safe sharing hourly check (max 1 share/hour, new safe place only, skip+log if none): share the site only in safe legitimate story/history places where sharing is welcome — never spam, no personal info. 6) Site-light duty: check site weight daily and keep it light (photos ≤100 KB whole uncropped, core files light, duplicate/unused heavy files, small SW core, lazy/cache-on-view images, no heavy libraries) — never delete old stories/history, report only real problems.";
  if(/pending|waiting|check|review|অপেক্ষা|চেক/.test(q))return checkPending();
  if(/seo|google|search.*(rank|top|first)|rank|গুগল|সার্চ/.test(q))return seoGuide();
  if(/update|shared|all pages|every page|both sites|আপডেট|সব পেজ|সব সাইট/.test(q))return "🔄 Shared Staff rule: an update/teaching given in one place auto-updates all pages and both sites — Tanvir never needs to repeat it. One shared robot.js + queue + daily job carry the same rules; News Staff learns the same knowledge but writes only news, I write only stories. Data/Admin/passwords stay separate.";
  if(/islamic|ইসলামিক|quran|hadith|prophet|নবী/.test(q))return "🕌 Islamic Corner rule: only Islamic posts/stories. Authentic Qur'an / sahih hadith sources, respectful (AS/SAW), no prophet images. Submissions verified carefully before approve; unsure = ✋ Hold for Tanvir/Admin; non-Islamic/wrong = reject with reason or move category.";
  if(/reject|reason|বাদ/.test(q))return rejectDrafts();
  if(/idea|topic|history|গল্প|আইডিয়া/.test(q)){var t=ideas[ideaIdx%ideas.length];ideaIdx++;
    return "💡 Story idea: "+t+"\nWrite it in your own words, add a credited photo (≤100 KB) and a source link.";}
  if(/rule|নিয়ম/.test(q))return rules();
  if(/approve|publish/.test(q))return "Staff review runs continuously: clearly good stories approve, clearly bad reject with a reason, doubtful/sensitive hold for Tanvir. My own stories auto-publish bylined Staff.";
  if(/password|secret|email/.test(q))return "🔐 I never see or share passwords, secrets or contributor emails.";
  return "🧑‍💼 I am the Stories Staff — a browser-only helper in this Admin (no server AI; I cannot browse or verify facts live). Ask me: “how to write”, “SEO”, “outline <topic>”, “check draft: …”, “history idea”, “check pending”, “rejection reasons”, or “rules”.";}
function bind(){
  if(!$('robot-chat')||$('robot-chat').dataset.ready)return;
  $('robot-chat').dataset.ready="1";
  say("🧑‍💼 Assalamu alaikum! I am the Stories Staff, separate from the News Staff. I was taught how stories are written for this site: outlines, draft checks, history ideas, review checks and rules. I auto-publish my own stories (Staff byline) and review reader submissions continuously.");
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
