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
const cache=await caches.open('nyilas-v14');
if(!(await Promise.all(['index.html','nyilas.html','sudoku.html','memoria.html','icon.png','roka-180.png','roka-192.png','roka-512.png','app.webmanifest','kert.css','art.png','garden.png','pets.png','boards.js','ui.js','kert.mp3'].map(f=>cache.match(f)))).every(Boolean))throw Error();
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

(()=>{
 let enabled=true,volume=28,buffer,source,gain,started=0,offset=0,pending,unlocked=false;
 try{
  enabled=localStorage.gardenMusic!=='off';
  volume=Number(localStorage.gardenVolume??28);
  offset=Number(sessionStorage.gardenTime)||0;
 }catch{}
 const toggle=document.querySelector('#music'),slider=document.querySelector('#volume');
 let note;
 function render(){
  if(toggle){toggle.checked=enabled;slider.value=volume}
  if(note){
   note.setAttribute('aria-pressed',String(enabled&&!quiet&&volume>0));
   note.setAttribute('aria-label',enabled&&!quiet&&volume?'Zene kikapcsolása':'Zene bekapcsolása')
  }
 }
 function stop(){
  if(!source)return;
  offset=(offset+ac.currentTime-started)%buffer.duration;
  try{sessionStorage.gardenTime=offset}catch{}
  source.stop();source.disconnect();source=null
 }
 function play(){
  render();
  if(!enabled||quiet||!volume||document.hidden){stop();return}
  if(!unlocked||!ac)return;
  if(!gain){gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination)}
  if(!buffer){
   if(!pending)pending=fetch('kert.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{buffer=b;play()}).catch(()=>{pending=null;document.getElementById('offline').textContent='A zene nem töltődött be. Koppints az újrapróbáláshoz.'});
   return
  }
  if(!source){
   source=ac.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);
   started=ac.currentTime;source.start(0,offset%buffer.duration);gain.gain.value=0
  }
  gain.gain.setTargetAtTime(volume/140,ac.currentTime,.12)
 }
 function unlock(){
  try{ac??=new AudioContext();if(ac.state!=='running')ac.resume().catch(()=>{});unlocked=true}catch{}
 }
 function change(on){
  enabled=on;
  if(on){quiet=false;prefs();if(!volume)volume=28;unlock()}
  try{localStorage.gardenMusic=on?'on':'off';localStorage.gardenVolume=volume}catch{}
  play()
 }
 if(toggle){
  toggle.onchange=()=>change(toggle.checked);
  slider.oninput=()=>{volume=Number(slider.value);if(volume)change(true);else{try{localStorage.gardenVolume=0}catch{}play()}}
 }else{
  note=document.createElement('button');note.id='tune';note.textContent='♫';
  document.querySelector('header').append(note);
  note.onclick=()=>change(!enabled||quiet||!volume)
 }
 render();
 document.addEventListener('click',e=>{
  if(e.target.closest('a')||e.target===note)return;
  if(!quiet&&enabled&&volume)unlock();
  if(!source||quiet)play()
 });
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else play()});
 window.addEventListener('pageshow',play)
})();
