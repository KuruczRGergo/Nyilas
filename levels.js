const gameID=location.pathname.split('/').pop().split('.')[0];
const names=[words.easy,words.medium,words.hard];
function readLocal(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
const oldState=readLocal({nyilas:'arrows2',memoria:'pairs2',sudoku:'sudoku'}[gameID],null);
const originalDifficulty=gameID==='sudoku'?oldState?.lv:gameID==='memoria'?(oldState?.cards?.length>12?1:0):oldState?.W>=18?2:oldState?.W>=16?1:0;
const prefKey='kert.difficulty.'+gameID;
const mode=Number(new URLSearchParams(location.search).get('mode')??readLocal(prefKey,originalDifficulty??0));
const difficulty=[0,1,2].includes(mode)?mode:0;
const switchedDifficulty=readLocal(prefKey,difficulty)!==difficulty;
const slot='kert16.'+gameID+'.'+difficulty;
const restored=readLocal(slot,difficulty===(originalDifficulty??0)?oldState:null);
try{localStorage.setItem(prefKey,difficulty)}catch{}
function pulse(el){
 if(el&&!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 el.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:270})
}
function instructions(title){
 const guide=document.createElement('dialog');
 guide.className='guide';
 guide.setAttribute('aria-label',title+' – '+words.rules);
 const examples={
 nyilas:['<div class="arrowDemo"><b>➜</b><i>➜</i></div>',
 words.rule0,
 words.rule1,
 words.rule2],
 memoria:['<div class="pairDemo"><b></b><b></b><b>★</b></div>',
 words.rule3,
 words.rule4,
 words.rule5],
 sudoku:['<div class="numDemo">1 2 3 4 <b>5</b> 6 7 8 9</div>',
 words.rule6,
 words.rule7,
 words.rule8]
 }[gameID];
 guide.innerHTML='<h2>'+title+'</h2>'+examples[0]+examples.slice(1).map(t=>'<p>'+t+'</p>').join('')+'<form method="dialog"><button class="g">' + words.got + '</button></form>';
 document.body.append(guide);
 guide.onclose=()=>guide.remove();
 guide.showModal()
}
function chooseMode(){
 const dialog=document.createElement('dialog');
 const title=document.querySelector("header strong").firstChild.textContent;
 dialog.id='choose';dialog.setAttribute('aria-label',title+' – '+words.difficulty);
 const details={nyilas:[words.short,words.turns,words.dense],memoria:[words.six,words.twelve,words.eighteen],sudoku:[words.instant,words.conflicts,words.five]}[gameID];
 dialog.innerHTML='<h2>'+title+'</h2><p>' + words.choose + '</p>'+names.map((n,i)=>'<button data-mode="'+i+'" aria-pressed="'+(i===difficulty)+'" class="g">'+n+'<small>'+details[i]+'</small></button>').join('')+'<button class="back help">' + words.help + '</button><button class="back">' + words.back + '</button>';
 document.body.append(dialog);
 dialog.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.classList.contains('help')){instructions(title);return}
  if(button.classList.contains('back')){document.querySelector('header a').click();return}
  const i=+button.dataset.mode;
  if(i===difficulty)dialog.close();
  else location.replace(location.pathname+'?mode='+i+'&play=1')
 };
 dialog.oncancel=e=>{e.preventDefault();document.querySelector('header a').click()};
 dialog.showModal();
}
document.addEventListener('DOMContentLoaded',()=>{
 const title=document.querySelector('header strong');
 const label=document.createElement('small');label.textContent=names[difficulty];title.append(label);
 if(!location.search.includes('play=1'))chooseMode()
});
