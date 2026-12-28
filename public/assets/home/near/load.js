// The document supplies all scroll distance. Never intercept wheel, keys or touch.
const section=document.getElementById('seo');
const edition='street';
section.parentElement.dataset.edition=edition;
const stage=section.querySelector('.passage-stage');
const view=stage.querySelector('.passage-view');
const slides=[...section.querySelectorAll('.passage-slide')];
const tools=section.querySelector('.passage-tools');
const pause=tools.querySelector('.passage-pause'),next=tools.querySelector('.passage-next');
const bars=tools.querySelectorAll('.passage-scale i');
const veil=document.createElement('div');
veil.className='passage-veil';
view.after(veil);
const plans=slides.flatMap((slide,step)=>[...slide.querySelectorAll('a')].map(link=>({link,step})));
const simple=matchMedia('(prefers-reduced-motion: reduce), (max-height: 429px), (max-height: 540px) and (max-width: 800px)');
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>clamp(n)**2*(3-2*clamp(n));
let app,building=false,active=false,failed=false,paused=false,frame=0,p=0,current=-1,last=0;
function paint(){
  frame=0;
  if(!active)return;
  const rect=section.getBoundingClientRect();
  const reveal=1-ease((rect.top/stage.offsetHeight-.071)/.064);
  tools.style.opacity=String(reveal);
  tools.style.visibility=reveal===0?'hidden':'';
  const span=Math.max(1,section.offsetHeight-stage.offsetHeight);
  const wanted=4*clamp(-rect.top/span);
  const now=performance.now();
  const dt=Math.min(32,now-last||16);
  last=now;
  const remaining=Math.abs(wanted-p);
  if(remaining<.00014||remaining>1.25||current<0||paused||rect.top>0||rect.top < -span){
    if(current>=0&&p===wanted&&Math.abs(current-p)<.0001&&!paused&&rect.top!==0)return;
    p=wanted;
  }else{
    p+=(wanted-p)*(1-Math.exp(-dt/59));
    request();
  }
  const index=Math.round(p);
  const d=paused?0:p-index;
  const a=ease((Math.abs(d)-.17)/.126);
  if(current!==index){
    current=index;
    slides.forEach((panel,i)=>{
      panel.classList.toggle('active',index===i);
      if(i!==index)panel.style.opacity='0';
    });
    next.setAttribute('aria-label',index===4?'Continue down the page':'Scroll to the next benefit');
    stage.dataset.stop=index;
  }
  // A faded link must not catch a tap or keyboard focus over the next scene.
  for(const {link,step} of plans){
    const available=index===step&&a<.31;
    if((link.tabIndex===0)!==available)link.tabIndex=available?0:-1;
  }
  slides[index].style.opacity=String(1-a);
  veil.style.opacity=String(1-a);
  bars.forEach((bar,i)=>bar.style.setProperty('--fill',clamp(p-i)));
  app?.select(paused?index:p);
}
function request(){
  if(active&&!frame)frame=requestAnimationFrame(paint);
}
function changeMode(){
  active=!simple.matches&&!failed&&!navigator.connection?.saveData&&!(navigator.deviceMemory<=2);
  section.classList.toggle('playing',active);
  section.classList.toggle('illustrated',!active);
  tools.hidden=!active;
  view.hidden=veil.hidden=!active;
  if(active){
    // Keep the canvas and its copy in one native sticky layer. The compositor
    // can scroll independently without waiting for JS to counter-translate text.
    if(slides[0].parentElement!==stage)stage.append(...slides);
    current=-1;
    paint();
    if(!app&&!building)observer.observe(section);
  }else{
    observer.disconnect();
    if(slides[0].parentElement===stage)tools.before(...slides);
    slides.forEach(panel=>{
      panel.classList.remove('active');
      panel.style.removeProperty('opacity');
      panel.querySelector('h3')?.style.removeProperty('transform');
    });
    for(const {link} of plans)link.removeAttribute('tabindex');
  }
}
const observer=new IntersectionObserver(async entries=>{
  if(!entries[0].isIntersecting||app||building||!active)return;
  building=true;
  observer.disconnect();
  try{
    const {start}=await import('./street.js?v=route1');
    if(!active)return;
    app=await start(view,paused?current:p,paused);
    // The visitor can already have scrolled to the next chapter while we built.
    app.select(paused?current:p);
    app.pause(paused);
  }catch(error){
    if(error.message!=='No WebGL 2')console.warn('Using the illustrated version of the four benefits.',error);
    failed=true;
    changeMode();
  }finally{building=false}
},{rootMargin:'720px 0px'});
pause.addEventListener('click',()=>{
  paused=!paused;
  pause.setAttribute('aria-label',paused?'Resume motion':'Pause motion');
  pause.querySelector('path').setAttribute('d',paused?'M8 5l11 7-11 7z':'M9 6v12M15 6v12');
  app?.pause(paused);current=-1;request();
});
next.addEventListener('click',()=>{
  const top=scrollY+section.getBoundingClientRect().top;
  const to=Math.min(5,Math.floor(p+.12)+1);
  const offset=to===5?section.offsetHeight:(section.offsetHeight-stage.offsetHeight)*to/4;
  scrollTo({top:top+offset,behavior:paused?'instant':'smooth'});
});
addEventListener('scroll',request,{passive:true});
addEventListener('resize',request);
addEventListener('pageshow',request);
new ResizeObserver(request).observe(section);
simple.addEventListener('change',changeMode);
changeMode();
