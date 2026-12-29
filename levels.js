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
function instructions(title){
 const guide=document.createElement('dialog');
 guide.className='guide';
 guide.setAttribute('aria-label',title+' – játékszabály');
 const examples={
 nyilas:['<div class="arrowDemo"><b>➜</b><i>➜</i></div>',
 'A példában a kék nyíl indulhat el először. Utána a piros útja is szabaddá válik.',
 'A nyíl hegye előtt egészen a tábla széléig szabad út kell. A cél az összes nyíl eltávolítása.',
 'Ütközéskor egy szívet veszítesz. Minden pályát három szívvel kezdesz. A Tipp megmutat egy szabad nyilat.'],
 memoria:['<div class="pairDemo"><b></b><b></b><b>★</b></div>',
 'Fordíts meg két lapot! Ha ugyanaz az állat bújik meg rajtuk, a pár látható marad.',
 'Ha különböznek, a lapok visszafordulnak. Jegyezd meg, hol láttad az állatokat!',
 'Keresd meg az összes párt. Annyiszor próbálkozhatsz, ahányszor szeretnél.'],
 sudoku:['<div class="numDemo">1 2 3 4 <b>5</b> 6 7 8 9</div>',
 'A példában az 5 hiányzott a sorból. Koppints egy üres mezőre, majd válassz számot. A ⌫ törli a beírt számot.',
 'Minden sorban, oszlopban és 3 × 3-as négyzetben egyszer szerepeljen minden szám 1-től 9-ig.',
 'Könnyű fokozaton rögtön látod a hibát. Közepesen és nehézen csak az ütközés piros. Nehéz fokozaton minden ütközés egy életbe kerül az ötből.']
 }[gameID];
 guide.innerHTML='<h2>'+title+'</h2>'+examples[0]+examples.slice(1).map(t=>'<p>'+t+'</p>').join('')+'<form method="dialog"><button class="g">Értem</button></form>';
 document.body.append(guide);
 guide.onclose=()=>guide.remove();
 guide.showModal()
}
function chooseMode(){
 const dialog=document.createElement('dialog');
 const title=document.querySelector("header strong").firstChild.textContent;
 dialog.id='choose';dialog.setAttribute('aria-label',title+' – nehézség');
 const details={nyilas:['Rövidebb utak','Több kanyar','Sűrű pályák'],memoria:['6 pár','12 pár','18 pár'],sudoku:['Azonnali segítség','Csak ütközésjelzés','5 élet']}[gameID];
 dialog.innerHTML='<h2>'+title+'</h2><p>Válassz nehézséget!</p>'+names.map((n,i)=>'<button data-mode="'+i+'" aria-pressed="'+(i===difficulty)+'" class="g">'+n+'<small>'+details[i]+'</small></button>').join('')+'<button class="back help">Hogyan játsszak?</button><button class="back">Vissza</button>';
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
