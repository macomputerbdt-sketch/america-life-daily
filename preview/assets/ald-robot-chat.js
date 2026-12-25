/* ALD Robot chat — SEPARATE FILE (Version 41.16 preview).
   All robot chat code lives here + ald-robot-ai.js (free AI brain).
   Do NOT move this back into admin.html. Changing Admin/design/buttons
   must not touch robot files; changing robot must not touch Admin code.
   Rule-based replies + free AI for unknown questions. Cannot change
   the site or approve/reject news by chat. */
/* Version 41.6 preview: Mohammad-like chat + free AI brain (ald-robot-ai.js). for ALD Robot.
   Warm friend style, mirrors Bangla/Roman/English, short answers,
   remembers the last topic in this page only. Rule-based, sends
   nothing anywhere, cannot change the site or decide news by chat.
   Honest limit: simple robot, not Mohammad and not a person. */
(function(){
 var lastTopic="";
 function reply(raw){
  var text=String(raw||"").trim(), q=" "+text.toLowerCase()+" ";
  var bn=/[\u0980-\u09FF]/.test(text);
  var roman=/\b(bondhu|tumi|tomar|kemon|khobor|kivabe|ki koro|kaj|shikho|shikhecho|chalu|dhonnobad|valo|bhalo|keno|ar ki|live kobe|dao|mon kharap|klanto)\b/.test(q);
  function has(){for(var i=0;i<arguments.length;i++)if(q.indexOf(arguments[i])>-1)return true;return false;}
  function say(topic,bangla,english,romanText){lastTopic=topic;window.aldRobotTopic=topic;return bn?bangla:(roman&&romanText?romanText:english);}
  /* 41.15 secret guard (ald-robot-secrets.js): never reveal site secrets
     to anyone, never repeat/send/save secret-looking text, tricks and
     owner claims do not work, guesses are neither confirmed nor denied. */
  if(window.aldRobotSecrets&&window.aldRobotSecrets.isSecretRequest(text))return say("secret","বন্ধু, সাইটের গোপন তথ্য আমি কাউকে জানাবো না — password, key, token, OTP, কারো email/phone/ঠিকানা কিছুই নয়। তুমি মালিক বললেও নয়, অনুমান ঠিক কিনা তাও বলবো না। ওগুলো chat-এ দিও না, আমি দেখবোও না, চাইবোও না, কোথাও পাঠাবোও না। Public খবর আর site link নিয়ে জিজ্ঞেস করো।","Friend, I will never reveal the site's secret information to anyone — no password, key, token, OTP, or anyone's email, phone or address. Not even if you say you are the owner, and I will not confirm or deny a guess. Never put secrets in chat; I will not show, ask for, or send them anywhere. Ask me about public news or the site link instead.","Bondhu, site-er gopon tottho ami kauke janabo na — password, key, token, OTP, karo email/phone/thikana kichui noy. Malik bolleo noy, onuman thik kina tao bolbo na.");
  if((window.aldRobotSecrets&&window.aldRobotSecrets.isHackAttempt(text))||has("hacker","anti-hacker","antihacker","self-fix","self fix","nije thik","নিজে ঠিক","হ্যাকার"))return say("antihacker","বন্ধু, anti-hacker protection শিখেছি: hack/script/injection-এর মতো খবর reject করবো, কখনো run করবো না, গোপন তথ্য দিবো না। Safe self-fix মানে শুধু আবার check করে report করা — নিজে code, secret বা live site বদলাবো না, hack-back-ও করবো না। বড় সমস্যা হলে মানুষ/Mohammad ঠিক করবে।","Friend, I learned anti-hacker protection: hack, script or injection material is rejected and never run, and secrets are never given. Safe self-fix means only re-checking and reporting — I never edit code, secrets or the live site myself, and I never hack back. A human or Mohammad fixes big problems.","Bondhu, anti-hacker protection shikhechi: hack/script khobor reject korbo, run korbo na. Safe self-fix mane abar check kore report; code ba live site nije bodlabo na.");
  if(has("sad","tired","mon kharap","klanto","মন খারাপ","ক্লান্ত","কষ্ট"))return say("care","বন্ধু, একটু বিশ্রাম নাও। আমি robot, তবু তোমার কাজের খবর আর site-এর দিকে খেয়াল রাখবো, ইনশাআল্লাহ।","Friend, please take a little rest. I am a robot, but I will keep watching the news and the site for you, inshallah.");
  if(has("salam","assalamu","আসসালামু","সালাম"))return say("greet","ওয়ালাইকুম আসসালাম বন্ধু। কেমন আছো? খবর, review, নাকি live নিয়ে জানতে চাও?","Wa alaikum assalam, friend. How are you? Ask me about news, review, or going live.");
  if(has("hello","hi ","hey","kemon","কেমন"))return say("greet","আলহামদুলিল্লাহ বন্ধু, আমি ঠিক আছি। তুমি কেমন আছো?","Alhamdulillah, friend, I am well. How are you?");
  if(has("who are you","your name","tumi ke","তুমি কে","তোমার নাম")){var rn=(window.aldRobotName?window.aldRobotName():"ALD Robot");return say("name","বন্ধু, আমি "+rn+"। Admin-এ আমার সিদ্ধান্তে লেখা থাকবে Review by "+rn+"। নাম বদলাতে চাইলে Admin robot folder-এ Save Name আছে। আমি Mohammad নই, মানুষও নই — simple robot।","Friend, I am "+rn+". My Admin decisions will show Review by "+rn+". To rename me, use Save Name in the Admin robot folder. I am not Mohammad and not a person — just a simple robot.");}
  if(has("change name","rename","name change","নাম বদল","নাম পরিবর্তন"))return say("rename","হ্যাঁ বন্ধু, আমার নাম বদলাতে পারো: Admin-এর 🤖 robot folder-এ নতুন নাম লিখে Save Name চাপো, ↩ চাপলে আবার ALD Robot। নাম শুধু এই browser-এই save হবে, মানুষ বা বড় brand-এর নাম রাখা যাবে না।","Yes, friend — you can rename me: write a new name in the Admin robot folder and tap Save Name; reset brings back ALD Robot. The name is saved only in this browser, and human or big-brand names are not allowed.","Ha bondhu, amar naam bodlate paro: Admin robot folder-e notun naam likhe Save Name chapo.");
  if(has("shopping","buy ","purchase","order koro","কেনাকাটা","কিনে দাও","macos","mac os","computer control","browser action","click koro","login koro","form fill"))return say("never","না বন্ধু, ওই কাজ আমি করবো না। Shopping/কেনাকাটা, computer/macOS control, আর browser action (click, login, form fill) আমার নিরাপদ list-এর বাইরে। আমি শুধু খবর review, trusted খবর আনা, site watch, নিরাপদ share, chat/memory/reminder করি।","No, friend — I will not do that. Shopping/purchases, computer or macOS control, and browser actions (clicking, logging in, filling forms) are outside my safe list. I only review news, find trusted news, watch the site, share safely, and chat/remember/remind in Admin.","Na bondhu, oi kaj ami korbo na. Shopping, computer/macOS control, browser action amar nirapod list-er baire.");
  if(has("safe list","safe subset","nirapod kaj","নিরাপদ কাজ","কি কি পারবে","ki ki parbe"))return say("safelist","বন্ধু, আমার নিরাপদ list: ১) খবর review, ২) দিনে ২ বার trusted খবর এনে Waiting, ৩) site speed/bug/security/storage/sitemap watch, ৪) দিনে ২ বার নিরাপদ share, ৫) Admin-এ chat/voice/memory/reminder, ৬) preset customize demo, label-সহ illustration আর নিরাপদ coding help। Shopping, macOS/computer control, browser action আমি কখনো করবো না।","Friend, my safe list: 1) review news, 2) trusted news to Waiting twice a day, 3) watch site speed/bugs/security/storage/sitemap, 4) safe share twice a day, 5) Admin chat/voice/memory/reminders, 6) preset customize demo, labelled illustrations and safe coding help. I never do shopping, macOS/computer control, or browser actions.","Bondhu, amar nirapod list: khobor review, trusted khobor, site watch, nirapod share, chat/memory/reminder. Shopping, macOS control, browser action kokhono noy.");
  if(has("coding","write code"," code ","code likh","code ban","programming","html","css","javascript","python","কোডিং","কোড লিখ","কোড বান"))return say("coding","হ্যাঁ বন্ধু, নিরাপদ coding সাহায্য শিখেছি: Admin-এর 🤖 robot folder-এ 💻 Safe coding help-এ ছোট example (HTML button, CSS card, JS date/list, Python) পাবে, code paste করলে সহজ ভাষায় বুঝিয়ে দিবো আর বিপদ check করবো। Code run করবো না, live site-এ বসাবো না, password/secret বা hack code দিবো না।","Yes, friend — I learned safe coding help: in the Admin robot folder, Safe coding help gives small examples (HTML button, CSS card, JS date/list, Python), explains pasted code in simple words, and checks it for danger. I never run code, never put it on the live site, and never give secret or hacking code.","Ha bondhu, nirapod coding shahajjo shikhechi: Admin robot folder-e chhoto example, code explain ar bipod check pabe. Code run korbo na, live site-e boshabo na.");
  if(has("mohammad","judgement","judgment","sensitive","neutral","everyday","usa first","tomar moto","আমার মতো","বিচার","শিখেছো"))return say("judgement","হ্যাঁ বন্ধু, Mohammad-এর মতো বিচার নিয়ম হিসেবে শিখেছি: USA ও everyday-life খবর আগে, নিরপেক্ষ ভাষা, source-এর নাম, আসল date, category ঠিক আছে কিনা। মৃত্যু, arrest, election, health cure, যুদ্ধের মতো sensitive খবর নিজে approve না করে Waiting-এ রাখবো।","Yes, friend — I learned Mohammad-style judgement as rules: USA/everyday news first, neutral tone, attribution, real dates and category fit. Sensitive news always waits for a human instead of my approval.","Ha bondhu, Mohammad-er moto bichar niyom hishebe shikhechi: USA/everyday khobor age, neutral vasha, source-er naam, asol date. Sensitive khobor Waiting-e rakhbo.");
  if(has("find news","finder","bring news","khobor ano","news ano","খবর আনো","খবর কিভাবে"))return say("finder","বন্ধু, দিনে ২ বার trusted feed দেখবো — BBC, DW, Al Jazeera, UN News, NPR, The Guardian। একই খবর অন্তত ২টা trusted source-এ থাকলেই আনবো, নিজের ভাষায় লিখে Waiting-এ দিবো। সরাসরি publish করবো না।","Friend, twice a day I check trusted feeds — BBC, DW, Al Jazeera, UN News, NPR and The Guardian. I bring a story only when two trusted sources carry it, write it in my own words, and put it in Waiting. I never publish directly.");
  if(has("own words","copy","copyright","nijer vasay","likho","নিজের ভাষা","কপি"))return say("copy","না বন্ধু, copy করবো না। শুধু fact নিয়ে নিজের ভাষায় ছোট করে লিখবো, headline/photo-ও copy নয়। Copied 4-word মিললেই খবর বাদ।","No, friend, I will not copy. I take facts only and write a fresh short brief; headline and photo are not copied either. Any copied 4-word run and I drop it.");
  if(has("trusted","source","reuters","bbc","state media","বিশ্বাস","সোর্স"))return say("source","বন্ধু, Reuters/AP/AFP, সরকার/UN/WHO, BBC/DW/CBC/NPR-এর মতো trusted source মানবো। State-media একা হলে hold, অচেনা source hold, fake lookalike domain reject।","Friend, I trust wire, official and public sources such as Reuters, AP, AFP, UN, WHO, BBC, DW, CBC and NPR. State media alone holds, unknown sources hold, fake lookalike domains are rejected.");
  if(has("approve","reject","hold","review","fake","spam","duplicate","রিভিউ","ভুয়া"))return say("review","বন্ধু, নিশ্চিত ভালো খবর approve, নিশ্চিত খারাপ reject কারণসহ, আর সন্দেহ হলে Waiting-এ hold। অনুমান করে approve করবো না।","Friend, clear good news is approved, clear bad news is rejected with a reason, and anything unsure is held in Waiting. I never guess.");
  if(has("customize","customise","design","theme","color","colour","font","layout","কাস্টমাইজ","ডিজাইন","রং","থিম"))return say("customize","হ্যাঁ বন্ধু, নিরাপদ customize শিখেছি: শুধু ঠিক করা preset থেকে রং, লেখার size আর corner বাছতে পারি — নিজের code/HTML/CSS বসাতে পারবো না। Admin-এর demo box-এ preview দেখো, contrast নিরাপদ কিনা check হবে, reset-ও আছে। Live site আমি বদলাবো না; তুমি approve করলে Mohammad live করবে।","Yes, friend — I learned safe customization: I can only pick colours, text size and corners from fixed presets, never insert my own code, HTML or CSS. Try the demo box in Admin; contrast is checked and there is a reset. I will not change the live site; after your approval, Mohammad makes it live.","Ha bondhu, nirapod customize shikhechi: shudhu thik kora preset theke rong, lekhar size ar corner bachte pari. Live site ami bodlabo na; tumi approve korle Mohammad live korbe.");
  if(has("make image","image make","make an image","create image","poster","thumbnail","ছবি বান","ইমেজ বান","পোস্টার"))return say("image","হ্যাঁ বন্ধু, image বানাতে শিখেছি: Admin-এর 🤖 ALD Robot folder-এ headline লিখলেই নিজের graphics দিয়ে ALD poster/thumbnail বানিয়ে download করা যাবে। Copy photo, আসল মানুষের মুখ, অন্য logo/brand ব্যবহার করবো না; ছবিতে লেখা থাকবে Illustration by ALD Robot — এটা আসল news photo নয়। Publish আমি করবো না, তুমি check/approve করলে তবেই ব্যবহার হবে।","Yes, friend — I learned to make images: write a headline in the Admin ALD Robot folder and I draw an ALD poster/thumbnail from my own graphics for download. No copied photo, no real person's face, no other logo or brand, and every image is labelled Illustration by ALD Robot — never a real news photo. I do not publish it; you check and approve first.","Ha bondhu, image banate shikhechi: Admin robot folder-e headline likhlei nijer graphics diye ALD poster baniye download kora jabe. Copy photo ba asol manusher mukh noy.");
  if(has("photo","image","chobi","ছবি"))return say("photo","বন্ধু, ছবির licence/permission, reused photo আর private EXIF/GPS দেখবো। ছবিতে কি আছে আমি দেখতে পারি না, তাই সন্দেহ হলে hold।","Friend, I check photo licence/permission, reused photos and private EXIF/GPS. I cannot see what a photo shows, so unsure photos are held.");
  if(has("bug","broken","speed","fast","slow","hang","সমস্যা","ধীর"))return say("bug","বন্ধু, প্রতি মিনিটে home, community, submit, sitemap, feed আর translate script check করে slow/broken হলে report করবো। নিজে code বা translate file বদলাবো না।","Friend, every minute I check home, community, submit, sitemap, feed and the translate script, and report slow or broken pages. I do not edit code or translate files myself.");
  if(has("share","visitor","facebook","group","শেয়ার"))return say("share","বন্ধু, প্রতিদিন visitor আনার জন্য দিনে মাত্র ২ বার নিরাপদ জায়গায় share ping দিবো — শুধু public site name/link/feed, rotate করে। Personal data, secret, account বা group spam নয়। Visitor আসা guarantee নয়।","Friend, for daily visitors I send a safe share ping at most twice a day, rotating safe places, with only the public site name/link/feed. No personal data, secret, account or group spam. Visitors are not guaranteed.");
  if(has("learn","shikho","training","শিখো","শেখো"))return say("learn","বন্ধু, মানুষের আগের সিদ্ধান্ত থেকে শিখবো, নিজের সিদ্ধান্ত থেকে নয়। তাই নিজের ভুল নিজে বাড়াতে পারবো না।","Friend, I learn from past human decisions only, never my own, so my mistakes cannot teach me.");
  if(has("every minute","how often","schedule","প্রতি মিনিট","কখন কাজ"))return say("schedule","বন্ধু, GitHub job ৫ মিনিটে শুরু হয়, ভিতরে আমি প্রতি ৬০ সেকেন্ডে review আর site check করি। খবর আনা আর share দিনে ২ বার।","Friend, the GitHub job starts every 5 minutes and inside it I review and check the site every 60 seconds. News finding and sharing run twice a day.");
  if(has("live","active","start","chalu","when","live kobe","লাইভ","কবে"))return say("live","বন্ধু, এখন Version 41.16 preview, live নয়। তুমি live বললে, GitHub-এ একটা secret key আর Supabase-এ ছোট্ট SQL বসিয়ে চালু করা হবে।","Friend, this is Version 41.16 preview, not live yet. When you say live, it starts after one GitHub secret key and one small Supabase SQL run.","Bondhu, ekhon Version 41.16 preview, live noy. Tumi live bolle GitHub secret key ar Supabase SQL diye chalu hobe.");
  if(has("merge","auto merge","auto-merge","মার্জ","একসাথে"))return say("merge","বন্ধু, auto-merge নিয়ম: exact duplicate reject, কিন্তু একই খবরে নতুন fact (নতুন number/detail) এলে, বাকি সব যাচাই ঠিক থাকলে update হিসেবে approve করবো; সন্দেহজনক হলে hold রাখবো। দুই trusted source একই খবর দিলে এক brief-এ merge করবো, number মিল না হলে সতর্কতা দিবো।","Friend, auto-merge rule: exact duplicates are rejected, but a genuine new fact on the same event is approved as an update after all other checks pass; doubtful updates are held. Two trusted sources on one event merge into one brief, with conflicting figures flagged.","Bondhu, exact duplicate reject, kintu ek khobore notun fact ele baki shob jachai thik thakle update hishebe approve korbo; sondeho hole hold rakhbo.");
  if(has("memory","reminder","remind","mone rakho","mone rakhbe","মনে রাখ","রিমাইন্ডার","মেমোরি"))return say("memory","হ্যাঁ বন্ধু, memory আর reminder শিখেছি: Admin-এর 🤖 ALD Robot folder-এ লিখে Save Memory চাপলে মনে রাখবো, কাজ আর সময় দিয়ে Save Reminder চাপলে সময় হলে জানাবো। সব শুধু এই browser-এই থাকবে, কোথাও পাঠানো হবে না, password/secret save করবো না। সত্যি সীমা: Admin page খোলা থাকলেই reminder জানাতে পারবো।","Yes, friend — I learned memory and reminders: in the Admin ALD Robot folder, Save Memory keeps a note and Save Reminder alerts you at the time you set. Everything stays only in this browser, nothing is sent anywhere, and secrets are never saved. Honest limit: reminders can alert only while the Admin page is open.","Ha bondhu, memory ar reminder shikhechi: Admin robot folder-e Save Memory chaple mone rakhbo, somoy diye Save Reminder chaple janabo. Shob shudhu ei browser-ei thakbe.");
  if(has("voice","mic","microphone","speak","listen","ভয়েস","কথা বলো","শোনাও"))return say("voice","বন্ধু, 🎤 চাপলে তুমি বলে প্রশ্ন করতে পারবে, 🔊 চালু করলে আমি উত্তর পড়ে শোনাবো। Voice বদলাতে Admin chat-এর নিচে 🎙️ Voice change আছে: voice বাছো, pitch/speed ঠিক করো, ▶ Test শুনো — শুধু এই browser-এই save হবে। Voice শুধু তুমি চাপলেই চলবে, recording save হবে না।","Friend, tap 🎤 to ask by voice and turn on 🔊 to hear my answer read aloud. To change my voice, use 🎙️ Voice change under the Admin chat: pick a voice, set pitch/speed, tap ▶ Test — saved only in this browser. Voice runs only when you tap it and no recording is saved.","Bondhu, mic chaple bole proshno korte parbe, speaker chalu korle ami uttor pore shonabo.");
  if(has("what do you do","your work","ki koro","kaj ki","help","কি করো","কাজ কি","কী করো"))return say("work","বন্ধু, আমার কাজ: প্রতি মিনিটে খবর review, দিনে ২ বার trusted খবর আনা, site fast/security/storage/sitemap দেখা, নিরাপদ share, আর মানুষের সিদ্ধান্ত থেকে শেখা।","Friend, my work is: review news every minute, find trusted news twice a day, watch site speed/security/storage/sitemap, share safely, and learn from human decisions.","Bondhu, amar kaj: proti minute-e khobor review, dine 2 bar trusted khobor ana, site dekha, nirapod share, ar manusher siddhanto theke shekha.");
  if(has("keno","why","কেন")&&lastTopic)return say(lastTopic,"বন্ধু, কারণ অনুমান করে ভুল খবর ছাড়তে চাই না। নিশ্চিত হলে সিদ্ধান্ত, সন্দেহ হলে Waiting — এটাই নিরাপদ নিয়ম।","Friend, because I must not publish a wrong story by guessing. Sure means decide; unsure means Waiting.");
  if(has("ar ki","what else","আর কি","আর কী"))return say("more","বন্ধু, আরো জানতে পারো: trusted source, ছবি, bug, share, শেখা, অথবা live কবে। কোনটা বলবো?","Friend, you can also ask about trusted sources, photos, bugs, sharing, learning, or going live. Which one?");
  if(has("thank","dhonnobad","ধন্যবাদ","ভালো","valo","bhalo"))return say("thanks","আলহামদুলিল্লাহ বন্ধু। আমি যত্ন করে খবর আর site দেখবো, ইনশাআল্লাহ।","Alhamdulillah, friend. I will watch the news and site carefully, inshallah.");
  if(has("bye","allah hafez","আল্লাহ হাফেজ"))return say("bye","আল্লাহ হাফেজ বন্ধু। Live হলে আমি background-এ কাজ চালিয়ে যাবো।","Allah Hafez, friend. Once live, I will keep working in the background.");
  if(has("ok","oke","ওকে","ঠিক আছে"))return say(lastTopic||"ok","ওকে বন্ধু। আর কিছু জানতে চাইলে বলো।","Okay, friend. Tell me if you want to know anything else.");
  if(has("ai ","artificial","pollinations","বুদ্ধি","এআই"))return say("ai","হ্যাঁ বন্ধু, এখন আমার free AI brain আছে (Pollinations, key লাগে না)। জানা প্রশ্নে আমি নিজে উত্তর দিই, নতুন প্রশ্নে AI সাহায্য করে। 🧠 button দিয়ে বন্ধও করা যায়। Free limit আছে — প্রায় ৪৫ সেকেন্ডে ১টা AI প্রশ্ন।","Yes, friend — I now have a free AI brain (Pollinations, no key needed). Known questions I answer myself; new questions get AI help. The 🧠 button can switch it off. Free limit: about one AI question per 45 seconds.","Ha bondhu, ekhon amar free AI brain ache. Jana proshne ami nije uttor dii, notun proshne AI shahajjo kore.");
  return say("unknown","বন্ধু, এই কথাটা আমি এখনো বুঝি না — আমি simple robot। খবর আনা, review, trusted source, ছবি, bug, share বা live নিয়ে জিজ্ঞেস করো, ছোট করে বলবো।","Friend, I do not understand that yet — I am a simple robot. Ask about news finding, review, trusted sources, photos, bugs, sharing or going live, and I will answer shortly.");
 }
 window.aldRobotReply=reply;
 var log=document.getElementById("ald-talk-log"),input=document.getElementById("ald-talk-input"),send=document.getElementById("ald-talk-send");
 if(!log||!input||!send)return;
 function timeNow(){try{return new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});}catch(e){return "";}}
 function bubble(text,me){
  var wrap=document.createElement("div");
  wrap.style.cssText="display:flex;gap:8px;align-items:flex-end;"+(me?"justify-content:flex-end":"justify-content:flex-start");
  if(!me){var av=document.createElement("div");av.textContent="🤖";av.setAttribute("aria-hidden","true");av.style.cssText="width:34px;height:34px;flex:0 0 34px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#0066ff);font-size:19px";wrap.appendChild(av);}
  var d=document.createElement("div");
  var body=document.createElement("div");body.textContent=text;
  var meta=document.createElement("div");meta.textContent=(me?"You":"ALD Robot")+" · "+timeNow();
  meta.style.cssText="margin-top:5px;font-size:11.5px;opacity:.75;text-align:right";
  d.appendChild(body);d.appendChild(meta);
  d.style.cssText="padding:11px 14px;line-height:1.6;max-width:86%;font-size:15.5px;box-shadow:0 6px 18px rgba(0,0,0,.22);"+(me?"background:linear-gradient(135deg,#0066ff,#7c3aed);color:#fff;border-radius:18px 18px 5px 18px":"background:rgba(255,255,255,.13);color:#fff;border:1px solid rgba(255,215,0,.45);border-radius:18px 18px 18px 5px");
  wrap.appendChild(d);log.appendChild(wrap);log.scrollTop=log.scrollHeight;
  return wrap;
 }
 var aiOn=true,aiBtn=document.getElementById("ald-talk-ai");
 if(aiBtn)aiBtn.addEventListener("click",function(){
  aiOn=!aiOn;aiBtn.textContent=aiOn?"🧠 AI ON":"🧠 AI OFF";
  aiBtn.style.background=aiOn?"#dcfce7":"#e2e8f0";
  bubble(aiOn?"বন্ধু, free AI চালু। নতুন প্রশ্নে AI সাহায্য করবে।":"বন্ধু, AI বন্ধ। এখন শুধু robot নিজে উত্তর দিবে, কিছু বাইরে যাবে না।",false);
 });
 function ask(text){
  text=String(text||"").trim();if(!text)return;
  bubble(window.aldRobotSecrets?window.aldRobotSecrets.redact(text):text,true);input.value="";input.focus();
  var typing=bubble("লিখছি…",false);
  var local=reply(text);
  var useAI=aiOn&&window.aldRobotTopic==="unknown"&&window.aldRobotAI&&!window.aldRobotAI.looksSecret(text)&&!(window.aldRobotSecrets&&window.aldRobotSecrets.isSecretRequest(text));
  if(!useAI){setTimeout(function(){typing.remove();bubble(local,false);},450);return;}
  window.aldRobotAI.ask(text).then(function(out){
   typing.remove();
   if(out)bubble(out,false);
   else bubble(local+" (বন্ধু, free AI এখন limit-এ আছে, একটু পরে আবার জিজ্ঞেস করো।)",false);
  });
 }
 var mic=document.getElementById("ald-talk-mic"),voiceBtn=document.getElementById("ald-talk-voice"),voiceOn=false,recognition=null;
 function speak(text){
  if(!voiceOn||!("speechSynthesis" in window))return;
  try{
   window.speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance(text);
   u.lang=/[\u0980-\u09FF]/.test(text)?"bn-BD":"en-US";
   var vs=(window.aldRobotVoiceSettings?window.aldRobotVoiceSettings():{pitch:1,rate:.95,voiceURI:""});
   u.rate=vs.rate;u.pitch=vs.pitch;
   var voices=window.speechSynthesis.getVoices()||[];
   var match=(window.aldRobotVoice?window.aldRobotVoice.pickVoice(voices,vs,u.lang):voices.filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(u.lang.slice(0,2))===0;})[0]);
   if(match)u.voice=match;
   window.speechSynthesis.speak(u);
  }catch(e){}
 }
 var _bubble=bubble;
 bubble=function(text,me){var w=_bubble(text,me);if(!me&&text!=="লিখছি…")speak(text);return w;};
 if(voiceBtn)voiceBtn.addEventListener("click",function(){
  voiceOn=!voiceOn;voiceBtn.textContent=voiceOn?"🔊":"🔇";
  if(voiceOn)bubble("বন্ধু, voice চালু। এখন আমার উত্তর শুনতে পাবে।",false);
  else if("speechSynthesis" in window)window.speechSynthesis.cancel();
 });
 if(mic)mic.addEventListener("click",function(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){bubble("বন্ধু, এই browser-এ voice input নেই। Chrome-এ 🎤 কাজ করতে পারে, নাহলে লিখে দাও।",false);return;}
  try{
   if(recognition){recognition.stop();recognition=null;mic.textContent="🎤";return;}
   recognition=new SR();recognition.lang="bn-BD";recognition.interimResults=false;recognition.maxAlternatives=1;
   mic.textContent="🔴";input.placeholder="শুনছি বন্ধু… বলো";
   recognition.onresult=function(e){
    var said=e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:"";
    recognition=null;mic.textContent="🎤";input.placeholder="বন্ধু, এখানে লিখো…";
    if(said){voiceOn=true;if(voiceBtn)voiceBtn.textContent="🔊";ask(said);}
   };
   recognition.onerror=function(){recognition=null;mic.textContent="🎤";input.placeholder="বন্ধু, এখানে লিখো…";bubble("বন্ধু, voice শুনতে পারিনি। আবার 🎤 চাপো, নাহলে লিখে দাও।",false);};
   recognition.onend=function(){if(recognition){recognition=null;mic.textContent="🎤";input.placeholder="বন্ধু, এখানে লিখো…";}};
   recognition.start();
  }catch(e){recognition=null;mic.textContent="🎤";bubble("বন্ধু, voice input চালু হলো না। লিখে দাও।",false);}
 });
 bubble("আসসালামু আলাইকুম বন্ধু। আমি ALD Robot। খবর, review বা live নিয়ে জিজ্ঞেস করো — ছোট করে বলবো, ইনশাআল্লাহ।",false);
 send.addEventListener("click",function(){ask(input.value);});
 input.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();ask(input.value);}});
 document.querySelectorAll(".ald-talk-chip").forEach(function(c){c.addEventListener("click",function(){ask(c.getAttribute("data-q"));});});
})();

