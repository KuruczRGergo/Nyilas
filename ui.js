let quiet=false,still=false,ac,fxVolume=50;
try{fxVolume=Number(localStorage.gardenFX??50)}catch{}
const fx=document.querySelector('#fx');
if(fx){
 fx.value=fxVolume;
 const setFX=()=>{
  fxVolume=Number(fx.value);
  document.querySelector('#fxValue').textContent=fxVolume?fxVolume+'%':words.off;
  try{localStorage.gardenFX=fxVolume}catch{}
 };
 setFX();fx.oninput=setFX;
 fx.onchange=playEffect
}
// Keep controls clear of the clock without reserving the same inset twice.
if(document.body.classList.contains('home')){
 const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 function syncInsets(){
  const gap=screen.height-innerHeight;
  const alreadyInset=standalone&&innerHeight>innerWidth&&gap>=40&&gap<=72&&Math.abs(screen.width-innerWidth)<3;
  document.documentElement.classList.toggle('inset-window',alreadyInset)
 }
 syncInsets();
 for(const event of ['resize','pageshow','orientationchange'])window.addEventListener(event,syncInsets)
}
const embedded=window.frameElement?.id==='gardenGame';
if(embedded){document.documentElement.classList.add("inGarden");ac=parent.gardenAudio.context();document.body.style.padding='5px 0 6px'}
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
 if(e.target.closest('button,#b'))playEffect()
});
function playEffect(){
 if(quiet||!fxVolume)return;
 try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;
 o.connect(v);v.connect(ac.destination);o.frequency.setValueAtTime(580,t);o.frequency.exponentialRampToValueAtTime(190,t+.06);v.gain.setValueAtTime(.055*fxVolume/50,t);v.gain.exponentialRampToValueAtTime(.001,t+.08);o.start();o.stop(t+.09)}catch{}
}
function win(){
 if(still||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<42;i++){let b=document.createElement('i');b.textContent='★';b.style.cssText='position:fixed;z-index:9;pointer-events:none;top:-40px;left:'+Math.random()*98+'%;font-size:26px;color:'+['gold','coral','turquoise'][i%3];document.body.append(b);b.animate([{transform:'translateY(0)'},{transform:'translateY(110vh) rotate(400deg)'}],{duration:1200+Math.random()*900,delay:Math.random()*450}).onfinish=()=>b.remove()}
}
(async()=>{
const status=document.getElementById('offline');status.textContent=words.preparing;
try{
await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))]);
const cache=await caches.open('nyilas-v23-family-fixes1');
if(!(await Promise.all(['index.html','nyilas.html','sudoku.html','memoria.html','virag.html','icon.png','roka-180.png','roka-192.png','roka-512.png','app.webmanifest','kert.css','art.png','garden.png','pets.png','boards.js','more.js','friends.webp','lang.js','levels.js','ui.js','kert.mp3'].map(f=>cache.match(f)))).every(Boolean))throw Error();
status.textContent=words.ready
}catch{status.textContent=words.unavailable}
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
 screen.id='screen';main.before(screen);screen.append(main);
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
 if(embedded){
  const audio=parent.gardenAudio;
  const note=document.createElement('button');note.id='tune';note.textContent='♫';
  document.querySelector('header').append(note);
  function refresh(){
   const on=audio.on();note.setAttribute('aria-pressed',String(on));
   note.setAttribute('aria-label',on?words.musicOff:words.musicOn);
   quiet=audio.muted()
  }
  refresh();
  note.onclick=()=>{audio.change(!audio.on());refresh()};
  for(const event of ['touchend','pointerup','click','keydown'])document.addEventListener(event,e=>{
   if(!e.target.closest('#tune'))audio.begin()
  },true);
  document.querySelector('header a').onclick=e=>{e.preventDefault();parent.closeGardenGame()};
  return
 }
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
   note.setAttribute('aria-label',enabled&&!quiet&&volume?words.musicOff:words.musicOn)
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
   if(!pending)pending=fetch('kert.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{buffer=b;play()}).catch(()=>{pending=null;document.getElementById('offline').textContent=words.audioError});
   return
  }
  if(!source){
   source=ac.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);
   started=ac.currentTime;source.start(0,offset%buffer.duration);gain.gain.value=0
  }
  gain.gain.setTargetAtTime(volume/140,ac.currentTime,.12)
 }
 function unlock(){
  try{
   ac??=new AudioContext();
   if(ac.state!=='running')ac.resume().then(()=>{if(ac.state==='running'&&!source)play()}).catch(()=>{});
   if(!unlocked){
    const primer=ac.createBufferSource();primer.buffer=ac.createBuffer(1,1,ac.sampleRate);primer.connect(ac.destination);primer.start();
   }
   unlocked=true
  }catch{}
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

 function begin(){
  if(!quiet&&enabled&&volume){unlock();if(!source)play()}
 }
 for(const event of ['touchend','pointerup','click','keydown'])document.addEventListener(event,e=>{
  if(!e.target.closest('#sound,#tune,#music,#volume'))begin()
 },true);
 document.querySelector('#sound')?.addEventListener('click',()=>{if(quiet)stop();else begin()});
 window.addEventListener('pagehide',stop);
 function resume(){if(unlocked)begin()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else resume()});
 window.addEventListener('pageshow',resume);
 if(!toggle)return;
 window.gardenAudio={begin,change,context:()=>ac,on:()=>!!(enabled&&!quiet&&volume),muted:()=>quiet};
 const menu=document.querySelector('#screen');
 const links=[...menu.querySelectorAll('a')];
 function route(){
  const link=links.find(a=>'#'+a.getAttribute('href').split('.')[0]===location.hash);
  let frame=document.querySelector('#gardenGame');
  if(!link){frame?.remove();menu.inert=false;menu.style.visibility='';return}
  if(frame?.src===link.href)return;
  frame?.remove();
  frame=document.createElement('iframe');frame.id='gardenGame';frame.title=link.getAttribute('aria-label');
  frame.allow='autoplay';frame.src=link.href;
  frame.style.cssText='position:absolute;top:var(--garden-top);left:env(safe-area-inset-left,0px);width:calc(100% - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));height:calc(100% - var(--garden-top) - env(safe-area-inset-bottom,0px));border:0;z-index:3;background:transparent';
  if(location.hash==='#virag')frame.style.cssText+=';background:transparent;z-index:5';
  menu.inert=true;menu.style.visibility='hidden';document.body.append(frame)
 }
 window.closeGardenGame=()=>{
  if(history.state?.garden)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);route()}
 };
 for(const a of links)a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();begin();
  history.pushState({garden:true},'','#'+a.getAttribute('href').split('.')[0]);route()
 });
 window.addEventListener('popstate',route);route()
})();

(()=>{
 if(window.top!==window.self)return;
 const sideways=matchMedia('(orientation: landscape) and (pointer: coarse)');
 const notice=document.createElement('dialog');
 notice.id='portraitNotice';
 notice.setAttribute('aria-labelledby','rotateText');
 notice.innerHTML='<img src="roka-180.png" alt=""><strong id="rotateText"></strong>';
 notice.lastElementChild.textContent=document.documentElement.lang==='en'
   ? 'Turn your device upright to play!' : 'Fordítsd vissza a készüléket álló helyzetbe!';
 notice.addEventListener('cancel',e=>e.preventDefault());
 document.body.append(notice);
 function syncOrientation(){
  if(sideways.matches && !notice.open)notice.showModal();
  else if(!sideways.matches && notice.open)notice.close();
 }
 sideways.addEventListener('change',syncOrientation);
 window.addEventListener('pageshow',syncOrientation);
 syncOrientation();
})();
