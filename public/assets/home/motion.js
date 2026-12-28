const one=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const header=one('header');
const menu=one('header details');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:760px)');
const hero=one('.hero');
const stage=one('.stage');
const handset=one('.stage .device');
const headline=one('.headline');
const pins=all('.hero a');
const section=one('.discover');
const phones=all('.example');
const workTitle=one('.work-title');
const offerTitle=one('.deal h2');
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);
const range=(n,a,b)=>clamp((n-a)/(b-a));
const ease=(n,a,b)=>smooth(range(n,a,b));
const shift=(el,x,y,scale=1)=>el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
const fade=(el,n)=>el.style.opacity=n;


// The linked markers double as previews. Keep touch taps as normal links.
const displays=all('.art .device').map(example=>{
  const screen=document.createElement('img');
  screen.alt='';
  screen.width=390;screen.height=844;
  screen.dataset.source=example.querySelector('.glass img').getAttribute('src');
  screen.className='screen-swap';
  handset.querySelector('.glass').append(screen);
  return screen;
});
function preview(index){
  displays.forEach((screen,i)=>{
    if(index===i&&!screen.hasAttribute('src')){
      screen.loading='eager';
      screen.src=screen.dataset.source;
    }
    screen.classList.toggle('selected',index===i);
  });
}
pins.forEach((pin,i)=>{
  const screen=[0,1,2,1][i];
  pin.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(screen)});
  pin.addEventListener('pointerleave',()=>preview(-1));
  pin.addEventListener('focus',()=>preview(screen));
  pin.addEventListener('blur',()=>preview(-1));
});

const endCard=document.querySelector('.trust');
const paragraphs=all('.letter p');
const sweep=document.querySelector('.sweep');
for(const item of phones){
  item.addEventListener('focus',()=>{
    if(item.matches(':focus-visible')&&pinned){
      scrollTo(0,section.getBoundingClientRect().bottom+scrollY-innerHeight);
    }
  });
}

const lift=all('.art .device,.art .action,.art .float,.art .town-label,.small-map,.mini-map span,.report div');
const founder=one('.founder');
const small=matchMedia('(max-width:1439px),(max-height:510px)');
let layout={},pinned=false,stale=true,scheduled=false,last=scrollY;

function documentTop(el){
  let top=0;
  for(;el;el=el.offsetParent)top+=el.offsetTop;
  return top;
}

// Give the projects depth, using native page scroll for forward and reverse travel.
const reel=one('.reel');
const projects=all('.project');
const controls=all('.reel-buttons button');
const counter=one('.reel-count');
const projectStatus=one('.reel-status');
const lastProject=projects.length-1;
const twoDigits=n=>String(n).padStart(2,'0');
counter.querySelector('span').textContent=twoDigits(projects.length);

