/* Version 57 preview: Stories section only, separate folder/code from news, robot and translate. */
(function(){
"use strict";
var items=[
{t:"story",when:"A timeless tale",title:"The Lamp Keeper of the Quiet Shore",sum:"An old keeper lights his lamp every night for ships he may never see — until one stormy evening, a small boat finds its way home by his light.",body:"For forty years, the keeper climbed the tower before sunset. Sailors had new instruments now, and some nights no ship passed at all. Still he trimmed the wick and lit the lamp. One winter storm knocked out every signal along the coast. A fishing boat, lost in rain and darkness, saw one steady light and steered toward it. At dawn the crew thanked him. The keeper only smiled: a good deed does not need an audience to matter."},
{t:"history",when:"20 July 1969",title:"The First Footstep on the Moon",sum:"Apollo 11 landed on the Moon, and Neil Armstrong and Buzz Aldrin became the first people to walk on another world.",body:"On 20 July 1969, the lunar module Eagle touched down in the Sea of Tranquility. Hours later Neil Armstrong stepped onto the surface, followed by Buzz Aldrin, while Michael Collins waited in orbit. They collected rocks, took photographs and left instruments behind. The landing showed what patient science, courage and teamwork could achieve, and it still inspires children everywhere to look up."},
{t:"story",when:"A village story",title:"The Tree Planted for a Stranger",sum:"A farmer plants a mango tree whose fruit he will never eat, teaching his grandson why kindness reaches further than one lifetime.",body:"The old farmer dug a hole beside the road. His grandson laughed: you will not live to taste these mangoes. The farmer answered, someone once planted the tree that shaded me. Years later travellers rested under its branches and children shared its fruit. The grandson, now grown, planted another tree beside it — for a stranger he would never meet."},
{t:"history",when:"c. 1440",title:"The Printing Press Changes the World",sum:"Johannes Gutenberg's movable-type press made books far cheaper, carrying knowledge to ordinary readers across Europe and beyond.",body:"Before printing, books were copied by hand and few people could own one. Around 1440 in Mainz, Germany, Johannes Gutenberg combined movable metal type, oil-based ink and a screw press. Within decades presses spread across Europe. Ideas, science and stories travelled faster than ever before, and reading slowly became something for everyone, not only the rich."},
{t:"story",when:"A city story",title:"The Last Train Home",sum:"A tired nurse gives her seat and her umbrella to an elderly stranger — and discovers he once helped her family many years ago.",body:"Rain hammered the station roof. The nurse, finishing a long night shift, saw an old man shivering without a coat. She gave him her seat, her umbrella and her warm tea. He asked her name, then went quiet. Thirty years earlier, he said, he had carried her mother to hospital through a flood. Kindness, it turns out, keeps its own accounts — and always finds its way back."},
{t:"history",when:"1928",title:"Penicillin: The Accidental Discovery",sum:"Alexander Fleming noticed a mould killing bacteria in his laboratory — a chance observation that became a life-saving medicine.",body:"In 1928 Alexander Fleming returned to his London laboratory and found a mould growing on a culture dish. Around the mould, bacteria had died. Instead of throwing the dish away, he studied it. Other scientists later turned his observation into penicillin, the first widely used antibiotic, saving millions of lives. Curiosity about a small accident changed medicine forever."},
{t:"story",when:"A mountain story",title:"Two Brothers and One Bridge",sum:"After a quarrel, two brothers stop speaking — until a carpenter builds something neither of them expected.",body:"The brothers divided their farm with a fence and stopped visiting. A travelling carpenter asked for work, and each brother secretly asked him to build a higher fence. Instead, the carpenter built a bridge over the stream between their fields. When the brothers met in the middle, anger gave way to laughter, then tears. Some walls only need one person willing to build a crossing."},
{t:"history",when:"1 December 1955",title:"Rosa Parks and a Seat on the Bus",sum:"In Montgomery, Alabama, Rosa Parks refused to give up her bus seat, helping spark a movement for equal rights.",body:"On 1 December 1955, seamstress Rosa Parks was arrested after refusing to surrender her seat on a segregated bus in Montgomery, Alabama. Her quiet courage helped launch a year-long bus boycott led by local activists including a young Martin Luther King Jr. The protest ended with segregation on Montgomery buses ruled unconstitutional — proof that one person's dignity can move history."},
{t:"history",when:"1969–1989",title:"From First Networks to the World Wide Web",sum:"Computers learned to talk to each other, and Tim Berners-Lee later gave the world the web that connects us today.",body:"In 1969 the first ARPANET message travelled between two American universities. Twenty years later, at CERN in Switzerland, Tim Berners-Lee proposed the World Wide Web: pages linked together that anyone could open. He gave the invention away freely. News, stories, learning and friendship now cross the planet in seconds because of that generous decision."},
{t:"story",when:"A desert story",title:"The Well at the Crossroads",sum:"A merchant digs a well where three roads meet, and years later it saves the caravan of his own son.",body:"The merchant was mocked for spending his savings on a well in empty land. Travellers will thank you, he said, and that is enough. Years passed. One dry season his son's caravan, lost and thirsty, found water at the crossroads — marked with his father's name. The son returned home and dug a second well further along the road."}
];
var grid=document.getElementById("grid"),q=document.getElementById("q"),filter="all";
function render(){
 var term=(q.value||"").toLowerCase();grid.textContent="";var shown=0;
 items.forEach(function(it,i){
  if(filter!=="all"&&it.t!==filter)return;
  if(term&&(it.title+" "+it.sum+" "+it.when).toLowerCase().indexOf(term)<0)return;
  shown++;
  var c=document.createElement("article");c.className="card"+(it.t==="history"?" history":"");
  var tag=document.createElement("span");tag.className="tag";tag.textContent=it.t==="history"?"🏛️ World History":"📖 Story";
  var when=document.createElement("div");when.className="when";when.textContent=it.when;
  var h=document.createElement("h2");h.textContent=it.title;
  var p=document.createElement("p");p.textContent=it.sum;
  var b=document.createElement("button");b.className="more";b.textContent="Read story →";
  b.addEventListener("click",function(){open(i);});
  c.append(tag,when,h,p,b);grid.appendChild(c);
 });
 if(!shown){var e=document.createElement("div");e.className="empty";e.textContent="No stories found. Try another word.";grid.appendChild(e);}
}
var dlg=document.getElementById("reader");
function open(i){var it=items[i];
 document.getElementById("r-when").textContent=(it.t==="history"?"🏛️ World History · ":"📖 Story · ")+it.when;
 document.getElementById("r-title").textContent=it.title;
 document.getElementById("r-body").textContent=it.body;
 if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","");
}
document.getElementById("r-close").addEventListener("click",function(){dlg.close();});
dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close();});
document.querySelectorAll(".chip").forEach(function(ch){ch.addEventListener("click",function(){
 document.querySelectorAll(".chip").forEach(function(x){x.classList.remove("on");});
 ch.classList.add("on");filter=ch.dataset.f;render();
});});
q.addEventListener("input",render);
var cb=document.getElementById("cat-btn"),cp=document.getElementById("cat-panel");
cb.addEventListener("click",function(e){e.stopPropagation();cp.hidden=!cp.hidden;cb.setAttribute("aria-expanded",String(!cp.hidden));});
document.addEventListener("click",function(e){if(!cp.hidden&&!cp.contains(e.target))cp.hidden=true;});
render();
})();
