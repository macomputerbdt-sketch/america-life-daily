/* Stories <-> News language sync (Version 9.56). Separate small script;
   the frozen translate module (ald-stories-translate.js/.css) is NOT
   edited. Shared key: ald-lang-sync (+ ald-lang-sync-ts). Stories choice
   lives in ald-stories-lang; News choice in ald-lang with manual flag
   ald-lang-manual-v4. Latest manual choice on either site wins, so
   switching sites keeps the language both ways. Data/admin stay separate. */
(function(){
'use strict';
var SHARED='ald-lang-sync',TS='ald-lang-sync-ts',SEEN_NEWS='ald-lang-sync-seen-news';
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function valid(v){return v&&/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(v)?v:null;}
function storiesCode(){return valid(get('ald-stories-lang'));}
function newsCode(){return get('ald-lang-manual-v4')?valid(get('ald-lang')):null;}
function publish(code){ /* make this choice the shared + News choice */
  set(SHARED,code);set(TS,String(Date.now()));
  set('ald-lang',code);set('ald-lang-manual-v4','1');set('ald-lang-manual','1');
  set(SEEN_NEWS,code);
}
function adopt(code){ /* bring Stories in line before translate module runs */
  set('ald-stories-lang',code);publish(code);
}
/* Explicit language URL /stories/<seg>/ preset the Stories key inline:
   that visit is the newest choice. */
var seg=(location.pathname.match(/^\/stories\/([a-z]{2,3}(?:-[a-z]{2,4})?)\/$/i)||[])[1];
var urlCode=seg?valid(seg==='zh-cn'?'zh-CN':seg==='zh-tw'?'zh-TW':seg.toLowerCase()):null;
var shared=valid(get(SHARED)),news=newsCode(),stories=storiesCode();
if(urlCode&&stories===urlCode){publish(urlCode);}
else if(news&&news!==get(SEEN_NEWS)&&news!==shared){adopt(news);} /* changed on News */
else if(shared&&shared!==stories){adopt(shared);}
else if(stories){publish(stories);}
else if(news){adopt(news);}
/* Watch for a new manual choice in the Stories 🌐 panel (module saves
   ald-stories-lang) and mirror it to shared + News keys at once. */
var last=storiesCode();
function check(){var c=storiesCode();if(c&&c!==last){last=c;publish(c);}}
setInterval(check,800);
window.addEventListener('storage',function(e){
  if(e.key==='ald-stories-lang')check();
  if(e.key==='ald-lang'||e.key===SHARED){
    var n=newsCode()||valid(get(SHARED));
    if(n&&n!==storiesCode()){adopt(n);last=n;location.reload();}
  }
});
})();
