// Route, a native scroll timeline for six featured projects.
// The ordinary portfolio remains the working fallback until the first WebGL frame.
const root=document.getElementById('projects'),stage=root.querySelector('.reel');
const projects=[...root.querySelectorAll('a.project')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cached=new Map();
const choice='route';
let inRange=false,seen=false,engine,view,renderer,pending='',ready='',dead=false;
let seq=0,ref=0,t0=0,elapsed=0,prevW=0,prevH=0;
let x=0,y=0,w=0,tx=0,ty=0,tw=0,idx=-1,dirty=true;
// Keep automatic movement separate from the scroll position and pointer.
let paused=false, nextPaint=0;
const coarse=matchMedia('(pointer:coarse)');
const pause=document.createElement('button');
pause.className='orbit-pause';pause.type='button';
pause.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path/></svg>';
const buttons=stage.querySelector('.reel-buttons'), actions=document.createElement('div');
actions.className='orbit-actions';
buttons.before(actions);actions.append(pause,buttons);
function updatePause(){
 const label=paused?'Resume camera movement':'Pause camera movement';
 pause.setAttribute('aria-label',label);
 pause.title=label;
 pause.querySelector('path').setAttribute('d',paused?'M7 4L20 12L7 20Z':'M6 5H10V19H6ZM14 5H18V19H14Z');
}
pause.addEventListener('click',()=>{
 paused=!paused;updatePause();
 t0=performance.now();nextPaint=0;request();
});
updatePause();
const surface=document.createElement('div');
surface.className='gallery-surface';surface.setAttribute('aria-hidden','true');
const link=document.createElement('a');
link.className='view-site';link.target='_blank';link.rel='noopener';
link.innerHTML='<strong></strong> <span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5.5 5H19v13.5"/></svg>';
const hint=document.createElement('span');
hint.className='scroll-guide';hint.textContent='Scroll ↓';
stage.querySelector('.reel-count').after(hint);
const tap=document.createElement('a');
tap.className='preview-hit';tap.target='_blank';tap.rel='noopener';tap.tabIndex=-1;tap.setAttribute('aria-hidden','true');
stage.prepend(surface);
stage.querySelector('.reel-controls').before(tap,link);

function currentProject(index){
 if(index===idx)return;
 idx=index;
 const entry=projects[index];
 const title=entry.querySelector('h3').textContent.trim();
 const type=entry.querySelector('p span').textContent.trim();
 link.href=tap.href=entry.href;
 link.firstChild.textContent=title;
 link.querySelector('span').textContent=type;
 link.title='Visit '+title+' in a new tab';
 tap.setAttribute('aria-label','Open '+title);
 stage.dataset.project=index;
}
function list(phone){
 if(cached.has(phone))return cached.get(phone);
 const all=Promise.all(projects.map(async a=>{
  const image=new Image(),img=a.querySelector('img');
  image.decoding='async';
  image.src=phone?(img.dataset.phone||img.src.replace('-wide.jpg','.jpg').replace('desktop.webp','mobile.webp')):img.src;
  await image.decode();
  return {image,href:a.href,title:a.querySelector('h3').textContent.trim(),kind:a.querySelector('p').firstChild.textContent.trim(),category:a.querySelector('p span').textContent.trim()};
 }));
 cached.set(phone,all);return all;
}
function release(){
 ++seq;pending=ready='';view?.dispose();view=null;
 root.classList.toggle('gallery-on',false);stage.removeAttribute('data-scene');
}
function fallback(error){
 dead=true;release();renderer?.dispose();renderer=null;
 surface.replaceChildren();root.classList.toggle('gallery-view',false);
 if(error)console.warn('Using standard project links.',error.message);
}
function fit(){
 const width=stage.clientWidth,height=stage.clientHeight;
 if(!renderer||!width||!height||width===prevW&&height===prevH)return;
 prevW=width;prevH=height;
 const cap=matchMedia('(pointer:coarse)').matches?1350000:2700000;
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1,Math.sqrt(cap/(width*height))));
 renderer.setSize(width,height,false);
 dirty=true;
}
async function begin(){
 if(navigator.connection?.saveData||navigator.deviceMemory<=2||dead||!inRange||!root.classList.contains('is-spatial')||reduced.matches)return;
 const mobile=stage.clientWidth/stage.clientHeight<.9,name=choice;
 const key=name+Number(mobile);
 if(pending===key)return;
 if(ready===key){if(pending){++seq;pending=''}fit();request();return}
 const task=++seq;pending=key;
 try{
  const [lib,items]=await Promise.all([engine??=import('./scenes.js?v=drive2'),list(true),document.fonts.ready]);
  if(task!==seq)return;
  if(!renderer){
   const canvas=document.createElement('canvas');
   canvas.addEventListener('webglcontextlost',()=>fallback());
   const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'default'});
   if(!context){fallback();return}
   renderer=new lib.WebGLRenderer({canvas,context,antialias:true,alpha:true});
   surface.append(canvas);
  }
  fit();
  view?.dispose();view=null;
  renderer.resetState();
  x=y=w=0;
  view=lib[name]({renderer,items,mobile});
  stage.dataset.scene=name;
  ready=key;pending='';
  dirty=true;
  draw(performance.now(),true);
  if(view){root.classList.add('gallery-on');visibility();request()}
 }catch(err){if(seq===task)fallback(err)}
}
function request(){if(!ref&&seen&&view&&!document.hidden)ref=requestAnimationFrame(frame)}
// Render every input frame. At rest, a 30 Hz orbit (24 on touch) is enough.
// Carry the phase across scroll reversals and never catch up a hidden tab.
function frame(now){
 ref=0;
 if(!view||!seen||document.hidden)return;
 draw(now,false);
 if(!paused||Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(w-tw)>.002)request();
}
function draw(now,force){
 const m=stage.galleryPosition??{cursor:0,closest:0};
 const dt=Math.min(80,Math.max(0,now-t0));
 const move=Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(w-tw);
 if(!force&&!dirty&&move<.002&&(paused||now<nextPaint-1))return;
 const interval=1000/(coarse.matches?24:30);
 nextPaint=nextPaint>now+1||now-nextPaint>interval ? now+interval : nextPaint+interval;
 if(t0&&!paused&&seen)elapsed+=dt*.001;
 t0=now;
 const ease=1-Math.exp(-dt/85);
 x+=(tx-x)*ease;y+=(ty-y)*ease;w+=(tw-w)*ease;
 currentProject(m.closest);
 const between=Math.abs(m.closest-m.cursor);
 tap.style.pointerEvents=between>.26?'none':'';
 link.style.opacity=String(1-.64*Math.min(1,Math.max(0,(between-.22)/.21)));
 try{view.draw(m.cursor,x,y,elapsed,w);dirty=false}catch(err){fallback(err)}
}
stage.addEventListener('galleryframe',()=>{dirty=true;request()});
stage.addEventListener('pointermove',e=>{
 const b=stage.getBoundingClientRect();
 if(e.pointerType==='touch')return;
 tx=(e.clientX-b.left)/b.width*2-1;ty=(e.clientY-b.top)/b.height*2-1;
 tw=+(e.target===tap&&Math.abs(ty)<.68);request();
},{passive:true});
function reset(){tx=ty=tw=0;request()}
stage.addEventListener('pointerleave',reset);
stage.addEventListener('pointercancel',reset);
stage.addEventListener('pointerup',e=>{if(e.pointerType==='touch')reset()});
function refresh(){
 if(!root.classList.contains('is-spatial')||reduced.matches){
  release();root.classList.toggle('gallery-view',false);return;
 }
 begin();visibility();
}
function visibility(){
 const box=stage.getBoundingClientRect();
 root.classList.toggle('gallery-view',!!view&&seen&&box.top<80&&box.bottom>innerHeight*.66);
}
new ResizeObserver(refresh).observe(stage);
let spatial=root.classList.contains('is-spatial');
new MutationObserver(()=>{
 const state=root.classList.contains('is-spatial');
 if(spatial===state)return;
 spatial=state;
 refresh();
}).observe(root,{attributeFilter:['class']});
new IntersectionObserver(([e])=>{inRange=e.isIntersecting;if(inRange)begin()},{rootMargin:'760px 0px'}).observe(root);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;t0=0;nextPaint=0;dirty=true;visibility();request()}).observe(stage);
addEventListener('scroll',()=>{if(seen)visibility()},{passive:true});
addEventListener('resize',refresh,{passive:true});
reduced.addEventListener('change',refresh);
document.addEventListener('visibilitychange',()=>{t0=0;nextPaint=0;dirty=true;request()});
refresh();