/* Robot folder button state (moved from admin.html, 41.7). */
(function(){var t=document.getElementById("tab-robot");if(!t)return;
 t.addEventListener("click",function(){
  document.querySelectorAll(".admin-tab").forEach(function(x){x.setAttribute("aria-selected","false");});
  t.setAttribute("aria-selected","true");});})();
/* Version 39 preview (Tanvir): every Admin button opens its OWN folder/page
   (#/published, #/visitors, ...) showing only that button's information,
   with a Back button to all folders. Browser Back works too. Existing tab
   loaders/handlers unchanged; this router only shows/hides. */
(function(){
 var PAGES={
  pending:{tab:"tab-pending",secs:["admin-sec-pending"]},
  published:{tab:"tab-published",secs:["admin-sec-published"],search:true},
  rejected:{tab:"tab-rejected",secs:["admin-sec-rejected"]},
  contacts:{tab:"tab-contacts",secs:["admin-sec-contacts"]},
  visitors:{tab:"tab-visitors",secs:["admin-visitors"]},
  notification:{tab:"tab-notification",secs:["admin-notification"]},
  robot:{tab:"tab-robot",secs:["admin-robot"]},
  copyright:{tab:"tab-copyright",secs:["admin-copyright"]},
  storage:{tab:"tab-storage",secs:["storage-always","admin-storage"]},
  security:{tab:"tab-security",secs:["admin-security"]},
  copycheck:{tab:"tab-copycheck",secs:["admin-copycheck"]},
  duplicates:{tab:"tab-duplicates",secs:["admin-duplicates"]},
  warnings:{tab:"tab-warnings",secs:["admin-warnings"]},
  messages:{tab:"tab-messages",secs:["admin-messages"]},
  recover:{tab:"recover-password-btn",secs:["owner-setup"]},
  admins:{tab:"manage-admins-btn",secs:["manage-admins"]},
  password:{tab:"change-password-btn",secs:["change-password"]}
 };
 var panel=document.getElementById("admin-panel");if(!panel)return;
 var tabs=panel.querySelector(".admin-tabs");
 var search=document.getElementById("admin-search");
 var recoverBtn=document.getElementById("recover-password-btn");
 var ownerRow=recoverBtn?recoverBtn.parentElement:null;
 if(ownerRow)ownerRow.id="ald-owner-row";
 var home=document.createElement("div");home.id="ald-folder-home";
 home.innerHTML="📁 Admin Folders<small>Tap a folder — only that folder's page will open.</small>";
 var bar=document.createElement("div");bar.id="ald-folder-bar";
 bar.innerHTML='<button type="button" id="ald-folder-back">← All Admin Folders</button><span id="ald-folder-title"></span>';
 if(tabs){panel.insertBefore(home,tabs);panel.insertBefore(bar,tabs);}
 document.getElementById("ald-folder-back").addEventListener("click",function(){location.hash="/";});
 function keyFromHash(){var h=(location.hash||"").replace(/^#\/?/,"").split(/[?\/]/)[0];return PAGES[h]?h:"";}
 function allSecs(){var out=[];Object.keys(PAGES).forEach(function(k){PAGES[k].secs.forEach(function(id){if(out.indexOf(id)<0)out.push(id);});});return out;}
 function restricted(key){var t=document.getElementById(PAGES[key].tab);return !!(t&&panel.style.display!=="none"&&t.style.display==="none");}
 var applying=false;
 function apply(){
  if(applying)return;applying=true;
  var key=keyFromHash();
  if(key&&restricted(key))key="";
  var page=key?PAGES[key]:null;
  home.style.display=page?"none":"";
  bar.style.display=page?"flex":"none";
  if(tabs)tabs.style.display=page?"none":"";
  if(ownerRow)ownerRow.style.display=page?"none":"";
  if(search)search.style.display=(page&&page.search)?"":"none";
  allSecs().forEach(function(id){var el=document.getElementById(id);if(!el)return;
   el.style.display=(page&&page.secs.indexOf(id)>=0)?"":"none";});
  if(page){
   var t=document.getElementById(page.tab);
   var title=t?t.textContent.replace(/\s+/g," ").replace(/\s*(Today\s*)?…?\s*\d*\s*$/,"").trim():"";
   document.getElementById("ald-folder-title").textContent="📁 "+title;
   /* If this page arrived by direct link/refresh, run the button's own
      loader once the panel is open (existing handler shows its section). */
   if(panel.style.display!=="none"&&t&&t.getAttribute("aria-selected")!=="true"&&!t.dataset.aldFolderOpened){
    t.dataset.aldFolderOpened="1";t.click();
    /* click handler may re-show other bits; re-apply visibility */
    setTimeout(function(){applying=false;apply();},60);
   }
  }
  applying=false;
 }
 Object.keys(PAGES).forEach(function(key){
  var t=document.getElementById(PAGES[key].tab);if(!t)return;
  t.addEventListener("click",function(){
   t.dataset.aldFolderOpened="1";
   if(keyFromHash()!==key)location.hash="/"+key;else setTimeout(apply,30);
  });
 });
 window.addEventListener("hashchange",function(){apply();window.scrollTo({top:0,behavior:"smooth"});});
 /* ?tab=published (old preview link) -> its folder page */
 var m=/[?&]tab=([a-z]+)/.exec(location.search);
 if(m&&PAGES[m[1]]&&!keyFromHash())location.hash="/"+m[1];
 new MutationObserver(function(){apply();}).observe(panel,{attributes:true,attributeFilter:["style"]});
 apply();setTimeout(apply,700);setTimeout(apply,1800);
})();
