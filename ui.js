let quiet=false,still=false,ac;
try{quiet=localStorage.quiet==='1';still=localStorage.still==='1'}catch{}
function prefs(){
 document.body.classList.toggle('still',still);
 document.body.classList.toggle('quiet',quiet);
 document.querySelector('#sound')?.setAttribute('aria-pressed',String(!quiet));
 try{localStorage.quiet=Number(quiet);localStorage.still=Number(still)}catch{}
}
prefs();
if(document.querySelector('#settings')){
 document.querySelector('#settings').onclick=()=>document.querySelector('dialog').showModal();
 document.querySelector('#sound').onclick=()=>{quiet=!quiet;prefs()};
 const motion=document.querySelector('#motion');motion.checked=still;motion.onchange=()=>{still=motion.checked;prefs()}
}
document.addEventListener('click',e=>{
 if(quiet||!e.target.closest('button,#b'))return;
 try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;
 o.connect(v);v.connect(ac.destination);o.frequency.setValueAtTime(580,t);o.frequency.exponentialRampToValueAtTime(190,t+.06);v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.001,t+.08);o.start();o.stop(t+.09)}catch{}
});
function win(){
 if(still||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<42;i++){let b=document.createElement('i');b.textContent='★';b.style.cssText='position:fixed;z-index:9;pointer-events:none;top:-40px;left:'+Math.random()*98+'%;font-size:26px;color:'+['gold','coral','turquoise'][i%3];document.body.append(b);b.animate([{transform:'translateY(0)'},{transform:'translateY(110vh) rotate(400deg)'}],{duration:1200+Math.random()*900,delay:Math.random()*450}).onfinish=()=>b.remove()}
}
(async()=>{
const status=document.getElementById('offline');status.textContent='Előkészítés…';
try{
await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))]);
const cache=await caches.open('nyilas-v13');
if(!(await Promise.all(['index.html','nyilas.html','sudoku.html','memoria.html','icon.png','roka-180.png','roka-192.png','roka-512.png','app.webmanifest','kert.css','art.png','garden.png','pets.png','boards.js','ui.js'].map(f=>cache.match(f)))).every(Boolean))throw Error();
status.textContent='✓ Offline is játszható'
}catch{status.textContent='Az offline mentés nem ellenőrizhető. Nyisd meg újra internetkapcsolattal.'}
})();
function celebrate(title,subtitle){
 const overlay=document.createElement('div');
 overlay.className='victory';overlay.setAttribute('role','status');
 overlay.innerHTML='<section><b>★ ★ ★</b><strong></strong><span></span></section>';
 overlay.querySelector('strong').textContent=title;
 overlay.querySelector('span').textContent=subtitle;
 document.body.append(overlay);
 document.querySelector('main').inert=true;
 setTimeout(()=>{overlay.remove();document.querySelector('main').inert=false},2000);
 win()
}

// Fit the complete game to the available rectangle, without disabling pinch zoom.
(()=>{
 const main=document.querySelector('main'),screen=document.createElement('div');
 screen.id='screen';main.before(screen);screen.append(main,document.getElementById('offline'));
 function fit(){
  const body=document.body,style=getComputedStyle(body);
  const height=body.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  const ratio=Math.min(1,(height-2)/screen.offsetHeight,screen.clientWidth/screen.scrollWidth);
  screen.style.setProperty('--fit',String(Math.max(.1,ratio)));
 }
 const observer=new ResizeObserver(fit);
 observer.observe(screen);observer.observe(document.body);
 window.addEventListener('resize',fit);
 window.addEventListener('pageshow',fit);
 fit()
})();
