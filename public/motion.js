(() => {
  'use strict';
  const preference = matchMedia('(prefers-reduced-motion: no-preference) and (min-height:431px)');
  if (!window.WebGL2RenderingContext || !CSS.supports('height','100svh') || !CSS.supports('position','sticky')) return;
  const sections = Array.from(document.querySelectorAll('main>section[data-scene]'));
  const stages = sections.map(s => s.querySelector('.stage'));
  const root = document.documentElement;
  // Preserve the selected site's credit and copy while a cold jump waits for artwork.
  stages.forEach((stage,i)=>{
    const credit=sections[i].previousElementSibling;
    const label=document.createElement('div'),title=document.createElement('strong');
    label.className='pending-credit';
    title.textContent=credit.querySelector('h2').firstChild.textContent.trim();
    label.append(title,credit.querySelector('p,span').textContent);
    stage.prepend(label);
  });
  const pending=new WeakMap();
  let current, tick=0, enabled=false, index=-1, waiting=0, resize=0;
  function showPoster(s,pos){
    const t=s?.querySelector('template');
    if(t){
      if(pos==='end'){
        t.content.querySelector('source').srcset=path(s)+'end-mobile.webp';
        t.content.querySelector('img').src=path(s)+'end-desktop.webp';
        s.dataset.still=pos;
      }
      t.replaceWith(t.content);
    }
    const img=s.querySelector('img.still');
    if(!img.onload){
      img.onload=()=>{s.dataset.painted=''};
      if(img.complete&&img.naturalWidth)img.onload();
    }
  }
  const path = s => '/assets/motion-native/'+s.dataset.scene+'/';
  const clamp = x => Math.min(1,Math.max(0,x));
  function still(s,end) {
    const pos = end ? 'end' : 'opening';
    showPoster(s,pos);
    if((s.dataset.still || 'opening')===pos){pending.delete(s);return}
    const prefix=path(s)+pos;
    const src=prefix+(matchMedia('(max-aspect-ratio: 9/10)').matches?'-mobile.webp':'-desktop.webp');
    if(pending.get(s)?.src===src)return;
    // Leave the previous boundary on screen until the replacement has decoded.
    const image=new Image(),job={image,src};
    pending.set(s,job);
    image.src=src;
    image.decode().then(()=>{
      if(pending.get(s)!==job)return;
      s.querySelector('source').srcset=prefix+'-mobile.webp';
      s.querySelector('img').src=prefix+'-desktop.webp';
      s.dataset.still=pos;
      pending.delete(s);
    }).catch(()=>{if(pending.get(s)===job)pending.delete(s)});
  }
  function close(){
    clearTimeout(waiting);
    if(!current)return;
    const {s,frame,timer}=current;
    current=null;
    clearTimeout(timer);
    delete s.dataset.live;
    delete s.dataset.loading;
    try { frame.contentWindow?.disposeScene?.() } catch {}
    frame.remove();
  }
  function fail(item){
    if(!item || item!==current)return;
    const {s}=item;
    const y=s.getBoundingClientRect().top;
    close();
    still(s,false);
    s.dataset.static='';
    if(y<0)scrollBy(0,y);
    schedule();
  }
  function draw(item){
    if(!item.ready||current!==item)return;
    try{
      const win=item.frame.contentWindow;
      if(!win.motionReady)return;
      const p=item.p;
      if(item.drawn!==p){
        win.renderScene(p);
        item.drawn=p;
        if(!item.revealing){
          item.revealing=true;
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            if(current!==item)return;
            delete item.s.dataset.loading;
            item.s.dataset.live='';
          }));
        }
        // Only two native stills per story, to hold the correct boundary when detached.
        if(p>.82)still(item.s,true);
        else if(p<.18)still(item.s,false);
      }
    }catch{fail(item)}
  }
  function open(i){
    if(!enabled||i!==index||current||document.hidden)return;
    const s=sections[i];
    if(s.hasAttribute('data-static'))return;
    const frame=document.createElement('iframe');
    frame.tabIndex=-1;
    frame.title=document.getElementById(s.getAttribute('aria-labelledby')).textContent;
    frame.setAttribute('scrolling','no');
    frame.src=path(s);
    const item=current={s,frame,p:Number(s.dataset.progress),ready:false};
    s.dataset.loading='';
    frame.addEventListener('error',()=>fail(item));
    frame.addEventListener('load',()=>{
      if(current!==item)return;
      try{
        if(frame.contentWindow?.motionReady)activate(item);
        else if(!frame.contentDocument?.querySelector('script'))fail(item);
      }catch{fail(item)}
    });
    item.timer=setTimeout(()=>fail(item),14000);
    stages[i].append(frame);
  }
  function activate(item){
    if(item.ready||current!==item)return;
    clearTimeout(item.timer);
    item.ready=true;
    draw(item);
  }
  window.addEventListener('message',event=>{
    if(!current||event.origin!==location.origin||event.source!==current.frame.contentWindow)return;
    if(event.data?.type==='motion-ready')activate(current);
    else if(event.data?.type==='motion-error')fail(current);
  });
  function update(){
    tick=0;
    if(!enabled||document.hidden||resize)return;
    const mid=innerHeight*.5;
    let i=0,rect;
    while(i<sections.length){
      rect=sections[i].getBoundingClientRect();
      if(rect.bottom>mid||i===sections.length-1)break;
      i++;
    }
    const s=sections[i], travel=rect.height-stages[i].offsetHeight;
    // CSS viewport units can resolve to fractional pixels at a chapter boundary.
    const p=travel<=0||rect.top>-.75?0:(-rect.top+.75>=travel?1:clamp(-rect.top/travel));
    // A credit separates two stages. Only fetch a still at the approaching edge,
    // never another scene's scripts, textures or iframe.
    if(rect.bottom<innerHeight*1.9 && i+1<sections.length)still(sections[i+1],false);
    else if(rect.top>-innerHeight*.75 && i>0)still(sections[i-1],true);
    s.dataset.progress=p.toFixed(6);
    if(i!==index){
      const initial=index===-1;
      close();
      index=i;
      if(s.hasAttribute('data-static'))return;
      still(s,p>.5);
      if(initial)open(i);
      else waiting=setTimeout(()=>open(i),36);
    }
    if(current){
      current.p=p;
      draw(current);
    }
  }
  function schedule(){
    if(enabled&&!tick)tick=requestAnimationFrame(update);
  }
  let parked;
  function reset(){
    clearTimeout(resize);
    resize=0;
    const previous=sections[index]||parked;
    const progress=Number(previous?.dataset.progress);
    close();
    index=-1;
    enabled=preference.matches;
    parked=enabled?null:previous;
    root.classList.toggle('enhanced',enabled);
    if(!enabled)sections.forEach(s=>still(s,false));
    if(previous&&(progress>0 || previous!==sections[0])){
      const span=previous.offsetHeight-previous.querySelector('.stage').offsetHeight;
      scrollBy(0,previous.getBoundingClientRect().top+span*progress);
    }
    update();
  }
  addEventListener('scroll',()=>{
    if(!enabled){
      // If the phone is turned sideways, follow the visitor through the stills.
      const visible=sections.find(s=>s.getBoundingClientRect().bottom>innerHeight*.5);
      if(visible!==parked){parked=visible;if(visible)visible.dataset.progress='0'}
    }
    schedule();
  },{passive:true});
  let lastWidth=innerWidth,lastHeight=innerHeight;
  addEventListener('resize',()=>{
    if(current)current.drawn=undefined;
    if(lastWidth!==innerWidth||Math.abs(lastHeight-innerHeight)>120){
      lastWidth=innerWidth;
      lastHeight=innerHeight;
      clearTimeout(resize);
      resize=setTimeout(reset,140);
    }else schedule();
  });
  preference.addEventListener('change',reset);
  function hide(){close();index=-1}
  document.addEventListener('visibilitychange',()=>document.hidden?hide():schedule());
  addEventListener('pagehide',hide);
  addEventListener('pageshow',schedule);
  reset();
})();
