const gameID=location.pathname.split('/').pop().split('.')[0];
const names=['Könnyű','Közepes','Nehéz'];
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
function chooseMode(){
 const dialog=document.createElement('dialog');
 const title=document.querySelector("header strong").firstChild.textContent;
 dialog.id='choose';dialog.setAttribute('aria-label',title+' – nehézség');
 const details={nyilas:['Rövidebb utak','Több kanyar','Sűrű pályák'],memoria:['6 pár','12 pár','18 pár'],sudoku:['Azonnali segítség','Csak ütközésjelzés','5 élet']}[gameID];
 dialog.innerHTML='<h2>'+title+'</h2><p>Válassz nehézséget!</p>'+names.map((n,i)=>'<button data-mode="'+i+'" aria-pressed="'+(i===difficulty)+'" class="g">'+n+'<small>'+details[i]+'</small></button>').join('')+'<button class="back">Vissza</button>';
 document.body.append(dialog);
 dialog.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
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
