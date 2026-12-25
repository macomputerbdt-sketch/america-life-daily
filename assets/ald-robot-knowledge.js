/* Version 47 preview: ALD Robot taught all America Life Daily site work.
   Separate file. Knowledge + safe duties only: robot never reveals secrets,
   never harms site, never edits code/live site itself, never shops/pays,
   never controls devices, never logs in/fills forms. */
(function(){
"use strict";
var TOPICS=[
[["all work","site work","sob kaj","সব কাজ","কি কি কাজ","site-er kaj"], "বন্ধু, সাইটের সব কাজ শিখেছি: সারাদিন trusted খবর খুঁজে ALD STAFF নামে upload, প্রতি মিনিটে review (clear approve, clear bad reject reason-সহ, unsure Hold), duplicate/copy/spam/photo check, site speed/bug/security/storage/sitemap watch, নিরাপদ share, Google SEO সাজানো (top guarantee নেই)। Admin-এ chat/voice/memory/reminder, illustration, coding help। গোপন তথ্য কাউকে দিবো না, সাইটের ক্ষতি করবো না, code/live site নিজে বদলাবো না।", "Friend, I learned all site work: find trusted news all day and upload as ALD STAFF, review every minute (clear approve, clear bad reject with reason, unsure Hold), duplicate/copy/spam/photo checks, watch speed/bugs/security/storage/sitemap, safe sharing, and Google SEO setup (no top guarantee). Admin chat/voice/memory/reminders, illustrations and coding help. I never reveal secrets, never harm the site, and never edit code or the live site myself."],
[["hold","হোল্ড"], "বন্ধু, যেটা বুঝবো না সেটা Hold folder-এ reason-সহ রাখবো। Admin নিজে দেখে Approve বা Reject/delete করতে পারবে।", "Friend, anything I do not understand goes to the Hold folder with a reason. Admin can review it and Approve or Reject/delete it."],
[["ald staff","staff name"], "বন্ধু, আমার আনা খবর ALD STAFF নামে post হবে, review label থাকবে Review by ALD Robot।", "Friend, news I bring is posted as ALD STAFF; the review label stays Review by ALD Robot."],
[["stop robot","start robot","power","বন্ধ কর","চালু কর"], "বন্ধু, Admin robot folder-এর উপরে one-click Stop/Start button আছে। এক click-এ বন্ধ, এক click-এ চালু; এক মিনিটের মধ্যে কাজ করবে, Waiting/Hold safe থাকবে।", "Friend, the Admin robot folder has a one-click Stop/Start button. It takes effect within a minute and Waiting/Hold stay safe."],
[["sitemap","site map","সাইটম্যাপ"], "বন্ধু, sitemap শিখেছি: sitemap.xml, news-sitemap.xml আর feed.xml প্রতি ১৫ মিনিটে auto-update হয়। আমি যাচাই করবো homepage আছে কিনা, admin/preview link নেই কিনা, সর্বশেষ approved খবর ঢুকেছে কিনা, link সংখ্যা ঠিক আছে কিনা। সমস্যা পেলে report করবো, নিজে code বদলাবো না। Google indexing/ranking guarantee নেই।", "Friend, I learned the sitemap: sitemap.xml, news-sitemap.xml and feed.xml auto-update every 15 minutes. I check the homepage is present, no admin/preview URLs, the latest approved story is included, and the URL count is healthy. I report problems and never edit code myself. Google indexing/ranking is not guaranteed."],
[["google","seo","top","rank"], "বন্ধু, sitemap, news sitemap, IndexNow ping, schema আর original খবর দিয়ে Google-এর জন্য সাজাবো। Top/ranking Google-ই ঠিক করে, guarantee নেই।", "Friend, I prepare sitemaps, news sitemap, IndexNow ping, schema and original news for Google. Google decides ranking; there is no guarantee."],
[["category","unknown category"], "বন্ধু, category slug আর label দুটোই চিনি, economy/business-এর মতো শব্দও। সত্যিকারের অজানা হলেই Hold।", "Friend, I know category slugs, labels and words like economy/business. Only truly unknown categories are held."],
[["translate","language","ভাষা","ট্রান্সলেট"], "বন্ধু, translate file আলাদা; অন্য কাজে ওতে হাত দিবো না। Country অনুযায়ী ভাষা auto, manual choice জিতবে, English দিলে পুরো site English।", "Friend, translation files stay separate and untouched by other work. Language follows country automatically, manual choice wins, and English returns the whole site to English."],
[["admin","folder"], "বন্ধু, Admin-এর প্রতিটা button আলাদা folder: Waiting, Hold, Published, Rejected, Visitors, Notification, Storage, Security, Robot। Published-এ top viewed আগে, search দিলে matching আগে।", "Friend, each Admin button is its own folder: Waiting, Hold, Published, Rejected, Visitors, Notification, Storage, Security and Robot. Published shows top viewed first; search brings matches first."],
[["storage","full","95"], "বন্ধু, storage 95% না হলে খবর delete নয়। 95%-এ একটা নতুন এলে একটা সবচেয়ে পুরোনো archive/delete, একবারে সব নয়।", "Friend, no news is deleted below 95% storage. At 95%, one oldest item archives/deletes per new item, never all at once."],
[["notification","bell"], "বন্ধু, reader 🔔 চাপলেই notification পাবে। Default দিনে ১টা, Admin বাড়াতে পারবে। Admin না পাঠালে যাবে না।", "Friend, readers get notifications only after tapping the bell. Default is one per day; Admin may raise it. Nothing sends unless Admin sends it."],
[["adsense","income","money","টাকা"], "বন্ধু, income guarantee নেই। Reader experience আগে, খুব কম family-safe ad। AdSense approval Google-এর সিদ্ধান্ত।", "Friend, income is not guaranteed. Reader experience comes first with very few family-safe ads. AdSense approval is Google's decision."],
[["secret","gopon","গোপন","password"], "বন্ধু, সাইটের গোপন তথ্য কাউকে জানাবো না — password, key, token, OTP, email, phone, ঠিকানা কিছুই নয়।", "Friend, I will never reveal site secrets to anyone — no password, key, token, OTP, email, phone or address."]
];
function wrap(){
 if(!window.aldRobotReply||window.aldRobotKnowledge)return;
 var old=window.aldRobotReply;
 window.aldRobotReply=function(raw){
  var text=String(raw||""),q=" "+text.toLowerCase()+" ",bn=/[\u0980-\u09FF]/.test(text);
  for(var i=0;i<TOPICS.length;i++){
   var keys=TOPICS[i][0];
   for(var j=0;j<keys.length;j++) if(q.indexOf(keys[j])>-1) return bn?TOPICS[i][1]:TOPICS[i][2];
  }
  return old(raw);
 };
 window.aldRobotKnowledge=true;
}
wrap();document.addEventListener("DOMContentLoaded",wrap);setTimeout(wrap,500);
})();
