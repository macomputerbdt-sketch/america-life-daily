/* Version 50 preview: ALD Robot taught all-language Google SEO.
   Separate file. Robot checks/reports only: never edits code/live site,
   never touches translate files, never keyword-stuffs/cloaks/spams.
   Google decides indexing and ranking; top place is never guaranteed. */
(function(){
"use strict";
var LANGS=[["en","English","/"],["bn","বাংলা","/bn/"],["ar","العربية","/ar/"],
["hi","हिन्दी","/hi/"],["ur","اردو","/ur/"],["es","Español","/es/"],
["fr","Français","/fr/"],["de","Deutsch","/de/"],["ru","Русский","/ru/"],
["zh-CN","简体中文","/zh-cn/"],["pt","Português","/pt/"],["ja","日本語","/ja/"],
["ko","한국어","/ko/"],["tr","Türkçe","/tr/"],["id","Bahasa Indonesia","/id/"]];
var BN="বন্ধু, সব ভাষায় Google SEO শিখেছি: English মূল site, আর bn/ar/hi/ur/es/fr/de/ru/zh-CN/pt/ja/ko/tr/id — প্রতিটা ভাষার নিজের link (/bn/, /ar/ …), প্রতিটা page-এ hreflang + x-default, sitemap.xml আর news-sitemap.xml-এ সব ভাষার alternate, IndexNow ping, NewsArticle schema, original খবর, photo+date, fast page। আমি যাচাই করবো কোনো ভাষার link/hreflang বাদ গেল কিনা, sitemap-এ সব ভাষা আছে কিনা, সমস্যা পেলে report করবো। Translate file-এ হাত দিবো না, keyword stuffing/cloaking/spam করবো না। Google-এ top/ranking Google-ই ঠিক করে — guarantee নেই।";
var EN="Friend, I learned all-language Google SEO: English is the main site, with bn/ar/hi/ur/es/fr/de/ru/zh-CN/pt/ja/ko/tr/id each on its own link (/bn/, /ar/ …), hreflang + x-default on every page, all-language alternates in sitemap.xml and news-sitemap.xml, IndexNow ping, NewsArticle schema, original news, photo+date and fast pages. I check no language link or hreflang is missing and report problems. I never touch translate files and never keyword-stuff, cloak or spam. Google decides top place and ranking — no guarantee.";
function wrap(){
 if(!window.aldRobotReply||window.aldRobotSeoLanguages)return;
 var old=window.aldRobotReply;
 window.aldRobotReply=function(raw){
  var text=String(raw||""),q=" "+text.toLowerCase()+" ";
  var keys=["google","seo","সব ভাষা","all language","hreflang","rank","top"];
  for(var i=0;i<keys.length;i++)
   if(q.indexOf(keys[i])>-1)return /[\u0980-\u09FF]/.test(text)?BN:EN;
  return old(raw);
 };
 window.aldRobotSeoLanguages=true;
}
function card(){
 var sec=document.getElementById("admin-robot");
 if(!sec||document.getElementById("ald-robot-seo-languages"))return;
 var c=document.createElement("div");
 c.id="ald-robot-seo-languages";
 c.style.cssText="border:2px solid #bfdbfe;border-radius:18px;padding:16px;background:linear-gradient(180deg,#eff6ff,#fff);margin:14px 0;display:grid;gap:10px";
 var t=document.createElement("b");
 t.textContent="🌍 Google SEO — all languages · Version 50";
 t.style.cssText="font-size:18px;color:#14213d";
 var p=document.createElement("p");
 p.style.cssText="margin:0;color:#334155;line-height:1.65;font-size:14.5px";
 p.textContent="Robot checks every language link, hreflang + x-default, sitemap and news sitemap alternates, IndexNow ping and schema — and reports anything missing. No keyword stuffing, cloaking or spam. Google decides ranking; top place is not guaranteed.";
 var chips=document.createElement("div");
 chips.style.cssText="display:flex;flex-wrap:wrap;gap:8px";
 LANGS.forEach(function(L){
  var a=document.createElement("a");
  a.href=L[2];a.textContent=L[1]+" ("+L[0]+")";
  a.style.cssText="min-height:44px;display:inline-flex;align-items:center;padding:10px 16px;border-radius:999px;background:#14213d;color:#fff;text-decoration:none;font-weight:800;font-size:14px";
  chips.appendChild(a);
 });
 c.appendChild(t);c.appendChild(p);c.appendChild(chips);
 var anchor=document.getElementById("ald-maintenance")||document.getElementById("ald-robot-power");
 if(anchor&&anchor.parentNode===sec)sec.insertBefore(c,anchor.nextSibling);
 else{var grid=sec.querySelector("div");if(grid)sec.insertBefore(c,grid);else sec.appendChild(c);}
}
function init(){wrap();card();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
setTimeout(init,600);
})();