let spatial=false,active=-1,previousPosition=-1;
function measureReel(){
  const enabled=!reduced.matches && innerHeight>=560 && lastProject>0 && CSS.supports('height:100svh');
  if(spatial!==enabled){
    spatial=enabled;
    endCard.style.setProperty('--steps',lastProject);
    endCard.classList.toggle('is-spatial',enabled);
    for(const project of projects){
      project.inert=false;
      project.removeAttribute('style');
      project.lastElementChild.removeAttribute('style');
    }
    active=-1;
  }
  previousPosition=-1;
  return {top:documentTop(endCard),distance:endCard.offsetHeight-reel.offsetHeight};
}
function showProjects(y){
  if(!spatial)return;
  const {top,distance}=layout.reel;
  const position=range(y,top,top+distance)*lastProject;
  if(previousPosition===position)return;
  previousPosition=position;
  // A short pause at each centre keeps the link steady while reading.
  const index=Math.floor(position);
  const phase=range(position-index,.14,.86);
  const cursor=index+phase*(.55+.45*phase*(3-2*phase));
  const closest=Math.round(cursor);
  reel.galleryPosition={cursor,closest};
  reel.dispatchEvent(new Event('galleryframe'));
  const narrow=mobile.matches;
  const radius=narrow ? .79 : 1.09;
  for(const [i,project] of projects.entries()){
    const d=i-cursor;
    const visible=d>-1 && d<2.85;
    project.style.visibility=visible?'visible':'hidden';
    if(!visible)continue;
    const x=d<0?d*radius:radius*Math.sin(Math.min(d,2.6)*1.145)/.91;
    const down=d<0?-.24*d:-(narrow ? .225 : .235)*Math.sin(d*1.06);
    const z=d<0?-d*.59:-d*.69;
    const turn=d<0?d*36:Math.min(31,26*d);
    const tilt=d<0?d*12:8*Math.sin(d*1.28);
    project.style.transform='translate3d('+(x*100-50)+'%,calc(-50% + '+(down*100)+'svh),'+(z*100)+'svh) rotateY('+(-turn)+'deg) rotateZ('+tilt+'deg)';
    project.style.opacity=(1-ease(d,1.35,2.85))*ease(d,-1,-.76);
    project.lastElementChild.style.opacity=1-ease(Math.abs(d),.035,.30);
  }
  counter.style.setProperty('--done',(cursor+1)/projects.length);
  if(active===closest)return;
  active=closest;
  projects.forEach((project,i)=>{project.inert=i!==active});
  counter.querySelector('b').textContent=twoDigits(active+1);
  controls[0].setAttribute('aria-disabled',String(active===0));
  controls[1].setAttribute('aria-disabled',String(active===lastProject));
  projectStatus.textContent=(active+1)+' of '+projects.length+': '+projects[active].querySelector('h3').textContent;
}
function jumpProject(i){
  if(!spatial||i<0||i>lastProject)return;
  scrollTo({top:layout.reel.top+i*layout.reel.distance/lastProject,behavior:'smooth'});
}
controls.forEach((button,i)=>button.addEventListener('click',()=>jumpProject(active+(i?1:-1))));
reel.addEventListener('keydown',event=>{
  if(!spatial || event.altKey || event.metaKey || event.ctrlKey || !['ArrowRight','ArrowLeft'].includes(event.key))return;
  event.preventDefault();
  const direction=event.key==='ArrowRight'?1:-1;
  controls[direction===1?1:0].focus({preventScroll:true});
  jumpProject(active+direction);
});

// Cache untransformed positions. Resizing never depends on a previous frame.
function measure(){
  pinned=!small.matches&&!reduced.matches;
  const h=hero.offsetHeight;
  const width=document.documentElement.clientWidth;
  // Start just under the headline, then shrink into the original offer layout.
  const start=Math.max(headline.offsetHeight+(width<590?64:38),h*(mobile.matches ? .34 : .405));
  const openingWidth=Math.max(handset.offsetWidth,mobile.matches
    ? Math.min(width*.76,400,(h-start)*.8)
    : Math.min(width*.42,510,(h-start)*.8));
  hero.style.setProperty('--phone-top',start+'px');
  hero.style.setProperty('--phone-width',openingWidth+'px');
  layout={
    reel:measureReel(),h,width,view:innerHeight,work:documentTop(section),end:documentTop(stage),
    start,leadScale:openingWidth/handset.offsetWidth,
    trust:documentTop(endCard)+endCard.offsetHeight,
    founder:documentTop(founder),founderHeight:founder.offsetHeight,
    lift:lift.map(el=>documentTop(el)+el.offsetHeight/2),
    words:paragraphs.map(el=>[documentTop(el),el.offsetHeight]),
  };
  stale=false;
}
function intro(y,h){
  const {start,end,leadScale}=layout;
  const t=mobile.matches ? range(y/h,0,.75) : range(y/h,.011,.539);
  const travel=.5-.5*Math.cos(t*Math.PI);
  shift(handset,0,(start-end)*(1-travel),1+(leadScale-1)*(1-travel));
  shift(headline,0,mobile.matches?0:100*clamp(y/h));
  const entry=mobile.matches?1-ease(y,0,.23*h):1-ease(y,0,.32*h);
  shift(offerTitle,0,entry*(mobile.matches?47:65));
  // Keep the words clear of the handset as it docks.
  const gap=(end-start)*(1-travel);
  fade(offerTitle,1-ease(gap,10,23));
}

