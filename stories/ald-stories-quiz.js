/* 9.91.79 TOPBAR COINS LOCK: My Coins between Search and Saved, search smaller one line. 9.91.77 QUIZ COINS: correct +1 coin, wrong -1 coin (minus carries, total can go negative), My Coins top-bar dashboard (name/total/stories+news quiz coins/minus), shared balance key ald-coins-shared-v1 same domain both sites, data/Admin separate, test mode no money promised, one scored attempt per question per day. Only quiz/coins unlock, relocked. */
(function(){'use strict';
var Q=[
["Who was the first person to walk on the Moon?",["Yuri Gagarin","Neil Armstrong","Buzz Aldrin","Michael Collins"],1,"Neil Armstrong stepped onto the Moon on 20 July 1969 during Apollo 11."],
["In which year did World War II end?",["1943","1944","1945","1947"],2,"World War II ended in 1945."],
["Who painted the Mona Lisa?",["Michelangelo","Raphael","Leonardo da Vinci","Rembrandt"],2,"Leonardo da Vinci painted the Mona Lisa in the early 1500s."],
["The Great Wall is in which country?",["Japan","China","Korea","Mongolia"],1,"The Great Wall stretches across northern China."],
["Who wrote the theory of general relativity?",["Isaac Newton","Niels Bohr","Albert Einstein","Galileo"],2,"Albert Einstein published general relativity in 1915."],
["Which ancient civilization built the pyramids of Giza?",["Romans","Greeks","Egyptians","Mayans"],2,"Ancient Egyptians built the Giza pyramids over 4,500 years ago."],
["Who was the first President of the United States?",["Abraham Lincoln","Thomas Jefferson","George Washington","John Adams"],2,"George Washington served 1789–1797."],
["The printing press with movable type in Europe was developed by…",["Johannes Gutenberg","Leonardo da Vinci","Isaac Newton","Galileo"],0,"Gutenberg's press around 1440 spread books across Europe."],
["Which ship famously sank in 1912?",["Lusitania","Titanic","Queen Mary","Mayflower"],1,"RMS Titanic sank on 15 April 1912."],
["Who discovered penicillin?",["Louis Pasteur","Alexander Fleming","Marie Curie","Joseph Lister"],1,"Alexander Fleming noticed penicillin's effect in 1928."],
["The Roman Empire fell in the West in which century?",["3rd","5th","7th","10th"],1,"The Western Roman Empire ended in 476 AD, the 5th century."],
["Who was the first woman to win a Nobel Prize?",["Marie Curie","Rosalind Franklin","Ada Lovelace","Florence Nightingale"],0,"Marie Curie won Physics in 1903, then Chemistry in 1911."],
["Which country first gave women the vote?",["USA","UK","New Zealand","France"],2,"New Zealand granted women's suffrage in 1893."],
["The Berlin Wall fell in which year?",["1979","1985","1989","1991"],2,"The Berlin Wall fell on 9 November 1989."],
["Who proposed that Earth orbits the Sun in the 1500s?",["Ptolemy","Copernicus","Kepler","Tycho Brahe"],1,"Nicolaus Copernicus published his heliocentric model in 1543."],
["Which ancient games began in Greece?",["World Cup","Olympic Games","Commonwealth Games","Asian Games"],1,"The ancient Olympics began in 776 BC at Olympia."],
["Who invented the telephone (patented 1876)?",["Thomas Edison","Alexander Graham Bell","Nikola Tesla","Guglielmo Marconi"],1,"Alexander Graham Bell received the telephone patent in 1876."],
["The first World War began in which year?",["1912","1914","1916","1918"],1,"World War I began in 1914."],
["Who was the Mughal emperor who built the Taj Mahal?",["Akbar","Babur","Shah Jahan","Aurangzeb"],2,"Shah Jahan built the Taj Mahal in memory of Mumtaz Mahal."],
["Which explorer reached India by sea in 1498?",["Columbus","Vasco da Gama","Magellan","Marco Polo"],1,"Vasco da Gama reached Calicut, India, in May 1498."],
["DNA's double helix structure was described in…",["1933","1943","1953","1963"],2,"Watson and Crick described it in 1953, using Rosalind Franklin's data."],
["Who led India's independence movement with nonviolence?",["Jawaharlal Nehru","Mahatma Gandhi","Subhas Bose","B. R. Ambedkar"],1,"Mahatma Gandhi led nonviolent resistance; India became independent in 1947."],
["The first human in space was…",["Alan Shepard","Yuri Gagarin","John Glenn","Valentina Tereshkova"],1,"Yuri Gagarin orbited Earth on 12 April 1961."],
["Which empire was founded by Genghis Khan?",["Ottoman","Mongol","Persian","Roman"],1,"Genghis Khan united the Mongols in 1206."],
["Who wrote 'Romeo and Juliet'?",["Charles Dickens","William Shakespeare","Jane Austen","Geoffrey Chaucer"],1,"William Shakespeare wrote it in the 1590s."],
["Bangladesh became independent in which year?",["1947","1952","1971","1990"],2,"Bangladesh won independence on 16 December 1971."],
["The light bulb was made practical by…",["Thomas Edison","Michael Faraday","James Watt","Alexander Bell"],0,"Edison's durable bulb and system arrived in 1879."],
["Which scientist formulated the laws of motion?",["Einstein","Isaac Newton","Bohr","Darwin"],1,"Newton published Principia in 1687."],
["The Suez Canal opened in which year?",["1859","1869","1889","1914"],1,"The Suez Canal opened in 1869, linking the Mediterranean and Red Sea."],
["Who was the first person to reach the South Pole?",["Ernest Shackleton","Robert Scott","Roald Amundsen","Edmund Hillary"],2,"Roald Amundsen reached the South Pole on 14 December 1911."]
];
function seed(){var d=new Date();return d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();}
function pick(off){var s=seed()+off*7,a=Q.map(function(_,i){return i;});
 for(var i=a.length-1;i>0;i--){s=(s*1103515245+12345)%2147483648;var j=s%(i+1),t=a[i];a[i]=a[j];a[j]=t;}
 return a.slice(0,5);}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}

function coins(){try{var c=JSON.parse(localStorage.getItem('ald-coins-shared-v1')||'{}');return{stories:+c.stories||0,news:+c.news||0,minus:+c.minus||0};}catch(e){return{stories:0,news:0,minus:0};}}
function saveCoins(c){try{localStorage.setItem('ald-coins-shared-v1',JSON.stringify(c));}catch(e){}paintCoins();}
function totalCoins(c){c=c||coins();return c.stories+c.news;}
function readerName(){try{var ks=['ald-reader-name','ald-user-name','ald-signin-name','ald-google-name'];for(var i=0;i<ks.length;i++){var v=localStorage.getItem(ks[i]);if(v)return v;}}catch(e){}return 'Reader';}
function paintCoins(){var b=document.getElementById('ald-mycoins');if(b)b.textContent='🪙 '+totalCoins();}
function dashboard(){
 var old=document.getElementById('ald-coins-dash');if(old){old.remove();return;}
 var c=coins(),d=el('div');d.id='ald-coins-dash';
 d.style.cssText='position:fixed;top:58px;right:10px;z-index:9999;max-width:300px;width:calc(100vw - 20px);padding:16px;border-radius:16px;background:Canvas;color:CanvasText;border:1px solid rgba(128,128,128,.45);box-shadow:0 8px 30px rgba(0,0,0,.35);font-size:15px';
 d.innerHTML='<b style="font-size:18px">🪙 My Coins</b><p style="margin:10px 0 4px">👤 '+readerName()+'</p>'+
 '<p style="margin:4px 0">Total coins: <b>'+totalCoins(c)+'</b></p>'+
 '<p style="margin:4px 0">📚 Stories quiz coins: <b>'+c.stories+'</b></p>'+
 '<p style="margin:4px 0">📰 News quiz coins: <b>'+c.news+'</b></p>'+
 '<p style="margin:4px 0">➖ Minus coins: <b>'+c.minus+'</b></p>'+
 '<p style="margin:8px 0 0;opacity:.75;font-size:13px">Correct answer +1 coin · Wrong answer −1 coin. Coins are shared on both sites. Test mode — no money promised.</p>';
 var x=el('button','qn','Close');x.style.marginTop='12px';x.onclick=function(){d.remove();};d.appendChild(x);
 document.body.appendChild(d);
}
function topCoins(){
 if(document.getElementById('ald-mycoins'))return;
 var bar=document.querySelector('header.top .bar')||document.querySelector('header.top');if(!bar)return;
 var b=el('button');b.id='ald-mycoins';b.type='button';b.title='My Coins';b.setAttribute('aria-label','My Coins');
 b.style.cssText='flex:0 0 auto;padding:4px 7px;border-radius:999px;border:1px solid rgba(212,175,55,.8);background:rgba(212,175,55,.18);color:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap';
 b.onclick=dashboard;
 var search=document.getElementById('top-search')||document.getElementById('top-search-r');
 if(search&&search.parentNode===bar)bar.insertBefore(b,search.nextSibling);else bar.appendChild(b);
 paintCoins();
}
function init(){
 topCoins();
 if(document.getElementById('ald-quiz'))return;
 var anchor=document.querySelector('.allstories')||document.querySelector('main');
 if(!anchor)return;
 var st=el('style');st.textContent=
 '#ald-quiz{margin:22px auto;max-width:760px;padding:18px;border-radius:18px;border:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.08)}'+
 '#ald-quiz h2{margin:0 0 4px;font-size:22px}#ald-quiz .qsub{opacity:.75;margin:0 0 12px;font-size:14px}'+
 '#ald-quiz .qq{font-size:18px;font-weight:700;margin:8px 0 12px}'+
 '#ald-quiz .qo{display:block;width:100%;text-align:left;margin:8px 0;padding:12px 14px;border-radius:12px;border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit;font-size:16px;cursor:pointer}'+
 '#ald-quiz .qo.right{background:#1a7f37;color:#fff;border-color:#1a7f37}#ald-quiz .qo.wrong{background:#c0392b;color:#fff;border-color:#c0392b}'+
 '#ald-quiz .qe{margin:12px 0;padding:12px;border-radius:12px;background:rgba(128,128,128,.14);font-size:15px}'+
 '#ald-quiz .qn{padding:10px 20px;border:0;border-radius:999px;background:#e8112d;color:#fff;font-size:16px;font-weight:700;cursor:pointer}'+
 '#ald-quiz .qs{font-size:14px;opacity:.8;margin-bottom:6px}';
 document.head.appendChild(st);
 var box=el('section');box.id='ald-quiz';box.setAttribute('aria-label','History Quiz');
 anchor.parentNode.insertBefore(box,anchor);
 var round=0,idx=0,score=0,order=pick(0);
 function render(){
  box.innerHTML='';
  box.appendChild(el('h2',null,'🧠 History Quiz'));
  box.appendChild(el('p','qsub','Today’s 5 questions — correct +1 coin 🪙, wrong −1 coin. New questions every day.'));
  if(idx>=order.length){
   var best=0;try{best=+localStorage.getItem('ald-quiz-best')||0;
    if(score>best){best=score;localStorage.setItem('ald-quiz-best',score);}}catch(e){}
   box.appendChild(el('p','qq','You scored '+score+' / '+order.length+(score===order.length?' 🎉 Perfect!':'')+' (Best: '+best+')'));
   var b=el('button','qn','▶ Play more questions');
   b.onclick=function(){round++;idx=0;score=0;order=pick(round);render();};
   box.appendChild(b);return;
  }
  var q=Q[order[idx]];
  box.appendChild(el('p','qs','Question '+(idx+1)+' of '+order.length+' · Score '+score+' · 🪙 '+totalCoins()+' coins'));
  box.appendChild(el('p','qq',q[0]));
  var done=false;
  q[1].forEach(function(opt,i){
   var b=el('button','qo',opt);
   b.onclick=function(){
    if(done)return;done=true;
    var ok=i===q[2];if(ok)score++;
    var dayKey=new Date().toISOString().slice(0,10)+':'+order[idx],seen={};
    try{seen=JSON.parse(localStorage.getItem('ald-stories-quiz-answered')||'{}');}catch(e){}
    var delta=0;
    if(!seen[dayKey]){seen[dayKey]=1;try{localStorage.setItem('ald-stories-quiz-answered',JSON.stringify(seen));}catch(e){}
     var c=coins();delta=ok?1:-1;c.stories+=delta;if(!ok)c.minus++;saveCoins(c);}
    var btns=box.querySelectorAll('.qo');
    btns[q[2]].classList.add('right');
    if(!ok)b.classList.add('wrong');
    box.appendChild(el('p','qe',(ok?'✅ Correct! +1 coin 🪙 ':'❌ Wrong! −1 coin 🪙 ')+(delta===0?'(already counted today) ':'')+'Total: '+totalCoins()+' coins. '+q[3]));
    var n=el('button','qn',idx+1>=order.length?'See result →':'Next question →');
    n.onclick=function(){idx++;render();};
    box.appendChild(n);
   };
   box.appendChild(b);
  });
 }
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