// Timeline extends one screen *before* pinning. Devices ease into view
// together, then separate, with a short hold at the end for the captions.
function showcase(y,h){
  if(!pinned){
    workTitle.removeAttribute('style');
    for(const el of phones){
      el.removeAttribute('style');
      el.lastElementChild.removeAttribute('style');
    }
    return;
  }
  const delta=(y-layout.work)/h;
  const step=Math.max(0,Math.min(2.8,1+delta));
  const t=step/2.8;
  const top=.625-.248*Math.min(2,step)-.099*Math.max(0,step-2);
  const titleTop=.363-.172*Math.min(2,step)-.024*Math.max(0,step-2);
  shift(workTitle,0,h*titleTop,1.7-.7*t);
  fade(workTitle,1-range(step,1.2,2));
  phones.forEach((el,i)=>{
    const side=i-1;
    const scale=side?1+.214*(1-t):1+.643*(1-t);
    const x=side*(.289*layout.width-.17*h*(1-t));
    const rise=h*(top+(side ? .15*(1-t):0));
    shift(el,x,rise,scale);
    const caption=el.lastElementChild;
    caption.style.transform='scale('+1/scale+')';
    fade(caption,ease(step,1.65,1.98));
  });
}

const lines=paragraphs.map(para=>{
  const words=para.textContent.trim().split(/\s+/).map(word=>{
    const el=document.createElement('span');
    el.textContent=word;
    return el;
  });
  para.replaceChildren(...words.flatMap((el,i)=>i?[' ',el]:[el]));
  return words;
});
function details(y,vh){
  const inset=mobile.matches?0:range(layout.trust-y,vh*1.18,vh*.24)*2.5;
  endCard.style.clipPath=inset?'inset(0 '+inset+'% 0 round 0 0 20px 20px)':'none';
  lift.forEach((el,i)=>{
    const step=clamp((layout.lift[i]-y)/vh);
    el.style.translate='0 '+((step-.5)*(i%2?62:42))+'px';
  });
  const t=range(y-layout.founder,-vh,layout.founderHeight);
  shift(sweep,0,(t-.5)*vh*-.19,1.13+t*.27);
  lines.forEach((words,i)=>{
    const [top,height]=layout.words[i];
    const fill=range(y-top,-.54*vh,height-.52*vh)*words.length;
    if(words.fillTo===fill)return;
    words.fillTo=fill;
    words.forEach((word,index)=>fade(word,.46+.54*clamp(fill-index)));
  });
}

// One-shot entrances are independent of the reversible scroll sequences.
one('footer').addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible')&&getComputedStyle(one('footer')).position==='sticky'){
    one('#preview').scrollIntoView();
  }
});
const titles=all('.deal h2,.benefits h2,.founder h2,.trust h2');
for(const title of titles){
  const rows=title.innerHTML.split('<br>');
  title.replaceChildren(...rows.map(row=>{
    const line=document.createElement('span');
    line.className='row-mask';
    const inner=document.createElement('span');
    inner.textContent=row;
    line.append(inner);
    return line;
  }));
  title.setAttribute('aria-label',rows.join(' '));
}
const entrances=all('.first,.last,.deal h2,.benefits h2,.benefits h3,.benefits article p,.art .photo,.panels article,.clients,.rating,.trust h2,.prints img,.founder .label,.founder h2,.letter .button');
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting)target.classList.add('shown');
    else if(target.getBoundingClientRect().top>innerHeight)target.classList.remove('shown');
  }
},{rootMargin:'0px 0px 0px 0px'});
entrances.forEach(el=>{el.classList.add('entrance');observer.observe(el)});
function clearMotion(){
  [handset,headline,offerTitle,...pins,endCard,...lift,sweep,...lines.flat()].forEach(el=>el.removeAttribute('style'));
  lines.forEach(words=>delete words.fillTo);
}
function render(){
  scheduled=false;
  const changed=stale;
  if(changed)measure();
  const y=Math.max(0,scrollY),{h,view}=layout;
  if(Math.abs(y-last)>3 || y<80){
    header.classList.toggle('hide',!menu.open && y>last && y>110 && !header.matches(':focus-within'));
    last=y;
  }
  header.classList.toggle('compact',y>h*.7);
  if(!reduced.matches){
    intro(y,h);
    details(y,view);
    showProjects(y);
  }
  if(pinned||changed)showcase(y,h);
}
function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
function refresh(){stale=true;request()}
addEventListener('scroll',request,{passive:true});
for(const event of ['resize','pageshow','load'])addEventListener(event,refresh,{passive:true});
document.fonts.ready.then(refresh);
document.documentElement.classList.add('motion');
new ResizeObserver(refresh).observe(one('main'));
reduced.addEventListener('change',()=>{clearMotion();refresh()});
render();
